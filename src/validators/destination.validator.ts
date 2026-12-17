import type {
  CreatedDestination,
  DestinationPayload,
  DestinationType,
} from "../types/destination.types";
import { AppError } from "../utils/AppError";

const ALLOWED_FIELDS = [
  "destination_accountcode",
  "destination_action",
  "destination_alternate_action",
  "destination_area_code",
  "destination_caller_id_name",
  "destination_caller_id_number",
  "destination_cid_name_prefix",
  "destination_context",
  "destination_description",
  "destination_distinctive_ring",
  "destination_enabled",
  "destination_hold_music",
  "destination_number",
  "destination_order",
  "destination_prefix",
  "destination_record",
  "destination_trunk_prefix",
  "destination_type",
  "destination_type_emergency",
  "destination_type_fax",
  "destination_type_text",
  "destination_type_voice",
  "domain_name",
  "fax_uuid",
  "sms_enabled",
] as const;

type DestinationField = (typeof ALLOWED_FIELDS)[number];

const STRING_FIELDS = [
  "destination_accountcode",
  "destination_action",
  "destination_alternate_action",
  "destination_caller_id_name",
  "destination_cid_name_prefix",
  "destination_context",
  "destination_description",
  "destination_distinctive_ring",
  "destination_hold_music",
  "domain_name",
  "fax_uuid",
] as const;

const NUMBER_FIELDS = [
  "destination_area_code",
  "destination_caller_id_number",
  "destination_number",
  "destination_order",
  "destination_prefix",
  "destination_trunk_prefix",
] as const;

const BOOLEAN_FIELDS = [
  "destination_enabled",
  "destination_record",
  "destination_type_emergency",
  "destination_type_fax",
  "destination_type_text",
  "destination_type_voice",
  "sms_enabled",
] as const;

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const hasValue = (value: unknown): boolean =>
  value !== undefined && value !== null && value !== "";

const isValidUUID = (value: string): boolean =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );

export const validateCreateDestination = (
  payload: unknown,
): DestinationPayload => {
  if (!isObject(payload)) {
    throw AppError.validation("Valid destination payload is required");
  }

  const invalidFields = Object.keys(payload).filter(
    (field) => !ALLOWED_FIELDS.includes(field as DestinationField),
  );

  if (invalidFields.length > 0) {
    throw AppError.validation(`Invalid fields: ${invalidFields.join(", ")}`);
  }

  // Required fields.

  if (
    typeof payload.destination_number !== "number" ||
    !Number.isSafeInteger(payload.destination_number) ||
    payload.destination_number <= 0
  ) {
    throw AppError.validation(
      "Destination number is required and must be a positive safe integer",
    );
  }

  if (
    typeof payload.destination_order !== "number" ||
    !Number.isSafeInteger(payload.destination_order) ||
    payload.destination_order < 0
  ) {
    throw AppError.validation(
      "Destination order is required and must be a non-negative integer",
    );
  }

  if (typeof payload.domain_name !== "string" || !payload.domain_name.trim()) {
    throw AppError.validation("Domain name is required");
  }

  const destinationType = (
    payload.destination_type === undefined
      ? "inbound"
      : payload.destination_type
  ) as DestinationType;

  if (!["inbound", "outbound", "local"].includes(destinationType)) {
    throw AppError.validation(
      "Destination type must be inbound, outbound, or local",
    );
  }

  // String validation.

  for (const field of STRING_FIELDS) {
    const value = payload[field];

    if (!hasValue(value)) continue;

    if (typeof value !== "string" || !value.trim()) {
      throw AppError.validation(`${field} must be a non-empty string`);
    }

    const maxLength = field === "destination_description" ? 65535 : 255;

    if (value.trim().length > maxLength) {
      throw AppError.validation(
        `${field} exceeds the maximum allowed length of ${maxLength}`,
      );
    }
  }

  // Numeric validation.

  for (const field of NUMBER_FIELDS) {
    const value = payload[field];

    if (!hasValue(value)) continue;

    if (
      typeof value !== "number" ||
      !Number.isSafeInteger(value) ||
      (field === "destination_number" && value <= 0) ||
      (field === "destination_order" && value < 0)
    ) {
      throw AppError.validation(`${field} must be a valid integer`);
    }
  }

  // Boolean validation.

  for (const field of BOOLEAN_FIELDS) {
    const value = payload[field];

    if (!hasValue(value)) continue;

    if (typeof value !== "boolean") {
      throw AppError.validation(`${field} must be a boolean`);
    }
  }

  // Conditional validation.

  const faxUuid = payload.fax_uuid;
  const action = payload.destination_action;

  if (destinationType === "outbound") {
    if (hasValue(action)) {
      throw AppError.validation(
        "destination_action is only allowed for outbound destinations",
      );
    }
    if (hasValue(faxUuid)) {
      throw AppError.validation(
        "fax_uuid is only allowed for inbound destinations",
      );
    }
  }

  if (destinationType === "local") {
    if (hasValue(faxUuid)) {
      throw AppError.validation(
        "fax_uuid is only allowed for inbound destinations",
      );
    }
  }

  return {
    ...(payload as unknown as DestinationPayload),
    domain_name: payload.domain_name.trim(),
    destination_type: destinationType,
  };
};

