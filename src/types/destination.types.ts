import { RowDataPacket } from "mysql2";

export const ACTION_OPTION_DOMAINS = [
  "DEFAULT_DOMAIN",
  "BRANCH_DOMAIN",
  "REMOTE_DOMAIN",
] as const;

export type ActionOptionDomain = (typeof ACTION_OPTION_DOMAINS)[number];

export interface ActionOption {
  label: string;
  value: string;
}

export interface ActionOptionGroup {
  label: string;
  options: ActionOption[];
}

export type ActionOptionsByDomain = Partial<
  Record<ActionOptionDomain, ActionOptionGroup[]>
>;

export interface ActionOptionRow {
  domain: ActionOptionDomain;
  group_id: number | null;
  group_label: string | null;
  group_order: number | null;
  option_id: number | null;
  option_label: string | null;
  option_value: string | null;
  option_order: number | null;
}

export type DestinationType = "inbound" | "outbound" | "local";

export interface DestinationPayload {
  destination_accountcode?: string | null;
  destination_action?: string | null;
  destination_alternate_action?: string | null;
  destination_area_code?: number | null;
  destination_caller_id_name?: string | null;
  destination_caller_id_number?: number | null;
  destination_cid_name_prefix?: string | null;
  destination_context?: string | null;
  destination_description?: string | null;
  destination_distinctive_ring?: string | null;
  destination_enabled?: boolean;
  destination_hold_music?: string | null;
  destination_number: number;
  destination_order: number;
  destination_prefix?: number | null;
  destination_record?: boolean;
  destination_trunk_prefix?: number | null;
  destination_type?: DestinationType;
  destination_type_emergency?: boolean;
  destination_type_fax?: boolean;
  destination_type_text?: boolean;
  destination_type_voice?: boolean;
  domain_name: string;
  fax_uuid?: string | null;
  sms_enabled?: boolean;
}

// export interface DestinationRow {
//   id: number;
//   destination_uuid: string;
//   destination_number: number;
//   destination_order: number;
//   destination_type: DestinationType;
//   domain_name: string;
//   created_at: Date;
//   updated_at: Date;
// }

export interface CreatedDestination extends RowDataPacket {
  id: number;
  destination_uuid: string;
  destination_number: number;
  destination_order: number;
  destination_type: string;
  domain_name: string;
  created_at: Date;
  updated_at: Date;
}

export interface DestinationListResult {
  data: DestinationRow[];
  page: number;
  pageSize: number;
  total_records: number;
  total_pages: number;
}

export interface DestinationRow extends RowDataPacket, DestinationPayload {}

export interface DestinationDetailsResponse extends Omit<
  DestinationDetails,
  | "destination_enabled"
  | "destination_record"
  | "destination_type_emergency"
  | "destination_type_fax"
  | "destination_type_text"
  | "destination_type_voice"
  | "sms_enabled"
> {
  destination_enabled: boolean;
  destination_record: boolean;
  destination_type_emergency: boolean;
  destination_type_fax: boolean;
  destination_type_text: boolean;
  destination_type_voice: boolean;
  sms_enabled: boolean;
}

export interface DestinationDetails extends RowDataPacket {
  id: number;
  destination_uuid: string;

  destination_accountcode: string | null;
  destination_action: string | null;
  destination_alternate_action: string | null;
  destination_area_code: number | null;
  destination_caller_id_name: string | null;
  destination_caller_id_number: number | string | null;
  destination_cid_name_prefix: string | null;
  destination_context: string | null;
  destination_description: string | null;
  destination_distinctive_ring: string | null;

  destination_enabled: number;
  destination_hold_music: string | null;

  destination_number: number | string;
  destination_order: number;

  destination_prefix: number | null;
  destination_record: number;
  destination_trunk_prefix: number | null;

  destination_type: DestinationType;

  destination_type_emergency: number;
  destination_type_fax: number;
  destination_type_text: number;
  destination_type_voice: number;

  domain_name: string;

  fax_uuid: string | null;

  sms_enabled: number;

  created_at: Date | string;
  updated_at: Date | string;
}

export interface CopyDestinationRow extends RowDataPacket {
  id: number;
  destination_uuid: string;
  domain_name: number;
}

export interface CopyDestinationInput {
  destination_uuid: string;
  destination_number: number;
}

export interface CopyDestinationResult extends RowDataPacket {
  destination_uuid: string;
  destination_number: string;
}

export type UpdateDestinationPayload = Partial<DestinationPayload>;