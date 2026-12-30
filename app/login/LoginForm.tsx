"use client";

import {
  createUserWithEmailAndPassword,
  inMemoryPersistence,
  setPersistence,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { loginErrorMessage } from "@/lib/auth/account";
import { auth } from "@/lib/firebase/client";
import styles from "./LoginForm.module.css";

export default function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [signup, setSignup] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email")).trim();
    const password = String(data.get("password"));
    const nickname = String(data.get("nickname") ?? "").trim();
    if (signup && (nickname.length < 2 || nickname.length > 20)) {
      setError("닉네임은 2~20자로 입력해 주세요.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await setPersistence(auth(), inMemoryPersistence);
      const { user } = signup
        ? await createUserWithEmailAndPassword(auth(), email, password)
        : await signInWithEmailAndPassword(auth(), email, password);
      // 닉네임 저장에 실패하면 계정을 지워 다시 가입할 수 있게 한다.
      if (signup) {
        await updateProfile(user, { displayName: nickname }).catch(async (cause) => {
          await user.delete();
          throw cause;
        });
      }
      const response = await fetch("/api/session", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ idToken: await user.getIdToken(true) }),
      });
      if (!response.ok) throw new Error("session");
      router.replace(next);
      router.refresh();
    } catch (cause) {
      const code = (cause as { code?: string }).code;
      setError(loginErrorMessage(code));
      setBusy(false);
    }
  }

  return (
    <section className={`page ${styles.auth}`}>
      <h1>{signup ? "회원가입" : "로그인"}</h1>
      <form onSubmit={submit}>
        <input name="email" type="email" required placeholder="이메일을 입력하세요" aria-label="이메일" />
        <input name="password" type="password" required minLength={6} placeholder="비밀번호 (6자 이상)" aria-label="비밀번호" />
        {signup && <input name="nickname" required minLength={2} maxLength={20} placeholder="닉네임 (2~20자)" aria-label="닉네임" />}
        {error && <p className="error">{error}</p>}
        <button className="primary" disabled={busy}>
          {busy ? "처리 중…" : signup ? "회원가입" : "로그인"}
        </button>
      </form>
      <button type="button" className={styles.toggle} disabled={busy} onClick={() => { setSignup(!signup); setError(""); }}>
        {signup ? "로그인하기" : "회원가입하기"}
      </button>
    </section>
  );
}
