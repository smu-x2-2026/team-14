"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { MAP_GUS, MAP_SIZE, MAP_ZONES, unitFor, type MapTheater } from "@/lib/areaMap";
import { inView, pickOnMap, theatersIn, viewFor, type Pick } from "@/lib/areaPick";

const ALL = "";
const query = (q: Record<string, string>) => {
  const s = new URLSearchParams(Object.entries(q).filter(([, v]) => v)).toString();
  return s ? `?${s}` : "";
};

// 지역 화면의 지도. 권역을 누르면 지도가 그 권역으로 커지고 구 이름이 보이며, 옆에 영화관이 나온다. 이어서 구를 누르면 그 구만 남는다.
// picked: 주소에 적힌 권역과 구.
export default function AreaMap({ theaters, picked }: { theaters: MapTheater[]; picked: Pick }) {
  const [{ zone, gu }, setPick] = useState<Pick>(picked);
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

  const pick = (p: Pick) => {
    setPick(p);
    // 브랜드 화면에서 돌아왔을 때처럼, 새로 고쳐도 고른 곳이 남게 주소에 적어 둔다.
    window.history.replaceState(null, "", `/area${query({ area: p.zone ?? "", gu: p.gu })}`);
  };
  const over = (z: string) => (e: PointerEvent) => {
    if (e.pointerType === "mouse") setHov(z);
  };
  const out = (e: PointerEvent) => {
    if (e.pointerType === "mouse") setHov(null);
  };

  const lit = zone || hov; // 권역을 고른 뒤에는 그 권역만 밝게 둔다
  const list = zone === null ? [] : theatersIn(theaters, zone, gu);
  const gus = zone ? MAP_GUS.filter((g) => g.zone === zone) : [];
  const chosen = gus.find((g) => g.name === gu); // 지도에 테두리를 그릴 구
  const view = viewFor(gus.map((g) => g.d), MAP_SIZE);
  const u = unit / view.k; // 지도가 커져도 글자는 정한 크기로 보이게 한다
  const on = (z: string) => (z === lit ? " on" : "");

  return (
    <div className="pick">
      <div className="mapbox">
        <svg
          ref={svg}
          className={`map${lit ? " lit" : ""}${zone ? " near" : ""}${chosen ? " one" : ""}`}
          viewBox={`0 0 ${MAP_SIZE.w} ${MAP_SIZE.h}`}
          style={{ "--u": u } as CSSProperties}
          aria-hidden="true"
        >
          <g className="world" style={{ transform: `scale(${view.k}) translate(${-view.x}px, ${-view.y}px)` }}>
            {MAP_GUS.map((g) => (
              <path
                key={g.name}
                className={`gu${on(g.zone)}${g === chosen ? " sel" : ""}`}
                d={g.d}
                fill={MAP_ZONES.find((z) => z.name === g.zone)?.color}
                onPointerEnter={over(g.zone)}
                onPointerLeave={out}
                onClick={() => pick(pickOnMap({ zone, gu }, g))}
              />
            ))}
            {MAP_ZONES.map((z) => (
              <path key={z.name} className="edge" d={z.edge} />
            ))}
            {chosen && <path className="ring" d={chosen.d} />}
            {MAP_ZONES.map((z) => (
              <text key={z.name} className={`zl${on(z.name)}${inView(view, MAP_SIZE, z.c, 24 * u, 22 * u) ? "" : " cut"}`} x={z.c[0]} y={z.c[1]}>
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
          </g>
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
                onClick={() => pick({ zone: z, gu: "" })}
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
              {gu || zone || "서울 전체"} 영화관 {list.length}곳
            </h3>
            {gus.length > 0 && (
              <div className="zones gus" role="group" aria-label={`${zone}의 구`}>
                {["", ...gus.map((g) => g.name)].map((g) => (
                  <button key={g || "all"} type="button" className="chip" aria-pressed={gu === g} onClick={() => pick({ zone, gu: g })}>
                    {g || "전체"}
                  </button>
                ))}
              </div>
            )}
            <ul className="branch">
              {list.map((t) => (
                <li key={t.id}>
                  <Link className="chip" href={`/seat${query({ hall: t.firstHall, area: zone, gu })}`}>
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
