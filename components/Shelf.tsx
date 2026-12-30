import styles from "./Book.module.css";

export default function Shelf({ children }: { children: React.ReactNode }) {
  return <ul className={styles.grid}>{children}</ul>;
}
