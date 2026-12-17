import {
  AgentStatus,
  BulkAgentStatusPayload,
  CreateCallCenterAgentPayload,
} from "../types/call_center_agent.types";
import { AppError } from "../utils/AppError";
import {
  CALL_CENTER_AGENT_MAX_LENGTHS,
  CREATE_CALL_CENTER_AGENT_ALLOWED_FIELDS,
  UPDATE_CALL_CENTER_AGENT_FIELDS,
  VALID_STATUSES,
} from "../constants/columns";
import { UUID_REGEX } from "./uuid.validator";

const getRequiredString = (
  body: Record<string, unknown>,
  field: string,
): string => {
  const value = body[field];

  if (typeof value !== "string" || !value.trim()) {
    throw AppError.validation(`${field} is required`);
  }

  const normalized = value.trim();

  if (normalized.length > CALL_CENTER_AGENT_MAX_LENGTHS[field]) {
    throw AppError.validation(
      `${field} must not exceed ${CALL_CENTER_AGENT_MAX_LENGTHS[field]} characters`,
    );
  }

  return normalized;
};

const getOptionalString = (
  body: Record<string, unknown>,
  field: string,
): string | null => {
  const value = body[field];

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

  if (normalized.length > CALL_CENTER_AGENT_MAX_LENGTHS[field]) {
    throw AppError.validation(
      `${field} must not exceed ${CALL_CENTER_AGENT_MAX_LENGTHS[field]} characters`,
    );
  }

  return normalized;
};

export const validateCreateCallCenterAgent = (
  payload: unknown,
): CreateCallCenterAgentPayload => {
  if (
    typeof payload !== "object" ||
    payload === null ||
    Array.isArray(payload)
  ) {
    throw AppError.validation("Valid payload is required");
  }

  const body = payload as Record<string, unknown>;

  const invalidFields = Object.keys(body).filter(
    (field) =>
      !CREATE_CALL_CENTER_AGENT_ALLOWED_FIELDS.includes(
        field as (typeof CREATE_CALL_CENTER_AGENT_ALLOWED_FIELDS)[number],
      ),
  );

  if (invalidFields.length > 0) {
    throw AppError.validation(`Invalid fields: ${invalidFields.join(", ")}`);
  }

  const domainName = body.domain_name;

  if (typeof domainName !== "string" || domainName === "") {
    throw AppError.validation("domain_name must be a valid string");
  }

  let agentStatus: AgentStatus | null = "logged-out";

  if (body.agent_status === null) {
    agentStatus = null;
  } else if (body.agent_status !== undefined) {
    if (
      typeof body.agent_status !== "string" ||
      !VALID_STATUSES.includes(body.agent_status as AgentStatus)
    ) {
      throw AppError.validation(
        `agent_status must be one of: ${VALID_STATUSES.join(", ")}`,
      );
    }

    agentStatus = body.agent_status as AgentStatus;
  }

  let agentRecord = false;

  if (body.agent_record !== undefined) {
    if (typeof body.agent_record !== "boolean") {
      throw AppError.validation("agent_record must be a boolean");
    }

    agentRecord = body.agent_record;
  }

  return {
    agent_name: getRequiredString(body, "agent_name"),
    agent_id: getRequiredString(body, "agent_id"),
    agent_contact: getRequiredString(body, "agent_contact"),

    agent_type: getOptionalString(body, "agent_type"),
    agent_call_timeout: getOptionalString(body, "agent_call_timeout"),
    agent_password: getOptionalString(body, "agent_password"),

    agent_status: agentStatus,

    agent_no_answer_delay_time: getOptionalString(
      body,
      "agent_no_answer_delay_time",
    ),
    agent_max_no_answer: getOptionalString(body, "agent_max_no_answer"),
    agent_wrap_up_time: getOptionalString(body, "agent_wrap_up_time"),
    agent_reject_delay_time: getOptionalString(body, "agent_reject_delay_time"),
    agent_busy_delay_time: getOptionalString(body, "agent_busy_delay_time"),

    domain_name: domainName,
    agent_record: agentRecord,
  };
};

