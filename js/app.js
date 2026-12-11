/* Daily Observe - 해시 라우터 */
window.Screens = window.Screens || {};

(function () {
  'use strict';

  var DEFAULT_HASH = '#/today';
  var screenEl = null;

  function normalizeHash(h) {
    h = String(h || '');
    if (h.charAt(0) !== '#') h = '#' + (h.charAt(0) === '/' ? '' : '/') + h;
    return h;
  }

  function parseQuery(qs) {
    var q = {};
    if (!qs) return q;
    qs.split('&').forEach(function (pair) {
      if (!pair) return;
      var i = pair.indexOf('=');
      try {
        var k = decodeURIComponent(i < 0 ? pair : pair.slice(0, i));
        q[k] = i < 0 ? '' : decodeURIComponent(pair.slice(i + 1));
      } catch (e) { /* 잘못된 인코딩은 무시 */ }
    });
    return q;
  }

  // 반환: { name, params } 또는 null(잘못된 경로)
  function parseRoute(hash) {
    var raw = hash.replace(/^#/, '');
    var qi = raw.indexOf('?');
    var path = qi < 0 ? raw : raw.slice(0, qi);
    var query = parseQuery(qi < 0 ? '' : raw.slice(qi + 1));
    path = path.replace(/\/+$/, '');

    if (path === '' || path === '/today') {
      if (query.date !== undefined && !DailyStore.isValidDate(query.date)) return null;
      return { name: 'today', params: { query: query } };
    }
    if (path === '/history') return { name: 'history', params: {} };
    if (path === '/reflection') return { name: 'reflection', params: {} };
    var m = /^\/day\/([^/]+)$/.exec(path);
    if (m) {
      var date;
      try { date = decodeURIComponent(m[1]); } catch (e) { return null; }
      if (!DailyStore.isValidDate(date)) return null;
      return { name: 'detail', params: { date: date } };
    }
    return null;
  }

  function updateTabs(name) {
    // detail은 '7일 기록' 탭 활성
    var active = name === 'today' ? 'today' : (name === 'reflection' ? 'reflection' : 'history');
    var tabs = document.querySelectorAll('[data-tab]');
    for (var i = 0; i < tabs.length; i++) {
      if (tabs[i].getAttribute('data-tab') === active) tabs[i].setAttribute('aria-current', 'page');
      else tabs[i].removeAttribute('aria-current');
    }
  }

  function showError(msg) {
    screenEl.textContent = '';
    var p = document.createElement('p');
    p.className = 'screen-error';
    p.setAttribute('role', 'alert');
    p.textContent = msg;
    screenEl.appendChild(p);
  }

  function render() {
    if (!screenEl) screenEl = document.getElementById('screen');
    if (!screenEl) return;

    var hash = window.location.hash;
    var route = parseRoute(hash);
    if (!route) {
      // 잘못된 경로 -> 기본 화면 (이력 오염 방지를 위해 replace)
      if (hash !== DEFAULT_HASH) {
        window.location.replace(window.location.href.split('#')[0] + DEFAULT_HASH);
        return;
      }
      route = { name: 'today', params: { query: {} } };
    }

    updateTabs(route.name);
    screenEl.textContent = '';
    var mod = window.Screens[route.name];
    if (!mod || typeof mod.render !== 'function') {
      showError('화면을 불러올 수 없습니다.');
      return;
    }
    try {
      mod.render(screenEl, route.params);
    } catch (e) {
      if (window.console && console.error) console.error(e);
      showError('화면을 표시하는 중 문제가 발생했습니다.');
    }
    window.scrollTo(0, 0);
  }

  window.App = {
    go: function (hash) {
      hash = normalizeHash(hash);
      if (window.location.hash === hash) render(); // 같은 해시면 hashchange가 안 일어나므로 직접 갱신
      else window.location.hash = hash;
    }
  };

  window.addEventListener('hashchange', render);

  function start() {
    var ft = document.getElementById('footer-text');
    if (ft) ft.textContent = window.FOOTER_TEXT;
    render();
  }

  // 화면 스크립트(today/history/detail.js)가 모두 등록된 뒤 첫 렌더
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
