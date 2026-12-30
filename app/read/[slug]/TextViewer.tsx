"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import ReaderBar from "@/components/ReaderBar";
import { scrollToIndex, settleOnIndex } from "@/components/readerScroll";
import { usePosition } from "@/components/usePosition";
import { useStored } from "@/components/useStored";
import { useTopIndex } from "@/components/useTopIndex";
import { isOrnament, openingIndex } from "@/lib/works/opening";
import type { Position } from "@/lib/works/position";
import type { Work } from "@/lib/works/schema";
import styles from "./Viewer.module.css";

type Loaded = { key: string; blocks?: string[]; failed?: boolean };

export default function TextViewer({ work, saved }: { work: Work; saved: Position | null }) {
  const [position, move, jumps] = usePosition(work, saved);
  const [settings, set] = useStored("reader:text", { size: 18, height: 1.9, dark: false });
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState<Loaded>({ key: "" });
  const chapter = position?.chapter;
  const key = `${chapter}:${attempt}`;
  const restore = useRef(true);

  useEffect(() => {
    if (chapter === undefined) return;
    const controller = new AbortController();
    fetch(`/works/${work.slug}/${chapter}.json`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        setLoaded({ key, blocks: (await response.json()).blocks });
      })
      .catch(() => {
        if (!controller.signal.aborted) setLoaded({ key, failed: true });
      });
    return () => controller.abort();
  }, [work.slug, chapter, key]);

  const ready = loaded.key === key && !!loaded.blocks;

  // 처음 열 때와 다른 기기의 위치를 받았을 때만 읽던 문단으로 옮긴다.
  const seen = useRef(0);
  useEffect(() => {
    if (jumps !== seen.current) {
      seen.current = jumps;
      restore.current = true;
    }
    if (!ready || !restore.current) return;
    restore.current = false;
    if (position?.block) settleOnIndex(position.block);
    else if (jumps) window.scrollTo(0, 0);
  }, [ready, position?.block, jumps]);

  // 밤 종이는 화면 전체에 입히고, 화면을 떠나면 되돌린다.
  useEffect(() => {
    document.documentElement.toggleAttribute("data-night", settings.dark);
    return () => document.documentElement.removeAttribute("data-night");
  }, [settings.dark]);

  // 글자 크기나 줄 간격을 바꿔도 읽던 문단에 머문다.
  const anchor = useRef(0);
  useLayoutEffect(() => {
    if (anchor.current) scrollToIndex(anchor.current);
    anchor.current = 0;
  }, [settings.size, settings.height]);

  function resize(change: { size?: number; height?: number }) {
    anchor.current = position?.block ?? 0;
    set(change);
  }

  const onTop = useCallback((block: number) => chapter !== undefined && move(chapter, block), [chapter, move]);
  useTopIndex(ready, onTop);

  const opening = ready ? openingIndex(loaded.blocks!) : -1;

  if (chapter === undefined)
    return (
      <>
        <ReaderBar title={work.title}>{null}</ReaderBar>
        <p className="muted">불러오는 중…</p>
      </>
    );

  function go(next: number) {
    restore.current = false;
    move(next, 0);
    window.scrollTo(0, 0);
  }

  const nav = (
    <div className={styles.bar}>
      <button disabled={chapter === 0} onClick={() => go(chapter - 1)}>
        이전 장
      </button>
      {work.chapters.length > 1 && (
        <select value={chapter} onChange={(e) => go(Number(e.target.value))} aria-label="장 선택">
          {work.chapters.map((c, i) => (
            <option key={i} value={i}>
              {c.title}
            </option>
          ))}
        </select>
      )}
      <button disabled={chapter === work.chapters.length - 1} onClick={() => go(chapter + 1)}>
        다음 장
      </button>
    </div>
  );

  return (
    <div>
      <ReaderBar title={work.title}>
        <button aria-label="글자 작게" disabled={settings.size <= 14} onClick={() => resize({ size: settings.size - 2 })}>
          가-
        </button>
        <button aria-label="글자 크게" disabled={settings.size >= 30} onClick={() => resize({ size: settings.size + 2 })}>
          가+
        </button>
        <button onClick={() => resize({ height: settings.height >= 2.3 ? 1.5 : settings.height + 0.4 })}>줄 간격</button>
        <button onClick={() => set({ dark: !settings.dark })}>{settings.dark ? "밝게" : "어둡게"}</button>
      </ReaderBar>
      <header className={styles.cover}>
        <h1>{work.title}</h1>
        <p>{work.author} 지음</p>
        <span aria-hidden="true">❦</span>
      </header>
      {work.chapters.length > 1 && nav}
      <div className={styles.text} lang={work.lang} style={{ fontSize: settings.size, lineHeight: settings.height }}>
        {loaded.key !== key && <p>불러오는 중…</p>}
        {loaded.key === key && loaded.failed && (
          <p>
            본문을 불러오지 못했습니다. <button onClick={() => setAttempt((n) => n + 1)}>다시 시도</button>
          </p>
        )}
        {ready && (
          <>
            {work.chapters.length > 1 && <h2>{work.chapters[chapter].title}</h2>}
            {loaded.blocks!.map((block, i) => (
              <p key={i} data-index={i} className={i === opening ? styles.opening : isOrnament(block) ? styles.ornament : undefined}>
                {block}
              </p>
            ))}
          </>
        )}
      </div>
      {work.chapters.length > 1 && ready && nav}
    </div>
  );
}
