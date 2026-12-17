import { randomUUID } from "crypto";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import pool from "../config/db";
import type {
  AnnouncementListResult,
  AnnouncementRow,
  CreateAnnouncementPayload,
  CreatedAnnouncement,
} from "../types/announcement.types";
import {
  ActionOptionGroup,
  ActionOptionGroupRow,
} from "../types/announcement.types";
import { ListQuery } from "../types/extension.types";
import { AppError } from "../utils/AppError";

const TABLE = "announcements";

export const getPlayActionOptionsService = async (
  domainName: string,
): Promise<ActionOptionGroup[]> => {
  const [domain] = await pool.execute<RowDataPacket[]>(
    `
    SELECT * from domains WHERE domain = ?
    `,
    [domainName],
  );
  if (domain.length === 0) {
    throw AppError.notFound("Domain");
  }

  const domainId = domain[0].id;

  const query = `
    SELECT
    d.id AS domain_id,
    d.domain,
    f.id AS function_id,
    f.function_label AS label,
    a.id AS action_id,
    a.action_label,
    a.action_value

FROM domains d

INNER JOIN action_table a
    ON a.domain_id = d.id

INNER JOIN function_table f
    ON f.id = a.function_id

WHERE d.domain = ?

ORDER BY
    f.id,
    a.id;
  `;

  const [rows] = await pool.execute<ActionOptionGroupRow[]>(query, [domainId]);

  return rows.map((row) => ({
    label: row.label,
    options:
      typeof row.options === "string" ? JSON.parse(row.options) : row.options,
  }));
};

