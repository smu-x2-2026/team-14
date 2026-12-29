import { Suspense } from "react";
import AreaMap from "@/components/AreaMap";
import RecentHalls from "@/components/RecentHalls";
import TheaterSearch from "@/components/TheaterSearch";
import TopNav from "@/components/TopNav";
import type { MapTheater } from "@/lib/areaMap";
import { THEATERS, knownZone } from "@/lib/theaters";

type Params = Pick<PageProps<"/area">, "searchParams">;

// 지역 화면: 이름으로 찾거나 지도에서 권역을 고른다.
// 갈 곳을 아는 사람이 많다고 보고 검색과 최근 본 상영관을 맨 위에 두었다(2026-12-29).
export default function Area({ searchParams }: Params) {
  // 화면에 필요한 값만 보낸다.
  const forSearch = THEATERS.map(({ name, gu, keywords, halls }) => ({ name, gu, keywords, halls }));
  const forMap = THEATERS.map(({ id, name, gu, zone, halls }) => ({ id, name, gu, zone, firstHall: halls[0].id }));
  return (
    <>
      <TopNav step="area" back="/" />
      <main className="band">
        <div className="in">
          <h2>어느 영화관으로 가세요?</h2>
          <p className="small lead">
            갈 곳을 정했다면 이름으로 바로 찾아보세요. 아직 못 정했다면 아래 지도에서 지역을 누르면 그곳의 영화관이 나와요.
          </p>
          <div className="do">
            <TheaterSearch theaters={forSearch} />
          </div>
          <RecentHalls />
          <h3 className="sec">지역으로 고르기</h3>
          <Suspense fallback={<AreaMap theaters={forMap} picked={null} />}>
            <Picked theaters={forMap} searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
    </>
  );
}

// 주소에 골랐던 권역이 있으면 그 권역을 고른 채로 보여 준다. 모르는 값이면 아무것도 고르지 않은 상태.
async function Picked({ theaters, searchParams }: { theaters: MapTheater[] } & Params) {
  const { area } = await searchParams;
  const picked = knownZone(area) || null;
  return <AreaMap key={picked ?? "none"} theaters={theaters} picked={picked} />;
}
