"use client";

import { useLayoutEffect, useState } from "react";
import { pageCount } from "@/lib/works/pages";

export interface Pages {
  key: string;
  per: number; // 한 번에 보이는 쪽 수
  count: number;
  starts: number[];
  ends: number[];
  step: number; // 펼침면 하나를 넘길 때 옮기는 거리
}

// 여러 단으로 흘린 본문을 재서 쪽 수와 문단이 시작하는 단을 알려준다.
export function usePages(
  view: React.RefObject<HTMLElement | null>,
  flow: React.RefObject<HTMLElement | null>,
  { key, ready, margin, style }: { key: string; ready: boolean; margin: number; style: string },
) {
  const [pages, setPages] = useState<Pages | null>(null);

  useLayoutEffect(() => {
    const box = view.current;
    const text = flow.current;
    if (!ready || !box || !text) return;
    const measure = () => {
      // 반올림한 폭을 쓰면 쪽을 넘길수록 어긋난다.
      const width = box.getBoundingClientRect().width;
      if (!width) return;
      const per = window.innerWidth >= 900 && width >= 600 ? 2 : 1;
      const gap = margin * 2;
      const column = (width - gap * (per - 1)) / per;
      text.style.setProperty("column-count", String(per));
      text.style.setProperty("column-gap", `${gap}px`);
      const left = text.getBoundingClientRect().left;
      const columnAt = (rect: DOMRect | undefined) =>
        Math.max(0, Math.floor(((rect?.left ?? left) - left + 2) / (column + gap)));
      const rects = [...text.querySelectorAll<HTMLElement>("[data-index]")].map((element) => element.getClientRects());
      const starts = rects.map((r) => columnAt(r[0]));
      const ends = rects.map((r) => columnAt(r[r.length - 1]));
      const count = pageCount(text.scrollWidth, column, gap);
      setPages({ key, per, count, starts, ends, step: width + gap });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    // 웹 글꼴이 늦게 적용되면 줄이 바뀐다.
    document.fonts.addEventListener("loadingdone", measure);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", measure);
    };
  }, [view, flow, key, ready, margin, style]);

  return pages?.key === key ? pages : null;
}
