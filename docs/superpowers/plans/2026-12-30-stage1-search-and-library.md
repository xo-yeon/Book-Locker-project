# 북라커 1단계 (로그인 · 도서 검색 · 내 서재) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 실제 도서를 검색해 보고, 로그인해서 내 서재에 담고 리뷰를 남기는 앱을 만든다.

**Architecture:** 예전 Pages Router 코드를 걷어내고 같은 저장소에 Next.js App Router 앱을 만든다. 도서 API는 서버의 `BookProvider` 인터페이스 뒤에 두고, 서재와 리뷰도 Next.js 서버가 Admin SDK로 읽고 쓴다. 브라우저는 Firebase Auth 로그인에만 Firebase를 쓰고, Firestore 규칙은 전부 거부한다.

**Tech Stack:** Next.js 16, React 19, TypeScript, Firebase 13(Auth), firebase-admin(세션, Firestore), Vitest, Node 22

**Spec:** `docs/superpowers/specs/2026-12-30-booklocker-upgrade-design.md`

## Global Constraints

- 작업 브랜치는 `upgrade`. `main`에 푸시하지 않고, 어떤 푸시와 배포도 사용자 확인 뒤에 한다.
- Firebase 프로젝트는 `booklocker-b28f9`(Firestore `asia-northeast3`). 설정값은 `.env.local`에 이미 있다. `.env.local`은 커밋하지 않는다.
- `NL_API_KEY`, `GOOGLE_BOOKS_API_KEY`, `FIREBASE_SERVICE_ACCOUNT`는 서버 전용이다. `NEXT_PUBLIC_` 접두사를 붙이지 않는다.
- 국립중앙도서관 결과를 보여주는 화면에는 `국립중앙도서관 OpenAPI` 문구를 표시한다(약관 제6조). 그 결과 목록 사이에 다른 공급처 결과를 섞지 않는다(제4조).
- 도서 API 응답은 캐시하지 않는다(`cache: 'no-store'`).
- 서재에는 `isbn13, title, authors, coverUrl, status, updatedAt`만 저장한다. 책소개는 저장하지 않는다.
- 상태 표시 문구: `읽고 싶음`(`want`), `읽는 중`(`reading`), `다 읽음`(`done`).
- 브라우저에서 Firestore SDK를 쓰지 않는다. 사용자 uid는 요청 본문이 아니라 검증한 세션에서만 얻는다.
- Redux, 장바구니, 소지금, 결제는 만들지 않는다.
- 디자인: 배경 `#1a1c28`, 강조색 `#fd5830`, 글꼴 `NanumSquareRound`, 좌측 내비게이션, 가로 스크롤 책 목록. 로고와 아이콘은 `public/assets/`를 그대로 쓴다.
- 화면 문구는 한국어.

## Review Focus

1. 국립중앙도서관 키가 승인 전이면 JSON 대신 XML 오류(`<error>021</error>`)가 온다 → 화면이 깨지지 않고 Google Books로 넘어간다. (Task 2, 3)
2. ISBN이 없거나 형식이 틀린 책 → 목록에서 제외해 상세·서재 링크가 깨지지 않는다. (Task 2)
3. 제목의 HTML 태그·엔티티, `http://` 표지 주소, 빈 표지 → 글자 그대로 보이거나 혼합 콘텐츠 경고가 나지 않는다. (Task 2)
4. 검색어를 빠르게 바꿔 검색 → 늦게 도착한 이전 결과가 새 결과를 덮지 않는다. (Task 3)
5. 비로그인 상태이거나 세션이 만료된 채로 `서재에 담기` → 로그인 후 보던 책으로 돌아온다. `next` 값은 내부 경로만 허용한다. (Task 4, 6)

## 시작 전에 필요한 것 (사용자)

- Google Cloud 프로젝트 `booklocker-b28f9`에서 Books API 사용 설정과 API 키 발급 → `.env.local`의 `GOOGLE_BOOKS_API_KEY`
- 국립중앙도서관 키 승인(2026-12-30 신청) → `NL_API_KEY`. 없어도 Task 1~6은 진행된다.
- Firebase 서비스 계정 키(JSON) → `.env.local`의 `FIREBASE_SERVICE_ACCOUNT`(base64 한 줄). 저장소에 파일로 두지 않는다. Task 4부터 필요하다.

