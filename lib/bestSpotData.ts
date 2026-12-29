// 특별관 명당자리 자료. 서버에서만 읽고, 화면에는 고른 상영관의 자리와 이유만 보낸다. 출처와 근거 등급은 자료 파일에만 둔다.
import best from "@/data/best-spots.json";
import type { Spot } from "./bestSpots";

export const spotsFor = (hallId: string): Spot[] => (best.halls.find((h) => h.hallId === hallId)?.spots ?? []) as Spot[];

// 첫 화면의 목록. 같은 종류끼리 모아 보여 준다.
const KINDS = ["IMAX", "SCREENX", "4DX", "돌비시네마"];
export const SPOT_HALLS = best.halls
  .map(({ hallId, theater, kind }) => ({ hallId, theater, kind }))
  .sort((a, b) => KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind));
