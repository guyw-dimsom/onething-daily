# 서브에이전트 지침 WJ: 이미지(PNG) 생성 모듈

## 승인된 결정
spec.md 8항 22~28번 권장안 전부 승인: PDF 제외(PNG만), 한 장 최대 4일·높이 12000px로 분할, 폭 1080px·배율 1배, 앱과 같은 디자인 톤, 주간 리플렉션은 이미지에서 제외, 여러 장은 순차 다운로드(차단 시 안내), 안내 문구는 spec 9.8.2·9.8.7 확정(iOS "길게 눌러 사진에 저장" 병기는 후속).

## 수정 범위 (이 파일만 생성)
- `daily-observe/js/export-image.js` (신규)
- 그 외 파일 수정 금지(특히 `export.js`·`storage.js`·`history.js`·`index.html` — WK 담당 또는 불변). 문제 발견 시 수정하지 말고 보고.

## 먼저 읽을 것
`spec.md` 5항 `export-image.js` 계약, 9.1~9.7(범위·형식), **9.8 전체**(9.8.1~9.8.9), 현재 `js/export.js`(`rangeDays`·`hasAny`·`fileName` 재사용), `js/storage.js`(`hasContent`, `formatKorean` 등).

## 구현 요구
- `window.DailyExportImage = { isSupported(), paginate(all, days, opts), render(all, days, now, opts) → Promise<Blob[]>, fileNames(days, count), save(blobs, names) → Promise<boolean> }` — spec 5항 시그니처와 9.8 명세를 **그대로** 따른다.
- `opts` 기본값 `{ width:1080, scale:1, maxPageHeight:12000, maxDaysPerPage:4 }`.
- 레이아웃(9.8.3): 베이지 `#F5EFE3` 배경, 바깥 여백 좌우 56·상하 64, 카드 간격 32, 헤더(제목 56px 굵게 네이비, 기간+"N일 기록" 30px, 여러 장이면 "n/N", 골드 4px 구분선), 날짜 카드(흰색·반경 24·여백 40·좌측 골드 8px·테두리 `#E4DAC6` 2px, 날짜 40px 굵게, 점수 배지, 질문 라벨 30px 굵게, 답변 34px·줄 높이 약 54px, 질문 간 28px, Q4는 "N점", 빈 답변 "(답변 없음)", 기록 없는 날은 "기록 없음" 최소 카드), 푸터 `window.FOOTER_TEXT` 28px 가운데.
- 줄바꿈(9.8.4): `measureText` 기준, 카드 내부 폭 약 880px, `\r\n`→`\n`, 빈 줄도 한 줄, 한글 글자 단위·영문 단어 공백 우선·긴 단어 강제 분리, `Array.from`으로 유니코드 문자 단위 처리(서로게이트 쌍 분리 금지). 측정 패스로 높이를 모두 확정한 뒤 그리기.
- 분할(9.8.5): 카드는 쪼개지 않고 한 페이지 최대 4개·높이 12000px, 단일 카드가 넘으면 질문 단위→줄 단위 분할, "(이어짐)" 표기, 2장 이상이면 모든 페이지에 "n/N".
- 생성·저장(9.8.6): `<canvas>` → `toBlob('image/png')`(미지원 시 `toDataURL` 변환), `fillText`만 사용, `document.fonts.ready` 대기(없으면 즉시), 사용한 canvas는 `width=0`으로 해제. `save`는 Blob URL + `<a download>` 클릭 후 즉시(또는 지연) `revokeObjectURL`, 여러 장은 순차·장 사이 약 300ms. 성공 true, 실패 false.
- `fileNames(days, count)`: `DailyExport.fileName(days, 'png')` 기준(`daily-observe_시작일_종료일.png`), 2장 이상이면 확장자 앞에 `_1`, `_2`.
- `isSupported()`: canvas 2d 컨텍스트·Blob·`URL.createObjectURL` 존재 여부.
- 사용자 데이터는 `fillText`로만 그린다(HTML 삽입 없음). 외부 이미지·폰트·네트워크 요청 금지. ES module·외부 라이브러리 금지(file:// 호환). `DailyExport`·`QUESTIONS`·`FOOTER_TEXT`가 없으면 방어적으로 기본값/오류 처리.

## 완료 기준
- 이 PC에는 node/python이 없다. `.claude/launch.json`의 `daily-observe`(8100)를 `preview_start`로 띄워 콘솔(javascript_tool)에서 검증: 샘플 데이터로 `render` → Blob 수·크기, PNG 시그니처(89 50 4E 47), 높이 상한, 긴 답변·이모지·특수문자·여러 줄, 기록 없는 날, 5~7일 기록으로 분할(페이지 수·"n/N"), 빈 기록. 가능하면 결과 PNG를 화면에 띄워(`Image`) 스크린샷으로 한글 깨짐·레이아웃을 눈으로 확인. 끝나면 서버 중지, 테스트 데이터 정리.
- 끝나면 구현 내용, 계약과 다른 점, 검증 결과(확인 못 한 것 포함)를 짧게 보고.
