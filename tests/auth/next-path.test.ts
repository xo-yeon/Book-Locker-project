import { expect, test } from "vitest";
import { safeNextPath } from "@/lib/auth/next-path";

test("내부 경로는 그대로", () => {
  expect(safeNextPath("/books/9788936433598")).toBe("/books/9788936433598");
  expect(safeNextPath("/search?q=%ED%86%A0%EC%A7%80")).toBe("/search?q=%ED%86%A0%EC%A7%80");
});

test.each([null, "", "https://evil.example", "//evil.example", "/\\evil.example", "/\t/evil.example", "/.//evil.example", "/%2e//evil.example", "/a/..//evil.example", "books"])(
  "%j 는 홈으로",
  (raw) => {
    expect(safeNextPath(raw)).toBe("/");
  },
);
