-- 권한 시험: 다른 계정으로 남의 후기를 고치거나 지울 수 없는지 확인한다.
-- 상태: 2026-12-28에 Supabase 프로젝트(seoul-film-view)에서 실행해 11가지 모두 "통과"였다.
-- 2026-12-29에 찜한 자리 시험 12~17번을 더했다. 이 6가지는 아직 실행하지 않았다(미확인).
-- 실행할 때 "destructive operations", "table without RLS" 경고가 뜬다. 시험용 줄과 임시 결과 표 때문이며 "Run without RLS"로 실행한다.
-- 준비: db/schema.sql을 먼저 실행한 뒤, SQL Editor에 이 파일 전체를 붙여 넣고 실행한다.
-- 시험용 계정 두 개(A, B)는 이 파일이 잠깐 만들었다가 끝에서 지운다.
-- 지어낸 예시 주소를 쓰고 비밀번호가 없어서 이 계정으로는 로그인할 수 없다.
--
-- 결과 읽는 법: 마지막에 표가 나온다. 모든 줄의 "결과"가 "통과"여야 한다.
-- 시험하며 쓴 후기와 계정은 끝에서 지우므로 DB에 남지 않는다. 중간에 예상 못 한 오류가 나면 전부 되돌려진다.

drop table if exists pg_temp.rls_results;
create temp table rls_results (no int, test text, expected text, actual text, result text);

do $$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  rid uuid;
  n int;
  got text;
  -- 시험 결과를 모아 두었다가 끝에서 표에 넣는다(시험 중에는 권한이 낮아 표에 못 쓴다).
  r_no int[] := '{}';
  r_test text[] := '{}';
  r_exp text[] := '{}';
  r_act text[] := '{}';
  i int;
