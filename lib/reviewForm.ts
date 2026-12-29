// 후기와 로그인 입력을 검사한다. DB의 규칙(db/schema.sql)과 같은 기준이다. 화면과 나눠 둔 계산 로직이다.
export type ReviewInput = { view: number; sound: number; comfort: number; text: string; tags: string[] };

const point = (n: number) => Number.isInteger(n) && n >= 1 && n <= 5;

// 문제가 있으면 안내 글을, 없으면 null을 돌려준다.
export function checkReview(d: ReviewInput, allowedTags: string[]): string | null {
  if (!point(d.view) || !point(d.sound) || !point(d.comfort)) return "시야, 음향, 편안함 점수를 모두 골라 주세요.";
  const n = d.text.trim().length;
  if (n < 10) return "후기를 10자 이상 써 주세요.";
  if (n > 500) return "후기는 500자까지 쓸 수 있습니다.";
  if (d.tags.length > 5 || d.tags.some((t) => !allowedTags.includes(t))) return "해당하는 점을 다시 골라 주세요.";
  return null;
}

export function checkEmail(email: string): string | null {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? null : "이메일 주소를 확인해 주세요.";
}

const checkPassword = (password: string) => (password.length < 8 ? "비밀번호는 8자 이상으로 정해 주세요." : null);

export function checkLogin(email: string, password: string): string | null {
  return checkEmail(email) ?? checkPassword(password);
}

export function checkNewPassword(password: string, again: string): string | null {
  return checkPassword(password) ?? (password === again ? null : "두 칸의 비밀번호가 서로 달라요.");
}

// 비밀번호 찾기 메일의 링크로 들어왔는지 주소 뒤의 표시(#...)로 확인한다. 시간이 지난 링크에는 error가 붙는다.
export function isResetLink(hash: string): boolean {
  const q = new URLSearchParams(hash.replace(/^#/, ""));
  return q.get("type") === "recovery" && q.has("access_token") && !q.has("error");
}

// Supabase가 돌려준 로그인 오류를 쉬운 말로 바꾼다.
export function loginError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return "이메일이나 비밀번호가 맞지 않습니다.";
  if (m.includes("not confirmed")) return "가입 확인 메일의 링크를 먼저 눌러 주세요.";
  if (m.includes("already registered")) return "이미 가입한 이메일입니다. 로그인해 주세요.";
  if (m.includes("rate limit") || m.includes("security purposes")) return "잠시 뒤에 다시 해 주세요.";
  if (m.includes("different from the old")) return "지금 쓰는 비밀번호와 다르게 정해 주세요.";
  if (m.includes("password")) return "비밀번호를 더 길고 복잡하게 정해 주세요.";
  return "처리하지 못했습니다. 잠시 뒤에 다시 해 주세요.";
}
