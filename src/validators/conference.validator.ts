import type {
  ConferencePayload,
  CopyConferencePayload,
  UpdateConferencePayload,
} from "../types/conference.types";
import { AppError } from "../utils/AppError";
import { validateUUID } from "./uuid.validator";

const ALLOWED_FIELDS = new Set([
  "conference_name",
  "conference_extension",
  "conference_pin_number",
  "conference_profile",
  "conference_flags",
  "conference_email_address",
  "conference_account_code",
  "domain_name",
  "conference_order",
  "conference_description",
  "conference_enabled",
]);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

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

const toOptionalNullableString = (
  value: unknown,
  field: string,
  maxLength?: number,
): string | null => {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string")
    throw AppError.validation(`${field} must be a string`);
  const normalized = value.trim();
  if (!normalized) return null;
  if (maxLength !== undefined && normalized.length > maxLength) {
    throw AppError.validation(
      `${field} must not exceed ${maxLength} characters`,
    );
  }
  return normalized;
};

const toOptionalNullableInt = (
  value: unknown,
  field: string,
): number | null => {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "number" || !Number.isSafeInteger(value)) {
    throw AppError.validation(`${field} must be a valid integer`);
  }
  return value;
};

const toBoolean = (value: unknown, field: string): boolean => {
  if (typeof value === "boolean") return value;
  if (value === 0 || value === 1) return value === 1;
  if (value === "0" || value === "1") return value === "1";
  throw AppError.validation(`${field} must be a boolean (true/false or 0/1)`);
};

export const validateCreateConference = (
  payload: unknown,
): ConferencePayload => {
  if (!isRecord(payload)) {
    throw AppError.validation("Valid payload is required");
  }

  const invalidFields = Object.keys(payload).filter(
    (field) => !ALLOWED_FIELDS.has(field),
  );
  if (invalidFields.length > 0) {
    throw AppError.validation(`Invalid fields: ${invalidFields.join(", ")}`);
  }

  const conferenceEnabled =
    payload.conference_enabled === undefined
      ? true
      : toBoolean(payload.conference_enabled, "conference_enabled");

  return {
    conference_name: toRequiredString(
      payload.conference_name,
      "conference_name",
      255,
    ),
    conference_extension: toRequiredString(
      payload.conference_extension,
      "conference_extension",
      50,
    ),
    conference_pin_number: toOptionalNullableString(
      payload.conference_pin_number,
      "conference_pin_number",
      50,
    ),
    conference_profile: toOptionalNullableString(
      payload.conference_profile,
      "conference_profile",
      100,
    ),
    conference_flags: toOptionalNullableString(
      payload.conference_flags,
      "conference_flags",
    ),
    conference_email_address: toOptionalNullableString(
      payload.conference_email_address,
      "conference_email_address",
      255,
    ),
    conference_account_code: toOptionalNullableString(
      payload.conference_account_code,
      "conference_account_code",
      100,
    ),
    domain_name: toRequiredString(payload.domain_name, "domain_name", 255),
    conference_order: toOptionalNullableInt(
      payload.conference_order,
      "conference_order",
    ),
    conference_description: toOptionalNullableString(
      payload.conference_description,
      "conference_description",
    ),
    conference_enabled: conferenceEnabled,
  };
};

export const validateUpdateConference = (
  payload: unknown,
): UpdateConferencePayload => {
  if (!isRecord(payload)) {
    throw AppError.validation("Valid payload is required");
  }

  if (payload.domain_name) {
    delete payload.domain_name;
  }

  // domain_name is intentionally not allowed for update.
  // conferenceUuid is the route identifier and is not an updatable column.
  const invalidFields = Object.keys(payload).filter(
    (field) =>
      field !== "conferenceUuid" &&
      (!ALLOWED_FIELDS.has(field) || field === "domain_name"),
  );
  if (invalidFields.length > 0) {
    throw AppError.validation(`Invalid fields: ${invalidFields.join(", ")}`);
  }

  const validated: UpdateConferencePayload = {};

  if (Object.prototype.hasOwnProperty.call(payload, "conference_name")) {
    validated.conference_name = toRequiredString(
      payload.conference_name,
      "conference_name",
      255,
    );
  }
  if (Object.prototype.hasOwnProperty.call(payload, "conference_extension")) {
    validated.conference_extension = toRequiredString(
      payload.conference_extension,
      "conference_extension",
      50,
    );
  }
  if (Object.prototype.hasOwnProperty.call(payload, "conference_pin_number")) {
    validated.conference_pin_number = toOptionalNullableString(
      payload.conference_pin_number,
      "conference_pin_number",
      50,
    );
  }
  if (Object.prototype.hasOwnProperty.call(payload, "conference_profile")) {
    validated.conference_profile = toOptionalNullableString(
      payload.conference_profile,
      "conference_profile",
      100,
    );
  }
  if (Object.prototype.hasOwnProperty.call(payload, "conference_flags")) {
    validated.conference_flags = toOptionalNullableString(
      payload.conference_flags,
      "conference_flags",
    );
  }
  if (
    Object.prototype.hasOwnProperty.call(payload, "conference_email_address")
  ) {
    validated.conference_email_address = toOptionalNullableString(
      payload.conference_email_address,
      "conference_email_address",
      255,
    );
  }
  if (
    Object.prototype.hasOwnProperty.call(payload, "conference_account_code")
  ) {
    validated.conference_account_code = toOptionalNullableString(
      payload.conference_account_code,
      "conference_account_code",
      100,
    );
  }
  if (Object.prototype.hasOwnProperty.call(payload, "conference_order")) {
    validated.conference_order = toOptionalNullableInt(
      payload.conference_order,
      "conference_order",
    );
  }
  if (Object.prototype.hasOwnProperty.call(payload, "conference_description")) {
    validated.conference_description = toOptionalNullableString(
      payload.conference_description,
      "conference_description",
    );
  }
  if (Object.prototype.hasOwnProperty.call(payload, "conference_enabled")) {
    validated.conference_enabled = toBoolean(
      payload.conference_enabled,
      "conference_enabled",
    );
  }

  if (Object.keys(validated).length === 0) {
    throw AppError.validation("At least one field is required to update");
  }

  return validated;
};

export const validateCopyConference = (
  payload: unknown,
): CopyConferencePayload => {
  
  if (!isRecord(payload)) {
    throw AppError.validation("Valid payload is required");
  }

  const allowedFields = new Set([
    "conference_uuid",
    "conference_name",
    "conference_extension",
  ]);
  const invalidFields = Object.keys(payload).filter(
    (field) => !allowedFields.has(field),
  );
  if (invalidFields.length > 0) {
    throw AppError.validation(`Invalid fields: ${invalidFields.join(", ")}`);
  }

  const conference_uuid = validateUUID(payload.conference_uuid);
  const conference_name = toRequiredString(
    payload.conference_name,
    "newName",
    255,
  );
  const conference_extension = toRequiredString(
    payload.conference_extension,
    "newExtension",
    50,
  );

  return { conference_uuid, conference_name, conference_extension };
};
