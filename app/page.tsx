import Image from "next/image";
import Link from "next/link";
import LandingPreview from "@/components/LandingPreview";
import { SPOT_HALLS } from "@/lib/bestSpotData";
import { exampleReviews, findHall } from "@/lib/layouts";
import Wordmark from "./Wordmark";

// 미리 보기에 쓰는 상영관. 예시 후기가 들어 있는 곳이어야 한다.
const PREVIEW_HALL = "cgv-1";

// 첫 화면: 소개와 시작하기. 맨 위는 시안의 첫 화면 그대로이고, 아래로 서비스 소개, 미리 보기, 쓰는 방법이 이어진다.
export default function Home() {
  const found = findHall(PREVIEW_HALL);
  return (
    <>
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
          예매하기 전에
          <br />
          내 자리 시야를 확인해 보세요
        </p>
        <Link className="btn main begin" href="/area">
          시작하기
        </Link>
        <a className="more" href="#about">
          어떤 서비스인지 보기
        </a>
      </header>

      <main className="land">
        <section className="band" id="about">
          <div className="in">
            <h2>어떤 서비스인가요?</h2>
            <p className="small lead">
              서울필름뷰는 서울 영화관의 좌석별 시야 후기를 모아 보는 곳입니다. 처음 가는 영화관에서도 어느 자리가 잘 보이는지
              예매하기 전에 확인할 수 있어요.
            </p>
            <ul className="feats">
              <li>
                <b>좌석도에서 바로 고르기</b>
                <span>상영관의 좌석 배치를 그대로 보여 드려요. 궁금한 자리를 누르기만 하면 됩니다.</span>
              </li>
              <li>
                <b>세 가지 점수로 보기</b>
                <span>시야, 음향, 편안함을 5점 만점으로 보여 드려요. 좌석도의 색만 봐도 좋은 자리를 알 수 있어요.</span>
              </li>
              <li>
                <b>내 후기 남기기</b>
                <span>다녀온 자리의 후기와 그 좌석에서 본 시야 사진을 남겨, 다음 사람이 자리를 고를 때 도울 수 있어요.</span>
              </li>
            </ul>
          </div>
        </section>

        <section className="band" id="best">
          <div className="in">
            <h2>특별관 명당자리</h2>
            <p className="small lead">상영관을 누르면 좌석도에 명당자리가 표시돼요.</p>
            <ul className="best">
              {SPOT_HALLS.map((h) => (
                <li key={h.hallId}>
                  <Link href={`/seat?hall=${h.hallId}&spots=1`}>
                    <span>{h.kind}</span>
                    <b>{h.theater}</b>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="band" id="preview">
          <div className="in">
            <h2>
              미리 보기 <span className="ex">예시</span>
            </h2>
            <p className="small lead">
              아래는 보여 드리려고 지어낸 예시 후기입니다. 색이 칠해진 자리를 눌러 보세요.
            </p>
            {found ? (
              <LandingPreview
                where={`${found.theater.name} ${found.hall.name}`}
                map={found.hall.map}
                reviews={exampleReviews(found.hall.id)}
              />
            ) : (
              <p className="small">미리 보기 자료를 불러오지 못했습니다.</p>
            )}
          </div>
        </section>

        <section className="band" id="how">
          <div className="in">
            <h2>이렇게 써요</h2>
            <p className="small lead">세 번만 고르면 됩니다. 후기를 보는 데는 가입이 필요 없어요.</p>
            <ol className="feats how">
              <li>
                <b>지역 고르기</b>
                <span>갈 지역을 누르거나, 영화관 이름으로 바로 찾아요.</span>
              </li>
              <li>
                <b>영화관 고르기</b>
                <span>브랜드를 고른 뒤 가려는 영화관을 눌러요.</span>
              </li>
              <li>
                <b>좌석 눌러 후기 보기</b>
                <span>상영관을 고르고 좌석을 누르면 그 자리의 점수와 후기가 나와요.</span>
              </li>
            </ol>
            <p className="small note">후기를 남기려면 로그인이 필요해요. 이메일은 로그인에만 쓰고 후기에는 보이지 않습니다.</p>
            <p className="end">
              <Link className="btn main begin" href="/area">
                시작하기
              </Link>
              <a className="more" href="#top">
                뒤로 가기
              </a>
            </p>
          </div>
        </section>
      </main>
    </>
  );
}
