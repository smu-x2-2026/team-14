"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/lib/supabase";

// 로그인 상태. ready는 확인이 끝났는지, userId는 로그인한 사람의 id(없으면 null).
type Auth = { ready: boolean; userId: string | null; email: string | null };
const Ctx = createContext<Auth>({ ready: false, userId: null, email: null });
export const useAuth = () => useContext(Ctx);

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<Auth>({ ready: false, userId: null, email: null });
  useEffect(() => {
    const sb = supabase();
    if (!sb) {
      // 연결 설정이 없으면 로그인하지 않은 것으로 본다.
      queueMicrotask(() => setAuth({ ready: true, userId: null, email: null }));
      return;
    }
    const { data } = sb.auth.onAuthStateChange((_event, session) => {
      setAuth({ ready: true, userId: session?.user.id ?? null, email: session?.user.email ?? null });
    });
    return () => data.subscription.unsubscribe();
  }, []);
  return <Ctx.Provider value={auth}>{children}</Ctx.Provider>;
}
