// 특별관 명당자리: 조사해 둔 구역을 좌석도 위의 자리로 바꾸는 계산.
import { UNIT, planBox, type HallLayout } from "./seatmap.ts";

export type Spot = {
  say: string; // 어떤 때 좋은지
  title: string; // 화면에 보일 자리 이름
  rows: string[]; // 열 이름
  seats: [number, number][]; // 좌석 번호 범위(시작, 끝). 통로로 나뉘면 여러 개
  why: string;
};
export type Band = { left: number; top: number; width: number; height: number };
export type PlacedSpot = Spot & { tone: number; bands: Band[]; ids: string[] }; // tone: 색 번호. 자료에 적힌 순서

const SEAT = 28;
const EDGE = 2; // 띠가 좌석 밖으로 나오는 폭. 위아래 줄의 띠가 맞닿는다

// 앞줄부터 뒷줄 순서로 돌려준다. 좌석도에 없는 번호는 빼고, 띠는 통로까지 이어 한 덩어리로 만든다.
export function placeSpots(h: Pick<HallLayout, "map" | "exits" | "wide">, spots: Spot[]): PlacedSpot[] {
  const box = planBox(h);
  return spots
    .map((spot, tone) => {
      const ids: string[] = [];
      const bands: Band[] = [];
      for (const [from, to] of spot.seats) {
        const at = h.map
          .filter((r) => spot.rows.includes(r.L))
          .flatMap((r) => r.seats.filter(([n]) => n >= from && n <= to).map(([n, x]) => ({ id: r.L + n, x, y: r.y })));
        if (!at.length) continue;
        ids.push(...at.map((s) => s.id));
        const left = Math.min(...at.map((s) => s.x * UNIT));
        const right = Math.max(...at.map((s) => s.x * UNIT + (h.wide.includes(s.id) ? SEAT + UNIT : SEAT)));
        const top = Math.min(...at.map((s) => s.y * UNIT));
        const bottom = Math.max(...at.map((s) => s.y * UNIT + SEAT));
        bands.push({
          left: box.pad + left - EDGE,
          top: box.top + top - EDGE,
          width: right - left + EDGE * 2,
          height: bottom - top + EDGE * 2,
        });
      }
      return { ...spot, tone, bands, ids };
    })
    .filter((s) => s.ids.length)
    .sort((a, b) => a.bands[0].top - b.bands[0].top);
}
