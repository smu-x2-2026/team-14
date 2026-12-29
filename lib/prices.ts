// 관람가격을 상영관에 맞춘다. 화면과 나눠 둔 계산 로직이다. 값은 data/cgv-prices.json에 있다.
// 청소년 표가 따로 없는 곳(독립영화관의 조조 등)은 teen이 없다.
export type Price = { adult: number; teen?: number };
// 시간대 중에는 평일에만 있는 것도 있어서(예: 심야) 값이 없을 수 있다.
// seen은 가격표에 없어 예매 화면에서 좌석을 골라 확인한 종류. 값이 없는 칸은 "없음"이 아니라 "미확인"이다.
export type PriceKind = { name: string; fixed: boolean; seen?: boolean; weekday: Record<string, Price | undefined>; weekend: Record<string, Price | undefined> };
export type PriceBand = { name: string; time: string };
export type PriceTheater = { id: string; bands: PriceBand[]; kinds: PriceKind[] };
// 롯데시네마 자료는 가격 종류마다 관 종류(hall)가 있고, 상영관의 주된 좌석(mainSeat)과 예매 화면에서 본 추가요금(over)이 있을 수 있다.
export type LotteTheater = Omit<PriceTheater, "kinds"> & { kinds: (PriceKind & { hall: string })[]; mainSeat?: Record<string, string>; surcharge?: string; over?: Record<string, { add: number; label: string }> };
export type HallPrice = { bands: PriceBand[]; kinds: PriceKind[] };
type PriceHall = { name: string; kind: Record<string, string> };

