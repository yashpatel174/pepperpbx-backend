import { Request, Response } from "express";
import {
  bulkAgentStatusService,
  createCallCenterAgentService,
  deleteCallAgentService,
  getAgentStatusService,
  getCallAgentDetailsService,
  getCallCenterAgentService,
  updateCallCenterAgentService,
} from "../services/call_center_agent.service";
import { BulkAgentStatusPayload } from "../types/call_center_agent.types";
import { AgentStatusQuery, ListQuery } from "../types/extension.types";
import { AppError, handleError } from "../utils/AppError";
import {
  validateBulkAgentStatus,
  validateCreateCallCenterAgent,
  validateUpdateCallCenterAgent,
} from "../validators/call_center_agent.validator";
import { UUID_REGEX } from "../validators/uuid.validator";

export const createCallCenterAgent = async (
  req: Request,
  res: Response,
): Promise<void> => {
  // 1. Validate request payload
  const payload = validateCreateCallCenterAgent(req.body);
  const result = await createCallCenterAgentService(payload);

  // 2. Success response
  res.status(201).json({
    success: true,
    message: "Call center agent created successfully",
    data: result,
  });
};

export const getCallCenterAgents = async (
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

    const result = await getCallCenterAgentService(query);

    return res.status(200).json({
      success: true,
      message: "Call center agents fetched successfully",
      ...result,
    });
  } catch (error: unknown) {
    if (error instanceof AppError) {
      throw error;
    }

    console.error("Get call center agents error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch call center agents",
    });
  }
};

export const getAgentDetails = async (
  req: Request<{}, {}, {}, { call_center_agent_uuid: string }>,
  res: Response,
): Promise<Response> => {
  const { call_center_agent_uuid } = req.query;

  // Validate UUID.
  if (!call_center_agent_uuid?.trim()) {
    throw AppError.validation("Call center agent UUID is required");
  }

  if (!UUID_REGEX.test(call_center_agent_uuid)) {
    throw AppError.validation("Invalid call center agent UUID");
  }

  // Retrieve agent.
  const call_agent = await getCallAgentDetailsService(call_center_agent_uuid);

  // Handle missing agent.
  if (!call_agent) {
    throw AppError.notFound("Call center agent");
  }

  return res.status(200).json({
    success: true,
    message: "Agent details retrieved successfully",
    data: call_agent,
  });
};

export const updateCallCenterAgent = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    // 1. Validate payload
    const payload = validateUpdateCallCenterAgent(req.body);
    const result = await updateCallCenterAgentService(payload);
    // 7. Success response
    res.status(200).json({
      success: true,
      message: "Call center agent updated successfully",
      data: {
        agent_uuid: payload.call_center_agent_uuid,
        affectedRows: result.affectedRows,
      },
    });
  } catch (error) {
    throw error;
  }
};

export const agentStatusController = async (req: Request, res: Response) => {
  const showAll = req.query.showAll === "true";

  const domain =
    typeof req.query.domain === "string" ? req.query.domain.trim() : "";

  const query: AgentStatusQuery = {
    showAll,
    domain,
  };

  const result = await getAgentStatusService(query);

  return res.status(200).json({
    success: true,
    message: "Call center agents fetched successfully",
    data: result,
  });
};

export const deleteCallAgent = async (
  req: Request<{ agentUuids: string[] }>,
  res: Response,
): Promise<Response> => {
  try {
    const { agentUuids } = req.body;

    if (!Array.isArray(agentUuids) || agentUuids.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Call agent uuids must be a non-empty array",
      });
    }

    const result = await deleteCallAgentService(agentUuids);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Call agent not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Call agent deleted successfully",
    });
  } catch (error: unknown) {
    return handleError(res, error);
  }
};

export const bulkUpdateAgentStatus = async (
  req: Request,
  res: Response,
): Promise<void> => {
  // 1. Validate payload
  const payload = validateBulkAgentStatus(req.body);

  const data = bulkAgentStatusService(payload as BulkAgentStatusPayload[]);

  res.status(200).json({
    success: true,
    message: "Agent statuses updated successfully",
    data,
  });
};
