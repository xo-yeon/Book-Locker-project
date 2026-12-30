import { expect, test } from "vitest";
import { isOrnament, openingIndex } from "@/lib/works/opening";

test.each([
  [["🙝🙟", "새침하게 흐린 품이 눈이 올 듯하더니 눈은 아니 오고 비가 내리었다."], 1],
  [["1", "김군! 수삼 차 편지는 반갑게 받았다."], 1],
  [["“장인님! 인제 저…….”", "내가 뒤통수를 긁었다."], 0],
  [["Down the Rabbit-Hole", "Alice was beginning to get very tired of sitting by her sister on the bank."], 1],
  [["Who Stole the Tarts?", "The King and Queen of Hearts were seated on their throne when they arrived."], 1],
  [["To Mrs. Saville, England.", "You will rejoice to hear that no disaster has accompanied the commencement."], 1],
])("첫 글자를 장식할 문단은 본문의 첫 문단: %j", (blocks, index) => {
  expect(openingIndex(blocks)).toBe(index);
});

test("글자가 없는 줄은 장식선으로 본다", () => {
  expect(isOrnament("🙝🙟")).toBe(true);
  expect(isOrnament("1")).toBe(false);
  expect(openingIndex(["🙝🙟"])).toBe(-1);
});
