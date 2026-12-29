// 영화관 목록과 권역. 값은 data/에 있고 여기서는 읽기만 한다.
import brands from "@/data/brands.json";
import index from "@/data/theater-index.json";
import zones from "@/data/zones.json";

export type Hall = { id: string; name: string; total: number };
export type Theater = {
  id: string;
  brand: string;
  short: string;
  name: string;
  addr: string;
  gu: string;
  zone: string;
  keywords: string;
  halls: Hall[];
};

export const THEATERS: Theater[] = index;
export const ZONES: { name: string; gus: string[] }[] = zones;

// 고른 권역에 있는 영화관만 남긴다. 빈 글자는 서울 전체.
export const inZone = (list: Theater[], zone: string) =>
  zone ? list.filter((t) => t.zone === zone) : list;

export type Brand = { id: string; name: string; note: string };
export const BRANDS: Brand[] = brands;

// 주소에 적힌 값이 아는 권역이나 브랜드일 때만 쓴다. 모르는 값은 빈 글자로 본다.
export const knownZone = (v: unknown) => (typeof v === "string" && ZONES.some((z) => z.name === v) ? v : "");
// 구는 고른 권역 안에 있을 때만 쓴다.
export const knownGu = (v: unknown, zone: string) =>
  typeof v === "string" && ZONES.some((z) => z.name === zone && z.gus.includes(v)) ? v : "";
export const knownBrand = (v: unknown) => (typeof v === "string" && BRANDS.some((b) => b.id === v) ? v : "");
