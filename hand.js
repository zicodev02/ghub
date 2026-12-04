/* GHUB portfolio: Cards/List switch and the "hand of cards" holdings view. */
(function () {
  var idx = 0, focus = false, lock = 0, wAcc = 0, wLast = 0, wStep = 0, wT = null;
  function hand() { return document.querySelector('.gh-hand'); }
  function lay() {
    var h = hand(); if (!h) return;
    var cs = h.querySelectorAll('.gh-hc'), n = cs.length, filled = h.querySelectorAll('.gh-hc:not(.gh-hc-e)').length, w = h.clientWidth, step = Math.min(46, Math.max(24, w / 22));
    idx = Math.max(0, Math.min(n - 1, idx));
    h.classList.toggle('gh-focus', focus);
    if (focus) {
      var narrow = w < 700;
      for (var q = 0; q < n; q++) { var cc = cs[q], me = q === idx;
        cc.style.transform = me ? (narrow ? 'translate(0,-12px) scale(.9)' : 'translate(' + (-w / 2 + 12 + cc.offsetWidth / 2) + 'px,' + ((focusH(h) - cc.offsetHeight) / 2 - cc.offsetTop) + 'px)') : 'translate(0,60px) scale(.8)';
        cc.style.opacity = me && !narrow ? '1' : '0'; cc.style.pointerEvents = me && !narrow ? '' : 'none'; cc.style.zIndex = me ? '100' : '1'; cc.classList.toggle('gh-front', me); cc.setAttribute('aria-hidden', me ? 'false' : 'true'); }
      var hp = h.querySelector('.gh-hpnl'), fc = cs[idx]; if (hp && fc) { var top = (focusH(h) - fc.offsetHeight) / 2 + fc.offsetHeight + 14; hp.style.top = top + 'px'; hp.style.left = '12px'; hp.style.width = fc.offsetWidth + 'px'; }
      navUpd(h, n, filled);
      return;
    }
    for (var k = 0; k < n; k++) {
      var c = cs[k], d = k - idx, ad = Math.abs(d), sg = d < 0 ? -1 : 1;
      var x = d === 0 ? 0 : sg * (70 + ad * step), rot = d === 0 ? 0 : sg * (4 + ad * 3.5), y = ad * ad * 3, sc = d === 0 ? 1 : Math.max(.7, .92 - ad * .04);
      c.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + rot + 'deg) scale(' + sc + ')';
      c.style.zIndex = String(100 - ad);
      c.style.opacity = ad > 5 ? '0' : '1';
      c.style.pointerEvents = ad > 5 ? 'none' : '';
      c.classList.toggle('gh-front', d === 0);
      c.setAttribute('aria-hidden', d === 0 ? 'false' : 'true');
      c.querySelectorAll('a').forEach(function (a) { a.tabIndex = d === 0 ? 0 : -1; });
      c.tabIndex = d === 0 && c.tagName === 'A' ? 0 : -1;
    }
    navUpd(h, n, filled);
  }
  /* the page only stops scrolling when the pointer is on a card (or the open chart), plus a small margin */
  function overCards(h, x, y) {
    var els = h.querySelectorAll(focus ? '.gh-hc.gh-front, .gh-hch.on, .gh-pnlv' : '.gh-hc'), M = 24;
    for (var i = 0; i < els.length; i++) { var el = els[i]; if (el.style.opacity === '0') continue; var r = el.getBoundingClientRect();
      if (x >= r.left - M && x <= r.right + M && y >= r.top - M && y <= r.bottom + M) return true; }
    return false;
  }
  /* the stage grows when the chart opens; centre the card on its final height so it lines up with the chart */
  function focusH(h) { var v = parseFloat(getComputedStyle(h).height); return v || h.clientHeight; }
  function navUpd(h, n, filled) {
    var nav = h.parentNode, pos = nav.querySelector('.gh-hand-pos'), b = nav.querySelectorAll('.gh-hand-b');
    if (focus) { if (pos) pos.textContent = 'Token ' + (idx + 1) + ' of ' + filled; if (b.length) { b[0].disabled = idx === 0; b[1].disabled = idx >= filled - 1; } return; }
    if (pos) pos.textContent = (idx < filled ? 'Card ' + (idx + 1) + ' of ' + filled : 'Empty slot') + ' · ' + filled + ' held';
    if (b.length) { b[0].disabled = idx === 0; b[1].disabled = idx === n - 1; }
  }
  function go(dir) {
    var now = Date.now(); if (now - lock < 220) return; lock = now;
    if (focus) { /* chart open: step between holdings only, card and chart move together */
      var h = hand(), cs = h.querySelectorAll('.gh-hc'), filled = h.querySelectorAll('.gh-hc:not(.gh-hc-e)').length, ni = Math.max(0, Math.min(filled - 1, idx + dir));
      if (ni !== idx) { idx = ni; openChart(cs[idx]); } return;
    }
    idx += dir; lay();
  }
  function setView(v) {
    var w = document.querySelector('.gh-hold'); if (!w) return; w.setAttribute('data-view', v);
    document.querySelectorAll('.gh-hview button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-hv') === v ? 'true' : 'false'); });
    try { localStorage.setItem('gh-hview', v); } catch (e) {}
    if (v === 'cards') lay();
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target : null; if (!t) return;
    var v = t.closest('.gh-hview button'); if (v) { setView(v.getAttribute('data-hv')); return; }
    var b = t.closest('.gh-hand-b'); if (b) { if (e.detail === 0) { lock = 0; go(+b.getAttribute('data-hd')); } return; }
    var c = t.closest('.gh-hc');
    if (t.closest('.gh-hch-x')) { closeChart(); return; }
    if (t.closest('.gh-hch-pnl')) { pnlCard(); return; }
    if (t.closest('.gh-pnlv-x')) { var pv = t.closest('.gh-pnlv'); if (pv) pv.remove(); var pb = document.querySelector('.gh-hch-pnl'); if (pb) pb.focus(); return; }
    var zb = t.closest('.gh-hch-zm button'); if (zb && cur) { var zk = zb.getAttribute('data-z'); if (zk === 'reset') { chartRange = cur.last || '7d'; cur.preset = null; drawChart(); } else zoomAt(zk === 'in' ? .7 : 1.43, .5); return; }
    var ty = t.closest('.gh-hch-ty button'); if (ty) { chartType = ty.getAttribute('data-ty'); drawChart(); return; }
    var rg = t.closest('.gh-hch-rg button'); if (rg) { chartRange = rg.getAttribute('data-r'); drawChart(); return; }
    if (c && focus && c.classList.contains('gh-front')) { if (!t.closest('.gh-hc-btn')) { e.preventDefault(); closeChart(); } return; }
    if (c && c.classList.contains('gh-front') && !c.classList.contains('gh-hc-e') && !t.closest('.gh-hc-btn')) { e.preventDefault(); openChart(c); return; }
    if (c && !c.classList.contains('gh-front')) { e.preventDefault(); var cs = [].slice.call(hand().querySelectorAll('.gh-hc')); idx = cs.indexOf(c); lay(); }
  });
  document.addEventListener('wheel', function (e) {
    var h = hand(); if (!h || !h.contains(e.target) || !overCards(h, e.clientX, e.clientY)) return;
    e.preventDefault(); if (focus) return; /* the page never scrolls while the cursor is on the cards */
    var d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (e.deltaMode === 1) d *= 30;
    /* velocity-sensitive: a gentle scroll moves one card, a hard fast scroll skips several */
    var now = Date.now(), dt = now - wLast; if (dt > 250) wAcc = 0; wLast = now; wAcc += d;
    var n = Math.trunc(wAcc / 120);
    if (n) wAcc -= n * 120; else if (Math.abs(wAcc) >= 40 && now - wStep > 260) { n = wAcc > 0 ? 1 : -1; wAcc -= n * 120; }
    if (n) { n = Math.max(-5, Math.min(5, n));
      var gap = now - wStep; wStep = now; fast(Math.max(60, Math.min(420, gap))); clearTimeout(wT); wT = setTimeout(stopHold, 450);
      idx += n; lay(); }
  }, { passive: false });
  /* Press and hold an arrow (button or key): one step at once, then repeats, getting faster the longer it's held. */
  var holdT = null, kGap = 0, kLast = 0;
  function stopHold() { clearTimeout(holdT); holdT = null; document.querySelectorAll('.gh-hc').forEach(function (c) { c.style.transitionDuration = ''; }); }
  function fast(ms) { document.querySelectorAll('.gh-hc').forEach(function (c) { c.style.transitionDuration = Math.max(.12, Math.min(.42, ms / 1000 * 1.1)) + 's'; }); }
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('.gh-hand-b'); if (!b || e.button || b.disabled) return;
    e.preventDefault(); stopHold(); var dir = +b.getAttribute('data-hd'), gap = 380;
    lock = 0; go(dir);
    var tick = function () { if (b.disabled) return stopHold(); gap = Math.max(55, gap * .78); fast(gap); lock = 0; go(dir); holdT = setTimeout(tick, gap); };
    holdT = setTimeout(tick, 420);
  });
  ['pointerup', 'pointercancel', 'blur'].forEach(function (ev) { window.addEventListener(ev, stopHold); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && focus) { var pv = document.querySelector('.gh-pnlv'); if (pv) { pv.remove(); var pb = document.querySelector('.gh-hch-pnl'); if (pb) pb.focus(); } else closeChart(); return; }
    var h = hand(); if (!h || !h.contains(document.activeElement)) return;
    var dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!dir) return; e.preventDefault();
    var now = Date.now();
    if (!e.repeat) { kGap = 380; kLast = now; lock = 0; go(dir); return; }
    if (now - kLast < kGap) return; kGap = Math.max(55, kGap * .78); kLast = now; fast(kGap); lock = 0; go(dir);
  });
  document.addEventListener('keyup', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') stopHold(); });
  var sx = null;
  document.addEventListener('pointerdown', function (e) { var h = hand(); if (h && h.contains(e.target)) sx = e.clientX; });
  document.addEventListener('pointerup', function (e) { if (sx == null) return; var dx = e.clientX - sx; sx = null; if (!focus && Math.abs(dx) > 40) { lock = 0; go(dx < 0 ? 1 : -1); } });
  window.addEventListener('resize', lay);
  var tries = 0, iv = setInterval(function () {
    if (hand() || ++tries > 100) { clearInterval(iv); var v = 'cards'; try { v = localStorage.getItem('gh-hview') === 'list' ? 'list' : 'cards'; } catch (e) {} setView(v); lay(); }
  }, 50);

  /* ---- Click a holding card: it slides left and a chart opens beside it. Sample data. ---- */
  var chartRange = '7d', chartType = 'line', cur = null;
  function seed(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return function () { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1e6) / 1e6; }; }
  function num(t) { return parseFloat(String(t).replace(/[^0-9.\-+]/g, '')) || 0; }
  function fp(x) { if (!x) return '0'; var d = Math.max(2, -Math.floor(Math.log10(Math.abs(x))) + 2); return x.toFixed(Math.min(12, d)); }
  function readCard(c) {
    var q = function (s) { var el = c.querySelector(s); return el ? el.textContent.trim() : ''; };
    var dd = c.querySelectorAll('.gh-hc-dl dd'), val = num(q('.gh-hc-val')), pnl = num(dd[2] ? dd[2].textContent : '0'), price = num(dd[1] ? dd[1].textContent : '0');
    return { nm: q('.gh-hc-nm'), tk: q('.gh-hc-tk'), val: val, pnl: pnl, price: price, bal: dd[0] ? dd[0].textContent.trim() : '', chg: num(q('.gh-hc-chg')) / 100, cost: val - pnl, entry: price * (val - pnl) / val, pfp: (c.querySelector('.gh-hc-pfp') || {}).style ? c.querySelector('.gh-hc-pfp').getAttribute('style') : '', ini: q('.gh-hc-pfp') };
  }
  /* one long sample history per token: 180 days of hourly prices, ending at today's price */
  var HRS = 24 * 180, PRESET = { '24h': 24, '7d': 168, '30d': 720, 'All': HRS };
  function history(d) {
    var rnd = seed(d.tk + 'hist'), n = HRS, p24 = d.price / (1 + d.chg), start = d.entry * (.3 + rnd() * .35), i;
    var bridge = function (from, to, len, vol) { var w = [0]; for (i = 1; i < len; i++) w.push(w[i - 1] + (rnd() - .5) * 2 * vol * (1 + (rnd() < .01 ? 6 : 0))); var la = Math.log(from), lb = Math.log(to), out = []; for (i = 0; i < len; i++) { var t = i / (len - 1); out.push(Math.exp(la + (lb - la) * t + w[i] - w[len - 1] * t)); } return out; };
    var a = bridge(start, p24, n - 24, .014), z = bridge(p24, d.price, 25, .012);
    return a.concat(z.slice(1));
  }
  function series(d) { return cur && cur.d === d && cur.hist ? cur.hist : history(d); }
  function panel() {
    var h = hand(), p = h.querySelector('.gh-hch');
    if (!p) {
      p = document.createElement('div'); p.className = 'gh-hch'; p.setAttribute('role', 'region'); p.setAttribute('aria-label', 'Token chart (sample data)');
      p.innerHTML = '<div class="gh-hch-hd"><div class="gh-hch-id"><span class="gh-hch-pfp" aria-hidden="true"></span><div><div class="gh-hch-nm"></div><div class="gh-hch-sub"></div></div></div>' +
        '<div class="gh-hch-px"><div class="gh-hch-now"></div><div class="gh-hch-chg"></div></div>' +
        '<button type="button" class="gh-hch-x" aria-label="Close chart">×</button></div>' +
        '<div class="gh-hch-bar"><div class="gh-hch-rg" role="group" aria-label="Chart range">' + ['24h', '7d', '30d', 'All'].map(function (r) { return '<button type="button" data-r="' + r + '">' + r + '</button>'; }).join('') + '</div>' +
        '<div class="gh-hch-zm" role="group" aria-label="Zoom"><button type="button" data-z="out" aria-label="Zoom out">−</button><button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="reset">Reset</button></div>' +
        '<div class="gh-hch-rg gh-hch-ty" role="group" aria-label="Chart type"><button type="button" data-ty="line">Line</button><button type="button" data-ty="candles">Candles</button></div></div>' +
        '<div class="gh-hch-cv"><canvas></canvas><div class="gh-hch-tip" aria-hidden="true"></div></div>' +
        '<div class="gh-hch-ft"><span class="gh-hch-note">Scroll to zoom · drag to move · double-click to reset · sample data</span></div>';
      h.appendChild(p);
      var pb = document.createElement('div'); pb.className = 'gh-hpnl'; pb.innerHTML = '<button type="button" class="gh-hch-pnl"><svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="2" y="3" width="12" height="10" rx="1.5"/><path d="M4.5 10l2.5-3 2 2 2.5-3.5"/></svg>Generate PnL card</button>'; h.appendChild(pb);
      var cv = p.querySelector('canvas');
      cv.addEventListener('mousemove', function (e) { if (!drag) hover(e); });
      cv.addEventListener('mouseleave', function () { if (cur) cur.hx = null; drawChart(); });
      cv.addEventListener('wheel', function (e) { if (!cur) return; e.preventDefault(); var r = cv.getBoundingClientRect(), f = Math.max(0, Math.min(1, (e.clientX - r.left - 8) / (r.width - 84)));
        var dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
        if (dx) panBy(dx / (r.width - 84)); else zoomAt(Math.exp(e.deltaY * (e.ctrlKey ? .01 : .0015)), f); }, { passive: false });
      cv.addEventListener('pointerdown', function (e) { if (!cur || e.button) return; drag = { x: e.clientX, a: cur.a, b: cur.b, w: cv.getBoundingClientRect().width - 84 }; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; cur.hx = null; });
      cv.addEventListener('pointermove', function (e) { if (!drag || !cur) return; var sp = drag.b - drag.a, sh = -(e.clientX - drag.x) / drag.w * sp; setWin(drag.a + sh, drag.b + sh); });
      cv.addEventListener('pointerup', function () { drag = null; cv.style.cursor = ''; });
      cv.addEventListener('pointercancel', function () { drag = null; cv.style.cursor = ''; });
      cv.addEventListener('dblclick', function () { if (cur) { chartRange = cur.last || '7d'; cur.preset = null; drawChart(); } });
    }
    return p;
  }
  var drag = null;
  function setWin(a, b) { var n = cur.hist.length - 1, sp = Math.max(12, Math.min(n, b - a)); if (a < 0) a = 0; if (a + sp > n) a = n - sp; cur.a = a; cur.b = a + sp; chartRange = null; cur.preset = null; drawChart(); }
  function zoomAt(k, f) { var sp = cur.b - cur.a, ns = Math.max(12, Math.min(cur.hist.length - 1, sp * k)), c = cur.a + sp * f; setWin(c - ns * f, c - ns * f + ns); }
  function panBy(fr) { var sp = cur.b - cur.a; setWin(cur.a + fr * sp, cur.b + fr * sp); }
  function openChart(c) {
    var was = focus && cur, keep = was ? (chartRange || cur.last || '7d') : '7d', pv0 = hand().querySelector('.gh-pnlv'); if (pv0) pv0.remove(); cur = { d: readCard(c), hx: null }; cur.hist = history(cur.d); chartRange = keep; focus = true; lay();
    var p = panel(), d = cur.d; lay();
    p.querySelector('.gh-hch-pfp').setAttribute('style', d.pfp); p.querySelector('.gh-hch-pfp').textContent = d.ini;
    p.querySelector('.gh-hch-nm').textContent = d.nm; p.querySelector('.gh-hch-sub').textContent = d.tk + ' · holding ' + d.bal + ' · worth ' + d.val.toFixed(2) + ' ETH';
    p.querySelector('.gh-hch-now').textContent = fp(d.price) + ' ETH';
    requestAnimationFrame(function () { p.classList.add('on'); drawChart(); setTimeout(drawChart, 380); var x = p.querySelector('.gh-hch-x'); if (x && !was) x.focus(); });
  }
  function closeChart() {
    var h = hand(); if (!h) return; var p = h.querySelector('.gh-hch'); if (p) p.classList.remove('on');
    var pv = h.querySelector('.gh-pnlv'); if (pv) pv.remove();
    focus = false; cur = null; lay(); 
    h.focus();
  }
  function drawChart() {
    var h = hand(), p = h && h.querySelector('.gh-hch'); if (!p || !cur) return;
    var d = cur.d, all = cur.hist, N = all.length;
    if (chartRange && cur.preset !== chartRange) { var len = PRESET[chartRange]; cur.a = N - 1 - Math.min(N - 1, len); cur.b = N - 1; cur.preset = chartRange; cur.last = chartRange; }
    p.querySelectorAll('.gh-hch-rg button[data-r]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-r') === chartRange ? 'true' : 'false'); });
    p.querySelectorAll('.gh-hch-ty button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-ty') === chartType ? 'true' : 'false'); });
    var i0 = Math.max(0, Math.floor(cur.a)), i1 = Math.min(N - 1, Math.ceil(cur.b)), vis = all.slice(i0, i1 + 1);
    var spanH = cur.b - cur.a, spanTxt = spanH <= 36 ? Math.round(spanH) + 'h' : Math.round(spanH / 24) + 'd';
    var ch = vis[vis.length - 1] / vis[0] - 1, ce = p.querySelector('.gh-hch-chg');
    ce.textContent = (ch >= 0 ? '+' : '') + (ch * 100).toFixed(1) + '% · ' + (chartRange || spanTxt + ' view'); ce.className = 'gh-hch-chg ' + (ch >= 0 ? 'gh-up' : 'gh-dn');
    var cv = p.querySelector('canvas'), box = cv.parentNode, W = box.clientWidth, H = box.clientHeight, dpr = window.devicePixelRatio || 1;
    if (!W || !H) return; if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; }
    var g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    var L = 8, R = 76, T = 10, B = 22, pw = W - L - R, ph = H - T - B;
    var lo = Math.min.apply(null, vis), hi = Math.max.apply(null, vis), pad = (hi - lo) * .08 || hi * .05; lo -= pad; hi += pad;
    var X = function (i) { return L + (i - cur.a) / (cur.b - cur.a) * pw; }, Y = function (v) { return T + (1 - (v - lo) / (hi - lo)) * ph; };
    g.save(); g.font = '11px "Chakra Petch",sans-serif'; g.fillStyle = '#6B6B6B'; g.strokeStyle = '#1E1E1E'; g.lineWidth = 1;
    for (var k = 0; k <= 4; k++) { var v = lo + (hi - lo) * k / 4, y = Math.round(Y(v)) + .5; g.beginPath(); g.moveTo(L, y); g.lineTo(L + pw, y); g.stroke(); g.fillText(fp(v), L + pw + 8, y + 4); }
    var now = Math.floor(Date.now() / 36e5) * 36e5, tAt = function (i) { return new Date(now - (N - 1 - i) * 36e5); };
    var fmtT = spanH <= 48 ? function (t) { return t.toLocaleTimeString('en-US', { hour: 'numeric' }); } : spanH <= 24 * 120 ? function (t) { return t.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); } : function (t) { return t.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }); };
    var ticks = Math.max(2, Math.min(7, Math.floor(pw / 110)));
    for (var q = 0; q <= ticks; q++) { var ti = cur.a + (cur.b - cur.a) * q / ticks, txt = fmtT(tAt(Math.round(ti))), tw = g.measureText(txt).width, tx = Math.max(L, Math.min(L + pw - tw, X(ti) - tw / 2)); g.fillText(txt, tx, H - 6); }
    g.beginPath(); g.rect(L, T - 2, pw, ph + 4); g.clip();
    var up = ch >= 0, col = up ? '#5CD68A' : '#F26B5E';
    if (chartType === 'candles') {
      var nC = Math.max(12, Math.min(90, Math.floor(pw / 10))), per = Math.max(1, (cur.b - cur.a) / nC), cw = Math.max(2, pw / nC * .62);
      for (var s0 = Math.floor(cur.a / per) * per; s0 < cur.b; s0 += per) {
        var j0 = Math.max(0, Math.round(s0)), j1 = Math.min(N - 1, Math.round(s0 + per)); if (j1 <= j0) continue;
        var seg = all.slice(j0, j1 + 1), o = seg[0], cl = seg[seg.length - 1], hiV = Math.max.apply(null, seg), loV = Math.min.apply(null, seg), cx = X(s0 + per / 2), upC = cl >= o, cc2 = upC ? '#5CD68A' : '#F26B5E';
        g.strokeStyle = cc2; g.lineWidth = 1; g.beginPath(); g.moveTo(Math.round(cx) + .5, Y(hiV)); g.lineTo(Math.round(cx) + .5, Y(loV)); g.stroke();
        var y1 = Y(Math.max(o, cl)), y2 = Y(Math.min(o, cl)); g.fillStyle = cc2; g.fillRect(cx - cw / 2, y1, cw, Math.max(1.5, y2 - y1));
      }
    } else {
      var path = [], stepI = Math.max(1, (i1 - i0) / (pw * 1.5));
      for (var fi = i0; fi <= i1; fi += stepI) { var ii = Math.round(fi), b2 = Math.min(i1, Math.round(fi + stepI)), mx = all[ii], mn = all[ii]; for (var z = ii; z <= b2; z++) { if (all[z] > mx) mx = all[z]; if (all[z] < mn) mn = all[z]; } path.push([X(ii), Y(all[ii])]); if (stepI > 1) { path.push([X(ii), Y(mx)]); path.push([X(ii), Y(mn)]); } }
      path.push([X(i1), Y(all[i1])]);
      var grd = g.createLinearGradient(0, T, 0, T + ph); grd.addColorStop(0, up ? 'rgba(92,214,138,.22)' : 'rgba(242,107,94,.22)'); grd.addColorStop(1, 'rgba(0,0,0,0)');
      g.beginPath(); path.forEach(function (pt, i) { i ? g.lineTo(pt[0], pt[1]) : g.moveTo(pt[0], pt[1]); }); g.lineTo(path[path.length - 1][0], T + ph); g.lineTo(path[0][0], T + ph); g.closePath(); g.fillStyle = grd; g.fill();
      g.beginPath(); path.forEach(function (pt, i) { i ? g.lineTo(pt[0], pt[1]) : g.moveTo(pt[0], pt[1]); }); g.strokeStyle = col; g.lineWidth = 2; g.lineJoin = 'round'; g.stroke();
      if (i1 === N - 1) { g.fillStyle = col; g.beginPath(); g.arc(X(N - 1), Y(all[N - 1]), 4, 0, 7); g.fill(); }
    }
    var ey = Y(d.entry); if (ey > T && ey < T + ph) { g.setLineDash([4, 4]); g.strokeStyle = '#CDA77B'; g.lineWidth = 1; g.beginPath(); g.moveTo(L, ey); g.lineTo(L + pw, ey); g.stroke(); g.setLineDash([]); g.fillStyle = '#CDA77B'; g.font = '11px "Chakra Petch",sans-serif'; g.fillText('Your avg entry', L + 6, ey - 6); }
    var tip = p.querySelector('.gh-hch-tip');
    if (cur.hx != null && cur.hx >= L && cur.hx <= L + pw) { var i2 = Math.max(0, Math.min(N - 1, Math.round(cur.a + (cur.hx - L) / pw * (cur.b - cur.a)))), hx = X(i2), hy = Y(all[i2]);
      g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(hx, T); g.lineTo(hx, T + ph); g.stroke(); g.fillStyle = '#F2F2F2'; g.beginPath(); g.arc(hx, hy, 3.5, 0, 7); g.fill();
      var tt = tAt(i2); tip.style.display = 'block'; tip.textContent = fp(all[i2]) + ' ETH · ' + tt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' ' + tt.toLocaleTimeString('en-US', { hour: 'numeric' });
      tip.style.left = Math.min(W - 200, Math.max(0, hx - 80)) + 'px'; tip.style.top = Math.max(0, hy - 34) + 'px';
    } else tip.style.display = 'none';
    g.restore();
  }
  function hover(e) { if (!cur) return; var r = e.currentTarget.getBoundingClientRect(); cur.hx = e.clientX - r.left; drawChart(); }
  window.addEventListener('resize', function () { if (focus) drawChart(); });

  /* ---- Generate PnL card: a shareable PNG for this position. Sample data. ---- */
  function pnlCard() {
    if (!cur) return; var d = cur.d, h = hand(), W = 1200, H = 675, c = document.createElement('canvas'); c.width = W; c.height = H; var g = c.getContext('2d');
    var pct = d.pnl / d.cost, up = d.pnl >= 0, col = up ? '#5CD68A' : '#F26B5E', xh = null; try { var xv = JSON.parse(localStorage.getItem('gh-x') || 'null'); xh = xv && xv.h; } catch (e) {}
    var bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#161616'); bg.addColorStop(1, '#0A0A0A'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    var glow = g.createRadialGradient(W * .85, H * .2, 10, W * .85, H * .2, 520); glow.addColorStop(0, up ? 'rgba(92,214,138,.18)' : 'rgba(242,107,94,.18)'); glow.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = glow; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#2A2A2A'; g.lineWidth = 2; g.strokeRect(1, 1, W - 2, H - 2);
    g.fillStyle = '#F26B5E'; g.font = '40px "Russo One",sans-serif'; g.fillText('GHUB', 64, 96);
    g.fillStyle = '#8F8F8F'; g.font = '22px "Chakra Petch",sans-serif'; g.fillText('POSITION · GIWA SEPOLIA TESTNET', 64 + g.measureText('GHUB').width + 210, 92);
    g.fillStyle = '#F2F2F2'; g.font = '600 44px "Chakra Petch",sans-serif'; g.fillText(d.nm.toUpperCase(), 64, 200);
    g.fillStyle = '#A6A6A6'; g.font = '28px "Chakra Petch",sans-serif'; g.fillText(d.tk, 64, 242);
    g.fillStyle = col; g.font = '128px "Russo One",sans-serif'; g.fillText((up ? '+' : '') + (pct * 100).toFixed(1) + '%', 58, 400);
    g.font = '600 40px "Chakra Petch",sans-serif'; g.fillText((up ? '+' : '') + d.pnl.toFixed(2) + ' ETH', 64, 462);
    var rows = [['AVG ENTRY', fp(d.entry) + ' ETH'], ['PRICE NOW', fp(d.price) + ' ETH'], ['VALUE', d.val.toFixed(2) + ' ETH']];
    rows.forEach(function (r, i) { var x = 64 + i * 300; g.fillStyle = '#6B6B6B'; g.font = '20px "Chakra Petch",sans-serif'; g.fillText(r[0], x, 540); g.fillStyle = '#F2F2F2'; g.font = '600 28px "Chakra Petch",sans-serif'; g.fillText(r[1], x, 578); });
    var full = series(d), pts = full.filter(function (v, i) { return i % 12 === 0 || i === full.length - 1; }), lo = Math.min.apply(null, pts), hi = Math.max.apply(null, pts), sx = 760, sy = 170, sw = 380, sh = 240;
    g.beginPath(); pts.forEach(function (v, i) { var x = sx + i / (pts.length - 1) * sw, y = sy + (1 - (v - lo) / (hi - lo)) * sh; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.strokeStyle = col; g.lineWidth = 4; g.lineJoin = 'round'; g.stroke();
    g.fillStyle = '#F2F2F2'; g.font = '600 26px "Chakra Petch",sans-serif'; var who = xh ? '@' + xh : 'GHUB trader'; g.fillText(who, W - 64 - g.measureText(who).width, 560);
    g.fillStyle = '#6B6B6B'; g.font = '18px "Chakra Petch",sans-serif'; var ft = 'SAMPLE DATA. NOT REAL PRICES. NOT FINANCIAL ADVICE.'; g.fillText(ft, 64, H - 40);
    var site = 'ZICODEV02.GITHUB.IO/GHUB'; g.fillText(site, W - 64 - g.measureText(site).width, H - 40);
    var url = c.toDataURL('image/png'), name = 'ghub-pnl-' + d.tk.replace(/[^A-Za-z0-9]/g, '').toLowerCase() + '.png';
    var old = h.querySelector('.gh-pnlv'); if (old) old.remove();
    var v = document.createElement('div'); v.className = 'gh-pnlv'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', 'Your PnL card');
    v.innerHTML = '<img alt="PnL card for ' + d.nm + '" src="' + url + '"><div class="gh-pnlv-b"><a class="gh-pnlv-dl" download="' + name + '" href="' + url + '">Download image</a><button type="button" class="gh-pnlv-x">Close</button></div>';
    h.appendChild(v); var dl = v.querySelector('.gh-pnlv-dl'); if (dl) dl.focus();
  }
})();
