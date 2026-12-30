import { afterEach, describe, expect, it, vi } from "vitest";
import { scrollToIndex } from "@/components/readerScroll";

const BAR = 50;

// 실제 브라우저처럼 문서 끝을 넘어서는 스크롤되지 않는 화면
function page(elementTop: number, maxScroll: number) {
  const win = {
    scrollY: 0,
    scrollTo(_x: number, y: number) {
      this.scrollY = Math.min(maxScroll, Math.max(0, y));
    },
    scrollBy(x: number, y: number) {
      this.scrollTo(x, this.scrollY + y);
    },
  };
  const element = {
    getBoundingClientRect: () => ({ top: elementTop - win.scrollY }),
    scrollIntoView: () => win.scrollTo(0, elementTop),
  };
  vi.stubGlobal("window", win);
  vi.stubGlobal("document", {
    querySelector: (selector: string) => (selector === "[data-reader-bar]" ? { offsetHeight: BAR } : element),
  });
  return win;
}

describe("읽던 문단으로 이동", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("문단을 도구줄 바로 아래에 둔다", () => {
    const win = page(800, 5000);
    scrollToIndex(3);
    expect(win.scrollY).toBe(800 - BAR);
  });

  it("문서 끝에 가까운 문단도 도구줄 높이를 두 번 빼지 않는다", () => {
    const win = page(1679, 1640);
    scrollToIndex(3);
    expect(win.scrollY).toBe(1679 - BAR);
  });
});
