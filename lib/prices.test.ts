import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { bandLabel, clock, hallPrices, mainPrice, won } from "./prices.ts";

const read = (f: string) => JSON.parse(readFileSync(new URL("../data/" + f, import.meta.url), "utf8"));
const prices = read("cgv-prices.json").theaters;
const layouts = read("built-in-layouts.json");
const at = (theaterId: string, hallName: string) => {
  const hall = layouts.find((t: { id: string }) => t.id === theaterId).halls.find((h: { name: string }) => h.name === hallName);
  assert.ok(hall, hallName);
  return hallPrices(prices.find((t: { id: string }) => t.id === theaterId), hall);
};
const names = (p: ReturnType<typeof at>) => p?.kinds.map((k) => k.name);

test("일반 상영관은 일반(2D) 가격만 나온다", () => {
  const p = at("cgv", "1관 (Laser)");
  assert.deepEqual(names(p), ["일반(2D)"]);
  assert.deepEqual(mainPrice(p!), { kind: "일반(2D)", band: "일반", weekday: 14000, weekend: 15000, more: 0 });
});

test("좌석 종류가 섞인 상영관은 그 좌석들의 가격이 함께 나온다", () => {
  assert.deepEqual(names(at("cgv-0009", "1관 (Laser)")), ["일반(2D)", "SWEETBOX(2D)", "릴렉스시트(2D)"]);
  assert.deepEqual(names(at("cgv-0001", "8관 (컴포트석,Laser)")), ["컴포트석(2D)"]);
});

test("IMAX관과 4DX관은 일반 가격을 섞지 않는다", () => {
  assert.deepEqual(names(at("cgv-0074", "IMAX관")), ["IMAX LASER(2D)"]);
  assert.deepEqual(names(at("cgv-0013", "4DX관")), ["4DX(2D, PRIME)", "ULTRA 4DX(2D,  PRIME)"]);
});

test("SCREENX관은 SCREENX 가격과 좌석 가격이 함께 나온다", () => {
  assert.deepEqual(names(at("cgv-0010", "1관[SCREENX] (Laser)")), ["일반(2D)", "SWEETBOX(2D)", "SCREENX(2D)", "SCREENX(2D, SWEETBOX)"]);
});

test("맞는 가격을 찾지 못하면 null이다", () => {
  assert.equal(at("cgv-0107", "CINEMA PREMIUM관 with SWEETBOX PREMIUM"), null);
  assert.equal(at("cgv-0059", "SCREENX관 (리클라이너) with PRIVATE BOX"), null);
  assert.equal(hallPrices(undefined, { name: "1관", kind: { A1: "G" } }), null);
});

test("모든 CGV 상영관: 가격이 있으면 3D가 없고 값이 0보다 크다", () => {
  let found = 0;
  for (const t of prices) {
    for (const hall of layouts.find((x: { id: string }) => x.id === t.id).halls) {
      const p = hallPrices(t, hall);
      if (!p) continue;
      found++;
      assert.ok(p.kinds.length > 0 && p.kinds.every((k) => !k.name.includes("3D")));
      const m = mainPrice(p);
      assert.ok(m.weekday > 0 && m.weekend > 0, `${t.id} ${hall.name}`);
    }
  }
  assert.equal(found, 197);
});

test("금액은 쉼표와 원을 붙인다", () => {
  assert.equal(won(14000), "14,000원");
});

test("24시를 넘는 시간은 다음 날로 적는다", () => {
  assert.equal(clock("13:01~30:00"), "13:01~다음 날 06:00");
  assert.equal(clock("24:00~30:00"), "다음 날 00:00~다음 날 06:00");
  assert.equal(clock("06:00~11:00"), "06:00~11:00");
});

test("모닝은 모닝(조조)로 보여 준다", () => {
  assert.equal(bandLabel("모닝"), "모닝(조조)");
  assert.equal(bandLabel("브런치"), "브런치");
});
