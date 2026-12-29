// 좌석도와 점수 계산. 화면과 나눠 둔 계산 로직이다.
export type SeatRow = { L: string; y: number; seats: [number, number][] }; // seats: [좌석 번호, 가로 칸]
export type HallLayout = {
  id: string;
  name: string;
  total: number;
  src: string;
  info: string;
  map: SeatRow[];
  kind: Record<string, string>;
  wc: string[];
  exits: number[][]; // [가로 칸, 세로 칸, 1이면 출구]
  wide: string[];
};
export type Review = {
  id: string;
  demo?: number; // 1이면 예시 후기
  userId?: string; // 글쓴이. 예시 후기에는 없다
  hall: string;
  seat: string;
  s: { view: number; sound: number; comfort: number };
  text: string;
  tags: string[];
  photos?: { id: string; url: string }[]; // 후기에 붙은 사진
  date?: string; // 쓴 날(ISO). 예시 후기에는 없다
};

export const CRITERIA = { view: "시야", sound: "음향", comfort: "편안함" } as const;

export const avg = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

// 후기 하나의 종합 점수: 시야, 음향, 편안함의 평균
export const overall = (r: Review) => avg([r.s.view, r.s.sound, r.s.comfort].map((n) => +n || 0));

// 화면에 보이는 소수 첫째 자리 점수로 색 단계를 나눈다.
// 네 단계 모두 주황 계열이고, 점수가 높을수록 밝다. 가장 낮은 단계도 검은 배경에서 후기 없는 자리와 헷갈리지 않을 만큼 밝다.
// 색 구분이 어려운 사람을 위해 좌석 칸에 점수 숫자도 함께 읽어 준다(aria-label).
export function tone(n: number) {
  n = +n.toFixed(1);
  if (n >= 4.5) return { c: "#ffcc97", t: "#050303" };
  if (n >= 4) return { c: "#ffa95e", t: "#050303" };
  if (n >= 3) return { c: "#fc6500", t: "#050303" };
  return { c: "#d64101", t: "#050303" };
}

// 후기 쓴 날을 "2026.12.29" 꼴로 보여 준다. 한국 시간 기준. 날짜가 없거나 틀리면 빈 글자.
export function dateLabel(iso?: string) {
  const t = iso ? Date.parse(iso) : NaN;
  if (Number.isNaN(t)) return "";
  const d = new Date(t + 9 * 3600 * 1000);
  const two = (n: number) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}.${two(d.getUTCMonth() + 1)}.${two(d.getUTCDate())}`;
}

// 다른 층에 본관과 이름이 같은 줄이 있으면 안에서는 다른 글자(예: Z)로 저장하고, 화면에는 진짜 이름을 보여 준다.
// 그래야 본관 A1의 후기와 지하 2층 A1의 후기가 섞이지 않는다. 목록은 data/seat-floors.json에 있다.
export type Floors = Record<string, Record<string, { floor: string; row: string }>>;
export function seatLabel(floors: Floors, hall: string, seat: string) {
  const f = floors[hall]?.[seat[0]];
  return f ? `${f.floor} ${f.row}${seat.slice(1)}` : seat;
}

// 좌석별로 후기를 모은다.
export function bySeat(reviews: Review[]) {
  const g: Record<string, Review[]> = {};
  for (const r of reviews) (g[r.seat] ??= []).push(r);
  return g;
}

// 종합 점수가 높은 자리 n곳
export function bestSeats(reviews: Review[], n = 3) {
  return Object.entries(bySeat(reviews))
    .map(([seat, rs]) => ({ seat, score: avg(rs.map(overall)) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, n);
}

// 좌석도를 그릴 자리 계산. 한 칸은 32px, 좌석은 28px.
export const UNIT = 32;
export function planBox(h: Pick<HallLayout, "map" | "exits">) {
  const xs = h.exits.map((e) => e[0]);
  const ys = h.exits.map((e) => e[1]);
  const pad = 28 + UNIT * Math.max(1, ...xs.map((x) => -x));
  const top = UNIT * Math.max(0, ...ys.map((y) => -y));
  const width = pad + UNIT * Math.max(...h.map.flatMap((r) => r.seats.map((s) => s[1] + 1)), ...xs.map((x) => x + 1)) + 28;
  const height = top + UNIT * (1 + Math.max(...h.map.map((r) => r.y), ...ys));
  return { pad, top, width, height };
}

// 이 상영관에 있는 좌석 종류 이름들
export function kindNames(h: Pick<HallLayout, "kind" | "wc">, names: Record<string, string>) {
  const letters = [...new Set([...Object.values(h.kind || {}), ...(h.wc.length ? ["W"] : [])])];
  return letters.map((k) => names[k]).filter(Boolean);
}

// 좌석 하나의 종류 이름. 일반석은 빈 글자.
export function seatKind(h: Pick<HallLayout, "kind" | "wc">, seat: string, names: Record<string, string>) {
  if (h.wc.includes(seat)) return "휠체어석";
  const k = h.kind?.[seat];
  return k && k !== "G" ? names[k] || "" : "";
}
