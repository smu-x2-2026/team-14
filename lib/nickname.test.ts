import assert from "node:assert/strict";
import { test } from "node:test";
import { checkNickname } from "./nickname.ts";

test("앞뒤 빈칸을 빼고, 가운데 빈칸 여러 개는 하나로 줄인다", () => {
  assert.deepEqual(checkNickname("  영화  좋아  "), { ok: true, value: "영화 좋아" });
});

test("2글자보다 짧으면 안 된다", () => {
  assert.equal(checkNickname("가").ok, false);
  assert.equal(checkNickname("   ").ok, false);
  assert.equal(checkNickname("가나").ok, true);
});

test("20글자까지 되고 21글자는 안 된다", () => {
  assert.equal(checkNickname("가".repeat(20)).ok, true);
  assert.equal(checkNickname("가".repeat(21)).ok, false);
});
