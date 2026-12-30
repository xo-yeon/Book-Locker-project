import { describe, expect, it } from "vitest";
import { atSpread, comicPage, onSpread, pageCount, spreadAt, spreadOf, topBlock, turnFor } from "@/lib/works/pages";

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

// 문단마다 시작하는 단과 끝나는 단
const starts = [0, 0, 1, 4, 4];
const ends = [0, 1, 3, 4, 4];

describe("펼침면에서 저장할 문단", () => {
  it("펼침면 맨 위에 걸친 문단, 앞에서 이어지는 문단도 포함", () => {
    expect(topBlock(ends, 0, 2)).toBe(0);
    expect(topBlock(ends, 1, 2)).toBe(2);
    expect(topBlock(ends, 2, 2)).toBe(3);
    expect(topBlock(ends, 2, 1)).toBe(2);
  });
  it("화면에 보이는 문단", () => {
    expect(onSpread(starts, ends, 2, 1)).toEqual([2]);
    expect(onSpread(starts, ends, 1, 2)).toEqual([2]);
    expect(onSpread(starts, ends, 0, 2)).toEqual([0, 1, 2]);
  });
});

describe("넘기는 방향", () => {
  it("화살표", () => {
    expect(turnFor({ key: "ArrowRight" })).toBe(1);
    expect(turnFor({ key: "ArrowLeft" })).toBe(-1);
    expect(turnFor({ key: "a" })).toBe(0);
  });
  it("스페이스는 다음, Shift+스페이스는 이전", () => {
    expect(turnFor({ key: " " })).toBe(1);
    expect(turnFor({ key: " ", shift: true })).toBe(-1);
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
  const roundTrip = (s: number[], e: number[], count: number, per: number) => {
    for (let spread = 0; spread <= spreadOf(count - 1, per); spread++)
      expect(spreadAt(s, e, count, per, atSpread(s, e, spread, per, count))).toBe(spread);
  };
  it("넘긴 펼침면이 그대로 다시 나온다, 긴 문단 가운데도", () => {
    roundTrip(starts, ends, 5, 1);
    roundTrip(starts, ends, 5, 2);
  });
  it("앞 문단이 이어지는 쪽에서 창 크기를 바꿔도 그 글을 건너뛰지 않는다", () => {
    // 1쪽은 문단 0의 뒷부분과 문단 1의 시작
    const at = atSpread([0, 1], [1, 1], 1, 1, 2);
    expect(at.block).toBe(0);
    expect(spreadAt([0, 2], [2, 3], 4, 1, at)).toBeLessThan(2);
  });
  it("열네 쪽짜리 문단 가운데를 화면이 달라져도 비슷한 곳에서 연다", () => {
    const at = atSpread([0], [13], 7, 1, 14);
    expect(spreadAt([0], [13], 14, 1, at)).toBe(7);
    expect(spreadAt([0], [27], 28, 1, at)).toBe(14);
  });
  it("앞 장의 끝: 가장 뒤 문단의 끝을 가리키면 마지막 펼침면", () => {
    expect(spreadAt(starts, ends, 5, 1, { block: 100000, offset: 0.9999 })).toBe(4);
    expect(spreadAt([0], [13], 14, 1, { block: 100000, offset: 0.9999 })).toBe(13);
  });
});

describe("제목이 첫 쪽을 다 채운 화면", () => {
  it("제목 쪽도 첫 문단의 자리라서 되돌아갈 수 있다", () => {
    expect(spreadAt([2, 3], [2, 4], 5, 1, { block: 0 })).toBe(0);
    for (let spread = 0; spread < 5; spread++)
      expect(spreadAt([2, 3], [2, 4], 5, 1, atSpread([2, 3], [2, 4], spread, 1, 5))).toBe(spread);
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
