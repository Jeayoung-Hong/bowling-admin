/**
 * API 서비스 계층 — 화면(컴포넌트)은 오직 이 파일의 함수만 호출합니다.
 * 공유 서버(bowling-server)와 통신하며, 실제 백엔드로 바꿀 때도 이 파일만 수정하면 됩니다.
 *
 *  fetchSnapshot        → GET    /api/admin/snapshot
 *  checkIn              → POST   /api/admin/reservations/:id/check-in
 *  finishUsage          → POST   /api/admin/reservations/:id/finish
 *  markNoShow           → POST   /api/admin/reservations/:id/no-show
 *  cancelReservation    → POST   /api/admin/reservations/:id/cancel
 *  revertNoShow         → POST   /api/admin/reservations/:id/revert-no-show
 *  updateLaneStatus     → PATCH  /api/admin/lanes/:laneId  { lane_status }  (자동 이동/취소 결과 반환)
 *  addLaneBlock         → POST   /api/admin/lanes/:laneId/blocks  (선택 잠금 추가)
 *  removeLaneBlock      → DELETE /api/admin/lane-blocks/:id
 *  fetchMemberIds       → GET    /api/admin/members
 *  fetchMemberDetail    → GET    /api/admin/members/:id
 */
import type { LaneBlock, LaneChangeResult, LaneStatus, MemberDetail, Snapshot } from "../types";

const API_BASE = (import.meta.env.VITE_API_BASE as string | undefined) ?? "http://localhost:4000";

async function request<T>(path: string, init?: { method: string; body?: unknown }): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method: init?.method ?? "GET",
      ...(init?.body !== undefined
        ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(init.body) }
        : {}),
    });
  } catch {
    throw new Error("서버에 연결할 수 없습니다. bowling-server가 실행 중인지 확인해 주세요.");
  }
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(body?.message ?? `요청에 실패했습니다. (${res.status})`);
  return body as T;
}

export const fetchSnapshot = () => request<Snapshot>("/api/admin/snapshot");

const post = (path: string) => request<unknown>(path, { method: "POST" }).then(() => undefined);

export const checkIn = (reservationId: number) => post(`/api/admin/reservations/${reservationId}/check-in`);
export const finishUsage = (reservationId: number) => post(`/api/admin/reservations/${reservationId}/finish`);
export const markNoShow = (reservationId: number) => post(`/api/admin/reservations/${reservationId}/no-show`);
export const cancelReservation = (reservationId: number) => post(`/api/admin/reservations/${reservationId}/cancel`);

export const revertNoShow = (reservationId: number) => post(`/api/admin/reservations/${reservationId}/revert-no-show`);

/** 레인 상태 변경. 점검/고장이면 서버가 뒷 타임 예약을 자동 이동/취소하고 그 결과를 돌려줍니다. */
export const updateLaneStatus = (laneId: number, status: LaneStatus) =>
  request<LaneChangeResult>(`/api/admin/lanes/${laneId}`, { method: "PATCH", body: { lane_status: status } });

/** 선택 잠금: 특정 날짜·시간대만 점검/고장. 겹치는 예약은 서버가 전체 잠금과 같은 규칙으로 이동/취소합니다. */
export interface AddBlockInput {
  date: string;
  start_time: string;
  end_time: string;
  block_type: "MAINTENANCE" | "BROKEN";
  reason?: string;
}
export const addLaneBlock = (laneId: number, input: AddBlockInput) =>
  request<{ block: LaneBlock } & LaneChangeResult>(`/api/admin/lanes/${laneId}/blocks`, { method: "POST", body: input });
export const removeLaneBlock = (blockId: number) =>
  request<unknown>(`/api/admin/lane-blocks/${blockId}`, { method: "DELETE" }).then(() => undefined);

/** 회원 목록(아이디만) / 상세 */
export const fetchMemberIds = () =>
  request<{ members: { member_id: number; login_id: string }[] }>("/api/admin/members").then((r) => r.members);
export const fetchMemberDetail = (memberId: number) => request<MemberDetail>(`/api/admin/members/${memberId}`);
