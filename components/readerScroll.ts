// 읽기 화면의 고정 도구줄([data-reader-bar])을 고려한 화면 이동.
const bar = () => document.querySelector<HTMLElement>("[data-reader-bar]");

// 지금 도구줄에 가려지는 높이
export const readerTop = () => Math.max(0, bar()?.getBoundingClientRect().bottom ?? 0);

export function scrollToIndex(index: number) {
  const element = document.querySelector(`[data-index="${index}"]`);
  if (!element) return;
  element.scrollIntoView();
  window.scrollBy(0, -(bar()?.offsetHeight ?? 0));
}
