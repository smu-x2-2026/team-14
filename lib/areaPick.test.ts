import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { inView, pickOnMap, theatersIn, viewFor } from "./areaPick.ts";

const theaters: { gu: string; zone: string }[] = JSON.parse(
  readFileSync(new URL("../data/theater-index.json", import.meta.url), "utf8"),
);
const jung = { name: "중구", zone: "도심권" };

test("고르지 않은 권역의 구를 누르면 권역을 고른다", () => {
  assert.deepEqual(pickOnMap({ zone: null, gu: "" }, jung), { zone: "도심권", gu: "" });
  assert.deepEqual(pickOnMap({ zone: "동남권", gu: "강남구" }, jung), { zone: "도심권", gu: "" });
});

test("고른 권역의 구를 누르면 그 구를 고르고, 다시 누르면 권역으로 돌아간다", () => {
  const one = pickOnMap({ zone: "도심권", gu: "" }, jung);
  assert.deepEqual(one, { zone: "도심권", gu: "중구" });
  assert.deepEqual(pickOnMap(one, { name: "종로구", zone: "도심권" }), { zone: "도심권", gu: "종로구" });
  assert.deepEqual(pickOnMap(one, jung), { zone: "도심권", gu: "" });
});

test("구로 나눠 세어도 권역과 서울 전체의 수가 맞는다", () => {
  assert.equal(theatersIn(theaters, "").length, theaters.length);
  const all = theatersIn(theaters, "도심권");
  const gus = [...new Set(all.map((t) => t.gu))];
  assert.equal(gus.reduce((n, g) => n + theatersIn(theaters, "도심권", g).length, 0), all.length);
  assert.ok(theatersIn(theaters, "도심권", "중구").every((t) => t.gu === "중구"));
  assert.equal(theatersIn(theaters, "도심권", "강남구").length, 0);
});

const map: { w: number; h: number; gus: { name: string; zone: string; d: string; c: number[] }[] } = JSON.parse(
  readFileSync(new URL("../data/seoul-map.json", import.meta.url), "utf8"),
);

test("권역을 고르면 그 권역이 모두 들어가게 커지고, 지도 밖으로 나가지 않는다", () => {
  for (const zone of new Set(map.gus.map((g) => g.zone))) {
    const gus = map.gus.filter((g) => g.zone === zone);
    const v = viewFor(gus.map((g) => g.d), map);
    assert.ok(v.k > 1.2, `${zone} ${v.k}`);
    assert.ok(v.x >= 0 && v.y >= 0 && v.x + map.w / v.k <= map.w + 0.01 && v.y + map.h / v.k <= map.h + 0.01, zone);
    for (const g of gus) {
      const n = (g.d.match(/[\d.]+/g) ?? []).map(Number);
      for (let i = 0; i < n.length; i += 2) assert.ok(inView(v, map, [n[i], n[i + 1]], -0.01, -0.01), g.name);
    }
  }
});

test("서울 전체는 원래 크기다", () => {
  assert.deepEqual(viewFor([], map), { k: 1, x: 0, y: 0 });
});
