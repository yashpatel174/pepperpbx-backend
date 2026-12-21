import { randomUUID } from "crypto";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import pool from "../config/db";
import type {
  ConferenceCenterListItem,
  ConferenceCenterListQuery,
  ConferenceCenterListResult,
  ConferenceCenterPayload,
  ConferenceCenterRow,
  CreateConferenceCenterResult,
  UpdateConferenceCenterPayload,
  UpdateConferenceCenterResult,
} from "../types/conference_center.types";
import { AppError } from "../utils/AppError";

const TABLE = "conference_center";

const resolveDomainId = async (
  connection: import("mysql2/promise").PoolConnection,
  domainName: string,
): Promise<number> => {
  const [domainRows] = await connection.execute<RowDataPacket[]>(
    `SELECT id FROM domains WHERE domain = ? LIMIT 1`,
    [domainName],
  );

  if (domainRows.length === 0) {
    throw AppError.validation("Invalid domain_name: domain not found");
  }

  const domainId = Number(domainRows[0].id);
  if (!Number.isSafeInteger(domainId) || domainId <= 0) {
    throw new AppError("Invalid domain reference", 500, false);
  }

  return domainId;
};

const resolveGreetingId = async (
  connection: import("mysql2/promise").PoolConnection,
  domainId: number,
  greetingValue: string | number | null | undefined,
): Promise<number | null> => {
  if (greetingValue === null || greetingValue === undefined) {
    return null;
  }

  const [greetingRows] = await connection.execute<RowDataPacket[]>(
    `
      SELECT id
      FROM field_label_values
      WHERE domain = ?
        AND \`values\` = ?
      LIMIT 1
    `,
    [domainId, String(greetingValue)],
  );

  if (greetingRows.length === 0) {
    throw AppError.validation(
      "Invalid conference_center_greeting: greeting value not found for the selected domain",
    );
  }

  return Number(greetingRows[0].id);
};

const ensureUniqueExtension = async (
  connection: import("mysql2/promise").PoolConnection,
  domainId: number,
  extension: string,
  excludeConferenceCenterUuid?: string,
): Promise<void> => {
  const params: Array<string | number> = [domainId, extension];
  let sql = `
      SELECT conference_center_uuid
      FROM ${TABLE}
      WHERE domain_name = ?
        AND conference_center_extension = ?
  `;

  if (excludeConferenceCenterUuid) {
    sql += ` AND conference_center_uuid <> ?`;
    params.push(excludeConferenceCenterUuid);
  }

  sql += ` LIMIT 1`;

  const [existingRows] = await connection.execute<RowDataPacket[]>(sql, params);

  if (existingRows.length > 0) {
    throw AppError.duplicate("conferenceCenter");
  }
};

