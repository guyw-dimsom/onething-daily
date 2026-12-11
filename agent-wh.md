# 서브에이전트 지침 WH: 화면 D 「주간 리플렉션」 + 배너 생성 함수

## 승인된 결정
spec.md 8항 15~21번 권장안 전부 승인(트리거 7일 이상, 첫 주기만, 다운로드 제외, 배너 sessionStorage 닫기, 접기/펼치기 기본 접힘+모두 펼치기, `days` 스냅샷 유지·삭제된 날 "(삭제된 기록)", 탭 항상 노출).

## 수정 범위 (이 두 파일만 생성)
- `daily-observe/css/reflection.css` (신규)
- `daily-observe/js/reflection.js` (신규)
- 그 외 파일 수정 금지(WG가 끝낸 storage.js·app.js·index.html 포함, today.js·history.js는 WI 담당). 문제 발견 시 수정하지 말고 보고.

## 먼저 읽을 것
`spec.md` 3항(리플렉션 API), 5항, 10항 전체, `agent-wg.md`의 storage API 설명, 실제 구현된 `js/storage.js`(`reflectionStatus`·`getReflection`·`saveReflection`·`removeReflection`·`savedCycleStart`), `js/app.js`, `css/common.css`, 기존 `js/detail.js`(읽기 전용 카드 렌더 참고).

## 구현 요구
- `window.REFLECTION_QUESTIONS`(id `r1~r3`, no 1~3, label은 spec 10.2 원문 그대로), `window.REFLECTION_TEXT`(제목·안내·마무리·출처·배너 문구) 상수는 reflection.js 최상단에 정의.
- `window.Screens.reflection = { render(container, params) }` (IIFE).
  - 상태 판단: `reflectionStatus()`로 매 렌더 재계산(캐시 금지). `savedCycleStart`가 있으면 그 주기의 저장된 `days` 스냅샷으로 화면 구성(7일 미만이어도 접근 가능). 없고 `ready`이면 `status.days` 사용. 둘 다 아니면 "N/7일" 진행률 + "일주일 기록을 마치면 리플렉션을 할 수 있어요" 안내만(오류·배너 없음).
  - ① 제목(Weekly Reflection | 일주일 후 리플렉션) + 안내문 ② 대상 7일 카드(날짜 오름차순, 읽기 전용, 날짜·의미 점수·질문 1~5 답변, 기본 접힘 `<details>` 또는 버튼+`aria-expanded`, 「모두 펼치기/접기」 제공, 기록 없음 → "(기록 없음)"·스냅샷에 있으나 현재 삭제된 날 → "(삭제된 기록)") ③ QUESTION 01~03 카드(좌측 세로 골드 라인, 라벨 "QUESTION 01", 질문 원문, `<textarea>` 16px 이상·터치 44px·label 연결) ④ 저장 버튼(모두 비어 있으면 안내만·저장 안 함), 저장 성공 `role="status"`, 실패 `role="alert"`("저장하지 못했습니다", 입력값 유지), 저장된 답변이 있으면 불러와 수정, 「리플렉션 삭제」(confirm 후 `removeReflection`, 이후 화면 재렌더) ⑤ 마무리 문구 + 출처 "원씽고랩 | ONE THING GO LAB, 18쪽".
  - 저장은 `DailyStore.saveReflection(cycleStart, days, {r1,r2,r3})`.
- `window.ReflectionBanner = { create() }`: `reflectionStatus()`가 `ready`이고 `saved`가 false이며 `sessionStorage`에 닫음 표시(`dailyObserve.reflectionBannerDismissed`, 값=cycleStart)가 없을 때만 배너 `HTMLElement` 반환, 아니면 null. 문구 "일주일 기록을 마쳤어요. 리플렉션을 해보세요", 「리플렉션 하기」(`<a href="#/reflection">`)·「닫기」(sessionStorage 기록 후 자기 자신 제거). sessionStorage 접근 예외는 try/catch(막히면 닫기는 현재 DOM에서만 제거). 클래스 `.reflect-banner` 등은 reflection.css에 정의(배너는 today/history 화면에 삽입되므로 공용 스타일).
- 사용자 입력 출력은 `textContent`/`DailyUI.el`/`.value`만, `innerHTML`로 사용자 값 삽입 금지.
- reflection.css: `.reflect-*` 접두사만 사용, 375px 가로 스크롤 없음, 기존 톤(4항 색상) 사용.

## 완료 기준
- 이 PC에는 node/python이 없다. `.claude/launch.json`의 `daily-observe`(8100)를 `preview_start`로 띄워 실제 확인 권장(WI와 동시 작업 중이라 today/history 쪽 통합은 확인하지 않아도 됨, 화면 D·배너 함수 단독 동작을 콘솔·화면으로 검증). 끝나면 서버 중지, 테스트 데이터 정리.
- 끝나면 구현 내용, 계약과 다른 점, 검증 결과를 짧게 보고.
