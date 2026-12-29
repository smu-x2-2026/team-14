-- 서울필름뷰 표 구조와 권한 규칙 (Supabase, PostgreSQL)
-- 쓰는 방법: Supabase 대시보드의 SQL Editor에 이 파일 전체를 붙여 넣고 한 번 실행한다.
-- 상태: 2026-12-28에 Supabase 무료 프로젝트(seoul-film-view)에서 실행해 오류 없이 끝났다. 권한 시험은 db/rls-test.sql.
-- 좌석 배치는 DB에 넣지 않는다. hall_id는 시안의 상영관 id(예: cgv-0056-001)를 그대로 쓴다.

-- ───────── 표 ─────────

-- 사용자 닉네임. 실명과 연락처는 받지 않는다.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nickname text not null check (char_length(btrim(nickname)) between 2 and 20),
  created_at timestamptz not null default now()
);

-- 좌석 후기
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  hall_id text not null check (char_length(hall_id) between 1 and 64),
  seat text not null check (seat ~ '^[A-Z][0-9]{1,2}$'),
  score_view smallint not null check (score_view between 1 and 5),
  score_sound smallint not null check (score_sound between 1 and 5),
  score_comfort smallint not null check (score_comfort between 1 and 5),
  body text not null check (char_length(btrim(body)) between 10 and 500),
  tags text[] not null default '{}' check (cardinality(tags) <= 5),
  hidden boolean not null default false, -- 신고를 확인한 조원만 바꾼다
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index reviews_hall_seat on public.reviews (hall_id, seat);
create index reviews_user on public.reviews (user_id);

-- 후기에 붙은 사진. 파일은 Storage의 seat-photos 버킷에 있고 여기에는 위치만 적는다.
create table public.review_photos (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null references public.reviews (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  path text not null check (char_length(path) between 1 and 200),
  created_at timestamptz not null default now()
);
create index review_photos_review on public.review_photos (review_id);

-- 신고. 한 사람이 같은 후기를 한 번만 신고할 수 있다.
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null references public.reviews (id) on delete cascade,
  reporter_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  reason text not null check (reason in ('screening', 'face', 'spam', 'other')), -- 상영 중 화면, 다른 사람 얼굴, 광고·욕설, 기타
  detail text check (char_length(detail) <= 300),
  created_at timestamptz not null default now(),
  unique (review_id, reporter_id)
);

-- ───────── 자동으로 채우는 값 ─────────

-- 후기를 고치면 updated_at을 지금 시각으로 바꾼다.
create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;
create trigger reviews_touch before update on public.reviews
  for each row execute function public.touch_updated_at();

-- 사진은 후기 하나에 3장까지
create function public.limit_review_photos() returns trigger
language plpgsql set search_path = '' as $$
begin
  if (select count(*) from public.review_photos where review_id = new.review_id) >= 3 then
    raise exception '사진은 후기 하나에 3장까지 올릴 수 있습니다.';
  end if;
  return new;
end $$;
create trigger review_photos_limit before insert on public.review_photos
  for each row execute function public.limit_review_photos();

-- ───────── 권한 규칙 (RLS) ─────────
-- 규칙이 없는 동작은 모두 막힌다. 조원은 대시보드(관리자 권한)에서 숨김 처리와 신고 확인을 한다.

alter table public.profiles enable row level security;
alter table public.reviews enable row level security;
alter table public.review_photos enable row level security;
alter table public.reports enable row level security;

-- 표에 손댈 수 있는 기본 권한. 프로젝트를 만들 때 "Grant API access to new tables automatically"를
-- 켜지 않았으므로 여기서 필요한 것만 직접 준다. 실제로 어느 줄까지 되는지는 아래 규칙이 다시 거른다.
revoke all on public.profiles, public.reviews, public.review_photos, public.reports from anon, authenticated;
grant select on public.profiles, public.reviews, public.review_photos to anon, authenticated;
grant insert, update (nickname) on public.profiles to authenticated;
grant insert, delete on public.reviews, public.review_photos to authenticated;
grant insert on public.reports to authenticated;
-- reports는 읽기 권한이 없으면 개수조차 셀 수 없다. 읽기 권한은 주되 규칙을 두지 않아 0건만 보이게 한다.
grant select on public.reports to authenticated;

-- 닉네임: 누구나 읽고, 본인 것만 만들고 고친다.
create policy "profiles: 누구나 읽기" on public.profiles
  for select to anon, authenticated using (true);
create policy "profiles: 본인 것만 만들기" on public.profiles
  for insert to authenticated with check (id = (select auth.uid()));
