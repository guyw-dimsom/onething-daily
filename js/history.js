/* Daily Observe - 화면 B: 7일 기록 목록 */
(function () {
  'use strict';

  window.Screens = window.Screens || {};

  var el = function (tag, attrs, children) { return window.DailyUI.el(tag, attrs, children); };

  function validScore(v) {
    return typeof v === 'number' && isFinite(v) && Math.floor(v) === v && v >= 1 && v <= 10;
  }

  function previewText(entry) {
    var q1 = entry && typeof entry.q1 === 'string' ? entry.q1.replace(/\s+/g, ' ').trim() : '';
    return q1;
  }

  function scoreMeter(score) {
    var ok = validScore(score);
    var segs = [];
    for (var i = 1; i <= 10; i++) {
      segs.push(el('span', { class: 'history-seg' + (ok && i <= score ? ' is-on' : ''), 'aria-hidden': 'true' }));
    }
    return el('div', { class: 'history-score' }, [
      el('span', { class: 'history-score-num', text: ok ? score + '/10' : '-' }),
      el('span', { class: 'history-meter', 'aria-hidden': 'true' }, segs),
      el('span', { class: 'visually-hidden', text: ok ? '의미 점수 10점 만점에 ' + score + '점' : '의미 점수 없음' })
    ]);
  }

  function headNodes(date, isToday) {
    var head = [el('span', { class: 'history-date', text: DailyStore.formatKorean(date) })];
    if (isToday) head.push(el('span', { class: 'history-badge', text: '오늘' }));
    else if (DailyStore.isFuture(date)) head.push(el('span', { class: 'history-badge history-badge--future', text: '예정' }));
    return head;
  }

  function filledCard(date, entry, isToday) {
    var preview = previewText(entry);
    var head = headNodes(date, isToday);

    return el('a', {
      class: 'history-card history-card--filled' + (isToday ? ' is-today' : ''),
      href: '#/day/' + date
    }, [
      el('div', { class: 'history-card-head' }, head),
      scoreMeter(entry.q4),
      el('p', {
        class: 'history-preview' + (preview ? '' : ' is-empty'),
        text: preview || '질문 1 답변 없음'
      })
    ]);
  }

  function emptyCard(date, isToday) {
    var head = headNodes(date, isToday);
    var future = DailyStore.isFuture(date);

    return el('a', {
      class: 'history-card history-card--empty' + (isToday ? ' is-today' : ''),
      href: '#/today?date=' + date
    }, [
      el('div', { class: 'history-card-head' }, head),
      el('p', { class: 'history-none', text: '기록 없음' }),
      el('span', { class: 'history-go', text: future ? '미리 기록하기 ›' : '기록하러 가기 ›' })
    ]);
  }

  var NOTICE_TEXT = '최근 7일(오늘 포함) 기록을 내 기기에 파일로 저장합니다. 파일은 어디에도 업로드·전송되지 않습니다. 예정일 기록은 포함되지 않습니다.';
  var NO_DATA_TEXT = '내려받을 기록이 없습니다';
  var FAIL_TEXT = '다운로드에 실패했습니다. 브라우저의 다운로드 차단 여부와 설정을 확인해 주세요.';

  // 다운로드 영역 (window.DailyExport 가 없으면 null → 영역 전체 생략)
  function downloadSection(initialHasAny) {
    var ex = window.DailyExport;
    if (!ex || typeof ex.download !== 'function') return null;

    var statusEl = el('p', { class: 'history-dl-msg', role: 'status' });
    var alertEl = el('p', { class: 'history-dl-msg history-dl-msg--error', role: 'alert' });
    var btns = [];

    function setMsg(kind, text) {
      statusEl.textContent = kind === 'status' ? text : '';
      alertEl.textContent = kind === 'alert' ? text : '';
    }

    function run(ext, mime, builder) {
      try {
        // 클릭 시점에 최신 데이터로 재계산 (렌더 시점 캐시 금지)
        var days = ex.rangeDays();
        var all = DailyStore.getAll();
        if (!ex.hasAny(all, days)) {
          setMsg('alert', NO_DATA_TEXT);
          return;
        }
        var name = ex.fileName(days, ext);
        var content = builder(all, days, new Date());
        var ok = ex.download(name, mime, content);
        if (ok) setMsg('status', '파일을 내려받았습니다 (' + name + ')');
        else setMsg('alert', FAIL_TEXT);
      } catch (e) {
        setMsg('alert', FAIL_TEXT);
      }
    }

    btns.push(el('button', {
      type: 'button',
      class: 'btn btn-ghost history-dl-btn',
      disabled: !initialHasAny,
      text: '텍스트(.txt)로 받기',
      onclick: function () { run('txt', 'text/plain;charset=utf-8', ex.buildText); }
    }));
    btns.push(el('button', {
      type: 'button',
      class: 'btn btn-ghost history-dl-btn',
      disabled: !initialHasAny,
      text: 'JSON(.json)으로 받기',
      onclick: function () { run('json', 'application/json;charset=utf-8', ex.buildJson); }
    }));

    return el('div', { class: 'history-download' }, [
      el('p', { class: 'history-dl-notice', text: NOTICE_TEXT }),
      el('div', { class: 'history-dl-actions' }, btns),
      initialHasAny ? null : el('p', { class: 'history-dl-empty', text: NO_DATA_TEXT }),
      statusEl,
      alertEl
    ]);
  }

  function render(container) {
    var days = DailyStore.windowDays();
    var all = DailyStore.getAll();
    var todayStr = DailyStore.today();

    var items = days.map(function (d) {
      var entry = Object.prototype.hasOwnProperty.call(all, d) ? all[d] : null;
      return { date: d, entry: entry, filled: DailyStore.hasContent(entry) };
    });
    var count = items.filter(function (it) { return it.filled; }).length;

    var root = el('section', { class: 'history', 'aria-label': '앞뒤 7일 기록' });

    // 리플렉션 배너: 최상단 (ReflectionBanner 가 없거나 오류면 생략)
    try {
      if (window.ReflectionBanner && typeof window.ReflectionBanner.create === 'function') {
        var banner = window.ReflectionBanner.create();
        if (banner && banner.nodeType === 1) root.appendChild(banner);
      }
    } catch (e) { /* 배너 오류는 화면에 영향 없음 */ }

    root.appendChild(el('p', { class: 'history-summary', role: 'status', text: count + '/' + DailyStore.windowSize() + '일 기록' }));

    var hasAny = false;
    try {
      hasAny = !!(window.DailyExport && window.DailyExport.hasAny(all, window.DailyExport.rangeDays()));
    } catch (e) { hasAny = false; }
    var dl = null;
    try { dl = downloadSection(hasAny); } catch (e) { dl = null; }
    if (dl) root.appendChild(dl);

    if (count === 0) {
      root.appendChild(el('div', { class: 'history-intro' }, [
        el('p', { class: 'history-intro-text', text: '아직 앞뒤 7일 동안 남긴 기록이 없습니다. 오늘 하루를 5분만 관찰해 보세요.' }),
        el('a', { class: 'btn btn-primary history-intro-btn', href: '#/today', text: '오늘 기록하기' })
      ]));
    }

    var list = el('ul', { class: 'history-list' });
    var todayItem = null;
    items.forEach(function (it) {
      var isToday = it.date === todayStr;
      var card = it.filled ? filledCard(it.date, it.entry, isToday) : emptyCard(it.date, isToday);
      var li = el('li', { class: 'history-item' }, card);
      if (isToday) todayItem = li;
      list.appendChild(li);
    });
    root.appendChild(list);

    container.appendChild(root);

    // 오늘 카드가 보이도록 스크롤 (렌더 후, 미지원/오류 시 무시)
    // app.js 가 렌더 직후 scrollTo(0,0)을 호출하므로 다음 틱으로 미룬다
    if (todayItem && typeof todayItem.scrollIntoView === 'function') {
      window.setTimeout(function () {
        if (!todayItem.isConnected) return; // 이미 다른 화면으로 이동한 경우
        try { todayItem.scrollIntoView({ block: 'center' }); } catch (e) { /* 무시 */ }
      }, 0);
    }
  }

  window.Screens.history = { render: render };
})();
