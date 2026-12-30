"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { savePosition } from "@/app/actions/positions";
import { clampPosition, newerPosition, type Position } from "@/lib/works/position";
import type { Work } from "@/lib/works/schema";
import { useAuth } from "./AuthProvider";
import { readStored, writeStored } from "./useStored";

// 처음에는 null. 브라우저와 서버 중 더 최근 위치를 고른 뒤 값이 생긴다.
export function usePosition(work: Work, server: Position | null) {
  const { user } = useAuth();
  const uid = user?.uid;
  const key = `pos:${uid ?? "guest"}:${work.slug}`;
  const [position, setPosition] = useState<Position | null>(null);
  const current = useRef<Position | null>(null);
  const pending = useRef<{ timer: number; run: () => void } | null>(null);

  useEffect(() => {
    const guest = readStored<Position>(`pos:guest:${work.slug}`);
    const local = uid ? newerPosition(readStored<Position>(key), guest) : guest;
    const start = clampPosition(work, newerPosition(local, server));
    current.current = start;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPosition(start);
  }, [work, server, uid, key]);

  const flush = useCallback(() => {
    if (!pending.current) return;
    clearTimeout(pending.current.timer);
    pending.current.run();
    pending.current = null;
  }, []);

  useEffect(() => flush, [flush]);

  const move = useCallback(
    (chapter: number, block: number) => {
      if (current.current?.chapter === chapter && current.current.block === block) return;
      const next = clampPosition(work, { chapter, block, updatedAt: Date.now() });
      current.current = next;
      setPosition(next);
      writeStored(key, next);
      if (!uid) return;
      if (pending.current) clearTimeout(pending.current.timer);
      const run = () => {
        pending.current = null;
        savePosition(work.slug, next.chapter, next.block).catch(() => {});
      };
      pending.current = { timer: window.setTimeout(run, 1000), run };
    },
    [work, key, uid],
  );

  return [position, move] as const;
}
