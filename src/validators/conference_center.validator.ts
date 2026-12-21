import type {
  ConferenceCenterPayload,
  UpdateConferenceCenterPayload,
} from "../types/conference_center.types";
import { AppError } from "../utils/AppError";
import { UUID_REGEX } from "./uuid.validator";

const ALLOWED_FIELDS = new Set([
  "conference_center_name",
  "conference_center_extension",
  "conference_center_greeting",
  "conference_center_pin_length",
  "conference_center_account_code",
  "domain_name",
  "conference_center_description",
  "conference_center_enabled",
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
  maxLength: number,
): string | null => {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  if (typeof value !== "string") {
    throw AppError.validation(`${field} must be a string`);
  }

  const normalized = value.trim();
  if (!normalized) {
    return null;
  }

  if (normalized.length > maxLength) {
    throw AppError.validation(
      `${field} must not exceed ${maxLength} characters`,
    );
  }

  return normalized;
};

const toRequiredPositiveInt = (value: unknown, field: string): number => {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value <= 0) {
    throw AppError.validation(`${field} must be a positive integer`);
  }

  return value;
};

const toOptionalNullableGreetingValue = (
  value: unknown,
): string | number | null => {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  if (typeof value === "string") {
    const normalized = value.trim();
    return normalized ? normalized : null;
  }

  // Support numeric greeting values as some sources may send them as numbers.
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  throw AppError.validation(
    "conference_center_greeting must be a string/number value matching field_label_values.values",
  );
};

const toBoolean = (value: unknown, field: string): boolean => {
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

export const validateCreateConferenceCenter = (
  payload: unknown,
): ConferenceCenterPayload => {
  if (!isRecord(payload)) {
    throw AppError.validation("Valid payload is required");
  }

  const invalidFields = Object.keys(payload).filter(
    (field) => !ALLOWED_FIELDS.has(field),
  );

  if (invalidFields.length > 0) {
    throw AppError.validation(`Invalid fields: ${invalidFields.join(", ")}`);
  }

  const conferenceCenterName = toRequiredString(
    payload.conference_center_name,
    "conference_center_name",
    255,
  );

  const conferenceCenterExtension = toRequiredString(
    payload.conference_center_extension,
    "conference_center_extension",
    100,
  );

  const conferenceCenterGreeting = toOptionalNullableGreetingValue(
    payload.conference_center_greeting,
  );

  const conferenceCenterPinLength = toRequiredPositiveInt(
    payload.conference_center_pin_length,
    "conference_center_pin_length",
  );

  const conferenceCenterAccountCode = toOptionalNullableString(
    payload.conference_center_account_code,
    "conference_center_account_code",
    255,
  );

  const domainName = toRequiredString(payload.domain_name, "domain_name", 255);

  const conferenceCenterDescription =
    payload.conference_center_description === undefined ||
    payload.conference_center_description === null ||
    payload.conference_center_description === ""
      ? null
      : typeof payload.conference_center_description === "string"
        ? payload.conference_center_description.trim() || null
        : (() => {
            throw AppError.validation(
              "conference_center_description must be a string",
            );
          })();

  const conferenceCenterEnabled =
    payload.conference_center_enabled === undefined
      ? true
      : toBoolean(
          payload.conference_center_enabled,
          "conference_center_enabled",
        );

  return {
    conference_center_name: conferenceCenterName,
    conference_center_extension: conferenceCenterExtension,
    conference_center_greeting: conferenceCenterGreeting,
    conference_center_pin_length: conferenceCenterPinLength,
    conference_center_account_code: conferenceCenterAccountCode,
    domain_name: domainName,
    conference_center_description: conferenceCenterDescription,
    conference_center_enabled: conferenceCenterEnabled,
  };
};

export const validateConferenceCenterUuid = (value: unknown): string => {
  if (typeof value !== "string" || !UUID_REGEX.test(value.trim())) {
    throw AppError.validation("Valid conference center UUID is required");
  }

  return value.trim();
};

export const validateUpdateConferenceCenter = (
  payload: unknown,
): UpdateConferenceCenterPayload => {
  if (!isRecord(payload)) {
    throw AppError.validation("Valid payload is required");
  }

  const invalidFields = Object.keys(payload).filter(
    (field) => !ALLOWED_FIELDS.has(field),
  );

  if (invalidFields.length > 0) {
    throw AppError.validation(`Invalid fields: ${invalidFields.join(", ")}`);
  }

  const validated: UpdateConferenceCenterPayload = {};

  if (Object.prototype.hasOwnProperty.call(payload, "conference_center_name")) {
    validated.conference_center_name = toRequiredString(
      payload.conference_center_name,
      "conference_center_name",
      255,
    );
  }

  if (
    Object.prototype.hasOwnProperty.call(payload, "conference_center_extension")
  ) {
    validated.conference_center_extension = toRequiredString(
      payload.conference_center_extension,
      "conference_center_extension",
      100,
    );
  }

  if (
    Object.prototype.hasOwnProperty.call(payload, "conference_center_greeting")
  ) {
    validated.conference_center_greeting = toOptionalNullableGreetingValue(
      payload.conference_center_greeting,
    );
  }

  if (
    Object.prototype.hasOwnProperty.call(
      payload,
      "conference_center_pin_length",
    )
  ) {
    validated.conference_center_pin_length = toRequiredPositiveInt(
      payload.conference_center_pin_length,
      "conference_center_pin_length",
    );
  }

  if (
    Object.prototype.hasOwnProperty.call(
      payload,
      "conference_center_account_code",
    )
  ) {
    validated.conference_center_account_code = toOptionalNullableString(
      payload.conference_center_account_code,
      "conference_center_account_code",
      255,
    );
  }

  if (Object.prototype.hasOwnProperty.call(payload, "domain_name")) {
    validated.domain_name = toRequiredString(
      payload.domain_name,
      "domain_name",
      255,
    );
  }

  if (
    Object.prototype.hasOwnProperty.call(
      payload,
      "conference_center_description",
    )
  ) {
    const value = payload.conference_center_description;
    if (value === undefined || value === null || value === "") {
      validated.conference_center_description = null;
    } else if (typeof value === "string") {
      validated.conference_center_description = value.trim() || null;
    } else {
      throw AppError.validation(
        "conference_center_description must be a string",
      );
    }
  }

  if (
    Object.prototype.hasOwnProperty.call(payload, "conference_center_enabled")
  ) {
    validated.conference_center_enabled = toBoolean(
      payload.conference_center_enabled,
      "conference_center_enabled",
    );
  }

  if (Object.keys(validated).length === 0) {
    throw AppError.validation("At least one field is required to update");
  }

  return validated;
};
