import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { bandLabel, clock, hallPrices, indieHallPrices, lotteHallPrices, megaHallPrices, mainPrice, won } from "./prices.ts";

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
  assert.equal(hallPrices(prices[0], { name: "1관", kind: { A1: "?" } }), null);
  assert.equal(hallPrices(undefined, { name: "1관", kind: { A1: "G" } }), null);
});

test("가격표에 없는 좌석은 예매 화면에서 확인한 가격이 나온다", () => {
  const premium = at("cgv-0013", "17관[PREMIUM] (Laser)");
  assert.deepEqual(names(premium), ["프리미엄석(2D)"]);
  assert.deepEqual(premium!.kinds[0].weekday["일반"], { adult: 25000, teen: 20000 });
  assert.equal(premium!.kinds[0].weekend["일반"], undefined); // 확인하지 못한 칸은 비워 둔다
  assert.deepEqual(names(at("cgv-0107", "CINEMA PREMIUM관 with SWEETBOX PREMIUM")), ["SWEETBOX(2D)", "프리미엄석(2D)"]);
  assert.deepEqual(names(at("cgv-0059", "SCREENX관 (리클라이너) with PRIVATE BOX")), ["SCREENX(2D, 리클라이너)", "PRIVATE BOX 2인 칸(한 칸 가격)", "PRIVATE BOX 4인 칸(한 칸 가격)"]);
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
      // 예매 화면에서만 확인한 종류는 주말 값이 없을 수 있다.
      assert.ok(m.weekday > 0 && (m.weekend > 0 || p.kinds[0].seen), `${t.id} ${hall.name}`);
    }
  }
  assert.equal(found, 200);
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

// ── 메가박스 ──
const mega = read("megabox-prices.json").theaters;
const mAt = (theaterId: string, hallName: string) => {
  const hall = layouts.find((t: { id: string }) => t.id === theaterId).halls.find((h: { name: string }) => h.name === hallName);
  assert.ok(hall, hallName);
  return megaHallPrices(mega.find((t: { id: string }) => t.id === theaterId), hall);
};

test("메가박스 일반 상영관은 2D 가격만 나온다", () => {
  const p = mAt("mega-1341", "1관");
  assert.deepEqual(names(p), ["2D"]);
  assert.deepEqual(mainPrice(p!), { kind: "2D", band: "일반", weekday: 13000, weekend: 14000, more: 0 });
});

test("메가박스 리클라이너관은 예매 화면에서 확인한 17,000원이 나온다", () => {
  const p = mAt("mega-1372", "9층 르 리클라이너 1관[Laser]");
  // 리클라이너석 2D와 2D의 금액이 같아 한 번만 나온다
  assert.deepEqual(names(p), ["LE RECLINER by MEGA 2D"]);
  assert.equal(mainPrice(p!).weekday, 17000);
});

test("메가박스 특별관은 일반 가격을 섞지 않는다", () => {
  assert.deepEqual(names(mAt("mega-1351", "DOLBY CINEMA [Laser]")), ["DOLBY CINEMA 2D", "DOLBY CINEMA 2D Dolby"]);
  assert.deepEqual(names(mAt("mega-1351", "MEGA | LED 2관")), ["MEGA | LED 2D"]);
  assert.deepEqual(names(mAt("mega-1351", "MEGA | MX4D관")), ["MEGA | MX4D 2D", "MEGA | MX4D 2D MX4D"]);
  assert.deepEqual(names(mAt("mega-1351", "부티크 스위트 102호 [Laser]")), ["BOUTIQUE SUITE by MEGA 스위트석 2D"]);
  assert.deepEqual(names(mAt("mega-1351", "스크린A")), ["2D"]);
  assert.deepEqual(names(mAt("mega-1371", "부티크 101호 [Laser]")), ["BOUTIQUE by MEGA 2D"]);
});

test("메가박스 좌석 이름이 붙은 가격은 그 좌석이 있는 상영관에만 나온다", () => {
  assert.deepEqual(names(mAt("mega-1581", "컴포트2관(소파석) [Laser]")), ["COMFORT by MEGA 2D"]);
  assert.deepEqual(names(mAt("mega-1581", "컴포트5관(SideWall) [Laser]")), ["COMFORT by MEGA 2D", "COMFORT by MEGA 커플석 2D"]);
  assert.deepEqual(names(mAt("mega-0102", "1관(4층)")), ["2D"]);
  assert.deepEqual(names(mAt("mega-0102", "2관(6층)")), ["2D", "커플석 2D"]);
  assert.deepEqual(names(mAt("mega-0099", "리클라이너 3관 (8층)")), ["COMFORT by MEGA 스페셜석 2D", "COMFORT by MEGA 2D"]);
});