## File Structure

```
app/layout.tsx, globals.css, page.tsx
app/search/page.tsx
app/books/[isbn]/page.tsx
app/login/page.tsx
app/library/page.tsx
app/api/books/search/route.ts
app/api/session/route.ts
app/actions/        shelf.ts, reviews.ts
components/  NavBar, BookRow, BookCover, AuthProvider, ShelfButton, Reviews
lib/books/   types.ts, normalize.ts, google.ts, nl.ts, service.ts
lib/firebase/       client.ts, admin.ts
lib/auth/session.ts
lib/auth/next-path.ts
lib/library/        schema.ts, store.ts, service.ts
firestore.rules, firebase.json
tests/              books/, auth/, library/
```

---

### Task 1: 새 앱 뼈대

**Files:**
- Delete: `Component/`, `pages/`, `store/`, `hooks/`, `.eslintrc.json`, `next.config.js`, `package-lock.json`
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `vitest.config.ts`, `eslint.config.mjs`, `app/layout.tsx`, `app/globals.css`, `app/page.tsx`, `components/NavBar.tsx`, `.env.example`
- Modify: `.gitignore` (`.env*`, `!.env.example`)

**Interfaces:**
- Produces: npm 스크립트 `dev`, `build`, `lint`(`eslint .`), `typecheck`(`tsc --noEmit`), `test`(`vitest run`). 경로 별칭 `@/*` → 저장소 루트.

- [ ] **Step 1:** 예전 파일을 `git rm`으로 지우고 위 설정 파일을 만든다. 의존성: `next@16 react@19 react-dom@19 firebase@13 firebase-admin server-only`, 개발 의존성: `typescript vitest@5 eslint eslint-config-next@16 @types/react @types/node firebase-tools`.
- [ ] **Step 2:** `NavBar`(항목: `홈` `/`, `검색하기` `/search`, `내 서재` `/library`)와 `layout.tsx`를 만든다. 예전 `NavBar.module.css`, `Layout.module.css`는 `git show origin/main:<경로>`로 보고 옮긴다. 좁은 화면에서는 아이콘만 보인다.
- [ ] **Step 3:** Run `npm install && npm run typecheck && npm run lint && npm run build` — Expected: 모두 exit 0.
- [ ] **Step 4:** `npm run dev` 후 `/`를 브라우저에서 열어 좌측 내비게이션을 확인한다.
- [ ] **Step 5:** `git add -A && git commit -m "feat!: Next 16 App Router 뼈대로 교체"` (먼저 `git status`에 `.env.local`이 없는지 확인)

### Task 2: 도서 공급처와 서비스

**Files:**
- Create: `lib/books/{types,normalize,google,nl,service}.ts`
- Test: `tests/books/{normalize,google,nl,service}.test.ts`

**Interfaces:**
- Produces:
```ts
type Source = 'nl' | 'google'
interface Book { isbn13: string; title: string; authors: string; publisher: string;
  coverUrl: string | null; description: string | null; source: Source }
interface SearchResult { books: Book[]; total: number; source: Source }
interface BookProvider { id: Source;
  search(query: string, page: number): Promise<SearchResult>;
  getByIsbn(isbn13: string): Promise<Book | null> }
class BookProviderError extends Error {}
toIsbn13(raw: string): string | null
cleanText(raw: string): string
toHttps(url: string | undefined): string | null
createGoogleProvider(key: string, fetcher?: typeof fetch): BookProvider
createNlProvider(key: string, fetcher?: typeof fetch): BookProvider
searchBooks(query: string, page: number, providers: BookProvider[]): Promise<SearchResult>
findBook(isbn13: string, providers: BookProvider[]): Promise<Book | null>
defaultProviders(): BookProvider[]   // 키가 있는 것만, 순서는 nl → google
```

