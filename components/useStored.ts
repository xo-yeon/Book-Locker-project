"use client";

import { useEffect, useState } from "react";

// localStorage를 못 쓰는 브라우저에서도 화면은 동작한다.
export function readStored<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

export function writeStored(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export function removeStored(key: string) {
  try {
    localStorage.removeItem(key);
  } catch {}
}

export function useStored<T extends object>(key: string, initial: T) {
  const [value, setValue] = useState(initial);
  useEffect(() => {
    const stored = readStored<Partial<T>>(key);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (stored) setValue((current) => ({ ...current, ...stored }));
  }, [key]);
  const update = (change: Partial<T>) => {
    const next = { ...value, ...change };
    setValue(next);
    writeStored(key, next);
  };
  return [value, update] as const;
}
