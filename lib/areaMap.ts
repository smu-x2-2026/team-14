// 지역 화면의 서울 지도. 그림 좌표와 색은 data/seoul-map.json에 있고 여기서는 읽기만 한다.
import map from "@/data/seoul-map.json";

export type MapZone = { name: string; color: string; edge: string; c: number[] };
export type MapGu = { name: string; zone: string; d: string; c: number[] };

export const MAP_SIZE = { w: map.w, h: map.h };
export const MAP_ZONES: MapZone[] = map.zones;
export const MAP_GUS: MapGu[] = map.gus;

export type MapTheater = { id: string; name: string; gu: string; zone: string; firstHall: string };

// 고른 권역의 영화관만 남긴다. 빈 글자는 서울 전체.
export const theatersIn = <T extends { zone: string }>(list: T[], zone: string) =>
  zone ? list.filter((t) => t.zone === zone) : list;

// 지도가 화면에서 몇 px로 보이든 글자 크기가 같게, 그림 좌표 1이 몇 px인지의 역수를 돌려준다.
export const unitFor = (shownWidth: number) => (shownWidth > 0 ? MAP_SIZE.w / shownWidth : 1);
