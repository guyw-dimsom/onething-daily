# 서브에이전트 지침 WC: 화면 B 「7일 기록 목록」

## 수정 범위 (이 두 파일만 생성·수정)
- `daily-observe/css/history.css`
- `daily-observe/js/history.js`
- 그 외 파일은 읽기만 가능, 수정 금지(index.html, common.css, storage.js, app.js, 다른 화면 파일 포함). 공통 쪽 문제는 수정하지 말고 보고서에 적는다.

## 먼저 읽을 것
- `daily-observe/spec.md` (2항 화면 B, 4항 디자인)
- `daily-observe/agent-wa.md` 의 "인터페이스 계약" 및 실제 구현된 `js/storage.js`, `js/app.js`, `css/common.css` (공통 기반은 이미 완료됨)

## 승인된 결정
최근 7일 롤링 / 7일이 지난 기록은 보관하되 목록에는 표시하지 않음 / 미래 날짜 없음.

## 구현 요구
- `window.Screens.history = { render(container, params) }` 등록 (IIFE).
- `DailyStore.last7Days()` 순서(최신순)대로 7개 카드를 렌더.
  - 기록 있음: 날짜(`formatKorean`), 의미 점수(q4, 없으면 '-'), 질문 1 답변 한 줄 미리보기(길면 말줄임, CSS로 처리). 카드 전체가 `#/day/날짜` 링크(`<a href>`)로 이동. 오늘은 "오늘" 배지.
  - 기록 없음: "기록 없음" 표시, 클릭 시 `#/today?date=날짜`로 이동("기록하러 가기").
- 상단에 "N/7일 기록" 요약 한 줄. 7일 모두 비어 있으면 안내 문구와 "오늘 기록하기" 버튼.
- 점수는 숫자 + 간단한 시각 표시(예: 10칸 막대 또는 숫자 배지)로, 색만으로 구분하지 않는다.
- 사용자 입력 출력은 `textContent`/`DailyUI.el` 사용, `innerHTML` 삽입 금지.
- history.css: `.history-*` 접두사 클래스만 사용. 375px 폭에서 가로 스크롤 없음, 카드 터치 영역 충분.

## 완료 기준
- file://로 열어 `#/history`에서 빈 저장소/일부 기록/손상 데이터 상태 모두 오류 없이 표시되는지 검증(가능한 범위에서).
- 끝나면 구현 내용과 검증 결과, 공통 쪽 문제점(있다면)을 짧게 보고.
