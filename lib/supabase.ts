// Supabase 연결. 주소와 KEY는 .env.local에서 읽는다. 없으면 null을 돌려주고 화면은 예시로 동작한다.
// 여기서 쓰는 KEY는 브라우저에 보여도 되는 공개용(anon)이다. 권한은 db/schema.sql의 규칙(RLS)이 막는다.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
let client: SupabaseClient | null = null;

export const configured = Boolean(url && key);

export function supabase() {
  if (!url || !key) return null;
  return (client ??= createClient(url, key));
}
