# 북라커

책을 찾고, 담고, 읽는 곳. 2022년의 전자책 쇼핑몰을 다시 만드는 중입니다.

## 지금 되는 것

- 도서 검색과 상세 (국립중앙도서관 OpenAPI, Google Books)
- 이메일 로그인
- 내 서재: 읽고 싶음 / 읽는 중 / 다 읽음
- 별점과 리뷰

## 앞으로

- 저작권이 만료된 도서·만화 뷰어
- AI 기능 (추천, 스포일러 없는 요약, 번역)

## 실행

Node 22 이상.

```bash
npm install
cp .env.example .env.local   # 값 채우기
npm run dev
```

| 변수 | 내용 |
|---|---|
| `NEXT_PUBLIC_FIREBASE_*` | Firebase 웹 앱 설정 |
| `FIREBASE_SERVICE_ACCOUNT` | 서비스 계정 JSON을 base64 한 줄로. 비밀 값 |
| `GOOGLE_BOOKS_API_KEY` | Books API 키 |
| `NL_API_KEY` | 국립중앙도서관 인증키 (없으면 Google Books만 사용) |

```bash
npm test
npm run typecheck
npm run lint
```

## 구조

Next.js(App Router) 서버가 도서 API와 Firestore를 모두 담당합니다. 브라우저는 Firebase를 로그인에만 쓰고,
Firestore 규칙(`firestore.rules`)은 직접 접근을 모두 거부합니다.
