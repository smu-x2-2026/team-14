"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import reasonList from "@/data/report-reasons.json";
import { listSaved, saveSeat, unsaveSeat } from "@/lib/savedApi";
import { addPhotos, addReview, editReview, listReviews, removePhoto, removePhotoFiles, removeReview, reportReview } from "@/lib/reviewsApi";
import type { ReviewInput } from "@/lib/reviewForm";
import { configured, supabase } from "@/lib/supabase";
import { useAuth } from "./AuthProvider";
import ReviewForm from "./ReviewForm";
import { CRITERIA, UNIT, avg, bestSeats, bySeat, dateLabel, overall, planBox, seatKind, tone } from "@/lib/seatmap";
import { placeSpots, type Spot } from "@/lib/bestSpots";
import { RECENT_KEY, addRecent, parseRecent } from "@/lib/recent";
import { rowName, seatName } from "@/lib/seatFloors";
import type { HallLayout, Review } from "@/lib/seatmap";
import { bySeatOrder } from "@/lib/saved";
import { bandLabel, clock } from "@/lib/prices";
import type { PriceInfo } from "@/lib/priceData";

type Props = {
  theaterName: string;
  hall: HallLayout;
  examples: Review[]; // 실제 후기가 하나도 없을 때 보여 줄 예시
  kinds: Record<string, string>;
  priceInfo: PriceInfo | null; // 이 상영관의 관람가격과 출처. 없으면 미확인으로 보여 준다
  spots: Spot[]; // 조사해 둔 명당자리. 없는 상영관은 비어 있고 버튼도 나오지 않는다
  spotsOn: boolean; // 첫 화면의 명당자리 목록에서 왔으면 켠 채로 시작한다
  children: ReactNode; // 상영관 버튼 줄
};

const ZMAX = 2;

