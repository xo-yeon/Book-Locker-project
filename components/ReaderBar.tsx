import Link from "next/link";
import styles from "@/app/read/[slug]/Viewer.module.css";

// 읽기 화면의 가는 윗줄: 뒤로, 제목, 도구. 스크롤해도 위에 붙어 있다.
export default function ReaderBar({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className={styles.head} data-reader-bar>
      <Link href="/read" className={styles.back} aria-label="읽을거리로 돌아가기">
        ←
      </Link>
      <span className={styles.running}>{title}</span>
      <div className={styles.tools}>{children}</div>
    </div>
  );
}
