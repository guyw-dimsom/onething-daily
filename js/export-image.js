/* Daily Observe - 이미지(PNG) 생성 모듈 (전역 스크립트, ES module 아님)
   spec 9.8: <canvas> 직접 그리기, 사용자 데이터는 fillText로만 출력, 외부 요청 없음 */
(function () {
  'use strict';

  var WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
  var DEFAULT_QUESTIONS = [
    { id: 'q1', no: 1, type: 'text', label: '오늘 가장 많은 시간과 에너지를 사용한 것은 무엇인가요?' },
    { id: 'q2', no: 2, type: 'text', label: '오늘 가장 즐겁거나 몰입했던 순간은 언제인가요?' },
    { id: 'q3', no: 3, type: 'text', label: '오늘 가장 나답다고 느꼈던 순간은 언제인가요?' },
    { id: 'q4', no: 4, type: 'score', label: '오늘 하루는 나에게 얼마나 의미 있었나요? (10점 만점)' },
    { id: 'q5', no: 5, type: 'text', label: '그렇게 평가한 이유는 무엇인가요?' }
  ];
  var DEFAULT_FOOTER = '잘 살아낸 하루인지 평가하기보다 나의 실제 모습을 관찰하는 데 집중합니다.';
  var TITLE = 'Daily Observe - 나의 하루 관찰하기';
  var FAMILY = '"Pretendard","Noto Sans KR","Malgun Gothic","Apple SD Gothic Neo",sans-serif';
  var DEFAULT_OPTS = { width: 1080, scale: 1, maxPageHeight: 12000, maxDaysPerPage: 4 };

  var C = {
    bg: '#F5EFE3', navy: '#1F2A44', gold: '#B8924A', border: '#E4DAC6',
    text: '#333333', muted: '#5F5F5F', card: '#FFFFFF'
  };
  // 레이아웃 상수 (논리 px)
  var MX = 56, MY = 64, GAP = 32;
  var PAD = 40, GOLD_W = 8, RADIUS = 24;
  var HEAD_H = 144;                 // 제목 70 + 간격 6 + 기간 44 + 간격 20 + 구분선 4
  var DATE_ROW = 56, DATE_GAP = 24; // 카드 상단 날짜 줄
  var LABEL_LH = 42, ANS_LH = 54, EMPTY_LH = 48, FOOT_LH = 42;
  var Q_GAP = 28, LA_GAP = 8;

  function isPlainObject(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

  function questions() {
    return Array.isArray(window.QUESTIONS) && window.QUESTIONS.length ? window.QUESTIONS : DEFAULT_QUESTIONS;
  }
  function footerText() {
    return typeof window.FOOTER_TEXT === 'string' && window.FOOTER_TEXT ? window.FOOTER_TEXT : DEFAULT_FOOTER;
  }
  function validScore(s) {
    if (typeof s === 'string' && /^\d+$/.test(s.trim())) s = parseInt(s, 10);
    return (typeof s === 'number' && isFinite(s) && Math.floor(s) === s && s >= 1 && s <= 10) ? s : null;
  }
  function hasContent(entry) {
    try {
      if (window.DailyStore && typeof window.DailyStore.hasContent === 'function') return !!window.DailyStore.hasContent(entry);
    } catch (e) { /* 로컬 구현 사용 */ }
    if (!isPlainObject(entry)) return false;
    var keys = ['q1', 'q2', 'q3', 'q5'];
    for (var i = 0; i < keys.length; i++) {
      if (typeof entry[keys[i]] === 'string' && entry[keys[i]].trim() !== '') return true;
    }
    return validScore(entry.q4) !== null && typeof entry.q4 === 'number';
  }
  function entryOf(all, date) {
    if (!isPlainObject(all) || !has(all, date)) return null;
    return hasContent(all[date]) ? all[date] : null;
  }
  function normDays(days) {
    if (!Array.isArray(days)) return [];
    return days.filter(function (d) { return typeof d === 'string'; });
  }
  function weekdayOf(date) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
    if (!m) return '';
    var w = WEEKDAYS[new Date(+m[1], +m[2] - 1, +m[3]).getDay()];
    return w ? ' (' + w + ')' : '';
  }
  function normOpts(opts) {
    var o = {};
    var src = isPlainObject(opts) ? opts : {};
    Object.keys(DEFAULT_OPTS).forEach(function (k) {
      var v = src[k];
      o[k] = (typeof v === 'number' && isFinite(v) && v > 0) ? v : DEFAULT_OPTS[k];
    });
    o.maxDaysPerPage = Math.max(1, Math.floor(o.maxDaysPerPage));
    return o;
  }

  function makeCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }
  function releaseCanvas(c) {
    try { if (c) { c.width = 0; c.height = 0; } } catch (e) { /* 무시 */ }
  }
  function setFont(ctx, size, bold) {
    ctx.font = (bold ? 'bold ' : '') + size + 'px ' + FAMILY;
  }

  /* ---------- 줄바꿈 (9.8.4) ---------- */
  var CJK_RE = /[ᄀ-ᇿ　-〿㄰-㆏㐀-䶿一-鿿가-힯豈-﫿＀-￯]/;

  function tokenize(p) {
    var chars = Array.from(p);
    var toks = [];
    var run = '';
    chars.forEach(function (ch) {
      if (/\s/.test(ch)) {
        if (run) { toks.push({ t: run, sp: false }); run = ''; }
        toks.push({ t: ch, sp: true });
      } else if (CJK_RE.test(ch)) {
        if (run) { toks.push({ t: run, sp: false }); run = ''; }
        toks.push({ t: ch, sp: false });
      } else {
        run += ch;
      }
    });
    if (run) toks.push({ t: run, sp: false });
    return toks;
  }

  function wrapPara(ctx, p, maxW) {
    if (p === '') return [''];
    var lines = [];
    var cur = '';
    function w(s) { return ctx.measureText(s).width; }
    function pushCur() { lines.push(cur.replace(/\s+$/, '')); cur = ''; }
    tokenize(p).forEach(function (tok) {
      if (tok.sp) {
        if (cur === '' && lines.length > 0) return; // 줄 맨 앞 공백 제거(자동 줄바꿈 후)
        cur += tok.t;
        return;
      }
      if (w(cur + tok.t) <= maxW) { cur += tok.t; return; }
      if (cur.trim() !== '') pushCur();
      if (w(cur + tok.t) <= maxW) { cur += tok.t; return; }
      Array.from(tok.t).forEach(function (ch) { // 긴 단어 강제 분리
        if (w(cur + ch) <= maxW || cur.trim() === '') cur += ch;
        else { pushCur(); cur = ch; }
      });
    });
    lines.push(cur.replace(/\s+$/, ''));
    return lines;
  }

  function wrapText(ctx, text, maxW) {
    var paras = String(text == null ? '' : text).replace(/\r\n?/g, '\n').split('\n');
    var out = [];
    paras.forEach(function (p) { out = out.concat(wrapPara(ctx, p, maxW)); });
    return out;
  }

  /* ---------- 카드 모델·높이 ---------- */
  function lineHeight(type) { return type === 'label' ? LABEL_LH : ANS_LH; }

  function blocksHeight(blocks) {
    var h = 0;
    blocks.forEach(function (b, i) {
      if (i > 0) h += b.type === 'label' ? Q_GAP : (blocks[i - 1].type === 'label' ? LA_GAP : 0);
      h += b.lines.length * lineHeight(b.type);
    });
    return h;
  }
  function cardHeight(card) {
    if (card.empty) return PAD + DATE_ROW + 16 + EMPTY_LH + PAD;
    return PAD + DATE_ROW + DATE_GAP + blocksHeight(card.blocks) + PAD;
  }

  function buildCards(all, days, ctx, innerW) {
    var qs = questions();
    return days.map(function (date) {
      var e = entryOf(all, date);
      var card = { date: date, dateLabel: date + weekdayOf(date), empty: !e, cont: false, score: null, scoreText: '', blocks: [], questions: [] };
      if (!e) return card;
      var score = validScore(e.q4);
      card.score = score;
      card.scoreText = score === null ? '점수 미선택' : score + '/10';
      qs.forEach(function (q) {
        setFont(ctx, 30, true);
        var label = { type: 'label', muted: false, lines: wrapText(ctx, 'Q' + q.no + '. ' + q.label, innerW) };
        var ans, muted = false;
        if (q.type === 'score') {
          ans = score === null ? '(미선택)' : score + '점';
          muted = score === null;
        } else {
          var v = typeof e[q.id] === 'string' ? e[q.id] : '';
          if (v.trim() === '') { ans = '(답변 없음)'; muted = true; } else ans = v;
        }
        setFont(ctx, 34, false);
        var answer = { type: 'answer', muted: muted, lines: wrapText(ctx, ans, innerW) };
        card.questions.push([label, answer]);
      });
      card.blocks = [].concat.apply([], card.questions);
      return card;
    });
  }

  function newPiece(src, cont) {
    return { date: src.date, dateLabel: src.dateLabel, empty: false, cont: cont, score: src.score, scoreText: src.scoreText, blocks: [] };
  }
  function cloneBlocks(blocks) {
    return blocks.map(function (b) { return { type: b.type, muted: b.muted, lines: b.lines.slice() }; });
  }

  // 단일 카드가 cap(카드 최대 높이)을 넘을 때: 질문 단위 -> 줄 단위 분할 (9.8.5)
  function splitCard(card, cap) {
    var pieces = [];
    var cur = newPiece(card, false);
    function fits(blocks) { return PAD + DATE_ROW + DATE_GAP + blocksHeight(blocks) + PAD <= cap; }
    function close() { pieces.push(cur); cur = newPiece(card, true); }

    card.questions.forEach(function (q) {
      var qb = cloneBlocks(q);
      if (fits(cur.blocks.concat(qb))) { cur.blocks = cur.blocks.concat(qb); return; }
      if (cur.blocks.length) {
        close();
        if (fits(qb)) { cur.blocks = qb; return; }
      }
      // 질문 하나가 한 페이지를 넘음: 줄 단위
      qb.forEach(function (b) {
        b.lines.forEach(function (line) {
          var last = cur.blocks[cur.blocks.length - 1];
          var trial = cloneBlocks(cur.blocks);
          if (last && last.type === b.type) trial[trial.length - 1].lines.push(line);
          else trial.push({ type: b.type, muted: b.muted, lines: [line] });
          if (!fits(trial) && cur.blocks.length) {
            close();
            cur.blocks = [{ type: b.type, muted: b.muted, lines: [line] }];
          } else {
            cur.blocks = trial;
          }
        });
      });
    });
    if (cur.blocks.length || !pieces.length) pieces.push(cur);
    pieces.forEach(function (p) { p.height = cardHeight(p); });
    return pieces;
  }

  /* ---------- 페이지 분할 ---------- */
  function paginateWith(ctx, all, days, o) {
    var list = normDays(days);
    var innerW = o.width - 2 * MX - GOLD_W - 2 * PAD; // 기본 880
    var maxLogical = o.maxPageHeight / o.scale;
    var cards = buildCards(all, list, ctx, innerW);

    setFont(ctx, 28, false);
    var footLines = wrapText(ctx, footerText(), o.width - 2 * MX);
    var footH = footLines.length * FOOT_LH;
    var base = MY + HEAD_H + GAP + GAP + footH + MY; // 카드 영역을 제외한 고정 높이
    var cap = Math.max(200, maxLogical - base);      // 카드 1개 최대 높이

    var flat = [];
    cards.forEach(function (c) {
      c.height = cardHeight(c);
      if (c.height > cap && !c.empty) splitCard(c, cap).forEach(function (p) { flat.push(p); });
      else flat.push(c);
    });

    var pages = [];
    var cur = null;
    function pageH(cs, extra) {
      var sum = extra ? extra.height : 0;
      cs.forEach(function (c) { sum += c.height; });
      var n = cs.length + (extra ? 1 : 0);
      return base + sum + GAP * Math.max(0, n - 1);
    }
    function open() { cur = { cards: [] }; pages.push(cur); }
    flat.forEach(function (c) {
      if (!cur) open();
      if (cur.cards.length && (cur.cards.length >= o.maxDaysPerPage || pageH(cur.cards, c) > maxLogical)) open();
      cur.cards.push(c);
    });
    if (!pages.length) open();

    pages.forEach(function (p, i) {
      p.index = i + 1;
      p.total = pages.length;
      p.height = Math.ceil(pageH(p.cards, null));
      p.footerLines = footLines;
    });
    return pages;
  }

  function paginate(all, days, opts) {
    var o = normOpts(opts);
    var c = makeCanvas(1, 1);
    try {
      var ctx = c.getContext('2d');
      if (!ctx) throw new Error('canvas 2d unsupported');
      return paginateWith(ctx, all, days, o);
    } finally {
      releaseCanvas(c);
    }
  }

  /* ---------- 그리기 ---------- */
  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }

  function drawCard(ctx, card, x, y, cw) {
    var h = card.height;
    roundRectPath(ctx, x, y, cw, h, RADIUS);
    ctx.fillStyle = C.card;
    ctx.fill();
    ctx.save();
    roundRectPath(ctx, x, y, cw, h, RADIUS);
    ctx.clip();
    ctx.fillStyle = C.gold;
    ctx.fillRect(x, y, GOLD_W, h);
    ctx.restore();
    roundRectPath(ctx, x + 1, y + 1, cw - 2, h - 2, RADIUS - 1);
    ctx.lineWidth = 2;
    ctx.strokeStyle = C.border;
    ctx.stroke();

    var tx = x + GOLD_W + PAD;
    var innerRight = x + cw - PAD;
    var rowMid = y + PAD + DATE_ROW / 2;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    setFont(ctx, 40, true);
    ctx.fillStyle = C.navy;
    ctx.fillText(card.dateLabel, tx, rowMid);
    var dw = ctx.measureText(card.dateLabel).width;
    if (card.cont) {
      setFont(ctx, 28, false);
      ctx.fillStyle = C.muted;
      ctx.fillText('(이어짐)', tx + dw + 16, rowMid);
    }

    if (card.empty) {
      setFont(ctx, 34, false);
      ctx.fillStyle = C.muted;
      ctx.fillText('기록 없음', tx, y + PAD + DATE_ROW + 16 + EMPTY_LH / 2);
      return;
    }

    // 점수 배지
    setFont(ctx, 28, true);
    var bw = Math.ceil(ctx.measureText(card.scoreText).width) + 40;
    var bh = 44;
    roundRectPath(ctx, innerRight - bw, rowMid - bh / 2, bw, bh, bh / 2);
    ctx.fillStyle = C.gold;
    ctx.fill();
    ctx.fillStyle = C.navy;
    ctx.textAlign = 'center';
    ctx.fillText(card.scoreText, innerRight - bw / 2, rowMid);
    ctx.textAlign = 'left';

    var cy = y + PAD + DATE_ROW + DATE_GAP;
    card.blocks.forEach(function (b, i) {
      if (i > 0) cy += b.type === 'label' ? Q_GAP : (card.blocks[i - 1].type === 'label' ? LA_GAP : 0);
      var lh = lineHeight(b.type);
      if (b.type === 'label') { setFont(ctx, 30, true); ctx.fillStyle = C.navy; }
      else { setFont(ctx, 34, false); ctx.fillStyle = b.muted ? C.muted : C.text; }
      b.lines.forEach(function (line) {
        if (line !== '') ctx.fillText(line, tx, cy + lh / 2);
        cy += lh;
      });
    });
  }

  function drawPage(ctx, page, meta, o) {
    var W = o.width;
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, W, page.height);
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    // 제목 (폭을 넘으면 글자 크기를 줄여 한 줄 유지)
    var size = 56;
    setFont(ctx, size, true);
    while (size > 36 && ctx.measureText(TITLE).width > W - 2 * MX) { size -= 2; setFont(ctx, size, true); }
    ctx.fillStyle = C.navy;
    ctx.fillText(TITLE, MX, MY + 35);

    var period = meta.first + ' ~ ' + meta.last + ' (' + meta.count + '일 중 ' + meta.recorded + '일 기록)';
    setFont(ctx, 30, false);
    ctx.fillStyle = C.muted;
    ctx.fillText(period, MX, MY + 70 + 6 + 22);
    if (page.total > 1) {
      setFont(ctx, 30, true);
      ctx.fillStyle = C.navy;
      ctx.textAlign = 'right';
      ctx.fillText(page.index + '/' + page.total, W - MX, MY + 70 + 6 + 22);
      ctx.textAlign = 'left';
    }
    ctx.fillStyle = C.gold;
    ctx.fillRect(MX, MY + HEAD_H - 4, W - 2 * MX, 4);

    var y = MY + HEAD_H + GAP;
    page.cards.forEach(function (card, i) {
      if (i > 0) y += GAP;
      drawCard(ctx, card, MX, y, W - 2 * MX);
      y += card.height;
    });

    // 푸터
    setFont(ctx, 28, false);
    ctx.fillStyle = C.navy;
    ctx.textAlign = 'center';
    var fy = y + GAP;
    page.footerLines.forEach(function (line) {
      if (line !== '') ctx.fillText(line, W / 2, fy + FOOT_LH / 2);
      fy += FOOT_LH;
    });
    ctx.textAlign = 'left';
  }

  function dataUrlToBlob(url) {
    var parts = String(url).split(',');
    var bin = atob(parts[1] || '');
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: 'image/png' });
  }

  function canvasToBlob(canvas) {
    return new Promise(function (resolve, reject) {
      function fallback() {
        try { resolve(dataUrlToBlob(canvas.toDataURL('image/png'))); } catch (e) { reject(e); }
      }
      if (typeof canvas.toBlob === 'function') {
        try {
          canvas.toBlob(function (b) { if (b) resolve(b); else fallback(); }, 'image/png');
        } catch (e) { fallback(); }
      } else {
        fallback();
      }
    });
  }

  function fontsReady() {
    try {
      if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
        return document.fonts.ready.then(function () {}, function () {});
      }
    } catch (e) { /* 즉시 진행 */ }
    return Promise.resolve();
  }

  function isSupported() {
    try {
      if (typeof Blob === 'undefined' || !window.URL || typeof window.URL.createObjectURL !== 'function') return false;
      var c = document.createElement('canvas');
      var ok = !!(c.getContext && c.getContext('2d'));
      releaseCanvas(c);
      return ok;
    } catch (e) {
      return false;
    }
  }

  function render(all, days, now, opts) {
    return fontsReady().then(function () {
      var o = normOpts(opts);
      var list = normDays(days);
      var mc = makeCanvas(1, 1);
      var pages;
      try {
        var mctx = mc.getContext('2d');
        if (!mctx) throw new Error('canvas 2d unsupported');
        pages = paginateWith(mctx, all, list, o);
      } finally {
        releaseCanvas(mc);
      }
      var meta = {
        first: list.length ? list[0] : '',
        last: list.length ? list[list.length - 1] : '',
        count: list.length,
        recorded: list.filter(function (d) { return entryOf(all, d); }).length
      };
      var blobs = [];
      // 한 장씩 그리기 -> Blob -> canvas 해제 (동시 보유 최소화)
      return pages.reduce(function (chain, page) {
        return chain.then(function () {
          var canvas = makeCanvas(Math.round(o.width * o.scale), Math.ceil(page.height * o.scale));
          var ctx = canvas.getContext('2d');
          if (!ctx) { releaseCanvas(canvas); throw new Error('canvas 2d unsupported'); }
          ctx.scale(o.scale, o.scale);
          drawPage(ctx, page, meta, o);
          return canvasToBlob(canvas).then(function (b) {
            releaseCanvas(canvas);
            blobs.push(b);
          }, function (err) {
            releaseCanvas(canvas);
            throw err;
          });
        });
      }, Promise.resolve()).then(function () { return blobs; });
    });
  }

  function fileNames(days, count) {
    var list = normDays(days);
    var base;
    try {
      base = window.DailyExport.fileName(list, 'png');
    } catch (e) {
      base = 'daily-observe_' + (list.length ? list[0] : '') + '_' + (list.length ? list[list.length - 1] : '') + '.png';
    }
    var n = Math.floor(Number(count));
    if (!(n > 1)) return [base];
    var stem = base.replace(/\.png$/, '');
    var out = [];
    for (var i = 1; i <= n; i++) out.push(stem + '_' + i + '.png');
    return out;
  }

  function saveOne(blob, name) {
    var url = null;
    var a = null;
    try {
      url = window.URL.createObjectURL(blob);
      a = document.createElement('a');
      if (!('download' in a)) { window.URL.revokeObjectURL(url); return false; }
      a.href = url;
      a.download = String(name);
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      var u = url, el = a;
      setTimeout(function () {
        try { if (el.parentNode) el.parentNode.removeChild(el); } catch (e1) { /* 무시 */ }
        try { window.URL.revokeObjectURL(u); } catch (e2) { /* 무시 */ }
      }, 1000);
      return true;
    } catch (e) {
      try { if (a && a.parentNode) a.parentNode.removeChild(a); } catch (e3) { /* 무시 */ }
      try { if (url) window.URL.revokeObjectURL(url); } catch (e4) { /* 무시 */ }
      return false;
    }
  }

  function save(blobs, names) {
    return new Promise(function (resolve) {
      try {
        if (!isSupported() || !Array.isArray(blobs) || !blobs.length) { resolve(false); return; }
        var i = 0;
        (function next() {
          if (i >= blobs.length) { resolve(true); return; }
          var name = (Array.isArray(names) && names[i]) ? names[i] : 'daily-observe_' + (i + 1) + '.png';
          if (!saveOne(blobs[i], name)) { resolve(false); return; }
          i++;
          if (i >= blobs.length) { resolve(true); return; }
          setTimeout(next, 300);
        })();
      } catch (e) {
        resolve(false);
      }
    });
  }

  window.DailyExportImage = {
    isSupported: isSupported,
    paginate: paginate,
    render: render,
    fileNames: fileNames,
    save: save
  };
})();
