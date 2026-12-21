import {
  CallCenterTierPayload,
  CopyCallCenterQueuePayload,
  CreateCallCenterQueuePayload,
  UpdateCallCenterQueuePayload,
} from "../types/call_center.types";
import { AppError } from "../utils/AppError";
import { UUID_REGEX } from "./uuid.validator";

const REQUIRED_STRING_FIELDS = [
  "domain_name",
  "queue_name",
  "queue_extension",
  "queue_strategy",
  "queue_time_base_score",
] as const;

const OPTIONAL_STRING_FIELDS = [
  "queue_greeting",
  "queue_moh_sound",
  "queue_distinctive_ring",
  "queue_max_wait_time",
  "queue_cid_prefix",
  "queue_max_wait_time_with_no_agent",
  "queue_max_wait_time_with_no_agent_time_reached",
  "queue_cc_exit_keys",
  "queue_outbound_caller_id_name",
  "queue_timeout_action",
  "queue_announce_sound",
  "queue_description",
] as const;

const NUMERIC_FIELDS = [
  "queue_tier_rule_wait_second",
  "queue_discard_abandoned_after",
  "queue_time_base_score_sec",
  "queue_announce_frequency",
] as const;

const BOOLEAN_FIELDS = [
  "queue_record_template",
  "queue_tier_rules_apply",
  "queue_abandoned_resume_allowed",
  "queue_announce_position",
  "queue_tier_rule_wait_multiply_level",
  "queue_tier_rule_no_agent_no_wait",
] as const;

const ALLOWED_FIELDS = new Set<string>([
  ...REQUIRED_STRING_FIELDS,
  ...OPTIONAL_STRING_FIELDS,
  ...NUMERIC_FIELDS,
  ...BOOLEAN_FIELDS,
  "queue_outbound_caller_id_number",
  "callcenter_tier",
]);

const UPDATE_ALLOWED_FIELDS = new Set<string>([
  "queue_uuid",
  "queue_name",
  "queue_extension",
  "queue_strategy",
  "queue_time_base_score",
  ...OPTIONAL_STRING_FIELDS,
  ...NUMERIC_FIELDS,
  ...BOOLEAN_FIELDS,
  "queue_outbound_caller_id_number",
  "callcenter_tier",
]);

const UPDATE_STRING_FIELDS = [
  "queue_name",
  "queue_extension",
  "queue_strategy",
  "queue_time_base_score",
] as const;

const MAX_LENGTH: Record<string, number> = {
  domain_name: 255,
  queue_name: 255,
  queue_extension: 50,
  queue_strategy: 100,
  queue_time_base_score: 100,
  queue_greeting: 255,
  queue_moh_sound: 255,
  queue_distinctive_ring: 255,
  queue_max_wait_time: 100,
  queue_max_wait_time_with_no_agent: 100,
  queue_max_wait_time_with_no_agent_time_reached: 100,
  queue_cid_prefix: 100,
  queue_cc_exit_keys: 255,
  queue_outbound_caller_id_name: 255,
  queue_timeout_action: 255,
  queue_announce_sound: 255,
};

const toOptionalString = (
  value: unknown,
  field: string,
  maxLength: number,
): string | null => {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  if (typeof value !== "string") {
    throw AppError.validation(`${field} must be a string`);
  }

  const normalized = value.trim();

  if (normalized.length > maxLength) {
    throw AppError.validation(
      `${field} must not exceed ${maxLength} characters`,
    );
  }

  return normalized || null;
};

const toRequiredString = (
  value: unknown,
  field: string,
  maxLength: number,
): string => {
  if (typeof value !== "string" || !value.trim()) {
    throw AppError.validation(`${field} is required`);
  }

  const normalized = value.trim();

  if (normalized.length > maxLength) {
    throw AppError.validation(
      `${field} must not exceed ${maxLength} characters`,
    );
  }

  return normalized;
};

const toOptionalInteger = (value: unknown, field: string): number | null => {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  const normalized =
    typeof value === "number"
      ? value
      : typeof value === "string"
        ? Number(value.trim())
        : NaN;

  if (!Number.isSafeInteger(normalized) || normalized < 0) {
    throw AppError.validation(`${field} must be a valid non-negative integer`);
  }

  return normalized;
};

const toOptionalBigIntString = (
  value: unknown,
  field: string,
): string | null => {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  const normalized =
    typeof value === "string"
      ? value.trim()
      : typeof value === "number" && Number.isSafeInteger(value)
        ? String(value)
        : "";

  if (!/^\d+$/.test(normalized)) {
    throw AppError.validation(`${field} must be a valid integer`);
  }

  if (BigInt(normalized) > 18446744073709551615n) {
    throw AppError.validation(`${field} exceeds the allowed range`);
  }

  return normalized;
};

