"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { MAP_GUS, MAP_SIZE, MAP_ZONES, theatersIn, unitFor, type MapTheater } from "@/lib/areaMap";

const ALL = "";
const query = (q: Record<string, string>) => {
  const s = new URLSearchParams(Object.entries(q).filter(([, v]) => v)).toString();
  return s ? `?${s}` : "";
};

// 지역 화면의 지도. 권역을 누르면 그 권역이 밝아지고 구 이름이 보이며, 옆에 영화관이 나온다.
// picked: 주소에 적힌 권역(없으면 null). 빈 글자는 서울 전체.
export default function AreaMap({ theaters, picked }: { theaters: MapTheater[]; picked: string | null }) {
  const [zone, setZone] = useState<string | null>(picked);
  const [hov, setHov] = useState<string | null>(null);
  const [unit, setUnit] = useState(1);
  const svg = useRef<SVGSVGElement>(null);

  // 지도가 줄어도 글자는 같은 크기로 보이게 한다.
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setUnit(unitFor(el.clientWidth)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const pick = (z: string) => {
    setZone(z);
    // 브랜드 화면에서 돌아왔을 때처럼, 새로 고쳐도 고른 권역이 남게 주소에 적어 둔다.
    window.history.replaceState(null, "", `/area${query({ area: z })}`);
  };
  const over = (z: string) => (e: PointerEvent) => {
    if (e.pointerType === "mouse") setHov(z);
  };
  const out = (e: PointerEvent) => {
    if (e.pointerType === "mouse") setHov(null);
  };

  const lit = hov || zone || null;
  const list = zone === null ? [] : theatersIn(theaters, zone);
  const on = (z: string) => (z === lit ? " on" : "");

  return (
    <div className="pick">
      <div className="mapbox">
        <svg
          ref={svg}
          className={`map${lit ? " lit" : ""}`}
          viewBox={`0 0 ${MAP_SIZE.w} ${MAP_SIZE.h}`}
          style={{ "--u": unit } as CSSProperties}
          aria-hidden="true"
        >
          {MAP_GUS.map((g) => (
            <path
              key={g.name}
              className={`gu${on(g.zone)}`}
              d={g.d}
              fill={MAP_ZONES.find((z) => z.name === g.zone)?.color}
              onPointerEnter={over(g.zone)}
              onPointerLeave={out}
              onClick={() => pick(g.zone)}
            />
          ))}
          {MAP_ZONES.map((z) => (
            <path key={z.name} className="edge" d={z.edge} />
          ))}
          {MAP_ZONES.map((z) => (
            <text key={z.name} className={`zl${on(z.name)}`} x={z.c[0]} y={z.c[1]}>
              <tspan x={z.c[0]} dy="-0.1em">
                {z.name}
              </tspan>
              <tspan className="n" x={z.c[0]} dy="1.4em">
                {theatersIn(theaters, z.name).length}곳
              </tspan>
            </text>
          ))}
          {MAP_GUS.map((g) => (
            <text key={g.name} className={`gl${on(g.zone)}`} x={g.c[0]} y={g.c[1]} dy="0.35em">
              {g.name}
            </text>
          ))}
        </svg>
        <ul className="zones">
          {[ALL, ...MAP_ZONES.map((z) => z.name)].map((z) => (
            <li key={z || "all"}>
              <button
                type="button"
                className={`chip${hov && hov === z ? " hov" : ""}`}
                aria-pressed={zone === z}
                onPointerEnter={z ? over(z) : undefined}
                onPointerLeave={z ? out : undefined}
                onClick={() => pick(z)}
              >
                {z && <span className="dot" style={{ background: MAP_ZONES.find((x) => x.name === z)?.color }} />}
                {z || "서울 전체"}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <section className="panel" aria-label="고른 지역">
        {zone === null ? (
          <p className="small" aria-live="polite">
            지역을 고르면 여기에 영화관이 나옵니다.
          </p>
        ) : (
          <>
            <h3 className="sec" aria-live="polite" aria-atomic="true">
              {zone || "서울 전체"} 영화관 {list.length}곳
            </h3>
            <p className="more">
              <Link href={`/brand${query({ area: zone })}`}>CGV, 롯데시네마처럼 브랜드로 고르기</Link>
            </p>
            <ul className="branch">
              {list.map((t) => (
                <li key={t.id}>
                  <Link className="chip" href={`/seat${query({ hall: t.firstHall, area: zone })}`}>
                    {t.name}
                    <small>{t.gu}</small>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}
