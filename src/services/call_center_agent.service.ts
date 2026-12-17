import { ExecuteValues, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import pool from "../config/db";
import { CallBlockRow } from "../types/call_block.types";
import {
  BulkAgentStatusPayload,
  CallCenterAgentListResult,
  CreateCallCenterAgentPayload,
} from "../types/call_center_agent.types";
import { AgentStatusQuery, ListQuery } from "../types/extension.types";
import { AppError } from "../utils/AppError";

const TABLE = "call_center_agent";

export const createCallCenterAgentService = async (
  payload: CreateCallCenterAgentPayload,
) => {
  const [domains] = await pool.execute<RowDataPacket[]>(
    `
      SELECT id
      FROM domains
      WHERE domain = ?
    `,
    [payload.domain_name],
  );

  if (domains.length === 0) {
    throw AppError.notFound("Domain");
  }

  // 3. Insert call center agent
  const [update] = await pool.execute<ResultSetHeader>(
    `
      INSERT INTO call_center_agent (
        agent_name,
        agent_type,
        agent_call_timeout,
        agent_id,
        agent_password,
        agent_status,
        agent_no_answer_delay_time,
        agent_max_no_answer,
        agent_wrap_up_time,
        agent_reject_delay_time,
        agent_busy_delay_time,
        domain_name,
        agent_contact,
        agent_record
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      payload.agent_name,
      payload.agent_type,
      payload.agent_call_timeout,
      payload.agent_id,
      payload.agent_password,
      payload.agent_status,
      payload.agent_no_answer_delay_time,
      payload.agent_max_no_answer,
      payload.agent_wrap_up_time,
      payload.agent_reject_delay_time,
      payload.agent_busy_delay_time,
      domains[0].id,
      payload.agent_contact,
      payload.agent_record,
    ],
  );

  const [result] = await pool.execute<RowDataPacket[]>(
    `
    SELECT * from call_center_agent where id = ?
  `,
    [update.insertId],
  );
  if (result.length === 0) {
    throw AppError.notFound("Call center agent");
  }

  return result[0];
};

export const getCallCenterAgentService = async (
  query: ListQuery,
): Promise<CallCenterAgentListResult> => {
  const { page, pageSize, search, showAll, domain } = query;

  const offset = (page - 1) * pageSize;

  const searchableColumns = [
    "agent_name",
    "agent_type",
    "agent_id",
    "domain_name",
    "agent_status",
    "agent_contact",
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
  const [rows] = await pool.execute<CallBlockRow[]>(
    `
      SELECT
        dm.*,
        d.domain AS domain_name
      ${joinQuery}
      ORDER BY dm.domain_name ASC
      LIMIT ? OFFSET ?
    `,
    [...values, pageSize, offset],
  );

  const data: CallBlockRow[] = rows.map((row) => ({
    ...row,
    date_added: row.created_at,
    limit_max:
      row.limit_max == null || row.limit_max === ""
        ? "0"
        : String(row.limit_max),
    default: "false",
    call_block_enabled: row.call_block_enabled ? true : false,
  }));

  return {
    data,
    page,
    pageSize,
    total_records,
    total_pages,
  };
};

export const getCallAgentDetailsService = async (
  call_center_agent_uuid: string,
): Promise<CallBlockRow> => {
  const [rows] = await pool.execute<CallBlockRow[]>(
    `
    SELECT
      c.*,
      dm.domain AS domain_name
    FROM call_center_agent c
    INNER JOIN domains dm
      ON dm.id = c.domain_name
    WHERE c.call_center_agent_uuid = ?
    LIMIT 1
  `,
    [call_center_agent_uuid],
  );

  if (rows.length === 0) {
    throw AppError.notFound("Call center agent");
  }

  return rows[0] ?? null;
};

export const updateCallCenterAgentService = async (
  payload: Partial<CreateCallCenterAgentPayload>,
) => {
  const connection = await pool.getConnection();

  let transactionStarted = false;

  try {
    const agentUuid = payload.call_center_agent_uuid;

    if (!agentUuid) {
      throw new Error("call_center_agent_uuid is required");
    }

    // 2. Start transaction
    await connection.beginTransaction();
    transactionStarted = true;

    // 3. Find existing agent and lock its row
    const [agents] = await connection.execute<RowDataPacket[]>(
      `
        SELECT call_center_agent_uuid
        FROM call_center_agent
        WHERE call_center_agent_uuid = ?
        LIMIT 1
        FOR UPDATE
      `,
      [agentUuid],
    );

    if (agents.length === 0) {
      throw AppError.notFound("Call center agent");
    }

    // 4. Build dynamic update query
    const { call_center_agent_uuid, ...updateFields } = payload;

    const fields = Object.keys(updateFields);

    if (fields.length === 0) {
      throw AppError.validation("At least one field is required to update");
    }

    const setClause = fields.map((field) => `\`${field}\` = ?`).join(", ");

    const values = fields.map(
      (field) => updateFields[field as keyof typeof updateFields],
    );

    const query = `
    UPDATE call_center_agent
    SET ${setClause}
    WHERE call_center_agent_uuid = ?
  `;

    const queryValues = [...values, call_center_agent_uuid];

    if (queryValues.some((value) => value === undefined)) {
      throw new Error("Query parameters cannot contain undefined");
    }

    // 5. Execute update
    const [result] = await connection.execute<ResultSetHeader>(
      query,
      queryValues as Exclude<ExecuteValues, undefined>[],
    );

    // 6. Commit transaction
    await connection.commit();
    transactionStarted = false;

    return result;
  } catch (error) {
    if (transactionStarted) {
      try {
        await connection.rollback();
      } catch (rollbackError) {}
    }

    throw error;
  } finally {
    connection.release();
  }
};

