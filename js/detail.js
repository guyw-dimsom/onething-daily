/* Daily Observe - 화면 C: 기록 상세 (#/day/YYYY-MM-DD) */
(function () {
  'use strict';

  window.Screens = window.Screens || {};

  var el = function (tag, attrs, children) { return window.DailyUI.el(tag, attrs, children); };

  function isScore(v) {
    return typeof v === 'number' && isFinite(v) && Math.floor(v) === v && v >= 1 && v <= 10;
  }

  function buildAnswer(q, entry) {
    var v = entry[q.id];
    if (q.type === 'score') {
      if (isScore(v)) {
        return el('p', { class: 'detail-answer detail-score' }, [
          el('span', { class: 'detail-score-num', text: String(v) }),
          el('span', { class: 'detail-score-max', text: ' / 10' })
        ]);
      }
      return el('p', { class: 'detail-answer detail-empty', text: '(작성하지 않음)' });
    }
    if (typeof v === 'string' && v.trim() !== '') {
      return el('p', { class: 'detail-answer', text: v });
    }
    return el('p', { class: 'detail-answer detail-empty', text: '(작성하지 않음)' });
  }

  function renderEmpty(container, date) {
    var actions = [
      el('button', {
        type: 'button', class: 'btn btn-ghost',
        onclick: function () { App.go('#/history'); }
      }, '목록으로')
    ];
    if (DailyStore.isEditable(date)) {
      actions.push(el('button', {
        type: 'button', class: 'btn btn-primary',
        onclick: function () { App.go('#/today?date=' + date); }
      }, '이 날짜 기록하기'));
    }
    container.appendChild(el('section', { class: 'detail' }, [
      el('div', { class: 'card detail-notfound', role: 'status' }, [
        el('p', { class: 'detail-date', text: DailyStore.formatKorean(date) }),
        el('p', { class: 'detail-notfound-msg', text: '해당 날짜의 기록이 없습니다.' })
      ]),
      el('div', { class: 'detail-actions' }, actions)
    ]));
  }

  function render(container, params) {
    var date = params && params.date;
    var entry = DailyStore.get(date);
    if (!entry) { renderEmpty(container, date); return; }

    var editable = DailyStore.isEditable(date);
    var errorEl = el('p', { class: 'detail-error', role: 'alert', hidden: true });

    var items = QUESTIONS.map(function (q) {
      return el('li', { class: 'card detail-item' }, [
        el('div', { class: 'detail-q' }, [
          el('span', { class: 'detail-badge', 'aria-hidden': 'true', text: String(q.no) }),
          el('h3', { class: 'detail-q-text' }, [
            el('span', { class: 'visually-hidden', text: '질문 ' + q.no + '. ' }),
            q.label
          ])
        ]),
        buildAnswer(q, entry)
      ]);
    });

    var editBtn = el('button', {
      type: 'button',
      class: 'btn btn-primary',
      disabled: !editable,
      'aria-describedby': editable ? null : 'detail-edit-note',
      onclick: function () { if (editable) App.go('#/today?date=' + date); }
    }, '수정');

    var delBtn = el('button', {
      type: 'button',
      class: 'btn btn-danger',
      onclick: function () {
        var ok = window.confirm(DailyStore.formatKorean(date) + ' 기록을 삭제할까요?\n삭제한 기록은 되돌릴 수 없습니다.');
        if (!ok) return;
        if (DailyStore.remove(date)) {
          App.go('#/history');
        } else {
          errorEl.textContent = '기록을 삭제하지 못했습니다. 잠시 후 다시 시도해 주세요.';
          errorEl.hidden = false;
        }
      }
    }, '삭제');

    var backBtn = el('button', {
      type: 'button',
      class: 'btn btn-ghost',
      onclick: function () { App.go('#/history'); }
    }, '목록으로');

    var children = [
      el('h2', { class: 'detail-date', text: DailyStore.formatKorean(date) }),
      DailyStore.isFuture(date) ? el('p', { class: 'detail-note', text: '예정' }) : null,
      el('ol', { class: 'detail-list' }, items),
      errorEl,
      el('div', { class: 'detail-actions' }, [editBtn, delBtn, backBtn])
    ];
    if (!editable) {
      children.push(el('p', {
        id: 'detail-edit-note', class: 'detail-note',
        text: '오늘 기준 앞뒤 7일 기록만 수정할 수 있습니다.'
      }));
    }

    container.appendChild(el('section', { class: 'detail' }, children));
  }

  window.Screens.detail = { render: render };
})();
