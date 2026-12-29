"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { checkNewPassword, isResetLink, loginError } from "@/lib/reviewForm";
import { configured, supabase } from "@/lib/supabase";
import { useAuth } from "./AuthProvider";

// 새 비밀번호 정하기. 메일의 링크로 들어왔을 때만 칸을 보여 준다.
export default function ResetForm() {
  const { ready, userId, email } = useAuth();
  const [link, setLink] = useState<boolean | null>(null); // 메일의 링크로 왔는지. null은 확인 전
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState(false);

  // Supabase가 읽고 나면 주소 뒤의 표시를 지우므로 먼저 읽어 둔다.
  useEffect(() => {
    const ok = isResetLink(location.hash);
    queueMicrotask(() => setLink(ok));
  }, []);

  if (!configured) return <p>아직 로그인 서버에 연결하지 않았어요.</p>;
  if (!ready || link === null) return <p className="small">확인하는 중이에요.</p>;

  if (done)
    return (
      <div className="stackf">
        <p role="status">비밀번호를 바꿨어요. 지금 로그인되어 있어요.</p>
        <Link className="btn main" href="/area">
          영화관 고르러 가기
        </Link>
      </div>
    );

  if (!link || !userId)
    return (
      <div className="stackf">
        <p>링크를 쓸 수 없어요. 시간이 지났거나 이미 쓴 링크일 수 있어요.</p>
        <Link className="btn main" href="/login/forgot">
          링크 다시 받기
        </Link>
      </div>
    );

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const bad = checkNewPassword(password, again);
    if (bad) return setMsg(bad);
    setBusy(true);
    setMsg("");
    const { error } = await supabase()!.auth.updateUser({ password });
    setBusy(false);
    if (error) return setMsg(loginError(error.message));
    setDone(true);
  };

  return (
    <form className="stackf" onSubmit={submit} noValidate>
      <p>
        <b>{email}</b> 계정의 비밀번호를 바꿔요.
      </p>
      <label>
        새 비밀번호 (8자 이상)
        <input className="field" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      <label>
        한 번 더 적기
        <input className="field" type="password" autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value)} />
      </label>
      <p className="fmsg" role="alert">
        {msg}
      </p>
      <button className="btn main" disabled={busy}>
        {busy ? "바꾸는 중…" : "비밀번호 바꾸기"}
      </button>
    </form>
  );
}
