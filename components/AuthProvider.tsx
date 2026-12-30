"use client";

import { createContext, useContext } from "react";
import type { SessionUser } from "@/lib/auth/session";

const AuthContext = createContext<SessionUser | null>(null);

// 로그인 상태의 기준은 서버 세션이다. 바뀌면 router.refresh()로 다시 받는다.
export default function AuthProvider({ user, children }: { user: SessionUser | null; children: React.ReactNode }) {
  return <AuthContext.Provider value={user}>{children}</AuthContext.Provider>;
}

export const useAuth = () => ({ user: useContext(AuthContext) });
