import { coverStyle } from "@/lib/covers";
import { motifs } from "@/lib/works/motifs";
import styles from "./Book.module.css";

// 선반에 세운 양장본. 그림이 있으면 그림을, 없으면 제목과 선화를 입힌다.
export default function Cover({
  title,
  author,
  lang,
  slug,
  image,
}: {
  title: string;
  author?: string;
  lang?: string;
  slug?: string;
  image?: React.ReactNode;
}) {
  if (image)
    return (
      <div className={styles.stand}>
        <div className={styles.cover}>{image}</div>
      </div>
    );
  const { tone, long } = coverStyle(title);
  return (
    <div className={styles.stand}>
      <div className={`${styles.cover} ${styles[tone]}`} lang={lang}>
        <div className={styles.frame}>
          <b className={long ? styles.long : undefined}>{title}</b>
          <svg viewBox="0 0 100 100" aria-hidden="true">
            {/* 선화가 없는 책은 작은 마름모만 둔다. */}
            <path d={(slug && motifs[slug]) || "M50 38L62 50L50 62L38 50ZM16 50H32M68 50H84"} />
          </svg>
          <small>{author}</small>
        </div>
      </div>
    </div>
  );
}
