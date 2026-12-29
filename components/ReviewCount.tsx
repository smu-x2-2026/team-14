"use client";

import { useEffect, useState } from "react";
import { countByHall, sumFor } from "@/lib/reviewCount";
import { supabase } from "@/lib/supabase";

// 후기 개수는 화면을 여는 동안 한 번만 읽어 여러 곳에서 같이 쓴다.
// 공개된 후기의 상영관 id만 읽는다. 한 번에 1000줄까지만 오므로, 후기가 그보다 많아지면 DB에서 세도록 바꿔야 한다.
let cache: Promise<Record<string, number> | null> | null = null;
const load = () =>
  (cache ??= (async () => {
    const sb = supabase();
    if (!sb) return null;
    const { data, error } = await sb.from("reviews").select("hall_id").limit(1000);
    return error || !data ? null : countByHall(data as { hall_id: string }[]);
  })().catch(() => null));

// "후기 3개" 표시. 후기가 없거나 아직 못 읽었으면 아무것도 보여 주지 않는다.
export default function ReviewCount({ halls }: { halls: string[] }) {
  const key = halls.join(",");
  const [n, setN] = useState(0);
  useEffect(() => {
    let on = true;
    load().then((c) => { if (on && c) setN(sumFor(c, key.split(","))); });
    return () => { on = false; };
  }, [key]);
  return n > 0 ? <small className="rc">후기 {n}개</small> : null;
}
