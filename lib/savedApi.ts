// 찜한 자리를 Supabase에서 읽고 쓴다. 본인 것만 다룰 수 있게 DB의 규칙(db/schema.sql)이 막는다.
// 누구의 찜인지는 DB가 로그인한 사람으로 채운다. 여기서 보내지 않는다.
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Saved } from "./saved";

// 내 찜 목록. hallId를 주면 그 상영관 것만. 읽지 못하면 null.
export async function listSaved(sb: SupabaseClient, hallId?: string): Promise<Saved[] | null> {
  let q = sb.from("saved_seats").select("hall_id,seat").order("created_at", { ascending: false });
  if (hallId) q = q.eq("hall_id", hallId);
  const { data, error } = await q;
  return error ? null : (data as { hall_id: string; seat: string }[]).map((r) => ({ hall: r.hall_id, seat: r.seat }));
}

// 이미 찜한 자리면(23505) 된 것으로 본다.
export async function saveSeat(sb: SupabaseClient, hallId: string, seat: string): Promise<boolean> {
  const { error } = await sb.from("saved_seats").insert({ hall_id: hallId, seat });
  return !error || error.code === "23505";
}

// 남의 찜은 DB가 막아 보이지도 지워지지도 않는다.
export async function unsaveSeat(sb: SupabaseClient, hallId: string, seat: string): Promise<boolean> {
  const { error } = await sb.from("saved_seats").delete().eq("hall_id", hallId).eq("seat", seat);
  return !error;
}
