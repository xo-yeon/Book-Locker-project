import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { catalog } from "@/lib/works/catalog";
import { checkWork } from "@/lib/works/schema";

test("작품이 실려 있고 slug가 겹치지 않는다", () => {
  expect(catalog.filter((w) => w.kind === "text" && w.lang === "ko")).toHaveLength(10);
  expect(catalog.filter((w) => w.kind === "text" && w.lang === "en")).toHaveLength(10);
  expect(catalog.filter((w) => w.kind === "comic")).toHaveLength(3);
  expect(new Set(catalog.map((w) => w.slug)).size).toBe(catalog.length);
});

test.each(catalog.map((w) => [w.slug, w] as const))("%s: 근거와 파일이 모두 있다", (slug, work) => {
  expect(checkWork(work)).toEqual([]);
  if (work.kind === "comic") {
    work.pages.forEach((_, i) => expect(existsSync(`public/works/${slug}/${i}.webp`)).toBe(true));
  } else {
    work.chapters.forEach((_, i) => {
      const chapter = JSON.parse(readFileSync(`public/works/${slug}/${i}.json`, "utf8"));
      expect(chapter.blocks.length).toBeGreaterThan(0);
      expect(work.chapters[i].blocks).toBe(chapter.blocks.length);
    });
  }
});

const text = (slug: string) =>
  catalog
    .find((w) => w.slug === slug)!
    .chapters.map((_, i) => JSON.parse(readFileSync(`public/works/${slug}/${i}.json`, "utf8")).blocks.join("\n"))
    .join("\n");

test.each(catalog.filter((w) => w.kind === "text").map((w) => w.slug))("%s: 위키 문법 찌꺼기가 없다", (slug) => {
  expect(text(slug)).not.toMatch(/__[A-Z]+__|바깥 고리|\{\{|\[\[/);
});

test("표와 작가 서문이 빠지지 않는다", () => {
  expect(text("great-gatsby")).toContain("Rise from bed");
  expect(text("dorian-gray")).toContain("The artist is the creator of beautiful things");
});
