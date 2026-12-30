import { expect, test } from "vitest";
import { parseWikitext, parseXhtml } from "@/lib/works/parse";

test("위키 문법을 걷어내고 문단으로 나눈다", () => {
  const src = `{{머리말
 | title = 제목
 | author = [[글쓴이:김유정|김유정]]
}}

첫 ''문단''이다.<ref>각주</ref>
같은 문단 <!-- 주석 -->이어짐.

== 2 ==

[[링크|보이는 글]]와 [[그냥]] &amp; 끝.<br/>다음 줄

== 라이선스 ==
{{PD-old-70}}

[[분류:단편소설]]`;
  expect(parseWikitext(src)).toEqual(["첫 문단이다. 같은 문단 이어짐.", "2", "보이는 글와 그냥 & 끝.\n다음 줄"]);
});

test("XHTML에서 장 제목과 문단을 뽑는다", () => {
  const src = `<html><head><title>x</title></head><body><section id="chapter-1">
<h2 epub:type="ordinal">I</h2>
<p>It&#8217;s <i>fine</i>,
   really.<a href="endnotes.xhtml#n1" epub:type="noteref">1</a></p>
<blockquote><p>Quote &amp; more</p></blockquote>
</section></body></html>`;
  expect(parseXhtml(src)).toEqual([{ title: "I", blocks: ["It’s fine, really.", "Quote & more"] }]);
});

test("한 파일의 여러 장(h2)을 나눈다", () => {
  const src = `<body><section><h2>One</h2><p>a</p></section><section><h2>Two</h2><p>b</p></section></body>`;
  expect(parseXhtml(src).map((c) => c.title)).toEqual(["One", "Two"]);
});

test("=가 세 개인 라이선스 제목부터도 잘라낸다", () => {
  expect(parseWikitext("본문.\n\n=== 라이선스 ===\n{{PD-old-70}}")).toEqual(["본문."]);
});

test("홑줄바꿈은 이어 붙이고 <br>과 들여쓴 줄만 나눈다", () => {
  expect(parseWikitext("나는\n받을 수 없다.\n\n:첫 줄\n:둘째 줄\n\n하나<br />둘")).toEqual(["나는 받을 수 없다.", "첫 줄\n둘째 줄", "하나\n둘"]);
});

test("목차 표시와 바깥 고리 부분은 본문이 아니다", () => {
  expect(parseWikitext("__TOC__\n== 1 ==\n본문.\n\n==바깥 고리==\n{{위키백과|x}}")).toEqual(["1", "본문."]);
});

test("표는 한 행을 한 문단으로 읽는다", () => {
  const src = `<body><section><h2>I</h2><p>a</p><table><tbody><tr>
<td>Rise from bed</td><td><time>6:00</time></td>
</tr></tbody></table></section></body>`;
  expect(parseXhtml(src)[0].blocks).toEqual(["a", "Rise from bed 6:00"]);
});

test("읽지 못하는 요소의 글이 있으면 조용히 버리지 않고 실패한다", () => {
  expect(() => parseXhtml(`<body><h2>I</h2><p>a</p><dl><dt>lost</dt></dl></body>`)).toThrow(/lost/);
});
