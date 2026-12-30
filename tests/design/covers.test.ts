import { expect, test } from "vitest";
import { coverStyle } from "@/lib/covers";
import { catalog } from "@/lib/works/catalog";
import { motifs } from "@/lib/works/motifs";

test("같은 제목은 같은 바탕, 바탕은 셋 중 하나", () => {
  expect(coverStyle("날개").tone).toBe(coverStyle("날개").tone);
  expect(new Set(catalog.map((w) => coverStyle(w.title).tone))).toEqual(new Set(["paper", "ink", "seal"]));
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
