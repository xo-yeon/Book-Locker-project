"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import Account from "./Account";
import styles from "./NavBar.module.css";

const items = [
  { href: "/", label: "홈", icon: "/assets/shoppingIcon.svg" },
  { href: "/search", label: "검색하기", icon: "/assets/searchIcon.svg" },
  { href: "/read", label: "읽기", icon: "/assets/doubleArrowIcon.svg" },
  { href: "/library", label: "내 서재", icon: "/assets/lockerIcon.svg" },
];

export default function NavBar() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <nav className={collapsed ? `${styles.nav} ${styles.collapsed}` : styles.nav}>
      <Link href="/" className={styles.logo} aria-label="booklocker 홈" />
      <button type="button" className={styles.toggle} aria-label="메뉴 접기" onClick={() => setCollapsed((v) => !v)}>
        <Image src="/assets/doubleArrowIcon.svg" alt="" width={15} height={15} />
      </button>
      <ul>
        {items.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className={styles.item}>
              <Image src={item.icon} alt="" width={28} height={28} />
              <span>{item.label}</span>
            </Link>
          </li>
        ))}
      </ul>
      <Account />
    </nav>
  );
}
