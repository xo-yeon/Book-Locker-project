export function toNickname(raw: unknown): string {
  return (typeof raw === "string" && raw.trim().slice(0, 20)) || "독자";
}

export function loginErrorMessage(code: string | undefined): string {
  if (code === "auth/email-already-in-use") return "이미 가입된 이메일입니다.";
  if (code === "auth/network-request-failed") return "네트워크 연결을 확인해 주세요.";
  if (code === "auth/too-many-requests") return "시도가 너무 많습니다. 잠시 후 다시 해주세요.";
  if (code) return "이메일 또는 비밀번호를 확인해 주세요.";
  return "로그인에 실패했습니다. 잠시 후 다시 시도해 주세요.";
}
