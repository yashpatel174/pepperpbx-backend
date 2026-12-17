import { randomUUID } from "crypto";
import { Request, Response } from "express";
import { ResultSetHeader, RowDataPacket } from "mysql2/promise";

import pool from "../config/db";
import {
  callCenterGreetingService,
  deleteCallCenterService,
  getCallCenterService,
  toggleCallCenterTierRulesService,
} from "../services/call_center.service";
import { CreateCallCenterQueuePayload } from "../types/call_center.types";
import { ListQuery } from "../types/extension.types";
import { AppError, handleError } from "../utils/AppError";
import { validateCreateCallCenterQueue } from "../validators/call_center.validator";
import { QUEUE_COLUMNS } from "../constants/columns";

export interface DomainRow extends RowDataPacket {
  id: number;
}

export interface AgentRow extends RowDataPacket {
  agent_uuid: string;
}

export const callCenterGreetingController = async (
  req: Request<{}, {}, {}, { domain_name: string }>,
  res: Response,
) => {
  const { domain_name } = req.query;
  const result = await callCenterGreetingService(String(domain_name));
  res.status(200).json({
    success: true,
    message: "Call center greeting fetched successfully",
    result: { domain_name: result },
  });
};

export const createCallCenterQueueController = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const payload: CreateCallCenterQueuePayload = validateCreateCallCenterQueue(
    req.body,
  );

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // 1. Resolve domain hostname into domain ID.
    const [domains] = await connection.execute<DomainRow[]>(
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

    const domainId = domain.id;

    // 2. Generate queue UUID.
    const queueUuid = randomUUID();

    // 3. Validate all agents belong to this domain.
    const tiers = payload.callcenter_tier ?? [];

    if (tiers.length > 0) {
      const agentUuids = tiers.map((tier) => tier.call_center_agent_uuid);

      const placeholders = agentUuids.map(() => "?").join(", ");

      const [agents] = await connection.execute<AgentRow[]>(
        `
          SELECT call_center_agent_uuid
          FROM call_center_agent
          WHERE domain_name = ?
            AND call_center_agent_uuid IN (${placeholders})
        `,
        [domainId, ...agentUuids],
      );

      const existingAgents = new Set(
        agents.map((agent) => agent.call_center_agent_uuid),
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

    // 4. Insert queue.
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

    // 5. Insert all tiers.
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

    // 6. Commit both queue and tier records.
    await connection.commit();

    res.status(201).json({
      success: true,
      message: "Call center queue created successfully",
      data: {
        queue_uuid: queueUuid,
        queue_id: queueResult.insertId,
        queue_name: payload.queue_name,
        queue_extension: payload.queue_extension,
        domain_name: payload.domain_name,
        callcenter_tier: tiers,
      },
    });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

export const getCallCenters = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  try {
    const requestedPage = Number(req.query.page ?? 1);
    const requestedPageSize = Number(req.query.pageSize ?? 10);

    const page =
      Number.isSafeInteger(requestedPage) && requestedPage > 0
        ? requestedPage
        : 1;

    const pageSize =
      Number.isSafeInteger(requestedPageSize) && requestedPageSize > 0
        ? Math.min(requestedPageSize, 100)
        : 10;

    const search =
      typeof req.query.search === "string" ? req.query.search.trim() : "";

    const showAll = req.query.showAll === "true";

    const domain =
      typeof req.query.domain === "string" ? req.query.domain.trim() : "";

    const query: ListQuery = {
      page,
      pageSize,
      search,
      showAll,
      domain,
    };

    const result = await getCallCenterService(query);

    return res.status(200).json({
      success: true,
      message: "Call centers fetched successfully",
      ...result,
    });
  } catch (error: unknown) {
    if (error instanceof AppError) {
      throw error;
    }

    console.error("Get call centers error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch call centers",
    });
  }
};

export const toggleCallCenterStatus = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { queueUuid } = req.body;

  const result = await toggleCallCenterTierRulesService(queueUuid);

  res.status(200).json({
    success: true,
    message: "Call center statuses toggled successfully",
    data: result,
  });
};

export const deleteCallCenter = async (
  req: Request<{ queueUuids: string[] }>,
  res: Response,
): Promise<Response> => {
  try {
    const { queueUuids } = req.body;

    if (!Array.isArray(queueUuids) || queueUuids.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Call center uuids must be a non-empty array",
      });
    }

    const result = await deleteCallCenterService(queueUuids);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Call center not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Call center deleted successfully",
    });
  } catch (error: unknown) {
    return handleError(res, error);
  }
};
