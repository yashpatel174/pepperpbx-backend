import { RowDataPacket } from "mysql2";

export interface CreateCallBlockPayload {
  call_block_direction: "inbound" | "outbound";
  extension_uuid: string | null;
  call_block_name: string;
  call_block_action: string;
  call_block_country_code: string | null;
  call_block_number: string;
  domain_name: string;
  call_block_enabled: boolean;
  call_block_description: string | null;
}

// export interface CallBlockRow extends RowDataPacket, CreateCallBlockPayload {
//   id: number;
//   call_block_uuid: string;
//   call_block_direction: "inbound" | "outbound";
//   extension_uuid: string | null;
//   call_block_name: string;
//   call_block_action: string;
//   call_block_country_code: string | null;
//   call_block_number: string;
//   domain_name: number;
//   call_block_enabled: number;
//   call_block_description: string | null;
//   date_added: string;
//   created_at: Date;
//   updated_at: Date;
// }

export interface CallBlockListResult {
  data: CallBlockRow[];
  page: number;
  pageSize: number;
  total_records: number;
  total_pages: number;
}

export interface CopyCallBlockResult {
  callBlockUuid: string;
  call_block_name?: string;
  call_block_number?: string;
}

export interface CallBlockRow extends RowDataPacket, CreateCallBlockPayload {}

export interface UpdateCallBlockPayload {
  call_block_direction: "inbound" | "outbound";
  extension_uuid: string | null;
  call_block_name: string | null;
  call_block_action: string;
  call_block_country_code: string | null;
  call_block_number: string | null;
  call_block_enabled: boolean;
  call_block_description: string | null;
}
