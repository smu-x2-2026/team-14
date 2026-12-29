"use client";

import Link from "next/link";
import { useState } from "react";
import type { HallName } from "@/lib/saved";
import { configured, supabase } from "@/lib/supabase";
import { useAuth } from "./AuthProvider";
import SavedList from "./SavedList";

// 마이페이지의 움직이는 부분: 내 계정(이메일, 로그아웃)과 내가 찜한 자리.
export default function MyScreen({ halls }: { halls: HallName[] }) {
  const { ready, userId, email } = useAuth();
  const [busy, setBusy] = useState(false);

  if (!configured) return <p className="small">아직 서버에 연결하지 않아 마이페이지를 쓸 수 없습니다.</p>;
  if (!ready) return <p className="small">확인하는 중입니다.</p>;
  if (!userId)
    return (
      <div className="todo">
        <p>마이페이지를 보려면 로그인이 필요합니다.</p>
        <Link className="btn main" href="/login?next=%2Fmy">
          로그인
        </Link>
      </div>
    );

  return (
    <div className="mypage">
      <section aria-labelledby="my-account">
        <h3 id="my-account">내 계정</h3>
        <p>
          <b>{email}</b> 계정으로 로그인했습니다.
        </p>
        <p className="small">이메일은 로그인에만 쓰고 후기에는 보이지 않습니다.</p>
        <div>
          <button
            className="btn"
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              await supabase()?.auth.signOut();
              setBusy(false);
            }}
          >
            로그아웃
          </button>
        </div>
      </section>
      <section aria-labelledby="my-saved">
        <h3 id="my-saved">내가 찜한 자리</h3>
        <p className="small">찜한 자리는 나만 볼 수 있습니다. 상영관 이름을 누르면 좌석도로 갑니다.</p>
        <SavedList halls={halls} />
      </section>
    </div>
  );
}
