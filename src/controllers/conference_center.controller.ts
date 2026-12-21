import type { Request, Response } from "express";
import pool from "../config/db";
import {
  createConferenceCenterService,
  deleteConferenceCenterService,
  getConferenceCenterByUuidService,
  getConferenceCentersService,
  toggleConferenceCenterStatusService,
  updateConferenceCenterService,
} from "../services/conference_center.service";
import {
  validateConferenceCenterUuid,
  validateCreateConferenceCenter,
  validateUpdateConferenceCenter,
} from "../validators/conference_center.validator";
import { AppError } from "../utils/AppError";

export const getGreetingOptions = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  try {
    const { domain_name } = req.query as { domain_name?: unknown };

    if (typeof domain_name !== "string" || !domain_name.trim()) {
      return res.status(400).json({
        success: false,
        message: "domain_name is required",
      });
    }

    const normalizedDomain = domain_name.trim();

    const [rows] = await pool.query(
      `SELECT
          flv.label,
          flv.\`values\` AS value
       FROM field_label_values flv
       INNER JOIN domains d ON d.id = flv.domain
       WHERE d.domain = ?
       ORDER BY flv.id ASC`,
      [normalizedDomain],
    );

    return res.status(200).json({
      success: true,
      data: {
        [normalizedDomain]: rows,
      },
    });
  } catch (error) {
    

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const createConferenceCenter = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  const payload = validateCreateConferenceCenter(req.body);
  const { data } = await createConferenceCenterService(payload);

  return res.status(201).json({
    success: true,
    message: "Conference center created successfully",
    data,
  });
};

export const updateConferenceCenter = async (
  req: Request<{ uuid: string }>,
  res: Response,
): Promise<Response> => {
  const conferenceCenterUuid = validateConferenceCenterUuid(req.params.uuid);
  const payload = validateUpdateConferenceCenter(req.body);

  const { data } = await updateConferenceCenterService(
    conferenceCenterUuid,
    payload,
  );

  return res.status(200).json({
    success: true,
    message: "Conference center updated successfully",
    data,
  });
};

export const getConferenceCenters = async (
  req: Request,
  res: Response,
): Promise<Response> => {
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

  const showAllRaw = req.query.showAll;
  const showAll =
    typeof showAllRaw === "string" && showAllRaw.toLowerCase() === "true";

  const domainName =
    typeof req.query.domainName === "string"
      ? req.query.domainName.trim()
      : typeof req.query.domain === "string"
        ? req.query.domain.trim()
        : "";

  const result = await getConferenceCentersService({
    page,
    pageSize,
    search,
    showAll,
    domainName,
  });
  

  return res.status(200).json({
    success: true,
    message: "Conference centers fetched successfully",
    ...result,
  });
};

export const getConferenceCenterDetails = async (
  req: Request<{ conference_center_uuid: string }>,
  res: Response,
): Promise<Response> => {
  const conferenceCenterUuid = validateConferenceCenterUuid(
    req.params.conference_center_uuid,
  );

  const data = await getConferenceCenterByUuidService(conferenceCenterUuid);

  if (!data) {
    return res.status(404).json({
      success: false,
      message: "Conference center not found",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Conference center details retrieved successfully",
    data,
  });
};

export const deleteConferenceCenter = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  const body = req.body as unknown;

  // Accept either a raw array body or { conference_center_uuids: [...] } / { uuids: [...] }
  const rawUuids = Array.isArray(body)
    ? body
    : typeof body === "object" && body !== null && !Array.isArray(body)
      ? ((body as Record<string, unknown>).conference_center_uuids ??
        (body as Record<string, unknown>).conferenceCenterUuids ??
        (body as Record<string, unknown>).uuids)
      : undefined;

  if (!Array.isArray(rawUuids) || rawUuids.length === 0) {
    throw AppError.validation(
      "conference_center_uuids must be a non-empty array",
    );
  }

  const uuids = rawUuids.map((value) => validateConferenceCenterUuid(value));
  const uniqueUuids = [...new Set(uuids)];

  const result = await deleteConferenceCenterService(uniqueUuids);

  if (result.affectedRows === 0) {
    return res.status(404).json({
      success: false,
      message: "Conference center not found",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Conference center deleted successfully",
    data: {
      requested: uniqueUuids.length,
      deleted: result.affectedRows,
    },
  });
};

export const updateConferenceCenterStatus = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  const body = req.body as unknown;

  // Accept either { conference_center_uuids: [...] } or raw array
  const rawUuids =
    typeof body === "object" && body !== null && !Array.isArray(body)
      ? ((body as Record<string, unknown>).conference_center_uuids ??
        (body as Record<string, unknown>).conferenceCenterUuids ??
        (body as Record<string, unknown>).uuids)
      : Array.isArray(body)
        ? body
        : undefined;

  if (!Array.isArray(rawUuids) || rawUuids.length === 0) {
    throw AppError.validation(
      "conference_center_uuids must be a non-empty array",
    );
  }

  const uuids = rawUuids.map((value) => validateConferenceCenterUuid(value));
  const uniqueUuids = [...new Set(uuids)];

  const result = await toggleConferenceCenterStatusService(uniqueUuids);

  return res.status(200).json({
    success: true,
    message: "Conference center statuses updated successfully",
    data: result,
  });
};
