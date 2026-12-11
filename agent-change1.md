# 서브에이전트 지침 Change1: 작성 가능 날짜 범위 확장 (미래 허용)

## 사용자 결정 (승인됨)
기존: 오늘 포함 최근 7일만 작성 가능, 미래 불가.
변경: **과거 7일 + 오늘 + 미래 7일 = 총 15일(오늘 기준 -7일 ~ +7일)** 작성 가능. 기존 기록은 그대로 유지·표시. 범위 밖 날짜는 작성 불가(기존 보관 기록은 상세 보기만 가능, 삭제는 가능).

## 수정 범위 (이 파일들만 수정)
- `daily-observe/js/storage.js`
- `daily-observe/js/today.js`
- `daily-observe/js/history.js`
- `daily-observe/js/detail.js`
- `daily-observe/css/history.css` (미래 날짜 배지 등 필요 시)
- `daily-observe/spec.md` (변경 내용 반영: 1·2·3항, 8항 2·3·4번 결정, 7항 체크리스트에 미래 날짜 항목 추가)
- 그 외(index.html, app.js, common.css, today.css, detail.css, agent-*.md)는 수정 금지. 꼭 필요하면 수정하지 말고 보고.

## 먼저 읽을 것
`spec.md`, `agent-wa.md`(계약), 그리고 현재 `js/storage.js`, `js/today.js`, `js/history.js`, `js/detail.js`.

## 구현 요구
### storage.js
- 신규 `DailyStore.windowDays()`: 오늘 기준 -7일 ~ +7일 총 15개 날짜 문자열을 **최신(미래)순 내림차순**으로 반환. 로컬 시간대 기준, 월/연 경계·DST 안전하게 계산.
- `isEditable(date)`: `windowDays()`에 포함되면 true (미래도 7일 이내면 true).
- `last7Days()`는 하위호환으로 유지하되(기존 의미 그대로) 화면들은 `windowDays()`를 사용.
- `recordedCount()`: `windowDays()` 범위 기준으로 기록 있는 날 수(0~15). 신규 `DailyStore.windowSize()` 또는 상수로 15 제공.
- 신규 `DailyStore.isFuture(date)`: 오늘보다 뒤 날짜면 true.
- `save()`는 기존대로 범위 검사 안 함(호출 화면에서 `isEditable` 확인).

### today.js
- 날짜 입력 `min`=오늘-7일, `max`=오늘+7일. `params.query.date`가 `isEditable`이면 그 날짜 사용, 아니면 오늘.
- 진행 표시를 "N/15일 기록"(막대는 15칸 또는 간결한 형태)으로 변경.
- 미래 날짜 선택 시 "미래 날짜의 기록입니다" 같은 짧은 안내 배지 표시(저장은 허용).
- 범위 밖 날짜 안내 문구를 "오늘 기준 앞뒤 7일까지 작성할 수 있습니다."로 변경.
- 리뷰 지적사항(경미): `query.date`가 범위 밖이어서 오늘로 대체되면 안내 문구를 짧게 표시하고 `App.go('#/today')`로 주소를 정리.

### history.js / history.css
- `windowDays()` 15개를 내림차순 카드로 표시(미래일은 "예정" 배지, 오늘은 "오늘" 배지). 상단 요약은 "N/15일 기록".
- 렌더 후 오늘 카드가 보이도록 `scrollIntoView({block:'center'})` (오류 나지 않게 존재 확인).
- 미기록 카드는 기존처럼 `#/today?date=` 이동. 문구는 미래일이면 "미리 기록하기", 그 외 "기록하러 가기".
- 범위 밖 보관 기록은 목록에 표시하지 않음(기존 결정 유지).

### detail.js
- 수정 버튼 활성 조건은 `isEditable` 그대로. 비활성 사유 문구를 "오늘 기준 앞뒤 7일 기록만 수정할 수 있습니다."로 변경. 미래 날짜 기록이면 "예정" 배지 표시.

## 공통 원칙
- 사용자 입력은 `textContent`/`DailyUI.el`만 사용, `innerHTML` 삽입 금지. 외부 라이브러리·ES module 금지(`file://` 호환).
- 이 PC에 node/python이 없다. 실행 검증은 Review가 하므로, 코드 검토와 경계 사례(월말·연말·자정 직전) 논리 점검을 꼼꼼히 하고 결과를 보고.