type UpdateDestinationPayload = Partial<CreatedDestination>;

const UPDATE_ALLOWED_FIELDS = [
  "destination_accountcode",
  "destination_action",
  "destination_alternate_action",
  "destination_area_code",
  "destination_caller_id_name",
  "destination_caller_id_number",
  "destination_cid_name_prefix",
  "destination_context",
  "destination_description",
  "destination_distinctive_ring",
  "destination_enabled",
  "destination_hold_music",
  "destination_number",
  "destination_order",
  "destination_prefix",
  "destination_record",
  "destination_trunk_prefix",
  "destination_type",
  "destination_type_emergency",
  "destination_type_fax",
  "destination_type_text",
  "destination_type_voice",
  "fax_uuid",
  "sms_enabled",
] as const;

const UPDATE_STRING_FIELDS = [
  "destination_accountcode",
  "destination_action",
  "destination_alternate_action",
  "destination_caller_id_name",
  "destination_cid_name_prefix",
  "destination_context",
  "destination_description",
  "destination_distinctive_ring",
  "destination_hold_music",
  "fax_uuid",
] as const;

const UPDATE_NUMBER_FIELDS = [
  "destination_area_code",
  "destination_caller_id_number",
  "destination_number",
  "destination_order",
  "destination_prefix",
  "destination_trunk_prefix",
] as const;

const UPDATE_BOOLEAN_FIELDS = [
  "destination_enabled",
  "destination_record",
  "destination_type_emergency",
  "destination_type_fax",
  "destination_type_text",
  "destination_type_voice",
  "sms_enabled",
] as const;

const isUpdateObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export const validateUpdateDestination = (
  payload: unknown,
): UpdateDestinationPayload => {
  if (!isUpdateObject(payload)) {
    throw AppError.validation("Valid destination payload is required");
  }

  // Ignore domain_name even if frontend sends it.
  const { domain_name: _ignoredDomainName, ...updatePayload } = payload;

  const fields = Object.keys(updatePayload);

  if (fields.length === 0) {
    throw AppError.validation(
      "At least one valid field is required to update destination",
    );
  }

  const invalidFields = fields.filter(
    (field) =>
      !UPDATE_ALLOWED_FIELDS.includes(
        field as (typeof UPDATE_ALLOWED_FIELDS)[number],
      ),
  );

  if (invalidFields.length > 0) {
    throw AppError.validation(`Invalid fields: ${invalidFields.join(", ")}`);
  }

  // String fields.
  for (const field of UPDATE_STRING_FIELDS) {
    if (!(field in updatePayload)) continue;

    const value = updatePayload[field];

    if (value === null) continue;

    if (typeof value !== "string" || !value.trim()) {
      throw AppError.validation(`${field} must be a non-empty string or null`);
    }

    if (
      field === "fax_uuid" &&
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        value.trim(),
      )
    ) {
      throw AppError.validation("Fax UUID must be a valid UUID");
    }

    const maxLength = field === "destination_description" ? 65535 : 255;

    if (value.trim().length > maxLength) {
      throw AppError.validation(
        `${field} exceeds the maximum allowed length of ${maxLength}`,
      );
    }

    updatePayload[field] = value.trim();
  }

  // Numeric fields.
  for (const field of UPDATE_NUMBER_FIELDS) {
    if (!(field in updatePayload)) continue;

    const value = updatePayload[field];

    if (value === null) continue;

    if (
      typeof value !== "number" ||
      !Number.isSafeInteger(value) ||
      (field === "destination_number" && value <= 0) ||
      (field === "destination_order" && value < 0)
    ) {
      throw AppError.validation(`${field} must be a valid integer or null`);
    }
  }

  // Boolean fields.
  for (const field of UPDATE_BOOLEAN_FIELDS) {
    if (!(field in updatePayload)) continue;

    const value = updatePayload[field];

    if (value !== null && typeof value !== "boolean") {
      throw AppError.validation(`${field} must be a boolean`);
    }

    if (value === null) {
      throw AppError.validation(`${field} cannot be null`);
    }
  }

  // Destination type.
  if ("destination_type" in updatePayload) {
    const value = updatePayload.destination_type;

    if (value !== "inbound" && value !== "outbound" && value !== "local") {
      throw AppError.validation(
        "Destination type must be inbound, outbound, or local",
      );
    }
  }

  return updatePayload as UpdateDestinationPayload;
};

export const validateDestinationConditions = (destination: {
  destination_type: DestinationType;
  fax_uuid: string | null;
  destination_action: string | null;
  destination_alternate_action: string | null;
}): void => {
  const hasValue = (value: unknown): boolean =>
    value !== undefined && value !== null && value !== "";

  const faxUuid = destination.fax_uuid;
  const action = destination.destination_action;

  if (destination.destination_type === "outbound") {
    if (hasValue(action)) {
      throw AppError.validation(
        "destination_action is only allowed for outbound destinations",
      );
    }
    if (hasValue(faxUuid)) {
      throw AppError.validation(
        "fax_uuid is only allowed for inbound destinations",
      );
    }
  }

  if (destination.destination_type === "local") {
    if (hasValue(faxUuid)) {
      throw AppError.validation(
        "fax_uuid is only allowed for inbound destinations",
      );
    }
  }
};
