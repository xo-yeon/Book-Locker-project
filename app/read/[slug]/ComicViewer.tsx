"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import ReaderBar from "@/components/ReaderBar";
import { readerTop, scrollToIndex } from "@/components/readerScroll";
import { usePosition } from "@/components/usePosition";
import { useStored } from "@/components/useStored";
import { useTopIndex } from "@/components/useTopIndex";
import type { Position } from "@/lib/works/position";
import type { Work } from "@/lib/works/schema";
import styles from "./Viewer.module.css";

function Page({ work, index, zoom }: { work: Work; index: number; zoom: number }) {
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  const { width, height } = work.pages[index];
  if (failed) {
    return (
      <p data-index={index}>
        {index + 1}쪽을 불러오지 못했습니다.{" "}
        <button
          onClick={() => {
            setAttempt(attempt + 1);
            setFailed(false);
          }}
        >
          다시 시도
        </button>
      </p>
    );
  }
  return (
    // 정적 파일이고 확대 비율을 직접 다루므로 next/image를 쓰지 않는다.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      data-index={index}
      className={styles.page}
      src={`/works/${work.slug}/${index}.webp${attempt ? `?retry=${attempt}` : ""}`}
      width={width}
      height={height}
      style={{ width: `${zoom}%` }}
      loading="lazy"
      alt={`${work.title} ${index + 1}쪽`}
      onError={() => setFailed(true)}
    />
  );
}

export default function ComicViewer({ work, saved }: { work: Work; saved: Position | null }) {
  const [position, move, jumps] = usePosition(work, saved);
  const [settings, set] = useStored("reader:comic", { scroll: false, rtl: false, zoom: 100 });
  const page = position?.chapter;
  const last = work.pages.length - 1;
  const jumped = useRef(false);

  const go = useCallback((next: number) => next >= 0 && next <= last && move(next, 0), [last, move]);

  useEffect(() => {
    if (page === undefined || settings.scroll) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if (event.target instanceof HTMLSelectElement) return;
      go(page + ((event.key === "ArrowRight") !== settings.rtl ? 1 : -1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [page, settings.scroll, settings.rtl, go]);

  // 세로 스크롤로 바꾸거나 처음 열거나 다른 기기의 위치를 받으면 읽던 쪽으로 옮긴다.
  const seen = useRef(0);
  useEffect(() => {
    if (jumps !== seen.current) {
      seen.current = jumps;
      jumped.current = false;
    }
    if (!settings.scroll) jumped.current = false;
    else if (page !== undefined && !jumped.current) {
      jumped.current = true;
      scrollToIndex(page);
    }
  }, [settings.scroll, page, jumps]);

  // 한 장씩 볼 때는 새 쪽의 위부터 보여 준다.
  useLayoutEffect(() => {
    if (page === undefined || settings.scroll) return;
    const top = document.querySelector("[data-index]")?.getBoundingClientRect().top;
    if (top !== undefined && top < readerTop()) scrollToIndex(page);
  }, [page, settings.scroll]);

  // 확대 비율을 바꿔도 읽던 쪽에 머문다.
  const anchor = useRef(false);
  useLayoutEffect(() => {
    if (anchor.current && page !== undefined) scrollToIndex(page);
    anchor.current = false;
    // 확대를 눌렀을 때만 옮긴다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.zoom]);

  function zoom(change: number) {
    anchor.current = settings.scroll;
    set({ zoom: settings.zoom + change });
  }

  useTopIndex(settings.scroll && page !== undefined, go);

  if (page === undefined)
    return (
      <>
        <ReaderBar title={work.title}>{null}</ReaderBar>
        <p className="muted">불러오는 중…</p>
      </>
    );

  const prev = (
    <button key="prev" disabled={page === 0} onClick={() => go(page - 1)}>
      이전 쪽
    </button>
  );
  const next = (
    <button key="next" disabled={page === last} onClick={() => go(page + 1)}>
      다음 쪽
    </button>
  );
  const pager = (
    <div className={styles.bar}>
      {settings.rtl ? next : prev}
      <span>
        {page + 1} / {work.pages.length}
      </span>
      {settings.rtl ? prev : next}
    </div>
  );

  return (
    <div>
      <ReaderBar title={work.title}>
        <button onClick={() => set({ scroll: !settings.scroll })}>{settings.scroll ? "한 장씩 보기" : "세로 스크롤"}</button>
        {!settings.scroll && (
          <button onClick={() => set({ rtl: !settings.rtl })}>{settings.rtl ? "오른쪽→왼쪽" : "왼쪽→오른쪽"}</button>
        )}
        <button disabled={settings.zoom <= 50} onClick={() => zoom(-25)}>
          축소
        </button>
        <span>{settings.zoom}%</span>
        <button disabled={settings.zoom >= 250} onClick={() => zoom(25)}>
          확대
        </button>
      </ReaderBar>
      <header className={styles.cover}>
        <span className="caption">
          {work.author} · {work.firstPublished}
        </span>
        <h1>{work.title}</h1>
      </header>
      {!settings.scroll && pager}
      <div className={styles.pages}>
        {settings.scroll ? (
          work.pages.map((_, i) => <Page key={i} work={work} index={i} zoom={settings.zoom} />)
        ) : (
          <Page key={page} work={work} index={page} zoom={settings.zoom} />
        )}
      </div>
      {!settings.scroll && pager}
    </div>
  );
}
