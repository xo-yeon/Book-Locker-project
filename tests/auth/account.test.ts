import { expect, test } from "vitest";
import { loginErrorMessage, toNickname } from "@/lib/auth/account";

test("닉네임은 서버에서도 다듬고 20자로 자른다", () => {
  expect(toNickname("  소연  ")).toBe("소연");
  expect(toNickname("가".repeat(50))).toBe("가".repeat(20));
  expect(toNickname("   ")).toBe("독자");
  expect(toNickname(undefined)).toBe("독자");
});

test.each([
  ["auth/email-already-in-use", "이미 가입된 이메일입니다."],
  ["auth/invalid-credential", "이메일 또는 비밀번호를 확인해 주세요."],
  ["auth/network-request-failed", "네트워크 연결을 확인해 주세요."],
  ["auth/too-many-requests", "시도가 너무 많습니다. 잠시 후 다시 해주세요."],
  [undefined, "로그인에 실패했습니다. 잠시 후 다시 시도해 주세요."],
])("%s", (code, message) => {
  expect(loginErrorMessage(code)).toBe(message);
});
