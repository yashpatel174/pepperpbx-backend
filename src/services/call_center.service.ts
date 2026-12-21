import { randomUUID } from "crypto";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import pool from "../config/db";
import { QUEUE_COLUMNS } from "../constants/columns";
import {
  CallCenterListResult,
  CallCenterQueueDetails,
  CallCenterRow,
  CallCenterTierPayload,
  CreateCallCenterQueuePayload,
  UpdateCallCenterQueuePayload,
} from "../types/call_center.types";
import { ListQuery } from "../types/extension.types";
import { AppError } from "../utils/AppError";

const TABLE = "call_center_queue";

const UPDATABLE_QUEUE_COLUMNS = QUEUE_COLUMNS.filter(
  (column) => column !== "domain_name",
);

export const callCenterGreetingService = async (domain: string) => {
  const domainQuery = `
        SELECT *
        FROM domains
        WHERE domain = ?
    `;

  const [result] = await pool.execute<RowDataPacket[]>(domainQuery, [domain]);
  if (result.length === 0) {
    throw AppError.notFound("Domain");
  }

  const greetingQuery = `
        SELECT
            agent_name as label, call_center_agent_uuid as value
        FROM call_center_agent
        WHERE domain_name = ?
        `;
  const [greetingResult] = await pool.execute<RowDataPacket[]>(greetingQuery, [
    result[0].id,
  ]);

  if (greetingResult.length === 0) {
    throw AppError.notFound("Greetings");
  }

  return greetingResult;
};

