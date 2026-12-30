import { cleanText } from "../books/normalize.ts";

const toBlocks = (text: string) =>
  text
    .split(/\n\s*\n/)
    .map((block) => block.split("\n").map((line) => cleanText(line)).filter(Boolean).join("\n"))
    .filter(Boolean);

const BREAK = "\u0000";

export function parseWikitext(source: string): string[] {
  let text = source
    .replace(/\r/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<ref[^>]*\/>|<ref[^>]*>[\s\S]*?<\/ref>/g, "")
    .replace(/__[A-Z]+__/g, "")
    .replace(/^=+\s*(라이선스|저작권|바깥 고리)\s*=+[\s\S]*/m, "");
  // 안쪽 틀부터 반복해서 지운다.
  for (let before = ""; before !== text; ) {
    before = text;
    text = text.replace(/\{\{[^{}]*\}\}/g, "");
  }
  text = text
    .replace(/\[\[(?:분류|Category|파일|File):[^\]]*\]\]/gi, "")
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1")
    .replace(/'{2,}/g, "")
    .replace(/^=+\s*(.*?)\s*=+\s*$/gm, "\n$1\n")
    // 위키 문법에서 홑줄바꿈은 빈칸이다. <br>과 들여쓰기·목록 줄만 실제 줄바꿈이다.
    .replace(/<br\s*\/?>\n?/gi, BREAK)
    .replace(/^[:;*#]+\s*(.*)$/gm, `$1${BREAK}`)
    .replace(new RegExp(`${BREAK}\n(?!\n)`, "g"), BREAK)
    .replace(/(?<!\n)\n(?!\n)/g, " ")
    .replaceAll(BREAK, "\n");
  return toBlocks(text);
}

export function parseXhtml(source: string): { title: string; blocks: string[] }[] {
  const body = source
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/[\s\S]*<body[^>]*>/, "")
    .replace(/<\/body>[\s\S]*/, "")
    .replace(/<a\b[^>]*noteref[^>]*>[\s\S]*?<\/a>/g, "");
  const chapters: { title: string; blocks: string[] }[] = [];
  // 문단으로 취급하는 요소만 순서대로 읽는다. 표는 한 행이 한 문단이다.
  const elements = /<(h[1-6]|p|tr)\b[^>]*>([\s\S]*?)<\/\1>/g;
  const unread = cleanText(body.replace(elements, ""));
  if (unread) throw new Error(`읽지 못한 글: ${unread.slice(0, 80)}`);
  for (const [, tag, inner] of body.matchAll(elements)) {
    const text = inner
      .split(/<br\s*\/?>/)
      .map((line) => cleanText(line.replace(/<\/t[dh]>/g, " ").replace(/\s+/g, " ")).replace(/ +/g, " "))
      .filter(Boolean)
      .join("\n");
    if (!text) continue;
    const heading = tag.startsWith("h");
    const last = chapters.at(-1);
    if (heading && (!last || last.blocks.length)) chapters.push({ title: text, blocks: [] });
    else if (heading) last!.title += ` · ${text}`;
    else if (last) last.blocks.push(text);
    else chapters.push({ title: "", blocks: [text] });
  }
  return chapters.filter((chapter) => chapter.blocks.length);
}
