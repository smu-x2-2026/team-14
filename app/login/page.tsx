import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/app/Wordmark";
import LoginForm from "@/components/LoginForm";

// 로그인 화면: 이메일과 비밀번호로 로그인하거나 가입한다.
export default function Login() {
  return (
    <>
      <nav className="top" aria-label="페이지 이동">
        <div className="in">
          <Link className="logo" href="/" aria-label="Seoul Film View, 첫 페이지로">
            <Logo />
          </Link>
        </div>
      </nav>
      <main className="band">
        <div className="in narrow">
          <h2>로그인</h2>
          <p className="small lead">후기를 쓰고, 내가 쓴 후기를 고치거나 지우려면 로그인이 필요합니다.</p>
          <Suspense fallback={<p className="small">확인하는 중입니다.</p>}>
            <LoginForm />
          </Suspense>
        </div>
      </main>
    </>
  );
}
