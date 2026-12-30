import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// 좁은 화면 규칙에서 선택자에 min-height: 40px 가 걸려 있는지 본다.
function tall(file: string, selector: string) {
  const css = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const mobile = css.slice(css.indexOf("@media (max-width: 770px)"));
  return [...mobile.matchAll(/([^{}]+)\{([^{}]*)\}/g)].some(
    ([, selectors, body]) =>
      selectors.split(",").some((s) => s.trim() === selector) && body.includes("min-height: 40px"),
  );
}

describe("좁은 화면에서 누르는 곳은 40px 이상", () => {
  it.each([
    ["components/NavBar.module.css", "a.account"],
    ["components/NavBar.module.css", ".account button"],
    ["app/read/[slug]/Viewer.module.css", ".back"],
    ["app/read/[slug]/Viewer.module.css", ".tools button"],
    ["app/read/[slug]/Viewer.module.css", ".foot button"],
    ["app/read/[slug]/Viewer.module.css", ".panel button"],
  ])("%s %s", (file, selector) => {
    expect(tall(file, selector)).toBe(true);
  });
});
