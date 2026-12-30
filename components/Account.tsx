"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";
import styles from "./NavBar.module.css";

export default function Account() {
  const { user } = useAuth();
  const router = useRouter();

  if (!user) {
    return (
      <Link href="/login" className={styles.account}>
        로그인
      </Link>
    );
  }
  return (
    <div className={styles.account}>
      <span>{user.nickname}</span>
      <button
        type="button"
        onClick={async () => {
          await fetch("/api/session", { method: "DELETE" });
          router.refresh();
        }}
      >
        로그아웃
      </button>
    </div>
  );
}
