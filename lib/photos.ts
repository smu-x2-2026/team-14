// 사진을 올리기 전에 검사한다. DB와 저장소의 규칙(db/schema.sql)과 같은 기준이다. 화면과 나눠 둔 계산 로직이다.
import rules from "../data/photo-rules.json" with { type: "json" };

export const PHOTO_MAX: number = rules.max;
export const PHOTO_BUCKET: string = rules.bucket;
const TYPES: Record<string, string> = rules.types;
export const PHOTO_ACCEPT = Object.keys(TYPES).join(",");

type FileInfo = { type: string; size: number };

// 문제가 있으면 안내 글을, 없으면 null을 돌려준다. already는 이미 붙어 있는 사진 수.
export function checkPhotos(files: FileInfo[], already: number, agreed: boolean): string | null {
  if (!files.length) return null;
  if (already + files.length > PHOTO_MAX) return `사진은 후기 하나에 ${PHOTO_MAX}장까지 올릴 수 있습니다.`;
  if (files.some((f) => !TYPES[f.type])) return "JPG, PNG, WebP 사진만 올릴 수 있습니다.";
  if (files.some((f) => f.size > rules.maxBytes)) return "사진 한 장은 5MB까지 올릴 수 있습니다.";
  if (files.some((f) => f.size === 0)) return "빈 파일은 올릴 수 없습니다.";
  if (!agreed) return "상영 중인 화면이 아니라는 확인 칸에 표시해 주세요.";
  return null;
}

// 저장 위치는 "내 사용자 id/임의 이름.확장자". 원래 파일 이름은 쓰지 않는다(이름에 개인정보가 있을 수 있다).
export function photoPath(userId: string, randomId: string, type: string): string | null {
  const ext = TYPES[type];
  if (!ext || !/^[0-9a-f-]{36}$/i.test(userId) || !/^[0-9a-f-]{36}$/i.test(randomId)) return null;
  return `${userId}/${randomId}.${ext}`;
}

// 큰 사진을 줄일 때의 크기. 긴 쪽을 longSide(1600)에 맞추고 비율은 그대로 둔다. 작은 사진은 키우지 않는다.
export const PHOTO_QUALITY: number = rules.quality;
export function fitSize(w: number, h: number, longSide: number = rules.longSide): { w: number; h: number } {
  const k = Math.min(1, longSide / Math.max(w, h, 1));
  return { w: Math.max(1, Math.round(w * k)), h: Math.max(1, Math.round(h * k)) };
}