- [ ] **Step 1: 실패하는 테스트를 쓴다**
```ts
expect(toIsbn13('978-89-364-3359-8')).toBe('9788936433598')
expect(toIsbn13('8936433598')).toBe('9788936433598')
expect(toIsbn13('')).toBeNull()
expect(toIsbn13('9788936433590')).toBeNull()          // 체크 숫자 오류
expect(cleanText('<b>토지</b> &amp; 생명 ')).toBe('토지 & 생명')
expect(toHttps('http://a/x.jpg')).toBe('https://a/x.jpg')
expect(toHttps('')).toBeNull()
// google: ISBN_10만 있는 항목은 13자리로 변환, ISBN 없는 항목은 books에서 제외,
//         items가 없는 응답은 books: [] , 429 응답은 BookProviderError
// nl: TITLE/AUTHOR/PUBLISHER/EA_ISBN/TITLE_URL/BOOK_INTRODUCTION 매핑,
//     EA_ISBN이 비면 제외, 본문이 '<result><error>021</error></result>'이면 BookProviderError
// service: 첫 공급처가 throw → 둘째 결과, source === 'google'
//          첫 공급처가 0건 → 둘째를 시도
//          모두 throw → BookProviderError
//          둘 다 0건 → { books: [], total: 0 }
```
- [ ] **Step 2:** Run `npm test` — Expected: FAIL (모듈 없음).
- [ ] **Step 3: 구현한다**
  - Google: `GET https://www.googleapis.com/books/v1/volumes?q=…&startIndex=(page-1)*20&maxResults=20&key=…`, ISBN 조회는 `q=isbn:<isbn13>`.
  - 국립중앙도서관: `GET https://www.nl.go.kr/seoji/SearchApi.do`, `cert_key, result_style=json, page_no, page_size=20`, 검색은 `title`, 조회는 `isbn`. JSON 최상위 모양은 문서에 없다. 레코드 배열은 `docs`로 가정하고, 그런 배열이 없으면 `BookProviderError`를 던진다(Task 7에서 실제 응답으로 확인).
  - 두 공급처 모두 `cache: 'no-store'`, 5초 타임아웃. 모든 실패는 `BookProviderError`로 감싸고, 오류 메시지에 키가 든 URL을 넣지 않는다.
- [ ] **Step 4:** Run `npm test` — Expected: PASS.
- [ ] **Step 5:** `git add lib tests && git commit -m "feat: 도서 공급처 어댑터"`

### Task 3: 검색과 상세 화면

**Files:**
- Create: `app/api/books/search/route.ts`, `app/search/page.tsx`, `app/books/[isbn]/page.tsx`, `components/{BookRow,BookCover}.tsx`
- Test: `tests/books/route.test.ts`

**Interfaces:**
- Consumes: `searchBooks`, `findBook`, `defaultProviders`, `Book`, `SearchResult`
- Produces: `GET /api/books/search?q=&page=` → 200 `SearchResult` | 400 `{error}` (q가 공백이거나 100자 초과, page가 1 미만·정수 아님) | 502 `{error}`. `BookRow({ books }: { books: Pick<Book,'isbn13'|'title'|'authors'|'coverUrl'>[] })`

- [ ] **Step 1:** 라우트 테스트를 쓴다(`service`를 `vi.mock`): 위 400 조건 각각, 공급처 실패 시 502, 정상 200.
- [ ] **Step 2:** Run `npm test` — Expected: FAIL. 라우트를 구현하고 다시 실행 — Expected: PASS.
- [ ] **Step 3:** 검색 화면: 검색어는 URL `?q=`에 둔다. 새 검색 시 이전 요청을 `AbortController`로 취소한다. 상태별 문구: 로딩, `'<검색어>'에 대한 도서 검색 결과가 없습니다.`, `검색에 실패했습니다. 잠시 후 다시 시도해 주세요.`, `source==='nl'`이면 `국립중앙도서관 OpenAPI`. `다음`/`이전`으로 페이지 이동.
- [ ] **Step 4:** 상세 화면: 서버 컴포넌트에서 `findBook` 호출, ISBN이 틀리거나 없으면 `notFound()`. 표지가 없으면 `BookCover`가 제목을 넣은 기본 표지를 그린다(이미지 로드 실패도 같다).
- [ ] **Step 5:** 브라우저에서 `소년이 온다` 검색 → 상세 → 뒤로가기(결과 유지), 검색어 두 번 연속 입력(마지막 결과만 표시)을 확인한다.
- [ ] **Step 6:** `git add app components tests && git commit -m "feat: 도서 검색과 상세"`

