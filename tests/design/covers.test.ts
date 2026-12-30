import { expect, test } from "vitest";
import { coverStyle } from "@/lib/covers";

test("한글 제목은 천 장정, 영문 제목은 금박", () => {
  expect(coverStyle("동백꽃").kind).toBe("cloth");
  expect(coverStyle("Dubliners").kind).toBe("gilt");
  expect(coverStyle("데미안 (Demian)").kind).toBe("cloth");
});

test("같은 제목은 같은 색, 긴 제목은 long", () => {
  expect(coverStyle("날개").color).toBe(coverStyle("날개").color);
  expect(coverStyle("날개").color).toMatch(/^#[0-9a-f]{6}$/);
  expect(coverStyle("동백꽃").long).toBe(false);
  expect(coverStyle("메밀꽃 필 무렵").long).toBe(true);
});
