"use client";

import { useEffect, useRef } from "react";
import { turnFor } from "@/lib/works/pages";

// 화살표 키, 좌우 누르기, 밀기를 쪽 넘김으로 바꾼다.
export function useTurn({
  turn,
  rtl = false,
  swipe = true,
  blocked,
}: {
  turn: (step: -1 | 1) => void;
  rtl?: boolean;
  swipe?: boolean;
  blocked: boolean; // 설정 화면이 열려 있으면 넘기지 않는다.
}) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);

  useEffect(() => {
    if (blocked) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.target instanceof HTMLSelectElement || event.target instanceof HTMLInputElement) return;
      // 단추나 링크 위의 스페이스는 누르기다.
      if (event.key === " " && event.target instanceof Element && event.target.closest("button, a")) return;
      const step = turnFor({ key: event.key, shift: event.shiftKey }, rtl);
      if (step) {
        event.preventDefault();
        turn(step);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [turn, rtl, blocked]);

  return {
    onPointerDown(event: React.PointerEvent) {
      start.current = event.pointerType === "mouse" ? null : { x: event.clientX, y: event.clientY };
      swiped.current = false;
    },
    onPointerUp(event: React.PointerEvent) {
      const from = start.current;
      start.current = null;
      if (!from || !swipe || blocked) return;
      const dx = event.clientX - from.x;
      if (Math.abs(dx) < Math.abs(event.clientY - from.y)) return;
      const step = turnFor({ dx }, rtl);
      if (!step) return;
      swiped.current = true;
      turn(step);
    },
    onClick(event: React.MouseEvent) {
      if (blocked || swiped.current) return;
      if ((event.target as Element).closest("button, a, select, input")) return;
      if (window.getSelection()?.toString()) return;
      const box = event.currentTarget.getBoundingClientRect();
      const step = turnFor({ x: event.clientX - box.left, width: box.width }, rtl);
      if (step) turn(step);
    },
  };
}
