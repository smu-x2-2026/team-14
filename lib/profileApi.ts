import type { SupabaseClient } from "@supabase/supabase-js";

// 내 닉네임 읽기. 아직 정하지 않았으면 "", 읽지 못했으면 null.
export async function getNickname(sb: SupabaseClient, userId: string): Promise<string | null> {
  const { data, error } = await sb.from("profiles").select("nickname").eq("id", userId).maybeSingle();
  return error ? null : ((data?.nickname as string | undefined) ?? "");
}

// 닉네임 정하기. 처음이면 새로 만들고, 있으면 고친다. id는 고칠 권한이 없어 한 번에 덮어쓰지(upsert) 않는다.
export async function setNickname(sb: SupabaseClient, userId: string, nickname: string, exists: boolean): Promise<boolean> {
  const { error } = exists
    ? await sb.from("profiles").update({ nickname }).eq("id", userId)
    : await sb.from("profiles").insert({ id: userId, nickname });
  return !error;
}
