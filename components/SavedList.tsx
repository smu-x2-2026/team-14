"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { groupSaved, type HallName, type Saved } from "@/lib/saved";
import { listSaved, unsaveSeat } from "@/lib/savedApi";
import { configured, supabase } from "@/lib/supabase";
import { useAuth } from "./AuthProvider";

// 내가 찜한 자리 목록(마이페이지 안). 상영관별로 묶어 보여 주고, 여기서 바로 찜을 풀 수 있다.
export default function SavedList({ halls, onCount }: { halls: HallName[]; onCount?: (n: number) => void }) {
  const { ready, userId } = useAuth();
  // list: null은 아직 못 읽음(불러오는 중). fail이면 읽기 실패.
  const [list, setList] = useState<Saved[] | null>(null);
  const [fail, setFail] = useState(false);
  const [note, setNote] = useState("");

  useEffect(() => {
    const sb = supabase();
    if (!sb || !userId) return;
    let on = true;
    listSaved(sb).then((l) => {
      if (!on) return;
      if (l) setList(l);
      else setFail(true);
    }).catch(() => { if (on) setFail(true); });
    return () => { on = false; setList(null); setFail(false); };
  }, [userId]);
  // 개수가 바뀌면 마이페이지 위쪽 숫자에 알려 준다.
  const count = list ? new Set(list.map((x) => `${x.hall}/${x.seat}`)).size : null;
  useEffect(() => {
    if (count !== null) onCount?.(count);
  }, [count, onCount]);

  if (!configured) return <p className="small">아직 서버에 연결하지 않아 찜한 자리를 볼 수 없습니다.</p>;
  if (!ready) return <p className="small">확인하는 중입니다.</p>;
  if (!userId)
    return (
      <div className="todo">
        <p>찜한 자리를 보려면 로그인이 필요합니다.</p>
        <Link className="btn main" href="/login?next=%2Fmy">
          로그인
        </Link>
      </div>
    );
  if (fail)
    return <p role="alert">찜한 자리를 불러오지 못했습니다. 잠시 뒤에 새로 고쳐 주세요.</p>;
  if (!list) return <p className="small">불러오는 중입니다.</p>;

  const { groups, unknown } = groupSaved(list, halls);
  const drop = async (hall: string, seat: string) => {
    const sb = supabase();
    if (!sb) return;
    const ok = await unsaveSeat(sb, hall, seat).catch(() => false);
    if (!ok) return setNote("찜을 풀지 못했습니다. 잠시 뒤에 다시 해 주세요.");
    setList((l) => (l ?? []).filter((x) => !(x.hall === hall && x.seat === seat)));
    setNote(`${seat} 자리 찜을 풀었습니다.`);
  };

  return (
    <>
      <p className="fmsg" role="status">
        {note}
      </p>
      {groups.length === 0 ? (
        <div className="todo">
          <p>아직 찜한 자리가 없습니다. 좌석 화면에서 마음에 드는 자리의 &ldquo;찜하기&rdquo;를 눌러 보세요.</p>
          <Link className="btn main" href="/area">
            영화관 고르러 가기
          </Link>
        </div>
      ) : (
        <div className="savedlist">
          {groups.map((g) => (
            <article key={g.hall}>
              <h3>
                <Link href={`/seat?hall=${encodeURIComponent(g.hall)}`}>
                  {g.theater} {g.name}
                </Link>
              </h3>
              <ul>
                {g.seats.map((s) => (
                  <li key={s}>
                    {s}
                    <button type="button" aria-label={`${g.theater} ${g.name} ${s} 찜 풀기`} onClick={() => drop(g.hall, s)}>
                      찜 풀기
                    </button>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
      {unknown > 0 && <p className="small">지금은 목록에 없는 상영관의 자리 {unknown}개는 보여 드리지 못했습니다.</p>}
    </>
  );
}
