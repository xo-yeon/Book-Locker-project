import { beforeEach, expect, test, vi } from "vitest";

const verifyIdToken = vi.fn();
const createSessionCookie = vi.fn();

vi.mock("@/lib/firebase/admin", () => ({ adminAuth: () => ({ verifyIdToken, createSessionCookie }) }));

const { POST, DELETE } = await import("@/app/api/session/route");

const post = (body: unknown, origin: string | null = "http://app.test") =>
  POST(
    new Request("http://app.test/api/session", {
      method: "POST",
      headers: { host: "app.test", ...(origin ? { origin } : {}) },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );

const now = () => Math.floor(Date.now() / 1000);

beforeEach(() => {
  verifyIdToken.mockReset().mockResolvedValue({ uid: "u1", auth_time: now() });
  createSessionCookie.mockReset().mockResolvedValue("cookie-value");
});

test("올바른 idToken이면 세션 쿠키를 준다", async () => {
  const response = await post({ idToken: "t" });
  expect(response.status).toBe(204);
  const cookie = response.headers.get("set-cookie")!;
  expect(cookie).toContain("__session=cookie-value");
  expect(cookie).toContain("HttpOnly");
  expect(cookie).toContain("SameSite=Lax");
  expect(cookie).toContain("Max-Age=432000");
});

test.each([{}, { idToken: 1 }, "not json", "null"])("idToken이 없으면 400: %j", async (body) => {
  expect((await post(body)).status).toBe(400);
});

test("검증 실패는 401", async () => {
  verifyIdToken.mockRejectedValue(new Error("bad"));
  expect((await post({ idToken: "t" })).status).toBe(401);
});

test("오래된 로그인 토큰은 401", async () => {
  verifyIdToken.mockResolvedValue({ uid: "u1", auth_time: now() - 3600 });
  expect((await post({ idToken: "t" })).status).toBe(401);
});

test.each(["http://evil.test", null, "garbage"])("Origin %j 는 403", async (origin) => {
  expect((await post({ idToken: "t" }, origin)).status).toBe(403);
  expect(createSessionCookie).not.toHaveBeenCalled();
});

test("DELETE는 쿠키를 만료시킨다", async () => {
  const response = await DELETE(
    new Request("http://app.test/api/session", {
      method: "DELETE",
      headers: { host: "app.test", origin: "http://app.test" },
    }),
  );
  expect(response.status).toBe(204);
  expect(response.headers.get("set-cookie")).toContain("Max-Age=0");
});
