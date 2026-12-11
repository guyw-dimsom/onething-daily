/* Daily Observe - 화면 D: 주간 리플렉션 (#/reflection) + 배너 생성 함수 */
window.REFLECTION_QUESTIONS = [
  { id: 'r1', no: 1, label: '일주일 동안 가장 즐겁거나 나답다고 느꼈던 순간에는 어떤 공통점이 있었나요?' },
  { id: 'r2', no: 2, label: '일상에서 나의 강점이나 능력이 자연스럽게 발휘되었다고 느낀 순간은 언제였나요?' },
  { id: 'r3', no: 3, label: '내가 중요하게 생각하는 삶과 실제 살아가는 모습 사이에는 어떤 공통점과 차이가 있었나요?' }
];

window.REFLECTION_TEXT = {
  title: 'Weekly Reflection | 일주일 후 리플렉션',
  intro: '일주일간 기록한 Daily Observe를 처음부터 다시 읽어보세요.',
  closing: '반복되는 행동과 감정 속에서 나의 강점과 삶의 방향을 발견합니다.',
  source: '원씽고랩 | ONE THING GO LAB, 18쪽',
  bannerMessage: '일주일 기록을 마쳤어요. 리플렉션을 해보세요',
  bannerLink: '리플렉션 하기',
  bannerClose: '닫기',
  notReady: '일주일 기록을 마치면 리플렉션을 할 수 있어요'
};

