# 활판 디자인 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans.

**Goal:** 승인된 활판 시안과 도장 아이콘을 앱에 적용한다.
**Architecture:** 색·글꼴 값과 CSS 모듈을 바꾼다. 데이터와 서버 동작은 그대로다.
**Tech Stack:** CSS modules, next/font, Vitest.
**Spec:** docs/superpowers/specs/2026-12-30-letterpress-design.md

## Global Constraints
- 색 셋, 대비 4.5:1 이상, 375px 가로 넘침 없음, 초점 표시, 탭 40px 이상.
- 읽던 위치 저장·복원, `data-reader-bar`, `data-index` 유지. 국립중앙도서관 출처 표시 유지.

## Review Focus
1. 글꼴을 바꾼 뒤에도 읽던 문단으로 복원된다.
2. 긴 제목·저자·실패한 그림에도 격자의 표지가 깨지지 않는다.
3. 밤 종이에서 모든 글과 선이 보이고, 나가면 밝게 돌아온다.
4. 도장 아이콘이 16px에서 알아볼 수 있다.
5. 책이 한 권이거나 많을 때 격자가 자연스럽다.

## Tasks
- [ ] Task 1: 색·글꼴·머리말·탭 아이콘·도장 아이콘 (`globals.css`, `fonts.ts`, `NavBar`, `Icons.tsx`, `app/icon.svg`, `app/apple-icon.png`). 테스트: contrast, icon(SVG에 글자 요소가 없다)
- [ ] Task 2: 표지·격자·구획 제목 (`lib/covers.ts`, `lib/works/motifs.ts`, `Cover`, `Shelf`, `SectionTitle`). 테스트: covers(tone), motifs(글 작품 모두 선화가 있다)
- [ ] Task 3: 첫머리, 읽기 화면, 상세·서재·검색·로그인. 브라우저 점검
