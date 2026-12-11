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

    root.appendChild(el('p', { class: 'history-summary', role: 'status', text: count + '/' + DailyStore.windowSize() + '일 기록' }));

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
