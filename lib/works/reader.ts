// 읽기 설정과 고를 수 있는 색.

export const backgrounds = [
  { name: "미색", color: "#f8f5ee", ink: "#14120f" },
  { name: "흰색", color: "#ffffff", ink: "#1a1a1a" },
  { name: "누런 종이", color: "#efe3c6", ink: "#33261a" },
  { name: "회색", color: "#d9d7d2", ink: "#141414" },
  { name: "연두", color: "#dfe8d8", ink: "#1c2a1c" },
  { name: "밤", color: "#1e1b16", ink: "#d8d2c6" },
];

export const inks = [
  { name: "먹색", color: "#14120f" },
  { name: "진회색", color: "#4a443a" },
  { name: "고동색", color: "#4a2f1a" },
  { name: "남색", color: "#1f2a44" },
  { name: "밝은 회색", color: "#d8d2c6" },
  { name: "흰색", color: "#ffffff" },
];

// [가장 작게, 가장 크게, 한 칸]
export const ranges = {
  size: [14, 30, 1],
  height: [1.4, 2.4, 0.1],
  spacing: [-0.05, 0.2, 0.01],
  width: [560, 1400, 20],
  margin: [12, 64, 4],
} as const;

export interface ReaderSettings {
  size: number;
  height: number;
  spacing: number;
  width: number;
  margin: number;
  font: "serif" | "sans";
  justify: boolean;
  bg: string;
  fg: string;
}

export const defaults: ReaderSettings = {
  size: 18,
  height: 1.9,
  spacing: 0,
  width: 920,
  margin: 32,
  font: "serif",
  justify: true,
  bg: "#f8f5ee",
  fg: "#14120f",
};

export const isColor = (value: unknown): value is string => typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);

// 저장된 값을 그대로 믿지 않는다.
export function toSettings(stored: unknown): ReaderSettings {
  const s = (stored && typeof stored === "object" ? stored : {}) as Record<string, unknown>;
  const settings = { ...defaults };
  for (const key of Object.keys(ranges) as (keyof typeof ranges)[]) {
    const [min, max] = ranges[key];
    if (Number.isFinite(s[key])) settings[key] = Math.min(max, Math.max(min, s[key] as number));
  }
  if (s.font === "serif" || s.font === "sans") settings.font = s.font;
  if (typeof s.justify === "boolean") settings.justify = s.justify;
  // 예전의 "어둡게"
  const night = s.dark === true ? backgrounds.find((b) => b.name === "밤")! : null;
  if (night) Object.assign(settings, { bg: night.color, fg: night.ink });
  if (isColor(s.bg)) settings.bg = s.bg;
  if (isColor(s.fg)) settings.fg = s.fg;
  return settings;
}

// 저장된 색이 없던(예전 설정) 상태에서도 보던 색이 유지되게 둘 다 남긴다.
export const recolor = (current: ReaderSettings, change: { bg?: string; fg?: string }) => ({
  bg: current.bg,
  fg: current.fg,
  ...change,
  dark: false,
});

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

// 위아래 줄의 글자색. 고른 색이 바탕에 묻히면 검정이나 흰색을 쓴다.
export function chrome(bg: string, fg: string) {
  const [a, b] = [luminance(bg), luminance(fg)];
  if ((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 3) return fg;
  return a > 0.18 ? "#000000" : "#ffffff";
}
