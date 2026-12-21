import { Request, Response } from "express";

import {
  callCenterGreetingService,
  copyCallCenterQueueService,
  createCallCenterQueueService,
  deleteCallCenterService,
  getCallCenterQueueDetailsService,
  getCallCenterService,
  toggleCallCenterTierRulesService,
  updateCallCenterQueueService,
} from "../services/call_center.service";
import { CreateCallCenterQueuePayload } from "../types/call_center.types";
import { ListQuery } from "../types/extension.types";
import { AppError, handleError } from "../utils/AppError";
import {
  validateCopyCallCenterQueue,
  validateCreateCallCenterQueue,
  validateUpdateCallCenterQueue,
} from "../validators/call_center.validator";
import { UUID_REGEX } from "../validators/uuid.validator";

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

  const data = await createCallCenterQueueService(payload);

  res.status(201).json({
    success: true,
    message: "Call center queue created successfully",
    data,
  });
};

export const getCallCenterQueueDetails = async (
  req: Request<{}, {}, {}, { call_center_queue_uuid?: string }>,
  res: Response,
): Promise<Response> => {
  const call_center_queue_uuid =
    typeof req.query.call_center_queue_uuid === "string"
      ? req.query.call_center_queue_uuid.trim()
      : "";

  // Validate UUID (same pattern as agent details).
  if (!call_center_queue_uuid) {
    throw AppError.validation("Call center queue UUID is required");
  }

  if (!UUID_REGEX.test(call_center_queue_uuid)) {
    throw AppError.validation("Invalid call center queue UUID");
  }

  // Retrieve queue (service throws 404 when missing).
  const queue = await getCallCenterQueueDetailsService(call_center_queue_uuid);

  return res.status(200).json({
    success: true,
    message: "Call center queue details retrieved successfully",
    data: queue,
  });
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

    

    return res.status(500).json({
      success: false,
      message: "Failed to fetch call centers",
    });
  }
};

export const updateCallCenterQueueController = async (
  req: Request,
  res: Response,
): Promise<void> => {
  // 1. Validate request payload (includes queue_uuid and update-specific rules).
  const body = req.body as Record<string, unknown>;
  const values =
    body?.values &&
    typeof body.values === "object" &&
    body.values !== null &&
    !Array.isArray(body.values)
      ? (body.values as Record<string, unknown>)
      : null;

  // Support payloads sent as { values: { ... } } (and optional top-level queue_uuid).
  const payloadInput = values
    ? {
        ...values,
        ...(typeof body.queue_uuid === "string" && !("queue_uuid" in values)
          ? { queue_uuid: body.queue_uuid }
          : {}),
      }
    : body;

  const payload = validateUpdateCallCenterQueue(payloadInput);

  // 2. Delegate transactional update to service.
  const result = await updateCallCenterQueueService(payload);

  // 3. Return consistent success response.
  res.status(200).json({
    success: true,
    message: "Call center queue updated successfully",
    data: result,
  });
};

export const copyCallCenterQueue = async (
  req: Request,
  res: Response,
): Promise<void> => {
  // 1. Validate required payload fields (queueUuid, newName, newExtension).
  const { queueUuid, newName, newExtension } = validateCopyCallCenterQueue(
    req.body,
  );

  // 2. Replicate queue and tier correspondence transactionally.
  const copiedQueue = await copyCallCenterQueueService(
    queueUuid,
    newName,
    newExtension,
  );

  // 3. Return created copy response.
  res.status(201).json({
    success: true,
    message: "Call center queue copied successfully",
    data: copiedQueue,
  });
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
