export interface CoverStyle {
  // 한글 제목은 세로 제호의 천 장정, 그 밖에는 금박 양장본
  kind: "cloth" | "gilt";
  color: string;
  long: boolean;
}

const colors = {
  cloth: ["#8c3524", "#31463a", "#2c3855", "#7d5a24", "#66373f", "#4c5346", "#38505a"],
  gilt: ["#5e1f1a", "#16302a", "#1c2440", "#4a2c15", "#431c33", "#233a40", "#5a1d20"],
};

export function coverStyle(title: string): CoverStyle {
  const kind = /[가-힣]/.test(title) ? "cloth" : "gilt";
  // 같은 제목은 언제나 같은 색
  const hash = [...title].reduce((sum, char) => sum + char.codePointAt(0)!, 0);
  return { kind, color: colors[kind][hash % colors[kind].length], long: title.replace(/\s/g, "").length >= 6 };
}
