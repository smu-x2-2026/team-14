// 후기를 Supabase에서 읽고 쓴다. 누가 무엇을 할 수 있는지는 DB의 규칙(db/schema.sql)이 정한다.
// 여기서는 값을 그대로 넘기기만 하고, SQL 글자를 직접 이어 붙이지 않는다.
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ReviewInput } from "./reviewForm";
import type { Review } from "./seatmap";
import { PHOTO_BUCKET, photoPath } from "./photos";

const COLS = "id,user_id,hall_id,seat,score_view,score_sound,score_comfort,body,tags,created_at,review_photos(id,path)";
type Row = {
  id: string; user_id: string; hall_id: string; seat: string;
  score_view: number; score_sound: number; score_comfort: number; body: string; tags: string[] | null; created_at: string;
  review_photos: { id: string; path: string }[] | null;
};

const url = (sb: SupabaseClient, path: string) => sb.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl;

const toReview = (sb: SupabaseClient, r: Row): Review => ({
  id: r.id,
  userId: r.user_id,
  hall: r.hall_id,
  seat: r.seat,
  s: { view: r.score_view, sound: r.score_sound, comfort: r.score_comfort },
  text: r.body,
  tags: r.tags ?? [],
  date: r.created_at,
  photos: (r.review_photos ?? []).map((p) => ({ id: p.id, url: url(sb, p.path) })),
});
const fields = (d: ReviewInput) => ({
  score_view: d.view, score_sound: d.sound, score_comfort: d.comfort, body: d.text, tags: d.tags,
});

export async function listReviews(sb: SupabaseClient, hallId: string): Promise<Review[] | null> {
  const { data, error } = await sb.from("reviews").select(COLS).eq("hall_id", hallId).order("created_at", { ascending: false });
  return error ? null : (data as Row[]).map((r) => toReview(sb, r));
}

// 내가 쓴 후기 모두(마이페이지). 최근 것부터.
export async function listMyReviews(sb: SupabaseClient, userId: string): Promise<Review[] | null> {
  const { data, error } = await sb.from("reviews").select(COLS).eq("user_id", userId).order("created_at", { ascending: false });
  return error ? null : (data as Row[]).map((r) => toReview(sb, r));
}

// 글쓴이는 DB가 로그인한 사람으로 채운다. 여기서 보내지 않는다.
export async function addReview(sb: SupabaseClient, hallId: string, seat: string, d: ReviewInput): Promise<Review | null> {
  const { data, error } = await sb.from("reviews").insert({ hall_id: hallId, seat, ...fields(d) }).select(COLS).single();
  return error ? null : toReview(sb, data as Row);
}

// 남의 글이면 DB가 막아서 바뀐 줄이 없다. 그때는 null.
export async function editReview(sb: SupabaseClient, id: string, d: ReviewInput): Promise<Review | null> {
  const { data, error } = await sb.from("reviews").update(fields(d)).eq("id", id).select(COLS).maybeSingle();
  return error || !data ? null : toReview(sb, data as Row);
}

export async function removeReview(sb: SupabaseClient, id: string): Promise<boolean> {
  const { data, error } = await sb.from("reviews").delete().eq("id", id).select("id");
  return !error && (data?.length ?? 0) > 0;
}

// 사진을 저장소에 올리고 후기에 붙인다. 붙인 사진 목록과 실패한 장 수를 돌려준다.
// 저장 위치는 "내 id/임의 이름"이라 남의 폴더에는 DB 규칙이 막아 올라가지 않는다.
export async function addPhotos(sb: SupabaseClient, userId: string, reviewId: string, files: File[]) {
  const added: { id: string; url: string }[] = [];
  let failed = 0;
  for (const f of files) {
    const path = photoPath(userId, crypto.randomUUID(), f.type);
    const up = path ? await sb.storage.from(PHOTO_BUCKET).upload(path, f, { contentType: f.type }) : null;
    if (!path || !up || up.error) { failed++; continue; }
    const { data, error } = await sb.from("review_photos").insert({ review_id: reviewId, path }).select("id,path").single();
    if (error || !data) {
      await sb.storage.from(PHOTO_BUCKET).remove([path]); // 표에 못 적었으면 올린 파일도 치운다
      failed++;
    } else added.push({ id: data.id, url: url(sb, data.path) });
  }
  return { added, failed };
}

// 내 사진 한 장을 지운다. 남의 사진이면 DB가 막아서 지워진 줄이 없다.
export async function removePhoto(sb: SupabaseClient, photoId: string): Promise<boolean> {
  const { data, error } = await sb.from("review_photos").delete().eq("id", photoId).select("path");
  if (error || !data?.length) return false;
  await sb.storage.from(PHOTO_BUCKET).remove(data.map((p) => p.path));
  return true;
}

// 후기를 지우기 전에 그 후기의 사진 파일도 치운다(표의 줄은 후기와 함께 지워진다).
export async function removePhotoFiles(sb: SupabaseClient, reviewId: string) {
  const { data } = await sb.from("review_photos").select("path").eq("review_id", reviewId);
  if (data?.length) await sb.storage.from(PHOTO_BUCKET).remove(data.map((p) => p.path));
}

// 신고. 넣기만 하고 다시 읽지 않는다(읽을 권한이 없다). "ok", "again"(이미 신고함), "fail" 중 하나.
export async function reportReview(sb: SupabaseClient, reviewId: string, reason: string): Promise<"ok" | "again" | "fail"> {
  const { error } = await sb.from("reports").insert({ review_id: reviewId, reason });
  if (!error) return "ok";
  return error.code === "23505" ? "again" : "fail";
}
