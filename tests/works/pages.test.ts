import { describe, expect, it } from "vitest";
import { atSpread, blockOnSpread, comicPage, pageCount, spreadAt, spreadOf, turnFor } from "@/lib/works/pages";

describe("쪽 계산", () => {
  it("흘린 폭에서 단 수를 센다", () => {
    expect(pageCount(300, 300, 40)).toBe(1);
    expect(pageCount(300 * 3 + 40 * 2, 300, 40)).toBe(3);
    expect(pageCount(0, 300, 40)).toBe(1);
  });
  it("단이 속한 펼침면", () => {
    expect(spreadOf(3, 2)).toBe(1);
    expect(spreadOf(3, 1)).toBe(3);
  });
});

describe("펼침면에서 저장할 문단", () => {
  const starts = [0, 0, 1, 4, 4]; // 문단마다 시작하는 단
  it("그 펼침면에서 시작하는 첫 문단", () => {
    expect(blockOnSpread(starts, 0, 2)).toBe(0);
    expect(blockOnSpread(starts, 2, 2)).toBe(3);
    expect(blockOnSpread(starts, 1, 1)).toBe(2);
  });
  it("시작하는 문단이 없으면 걸쳐 있는 문단", () => {
    expect(blockOnSpread(starts, 2, 1)).toBe(2);
    expect(blockOnSpread(starts, 1, 2)).toBe(2);
  });
  it("저장한 문단으로 다시 열면 같은 펼침면", () => {
    for (const spread of [0, 2]) expect(spreadOf(starts[blockOnSpread(starts, spread, 2)], 2)).toBe(spread);
  });
});

describe("넘기는 방향", () => {
  it("화살표", () => {
    expect(turnFor({ key: "ArrowRight" })).toBe(1);
    expect(turnFor({ key: "ArrowLeft" })).toBe(-1);
    expect(turnFor({ key: "a" })).toBe(0);
  });
  it("누른 자리: 왼쪽 3분의 1은 이전, 오른쪽 3분의 1은 다음", () => {
    expect(turnFor({ x: 10, width: 300 })).toBe(-1);
    expect(turnFor({ x: 150, width: 300 })).toBe(0);
    expect(turnFor({ x: 290, width: 300 })).toBe(1);
  });
  it("밀기: 왼쪽으로 밀면 다음, 조금 움직인 것은 무시", () => {
    expect(turnFor({ dx: -80 })).toBe(1);
    expect(turnFor({ dx: 80 })).toBe(-1);
    expect(turnFor({ dx: 20 })).toBe(0);
  });
  it("오른쪽에서 왼쪽으로 읽으면 반대", () => {
    expect(turnFor({ key: "ArrowLeft" }, true)).toBe(1);
    expect(turnFor({ x: 10, width: 300 }, true)).toBe(1);
  });
});

describe("읽는 자리와 펼침면", () => {
  const starts = [0, 0, 1, 4, 4];
  it("넘긴 펼침면이 그대로 다시 나온다, 긴 문단 가운데도", () => {
    for (let spread = 0; spread < 5; spread++)
      expect(spreadAt(starts, 5, 1, atSpread(starts, spread, 1, 5))).toBe(spread);
  });
  it("열네 쪽짜리 문단 가운데를 화면이 달라져도 비슷한 곳에서 연다", () => {
    const at = atSpread([0], 7, 1, 14);
    expect(spreadAt([0], 14, 1, at)).toBe(7);
    expect(spreadAt([0], 28, 1, at)).toBe(14);
  });
  it("글자가 작아져 문단이 짧아지면 다음 문단을 넘어가지 않는다", () => {
    expect(spreadAt([0, 1], 3, 1, { block: 0, offset: 0.9 })).toBe(1);
  });
  it("저장된 문단이 장보다 뒤면 마지막 문단", () => {
    expect(spreadAt([0, 1], 2, 1, { block: 99 })).toBe(1);
  });
});

describe("제목이 첫 쪽을 다 채운 화면", () => {
  it("제목 쪽도 첫 문단의 자리라서 되돌아갈 수 있다", () => {
    expect(spreadAt([2, 3], 5, 1, { block: 0 })).toBe(0);
    for (let spread = 0; spread < 3; spread++)
      expect(spreadAt([2, 3], 5, 1, atSpread([2, 3], spread, 1, 5))).toBe(spread);
  });
});

describe("만화에서 저장할 쪽", () => {
  it("두 쪽 보기의 첫 쪽, 마지막 펼침면에서는 마지막 쪽", () => {
    expect(comicPage(2, 2, 92)).toBe(2);
    expect(comicPage(90, 2, 92)).toBe(91);
    expect(comicPage(8, 2, 9)).toBe(8);
    expect(comicPage(91, 1, 92)).toBe(91);
  });
});
