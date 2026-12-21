import { randomUUID } from "crypto";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import pool from "../config/db";
import { CONFERENCE_COLUMNS } from "../constants/columns";
import type {
  ConferenceDetail,
  ConferenceListQuery,
  ConferenceListResult,
  ConferencePayload,
  ConferenceRow,
  CreateConferenceResult,
  UpdateConferencePayload,
  UpdateConferenceResult,
} from "../types/conference.types";
import { AppError } from "../utils/AppError";

const TABLE = "conferences";

export const createConferenceService = async (
  payload: ConferencePayload,
): Promise<CreateConferenceResult> => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // Resolve domain string (domains.domain) to domains.id FK for conferences.domain_name.
    const [domainRows] = await connection.execute<RowDataPacket[]>(
      `SELECT id FROM domains WHERE domain = ? LIMIT 1`,
      [payload.domain_name],
    );

    if (domainRows.length === 0) {
      throw AppError.validation("Invalid domain_name: domain not found");
    }

    const domainId = Number(domainRows[0].id);
    if (!Number.isSafeInteger(domainId) || domainId <= 0) {
      throw new AppError("Invalid domain reference", 500, false);
    }

    // Enforce uniqueness of conference_extension within the same domain.
    const [existingRows] = await connection.execute<RowDataPacket[]>(
      `
        SELECT conference_uuid
        FROM ${TABLE}
        WHERE domain_name = ?
          AND conference_extension = ?
        LIMIT 1
      `,
      [domainId, payload.conference_extension],
    );

    if (existingRows.length > 0) {
      throw AppError.duplicate("conference");
    }

    const conferenceUuid = randomUUID();

    const [result] = await connection.execute<ResultSetHeader>(
      `
        INSERT INTO ${TABLE} (
          conference_uuid,
          conference_name,
          conference_extension,
          conference_pin_number,
          conference_profile,
          conference_flags,
          conference_email_address,
          conference_account_code,
          domain_name,
          conference_order,
          conference_description,
          conference_enabled
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        conferenceUuid,
        payload.conference_name,
        payload.conference_extension,
        payload.conference_pin_number ?? null,
        payload.conference_profile ?? null,
        payload.conference_flags ?? null,
        payload.conference_email_address ?? null,
        payload.conference_account_code ?? null,
        domainId,
        payload.conference_order ?? null,
        payload.conference_description ?? null,
        payload.conference_enabled ?? true,
      ],
    );

    if (result.affectedRows !== 1) {
      throw new AppError("Failed to create conference", 500, false);
    }

    const [rows] = await connection.execute<ConferenceRow[]>(
      `
        SELECT
          conference_uuid,
          conference_name,
          conference_extension,
          conference_pin_number,
          conference_profile,
          conference_flags,
          conference_email_address,
          conference_account_code,
          domain_name,
          conference_order,
          conference_description,
          conference_enabled,
          created_at,
          updated_at
        FROM ${TABLE}
        WHERE conference_uuid = ?
        LIMIT 1
      `,
      [conferenceUuid],
    );

    const created = rows[0];
    if (!created) {
      throw new AppError(
        "Conference creation could not be verified",
        500,
        false,
      );
    }

    await connection.commit();

    return {
      result,
      data: {
        ...created,
        conference_enabled: Boolean(created.conference_enabled),
      },
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

export const updateConferenceService = async (
  conferenceUuid: string,
  payload: UpdateConferencePayload,
): Promise<UpdateConferenceResult> => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [existingRows] = await connection.execute<ConferenceRow[]>(
      `
        SELECT *
        FROM ${TABLE}
        WHERE conference_uuid = ?
        LIMIT 1
        FOR UPDATE
      `,
      [conferenceUuid],
    );

    const existing = existingRows[0];
    if (!existing) {
      throw AppError.notFound("Conference");
    }

    const domainId = Number(existing.domain_name);
    const targetExtension =
      payload.conference_extension ?? String(existing.conference_extension);

    // Enforce same-domain uniqueness when extension changes.
    if (
      payload.conference_extension !== undefined &&
      targetExtension !== String(existing.conference_extension)
    ) {
      const [dupRows] = await connection.execute<RowDataPacket[]>(
        `
          SELECT conference_uuid
          FROM ${TABLE}
          WHERE domain_name = ?
            AND conference_extension = ?
            AND conference_uuid <> ?
          LIMIT 1
        `,
        [domainId, targetExtension, conferenceUuid],
      );

      if (dupRows.length > 0) {
        throw AppError.duplicate("conference");
      }
    }

    const nextValues = {
      conference_name:
        payload.conference_name ?? String(existing.conference_name),
      conference_extension: targetExtension,
      conference_pin_number: Object.prototype.hasOwnProperty.call(
        payload,
        "conference_pin_number",
      )
        ? (payload.conference_pin_number ?? null)
        : (existing.conference_pin_number as string | null),
      conference_profile: Object.prototype.hasOwnProperty.call(
        payload,
        "conference_profile",
      )
        ? (payload.conference_profile ?? null)
        : (existing.conference_profile as string | null),
      conference_flags: Object.prototype.hasOwnProperty.call(
        payload,
        "conference_flags",
      )
        ? (payload.conference_flags ?? null)
        : (existing.conference_flags as string | null),
      conference_email_address: Object.prototype.hasOwnProperty.call(
        payload,
        "conference_email_address",
      )
        ? (payload.conference_email_address ?? null)
        : (existing.conference_email_address as string | null),
      conference_account_code: Object.prototype.hasOwnProperty.call(
        payload,
        "conference_account_code",
      )
        ? (payload.conference_account_code ?? null)
        : (existing.conference_account_code as string | null),
      conference_order: Object.prototype.hasOwnProperty.call(
        payload,
        "conference_order",
      )
        ? (payload.conference_order ?? null)
        : (existing.conference_order as number | null),
      conference_description: Object.prototype.hasOwnProperty.call(
        payload,
        "conference_description",
      )
        ? (payload.conference_description ?? null)
        : (existing.conference_description as string | null),
      conference_enabled:
        payload.conference_enabled !== undefined
          ? payload.conference_enabled
          : Boolean(existing.conference_enabled),
    };

    const [result] = await connection.execute<ResultSetHeader>(
      `
        UPDATE ${TABLE}
        SET
          conference_name = ?,
          conference_extension = ?,
          conference_pin_number = ?,
          conference_profile = ?,
          conference_flags = ?,
          conference_email_address = ?,
          conference_account_code = ?,
          conference_order = ?,
          conference_description = ?,
          conference_enabled = ?
        WHERE conference_uuid = ?
        LIMIT 1
      `,
      [
        nextValues.conference_name,
        nextValues.conference_extension,
        nextValues.conference_pin_number,
        nextValues.conference_profile,
        nextValues.conference_flags,
        nextValues.conference_email_address,
        nextValues.conference_account_code,
        nextValues.conference_order,
        nextValues.conference_description,
        nextValues.conference_enabled,
        conferenceUuid,
      ],
    );

    const [rows] = await connection.execute<ConferenceRow[]>(
      `
        SELECT
          conference_uuid,
          conference_name,
          conference_extension,
          conference_pin_number,
          conference_profile,
          conference_flags,
          conference_email_address,
          conference_account_code,
          domain_name,
          conference_order,
          conference_description,
          conference_enabled,
          created_at,
          updated_at
        FROM ${TABLE}
        WHERE conference_uuid = ?
        LIMIT 1
      `,
      [conferenceUuid],
    );

    const updated = rows[0];
    if (!updated) {
      throw AppError.notFound("Conference");
    }

    await connection.commit();

    return {
      result,
      data: {
        ...updated,
        conference_enabled: Boolean(updated.conference_enabled),
      },
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

export const getConferencesService = async (
  query: ConferenceListQuery,
): Promise<ConferenceListResult> => {
  const { page, pageSize, search, showAll, domainName } = query;
  const offset = (page - 1) * pageSize;

  const whereClauses: string[] = [];
  const whereValues: Array<string | number> = [];

  // If showAll is false and domainName is provided, fetch only that domain.
  if (!showAll && domainName) {
    whereClauses.push("d.domain = ?");
    whereValues.push(domainName);
  }

  if (search) {
    // Searchable columns as requested for conferences: conference_name, conference_extension,
    // conference_profile, conference_description, domain_name
    const searchableColumns = [
      "c.conference_name",
      "c.conference_extension",
      "c.conference_profile",
      "c.conference_description",
      "d.domain",
    ];
    whereClauses.push(
      `(${searchableColumns.map((col) => `${col} LIKE ?`).join(" OR ")})`,
    );
    whereValues.push(...searchableColumns.map(() => `%${search}%`));
  }

  const whereCondition = whereClauses.length
    ? `WHERE ${whereClauses.join(" AND ")}`
    : "";
  const joinSql = `
    FROM ${TABLE} c
    LEFT JOIN domains d ON c.domain_name = d.id
  `;

  const [countRows] = await pool.execute<RowDataPacket[]>(
    `SELECT COUNT(*) AS total ${joinSql} ${whereCondition}`,
    whereValues,
  );
  const totalRecords = Number(countRows[0]?.total ?? 0);
  const totalPages = Math.ceil(totalRecords / pageSize);

  const [rows] = await pool.execute<RowDataPacket[]>(
    `
      SELECT
        c.conference_uuid,
        c.conference_name,
        c.conference_extension,
        c.conference_pin_number,
        c.conference_profile,
        c.conference_email_address,
        c.conference_account_code,
        d.domain AS domain_name,
        c.conference_order,
        c.conference_description,
        c.conference_enabled
      ${joinSql}
      ${whereCondition}
      ORDER BY c.conference_order ASC, c.conference_name ASC, c.conference_extension ASC
      LIMIT ? OFFSET ?
    `,
    [...whereValues, pageSize, offset],
  );

  return {
    data: rows.map((row) => ({
      conference_uuid: String(row.conference_uuid ?? ""),
      conference_name: String(row.conference_name ?? ""),
      conference_extension: String(row.conference_extension ?? ""),
      conference_pin_number:
        row.conference_pin_number == null
          ? null
          : String(row.conference_pin_number),
      conference_profile:
        row.conference_profile == null ? null : String(row.conference_profile),
      conference_email_address:
        row.conference_email_address == null
          ? null
          : String(row.conference_email_address),
      conference_account_code:
        row.conference_account_code == null
          ? null
          : String(row.conference_account_code),
      domain_name: String(row.domain_name ?? ""),
      conference_order:
        row.conference_order == null ? null : Number(row.conference_order),
      conference_description:
        row.conference_description == null
          ? null
          : String(row.conference_description),
      conference_enabled: Boolean(row.conference_enabled),
    })),
    page,
    pageSize,
    total_records: totalRecords,
    total_pages: totalPages,
  };
};

export const getConferenceByUuidService = async (
  conferenceUuid: string,
): Promise<ConferenceDetail> => {
  const [rows] = await pool.execute<RowDataPacket[]>(
    `
      SELECT
        c.conference_uuid,
        c.conference_name,
        c.conference_extension,
        c.conference_pin_number,
        c.conference_profile,
        c.conference_flags,
        c.conference_email_address,
        c.conference_account_code,
        d.domain AS domain_name,
        c.conference_order,
        c.conference_description,
        c.conference_enabled,
        c.created_at,
        c.updated_at
      FROM ${TABLE} c
      LEFT JOIN domains d ON c.domain_name = d.id
      WHERE c.conference_uuid = ?
      LIMIT 1
    `,
    [conferenceUuid],
  );

  const row = rows[0];
  if (!row) {
    throw AppError.notFound("Conference");
  }

  return {
    conference_uuid: String(row.conference_uuid),
    conference_name: String(row.conference_name ?? ""),
    conference_extension: String(row.conference_extension ?? ""),
    conference_pin_number:
      row.conference_pin_number == null
        ? null
        : String(row.conference_pin_number),
    conference_profile:
      row.conference_profile == null ? null : String(row.conference_profile),
    conference_flags:
      row.conference_flags == null ? null : String(row.conference_flags),
    conference_email_address:
      row.conference_email_address == null
        ? null
        : String(row.conference_email_address),
    conference_account_code:
      row.conference_account_code == null
        ? null
        : String(row.conference_account_code),
    domain_name: String(row.domain_name ?? ""),
    conference_order:
      row.conference_order == null ? null : Number(row.conference_order),
    conference_description:
      row.conference_description == null
        ? null
        : String(row.conference_description),
    conference_enabled: Boolean(row.conference_enabled),
    created_at:
      row.created_at == null ? null : (row.created_at as Date | string),
    updated_at:
      row.updated_at == null ? null : (row.updated_at as Date | string),
  };
};

export const updateConferenceStatusService = async (
  conferenceUuids: string[],
): Promise<
  { conference_uuid: string; conference_enabled: number | boolean }[]
> => {
  if (conferenceUuids.length === 0) {
    throw AppError.validation("At least one conference UUID must be provided");
  }

  const uniqueUuids = [...new Set(conferenceUuids)];
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const placeholders = uniqueUuids.map(() => "?").join(", ");

    const [existingRows] = await connection.execute<RowDataPacket[]>(
      `
      SELECT conference_uuid, conference_enabled
      FROM ${TABLE}
      WHERE conference_uuid IN (${placeholders})
      FOR UPDATE
      `,
      uniqueUuids,
    );

    if (existingRows.length !== uniqueUuids.length) {
      throw AppError.notFound("Conference");
    }

    await connection.execute<ResultSetHeader>(
      `
      UPDATE ${TABLE}
      SET conference_enabled = CASE
        WHEN conference_enabled = 1 THEN 0
        WHEN conference_enabled = 0 THEN 1
        ELSE conference_enabled
      END
      WHERE conference_uuid IN (${placeholders})
      `,
      uniqueUuids,
    );

    const [updatedRows] = await connection.execute<RowDataPacket[]>(
      `
      SELECT conference_uuid, conference_enabled
      FROM ${TABLE}
      WHERE conference_uuid IN (${placeholders})
      `,
      uniqueUuids,
    );

    await connection.commit();

    return updatedRows.map((row) => ({
      conference_uuid: String(row.conference_uuid),
      conference_enabled:
        typeof row.conference_enabled === "number"
          ? row.conference_enabled
          : Boolean(row.conference_enabled),
    }));
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

export const deleteConferencesService = async (
  conferenceUuids: string[],
): Promise<ResultSetHeader> => {
  if (conferenceUuids.length === 0) {
    throw AppError.validation("At least one conference UUID must be provided");
  }

  const placeholders = conferenceUuids.map(() => "?").join(", ");
  const [result] = await pool.execute<ResultSetHeader>(
    `DELETE FROM ${TABLE} WHERE conference_uuid IN (${placeholders})`,
    conferenceUuids,
  );

  return result;
};

export const copyConferenceService = async (
  conference_uuid: string,
  conference_name: string,
  conference_extension: string,
): Promise<ConferenceDetail> => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // 1. Lock and fetch the source conference data.
    const sourceColumns = CONFERENCE_COLUMNS.map(
      (column) => `\`${column}\``,
    ).join(", ");
    const [sourceRows] = await connection.execute<ConferenceRow[]>(
      `
        SELECT ${sourceColumns}
        FROM ${TABLE}
        WHERE conference_uuid = ?
        LIMIT 1
        FOR UPDATE
      `,
      [conference_uuid],
    );

    const source = sourceRows[0];
    if (!source) {
      throw AppError.notFound("Conference");
    }

    const domainId = Number(source.domain_name);
    if (!Number.isSafeInteger(domainId) || domainId <= 0) {
      throw new AppError("Conference domain is invalid", 500, false);
    }

    const [domainRows] = await connection.execute<RowDataPacket[]>(
      `SELECT domain FROM domains WHERE id = ? LIMIT 1`,
      [domainId],
    );
    const domainRow = domainRows[0];
    if (!domainRow) {
      throw AppError.validation("Conference domain is invalid");
    }

    // 2. Ensure newExtension is unused under the source conference's domain.
    const [duplicateRows] = await connection.execute<RowDataPacket[]>(
      `
        SELECT conference_uuid
        FROM ${TABLE}
        WHERE domain_name = ?
          AND conference_extension = ?
        LIMIT 1
        FOR UPDATE
      `,
      [domainId, conference_extension],
    );

    if (duplicateRows.length > 0) {
      throw AppError.duplicate("conference");
    }

    // 3. Replicate all source fields, replacing name and extension.
    const values = CONFERENCE_COLUMNS.map((column) => {
      if (column === "conference_name") return conference_name;
      if (column === "conference_extension") return conference_extension;
      return source[column];
    });
    const insertColumns = ["conference_uuid", ...CONFERENCE_COLUMNS]
      .map((column) => `\`${column}\``)
      .join(", ");
    const insertPlaceholders = CONFERENCE_COLUMNS.map(() => "?").join(", ");
    const newConferenceUuid = randomUUID();

    const [insertResult] = await connection.execute<ResultSetHeader>(
      `
        INSERT INTO ${TABLE} (${insertColumns})
        VALUES (?, ${insertPlaceholders})
      `,
      [newConferenceUuid, ...values],
    );

    if (insertResult.affectedRows !== 1) {
      throw new AppError("Conference copy failed", 500, false);
    }

    // 4. Fetch the replicated conference with the resolved domain string.
    const [copiedRows] = await connection.execute<RowDataPacket[]>(
      `
        SELECT
          c.conference_uuid,
          c.conference_name,
          c.conference_extension,
          c.conference_pin_number,
          c.conference_profile,
          c.conference_flags,
          c.conference_email_address,
          c.conference_account_code,
          d.domain AS domain_name,
          c.conference_order,
          c.conference_description,
          c.conference_enabled,
          c.created_at,
          c.updated_at
        FROM ${TABLE} c
        LEFT JOIN domains d ON c.domain_name = d.id
        WHERE c.conference_uuid = ?
        LIMIT 1
      `,
      [newConferenceUuid],
    );

    const copied = copiedRows[0];
    if (!copied) {
      throw new AppError(
        "Conference copy succeeded but replicated record could not be retrieved",
        500,
        false,
      );
    }

    await connection.commit();

    return {
      conference_uuid: String(copied.conference_uuid),
      conference_name: String(copied.conference_name ?? ""),
      conference_extension: String(copied.conference_extension ?? ""),
      conference_pin_number:
        copied.conference_pin_number == null
          ? null
          : String(copied.conference_pin_number),
      conference_profile:
        copied.conference_profile == null
          ? null
          : String(copied.conference_profile),
      conference_flags:
        copied.conference_flags == null
          ? null
          : String(copied.conference_flags),
      conference_email_address:
        copied.conference_email_address == null
          ? null
          : String(copied.conference_email_address),
      conference_account_code:
        copied.conference_account_code == null
          ? null
          : String(copied.conference_account_code),
      domain_name: String(copied.domain_name ?? domainRow.domain),
      conference_order:
        copied.conference_order == null
          ? null
          : Number(copied.conference_order),
      conference_description:
        copied.conference_description == null
          ? null
          : String(copied.conference_description),
      conference_enabled: Boolean(copied.conference_enabled),
      created_at:
        copied.created_at == null ? null : (copied.created_at as Date | string),
      updated_at:
        copied.updated_at == null ? null : (copied.updated_at as Date | string),
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};
