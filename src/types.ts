// ERD 테이블 구조 기준 타입 (필드명은 DB 컬럼명 그대로 사용)

// MEMBER
export type MemberGrade = "BRONZE" | "SILVER" | "GOLD" | "VIP";
export interface Member {
  member_id: number;
  name: string;
  phone: string;
  gender: "M" | "F" | null; // 예약 앱에서 신규 등록된 회원은 미입력(null)
  login_id?: string | null; // 회원가입 계정 아이디 (탈퇴 시 null)
  member_status?: "ACTIVE" | "WITHDRAWN";
  withdrawn_at?: string | null;
  join_date: string; // YYYY-MM-DD
  member_grade: MemberGrade;
}

// RESERVATION
export type ReservationStatus = "CONFIRMED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
export interface Reservation {
  reservation_id: number;
  member_id: number;
  reservation_date: string; // YYYY-MM-DD
  start_time: string; // HH:MM
  end_time: string; // HH:MM
  person_count: number;
  reservation_status: ReservationStatus;
  status_note?: string | null; // 자동 노쇼·레인 이동/취소 등 상태 변경 사유
  no_show_exempt?: boolean;
}

// RESERVATION_LANE (예약 1건 ↔ 복수 레인)
export interface ReservationLane {
  reservation_id: number;
  lane_id: number;
}

// LANE
export type LaneStatus = "ACTIVE" | "MAINTENANCE" | "BROKEN";
export interface Lane {
  lane_id: number;
  lane_number: number;
  lane_status: LaneStatus;
}

// LANE_BLOCK (선택 잠금: 특정 날짜·시간대에만 레인을 막음. LANE.lane_status 는 기간 제한 없는 전체 잠금)
export interface LaneBlock {
  block_id: number;
  lane_id: number;
  block_date: string; // YYYY-MM-DD
  start_time: string; // HH:MM
  end_time: string; // HH:MM
  block_type: "MAINTENANCE" | "BROKEN";
  reason: string | null;
  created_at: string;
}

// USAGE (예약 × 레인별 실제 이용 기록)
export type UsageStatus = "WAITING" | "IN_USE" | "FINISHED" | "VOID";
export interface Usage {
  usage_id: number;
  reservation_id: number;
  lane_id: number;
  actual_start_time: string | null; // HH:MM
  actual_end_time: string | null; // HH:MM
  usage_status: UsageStatus;
}

/** 백엔드가 내려줄 전체 테이블 스냅샷 (API 연동 시 이 형태로 응답을 맞추면 됩니다) */
export interface Snapshot {
  members: Member[];
  reservations: Reservation[];
  reservationLanes: ReservationLane[];
  lanes: Lane[];
  usages: Usage[];
  laneBlocks?: LaneBlock[];
  fetchedAt: string; // ISO
}

// ───────── 회원정보 조회 ─────────
export interface MemberHistoryItem {
  reservation_id: number;
  reservation_date: string;
  start_time: string;
  end_time: string;
  person_count: number;
  reservation_status: ReservationStatus;
  lanes: number[];
  status_note: string | null;
  actual_start_time: string | null;
  actual_end_time: string | null;
}
export interface MemberDetail {
  member_id: number;
  name: string;
  login_id: string;
  phone: string;
  join_date: string;
  member_grade: MemberGrade;
  no_show_count: number;
  completed_count: number;
  cancelled_count: number;
  history: MemberHistoryItem[];
  notifications: { notification_id: number; message: string; status: "SENT" | "LOGGED" | "FAILED"; created_at: string }[];
}

// ───────── 레인 상태 변경 결과 ─────────
export interface AffectedBrief {
  reservation_id: number;
  member_name: string;
  reservation_date: string;
  start_time: string;
  end_time: string;
}
export interface LaneChangeResult {
  moved: (AffectedBrief & { from_lane: number; to_lane: number })[];
  cancelled: (AffectedBrief & { sms: "SENT" | "LOGGED" | "FAILED" | "NONE" })[];
  needsStaff: AffectedBrief[];
}
