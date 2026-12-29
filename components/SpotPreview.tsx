"use client";

import { useState } from "react";
import type { SeatRow } from "@/lib/seatmap";

type Props = {
  where: string; // 영화관과 상영관 이름
  map: SeatRow[]; // 그 상영관의 좌석 배치
  spots: { say: string; title: string; tone: number; ids: string[] }[]; // 조사해 둔 명당자리
};

// 첫 화면의 명당자리 미리 보기: 버튼을 누르면 작은 좌석도에 명당자리가 칠해진다. 다른 화면으로 넘어가지 않는다.
export default function SpotPreview({ where, map, spots }: Props) {
  const [on, setOn] = useState(true);
  const tones = new Map(on ? spots.flatMap((s) => s.ids.map((id) => [id, s.tone] as const)) : []);
  // 좌석 가로 칸이 0.5 단위라서 격자를 두 배로 잘게 나눈다.
  const cols = 2 * (1 + Math.max(...map.flatMap((r) => r.seats.map((s) => s[1]))));
  const top = Math.min(...map.map((r) => r.y));

  return (
    <div className="mini">
      <div className="minihead">
        <p className="small">{where}</p>
        <button type="button" className={on ? "btn" : "btn main"} onClick={() => setOn(!on)}>
          {on ? "명당자리 숨기기" : "명당자리 보기"}
        </button>
      </div>
      <p className="screen">스크린 (앞)</p>
      <div className="grid" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {map.flatMap((r) =>
          r.seats.map(([no, x]) => {
            const t = tones.get(r.L + no);
            return (
              <span
                key={r.L + no}
                className={t === undefined ? "dot" : `dot best-dot t${t}`}
                style={{ gridColumn: `${Math.round(x * 2) + 1} / span 2`, gridRow: Math.round(r.y - top) + 1 }}
              />
            );
          }),
        )}
      </div>
      {on && (
        <ul className="spotsay">
          {spots.map((s) => (
            <li key={s.title} className={`t${s.tone}`}>
              {s.say} <b>{s.title}</b>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
