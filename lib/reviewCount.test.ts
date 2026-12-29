import assert from "node:assert/strict";
import { test } from "node:test";
import { countByHall, sumFor } from "./reviewCount.ts";

test("상영관별로 후기를 센다", () => {
  assert.deepEqual(countByHall([{ hall_id: "a" }, { hall_id: "b" }, { hall_id: "a" }]), { a: 2, b: 1 });
});
test("후기가 없으면 빈 결과", () => {
  assert.deepEqual(countByHall([]), {});
});
test("영화관의 상영관들을 더한다. 후기 없는 상영관은 0으로 센다", () => {
  assert.equal(sumFor({ a: 2, b: 1 }, ["a", "b", "c"]), 3);
  assert.equal(sumFor({ a: 2 }, []), 0);
});
