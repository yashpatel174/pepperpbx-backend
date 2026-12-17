import { ResultSetHeader, RowDataPacket } from "mysql2";
import pool from "../config/db";
import {
  CallCenterListResult,
  CallCenterRow,
} from "../types/call_center.types";
import { ListQuery } from "../types/extension.types";
import { AppError } from "../utils/AppError";

const TABLE = "call_center_queue";

export const callCenterGreetingService = async (domain: string) => {
  try {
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
    const [greetingResult] = await pool.execute<RowDataPacket[]>(
      greetingQuery,
      [result[0].id],
    );

    if (greetingResult.length === 0) {
      throw AppError.notFound("Greetings");
    }

    return greetingResult;
  } catch (error) {
    return error;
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

export const deleteCallCenterService = async (
  callAgents: string[],
): Promise<ResultSetHeader> => {
  if (callAgents.length === 0) {
    throw new AppError("At least one call center UUID must be provided");
  }

  const placeholders = callAgents.map(() => "?").join(", ");

  const [result] = await pool.execute<ResultSetHeader>(
    `DELETE FROM ${TABLE} WHERE queue_uuid IN (${placeholders})`,
    callAgents,
  );

  return result;
};