test("메가박스에서 맞는 가격을 찾지 못하면 null이다", () => {
  assert.equal(megaHallPrices(undefined, { name: "1관", kind: { A1: "G" } }), null);
});

test("모든 메가박스 상영관: 가격이 있으면 3D가 없고 값이 0보다 크다", () => {
  const none: string[] = [];
  for (const t of mega) {
    for (const hall of layouts.find((x: { id: string }) => x.id === t.id).halls) {
      const p = megaHallPrices(t, hall);
      if (!p) { none.push(t.name + " " + hall.name); continue; }
      assert.ok(p.kinds.every((k) => !k.name.includes("3D")));
      const m = mainPrice(p);
      assert.ok(m.weekday > 0 && m.weekend > 0, `${t.id} ${hall.name}`);
    }
  }
  assert.deepEqual(none, []);
});

test("평일에만 심야 가격이 있는 지점도 대표 가격은 일반 시간대다", () => {
  const p = mAt("mega-1381", "1관");
  assert.equal(p!.kinds[0].weekend["심야"], undefined);
  assert.deepEqual(mainPrice(p!), { kind: "2D", band: "일반", weekday: 14000, weekend: 15000, more: 0 });
});

// 예매 화면(결제 전 단계)에서 2026-12-29에 본 평일 일반 시간대 성인 금액과 같아야 한다.
test("메가박스 대표 가격이 예매 화면에서 본 금액과 같다", () => {
  const seen: [string, string, number][] = [
    ["mega-1372", "9층 르 리클라이너 2관[Laser]", 17000],
    ["mega-1341", "1관", 13000],
    ["mega-1431", "6관", 13000],
    ["mega-1572", "4관 [Laser]", 14000],
    ["mega-0102", "4관(6층)", 14000],
    ["mega-1381", "5관", 14000],
    ["mega-0090", "르 리클라이너 2관[Laser]", 16000],
    ["mega-0090", "MEGA | LED 3관", 15000],
    ["mega-0041", "컴포트 101호 [Laser]", 15000],
    ["mega-0041", "부티크 스위트 108호 [Laser]", 30000],
    ["mega-1581", "4관 [Laser]", 14000],
    ["mega-1581", "컴포트2관(소파석) [Laser]", 15000],
    ["mega-1581", "컴포트5관(SideWall) [Laser]", 15000],
    ["mega-1211", "컴포트 1관 [Laser]", 16000],
    ["mega-1211", "르 리클라이너 4관 [Laser]", 16000],
    ["mega-1371", "부티크 104호 [Laser]", 15000],
    ["mega-0099", "1관 (8층)", 14000],
    ["mega-0099", "리클라이너 6관 (10층)", 16000],
    ["mega-1212", "7층 1관 [Laser]", 14000],
    ["mega-0083", "컴포트4관(리클라이너)", 14000],
    ["mega-1351", "MEGA | LED 4관", 15000],
    ["mega-1351", "르 리클라이너 5관(마이어사운드)", 16000],
    ["mega-1351", "부티크 스위트 103호 [Laser]", 40000],
    ["mega-1351", "스크린B", 14000],
  ];
  for (const [id, hall, price] of seen) assert.equal(mainPrice(mAt(id, hall)!).weekday, price, `${id} ${hall}`);
});

// ── 롯데시네마 ──
type LCheck = { screen: string; name: string; day: string; band: string; adult: number; teen: number; front?: boolean; plain?: boolean };
type LT = { id: string; kinds: { hall: string; name: string }[]; over?: Record<string, { add: number }>; checks?: (LCheck & { hall: string })[] };
const lottePrices: LT[] = read("lotte-prices.json").theaters;
const lAt = (theaterId: string, hallName: string) => {
  const hall = layouts.find((t: { id: string }) => t.id === theaterId).halls.find((h: { name: string }) => h.name === hallName);
  assert.ok(hall, hallName);
  return lotteHallPrices(lottePrices.find((t) => t.id === theaterId) as never, hall);
};

test("롯데시네마 일반 상영관은 2D 일반석 가격만 나온다", () => {
  const p = lAt("lotte-1013", "1관");
  assert.deepEqual(names(p), ["2D 일반석"]);
  assert.deepEqual(mainPrice(p!), { kind: "2D 일반석", band: "일반", weekday: 14000, weekend: 15000, more: 0 });
  // 같은 지점에 리클라이너 가격이나 소파석 가격이 있어도 일반석 상영관에는 섞지 않는다
  assert.deepEqual(names(lAt("lotte-9083", "3관")), ["2D 일반석"]);
  assert.deepEqual(names(lAt("lotte-1016", "3관")), ["2D 일반석"]);
});

