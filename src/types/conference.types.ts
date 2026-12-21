import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";

export interface ConferencePayload {
  conference_name: string;
  conference_extension: string;
  conference_pin_number?: string | null;
  conference_profile?: string | null;
  conference_flags?: string | null;
  conference_email_address?: string | null;
  conference_account_code?: string | null;
  // Domain name string (domains.domain). Service resolves to domains.id for FK storage.
  domain_name: string;
  conference_order?: number | null;
  conference_description?: string | null;
  conference_enabled?: boolean;
}

export interface ConferenceRow extends RowDataPacket {
  conference_uuid: string;
  conference_name: string;
  conference_extension: string;
  conference_pin_number: string | null;
  conference_profile: string | null;
  conference_flags: string | null;
  conference_email_address: string | null;
  conference_account_code: string | null;
  domain_name: number;
  conference_order: number | null;
  conference_description: string | null;
  conference_enabled: number | boolean;
  created_at?: Date | string;
  updated_at?: Date | string;
}

export interface UpdateConferencePayload {
  conference_name?: string;
  conference_extension?: string;
  conference_pin_number?: string | null;
  conference_profile?: string | null;
  conference_flags?: string | null;
  conference_email_address?: string | null;
  conference_account_code?: string | null;
  conference_order?: number | null;
  conference_description?: string | null;
  conference_enabled?: boolean;
}

export interface CreateConferenceResult {
  result: ResultSetHeader;
  data: ConferenceRow;
}

export interface UpdateConferenceResult {
  result: ResultSetHeader;
  data: ConferenceRow;
}

export interface CopyConferencePayload {
  conference_uuid: string;
  conference_name: string;
  conference_extension: string;
}

export interface ConferenceListQuery {
  page: number;
  pageSize: number;
  search: string;
  showAll: boolean;
  domainName: string;
}

export interface ConferenceListItem {
  conference_uuid: string;
  conference_name: string;
  conference_extension: string;
  conference_pin_number: string | null;
  conference_profile: string | null;
  conference_email_address: string | null;
  conference_account_code: string | null;
  domain_name: string;
  conference_order: number | null;
  conference_description: string | null;
  conference_enabled: boolean;
}

export interface ConferenceDetail {
  conference_uuid: string;
  conference_name: string;
  conference_extension: string;
  conference_pin_number: string | null;
  conference_profile: string | null;
  conference_flags: string | null;
  conference_email_address: string | null;
  conference_account_code: string | null;
  domain_name: string;
  conference_order: number | null;
  conference_description: string | null;
  conference_enabled: boolean;
  created_at: Date | string | null;
  updated_at: Date | string | null;
}

export interface ConferenceListResult {
  data: ConferenceListItem[];
  page: number;
  pageSize: number;
  total_records: number;
  total_pages: number;
}
