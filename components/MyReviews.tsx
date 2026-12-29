"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { listMyReviews } from "@/lib/reviewsApi";
import type { HallName } from "@/lib/saved";
import { seatName } from "@/lib/seatFloors";
import { dateLabel, overall, type Review } from "@/lib/seatmap";
import { supabase } from "@/lib/supabase";

// 마이페이지의 "내 후기" 목록. 누르면 그 상영관의 좌석도로 간다. 고치기와 지우기는 좌석 화면에서 한다.
export default function MyReviews({ userId, halls, onCount }: { userId: string; halls: HallName[]; onCount: (n: number) => void }) {
  // list: null은 아직 못 읽음(불러오는 중)
  const [list, setList] = useState<Review[] | null>(null);
  const [fail, setFail] = useState(false);

  useEffect(() => {
    const sb = supabase();
    if (!sb) return;
    let on = true;
    listMyReviews(sb, userId).then((l) => {
      if (!on) return;
      if (l) { setList(l); onCount(l.length); }
      else setFail(true);
    }).catch(() => { if (on) setFail(true); });
    return () => { on = false; };
  }, [userId, onCount]);

  if (fail) return <p role="alert">내 후기를 불러오지 못했습니다. 잠시 뒤에 새로 고쳐 주세요.</p>;
  if (!list) return <p className="small">불러오는 중입니다.</p>;
  if (!list.length)
    return (
      <div className="todo">
        <p>아직 쓴 후기가 없습니다. 앉아 본 자리가 있다면 좌석 화면에서 후기를 남겨 보세요.</p>
        <Link className="btn main" href="/area">
          영화관 고르러 가기
        </Link>
      </div>
    );

  const names = new Map(halls.map((h) => [h.id, h]));
  return (
    <ul className="myrevs">
      {list.map((r) => {
        const h = names.get(r.hall);
        return (
          <li key={r.id}>
            <Link href={`/seat?hall=${encodeURIComponent(r.hall)}`}>
              <span className="revmeta">
                <b>{seatName(r.hall, r.seat)}</b>
                <span className="stars">
                  <span aria-hidden="true">★</span>
                  <span className="sr">종합 </span>
                  {overall(r).toFixed(1)}
                </span>
                <span className="small date">{dateLabel(r.date)}</span>
              </span>
              <span className="small">{h ? `${h.theater} ${h.name}` : "지금은 목록에 없는 상영관"}</span>
              {/* 올린 사진이 있으면 첫 장을 오른쪽에 작게 보여 준다. 좌석 화면의 후기 목록과 같은 모양이다. */}
              <span className="myrevline">
                <span className="one">{r.text}</span>
                {/* eslint-disable-next-line @next/next/no-img-element -- 저장소 주소가 설정마다 달라 기본 img를 쓴다 */}
                {r.photos?.[0] ? <img className="pic48" src={r.photos[0].url} alt={`${seatName(r.hall, r.seat)} 자리에서 찍은 사진`} loading="lazy" /> : null}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
