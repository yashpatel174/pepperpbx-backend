import { RowDataPacket } from "mysql2";

export interface ActionOption {
  label: string;
  value: string;
}

export interface ActionOptionGroup {
  label: string;
  options: ActionOption[];
}

export interface ActionOptionGroupRow extends RowDataPacket {
  label: string;
  options: ActionOption[] | string;
}

export interface PhraseDetail {
  phrase_detail_data: string;
  phrase_detail_function: string;
  phrase_detail_order: number;
}

export interface CreateAnnouncementPayload {
  domain_name: string;
  phrase_description?: string | null;
  phrase_details?: PhraseDetail[];
  phrase_enabled?: boolean;
  phrase_language: string;
  phrase_name: string;
}

export interface CreatedAnnouncement {
  announcement_uuid: string;
  domain_name: string;
  phrase_description: string | null;
  phrase_details: CreateAnnouncementPayload["phrase_details"];
  phrase_enabled: boolean;
  phrase_language: string;
  phrase_name: string;
}

export interface AnnouncementListResult {
  data: AnnouncementRow[];
  page: number;
  pageSize: number;
  total_records: number;
  total_pages: number;
}

export interface AnnouncementRow
  extends RowDataPacket, CreateAnnouncementPayload {}
