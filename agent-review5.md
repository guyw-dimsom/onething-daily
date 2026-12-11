# 서브에이전트 지침 Review5: 이미지(PNG) 내려받기 테스트

## 수정 범위
- 수정 허용: `daily-observe/review.md` (기존 내용 유지, 하단에 "5차 리뷰 (이미지 내려받기)" 섹션 추가)
- `.claude/launch.json`은 기존 `daily-observe` 항목(포트 8100)만 사용
- **소스 코드 수정 금지.** 버그는 파일·줄·재현 절차·권장 수정으로 review.md에 기록.

## 배경
`spec.md`의 9.8(이미지 내보내기), 5항 `export-image.js` 계약, 7항 체크리스트의 이미지 항목 9개, 8항 22~28번 결정을 먼저 읽는다. 구현: `js/export-image.js`(WJ, 모듈 단독 검증은 마침), `js/history.js`·`css/history.css`·`index.html`(WK, **한 번도 실행해 보지 못함** — 이번이 첫 통합 검증).

## 테스트 (내장 브라우저, preview_start로 서버 실행 후 http://localhost:8100/daily-observe/#/history)
1. spec 7항 이미지 체크리스트 9개를 PASS/FAIL/미검증으로 판정(근거 포함).
2. UI: 버튼 3개(.txt/.json/.png), 이미지 안내문 문구, 기록 없을 때 3개 모두 비활성, 375px 폭에서 줄바꿈·가로 스크롤 없음·터치 영역 44px.
3. 실제 클릭 흐름: 이미지 버튼 클릭 → 진행 중 모든 다운로드 버튼 비활성 + "이미지를 만드는 중…"(`role=status`) → 완료 안내 "이미지 N장을 내려받았습니다 (파일명…)" → 버튼 복구. 다운로드 자체는 `URL.createObjectURL`·`HTMLAnchorElement.prototype.click`을 임시로 가로채(javascript_tool) 생성된 Blob의 바이트·`download` 파일명·호출 횟수·간격(약 300ms)을 확인한다.
4. PNG 내용: 가로챈 Blob을 `Image`로 읽어 화면에 띄워 스크린샷으로 확인(한글 깨짐, 헤더 "n/N", 날짜 카드, 점수 배지, "기록 없음" 카드, 푸터). PNG 시그니처, 높이 ≤12000, 폭 1080. 범위가 오늘-6일~오늘이며 예정일·8일 전 기록은 제외, 오래된 날→오늘 순서.
5. 분할: 기록 7일·긴 답변으로 2장 이상이 되는 경우 파일명 `_1`·`_2`, 페이지 수, 모든 페이지 "n/N". 1장일 때는 접미사·"n/N" 없음.
6. 예외: 빈 저장소, 손상 JSON, `window.DailyExportImage` 부재(임시 undefined 후 재렌더) 시 이미지 버튼·안내문만 숨겨지고 txt/json·화면 정상, `isSupported()` false, `render` reject 시 `role=alert` "이미지를 만들지 못했습니다…" + 버튼 복구, 연속 더블클릭 중복 방지.
7. 회귀: 15일 목록·배지·오늘 카드 스크롤, txt/json 다운로드(BOM 포함 기존 동작), 리플렉션 배너·화면 D·탭 3개, XSS(`<script>`가 텍스트로 이미지에 그려짐), 콘솔 오류 0.
8. 테스트 데이터(localStorage·sessionStorage), 가로챈 함수, 뷰포트 에뮬레이션 정리 후 서버 중지.
9. 실행 불가 항목(iOS Safari·Android 실기기, 실제 저장 대화상자, file://)은 "미검증"과 사유를 적는다. 추측으로 PASS 금지.

끝나면 5차 리뷰 요약(판정, 치명·주요·경미 버그 건수, 미검증 항목)을 짧게 보고.
