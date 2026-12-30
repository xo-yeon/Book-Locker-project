import { parseXhtml } from "../../lib/works/parse.ts";
import { addToCatalog, get, saveChapters, sleep, TODAY } from "./common.mjs";

const works = [
  ["dorian-gray", "oscar-wilde_the-picture-of-dorian-gray", "The Picture of Dorian Gray", "Oscar Wilde", 1900, 1890],
  ["pride-and-prejudice", "jane-austen_pride-and-prejudice", "Pride and Prejudice", "Jane Austen", 1817, 1813],
  ["sherlock-holmes", "arthur-conan-doyle_the-adventures-of-sherlock-holmes", "The Adventures of Sherlock Holmes", "Arthur Conan Doyle", 1930, 1892],
  ["alice", "lewis-carroll_alices-adventures-in-wonderland_john-tenniel", "Alice's Adventures in Wonderland", "Lewis Carroll", 1898, 1865],
  ["frankenstein", "mary-shelley_frankenstein", "Frankenstein", "Mary Shelley", 1851, 1818],
  ["jekyll-and-hyde", "robert-louis-stevenson_the-strange-case-of-dr-jekyll-and-mr-hyde", "The Strange Case of Dr. Jekyll and Mr. Hyde", "Robert Louis Stevenson", 1894, 1886],
  ["christmas-carol", "charles-dickens_a-christmas-carol", "A Christmas Carol", "Charles Dickens", 1870, 1843],
  ["time-machine", "h-g-wells_the-time-machine", "The Time Machine", "H. G. Wells", 1946, 1895],
  ["great-gatsby", "f-scott-fitzgerald_the-great-gatsby", "The Great Gatsby", "F. Scott Fitzgerald", 1940, 1925],
  ["dubliners", "james-joyce_dubliners", "Dubliners", "James Joyce", 1941, 1914],
];

for (const [slug, repo, title, author, authorDeathYear, firstPublished] of works) {
  const base = `https://raw.githubusercontent.com/standardebooks/${repo}/master/src/epub`;
  const opf = await (await get(`${base}/content.opf`)).text();
  const hrefs = new Map([...opf.matchAll(/<item\b[^>]*>/g)].map(([tag]) => [tag.match(/\bid="([^"]+)"/)[1], tag.match(/\bhref="([^"]+)"/)[1]]));
  const spine = [...opf.matchAll(/<itemref\b[^>]*idref="([^"]+)"/g)].map(([, id]) => hrefs.get(id));
  const chapters = [];
  for (const href of spine) {
    if (/halftitle|titlepage|imprint|colophon|uncopyright|endnotes|toc|loi/.test(href)) continue;
    const xhtml = await (await get(`${base}/${href}`)).text();
    // 본문과 작가 서문
    if (!/epub:type="[^"]*(bodymatter|preface)/.test(xhtml)) continue;
    for (const chapter of parseXhtml(xhtml)) chapters.push({ ...chapter, title: chapter.title || `${chapters.length + 1}` });
    await sleep(300);
  }
  const length = chapters.flatMap((c) => c.blocks).join("").length;
  if (length < 20000) throw new Error(`${title}: 본문이 너무 짧음 (${length})`);
  await saveChapters(slug, chapters);
  await addToCatalog({
    slug, kind: "text", lang: "en", title, author, authorDeathYear, firstPublished,
    sourceUrl: `https://github.com/standardebooks/${repo}`,
    rights: `${firstPublished}년 발표, 저작자 ${authorDeathYear}년 사망. Standard Ebooks가 CC0로 배포.`,
    checkedAt: TODAY, chapters: chapters.map((c) => ({ title: c.title, blocks: c.blocks.length })), pages: [],
  });
  console.log(title, chapters.length, length);
}
