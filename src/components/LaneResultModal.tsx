import { useEffect } from "react";
import { CircleCheck } from "lucide-react";
import type { AffectedBrief, LaneChangeResult } from "../types";
import { formatDateKo } from "../lib/time";

const SMS_TEXT = { SENT: "문자 발송됨", LOGGED: "문자 기록만 됨(발송 서비스 미연결)", FAILED: "문자 발송 실패", NONE: "문자 대상 없음" } as const;

const when = (a: AffectedBrief) => `${formatDateKo(a.reservation_date, false)} ${a.start_time}~${a.end_time}`;

/** 레인을 점검/고장으로 바꾼 뒤, 자동 처리된 예약 결과를 보여 줌 */
export default function LaneResultModal({
  laneNumber,
  result,
  onClose,
}: {
  laneNumber: number;
  result: LaneChangeResult;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const nothing = result.moved.length + result.cancelled.length + result.needsStaff.length === 0;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-navy-900/40 p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
      >
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <CircleCheck className="h-5 w-5 text-emerald-600" />
          {laneNumber}번 레인 변경 완료
        </h2>
        {nothing && <p className="mt-3 text-sm text-slate-500">영향받는 예약이 없어 자동 처리할 내용이 없어요.</p>}

        {result.needsStaff.length > 0 && (
          <section className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5">
            <h3 className="text-sm font-bold text-amber-800">현장 직원 안내 필요 ({result.needsStaff.length}건)</h3>
            <p className="mt-0.5 text-xs text-amber-700">이용 중이거나 이미 시작 시각이 지난 예약은 시스템이 변경하지 않았어요.</p>
            <ul className="mt-2 space-y-1 text-sm">
              {result.needsStaff.map((a) => (
                <li key={a.reservation_id}>
                  #{a.reservation_id} {a.member_name} · {when(a)}
                </li>
              ))}
            </ul>
          </section>
        )}

        {result.moved.length > 0 && (
          <section className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-3.5">
            <h3 className="text-sm font-bold text-blue-800">다른 레인으로 이동 ({result.moved.length}건)</h3>
            <ul className="mt-2 space-y-1 text-sm">
              {result.moved.map((a) => (
                <li key={a.reservation_id}>
                  #{a.reservation_id} {a.member_name} · {when(a)} ·{" "}
                  <b>
                    {a.from_lane}번 → {a.to_lane}번
                  </b>
                </li>
              ))}
            </ul>
          </section>
        )}

        {result.cancelled.length > 0 && (
          <section className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3.5">
            <h3 className="text-sm font-bold text-rose-800">대체 레인이 없어 취소 ({result.cancelled.length}건)</h3>
            <ul className="mt-2 space-y-1 text-sm">
              {result.cancelled.map((a) => (
                <li key={a.reservation_id}>
                  #{a.reservation_id} {a.member_name} · {when(a)}
                  <span className="block text-xs text-rose-600">{SMS_TEXT[a.sms]}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full rounded-xl bg-navy-900 py-2.5 text-sm font-semibold text-white hover:bg-navy-800"
        >
          확인
        </button>
      </div>
    </div>
  );
}
