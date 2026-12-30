import { describe, expect, it } from "vitest";
import { backgrounds, chrome, defaults, inks, recolor, toSettings } from "@/lib/works/reader";

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

describe("읽기 설정", () => {
  it("저장한 것이 없으면 기본값", () => {
    expect(toSettings(null)).toEqual(defaults);
    expect(toSettings("x")).toEqual(defaults);
  });
  it("저장한 값을 쓰고, 범위를 벗어나거나 이상한 값은 되돌린다", () => {
    const s = toSettings({ size: 99, height: 0, spacing: "x", width: 900, margin: -5, font: "comic", bg: "red", fg: "#123456" });
    expect(s).toEqual({ ...defaults, size: 30, height: 1.4, width: 900, margin: 12, fg: "#123456" });
  });
  it("예전의 어둡게는 밤 색으로", () => {
    const night = backgrounds.find((b) => b.name === "밤")!;
    expect(toSettings({ size: 20, dark: true })).toMatchObject({ size: 20, bg: night.color, fg: night.ink });
    expect(toSettings({ dark: true })).not.toHaveProperty("dark");
  });
  it("바탕 견본과 짝 글자색은 4.5:1 이상", () => {
    for (const b of backgrounds) expect(ratio(b.color, b.ink), b.name).toBeGreaterThanOrEqual(4.5);
    expect(inks.length).toBeGreaterThan(2);
  });
});

describe("위아래 줄의 색", () => {
  it("읽을 수 있으면 그대로, 바탕과 비슷한 글자색을 골라도 단추는 보인다", () => {
    expect(chrome("#ffffff", "#1a1a1a")).toBe("#1a1a1a");
    expect(ratio("#ffffff", chrome("#ffffff", "#fefefe"))).toBeGreaterThanOrEqual(4.5);
    expect(ratio("#1e1b16", chrome("#1e1b16", "#1e1b16"))).toBeGreaterThanOrEqual(4.5);
  });
});

describe("색 하나만 바꿔도 다른 색은 보던 그대로", () => {
  it("예전의 어둡게를 쓰던 사람이 글자색을 골라도 밤 바탕이 남는다", () => {
    const old = { dark: true };
    const next = toSettings({ ...old, ...recolor(toSettings(old), { fg: "#d8d2c6" }) });
    expect(next).toMatchObject({ bg: "#1e1b16", fg: "#d8d2c6" });
    const bg = toSettings({ ...old, ...recolor(toSettings(old), { bg: "#000000" }) });
    expect(bg).toMatchObject({ bg: "#000000", fg: "#d8d2c6" });
  });
});
