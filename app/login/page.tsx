import { redirect } from "next/navigation";
import { safeNextPath } from "@/lib/auth/next-path";
import { getSessionUser } from "@/lib/auth/session";
import LoginForm from "./LoginForm";

export const metadata = { title: "로그인 · 북 라커" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const { next } = await searchParams;
  const path = safeNextPath(typeof next === "string" ? next : null);
  if (await getSessionUser()) redirect(path);
  return <LoginForm next={path} />;
}
