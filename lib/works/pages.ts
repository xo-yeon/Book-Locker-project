// 여러 단으로 흘린 본문을 펼침면으로 나누는 계산.

export const pageCount = (scrollWidth: number, columnWidth: number, gap: number) =>
  Math.max(1, Math.round((scrollWidth + gap) / (columnWidth + gap)) || 1);

export const spreadOf = (column: number, per: number) => Math.floor(column / per);

// starts[i]와 ends[i]는 i번째 문단이 시작하는 단과 끝나는 단.

// 펼침면 맨 위에 걸친 문단. 여기를 저장해야 창 크기가 바뀌어도 글을 건너뛰지 않는다.
export function topBlock(ends: number[], spread: number, per: number) {
  const first = ends.findIndex((column) => column >= spread * per);
  return first >= 0 ? first : Math.max(0, ends.length - 1);
}

// 펼침면에 조금이라도 보이는 문단들
export const onSpread = (starts: number[], ends: number[], spread: number, per: number) =>
  starts.flatMap((column, i) => (spreadOf(column, per) <= spread && spreadOf(ends[i], per) >= spread ? [i] : []));

// 읽는 자리: 문단과, 그 문단이 걸친 펼침면 가운데 어디쯤인지(0 이상 1 미만)
export interface At {
  block: number;
  offset?: number;
}

// 문단이 걸친 첫 펼침면과 마지막 펼침면
function covered(starts: number[], ends: number[], block: number, per: number, count: number) {
  // 첫 문단은 앞의 제목 쪽까지, 마지막 문단은 끝까지 맡는다.
  const from = block ? spreadOf(starts[block] ?? 0, per) : 0;
  const to = spreadOf(block >= starts.length - 1 ? count - 1 : ends[block], per);
  return { from, to: Math.max(from, to) };
}

export function atSpread(starts: number[], ends: number[], spread: number, per: number, count: number): At {
  const block = topBlock(ends, spread, per);
  const { from, to } = covered(starts, ends, block, per, count);
  return { block, offset: Math.max(0, spread - from) / (to - from + 1) };
}

export function spreadAt(starts: number[], ends: number[], count: number, per: number, at: At) {
  const block = Math.min(at.block, Math.max(0, starts.length - 1));
  const { from, to } = covered(starts, ends, block, per, count);
  // 반올림하지 않고 내려서, 읽던 지점이 든 쪽을 연다. 건너뛰는 것보다 조금 앞이 낫다.
  return Math.min(to, from + Math.floor((at.offset ?? 0) * (to - from + 1) + 1e-6));
}

// 두 쪽씩 볼 때는 첫 쪽을 저장하되, 끝에서는 마지막 쪽을 저장해야 다 읽은 것이 된다.
export const comicPage = (start: number, per: number, total: number) => (start + per >= total ? total - 1 : start);

type Gesture = { key: string; shift?: boolean } | { x: number; width: number } | { dx: number };

// 1은 다음, -1은 이전, 0은 넘기지 않음
export function turnFor(gesture: Gesture, rtl = false): -1 | 0 | 1 {
  let side = 0;
  if ("key" in gesture) {
    if (gesture.key === " ") return gesture.shift ? -1 : 1;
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
