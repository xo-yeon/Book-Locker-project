import { SESSION_COOKIE, SESSION_SECONDS } from "@/lib/auth/constants";
import { adminAuth } from "@/lib/firebase/admin";

function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return !!origin && URL.parse(origin)?.host === request.headers.get("host");
}

function cookie(value: string, maxAge: number) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax${secure}`;
}

const reply = (status: number) => new Response(null, { status });

export async function POST(request: Request) {
  if (!sameOrigin(request)) return reply(403);
  const body = await request.json().catch(() => null);
  const idToken: unknown = body?.idToken;
  if (typeof idToken !== "string" || !idToken) return reply(400);
  try {
    const { auth_time } = await adminAuth().verifyIdToken(idToken);
    // 방금 로그인한 토큰만 세션으로 바꾼다.
    if (Date.now() / 1000 - auth_time > 5 * 60) return reply(401);
    const session = await adminAuth().createSessionCookie(idToken, { expiresIn: SESSION_SECONDS * 1000 });
    return new Response(null, { status: 204, headers: { "set-cookie": cookie(session, SESSION_SECONDS) } });
  } catch (error) {
    console.error(`session failed: ${(error as Error).message}`);
    return reply(401);
  }
}

export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return reply(403);
  return new Response(null, { status: 204, headers: { "set-cookie": cookie("", 0) } });
}
