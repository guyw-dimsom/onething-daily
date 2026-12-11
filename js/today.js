/* Daily Observe - 화면 A: 오늘의 기록 (#/today) */
(function () {
  'use strict';

  window.Screens = window.Screens || {};

  var el = window.DailyUI.el;
  var Store = window.DailyStore;

  var RANGE_MSG = '오늘 기준 앞뒤 7일까지 작성할 수 있습니다.';
  var pendingNotice = ''; // 범위 밖 date로 진입해 주소를 정리한 뒤 한 번 보여줄 안내

  function render(container, params) {
    var query = (params && params.query) || {};
    if (query.date && !Store.isEditable(query.date)) {
      // 범위 밖 날짜: 안내를 남기고 주소를 #/today 로 정리(재렌더 시 안내 표시)
      pendingNotice = RANGE_MSG;
      window.App.go('#/today');
      return;
    }
    var initialNotice = pendingNotice;
    pendingNotice = '';
    var date = query.date ? query.date : Store.today();
    var days = Store.windowDays();
    var total = Store.windowSize();
    var minDate = days[days.length - 1];
    var maxDate = days[0];

    var existing = Store.get(date);
    var values = { q1: '', q2: '', q3: '', q4: null, q5: '' };
    if (existing) {
      ['q1', 'q2', 'q3', 'q5'].forEach(function (k) {
        if (typeof existing[k] === 'string') values[k] = existing[k];
      });
      var s = existing.q4;
      if (typeof s === 'number' && Math.floor(s) === s && s >= 1 && s <= 10) values.q4 = s;
    }

    var fields = {};      // q1.. -> textarea
    var scoreBtns = [];   // 1~10 버튼
    var score = values.q4;
    var isExisting = !!existing;
    var baseline = '';

    /* ---------- 상태 헬퍼 ---------- */
    function snapshot() {
      return JSON.stringify([
        fields.q1.value, fields.q2.value, fields.q3.value, score, fields.q5.value
      ]);
    }
    function isDirty() { return snapshot() !== baseline; }

    function collect() {
      return {
        q1: fields.q1.value,
        q2: fields.q2.value,
        q3: fields.q3.value,
        q4: score,
        q5: fields.q5.value
      };
    }

    /* ---------- 상단 영역 ---------- */
    var editBadge = el('span', { class: 'today-edit-badge', text: '수정 중' });
    var progressText = el('span', { class: 'today-progress-text' });
    var progressBar = el('span', { class: 'today-progress-bar', 'aria-hidden': 'true' });

    function updateProgress() {
      var n = Store.recordedCount();
      progressText.textContent = n + '/' + total + '일 기록';
      progressBar.textContent = '';
      for (var i = 0; i < total; i++) {
        progressBar.appendChild(el('span', { class: 'today-progress-seg' + (i < n ? ' is-done' : '') }));
      }
    }
    function updateBadge() { editBadge.hidden = !isExisting; }

    var dateInput = el('input', {
      type: 'date',
      id: 'today-date',
      class: 'today-date-input',
      value: date,
      min: minDate,
      max: maxDate
    });
    dateInput.value = date;

    dateInput.addEventListener('change', function () {
      var v = dateInput.value;
      if (!v || !Store.isEditable(v)) {
        dateInput.value = date; // 범위 밖/빈 값은 되돌림
        showMessage('error', RANGE_MSG);
        return;
      }
      if (v === date) return;
      if (isDirty() && !window.confirm('저장하지 않은 내용이 있습니다. 날짜를 바꾸면 입력한 내용이 사라집니다. 계속할까요?')) {
        dateInput.value = date;
        return;
      }
      window.App.go('#/today?date=' + encodeURIComponent(v));
    });

    var header = el('section', { class: 'today-head card', 'aria-label': '기록 날짜와 진행 상황' }, [
      el('div', { class: 'today-date-row' }, [
        el('div', { class: 'today-date-text' }, [
          el('p', { class: 'today-date-label', text: date === Store.today() ? '오늘의 기록' : (Store.isFuture(date) ? '미리 쓰는 기록' : '지난 날의 기록') }),
          el('p', { class: 'today-date-korean', text: Store.formatKorean(date) }),
          editBadge,
          Store.isFuture(date) ? el('span', { class: 'today-edit-badge', text: '미래 날짜의 기록입니다' }) : null
        ]),
        el('div', { class: 'today-date-pick' }, [
          el('label', { class: 'today-date-pick-label', for: 'today-date', text: '날짜 변경' }),
          dateInput
        ])
      ]),
      el('div', { class: 'today-progress', role: 'group', 'aria-label': '앞뒤 7일 기록 진행' }, [
        progressText,
        progressBar
      ])
    ]);

    /* ---------- 메시지 ---------- */
    var statusBox = el('div', { class: 'today-message', role: 'status', 'aria-live': 'polite' });
    var errorBox = el('div', { class: 'today-message is-error', role: 'alert' });

    function showMessage(kind, text) {
      statusBox.textContent = '';
      errorBox.textContent = '';
      statusBox.className = 'today-message';
      errorBox.className = 'today-message is-error';
      if (kind === 'ok') {
        statusBox.textContent = text;
        statusBox.className = 'today-message is-ok is-visible';
      } else if (kind === 'error') {
        errorBox.textContent = text;
        errorBox.className = 'today-message is-error is-visible';
      }
    }
    function clearMessage() { showMessage('none', ''); }

    /* ---------- 질문 카드 ---------- */
    function onInput() { clearMessage(); }

    function buildText(q) {
      var id = 'today-' + q.id;
      var ta = el('textarea', {
        id: id,
        class: 'today-textarea',
        rows: 4
      });
      ta.value = values[q.id];
      ta.addEventListener('input', onInput);
      fields[q.id] = ta;
      return ta;
    }

    function setScore(n, focus) {
      score = n;
      scoreBtns.forEach(function (b, i) {
        var on = (i + 1) === score;
        b.setAttribute('aria-checked', on ? 'true' : 'false');
        b.classList.toggle('is-selected', on);
      });
      syncTabStops();
      if (focus && score) scoreBtns[score - 1].focus();
    }

    // roving tabindex: 선택된 버튼(없으면 첫 버튼)만 탭 정지
    function syncTabStops(focusIdx) {
      var stop = score ? score - 1 : 0;
      if (typeof focusIdx === 'number') stop = focusIdx;
      scoreBtns.forEach(function (b, i) { b.tabIndex = i === stop ? 0 : -1; });
    }

    function buildScore(q) {
      var labelId = 'today-' + q.id + '-label';
      var group = el('div', {
        class: 'today-score',
        role: 'radiogroup',
        'aria-labelledby': labelId
      });
      for (var n = 1; n <= 10; n++) {
        (function (num) {
          var btn = el('button', {
            type: 'button',
            class: 'today-score-btn',
            role: 'radio',
            'aria-checked': 'false',
            'aria-label': num + '점',
            text: String(num)
          });
          btn.addEventListener('click', function () {
            clearMessage();
            setScore(score === num ? null : num, false); // 재클릭 시 해제
          });
          btn.addEventListener('keydown', function (e) {
            var idx = -1;
            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') idx = (num % 10);
            else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') idx = (num + 8) % 10;
            else if (e.key === 'Home') idx = 0;
            else if (e.key === 'End') idx = 9;
            else return;
            e.preventDefault();
            clearMessage();
            setScore(idx + 1, true);
          });
          scoreBtns.push(btn);
          group.appendChild(btn);
        })(n);
      }
      setScore(score, false);
      return group;
    }

    var cards = window.QUESTIONS.map(function (q) {
      var labelId = 'today-' + q.id + '-label';
      var labelNode;
      if (q.type === 'text') {
        labelNode = el('label', { class: 'today-q-label', id: labelId, for: 'today-' + q.id, text: q.label });
      } else {
        labelNode = el('p', { class: 'today-q-label', id: labelId, text: q.label });
      }
      var body = q.type === 'score' ? buildScore(q) : buildText(q);
      var extra = [];
      if (q.type === 'score') {
        extra.push(el('p', { class: 'today-hint', text: '같은 점수를 다시 누르면 선택이 해제됩니다.' }));
      }
      return el('section', { class: 'card today-q', 'data-q': q.id }, [
        el('div', { class: 'today-q-head' }, [
          el('span', { class: 'today-q-badge', id: 'today-' + q.id + '-no', 'aria-hidden': 'true', text: String(q.no) }),
          labelNode
        ]),
        body,
        extra
      ]);
    });

    /* ---------- 저장 ---------- */
    var saveBtn = el('button', { type: 'button', class: 'btn btn-primary today-save', text: '저장하기' });
    saveBtn.addEventListener('click', function () {
      var entry = collect();
      if (!Store.hasContent(entry)) {
        showMessage('error', '한 가지 이상 입력해 주세요.');
        return;
      }
      var ok = Store.save(date, entry);
      if (!ok) {
        showMessage('error', '저장하지 못했습니다. 브라우저의 저장 공간 설정을 확인한 뒤 다시 시도해 주세요.');
        return;
      }
      baseline = snapshot();
      isExisting = true;
      updateBadge();
      updateProgress();
      showMessage('ok', '저장되었습니다.');
      refreshBanner();
    });

    var form = el('form', { class: 'today-form', novalidate: true }, [
      cards,
      el('div', { class: 'today-actions' }, [saveBtn]),
      statusBox,
      errorBox
    ]);
    form.addEventListener('submit', function (e) { e.preventDefault(); });

    /* ---------- 리플렉션 배너 (없으면 생략) ---------- */
    var bannerSlot = el('div', { class: 'today-banner-slot' });
    function refreshBanner() {
      var node = null;
      try {
        if (window.ReflectionBanner && typeof window.ReflectionBanner.create === 'function') {
          node = window.ReflectionBanner.create();
        }
      } catch (e) { node = null; }
      bannerSlot.textContent = '';
      if (node && node.nodeType === 1) bannerSlot.appendChild(node);
    }

    /* ---------- 조립 ---------- */
    container.appendChild(el('div', { class: 'today' }, [bannerSlot, header, form]));
    refreshBanner();
    baseline = snapshot();
    updateBadge();
    updateProgress();
    if (initialNotice) showMessage('error', initialNotice);
  }

  window.Screens.today = { render: render };
})();