create policy "profiles: 본인 것만 고치기" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- 후기: 숨기지 않은 글은 누구나 읽는다. 숨긴 글은 글쓴이만 본다.
create policy "reviews: 읽기" on public.reviews
  for select to anon, authenticated
  using (hidden = false or user_id = (select auth.uid()));
-- 로그인한 사람만, 자기 이름으로만 쓴다. 처음부터 숨김으로 쓸 수 없다.
create policy "reviews: 본인 이름으로 쓰기" on public.reviews
  for insert to authenticated
  with check (user_id = (select auth.uid()) and hidden = false);
-- 본인이 쓴 글만 고치고 지운다.
create policy "reviews: 본인 글만 고치기" on public.reviews
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "reviews: 본인 글만 지우기" on public.reviews
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- 고칠 수 있는 칸을 점수, 글, 태그로 제한한다. 글쓴이, 상영관, 좌석, 숨김 여부는 글쓴이도 못 바꾼다.
revoke update on public.reviews from anon, authenticated;
grant update (score_view, score_sound, score_comfort, body, tags) on public.reviews to authenticated;

-- 사진 기록: 볼 수 있는 후기의 사진만 읽는다. 본인 후기에만 붙이고, 본인 것만 지운다.
create policy "review_photos: 읽기" on public.review_photos
  for select to anon, authenticated
  using (exists (select 1 from public.reviews r where r.id = review_id));
create policy "review_photos: 본인 후기에만 붙이기" on public.review_photos
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.reviews r where r.id = review_id and r.user_id = (select auth.uid()))
  );
create policy "review_photos: 본인 것만 지우기" on public.review_photos
  for delete to authenticated
  using (user_id = (select auth.uid()));
revoke update on public.review_photos from anon, authenticated;

-- 신고: 로그인한 사람이 자기 이름으로 넣기만 한다. 읽기, 고치기, 지우기 규칙이 없어 조원만 대시보드에서 본다.
-- 앱에서는 넣은 뒤 결과를 다시 읽지 않는다(읽기 권한이 없어 오류가 난다).
create policy "reports: 본인 이름으로 신고" on public.reports
  for insert to authenticated
  with check (reporter_id = (select auth.uid()));

-- ───────── 사진 저장소 (Storage) ─────────
-- 공개 버킷: 사진 주소를 아는 사람은 누구나 볼 수 있다. 한 장에 5MB까지, JPG·PNG·WebP만 받는다.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('seat-photos', 'seat-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- 파일 위치는 "내 사용자 id/파일 이름"이어야 한다. 남의 폴더에는 올리거나 지울 수 없다.
create policy "seat-photos: 내 폴더에만 올리기" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'seat-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "seat-photos: 내 파일 목록 보기" on storage.objects
  for select to authenticated
  using (bucket_id = 'seat-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "seat-photos: 내 파일만 지우기" on storage.objects
  for delete to authenticated
  using (bucket_id = 'seat-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- ───────── 찜한 자리 (2026-12-29에 추가) ─────────
-- 이미 위 내용을 실행한 프로젝트에서는 이 묶음만 SQL Editor에 붙여 넣고 실행한다.
-- 상태: 2026-12-29에 Supabase 프로젝트(seoul-film-view)에서 실행해 오류 없이 끝났다. 표에 RLS가 켜졌고 규칙 3개가 있는 것을 확인했다.
-- 권한 시험(db/rls-test.sql의 12~17번)도 같은 날 실행해 모두 통과했다.

-- 내가 찜한 자리. 한 사람이 같은 자리를 한 번만 찜할 수 있다. 후기와 달리 남에게 보이지 않는다.
create table public.saved_seats (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  hall_id text not null check (char_length(hall_id) between 1 and 64),
  seat text not null check (seat ~ '^[A-Z][0-9]{1,2}$'),
  created_at timestamptz not null default now(),
  primary key (user_id, hall_id, seat)
);

alter table public.saved_seats enable row level security;
revoke all on public.saved_seats from anon, authenticated;
grant select, insert, delete on public.saved_seats to authenticated;

-- 본인 것만 읽고, 넣고, 지운다. 고치는 규칙은 없다(풀었다가 다시 찜하면 된다).
create policy "saved_seats: 본인 것만 읽기" on public.saved_seats
  for select to authenticated using (user_id = (select auth.uid()));
create policy "saved_seats: 본인 이름으로 찜하기" on public.saved_seats
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "saved_seats: 본인 것만 풀기" on public.saved_seats
  for delete to authenticated using (user_id = (select auth.uid()));
