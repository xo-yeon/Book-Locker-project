import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { coverStyle, tones } from "@/lib/covers";
import { catalog } from "@/lib/works/catalog";
import { motifs } from "@/lib/works/motifs";

test("같은 제목은 같은 천, 서가에는 여러 색이 섞인다", () => {
  expect(coverStyle("날개").tone).toBe(coverStyle("날개").tone);
  expect(new Set(catalog.map((w) => coverStyle(w.title).tone)).size).toBeGreaterThanOrEqual(4);
});

const css = readFileSync("components/Book.module.css", "utf8");
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

test.each([...tones])("%s 천 위의 글자는 4.5:1 이상", (tone) => {
  const body = css.match(new RegExp(`\\n\\.${tone} \\{([^}]*)\\}`))?.[1] ?? "";
  const color = (name: string) => body.match(new RegExp(`(?:^|[;\\s])${name}:\\s*(#[0-9a-f]{6})`, "i"))![1];
  const [hi, lo] = [luminance(color("background-color")), luminance(color("color"))].sort((a, b) => b - a);
  expect((hi + 0.05) / (lo + 0.05)).toBeGreaterThanOrEqual(4.5);
});

test("긴 낱말이나 긴 제목은 작게 쓴다", () => {
  expect(coverStyle("Frankenstein").long).toBe(true);
  expect(coverStyle("The Strange Case of Dr. Jekyll and Mr. Hyde").long).toBe(true);
  expect(coverStyle("메밀꽃 필 무렵 그리고 다른 이야기").long).toBe(true);
  expect(coverStyle("Dubliners").long).toBe(false);
  expect(coverStyle("동백꽃").long).toBe(false);
});

test("글 작품은 모두 선화가 있다", () => {
  expect(catalog.filter((w) => w.kind === "text" && !motifs[w.slug]).map((w) => w.slug)).toEqual([]);
});
