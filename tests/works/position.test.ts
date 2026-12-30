import { expect, test } from "vitest";
import { clampPosition, newerPosition } from "@/lib/works/position";

const text = { kind: "text" as const, chapters: [{ title: "a" }, { title: "b" }], pages: [] };
const comic = { kind: "comic" as const, chapters: [], pages: [{ width: 1, height: 1 }] };

test.each([
  [null, 0, 0],
  [{ chapter: -3, block: -1 }, 0, 0],
  [{ chapter: 99, block: 4 }, 1, 4],
  [{ chapter: Number.NaN, block: 1.7 }, 0, 1],
  [{ chapter: 1, block: 1e12 }, 1, 100000],
])("위치 %j 를 범위 안으로", (raw, chapter, block) => {
  expect(clampPosition(text, raw)).toMatchObject({ chapter, block });
});

test("만화는 쪽 범위로 맞추고 block은 0", () => {
  expect(clampPosition(comic, { chapter: 5, block: 3 })).toMatchObject({ chapter: 0, block: 0 });
});

test("더 최근 위치를 쓴다", () => {
  const old = { chapter: 1, block: 0, updatedAt: 1 };
  const recent = { chapter: 0, block: 0, updatedAt: 2 };
  expect(newerPosition(old, recent)).toBe(recent);
  expect(newerPosition(recent, old)).toBe(recent);
  expect(newerPosition(null, old)).toBe(old);
  expect(newerPosition(null, null)).toBeNull();
});
