// ERD 테이블 구조 기준 타입 (필드명은 DB 컬럼명 그대로 사용)

// MEMBER
export type MemberGrade = "BRONZE" | "SILVER" | "GOLD" | "VIP";
export interface Member {
  member_id: number;
  name: string;
  phone: string;
<<<<<<< HEAD
  gender: "M" | "F" | null; // 예약 앱에서 신규 등록된 회원은 미입력(null)
  login_id?: string | null; // 회원가입 계정 아이디 (탈퇴 시 null)
  member_status?: "ACTIVE" | "WITHDRAWN";
  withdrawn_at?: string | null;
=======
  gender: "M" | "F";
>>>>>>> c6eadcab9c0dbaabfcc7047dbb02c9d76d3f2d07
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
<<<<<<< HEAD
  status_note?: string | null; // 자동 노쇼·레인 이동/취소 등 상태 변경 사유
  no_show_exempt?: boolean;
=======
>>>>>>> c6eadcab9c0dbaabfcc7047dbb02c9d76d3f2d07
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
  fetchedAt: string; // ISO
}
<<<<<<< HEAD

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
=======
>>>>>>> c6eadcab9c0dbaabfcc7047dbb02c9d76d3f2d07
