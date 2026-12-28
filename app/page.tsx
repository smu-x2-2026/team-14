import Image from "next/image";
import Link from "next/link";
import Wordmark from "./Wordmark";

// 첫 화면: 소개와 시작하기. 시안의 첫 화면을 그대로 옮겼다.
export default function Home() {
  return (
    <header className="hero">
      <div className="stage">
        <Image
          className="eye"
          src="/bear.webp"
          width={1376}
          height={1436}
          priority
          alt="팝콘 통을 움켜쥐고 입을 크게 벌려 팝콘을 먹는 곰"
        />
        <h1 lang="en">
          <Link href="/area" aria-label="Seoul Film View, 시작하기">
            <Wordmark />
          </Link>
        </h1>
      </div>
      <p className="say">
        예매하기 전에,
        <br />
        그 자리에서 어떻게 보이는지 확인하세요.
      </p>
      <Link className="btn main begin" href="/area">
        시작하기
      </Link>
    </header>
  );
}
