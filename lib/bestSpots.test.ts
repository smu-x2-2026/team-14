import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { placeSpots, type Spot } from "./bestSpots.ts";
import type { HallLayout } from "./seatmap.ts";

const read = (f: string) => JSON.parse(readFileSync(new URL("../data/" + f, import.meta.url), "utf8"));
const best: { grades: Record<string, string>; halls: { hallId: string; grade: string; spots: Spot[]; sources: { url: string }[] }[] } = read("best-spots.json");
const halls: HallLayout[] = read("built-in-layouts.json").flatMap((t: { halls: HallLayout[] }) => t.halls);
const hallOf = (id: string) => halls.find((h) => h.id === id)!;

test("명당 자료의 상영관이 모두 있고, 근거와 출처가 적혀 있다", () => {
  assert.equal(best.halls.length, 9);
  for (const b of best.halls) {
    assert.ok(hallOf(b.hallId), b.hallId);
    assert.ok(best.grades[b.grade], b.hallId);
    assert.ok(b.sources.length && b.sources.every((s) => s.url.startsWith("https://")), b.hallId);
  }
});

test("모든 구역이 좌석도의 실제 좌석이고, 서로 겹치지 않는다", () => {
  for (const b of best.halls) {
    const h = hallOf(b.hallId);
    const real = new Set(h.map.flatMap((r) => r.seats.map(([n]) => r.L + n)));
    const placed = placeSpots(h, b.spots);
    assert.equal(placed.length, b.spots.length, b.hallId);
    const ids = placed.flatMap((p) => p.ids);
    assert.ok(ids.every((s) => real.has(s)), b.hallId);
    assert.equal(new Set(ids).size, ids.length, b.hallId);
    for (const s of b.spots) for (const L of s.rows) assert.ok(h.map.some((r) => r.L === L), b.hallId + L);
  }
});

test("없는 번호는 빼고 띠는 이어진다: 왕십리 IMAX의 G16", () => {
  const h = hallOf("cgv-0074-009");
  const [p] = placeSpots(h, best.halls.find((b) => b.hallId === h.id)!.spots);
  assert.equal(p.ids.length, 23);
  assert.ok(!p.ids.includes("G16"));
  assert.equal(p.bands.length, 1);
});

test("앞줄부터 돌려주고 색 번호는 자료 순서를 지킨다", () => {
  const h = hallOf("cgv-0013-018");
  const p = placeSpots(h, best.halls.find((b) => b.hallId === h.id)!.spots);
  assert.deepEqual(p.map((s) => [s.rows[0], s.tone]), [["H", 1], ["J", 0], ["L", 2]]);
  // 맞닿은 줄의 띠는 틈 없이 이어진다
  assert.equal(p[0].bands[0].top + p[0].bands[0].height, p[1].bands[0].top);
});

test("통로로 나뉜 구역은 띠가 둘이고, 추천이 없으면 비어 있다", () => {
  const h = hallOf("cgv-0013-003");
  const p = placeSpots(h, best.halls.find((b) => b.hallId === h.id)!.spots);
  assert.deepEqual(p.map((s) => s.bands.length), [1, 2]);
  assert.deepEqual(placeSpots(h, []), []);
});