export const createConferenceCenterService = async (
  payload: ConferenceCenterPayload,
): Promise<CreateConferenceCenterResult> => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // Resolve domain string (domains.domain) to domains.id FK for conference_center.domain_name.
    const domainId = await resolveDomainId(connection, payload.domain_name);

    // Resolve greeting by matching payload value with field_label_values.`values` (scoped to resolved domain id).
    const conferenceCenterGreetingId = await resolveGreetingId(
      connection,
      domainId,
      payload.conference_center_greeting,
    );

    // Enforce uniqueness of extension within the same domain.
    await ensureUniqueExtension(
      connection,
      domainId,
      payload.conference_center_extension,
    );

    const conferenceCenterUuid = randomUUID();

    const [result] = await connection.execute<ResultSetHeader>(
      `
        INSERT INTO ${TABLE} (
          conference_center_uuid,
          conference_center_name,
          conference_center_extension,
          conference_center_greeting,
          conference_center_pin_length,
          conference_center_account_code,
          domain_name,
          conference_center_description,
          conference_center_enabled
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        conferenceCenterUuid,
        payload.conference_center_name,
        payload.conference_center_extension,
        conferenceCenterGreetingId,
        payload.conference_center_pin_length,
        payload.conference_center_account_code ?? null,
        domainId,
        payload.conference_center_description ?? null,
        payload.conference_center_enabled ?? true,
      ],
    );

    if (result.affectedRows !== 1) {
      throw new AppError("Failed to create conference center", 500, false);
    }

    const [rows] = await connection.execute<ConferenceCenterRow[]>(
      `
        SELECT
          conference_center_uuid,
          conference_center_name,
          conference_center_extension,
          conference_center_greeting,
          conference_center_pin_length,
          conference_center_account_code,
          domain_name,
          conference_center_description,
          conference_center_enabled
        FROM ${TABLE}
        WHERE conference_center_uuid = ?
        LIMIT 1
      `,
      [conferenceCenterUuid],
    );

    const created = rows[0];
    if (!created) {
      throw new AppError(
        "Conference center creation could not be verified",
        500,
        false,
      );
    }

    await connection.commit();

    return {
      result,
      data: {
        ...created,
        conference_center_enabled: Boolean(created.conference_center_enabled),
      },
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

export const updateConferenceCenterService = async (
  conferenceCenterUuid: string,
  payload: UpdateConferenceCenterPayload,
): Promise<UpdateConferenceCenterResult> => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [existingRows] = await connection.execute<ConferenceCenterRow[]>(
      `
        SELECT *
        FROM ${TABLE}
        WHERE conference_center_uuid = ?
        LIMIT 1
        FOR UPDATE
      `,
      [conferenceCenterUuid],
    );

    const existing = existingRows[0];
    if (!existing) {
      throw AppError.notFound("Conference center");
    }

    // Resolve domain (if provided) to domains.id; otherwise keep existing FK.
    const targetDomainId =
      payload.domain_name !== undefined
        ? await resolveDomainId(connection, payload.domain_name)
        : Number(existing.domain_name);

    // Resolve greeting when provided. If greeting is provided but domain is not, resolve against target domain (existing or new? existing here).
    let targetGreetingId: number | null =
      existing.conference_center_greeting as number | null;
    if (
      Object.prototype.hasOwnProperty.call(
        payload,
        "conference_center_greeting",
      )
    ) {
      targetGreetingId = await resolveGreetingId(
        connection,
        targetDomainId,
        payload.conference_center_greeting,
      );
    }

    const targetExtension =
      payload.conference_center_extension !== undefined
        ? payload.conference_center_extension
        : String(existing.conference_center_extension);

    // Re-check uniqueness when extension or domain changes (same-domain rule).
    if (
      payload.conference_center_extension !== undefined ||
      payload.domain_name !== undefined
    ) {
      await ensureUniqueExtension(
        connection,
        targetDomainId,
        targetExtension,
        conferenceCenterUuid,
      );
    }

    const nextValues = {
      conference_center_name:
        payload.conference_center_name ??
        String(existing.conference_center_name),
      conference_center_extension: targetExtension,
      conference_center_greeting: targetGreetingId,
      conference_center_pin_length:
        payload.conference_center_pin_length ??
        Number(existing.conference_center_pin_length),
      conference_center_account_code: Object.prototype.hasOwnProperty.call(
        payload,
        "conference_center_account_code",
      )
        ? (payload.conference_center_account_code ?? null)
        : (existing.conference_center_account_code as string | null),
      domain_name: targetDomainId,
      conference_center_description: Object.prototype.hasOwnProperty.call(
        payload,
        "conference_center_description",
      )
        ? (payload.conference_center_description ?? null)
        : (existing.conference_center_description as string | null),
      conference_center_enabled:
        payload.conference_center_enabled !== undefined
          ? payload.conference_center_enabled
          : Boolean(existing.conference_center_enabled),
    };

    const [result] = await connection.execute<ResultSetHeader>(
      `
        UPDATE ${TABLE}
        SET
          conference_center_name = ?,
          conference_center_extension = ?,
          conference_center_greeting = ?,
          conference_center_pin_length = ?,
          conference_center_account_code = ?,
          domain_name = ?,
          conference_center_description = ?,
          conference_center_enabled = ?
        WHERE conference_center_uuid = ?
        LIMIT 1
      `,
      [
        nextValues.conference_center_name,
        nextValues.conference_center_extension,
        nextValues.conference_center_greeting,
        nextValues.conference_center_pin_length,
        nextValues.conference_center_account_code,
        nextValues.domain_name,
        nextValues.conference_center_description,
        nextValues.conference_center_enabled,
        conferenceCenterUuid,
      ],
    );

    const [rows] = await connection.execute<ConferenceCenterRow[]>(
      `
        SELECT
          conference_center_uuid,
          conference_center_name,
          conference_center_extension,
          conference_center_greeting,
          conference_center_pin_length,
          conference_center_account_code,
          domain_name,
          conference_center_description,
          conference_center_enabled
        FROM ${TABLE}
        WHERE conference_center_uuid = ?
        LIMIT 1
      `,
      [conferenceCenterUuid],
    );

    const updated = rows[0];
    if (!updated) {
      throw AppError.notFound("Conference center");
    }

    await connection.commit();

    return {
      result,
      data: {
        ...updated,
        conference_center_enabled: Boolean(updated.conference_center_enabled),
      },
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

export const getConferenceCentersService = async (
  query: ConferenceCenterListQuery,
): Promise<ConferenceCenterListResult> => {
  const { page, pageSize, search, showAll, domainName } = query;
  const offset = (page - 1) * pageSize;

  const whereClauses: string[] = [];
  const whereValues: Array<string | number> = [];

  if (!showAll && domainName) {
    whereClauses.push("d.domain = ?");
    whereValues.push(domainName);
  }

  if (search) {
    const searchableColumns = [
      "cc.conference_center_name",
      "cc.conference_center_extension",
      "cc.conference_center_greeting",
      "cc.conference_center_description",
      "flv.`values`",
    ];

    whereClauses.push(
      `(${searchableColumns.map((column) => `${column} LIKE ?`).join(" OR ")})`,
    );
    whereValues.push(...searchableColumns.map(() => `%${search}%`));
  }

  const whereCondition = whereClauses.length
    ? `WHERE ${whereClauses.join(" AND ")}`
    : "";

  const joinSql = `
    FROM ${TABLE} cc
    LEFT JOIN domains d ON cc.domain_name = d.id
    LEFT JOIN field_label_values flv ON cc.conference_center_greeting = flv.id
  `;

  const [countRows] = await pool.execute<RowDataPacket[]>(
    `
      SELECT COUNT(*) AS total
      ${joinSql}
      ${whereCondition}
    `,
    whereValues,
  );

  const totalRecords = Number(countRows[0]?.total ?? 0);
  const totalPages = Math.ceil(totalRecords / pageSize);

  const [rows] = await pool.execute<RowDataPacket[]>(
    `
      SELECT
        cc.conference_center_uuid as conference_center_uuid,
        cc.conference_center_name,
        cc.conference_center_extension,
        flv.\`values\` AS conference_center_greeting,
        cc.conference_center_pin_length,
        cc.conference_center_enabled,
        cc.conference_center_description,
        d.domain AS domain_name
      ${joinSql}
      ${whereCondition}
      ORDER BY cc.conference_center_name ASC, cc.conference_center_extension ASC
      LIMIT ? OFFSET ?
    `,
    [...whereValues, pageSize, offset],
  );

  return {
    data: rows.map((row) => ({
      ...row,
      conference_center_uuid: String(row.conference_center_uuid ?? ""),
      conference_center_name: String(row.conference_center_name ?? ""),
      conference_center_extension: String(
        row.conference_center_extension ?? "",
      ),
      conference_center_greeting:
        row.conference_center_greeting === null ||
        row.conference_center_greeting === undefined
          ? null
          : (row.conference_center_greeting as string | number),
      conference_center_pin_length: Number(
        row.conference_center_pin_length ?? 0,
      ),
      conference_center_enabled: Boolean(row.conference_center_enabled),
      conference_center_description:
        row.conference_center_description === null ||
        row.conference_center_description === undefined
          ? null
          : String(row.conference_center_description),
      domain_name: String(row.domain_name ?? ""),
    })),
    page,
    pageSize,
    total_records: totalRecords,
    total_pages: totalPages,
  };
};