test("롯데시네마 스페셜관은 그 관 종류의 가격이 나온다", () => {
  assert.deepEqual(names(lAt("lotte-1004", "샤롯데")), ["샤롯데 2D 일반석"]);
  assert.deepEqual(names(lAt("lotte-1016", "11관 샤롯데 프라이빗")), ["샤롯데 프라이빗 2D 일반석"]);
  assert.deepEqual(names(lAt("lotte-1004", "7관 (수퍼LED)")), ["수퍼LED(일반) 2D 일반석"]);
  // 관 종류와 좌석 이름이 같은 말이면 한 번만 쓴다
  assert.deepEqual(names(lAt("lotte-1004", "1관 (리클라이너)")), ["2D 리클라이너"]);
  assert.deepEqual(names(lAt("lotte-1016", "19관 (수퍼MX4D)")), ["수퍼MX4D 2D 일반석"]);
  assert.deepEqual(names(lAt("lotte-1016", "12관 (씨네살롱)")), ["씨네살롱 2D 소파석(벨벳)"]);
});

test("롯데시네마 주된 좌석이 자료에 적힌 상영관은 그 좌석 가격이 먼저 나온다", () => {
  assert.deepEqual(names(lAt("lotte-9094", "1관")), ["2D 리클라이너"]);
  assert.deepEqual(names(lAt("lotte-9083", "1관")), ["2D 리클라이너"]);
  assert.deepEqual(names(lAt("lotte-1016", "18관")), ["2D 소파석"]);
  assert.deepEqual(names(lAt("lotte-1007", "5관 (광음시네마)")), ["광음시네마 2D 소파석 (광음 상영)"]);
  assert.equal(names(lAt("lotte-1016", "21관 (수퍼플렉스)"))![0], "수퍼플렉스 2D 스탠다드(리클라이너) (ATMOS 상영)");
});

test("롯데시네마 커플석 가격은 2인석이 있는 상영관에만 나온다", () => {
  assert.deepEqual(names(lAt("lotte-1023", "2관")), ["2D 일반석"]);
  assert.deepEqual(names(lAt("lotte-1023", "5관")), ["2D 일반석", "2D cineCouple석"]);
});

test("모든 롯데시네마 상영관에 가격이 나오고 3D가 없고 값이 0보다 크다", () => {
  let n = 0;
  for (const t of layouts.filter((x: { id: string }) => x.id.startsWith("lotte-"))) {
    for (const hall of t.halls) {
      const p = lotteHallPrices(lottePrices.find((x) => x.id === t.id) as never, hall);
      assert.ok(p, t.name + " " + hall.name);
      n++;
      for (const k of p.kinds) {
        assert.ok(!k.name.includes("3D"), k.name);
        for (const v of [...Object.values(k.weekday), ...Object.values(k.weekend)]) assert.ok(v && v.adult > 0 && (v.teen ?? 0) > 0);
      }
      assert.ok(mainPrice(p).weekday > 0);
    }
  }
  assert.equal(n, 169);
});

// 예매 화면(결제 전 단계)에서 본 금액은 자료의 checks에 있다. 화면에 나오는 가격이 그 금액과 같아야 한다.
test("롯데시네마 가격이 예매 화면에서 본 금액과 같다", () => {
  let n = 0;
  for (const t of lottePrices) {
    const halls = layouts.find((x: { id: string }) => x.id === t.id).halls;
    for (const c of t.checks ?? []) {
      const hall = halls.find((h: { name: string }) => h.name === c.screen || h.name.startsWith(c.screen + " "));
      assert.ok(hall, t.id + " " + c.screen);
      const p = lotteHallPrices(t as never, hall)!;
      const k = p.kinds.find((x) => x.name.replace(/ \((광음|ATMOS) 상영\)$/, "").endsWith(c.name));
      assert.ok(k, `${t.id} ${c.screen} ${c.name}: ${names(p)}`);
      const v = (c.day === "weekend" ? k.weekend : k.weekday)[c.band]!;
      // front는 맨 앞줄이라 1,000원 낮았던 좌석이다
      // plain은 광음관에서 본 광음이 아닌 상영이라 추가요금이 없었다
      const low = c.front ? 1000 : c.plain ? t.over![c.hall].add : 0;
      assert.deepEqual([v.adult - low, (v.teen ?? 0) - low], [c.adult, c.teen], `${t.id} ${c.screen} ${c.name}`);
      // 빈백, 소파 베드, 커플석이 아닌 주된 좌석은 화면의 대표 가격이어야 한다
      if (!/빈백|소파 베드|cineCouple/.test(c.name)) assert.equal(p.kinds[0], k, `${t.id} ${c.screen} 대표 가격`);
      n++;
    }
  }
  assert.equal(n, 86);
});

