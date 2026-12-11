# 서브에이전트 지침 WI: 화면 A·B에 리플렉션 배너 연결

## 수정 범위 (이 두 파일만 수정)
- `daily-observe/js/today.js`
- `daily-observe/js/history.js`
- 그 외 파일 수정 금지(reflection.js/css는 WH가 동시에 작성 중, storage.js·app.js·index.html은 WG가 완료). `.reflect-banner` 스타일은 WH의 reflection.css에 있으므로 today.css·history.css는 수정하지 않는다.

## 먼저 읽을 것
`spec.md` 5항(배너 계약), 10.4 배너, 현재 `js/today.js`, `js/history.js`.

## 계약
- `window.ReflectionBanner.create()` → 조건 충족 시 `HTMLElement`, 아니면 `null`. 닫기·sessionStorage 처리는 배너 내부가 담당. `window.ReflectionBanner`가 없으면 아무것도 하지 않음(방어, 오류 없음).

## 구현 요구
- 화면 B(`history.js`): 렌더 시 컨테이너 **최상단**(요약 줄·다운로드 영역보다 위)에 배너 삽입.
- 화면 A(`today.js`): 렌더 시 컨테이너 최상단에 배너 삽입. 저장 성공 직후 `ReflectionBanner.create()`를 다시 평가해 (a) 기존 배너가 있으면 교체/제거, (b) 방금 저장으로 7일이 채워져 새로 조건이 충족되면 삽입. 중복 삽입 금지(배너 컨테이너 한 곳을 두고 갱신).
- `create()` 호출은 try/catch로 감싸 예외가 화면 동작에 영향을 주지 않게 한다.
- 기존 동작(15일 목록, 다운로드 영역, 저장·날짜 변경 흐름, 접근성 role) 회귀 금지.
- 사용자 입력 출력 규칙 유지(`innerHTML` 삽입 금지).

## 완료 기준
- 코드 검토와 계약 대조. WH가 동시에 작업 중이므로 `ReflectionBanner`가 아직 없을 수 있다. 없는 상태에서도 두 화면이 정상 동작하는지(방어 경로) 확인하고, 가능하면 `.claude/launch.json`의 `daily-observe`(8100)로 화면 확인. 확인 못 한 부분은 솔직히 표기. 끝나면 서버 중지.
- 끝나면 구현 내용과 검증 결과를 짧게 보고.