(function () {
  'use strict';

  window.Screens = window.Screens || {};

  var DISMISS_KEY = 'dailyObserve.reflectionBannerDismissed';
  var el = function (tag, attrs, children) { return window.DailyUI.el(tag, attrs, children); };

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- 배너 ---------- */
  function isDismissed(cycleStart) {
    try {
      return window.sessionStorage.getItem(DISMISS_KEY) === cycleStart;
    } catch (e) {
      return false;
    }
  }

  function createBanner() {
    var status;
    try { status = DailyStore.reflectionStatus(); } catch (e) { return null; }
    if (!status || !status.ready || status.saved || !status.cycleStart) return null;
    if (isDismissed(status.cycleStart)) return null;

    var cycleStart = status.cycleStart;
    var banner = el('div', { class: 'reflect-banner', role: 'region', 'aria-label': '주간 리플렉션 안내' }, [
      el('p', { class: 'reflect-banner-msg', text: window.REFLECTION_TEXT.bannerMessage }),
      el('div', { class: 'reflect-banner-actions' }, [
        el('a', { class: 'btn btn-primary reflect-banner-link', href: '#/reflection', text: window.REFLECTION_TEXT.bannerLink }),
        el('button', {
          type: 'button',
          class: 'btn btn-ghost reflect-banner-close',
          onclick: function () {
            try { window.sessionStorage.setItem(DISMISS_KEY, cycleStart); } catch (e) { /* 현재 DOM에서만 제거 */ }
            if (banner.parentNode) banner.parentNode.removeChild(banner);
          }
        }, window.REFLECTION_TEXT.bannerClose)
      ])
    ]);
    return banner;
  }

  window.ReflectionBanner = { create: createBanner };

  /* ---------- 화면 D ---------- */
  function isScore(v) {
    return typeof v === 'number' && isFinite(v) && Math.floor(v) === v && v >= 1 && v <= 10;
  }

  function buildDayAnswers(entry) {
    var items = QUESTIONS.map(function (q) {
      var v = entry[q.id];
      var body;
      if (q.type === 'score') {
        body = isScore(v)
          ? el('p', { class: 'reflect-day-answer' }, [
              el('span', { class: 'reflect-day-score', text: String(v) }),
              el('span', { class: 'reflect-day-score-max', text: ' / 10' })
            ])
          : el('p', { class: 'reflect-day-answer reflect-empty', text: '(작성하지 않음)' });
      } else if (typeof v === 'string' && v.trim() !== '') {
        body = el('p', { class: 'reflect-day-answer', text: v });
      } else {
        body = el('p', { class: 'reflect-day-answer reflect-empty', text: '(작성하지 않음)' });
      }
      return el('li', { class: 'reflect-day-item' }, [
        el('p', { class: 'reflect-day-q' }, [
          el('span', { class: 'visually-hidden', text: '질문 ' + q.no + '. ' }),
          el('span', { 'aria-hidden': 'true', text: q.no + '. ' }),
          q.label
        ]),
        body
      ]);
    });
    return el('ol', { class: 'reflect-day-list' }, items);
  }

  function buildDayCard(date, savedMode) {
    var entry = DailyStore.get(date);
    var has = entry && DailyStore.hasContent(entry);
    var summaryChildren = [el('span', { class: 'reflect-day-date', text: DailyStore.formatKorean(date) })];
    var body;
    if (has) {
      if (isScore(entry.q4)) {
        summaryChildren.push(el('span', { class: 'reflect-day-badge', text: '의미 ' + entry.q4 + '점' }));
      }
      body = buildDayAnswers(entry);
    } else {
      var msg = savedMode ? '(삭제된 기록)' : '(기록 없음)';
      summaryChildren.push(el('span', { class: 'reflect-day-badge reflect-day-badge-empty', text: msg }));
      body = el('p', { class: 'reflect-empty', text: msg });
    }
    return el('details', { class: 'reflect-day' }, [
      el('summary', { class: 'reflect-day-summary' }, summaryChildren),
      el('div', { class: 'reflect-day-body' }, body)
    ]);
  }

  function renderNotReady(container, status) {
    var count = Math.min(status.count || 0, 7);
    container.appendChild(el('section', { class: 'reflect' }, [
      el('h2', { class: 'reflect-title', text: window.REFLECTION_TEXT.title }),
      el('div', { class: 'card reflect-progress' }, [
        el('p', { class: 'reflect-progress-num', text: count + '/7일' }),
        el('div', {
          class: 'reflect-progress-bar', role: 'progressbar',
          'aria-label': '기록 진행률', 'aria-valuemin': '0', 'aria-valuemax': '7', 'aria-valuenow': String(count)
        }, el('span', { class: 'reflect-progress-fill', style: 'width:' + Math.round(count / 7 * 100) + '%' })),
        el('p', { class: 'reflect-progress-msg', text: window.REFLECTION_TEXT.notReady })
      ])
    ]));
  }

  function render(container) {
    var status = DailyStore.reflectionStatus(); // 매 렌더 재계산
    var savedStart = status.savedCycleStart;
    var cycleStart = null;
    var days = null;
    var saved = null;

    if (savedStart) {
      saved = DailyStore.getReflection(savedStart);
      if (saved) { cycleStart = savedStart; days = saved.days; }
    }
    if (!cycleStart && status.ready) { cycleStart = status.cycleStart; days = status.days; }
    if (!cycleStart || !days) { renderNotReady(container, status); return; }

    var savedMode = !!saved;
    var T = window.REFLECTION_TEXT;

    // ② 대상 7일 카드
    var dayCards = days.slice().sort().map(function (d) { return buildDayCard(d, savedMode); });
    var allOpen = false;
    var toggleBtn = el('button', {
      type: 'button', class: 'btn btn-ghost reflect-toggle-all',
      onclick: function () {
        allOpen = !allOpen;
        dayCards.forEach(function (c) { c.open = allOpen; });
        toggleBtn.textContent = allOpen ? '모두 접기' : '모두 펼치기';
      }
    }, '모두 펼치기');

    // ③ 질문
    var textareas = {};
    var qCards = window.REFLECTION_QUESTIONS.map(function (q) {
      var id = 'reflect-' + q.id;
      var ta = el('textarea', {
        id: id, class: 'reflect-textarea', rows: '4', name: q.id
      });
      ta.value = saved && typeof saved[q.id] === 'string' ? saved[q.id] : '';
      textareas[q.id] = ta;
      return el('div', { class: 'card reflect-q' }, [
        el('label', { class: 'reflect-q-label', for: id }, [
          el('span', { class: 'reflect-q-no', text: 'QUESTION ' + pad2(q.no) }),
          el('span', { class: 'reflect-q-text', text: q.label })
        ]),
        ta
      ]);
    });

    // ④ 저장/삭제
    var statusEl = el('p', { class: 'reflect-msg reflect-msg-ok', role: 'status' });
    var alertEl = el('p', { class: 'reflect-msg reflect-msg-error', role: 'alert' });
    var curStart = savedMode ? cycleStart : null;
    var curDays = days;

    function setMsg(ok, text) {
      statusEl.textContent = ok ? text : '';
      alertEl.textContent = ok ? '' : text;
    }

    var delBtn = el('button', {
      type: 'button', class: 'btn btn-danger reflect-delete',
      onclick: function () {
        if (!curStart) return;
        var ok = window.confirm('저장한 리플렉션을 삭제할까요?\n삭제한 답변은 되돌릴 수 없습니다.');
        if (!ok) return;
        if (DailyStore.removeReflection(curStart)) {
          App.go('#/reflection');
        } else {
          setMsg(false, '리플렉션을 삭제하지 못했습니다. 잠시 후 다시 시도해 주세요.');
        }
      }
    }, '리플렉션 삭제');
    delBtn.hidden = !savedMode;

    var saveBtn = el('button', {
      type: 'button', class: 'btn btn-primary reflect-save',
      onclick: function () {
        var answers = {};
        var any = false;
        window.REFLECTION_QUESTIONS.forEach(function (q) {
          answers[q.id] = textareas[q.id].value;
          if (answers[q.id].trim() !== '') any = true;
        });
        if (!any) { setMsg(false, '질문에 하나 이상 답해 주세요.'); return; }

        var start = curStart, useDays = curDays;
        if (!start) {
          var st = DailyStore.reflectionStatus(); // 저장 시점 재계산
          if (!st.ready || !st.cycleStart) { setMsg(false, '저장하지 못했습니다. 기록이 7일 미만입니다.'); return; }
          start = st.cycleStart; useDays = st.days;
        }
        if (DailyStore.saveReflection(start, useDays, answers)) {
          curStart = start; curDays = useDays;
          delBtn.hidden = false;
          setMsg(true, '리플렉션을 저장했습니다.');
        } else {
          setMsg(false, '저장하지 못했습니다. 입력한 내용은 그대로 남아 있습니다. 잠시 후 다시 시도해 주세요.');
        }
      }
    }, '저장');

    container.appendChild(el('section', { class: 'reflect' }, [
      el('h2', { class: 'reflect-title', text: T.title }),
      el('p', { class: 'reflect-intro', text: T.intro }),
      el('div', { class: 'reflect-days-head' }, [
        el('h3', { class: 'reflect-section-title', text: '지난 7일 기록' }),
        toggleBtn
      ]),
      el('div', { class: 'reflect-days' }, dayCards),
      el('div', { class: 'reflect-questions' }, qCards),
      el('div', { class: 'reflect-actions' }, [saveBtn, delBtn]),
      statusEl,
      alertEl,
      el('div', { class: 'reflect-closing' }, [
        el('p', { class: 'reflect-closing-text', text: T.closing }),
        el('p', { class: 'reflect-source', text: T.source })
      ])
    ]));
  }

  window.Screens.reflection = { render: render };
})();
