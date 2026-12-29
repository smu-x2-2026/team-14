# 서울필름뷰 특별관 명당 조사 자료

- 조사일: 2026-12-28 ~ 2026-12-29
- 반영: 11곳 중 근거가 약한 2곳(상암 돌비, 월드타워 수퍼플렉스)을 뺀 9곳을 서비스에 넣었다. 정한 내용은 `best-spots.md`, 앱이 읽는 자료는 `data/best-spots.json`이다. 아래의 권하는 표시 방식과 실제 화면은 다르다
- 용도: 서울필름뷰 웹 서비스의 "특별관 명당 추천" 기능에 넣을 자료
- 대상: 서울의 특별관 11곳 (IMAX 5, 돌비시네마 2, SCREENX 2, 4DX 1, 수퍼플렉스 1)

## 근거 등급 (4단계)

| 등급 | 뜻 | 해당 |
|---|---|---|
| `official` 제작·운영 측 안내 | 만든 쪽이 좌석을 직접 지목함 | 용산 4DX |
| `agree` 기준과 후기 일치 | 업계 기준과 관람 후기가 같은 구역을 가리킴 | 용산·영등포·천호·왕십리 IMAX, 용산·영등포 SCREENX |
| `reviews` 후기 기준 | 일반 기준과 다르지만 후기가 서로 일치함 | 코엑스 돌비, 압구정 IMAX |
| `weak` 참고 | 후기가 갈리거나 출처가 1곳뿐임 | 월드타워 수퍼플렉스, 상암 돌비 |

사본 페이지에는 현재 예전 표기("후기 여러 건 일치", "의견 갈림", "참고", "출처 1곳", "극장 측 안내")가 들어 있다. 이 4단계로 바꾸는 것을 권한다.

## 공신력 있는 자료에서 나온 원칙

상영관을 특정하지 않은 일반 원칙이다. 조사하지 않은 상영관의 "일반 추천 구역"을 계산할 때 쓸 수 있다.

| 원칙 | 누가 | 출처 |
|---|---|---|
| IMAX는 정가운데에서 1~2열 뒤가 가장 쾌적함 | CGV 관계자 | https://www.salgoonews.com/news/articleView.html?idxno=20623 |
| IMAX 1.43:1 영화는 중앙선 바로 뒤쪽 가운데를 선호 | 크리스토퍼 놀란 감독 (2023년 AP 인터뷰, 헤럴드경제 인용) | https://www.heraldk.com/article/2026081519190415285 |
| IMAX는 소리 면에서 구석을 빼면 어느 자리든 좋음 | 브라이언 보닉 전 IMAX 최고기술책임자 (헤럴드경제 인용) | 위와 같음 |
| 롯데시네마의 '스위트 스팟' 구역은 스크린에서 뒤 벽까지 거리의 3분의 2 지점 | 롯데시네마 측 (2019년 기사) | https://cf.shealth.life/lpoint/contents/190510/03/index.html |
| 영화 소리는 뒤쪽 3분의 1 지점 가운데 자리를 기준으로 맞춤 | CJ 뉴스룸 영상 출연자가 믹싱 기사에게 들은 설명 | https://cjnews.cj.net (라이프 사피엔스, "영화의 재미가 달라지는 명당이 있다") |
| 스크린에서 3분의 2 지점이 명당이고 음향을 맞추는 기준점 | 영사기사 (2004년 MBC 뉴스) | https://imnews.imbc.com/replay/2004/nwdesk/article/1957911_30775.html |
| 가장 먼 좌석에서도 가로 시야각 36도 | THX 권고 | https://www.thx.com/?p=3297 |
| 가로 시야각은 30도 이상, 올려다보는 각도는 35도 이하 | SMPTE 기준 | https://cinemaview.in/en/blog/smpte-viewing-standards |
| IMAX는 D~H열 가운데가 좋고, 처음이면 G~K열 | IT동아 기사 (CGV 기준) | https://gall.dcinside.com/board/view/?id=itdonga&no=7454 |
| SCREENX는 뒤쪽 가운데, 앞쪽 1~2열은 피함 | IT동아, 헤럴드경제 | 위 두 기사 |
| 4DX는 뒤쪽 가운데 열 | IT동아 | 위와 같음 |
| 선호 좌석은 개인 취향에 따른 주관적 영역 | CGV 관계자 (IT동아) | 위와 같음 |

