import { expect, test } from "vitest";
import { cleanText, toHttps, toIsbn13 } from "@/lib/books/normalize";

test("ISBN을 13자리로 맞춘다", () => {
  expect(toIsbn13("978-89-364-3359-8")).toBe("9788936433598");
  expect(toIsbn13("8936433598")).toBe("9788936433598");
});

test("없거나 틀린 ISBN은 null", () => {
  expect(toIsbn13("")).toBeNull();
  expect(toIsbn13("9788936433590")).toBeNull();
  expect(toIsbn13("8936433590")).toBeNull();
  expect(toIsbn13("abc")).toBeNull();
});

test("태그와 엔티티를 글자로 바꾼다", () => {
  expect(cleanText("<b>토지</b> &amp; 생명 ")).toBe("토지 & 생명");
  expect(cleanText("&lt;칼&#39;의&gt; 노래")).toBe("<칼'의> 노래");
});

test("표지 주소는 https만", () => {
  expect(toHttps("http://a/x.jpg")).toBe("https://a/x.jpg");
  expect(toHttps("https://a/x.jpg")).toBe("https://a/x.jpg");
  expect(toHttps("")).toBeNull();
  expect(toHttps(undefined)).toBeNull();
  expect(toHttps("javascript:alert(1)")).toBeNull();
});

test("문단과 줄바꿈 태그는 줄바꿈으로 남긴다", () => {
  expect(cleanText("<p>첫 문장.</p><p>둘째<br>셋째<br/>넷째</p>")).toBe("첫 문장.\n둘째\n셋째\n넷째");
  expect(cleanText("&constructor; 그대로")).toBe("&constructor; 그대로");
});