export const getAgentStatusService = async (query: AgentStatusQuery) => {
  const { showAll, domain } = query;

  let domainCondition = "";
  let values: (string | number)[] = [];

  if (!showAll) {
    if (!domain) {
      throw new AppError("Domain is required", 400);
    }

    domainCondition = "d.domain = ?";
    values = [domain];
  }

  const conditions = [...(domainCondition ? [domainCondition] : [])];

  const whereCondition = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  const joinQuery = `
    FROM ${TABLE} dm
    LEFT JOIN domains d
      ON dm.domain_name = d.id
    ${whereCondition}
  `;

  const [rows] = await pool.execute<CallBlockRow[]>(
    `
      SELECT
        dm.call_center_agent_uuid,
        dm.agent_name,
        dm.agent_status,
        d.domain AS domain_name
      ${joinQuery}
      ORDER BY dm.domain_name ASC
    `,
    [...values],
  );

  const data: CallBlockRow[] = rows.map((row) => ({
    ...row,
    date_added: row.created_at,
    limit_max:
      row.limit_max == null || row.limit_max === ""
        ? "0"
        : String(row.limit_max),
    default: "false",
    call_block_enabled: row.call_block_enabled ? true : false,
  }));

  return data;
};

export const deleteCallAgentService = async (
  callAgents: string[],
): Promise<ResultSetHeader> => {
  if (callAgents.length === 0) {
    throw new AppError("At least one call agent UUID must be provided");
  }

  const placeholders = callAgents.map(() => "?").join(", ");

  const [result] = await pool.execute<ResultSetHeader>(
    `DELETE FROM ${TABLE} WHERE call_center_agent_uuid IN (${placeholders})`,
    callAgents,
  );

  return result;
};

export const bulkAgentStatusService = async (
  payload: BulkAgentStatusPayload[],
) => {
  const connection = await pool.getConnection();

  let transactionStarted = false;

  try {
    // 2. Start transaction
    await connection.beginTransaction();
    transactionStarted = true;

    const uuids = payload.map((item) => item.call_center_agent_uuid);

    // 3. Verify all agents exist and lock their rows
    const placeholders = uuids.map(() => "?").join(", ");

    const [agents] = await connection.execute<RowDataPacket[]>(
      `
        SELECT call_center_agent_uuid
        FROM call_center_agent
        WHERE call_center_agent_uuid IN (${placeholders})
        FOR UPDATE
      `,
      uuids,
    );

    const existingUuids = new Set(
      agents.map((agent) => String(agent.call_center_agent_uuid).toLowerCase()),
    );

    const missingUuids = uuids.filter(
      (uuid) => !existingUuids.has(uuid.toLowerCase()),
    );

    if (missingUuids.length > 0) {
      throw AppError.notFound(
        `Call center agent(s) not found: ${missingUuids.join(", ")}`,
      );
    }

    // 4. Build CASE WHEN dynamically
    const caseConditions = payload.map(() => "WHEN ? THEN ?").join(" ");

    const caseValues = payload.flatMap((item) => [
      item.call_center_agent_uuid,
      item.status,
    ]);

    // 5. Execute a single UPDATE query
    await connection.execute(
      `
        UPDATE call_center_agent
        SET agent_status = CASE call_center_agent_uuid
          ${caseConditions}
          ELSE agent_status
        END
        WHERE call_center_agent_uuid IN (${placeholders})
      `,
      [...caseValues, ...uuids],
    );

    // 6. Commit transaction
    await connection.commit();
    transactionStarted = false;

    // 7. Success response
    return {
      totalRequested: payload.length,
      totalUpdated: payload.length,
    };
  } catch (error) {
    if (transactionStarted) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Bulk agent status rollback failed:", rollbackError);
      }
    }

    throw error;
  } finally {
    connection.release();
  }
};
