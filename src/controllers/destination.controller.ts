import type { Request, Response } from "express";

import {
  copyDestinationService,
  createDestinationService,
  deleteDestinationService,
  getActionOptionsService,
  getDestinationDetailsService,
  getDestinationService,
  toggleDestinationStatusService,
  updateDestinationService,
} from "../services/destination.service";

import { type ActionOptionDomain } from "../types/destination.types";
import { ListQuery } from "../types/extension.types";
import { AppError, handleError } from "../utils/AppError";
import { validateCreateDestination } from "../validators/destination.validator";
import { UUID_REGEX, validateUUID } from "../validators/uuid.validator";

export const getActionOptions = async (req: Request, res: Response) => {
  const { domain_name } = req.query;

  // Required validation.
  if (!domain_name || typeof domain_name !== "string") {
    throw AppError.validation("Domain name is required");
  }

  const normalizedDomain = domain_name.trim();

  const data = await getActionOptionsService(
    normalizedDomain as ActionOptionDomain,
  );

  return res.status(200).json({
    success: true,
    message: "Action options retrieved successfully",
    data,
  });
};

export const createDestination = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  const payload = validateCreateDestination(req.body);

  const destination = await createDestinationService(payload);

  return res.status(201).json({
    success: true,
    message: "Destination created successfully",
    data: destination,
  });
};

export const getDestinations = async (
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

    const result = await getDestinationService(query);

    return res.status(200).json({
      success: true,
      message: "Destinations fetched successfully",
      ...result,
    });
  } catch (error: unknown) {
    if (error instanceof AppError) {
      throw error;
    }

    console.error("Get destinations error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch destinations",
    });
  }
};

export const getDestinationDetails = async (
  req: Request<{ destination_uuid: string }>,
  res: Response,
): Promise<Response> => {
  const { destination_uuid } = req.params;

  // Validate UUID.
  if (!destination_uuid?.trim()) {
    throw AppError.validation("Destination UUID is required");
  }

  if (!UUID_REGEX.test(destination_uuid)) {
    throw AppError.validation("Invalid destination UUID");
  }

  // Retrieve destination.
  const destination = await getDestinationDetailsService(destination_uuid);

  // Handle missing destination.
  if (!destination) {
    throw AppError.notFound("Destination");
  }

  return res.status(200).json({
    success: true,
    message: "Destination retrieved successfully",
    data: destination,
  });
};

export const updateDestination = async (
  req: Request<{ destination_uuid: string }>,
  res: Response,
): Promise<Response> => {
  const { destination_uuid } = req.params;

  // 1. Validate destination UUID.
  if (!destination_uuid?.trim()) {
    throw AppError.validation("Destination UUID is required");
  }

  if (!UUID_REGEX.test(destination_uuid)) {
    throw AppError.validation("Invalid destination UUID");
  }

  // 2. Validate payload structure.
  const payload: unknown = req.body;

  if (
    typeof payload !== "object" ||
    payload === null ||
    Array.isArray(payload)
  ) {
    throw AppError.validation("Valid destination payload is required");
  }

  // 3. Update destination.
  const destination = await updateDestinationService(
    destination_uuid,
    payload as Record<string, unknown>,
  );

  // 4. Return updated destination.
  return res.status(200).json({
    success: true,
    message: "Destination updated successfully",
    data: destination,
  });
};

export const toggleDestinationEnableStatus = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { destinationUuid } = req.params;

  const result = await toggleDestinationStatusService(String(destinationUuid));

  res.status(200).json({
    success: true,
    message: "Destination statuses toggled successfully",
    data: result,
  });
};

export const copyDestination = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { destinationUuid, newDestinationNumber } = req.body ?? {};

  const uuid = validateUUID(destinationUuid);

  if (typeof newDestinationNumber !== "number" || !newDestinationNumber) {
    throw AppError.validation("Destination number is required");
  }

  const destination = await copyDestinationService({
    destination_uuid: uuid,
    destination_number: newDestinationNumber,
  });

  res.status(201).json({
    success: true,
    message: "Destination copied successfully",
    data: destination,
  });
};

export const deleteDestination = async (
  req: Request<{ destination: string }>,
  res: Response,
): Promise<Response> => {
  try {
    const { destinationUuids } = req.body;

    if (!Array.isArray(destinationUuids) || destinationUuids.length === 0) {
      return res.status(400).json({
        success: false,
        message: "destinationUuids must be a non-empty array",
      });
    }

    const result = await deleteDestinationService(destinationUuids);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Destination not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Destination deleted successfully",
    });
  } catch (error: unknown) {
    return handleError(res, error);
  }
};