### 종류별 요약

- **IMAX**: 가운데에서 약간 뒤쪽 열. 소리는 어디든 괜찮으니 화면 기준으로 고른다.
- **돌비시네마**: 가운데 열의 정중앙. 소리를 기준으로 고르는 사람이 많다.
- **SCREENX**: 뒤쪽 열 가운데. 양옆 화면까지 보려면 뒤로 가야 한다.
- **4DX**: 움직임이 강한 구역이 따로 있다.
- **예외가 있다**: 압구정 IMAX는 앞자리, 코엑스 돌비는 일반 기준보다 앞쪽이 명당이다. 특별관은 계산만으로 추천하면 틀릴 수 있다.

## 상영관별 자료

`zones`의 첫 번째가 기본으로 보여 줄 구역이다. `rows`는 열 이름, `seats`는 좌석 번호 범위(시작, 끝)다. `ruleSays`는 위 원칙을 그 상영관의 열 수에 대입해 조사자가 계산한 값이며 출처에 직접 나온 내용이 아니다.

```json
[
  {
    "hallId": "cgv-0013-003",
    "theater": "CGV 용산아이파크몰",
    "hall": "4DX관",
    "kind": "4DX",
    "grade": "official",
    "ruleSays": "제작 측이 좌석을 직접 지목함",
    "zones": [
      {"taste": "움직임을 강하게", "title": "E~I열 5~12번", "rows": ["E","F","G","H","I"], "seats": [[5,12]],
       "why": "의자 움직임이 더 큰 프라임 구역입니다. 4DX 프로듀서는 H열 6번과 G열 8번을 꼽았습니다."},
      {"taste": "처음이라면", "title": "F열 양옆", "rows": ["F"], "seats": [[1,4],[13,16]],
       "why": "프라임 구역 전에 일반 4DX 좌석을 먼저 경험해 보라는 안내입니다."}
    ],
    "memo": "프로듀서 발언은 2017년 기사입니다. 서울필름뷰 좌석도에서 E~I열 5~12번은 PRIME석 40석과 정확히 일치합니다.",
    "sources": [
      {"title": "4DX 프로듀서가 뽑은 명당 자리 · 아주경제 (2017)", "url": "https://www.ajunews.com/view/20171025144446907"},
      {"title": "용산 4DX 명당 · 에스콰이어 (2026)", "url": "https://www.esquirekorea.co.kr/article/1907815"}
    ]
  },
  {
    "hallId": "cgv-0013-018",
    "theater": "CGV 용산아이파크몰",
    "hall": "IMAX관",
    "kind": "IMAX",
    "grade": "agree",
    "ruleSays": "16열(A~P). 가운데 H~I열에서 1~2열 뒤 = I~K열",
    "zones": [
      {"taste": "균형 있게", "title": "J~K열 가운데", "rows": ["J","K"], "seats": [[19,26]],
       "why": "처음 보는 사람에게 가장 많이 추천되는 구역입니다. 화면이 한눈에 들어옵니다."},
      {"taste": "화면을 크게", "title": "H~I열 가운데", "rows": ["H","I"], "seats": [[19,26]],
       "why": "화면이 시야를 꽉 채웁니다. 몰입을 원하는 사람이 고르는 구역입니다."},
      {"taste": "눈이 편하게", "title": "L~N열 가운데", "rows": ["L","M","N"], "seats": [[19,26]],
       "why": "조금 떨어져서 편하게 볼 수 있는 구역입니다."}
    ],
    "memo": "",
    "sources": [
      {"title": "용산 아이맥스 좌석 구간별 추천", "url": "https://jab-guyver.co.kr/7341"},
      {"title": "용산 아맥 명당 추천 · 익스트림무비", "url": "https://extmovie.com/movietalk/21867842"},
      {"title": "용산 아이맥스 G열 시야 후기", "url": "https://www.trvlogue.com/ko/yongsan-imax-toystory5-review"}
    ]
  },
  {
    "hallId": "cgv-0059-017",
    "theater": "CGV 영등포타임스퀘어",
    "hall": "IMAX관",
    "kind": "IMAX",
    "grade": "agree",
    "ruleSays": "15열(A~O). 가운데 H열에서 1~2열 뒤 = I~J열. 후기와 한 열 차이",
    "zones": [
      {"taste": "균형 있게", "title": "H~I열 가운데", "rows": ["H","I"], "seats": [[10,18]],
       "why": "스크린이 위쪽에 달려 있어서, 조금 뒤에서 봐야 고개를 들지 않고 화면 전체가 들어옵니다."},
      {"taste": "화면을 크게", "title": "G열 가운데", "rows": ["G"], "seats": [[10,18]],
       "why": "화면이 시야를 꽉 채웁니다. 그 앞 F열부터는 목이 아프다는 후기가 있습니다."},
      {"taste": "눈이 편하게", "title": "J열 가운데", "rows": ["J"], "seats": [[10,18]],
       "why": "눈이 가장 편했다는 후기가 있습니다. 화면이 작게 느껴진다는 의견도 있습니다."}
    ],
    "memo": "",
    "sources": [
      {"title": "영등포 아이맥스관 관람 후기 · 디시인사이드", "url": "https://gall.dcinside.com/mgallery/board/view/?id=commercial_movie&no=878651"},
      {"title": "영등포 아이맥스 자리 · 무코", "url": "https://muko.kr/movietalk/6145834"},
      {"title": "좌석 위치별 시야 가이드 · 에펨코리아", "url": "https://www.fmkorea.com/6515820262"}
    ]
  },
  {
    "hallId": "cgv-0199-006",
    "theater": "CGV 천호",
    "hall": "IMAX관",
    "kind": "IMAX",
    "grade": "agree",
    "ruleSays": "11열(A~K). 가운데 F열에서 1~2열 뒤 = G~H열",
    "zones": [
      {"taste": "균형 있게", "title": "H~I열 가운데", "rows": ["H","I"], "seats": [[15,21]],
       "why": "거리와 높이가 균형 잡힌 구역입니다. 정가운데는 18번입니다."},
      {"taste": "화면을 크게", "title": "G열 가운데", "rows": ["G"], "seats": [[15,21]],
       "why": "화면이 더 크게 보입니다. 키가 작은 사람에게 G열을 권하는 후기가 있습니다."}
    ],
    "memo": "2025년에 장비가 바뀌었지만 의자 배치는 거의 그대로라는 후기가 있습니다.",
    "sources": [
      {"title": "천호 아이맥스 명당 좌석 추천", "url": "https://www.krefair.com/4679"},
      {"title": "천아맥 명당은 어디일까요 · 무코", "url": "https://muko.kr/movietalk/17825841"}
    ]
  },
  {
    "hallId": "cgv-0074-009",
    "theater": "CGV 왕십리",
    "hall": "IMAX관",
    "kind": "IMAX",
    "grade": "agree",
    "ruleSays": "10열(A~J). 가운데 E~F열에서 1~2열 뒤 = G~H열",
    "zones": [
      {"taste": "균형 있게", "title": "G~H열 가운데", "rows": ["G","H"], "seats": [[11,22]],
       "why": "처음이라면 G열, 조금 뒤가 좋다면 H열이 추천됩니다."}
    ],
    "memo": "후기 중에는 2024년에 장비가 바뀌기 전 글이 섞여 있습니다. 기준과는 일치하지만 최근 후기로 다시 확인하면 좋습니다.",
    "sources": [
      {"title": "영화관 좌석 시야 · SEEN CINEMA", "url": "https://seencinema.plncd.com/ko/theaters"},
      {"title": "왕십리 아이맥스 명당자리 · DVDPrime (2013)", "url": "https://dvdprime.com/g2/bbs/board.php?bo_table=movie&wr_id=925162"}
    ]
  },
  {
    "hallId": "cgv-0040-001",
    "theater": "CGV 압구정",
    "hall": "IMAX관",
    "kind": "IMAX",
    "grade": "reviews",
    "ruleSays": "8열(A~H). 일반 기준으로는 E~F열이지만 후기는 앞쪽을 가리킴",
    "zones": [
      {"taste": "균형 있게", "title": "C~D열 가운데", "rows": ["C","D"], "seats": [[10,15]],
       "why": "화면 가운데와 눈높이가 맞는 열입니다."},
      {"taste": "화면을 크게", "title": "A~B열 가운데", "rows": ["A","B"], "seats": [[10,15]],
       "why": "스크린과 가까워 화면이 꽉 찹니다. B열이 가장 알맞았다는 후기가 있습니다."}
    ],
    "memo": "다른 IMAX와 반대로 앞자리가 명당입니다. 상영관 구조가 특이해서 뒤쪽 열은 내려다보게 됩니다.",
    "sources": [
      {"title": "CGV 압구정 IMAX관 리뷰 · 무코", "url": "https://muko.kr/movietalk/53433"},
      {"title": "압구정 IMAX 후기 · 익스트림무비", "url": "https://extmovie.com/movietalk/89425367"},
      {"title": "압구정 아이맥스 후기 및 좌석 추천 · 클리앙", "url": "https://www.clien.net/service/board/use/17502310"}
    ]
  },
  {
    "hallId": "mega-1351-01",
    "theater": "메가박스 코엑스",
    "hall": "돌비시네마",
    "kind": "돌비시네마",
    "grade": "reviews",
    "ruleSays": "18열(A~R). 3분의 2 지점은 L열 근처지만 후기는 더 앞인 G~I열을 가리킴",
    "zones": [
      {"taste": "균형 있게", "title": "G~I열 가운데", "rows": ["G","H","I"], "seats": [[11,14]],
       "why": "G열 12·13번이 화면과 눈높이가 맞는 자리이고, H·I열은 소리가 가장 잘 들린다고 합니다."},
      {"taste": "화면을 크게", "title": "D~F열 가운데", "rows": ["D","E","F"], "seats": [[11,14]],
       "why": "앞에서 크게 보는 걸 좋아하는 사람에게 추천되는 열입니다."},
      {"taste": "눈이 편하게", "title": "J열 가운데", "rows": ["J"], "seats": [[11,14]],
       "why": "조금 뒤에서 보고 싶을 때 추천됩니다. 이보다 뒤는 소리가 아쉽다는 의견이 있습니다."}
    ],
    "memo": "가운데 블록 9·10번은 상영 중에도 계단 불빛이 보인다는 후기가 있습니다.",
    "sources": [
      {"title": "코돌비 시선 일치 좌석 및 명당 · 익스트림무비", "url": "https://extmovie.com/movietalk/57753267"},
      {"title": "코돌비 명당 추천 글 · 무코", "url": "https://muko.kr/movietalk/2072438"},
      {"title": "코엑스 돌비시네마 명당 추천글 · 에펨코리아", "url": "https://www.fmkorea.com/4923851607"}
    ]
  },
  {
    "hallId": "mega-1211-02",
    "theater": "메가박스 상암월드컵경기장",
    "hall": "돌비 (DOLBY VISION+ATMOS)",
    "kind": "돌비시네마",
    "grade": "weak",
    "ruleSays": "15열(A~O). 3분의 2 지점 = J열. 후기와 일치하지만 후기가 1곳뿐",
    "zones": [
      {"taste": "균형 있게", "title": "J~K열 12~13번", "rows": ["J","K"], "seats": [[12,13]],
       "why": "화면이 휘어 있어 가운데 자리가 좋다는 의견입니다."}
    ],
    "memo": "근거가 된 후기는 한 건이고, 직접 앉아 본 자리가 아닌 추측이 섞여 있습니다.",
    "sources": [
      {"title": "메가박스 상암 돌비 애트모스 후기", "url": "https://www.starry-venue.com/2025/08/f1.html"}
    ]
  },
  {
    "hallId": "cgv-0013-004",
    "theater": "CGV 용산아이파크몰",
    "hall": "SCREENX관",
    "kind": "SCREENX",
    "grade": "agree",
    "ruleSays": "9열(A~I). 뒤쪽 가운데 = G~I열",
    "zones": [
      {"taste": "양옆 화면까지", "title": "G~H열 가운데", "rows": ["G","H"], "seats": [[8,14]],
       "why": "정면과 양옆, 천장 화면이 고르게 들어오는 구역입니다."},
      {"taste": "화면을 크게", "title": "F열 가운데", "rows": ["F"], "seats": [[8,14]],
       "why": "시야를 꽉 채우려면 F열이 낫다는 의견입니다. 양옆 화면은 조금 잘려 보입니다."}
    ],
    "memo": "커뮤니티에는 H~I열이 낫다는 의견과 F열이 낫다는 의견이 함께 있습니다.",
    "sources": [
      {"title": "용산CGV SCREENX 좌석 총정리", "url": "https://blog.eone.one/culture/cgv-yongsan-screenx-seat-guide/"},
      {"title": "용산cgv screenx 명당석 · 무코", "url": "https://muko.kr/movietalk/15491221"}
    ]
  },
  {
    "hallId": "cgv-0059-006",
    "theater": "CGV 영등포타임스퀘어",
    "hall": "6관 (SCREENX, 리클라이너)",
    "kind": "SCREENX",
    "grade": "agree",
    "ruleSays": "8열(A~H). 뒤쪽 가운데 = G~H열",
    "zones": [
      {"taste": "양옆 화면까지", "title": "G~H열 가운데", "rows": ["G","H"], "seats": [[4,10]],
       "why": "벽 화면이 맨 뒤에서도 다 보이지 않아서, 최대한 뒤로 가는 것이 좋습니다."}
    ],
    "memo": "리클라이너로 바뀌기 전 글에서는 맨 뒤 열을 J열이라고 부릅니다. 지금 좌석도에서는 H열이 맨 뒤입니다.",
    "sources": [
      {"title": "영등포 스크린X관 명당 · 무코", "url": "https://muko.kr/movietalk/5237811"},
      {"title": "영등포 CGV 스크린X 사이드 자리 · 무코", "url": "https://muko.kr/goods/18240852"}
    ]
  },
  {
    "hallId": "lotte-101621",
    "theater": "롯데시네마 월드타워",
    "hall": "21관 (수퍼플렉스)",
    "kind": "수퍼플렉스",
    "grade": "weak",
    "ruleSays": "9열(A~I). 롯데의 3분의 2 기준 = F~G열. 후기는 E열과 F~G열로 갈림",
    "zones": [
      {"taste": "균형 있게", "title": "E열 가운데", "rows": ["E"], "seats": [[18,26]],
       "why": "여러 자리에 앉아 본 사람들이 처음이라면 E열 가운데를 권합니다."},
      {"taste": "둘이서 편하게", "title": "F~G열 가운데", "rows": ["F","G"], "seats": [[20,25]],
       "why": "2석씩 칸막이로 나뉜 고급 리클라이너입니다. 칸막이 때문에 소리가 아쉽다는 의견이 있습니다."}
    ],
    "memo": "롯데 측의 3분의 2 기준 설명은 2019년, 좌석을 줄이는 리뉴얼 전의 기사입니다. 지금 좌석에 그대로 맞는지는 확인이 필요합니다.",
    "sources": [
      {"title": "월드타워 수퍼플렉스 리뉴얼 후기 · 익스트림무비", "url": "https://extmovie.com/movietalk/90341185"},
      {"title": "수퍼플렉스 후기 및 좌석 추천 · 디시인사이드", "url": "https://m.dcinside.com/board/shinkai2022/51480"},
      {"title": "롯데시네마 슈퍼플렉스 좌석 선택법", "url": "https://minmins.kr/%EB%A1%AF%EB%8D%B0%EC%8B%9C%EB%84%A4%EB%A7%88-%EC%8A%88%ED%8D%BC%ED%94%8C%EB%A0%89%EC%8A%A4-%EC%9E%90%EB%A6%AC-%EB%B0%B0%EC%B9%98%EB%8F%84-%EB%B0%8F-%EC%A2%8C%EC%84%9D-%EC%84%A0%ED%83%9D%EB%B2%95/"}
    ]
  }
]
```

