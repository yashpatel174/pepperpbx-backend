import type { Request, Response } from "express";
import {
  copyConferenceService,
  createConferenceService,
  deleteConferencesService,
  getConferenceByUuidService,
  getConferencesService,
  updateConferenceService,
  updateConferenceStatusService,
} from "../services/conference.service";
import { AppError } from "../utils/AppError";
import {
  validateCopyConference,
  validateCreateConference,
  validateUpdateConference,
} from "../validators/conference.validator";
import { validateUUID } from "../validators/uuid.validator";

export const createConferenceController = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  const payload = validateCreateConference(req.body);
  const { data } = await createConferenceService(payload);

  return res.status(201).json({
    success: true,
    message: "Conference created successfully",
    data,
  });
};

export const getConferencesController = async (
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

  const result = await getConferencesService({
    page,
    pageSize,
    search,
    showAll,
    domainName,
  });

  return res.status(200).json({
    success: true,
    message: "Conferences fetched successfully",
    ...result,
  });
};

export const conferenceDetailController = async (
  req: Request<{ conference_uuid: string }>,
  res: Response,
): Promise<Response> => {
  const conferenceUuid = validateUUID(req.query.conference_uuid);

  const data = await getConferenceByUuidService(conferenceUuid);

  return res.status(200).json({
    success: true,
    message: "Conference details retrieved successfully",
    data,
  });
};

export const updateConferenceController = async (
  req: Request<{ conferenceUuid: String }>,
  res: Response,
): Promise<Response> => {
  const { conferenceUuid, values } = req.body;
  const id = validateUUID(conferenceUuid);
  const payload = validateUpdateConference(values);

  const { data } = await updateConferenceService(id, payload);

  return res.status(200).json({
    success: true,
    message: "Conference updated successfully",
    data,
  });
};

export const updateConferenceStatus = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  const body = req.body as unknown;

  const rawUuids =
    typeof body === "object" && body !== null && !Array.isArray(body)
      ? ((body as Record<string, unknown>).conferenceUuids ??
        (body as Record<string, unknown>).conference_uuids ??
        (body as Record<string, unknown>).uuids)
      : Array.isArray(body)
        ? body
        : undefined;

  if (!Array.isArray(rawUuids) || rawUuids.length === 0) {
    throw AppError.validation("conferenceUuids must be a non-empty array");
  }

  const uuids = rawUuids.map((value) => validateUUID(value));
  const uniqueUuids = [...new Set(uuids)];

  const data = await updateConferenceStatusService(uniqueUuids);

  return res.status(200).json({
    success: true,
    message: "Conference statuses updated successfully",
    data,
  });
};

export const deleteConferenceController = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  const body = req.body as unknown;

  // Accept either a raw array body or { conferenceUuids: [...] } / { conference_uuids: [...] } / { uuids: [...] }
  const rawUuids =
    typeof body === "object" && body !== null && !Array.isArray(body)
      ? ((body as Record<string, unknown>).conferenceUuids ??
        (body as Record<string, unknown>).conference_uuids ??
        (body as Record<string, unknown>).uuids)
      : Array.isArray(body)
        ? body
        : undefined;

  if (!Array.isArray(rawUuids) || rawUuids.length === 0) {
    throw AppError.validation("conferenceUuids must be a non-empty array");
  }

  const uuids = rawUuids.map((value) => validateUUID(value));
  const uniqueUuids = [...new Set(uuids)];

  const result = await deleteConferencesService(uniqueUuids);

  if (result.affectedRows === 0) {
    return res.status(404).json({
      success: false,
      message: "Conference not found",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Conferences deleted successfully",
    data: {
      requested: uniqueUuids.length,
      deleted: result.affectedRows,
    },
  });
};

export const copyConferenceController = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  const { conference_uuid, conference_name, conference_extension } =
    validateCopyConference(req.body);
  const data = await copyConferenceService(
    conference_uuid,
    conference_name,
    conference_extension,
  );

  return res.status(201).json({
    success: true,
    message: "Conference copied successfully",
    data,
  });
};
