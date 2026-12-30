// 글자나 숫자가 없는 줄(장식선)
export const isOrnament = (block: string) => !/[\p{L}\p{N}]/u.test(block);

// 첫머리에 보여 줄 본문 첫 문단. 장식선, 장 번호, 부제, 편지 머리는 건너뛴다. 없으면 -1.
export function openingIndex(blocks: string[]): number {
  return blocks.findIndex(
    (block) =>
      /\p{L}/u.test(block) && /[.!?…"'”’」』―—]$/.test(block.trim()) && (/[가-힣]/.test(block) || block.length >= 60),
  );
}