const toBooleanValue = (value: unknown, field: string): boolean => {
  if (typeof value === "boolean") {
    return value;
  }

  if (value === 0 || value === 1) {
    return value === 1;
  }

  if (value === "0" || value === "1") {
    return value === "1";
  }

  throw AppError.validation(`${field} must be a boolean (true/false or 0/1)`);
};

const toOptionalBoolean = (value: unknown, field: string): boolean => {
  if (value === undefined || value === null) {
    return false;
  }

  return toBooleanValue(value, field);
};

const validateCallCenterTiers = (tiers: unknown): CallCenterTierPayload[] => {
  if (tiers === undefined || tiers === null) {
    return [];
  }

  if (!Array.isArray(tiers)) {
    throw AppError.validation("callcenter_tier must be an array");
  }

  const normalizedTiers: CallCenterTierPayload[] = [];
  const agentUuids = new Set<string>();

  for (const [index, tier] of tiers.entries()) {
    if (typeof tier !== "object" || tier === null || Array.isArray(tier)) {
      throw AppError.validation(
        `callcenter_tier[${index}] must be a valid object`,
      );
    }

    const item = tier as Record<string, unknown>;

    const invalidTierFields = Object.keys(item).filter(
      (field) =>
        !["call_center_agent_uuid", "tier_level", "tier_position"].includes(
          field,
        ),
    );

    if (invalidTierFields.length) {
      throw AppError.validation(
        `Invalid fields in callcenter_tier[${index}]: ${invalidTierFields.join(", ")}`,
      );
    }

    const agentUuid =
      typeof item.call_center_agent_uuid === "string"
        ? item.call_center_agent_uuid.trim()
        : "";

    const hasTierLevel =
      item.tier_level !== undefined &&
      item.tier_level !== null &&
      item.tier_level !== "";
    const hasTierPosition =
      item.tier_position !== undefined &&
      item.tier_position !== null &&
      item.tier_position !== "";

    // callcenter_tier is optional; skip empty/placeholder entries.
    if (!agentUuid && !hasTierLevel && !hasTierPosition) {
      continue;
    }

    if (!agentUuid) {
      throw AppError.validation(
        `callcenter_tier[${index}].call_center_agent_uuid is required`,
      );
    }

    if (agentUuid.length > 36) {
      throw AppError.validation(
        `callcenter_tier[${index}].call_center_agent_uuid must not exceed 36 characters`,
      );
    }

    if (agentUuids.has(agentUuid)) {
      throw AppError.validation(
        `Duplicate agent ${agentUuid} in callcenter_tier`,
      );
    }

    agentUuids.add(agentUuid);

    const tierLevel = toOptionalInteger(
      item.tier_level,
      `callcenter_tier[${index}].tier_level`,
    );

    const tierPosition = toOptionalInteger(
      item.tier_position,
      `callcenter_tier[${index}].tier_position`,
    );

    if (!tierLevel || !tierPosition) {
      throw AppError.validation(
        `callcenter_tier[${index}] tier_level and tier_position must be greater than zero`,
      );
    }

    normalizedTiers.push({
      call_center_agent_uuid: agentUuid,
      tier_level: tierLevel,
      tier_position: tierPosition,
    });
  }

  return normalizedTiers;
};

export const validateCreateCallCenterQueue = (
  payload: unknown,
): CreateCallCenterQueuePayload => {
  if (
    typeof payload !== "object" ||
    payload === null ||
    Array.isArray(payload)
  ) {
    throw AppError.validation("Valid payload is required");
  }

  const body = payload as Record<string, unknown>;

  const invalidFields = Object.keys(body).filter(
    (field) => !ALLOWED_FIELDS.has(field),
  );

  if (invalidFields.length) {
    throw AppError.validation(`Invalid fields: ${invalidFields.join(", ")}`);
  }

  const result: Record<string, unknown> = {};

  // Required strings
  for (const field of REQUIRED_STRING_FIELDS) {
    result[field] = toRequiredString(body[field], field, MAX_LENGTH[field]);
  }

  // Optional strings
  for (const field of OPTIONAL_STRING_FIELDS) {
    result[field] = toOptionalString(body[field], field, MAX_LENGTH[field]);
  }

  // Numeric fields
  for (const field of NUMERIC_FIELDS) {
    result[field] = toOptionalInteger(body[field], field);
  }

  // BIGINT must remain a string to avoid JS precision loss.
  result.queue_outbound_caller_id_number = toOptionalBigIntString(
    body.queue_outbound_caller_id_number,
    "queue_outbound_caller_id_number",
  );

  // Boolean fields
  for (const field of BOOLEAN_FIELDS) {
    result[field] = toOptionalBoolean(body[field], field);
  }

  result.callcenter_tier = validateCallCenterTiers(body.callcenter_tier);

  return result as unknown as CreateCallCenterQueuePayload;
};

