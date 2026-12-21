import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";

export interface ConferenceCenterPayload {
  conference_center_name: string;
  conference_center_extension: string;
  // Payload receives greeting value (matched against field_label_values.`values`); service resolves to FK id.
  conference_center_greeting?: string | number | null;
  conference_center_pin_length: number;
  conference_center_account_code?: string | null;
  // Domain name string (domains.domain). Service resolves to domains.id for FK storage.
  domain_name: string;
  conference_center_description?: string | null;
  conference_center_enabled?: boolean;
}

export interface UpdateConferenceCenterPayload {
  conference_center_name?: string;
  conference_center_extension?: string;
  // Payload receives greeting value (matched against field_label_values.`values`); service resolves to FK id.
  conference_center_greeting?: string | number | null;
  conference_center_pin_length?: number;
  conference_center_account_code?: string | null;
  // Domain name string (domains.domain). Service resolves to domains.id for FK storage.
  domain_name?: string;
  conference_center_description?: string | null;
  conference_center_enabled?: boolean;
}

export interface ConferenceCenterRow extends RowDataPacket {
  conference_center_uuid: string;
  conference_center_name: string;
  conference_center_extension: string;
  conference_center_greeting: number | null;
  conference_center_pin_length: number;
  conference_center_account_code: string | null;
  domain_name: number;
  conference_center_description: string | null;
  conference_center_enabled: number | boolean;
}

export interface CreateConferenceCenterResult {
  result: ResultSetHeader;
  data: ConferenceCenterRow;
}

export interface UpdateConferenceCenterResult {
  result: ResultSetHeader;
  data: ConferenceCenterRow;
}

export interface ConferenceCenterListQuery {
  page: number;
  pageSize: number;
  search: string;
  showAll: boolean;
  domainName: string;
}

export interface ConferenceCenterListItem {
  conference_center_uuid: string;
  conference_center_name: string;
  conference_center_extension: string;
  conference_center_greeting: string | number | null;
  conference_center_pin_length: number;
  conference_center_enabled: boolean;
  conference_center_description: string | null;
  domain_name: string;
}

export interface ConferenceCenterListResult {
  data: ConferenceCenterListItem[];
  page: number;
  pageSize: number;
  total_records: number;
  total_pages: number;
}
