"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { RECENT_KEY, parseRecent, removeRecent, type Recent } from "@/lib/recent";

// 최근 본 상영관으로 바로 가는 작은 버튼들. 옆으로 밀어서 보고, × 로 하나씩 또는 한꺼번에 지운다.
// 이 기기의 브라우저에 적어 둔 것만 읽는다. 없으면 아무것도 보여 주지 않는다.
export default function RecentHalls() {
  const [list, setList] = useState<Recent[]>([]);
  useEffect(() => {
    let found: Recent[] = [];
    try { found = parseRecent(localStorage.getItem(RECENT_KEY)); } catch { /* 저장을 막아 둔 브라우저 */ }
    queueMicrotask(() => setList(found));
  }, []);
  const keep = (next: Recent[]) => {
    setList(next);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(next)); } catch { /* 저장을 막아 둔 브라우저 */ }
  };
  if (!list.length) return null;
  return (
    <section className="recent" aria-labelledby="recent-title">
      <div className="recenthead">
        <h3 id="recent-title">최근 본 상영관</h3>
        <button type="button" onClick={() => keep([])}>
          모두 지우기
        </button>
      </div>
      <ul>
        {list.map((r) => (
          <li key={r.id}>
            <Link href={`/seat?hall=${encodeURIComponent(r.id)}`}>{r.label}</Link>
            <button type="button" aria-label={`${r.label} 지우기`} onClick={() => keep(removeRecent(list, r.id))}>
              ×
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
