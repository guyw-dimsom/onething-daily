# 서브에이전트 지침 WF: 화면 B 다운로드 버튼 연결

## 수정 범위 (이 파일들만 수정)
- `daily-observe/js/history.js`
- `daily-observe/css/history.css`
- 그 외 파일 수정 금지(특히 `js/export.js`, `index.html`은 WE 담당이며 동시에 작업 중). `export.js`가 아직 없어도 spec 5항·9항의 API 계약만 믿고 작업한다.

## 승인된 결정
spec 8항 9~14번 권장안 전부: csv 제외, 버튼은 화면 B 상단 한 곳, 범위는 오늘 포함 지난 7일, 안내문은 spec 9.1 문구 그대로, json 가져오기 제외.

## 먼저 읽을 것
`daily-observe/spec.md`의 2항 화면 B, 5항 `export.js` 계약, 6항 WF, 9항 전체(특히 9.1 UI·문구, 9.6 예외 처리), 현재 `js/history.js`, `css/history.css`.

## 구현 요구
- 목록 위(요약 줄 근처)에 다운로드 영역 추가: 안내 문구(9.1) + 버튼 2개 「텍스트(.txt)로 받기」「JSON(.json)으로 받기」.
- 클릭 시: `days = DailyExport.rangeDays()`, `all = DailyStore.getAll()`, 내용은 `buildText(all, days, new Date())` / `buildJson(...)`, 파일명 `fileName(days, 'txt'|'json')`, mime은 각각 `text/plain;charset=utf-8` / `application/json;charset=utf-8`, `DailyExport.download(...)` 호출. 성공 시 `role="status"` 안내("파일을 내려받았습니다"), 실패(false) 시 `role="alert"` 오류 안내(다운로드 차단·브라우저 설정 확인 문구, spec 9.6).
- 지난 7일(`DailyExport.hasAny(all, days)`)에 기록이 하나도 없으면 두 버튼 비활성(`disabled`) + 이유 안내.
- `window.DailyExport`가 없으면 다운로드 영역 전체를 숨기고 오류 없이 나머지 화면은 정상 동작.
- 사용자 입력 출력은 `DailyUI.el`/`textContent`만 사용, `innerHTML` 삽입 금지.
- 스타일은 `.history-*` 접두사, 버튼은 공통 `.btn` 재사용, 터치 영역 44px 이상, 375px 폭에서 가로 스크롤 없음(버튼 줄바꿈 허용).
- 기존 15일 목록·배지·오늘 카드 스크롤 동작을 깨뜨리지 않는다.

## 완료 기준
- 코드 검토와 계약 대조(함수 이름·인자 순서·반환값). 가능하면 로컬 서버(`.claude/launch.json`의 `daily-observe`)에서 화면 확인. 확인 못 한 부분은 솔직히 표기.
- 끝나면 구현 내용과 검증 결과를 짧게 보고.
