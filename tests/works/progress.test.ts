import { expect, test } from "vitest";
import { progressPercent } from "@/lib/works/progress";

const text = { kind: "text" as const, chapters: [{ title: "1", blocks: 10 }, { title: "2", blocks: 30 }], pages: [] };
const comic = { kind: "comic" as const, chapters: [], pages: Array.from({ length: 4 }, () => ({ width: 1, height: 1 })) };

test("앞 장의 문단까지 더해 비율을 낸다", () => {
  expect(progressPercent(text, { chapter: 0, block: 0 })).toBe(0);
  expect(progressPercent(text, { chapter: 1, block: 10 })).toBe(50);
});

test("범위를 벗어난 위치는 맞춘다", () => {
  expect(progressPercent(text, { chapter: 0, block: 999 })).toBe(23);
  expect(progressPercent(text, { chapter: 9, block: 999 })).toBe(98);
});

test("만화는 쪽 수 기준", () => {
  expect(progressPercent(comic, { chapter: 1, block: 0 })).toBe(50);
  expect(progressPercent(comic, { chapter: 3, block: 0 })).toBe(100);
});
