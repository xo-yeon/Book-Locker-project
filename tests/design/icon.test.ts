import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";

test("탭 아이콘은 글꼴에 기대지 않고 선으로 그린다", () => {
  const svg = readFileSync("app/icon.svg", "utf8");
  expect(svg).not.toMatch(/<text|font-family/);
  expect(svg).toContain("#b23a18");
  expect(existsSync("app/apple-icon.png")).toBe(true);
});
