"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useAuth } from "./AuthProvider";

// 위쪽 띠의 로그인·마이페이지 링크. 로그인한 뒤 지금 보던 화면으로 돌아오도록 주소를 함께 넘긴다.
function Inner() {
  const { ready, userId } = useAuth();
  const path = usePathname();
  const query = useSearchParams().toString();
  if (!ready) return <span className="btn auth" aria-hidden="true" />;
  const here = path === "/login" ? "" : path + (query ? "?" + query : "");
  // 로그인했으면 마이페이지(내 계정, 찜한 자리)로 간다.
  if (userId)
    return (
      <Link className="btn auth" href="/my" aria-current={path === "/my" ? "page" : undefined}>
        마이페이지
      </Link>
    );
  return (
    <Link className="btn auth" href={here ? `/login?next=${encodeURIComponent(here)}` : "/login"}>
      로그인
    </Link>
  );
}

export default function AuthLink() {
  return (
    <Suspense fallback={<span className="btn auth" aria-hidden="true" />}>
      <Inner />
    </Suspense>
  );
}
