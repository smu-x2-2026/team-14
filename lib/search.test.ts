import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { searchHalls } from "./search.ts";

const theaters = JSON.parse(readFileSync(new URL("../data/theater-index.json", import.meta.url), "utf8"));

test("검색어가 비면 결과가 없다", () => {
  assert.equal(searchHalls(theaters, "   ").length, 0);
});

test("영화관 이름으로 찾으면 그 영화관의 관이 모두 나온다", () => {
  const hits = searchHalls(theaters, "불광");
  assert.equal(hits.length, 9);
  assert.ok(hits.every((h) => h.label.startsWith("CGV 불광")));
});

test("낱말을 여러 개 쓰면 모두 들어 있는 관만 나온다", () => {
  const hits = searchHalls(theaters, "씨네큐브 2관");
  assert.deepEqual(hits.map((h) => h.hallId), ["cube-2"]);
});

test("영어 대문자와 소문자를 가리지 않는다", () => {
  assert.equal(searchHalls(theaters, "CGV").length, 200);
  assert.equal(searchHalls(theaters, "imax").length, 5);
});

test("없는 이름이면 결과가 없다", () => {
  assert.equal(searchHalls(theaters, "없는영화관이름").length, 0);
});
