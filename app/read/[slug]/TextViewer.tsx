"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import ReaderBar from "@/components/ReaderBar";
import { usePages } from "@/components/usePages";
import { usePosition } from "@/components/usePosition";
import { useStored } from "@/components/useStored";
import { useTurn } from "@/components/useTurn";
import { isOrnament } from "@/lib/works/opening";
import { atSpread, spreadAt, spreadOf, type At } from "@/lib/works/pages";
import type { Position } from "@/lib/works/position";
import { chrome, defaults, recolor, toSettings, type ReaderSettings } from "@/lib/works/reader";
import type { Work } from "@/lib/works/schema";
import SettingsPanel, { Backgrounds, Choices, Inks, Range } from "./SettingsPanel";
import styles from "./Viewer.module.css";

type Loaded = { key: string; blocks?: string[]; failed?: boolean };
// 사용자가 마지막으로 넘긴 자리. end는 앞 장의 끝으로 되넘긴 경우
type Here = At & { jumps: number; chapter: number; end?: boolean };

const fonts = {
  serif: "var(--font-body)",
  sans: '"Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif',
};

export default function TextViewer({ work, saved }: { work: Work; saved: Position | null }) {
  const [position, move, jumps] = usePosition(work, saved);
  const [stored, set] = useStored<Partial<ReaderSettings> & { dark?: boolean }>("reader:text", {});
  const settings = toSettings(stored);
  const [open, setOpen] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState<Loaded>({ key: "" });
  const [here, setHere] = useState<Here | null>(null);
  const chapter = position?.chapter;
  const key = `${chapter}:${attempt}`;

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

  const blocks = loaded.key === key ? loaded.blocks : undefined;
  const view = useRef<HTMLDivElement>(null);
  const flow = useRef<HTMLDivElement>(null);
  const pages = usePages(view, flow, {
    key,
    ready: !!blocks,
    margin: settings.margin,
    style: [settings.size, settings.height, settings.spacing, settings.font, settings.justify].join(),
  });

  // 다른 기기의 위치를 받았으면 넘기던 자리를 버린다.
  const current = here && here.jumps === jumps && here.chapter === chapter ? here : null;
  let spread = 0;
  let last = 0;
  if (pages && position) {
    last = spreadOf(pages.count - 1, pages.per);
    spread = current?.end ? last : spreadAt(pages.starts, pages.count, pages.per, current ?? position);
  }

  const show = useCallback(
    (next: number) => {
      if (!pages || chapter === undefined) return;
      const at = atSpread(pages.starts, next, pages.per, pages.count);
      setHere({ ...at, jumps, chapter });
      move(chapter, at.block, at.offset);
    },
    [pages, chapter, jumps, move],
  );

  // 앞 장의 끝으로 왔으면 그 자리를 저장한다.
  const atEnd = !!current?.end;
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (atEnd && pages) show(last);
  }, [atEnd, pages, last, show]);

  const go = useCallback(
    (next: number, end = false) => {
      setHere({ block: 0, jumps, chapter: next, end });
      move(next, 0);
    },
    [jumps, move],
  );

  const first = chapter === 0 && spread === 0;
  const final = chapter === work.chapters.length - 1 && spread === last;
  const turn = useCallback(
    (step: -1 | 1) => {
      if (!pages || chapter === undefined) return;
      const next = spread + step;
      if (next >= 0 && next <= last) show(next);
      else if (step > 0 && chapter < work.chapters.length - 1) go(chapter + 1);
      else if (step < 0 && chapter > 0) go(chapter - 1, true);
    },
    [pages, chapter, spread, last, show, go, work.chapters.length],
  );
  const gestures = useTurn({ turn, blocked: open });
  const close = useCallback(() => setOpen(false), []);
  const many = work.chapters.length > 1;

  return (
    <div
      className={styles.reader}
      style={{ background: settings.bg, color: chrome(settings.bg, settings.fg) }}
    >
      <ReaderBar title={work.title}>
        {many && chapter !== undefined && (
          <select value={chapter} onChange={(e) => {
              // 초점이 남으면 화살표가 쪽이 아니라 장을 바꾼다.
              e.target.blur();
              go(Number(e.target.value));
            }} aria-label="장 선택">
            {work.chapters.map((c, i) => (
              <option key={i} value={i}>
                {c.title}
              </option>
            ))}
          </select>
        )}
        <button aria-expanded={open} onClick={() => setOpen(!open)}>
          설정
        </button>
      </ReaderBar>
      <div className={styles.main}>
        <div className={styles.stage} {...gestures}>
          <div className={styles.book} style={{ maxWidth: settings.width, paddingInline: settings.margin }}>
            <div className={styles.window} ref={view}>
              <div
                ref={flow}
                className={styles.flow}
                lang={work.lang}
                style={{
                  color: settings.fg,
                  fontFamily: fonts[settings.font],
                  fontSize: settings.size,
                  lineHeight: settings.height,
                  letterSpacing: `${settings.spacing}em`,
                  textAlign: settings.justify ? "justify" : "start",
                  transform: pages ? `translateX(${-spread * pages.step}px)` : undefined,
                  visibility: pages ? undefined : "hidden",
                }}
              >
                {blocks && (
                  <>
                    {chapter === 0 && (
                      <header className={styles.title}>
                        <span className="caption">
                          {work.author} · {work.firstPublished}
                        </span>
                        <h1>{work.title}</h1>
                      </header>
                    )}
                    {many && <h2>{work.chapters[chapter!].title}</h2>}
                    {blocks.map((block, i) => (
                      <p key={i} data-index={i} className={isOrnament(block) ? styles.ornament : undefined}>
                        {block}
                      </p>
                    ))}
                  </>
                )}
              </div>
            </div>
            {!blocks && (
              <p className={styles.notice}>
                {loaded.key === key && loaded.failed ? (
                  <>
                    본문을 불러오지 못했습니다. <button onClick={() => setAttempt((n) => n + 1)}>다시 시도</button>
                  </>
                ) : (
                  "불러오는 중…"
                )}
              </p>
            )}
          </div>
        </div>
        {open && (
          <SettingsPanel work={work} onClose={close} onReset={() => set({ ...defaults, dark: false })}>
            <Range label="글자 크기" name="size" value={settings.size} show={`${settings.size}`} onChange={(size) => set({ size })} />
            <Choices
              label="글꼴"
              value={settings.font}
              options={[
                ["serif", "명조"],
                ["sans", "고딕"],
              ]}
              onChange={(font) => set({ font })}
            />
            <Range label="줄 간격" name="height" value={settings.height} show={settings.height.toFixed(1)} onChange={(height) => set({ height })} />
            <Range label="자간" name="spacing" value={settings.spacing} show={settings.spacing.toFixed(2)} onChange={(spacing) => set({ spacing })} />
            <Range label="쪽 너비" name="width" value={settings.width} show={`${settings.width}`} onChange={(width) => set({ width })} />
            <Range label="여백" name="margin" value={settings.margin} show={`${settings.margin}`} onChange={(margin) => set({ margin })} />
            <Choices
              label="정렬"
              value={settings.justify}
              options={[
                [true, "양쪽"],
                [false, "왼쪽"],
              ]}
              onChange={(justify) => set({ justify })}
            />
            <Backgrounds value={settings.bg} onChange={(bg, fg) => set(recolor(settings, fg ? { bg, fg } : { bg }))} />
            <Inks value={settings.fg} onChange={(fg) => set(recolor(settings, { fg }))} />
          </SettingsPanel>
        )}
      </div>
      <div className={styles.foot}>
        <button disabled={!pages || first} onClick={() => turn(-1)}>
          ← 이전
        </button>
        <span aria-live="polite">{pages ? `${spread + 1} / ${last + 1}` : ""}</span>
        <button disabled={!pages || final} onClick={() => turn(1)}>
          다음 →
        </button>
      </div>
    </div>
  );
}
