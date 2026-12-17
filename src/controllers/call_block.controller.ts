import { Request, Response } from "express";
import { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import pool from "../config/db";
import {
  copyCallBlockService,
  deleteCallBlockService,
  getCallBlockDeatilService,
  getCallBlocksService,
  toggleCallblockStatusService,
  updateCallBlockService,
} from "../services/call_block.service";
import {
  CallBlockRow,
  CreateCallBlockPayload,
} from "../types/call_block.types";
import { ListQuery } from "../types/extension.types";
import { AppError, handleError } from "../utils/AppError";
import {
  validateCopyCallBlock,
  validateCreateCallBlock,
  validateUpdateCallBlock,
} from "../validators/call_block.validator";
import { UUID_REGEX } from "../validators/uuid.validator";

export const createCallBlock = async (
  req: Request,
  res: Response,
): Promise<void> => {
  // 1. Validate request payload
  const payload: CreateCallBlockPayload = validateCreateCallBlock(req.body);

  const [domain] = await pool.execute<RowDataPacket[]>(
    `
    SELECT * FROM domains WHERE domain = ?
    `,
    [payload.domain_name],
  );

  if (domain.length === 0) {
    throw new AppError("Domain not found", 404);
  }

  // 2. Insert call block
  const [result] = await pool.execute<ResultSetHeader>(
    `
        INSERT INTO call_block (
          extension_uuid,
          call_block_direction,
          call_block_name,
          call_block_action,
          call_block_country_code,
          call_block_number,
          domain_name,
          call_block_enabled,
          call_block_description
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
    [
      payload.extension_uuid,
      payload.call_block_direction,
      payload.call_block_name,
      payload.call_block_action,
      payload.call_block_country_code,
      payload.call_block_number,
      domain[0].id,
      payload.call_block_enabled,
      payload.call_block_description,
    ],
  );

  // 3. Fetch the newly created record
  const [rows] = await pool.execute<CallBlockRow[]>(
    `SELECT * FROM call_block WHERE id = ? LIMIT 1`,
    [result.insertId],
  );

  if (rows.length === 0) {
    throw new AppError(
      "Call block was created but could not be retrieved",
      500,
    );
  }

  // 4. Return response
  res.status(201).json({
    success: true,
    message: "Call block created successfully",
    data: rows[0],
  });
};

export const getCallBlocks = async (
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

    const result = await getCallBlocksService(query);

    return res.status(200).json({
      success: true,
      message: "Call blocks fetched successfully",
      ...result,
    });
  } catch (error: unknown) {
    if (error instanceof AppError) {
      throw error;
    }

    console.error("Get call blocks error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch call blocks",
    });
  }
};

export const getCallblockDetails = async (
  req: Request<{}, {}, {}, { call_block_uuid: string }>,
  res: Response,
): Promise<Response> => {
  const { call_block_uuid } = req.query;

  // Validate UUID.
  if (!call_block_uuid?.trim()) {
    throw AppError.validation("Callblock UUID is required");
  }

  if (!UUID_REGEX.test(call_block_uuid)) {
    throw AppError.validation("Invalid callblock UUID");
  }

  // Retrieve callBlock.
  const callBlock = await getCallBlockDeatilService(call_block_uuid);

  // Handle missing callBlock.
  if (!callBlock) {
    throw AppError.notFound("Callblock");
  }

  return res.status(200).json({
    success: true,
    message: "Callblock retrieved successfully",
    data: callBlock,
  });
};

export const copyCallBlock = async (
  req: Request,
  res: Response,
): Promise<void> => {
  // 1. Validate frontend payload.
  const { callBlockUuid, call_block_number, call_block_name } =
    validateCopyCallBlock(req.body);

  // 2. Execute copy operation.
  const copiedCallBlock = await copyCallBlockService(
    callBlockUuid,
    call_block_name,
    call_block_number,
  );

  // 3. Return response.
  res.status(201).json({
    success: true,
    message: "Call block copied successfully",
    data: copiedCallBlock,
  });
};

export const toggleCallblockStatus = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { callBlockUuids } = req.body;

  const result = await toggleCallblockStatusService(callBlockUuids);

  res.status(200).json({
    success: true,
    message: "Callblock statuses toggled successfully",
    data: result,
  });
};

export const updateCallBlock = async (
  req: Request,
  res: Response,
): Promise<void> => {
  // 1. Validate UUID.
  const callBlockUuid =
    typeof req.params.callBlockUuid === "string"
      ? req.params.callBlockUuid.trim()
      : "";

  if (!callBlockUuid) {
    throw AppError.validation("Call block UUID is required");
  }

  if (!UUID_REGEX.test(callBlockUuid)) {
    throw AppError.validation("Valid call block UUID is required");
  }

  const { values } = req.body;

  // 2. Validate payload.
  const payload = validateUpdateCallBlock(values);

  // 3. Update call block.
  const updatedCallBlock = await updateCallBlockService(callBlockUuid, payload);

  // 4. Return response.
  res.status(200).json({
    success: true,
    message: "Call block updated successfully",
    data: updatedCallBlock,
  });
};

export const deleteCallBlock = async (
  req: Request<{ callBlockUuids: string[] }>,
  res: Response,
): Promise<Response> => {
  try {
    const { callBlockUuids } = req.body;

    if (!Array.isArray(callBlockUuids) || callBlockUuids.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Callblock uuids must be a non-empty array",
      });
    }

    const result = await deleteCallBlockService(callBlockUuids);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Callblock not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Callblock deleted successfully",
    });
  } catch (error: unknown) {
    return handleError(res, error);
  }
};
