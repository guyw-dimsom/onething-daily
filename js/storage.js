/* Daily Observe - 저장소/날짜 유틸 (전역 스크립트, ES module 아님) */
(function () {
  'use strict';

  var STORAGE_KEY = 'dailyObserve.v1';

  window.QUESTIONS = [
    { id: 'q1', no: 1, type: 'text',  label: '오늘 가장 많은 시간과 에너지를 사용한 것은 무엇인가요?' },
    { id: 'q2', no: 2, type: 'text',  label: '오늘 가장 즐겁거나 몰입했던 순간은 언제인가요?' },
    { id: 'q3', no: 3, type: 'text',  label: '오늘 가장 나답다고 느꼈던 순간은 언제인가요?' },
    { id: 'q4', no: 4, type: 'score', label: '오늘 하루는 나에게 얼마나 의미 있었나요? (10점 만점)' },
    { id: 'q5', no: 5, type: 'text',  label: '그렇게 평가한 이유는 무엇인가요?' }
  ];

  window.FOOTER_TEXT = '잘 살아낸 하루인지 평가하기보다 나의 실제 모습을 관찰하는 데 집중합니다.';

  var WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function dateToStr(d) {
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function isPlainObject(v) {
    return v !== null && typeof v === 'object' && !Array.isArray(v);
  }

  function isValidDate(date) {
    if (typeof date !== 'string') return false;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
    if (!m) return false;
    var y = +m[1], mo = +m[2], d = +m[3];
    if (mo < 1 || mo > 12 || d < 1) return false;
    var dt = new Date(y, mo - 1, d);
    return dt.getFullYear() === y && dt.getMonth() === mo - 1 && dt.getDate() === d;
  }

  function today() {
    return dateToStr(new Date());
  }

  function last7Days() {
    var now = new Date();
    var list = [];
    for (var i = 0; i < 7; i++) {
      // 매번 로컬 연/월/일로 새로 생성 (DST·월 경계 안전)
      list.push(dateToStr(new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)));
    }
    return list;
  }

  var WINDOW_SPAN = 7; // 오늘 기준 앞뒤 일수
  var WINDOW_SIZE = WINDOW_SPAN * 2 + 1; // 15

  // 오늘 기준 +7일(미래) ~ -7일(과거), 내림차순(최신순) 15개
  function windowDays() {
    var now = new Date();
    var list = [];
    for (var i = WINDOW_SPAN; i >= -WINDOW_SPAN; i--) {
      // 매번 로컬 연/월/일로 새로 생성 (DST·월/연 경계 안전)
      list.push(dateToStr(new Date(now.getFullYear(), now.getMonth(), now.getDate() + i)));
    }
    return list;
  }

  function isEditable(date) {
    return isValidDate(date) && windowDays().indexOf(date) !== -1;
  }

  // 'YYYY-MM-DD' 문자열은 사전순 비교가 날짜순과 일치
  function isFuture(date) {
    return isValidDate(date) && date > today();
  }

  function formatKorean(date) {
    if (!isValidDate(date)) return '';
    var p = date.split('-');
    var dt = new Date(+p[0], +p[1] - 1, +p[2]);
    return p[0] + '년 ' + (+p[1]) + '월 ' + (+p[2]) + '일 (' + WEEKDAYS[dt.getDay()] + ')';
  }

  function hasContent(entry) {
    if (!isPlainObject(entry)) return false;
    var keys = ['q1', 'q2', 'q3', 'q5'];
    for (var i = 0; i < keys.length; i++) {
      var v = entry[keys[i]];
      if (typeof v === 'string' && v.trim() !== '') return true;
    }
    var s = entry.q4;
    return typeof s === 'number' && isFinite(s) && Math.floor(s) === s && s >= 1 && s <= 10;
  }

  function nowIso() {
    var d = new Date();
    var off = -d.getTimezoneOffset();
    var sign = off >= 0 ? '+' : '-';
    off = Math.abs(off);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' +
      pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()) +
      sign + pad(Math.floor(off / 60)) + ':' + pad(off % 60);
  }

  function readAll() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      var data = JSON.parse(raw);
      return isPlainObject(data) ? data : {};
    } catch (e) {
      return {};
    }
  }

  function writeAll(obj) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
      return true;
    } catch (e) {
      return false;
    }
  }

  function normalizeEntry(entry) {
    var e = isPlainObject(entry) ? entry : {};
    var out = {};
    ['q1', 'q2', 'q3'].forEach(function (k) { out[k] = typeof e[k] === 'string' ? e[k] : ''; });
    var s = e.q4;
    if (typeof s === 'string' && /^\d+$/.test(s.trim())) s = parseInt(s, 10);
    out.q4 = (typeof s === 'number' && Math.floor(s) === s && s >= 1 && s <= 10) ? s : null;
    out.q5 = typeof e.q5 === 'string' ? e.q5 : '';
    return out;
  }

  window.DailyStore = {
    getAll: function () { return readAll(); },

    get: function (date) {
      if (!isValidDate(date)) return null;
      var all = readAll();
      return Object.prototype.hasOwnProperty.call(all, date) && isPlainObject(all[date]) ? all[date] : null;
    },

    save: function (date, entry) {
      if (!isValidDate(date)) return false;
      var all = readAll();
      var e = normalizeEntry(entry);
      e.updatedAt = nowIso();
      all[date] = e;
      return writeAll(all);
    },

    remove: function (date) {
      if (!isValidDate(date)) return false;
      var all = readAll();
      if (!Object.prototype.hasOwnProperty.call(all, date)) return true;
      delete all[date];
      return writeAll(all);
    },

    today: today,
    last7Days: last7Days,
    windowDays: windowDays,
    windowSize: function () { return WINDOW_SIZE; },
    isFuture: isFuture,
    isEditable: isEditable,
    isValidDate: isValidDate,
    formatKorean: formatKorean,
    hasContent: hasContent,

    recordedCount: function () {
      var all = readAll();
      return windowDays().filter(function (d) { return hasContent(all[d]); }).length;
    }
  };

  /* 공통 UI 헬퍼 */
  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // el(tag, attrs, children)
  //  attrs: class/className, text(=textContent), on* 함수(이벤트), 불리언, 그 외 setAttribute
  //  children: Node | 문자열(텍스트 노드) | 배열
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === undefined || v === null || v === false) return;
        if (k === 'class' || k === 'className') node.className = v;
        else if (k === 'text') node.textContent = v;
        else if (k.indexOf('on') === 0 && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
        else if (v === true) node.setAttribute(k, '');
        else node.setAttribute(k, String(v));
      });
    }
    (function append(c) {
      if (c === undefined || c === null || c === false) return;
      if (Array.isArray(c)) { c.forEach(append); return; }
      node.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
    })(children);
    return node;
  }

  window.DailyUI = { el: el, escapeHtml: escapeHtml };
})();
