"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { savedCards, type HallName, type Saved } from "@/lib/saved";
import { listSaved, unsaveSeat } from "@/lib/savedApi";
import { floorName, rowName, seatName } from "@/lib/seatFloors";
import { configured, supabase } from "@/lib/supabase";
import { useAuth } from "./AuthProvider";

// 내가 찜한 자리 목록(마이페이지 안). 카드 격자로 보여 주고, 영화관별로 골라 볼 수 있다. 하트를 누르면 찜이 풀린다.
// 쇼핑 앱의 찜 화면 짜임(고르는 버튼, 정렬 표시, 세 칸 격자)을 참고했다. 카드는 좌석도의 좌석과 같은 모양으로 작게 그린다.
export default function SavedList({ halls, onCount }: { halls: HallName[]; onCount?: (n: number) => void }) {
  const { ready, userId } = useAuth();
  // list: null은 아직 못 읽음(불러오는 중). fail이면 읽기 실패.
  const [list, setList] = useState<Saved[] | null>(null);
  const [fail, setFail] = useState(false);
  const [note, setNote] = useState("");
  const [pick, setPick] = useState(""); // 골라 볼 영화관. ""는 전체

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

  const { cards, theaters, unknown } = savedCards(list, halls);
  // 고른 영화관의 찜을 모두 풀면 전체로 돌아간다.
  const on = theaters.includes(pick) ? pick : "";
  const shown = on ? cards.filter((c) => c.theater === on) : cards;
  const drop = async (hall: string, seat: string) => {
    const sb = supabase();
    if (!sb) return;
    const ok = await unsaveSeat(sb, hall, seat).catch(() => false);
    if (!ok) return setNote("찜을 풀지 못했습니다. 잠시 뒤에 다시 해 주세요.");
    setList((l) => (l ?? []).filter((x) => !(x.hall === hall && x.seat === seat)));
    setNote(`${seatName(hall, seat)} 자리 찜을 풀었습니다.`);
  };

  return (
    <>
      <p className="fmsg" role="status">
        {note}
      </p>
      {cards.length === 0 ? (
        <div className="todo">
          <p>아직 찜한 자리가 없습니다. 좌석 화면에서 마음에 드는 자리의 &ldquo;찜하기&rdquo;를 눌러 보세요.</p>
          <Link className="btn main" href="/area">
            영화관 고르러 가기
          </Link>
        </div>
      ) : (
        <>
          {theaters.length > 1 && (
            <div className="chips" role="group" aria-label="영화관으로 골라 보기">
              <button type="button" aria-pressed={!on} onClick={() => setPick("")}>
                전체
              </button>
              {theaters.map((t) => (
                <button type="button" key={t} aria-pressed={on === t} onClick={() => setPick(t)}>
                  {t}
                </button>
              ))}
            </div>
          )}
          <p className="small savedmeta">
            <span>자리 {shown.length}개</span>
            <span>최근 찜한 순</span>
          </p>
          <ul className="savedgrid">
            {shown.map((c) => (
              <li key={`${c.hall}/${c.seat}`}>
                <Link href={`/seat?hall=${encodeURIComponent(c.hall)}`}>
                  <span className="tile">
                    {/* 칸이 작아서 줄과 번호만 적고, 층은 상영관 이름 옆에 적는다 */}
                    <b>{rowName(c.hall, c.seat[0]) + c.seat.slice(1)}</b>
                  </span>
                  <strong>{c.theater}</strong>
                  <span className="small">{[c.name, floorName(c.hall, c.seat)].filter(Boolean).join(" · ")}</span>
                </Link>
                <button type="button" aria-label={`${c.theater} ${c.name} ${seatName(c.hall, c.seat)} 찜 풀기`} onClick={() => drop(c.hall, c.seat)}>
                  ♥
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      {unknown > 0 && <p className="small">지금은 목록에 없는 상영관의 자리 {unknown}개는 보여 드리지 못했습니다.</p>}
    </>
  );
}
