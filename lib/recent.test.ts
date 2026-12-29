import assert from "node:assert/strict";
import { test } from "node:test";
import { addRecent, parseRecent, removeRecent } from "./recent.ts";

const A = { id: "a", label: "가 1관" };
const B = { id: "b", label: "나 2관" };

test("방금 본 상영관이 맨 앞에 온다", () => {
  assert.deepEqual(addRecent([A], B), [B, A]);
});
test("이미 있으면 겹치지 않게 앞으로 옮긴다", () => {
  assert.deepEqual(addRecent([A, B], B), [B, A]);
});
test("정한 개수까지만 남긴다", () => {
  const many = ["1", "2", "3", "4", "5"].map((id) => ({ id, label: id }));
  const out = addRecent(many, A);
  assert.equal(out.length, 5);
  assert.equal(out[0].id, "a");
  assert.equal(out.at(-1)?.id, "4");
});
test("저장된 글자가 틀리면 빈 목록", () => {
  assert.deepEqual(parseRecent(null), []);
  assert.deepEqual(parseRecent("{깨진 글자"), []);
  assert.deepEqual(parseRecent('{"id":"a"}'), []);
});
test("모양이 맞는 것만 남긴다", () => {
  assert.deepEqual(parseRecent('[{"id":"a","label":"가 1관"},{"id":3},null,"x"]'), [A]);
});
test("하나를 빼면 나머지는 순서 그대로 남는다", () => {
  assert.deepEqual(removeRecent([A, B], "a"), [B]);
  assert.deepEqual(removeRecent([A, B], "없는것"), [A, B]);
});