### Task 4: 로그인과 서버 세션

**Files:**
- Create: `lib/firebase/{client,admin}.ts`, `lib/auth/{next-path,session}.ts`, `app/api/session/route.ts`, `components/AuthProvider.tsx`, `app/login/page.tsx`
- Modify: `app/layout.tsx`, `components/NavBar.tsx`
- Test: `tests/auth/{next-path,session-route}.test.ts`

**Interfaces:**
- Produces: `auth` (client); `adminAuth`, `adminDb` (`lib/firebase/admin`, `import 'server-only'`); `interface SessionUser { uid: string; nickname: string }`; `getSessionUser(): Promise<SessionUser | null>`; `useAuth(): { user: SessionUser | null }`; `safeNextPath(raw: string | null): string`; `POST /api/session {idToken}` → 204 + 쿠키, `DELETE /api/session` → 204

- [ ] **Step 1: 실패하는 테스트**
```ts
expect(safeNextPath('/books/9788936433598')).toBe('/books/9788936433598')
expect(safeNextPath(null)).toBe('/')
expect(safeNextPath('https://evil.example')).toBe('/')
expect(safeNextPath('//evil.example')).toBe('/')
expect(safeNextPath('/\\evil.example')).toBe('/')
// session route (admin을 vi.mock): 올바른 idToken → 204와 __session 쿠키(HttpOnly, SameSite=Lax),
// idToken 없음 → 400, 검증 실패 → 401, Origin이 다른 호스트 → 403, DELETE → 쿠키 만료
```
- [ ] **Step 2:** Run `npm test` — FAIL → 구현 → PASS. 쿠키는 `createSessionCookie`, 유효 5일, 운영에서 `Secure`. `getSessionUser`는 `verifySessionCookie(cookie, true)`.
- [ ] **Step 3:** 로그인/회원가입 화면: 이메일, 비밀번호(6자 이상), 가입 때 닉네임(2~20자, `displayName`). 로그인 → ID 토큰을 `/api/session`에 보내고 성공한 뒤에만 이동한다. 가입은 닉네임 저장 후 토큰을 새로 받는다. 클라이언트 영속성은 `inMemoryPersistence`. 실패 문구는 `이메일 또는 비밀번호를 확인해 주세요.`, 중복은 `이미 가입된 이메일입니다.`
- [ ] **Step 4:** 브라우저: 가입 → 새로고침 후 유지 → 로그아웃 → 로그인.
- [ ] **Step 5:** `git add lib components app tests && git commit -m "feat: 로그인과 서버 세션"`

### Task 5: 서재·리뷰 서버 로직

**Files:**
- Create: `lib/library/{schema,store,service}.ts`, `app/actions/{shelf,reviews}.ts`, `firestore.rules`, `firebase.json`, `.firebaserc`
- Test: `tests/library/service.test.ts`

**Interfaces:**
- Consumes: `getSessionUser`, `adminDb`, `findBook`
- Produces:
```ts
type ShelfStatus = 'want' | 'reading' | 'done'
type ActionResult = { ok: true } | { ok: false; error: 'unauthorized' | 'invalid' | 'failed' }
setShelf(isbn13: string, status: ShelfStatus): Promise<ActionResult>   // server action
removeShelf(isbn13: string): Promise<ActionResult>
saveReview(isbn13: string, rating: number, text: string): Promise<ActionResult>
deleteReview(isbn13: string): Promise<ActionResult>
listShelf(uid: string): Promise<ShelfItem[]>            // 서버 컴포넌트용
listReviews(isbn13: string): Promise<Review[]>
```
문서 경로는 `users/{uid}/shelf/{isbn13}`, `books/{isbn13}/reviews/{uid}`. `ShelfItem`은 Global Constraints의 저장 필드, `Review`는 `uid, nickname, rating, text, updatedAt`.

