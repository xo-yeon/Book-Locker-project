"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { loadPosition, savePosition } from "@/app/actions/positions";
import { createPositionKeeper } from "@/lib/works/keeper";
import type { Position } from "@/lib/works/position";
import type { Work } from "@/lib/works/schema";
import { useAuth } from "./AuthProvider";
import { readStored, removeStored, writeStored } from "./useStored";

const store = { read: (key: string) => readStored<Position>(key), write: writeStored, remove: removeStored };

// 처음에는 null. 브라우저와 서버 중 더 최근 위치를 고른 뒤 값이 생긴다.
// jumps는 다른 기기의 위치로 옮겨야 할 때마다 늘어난다.
export function usePosition(work: Work, server: Position | null) {
  const { user } = useAuth();
  const uid = user?.uid;
  const [position, setPosition] = useState<Position | null>(null);
  const [jumps, setJumps] = useState(0);
  const keeper = useRef<ReturnType<typeof createPositionKeeper> | null>(null);
  const last = useRef<Position | null>(null);
  const signedIn = useRef(false);

  useEffect(() => {
    if (uid) signedIn.current = true;
    const next = createPositionKeeper({
      work,
      uid,
      server,
      detached: !uid && signedIn.current ? (last.current ?? undefined) : undefined,
      store,
      save: (chapter, block, offset, done) => savePosition(work.slug, chapter, block, offset, done),
      load: () => loadPosition(work.slug),
    });
    keeper.current = next;
    last.current = next.start();
    setPosition(last.current);

    const check = () => {
      // 화면을 가리거나 탭을 닫으면 1초를 기다리지 않고 바로 올린다.
      if (document.visibilityState !== "visible") return next.flush();
      next.refresh().then((remote) => {
        if (!remote || keeper.current !== next) return;
        last.current = remote;
        setPosition(remote);
        setJumps((n) => n + 1);
      });
    };
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);
    window.addEventListener("pagehide", next.flush);
    return () => {
      window.removeEventListener("pagehide", next.flush);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("focus", check);
      next.flush();
    };
  }, [work, server, uid]);

  const move = useCallback((chapter: number, block: number, offset?: number, done?: boolean) => {
    const next = keeper.current?.move(chapter, block, offset, done);
    if (!next) return;
    last.current = next;
    setPosition(next);
  }, []);

  return [position, move, jumps] as const;
}
