import Link from "next/link";
import ReviewCount from "@/components/ReviewCount";
import { Suspense } from "react";
import SeatScreen from "@/components/SeatScreen";
import TopNav from "@/components/TopNav";
import { spotsFor } from "@/lib/bestSpotData";
import { KINDS, exampleReviews, findHall } from "@/lib/layouts";
import { priceFor } from "@/lib/priceData";
import { THEATERS, knownGu, knownZone } from "@/lib/theaters";

type Params = Pick<PageProps<"/seat">, "searchParams">;

const url = (path: string, q: Record<string, string>) => {
  const s = new URLSearchParams(Object.entries(q).filter(([, v]) => v)).toString();
  return s ? `${path}?${s}` : path;
};

// 상영관·좌석 화면: 상영관을 고르면 바로 아래에 좌석이 나온다. 시안의 화면을 옮겼다.
export default function Seat({ searchParams }: Params) {
  return (
    <Suspense fallback={<Message title="불러오는 중입니다" />}>
      <Screen searchParams={searchParams} />
    </Suspense>
  );
}

function Message({ title, lost }: { title: string; lost?: boolean }) {
  return (
    <>
      <TopNav step="seat" back="/brand" />
      <main className="band">
        <div className="in todo">
          <h2>{title}</h2>
          {lost && (
            <>
              <p className="small">주소가 바뀌었거나 없는 상영관입니다. 지역부터 다시 골라 주세요.</p>
              <Link className="btn main" href="/area">
                지역 고르기
              </Link>
            </>
          )}
        </div>
      </main>
    </>
  );
}

async function Screen({ searchParams }: Params) {
  const q = await searchParams;
  const found = findHall(q.hall);
  if (!found) return <Message title="상영관을 찾지 못했습니다" lost />;
  const { theater, hall } = found;
  const brand = THEATERS.find((t) => t.id === theater.id)?.brand || "";
  const zone = knownZone(q.area);
  const gu = knownGu(q.gu, zone); // 지도에서 고른 구. 지역으로 돌아갈 때 쓴다
  const areaHref = url("/area", { area: zone, gu });
  const brandHref = url("/brand", { area: zone, brand });
  return (
    <>
      <TopNav step="seat" back={brandHref} areaHref={areaHref} brandHref={brandHref} />
      <main className="band">
        <div className="in">
          <h2>{theater.name}</h2>
          <p className="small" style={{ marginBottom: 16 }}>
            {/* 자료의 끝에 붙은 전체 좌석 수는 보여 주지 않는다. 상영관 버튼에 좌석 수가 따로 있다 */}
            {theater.addr.replace(/, 모두 [\d,]+석$/, "")}
          </p>
        </div>
        <SeatScreen key={hall.id} theaterName={theater.name} hall={hall} examples={exampleReviews(hall.id)} kinds={KINDS} priceInfo={priceFor(theater.id, hall)} spots={spotsFor(hall.id)} spotsOn={q.spots === "1"}>
          <div className="bar" role="group" aria-label="상영관">
            {theater.halls.map((h) => (
              <Link
                className="chip"
                key={h.id}
                href={url("/seat", { hall: h.id, area: zone, gu })}
                aria-current={h.id === hall.id ? "true" : undefined}
                scroll={false}
                replace
              >
                {h.name} · {h.total}석
                <ReviewCount halls={[h.id]} />
              </Link>
            ))}
          </div>
        </SeatScreen>
      </main>
    </>
  );
}
