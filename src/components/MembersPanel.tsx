import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Search } from "lucide-react";
import * as api from "../services/api";
import type { MemberDetail } from "../types";
import { GRADE, RESERVATION_STATUS } from "../lib/labels";
import { formatDateKo } from "../lib/time";
import Badge from "./Badge";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-slate-400">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium">{children}</dd>
    </div>
  );
}

const SMS_LABEL = { SENT: "발송됨", LOGGED: "기록만(문자 서비스 미연결)", FAILED: "발송 실패" } as const;

/** 회원정보 조회: 목록에는 아이디만, 아이디를 누르면 상세 정보 */
export default function MembersPanel() {
  const [ids, setIds] = useState<{ member_id: number; login_id: string }[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<number | null>(null);
  const [detail, setDetail] = useState<MemberDetail | null>(null);
  const [detailError, setDetailError] = useState<string | null>(null);

  const loadList = useCallback(() => {
    api
      .fetchMemberIds()
      .then((m) => {
        setIds(m);
        setError(null);
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "회원 목록을 불러오지 못했습니다."));
  }, []);

  useEffect(loadList, [loadList]);

  // 선택한 회원의 상세 (최신 노쇼/이용 기록을 위해 선택할 때마다 서버에서 다시 조회)
  useEffect(() => {
    if (selected === null) return;
    let cancelled = false;
    setDetail(null);
    setDetailError(null);
    api
      .fetchMemberDetail(selected)
      .then((d) => !cancelled && setDetail(d))
      .catch((e: unknown) => !cancelled && setDetailError(e instanceof Error ? e.message : "상세 정보를 불러오지 못했습니다."));
    return () => {
      cancelled = true;
    };
  }, [selected]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (ids ?? []).filter((m) => !q || m.login_id.includes(q));
  }, [ids, query]);

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-4">
          <h2 className="font-bold">회원정보조회</h2>
          <div className="relative mt-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="아이디 검색"
              className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>
        {error ? (
          <p className="p-4 text-sm text-rose-600">
            {error}{" "}
            <button type="button" onClick={loadList} className="font-semibold underline">
              다시 시도
            </button>
          </p>
        ) : !ids ? (
          <p className="p-6 text-center text-sm text-slate-400">불러오는 중…</p>
        ) : filtered.length === 0 ? (
          <p className="p-6 text-center text-sm text-slate-400">
            {ids.length === 0 ? "가입한 회원이 없습니다." : "검색 결과가 없습니다."}
          </p>
        ) : (
          <ul className="max-h-[70vh] divide-y divide-slate-100 overflow-y-auto">
            {filtered.map((m) => (
              <li key={m.member_id}>
                <button
                  type="button"
                  onClick={() => setSelected(m.member_id)}
                  aria-current={selected === m.member_id}
                  className={`w-full px-4 py-3 text-left text-sm font-medium hover:bg-slate-50 ${
                    selected === m.member_id ? "bg-blue-50 text-blue-700" : ""
                  }`}
                >
                  {m.login_id}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="min-w-0 rounded-2xl border border-slate-200 bg-white shadow-sm">
        {selected === null ? (
          <p className="p-12 text-center text-sm text-slate-400">왼쪽에서 아이디를 선택하면 상세 정보가 표시돼요.</p>
        ) : detailError ? (
          <p className="p-6 text-sm text-rose-600">{detailError}</p>
        ) : !detail ? (
          <p className="p-12 text-center text-sm text-slate-400">불러오는 중…</p>
        ) : (
          <>
            <div className="p-5">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold">{detail.name}</h2>
                <Badge tone={GRADE[detail.member_grade].tone}>{GRADE[detail.member_grade].label}</Badge>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <Field label="이름">{detail.name}</Field>
                <Field label="아이디">{detail.login_id}</Field>
                <Field label="전화번호">{detail.phone}</Field>
                <Field label="가입일">{detail.join_date}</Field>
                <Field label="노쇼 횟수">
                  <span className={detail.no_show_count > 0 ? "text-rose-600" : ""}>{detail.no_show_count}회</span>
                </Field>
                <Field label="이용 완료">{detail.completed_count}회</Field>
                <Field label="취소">{detail.cancelled_count}회</Field>
                <Field label="전체 예약">{detail.history.length}건</Field>
              </dl>
            </div>

            <div className="border-t border-slate-100 p-5">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">이용 기록</h3>
              {detail.history.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-400">예약 기록이 없습니다.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] text-sm">
                    <thead className="text-left text-xs text-slate-400">
                      <tr>
                        <th className="pb-2 font-medium">날짜</th>
                        <th className="pb-2 font-medium">예약 시간</th>
                        <th className="pb-2 font-medium">레인</th>
                        <th className="pb-2 font-medium">인원</th>
                        <th className="pb-2 font-medium">실제 이용</th>
                        <th className="pb-2 font-medium">상태</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {detail.history.map((h) => (
                        <tr key={h.reservation_id} className="align-top">
                          <td className="py-2.5 pr-3 whitespace-nowrap">{formatDateKo(h.reservation_date, false)}</td>
                          <td className="py-2.5 pr-3 whitespace-nowrap tabular-nums">
                            {h.start_time}~{h.end_time}
                          </td>
                          <td className="py-2.5 pr-3 whitespace-nowrap">{h.lanes.join(", ")}번</td>
                          <td className="py-2.5 pr-3">{h.person_count}명</td>
                          <td className="py-2.5 pr-3 whitespace-nowrap tabular-nums text-slate-500">
                            {h.actual_start_time ? `${h.actual_start_time}~${h.actual_end_time ?? "이용 중"}` : "-"}
                          </td>
                          <td className="py-2.5">
                            <Badge tone={RESERVATION_STATUS[h.reservation_status].tone} dot>
                              {RESERVATION_STATUS[h.reservation_status].label}
                            </Badge>
                            {h.status_note && <p className="mt-1 max-w-64 text-xs text-slate-400">{h.status_note}</p>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {detail.notifications.length > 0 && (
              <div className="border-t border-slate-100 p-5">
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">문자 발송 내역</h3>
                <ul className="space-y-2">
                  {detail.notifications.map((n) => (
                    <li key={n.notification_id} className="rounded-xl bg-slate-50 px-3 py-2.5 text-sm">
                      <p className="text-xs text-slate-400">
                        {new Date(n.created_at).toLocaleString("ko-KR", { timeZone: "Asia/Seoul", hour12: false })} ·{" "}
                        {SMS_LABEL[n.status]}
                      </p>
                      <p className="mt-0.5 text-slate-700">{n.message}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
