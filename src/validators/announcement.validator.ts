import { AppError } from "../utils/AppError";
import type {
  CreateAnnouncementPayload,
  PhraseDetail,
} from "../types/announcement.types";

const MAX_DOMAIN_LENGTH = 255;
const MAX_DESCRIPTION_LENGTH = 65535;
const MAX_LANGUAGE_LENGTH = 50;
const MAX_NAME_LENGTH = 255;

const isNonEmptyString = (value: unknown): value is string => {
  return typeof value === "string" && value.trim().length > 0;
};

export const validateCreateAnnouncement = (
  payload: unknown,
): CreateAnnouncementPayload => {
  if (
    typeof payload !== "object" ||
    payload === null ||
    Array.isArray(payload)
  ) {
    throw AppError.validation("Valid announcement payload is required");
  }

  const body = payload as Record<string, unknown>;

  const allowedFields = [
    "domain_name",
    "phrase_description",
    "phrase_details",
    "phrase_enabled",
    "phrase_language",
    "phrase_name",
  ];

  const invalidFields = Object.keys(body).filter(
    (field) => !allowedFields.includes(field),
  );

  if (invalidFields.length > 0) {
    throw AppError.validation(`Invalid fields: ${invalidFields.join(", ")}`);
  }

  // Domain name
  if (!isNonEmptyString(body.domain_name)) {
    throw AppError.validation("Domain name is required");
  }

  const domainName = body.domain_name.trim();

  if (domainName.length > MAX_DOMAIN_LENGTH) {
    throw AppError.validation("Domain name exceeds 255 characters");
  }

  // Phrase name
  if (!isNonEmptyString(body.phrase_name)) {
    throw AppError.validation("Phrase name is required");
  }

  const phraseName = body.phrase_name.trim();

  if (phraseName.length > MAX_NAME_LENGTH) {
    throw AppError.validation("Phrase name exceeds 255 characters");
  }

  // Phrase language
  if (!isNonEmptyString(body.phrase_language)) {
    throw AppError.validation("Phrase language is required");
  }

  const phraseLanguage = body.phrase_language.trim();

  if (phraseLanguage.length > MAX_LANGUAGE_LENGTH) {
    throw AppError.validation("Phrase language exceeds 50 characters");
  }

  // Phrase description
  let phraseDescription: string | null = null;

  if (
    body.phrase_description !== undefined &&
    body.phrase_description !== null
  ) {
    if (typeof body.phrase_description !== "string") {
      throw AppError.validation("Phrase description must be a string");
    }

    if (body.phrase_description.length > MAX_DESCRIPTION_LENGTH) {
      throw AppError.validation("Phrase description is too long");
    }

    phraseDescription = body.phrase_description;
  }

  // Phrase enabled
  let phraseEnabled = true;

  if (body.phrase_enabled !== undefined) {
    if (typeof body.phrase_enabled !== "boolean") {
      throw AppError.validation("Phrase enabled must be a boolean");
    }

    phraseEnabled = body.phrase_enabled;
  }

  // Phrase details
  const phraseDetails: PhraseDetail[] = [];

  if (body.phrase_details !== undefined) {
    if (!Array.isArray(body.phrase_details)) {
      throw AppError.validation("Phrase details must be an array");
    }

    const validatedDetails: PhraseDetail[] = body.phrase_details.map(
      (detail: unknown, index: number): PhraseDetail => {
        if (
          typeof detail !== "object" ||
          detail === null ||
          Array.isArray(detail)
        ) {
          throw AppError.validation(`Invalid phrase detail at index ${index}`);
        }

        const item = detail as Record<string, unknown>;

        const expectedFields = [
          "phrase_detail_data",
          "phrase_detail_function",
          "phrase_detail_order",
        ];

        const invalidFields = Object.keys(item).filter(
          (field) => !expectedFields.includes(field),
        );

        if (invalidFields.length > 0) {
          throw AppError.validation(
            `Invalid fields in phrase detail at index ${index}: ${invalidFields.join(", ")}`,
          );
        }

        if (!isNonEmptyString(item.phrase_detail_data)) {
          throw AppError.validation(
            `Phrase detail data is required at index ${index}`,
          );
        }

        if (!isNonEmptyString(item.phrase_detail_function)) {
          throw AppError.validation(
            `Phrase detail function is required at index ${index}`,
          );
        }

        if (
          typeof item.phrase_detail_order !== "number" ||
          !Number.isSafeInteger(item.phrase_detail_order) ||
          item.phrase_detail_order < 1
        ) {
          throw AppError.validation(
            `Phrase detail order must be a positive integer at index ${index}`,
          );
        }

        return {
          phrase_detail_data: item.phrase_detail_data,
          phrase_detail_function: item.phrase_detail_function,
          phrase_detail_order: item.phrase_detail_order,
        };
      },
    );

    const orders = validatedDetails.map((detail) => detail.phrase_detail_order);

    if (new Set(orders).size !== orders.length) {
      throw AppError.validation("Phrase detail order values must be unique");
    }

    validatedDetails.sort(
      (a, b) => a.phrase_detail_order - b.phrase_detail_order,
    );

    phraseDetails.push(...validatedDetails);
  }

  return {
    domain_name: domainName,
    phrase_description: phraseDescription,
    phrase_details: phraseDetails ? phraseDetails : [],
    phrase_enabled: phraseEnabled,
    phrase_language: phraseLanguage,
    phrase_name: phraseName,
  };
};

