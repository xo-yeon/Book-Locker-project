"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { isOrnament, openingIndex } from "@/lib/works/opening";
import { progressPercent } from "@/lib/works/progress";
import type { Work } from "@/lib/works/schema";
import styles from "./Spread.module.css";

// 첫머리의 큰 두 칸: 왼쪽은 작품, 오른쪽은 읽던 자리의 실제 글(만화는 그 쪽).
export default function Spread({ work, position }: { work: Work; position: { chapter: number; block: number } | null }) {
  const chapter = position?.chapter ?? 0;
  const block = position?.block ?? 0;
  const [loaded, setLoaded] = useState<{ key: string; line?: string }>({ key: "" });
  const key = `${work.slug}:${chapter}:${block}`;
  const comic = work.kind === "comic";

  useEffect(() => {
    if (comic) return;
    const controller = new AbortController();
    fetch(`/works/${work.slug}/${chapter}.json`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        const { blocks } = (await response.json()) as { blocks: string[] };
        // 처음이면 부제를 건너뛴 본문 첫 문단, 읽는 중이면 그 자리부터 첫 글
        const from = block ? Math.min(block, Math.max(0, blocks.length - 1)) : Math.max(0, openingIndex(blocks));
        // 짧은 대화 한 줄만으로는 휑하니 다음 글을 이어 붙인다.
        let line = "";
        for (const next of blocks.slice(from)) {
          if (line.length >= 120) break;
          if (!isOrnament(next)) line += (line ? "\n" : "") + next;
        }
        setLoaded({ key, line });
      })
      // 글을 못 불러와도 버튼은 쓸 수 있다.
      .catch(() => {
        if (!controller.signal.aborted) setLoaded({ key });
      });
    return () => controller.abort();
  }, [work.slug, comic, chapter, block, key]);

  const percent = position ? progressPercent(work, position) : null;
  const failed = loaded.key === key && loaded.line === undefined;
  const line = loaded.key === key ? loaded.line : "";

  return (
    <section className={styles.spread} aria-label={position ? "읽던 책" : "오늘의 책"}>
      <div className={styles.left}>
        <span className="caption">{position ? "읽던 책" : "오늘의 책"}</span>
        <h2>{work.title}</h2>
        <p>
          {work.author} · {work.firstPublished}
        </p>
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
      <div className={styles.right}>
        <span className="caption">{position ? "읽던 자리" : comic ? "첫 쪽" : "첫 문장"}</span>
        {comic ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`/works/${work.slug}/${chapter}.webp`} alt={`${work.title} ${chapter + 1}쪽`} />
        ) : (
          // 글이 오기 전에도 자리를 잡아 아래 내용이 밀리지 않게 한다.
          <div className={styles.quote}>
            {line && <blockquote lang={work.lang}>{line}</blockquote>}
            {failed && <p className="muted">글을 불러오지 못했습니다.</p>}
          </div>
        )}
      </div>
    </section>
  );
}
