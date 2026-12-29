"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { NICK_MAX, checkNickname } from "@/lib/nickname";
import { getNickname, setNickname } from "@/lib/profileApi";
import type { HallName } from "@/lib/saved";
import { configured, supabase } from "@/lib/supabase";
import { useAuth } from "./AuthProvider";
import MyReviews from "./MyReviews";
import SavedList from "./SavedList";

type Tab = "saved" | "reviews";

// 마이페이지의 움직이는 부분: 맨 위에 나(얼굴 그림, 이름, 닉네임 바꾸기, 로그아웃), 그 아래 찜한 자리와 내 후기 탭(개수도 함께 보여 준다).
// 닉네임을 아직 정하지 않았으면 이메일의 @ 앞부분을 이름으로 보여 준다. 이 화면은 본인만 본다.
export default function MyScreen({ halls }: { halls: HallName[] }) {
  const { ready, userId, email } = useAuth();
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<Tab>("saved");
  const [savedN, setSavedN] = useState<number | null>(null);
  const [revN, setRevN] = useState<number | null>(null);
  const onSaved = useCallback((n: number) => setSavedN(n), []);
  const onRevs = useCallback((n: number) => setRevN(n), []);
  // nick: null은 아직 못 읽음, ""는 아직 정하지 않음
  const [nick, setNick] = useState<string | null>(null);
  const [edit, setEdit] = useState(false);
  const [draft, setDraft] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const sb = supabase();
    if (!sb || !userId) return;
    let on = true;
    getNickname(sb, userId).then((n) => { if (on) setNick(n); }).catch(() => {});
    return () => { on = false; setNick(null); setEdit(false); setMsg(""); };
  }, [userId]);

  if (!configured || !ready || !userId)
    return (
      <>
        <h2>마이페이지</h2>
        {!configured ? (
          <p className="small lead">아직 서버에 연결하지 않아 마이페이지를 쓸 수 없습니다.</p>
        ) : !ready ? (
          <p className="small lead">확인하는 중입니다.</p>
        ) : (
          <div className="todo" style={{ marginTop: 16 }}>
            <p>마이페이지를 보려면 로그인이 필요합니다.</p>
            <Link className="btn main" href="/login?next=%2Fmy">
              로그인
            </Link>
          </div>
        )}
      </>
    );

  const name = nick || (email ?? "").split("@")[0] || "나";
  const saveNick = async () => {
    const c = checkNickname(draft);
    if (!c.ok) return setMsg(c.msg);
    const sb = supabase();
    if (!sb) return;
    setBusy(true);
    const ok = await setNickname(sb, userId, c.value, !!nick).catch(() => false);
    setBusy(false);
    if (!ok) return setMsg("닉네임을 바꾸지 못했습니다. 잠시 뒤에 다시 해 주세요.");
    setNick(c.value);
    setEdit(false);
    setMsg("닉네임을 바꿨습니다.");
  };
  const num = (n: number | null) => (n === null ? "-" : n);
  return (
    <div className="mypage">
      <header className="me">
        <span className="avatar" aria-hidden="true">
          <svg viewBox="0 0 48 48" width="88" height="88" fill="currentColor">
            <circle cx="24" cy="19.6" r="9.6" />
            <circle cx="24" cy="50.6" r="18.3" />
          </svg>
        </span>
        <h2>{name}님의 공간</h2>
        <p className="small">{email}</p>
        {edit ? (
          <form
            className="nickform"
            onSubmit={(e) => {
              e.preventDefault();
              saveNick();
            }}
          >
            <label htmlFor="nick">닉네임 (2~{NICK_MAX}글자)</label>
            <input id="nick" value={draft} maxLength={NICK_MAX} autoFocus onChange={(e) => setDraft(e.target.value)} />
            <div>
              <button className="pill on" type="submit" disabled={busy}>
                저장
              </button>
              <button className="pill" type="button" onClick={() => { setEdit(false); setMsg(""); }}>
                그만두기
              </button>
            </div>
          </form>
        ) : (
          <div className="meacts">
            <button className="pill" type="button" disabled={nick === null} onClick={() => { setDraft(nick ?? ""); setMsg(""); setEdit(true); }}>
              닉네임 바꾸기
            </button>
            <button
              className="pill"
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
        )}
        <p className="fmsg" role="status">
          {msg}
        </p>
      </header>

      <div className="tabs" role="tablist" aria-label="내 기록">
        <button type="button" role="tab" id="tab-saved" aria-controls="panel-saved" aria-selected={tab === "saved"} onClick={() => setTab("saved")}>
          찜한 자리 <b>{num(savedN)}</b>
        </button>
        <button type="button" role="tab" id="tab-reviews" aria-controls="panel-reviews" aria-selected={tab === "reviews"} onClick={() => setTab("reviews")}>
          내 후기 <b>{num(revN)}</b>
        </button>
      </div>

      {/* 두 목록을 모두 불러 두어 위의 숫자가 바로 채워진다. 고르지 않은 쪽은 숨긴다. */}
      <section id="panel-saved" role="tabpanel" aria-labelledby="tab-saved" hidden={tab !== "saved"}>
        <p className="small lead">찜한 자리는 나만 볼 수 있습니다. 카드를 누르면 좌석도로 가고, 하트를 누르면 찜이 풀립니다.</p>
        <SavedList halls={halls} onCount={onSaved} />
      </section>
      <section id="panel-reviews" role="tabpanel" aria-labelledby="tab-reviews" hidden={tab !== "reviews"}>
        <p className="small lead">후기를 누르면 그 상영관으로 갑니다. 고치거나 지우는 것은 좌석 화면에서 할 수 있습니다.</p>
        <MyReviews userId={userId} halls={halls} onCount={onRevs} />
      </section>
    </div>
  );
}
