import Link from "next/link";
import type { Work } from "@/lib/works/schema";
import Cover from "./Cover";
import Shelf from "./Shelf";
import styles from "./Book.module.css";

export default function WorkRow({ works }: { works: Work[] }) {
  return (
    <Shelf>
      {works.map((work) => (
        <li key={work.slug} className={styles.item}>
          <Link href={`/read/${work.slug}`}>
            <Cover
              title={work.title}
              author={work.author}
              lang={work.lang}
              slug={work.slug}
              image={
                work.kind === "comic" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={`/works/${work.slug}/0.webp`} alt={work.title} loading="lazy" />
                ) : undefined
              }
            />
            <p className={styles.title}>{work.title}</p>
            <p className={styles.author}>{work.author}</p>
          </Link>
        </li>
      ))}
    </Shelf>
  );
}
