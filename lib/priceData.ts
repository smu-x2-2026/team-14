// 관람가격 자료. 서버에서만 읽고, 화면에는 고른 상영관의 가격만 보낸다. 지금은 CGV만 있다.
import cgv from "@/data/cgv-prices.json";
import { hallPrices } from "./prices";
import type { PriceTheater } from "./prices";
import type { HallLayout } from "./seatmap";

const THEATERS = cgv.theaters as unknown as PriceTheater[];

// 가격을 확인한 날짜 (예: 2026-12-29)
export const PRICE_DATE: string = cgv.checkedAt;

// 그 상영관의 가격. 자료가 없거나 맞는 가격을 찾지 못하면 null.
export const priceFor = (theaterId: string, hall: HallLayout) =>
  hallPrices(THEATERS.find((t) => t.id === theaterId), hall);
