import Link from "next/link";
import { Suspense } from "react";
import RecentHalls from "@/components/RecentHalls";
import TheaterSearch from "@/components/TheaterSearch";
import TopNav from "@/components/TopNav";
import { THEATERS, ZONES, inZone, knownZone } from "@/lib/theaters";

type Params = Pick<PageProps<"/area">, "searchParams">;
type AreaItem = { zone: string; title: string; sub: string };

// 지역 화면: 이름으로 찾거나 권역을 고른다. 시안의 지역 화면을 옮겼다.
// 갈 곳을 아는 사람이 많다고 보고 검색을 맨 위에 크게 두었다(2026-12-29).
export default function Area({ searchParams }: Params) {
  const areas = [
    { zone: "", title: "서울 전체", sub: "모든 지역의 영화관" },
    ...ZONES.map((z) => ({ zone: z.name, title: z.name, sub: z.gus.join(", ") })),
  ];
  // 검색에 필요한 값만 화면으로 보낸다.
  const forSearch = THEATERS.map(({ name, gu, keywords, halls }) => ({ name, gu, keywords, halls }));
  return (
    <>
      <TopNav step="area" back="/" />
      <main className="band">
        <div className="in">
          <h2>어느 영화관으로 가세요?</h2>
          <p className="small lead">갈 곳을 정했다면 이름으로 바로 찾아보세요. 아직 못 정했다면 아래에서 지역을 골라도 됩니다.</p>
          <div className="do">
            <TheaterSearch theaters={forSearch} />
          </div>
          <RecentHalls />
          <h3 className="sec">지역으로 고르기</h3>
          <Suspense fallback={<AreaList areas={areas} />}>
            <Picked areas={areas} searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
    </>
  );
}

// 권역 목록. picked는 브랜드 화면에서 돌아왔을 때 골랐던 권역(없으면 undefined).
function AreaList({ areas, picked }: { areas: AreaItem[]; picked?: string }) {
  return (
    <ul className="areas">
      {areas.map((a) => (
        <li key={a.title}>
          <Link
            className="chip"
            href={a.zone ? `/brand?area=${encodeURIComponent(a.zone)}` : "/brand"}
            aria-current={picked === a.zone ? "true" : undefined}
          >
            <b>{a.title}</b>
            <span>{inZone(THEATERS, a.zone).length}곳</span>
            <span className="gus">{a.sub}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

// 주소에 골랐던 권역이 있으면 그 버튼을 표시한다.
async function Picked({ areas, searchParams }: { areas: AreaItem[] } & Params) {
  const { area } = await searchParams;
  const zone = knownZone(area);
  return <AreaList areas={areas} picked={zone || undefined} />;
}
