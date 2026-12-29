import Link from "next/link";
import { Logo } from "@/app/Wordmark";
import AuthLink from "@/components/AuthLink";
import MyScreen from "@/components/MyScreen";
import { THEATERS } from "@/lib/theaters";

export const metadata = { title: "마이페이지 | 서울필름뷰" };

// 마이페이지: 내 계정과 내가 찜한 자리. 상영관 이름만 추려서 넘기고, 찜 목록은 브라우저에서 로그인한 사람 것만 읽는다.
export default function MyPage() {
  const halls = THEATERS.flatMap((t) => t.halls.map((h) => ({ id: h.id, theater: t.name, name: h.name })));
  return (
    <>
      <nav className="top" aria-label="페이지 이동">
        <div className="in">
          <Link className="logo" href="/" aria-label="Seoul Film View, 첫 페이지로">
            <Logo />
          </Link>
          <div className="navbtns">
            <AuthLink />
            <Link className="btn back" href="/area">
              영화관 고르기
            </Link>
          </div>
        </div>
      </nav>
      <main className="band">
        <div className="in">
          <h2>마이페이지</h2>
          <MyScreen halls={halls} />
        </div>
      </main>
    </>
  );
}
