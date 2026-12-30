export interface CoverStyle {
  tone: "paper" | "ink" | "seal";
  long: boolean;
}

const tones = ["paper", "ink", "paper", "seal", "ink"] as const;

export function coverStyle(title: string): CoverStyle {
  // 같은 제목은 언제나 같은 바탕
  const hash = [...title].reduce((sum, char) => sum * 31 + char.codePointAt(0)!, 7) % 1_000_003;
  const long = title.replace(/\s/g, "").length >= (/[가-힣]/.test(title) ? 12 : 24) || title.split(/[\s-]+/).some((word) => word.length >= 10);
  return { tone: tones[Math.abs(hash) % tones.length], long };
}
