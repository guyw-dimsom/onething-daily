# 서브에이전트 지침 Review: 테스트 및 review.md 작성

## 수정 범위
- 생성 허용: `daily-observe/review.md`, 테스트 실행용 `C:\Users\구영우\Desktop\claude\.claude\launch.json`(정적 서버 설정이 필요할 때만)
- **소스 코드(html/css/js)는 수정 금지.** 버그는 고치지 말고 review.md에 파일·줄·재현 절차·권장 수정으로 기록한다.

## 배경
`daily-observe/spec.md` 를 먼저 읽는다(7항 테스트 체크리스트가 기준). 구현은 완료 상태이며 파일: index.html, css/(common, today, history, detail), js/(storage, app, today, history, detail). 앞선 구현 서브에이전트들은 모두 **실행 검증을 못 하고 코드 검토만 했다**(이 PC에 node 없음, 브라우저 패널이 file:// 스크립트를 실행하지 않음). 따라서 이번 Review가 첫 실제 실행 검증이다.

## 테스트 방법
1. 브라우저에서 실제 실행: 내장 브라우저(`mcp__Claude_Browser__*`)로 확인한다. file://이 안 되면 정적 서버(예: `python -m http.server`가 있으면 사용, 없으면 PowerShell/다른 수단)를 `.claude/launch.json` + `preview_start`로 띄워 `http://localhost:<port>/daily-observe/` 로 연다. 서버는 Bash로 직접 띄우지 않는다.
2. spec.md 7항 체크리스트 11개 전부를 항목별로 PASS/FAIL/미검증으로 판정하고 근거(관찰 내용, 콘솔 메시지)를 적는다.
3. 추가 확인: 승인된 결정 반영 여부 — 빈 답변 저장 불가(최소 1개 입력 시 허용), 날짜는 오늘 포함 최근 7일만 작성 가능(미래 불가), 7일 지난 기록은 목록 미표시, 삭제는 confirm, 내보내기 없음 + 데이터 소실 안내 문구 존재.
4. 코드 레벨 점검: `innerHTML` 사용처에 사용자 입력 유입 여부, 라우터 `params` 계약(today/history/detail) 일치, index.html의 css/js 로드 순서와 누락, 화면 간 이동 링크 일치.
5. 테스트 후 localStorage에 남긴 테스트 데이터는 정리한다.
6. 브라우저 도구로 실행이 불가능한 항목은 "미검증"으로 솔직히 표기하고 사유를 적는다. 추측으로 PASS 처리 금지.

## review.md 형식 (개조식, 간결하게)
- 요약: 전체 판정(통과 / 수정 필요), 치명·주요·경미 버그 건수
- 체크리스트 결과 표(항목, 결과, 근거)
- 승인 결정 반영 확인 결과
- 발견 이슈 목록(심각도, 파일:줄, 재현 절차, 권장 수정)
- 미검증 항목과 사유

끝나면 review.md의 요약 부분을 짧게 보고한다.
