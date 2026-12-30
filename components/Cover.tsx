import { coverStyle } from "@/lib/covers";
import styles from "./Book.module.css";

// 그림이 있으면 그림을, 없으면 제목으로 꾸민 표지를 같은 장정에 담는다.
export default function Cover({
  title,
  author,
  lang,
  image,
}: {
  title: string;
  author?: string;
  lang?: string;
  image?: React.ReactNode;
}) {
  const { kind, color, long } = coverStyle(title);
  if (image) return <div className={styles.cover}>{image}</div>;
  return (
    <div className={`${styles.cover} ${styles[kind]}`} style={{ backgroundColor: color }} lang={lang}>
      {kind === "cloth" ? (
        <>
          <span className={long ? `${styles.label} ${styles.long}` : styles.label}>{title}</span>
          {author && <span className={styles.who}>{author}</span>}
        </>
      ) : (
        <span className={styles.frame}>
          <b className={long ? styles.long : undefined}>{title}</b>
          <i aria-hidden="true">❦</i>
          <span>{author}</span>
        </span>
      )}
    </div>
  );
}
