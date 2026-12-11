# 서브에이전트 지침 Fix1: 리플렉션 배너 재노출 버그 수정

## 수정 범위 (이 파일만 수정)
- `daily-observe/js/storage.js` (`reflectionStatus()`의 `saved` 계산, 약 197행 부근)
- `daily-observe/spec.md` (3항 리플렉션 API 설명에 `savedCycleStart` 필드와 `saved` 의미 보정 한 줄 추가)
- 그 외 파일 수정 금지.

## 버그 (review.md 4차 리뷰, 주요 1건)
리플렉션을 저장한 뒤, 대상 7일보다 **이른 날짜(-7일)에 새 기록을 추가**하면 `cycleStart`가 바뀌어 `saved`가 false가 된다. 이미 완료한 리플렉션인데 화면 A·B에 배너가 다시 뜬다(화면 D는 저장본을 정상 표시해 어긋남).

## 수정 방향
- `saved`는 "현재 계산된 cycleStart의 저장본 존재"가 아니라 **"이미 저장된 리플렉션 주기가 하나라도 있는가"**(`savedCycleStart`가 null이 아님)로 계산한다. 첫 주기만 구현하는 결정(8항 16번)과 일치.
- `savedCycleStart`가 있을 때 `cycleStart`/`days`가 그쪽 스냅샷 기준과 충돌하지 않는지 점검(화면 D는 `savedCycleStart` 우선 사용 — reflection.js는 수정하지 말고, 영향이 있으면 보고만).
- 기존 동작(7일 미만 `ready` false, 예정일 제외, 손상 JSON 처리, 저장·삭제 API 시그니처)은 변경 금지. 리플렉션을 삭제(`removeReflection`)하면 `saved`가 다시 false가 되어야 한다.

## 검증
`.claude/launch.json`의 `daily-observe`(8100)를 `preview_start`로 띄워 콘솔에서 재현·수정 확인: (1) 7일 기록 → 리플렉션 저장 → -7일 날짜 기록 추가 → `reflectionStatus().saved === true`, `ReflectionBanner.create() === null` (2) 리플렉션 삭제 후 `saved === false`, 배너 다시 생성 (3) 기록 0·6·7일 기본 동작 회귀. 끝나면 서버 중지, 테스트 데이터(localStorage·sessionStorage) 정리, 결과를 짧게 보고.