export const validateUpdateCallCenterAgent = (
  payload: unknown,
): Partial<CreateCallCenterAgentPayload> => {
  if (
    typeof payload !== "object" ||
    payload === null ||
    Array.isArray(payload)
  ) {
    throw AppError.validation("Valid payload is required");
  }

  const body = payload as Record<string, unknown>;

  const uuid =
    typeof body.call_center_agent_uuid === "string"
      ? body.call_center_agent_uuid.trim()
      : "";

  if (!uuid) {
    throw AppError.validation("Call center agent UUID is required");
  }

  // domain_name is intentionally ignored.
  const allowedFields = [
    "call_center_agent_uuid",
    "domain_name",
    ...UPDATE_CALL_CENTER_AGENT_FIELDS,
  ];

  const invalidFields = Object.keys(body).filter(
    (field) => !allowedFields.includes(field),
  );

  if (invalidFields.length > 0) {
    throw AppError.validation(`Invalid fields: ${invalidFields.join(", ")}`);
  }

  const result: Record<string, unknown> = {
    call_center_agent_uuid: uuid,
  };

  for (const field of UPDATE_CALL_CENTER_AGENT_FIELDS) {
    if (!(field in body)) {
      continue;
    }

    const value = body[field];

    if (field === "agent_record") {
      if (typeof value !== "number") {
        throw AppError.validation("agent_record must be a number");
      }

      result[field] = value;
      continue;
    }

    if (field === "agent_status") {
      if (value === null) {
        result[field] = null;
        continue;
      }

      if (
        typeof value !== "string" ||
        !VALID_STATUSES.includes(value as AgentStatus)
      ) {
        throw AppError.validation(
          `agent_status must be one of: ${VALID_STATUSES.join(", ")}`,
        );
      }

      result[field] = value;
      continue;
    }

    const isRequired =
      field === "agent_name" ||
      field === "agent_id" ||
      field === "agent_contact";

    if (value === null || value === "") {
      if (isRequired) {
        throw AppError.validation(`${field} cannot be empty`);
      }

      result[field] = null;
      continue;
    }

    if (typeof value !== "string") {
      throw AppError.validation(`${field} must be a string`);
    }

    const normalized = value.trim();

    if (!normalized) {
      if (isRequired) {
        throw AppError.validation(`${field} cannot be empty`);
      }

      result[field] = null;
      continue;
    }

    const maxLength = CALL_CENTER_AGENT_MAX_LENGTHS[field];

    if (normalized.length > maxLength) {
      throw AppError.validation(
        `${field} must not exceed ${maxLength} characters`,
      );
    }

    result[field] = normalized;
  }

  if (Object.keys(result).length === 1) {
    throw AppError.validation("At least one field is required to update");
  }

  return result as Partial<CreateCallCenterAgentPayload>;
};

export const validateBulkAgentStatus = (
  payload: unknown,
): BulkAgentStatusPayload[] => {
  if (!Array.isArray(payload) || payload.length === 0) {
    throw AppError.validation(
      "A non-empty array of agent statuses is required",
    );
  }

  const seenUuids = new Set<string>();

  return payload.map((item, index) => {
    if (typeof item !== "object" || item === null || Array.isArray(item)) {
      throw AppError.validation(`Invalid agent data at index ${index}`);
    }

    const body = item as Record<string, unknown>;

    const invalidFields = Object.keys(body).filter(
      (field) => !["call_center_agent_uuid", "status"].includes(field),
    );

    if (invalidFields.length > 0) {
      throw AppError.validation(
        `Invalid fields at index ${index}: ${invalidFields.join(", ")}`,
      );
    }

    const uuid =
      typeof body.call_center_agent_uuid === "string"
        ? body.call_center_agent_uuid.trim()
        : "";

    if (!UUID_REGEX.test(uuid)) {
      throw AppError.validation(
        `Valid call_center_agent_uuid is required at index ${index}`,
      );
    }

    const normalizedUuid = uuid.toLowerCase();

    if (seenUuids.has(normalizedUuid)) {
      throw AppError.validation(`Duplicate call_center_agent_uuid: ${uuid}`);
    }

    seenUuids.add(normalizedUuid);

    if (
      typeof body.status !== "string" ||
      !VALID_STATUSES.includes(body.status as AgentStatus)
    ) {
      throw AppError.validation(
        `Invalid status at index ${index}. Allowed values: ${VALID_STATUSES.join(", ")}`,
      );
    }

    return {
      call_center_agent_uuid: uuid,
      status: body.status as AgentStatus,
    };
  });
};