export const toggleConferenceCenterStatusService = async (
  conferenceCenterUuids: string[],
): Promise<{ conference_center_uuid: string; conference_center_enabled: number | boolean }[]> => {
  if (conferenceCenterUuids.length === 0) {
    throw AppError.validation("At least one conference center UUID must be provided");
  }

  const uniqueUuids = [...new Set(conferenceCenterUuids)];
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const placeholders = uniqueUuids.map(() => "?").join(", ");

    const [existingRows] = await connection.execute<RowDataPacket[]>(
      `
      SELECT conference_center_uuid, conference_center_enabled
      FROM ${TABLE}
      WHERE conference_center_uuid IN (${placeholders})
      FOR UPDATE
      `,
      uniqueUuids,
    );

    if (existingRows.length !== uniqueUuids.length) {
      throw AppError.notFound("Conference center");
    }

    await connection.execute<ResultSetHeader>(
      `
      UPDATE ${TABLE}
      SET conference_center_enabled = CASE
        WHEN conference_center_enabled = 1 THEN 0
        WHEN conference_center_enabled = 0 THEN 1
        ELSE conference_center_enabled
      END
      WHERE conference_center_uuid IN (${placeholders})
      `,
      uniqueUuids,
    );

    const [updatedRows] = await connection.execute<RowDataPacket[]>(
      `
      SELECT conference_center_uuid, conference_center_enabled
      FROM ${TABLE}
      WHERE conference_center_uuid IN (${placeholders})
      `,
      uniqueUuids,
    );

    await connection.commit();

    return updatedRows.map((row) => ({
      conference_center_uuid: String(row.conference_center_uuid),
      conference_center_enabled:
        typeof row.conference_center_enabled === "number"
          ? row.conference_center_enabled
          : Boolean(row.conference_center_enabled),
    }));
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

export const deleteConferenceCenterService = async (
  conferenceCenterUuids: string[],
): Promise<ResultSetHeader> => {
  if (conferenceCenterUuids.length === 0) {
    throw AppError.validation("At least one conference center UUID must be provided");
  }

  const placeholders = conferenceCenterUuids.map(() => "?").join(", ");
  const [result] = await pool.execute<ResultSetHeader>(
    `DELETE FROM ${TABLE} WHERE conference_center_uuid IN (${placeholders})`,
    conferenceCenterUuids,
  );

  return result;
};

export const getConferenceCenterByUuidService = async (
  conferenceCenterUuid: string,
): Promise<ConferenceCenterListItem | null> => {
  const [rows] = await pool.execute<RowDataPacket[]>(
    `
      SELECT
        cc.conference_center_uuid,
        cc.conference_center_name,
        cc.conference_center_extension,
        flv.\`values\` AS conference_center_greeting,
        cc.conference_center_pin_length,
        cc.conference_center_enabled,
        cc.conference_center_description,
        d.domain AS domain_name
      FROM conference_center cc
      LEFT JOIN domains d ON cc.domain_name = d.id
      LEFT JOIN field_label_values flv ON cc.conference_center_greeting = flv.id
      WHERE cc.conference_center_uuid = ?
      LIMIT 1
    `,
    [conferenceCenterUuid],
  );

  const row = rows[0];
  if (!row) {
    return null;
  }

  return {
    conference_center_uuid: row.conference_center_uuid,
    conference_center_name: String(row.conference_center_name ?? ""),
    conference_center_extension: String(row.conference_center_extension ?? ""),
    conference_center_greeting:
      row.conference_center_greeting === null ||
      row.conference_center_greeting === undefined
        ? null
        : (row.conference_center_greeting as string | number),
    conference_center_pin_length: Number(row.conference_center_pin_length ?? 0),
    conference_center_enabled: Boolean(row.conference_center_enabled),
    conference_center_description:
      row.conference_center_description === null ||
      row.conference_center_description === undefined
        ? null
        : String(row.conference_center_description),
    domain_name: String(row.domain_name ?? ""),
  };
};
