import { Request, Response } from "express";
import {
  createAnnouncement,
  deleteAnnouncementService,
  getAnnouncementService,
  getAnnouncementsService,
  getPlayActionOptionsService,
  toogleAnnouncementStatusService,
  updateAnnouncement,
} from "../services/announcement.service";
import { ListQuery } from "../types/extension.types";
import { AppError, handleError } from "../utils/AppError";
import {
  validateCreateAnnouncement,
  validateUpdateAnnouncement,
} from "../validators/announcement.validator";
import { validateUUID } from "../validators/uuid.validator";

export const getPlayActionOptions = async (
  req: Request<{}, {}, {}, { domain_name: string }>,
  res: Response,
) => {
  const { domain_name } = req.query;

  const data = await getPlayActionOptionsService(domain_name);

  res.status(200).json({
    success: true,
    message: "Play action options retrieved successfully",
    data,
  });
};

export const createAnnouncementController = async (
  req: Request,
  res: Response,
) => {
  const payload = validateCreateAnnouncement(req.body);

  const announcement = await createAnnouncement(payload);

  res.status(201).json({
    success: true,
    message: "Announcement created successfully",
    data: announcement,
  });
};

export const getAnnouncements = async (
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

    const result = await getAnnouncementsService(query);

    return res.status(200).json({
      success: true,
      message: "Announcements fetched successfully",
      ...result,
    });
  } catch (error: unknown) {
    if (error instanceof AppError) {
      throw error;
    }

    console.error("Get announcements error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch announcements",
    });
  }
};

export const getAnnouncement = async (
  req: Request<{ phrase_uuid: string }>,
  res: Response,
): Promise<Response> => {
  try {
    const announcement = await getAnnouncementService(req.params.phrase_uuid);

    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: "Announcement not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Announcement fetched successfully",
      data: announcement,
    });
  } catch (error: unknown) {
    return handleError(res, error);
  }
};

export const toggleAnnouncementEnableStatus = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { phraseUuids } = req.body;

  const result = await toogleAnnouncementStatusService(phraseUuids);

  res.status(200).json({
    success: true,
    message: "Announcement statuses toggled successfully",
    data: result,
  });
};

export const updateAnnouncementController = async (
  req: Request,
  res: Response,
) => {
  const { announcement_uuid } = req.params;

  const uuid = validateUUID(announcement_uuid);

  const payload = validateUpdateAnnouncement(
    req.body as Record<string, unknown>,
  );

  const announcement = await updateAnnouncement(uuid, payload);

  res.status(200).json({
    success: true,
    message: "Announcement updated successfully",
    data: announcement,
  });
};

export const deleteAnnouncement = async (
  req: Request<{ announcement: string }>,
  res: Response,
): Promise<Response> => {
  try {
    const { phraseUuids } = req.body;

    if (!Array.isArray(phraseUuids) || phraseUuids.length === 0) {
      return res.status(400).json({
        success: false,
        message: "announcementUuids must be a non-empty array",
      });
    }

    const result = await deleteAnnouncementService(phraseUuids);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Announcement not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Announcement deleted successfully",
    });
  } catch (error: unknown) {
    return handleError(res, error);
  }
};