export const createCallCenterQueueService = async (
  payload: CreateCallCenterQueuePayload,
): Promise<{
  queue_uuid: string;
  queue_id: number;
  queue_name: string;
  queue_extension: string;
  domain_name: string;
  callcenter_tier: NonNullable<CreateCallCenterQueuePayload["callcenter_tier"]>;
}> => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // 1. Resolve domain hostname into domain ID.
    const [domains] = await connection.execute<RowDataPacket[]>(
      `
        SELECT id
        FROM domains
        WHERE domain = ?
        LIMIT 1
      `,
      [payload.domain_name],
    );

    const domain = domains[0];
    if (!domain) {
      throw AppError.validation("Invalid domain_name");
    }

    const domainId = Number(domain.id);
    const queueUuid = randomUUID();
    const tiers = payload.callcenter_tier ?? [];

    // 2. Validate all agents belong to this domain.
    if (tiers.length > 0) {
      const agentUuids = tiers.map((tier) => tier.call_center_agent_uuid);
      const placeholders = agentUuids.map(() => "?").join(", ");

      const [agents] = await connection.execute<RowDataPacket[]>(
        `
          SELECT call_center_agent_uuid
          FROM call_center_agent
          WHERE domain_name = ?
            AND call_center_agent_uuid IN (${placeholders})
        `,
        [domainId, ...agentUuids],
      );

      const existingAgents = new Set(
        agents.map((agent) => String(agent.call_center_agent_uuid)),
      );
      const missingAgents = agentUuids.filter(
        (uuid) => !existingAgents.has(uuid),
      );

      if (missingAgents.length > 0) {
        throw AppError.validation(
          `Invalid agent UUID(s) or agents not belonging to this domain: ${missingAgents.join(", ")}`,
        );
      }
    }

    // 3. Insert queue.
    const queueValues = QUEUE_COLUMNS.map((column) => {
      if (column === "domain_name") {
        return domainId;
      }
      return payload[column as keyof CreateCallCenterQueuePayload] ?? null;
    }) as (string | number | boolean | null)[];

    const queueColumnNames = ["queue_uuid", ...QUEUE_COLUMNS];
    const queuePlaceholders = queueColumnNames.map(() => "?").join(", ");

    const [queueResult] = await connection.execute<ResultSetHeader>(
      `
        INSERT INTO call_center_queue (
          ${queueColumnNames.join(", ")}
        )
        VALUES (${queuePlaceholders})
      `,
      [queueUuid, ...queueValues],
    );

    if (queueResult.affectedRows !== 1) {
      throw new Error("Queue creation failed");
    }

    // 4. Insert all tiers.
    if (tiers.length > 0) {
      const tierRows = tiers.map((tier) => [
        randomUUID(),
        queueUuid,
        tier.call_center_agent_uuid,
        tier.tier_level,
        tier.tier_position,
      ]);
      const tierPlaceholders = tierRows.map(() => "(?, ?, ?, ?, ?)").join(", ");
      const tierValues = tierRows.flat();

      await connection.execute<ResultSetHeader>(
        `
          INSERT INTO call_center_tier (
            call_center_tier_uuid,
            queue_uuid,
            call_center_agent_uuid,
            tier_level,
            tier_position
          )
          VALUES ${tierPlaceholders}
        `,
        tierValues,
      );
    }

    await connection.commit();

    return {
      queue_uuid: queueUuid,
      queue_id: queueResult.insertId,
      queue_name: payload.queue_name,
      queue_extension: payload.queue_extension,
      domain_name: payload.domain_name,
      callcenter_tier: tiers,
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

export const getCallCenterService = async (
  query: ListQuery,
): Promise<CallCenterListResult> => {
  const { page, pageSize, search, showAll, domain } = query;

  const offset = (page - 1) * pageSize;

  const searchableColumns = [
    "queue_name",
    "queue_extension",
    "queue_strategy",
    "queue_description",
  ];

  const searchCondition = search
    ? `(${searchableColumns
        .map((column) => `dm.\`${column}\` LIKE ?`)
        .join(" OR ")})`
    : "";

  const searchValues = search ? searchableColumns.map(() => `%${search}%`) : [];

  let domainCondition = "";
  let domainValues: (string | number)[] = [];

  if (!showAll) {
    if (!domain) {
      throw new AppError("Domain is required", 400);
    }

    domainCondition = "d.domain = ?";
    domainValues = [domain];
  }

  const conditions = [
    ...(domainCondition ? [domainCondition] : []),
    ...(searchCondition ? [searchCondition] : []),
  ];

  const whereCondition = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  const values = [...domainValues, ...searchValues];

  const joinQuery = `
    FROM ${TABLE} dm
    LEFT JOIN domains d
      ON dm.domain_name = d.id
    ${whereCondition}
  `;

  // Count query
  const [countRows] = await pool.execute<(RowDataPacket & { total: number })[]>(
    `
      SELECT COUNT(*) AS total
      ${joinQuery}
    `,
    values,
  );

  const total_records = Number(countRows[0]?.total ?? 0);
  const total_pages = Math.ceil(total_records / pageSize);

  // Fetch destinations
  const [rows] = await pool.execute<CallCenterRow[]>(
    `
      SELECT
        dm.queue_uuid as call_center_queue_uuid,
        dm.queue_name,
        dm.queue_extension,
        dm.queue_strategy,
        dm.queue_description,
        dm.queue_tier_rules_apply,
        d.domain AS domain_name
      ${joinQuery}
      ORDER BY dm.domain_name ASC
      LIMIT ? OFFSET ?
    `,
    [...values, pageSize, offset],
  );

  const data: CallCenterRow[] = rows.map((row) => ({
    ...row,
    date_added: row.created_at,
    limit_max:
      row.limit_max == null || row.limit_max === ""
        ? "0"
        : String(row.limit_max),
    default: "false",
    queue_tier_rules_apply: row.queue_tier_rules_apply ? true : false,
  }));

  return {
    data,
    page,
    pageSize,
    total_records,
    total_pages,
  };
};

export const toggleCallCenterTierRulesService = async (
  call_center_uuid: string,
): Promise<{ queue_uuid: string; queue_tier_rules_apply: number }> => {
  if (
    !call_center_uuid ||
    typeof call_center_uuid !== "string" ||
    call_center_uuid.trim() === ""
  ) {
    throw new AppError("Valid call center UUID is required", 400);
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // 1. Lock and check the requested queue.
    const [existingRows] = await connection.execute<RowDataPacket[]>(
      `
        SELECT queue_uuid, queue_tier_rules_apply
        FROM ${TABLE}
        WHERE queue_uuid = ?
        FOR UPDATE
      `,
      [call_center_uuid],
    );

    // 2. Validate queue existence.
    if (existingRows.length === 0) {
      throw AppError.notFound("Call center queue");
    }

    // 3. Toggle queue_tier_rules_apply (0 → 1, 1 → 0).
    await connection.execute<ResultSetHeader>(
      `
        UPDATE ${TABLE}
        SET queue_tier_rules_apply = IF(queue_tier_rules_apply = 1, 0, 1)
        WHERE queue_uuid = ?
      `,
      [call_center_uuid],
    );

    // 4. Fetch updated queue.
    const [updatedRows] = await connection.execute<RowDataPacket[]>(
      `
        SELECT queue_uuid, queue_tier_rules_apply
        FROM ${TABLE}
        WHERE queue_uuid = ?
      `,
      [call_center_uuid],
    );

    // 5. Commit transaction.
    await connection.commit();

    return {
      queue_uuid: updatedRows[0].queue_uuid,
      queue_tier_rules_apply: updatedRows[0].queue_tier_rules_apply,
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

export const updateCallCenterQueueService = async (
  payload: UpdateCallCenterQueuePayload,
): Promise<{
  queue_uuid: string;
  queue_name: string;
  queue_extension: string;
  domain_name: string;
  callcenter_tier?: UpdateCallCenterQueuePayload["callcenter_tier"];
}> => {
  const connection = await pool.getConnection();
  let transactionStarted = false;

  try {
    await connection.beginTransaction();
    transactionStarted = true;

    // 1. Lock existing queue row (domain isolation anchor).
    const [queueRows] = await connection.execute<RowDataPacket[]>(
      `
        SELECT queue_uuid, domain_name, queue_name, queue_extension
        FROM ${TABLE}
        WHERE queue_uuid = ?
        LIMIT 1
        FOR UPDATE
      `,
      [payload.queue_uuid],
    );

    const existingQueue = queueRows[0];
    if (!existingQueue) {
      throw AppError.notFound("Call center queue");
    }

    const domainId = existingQueue.domain_name as number;

    // 2. Resolve domain name for response and to keep logic explicit.
    const [domainRows] = await connection.execute<RowDataPacket[]>(
      `
        SELECT id, domain
        FROM domains
        WHERE id = ?
        LIMIT 1
      `,
      [domainId],
    );

    const domainRow = domainRows[0];
    if (!domainRow) {
      throw AppError.validation("Queue domain is invalid");
    }

    // 3. If tiers are being replaced, validate agents belong to queue's domain.
    if (payload.callcenter_tier !== undefined) {
      const tiers = payload.callcenter_tier;
      if (tiers.length > 0) {
        const agentUuids = tiers.map((tier) => tier.call_center_agent_uuid);
        const placeholders = agentUuids.map(() => "?").join(", ");

        const [agents] = await connection.execute<RowDataPacket[]>(
          `
            SELECT call_center_agent_uuid
            FROM call_center_agent
            WHERE domain_name = ?
              AND call_center_agent_uuid IN (${placeholders})
          `,
          [domainId, ...agentUuids],
        );

        const existingAgents = new Set(
          agents.map((agent) => String(agent.call_center_agent_uuid)),
        );

        const missingAgents = agentUuids.filter(
          (uuid) => !existingAgents.has(uuid),
        );

        if (missingAgents.length > 0) {
          throw AppError.validation(
            `Invalid agent UUID(s) or agents not belonging to this domain: ${missingAgents.join(", ")}`,
          );
        }
      }
    }

    // 4. Update queue fields (partial). domain_name is never updatable.
    const queueUpdateFields = UPDATABLE_QUEUE_COLUMNS.filter((column) =>
      Object.prototype.hasOwnProperty.call(payload, column),
    );

    if (queueUpdateFields.length > 0) {
      const setClause = queueUpdateFields
        .map((column) => `\`${column}\` = ?`)
        .join(", ");

      const values = queueUpdateFields.map(
        (column) =>
          payload[column as keyof UpdateCallCenterQueuePayload] as
            | string
            | number
            | boolean
            | null,
      );

      const [updateResult] = await connection.execute<ResultSetHeader>(
        `
          UPDATE ${TABLE}
          SET ${setClause}
          WHERE queue_uuid = ?
          LIMIT 1
        `,
        [...values, payload.queue_uuid],
      );

      if (updateResult.affectedRows !== 1) {
        throw AppError.notFound("Call center queue");
      }
    }

    // 5. Replace tiers only when explicitly provided.
    if (payload.callcenter_tier !== undefined) {
      await connection.execute<ResultSetHeader>(
        `
          DELETE FROM call_center_tier
          WHERE queue_uuid = ?
        `,
        [payload.queue_uuid],
      );

      const tiers = payload.callcenter_tier;
      if (tiers.length > 0) {
        const tierRows = tiers.map((tier) => [
          randomUUID(),
          payload.queue_uuid,
          tier.call_center_agent_uuid,
          tier.tier_level,
          tier.tier_position,
        ]);

        const tierPlaceholders = tierRows
          .map(() => "(?, ?, ?, ?, ?)")
          .join(", ");
        const tierValues = tierRows.flat();

        await connection.execute<ResultSetHeader>(
          `
            INSERT INTO call_center_tier (
              call_center_tier_uuid,
              queue_uuid,
              call_center_agent_uuid,
              tier_level,
              tier_position
            )
            VALUES ${tierPlaceholders}
          `,
          tierValues,
        );
      }
    }

    // 6. Read back final queue values for response.
    const [updatedRows] = await connection.execute<RowDataPacket[]>(
      `
        SELECT queue_uuid, queue_name, queue_extension
        FROM ${TABLE}
        WHERE queue_uuid = ?
        LIMIT 1
      `,
      [payload.queue_uuid],
    );

    const updatedQueue = updatedRows[0];
    if (!updatedQueue) {
      throw AppError.notFound("Call center queue");
    }

    await connection.commit();
    transactionStarted = false;

    return {
      queue_uuid: String(updatedQueue.queue_uuid),
      queue_name: String(updatedQueue.queue_name),
      queue_extension: String(updatedQueue.queue_extension),
      domain_name: String(domainRow.domain),
      ...(payload.callcenter_tier !== undefined
        ? { callcenter_tier: payload.callcenter_tier }
        : {}),
    };
  } catch (error) {
    if (transactionStarted) {
      await connection.rollback();
    }
    throw error;
  } finally {
    connection.release();
  }
};

