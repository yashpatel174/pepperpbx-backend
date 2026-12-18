import { ResultSetHeader, RowDataPacket } from "mysql2";
import pool from "../config/db";
import {
  CallBlockListResult,
  CallBlockRow,
  CreateCallBlockPayload,
  UpdateCallBlockPayload,
} from "../types/call_block.types";
import { ListQuery } from "../types/extension.types";
import { AppError } from "../utils/AppError";

const TABLE = "call_block";

export const createCallBlockService = async (
  payload: CreateCallBlockPayload,
): Promise<CallBlockRow> => {
  const [domain] = await pool.execute<RowDataPacket[]>(
    `
    SELECT id
    FROM domains
    WHERE domain = ?
    LIMIT 1
    `,
    [payload.domain_name],
  );

  if (domain.length === 0) {
    throw AppError.notFound("Domain");
  }

  const [result] = await pool.execute<ResultSetHeader>(
    `
      INSERT INTO call_block (
        extension_uuid,
        call_block_direction,
        call_block_name,
        call_block_action,
        call_block_country_code,
        call_block_number,
        domain_name,
        call_block_enabled,
        call_block_description
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      payload.extension_uuid,
      payload.call_block_direction,
      payload.call_block_name,
      payload.call_block_action,
      payload.call_block_country_code,
      payload.call_block_number,
      domain[0].id,
      payload.call_block_enabled,
      payload.call_block_description,
    ],
  );

  const [rows] = await pool.execute<CallBlockRow[]>(
    `SELECT * FROM call_block WHERE id = ? LIMIT 1`,
    [result.insertId],
  );

  if (rows.length === 0) {
    throw new AppError("Call block was created but could not be retrieved", 500);
  }

  return rows[0];
};

export const getCallBlocksService = async (
  query: ListQuery,
): Promise<CallBlockListResult> => {
  const { page, pageSize, search, showAll, domain } = query;

  const offset = (page - 1) * pageSize;

  const searchableColumns = [
    "call_block_name",
    "call_block_number",
    "call_block_description",
    "domain_name",
    "extension_uuid",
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

export const getCallBlockDeatilService = async (
  callblockUuid: string,
): Promise<CallBlockRow> => {
  const [rows] = await pool.execute<CallBlockRow[]>(
    `
    SELECT
      c.*,
      dm.domain AS domain_name
    FROM call_block c
    INNER JOIN domains dm
      ON dm.id = c.domain_name
    WHERE c.call_block_uuid = ?
    LIMIT 1
  `,
    [callblockUuid],
  );

  if (rows.length === 0) {
    throw AppError.notFound("Call block");
  }

  return rows[0] ?? null;
};

export const copyCallBlockService = async (
  callBlockUuid: string,
  call_block_name?: string,
  callBlockNumber?: string,
): Promise<CallBlockRow> => {
  // 1. Validate that at least one field is provided.
  const newName = call_block_name?.trim() || null;
  const newNumber = callBlockNumber?.trim() || null;

  if (!newName && !newNumber) {
    throw AppError.validation(
      "Either call_block_name or call_block_number is required",
    );
  }

  const connection = await pool.getConnection();

  try {
    if (newNumber) {
      const [domainName] = await connection.execute<RowDataPacket[]>(
        `SELECT
        call_block_number, domain_name FROM call_block
        WHERE call_block_uuid = ?`,
        [callBlockUuid],
      );

      if (!domainName.length) {
        throw AppError.notFound("Callblock");
      }

      const [duplicateNumbers] = await connection.execute<RowDataPacket[]>(
        `SELECT
        call_block_number, domain_name FROM call_block
        WHERE domain_name = ? AND call_block_number = ?`,
        [domainName[0].domain_name, newNumber],
      );

      if (duplicateNumbers.length > 0) {
        throw AppError.conflict(
          "Call block number already exists under this domain",
        );
      }
    }

    const [result] = await connection.execute<ResultSetHeader>(
      `
        INSERT INTO call_block (
          call_block_uuid,
          call_block_direction,
          extension_uuid,
          call_block_name,
          call_block_action,
          call_block_country_code,
          call_block_number,
          domain_name,
          call_block_enabled,
          call_block_description
        )
        SELECT
          UUID(),
          call_block_direction,
          extension_uuid,
          COALESCE(?, call_block_name),
          call_block_action,
          call_block_country_code,
          ?,
          domain_name,
          call_block_enabled,
          call_block_description
        FROM call_block
        WHERE call_block_uuid = ?
        LIMIT 1
      `,
      [newName, newNumber, callBlockUuid],
    );

    // 3. Verify source record exists.
    if (result.affectedRows === 0) {
      throw AppError.notFound("Call block");
    }

    // 4. Retrieve the newly created record.
    const [rows] = await connection.execute<CallBlockRow[]>(
      `
        SELECT *
        FROM call_block
        WHERE id = ?
        LIMIT 1
      `,
      [result.insertId],
    );

    if (rows.length === 0) {
      throw new Error(
        "Call block copy succeeded but the copied record could not be retrieved",
      );
    }

    return rows[0];
  } catch (error: unknown) {
    // 5. Handle duplicate call_block_number.
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "ER_DUP_ENTRY"
    ) {
      throw AppError.conflict(
        "Call block number already exists under this domain",
      );
    }

    throw error;
  } finally {
    connection.release();
  }
};

export const toggleCallblockStatusService = async (
  call_block_uuid: string[],
): Promise<
  {
    call_block_uuid: string;
    callblock_enabled: number;
  }[]
> => {
  if (!Array.isArray(call_block_uuid) || call_block_uuid.length === 0) {
    throw new AppError("At least one callblock UUID must be provided", 400);
  }

  if (
    call_block_uuid.some(
      (uuid) => typeof uuid !== "string" || uuid.trim() === "",
    )
  ) {
    throw new AppError("Valid callblock UUIDs are required", 400);
  }

  const uniqueUuids = [...new Set(call_block_uuid.map((uuid) => uuid.trim()))];

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const placeholders = uniqueUuids.map(() => "?").join(", ");

    // 1. Lock requested announcement records.
    const [existingRows] = await connection.execute<RowDataPacket[]>(
      `
      SELECT call_block_uuid, call_block_enabled
      FROM call_block
      WHERE call_block_uuid IN (${placeholders})
      FOR UPDATE
      `,
      uniqueUuids,
    );

    // 2. Validate that all requested announcements exist.
    if (existingRows.length !== uniqueUuids.length) {
      throw new AppError("Callblock not found", 404);
    }

    // 3. Toggle announcement status.
    await connection.execute<ResultSetHeader>(
      `
      UPDATE call_block
      SET call_block_enabled = CASE
        WHEN call_block_enabled = 1 THEN 0
        WHEN call_block_enabled = 0 THEN 1
        ELSE call_block_enabled
      END
      WHERE call_block_uuid IN (${placeholders})
      `,
      uniqueUuids,
    );

    // 4. Fetch updated announcement records.
    const [updatedRows] = await connection.execute<RowDataPacket[]>(
      `
      SELECT
        call_block_uuid, call_block_enabled AS callblock_enabled
      FROM call_block
      WHERE call_block_uuid IN (${placeholders})
      `,
      uniqueUuids,
    );

    // 5. Commit transaction.
    await connection.commit();

    return updatedRows as {
      call_block_uuid: string;
      callblock_enabled: number;
    }[];
  } catch (error) {
    // 6. Rollback transaction if anything fails.
    await connection.rollback();

    throw error;
  } finally {
    // 7. Release connection.
    connection.release();
  }
};

export const updateCallBlockService = async (
  callBlockUuid: string,
  payload: UpdateCallBlockPayload,
): Promise<CallBlockRow> => {
  // 1. Update call block.
  await pool.execute<ResultSetHeader>(
    `
      UPDATE call_block
      SET
        call_block_direction = ?,
        extension_uuid = ?,
        call_block_name = ?,
        call_block_action = ?,
        call_block_country_code = ?,
        call_block_number = ?,
        call_block_enabled = ?,
        call_block_description = ?
      WHERE call_block_uuid = ?
      LIMIT 1
    `,
    [
      payload.call_block_direction,
      payload.extension_uuid,
      payload.call_block_name,
      payload.call_block_action,
      payload.call_block_country_code,
      payload.call_block_number,
      payload.call_block_enabled,
      payload.call_block_description,
      callBlockUuid,
    ],
  );

  // 2. Fetch updated record.
  const [rows] = await pool.execute<CallBlockRow[]>(
    `
      SELECT *
      FROM call_block
      WHERE call_block_uuid = ?
      LIMIT 1
    `,
    [callBlockUuid],
  );

  if (rows.length === 0) {
    throw AppError.notFound("Call block");
  }

  return rows[0];
};

export const deleteCallBlockService = async (
  callBlocks: string[],
): Promise<ResultSetHeader> => {
  if (callBlocks.length === 0) {
    throw new AppError("At least one callblock UUID must be provided");
  }

  const placeholders = callBlocks.map(() => "?").join(", ");

  const [result] = await pool.execute<ResultSetHeader>(
    `DELETE FROM ${TABLE} WHERE call_block_uuid IN (${placeholders})`,
    callBlocks,
  );

  return result;
};
