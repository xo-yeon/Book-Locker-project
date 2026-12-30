import styles from "./Book.module.css";

// 나무 선반 위에 책을 올려 가로로 넘겨 본다.
export default function Shelf({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.shelf}>
      <ul className={styles.row}>{children}</ul>
    </div>
  );
}
