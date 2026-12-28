// 영화관 검색. 영화관 이름, 관 이름, 자치구로 찾는다. 화면과 나눠 둔 계산 로직이다.
export type SearchHall = { id: string; name: string; total: number };
export type SearchTheater = { name: string; gu: string; keywords: string; halls: SearchHall[] };
export type Hit = { hallId: string; label: string };

// 띄어 쓴 낱말이 모두 들어 있는 상영관만 돌려준다. 검색어가 비면 빈 목록.
export function searchHalls(theaters: SearchTheater[], query: string): Hit[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const hits: Hit[] = [];
  for (const t of theaters) {
    for (const h of t.halls) {
      const text = `${t.keywords} ${t.gu} ${h.name.replace("DOLBY", "DOLBY 돌비")}`.toLowerCase();
      if (words.every((w) => text.includes(w))) {
        hits.push({ hallId: h.id, label: `${t.name} ${h.name} · ${h.total}석` });
      }
    }
  }
  return hits;
}
