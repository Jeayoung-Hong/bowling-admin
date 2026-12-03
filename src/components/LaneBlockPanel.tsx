import { useState, type FormEvent } from "react";
import { Lock, Trash2 } from "lucide-react";
import type { Lane, LaneBlock } from "../types";
import type { AddBlockInput } from "../services/api";
import { LANE_STATUS } from "../lib/labels";
import { CLOSE_MIN, OPEN_MIN, SLOT_MIN, formatDateKo, toHHMM, type KstNow } from "../lib/time";
import Badge from "./Badge";

interface Props {
  lanes: Lane[];
  blocks: LaneBlock[];
  now: KstNow;
  defaultDate: string;
  busy: boolean;
  onAdd: (lane: Lane, input: AddBlockInput) => void;
  onRemove: (block: LaneBlock, lane: Lane | undefined) => void;
}

const TIMES = Array.from({ length: (CLOSE_MIN - OPEN_MIN) / SLOT_MIN + 1 }, (_, i) => toHHMM(OPEN_MIN + i * SLOT_MIN));

const field =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100";

/** 선택 잠금: 날짜·시간대를 정해 그 구간만 레인을 막음 (기간 제한 없는 전체 잠금은 위의 레인 카드 버튼) */
export default function LaneBlockPanel({ lanes, blocks, now, defaultDate, busy, onAdd, onRemove }: Props) {
  const sorted = [...lanes].sort((a, b) => a.lane_number - b.lane_number);
  const [laneId, setLaneId] = useState<number>(sorted[0]?.lane_id ?? 1);
  const [date, setDate] = useState(defaultDate < now.dateKey ? now.dateKey : defaultDate);
  const [start, setStart] = useState("13:00");
  const [end, setEnd] = useState("14:00");
  const [type, setType] = useState<"MAINTENANCE" | "BROKEN">("MAINTENANCE");
  const [reason, setReason] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const laneById = new Map(lanes.map((l) => [l.lane_id, l]));
  const upcoming = blocks
    .filter((b) => b.block_date >= now.dateKey)
    .sort((a, b) => (a.block_date + a.start_time).localeCompare(b.block_date + b.start_time));

  const changeStart = (v: string) => {
    setStart(v);
    if (end <= v) setEnd(TIMES[Math.min(TIMES.length - 1, TIMES.indexOf(v) + 2)]); // 종료가 시작보다 빠르면 1시간 뒤로
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const lane = laneById.get(laneId);
    if (!lane) return;
    if (!date) return setFormError("날짜를 선택해 주세요.");
    if (date < now.dateKey) return setFormError("지난 날짜는 잠글 수 없어요.");
    if (end <= start) return setFormError("종료 시간은 시작 시간보다 늦어야 해요.");
    if (date === now.dateKey && end <= now.label) return setFormError("이미 지난 시간대는 잠글 수 없어요.");
    setFormError(null);
    onAdd(lane, { date, start_time: start, end_time: end, block_type: type, reason: reason.trim() || undefined });
  };

  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-start gap-2">
        <Lock className="mt-0.5 h-5 w-5 text-slate-500" />
        <div>
          <h2 className="text-lg font-bold">시간대 잠금 (선택 잠금)</h2>
          <p className="text-sm text-slate-500">
            정한 날짜·시간대에만 레인을 막아요. 그 시간과 겹치는 이후 예약은 비어 있는 다른 정상 레인으로 자동 이동하고, 옮길
            레인이 없으면 취소 후 문자가 발송돼요. 상시 중단은 위 레인 카드의 점검/고장 버튼(전체 잠금)을 쓰세요.
          </p>
        </div>
      </div>

      <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <label className="text-xs font-medium text-slate-500">
          레인
          <select value={laneId} onChange={(e) => setLaneId(Number(e.target.value))} className={`${field} mt-1`}>
            {sorted.map((l) => (
              <option key={l.lane_id} value={l.lane_id}>
                {l.lane_number}번 레인
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-medium text-slate-500">
          날짜
          <input type="date" value={date} min={now.dateKey} onChange={(e) => setDate(e.target.value)} className={`${field} mt-1`} />
        </label>
        <label className="text-xs font-medium text-slate-500">
          시작
          <select value={start} onChange={(e) => changeStart(e.target.value)} className={`${field} mt-1`}>
            {TIMES.slice(0, -1).map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label className="text-xs font-medium text-slate-500">
          종료
          <select value={end} onChange={(e) => setEnd(e.target.value)} className={`${field} mt-1`}>
            {TIMES.filter((t) => t > start).map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label className="text-xs font-medium text-slate-500">
          유형
          <select value={type} onChange={(e) => setType(e.target.value as typeof type)} className={`${field} mt-1`}>
            <option value="MAINTENANCE">점검</option>
            <option value="BROKEN">고장</option>
          </select>
        </label>
        <label className="text-xs font-medium text-slate-500">
          사유 (선택)
          <input value={reason} maxLength={50} onChange={(e) => setReason(e.target.value)} placeholder="예: 왁싱 작업" className={`${field} mt-1`} />
        </label>
        <div className="flex items-center gap-3 sm:col-span-2 lg:col-span-6">
          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-50"
          >
            시간대 잠금 추가
          </button>
          {formError && <p className="text-sm text-rose-600">{formError}</p>}
        </div>
      </form>

      <h3 className="mb-2 mt-6 text-xs font-semibold uppercase tracking-wide text-slate-400">설정된 잠금 ({upcoming.length})</h3>
      {upcoming.length === 0 ? (
        <p className="rounded-xl bg-slate-50 py-6 text-center text-sm text-slate-400">설정된 시간대 잠금이 없어요.</p>
      ) : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
          {upcoming.map((b) => {
            const lane = laneById.get(b.lane_id);
            return (
              <li key={b.block_id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-bold">{lane?.lane_number}번</span>
                  <span>{formatDateKo(b.block_date)}</span>
                  <span className="tabular-nums text-slate-600">
                    {b.start_time} ~ {b.end_time}
                  </span>
                  <Badge tone={LANE_STATUS[b.block_type].tone} dot>
                    {LANE_STATUS[b.block_type].label}
                  </Badge>
                  {b.reason && <span className="text-slate-400">{b.reason}</span>}
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onRemove(b, lane)}
                  className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  해제
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
