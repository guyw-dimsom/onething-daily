# 서브에이전트 지침 WG: 주간 리플렉션 공통 기반 확장

## 승인된 결정
spec.md 8항 15~21번 권장안 전부 승인(트리거=오늘 이하 날짜 중 기록 있는 서로 다른 날짜 7일 이상, 첫 주기만 구현·시작일 키 구조, 다운로드 포함 제외, 배너는 sessionStorage 닫기, 접기/펼치기 재읽기, `days` 스냅샷 유지, 탭 항상 노출).

## 수정 범위 (이 파일들만 수정)
- `daily-observe/index.html`
- `daily-observe/js/app.js`
- `daily-observe/js/storage.js`
- 그 외 모든 파일 수정 금지(특히 reflection.js/css, today.js, history.js — WH·WI 담당). 문제 발견 시 수정하지 말고 보고.

## 먼저 읽을 것
`spec.md`의 3항(리플렉션 데이터·API), 5항(리플렉션 변경 범위), 6항(WG), 10항 전체. 현재 `index.html`, `js/app.js`, `js/storage.js`.

## 구현 요구
### storage.js (기존 함수 시그니처·동작 불변, 추가만)
- 저장 키 `dailyObserve.reflection.v1`(없음/손상 JSON/객체 아님 → `{}` 취급, 예외 던지지 않음, localStorage 접근 실패도 try/catch).
- `reflectionStatus()` → `{ count, ready, cycleStart, days, saved }`
  - `count`: 오늘 **이하** 날짜 중 `hasContent`가 true인 서로 다른 기록 날짜 수(예정일 기록 제외)
  - `ready`: `count >= 7`
  - `cycleStart`/`days`: 해당 날짜들을 오름차순으로 정렬해 가장 오래된 날부터 7개(`days`, 오름차순), `cycleStart = days[0]`. 7개 미만이면 `days`는 있는 만큼(또는 빈 배열), `cycleStart`는 null
  - `saved`: 해당 `cycleStart`의 리플렉션이 저장돼 있으면 true
  - 이미 저장된 리플렉션이 있는데 이후 기록 삭제로 count<7이 된 경우에도 `saved` 리플렉션 접근이 가능하도록, 저장된 주기가 있으면 그 `days` 스냅샷을 우선 사용하는 보조 필드 `savedCycleStart`(가장 이른 저장 주기 시작일 또는 null)를 함께 반환
- `getReflection(start)` → `{days, r1, r2, r3, updatedAt}` | null (형식 검증, 손상 시 null)
- `saveReflection(start, days, answers)` → boolean. `answers = {r1,r2,r3}`; 문자열이 아니면 `''`; 세 답변이 모두 공백이면 false(최소 1개 필요); `days`는 날짜 배열 검증(형식 오류 시 false); `updatedAt` 자동
- `removeReflection(start)` → boolean (없는 키도 true, 형식 오류 false)
- 기존 `getAll/get/save/remove/last7Days/windowDays/isEditable/...` 동작 변경 금지.

### app.js
- `parseRoute`에 `#/reflection` → `{ name:'reflection', params:{} }` 추가. 기존 라우트·잘못된 해시 처리·`App.go` 동작 불변.
- `updateTabs`: `reflection` 탭 활성 처리(`aria-current`), 기존 today/history/detail 로직 유지.
- `Screens.reflection` 미등록 시 기존 "화면을 불러올 수 없습니다." 처리 재사용.

### index.html
- 탭에 `<a class="tab" data-tab="reflection" href="#/reflection">주간 리플렉션</a>` 추가(3번째).
- `<link rel="stylesheet" href="css/reflection.css">` 추가, `<script src="js/reflection.js"></script>` 추가(`storage.js`·`app.js` 뒤, `today.js`보다 **앞**에 두어 `ReflectionBanner`가 먼저 정의되도록 하되, 파일이 아직 없어도 오류 나지 않게 단순 태그로).
- 탭 3개가 375px에서 줄바꿈 허용·가로 스크롤 없이 들어가도록(필요하면 `index.html` 내부 최소 처리만; `common.css`는 수정 금지이므로 불가피하면 보고).

## 완료 기준
- 이 PC에는 node/python이 없다. `.claude/launch.json`의 `daily-observe`(포트 8100)를 `preview_start`로 띄워 브라우저 콘솔(javascript_tool)로 `reflectionStatus()`·`saveReflection` 등을 직접 검증(빈 저장소, 6일/7일/8일 기록, 예정일 기록 제외, 손상 JSON, 최소 1개 규칙). 끝나면 서버를 중지하고 테스트 데이터를 지운다.
- 끝나면 구현 내용, 계약과 다른 점, 검증 결과를 짧게 보고.
