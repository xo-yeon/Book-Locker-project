"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Account from "./Account";
import { Icon, Seal, type IconName } from "./Icons";
import styles from "./NavBar.module.css";

const items: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "첫머리", icon: "home" },
  { href: "/read", label: "읽을거리", icon: "read" },
  { href: "/library", label: "나의 서재", icon: "shelf" },
  { href: "/search", label: "찾아보기", icon: "find" },
];

export default function NavBar() {
  const path = usePathname();
  // 작품을 읽는 화면은 자체 윗줄만 둔다.
  if (path.startsWith("/read/")) return null;

  return (
    <header className={styles.head}>
      <Link href="/" className={styles.logo}>
        <Seal />
        북라커
      </Link>
      <nav className={styles.nav} aria-label="주 메뉴">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={(item.href === "/" ? path === "/" : path.startsWith(item.href)) ? "page" : undefined}
          >
            <Icon name={item.icon} className={styles.icon} />
            {item.label}
          </Link>
        ))}
      </nav>
      <Account />
    </header>
  );
}
