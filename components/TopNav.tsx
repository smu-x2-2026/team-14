import Link from "next/link";
import { Logo } from "@/app/Wordmark";
import AuthLink from "./AuthLink";

const STEPS = [
  { key: "area", href: "/area", label: "지역" },
  { key: "brand", href: "/brand", label: "브랜드·영화관" },
  { key: "seat", href: "/seat", label: "상영관·좌석" },
] as const;

// 위쪽 띠: 로고, 이전, 진행 단계. 지나온 단계만 누를 수 있다.
// areaHref, brandHref: 고른 지역과 브랜드를 기억한 주소. 없으면 처음 상태로 간다.
export default function TopNav({
  step,
  back,
  areaHref = "/area",
  brandHref = "/brand",
}: {
  step: "area" | "brand" | "seat";
  back: string;
  areaHref?: string;
  brandHref?: string;
}) {
  const href = { area: areaHref, brand: brandHref, seat: "/seat" };
  const now = STEPS.findIndex((s) => s.key === step);
  return (
    <nav className="top" aria-label="페이지 이동">
      <div className="in">
        <Link className="logo" href="/" aria-label="Seoul Film View, 첫 페이지로">
          <Logo />
        </Link>
        <div className="navbtns">
          <AuthLink />
          <Link className="btn back" href={back}>
          이전
        </Link>
        </div>
        <ol className="steps" aria-label="진행 단계">
          {STEPS.map((s, n) => (
            <li key={s.key}>
              {n < now ? (
                <Link href={href[s.key]}>
                  {n + 1} {s.label}
                </Link>
              ) : (
                <span aria-current={n === now ? "step" : undefined}>
                  {n + 1} {s.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}
