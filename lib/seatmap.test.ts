import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { avg, bestSeats, dateLabel, kindNames, overall, planBox, seatKind, tone } from "./seatmap.ts";

const read = (f: string) => JSON.parse(readFileSync(new URL("../data/" + f, import.meta.url), "utf8"));
const layouts = read("built-in-layouts.json");
const kinds = read("seat-kinds.json");
const reviews = read("built-in-example-reviews.json");
const halls = layouts.flatMap((t: { halls: unknown[] }) => t.halls);

test("점수 색은 4.5, 4, 3에서 단계가 바뀐다", () => {
  assert.equal(tone(4.5).c, "#ffcc97");
  assert.equal(tone(4.44).c, "#ffa95e");
  assert.equal(tone(4.46).c, "#ffcc97"); // 화면에 4.5로 보이면 4.5 단계
  assert.equal(tone(3).c, "#fc6500");
  assert.equal(tone(2.94).c, "#d64101"); // 3점 미만은 가장 짙은 주황
});

test("평균: 빈 목록은 0", () => {
  assert.equal(avg([]), 0);
  assert.equal(avg([4, 5]), 4.5);
});

test("종합 점수는 세 점수의 평균이다", () => {
  assert.equal(overall({ id: "", hall: "", seat: "", s: { view: 5, sound: 4, comfort: 3 }, text: "", tags: [] }), 4);
});

test("모든 상영관: 그릴 좌석 수가 자료의 좌석 수와 같고 번호가 겹치지 않는다", () => {
  assert.equal(halls.length, 505);
  for (const h of halls) {
    const ids = h.map.flatMap((r: { L: string; seats: number[][] }) => r.seats.map((s) => r.L + s[0]));
    assert.equal(ids.length, h.total, h.id);
    assert.equal(new Set(ids).size, ids.length, h.id);
  }
});

test("모든 상영관: 좌석과 출입구가 좌석도 상자 안에 들어간다", () => {
  for (const h of halls) {
    const b = planBox(h);
    for (const r of h.map) for (const s of r.seats) assert.ok(b.pad + s[1] * 32 + 28 <= b.width, h.id);
    for (const [x, y] of h.exits) {
      assert.ok(b.pad + x * 32 >= 0 && b.pad + x * 32 + 32 <= b.width + 4, h.id);
      assert.ok(b.top + y * 32 >= 0 && b.top + y * 32 + 28 <= b.height, h.id);
    }
  }
});

test("좌석 종류 이름", () => {
  const h = { kind: { A1: "G", A2: "R", A3: "?" }, wc: ["A4"] };
  assert.deepEqual(kindNames(h, kinds), ["일반석", "리클라이너석", "휠체어석"]);
  assert.equal(seatKind(h, "A1", kinds), "");
  assert.equal(seatKind(h, "A2", kinds), "리클라이너석");
  assert.equal(seatKind(h, "A3", kinds), "");
  assert.equal(seatKind(h, "A4", kinds), "휠체어석");
});

test("예시 후기: 점수가 높은 자리 3곳을 높은 순서로 준다", () => {
  const r = reviews.filter((x: { hall: string }) => x.hall === "cube-1");
  const best = bestSeats(r);
  assert.equal(best.length, 3);
  assert.ok(best[0].score >= best[1].score && best[1].score >= best[2].score);
});

test("후기 날짜는 한국 시간으로 보여 준다", () => {
  assert.equal(dateLabel("2026-12-29T03:00:00Z"), "2026.12.29");
  assert.equal(dateLabel("2026-12-28T16:30:00Z"), "2026.12.29"); // 한국은 9시간 빠르다
  assert.equal(dateLabel("2026-01-05T00:00:00+09:00"), "2026.01.05");
});
test("날짜가 없거나 틀리면 빈 글자", () => {
  assert.equal(dateLabel(undefined), "");
  assert.equal(dateLabel("어제"), "");
});

// 층이 나뉜 상영관은 한 층만 들어가기 쉬워서, CGV 예매 화면에서 센 좌석 수와 맞는지 본다.
test("층이 나뉜 CGV 상영관에 모든 층의 좌석이 있다", () => {
  const hall = (id: string) => halls.find((h: { id: string }) => h.id === id);
  // 압구정과 용산은 본관과 이름이 같은 PRIVATE BOX 좌석(6석, 8석)을 뺀 수
  const want = { "cgv-0059-010": 240, "cgv-0107-001": 132, "cgv-0107-005": 206, "cgv-0040-001": 180 - 6, "cgv-0013-004": 200 - 8 };
  for (const [id, n] of Object.entries(want)) {
    const h = hall(id);
    const names = h.map.flatMap((r: { L: string; seats: number[][] }) => r.seats.map((x) => r.L + x[0]));
    assert.equal(h.total, n, id);
    assert.equal(new Set(names).size, n, id);
    assert.deepEqual(names.filter((x: string) => !h.kind[x]), [], id);
  }
});
