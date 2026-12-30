import Link from "next/link";
import type { Work } from "@/lib/works/schema";
import styles from "./Book.module.css";

export default function WorkRow({ works }: { works: Work[] }) {
  return (
    <ul className={styles.row}>
      {works.map((work) => (
        <li key={work.slug} className={styles.item}>
          <Link href={`/read/${work.slug}`}>
            {work.kind === "comic" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className={styles.cover} src={`/works/${work.slug}/0.webp`} alt={work.title} loading="lazy" />
            ) : (
              <div className={styles.placeholder} lang={work.lang}>
                {work.title}
              </div>
            )}
            <p className={styles.title}>{work.title}</p>
            <p className={styles.author}>{work.author}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
