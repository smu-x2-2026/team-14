import ReviewCount from "@/components/ReviewCount";
import Link from "next/link";
import { Suspense } from "react";
import BrandIcon from "@/components/BrandIcon";
import TopNav from "@/components/TopNav";
import { brandView } from "@/lib/brandView";
import { BRANDS, THEATERS, knownBrand, knownZone } from "@/lib/theaters";

type Params = Pick<PageProps<"/brand">, "searchParams">;

// 주소를 만든다. 빈 값은 넣지 않는다.
const url = (path: string, q: Record<string, string>) => {
  const s = new URLSearchParams(Object.entries(q).filter(([, v]) => v)).toString();
  return s ? `${path}?${s}` : path;
};

// 브랜드·영화관 화면: 브랜드를 고르면 그 지역의 영화관이 나온다. 시안의 화면을 옮겼다.
export default function Brand({ searchParams }: Params) {
  return (
    <Suspense fallback={<Loading />}>
      <Screen searchParams={searchParams} />
    </Suspense>
  );
}

function Loading() {
  return (
    <>
      <TopNav step="brand" back="/area" />
      <main className="band">
        <div className="in">
          <h2>어떤 영화관으로 가세요?</h2>
          <p className="small lead">불러오는 중입니다.</p>
        </div>
      </main>
    </>
  );
}

async function Screen({ searchParams }: Params) {
  const q = await searchParams;
  const zone = knownZone(q.area);
  const all = THEATERS.map(({ id, brand, short, gu, zone, halls }) => ({ id, brand, short, gu, zone, firstHall: halls[0].id }));
  const v = brandView(all, BRANDS, zone, knownBrand(q.brand));
  const hallIds = new Map(THEATERS.map((t) => [t.id, t.halls.map((h) => h.id)])); // 영화관별 후기 개수를 셀 때 쓴다
  const areaHref = url("/area", { area: zone });
  return (
    <>
      <TopNav step="brand" back={areaHref} areaHref={areaHref} />
      <main className="band">
        <div className="in">
          <h2>어떤 영화관으로 가세요?</h2>
          <p className="small lead">
            {zone || "서울 전체"} · 영화관 {v.count}곳
          </p>
          <div className="cats" role="group" aria-label="영화관 종류">
            {v.brands.map((b) => {
              const inside = (
                <>
                  <BrandIcon id={b.id} />
                  <span>
                    <b>{b.name}</b>
                    <span>{b.count ? `${b.count}곳` : "없음"}</span>
                  </span>
                </>
              );
              return b.count ? (
                <Link
                  key={b.id}
                  href={url("/brand", { area: zone, brand: b.id })}
                  aria-current={b.picked ? "true" : undefined}
                  scroll={false}
                >
                  {inside}
                </Link>
              ) : (
                <span key={b.id} className="off">
                  {inside}
                </span>
              );
            })}
          </div>
          <p className="small">{v.note}</p>
          <ul className="branch">
            {v.theaters.map((t) => (
              <li key={t.id}>
                <Link className="chip" href={url("/seat", { hall: t.firstHall, area: zone })}>
                  {t.short}
                  {zone && <small>{t.gu}</small>}
                  <ReviewCount halls={hallIds.get(t.id) ?? []} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </main>
    </>
  );
}