export const getCallCenterQueueDetailsService = async (
  queueUuid: string,
): Promise<CallCenterQueueDetails> => {
  const [queueRows] = await pool.execute<RowDataPacket[]>(
    `
      SELECT
        q.*,
        d.domain AS domain_name
      FROM call_center_queue q
      INNER JOIN domains d
        ON d.id = q.domain_name
      WHERE q.queue_uuid = ?
      LIMIT 1
    `,
    [queueUuid],
  );

  const queue = queueRows[0];
  if (!queue) {
    throw AppError.notFound("Call center queue");
  }

  const [tierRows] = await pool.execute<RowDataPacket[]>(
    `
      SELECT
        call_center_agent_uuid,
        tier_level,
        tier_position
      FROM call_center_tier
      WHERE queue_uuid = ?
      ORDER BY tier_level ASC, tier_position ASC, call_center_agent_uuid ASC
    `,
    [queueUuid],
  );

  const callcenter_tier: CallCenterTierPayload[] = tierRows.map((row) => ({
    call_center_agent_uuid: String(row.call_center_agent_uuid),
    tier_level: Number(row.tier_level),
    tier_position: Number(row.tier_position),
  }));

  return {
    ...(queue as Record<string, unknown>),
    call_center_queue_uuid: String(queue.queue_uuid),
    domain_name: String(queue.domain_name),
    callcenter_tier,
  } as CallCenterQueueDetails;
};

