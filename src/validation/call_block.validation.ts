import {
  CopyCallBlockResult,
  CreateCallBlockPayload,
  UpdateCallBlockPayload,
} from "../types/call_block.types";
import { AppError } from "../utils/AppError";
import { UUID_REGEX } from "./uuid.validation";

const isObject = (value: unknown): value is Record<string, unknown> => {
  return typeof value === "object" && value !== null && !Array.isArray(value);
};

const validateString = (
  value: unknown,
  field: string,
  required: boolean,
  maxLength: number,
  errors: string[],
): string | null => {
  if (value === undefined || value === null) {
    if (required) {
      errors.push(`${field} is required`);
    }

    return null;
  }

  if (typeof value !== "string") {
    errors.push(`${field} must be a string`);
    return null;
  }

  const trimmed = value.trim();

  if (!trimmed) {
    if (required) {
      errors.push(`${field} is required`);
    }

    return null;
  }

  if (trimmed.length > maxLength) {
    errors.push(`${field} must not exceed ${maxLength} characters`);

    return null;
  }

  return trimmed;
};

export const validateCreateCallBlock = (
  body: unknown,
): CreateCallBlockPayload => {
  if (!isObject(body)) {
    throw AppError.validation("Valid payload is required");
  }

  const errors: string[] = [];

  // Direction
  const direction = body.call_block_direction ?? "inbound";

  if (direction !== "inbound" && direction !== "outbound") {
    errors.push("call_block_direction must be either inbound or outbound");
  }

  // Required fields
  const call_block_action = validateString(
    body.call_block_action,
    "call_block_action",
    true,
    255,
    errors,
  );

  // Optional fields
  const call_block_name = validateString(
    body.call_block_name,
    "call_block_name",
    false,
    255,
    errors,
  );

  const call_block_number = validateString(
    body.call_block_number,
    "call_block_number",
    false,
    50,
    errors,
  );

  if (!call_block_name && !call_block_number) {
    errors.push("Either call_block_name or call_block_number is required");
  }

  const extension_uuid = validateString(
    body.extension_uuid,
    "extension_uuid",
    false,
    255,
    errors,
  );

  const call_block_country_code = validateString(
    body.call_block_country_code,
    "call_block_country_code",
    false,
    10,
    errors,
  );

  const call_block_description = validateString(
    body.call_block_description,
    "call_block_description",
    false,
    65535,
    errors,
  );

  // Domain ID
  let domain_name: string | null = null;

  const rawDomain = body.domain_name;

  if (typeof rawDomain === "string" && rawDomain.trim().length > 0) {
    domain_name = rawDomain.trim();
  }

  if (domain_name === null) {
    errors.push("domain_name must be a valid non-empty string");
  }

  // Enabled
  let call_block_enabled = true;

  if (body.call_block_enabled !== undefined) {
    if (typeof body.call_block_enabled === "boolean") {
      call_block_enabled = body.call_block_enabled;
    } else if (body.call_block_enabled === 0 || body.call_block_enabled === 1) {
      call_block_enabled = Boolean(body.call_block_enabled);
    } else {
      errors.push("call_block_enabled must be a boolean");
    }
  }

  if (errors.length > 0) {
    throw AppError.validation(`Invalid fields: ${errors.join(", ")}`);
  }

  return {
    call_block_direction: direction as "inbound" | "outbound",
    extension_uuid,
    call_block_name: call_block_name!,
    call_block_action: call_block_action!,
    call_block_country_code,
    call_block_number: call_block_number!,
    domain_name: domain_name!,
    call_block_enabled,
    call_block_description,
  };
};

export const validateCopyCallBlock = (
  payload: unknown,
): CopyCallBlockResult => {
  if (
    typeof payload !== "object" ||
    payload === null ||
    Array.isArray(payload)
  ) {
    throw AppError.validation("Valid payload is required");
  }

  const body = payload as Record<string, unknown>;

  const callBlockUuid =
    typeof body.callBlockUuid === "string" ? body.callBlockUuid.trim() : "";

  const callBlockName =
    typeof body.call_block_name === "string" ? body.call_block_name.trim() : "";

  const callBlockNumber =
    typeof body.call_block_number === "string"
      ? body.call_block_number.trim()
      : "";

  // UUID validation
  if (!callBlockUuid) {
    throw AppError.validation("Call block UUID is required");
  }

  if (!UUID_REGEX.test(callBlockUuid)) {
    throw AppError.validation("Valid call block UUID is required");
  }

  // At least one field is required.
  if (!callBlockName && !callBlockNumber) {
    throw AppError.validation(
      "Either call_block_name or call_block_number is required",
    );
  }

  // Name validation
  if (callBlockName && callBlockName.length > 255) {
    throw AppError.validation("Call block name cannot exceed 255 characters");
  }

  // Number validation
  if (callBlockNumber && callBlockNumber.length > 50) {
    throw AppError.validation("Call block number cannot exceed 50 characters");
  }

  return {
    callBlockUuid,
    ...(callBlockName && {
      call_block_name: callBlockName,
    }),
    ...(callBlockNumber && {
      call_block_number: callBlockNumber,
    }),
  };
};

export const validateUpdateCallBlock = (
  body: unknown,
): UpdateCallBlockPayload => {
  if (!isObject(body)) {
    throw AppError.validation("Valid payload is required");
  }

  const errors: string[] = [];

  // Direction
  const direction = body.call_block_direction ?? "inbound";

  if (direction !== "inbound" && direction !== "outbound") {
    errors.push("call_block_direction must be either inbound or outbound");
  }

  // Required field
  const call_block_action = validateString(
    body.call_block_action,
    "call_block_action",
    true,
    255,
    errors,
  );

  // Optional fields
  const call_block_name = validateString(
    body.call_block_name,
    "call_block_name",
    false,
    255,
    errors,
  );

  const call_block_number = validateString(
    body.call_block_number,
    "call_block_number",
    false,
    50,
    errors,
  );

  if (!call_block_name && !call_block_number) {
    errors.push("Either call_block_name or call_block_number is required");
  }

  const extension_uuid = validateString(
    body.extension_uuid,
    "extension_uuid",
    false,
    255,
    errors,
  );

  const call_block_country_code = validateString(
    body.call_block_country_code,
    "call_block_country_code",
    false,
    10,
    errors,
  );

  const call_block_description = validateString(
    body.call_block_description,
    "call_block_description",
    false,
    65535,
    errors,
  );

  // Enabled
  let call_block_enabled = true;

  if (body.call_block_enabled !== undefined) {
    if (typeof body.call_block_enabled === "boolean") {
      call_block_enabled = body.call_block_enabled;
    } else if (body.call_block_enabled === 0 || body.call_block_enabled === 1) {
      call_block_enabled = Boolean(body.call_block_enabled);
    } else {
      errors.push("call_block_enabled must be a boolean");
    }
  }

  if (errors.length > 0) {
    throw AppError.validation(`Invalid fields: ${errors.join(", ")}`);
  }

  return {
    call_block_direction: direction as "inbound" | "outbound",
    extension_uuid,
    call_block_name: call_block_name!,
    call_block_action: call_block_action!,
    call_block_country_code,
    call_block_number: call_block_number!,
    call_block_enabled,
    call_block_description,
  };
};
