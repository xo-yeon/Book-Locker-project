"use client";

import { useCallback, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import ReaderBar from "@/components/ReaderBar";
import { usePosition } from "@/components/usePosition";
import { useStored } from "@/components/useStored";
import { useTurn } from "@/components/useTurn";
import { comicPage } from "@/lib/works/pages";
import type { Position } from "@/lib/works/position";
import { backgrounds, chrome, isColor } from "@/lib/works/reader";
import type { Work } from "@/lib/works/schema";
import SettingsPanel, { Backgrounds, Choices } from "./SettingsPanel";
import styles from "./Viewer.module.css";

const wide = "(min-width: 900px)";
const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(wide);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

function Page({ work, index, zoom }: { work: Work; index: number; zoom: number }) {
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  const { width, height } = work.pages[index];
  if (failed) {
    return (
      <p>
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
      className={zoom > 100 ? undefined : styles.fit}
      style={zoom > 100 ? { height: `${zoom}%` } : undefined}
      src={`/works/${work.slug}/${index}.webp${attempt ? `?retry=${attempt}` : ""}`}
      width={width}
      height={height}
      alt={`${work.title} ${index + 1}쪽`}
      onError={() => setFailed(true)}
    />
  );
}

export default function ComicViewer({ work, saved }: { work: Work; saved: Position | null }) {
  const [position, move] = usePosition(work, saved);
  const [settings, set] = useStored("reader:comic", { rtl: false, zoom: 100, bg: backgrounds[0].color });
  const [open, setOpen] = useState(false);
  const per = useSyncExternalStore(subscribe, () => (window.matchMedia(wide).matches ? 2 : 1), () => 1);
  const bg = isColor(settings.bg) ? settings.bg : backgrounds[0].color;
  const total = work.pages.length;
  const page = position?.chapter;
  // 두 쪽씩 볼 때는 짝을 맞춘다.
  const start = page === undefined ? undefined : page - (page % per);
  const shown = start === undefined ? [] : Array.from({ length: per }, (_, i) => start + i).filter((i) => i < total);

  const turn = useCallback(
    (step: -1 | 1) => {
      if (start === undefined) return;
      const next = start + step * per;
      if (next >= 0 && next < total) move(comicPage(next, per, total), 0, 0, next + per >= total);
    },
    [start, per, total, move],
  );
  const zoomed = settings.zoom > 100;
  const gestures = useTurn({ turn, rtl: settings.rtl, swipe: !zoomed, blocked: open });
  const settingsButton = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => {
    setOpen(false);
    settingsButton.current?.focus();
  }, []);

  // 확대해서 볼 때는 새 쪽의 읽기 시작하는 모서리부터 보여 준다.
  const stage = useRef<HTMLDivElement>(null);
  const corner = useCallback(() => {
    const box = stage.current;
    if (box) box.scrollTo(settings.rtl ? box.scrollWidth : 0, 0);
  }, [settings.rtl]);
  useLayoutEffect(corner, [corner, start, settings.zoom]);

  const prev = (
    <button key="prev" disabled={!start} onClick={() => turn(-1)}>
      이전 쪽
    </button>
  );
  const next = (
    <button key="next" disabled={start === undefined || start + per >= total} onClick={() => turn(1)}>
      다음 쪽
    </button>
  );

  return (
    <div className={styles.reader} style={{ background: bg, color: chrome(bg, "#14120f") }}>
      <ReaderBar title={work.title}>
        <button ref={settingsButton} aria-expanded={open} onClick={() => setOpen(!open)}>
          설정
        </button>
      </ReaderBar>
      <div className={styles.main}>
        <div ref={stage} className={`${styles.stage} ${zoomed ? styles.zoomed : ""}`} {...gestures}>
          {/* 순서만 뒤집는다. row-reverse는 확대했을 때 왼쪽으로 넘친 부분을 볼 수 없다. */}
          <div className={styles.pages}>
            {(settings.rtl ? [...shown].reverse() : shown).map((i) => (
              <Page key={i} work={work} index={i} zoom={settings.zoom} />
            ))}
            {start === undefined && <p>불러오는 중…</p>}
          </div>
        </div>
        {open && (
          <SettingsPanel work={work} onClose={close} onReset={() => set({ rtl: false, zoom: 100, bg: backgrounds[0].color })}>
            <Choices
              label="넘기는 방향"
              value={settings.rtl}
              options={[
                [false, "왼쪽→오른쪽"],
                [true, "오른쪽→왼쪽"],
              ]}
              onChange={(rtl) => set({ rtl })}
            />
            <Choices
              label="확대"
              value={settings.zoom}
              options={[
                [100, "화면에 맞춤"],
                [150, "150%"],
                [200, "200%"],
                [250, "250%"],
              ]}
              onChange={(zoom) => set({ zoom })}
            />
            <Backgrounds value={bg} onChange={(color) => set({ bg: color })} />
          </SettingsPanel>
        )}
      </div>
      <div className={styles.foot}>
        {settings.rtl ? next : prev}
        <span aria-live="polite">
          {shown.length ? `${shown.map((i) => i + 1).join("–")} / ${total}` : ""}
        </span>
        {settings.rtl ? prev : next}
      </div>
    </div>
  );
}
