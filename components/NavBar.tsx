"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Account from "./Account";
import styles from "./NavBar.module.css";

const items = [
  { href: "/", label: "첫머리" },
  { href: "/read", label: "읽을거리" },
  { href: "/library", label: "나의 서재" },
  { href: "/search", label: "찾아보기" },
];

export default function NavBar() {
  const path = usePathname();
  // 작품을 읽는 화면은 자체 윗줄만 둔다.
  if (path.startsWith("/read/")) return null;

  return (
    <header className={styles.head}>
      <div className={styles.mast}>
        <span lang="ko-Hani">古典圖書</span>
        <Account />
      </div>
      <Link href="/" className={styles.title}>
        북라커
        <small>Book Locker</small>
      </Link>
      <nav className={styles.nav} aria-label="주 메뉴">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={(item.href === "/" ? path === "/" : path.startsWith(item.href)) ? "page" : undefined}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
