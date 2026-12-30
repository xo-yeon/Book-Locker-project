"use client";

import { useEffect } from "react";
import { readerTop } from "./readerScroll";

// 화면 맨 위에 걸친 [data-index] 요소의 번호를 알려준다.
export function useTopIndex(enabled: boolean, onChange: (index: number) => void) {
  useEffect(() => {
    if (!enabled) return;
    let timer = 0;
    const onScroll = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        const top = [...document.querySelectorAll<HTMLElement>("[data-index]")].find(
          (element) => element.getBoundingClientRect().bottom > readerTop() + 8,
        );
        if (top) onChange(Number(top.dataset.index));
      }, 200);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [enabled, onChange]);
}
