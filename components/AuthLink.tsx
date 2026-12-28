"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useAuth } from "./AuthProvider";

// 위쪽 띠의 로그인 링크. 로그인한 뒤 지금 보던 화면으로 돌아오도록 주소를 함께 넘긴다.
function Inner() {
  const { ready, userId } = useAuth();
  const path = usePathname();
  const query = useSearchParams().toString();
  if (!ready) return <span className="btn auth" aria-hidden="true" />;
  const here = path === "/login" ? "" : path + (query ? "?" + query : "");
  return (
    <Link className="btn auth" href={here ? `/login?next=${encodeURIComponent(here)}` : "/login"}>
      {userId ? "내 계정" : "로그인"}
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
