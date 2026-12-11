# 서브에이전트 지침 WK: 화면 B 이미지 버튼 연결

## 승인된 결정
spec.md 8항 22~28번 권장안 전부 승인(PNG만, 4일/12000px 분할, 순차 다운로드·차단 시 안내, 안내 문구 9.8.2·9.8.7).

## 수정 범위 (이 파일들만 수정)
- `daily-observe/js/history.js`
- `daily-observe/css/history.css`
- `daily-observe/index.html` (`export.js` 뒤·`history.js` 앞에 `<script src="js/export-image.js"></script>` 한 줄만 추가)
- 그 외 수정 금지(특히 `js/export-image.js`는 WJ가 동시에 작성 중). `export-image.js`가 아직 없어도 spec 5항·9.8의 API 계약만 믿고 작업한다.

## 먼저 읽을 것
`spec.md` 2항 화면 B, 5항 `export-image.js` 계약, 6항 WK, 9.8.2 UI·9.8.7 예외, 현재 `js/history.js`(기존 다운로드 영역·리플렉션 배너·15일 목록), `css/history.css`.

## 구현 요구
- 기존 다운로드 영역의 「텍스트(.txt)로 받기」「JSON(.json)으로 받기」 옆에 「이미지(PNG)로 받기」 버튼 추가(375px에서 줄바꿈, 터치 44px 이상, 공통 `.btn .btn-ghost` 재사용).
- 안내문 1줄 추가: "이미지는 휴대폰 사진첩에서 볼 수 있도록 PNG로 저장됩니다. 기록이 많으면 여러 장으로 나뉩니다." (기존 안내문 뒤 또는 별도 줄).
- 클릭 시: `days = DailyExport.rangeDays()`, `all = DailyStore.getAll()`(클릭 시점에 최신으로 재계산, 캐시 금지), 기록 없으면 기존 "내려받을 기록이 없습니다" 안내. 있으면 `DailyExportImage.render(all, days, new Date())` → `fileNames(days, blobs.length)` → `save(blobs, names)`.
  - 진행 중: 모든 다운로드 버튼 비활성(중복 클릭 방지) + `role="status"` "이미지를 만드는 중…"
  - 성공: `role="status"` "이미지 N장을 내려받았습니다 (파일명…)"
  - 실패(reject 또는 save false·예외): `role="alert"` "이미지를 만들지 못했습니다. 다른 브라우저에서 다시 시도해 주세요." 완료 후(성공·실패 모두) 버튼 복구.
- 여러 장 다운로드가 차단될 수 있음을 안내(9.8.7): 2장 이상이면 성공 안내 뒤에 "여러 파일 다운로드를 허용해야 모두 저장됩니다." 한 줄 병기.
- `window.DailyExportImage`가 없거나 `isSupported()`가 false면 이미지 버튼만 숨김(나머지 다운로드·화면 정상, 오류 없음).
- 기록이 없을 때는 이미지 버튼도 txt/json과 함께 비활성.
- 기존 동작(15일 목록, 배너, txt/json 다운로드, role 속성) 회귀 금지. 사용자 입력은 `textContent`/`DailyUI.el`만, `innerHTML` 삽입 금지.
- history.css: `.history-*` 접두사, 375px 가로 스크롤 없음.

## 완료 기준
- 코드 검토와 계약 대조. 가능하면 `.claude/launch.json`의 `daily-observe`(8100)로 화면 확인(WJ와 동시 작업 중이라 통합 동작은 확인하지 못해도 됨, 확인 못 한 부분은 솔직히 표기). 서버를 띄웠다면 중지.
- 끝나면 구현 내용과 검증 결과를 짧게 보고.
