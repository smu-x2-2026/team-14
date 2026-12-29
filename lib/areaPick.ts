// 지역 화면에서 고른 권역과 구를 다루는 계산. 화면과 나눠 둔다.
// zone: null은 아직 고르지 않음, 빈 글자는 서울 전체. gu: 빈 글자는 그 권역 전체.
export type Pick = { zone: string | null; gu: string };

// 고른 곳의 영화관만 남긴다.
export const theatersIn = <T extends { zone: string; gu: string }>(list: T[], zone: string, gu = "") =>
  list.filter((t) => (!zone || t.zone === zone) && (!gu || t.gu === gu));

// 지도에서 구를 눌렀을 때. 먼저 권역을 고르고(지도가 그 권역으로 커진다), 이어서 누르면 그 구를 고른다.
// 고른 구를 다시 누르면 권역으로 돌아간다.
export function pickOnMap(now: Pick, g: { name: string; zone: string }): Pick {
  if (now.zone !== g.zone) return { zone: g.zone, gu: "" };
  return { zone: g.zone, gu: now.gu === g.name ? "" : g.name };
}

// 지도에서 보여 줄 네모. k는 몇 배로 커지는지, x와 y는 왼쪽 위 자리(그림 좌표).
export type View = { k: number; x: number; y: number };
const PAD = 14; // 고른 권역 둘레에 남기는 폭. 옆 권역이 가장자리에 조금 보이게 한다

// 윤곽들이 모두 들어가게 가장 크게 키운다. 지도 밖의 빈 곳은 보여 주지 않는다.
export function viewFor(paths: string[], size: { w: number; h: number }): View {
  if (!paths.length) return { k: 1, x: 0, y: 0 };
  const nums = paths.flatMap((d) => (d.match(/[\d.]+/g) ?? []).map(Number));
  const xs = nums.filter((_, i) => i % 2 === 0);
  const ys = nums.filter((_, i) => i % 2 === 1);
  const [l, r, t, b] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const k = Math.max(1, Math.min(size.w / (r - l + PAD * 2), size.h / (b - t + PAD * 2)));
  const at = (mid: number, full: number) => Math.min(Math.max(mid - full / k / 2, 0), full - full / k);
  return { k, x: at((l + r) / 2, size.w), y: at((t + b) / 2, size.h) };
}

// 글자의 가운데 점이 보이는 네모의 가장자리에서 떨어져 있는지. 잘리는 이름은 그리지 않는다. mx, my는 글자 크기의 절반.
export const inView = (v: View, size: { w: number; h: number }, c: number[], mx: number, my: number) =>
  c[0] - mx > v.x && c[0] + mx < v.x + size.w / v.k && c[1] - my > v.y && c[1] + my < v.y + size.h / v.k;
