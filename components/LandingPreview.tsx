"use client";

import { useState } from "react";
import { CRITERIA, avg, bestSeats, bySeat, overall, tone, type Review, type SeatRow } from "@/lib/seatmap";

type Props = {
  where: string; // 영화관과 상영관 이름
  map: SeatRow[]; // 그 상영관의 좌석 배치
  reviews: Review[]; // 예시 후기
};

// 첫 화면의 미리 보기: 작은 좌석도에서 자리를 누르면 그 자리의 예시 후기가 나온다.
export default function LandingPreview({ where, map, reviews }: Props) {
  const groups = bySeat(reviews);
  const picks = bestSeats(reviews, 99);
  const [seat, setSeat] = useState(picks[0]?.seat ?? "");
  const [saved, setSaved] = useState<string[]>([]); // 눌러 보기용. 저장하지 않는다
  const list = groups[seat] ?? [];
  const mine = saved.includes(seat);

  // 좌석 가로 칸이 0.5 단위라서 격자를 두 배로 잘게 나눈다.
  const cols = 2 * (1 + Math.max(...map.flatMap((r) => r.seats.map((s) => s[1]))));
  const top = Math.min(...map.map((r) => r.y));

  if (!picks.length) return <p className="small">미리 보기 자료를 불러오지 못했습니다.</p>;

  return (
    <div className="demo">
      <div className="mini">
        <p className="screen">스크린 (앞)</p>
        <div className="grid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {map.flatMap((r) =>
            r.seats.map(([no, x]) => {
              const id = r.L + no;
              const rs = groups[id];
              const at = { gridColumn: `${Math.round(x * 2) + 1} / span 2`, gridRow: r.y - top + 1 };
              if (!rs) return <span key={id} className="dot" style={at} />;
              const score = avg(rs.map(overall));
              const c = tone(score);
              return (
                <button
                  key={id}
                  type="button"
                  className={saved.includes(id) ? "dot on heart" : "dot on"}
                  style={{ ...at, background: c.c, borderColor: c.c }}
                  aria-pressed={seat === id}
                  aria-label={`${id}, ${score.toFixed(1)}점${saved.includes(id) ? ", 찜함" : ""}`}
                  onClick={() => setSeat(id)}
                />
              );
            }),
          )}
        </div>
        <p className="small note">색이 칠해진 자리에 후기가 있어요. 밝을수록 점수가 높아요.</p>
        <div className="picks">
          {picks.map((p) => (
            <button key={p.seat} type="button" className="chip" aria-pressed={seat === p.seat} onClick={() => setSeat(p.seat)}>
              {p.seat} · {p.score.toFixed(1)}점
            </button>
          ))}
        </div>
      </div>

      <div className="card" aria-live="polite">
        <p className="small">{where}</p>
        <div className="minihead">
          <p className="seatno">{seat}</p>
          <button
            type="button"
            className="btn savebtn"
            aria-pressed={mine}
            onClick={() => setSaved(mine ? saved.filter((s) => s !== seat) : [...saved, seat])}
          >
            {mine ? "♥ 찜함" : "♡ 찜하기"}
          </button>
        </div>
        {mine && <p className="small">미리 보기라서 저장되지는 않아요.</p>}
        {(Object.keys(CRITERIA) as (keyof typeof CRITERIA)[]).map((k) => {
          const n = avg(list.map((r) => r.s[k]));
          return (
            <div className="meter" key={k}>
              <span>{CRITERIA[k]}</span>
              <div>
                <b style={{ width: `${n * 20}%` }} />
              </div>
              <span>{n.toFixed(1)}</span>
            </div>
          );
        })}
        {list.map((r) => (
          <div className="rev" key={r.id}>
            <p>
              <span className="ex">예시 후기</span>
            </p>
            <p>{r.text}</p>
            <p>
              {r.tags.map((t) => (
                <span className="tag" key={t}>
                  {t}
                </span>
              ))}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
