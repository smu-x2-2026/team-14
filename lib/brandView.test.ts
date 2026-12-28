import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { brandView } from "./brandView.ts";

const read = (f: string) => JSON.parse(readFileSync(new URL("../data/" + f, import.meta.url), "utf8"));
const brands = read("brands.json");
const all = read("theater-index.json").map((t: { halls: { id: string }[] }) => ({ ...t, firstHall: t.halls[0].id }));

test("서울 전체에서는 네 브랜드가 모두 있고 합이 76곳이다", () => {
  const v = brandView(all, brands, "", "");
  assert.equal(v.count, 76);
  assert.deepEqual(v.brands.map((b) => b.count), [28, 15, 22, 11]);
  assert.equal(v.picked, "");
  assert.equal(v.theaters.length, 0);
  assert.equal(v.note, "브랜드를 누르면 영화관이 나옵니다.");
});

test("브랜드를 고르면 그 브랜드의 영화관만 나온다", () => {
  const v = brandView(all, brands, "", "mega");
  assert.equal(v.theaters.length, 15);
  assert.ok(v.note.startsWith("서울 15개 지점"));
});

test("권역과 브랜드를 함께 고르면 둘 다 맞는 영화관만 나온다", () => {
  const v = brandView(all, brands, "서남권", "mega");
  assert.equal(v.count, 19);
  assert.deepEqual(v.theaters.map((t) => t.short), ["더 부티크 목동현대백화점", "마곡", "목동", "이수", "화곡"]);
  assert.equal(v.note, "메가박스 영화관을 눌러 주세요.");
});

test("권역의 브랜드별 수를 더하면 그 권역의 영화관 수와 같다", () => {
  for (const z of ["도심권", "동북권", "서북권", "서남권", "동남권"]) {
    const v = brandView(all, brands, z, "");
    assert.equal(v.brands.reduce((a, b) => a + b.count, 0), v.count);
  }
});

test("그 지역에 없는 브랜드를 고르면 고르지 않은 것으로 본다", () => {
  const none = brands.find((b: { id: string }) => brandView(all, brands, "동남권", "").brands.find((x) => x.id === b.id)!.count === 0);
  if (none) assert.equal(brandView(all, brands, "동남권", none.id).picked, "");
  assert.equal(brandView(all, brands, "동남권", "없는브랜드").picked, "");
});