- [ ] **Step 1: 실패하는 테스트** (`service.ts`는 store와 `findBook`을 인자로 받아 가짜로 테스트)
  - 사용자 없음 → `unauthorized`, store 호출 없음
  - 잘못된 ISBN, `status`가 셋 밖, `rating` 0·6·3.5, `text` 1001자 → `invalid`
  - `setShelf`의 제목·저자·표지는 `findBook` 결과에서 가져오고 `description`은 저장하지 않음
  - 쓰기와 삭제 경로의 uid는 항상 세션 uid
  - store가 throw → `failed`
- [ ] **Step 2:** Run `npm test` — FAIL → 구현 → PASS. 액션 파일은 세션을 읽어 service를 부르고 `revalidatePath`만 한다.
- [ ] **Step 3:** `firestore.rules`는 모든 읽기·쓰기 거부(`allow read, write: if false`).
- [ ] **Step 4:** `git add lib app firestore.rules firebase.json .firebaserc tests && git commit -m "feat: 서재와 리뷰 서버 로직"`
- [ ] **Step 5:** 사용자 확인 후 규칙 배포: `npx firebase login` → `npx firebase deploy --only firestore:rules --project booklocker-b28f9`

### Task 6: 내 서재와 리뷰 화면

**Files:**
- Create: `components/{ShelfButton,Reviews}.tsx`, `app/library/page.tsx`
- Modify: `app/books/[isbn]/page.tsx`, `app/page.tsx`

**Interfaces:**
- Consumes: Task 5의 액션과 조회 함수, `getSessionUser`, `BookRow`

- [ ] **Step 1:** 상세 화면에 `ShelfButton`(상태 선택·빼기)과 `Reviews`(별점 1~5, 글 1000자, 본인 글만 수정·삭제, 닉네임만 표시)를 붙인다. 비로그인이거나 `unauthorized`면 `/login?next=/books/<isbn>`. 저장 중에는 버튼을 막고, `failed`는 `저장에 실패했습니다.`
- [ ] **Step 2:** `내 서재`: 상태별 탭, 비었으면 `북을 소장하고 있지 않습니다.` 홈: 로그인 시 `읽는 중`, `읽고 싶음` 가로 목록, 아니면 검색 안내.
- [ ] **Step 3:** 브라우저: 담기 → 새로고침 후 유지 → 상태 변경 → 빼기, 리뷰 작성·수정·삭제, 비로그인 담기 → 로그인 → 같은 책으로 복귀.
- [ ] **Step 4:** Run `npm test && npm run typecheck && npm run lint && npm run build` — Expected: 모두 통과.
- [ ] **Step 5:** `git add -A && git commit -m "feat: 내 서재와 리뷰 화면"`

### Task 7: 국립중앙도서관 실제 연결 (키 승인 후)

**Files:**
- Modify: `lib/books/nl.ts`, `tests/books/nl.test.ts`, `README.md`

- [ ] **Step 1:** `NL_API_KEY`로 실제 응답을 한 번 받아 최상위 모양을 확인하고, 키를 뺀 응답 일부를 테스트 데이터로 바꾼다.
- [ ] **Step 2:** Run `npm test`. 가정(`docs`)과 다르면 매핑을 고쳐 PASS.
- [ ] **Step 3:** 검색 결과에 `국립중앙도서관 OpenAPI` 문구가 보이는지 확인한다. 표지 있는 결과의 비율이 낮으면 사용자에게 공급처 순서를 다시 묻는다.
- [ ] **Step 4:** `README.md`를 새 기능과 실행 방법으로 바꾼다.
- [ ] **Step 5:** `git add lib tests README.md && git commit -m "feat: 국립중앙도서관 검색 연결"`

## 1단계에서 하지 않는 것

읽던 위치 저장과 뷰어(2단계), AI 기능(3단계), 배포와 푸시(1단계를 확인한 뒤 따로 정한다).