export const copyCallCenterQueueService = async (
  queueUuid: string,
  newName: string,
  newExtension: string,
): Promise<CallCenterQueueDetails> => {
  const connection = await pool.getConnection();
  let transactionStarted = false;

  try {
    await connection.beginTransaction();
    transactionStarted = true;

    // 1. Lock source queue row.
    const [queueRows] = await connection.execute<RowDataPacket[]>(
      `
        SELECT queue_uuid, domain_name
        FROM ${TABLE}
        WHERE queue_uuid = ?
        LIMIT 1
        FOR UPDATE
      `,
      [queueUuid],
    );

    const sourceQueue = queueRows[0];
    if (!sourceQueue) {
      throw AppError.notFound("Call center queue");
    }

    const domainId = Number(sourceQueue.domain_name);

    // 2. Resolve domain name for response and validate domain existence.
    const [domainRows] = await connection.execute<RowDataPacket[]>(
      `
        SELECT id, domain
        FROM domains
        WHERE id = ?
        LIMIT 1
      `,
      [domainId],
    );

    const domainRow = domainRows[0];
    if (!domainRow) {
      throw AppError.validation("Queue domain is invalid");
    }

    // 3. Ensure newExtension does not exist under the source queue's domain (including the source queue itself).
    const [duplicateRows] = await connection.execute<RowDataPacket[]>(
      `
        SELECT queue_uuid
        FROM ${TABLE}
        WHERE domain_name = ?
          AND queue_extension = ?
        LIMIT 1
        FOR UPDATE
      `,
      [domainId, newExtension],
    );

    if (duplicateRows.length > 0) {
      throw AppError.conflict(
        "Queue extension already exists under this domain",
      );
    }

    // 4. Replicate queue row directly in SQL with new UUID, name, and extension.
    const newQueueUuid = randomUUID();
    const selectParams: (string | number)[] = [newQueueUuid];

    const selectColumns = QUEUE_COLUMNS.map((column) => {
      if (column === "queue_name") {
        selectParams.push(newName);
        return "?";
      }
      if (column === "queue_extension") {
        selectParams.push(newExtension);
        return "?";
      }
      return `\`${column}\``;
    }).join(", ");

    const insertColumns = [
      "`queue_uuid`",
      ...QUEUE_COLUMNS.map((column) => `\`${column}\``),
    ].join(", ");

    const [insertResult] = await connection.execute<ResultSetHeader>(
      `
        INSERT INTO ${TABLE} (
          ${insertColumns}
        )
        SELECT
          ?,
          ${selectColumns}
        FROM ${TABLE}
        WHERE queue_uuid = ?
        LIMIT 1
      `,
      [...selectParams, queueUuid],
    );

    if (insertResult.affectedRows !== 1) {
      throw new Error("Queue copy failed");
    }

    // 5. Replicate all tier correspondence rows for the source queue.
    const [sourceTierRows] = await connection.execute<RowDataPacket[]>(
      `
        SELECT call_center_agent_uuid, tier_level, tier_position
        FROM call_center_tier
        WHERE queue_uuid = ?
        ORDER BY tier_level ASC, tier_position ASC, call_center_agent_uuid ASC
        FOR UPDATE
      `,
      [queueUuid],
    );

    const callcenter_tier: CallCenterTierPayload[] = sourceTierRows.map(
      (row) => ({
        call_center_agent_uuid: String(row.call_center_agent_uuid),
        tier_level: Number(row.tier_level),
        tier_position: Number(row.tier_position),
      }),
    );

    if (callcenter_tier.length > 0) {
      const tierRows = callcenter_tier.map((tier) => [
        randomUUID(),
        newQueueUuid,
        tier.call_center_agent_uuid,
        tier.tier_level,
        tier.tier_position,
      ]);
      const tierPlaceholders = tierRows.map(() => "(?, ?, ?, ?, ?)").join(", ");

      await connection.execute<ResultSetHeader>(
        `
          INSERT INTO call_center_tier (
            call_center_tier_uuid,
            queue_uuid,
            call_center_agent_uuid,
            tier_level,
            tier_position
          )
          VALUES ${tierPlaceholders}
        `,
        tierRows.flat(),
      );
    }

    // 6. Fetch the newly replicated queue with resolved domain name.
    const [copiedQueueRows] = await connection.execute<RowDataPacket[]>(
      `
        SELECT
          q.*,
          d.domain AS domain_name
        FROM ${TABLE} q
        INNER JOIN domains d
          ON d.id = q.domain_name
        WHERE q.queue_uuid = ?
        LIMIT 1
      `,
      [newQueueUuid],
    );

    const copiedQueue = copiedQueueRows[0];
    if (!copiedQueue) {
      throw new Error(
        "Queue copy succeeded but replicated record could not be retrieved",
      );
    }

    await connection.commit();
    transactionStarted = false;

    return {
      ...(copiedQueue as Record<string, unknown>),
      call_center_queue_uuid: newQueueUuid,
      domain_name: String(domainRow.domain),
      callcenter_tier,
    } as CallCenterQueueDetails;
  } catch (error) {
    if (transactionStarted) {
      await connection.rollback();
    }
    throw error;
  } finally {
    connection.release();
  }
};

export const deleteCallCenterService = async (
  callAgents: string[],
): Promise<ResultSetHeader> => {
  if (callAgents.length === 0) {
    throw new AppError("At least one call center UUID must be provided");
  }

  const placeholders = callAgents.map(() => "?").join(", ");
  const connection = await pool.getConnection();
  let transactionStarted = false;

  try {
    await connection.beginTransaction();
    transactionStarted = true;

    // Delete queue-tier correspondence created by queue create/update.
    // (Do NOT delete call_center_agent rows; agents are shared entities.)
    await connection.execute<ResultSetHeader>(
      `DELETE FROM call_center_tier WHERE queue_uuid IN (${placeholders})`,
      callAgents,
    );

    const [result] = await connection.execute<ResultSetHeader>(
      `DELETE FROM ${TABLE} WHERE queue_uuid IN (${placeholders})`,
      callAgents,
    );

    await connection.commit();
    transactionStarted = false;
    return result;
  } catch (error) {
    if (transactionStarted) {
      await connection.rollback();
    }
    throw error;
  } finally {
    connection.release();
  }
};
