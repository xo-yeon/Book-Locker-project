"use client";

import { useEffect, useRef } from "react";
import type { Work } from "@/lib/works/schema";
import { backgrounds, inks, ranges } from "@/lib/works/reader";
import styles from "./Viewer.module.css";

export function Range({
  label,
  name,
  value,
  show,
  onChange,
}: {
  label: string;
  name: keyof typeof ranges;
  value: number;
  show: string;
  onChange: (value: number) => void;
}) {
  const [min, max, step] = ranges[name];
  return (
    <label className={styles.range}>
      <span>
        {label} <output>{show}</output>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

export function Choices<T extends string | boolean | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: [T, string][];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className={styles.choices}>
      <legend>{label}</legend>
      {options.map(([option, name]) => (
        <button key={name} type="button" aria-pressed={value === option} onClick={() => onChange(option)}>
          {name}
        </button>
      ))}
    </fieldset>
  );
}

export function Backgrounds({ value, onChange }: { value: string; onChange: (color: string, ink: string) => void }) {
  return (
    <fieldset className={styles.swatches}>
      <legend>바탕색</legend>
      {backgrounds.map((b) => (
        <button
          key={b.color}
          type="button"
          title={b.name}
          aria-label={`바탕 ${b.name}`}
          aria-pressed={value === b.color}
          style={{ background: b.color, color: b.ink }}
          onClick={() => onChange(b.color, b.ink)}
        >
          가
        </button>
      ))}
      <input type="color" aria-label="바탕색 직접 고르기" value={value} onChange={(e) => onChange(e.target.value, "")} />
    </fieldset>
  );
}

export function Inks({ value, onChange }: { value: string; onChange: (color: string) => void }) {
  return (
    <fieldset className={styles.swatches}>
      <legend>글자색</legend>
      {inks.map((ink) => (
        <button
          key={ink.color}
          type="button"
          title={ink.name}
          aria-label={`글자 ${ink.name}`}
          aria-pressed={value === ink.color}
          style={{ background: ink.color }}
          onClick={() => onChange(ink.color)}
        />
      ))}
      <input type="color" aria-label="글자색 직접 고르기" value={value} onChange={(e) => onChange(e.target.value)} />
    </fieldset>
  );
}

// 읽기 설정. 읽는 쪽의 색과 상관없이 늘 같은 색이라 어떤 색을 골라도 되돌릴 수 있다.
export default function SettingsPanel({
  work,
  onClose,
  onReset,
  children,
}: {
  work: Work;
  onClose: () => void;
  onReset: () => void;
  children: React.ReactNode;
}) {
  const close = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    close.current?.focus();
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <aside className={styles.panel} role="dialog" aria-label="읽기 설정">
      <div className={styles.panelHead}>
        <h2>읽기 설정</h2>
        <button ref={close} type="button" onClick={onClose}>
          닫기
        </button>
      </div>
      {children}
      <button type="button" onClick={onReset}>
        기본값으로
      </button>
      <p className={styles.rights}>
        {work.author} · {work.firstPublished}
        <br />
        {work.rights} (확인일 {work.checkedAt}) ·{" "}
        <a href={work.sourceUrl} target="_blank" rel="noreferrer">
          출처
        </a>
      </p>
    </aside>
  );
}
