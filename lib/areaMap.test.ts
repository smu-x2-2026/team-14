import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (name: string) => JSON.parse(readFileSync(new URL(`../data/${name}`, import.meta.url), "utf8"));
const map = read("seoul-map.json");
const zones: { name: string; gus: string[] }[] = read("zones.json");
const theaters: { gu: string; zone: string }[] = read("theater-index.json");

test("지도의 구와 권역이 zones.json과 같다", () => {
  const want = zones.flatMap((z) => z.gus.map((g) => `${z.name}/${g}`)).sort();
  const got = map.gus.map((g: { name: string; zone: string }) => `${g.zone}/${g.name}`).sort();
  assert.deepEqual(got, want);
  assert.equal(got.length, 25);
  assert.deepEqual(
    map.zones.map((z: { name: string }) => z.name),
    zones.map((z) => z.name),
  );
});

test("구 윤곽과 이름 자리가 그림 안에 있다", () => {
  for (const g of map.gus) {
    assert.match(g.d, /^M[\d. L]+Z$/, g.name);
    const nums = g.d.slice(1, -1).split(/[ L]/).map(Number);
    for (let i = 0; i < nums.length; i += 2) {
      assert.ok(nums[i] >= 0 && nums[i] <= map.w, g.name);
      assert.ok(nums[i + 1] >= 0 && nums[i + 1] <= map.h, g.name);
    }
    assert.ok(g.c[0] > 0 && g.c[0] < map.w && g.c[1] > 0 && g.c[1] < map.h, g.name);
  }
});

test("권역 색은 여섯 자리 색이고 서로 다르다", () => {
  const colors = map.zones.map((z: { color: string }) => z.color);
  for (const c of colors) assert.match(c, /^#[0-9a-f]{6}$/);
  assert.equal(new Set(colors).size, 5);
});

test("영화관이 있는 구는 모두 지도에 있다", () => {
  const names = new Set(map.gus.map((g: { name: string }) => g.name));
  for (const t of theaters) assert.ok(names.has(t.gu), t.gu);
});
