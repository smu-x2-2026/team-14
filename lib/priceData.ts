// 관람가격 자료. 서버에서만 읽고, 화면에는 고른 상영관의 가격만 보낸다. 지금은 CGV, 메가박스, 롯데시네마, 독립영화관이 있다.
import cgv from "@/data/cgv-prices.json";
import indie from "@/data/indie-prices.json";
import lotte from "@/data/lotte-prices.json";
import mega from "@/data/megabox-prices.json";
import { hallPrices, indieHallPrices, lotteHallPrices, megaHallPrices } from "./prices";
import type { HallPrice, LotteTheater, PriceTheater } from "./prices";
import type { HallLayout } from "./seatmap";

const CGV = cgv.theaters as unknown as PriceTheater[];
const MEGA = mega.theaters as unknown as PriceTheater[];
const LOTTE = lotte.theaters as unknown as LotteTheater[];
const INDIE = indie.theaters as unknown as (PriceTheater & { source: string; tip?: string })[];
// 독립영화관은 예매 사이트 두 곳에서 읽었다.
const INDIE_SITE: Record<string, "디트릭스" | "무비이"> = { "dtryx.com": "디트릭스", "moviee.co.kr": "무비이" };

// 화면에 보낼 가격과 출처. from은 가격을 읽은 곳, date는 확인한 날짜(예: 2026-12-29)
// indie는 독립영화관(요금표가 없어 예매 화면에서 읽은 가격), tip은 함께 보여 줄 할인 안내
export type PriceInfo = { price: HallPrice; from: "CGV" | "메가박스" | "롯데시네마" | "디트릭스" | "무비이"; date: string; indie?: boolean; tip?: string };

// 그 상영관의 가격. 자료가 없거나 맞는 가격을 찾지 못하면 null.
export function priceFor(theaterId: string, hall: HallLayout): PriceInfo | null {
  const c = hallPrices(CGV.find((t) => t.id === theaterId), hall);
  if (c) return { price: c, from: "CGV", date: cgv.checkedAt };
  const m = megaHallPrices(MEGA.find((t) => t.id === theaterId), hall);
  if (m) return { price: m, from: "메가박스", date: mega.checkedAt };
  const l = lotteHallPrices(LOTTE.find((t) => t.id === theaterId), hall);
  if (l) return { price: l, from: "롯데시네마", date: lotte.checkedAt };
  const it = INDIE.find((t) => t.id === theaterId);
  const i = indieHallPrices(it);
  if (i && it) return { price: i, from: INDIE_SITE[it.source], date: indie.checkedAt, indie: true, tip: it.tip };
  return null;
}
