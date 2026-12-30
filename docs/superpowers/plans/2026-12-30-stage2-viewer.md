# 북라커 2단계 (뷰어) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** 저작권이 만료된 소설과 만화를 앱 안에서 읽고, 읽던 곳을 기억한다.

**Architecture:** 고른 작품을 수집 스크립트로 가져와 저장소에 넣는다. 목록은 `content/catalog.json`, 본문과 만화 이미지는 `public/works/<slug>/`의 정적 파일이다. 읽던 위치는 브라우저에 저장하고, 로그인하면 Next.js 서버를 거쳐 Firestore에도 저장한다.

**Spec:** `docs/superpowers/specs/2026-12-30-booklocker-upgrade-design.md`

## Global Constraints

- 작품마다 `sourceUrl`, `rights`(만료 근거), `checkedAt`, `authorDeathYear`를 기록한다. 없으면 빌드가 실패한다.
- `authorDeathYear < 1963`. 한국어가 아닌 작품은 `firstPublished <= 1930`도 만족해야 한다. 번역본은 싣지 않는다.
- 본문은 텍스트 그대로, 만화는 가로 1600px 이하 WebP.
- 수집 요청에는 앱 이름만 담은 User-Agent를 쓰고 요청 사이에 간격을 둔다. 개인 정보를 넣지 않는다.
- 도서: 글자 크기, 줄 간격, 밝게/어둡게, 장 이동, 위치 기억. 만화: 한 장씩, 세로 스크롤, 확대, 읽기 방향 전환, 위치 기억.
- 서버 액션의 uid는 세션에서만 얻는다.

## 수록 목록

- 한국 문학(위키문헌): 동백꽃, 봄봄(김유정) · 날개(이상) · 운수 좋은 날, 빈처, B사감과 러브레터(현진건) · 메밀꽃 필 무렵(이효석) · 감자(김동인) · 물레방아(나도향) · 레디메이드 인생(채만식)
- 영어 문학(Standard Ebooks, CC0): The Picture of Dorian Gray, Pride and Prejudice, The Adventures of Sherlock Holmes, Alice's Adventures in Wonderland, Frankenstein, Jekyll and Hyde, A Christmas Carol, The Time Machine, The Great Gatsby, Dubliners
- 만화(Wikimedia Commons): Little Nemo in Slumberland 1905년 연재분, Dream of the Rarebit Fiend 선집, Histoire de M. Vieux Bois(Töpffer)

## Review Focus

1. 저장된 위치가 작품 범위를 벗어남(장 삭제, 조작된 값) → 첫 장이나 마지막 장으로 맞춰 열린다. (Task 1)
2. 장 파일을 못 불러옴 → 빈 화면 대신 안내와 다시 시도. (Task 3)
3. 로그인 전에 읽던 위치 vs 다른 기기의 서버 위치 → 더 최근 것을 쓴다. (Task 1)
4. 빠르게 장을 넘김 → 늦게 온 이전 장이 현재 장을 덮지 않는다. (Task 3)
5. localStorage를 쓸 수 없는 브라우저 → 읽기는 그대로 된다. (Task 3)

## Tasks

### Task 1: 작품 형식, 만료 검사, 위치 계산
**Files:** `lib/works/{schema,position}.ts`, `tests/works/*.test.ts`
**Produces:**
```ts
type Work = { slug; kind: 'text'|'comic'; lang: 'ko'|'en'|'fr'; title; author; authorDeathYear: number;
  firstPublished: number; sourceUrl; rights; checkedAt: 'YYYY-MM-DD'; chapters: {title: string}[]; pages: {width; height}[] }
type Position = { chapter: number; block: number; updatedAt: number }   // 만화는 chapter=쪽, block=0
checkWork(work: unknown): string[]                    // 문제 목록, 정상이면 []
clampPosition(work: Work, pos: Partial<Position> | null): Position
newerPosition(a: Position | null, b: Position | null): Position | null
```
- [ ] 실패하는 테스트: 필드 누락, `authorDeathYear` 1963, 영어 1931년작, slug에 `../`, 빈 chapters → 문제 보고. 위치 음수·초과·NaN → 범위 안으로. 최신 `updatedAt` 선택.
- [ ] 구현, `npm test` 통과, 커밋.

### Task 2: 수집 스크립트와 작품
**Files:** `scripts/ingest/{ko,en,comics}.mjs`, `lib/works/parse.ts`, `lib/works/catalog.ts`, `content/catalog.json`, `public/works/**`, `tests/works/{parse,catalog}.test.ts`
**Produces:** `parseWikitext(src: string): string[]`, `parseXhtml(src: string): {title: string; blocks: string[]}[]`, `catalog: Work[]`, `getWork(slug): Work | undefined`. 장 파일 `public/works/<slug>/<n>.json` = `{title, blocks: string[]}`, 만화 `public/works/<slug>/<n>.webp` (n은 0부터).
- [ ] 파서 테스트: 머리말·분류·라이선스 틀, 링크, 각주, `''강조''`, HTML 주석 제거 / 문단 분리 / XHTML 엔티티와 태그.
- [ ] 구현 후 수집 실행. 위키문헌은 `PD` 라이선스 틀이 없으면 실패한다. Commons는 라이선스가 `Public domain`/`CC0`가 아니면 실패한다.
- [ ] `catalog.ts`는 불러올 때 `checkWork` 문제가 있으면 throw. 테스트: 모든 작품 통과, 모든 장·쪽 파일 존재, 빈 장 없음.
- [ ] 본문 몇 곳을 눈으로 확인하고 커밋.

### Task 3: 읽기 화면
**Files:** `app/read/page.tsx`, `app/read/[slug]/{page,TextViewer,ComicViewer}.tsx`, `components/usePosition.ts`, `components/NavBar.tsx`
**Consumes:** `catalog`, `getWork`, `clampPosition`, `newerPosition`
- [ ] 목록: 한국 문학 / English / 만화 가로 목록, 작품 화면에 출처와 만료 근거.
- [ ] `usePosition(work, serverPosition)`: localStorage와 서버 값 중 최신, 저장은 1초 모아서.
- [ ] 뷰어 구현(설정은 localStorage). 장 요청은 `AbortController`.
- [ ] 브라우저 확인, 커밋.

### Task 4: 위치를 서버에 저장하고 이어 읽기
**Files:** `lib/works/positions.ts`(service), `lib/works/store.ts`, `app/actions/positions.ts`, `app/page.tsx`, `tests/works/positions.test.ts`
**Produces:** 경로 `users/{uid}/positions/{slug}`, `savePosition(slug, chapter, block): Promise<ActionResult>`, `listPositions(uid)`, `getPosition(uid, slug)`
- [ ] 실패하는 테스트: 비로그인 `unauthorized`, 없는 slug `invalid`, 범위 밖 값은 맞춰서 저장, uid는 세션 것.
- [ ] 구현, 홈에 `이어 읽기` 목록, 브라우저에서 로그인 후 위치 유지 확인, 커밋.
