import { parseWikitext } from "../../lib/works/parse.ts";
import { addToCatalog, get, saveChapters, sleep, TODAY } from "./common.mjs";

const works = [
  ["dongbaek", "동백꽃", "김유정", 1937, 1936],
  ["bombom", "봄봄", "김유정", 1937, 1935],
  ["nalgae", "날개", "이상", 1937, 1936],
  ["unsu-joeun-nal", "운수 좋은 날", "현진건", 1943, 1924],
  ["bincheo", "빈처", "현진건", 1943, 1921],
  ["b-sagam", "B사감과 러브레터", "현진건", 1943, 1925],
  ["memil-kkot", "메밀꽃 필 무렵", "이효석", 1942, 1936],
  ["gamja", "감자", "김동인", 1951, 1925],
  ["mulle-banga", "물레방아", "나도향", 1926, 1925],
  ["talchulgi", "탈출기", "최서해", 1932, 1925],
];

for (const [slug, title, author, authorDeathYear, firstPublished] of works) {
  const query = new URLSearchParams({ action: "parse", page: title, prop: "wikitext", redirects: "1", format: "json", formatversion: "2" });
  const body = await (await get(`https://ko.wikisource.org/w/api.php?${query}`)).json();
  const source = body.parse.wikitext;
  if (!/\{\{\s*PD[-|}]/i.test(source)) throw new Error(`${title}: PD 라이선스 틀이 없음`);
  const blocks = parseWikitext(source);
  if (blocks.join("").length < 2000) throw new Error(`${title}: 본문이 너무 짧음 (${blocks.join("").length})`);
  await saveChapters(slug, [{ title, blocks }]);
  await addToCatalog({
    slug, kind: "text", lang: "ko", title, author, authorDeathYear, firstPublished,
    sourceUrl: `https://ko.wikisource.org/wiki/${encodeURIComponent(body.parse.title.replaceAll(" ", "_"))}`,
    rights: `저작자 ${author}(${authorDeathYear}년 사망)의 보호기간 만료. 위키문헌 퍼블릭 도메인 표시 확인.`,
    checkedAt: TODAY, chapters: [{ title, blocks: blocks.length }], pages: [],
  });
  console.log(title, blocks.length, blocks.join("").length);
  await sleep(5000);
}
