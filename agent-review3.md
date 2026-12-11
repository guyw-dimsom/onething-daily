# 서브에이전트 지침 Review3: 다운로드 기능 테스트

## 수정 범위
- 수정 허용: `daily-observe/review.md` (기존 내용 유지, 하단에 "3차 리뷰 (다운로드 기능)" 섹션 추가)
- `.claude/launch.json`은 기존 `daily-observe` 항목(포트 8100)만 사용
- **소스 코드 수정 금지.** 버그는 파일·줄·재현 절차·권장 수정으로 review.md에 기록.

## 배경
`spec.md`의 9항(다운로드 기능), 7항 체크리스트의 다운로드 관련 8개 항목, 8항 9~14번 결정을 먼저 읽는다. 구현: `js/export.js`(신규), `js/history.js`·`css/history.css`(버튼 연결), `index.html`(script 태그·안내 문구). 구현자들은 일부만 실행 검증했다(WE는 콘솔 확인, WF는 코드 검토만).

## 테스트 (내장 브라우저, preview_start로 서버 실행 후 http://localhost:8100/daily-observe/#/history)
1. spec 7항 다운로드 체크리스트 8개를 PASS/FAIL/미검증으로 판정(근거 포함).
2. UI: 안내문(9.1 문구), 버튼 2개, 기록 없을 때 비활성 + 사유, 기록 생기면 활성. 375px 폭 가로 스크롤 없음·터치 영역.
3. 실제 파일 내용 검증: 파일 저장 대화상자로는 내용을 못 보므로, 페이지에서 `URL.createObjectURL`을 임시로 가로채(javascript_tool) 생성된 Blob의 바이트를 읽는다. 확인 항목: txt의 UTF-8 BOM 바이트(EF BB BF) 존재, json에는 BOM 없음, 한글 정상, 여러 줄 답변 개행·들여쓰기 보존, `<`·`&` 문자열 그대로, 파일명 `daily-observe_시작일_종료일.ext`, 범위가 오늘-6일~오늘이며 미래 예정일 기록은 제외, 기록 없는 날 "(기록 없음)", json 구조가 9.5와 일치.
4. 예외: 빈 저장소, 손상 JSON 저장소에서 버튼 동작(앱이 죽지 않음), `window.DailyExport` 부재 시 다운로드 영역만 숨겨지고 나머지 정상(콘솔에서 임시로 undefined 처리 후 재렌더), `download()` 실패(false) 시 오류 안내.
5. 안내 role: 구현은 성공 `role="status"`, 실패 `role="alert"`. spec 9.6은 실패도 status로 적혀 있음 → 불일치로 기록(심각도 경미, spec 쪽 수정 권장).
6. 회귀: 15일 목록·배지·오늘 카드 스크롤·"N/15일 기록", 화면 A·C 동작, 콘솔 오류 0, 이전 리뷰의 XSS·손상 JSON 항목.
7. 테스트 데이터(localStorage), 가로챈 함수, 뷰포트 에뮬레이션 정리 후 서버 중지.
8. 실행 불가 항목은 "미검증"과 사유(예: file://, iOS Safari 실기기)를 적는다. 추측으로 PASS 금지.

끝나면 3차 리뷰 요약(판정, 버그 건수, 미검증 항목)을 짧게 보고.