// 상영관·좌석 화면의 움직이는 부분: 좌석도(확대, 축소)와 고른 좌석의 후기.
export default function SeatScreen({ theaterName, hall, examples, kinds, priceInfo, spots, spotsOn, children }: Props) {
  const [seat, setSeat] = useState<string | null>(null);
  const { ready, userId } = useAuth();
  const here = usePathname() + "?" + useSearchParams().toString();
  // real: Supabase에서 읽은 후기. null은 아직 못 읽음(불러오는 중이거나 연결 설정 없음)
  const [real, setReal] = useState<Review[] | null>(null);
  const [loadFail, setLoadFail] = useState(false);
  const [open, setOpen] = useState<"new" | string | null>(null); // "new"는 새 후기, 그 밖은 고치는 후기 id
  const [note, setNote] = useState("");
  const [reporting, setReporting] = useState<string | null>(null); // 신고 칸을 연 후기 id
  const [reason, setReason] = useState("");
  const [allShots, setAllShots] = useState(false); // 사진을 6장 넘게 모두 보기
  const [allRevs, setAllRevs] = useState(false); // 후기를 3개 넘게 모두 보기
  const [wide, setWide] = useState<string | null>(null); // 펼쳐 본 후기 id
  const [showSpots, setShowSpots] = useState(spotsOn); // 명당자리를 켰는지
  const [openSpot, setOpenSpot] = useState<number | null>(null); // 이유를 펼친 명당자리의 색 번호
  const formBox = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sb = supabase();
    if (!sb) return;
    let on = true;
    listReviews(sb, hall.id).then((list) => {
      if (!on) return;
      if (list) setReal(list);
      else setLoadFail(true);
    }).catch(() => { if (on) setLoadFail(true); }); // KEY 모양이 틀리면 요청 자체가 실패한다
    return () => { on = false; };
  }, [hall.id]);

  // 이 상영관에서 내가 찜한 자리. 로그인하지 않았거나 못 읽었으면 비어 있다.
  const [saved, setSaved] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    const sb = supabase();
    if (!sb || !userId) return;
    let on = true;
    listSaved(sb, hall.id).then((list) => { if (on && list) setSaved(list.map((x) => x.seat)); }).catch(() => {});
    return () => { on = false; setSaved([]); };
  }, [hall.id, userId]);

  // 최근 본 상영관으로 이 기기에 적어 두고, 고른 상영관 버튼이 보이게 옆으로 민다.
  useEffect(() => {
    try {
      const list = addRecent(parseRecent(localStorage.getItem(RECENT_KEY)), { id: hall.id, label: `${theaterName} ${hall.name}` });
      localStorage.setItem(RECENT_KEY, JSON.stringify(list));
    } catch { /* 저장을 막아 둔 브라우저에서는 그냥 넘어간다 */ }
    document.querySelector('.work .bar [aria-current="true"]')?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [hall.id, hall.name, theaterName]);

  // 후기 쓰는 칸은 목록 아래에 열린다. 열리면 보이는 곳으로 옮겨 준다.
  useEffect(() => {
    if (open) formBox.current?.scrollIntoView({ block: "nearest" });
  }, [open]);

  // 고른 자리를 Esc로 닫는다.
  useEffect(() => {
    if (!seat) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setSeat(null); };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [seat]);

  const reviews = real && real.length ? real : examples;
  const [hint, setHint] = useState("");
  const [fit, setFit] = useState(true);
  const scroller = useRef<HTMLDivElement>(null);
  const sizer = useRef<HTMLDivElement>(null);
  const plan = useRef<HTMLDivElement>(null);
  const side = useRef<HTMLElement>(null);
  const centerRef = useRef<() => void>(() => {});

  const groups = bySeat(reviews);
  const box = planBox(hall);
  const price = priceInfo?.price;
  const placed = placeSpots(hall, spots);
  const spotOf = new Map(showSpots ? placed.flatMap((p) => p.ids.map((s) => [s, p] as const)) : []);

  // 좌석도 크기: 처음에는 전체가 보이게 맞추고, 그 뒤로 확대, 축소한다. 시안의 동작을 그대로 옮겼다.
  useEffect(() => {
    const c = scroller.current!, z = sizer.current!, p = plan.current!;
    const Z = { s: 1, fit: true, min: 1, W: 0, H: 0, t: -999 };
    const coarse = matchMedia("(pointer:coarse)");
    const small = () => 28 * Z.s < (coarse.matches ? 20 : 11);
    const labels = () =>
      p.style.setProperty("--sx", Math.max(0, (c.getBoundingClientRect().left - p.getBoundingClientRect().left) / Z.s - 16) + "px");
    const setZ = (s: number, x?: number, y?: number) => {
      const b = c.getBoundingClientRect(), r = p.getBoundingClientRect();
      x ??= b.left + b.width / 2;
      y ??= b.top + b.height / 2;
      const fx = (x - r.left) / (r.width || 1), fy = (y - r.top) / (r.height || 1);
      Z.s = Math.max(Z.min, Math.min(ZMAX, s));
      z.style.width = Z.W * Z.s + "px";
      z.style.height = Z.H * Z.s + "px";
      p.style.setProperty("--z", String(Z.s));
      z.style.marginTop = coarse.matches ? "" : Math.max(0, (c.clientHeight - Z.H * Z.s) / 2) + "px";
      p.style.transform = `scale(${Z.s})`;
      const n = p.getBoundingClientRect();
      c.scrollLeft += n.left + fx * n.width - x;
      c.scrollTop += n.top + fy * n.height - y;
      Z.fit = Z.s <= Z.min + 0.001;
      setFit(Z.fit);
      setHint(
        coarse.matches
          ? small()
            ? "보고 싶은 자리를 누르면 확대돼요."
            : Z.fit
              ? "좌석을 누르면 후기가 나와요. 두 손가락으로 벌리면 확대돼요."
              : "밀어서 옮기고, 두 손가락으로 크기를 바꿔요."
          : Z.fit
            ? "좌석을 누르면 후기가 나와요. 스크롤하면 확대돼요."
            : "스크롤로 확대, 축소하고 끌어서 옮겨요.",
      );
      labels();
    };
    const measure = () => {
      if (!c.clientWidth) return false;
      Z.W = p.offsetWidth;
      Z.H = p.offsetHeight;
      // clientWidth는 반올림한 값이라 실제 폭보다 클 수 있다. 1만큼 빼서 가로 스크롤 막대가 생기지 않게 한다.
      Z.min = Math.min(1, (c.clientWidth - 1) / Z.W, Math.max(260, Math.min(innerHeight * 0.78, 740)) / Z.H);
      c.style.height = coarse.matches ? "" : Math.min(Math.max(300, Math.ceil(Z.H * Z.min) + 16), Math.min(innerHeight * 0.8, 760)) + "px";
      return true;
    };
    const center = () => {
      if (!measure()) return;
      setZ(Z.min);
      c.scrollTo(0, 0);
      labels();
    };
    centerRef.current = center;
    center();

    const off = new AbortController();
    const o = { signal: off.signal };
    const active = { signal: off.signal, passive: false } as const;
    c.addEventListener("scroll", labels, o);
    const refit = () => { if (measure()) setZ(Z.fit ? Z.min : Z.s); };
    addEventListener("resize", refit, o);
    // 목록이 펼쳐져 페이지 스크롤 막대가 생기면 창 크기는 그대로여도 폭이 줄어든다. 그때도 다시 맞춘다.
    let wide0 = c.offsetWidth;
    const watch = new ResizeObserver(() => { if (c.offsetWidth !== wide0) { wide0 = c.offsetWidth; refit(); } });
    watch.observe(c);
    // 좌석이 너무 작게 보일 때 누르면, 고르는 대신 그 자리를 확대한다.
    c.addEventListener("click", (e) => {
      if (e.detail && small()) {
        e.stopPropagation();
        const r = p.getBoundingClientRect(), f = (e.clientY - r.top) / r.height;
        setZ(coarse.matches ? 1.15 : 1, e.clientX, e.clientY);
        const n = p.getBoundingClientRect();
        scrollBy(0, n.top + f * n.height - e.clientY);
      }
    }, o);
    // 휠: 위로 굴리면 확대, 아래로 굴리면 축소. 이미 전체가 보이면 페이지가 내려가게 둔다.
    c.addEventListener("wheel", (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (e.deltaY > 0 && Z.fit) {
        if (e.timeStamp - Z.t < 300) { Z.t = e.timeStamp; e.preventDefault(); }
        return;
      }
      Z.t = e.timeStamp;
      e.preventDefault();
      const d = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 300 : 1);
      setZ(Z.s * Math.exp(-Math.max(-120, Math.min(120, d)) * (e.ctrlKey ? 0.008 : 0.002)), e.clientX, e.clientY);
    }, active);
    c.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "+" || e.key === "=") setZ(Z.s * 1.3);
      else if (e.key === "-") setZ(Z.s / 1.3);
      else if (e.key === "0") center();
      else return;
      e.preventDefault();
    }, o);
    // 마우스로 끌어서 옮기기
    let g: { x: number; y: number; l: number; t: number } | null = null, moved = false;
    c.addEventListener("pointerdown", (e) => {
      moved = false;
      if (e.pointerType === "mouse" && e.button === 0 && !Z.fit) g = { x: e.clientX, y: e.clientY, l: c.scrollLeft, t: c.scrollTop };
    }, o);
    addEventListener("pointermove", (e) => {
      if (!g) return;
      const x = e.clientX - g.x, y = e.clientY - g.y;
      if (!moved && Math.hypot(x, y) < 5) return;
      moved = true;
      c.classList.add("drag");
      c.scrollLeft = g.l - x;
      c.scrollTop = g.t - y;
    }, o);
    const end = () => { g = null; c.classList.remove("drag"); };
    addEventListener("pointerup", end, o);
    addEventListener("pointercancel", end, o);
    c.addEventListener("click", (e) => { if (moved) { moved = false; e.stopPropagation(); } }, { signal: off.signal, capture: true });
    c.addEventListener("dragstart", (e) => e.preventDefault(), o);
    // 두 손가락으로 크기 바꾸기
    let d0 = 0, s0 = 1;
    const D = (t: TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    c.addEventListener("touchstart", (e) => { if (e.touches.length === 2) { d0 = D(e.touches); s0 = Z.s; } }, { signal: off.signal, passive: true });
    c.addEventListener("touchmove", (e) => {
      const t = e.touches;
      if (t.length === 2 && d0) {
        e.preventDefault();
        setZ((s0 * D(t)) / d0, (t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2);
      }
    }, active);
    c.addEventListener("touchend", (e) => { if (e.touches.length < 2) d0 = 0; }, o);
    return () => { off.abort(); watch.disconnect(); };
  }, [hall.id]);

  const pick = (s: string) => {
    setSeat(s);
    setOpen(null);
    setNote("");
    setAllShots(false);
    setAllRevs(false);
    setWide(null);
    const spot = spotOf.get(s);
    if (spot) setOpenSpot(spot.tone); // 명당자리를 고르면 그 이유도 펼쳐 둔다
    // 좁은 화면에서는 후기가 아래에서 올라오는 창으로 나온다. 좌석도가 창 위에 보이도록 올려 준다.
    if (innerWidth < 960)
      scroller.current?.closest(".room")?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
  };

  const picked = seat ? groups[seat] || [] : [];
  const best = bestSeats(reviews);
  const demo = reviews[0]?.demo;
  const mine = picked.find((r) => r.userId && r.userId === userId);
  const shots = picked.flatMap((r) => r.photos ?? []); // 이 자리에서 찍은 사진 모두
  const close = () => { setSeat(null); setOpen(null); setNote(""); };

  const save = async (d: ReviewInput, files: File[]) => {
    const sb = supabase();
    if (!sb || !seat || !userId) return "저장하지 못했습니다.";
    const isNew = open === "new";
    const r = isNew ? await addReview(sb, hall.id, seat, d) : open ? await editReview(sb, open, d) : null;
    if (!r) return isNew ? "저장하지 못했습니다. 로그인했는지 확인해 주세요." : "고치지 못했습니다. 내가 쓴 후기만 고칠 수 있습니다.";
    // 후기를 먼저 저장하고 사진을 붙인다. 사진이 실패해도 후기는 남는다.
    const up = files.length ? await addPhotos(sb, userId, r.id, files) : { added: [], failed: 0 };
    r.photos = [...(r.photos ?? []), ...up.added];
    setReal((list) => (isNew ? [r, ...(list ?? [])] : (list ?? []).map((x) => (x.id === r.id ? r : x))));
    setNote(
      (isNew ? "후기를 등록했습니다." : "후기를 고쳤습니다.") +
        (up.failed ? ` 사진 ${up.failed}장은 올리지 못했습니다. 고치기에서 다시 올릴 수 있습니다.` : ""),
    );
    setOpen(null);
    return null;
  };
  const remove = async (id: string) => {
    const sb = supabase();
    if (!sb || !confirm("이 후기를 지울까요? 지우면 되돌릴 수 없습니다.")) return;
    await removePhotoFiles(sb, id); // 남의 후기면 저장소 규칙이 막아 아무것도 지워지지 않는다
    if (await removeReview(sb, id)) {
      setReal((list) => (list ?? []).filter((x) => x.id !== id));
      setOpen(null);
      setNote("후기를 지웠습니다.");
    } else setNote("지우지 못했습니다. 내가 쓴 후기만 지울 수 있습니다.");
  };
  const dropPhoto = async (reviewId: string, photoId: string) => {
    const sb = supabase();
    if (!sb || !confirm("이 사진을 지울까요?")) return;
    if (await removePhoto(sb, photoId)) {
      setReal((list) => (list ?? []).map((x) => (x.id === reviewId ? { ...x, photos: (x.photos ?? []).filter((p) => p.id !== photoId) } : x)));
      setNote("사진을 지웠습니다.");
    } else setNote("사진을 지우지 못했습니다.");
  };
  const report = async (id: string) => {
    const sb = supabase();
    if (!sb || !reason) return setNote("신고하는 까닭을 골라 주세요.");
    const res = await reportReview(sb, id, reason);
    setNote(res === "ok" ? "신고를 받았습니다. 조원이 확인하겠습니다." : res === "again" ? "이미 신고한 후기입니다." : "신고하지 못했습니다. 잠시 뒤에 다시 해 주세요.");
    if (res !== "fail") { setReporting(null); setReason(""); }
  };
  const toggleSaved = async () => {
    const sb = supabase();
    if (!sb || !seat || saving) return;
    const was = saved.includes(seat);
    setSaving(true);
    const ok = await (was ? unsaveSeat(sb, hall.id, seat) : saveSeat(sb, hall.id, seat)).catch(() => false);
    setSaving(false);
    if (!ok) return setNote(was ? "찜을 풀지 못했습니다. 잠시 뒤에 다시 해 주세요." : "찜하지 못했습니다. 잠시 뒤에 다시 해 주세요.");
    setSaved((list) => (was ? list.filter((x) => x !== seat) : [...list, seat]));
    setNote(was ? `${seatName(hall.id, seat)} 자리 찜을 풀었습니다.` : `${seatName(hall.id, seat)} 자리를 찜했습니다.`);
  };
  const editing = open && open !== "new" ? picked.find((r) => r.id === open) : undefined;

  return (
    <div className="in work">
      <div>
        {children}
        <div className="roombox">
          {/* 가격은 "가격 보기"에서 보여 준다. 자료가 없을 때만 미확인이라고 적는다 */}
          {!price && (
            <dl className="facts">
              <div>
                <dt>가격</dt>
                <dd>
                  미확인 <span>· 가격 자료를 아직 넣지 않았어요</span>
                </dd>
              </div>
            </dl>
          )}
          {price && (
            <details className="prices">
              <summary>가격 보기</summary>
              <p className="small">
                {priceInfo?.indie
                  ? "윗줄은 일반, 아랫줄은 청소년 가격(원)입니다. 아랫줄이 없으면 청소년 표가 따로 없는 곳이에요. 평일은 월~목, 주말은 토·일과 공휴일입니다."
                  : "윗줄은 일반, 아랫줄은 청소년 가격(원)입니다. 평일은 월~목, 주말은 금~일과 공휴일입니다."}
              </p>
              {price.kinds.map((k, i) => (
                <table key={i}>
                  <caption>{k.name}</caption>
                  <thead>
                    <tr>
                      <th scope="col">시간대</th>
                      <th scope="col">평일</th>
                      <th scope="col">주말</th>
                    </tr>
                  </thead>
                  <tbody>
                    {price.bands
                      .filter((b) => k.seen || b.name in k.weekday || b.name in k.weekend)
                      .map((b) => (
                        <tr key={b.name}>
                          <th scope="row">
                            {/* 고정 가격인 종류는 사이트 표에도 시간이 없다 */}
                            {bandLabel(b.name)} {!k.fixed && b.time && <span>{clock(b.time)}</span>}
                          </th>
                          {[k.weekday[b.name], k.weekend[b.name]].map((v, j) => (
                            <td key={j}>
                              {/* 평일에만 있는 시간대(예: 심야)는 주말 칸이 비어 있다 */}
                              {v ? (
                                <>
                                  {v.adult.toLocaleString("ko-KR")}
                                  {v.teen !== undefined && <span>{v.teen.toLocaleString("ko-KR")}</span>}
                                </>
                              ) : (
                                priceInfo?.indie || k.seen ? "미확인" : "없음"
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                  </tbody>
                </table>
              ))}
              <p className="small">
                {priceInfo?.indie ? (
                  <>
                    {priceInfo.from} 예매 화면에서 {priceInfo.date}에 확인한 2D 기준 가격입니다. 조조가 몇 시 상영까지인지는 영화관마다 달라요. 기획전 같은 특별 상영과
                    할인, 평소 금요일 요금은 다를 수 있으니 예매할 때 꼭 확인해 주세요.{priceInfo.tip && ` ${priceInfo.tip}`}
                  </>
                ) : (
                  <>
                    {priceInfo?.from} 사이트에서 {priceInfo?.date}에 확인한 2D 기준 가격입니다. 영화와 좌석에 따라 위 가격 중 하나가 적용됩니다.{" "}
                    {priceInfo?.from === "CGV"
                      ? "앞줄 Light존 같은 일부 좌석과 할인, 3D는"
                      : priceInfo?.from === "롯데시네마"
                        ? "맨 앞줄은 1,000원 낮을 수 있어요. 광음 상영, ATMOS 상영이라고 적힌 가격은 예매 화면에서 본 추가요금을 더한 금액이고, 같은 상영관에서도 광음·ATMOS가 아닌 영화는 그만큼 낮아요. 할인과 3D는"
                        : "일부 좌석과 할인, 3D는"}{" "}
                    다를 수 있으니 예매할 때 꼭 확인해 주세요.
                    {price.kinds.some((k) => k.seen) && " 프리미엄석과 PRIVATE BOX는 가격표에 없어 예매 화면에서 본 가격만 적었어요."}
                  </>
                )}
              </p>
            </details>
          )}
          <div className="room">
            <div className="zoom">
              <p className="small" role="status">
                {hint}
              </p>
              <div className="zoombtns">
                <button className="btn" type="button" hidden={fit} onClick={() => centerRef.current()}>
                  한눈에 보기
                </button>
                {placed.length > 0 && (
                  <button className={showSpots ? "btn" : "btn main"} type="button" onClick={() => setShowSpots(!showSpots)}>
                    {showSpots ? "명당자리 숨기기" : "명당자리 보기"}
                  </button>
                )}
              </div>
            </div>
            <div
              className={fit ? "scroll" : "scroll zin"}
              ref={scroller}
              tabIndex={0}
              role="region"
              aria-label="좌석도. 더하기와 빼기 키로 확대, 축소하고 0 키로 전체를 봅니다"
            >
              <div className="sizer" ref={sizer}>
                <div className="plan" ref={plan}>
                  <div className="screen">스크린 (앞)</div>
                  <div className="fix" style={{ width: box.width, height: box.height }}>
                    {/* 명당자리: 좌석 뒤에 색 띠를 깐다 */}
                    {showSpots && placed.flatMap((p) => p.bands.map((b, i) => <div className={`band-spot t${p.tone}`} key={p.tone + "-" + i} style={b} />))}
                    {hall.map.map((r) => (
                      <div className="row" key={r.L + r.y} style={{ top: box.top + r.y * UNIT }}>
                        <i>{rowName(hall.id, r.L)}</i>
                        {r.seats.map(([n, x]) => {
                          const s = r.L + n;
                          const rs = groups[s];
                          const a = rs ? avg(rs.map(overall)) : 0;
                          const q = rs ? tone(a) : null;
                          const spot = spotOf.get(s);
                          const kn = seatKind(hall, s, kinds);
                          const style: CSSProperties & Record<string, string | number> = { left: box.pad + x * UNIT };
                          if (hall.wide.includes(s)) style.width = 60;
                          if (q) { style["--c"] = q.c; style["--t"] = q.t; }
                          return (
                            <button
                              key={s}
                              type="button"
                              className={`seat${rs ? " rated" : ""}${spot ? " spot" : ""}${hall.wc.includes(s) ? " wc" : ""}${saved.includes(s) ? " saved" : ""}`}
                              style={style}
                              aria-pressed={s === seat}
                              aria-label={`${seatName(hall.id, s)}${kn ? " " + kn : ""}${rs ? `, ${a.toFixed(1)}점, 후기 ${rs.length}개` : ", 후기 없음"}${spot ? `, 명당자리(${spot.say})` : ""}${saved.includes(s) ? ", 찜함" : ""}`}
                              onClick={() => pick(s)}
                            >
                              {n}
                            </button>
                          );
                        })}
                        <i>{rowName(hall.id, r.L)}</i>
                      </div>
                    ))}
                    {hall.exits.map(([x, y, out], i) => (
                      <span className="door" key={i} style={{ left: box.pad + x * UNIT, top: box.top + y * UNIT }}>
                        {out ? "출구" : "출입"}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            {showSpots && (
              <ul className="spots" aria-label="명당자리">
                {placed.map((p) => (
                  <li className={`t${p.tone}`} key={p.tone}>
                    <button type="button" aria-expanded={openSpot === p.tone} onClick={() => setOpenSpot(openSpot === p.tone ? null : p.tone)}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                        <path d="M21 11v10H3V3h13M8 11l4 4L22 4" />
                      </svg>
                      <span>
                        {p.say} <b>{p.title}</b>
                      </span>
                    </button>
                    {openSpot === p.tone && <p>{p.why}</p>}
                  </li>
                ))}
              </ul>
            )}
            <div className="key">
              <span><b className="s4" />4.5점 이상</span>
              <span><b className="s3" />4점대</span>
              <span><b className="s2" />3점대</span>
              <span><b className="s1" />3점 미만</span>
              <span><b className="none" />후기 없음</span>
              <span><b className="wc" />휠체어석</span>
              {saved.length > 0 && <span><b className="heart">♥</b>내가 찜한 자리</span>}
            </div>
          </div>
          <p className="warn">
            <b>{hall.src} 예매 화면 기준 배치</b>입니다 ({hall.total}석, 2026년 12월 확인). 좌석 간격과 단차는 실제와 다를 수
            있습니다.{demo ? " 지금 보이는 후기도 예시이며, 첫 후기를 등록하면 사라집니다." : ""}
            {loadFail ? " 후기를 불러오지 못해 예시를 보여 줍니다." : ""}
          </p>
          {/* 안내 글은 우리가 만든 data/built-in-layouts.json에서 온다. 링크가 들어 있어 그대로 넣는다. */}
          <p className="small info" dangerouslySetInnerHTML={{ __html: hall.info }} />
        </div>
      </div>
      <aside className={seat ? "side sheet" : "side"} ref={side} aria-label="선택한 좌석">
        {!seat ? (
          <div>
            <h2>좌석을 골라 주세요</h2>
            {best.length ? (
              <>
                <p style={{ margin: "8px 0 16px" }}>좌석을 누르면 후기를 보고 직접 남길 수 있습니다.</p>
                <h3>종합 점수가 높은 자리</h3>
              </>
            ) : (
              <p style={{ marginTop: 8 }}>아직 후기가 없어요. 첫 후기를 남겨 주세요.</p>
            )}
            <div className="bar" style={{ marginTop: 8 }}>
              {best.map((b) => (
                <button className="chip" type="button" key={b.seat} onClick={() => pick(b.seat)}>
                  {seatName(hall.id, b.seat)} · {b.score.toFixed(1)}점
                </button>
              ))}
            </div>
            {saved.length > 0 && (
              <>
                <h3>이 상영관에서 찜한 자리</h3>
                <div className="bar" style={{ marginTop: 8 }}>
                  {[...saved].sort(bySeatOrder).map((s) => (
                    <button className="chip" type="button" key={s} onClick={() => pick(s)}>
                      ♥ {seatName(hall.id, s)}
                    </button>
                  ))}
                </div>
                <Link className="more" href="/my">
                  마이페이지에서 모두 보기
                </Link>
              </>
            )}
          </div>
        ) : (
          <>
            <div>
              <div className="sheettop">
                <p>
                  {theaterName} {hall.name}
                </p>
                <button className="sheetclose" type="button" onClick={close}>
                  닫기
                </button>
              </div>
              <div className="seathead">
                <div className="seatno">{seatName(hall.id, seat)}</div>
                {!configured || !ready ? null : userId ? (
                  <button className="chip savebtn" type="button" aria-pressed={saved.includes(seat)} disabled={saving} onClick={toggleSaved}>
                    {saved.includes(seat) ? "♥ 찜함" : "♡ 찜하기"}
                  </button>
                ) : (
                  <Link className="chip savebtn" href={`/login?next=${encodeURIComponent(here)}`}>
                    ♡ 로그인하고 찜하기
                  </Link>
                )}
              </div>
              {seatKind(hall, seat, kinds) && <p className="small">{seatKind(hall, seat, kinds)}</p>}
              <p className="fmsg" role="status">
                {note}
              </p>
              {picked.length ? (
                <>
                  <h3 className="revtitle">
                    후기({picked.length})
                    <span className="stars">
                      <span aria-hidden="true">★</span>
                      <span className="sr">종합 </span>
                      {avg(picked.map(overall)).toFixed(1)}
                    </span>
                    {demo ? <span className="ex">예시</span> : null}
                  </h3>
                  {(Object.keys(CRITERIA) as (keyof typeof CRITERIA)[]).map((k) => {
                    const a = avg(picked.map((r) => +r.s[k] || 0));
                    return (
                      <div className="meter" key={k}>
                        <span>{CRITERIA[k]}</span>
                        <div>
                          <b style={{ width: `${a * 20}%`, background: tone(a).c }} />
                        </div>
                        <b>{a.toFixed(1)}</b>
                      </div>
                    );
                  })}
                </>
              ) : (
                <p style={{ marginTop: 8 }}>아직 후기가 없습니다. 이 자리에 앉아 보셨다면 첫 후기를 남겨 주세요.</p>
              )}
              {shots.length > 0 && (
                <ul className="shots" aria-label={`${seatName(hall.id, seat)} 자리에서 본 화면, 사진 ${shots.length}장`}>
                  {(allShots ? shots : shots.slice(0, 6)).map((p, i) => (
                    <li key={p.id}>
                      <a href={p.url} target="_blank" rel="noreferrer">
                        {/* eslint-disable-next-line @next/next/no-img-element -- 저장소 주소가 설정마다 달라 기본 img를 쓴다 */}
                        <img src={p.url} alt={`${seatName(hall.id, seat)} 자리에서 찍은 사진 ${i + 1}`} loading="lazy" />
                      </a>
                      {!allShots && i === 5 && shots.length > 6 && (
                        <button type="button" onClick={() => setAllShots(true)}>
                          더보기
                          <br />+{shots.length - 6}
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {picked.length > 0 && (
              <div className="revlist">
                {(allRevs ? picked : picked.slice(0, 3)).map((r) => {
                  // 한 줄로 줄여 보여 주고, 누르면 글 전체와 사진, 신고·고치기 버튼이 펼쳐진다.
                  const on = wide === r.id || reporting === r.id;
                  return (
                    <article className="rev" key={r.id}>
                      <div className="revmeta">
                        <span className="stars">
                          <span aria-hidden="true">★</span>
                          <span className="sr">종합 </span>
                          {overall(r).toFixed(1)}
                        </span>
                        {r.demo ? <span className="ex">예시 후기</span> : null}
                        {r.userId && r.userId === userId ? <span className="ex">내 후기</span> : null}
                        <span className="small date">{dateLabel(r.date)}</span>
                      </div>
                      {r.tags.length > 0 && <p className="small">{r.tags.join(" · ")}</p>}
                      <button className="revline" type="button" aria-expanded={on} onClick={() => setWide(on ? null : r.id)}>
                        <span className={on ? undefined : "one"}>{r.text}</span>
                        {/* eslint-disable-next-line @next/next/no-img-element -- 저장소 주소가 설정마다 달라 기본 img를 쓴다 */}
                        {r.photos?.[0] && !on ? <img className="pic48" src={r.photos[0].url} alt="" loading="lazy" /> : null}
                      </button>
                      {on && (
                        <>
                        {r.photos?.length ? (
                          <ul className="thumbs">
                            {r.photos.map((p, i) => (
                              <li key={p.id}>
                                <a href={p.url} target="_blank" rel="noreferrer">
                                  {/* eslint-disable-next-line @next/next/no-img-element -- 저장소 주소가 설정마다 달라 기본 img를 쓴다 */}
                                  <img src={p.url} alt={`${seatName(hall.id, r.seat)} 자리에서 찍은 사진 ${i + 1}`} loading="lazy" />
                                </a>
                                {r.userId === userId && (
                                  <button type="button" onClick={() => dropPhoto(r.id, p.id)}>
                                    사진 지우기
                                  </button>
                                )}
                              </li>
                            ))}
                          </ul>
                        ) : null}
                        {r.userId && r.userId !== userId && (
                          <div className="own">
                            {reporting === r.id ? (
                              <fieldset className="stackf">
                                <legend>신고하는 까닭</legend>
                                <div className="ticks">
                                  {reasonList.map((x) => (
                                    <label key={x.id}>
                                      <input type="radio" name="reason" checked={reason === x.id} onChange={() => setReason(x.id)} />
                                      {x.name}
                                    </label>
                                  ))}
                                </div>
                                <div className="bar">
                                  <button className="btn main" type="button" onClick={() => report(r.id)}>
                                    신고 보내기
                                  </button>
                                  <button className="btn" type="button" onClick={() => { setReporting(null); setReason(""); }}>
                                    닫기
                                  </button>
                                </div>
                              </fieldset>
                            ) : userId ? (
                              <button type="button" onClick={() => { setReporting(r.id); setReason(""); setNote(""); }}>
                                신고
                              </button>
                            ) : (
                              <Link href={`/login?next=${encodeURIComponent(here)}`}>로그인하고 신고</Link>
                            )}
                          </div>
                        )}
                        {r.userId && r.userId === userId && (
                          <div className="own">
                            <button type="button" onClick={() => { setOpen(r.id); setNote(""); }}>
                              고치기
                            </button>
                            <button type="button" onClick={() => remove(r.id)}>
                              지우기
                            </button>
                          </div>
                        )}
                        </>
                      )}
                    </article>
                  );
                })}
                {!allRevs && picked.length > 3 && (
                  <button className="btn wide" type="button" onClick={() => setAllRevs(true)}>
                    후기 {picked.length}개 모두 보기
                  </button>
                )}
              </div>
            )}
            <div className="stackf" ref={formBox}>
              {!configured ? (
                <p className="small">아직 후기 서버에 연결하지 않아 후기를 남길 수 없습니다. 지금은 예시만 볼 수 있습니다.</p>
              ) : !ready ? (
                <p className="small">확인하는 중입니다.</p>
              ) : !userId ? (
                <Link className="btn main" href={`/login?next=${encodeURIComponent(here)}`}>
                  로그인하고 후기 남기기
                </Link>
              ) : open ? (
                <ReviewForm
                  key={open}
                  initial={editing ? { ...editing.s, text: editing.text, tags: editing.tags } : undefined}
                  photoCount={editing?.photos?.length ?? 0}
                  onSave={save}
                  onClose={() => setOpen(null)}
                />
              ) : mine ? (
                <p className="small">이 자리에 내가 쓴 후기가 있습니다. 위에서 내 후기를 누르면 고치거나 지울 수 있습니다.</p>
              ) : (
                <button className="btn main" type="button" onClick={() => { setOpen("new"); setNote(""); }}>
                  이 자리 후기 남기기
                </button>
              )}
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