export const validateCopyCallCenterQueue = (
  payload: unknown,
): CopyCallCenterQueuePayload => {
  if (
    typeof payload !== "object" ||
    payload === null ||
    Array.isArray(payload)
  ) {
    throw AppError.validation("Valid payload is required");
  }

  const body = payload as Record<string, unknown>;
  const allowedFields = new Set(["queueUuid", "newName", "newExtension"]);
  const invalidFields = Object.keys(body).filter(
    (field) => !allowedFields.has(field),
  );

  if (invalidFields.length > 0) {
    throw AppError.validation(`Invalid fields: ${invalidFields.join(", ")}`);
  }

  const queueUuid =
    typeof body.queueUuid === "string" ? body.queueUuid.trim() : "";
  const newName = typeof body.newName === "string" ? body.newName.trim() : "";
  const newExtension =
    typeof body.newExtension === "string" ? body.newExtension.trim() : "";

  if (!queueUuid) {
    throw AppError.validation("queueUuid is required");
  }

  if (!UUID_REGEX.test(queueUuid)) {
    throw AppError.validation("Invalid queueUuid");
  }

  if (!newName) {
    throw AppError.validation("newName is required");
  }

  if (newName.length > MAX_LENGTH.queue_name) {
    throw AppError.validation(
      `newName must not exceed ${MAX_LENGTH.queue_name} characters`,
    );
  }

  if (!newExtension) {
    throw AppError.validation("newExtension is required");
  }

  if (newExtension.length > MAX_LENGTH.queue_extension) {
    throw AppError.validation(
      `newExtension must not exceed ${MAX_LENGTH.queue_extension} characters`,
    );
  }

  return {
    queueUuid,
    newName,
    newExtension,
  };
};

export const validateUpdateCallCenterQueue = (
  payload: unknown,
): UpdateCallCenterQueuePayload => {
  if (
    typeof payload !== "object" ||
    payload === null ||
    Array.isArray(payload)
  ) {
    throw AppError.validation("Valid payload is required");
  }

  const raw = payload as Record<string, unknown>;
  const values =
    raw.values &&
    typeof raw.values === "object" &&
    raw.values !== null &&
    !Array.isArray(raw.values)
      ? (raw.values as Record<string, unknown>)
      : null;

  // Support both { ...fields } and { values: { ...fields } } request shapes.
  const body: Record<string, unknown> = values
    ? {
        ...values,
        ...(typeof raw.queue_uuid === "string" && !("queue_uuid" in values)
          ? { queue_uuid: raw.queue_uuid }
          : {}),
      }
    : raw;

  // domain_name is intentionally not updatable to preserve domain isolation.
  delete body.domain_name;

  // if ("domain_name" in body) {
  //   throw AppError.validation("domain_name cannot be updated");
  // }

  const invalidFields = Object.keys(body).filter(
    (field) => !UPDATE_ALLOWED_FIELDS.has(field),
  );

  if (invalidFields.length) {
    throw AppError.validation(`Invalid fields: ${invalidFields.join(", ")}`);
  }

  const queueUuid =
    typeof body.queue_uuid === "string" ? body.queue_uuid.trim() : "";

  if (!queueUuid) {
    throw AppError.validation("queue_uuid is required");
  }

  if (!UUID_REGEX.test(queueUuid)) {
    throw AppError.validation("Invalid queue_uuid");
  }

  const result: Record<string, unknown> = {
    queue_uuid: queueUuid,
  };

  let hasUpdatableField = false;

  for (const field of UPDATE_STRING_FIELDS) {
    if (!(field in body)) {
      continue;
    }

    hasUpdatableField = true;
    result[field] = toRequiredString(body[field], field, MAX_LENGTH[field]);
  }

  for (const field of OPTIONAL_STRING_FIELDS) {
    if (!(field in body)) {
      continue;
    }

    hasUpdatableField = true;
    result[field] = toOptionalString(body[field], field, MAX_LENGTH[field]);
  }

  for (const field of NUMERIC_FIELDS) {
    if (!(field in body)) {
      continue;
    }

    hasUpdatableField = true;
    result[field] = toOptionalInteger(body[field], field);
  }

  if ("queue_outbound_caller_id_number" in body) {
    hasUpdatableField = true;
    result.queue_outbound_caller_id_number = toOptionalBigIntString(
      body.queue_outbound_caller_id_number,
      "queue_outbound_caller_id_number",
    );
  }

  for (const field of BOOLEAN_FIELDS) {
    if (!(field in body)) {
      continue;
    }

    hasUpdatableField = true;
    result[field] = toBooleanValue(body[field], field);
  }

  if ("callcenter_tier" in body) {
    hasUpdatableField = true;
    result.callcenter_tier = validateCallCenterTiers(body.callcenter_tier);
  }

  if (!hasUpdatableField) {
    throw AppError.validation("At least one field is required to update");
  }

  return result as unknown as UpdateCallCenterQueuePayload;
};
