"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { deleteReview, saveReview } from "@/app/actions/library";
import { REVIEW_MAX, type ActionResult } from "@/lib/library/schema";
import { useAuth } from "./AuthProvider";
import styles from "./Library.module.css";

export interface ReviewView {
  nickname: string;
  rating: number;
  text: string;
  mine: boolean;
}

const stars = (rating: number) => "★".repeat(rating) + "☆".repeat(5 - rating);

export default function Reviews({ isbn13, reviews }: { isbn13: string; reviews: ReviewView[] }) {
  const { user } = useAuth();
  const router = useRouter();
  const mine = reviews.find((r) => r.mine);
  const [rating, setRating] = useState(mine?.rating ?? 5);
  const [text, setText] = useState(mine?.text ?? "");
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);
  const login = `/login?next=/books/${isbn13}`;
  const draftKey = `review-draft:${isbn13}`;

  // 세션이 만료되어 로그인하러 갔다 와도 쓰던 글이 남는다.
  useEffect(() => {
    const draft = sessionStorage.getItem(draftKey);
    if (!user || draft === null) return;
    sessionStorage.removeItem(draftKey);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setText(draft);
  }, [user, draftKey]);

  function run(action: () => Promise<ActionResult>, onDone?: () => void) {
    setFailed(false);
    startTransition(async () => {
      const result = await action().catch((): ActionResult => ({ ok: false, error: "failed" }));
      if (result.ok) return onDone?.();
      if (result.error === "unauthorized") {
        sessionStorage.setItem(draftKey, text);
        router.push(login);
        router.refresh();
      } else setFailed(true);
    });
  }

  return (
    <section className={styles.reviews}>
      <h2 className="section-title">리뷰</h2>
      {user ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            run(() => saveReview(isbn13, rating, text));
          }}
        >
          <label>
            별점{" "}
            <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {stars(n)}
                </option>
              ))}
            </select>
          </label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={REVIEW_MAX}
            rows={3}
            placeholder="감상을 남겨 주세요"
            aria-label="리뷰 내용"
          />
          <div className={styles.actions}>
            <button className="primary" disabled={pending}>
              {mine ? "수정" : "등록"}
            </button>
            {mine && (
              <button
                type="button"
                className={styles.option}
                disabled={pending}
                onClick={() =>
                  run(
                    () => deleteReview(isbn13),
                    () => {
                      setRating(5);
                      setText("");
                    },
                  )
                }
              >
                삭제
              </button>
            )}
            {failed && <span className="error">저장에 실패했습니다.</span>}
          </div>
        </form>
      ) : (
        <p>
          <Link href={login}>리뷰를 남기려면 로그인해 주세요.</Link>
        </p>
      )}
      <ul>
        {reviews.map((review, index) => (
          <li key={index} className={styles.review}>
            <strong>{review.nickname}</strong> <span aria-label={`별점 ${review.rating}점`}>{stars(review.rating)}</span>
            {review.text && <p>{review.text}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
