// 좌석 배치와 예시 후기. 파일이 커서 서버에서만 읽고, 화면에는 고른 상영관 하나만 보낸다.
import layouts from "@/data/built-in-layouts.json";
import examples from "@/data/built-in-example-reviews.json";
import kinds from "@/data/seat-kinds.json";
import type { HallLayout, Review } from "./seatmap";

type TheaterLayout = { id: string; name: string; addr: string; halls: HallLayout[] };
const ALL = layouts as unknown as TheaterLayout[];

export const KINDS: Record<string, string> = kinds;

// 상영관 id로 영화관과 상영관 배치를 찾는다. 없으면 null.
export function findHall(hallId: unknown) {
  if (typeof hallId !== "string") return null;
  for (const t of ALL) {
    const hall = t.halls.find((h) => h.id === hallId);
    if (hall) return { theater: t, hall };
  }
  return null;
}

// 그 상영관의 예시 후기. 실제 후기는 아직 연결하지 않았다.
export const exampleReviews = (hallId: string) => (examples as Review[]).filter((r) => r.hall === hallId);
