import Link from "next/link";
import { Logo } from "@/app/Wordmark";
import ResetForm from "@/components/ResetForm";

// 새 비밀번호 정하기: 메일의 링크를 누르면 여기로 온다.
export default function Reset() {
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
          <h2>새 비밀번호 정하기</h2>
          <p className="small lead">앞으로 로그인할 때 쓸 비밀번호를 적어 주세요.</p>
          <ResetForm />
        </div>
      </main>
    </>
  );
}
