import {
  CallCenterTierPayload,
  CreateCallCenterQueuePayload,
} from "../types/call_center.types";
import { AppError } from "../utils/AppError";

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

const toOptionalBoolean = (value: unknown, field: string): boolean => {
  if (value === undefined || value === null) {
    return false;
  }

  if (typeof value !== "boolean") {
    throw AppError.validation(`${field} must be a boolean`);
  }

  return value;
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

  // Tier validation
  const tiers = body.callcenter_tier;

  if (tiers !== undefined && !Array.isArray(tiers)) {
    throw AppError.validation("callcenter_tier must be an array");
  }

  const normalizedTiers: CallCenterTierPayload[] = [];
  const agentUuids = new Set<string>();

  for (const [index, tier] of (tiers ?? []).entries()) {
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

  result.callcenter_tier = normalizedTiers;

  return result as unknown as CreateCallCenterQueuePayload;
};
