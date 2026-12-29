import Link from "next/link";
import { Logo } from "@/app/Wordmark";
import ForgotForm from "@/components/ForgotForm";

// 비밀번호 찾기: 이메일을 적으면 새 비밀번호를 정하는 링크를 보낸다.
export default function Forgot() {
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
          <h2>비밀번호 찾기</h2>
          <p className="small lead">가입한 이메일을 적으면 새 비밀번호를 정하는 링크를 보내 드려요.</p>
          <ForgotForm />
        </div>
      </main>
    </>
  );
}
