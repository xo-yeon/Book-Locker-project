// 읽기 화면의 고정 도구줄([data-reader-bar])을 고려한 화면 이동.
const bar = () => document.querySelector<HTMLElement>("[data-reader-bar]");

// 지금 도구줄에 가려지는 높이
export const readerTop = () => Math.max(0, bar()?.getBoundingClientRect().bottom ?? 0);

export function scrollToIndex(index: number) {
  const element = document.querySelector(`[data-index="${index}"]`);
  if (!element) return;
  // 한 번에 옮긴다. 두 번에 나누면 문서 끝에서 도구줄 높이만큼 더 올라간다.
  const top = element.getBoundingClientRect().top + window.scrollY;
  window.scrollTo(0, top - (bar()?.offsetHeight ?? 0));
}

// 웹 글꼴이 늦게 적용되면 줄이 바뀌므로, 그사이 스크롤하지 않았다면 다시 맞춘다.
export function settleOnIndex(index: number) {
  scrollToIndex(index);
  const y = window.scrollY;
  document.fonts.ready.then(() => {
    if (window.scrollY === y) scrollToIndex(index);
  });
}
