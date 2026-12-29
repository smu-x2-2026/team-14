// 찜한 자리를 화면에 보여 주기 좋게 묶는다. 계산만 하고 DB는 부르지 않는다.

export type Saved = { hall: string; seat: string };
export type HallName = { id: string; theater: string; name: string };
export type SavedGroup = { hall: string; theater: string; name: string; seats: string[] };

// 좌석을 줄(A, B, ...) 다음 번호(1, 2, ..., 10) 순서로 놓는다. "A10"이 "A2" 뒤에 온다.
export const bySeatOrder = (a: string, b: string) =>
  a[0] === b[0] ? Number(a.slice(1)) - Number(b.slice(1)) : a < b ? -1 : 1;

// 상영관별로 묶고 영화관, 상영관 이름 순으로 놓는다.
// 목록에 없는 상영관(주소가 바뀌었거나 없어진 곳)의 찜은 unknown에 개수만 센다.
export function groupSaved(list: Saved[], halls: HallName[]) {
  const names = new Map(halls.map((h) => [h.id, h]));
  const groups = new Map<string, SavedGroup>();
  let unknown = 0;
  for (const s of list) {
    const h = names.get(s.hall);
    if (!h) { unknown++; continue; }
    let g = groups.get(s.hall);
    if (!g) groups.set(s.hall, (g = { hall: h.id, theater: h.theater, name: h.name, seats: [] }));
    if (!g.seats.includes(s.seat)) g.seats.push(s.seat);
  }
  const out = [...groups.values()];
  for (const g of out) g.seats.sort(bySeatOrder);
  out.sort((a, b) => a.theater.localeCompare(b.theater, "ko") || a.name.localeCompare(b.name, "ko", { numeric: true }));
  return { groups: out, unknown };
}

export type SavedCard = { hall: string; theater: string; name: string; seat: string };

// 찜한 자리를 카드 한 장씩으로 편다. 받은 순서(최근에 찜한 것이 먼저)를 그대로 둔다.
// theaters는 고르는 버튼에 쓸 영화관 이름으로, 카드에 처음 나온 순서다.
export function savedCards(list: Saved[], halls: HallName[]) {
  const names = new Map(halls.map((h) => [h.id, h]));
  const seen = new Set<string>();
  const cards: SavedCard[] = [];
  let unknown = 0;
  for (const s of list) {
    const h = names.get(s.hall);
    if (!h) { unknown++; continue; }
    const key = `${s.hall}/${s.seat}`;
    if (seen.has(key)) continue;
    seen.add(key);
    cards.push({ hall: h.id, theater: h.theater, name: h.name, seat: s.seat });
  }
  return { cards, theaters: [...new Set(cards.map((c) => c.theater))], unknown };
}