test("롯데시네마 광음관은 추가요금을 더한 예매 화면 금액이 나온다", () => {
  // 신림 5관: 표 15,000원에 광음 2,000원. 예매 화면에서 17,000원이었다.
  assert.deepEqual(mainPrice(lAt("lotte-1007", "5관 (광음시네마)")!), { kind: "광음시네마 2D 소파석 (광음 상영)", band: "일반", weekday: 17000, weekend: 18000, more: 0 });
  assert.equal(mainPrice(lAt("lotte-1007", "1관 (광음LED)")!).weekday, 17000);
  assert.equal(mainPrice(lAt("lotte-1009", "4관 (광음시네마)")!).weekday, 15000);
  // 추가요금이 없는 상영관은 표 금액 그대로다
  assert.equal(mainPrice(lAt("lotte-1007", "8관 (리클라이너)")!).weekday, 16000);
});

test("롯데시네마 가격 이름에 같은 말이 두 번 나오지 않는다", () => {
  for (const t of layouts.filter((x: { id: string }) => x.id.startsWith("lotte-"))) {
    for (const hall of t.halls) {
      for (const k of lotteHallPrices(lottePrices.find((x) => x.id === t.id) as never, hall)!.kinds) {
        const words = k.name.split(/[\s()]+/).filter((x) => x && x !== "상영");
        assert.equal(new Set(words).size, words.length, k.name);
      }
    }
  }
});

// ── 독립영화관 ──
type ICheck = { day: "weekday" | "weekend"; band: string; adult: number; teen?: number; date: string };
type IT = { id: string; kinds: { weekday: Record<string, { adult: number; teen?: number }>; weekend: Record<string, { adult: number; teen?: number }> }[]; checks: ICheck[] };
const indiePrices: IT[] = read("indie-prices.json").theaters;
const indieHalls = layouts.filter((t: { id: string }) => t.id === "cube" || t.id.startsWith("indie-"));

test("독립영화관은 상영관이 달라도 그 영화관의 가격이 나온다", () => {
  const p = indieHallPrices(indiePrices.find((t) => t.id === "cube") as never)!;
  assert.deepEqual(mainPrice(p), { kind: "2D", band: "일반", weekday: 11000, weekend: 12000, more: 0 });
  assert.deepEqual(p.kinds[0].weekday["조조"], { adult: 8000 });
  // 조조가 몇 시까지인지 모르므로 시간은 비어 있다
  assert.deepEqual(p.bands, [{ name: "조조", time: "" }, { name: "일반", time: "" }]);
  assert.equal(indieHallPrices(undefined), null);
});

test("모든 독립영화관에 가격이 나오고 대표 가격이 0보다 크다", () => {
  let n = 0;
  for (const t of indieHalls) {
    const p = indieHallPrices(indiePrices.find((x) => x.id === t.id) as never);
    assert.ok(p, t.name);
    assert.ok(mainPrice(p).weekday > 0 && mainPrice(p).weekend > 0, t.name);
    n += t.halls.length;
  }
  assert.equal(indieHalls.length, 11);
  assert.equal(n, 21);
});

// 예매 화면에서 본 금액은 자료의 checks에 있다.
test("독립영화관 가격이 예매 화면에서 본 금액과 같다", () => {
  let n = 0;
  for (const t of indiePrices) {
    const k = indieHallPrices(t as never)!.kinds[0];
    for (const c of t.checks) {
      const v = k[c.day][c.band]!;
      // 아트하우스 모모의 평일 조조는 12월에 6,000원, 1월 4일에 7,000원이었고 7,000원을 쓴다
      if (t.id === "indie-momo" && c.day === "weekday" && c.band === "조조" && c.date < "2027") assert.equal(c.adult, 6000);
      else assert.equal(v.adult, c.adult, t.id + " " + c.date + " " + c.band);
      if (c.teen !== undefined) assert.equal(v.teen, c.teen, t.id + " " + c.date);
      n++;
    }
  }
  assert.equal(n, 188);
});