## 찾지 못한 것, 확인이 필요한 것

- **메가박스 목동 돌비, 구의이스트폴 돌비**: 좌석을 구체적으로 추천한 글을 찾지 못했다. 설문이나 직접 관람으로 채워야 한다.
- **CGV 공식 인스타그램(@cgv_korea)의 특별관 명당 게시물**: 에스콰이어 기사에 출처로 실려 있지만 원본을 확인하지 못했다. 확인하면 가장 좋은 공식 자료가 된다.
- **메가박스, 돌비의 공식 좌석 안내**: 찾지 못했다.
- **CGV·롯데 관계자 발언 일부**: 기사 원문을 열지 못해 검색 결과에 보이는 요약으로만 확인했다. 헤럴드경제와 IT동아 기사는 본문을 읽었다.
- **오래된 글**: 리뉴얼로 열 이름이나 좌석이 바뀐 곳이 있다(영등포 SCREENX, 왕십리 IMAX, 월드타워 수퍼플렉스).

## 페이지에 반영할 때 권하는 표시 방식

사용자와 정한 방향이다.

- **넣는 곳**: 상영관 좌석도 화면 안(기본)과 첫 화면의 "특별관 명당 바로 보기" 구역(입구).
- **좌석 표시**: 좌석의 채움 색은 후기 평점에 쓰므로, 추천 구역은 채우지 않고 주황색(`#ea552b`) 테두리로 표시한다. 선택한 좌석(주황색 채움 + 흰 테두리)과 구분된다.
- **추천 카드**: 구역 이름, 한 줄 이유, 근거 등급, 확인한 달, 출처 링크, 메모.
- **취향 버튼**: `zones`가 2개 이상이면 `taste` 이름으로 버튼을 만들고, 누르면 좌석도의 추천 구역이 바뀐다.
- **안내 문구**: "추천 구역은 공개된 관람 후기와 극장 측 안내를 2026년 12월에 정리한 것입니다. 명당은 취향에 따라 다르니 좌석도에서 실제 후기와 함께 확인해 주세요."
- **나중에**: 후기가 충분히 쌓인 상영관은 실제 평점이 높은 자리로 추천을 바꾼다.

## 참고: 비슷한 서비스

- SEEN CINEMA (https://seencinema.plncd.com/ko/theaters): 국내 IMAX·돌비 시네마 15곳의 좌석별 시야를 미리 보여 준다. 서울필름뷰의 차별점은 서울 76개 극장·505개 상영관 전체, 일반관·독립영화관 포함, 실제 관람자 후기다.
