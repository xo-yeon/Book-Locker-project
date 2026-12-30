// 冊 도장. 글꼴 없이 선으로 그려 작은 크기에서도 모양이 같다.
export function Seal({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect x="2" y="2" width="60" height="60" rx="6" fill="var(--seal)" />
      <rect x="7" y="7" width="50" height="50" rx="3" fill="none" stroke="#fff4ea" strokeWidth="1.5" />
      <path d="M20 18V42Q20 47 15 49M27 18V47M37 18V42Q37 47 32 49M45 18V47M20 18H27M37 18H45M13 31H52" fill="none" stroke="#fff4ea" strokeWidth="3.5" />
    </svg>
  );
}

const paths = {
  home: "M12 6C9.5 4.5 6 4.5 3 5.5V19C6 18 9.5 18 12 19.5C14.5 18 18 18 21 19V5.5C18 4.5 14.5 4.5 12 6ZM12 6V19.5",
  read: "M6 3H18V21H6ZM9 8H15M9 12H15M9 16H13",
  shelf: "M2 20.5H22M4 4H8V20H4ZM10 7H13.5V20H10ZM15 8L18.5 7.2L21.5 19.5L18 20.3Z",
  find: "M4 10.5a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0M15.5 15.5L21 21",
};
export type IconName = keyof typeof paths;

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg className={className} width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
