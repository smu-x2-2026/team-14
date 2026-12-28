import type { ReactNode } from "react";

// 브랜드 그림. 시안의 그림을 그대로 옮겼다.
const ICONS: Record<string, ReactNode> = {
  cgv: (
    <>
      <path d="M3 5q13-3 26 0v11q-13-2-26 0z" />
      <path d="M4 28v-6h6v6M13 28v-6h6v6M22 28v-6h6v6" />
    </>
  ),
  mega: (
    <>
      <path d="M7 13l3 16h12l3-16zM13 13l1 16M19 13l-1 16" />
      <path d="M6 13a4 4 0 0 1 3-7 5 5 0 0 1 8-2 4 4 0 0 1 6 2 4 4 0 0 1 3 7z" />
    </>
  ),
  lotte: (
    <>
      <rect x="3" y="5" width="26" height="22" rx="2" />
      <path d="M9 5v22M23 5v22M3 12h6M3 20h6M23 12h6M23 20h6" />
    </>
  ),
  indie: (
    <>
      <circle cx="9" cy="8" r="5" />
      <circle cx="20" cy="9" r="4" />
      <rect x="4" y="15" width="18" height="11" rx="2" />
      <path d="M22 18l7-3v11l-7-3M9 8h0M20 9h0" />
    </>
  ),
};

export default function BrandIcon({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      {ICONS[id]}
    </svg>
  );
}
