"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.toggleGatewayEnableService = exports.toggleGatewayStatusService = exports.updateGatewayService = exports.getGatewayDetailsService = exports.getGatewaysService = exports.createGatewayService = void 0;
const db_1 = __importDefault(require("../config/db"));
const gateway_types_1 = require("../types/gateway.types");
const AppError_1 = require("../utils/AppError");
const TABLE = "`gateways`";
const ALLOWED_COLUMNS = new Set([
    "gateway",
    "username",
    "password",
    "from_user",
    "domain_name",
    "sbcDomainIp",
    "proxy",
    "realm",
    "expire_seconds",
    "retry_seconds",
    "context",
    "profile",
    "register",
    "enabled",
    "description",
    "auth_username",
    "extension",
    "register_transport",
    "register_proxy",
    "outbound_proxy",
    "sip_cid_type",
    "codec_prefs",
    "ping",
    "ping_min",
    "ping_max",
    "channels",
    "hostname",
    "distinct_to",
    "caller_id_in_from",
    "supress_cng",
    "extension_in_contact",
]);
const createGatewayService = async (payload) => {
    const columns = Object.keys(payload).filter((column) => ALLOWED_COLUMNS.has(column));
    if (columns.length === 0) {
        throw new Error("Valid gateway payload is required");
    }
    // Preserve false, zero, empty strings and null.
    const values = columns.map((column) => payload[column]);
    const columnNames = columns.map((column) => `\`${column}\``).join(", ");
    const placeholders = columns.map(() => "?").join(", ");
    const sql = `
    INSERT INTO ${TABLE} (${columnNames})
    VALUES (${placeholders})
  `;
    const queryValues = values.map((value) => value === undefined ? null : value);
    const [result] = await db_1.default.execute(sql, queryValues);
    if (result.affectedRows !== 1 || !result.insertId) {
        throw new Error("Gateway creation failed");
    }
    // Fetch only safe response fields.
    const [rows] = await db_1.default.execute(`
      SELECT
        id,
        gateway_uuid,
        gateway,
        domain_name,
        sbcDomainIp,
        proxy,
        expire_seconds,
        retry_seconds,
        register,
        enabled,
        created_at,
        updated_at
      FROM ${TABLE}
      WHERE id = ?
      LIMIT 1
    `, [result.insertId]);
    const createdGateway = rows[0];
    if (!createdGateway) {
        throw new Error("Gateway creation could not be verified");
    }
    return {
        ...createdGateway,
        register: Boolean(createdGateway.register),
        enabled: Boolean(createdGateway.enabled),
    };
};
exports.createGatewayService = createGatewayService;
const SEARCH_COLUMNS = [
    "gateway",
    "gateway_uuid",
    "domain_name",
    "sbcDomainIp",
    "proxy",
    "username",
    "extension",
    "hostname",
    "description",
];
const escapeLike = (value) => value.replace(/[\\%_]/g, "\\$&");
const getGatewaysService = async (filters) => {
    const { page, pageSize, search } = filters;
    const offset = (page - 1) * pageSize;
    if (!Number.isSafeInteger(offset)) {
        throw new AppError_1.AppError("Invalid pagination offset", 400);
    }
    const whereConditions = [];
    const whereValues = [];
    if (search) {
        const searchPattern = `${escapeLike(search)}%`;
        const searchConditions = SEARCH_COLUMNS.map((column) => `\`${column}\` LIKE ? ESCAPE '\\\\'`);
        whereConditions.push(`(${searchConditions.join(" OR ")})`);
        whereValues.push(...SEARCH_COLUMNS.map(() => searchPattern));
    }
    const whereClause = whereConditions.length
        ? `WHERE ${whereConditions.join(" AND ")}`
        : "";
    const connection = await db_1.default.getConnection();
    try {
        // Both SELECT queries share a consistent snapshot.
        await connection.beginTransaction();
        const [countRows] = await connection.execute(`
        SELECT COUNT(*) AS totalRecords
        FROM ${TABLE}
        ${whereClause}
      `, whereValues);
        const totalRecords = Number(countRows[0]?.totalRecords ?? 0);
        const totalPages = Math.ceil(totalRecords / pageSize);
        const [rows] = await connection.execute(`
        SELECT
          id,
          gateway_uuid,
          gateway,
          username,
          from_user,
          domain_name,
          sbcDomainIp,
          proxy,
          realm,
          expire_seconds,
          retry_seconds,
          context,
          profile,
          register,
          enabled,
          status,
          description,
          auth_username,
          extension,
          register_transport,
          register_proxy,
          outbound_proxy,
          sip_cid_type,
          codec_prefs,
          ping,
          ping_min,
          ping_max,
          channels,
          hostname,
          distinct_to,
          caller_id_in_from,
          supress_cng,
          extension_in_contact,
          created_at,
          updated_at
        FROM ${TABLE}
        ${whereClause}
        ORDER BY id DESC
        LIMIT ? OFFSET ?
      `, [...whereValues, pageSize, offset]);
        await connection.commit();
        const gateways = rows.map((gateway) => ({
            ...gateway,
            register: Boolean(gateway.register),
            enabled: Boolean(gateway.enabled),
            distinct_to: Boolean(gateway.distinct_to),
            caller_id_in_from: Boolean(gateway.caller_id_in_from),
            supress_cng: Boolean(gateway.supress_cng),
            extension_in_contact: Boolean(gateway.extension_in_contact),
            status: gateway.status === true ? "Started" : "Stopped",
        }));
        return {
            gateways,
            pagination: {
                currentPage: page,
                pageSize,
                totalRecords,
                totalPages,
                hasNextPage: page < totalPages,
                hasPreviousPage: page > 1 && totalPages > 0,
            },
        };
    }
    catch (error) {
        await connection.rollback();
        throw error;
    }
    finally {
        connection.release();
    }
};
exports.getGatewaysService = getGatewaysService;
const getGatewayDetailsService = async (gateway_uuid) => {
    const [rows] = await db_1.default.execute(`
      SELECT
        id,
        gateway_uuid,
        gateway,
        username,
        from_user,
        domain_name,
        sbcDomainIp,
        proxy,
        realm,
        expire_seconds,
        retry_seconds,
        context,
        profile,
        register,
        enabled,
        description,
        auth_username,
        extension,
        register_transport,
        register_proxy,
        outbound_proxy,
        sip_cid_type,
        codec_prefs,
        ping,
        ping_min,
        ping_max,
        channels,
        hostname,
        distinct_to,
        caller_id_in_from,
        supress_cng,
        extension_in_contact,
        created_at,
        updated_at
      FROM ${TABLE}
      WHERE gateway_uuid = ?
      LIMIT 1
    `, [gateway_uuid]);
    const gateway = rows[0];
    if (!gateway) {
        throw new AppError_1.AppError("Gateway not found", 404);
    }
    return {
        ...gateway,
        register: Boolean(gateway.register),
        enabled: Boolean(gateway.enabled),
        distinct_to: Boolean(gateway.distinct_to),
        caller_id_in_from: Boolean(gateway.caller_id_in_from),
        supress_cng: Boolean(gateway.supress_cng),
        extension_in_contact: Boolean(gateway.extension_in_contact),
    };
};
exports.getGatewayDetailsService = getGatewayDetailsService;
const updateGatewayService = async (gateway_uuid, payload) => {
    const connection = await db_1.default.getConnection();
    let transactionStarted = false;
    try {
        await connection.beginTransaction();
        transactionStarted = true;
        const [existingRows] = await connection.execute(`SELECT id, username, password
       FROM gateways
       WHERE gateway_uuid = ?
       LIMIT 1
       FOR UPDATE`, [gateway_uuid]);
        if (existingRows.length === 0) {
            throw new AppError_1.AppError("Gateway not found", 404);
        }
        const existingGateway = existingRows[0];
        const finalUsername = payload.username;
        if (payload.register === true) {
            if (typeof finalUsername !== "string" || !finalUsername.trim()) {
                throw new AppError_1.AppError("Username is required when registration is enabled", 400);
            }
        }
        const hasNewPassword = typeof payload.password === "string" && payload.password.length > 0;
        const columns = gateway_types_1.UPDATE_COLUMNS.filter((column) => column !== "password" || hasNewPassword);
        const setClause = columns.map((column) => `\`${column}\` = ?`).join(", ");
        // const values = columns.map((column) => payload[column]);
        const values = columns.map((column) => {
            const value = payload[column];
            if (value === undefined) {
                throw new AppError_1.AppError(`Invalid undefined value for ${column}`, 400);
            }
            return value;
        });
        const queryValues = [...values, gateway_uuid];
        await connection.execute(`UPDATE gateways
   SET ${setClause}
   WHERE gateway_uuid = ?`, queryValues);
        const [updatedRows] = await connection.execute(`SELECT
          id,
          gateway_uuid,
          gateway,
          username,
          from_user,
          domain_name,
          sbcDomainIp,
          proxy,
          realm,
          expire_seconds,
          retry_seconds,
          context,
          profile,
          register,
          enabled,
          description,
          auth_username,
          extension,
          register_transport,
          register_proxy,
          outbound_proxy,
          sip_cid_type,
          codec_prefs,
          ping,
          ping_min,
          ping_max,
          channels,
          status,
          hostname,
          distinct_to,
          caller_id_in_from,
          supress_cng,
          extension_in_contact,
          created_at,
          updated_at
        FROM gateways
        WHERE gateway_uuid = ?
        LIMIT 1`, [gateway_uuid]);
        if (updatedRows.length === 0) {
            throw new AppError_1.AppError("Gateway not found", 404);
        }
        await connection.commit();
        transactionStarted = false;
        const gateway = updatedRows[0];
        return {
            ...gateway,
            register: Boolean(gateway.register),
            enabled: Boolean(gateway.enabled),
            distinct_to: Boolean(gateway.distinct_to),
            caller_id_in_from: Boolean(gateway.caller_id_in_from),
            supress_cng: Boolean(gateway.supress_cng),
            extension_in_contact: Boolean(gateway.extension_in_contact),
        };
    }
    catch (error) {
        if (transactionStarted) {
            try {
                await connection.rollback();
            }
            catch (rollbackError) {
                console.error("Gateway update rollback failed:", rollbackError);
            }
        }
        throw error;
    }
    finally {
        connection.release();
    }
};
exports.updateGatewayService = updateGatewayService;
const toggleGatewayStatusService = async (gatewayUuids, action) => {
    const connection = await db_1.default.getConnection();
    let transactionStarted = false;
    // start = 1 (enabled), stop = 0 (disabled)
    const enabledValue = action === "start" ? 1 : 0;
    try {
        await connection.beginTransaction();
        transactionStarted = true;
        const placeholders = gatewayUuids.map(() => "?").join(", ");
        // Lock all requested gateways before updating.
        const [existingRows] = await connection.execute(`SELECT gateway_uuid, status
         FROM gateways
         WHERE gateway_uuid IN (${placeholders})
         ORDER BY gateway_uuid
         FOR UPDATE`, gatewayUuids);
        const existingUuids = new Set(existingRows.map((row) => row.gateway_uuid.toLowerCase()));
        const missingUuids = gatewayUuids.filter((uuid) => !existingUuids.has(uuid));
        // All-or-nothing behavior.
        if (missingUuids.length > 0) {
            throw new AppError_1.AppError(`Gateway(s) not found: ${missingUuids.join(", ")}`, 404);
        }
        // Set the requested status. Do not invert the current value.
        // This makes repeated start/stop requests idempotent.
        await connection.execute(`UPDATE gateways
       SET status = ?
       WHERE gateway_uuid IN (${placeholders})`, [enabledValue, ...gatewayUuids]);
        // Retrieve the final status of every requested gateway.
        const [updatedRows] = await connection.execute(`SELECT gateway_uuid, status
         FROM gateways
         WHERE gateway_uuid IN (${placeholders})
         ORDER BY gateway_uuid`, gatewayUuids);
        if (updatedRows.length !== gatewayUuids.length) {
            throw new AppError_1.AppError("Unable to retrieve all updated gateway statuses", 500);
        }
        await connection.commit();
        transactionStarted = false;
        return {
            action,
            enabled: Boolean(enabledValue),
            totalRequested: gatewayUuids.length,
            totalUpdated: updatedRows.length,
            gateways: updatedRows.map((gateway) => ({
                gateway_uuid: gateway.gateway_uuid,
                status: gateway.status === 1 ? "Started" : "Stopped",
            })),
        };
    }
    catch (error) {
        if (transactionStarted) {
            try {
                await connection.rollback();
            }
            catch (rollbackError) {
                console.error("Gateway status update rollback failed:", rollbackError);
            }
        }
        throw error;
    }
    finally {
        connection.release();
    }
};
exports.toggleGatewayStatusService = toggleGatewayStatusService;
const toggleGatewayEnableService = async (gatewayUuids) => {
    const connection = await db_1.default.getConnection();
    let transactionStarted = false;
    try {
        await connection.beginTransaction();
        transactionStarted = true;
        const placeholders = gatewayUuids.map(() => "?").join(", ");
        // Verify all requested gateways exist.
        const [existingRows] = await connection.execute(`SELECT gateway_uuid
       FROM gateways
       WHERE gateway_uuid IN (${placeholders})
       FOR UPDATE`, gatewayUuids);
        if (existingRows.length !== gatewayUuids.length) {
            throw new AppError_1.AppError("One or more gateways were not found", 404);
        }
        // Toggle enabled using MySQL boolean logic.
        const [updateResult] = await connection.execute(`UPDATE gateways
   SET enabled = IF(enabled = 1, 0, 1)
   WHERE gateway_uuid IN (${placeholders})`, gatewayUuids);
        if (updateResult.affectedRows !== gatewayUuids.length) {
            throw new AppError_1.AppError("Unable to toggle all gateway statuses", 500);
        }
        // Retrieve updated statuses.
        const [updatedRows] = await connection.execute(`SELECT gateway_uuid, enabled
       FROM gateways
       WHERE gateway_uuid IN (${placeholders})`, gatewayUuids);
        await connection.commit();
        transactionStarted = false;
        return {
            totalUpdated: updatedRows.length,
            gateways: updatedRows.map((gateway) => ({
                gateway_uuid: gateway.gateway_uuid,
                enabled: Boolean(gateway.enabled),
            })),
        };
    }
    catch (error) {
        if (transactionStarted) {
            try {
                await connection.rollback();
            }
            catch (rollbackError) {
                console.error("Gateway toggle rollback failed:", rollbackError);
            }
        }
        throw error;
    }
    finally {
        connection.release();
    }
};
exports.toggleGatewayEnableService = toggleGatewayEnableService;
