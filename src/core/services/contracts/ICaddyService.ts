import SessionUser from "@/core/models/dto/SessionUser";

export interface CaddyAssignmentInput {
  caddy_id: string;
  assignment_date: string;
  korea_caddy_morning: boolean;
  korea_caddy_morning_price: number;
  korea_caddy_evening: boolean;
  korea_caddy_evening_price: number;
  thai_caddy: boolean;
  thai_caddy_price: number;
  forecaddy: boolean;
  forecaddy_price: number;
  m130: "BODY" | "FOOT" | null;
  m130_body_price: number;
  m130_foot_price: number;
  m300: "BODY" | "FOOT" | null;
  m300_body_price: number;
  m300_foot_price: number;
  m600: "BODY" | "FOOT" | null;
  m600_body_price: number;
  m600_foot_price: number;
  m730: "BODY" | "FOOT" | null;
  m730_body_price: number;
  m730_foot_price: number;
  total_caddy: number;
  total_massage: number;
  total: number;
  remark: string;
}

export interface CaddyAssignmentRow extends CaddyAssignmentInput {
  caddy_no: string;
  caddy_name: string;
}

export interface CaddyListRow {
  id: string;
  caddy_no: string;
  caddy_name: string;
  is_active: boolean;
  createdAtUTC: Date;
  createdBy: string;
  createdByName: string | null;
  updatedAtUTC: Date;
  updatedBy: string;
  updatedByName: string | null;
}

export default interface ICaddyService {
  caddyFindAll(location: string): Promise<CaddyListRow[]>;
  caddyFindForDate(location: string, assignmentDate: string): Promise<CaddyAssignmentRow[]>;
  caddyFindForDateRange(location: string, fromDate: string, untilDate: string): Promise<CaddyAssignmentRow[]>;
  caddyCreate(input: { caddy_no: string; caddy_name: string; is_active: boolean }, sessionUser: SessionUser): Promise<{ id: string }>;
  caddyUpdate(id: string, input: { caddy_no: string; caddy_name: string; is_active: boolean }, sessionUser: SessionUser): Promise<void>;
  caddySaveAssignment(input: CaddyAssignmentInput, sessionUser: SessionUser): Promise<void>;
}