export const validateUpdateAnnouncement = (
  body: Record<string, unknown>,
): Partial<CreateAnnouncementPayload> => {
  const allowedFields = [
    "domain_name",
    "phrase_description",
    "phrase_details",
    "phrase_enabled",
    "phrase_language",
    "phrase_name",
  ];

  const invalidFields = Object.keys(body).filter(
    (field) => !allowedFields.includes(field),
  );

  if (invalidFields.length > 0) {
    throw AppError.validation(`Invalid fields: ${invalidFields.join(", ")}`);
  }

  const payload: Partial<CreateAnnouncementPayload> = {};

  // domain_name is intentionally not copied into the update payload.

  if (Object.hasOwn(body, "phrase_description")) {
    const description = body.phrase_description;

    if (description !== null && typeof description !== "string") {
      throw AppError.validation("Phrase description must be a string or null");
    }

    payload.phrase_description =
      typeof description === "string" ? description.trim() : null;
  }

  if (Object.hasOwn(body, "phrase_enabled")) {
    if (typeof body.phrase_enabled !== "boolean") {
      throw AppError.validation("Phrase enabled must be a boolean");
    }

    payload.phrase_enabled = body.phrase_enabled;
  }

  if (Object.hasOwn(body, "phrase_name")) {
    if (!isNonEmptyString(body.phrase_name)) {
      throw AppError.validation("Phrase name is required");
    }

    if (body.phrase_name.trim().length > 255) {
      throw AppError.validation("Phrase name cannot exceed 255 characters");
    }

    payload.phrase_name = body.phrase_name.trim();
  }

  if (Object.hasOwn(body, "phrase_language")) {
    if (!isNonEmptyString(body.phrase_language)) {
      throw AppError.validation("Phrase language is required");
    }

    if (body.phrase_language.trim().length > 50) {
      throw AppError.validation("Phrase language cannot exceed 50 characters");
    }

    payload.phrase_language = body.phrase_language.trim();
  }

  if (Object.hasOwn(body, "phrase_details")) {
    const details = body.phrase_details;

    if (!Array.isArray(details)) {
      throw AppError.validation("Phrase details must be an array");
    }

    const expectedFields = [
      "phrase_detail_data",
      "phrase_detail_function",
      "phrase_detail_order",
    ];

    const validatedDetails: PhraseDetail[] = details.map(
      (detail: unknown, index: number): PhraseDetail => {
        if (
          typeof detail !== "object" ||
          detail === null ||
          Array.isArray(detail)
        ) {
          throw AppError.validation(`Invalid phrase detail at index ${index}`);
        }

        const item = detail as Record<string, unknown>;

        const invalidDetailFields = Object.keys(item).filter(
          (field) => !expectedFields.includes(field),
        );

        if (invalidDetailFields.length > 0) {
          throw AppError.validation(
            `Invalid fields in phrase detail at index ${index}: ${invalidDetailFields.join(", ")}`,
          );
        }

        if (!isNonEmptyString(item.phrase_detail_data)) {
          throw AppError.validation(
            `Phrase detail data is required at index ${index}`,
          );
        }

        if (!isNonEmptyString(item.phrase_detail_function)) {
          throw AppError.validation(
            `Phrase detail function is required at index ${index}`,
          );
        }

        if (
          typeof item.phrase_detail_order !== "number" ||
          !Number.isSafeInteger(item.phrase_detail_order) ||
          item.phrase_detail_order < 1
        ) {
          throw AppError.validation(
            `Phrase detail order must be a positive integer at index ${index}`,
          );
        }

        return {
          phrase_detail_data: item.phrase_detail_data.trim(),
          phrase_detail_function: item.phrase_detail_function.trim(),
          phrase_detail_order: item.phrase_detail_order,
        };
      },
    );

    const orders = validatedDetails.map((detail) => detail.phrase_detail_order);

    if (new Set(orders).size !== orders.length) {
      throw AppError.validation("Phrase detail order values must be unique");
    }

    validatedDetails.sort(
      (a, b) => a.phrase_detail_order - b.phrase_detail_order,
    );

    payload.phrase_details = validatedDetails;
  }

  // Reject an empty update or a payload containing only domain_name.
  if (Object.keys(payload).length === 0) {
    throw AppError.validation("Provide at least one valid field to update");
  }

  return payload;
};
