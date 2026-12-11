# 서브에이전트 지침 WA: 공통 기반 구현

## 승인된 결정 (spec.md 8항 권장안 전부 채택)
빈 답변은 최소 1개 항목 입력 시 저장 / 작성 가능 날짜는 오늘 포함 최근 7일, 미래 불가 / 최근 7일 롤링 / 7일 이후 기록도 보관, 목록은 최근 7일만 / 삭제는 확인창 후 제공 / 내보내기 제외(데이터 소실 안내 문구 표시) / 로컬 실행.

## 수정 범위 (이 파일들만 생성·수정)
- `daily-observe/index.html`
- `daily-observe/css/common.css`
- `daily-observe/js/storage.js`
- `daily-observe/js/app.js`
- 그 외 파일(today/history/detail의 css·js, spec.md 등)은 건드리지 않는다. 화면 파일은 다른 서브에이전트가 만든다.

## 반드시 지킬 것
- 먼저 `daily-observe/spec.md`를 읽는다 (디자인 가이드 4항, 파일 구조 5항 준수).
- 외부 라이브러리·ES module 금지. `file://` 더블클릭으로 동작해야 하므로 일반 `<script>` 태그만 사용.
- 한국어 UI, 모바일 우선.

## 인터페이스 계약 (다른 서브에이전트가 이 계약만 믿고 병렬 작업함 — 이름 변경 금지)

### js/storage.js — 전역 `window.DailyStore`, `window.QUESTIONS`
```js
window.QUESTIONS = [
  { id:'q1', no:1, type:'text',  label:'오늘 가장 많은 시간과 에너지를 사용한 것은 무엇인가요?' },
  { id:'q2', no:2, type:'text',  label:'오늘 가장 즐겁거나 몰입했던 순간은 언제인가요?' },
  { id:'q3', no:3, type:'text',  label:'오늘 가장 나답다고 느꼈던 순간은 언제인가요?' },
  { id:'q4', no:4, type:'score', label:'오늘 하루는 나에게 얼마나 의미 있었나요? (10점 만점)' },
  { id:'q5', no:5, type:'text',  label:'그렇게 평가한 이유는 무엇인가요?' }
];
window.FOOTER_TEXT = '잘 살아낸 하루인지 평가하기보다 나의 실제 모습을 관찰하는 데 집중합니다.';
window.DailyStore = {
  getAll(),            // 전체 객체 반환. 비어있거나 JSON 손상 시 {} (예외 던지지 않음)
  get(date),           // 'YYYY-MM-DD' -> entry | null
  save(date, entry),   // entry={q1,q2,q3,q4,q5}; updatedAt 자동 부여; 성공 true / 실패 false
  remove(date),        // 삭제
  today(),             // 로컬 시간대 기준 'YYYY-MM-DD'
  last7Days(),         // ['오늘', '어제', ... 6일 전] 날짜 문자열 배열 (최신순)
  isEditable(date),    // last7Days에 포함되면 true (미래·7일 초과는 false)
  isValidDate(date),   // 형식 및 실존 날짜 검사
  formatKorean(date),  // '2026년 12월 11일 (금)'
  hasContent(entry),   // q1·q2·q3·q5 중 공백 아닌 값이 1개 이상이거나 q4가 1~10 정수면 true
  recordedCount()      // 최근 7일 중 기록 있는 날 수 (0~7)
};
```
- localStorage 키 `dailyObserve.v1`, 구조는 spec.md 3항 그대로. localStorage 접근 실패(예외) 시에도 앱이 죽지 않게 try/catch.
- 공통 헬퍼 `window.DailyUI = { el(tag, attrs, children), escapeHtml(s) }` 도 storage.js 하단에 함께 제공(텍스트는 반드시 textContent로 렌더링하도록 `el` 구현).

### js/app.js — 라우터
- `window.Screens = window.Screens || {}` 를 app.js 맨 위에서 보장(화면 스크립트가 먼저 로드돼도 안전하게, index.html에서 화면 js보다 먼저 로드).
- 화면 모듈 계약: `window.Screens.today|history|detail = { render(container, params) }`. render는 container의 내용을 직접 채운다(호출 전 app.js가 container를 비움).
- 라우트: `#/today`(기본), `#/today?date=YYYY-MM-DD`, `#/history`, `#/day/YYYY-MM-DD`. 쿼리는 `params.query`(객체), 경로 변수는 `params.date`.
  - `today` -> params `{ query:{date?} }`, `history` -> `{}`, `detail` -> `{ date }`
- 잘못된 해시, 알 수 없는 경로, 형식이 잘못된 날짜 -> `#/today`로 이동. 화면 모듈이 미등록이면 컨테이너에 "화면을 불러올 수 없습니다" 안내.
- 탭 네비게이션(오늘 기록 / 7일 기록)과 현재 화면 강조(`aria-current`). 화면 C에서는 '7일 기록' 탭을 활성 표시.
- 화면 전환 시 해당 화면 css가 index.html에 이미 `<link>`로 포함되어 있어야 함(css/common.css, today.css, history.css, detail.css 모두 link; 파일이 아직 없어도 무방).
- `window.App = { go(hash) }` 제공: 화면 모듈이 이동할 때 사용.

### index.html
- `<main id="screen">` 컨테이너, 헤더(MISSION 02 | Daily Observe, 부제 '나의 하루 관찰하기', 골드 구분선), 탭, 하단 고정 문구(`FOOTER_TEXT`), 안내 문구("기록은 이 브라우저에만 저장되며, 브라우저 데이터를 삭제하면 사라질 수 있습니다.").
- 스크립트 로드 순서: storage.js -> app.js -> today.js -> history.js -> detail.js (화면 js 파일이 아직 없어도 태그는 미리 넣어 둔다).

### css/common.css
- spec.md 4항의 색상 변수를 `:root`에 정의(`--bg`, `--navy`, `--gold`, `--text`, `--card`), 공통 버튼 클래스 `.btn`, `.btn-primary`, `.btn-danger`, `.btn-ghost`, 카드 `.card`, 탭, 포커스 표시, 최대 폭 640px 중앙 정렬, `visually-hidden` 유틸.

## 완료 기준
- 화면 파일이 없어도 `index.html`을 file://로 열면 오류 없이 헤더·탭·안내가 보이고 "화면을 불러올 수 없습니다" 정도의 안내가 나온다.
- storage.js 함수들을 node 또는 간단한 검토로 확인(손상 JSON, 빈 저장소, 경계 날짜).
- 끝나면 구현한 계약(실제 시그니처 차이가 있으면 반드시 명시)을 짧게 보고.
