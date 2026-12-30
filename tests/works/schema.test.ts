import { expect, test } from "vitest";
import { checkWork, type Work } from "@/lib/works/schema";

const work: Work = {
  slug: "dongbaek",
  kind: "text",
  lang: "ko",
  title: "동백꽃",
  author: "김유정",
  authorDeathYear: 1937,
  firstPublished: 1936,
  sourceUrl: "https://ko.wikisource.org/wiki/x",
  rights: "저작자 사망 후 70년 경과",
  checkedAt: "2026-12-30",
  chapters: [{ title: "동백꽃" }],
  pages: [],
};

test("정상 작품은 문제가 없다", () => {
  expect(checkWork(work)).toEqual([]);
});

test.each([
  { sourceUrl: undefined },
  { sourceUrl: "http://a" },
  { rights: " " },
  { checkedAt: "" },
  { authorDeathYear: undefined },
  { authorDeathYear: 1963 },
  { lang: "en", firstPublished: 1931 },
  { slug: "../secret" },
  { chapters: [] },
  { kind: "comic", pages: [] },
])("문제를 보고한다: %j", (change) => {
  expect(checkWork({ ...work, ...change })).not.toEqual([]);
});

test("객체가 아니면 문제", () => {
  expect(checkWork(null)).not.toEqual([]);
});
