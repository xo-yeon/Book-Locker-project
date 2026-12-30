export interface Work {
  slug: string;
  kind: "text" | "comic";
  lang: "ko" | "en" | "fr";
  title: string;
  author: string;
  authorDeathYear: number;
  firstPublished: number;
  sourceUrl: string;
  rights: string;
  checkedAt: string;
  chapters: { title: string; blocks?: number }[];
  pages: { width: number; height: number }[];
}

// 만료 근거가 없는 작품은 실을 수 없다. 문제 목록을 돌려준다.
export function checkWork(value: unknown): string[] {
  if (!value || typeof value !== "object") return ["not an object"];
  const w = value as Partial<Work>;
  const problems: string[] = [];
  const text = (v: unknown) => typeof v === "string" && v.trim() !== "";
  if (!/^[a-z0-9-]+$/.test(w.slug ?? "")) problems.push("slug");
  if (w.kind !== "text" && w.kind !== "comic") problems.push("kind");
  if (w.lang !== "ko" && w.lang !== "en" && w.lang !== "fr") problems.push("lang");
  if (!text(w.title) || !text(w.author)) problems.push("title/author");
  if (!w.sourceUrl?.startsWith("https://")) problems.push("sourceUrl");
  if (!text(w.rights)) problems.push("rights");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(w.checkedAt ?? "")) problems.push("checkedAt");
  if (!Number.isInteger(w.authorDeathYear) || w.authorDeathYear! >= 1963) problems.push("authorDeathYear");
  if (!Number.isInteger(w.firstPublished) || (w.lang !== "ko" && w.firstPublished! > 1930)) problems.push("firstPublished");
  if (!(w.kind === "comic" ? w.pages : w.chapters)?.length) problems.push("empty");
  return problems;
}
