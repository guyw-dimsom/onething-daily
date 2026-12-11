# 서브에이전트 지침 WE: 내보내기 모듈

## 수정 범위 (이 파일들만 생성·수정)
- `daily-observe/js/export.js` (신규)
- `daily-observe/index.html` (① `history.js` 앞에 `<script src="js/export.js"></script>` 한 줄 추가 ② 하단 `storage-notice` 안내에 "다운로드로 백업할 수 있습니다" 취지 반영 — spec 6항 WE 참조)
- 그 외 파일 수정 금지(특히 storage.js, history.js, history.css — WF 담당). 문제 발견 시 수정하지 말고 보고.

## 승인된 결정 (spec 8항 9~14번 권장안 전부)
csv 제외 / txt는 UTF-8 BOM 포함, json은 BOM 없음 / 범위는 오늘 포함 지난 7일(오늘-6일~오늘, 미래 제외) / 버튼은 화면 B 상단 한 곳 / json 가져오기 제외 / 안내문은 spec 9.1 문구 그대로.

## 먼저 읽을 것
`daily-observe/spec.md`의 5항(`export.js` 계약), 6항(WE), 9항 전체(9.1~9.7), 현재 `js/storage.js`, `index.html`.

## 구현 요구
- `window.DailyExport = { rangeDays(), hasAny(all, days), buildText(all, days, now), buildJson(all, days, now), fileName(days, ext), download(fileName, mime, content) }` — spec 5항 시그니처와 9항 출력 형식(9.4 txt 예시, 9.5 json 구조, 9.3 파일명)을 **그대로** 따른다.
- `rangeDays()`: `DailyStore.last7Days()`를 오래된 날→오늘 순으로 뒤집어 반환(오늘-6일~오늘). 미래 제외.
- 생성 함수는 DOM·localStorage에 의존하지 않는 순수 함수(인자로 받은 `all`만 사용). 값이 객체가 아니거나 필드가 문자열이 아니어도 예외 없이 처리. 기록 없는 날은 "(기록 없음)", 빈 답변은 spec 9.4 규칙대로.
- txt 줄바꿈은 답변 내 개행을 보존, 파일은 `﻿` BOM + UTF-8, json은 BOM 없음, `JSON.stringify(..., null, 2)`.
- `download()`: `Blob` + `URL.createObjectURL` + 임시 `<a download>` 클릭 후 `URL.revokeObjectURL`(지연 해제). 성공 true, 예외·미지원 시 false. 외부 요청·라이브러리·ES module 금지. file:// 호환.
- 사용자 입력은 문자열 그대로 파일에 쓴다(HTML 삽입 없음).

## 완료 기준
- 이 PC에는 node/python이 없다. 코드 검토와 경계 사례(빈 저장소, 손상 값, 특수문자, 개행, 월 경계) 논리 점검을 하고, 가능하면 브라우저 콘솔(javascript_tool, 로컬 서버 필요 시 `.claude/launch.json`의 `daily-observe` 항목을 preview_start로 사용)로 생성 결과를 확인. 확인 못 한 부분은 솔직히 표기.
- 끝나면 구현 내용, 계약과 다른 점, 검증 결과를 짧게 보고.
