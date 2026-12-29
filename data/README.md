# 데이터

| 파일 | 내용 | 출처와 확인한 날짜 |
| --- | --- | --- |
| `built-in-layouts.json` | 서울필름뷰 시안에 들어 있는 전체 좌석 배치. 영화관 76곳, 상영관 505개 | 아래 네 자료를 합친 것 |
| `built-in-example-reviews.json` | 화면에 나오는 **예시** 후기. 실제 후기 아님 | 직접 지어냄 |
| `theater-index.json` | 영화관 76곳의 이름, 브랜드, 자치구, 권역, 검색어, 상영관 이름과 좌석 수. Next.js 화면이 읽는다 | 시안(`prototype/seoul-film-view/index.html`)에서 2026-12-28에 꺼냄. 좌석 수는 `built-in-layouts.json`과 같은지 확인함. 자치구 출처는 `prototype/README.md` |
| `brands.json` | 브랜드 4개의 이름과 안내 글 | 시안에서 2026-12-28에 꺼냄 |
| `seat-kinds.json` | 좌석 종류 글자와 이름(예: R은 리클라이너석) | 시안에서 2026-12-28에 꺼냄 |
| `review-tags.json` | 후기에서 고르는 "해당하는 점" 5개 | 시안에서 2026-12-28에 꺼냄 |
| `photo-rules.json` | 사진 장 수(3), 크기(5MB), 종류, 저장소 이름. `db/schema.sql`과 같아야 한다 | 2026-12-28에 정함 |
| `report-reasons.json` | 신고 까닭 4가지. `db/schema.sql`의 reason 값과 같아야 한다 | 2026-12-28에 정함 |
| `zones.json` | 권역 5개와 각 권역의 자치구 | 시안에서 2026-12-28에 꺼냄. 권역 구분의 출처는 미확인 |
| `cgv-prices.json` | CGV 서울 28곳의 관람가격. 지점별 가격 종류 165개(일반 2D·3D, 특별관, 특별석)의 요일·시간대별 일반과 청소년 가격. 좌석 화면의 가격 칸이 읽는다. 가격 종류를 상영관에 맞추는 규칙은 `lib/prices.ts`에 있고, CGV 상영관 200개 중 197개에 가격이 나온다(3개는 미확인) | cgv.co.kr의 CGV 찾기 > 지점 > 관람가격, 2026-12-29. 사이트 값과 개수(938개), 합계가 같은지 확인함 |
| `megabox-prices.json` | 메가박스 서울 15곳의 관람료. 지점별 가격 종류 74개(일반 2D·3D, 특별관, 특별석)의 요일·시간대별 일반과 청소년 가격. 좌석 화면의 가격 칸이 읽는다. 상영관에 맞추는 규칙은 `lib/prices.ts`에 있고, 메가박스 상영관 115개 모두에 가격이 나온다. 예매 화면과 대조한 내용은 파일의 notes에 있다 | megabox.co.kr의 극장 > 지점 > 관람료에서 2026-12-29에 확인 |
| `lotte-prices.json` | 롯데시네마 서울 22곳의 관람요금(성인, 청소년). 관 종류와 좌석 종류별, 조조와 일반, 주중과 주말. 예매 화면에서 본 금액은 지점마다 `checks`에 있다. 좌석 화면의 가격 칸이 읽는다. 상영관에 맞추는 규칙은 `lib/prices.ts`에 있고, 롯데시네마 상영관 169개 모두에 가격이 나온다 | lottecinema.co.kr 영화관 > 지점 > 요금안내, 2026-12-29 확인 |
| `sources/cgv-seoul-seats.json` | CGV 28곳, 상영관 200개의 좌석 원본 자료 | cgv.co.kr, 2026-12-28 |
| `sources/lottecinema_seoul_seats_full.json` | 롯데시네마 22곳, 상영관 169개의 좌석 원본 자료 | lottecinema.co.kr, 2026-12-28 |
| `../prototype/megabox-seatmap/data.json` | 메가박스 15곳, 상영관 115개 | 메가박스 예매 화면, 2026-12-23과 2026-12-28 |
| `../prototype/indie-seatmap/data.json` | 독립영화관 11곳, 상영관 21개 | 디트릭스와 무비이 예매 화면, 2026-12-28 |
| `db-export/reviews.json` | 게시본에 저장된 후기 1건. 사진 파일은 들어 있지 않음 | 2026-12-28 14:53 기준 |
| `db-export/layouts.json` | 게시본에 저장된 배치 수정 0건 | 2026-12-28 14:53 기준 |

- 공식 자료가 아니며, 실제 간격이나 단차는 나타내지 않습니다.
- CGV 자료에는 휠체어석과 출입구 표시가 없습니다.
- `prompts.md` 1단계의 `data/theaters.json`은 아직 만들지 않았습니다.