begin
  insert into auth.users (id, aud, role, email) values
    (a, 'authenticated', 'authenticated', 'rls-test-a@example.com'),
    (b, 'authenticated', 'authenticated', 'rls-test-b@example.com');

  -- 1. A가 자기 이름으로 후기를 쓴다 → 된다
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    insert into public.reviews (user_id, hall_id, seat, score_view, score_sound, score_comfort, body)
    values (a, 'rls-test', 'A1', 4, 4, 4, '예시 후기입니다. 권한 시험용으로 쓴 글입니다.')
    returning id into rid;
    got := '쓰기 됨';
  exception when others then
    got := '막힘: ' || sqlerrm;
  end;
  r_no := r_no || 1; r_test := r_test || 'A가 자기 후기 쓰기'::text; r_exp := r_exp || '쓰기 됨'::text; r_act := r_act || got;
  reset role;
  if rid is null then
    raise exception '1번에서 후기를 쓰지 못해 나머지 시험을 할 수 없습니다: %', got;
  end if;

  -- 2. B가 A의 후기를 고친다 → 0건
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    update public.reviews set body = 'B가 몰래 바꾼 글입니다. 이렇게 되면 안 됩니다.' where id = rid;
    get diagnostics n = row_count;
    got := n || '건 바뀜';
  exception when others then
    got := '막힘: ' || sqlerrm;
  end;
  r_no := r_no || 2; r_test := r_test || 'B가 A의 후기 고치기'::text; r_exp := r_exp || '0건 바뀜'::text; r_act := r_act || got;

  -- 3. B가 A의 후기를 지운다 → 0건
  begin
    delete from public.reviews where id = rid;
    get diagnostics n = row_count;
    got := n || '건 지워짐';
  exception when others then
    got := '막힘: ' || sqlerrm;
  end;
  r_no := r_no || 3; r_test := r_test || 'B가 A의 후기 지우기'::text; r_exp := r_exp || '0건 지워짐'::text; r_act := r_act || got;

  -- 4. B가 글쓴이를 A로 속여 쓴다 → 막힘
  begin
    insert into public.reviews (user_id, hall_id, seat, score_view, score_sound, score_comfort, body)
    values (a, 'rls-test', 'A2', 1, 1, 1, 'B가 A인 척 쓴 글입니다. 이렇게 되면 안 됩니다.');
    got := '쓰기 됨';
  exception when others then
    got := '막힘';
  end;
  r_no := r_no || 4; r_test := r_test || 'B가 A인 척 쓰기'::text; r_exp := r_exp || '막힘'::text; r_act := r_act || got;

  -- 5. B가 A의 후기를 신고한다 → 된다. 6. 신고 목록을 읽는다 → 0건
  begin
    insert into public.reports (review_id, reporter_id, reason) values (rid, b, 'other');
    got := '신고 됨';
  exception when others then
    got := '막힘: ' || sqlerrm;
  end;
  r_no := r_no || 5; r_test := r_test || 'B가 신고하기'::text; r_exp := r_exp || '신고 됨'::text; r_act := r_act || got;
  begin
    select count(*) into n from public.reports;
    got := n || '건 보임';
  exception when others then
    got := '막힘: ' || sqlerrm;
  end;
  r_no := r_no || 6; r_test := r_test || 'B가 신고 목록 읽기'::text; r_exp := r_exp || '0건 보임'::text; r_act := r_act || got;
  reset role;

  -- 7. 로그인하지 않고 후기를 쓴다 → 막힘. 8. 로그인하지 않고 읽는다 → 1건
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  set local role anon;
  begin
    insert into public.reviews (user_id, hall_id, seat, score_view, score_sound, score_comfort, body)
    values (a, 'rls-test', 'A3', 1, 1, 1, '로그인하지 않고 쓴 글입니다. 이렇게 되면 안 됩니다.');
    got := '쓰기 됨';
  exception when others then
    got := '막힘';
  end;
  r_no := r_no || 7; r_test := r_test || '로그인 없이 쓰기'::text; r_exp := r_exp || '막힘'::text; r_act := r_act || got;
  begin
    select count(*) into n from public.reviews where hall_id = 'rls-test';
    got := n || '건 보임';
  exception when others then
    got := '막힘: ' || sqlerrm;
  end;
  r_no := r_no || 8; r_test := r_test || '로그인 없이 읽기'::text; r_exp := r_exp || '1건 보임'::text; r_act := r_act || got;
  reset role;

  -- 9. A가 자기 후기의 숨김 여부를 바꾼다 → 막힘. 10. 글을 고친다 → 1건. 11. 지운다 → 1건
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    update public.reviews set hidden = true where id = rid;
    got := '바뀜';
  exception when others then
    got := '막힘';
  end;
  r_no := r_no || 9; r_test := r_test || 'A가 숨김 여부 바꾸기'::text; r_exp := r_exp || '막힘'::text; r_act := r_act || got;
  begin
    update public.reviews set body = '예시 후기입니다. A가 자기 글을 고쳤습니다.' where id = rid;
    get diagnostics n = row_count;
    got := n || '건 바뀜';
  exception when others then
    got := '막힘: ' || sqlerrm;
  end;
  r_no := r_no || 10; r_test := r_test || 'A가 자기 후기 고치기'::text; r_exp := r_exp || '1건 바뀜'::text; r_act := r_act || got;
  begin
    delete from public.reviews where id = rid;
    get diagnostics n = row_count;
    got := n || '건 지워짐';
  exception when others then
    got := '막힘: ' || sqlerrm;
  end;
  r_no := r_no || 11; r_test := r_test || 'A가 자기 후기 지우기'::text; r_exp := r_exp || '1건 지워짐'::text; r_act := r_act || got;
  reset role;

  -- 찜한 자리 (12~17번)
  -- 12. A가 자리를 찜한다 → 된다
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    insert into public.saved_seats (hall_id, seat) values ('rls-test', 'A1');
    got := '찜 됨';
  exception when others then
    got := '막힘: ' || sqlerrm;
  end;
  r_no := r_no || 12; r_test := r_test || 'A가 자리 찜하기'::text; r_exp := r_exp || '찜 됨'::text; r_act := r_act || got;
  reset role;

  -- 13. B가 A의 찜을 읽는다 → 0건. 14. A 이름으로 찜한다 → 막힘. 15. A의 찜을 푼다 → 0건
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    select count(*) into n from public.saved_seats where hall_id = 'rls-test';
    got := n || '건 보임';
  exception when others then
    got := '막힘: ' || sqlerrm;
  end;
  r_no := r_no || 13; r_test := r_test || 'B가 A의 찜 읽기'::text; r_exp := r_exp || '0건 보임'::text; r_act := r_act || got;
  begin
    insert into public.saved_seats (user_id, hall_id, seat) values (a, 'rls-test', 'A2');
    got := '찜 됨';
  exception when others then
    got := '막힘';
  end;
  r_no := r_no || 14; r_test := r_test || 'B가 A 이름으로 찜하기'::text; r_exp := r_exp || '막힘'::text; r_act := r_act || got;
  begin
    delete from public.saved_seats where hall_id = 'rls-test';
    get diagnostics n = row_count;
    got := n || '건 풀림';
  exception when others then
    got := '막힘: ' || sqlerrm;
  end;
  r_no := r_no || 15; r_test := r_test || 'B가 A의 찜 풀기'::text; r_exp := r_exp || '0건 풀림'::text; r_act := r_act || got;
  reset role;

  -- 16. 로그인하지 않고 찜을 읽는다 → 막힘
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  set local role anon;
  begin
    select count(*) into n from public.saved_seats;
    got := n || '건 보임';
  exception when others then
    got := '막힘';
  end;
  r_no := r_no || 16; r_test := r_test || '로그인 없이 찜 읽기'::text; r_exp := r_exp || '막힘'::text; r_act := r_act || got;
  reset role;

  -- 17. A가 자기 찜을 푼다 → 1건
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    delete from public.saved_seats where hall_id = 'rls-test' and seat = 'A1';
    get diagnostics n = row_count;
    got := n || '건 풀림';
  exception when others then
    got := '막힘: ' || sqlerrm;
  end;
  r_no := r_no || 17; r_test := r_test || 'A가 자기 찜 풀기'::text; r_exp := r_exp || '1건 풀림'::text; r_act := r_act || got;
  reset role;

  -- 뒷정리: 시험 후기와 찜이 남아 있으면 지운다(신고는 후기와 함께 지워진다).
  delete from public.saved_seats where hall_id = 'rls-test';
  delete from public.reviews where hall_id = 'rls-test';
  delete from auth.users where id in (a, b);

  for i in 1 .. array_length(r_no, 1) loop
    insert into rls_results values (
      r_no[i], r_test[i], r_exp[i], r_act[i],
      case when r_act[i] = r_exp[i] then '통과' else '실패' end
    );
  end loop;
end $$;

select no as "번호", test as "시험", expected as "기대", actual as "실제", result as "결과"
from rls_results order by no;
