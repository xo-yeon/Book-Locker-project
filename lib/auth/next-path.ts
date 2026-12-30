// 로그인 뒤 이동할 곳. 다른 사이트로 보내지 않는다.
export function safeNextPath(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || /[\\\u0000-\u001f]/.test(raw)) return "/";
  // "/.//host"처럼 정규화하면 다른 사이트가 되는 경로를 막는다.
  const url = new URL(raw, "http://app.invalid");
  if (url.origin !== "http://app.invalid" || url.pathname.startsWith("//")) return "/";
  return url.pathname + url.search + url.hash;
}
