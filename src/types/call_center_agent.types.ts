import { CallBlockRow } from "./call_block.types";

export type AgentStatus =
  | "logged-out"
  | "available"
  | "available-on-demand"
  | "on-break";

export interface CreateCallCenterAgentPayload {
  call_center_agent_uuid?: string;
  agent_name: string;
  agent_type: string | null;
  agent_call_timeout: string | null;
  agent_id: string;
  agent_password: string | null;
  agent_status: AgentStatus | null;
  agent_no_answer_delay_time: string | null;
  agent_max_no_answer: string | null;
  agent_wrap_up_time: string | null;
  agent_reject_delay_time: string | null;
  agent_busy_delay_time: string | null;
  domain_name: string;
  agent_contact: string;
  agent_record: boolean;
}

export interface CallCenterAgentListResult {
  data: CallBlockRow[];
  page: number;
  pageSize: number;
  total_records: number;
  total_pages: number;
}

export interface BulkAgentStatusPayload {
  call_center_agent_uuid: string;
  status: AgentStatus;
}
