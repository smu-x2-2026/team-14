// 브랜드·영화관 화면에 보여 줄 것을 정한다. 화면과 나눠 둔 계산 로직이다.
export type BrandTheater = { id: string; brand: string; short: string; gu: string; zone: string; firstHall: string };
export type BrandInfo = { id: string; name: string; note: string };

export type BrandView = {
  count: number; // 고른 지역의 영화관 수
  brands: { id: string; name: string; count: number; picked: boolean }[];
  picked: string; // 고른 브랜드 id. 없으면 빈 글자
  note: string; // 브랜드 아래 안내 글
  theaters: BrandTheater[]; // 고른 브랜드의 영화관
};

export function brandView(all: BrandTheater[], brands: BrandInfo[], zone: string, brand: string): BrandView {
  const here = zone ? all.filter((t) => t.zone === zone) : all;
  const counts = brands.map((b) => here.filter((t) => t.brand === b.id).length);
  const open = brands.filter((_, i) => counts[i] > 0);
  // 고른 브랜드가 이 지역에 없으면 고르지 않은 것으로 본다. 브랜드가 하나뿐이면 그것을 고른다.
  let picked = open.some((b) => b.id === brand) ? brand : "";
  if (!picked && open.length === 1) picked = open[0].id;
  const info = brands.find((b) => b.id === picked);
  const note = info
    ? zone
      ? `${info.name} 영화관을 눌러 주세요.`
      : info.note
    : "브랜드를 누르면 영화관이 나옵니다.";
  return {
    count: here.length,
    brands: brands.map((b, i) => ({ id: b.id, name: b.name, count: counts[i], picked: b.id === picked })),
    picked,
    note,
    theaters: picked ? here.filter((t) => t.brand === picked) : [],
  };
}
