# 시안 모음

지금까지 만든 시안입니다. 참고용이라 지우지 않습니다. 좌석 데이터와 출처는 [`data/`](../data/README.md)에 있습니다.

| 폴더 | 내용 |
| --- | --- |
| `seoul-film-view/` | 서울필름뷰. 서울 영화관 76곳, 상영관 505개의 좌석도와 좌석별 후기. 원본은 `index.html`과 `bear.webp`, `onefile.html`은 이미지까지 한 파일에 넣은 사본 |
| `indie-seatmap/` | 서울 독립영화관 11곳, 상영관 21개의 좌석 배치도 |
| `megabox-seatmap/` | 서울 메가박스 15곳, 상영관 115개의 좌석 배치도 |

서울필름뷰 게시본: https://claude.ai/artifact/CcNbhRBL6fVXVESxebdcWt

## 열어 보기

- 서울필름뷰는 `seoul-film-view/onefile.html`을 더블클릭하면 열립니다. 화면, 검색, 좌석도는 볼 수 있지만 후기는 저장되지 않습니다.
- 좌석 배치도 두 개는 같은 폴더의 `data.json`을 불러오므로 더블클릭하면 배치가 안 나올 수 있습니다. `prototype` 폴더에서 `python -m http.server 8000`을 실행하고 `http://localhost:8000/indie-seatmap/` 또는 `http://localhost:8000/megabox-seatmap/`을 엽니다.

## 고칠 때

- 수정은 `seoul-film-view/index.html`에 합니다. `onefile.html`은 자동으로 바뀌지 않습니다.
- 좌석 배치는 `index.html` 안에 들어 있습니다.
- 자치구는 54곳만 확인했습니다. 나머지 22곳은 화면에 '구 미확인'으로 나옵니다.

## Claude에서 새로 게시할 때

- `index.html`과 `bear.webp`를 같은 위치에 두고 게시합니다.
- 데이터베이스(`db`)와 사진 업로드(`assets`, upload: interact) 기능을 선언해야 후기와 사진이 저장됩니다. 계약 버전은 0.2.111, 접근 규칙은 기본값입니다.
- 데이터베이스 컬렉션 이름은 `reviews`와 `layouts`입니다.
