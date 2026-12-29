// 닉네임 규칙. DB(profiles.nickname)의 규칙과 같다: 앞뒤 빈칸을 뺀 글자 수가 2~20.
export const NICK_MIN = 2;
export const NICK_MAX = 20;

export type NickCheck = { ok: true; value: string } | { ok: false; msg: string };

export function checkNickname(raw: string): NickCheck {
  const value = raw.trim().replace(/\s+/g, " ");
  const n = [...value].length;
  if (n < NICK_MIN) return { ok: false, msg: `닉네임은 ${NICK_MIN}글자 이상으로 적어 주세요.` };
  if (n > NICK_MAX) return { ok: false, msg: `닉네임은 ${NICK_MAX}글자까지 쓸 수 있습니다.` };
  return { ok: true, value };
}
