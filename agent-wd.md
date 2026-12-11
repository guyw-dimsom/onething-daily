# 서브에이전트 지침 WD: 화면 C 「기록 상세」

## 수정 범위 (이 두 파일만 생성·수정)
- `daily-observe/css/detail.css`
- `daily-observe/js/detail.js`
- 그 외 파일은 읽기만 가능, 수정 금지(index.html, common.css, storage.js, app.js, 다른 화면 파일 포함). 공통 쪽 문제는 수정하지 말고 보고서에 적는다.

## 먼저 읽을 것
- `daily-observe/spec.md` (2항 화면 C, 4항 디자인)
- `daily-observe/agent-wa.md` 의 "인터페이스 계약" 및 실제 구현된 `js/storage.js`, `js/app.js`, `css/common.css` (공통 기반은 이미 완료됨)

## 승인된 결정
삭제는 확인창(confirm)을 거쳐 제공 / 수정은 화면 A로 이동 / 7일 이후 기록도 보관되므로 상세 URL로 접근하면 표시 가능(단 수정은 최근 7일만 가능).

## 구현 요구
- `window.Screens.detail = { render(container, params) }` 등록 (IIFE). `params.date`는 'YYYY-MM-DD'.
- `DailyStore.get(params.date)`가 null이면 "해당 날짜의 기록이 없습니다" 안내 + "목록으로" 및(편집 가능한 날짜면) "이 날짜 기록하기" 버튼. 오류를 던지지 않는다.
- 기록이 있으면 날짜(`formatKorean`)와 `QUESTIONS` 5개를 순서대로 읽기 전용 표시(번호 배지, 질문 문구, 답변). 빈 답변은 "(작성하지 않음)"을 흐리게 표시. 줄바꿈은 `white-space: pre-wrap`로 보존. q4는 "N / 10"으로 표시.
- 버튼:
  - 수정: `DailyStore.isEditable(date)`일 때만 활성, `App.go('#/today?date=' + date)`. 아니면 비활성과 사유("최근 7일 기록만 수정할 수 있습니다") 표시.
  - 삭제: `confirm` 후 `DailyStore.remove(date)`, 성공 시 `App.go('#/history')`.
  - 목록으로: `App.go('#/history')`.
- 사용자 입력 출력은 `textContent`/`DailyUI.el` 사용, `innerHTML` 삽입 금지. `<`, `&` 입력이 그대로 보여야 함.
- detail.css: `.detail-*` 접두사 클래스만 사용. 375px 폭에서 가로 스크롤 없음(긴 단어는 `overflow-wrap:anywhere`).

## 완료 기준
- file://로 열어 존재하는 날짜·없는 날짜·특수문자 포함 답변을 검증(가능한 범위에서).
- 끝나면 구현 내용과 검증 결과, 공통 쪽 문제점(있다면)을 짧게 보고.
