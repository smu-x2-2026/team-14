// 상영관별 후기 개수를 센다. 계산만 하고 DB는 부르지 않는다.

// 후기 줄들(상영관 id만 있으면 된다)을 상영관별 개수로 바꾼다.
export function countByHall(rows: { hall_id: string }[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const r of rows) out[r.hall_id] = (out[r.hall_id] ?? 0) + 1;
  return out;
}

// 상영관 여러 곳(영화관 하나)의 후기 개수 합
export const sumFor = (counts: Record<string, number>, halls: string[]) =>
  halls.reduce((n, id) => n + (counts[id] ?? 0), 0);
