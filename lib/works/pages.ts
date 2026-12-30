// 여러 단으로 흘린 본문을 펼침면으로 나누는 계산.

export const pageCount = (scrollWidth: number, columnWidth: number, gap: number) =>
  Math.max(1, Math.round((scrollWidth + gap) / (columnWidth + gap)) || 1);

export const spreadOf = (column: number, per: number) => Math.floor(column / per);

// starts[i]는 i번째 문단이 시작하는 단. 펼침면에서 시작하는 첫 문단, 없으면 걸쳐 있는 문단.
export function blockOnSpread(starts: number[], spread: number, per: number) {
  const first = starts.findIndex((column) => spreadOf(column, per) === spread);
  if (first >= 0) return first;
  return Math.max(0, starts.findLastIndex((column) => spreadOf(column, per) < spread));
}

// 읽는 자리: 문단과, 그 문단이 걸친 펼침면 가운데 어디쯤인지(0 이상 1 미만)
export interface At {
  block: number;
  offset?: number;
}

// 문단이 걸친 첫 펼침면과 마지막 펼침면
function covered(starts: number[], block: number, per: number, count: number) {
  // 첫 문단은 그 앞의 제목 쪽까지 맡는다.
  const from = block ? spreadOf(starts[block] ?? 0, per) : 0;
  const to = block + 1 < starts.length ? Math.max(from, spreadOf(starts[block + 1], per)) : spreadOf(count - 1, per);
  return { from, to };
}

export function atSpread(starts: number[], spread: number, per: number, count: number): At {
  const block = blockOnSpread(starts, spread, per);
  const { from, to } = covered(starts, block, per, count);
  return { block, offset: Math.max(0, spread - from) / (to - from + 1) };
}

export function spreadAt(starts: number[], count: number, per: number, at: At) {
  const block = Math.min(at.block, Math.max(0, starts.length - 1));
  const { from, to } = covered(starts, block, per, count);
  return Math.min(to, from + Math.round((at.offset ?? 0) * (to - from + 1)));
}

// 두 쪽씩 볼 때는 첫 쪽을 저장하되, 끝에서는 마지막 쪽을 저장해야 다 읽은 것이 된다.
export const comicPage = (start: number, per: number, total: number) => (start + per >= total ? total - 1 : start);

type Gesture = { key: string } | { x: number; width: number } | { dx: number };

// 1은 다음, -1은 이전, 0은 넘기지 않음
export function turnFor(gesture: Gesture, rtl = false): -1 | 0 | 1 {
  let side = 0;
  if ("key" in gesture) {
    if (gesture.key === "PageDown") return 1;
    if (gesture.key === "PageUp") return -1;
    side = gesture.key === "ArrowRight" ? 1 : gesture.key === "ArrowLeft" ? -1 : 0;
  } else if ("dx" in gesture) {
    side = gesture.dx <= -40 ? 1 : gesture.dx >= 40 ? -1 : 0;
  } else {
    side = gesture.x > (gesture.width * 2) / 3 ? 1 : gesture.x < gesture.width / 3 ? -1 : 0;
  }
  return (rtl ? -side || 0 : side) as -1 | 0 | 1;
}
