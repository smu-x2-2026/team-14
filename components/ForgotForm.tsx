"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { checkEmail, loginError } from "@/lib/reviewForm";
import { configured, supabase } from "@/lib/supabase";

// 비밀번호 찾기: 링크를 메일로 보낸다. 가입한 이메일인지는 알려 주지 않는다(누가 가입했는지 알아내지 못하게).
export default function ForgotForm() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [sent, setSent] = useState(false);

  if (!configured) return <p>아직 로그인 서버에 연결하지 않았어요.</p>;

  if (sent)
    return (
      <div className="stackf">
        <p role="status">
          <b>{email.trim()}</b>(으)로 가입했다면 메일이 도착해요. 메일의 링크를 눌러 새 비밀번호를 정해 주세요.
        </p>
        <p className="small">메일이 안 보이면 스팸함도 확인해 주세요.</p>
        <Link className="btn" href="/login">
          로그인으로 돌아가기
        </Link>
      </div>
    );

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const bad = checkEmail(email);
    if (bad) return setMsg(bad);
    setBusy(true);
    setMsg("");
    const { error } = await supabase()!.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${location.origin}/login/reset`,
    });
    setBusy(false);
    if (error) return setMsg(loginError(error.message));
    setSent(true);
  };

  return (
    <form className="stackf" onSubmit={submit} noValidate>
      <label>
        이메일
        <input className="field" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <p className="fmsg" role="alert">
        {msg}
      </p>
      <button className="btn main" disabled={busy}>
        {busy ? "보내는 중…" : "링크 받기"}
      </button>
      <Link className="more" href="/login">
        로그인으로 돌아가기
      </Link>
    </form>
  );
}
