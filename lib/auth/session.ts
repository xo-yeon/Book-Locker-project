import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { adminAuth } from "@/lib/firebase/admin";
import { SESSION_COOKIE } from "./constants";

export interface SessionUser {
  uid: string;
  nickname: string;
}

export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const value = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!value) return null;
  try {
    const token = await adminAuth().verifySessionCookie(value, true);
    return { uid: token.uid, nickname: (token.name as string | undefined) || "독자" };
  } catch (error) {
    console.warn(`invalid session: ${(error as Error).message}`);
    return null;
  }
});
