"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { checkLogin, loginError } from "@/lib/reviewForm";
import { configured, supabase } from "@/lib/supabase";
import { useAuth } from "./AuthProvider";

// 사이트 안의 주소만 돌아갈 곳으로 받는다.
const safe = (v: string | null) => (v && v.startsWith("/") && !v.startsWith("//") ? v : "/area");

// 로그인과 가입. 비밀번호는 Supabase로 바로 보내고 우리 DB나 브라우저에 저장하지 않는다.
export default function LoginForm() {
  const { ready, userId, email: me } = useAuth();
  const next = safe(useSearchParams().get("next"));
  const router = useRouter();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [sent, setSent] = useState(false);

  if (!configured)
    return (
      <div className="stackf">
        <p>아직 로그인 서버에 연결하지 않았습니다. 지금은 예시 후기만 볼 수 있습니다.</p>
        <Link className="btn" href={next}>
          돌아가기
        </Link>
      </div>
    );
  if (!ready) return <p className="small">확인하는 중입니다.</p>;

  if (userId)
    return (
      <div className="stackf">
        <p>
          <b>{me}</b> 계정으로 로그인했습니다.
        </p>
        <div className="bar">
          <Link className="btn main" href={next}>
            계속 보기
          </Link>
          <button
            className="btn"
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              await supabase()!.auth.signOut();
              setBusy(false);
            }}
          >
            로그아웃
          </button>
        </div>
      </div>
    );

  if (sent)
    return (
      <div className="stackf">
        <p>
          <b>{email.trim()}</b>(으)로 확인 메일을 보냈습니다. 메일의 링크를 누른 뒤 이 화면에서 로그인해 주세요.
        </p>
        <button className="btn" type="button" onClick={() => { setSent(false); setMode("in"); setPassword(""); }}>
          로그인하러 가기
        </button>
      </div>
    );

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const bad = checkLogin(email, password);
    if (bad) return setMsg(bad);
    setBusy(true);
    setMsg("");
    const sb = supabase()!;
    const cred = { email: email.trim(), password };
    if (mode === "in") {
      const { error } = await sb.auth.signInWithPassword(cred);
      setBusy(false);
      if (error) return setMsg(loginError(error.message));
      router.replace(next);
    } else {
      const { data, error } = await sb.auth.signUp(cred);
      setBusy(false);
      if (error) return setMsg(loginError(error.message));
      if (data.session) router.replace(next);
      else setSent(true);
    }
  };

  return (
    <form className="stackf" onSubmit={submit} noValidate>
      <div className="bar" role="group" aria-label="로그인 또는 가입">
        <button className="chip" type="button" aria-pressed={mode === "in"} onClick={() => { setMode("in"); setMsg(""); }}>
          로그인
        </button>
        <button className="chip" type="button" aria-pressed={mode === "up"} onClick={() => { setMode("up"); setMsg(""); }}>
          처음이에요 (가입)
        </button>
      </div>
      <label>
        이메일
        <input className="field" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label>
        비밀번호 (8자 이상)
        <input
          className="field"
          type="password"
          autoComplete={mode === "in" ? "current-password" : "new-password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>
      {mode === "up" && (
        <p className="small">이메일은 로그인에만 쓰고 후기에는 보이지 않습니다. 가입하면 확인 메일이 한 번 갑니다.</p>
      )}
      <p className="fmsg" role="alert">
        {msg}
      </p>
      <button className="btn main" disabled={busy}>
        {busy ? "처리하는 중…" : mode === "in" ? "로그인" : "가입하기"}
      </button>
      {mode === "in" && (
        <Link className="more" href="/login/forgot">
          비밀번호를 잊으셨나요?
        </Link>
      )}
    </form>
  );
}