export const createAnnouncement = async (
  payload: CreateAnnouncementPayload,
): Promise<CreatedAnnouncement> => {
  const [domain] = await pool.execute<RowDataPacket[]>(
    `SELECT id FROM domains WHERE domain = ?`,
    [payload.domain_name],
  );

  if (domain.length === 0) {
    throw AppError.notFound("Domain");
  }

  const announcementUuid = randomUUID();

  const query = `
    INSERT INTO announcements (
      announcement_uuid,
      domain_name,
      phrase_description,
      phrase_details,
      phrase_enabled,
      phrase_language,
      phrase_name
    )
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  const values = [
    announcementUuid,
    domain[0].id,
    payload.phrase_description,
    JSON.stringify(payload.phrase_details),
    payload.phrase_enabled,
    payload.phrase_language,
    payload.phrase_name,
  ];

  const [result] = await pool.execute<ResultSetHeader>(query, values);

  if (result.affectedRows !== 1) {
    throw new Error("Announcement creation failed");
  }

  return {
    announcement_uuid: announcementUuid,
    domain_name: payload.domain_name,
    phrase_description: payload.phrase_description ?? null,
    phrase_details: payload.phrase_details,
    phrase_enabled: payload.phrase_enabled ?? true,
    phrase_language: payload.phrase_language,
    phrase_name: payload.phrase_name,
  };
};

export const getAnnouncementsService = async (
  query: ListQuery,
): Promise<AnnouncementListResult> => {
  const { page, pageSize, search, showAll, domain } = query;

  const offset = (page - 1) * pageSize;

  const searchableColumns = [
    "phrase_name",
    "phrase_description",
    "domain_name",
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
  const [rows] = await pool.execute<AnnouncementRow[]>(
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

  const data: AnnouncementRow[] = rows.map((row) => ({
    ...row,
    phrase_uuid: row.announcement_uuid,
    limit_max:
      row.limit_max == null || row.limit_max === ""
        ? "0"
        : String(row.limit_max),
    default: "false",
    phrase_enabled: row.phrase_enabled ? true : false,
  }));

  return {
    data,
    page,
    pageSize,
    total_records,
    total_pages,
  };
};

export const toogleAnnouncementStatusService = async (
  announcement_uuid: string[],
): Promise<
  {
    announcement_uuid: string;
    announcement_enabled: number;
  }[]
> => {
  if (!Array.isArray(announcement_uuid) || announcement_uuid.length === 0) {
    throw new AppError("At least one announcement UUID must be provided", 400);
  }

  if (
    announcement_uuid.some(
      (uuid) => typeof uuid !== "string" || uuid.trim() === "",
    )
  ) {
    throw new AppError("Valid announcement UUIDs are required", 400);
  }

  const uniqueUuids = [
    ...new Set(announcement_uuid.map((uuid) => uuid.trim())),
  ];

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const placeholders = uniqueUuids.map(() => "?").join(", ");

    // 1. Lock requested announcement records.
    const [existingRows] = await connection.execute<RowDataPacket[]>(
      `
      SELECT announcement_uuid, phrase_enabled
      FROM announcements
      WHERE announcement_uuid IN (${placeholders})
      FOR UPDATE
      `,
      uniqueUuids,
    );

    // 2. Validate that all requested announcements exist.
    if (existingRows.length !== uniqueUuids.length) {
      throw new AppError("Announcement not found", 404);
    }

    // 3. Toggle announcement status.
    await connection.execute<ResultSetHeader>(
      `
      UPDATE announcements
      SET phrase_enabled = CASE
        WHEN phrase_enabled = 1 THEN 0
        WHEN phrase_enabled = 0 THEN 1
        ELSE phrase_enabled
      END
      WHERE announcement_uuid IN (${placeholders})
      `,
      uniqueUuids,
    );

    // 4. Fetch updated announcement records.
    const [updatedRows] = await connection.execute<RowDataPacket[]>(
      `
      SELECT announcement_uuid, phrase_enabled AS announcement_enabled
      FROM announcements
      WHERE announcement_uuid IN (${placeholders})
      `,
      uniqueUuids,
    );

    // 5. Commit transaction.
    await connection.commit();

    return updatedRows as {
      announcement_uuid: string;
      announcement_enabled: number;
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

export const getAnnouncementService = async (
  announcement: string,
): Promise<AnnouncementRow | null> => {
  const [rows] = await pool.execute<AnnouncementRow[]>(
    `SELECT 
    announcements.*,
    domains.domain as domain_name
    FROM ${TABLE} AS announcements
    LEFT JOIN domains 
    ON announcements.domain_name = domains.id
    WHERE announcements.announcement_uuid = ?
    LIMIT 1`,
    [announcement],
  );

  if (rows.length === 0) {
    throw AppError.notFound("Announcement");
  }

  const data = {
    ...rows[0],
    phrase_enabled:
      (rows[0]?.phrase_enabled as unknown as number) === 0 ? false : true,
  };

  return data ?? null;
};

export const updateAnnouncement = async (
  announcementUuid: string,
  payload: Partial<CreateAnnouncementPayload>,
): Promise<AnnouncementRow> => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const updateColumns: Record<
      keyof Partial<CreateAnnouncementPayload>,
      string
    > = {
      domain_name: "", // Never update this column.
      phrase_description: "phrase_description",
      phrase_details: "phrase_details",
      phrase_enabled: "phrase_enabled",
      phrase_language: "phrase_language",
      phrase_name: "phrase_name",
    };

    const updates: string[] = [];
    const values: Array<string | boolean> = [];

    for (const [key, value] of Object.entries(payload) as [
      keyof CreateAnnouncementPayload,
      CreateAnnouncementPayload[keyof CreateAnnouncementPayload],
    ][]) {
      const column = updateColumns[key];

      if (!column || key === "domain_name") {
        continue;
      }

      updates.push(`${column} = ?`);

      values.push(
        key === "phrase_details"
          ? JSON.stringify(value ?? [])
          : (value as string | boolean),
      );
    }

    if (updates.length === 0) {
      throw AppError.validation("No valid fields provided for update");
    }

    const updateQuery = `
      UPDATE announcements
      SET ${updates.join(", ")}
      WHERE announcement_uuid = ?
      LIMIT 1
    `;

    await connection.execute<ResultSetHeader>(updateQuery, [
      ...values,
      announcementUuid,
    ]);

    // The UPDATE locks the matching row until this transaction ends.
    // This SELECT also distinguishes an unchanged row from a missing row.
    const [rows] = await connection.execute<AnnouncementRow[]>(
      `
        SELECT
          id,
          announcement_uuid,
          domain_name,
          phrase_description,
          phrase_details,
          phrase_enabled,
          phrase_language,
          phrase_name,
          created_at,
          updated_at
        FROM announcements
        WHERE announcement_uuid = ?
        LIMIT 1
        FOR UPDATE
      `,
      [announcementUuid],
    );

    if (rows.length === 0) {
      throw AppError.notFound("Announcement");
    }

    await connection.commit();

    return rows[0];
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

export const deleteAnnouncementService = async (
  announcements: string[],
): Promise<ResultSetHeader> => {
  if (announcements.length === 0) {
    throw new AppError("At least one announcement UUID must be provided");
  }

  const placeholders = announcements.map(() => "?").join(", ");

  const [result] = await pool.execute<ResultSetHeader>(
    `DELETE FROM ${TABLE} WHERE announcement_uuid IN (${placeholders})`,
    announcements,
  );

  return result;
};
