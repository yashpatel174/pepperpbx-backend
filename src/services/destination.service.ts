import { PoolConnection, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import pool from "../config/db";
import type {
  CopyDestinationInput,
  CopyDestinationResult,
  CreatedDestination,
  DestinationDetails,
  DestinationDetailsResponse,
  DestinationListResult,
  DestinationPayload,
  DestinationRow,
  DestinationType,
  UpdateDestinationPayload,
} from "../types/destination.types";
import { AppError } from "../utils/AppError";

import { randomUUID } from "node:crypto";
import type {
  ActionOptionGroup,
  ActionOptionRow,
  ActionOptionsByDomain,
} from "../types/destination.types";
import { ListQuery } from "../types/extension.types";
import { UPDATE_COLUMNS } from "../constants/columns";
import { validateDestinationConditions } from "../validators/destination.validator";

const TABLE = "destinations";

const GET_ACTION_OPTIONS_QUERY = `
  SELECT
    d.domain AS domain,

    g.id AS group_id,
    g.label AS group_label,
    g.sort_order AS group_order,

    o.id AS option_id,
    o.label AS option_label,
    o.value AS option_value,
    o.sort_order AS option_order

  FROM domains AS d

  LEFT JOIN action_option_groups AS g
    ON g.domain_id = d.id

  LEFT JOIN action_options AS o
    ON o.group_id = g.id

  WHERE d.domain = ?

  ORDER BY
    g.sort_order ASC,
    g.id ASC,
    o.sort_order ASC,
    o.id ASC
`;

export const getActionOptionsService = async (
  domainName: string,
): Promise<ActionOptionsByDomain> => {
  const [rows] = await pool.execute<(ActionOptionRow & RowDataPacket)[]>(
    GET_ACTION_OPTIONS_QUERY,
    [domainName],
  );

  // Domain does not exist.
  if (rows.length === 0) {
    throw AppError.notFound(domainName);
  }

  const groups: ActionOptionGroup[] = [];

  const groupMap = new Map<number, ActionOptionGroup>();

  for (const row of rows) {
    // Domain exists, but has no groups.
    if (row.group_id === null) {
      continue;
    }

    let group = groupMap.get(row.group_id);

    if (!group) {
      if (row.group_label === null) {
        throw new Error(`Invalid action option group data: ${row.group_id}`);
      }

      group = {
        label: row.group_label,
        options: [],
      };

      groupMap.set(row.group_id, group);
      groups.push(group);
    }

    // Group exists, but has no options.
    if (row.option_id === null) {
      continue;
    }

    if (row.option_label === null || row.option_value === null) {
      throw new Error(`Invalid action option data: ${row.option_id}`);
    }

    group.options.push({
      label: row.option_label,
      value: row.option_value,
    });
  }

  return {
    [domainName]: groups,
  };
};

export const createDestinationService = async (
  payload: DestinationPayload,
): Promise<CreatedDestination> => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const sql = `
      INSERT INTO destinations (
        destination_accountcode,
        destination_action,
        destination_alternate_action,
        destination_area_code,
        destination_caller_id_name,
        destination_caller_id_number,
        destination_cid_name_prefix,
        destination_context,
        destination_description,
        destination_distinctive_ring,
        destination_enabled,
        destination_hold_music,
        destination_number,
        destination_order,
        destination_prefix,
        destination_record,
        destination_trunk_prefix,
        destination_type,
        destination_type_emergency,
        destination_type_fax,
        destination_type_text,
        destination_type_voice,
        domain_name,
        fax_uuid,
        sms_enabled
      )
      VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?
      )
    `;

    const query = `
      SELECT * from domains where domain = ?
    `;

    const [domain] = await pool.execute<RowDataPacket[]>(query, [
      payload.domain_name,
    ]);

    if (domain.length === 0) {
      throw AppError.notFound("Domain");
    }

    const values = [
      payload.destination_accountcode ?? null,
      payload.destination_action ?? null,
      payload.destination_alternate_action ?? null,
      payload.destination_area_code ?? null,
      payload.destination_caller_id_name ?? null,
      payload.destination_caller_id_number ?? null,
      payload.destination_cid_name_prefix ?? null,
      payload.destination_context ?? null,
      payload.destination_description ?? null,
      payload.destination_distinctive_ring ?? null,

      payload.destination_enabled ?? false,
      payload.destination_hold_music ?? null,
      payload.destination_number,
      payload.destination_order,
      payload.destination_prefix ?? null,
      payload.destination_record ?? false,
      payload.destination_trunk_prefix ?? null,
      payload.destination_type ?? "inbound",
      payload.destination_type_emergency ?? false,
      payload.destination_type_fax ?? false,
      payload.destination_type_text ?? false,
      payload.destination_type_voice ?? false,
      domain[0].id,
      payload.fax_uuid ?? null,
      payload.sms_enabled ?? false,
    ];

    const [result] = await connection.execute<ResultSetHeader>(sql, values);

    const [rows] = await connection.execute<CreatedDestination[]>(
      `
        SELECT
          id,
          destination_uuid,
          destination_number,
          destination_order,
          destination_type,
          domain_name
        FROM destinations
        WHERE id = ?
        LIMIT 1
      `,
      [result.insertId],
    );

    if (!rows.length) {
      throw new Error("Destination was inserted but could not be retrieved");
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

export const getDestinationService = async (
  query: ListQuery,
): Promise<DestinationListResult> => {
  const { page, pageSize, search, showAll, domain } = query;

  const offset = (page - 1) * pageSize;

  const searchableColumns = [
    "destination_context",
    "destination_description",
    "destination_number",
    "destination_action",
    "domain_name",
    "destination_prefix",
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
  const [rows] = await pool.execute<DestinationRow[]>(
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

  const data: DestinationRow[] = rows.map((row) => ({
    ...row,
    destination_uuid: row.destination_uuid,
    limit_max:
      row.limit_max == null || row.limit_max === ""
        ? "0"
        : String(row.limit_max),
    call_timeout:
      row.call_timeout == null || row.call_timeout === ""
        ? null
        : String(row.call_timeout),
    sip_force_expires:
      row.sip_force_expires == null || row.sip_force_expires === ""
        ? null
        : String(row.sip_force_expires),
    default: "false",
    status: row.status === "active" ? "enabled" : "disabled",
  }));

  return {
    data,
    page,
    pageSize,
    total_records,
    total_pages,
  };
};

export const getDestinationDetailsService = async (
  destinationUuid: string,
): Promise<DestinationDetailsResponse> => {
  const [rows] = await pool.execute<DestinationDetails[]>(
    `
    SELECT
      d.id,
      d.destination_uuid,
      d.destination_accountcode,
      d.destination_action,
      d.destination_alternate_action,
      d.destination_area_code,
      d.destination_caller_id_name,
      d.destination_caller_id_number,
      d.destination_cid_name_prefix,
      d.destination_context,
      d.destination_description,
      d.destination_distinctive_ring,
      d.destination_enabled,
      d.destination_hold_music,
      d.destination_number,
      d.destination_order,
      d.destination_prefix,
      d.destination_record,
      d.destination_trunk_prefix,
      d.destination_type,
      d.destination_type_emergency,
      d.destination_type_fax,
      d.destination_type_text,
      d.destination_type_voice,
      dm.domain AS domain_name,
      d.fax_uuid,
      d.sms_enabled,
      d.created_at,
      d.updated_at
    FROM destinations d
    INNER JOIN domains dm
      ON dm.id = d.domain_name
    WHERE d.destination_uuid = ?
    LIMIT 1
  `,
    [destinationUuid],
  );

  if (rows.length === 0) {
    throw AppError.notFound("Destination");
  }

  const fetchedData = rows[0];

  const data: DestinationDetailsResponse = {
    ...fetchedData,
    destination_enabled: fetchedData.destination_enabled === 1,
    destination_record: fetchedData.destination_record === 1,
    destination_type_emergency: fetchedData.destination_type_emergency === 1,
    destination_type_fax: fetchedData.destination_type_fax === 1,
    destination_type_text: fetchedData.destination_type_text === 1,
    destination_type_voice: fetchedData.destination_type_voice === 1,
    sms_enabled: fetchedData.sms_enabled === 1,
  };

  return data ?? null;
};

export const updateDestinationService = async (
  destinationUuid: string,
  payload: UpdateDestinationPayload,
): Promise<DestinationDetails> => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // 1. Lock and retrieve the existing destination.
    const [existingRows] = await connection.execute<DestinationDetails[]>(
      `
      SELECT *
      FROM destinations
      WHERE destination_uuid = ?
      LIMIT 1
      FOR UPDATE
      `,
      [destinationUuid],
    );

    const existingDestination = existingRows[0];

    if (!existingDestination) {
      throw AppError.notFound("Destination");
    }

    // 2. Merge existing values with incoming values.
    const updatedDestination = {
      ...existingDestination,
      ...payload,
    };

    // 3. Validate the final destination state.
    validateDestinationConditions({
      destination_type: updatedDestination.destination_type as DestinationType,
      fax_uuid: updatedDestination.fax_uuid,
      destination_action: updatedDestination.destination_action,
      destination_alternate_action:
        updatedDestination.destination_alternate_action,
    });

    // 4. Build dynamic UPDATE from the fixed allowlist.
    const fields = UPDATE_COLUMNS.filter((column) =>
      Object.prototype.hasOwnProperty.call(payload, column),
    );

    if (fields.length > 0) {
      const setClause = fields.map((field) => `\`${field}\` = ?`).join(", ");

      const values = fields.map(
        (field) => payload[field],
      ) as (string | number | boolean | null)[];

      const sql = `
        UPDATE destinations
        SET ${setClause}
        WHERE destination_uuid = ?
        LIMIT 1
      `;

      await connection.execute<ResultSetHeader>(sql, [
        ...values,
        destinationUuid,
      ]);
    }

    // 5. Retrieve the updated destination.
    const [updatedRows] = await connection.execute<DestinationDetails[]>(
      `
          SELECT *
          FROM destinations
          WHERE destination_uuid = ?
          LIMIT 1
        `,
      [destinationUuid],
    );

    if (!updatedRows.length) {
      throw AppError.notFound("Destination");
    }

    await connection.commit();

    return updatedRows[0];
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

export const toggleDestinationStatusService = async (
  destinationUuid: string,
): Promise<{
  destination_uuid: string;
  destination_enabled: number;
  destination_number: number;
  status: string;
}> => {
  const connection: PoolConnection = await pool.getConnection();

  let transactionStarted = false;

  try {
    await connection.beginTransaction();
    transactionStarted = true;

    // 1. Lock the requested destination record.
    const [existingRows] = await connection.execute<RowDataPacket[]>(
      `SELECT destination_uuid, destination_enabled
       FROM destinations
       WHERE destination_uuid = ?
       FOR UPDATE`,
      [destinationUuid],
    );

    // 2. Validate destination existence.
    if (existingRows.length === 0) {
      throw new AppError(`Destination not found: ${destinationUuid}`, 404);
    }

    // 3. Toggle destination status (0 -> 1, 1 -> 0).
    const currentStatus = Number(existingRows[0].destination_enabled);
    const newStatus = currentStatus === 1 ? 0 : 1;

    await connection.execute(
      `UPDATE destinations
       SET destination_enabled = ?
       WHERE destination_uuid = ?`,
      [newStatus, destinationUuid],
    );

    // 4. Retrieve the updated destination status.
    const [updatedRows] = await connection.execute<RowDataPacket[]>(
      `SELECT destination_uuid, destination_enabled, destination_number
       FROM destinations
       WHERE destination_uuid = ?`,
      [destinationUuid],
    );

    if (updatedRows.length === 0) {
      throw new AppError("Unable to retrieve updated destination status", 500);
    }

    // 5. Commit transaction.
    await connection.commit();
    transactionStarted = false;

    const destination = updatedRows[0];

    return {
      destination_uuid: destination.destination_uuid,
      destination_enabled: Number(destination.destination_enabled),
      destination_number: destination.destination_number,
      status:
        Number(destination.destination_enabled) === 1 ? "Enabled" : "Disabled",
    };
  } catch (error) {
    if (transactionStarted) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error(
          "Destination status update rollback failed:",
          rollbackError,
        );
      }
    }

    throw error;
  } finally {
    connection.release();
  }
};

export const deleteDestinationService = async (
  destinations: string[],
): Promise<ResultSetHeader> => {
  if (destinations.length === 0) {
    throw new AppError("At least one destination UUID must be provided");
  }

  const placeholders = destinations.map(() => "?").join(", ");

  const [result] = await pool.execute<ResultSetHeader>(
    `DELETE FROM ${TABLE} WHERE destination_uuid IN (${placeholders})`,
    destinations,
  );

  return result;
};

export const copyDestinationService = async ({
  destination_uuid,
  destination_number,
}: CopyDestinationInput): Promise<CopyDestinationResult> => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // 1. Fetch and lock the original destination.
    const [sourceRows] = await connection.execute<DestinationRow[]>(
      `SELECT id, destination_uuid, domain_name
      FROM destinations
      WHERE destination_uuid = ?
      LIMIT 1
      FOR UPDATE`,
      [destination_uuid],
    );

    if (sourceRows.length === 0) {
      throw AppError.notFound("Destination");
    }

    const source = sourceRows[0];

    // 2. Check duplicate destination number within the same domain.
    const [duplicateRows] = await connection.execute<RowDataPacket[]>(
      `SELECT id
       FROM destinations
       WHERE domain_name = ?
         AND destination_number = ?
       LIMIT 1
       FOR UPDATE`,
      [source.domain_name, destination_number],
    );

    if (duplicateRows.length > 0) {
      throw AppError.conflict(
        "Destination number already exists under this domain",
      );
    }

    // 3. Generate a new UUID.
    const newDestinationUuid = randomUUID();

    // 4. Replicate the complete destination configuration.
    // Only UUID and destination_number receive new values.
    // ID and timestamps are generated by MySQL.
    const [insertResult] = await connection.execute<ResultSetHeader>(
      `INSERT INTO destinations (
        destination_uuid,
        destination_accountcode,
        destination_action,
        destination_alternate_action,
        destination_area_code,
        destination_caller_id_name,
        destination_caller_id_number,
        destination_cid_name_prefix,
        destination_context,
        destination_description,
        destination_distinctive_ring,
        destination_enabled,
        destination_hold_music,
        destination_number,
        destination_order,
        destination_prefix,
        destination_record,
        destination_trunk_prefix,
        destination_type,
        destination_type_emergency,
        destination_type_fax,
        destination_type_text,
        destination_type_voice,
        domain_name,
        fax_uuid,
        sms_enabled
      )
      SELECT
        ?,
        destination_accountcode,
        destination_action,
        destination_alternate_action,
        destination_area_code,
        destination_caller_id_name,
        destination_caller_id_number,
        destination_cid_name_prefix,
        destination_context,
        destination_description,
        destination_distinctive_ring,
        destination_enabled,
        destination_hold_music,
        ?,
        destination_order,
        destination_prefix,
        destination_record,
        destination_trunk_prefix,
        destination_type,
        destination_type_emergency,
        destination_type_fax,
        destination_type_text,
        destination_type_voice,
        domain_name,
        fax_uuid,
        sms_enabled
      FROM destinations
      WHERE destination_uuid = ?
      LIMIT 1`,
      [newDestinationUuid, destination_number, destination_uuid],
    );

    if (insertResult.affectedRows !== 1) {
      throw new Error("Destination replication failed");
    }

    // 5. Fetch the newly created destination.
    const [newRows] = await connection.execute<CopyDestinationResult[]>(
      `SELECT *
       FROM destinations
       WHERE destination_uuid = ?
       LIMIT 1`,
      [newDestinationUuid],
    );

    if (newRows.length === 0) {
      throw new Error("Replicated destination could not be retrieved");
    }

    await connection.commit();

    return newRows[0];
  } catch (error: unknown) {
    await connection.rollback();

    throw error;
  } finally {
    connection.release();
  }
};
