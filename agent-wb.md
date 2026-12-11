# 서브에이전트 지침 WB: 화면 A 「오늘의 기록」

## 수정 범위 (이 두 파일만 생성·수정)
- `daily-observe/css/today.css`
- `daily-observe/js/today.js`
- 그 외 파일은 읽기만 가능, 수정 금지(특히 index.html, common.css, storage.js, app.js, 다른 화면 파일). 공통 쪽에 문제가 있으면 수정하지 말고 보고서에 적는다.

## 먼저 읽을 것
- `daily-observe/spec.md` (2항 화면 A, 4항 디자인)
- `daily-observe/agent-wa.md` 의 "인터페이스 계약" 및 실제 구현된 `js/storage.js`, `js/app.js`, `css/common.css` (공통 기반은 이미 완료됨)

## 승인된 결정
빈 답변은 최소 1개 항목 입력 시 저장 허용 / 작성 가능 날짜는 오늘 포함 최근 7일(미래 불가) / 최근 7일 롤링 / 브라우저 데이터 삭제 시 소실 안내는 index.html에 이미 있음.

## 구현 요구
- `window.Screens.today = { render(container, params) }` 등록 (IIFE로 감싸 전역 오염 최소화).
- 날짜: `params.query.date`가 있고 `DailyStore.isEditable`이면 그 날짜, 아니면 오늘. 상단에 `formatKorean` 날짜 표시, 날짜 변경 `<input type="date">`(min=6일 전, max=오늘). 변경 시 `App.go('#/today?date=...')`.
- 7일 진행 표시: `DailyStore.recordedCount()` 기반 "N/7일 기록".
- 질문은 `window.QUESTIONS`를 순회해 렌더(번호 원형 배지 카드). text 타입은 `<textarea>`(label 연결, 최소 높이, 글자 16px 이상), score 타입은 1~10 버튼 5×2 격자(라디오 의미: `role="radiogroup"`/`aria-checked` 또는 실제 radio input, 터치 영역 44px 이상, 선택 상태 시각 표시, 같은 버튼 재클릭 시 해제).
- 기존 기록이 있으면 값을 채워 넣고 "수정 중" 표시.
- 저장: `DailyStore.hasContent`가 false면 저장하지 않고 안내("한 가지 이상 입력해 주세요"). 성공 시 "저장되었습니다" 안내(role="status"), 화면은 유지. 실패(`save`가 false) 시 오류 안내.
- 입력 중 값 보존: 날짜 변경 전 미저장 변경이 있으면 confirm으로 확인.
- 하단 고정 문구는 index.html에서 처리하므로 여기서 중복 출력하지 않는다.
- 모든 사용자 입력 출력은 `textContent`/`DailyUI.el` 사용, `innerHTML`에 사용자 값 삽입 금지.
- today.css: `.today-*` 접두사 클래스만 사용해 다른 화면과 충돌 방지. 375px 폭에서 가로 스크롤 없음.

## 완료 기준
- file://로 index.html을 열어 질문 5개 표시·저장·새로고침 후 유지 확인(브라우저 또는 jsdom 등으로 가능한 범위에서 검증).
- 끝나면 구현 내용과 검증 결과, 공통 쪽 문제점(있다면)을 짧게 보고.
