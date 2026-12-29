"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { searchHalls, type SearchTheater } from "@/lib/search";
import ReviewCount from "./ReviewCount";

// 영화관 검색 칸. 글자를 넣으면 바로 아래에 상영관이 나온다. Enter를 누르면 첫 결과로 간다.
export default function TheaterSearch({ theaters }: { theaters: SearchTheater[] }) {
  const [q, setQ] = useState("");
  const router = useRouter();
  const hits = useMemo(() => searchHalls(theaters, q), [theaters, q]);
  const typed = q.trim().length > 0;
  return (
    <form
      className="find"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (hits[0]) router.push(`/seat?hall=${encodeURIComponent(hits[0].hallId)}`);
      }}
    >
      <label className="findlabel" htmlFor="theater-search">
        영화관 이름으로 찾기
      </label>
      <input
        id="theater-search"
        className="field"
        type="search"
        autoComplete="off"
        placeholder="예: 씨네큐브 2관, 용산 IMAX"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      <div className="hits" aria-live="polite">
        {hits.length > 8 && (
          <p className="cnt">상영관 {hits.length}개를 찾았습니다. 아래로 내리면 모두 볼 수 있습니다.</p>
        )}
        {hits.map((h) => (
          <Link key={h.hallId} href={`/seat?hall=${encodeURIComponent(h.hallId)}`}>
            {h.label}
            <ReviewCount halls={[h.hallId]} />
          </Link>
        ))}
        {typed && hits.length === 0 && <p>찾는 영화관이 없습니다.</p>}
      </div>
    </form>
  );
}
