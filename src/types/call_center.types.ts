import { RowDataPacket } from "mysql2";

export interface CallCenterTierPayload {
  call_center_agent_uuid: string;
  tier_level: number;
  tier_position: number;
}

export interface CreateCallCenterQueuePayload {
  domain_name: string;
  queue_name: string;
  queue_extension: string;
  queue_strategy: string;
  queue_time_base_score: string;

  queue_greeting?: string | null;
  queue_moh_sound?: string | null;
  queue_distinctive_ring?: string | null;
  queue_max_wait_time?: string | null;
  queue_tier_rule_wait_second?: number | null;
  queue_cid_prefix?: string | null;
  queue_discard_abandoned_after?: number | null;
  queue_time_base_score_sec?: number | null;
  queue_max_wait_time_with_no_agent?: string | null;
  queue_max_wait_time_with_no_agent_time_reached?: string | null;
  queue_announce_frequency?: number | null;
  queue_cc_exit_keys?: string | null;
  queue_outbound_caller_id_name?: string | null;
  queue_outbound_caller_id_number?: string | null;
  queue_timeout_action?: string | null;
  queue_announce_sound?: string | null;
  queue_description?: string | null;

  queue_record_template?: boolean;
  queue_tier_rules_apply?: boolean;
  queue_abandoned_resume_allowed?: boolean;
  queue_announce_position?: boolean;
  queue_tier_rule_wait_multiply_level?: boolean;
  queue_tier_rule_no_agent_no_wait?: boolean;

  callcenter_tier?: CallCenterTierPayload[];
}

export interface UpdateCallCenterQueuePayload {
  queue_uuid: string;
  queue_name?: string;
  queue_extension?: string;
  queue_strategy?: string;
  queue_time_base_score?: string;

  queue_greeting?: string | null;
  queue_moh_sound?: string | null;
  queue_distinctive_ring?: string | null;
  queue_max_wait_time?: string | null;
  queue_tier_rule_wait_second?: number | null;
  queue_cid_prefix?: string | null;
  queue_discard_abandoned_after?: number | null;
  queue_time_base_score_sec?: number | null;
  queue_max_wait_time_with_no_agent?: string | null;
  queue_max_wait_time_with_no_agent_time_reached?: string | null;
  queue_announce_frequency?: number | null;
  queue_cc_exit_keys?: string | null;
  queue_outbound_caller_id_name?: string | null;
  queue_outbound_caller_id_number?: string | null;
  queue_timeout_action?: string | null;
  queue_announce_sound?: string | null;
  queue_description?: string | null;

  queue_record_template?: boolean;
  queue_tier_rules_apply?: boolean;
  queue_abandoned_resume_allowed?: boolean;
  queue_announce_position?: boolean;
  queue_tier_rule_wait_multiply_level?: boolean;
  queue_tier_rule_no_agent_no_wait?: boolean;

  callcenter_tier?: CallCenterTierPayload[];
}

export interface CallCenterRow
  extends RowDataPacket, CreateCallCenterQueuePayload {}

export interface CallCenterListResult {
  data: CallCenterRow[];
  page: number;
  pageSize: number;
  total_records: number;
  total_pages: number;
}

export interface CallCenterQueueDetails extends Record<string, unknown> {
  call_center_queue_uuid: string;
  domain_name: string;
  callcenter_tier: CallCenterTierPayload[];
}

export interface CopyCallCenterQueuePayload {
  queueUuid: string;
  newName: string;
  newExtension: string;
}