// 상영관 이름에 이 낱말이 있으면 그 이름으로 시작하는 가격 종류를 고른다.
// only가 true인 상영관은 그 가격만 쓰고, false인 상영관은 좌석 종류에 따른 가격도 함께 보여 준다.
const BY_NAME: { hall: RegExp; kind: RegExp; only: boolean }[] = [
  { hall: /템퍼/, kind: /^TEMPUR/, only: true },
  { hall: /SCREENX LUX/, kind: /^SCREENX LUX/, only: true },
  { hall: /SUITE CINEMA/, kind: /^SUITE CINEMA/, only: true },
  { hall: /GOLD CLASS/, kind: /^GOLD CLASS/, only: true },
  { hall: /COWAY BEREX/, kind: /^COWAY BEREX/, only: true },
  { hall: /씨네앤포레/, kind: /^CINE&FORET/, only: true },
  { hall: /CINE de CHEF/, kind: /^CINE de CHEF/, only: true },
  { hall: /4DX/, kind: /^(ULTRA )?4DX/, only: true },
  { hall: /IMAX/, kind: /^IMAX/, only: true },
  { hall: /SCREENX LED/, kind: /^(SCREENX )?LED\(/, only: true },
  { hall: /SCREENX/, kind: /^SCREENX\(/, only: false },
  { hall: /DOLBY ATMOS/, kind: /^DOLBY ATMOS/, only: false },
  { hall: /CINEMA PREMIUM.*SWEETBOX/, kind: /^SWEETBOX\(/, only: false },
];

// 좌석 종류 글자(data/seat-kinds.json)와 그 좌석의 가격 종류 이름 앞부분
const BY_SEAT: Record<string, string> = {
  G: "일반(",
  X: "SWEETBOX(",
  F: "컴포트석(",
  R: "리클라이너(",
  L: "릴렉스시트(",
  Y: "MYBOX(",
  U: "프리미엄석(",
  N: "PRIVATE BOX",
};

// 이 상영관에 해당하는 2D 가격 종류. 맞는 것을 찾지 못하면 null(화면에는 미확인).
export function hallPrices(theater: PriceTheater | undefined, hall: PriceHall): HallPrice | null {
  if (!theater) return null;
  const all = theater.kinds.filter((k) => !k.name.includes("3D"));
  const letters = [...new Set(Object.values(hall.kind || {}))];
  const picked = new Set<PriceKind>();
  for (const rule of BY_NAME) {
    if (!rule.hall.test(hall.name)) continue;
    const hits = all.filter((k) => rule.kind.test(k.name));
    if (rule.only) return hits.length ? { bands: theater.bands, kinds: hits } : null;
    // 좌석이 모두 가격을 모르는 종류면 상영관 이름만으로 정하지 않는다.
    if (!letters.some((l) => l in BY_SEAT)) return null;
    hits.forEach((k) => picked.add(k));
  }
  for (const l of letters) {
    const head = BY_SEAT[l];
    if (head) all.filter((k) => k.name.startsWith(head)).forEach((k) => picked.add(k));
  }
  // 가격표에 적힌 순서대로 보여 준다.
  const kinds = all.filter((k) => picked.has(k));
  return kinds.length ? { bands: theater.bands, kinds } : null;
}

// 한 줄로 보여 줄 대표 가격: 첫 가격 종류의 "일반" 시간대 성인 가격. 그 시간대가 없으면 마지막 시간대.
export function mainPrice(p: HallPrice) {
  const k = p.kinds[0];
  const band = "일반" in k.weekday ? "일반" : Object.keys(k.weekday).pop()!;
  return { kind: k.name, band, weekday: k.weekday[band]?.adult ?? 0, weekend: k.weekend[band]?.adult ?? 0, more: p.kinds.length - 1 };
}

export const won = (n: number) => n.toLocaleString("ko-KR") + "원";

// "13:01~30:00"처럼 24시를 넘는 시간을 "13:01~다음 날 06:00"으로 바꾼다.
export function clock(time: string) {
  return time
    .split("~")
    .map((t) => {
      const [h, m] = t.split(":").map(Number);
      return h >= 24 ? `다음 날 ${String(h - 24).padStart(2, "0")}:${String(m).padStart(2, "0")}` : t;
    })
    .join("~");
}

// 화면에 보여 줄 시간대 이름. CGV의 "모닝"은 흔히 조조라고 불러서 함께 적는다.
export const bandLabel = (name: string) => (name === "모닝" ? "모닝(조조)" : name);

// ── 메가박스 ──
// 상영관 이름에 이 낱말이 있으면 그 이름으로 시작하는 가격 종류를 고른다. 위에서부터 처음 맞는 것만 쓴다.
const MEGA_BY_NAME: { hall: RegExp; kind: string }[] = [
  { hall: /DOLBY/, kind: "DOLBY" },
  { hall: /LED/, kind: "MEGA | LED" },
  { hall: /MX4D/, kind: "MEGA | MX4D" },
  { hall: /부티크 스위트/, kind: "BOUTIQUE SUITE" },
  { hall: /르 리클라이너/, kind: "LE RECLINER" },
  { hall: /컴포트/, kind: "COMFORT" },
  { hall: /부티크/, kind: "BOUTIQUE by MEGA" },
];
// 이름에 이 좌석이 적힌 가격 종류는 그 좌석(data/seat-kinds.json의 글자)이 있는 상영관에서만 보여 준다.
const MEGA_SEAT_WORDS: Record<string, string> = { 커플석: "C", 스위트석: "S", 스페셜석: "P", 리클라이너석: "R" };

// 메가박스 상영관의 2D 가격 종류. 맞는 것을 찾지 못하면 null(화면에는 미확인).
export function megaHallPrices(theater: PriceTheater | undefined, hall: PriceHall): HallPrice | null {
  if (!theater) return null;
  const letters = new Set(Object.values(hall.kind || {}));
  const all = theater.kinds.filter(
    (k) => !k.name.includes("3D") && Object.entries(MEGA_SEAT_WORDS).every(([word, l]) => !k.name.includes(word) || letters.has(l)),
  );
  const rule = MEGA_BY_NAME.find((x) => x.hall.test(hall.name));
  let kinds: PriceKind[];
  if (rule) kinds = all.filter((k) => k.name.startsWith(rule.kind));
  // 이수의 스페셜석 상영관은 가격표에 COMFORT로 적혀 있다.
  else if (letters.has("P")) kinds = all.filter((k) => k.name.startsWith("COMFORT"));
  // 이름에 특별한 낱말이 없는 상영관: 일반석과 커플석 가격
  else kinds = all.filter((k) => (letters.has("G") && k.name === "2D") || (letters.has("C") && k.name === "커플석 2D"));
  // 일반석이 없는 상영관은 그 좌석의 가격을 먼저 보여 준다(예: 스위트석만 있는 부티크 스위트).
  if (!letters.has("G")) {
    const seat = (k: PriceKind) => Object.keys(MEGA_SEAT_WORDS).some((word) => k.name.includes(word));
    kinds = [...kinds.filter(seat), ...kinds.filter((k) => !seat(k))];
    // LE RECLINER의 "리클라이너석 2D"는 "2D"와 금액이 모두 같으면 한 번만 보여 준다. 이름에 같은 말이 두 번 나오기 때문이다.
    const money = (k: PriceKind) => JSON.stringify([k.weekday, k.weekend]);
    kinds = kinds.filter(
      (k) => !/RECLINER.*리클라이너석/.test(k.name) || !kinds.some((o) => o.name === k.name.replace("리클라이너석 ", "") && money(o) === money(k)),
    );
  }
  return kinds.length ? { bands: theater.bands, kinds } : null;
}

// ── 롯데시네마 ──
// 상영관 이름에 이 낱말이 있으면 가격표의 그 관 종류를 쓴다. 위에서부터 처음 맞는 것만 쓰고, 없으면 일반관이다.
const LOTTE_BY_NAME: { hall: RegExp; group: string }[] = [
  { hall: /샤롯데 프라이빗/, group: "샤롯데 프라이빗" },
  { hall: /샤롯데/, group: "샤롯데" },
  { hall: /수퍼LED/, group: "수퍼LED(일반)" },
  { hall: /광음LED/, group: "광음LED" },
  { hall: /광음시네마/, group: "광음시네마" },
  { hall: /수퍼플렉스/, group: "수퍼플렉스" },
  { hall: /수퍼MX4D/, group: "수퍼MX4D" },
  { hall: /씨네살롱/, group: "씨네살롱" },
  { hall: /씨네패밀리/, group: "씨네패밀리" },
  { hall: /리클라이너/, group: "리클라이너" },
];
const LOTTE_PLAIN = "2D 일반석";

// 롯데시네마 상영관의 2D 가격 종류. 맞는 것을 찾지 못하면 null(화면에는 미확인).
export function lotteHallPrices(theater: LotteTheater | undefined, hall: PriceHall): HallPrice | null {
  if (!theater) return null;
  const group = LOTTE_BY_NAME.find((x) => x.hall.test(hall.name))?.group ?? "일반관";
  const all = theater.kinds.filter((k) => k.hall === group && !k.name.includes("3D"));
  const letters = new Set(Object.values(hall.kind || {}));
  // 그 상영관의 주된 좌석: 자료에 적힌 것, 없으면 좌석 배치의 리클라이너석, 그것도 아니면 일반석
  const no = hall.name.match(/^\d+관/)?.[0];
  let seat = (no && theater.mainSeat?.[no]) || (letters.has("R") ? "리클라이너" : "일반석");
  if (!all.some((k) => k.name.includes(seat))) seat = "일반석";
  let kinds: typeof all;
  if (seat === "일반석") {
    // 일반석 상영관: 일반석 가격, 그리고 2인석이 있으면 커플석 가격
    kinds = all.filter((k) => k.name === LOTTE_PLAIN || (letters.has("I") && k.name.includes("cineCouple")));
    if (!kinds.length) kinds = all;
  } else {
    // 일반석이 없는 상영관: 주된 좌석의 가격을 먼저, 일반석 가격은 뺀다
    const rest = all.filter((k) => k.name !== LOTTE_PLAIN);
    kinds = [...rest.filter((k) => k.name.includes(seat)), ...rest.filter((k) => !k.name.includes(seat))];
  }
  if (!kinds.length) return null;
  // 광음·ATMOS 상영관은 예매 화면에서 본 추가요금을 더해 예매 화면 금액으로 보여 준다.
  const over = theater.over?.[group];
  const plus = (m: Record<string, Price | undefined>) =>
    Object.fromEntries(Object.entries(m).map(([b, v]) => [b, v && over ? { adult: v.adult + over.add, ...(v.teen !== undefined && { teen: v.teen + over.add }) } : v]));
  // 일반관이 아니면 가격 종류 이름 앞에 관 종류를 붙여 보여 준다. 이름에 이미 같은 말이 있으면(2D 리클라이너) 붙이지 않는다.
  return {
    bands: theater.bands,
    kinds: kinds.map(({ hall: h, ...k }) => ({
      ...k,
      name: (h === "일반관" || k.name.includes(h) ? k.name : `${h} ${k.name}`) + (over ? ` (${over.label})` : ""),
      weekday: plus(k.weekday),
      weekend: plus(k.weekend),
    })),
  };
}

// ── 독립영화관 ──
// 독립영화관은 상영관이 달라도 금액이 같아서 영화관의 가격을 그대로 쓴다.
// 조조가 몇 시까지인지는 사이트에 없어서 시간은 비워 둔다.
export function indieHallPrices(theater: PriceTheater | undefined): HallPrice | null {
  if (!theater || !theater.kinds.length) return null;
  return { bands: theater.bands.map((b) => ({ name: b.name, time: "" })), kinds: theater.kinds };
}
