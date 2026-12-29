// 최근 본 상영관 목록을 다룬다. 계산만 하고, 저장(브라우저의 localStorage)은 화면 쪽에서 한다.
// 이 목록은 이 기기의 브라우저에만 남고 서버로 보내지 않는다.

export type Recent = { id: string; label: string };
export const RECENT_KEY = "sfv-recent-halls";
export const RECENT_MAX = 5;

// 방금 본 상영관을 맨 앞에 넣는다. 이미 있으면 앞으로 옮기고, max개까지만 남긴다.
export function addRecent(list: Recent[], item: Recent, max = RECENT_MAX): Recent[] {
  return [item, ...list.filter((x) => x.id !== item.id)].slice(0, max);
}

// 목록에서 하나를 뺀다.
export const removeRecent = (list: Recent[], id: string): Recent[] => list.filter((x) => x.id !== id);

// 저장된 글자를 목록으로 바꾼다. 모양이 틀리면 빈 목록.
export function parseRecent(raw: string | null): Recent[] {
  try {
    const v: unknown = JSON.parse(raw ?? "[]");
    if (!Array.isArray(v)) return [];
    return v
      .filter((x): x is Recent => !!x && typeof x.id === "string" && typeof x.label === "string")
      .map((x) => ({ id: x.id.slice(0, 64), label: x.label.slice(0, 80) }))
      .slice(0, RECENT_MAX);
  } catch {
    return [];
  }
}
