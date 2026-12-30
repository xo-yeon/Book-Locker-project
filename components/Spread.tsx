"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { isOrnament, openingIndex } from "@/lib/works/opening";
import { progressPercent } from "@/lib/works/progress";
import type { Work } from "@/lib/works/schema";
import styles from "./Spread.module.css";

// 첫머리의 펼친 책: 왼쪽은 작품, 오른쪽은 읽던 자리의 실제 글(만화는 그 쪽).
export default function Spread({ work, position }: { work: Work; position: { chapter: number; block: number } | null }) {
  const chapter = position?.chapter ?? 0;
  const block = position?.block ?? 0;
  const [loaded, setLoaded] = useState<{ key: string; lines: string[]; opening: number }>({ key: "", lines: [], opening: -1 });
  const key = `${work.slug}:${chapter}:${block}`;
  const comic = work.kind === "comic";

  useEffect(() => {
    if (comic) return;
    const controller = new AbortController();
    fetch(`/works/${work.slug}/${chapter}.json`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) return;
        const { blocks } = (await response.json()) as { blocks: string[] };
        const from = Math.min(block, Math.max(0, blocks.length - 1));
        setLoaded({ key, lines: blocks.slice(from, from + 3), opening: openingIndex(blocks) - from });
      })
      // 글을 못 불러와도 버튼은 쓸 수 있다.
      .catch(() => {});
    return () => controller.abort();
  }, [work.slug, comic, chapter, block, key]);

  const percent = position ? progressPercent(work, position) : null;

  return (
    <section className={styles.spread} aria-label={position ? "읽던 책" : "오늘의 책"}>
      <div className={styles.left}>
        <small>{position ? "읽던 책" : "오늘의 책"}</small>
        <h2>{work.title}</h2>
        <p>
          {work.author} · {work.firstPublished}
        </p>
        <span aria-hidden="true" className={styles.orn}>
          ❧
        </span>
        {percent !== null && (
          <div className={styles.progress}>
            <progress value={percent} max={100} aria-label="읽은 비율" />
            <span>{percent}%</span>
          </div>
        )}
        <Link href={`/read/${work.slug}`} className="primary">
          {position ? "이어 읽기" : "읽어 보기"}
        </Link>
      </div>
      <div className={styles.right} lang={work.lang}>
        <i aria-hidden="true" className={styles.ribbon} />
        {comic ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`/works/${work.slug}/${chapter}.webp`} alt={`${work.title} ${chapter + 1}쪽`} />
        ) : (
          loaded.key === key &&
          loaded.lines.map((line, i) => (
            <p key={i} className={i === loaded.opening ? styles.opening : isOrnament(line) ? styles.ornament : undefined}>
              {line}
            </p>
          ))
        )}
      </div>
    </section>
  );
}
