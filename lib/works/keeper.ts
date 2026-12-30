import { clampPosition, newerPosition, type Position } from "./position";
import type { Work } from "./schema";

interface Options {
  work: Pick<Work, "slug" | "kind" | "chapters" | "pages">;
  uid?: string;
  server: Position | null;
  // 로그아웃한 화면: 이 위치를 보여 주기만 하고 어디에도 남기지 않는다.
  detached?: Position;
  store: {
    read(key: string): Position | null;
    write(key: string, value: Position): void;
    remove(key: string): void;
  };
  save(chapter: number, block: number, offset?: number, done?: boolean): Promise<unknown>;
  load(): Promise<Position | null>;
  now?: () => number;
}

const same = (a: Position, b: Position) => a.chapter === b.chapter && a.block === b.block && (a.offset ?? 0) === (b.offset ?? 0) && !!a.done === !!b.done;

export function createPositionKeeper({ work, uid, server, detached, store, save, load, now = Date.now }: Options) {
  const guestKey = `pos:guest:${work.slug}`;
  const key = `pos:${uid ?? "guest"}:${work.slug}`;
  let current = clampPosition(work, detached ?? null);
  let pending: { timer: ReturnType<typeof setTimeout>; run: () => void } | null = null;
  let checking = false;

  function cancel() {
    if (pending) clearTimeout(pending.timer);
    pending = null;
  }

  function schedule() {
    cancel();
    const { chapter, block, offset, done } = current;
    const run = () => {
      pending = null;
      const sent = done ? save(chapter, block, offset ?? 0, true) : offset ? save(chapter, block, offset) : save(chapter, block);
      sent.catch(() => {});
    };
    pending = { timer: setTimeout(run, 1000), run };
  }

  return {
    start(): Position {
      if (detached) return current;
      const guest = store.read(guestKey);
      const local = uid ? newerPosition(store.read(key), guest) : guest;
      const chosen = newerPosition(server, local);
      current = clampPosition(work, chosen);
      if (uid) {
        // 로그인 전 위치는 한 번만 계정으로 옮긴다.
        if (guest) store.remove(guestKey);
        if (chosen && chosen !== server) {
          store.write(key, current);
          schedule();
        }
      }
      return current;
    },

    // 위치가 바뀌었으면 새 위치를, 아니면 null을 돌려준다.
    move(chapter: number, block: number, offset?: number, done?: boolean): Position | null {
      if (same(current, { chapter, block, offset, done, updatedAt: 0 })) return null;
      current = clampPosition(work, { chapter, block, offset, done, updatedAt: now() });
      if (detached) return current;
      store.write(key, current);
      if (uid) schedule();
      return current;
    },

    // 다른 기기에서 더 읽었으면 그 위치를 돌려준다.
    async refresh(): Promise<Position | null> {
      if (!uid || checking) return null;
      checking = true;
      const before = current;
      try {
        const remote = await load();
        // 그사이 사용자가 넘겼으면 사용자의 자리가 우선이다.
        if (!remote || current !== before || remote.updatedAt <= current.updatedAt) return null;
        const next = clampPosition(work, remote);
        if (same(next, current)) return null;
        cancel();
        current = next;
        store.write(key, next);
        return next;
      } catch {
        return null;
      } finally {
        checking = false;
      }
    },

    flush() {
      if (!pending) return;
      clearTimeout(pending.timer);
      pending.run();
    },
  };
}
