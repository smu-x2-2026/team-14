import assert from "node:assert/strict";
import { test } from "node:test";
import { bySeatOrder, groupSaved, savedCards } from "./saved.ts";

const HALLS = [
  { id: "h1", theater: "나 영화관", name: "1관" },
  { id: "h2", theater: "가 영화관", name: "2관" },
  { id: "h10", theater: "가 영화관", name: "10관" },
];

test("좌석은 줄 다음 번호 순서다 (A10이 A2 뒤)", () => {
  assert.deepEqual(["B1", "A10", "A2"].sort(bySeatOrder), ["A2", "A10", "B1"]);
});
test("찜이 없으면 빈 목록이다", () => {
  assert.deepEqual(groupSaved([], HALLS), { groups: [], unknown: 0 });
});
test("상영관별로 묶고 영화관, 상영관 이름 순으로 놓는다", () => {
  const { groups } = groupSaved(
    [{ hall: "h1", seat: "C3" }, { hall: "h10", seat: "A1" }, { hall: "h2", seat: "B2" }, { hall: "h1", seat: "A1" }],
    HALLS,
  );
  assert.deepEqual(groups.map((g) => [g.theater, g.name, g.seats]), [
    ["가 영화관", "2관", ["B2"]],
    ["가 영화관", "10관", ["A1"]],
    ["나 영화관", "1관", ["A1", "C3"]],
  ]);
});
test("같은 자리가 두 번 와도 한 번만 넣는다", () => {
  const { groups } = groupSaved([{ hall: "h1", seat: "A1" }, { hall: "h1", seat: "A1" }], HALLS);
  assert.deepEqual(groups[0].seats, ["A1"]);
});
test("목록에 없는 상영관의 찜은 개수만 센다", () => {
  const r = groupSaved([{ hall: "없는관", seat: "A1" }, { hall: "h1", seat: "A1" }], HALLS);
  assert.equal(r.unknown, 1);
  assert.equal(r.groups.length, 1);
});
test("카드는 받은 순서 그대로, 같은 자리는 한 번만, 모르는 상영관은 개수만 센다", () => {
  const { cards, theaters, unknown } = savedCards(
    [{ hall: "h1", seat: "C3" }, { hall: "없는관", seat: "A1" }, { hall: "h2", seat: "B2" }, { hall: "h1", seat: "C3" }, { hall: "h10", seat: "A1" }],
    HALLS,
  );
  assert.deepEqual(cards.map((c) => [c.theater, c.name, c.seat]), [
    ["나 영화관", "1관", "C3"],
    ["가 영화관", "2관", "B2"],
    ["가 영화관", "10관", "A1"],
  ]);
  assert.deepEqual(theaters, ["나 영화관", "가 영화관"]);
  assert.equal(unknown, 1);
});
