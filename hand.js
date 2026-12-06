/* GHUB portfolio: Cards/List switch and the "hand of cards" holdings view. */
(function () {
  var idx = 0, focus = false, lock = 0, wAcc = 0, wLast = 0, wStep = 0, wT = null;
  var CARD_TOP = 40;
  function hand() { return document.querySelector('.gh-hand'); }
  function chost() { return document.querySelector('.gh-schost') || hand(); }
  function lay() {
    var h = hand(); if (!h) return;
    var cs = h.querySelectorAll('.gh-hc'), n = cs.length, filled = h.querySelectorAll('.gh-hc:not(.gh-hc-e)').length, w = h.clientWidth, step = Math.min(46, Math.max(24, w / 22));
    idx = Math.max(0, Math.min(n - 1, idx));
    h.classList.toggle('gh-focus', focus);
    if (focus) {
      var narrow = w < 700;
      for (var q = 0; q < n; q++) { var cc = cs[q], me = q === idx;
        cc.style.transform = me ? (narrow ? 'translate(0,-12px) scale(.9)' : 'translate(' + (-w / 2 + 12 + cc.offsetWidth / 2) + 'px,' + (CARD_TOP - cc.offsetTop) + 'px)') : 'translate(0,60px) scale(.8)';
        cc.style.opacity = me && !narrow ? '1' : '0'; cc.style.pointerEvents = me && !narrow ? '' : 'none'; cc.style.zIndex = me ? '100' : '1'; cc.classList.toggle('gh-front', me); cc.setAttribute('aria-hidden', me ? 'false' : 'true'); }
      var hp = h.querySelector('.gh-hpnl'), hi = h.querySelector('.gh-hinfo'), fc = cs[idx];
      if (hp && fc) { hp.style.top = '8px'; hp.style.left = '12px'; hp.style.width = fc.offsetWidth + 'px'; }
      if (hi && fc) { var it = CARD_TOP + fc.offsetHeight + 12; hi.style.top = it + 'px'; hi.style.left = '12px'; hi.style.width = fc.offsetWidth + 'px'; hi.style.height = Math.max(0, focusH(h) - it) + 'px'; }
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
    var cmb = t.closest('.gh-hch-cm button'); if (cmb && cur) { var ck = cmb.getAttribute('data-cm'), mx = +cmb.parentNode.dataset.x; cmClose(); if (ck === 'reset') resetView(); else if (ck === 'exit') rpExit(); else if (ck === 'rw') startReplay(idxAt(mx)); return; }
    if (!t.closest('.gh-hch-cm')) cmClose();
    var tb = t.closest('.gh-hch-tl button'); if (tb && cur) { tool = tb.getAttribute('data-tl'); chost().querySelector('.gh-hch').classList.toggle('gh-tpan', tool === 'pan'); drawChart(); return; }
    if (t.closest('.gh-hch-rwb') && cur) { if (cur.rp) rpExit(); else rpPick(); return; }
    var rb = t.closest('.gh-hch-rp button'); if (rb && cur) { var rk = rb.getAttribute('data-rp'), sk = rb.getAttribute('data-sp');
      if (sk) { rpSpeed = +sk; if (cur.rp && cur.rp.on) rpPlay(true); else drawChart(); } else if (rk === 'play') { if (cur.rp && cur.rp.e >= cur.hist.length - 1) return; rpPlay(!(cur.rp && cur.rp.on)); } else if (rk === 'step') { rpPlay(false); rpStep(); } else if (rk === 'pick') rpPick(); else if (rk === 'exit') rpExit(); return; }
    var zb = t.closest('.gh-hch-zm button'); if (zb && cur) { var zk = zb.getAttribute('data-z'); if (zk === 'reset') { resetView(); } else zoomAt(zk === 'in' ? .7 : 1.43, .5); return; }
    var ty = t.closest('.gh-hch-ty button'); if (ty) { chartType = ty.getAttribute('data-ty'); drawChart(); return; }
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
    if (e.key === 'Escape' && document.querySelector('.gh-hch-cm')) { cmClose(); return; }
    if (e.key === 'Escape' && focus && cur && cur.rp) { rpExit(); return; }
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
  var chartType = 'line', cur = null;
  var IVS = [['1s', 1 / 3600, '1 second'], ['1m', 1 / 60, '1 minute'], ['5m', 5 / 60, '5 minutes'], ['15m', .25, '15 minutes'], ['1h', 1, '1 hour'], ['4h', 4, '4 hours'], ['1D', 24, '1 day'], ['1W', 168, '1 week'], ['1M', 720, '1 month']], IV = {};
  IVS.forEach(function (r) { IV[r[0]] = r[1]; });
  var ivKey = '1h'; try { var sv = localStorage.getItem('gh-hiv'); if (IV[sv]) ivKey = sv; } catch (x) {}
  function seed(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return function () { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1e6) / 1e6; }; }
  function num(t) { return parseFloat(String(t).replace(/[^0-9.\-+]/g, '')) || 0; }
  function fp(x) { if (!x) return '0'; if (Math.abs(x) < 1e-4) { var z = -Math.floor(Math.log10(Math.abs(x))) - 1, sg = Math.round(Math.abs(x) * Math.pow(10, z + 3)); if (sg >= 1000) { z--; sg = Math.round(sg / 10); } return (x < 0 ? '-' : '') + '0.0' + String(z).split('').map(function (c) { return '₀₁₂₃₄₅₆₇₈₉'[+c]; }).join('') + sg; } var d = Math.max(2, -Math.floor(Math.log10(Math.abs(x))) + 2); return x.toFixed(Math.min(12, d)); }
  function readCard(c) {
    var q = function (s) { var el = c.querySelector(s); return el ? el.textContent.trim() : ''; };
    var dd = c.querySelectorAll('.gh-hc-dl dd'), val = num(q('.gh-hc-val')), pnl = num(dd[2] ? dd[2].textContent : '0'), price = num(dd[1] ? dd[1].textContent : '0');
    return { nm: q('.gh-hc-nm'), tk: q('.gh-hc-tk'), val: val, pnl: pnl, price: price, bal: dd[0] ? dd[0].textContent.trim() : '', chg: num(q('.gh-hc-chg')) / 100, cost: val - pnl, entry: price * (val - pnl) / val, pfp: (c.querySelector('.gh-hc-pfp') || {}).style ? c.querySelector('.gh-hc-pfp').getAttribute('style') : '', ini: q('.gh-hc-pfp') };
  }
  /* one long sample history per token: 180 days of hourly prices, ending at today's price */
  var HRS = 24 * 180;
  /* finer-than-hourly prices: smooth seeded noise between the hourly points (sample data) */
  function hsh(k, sd) { var x = Math.imul((k | 0) ^ sd, 2654435761) ^ (k / 4294967296 | 0); x ^= x >>> 15; x = Math.imul(x, 2246822519); x ^= x >>> 13; return ((x >>> 0) / 4294967295) * 2 - 1; }
  function vn(x, sd) { var i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hsh(i, sd) * (1 - u) + hsh(i + 1, sd) * u; }
  function P(t) { var h = cur.hist, n = h.length - 1; if (t <= 0) return h[0]; if (t >= n) return h[n]; var i = Math.floor(t), f = t - i;
    var base = Math.log(h[i]) * (1 - f) + Math.log(h[i + 1]) * f, sd = cur.sd, nz = .009 * vn(t * 4, sd) + .006 * vn(t * 30, sd + 7), hf = .004 * vn(t * 240, sd + 13) + .0025 * vn(t * 3600, sd + 29) + .001 * vn(t * 36000, sd + 31);
    return Math.exp(base + nz * Math.sin(Math.PI * f) + hf * Math.min(1, (n - t) * 120, t * 120)); }
  function history(d) {
    var rnd = seed(d.tk + 'hist'), n = HRS, p24 = d.price / (1 + d.chg), start = d.entry * (.3 + rnd() * .35), i;
    var bridge = function (from, to, len, vol) { var w = [0]; for (i = 1; i < len; i++) w.push(w[i - 1] + (rnd() - .5) * 2 * vol * (1 + (rnd() < .01 ? 6 : 0))); var la = Math.log(from), lb = Math.log(to), out = []; for (i = 0; i < len; i++) { var t = i / (len - 1); out.push(Math.exp(la + (lb - la) * t + w[i] - w[len - 1] * t)); } return out; };
    var a = bridge(start, p24, n - 24, .014), z = bridge(p24, d.price, 25, .012);
    return a.concat(z.slice(1));
  }
  function series(d) { return cur && cur.d === d && cur.hist ? cur.hist : history(d); }
  function panel() {
    var h = chost(), p = h.querySelector('.gh-hch');
    if (!p) {
      p = document.createElement('div'); p.className = 'gh-hch'; p.setAttribute('role', 'region'); p.setAttribute('aria-label', 'Token chart (sample data)');
      p.innerHTML = '<div class="gh-hch-hd"><div class="gh-hch-id"><span class="gh-hch-pfp" aria-hidden="true"></span><div><div class="gh-hch-nm"></div><div class="gh-hch-sub"></div></div></div>' +
        '<div class="gh-hch-px"><div class="gh-hch-now"></div><div class="gh-hch-chg"></div></div>' +
        '<button type="button" class="gh-hch-x" aria-label="Close chart">×</button></div>' +
        '<div class="gh-hch-bar"><label class="gh-hch-ivw"><span class="gh-vh">Timeframe</span><select class="gh-hch-iv" aria-label="Timeframe">' + IVS.map(function (r) { return '<option value="' + r[0] + '" title="' + r[2] + '" aria-label="' + r[2] + '">' + r[0] + '</option>'; }).join('') + '</select><svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M3 6l5 5 5-5"/></svg></label>' +
        '<div class="gh-hch-tl" role="group" aria-label="Drag tool"><button type="button" data-tl="sel" title="Select: drag across the chart to zoom into that stretch"><svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2.2 1.8" aria-hidden="true"><rect x="2" y="3" width="12" height="10" rx="1"/></svg>Select</button><button type="button" data-tl="pan" title="Pan: drag to move along the chart"><svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M8 1.5v13M1.5 8h13M8 1.5l-2 2M8 1.5l2 2M8 14.5l-2-2M8 14.5l2-2M1.5 8l2-2M1.5 8l2 2M14.5 8l-2-2M14.5 8l-2 2"/></svg>Pan</button></div>' +
        '<button type="button" class="gh-hch-rwb" title="Rewind: pick a point and replay the chart from there"><svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M7.5 3.5v9L1.5 8zM14.5 3.5v9L8.5 8z"/></svg>Rewind</button>' +
        '<div class="gh-hch-zm" role="group" aria-label="Zoom"><button type="button" data-z="out" aria-label="Zoom out">−</button><button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="reset">Reset</button></div>' +
        '<div class="gh-hch-rg gh-hch-ty" role="group" aria-label="Chart type"><button type="button" data-ty="line">Line</button><button type="button" data-ty="candles">Candles</button></div></div>' +
        '<div class="gh-hch-cv"><canvas></canvas><div class="gh-hch-tip" aria-hidden="true"></div><div class="gh-hch-rphint" aria-live="polite">Drag the line back to where you want to start, then let go</div></div>' +
        '<div class="gh-hch-rp" role="group" aria-label="Rewind controls"><span class="gh-hch-rpl">Rewind</span><button type="button" data-rp="play" aria-label="Play"></button><button type="button" data-rp="step" aria-label="Step forward" title="Step forward"><svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M3 3l8 5-8 5zM12 3h2v10h-2z"/></svg></button><span class="gh-hch-sp" role="group" aria-label="Speed">' + [1, 3, 10].map(function (x) { return '<button type="button" data-sp="' + x + '">' + x + 'x</button>'; }).join('') + '</span><span class="gh-hch-rpt"></span><button type="button" data-rp="pick" title="Pick a new start point">New start</button><button type="button" data-rp="exit">Exit rewind</button></div>' +
        '<div class="gh-hch-ft"><span class="gh-hch-note">Scroll to zoom · Pan: drag any direction · Select: drag to zoom in · right-click / two-finger click for Reset · double-click to reset · sample data</span></div>';
      h.appendChild(p);
      var pb = document.createElement('div'); pb.className = 'gh-hpnl'; pb.innerHTML = '<button type="button" class="gh-hch-pnl"><svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="2" y="3" width="12" height="10" rx="1.5"/><path d="M4.5 10l2.5-3 2 2 2.5-3.5"/></svg>Generate PnL card</button>'; h.appendChild(pb);
      var ib = document.createElement('div'); ib.className = 'gh-hinfo'; ib.setAttribute('aria-label', 'Token info (sample data)'); h.appendChild(ib);
      var cv = p.querySelector('canvas');
      p.querySelector('.gh-hch-iv').addEventListener('change', function (e) { ivKey = e.target.value; try { localStorage.setItem('gh-hiv', ivKey); } catch (x) {} if (cur) { if (cur.rp) rpPlay(false); resetView(); } });
      cv.addEventListener('mousemove', function (e) { if (!drag) hover(e); });
      cv.addEventListener('mouseleave', function () { if (cur) cur.hx = null; drawChart(); });
      cv.addEventListener('wheel', function (e) { if (!cur) return; e.preventDefault(); var r = cv.getBoundingClientRect(), f = Math.max(0, Math.min(1, (e.clientX - r.left - 8) / (r.width - 84)));
        var dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
        if (dx) panBy(dx / (r.width - 84)); else zoomAt(Math.exp(e.deltaY * (e.ctrlKey ? .01 : .0015)), f); }, { passive: false });
      var px = function (e) { return e.clientX - cv.getBoundingClientRect().left; };
      cv.addEventListener('pointerdown', function (e) { if (!cur || e.button) return; var x = px(e), w = cv.getBoundingClientRect().width - 84; cv.setPointerCapture(e.pointerId); cur.hx = null;
        if (cur.rp && cur.rp.pick) { drag = { k: 'rw' }; cur.rp.px = idxAt(x); drawChart(); return; }
        if (tool === 'sel' && !e.shiftKey && e.pointerType !== 'touch') { drag = { k: 'sel', x0: x, x1: x }; return; }
        drag = { k: 'pan', x: e.clientX, y: e.clientY, yo: cur.yo || 0, a: cur.a, b: cur.b, w: w, h: cv.getBoundingClientRect().height - 32 }; cv.style.cursor = 'grabbing'; });
      cv.addEventListener('pointermove', function (e) { if (!drag || !cur) return;
        if (drag.k === 'rw') { cur.rp.px = idxAt(px(e)); drawChart(); return; }
        if (drag.k === 'sel') { drag.x1 = px(e); drawChart(); return; }
        var sp = drag.b - drag.a, sh = -(e.clientX - drag.x) / drag.w * sp; cur.yo = drag.yo + (e.clientY - drag.y) / drag.h; setWin(drag.a + sh, drag.b + sh, true); });
      var up = function () { var d0 = drag; drag = null; cv.style.cursor = ''; if (!d0 || !cur) return;
        if (d0.k === 'rw') { startReplay(cur.rp.px); return; }
        if (d0.k === 'sel') { var x0 = Math.min(d0.x0, d0.x1), x1 = Math.max(d0.x0, d0.x1); if (x1 - x0 > 8) setWin(idxAt(x0, 1), idxAt(x1, 1)); else drawChart(); } };
      cv.addEventListener('pointerup', up);
      cv.addEventListener('contextmenu', function (e) { if (!cur) return; e.preventDefault(); cmClose(); var m = document.createElement('div'); m.className = 'gh-hch-cm'; m.setAttribute('role', 'menu');
        m.innerHTML = '<button type="button" role="menuitem" data-cm="reset"><svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M2.5 8a5.5 5.5 0 1 0 1.6-3.9M2.5 2.5v3h3"/></svg>Reset chart view</button>' + (cur.rp ? '<button type="button" role="menuitem" data-cm="exit">Exit rewind</button>' : '<button type="button" role="menuitem" data-cm="rw">Rewind from here</button>');
        var box = cv.parentNode, r = box.getBoundingClientRect(); box.appendChild(m); m.style.left = Math.min(r.width - m.offsetWidth - 4, e.clientX - r.left) + 'px'; m.style.top = Math.min(r.height - m.offsetHeight - 4, e.clientY - r.top) + 'px'; m.dataset.x = e.clientX - cv.getBoundingClientRect().left; m.querySelector('button').focus(); });
      cv.addEventListener('pointercancel', function () { drag = null; cv.style.cursor = ''; drawChart(); });
      cv.addEventListener('dblclick', function () { if (cur && !(cur.rp && cur.rp.pick)) { resetView(); } });
    }
    return p;
  }
  var drag = null, tool = 'pan';
  function resetView() { if (!cur) return; cur.fit = true; cur.yo = 0; drawChart(); }
  function minSpan() { return Math.max(IV[ivKey] * 8, 1 / 120); }
  function cmClose() { var m = document.querySelector('.gh-hch-cm'); if (m) m.remove(); }
  function idxAt(x, raw) { var cv = chost().querySelector('.gh-hch canvas'), pw = cv.clientWidth - 84, f = Math.max(0, Math.min(1, (x - 8) / pw)), i = cur.a + f * (cur.b - cur.a); if (raw) return i; i = Math.round(i); var lim = cur.hist.length - 1 - IV[ivKey]; if (cur.b - cur.a > 200) i = Math.round(i); else i = Math.round(i / IV[ivKey]) * IV[ivKey]; return Math.max(IV[ivKey] * 4, Math.min(lim, i)); }
  function setWin(a, b) { var n = cur.hist.length - 1, sp = Math.max(minSpan(), Math.min(n * 10, b - a)), keep = Math.min(6, sp * .05); if (a > n - keep) a = n - keep; if (a + sp < keep) a = keep - sp; cur.a = a; cur.b = a + sp; cur.fit = false; drawChart(); }
  /* ---- Rewind (bar replay): hide everything after a chosen point, then play it forward ---- */
  var rpT = null, rpSpeed = 1;
  function rpStop() { clearInterval(rpT); rpT = null; if (cur && cur.rp) cur.rp.on = false; }
  function rpPick() { if (!cur) return; rpStop(); var p = chost().querySelector('.gh-hch'); cur.rp = { pick: true, px: Math.round(cur.a + (cur.b - cur.a) * .7), e: cur.rp ? cur.rp.e : null }; p.classList.add('gh-rpick'); p.classList.add('gh-rpon'); drawChart(); }
  function startReplay(i) { var p = chost().querySelector('.gh-hch'); cur.rp = { pick: false, e: i, on: false }; p.classList.remove('gh-rpick');
    var sp = cur.b - cur.a; if (i > cur.b - sp * .2 || i < cur.a + sp * .2) { var a = i - sp * .75; cur.a = a; cur.b = a + sp; setWin(a, a + sp); } else drawChart(); rpPlay(true); }
  function rpStepN() { var iv = IV[ivKey]; return Math.max(1, Math.round((cur.b - cur.a) / 160 / iv)) * iv; }
  function rpStep() { if (!cur || !cur.rp || cur.rp.pick) return; var n = cur.hist.length - 1; cur.rp.e = Math.min(n, cur.rp.e + rpStepN());
    var sp = cur.b - cur.a; if (cur.rp.e > cur.b - sp * .15 && cur.b < n) { var a = Math.min(n - sp, cur.rp.e - sp * .85); cur.a = a; cur.b = a + sp; cur.fit = false; }
    if (cur.rp.e >= n) rpStop(); drawChart(); }
  function rpPlay(on) { if (!cur || !cur.rp || cur.rp.pick) return; clearInterval(rpT); rpT = null; cur.rp.on = on && cur.rp.e < cur.hist.length - 1; if (cur.rp.on) rpT = setInterval(rpStep, Math.round(360 / rpSpeed)); drawChart(); }
  function rpExit() { rpStop(); if (!cur) return; cur.rp = null; var p = chost().querySelector('.gh-hch'); p.classList.remove('gh-rpick'); p.classList.remove('gh-rpon'); drawChart(); }
  function zoomAt(k, f) { var sp = cur.b - cur.a, ns = Math.max(minSpan(), Math.min((cur.hist.length - 1) * 10, sp * k)), c = cur.a + sp * f; setWin(c - ns * f, c - ns * f + ns); }
  function panBy(fr) { var sp = cur.b - cur.a; setWin(cur.a + fr * sp, cur.b + fr * sp); }
  function openChart(c) {
    var was = focus && cur, pv0 = chost().querySelector('.gh-pnlv'); if (pv0) pv0.remove(); rpStop(); var pp0 = chost().querySelector('.gh-hch'); if (pp0) { pp0.classList.remove('gh-rpick'); pp0.classList.remove('gh-rpon'); } cur = { d: readCard(c), hx: null }; cur.hist = history(cur.d); cur.sd = Math.floor(seed(cur.d.tk + 'fine')() * 1e6); cur.fit = true; tool = 'pan'; focus = true; lay();
    var p = panel(), d = cur.d; p.classList.add('gh-tpan'); lay();
    p.querySelector('.gh-hch-pfp').setAttribute('style', d.pfp); p.querySelector('.gh-hch-pfp').textContent = d.ini;
    p.querySelector('.gh-hch-nm').textContent = d.nm; p.querySelector('.gh-hch-sub').textContent = d.tk + ' · holding ' + d.bal + ' · worth ' + d.val.toFixed(2) + ' ETH';
    p.querySelector('.gh-hch-now').textContent = fp(d.price) + ' ETH';
    fillInfo(d);
    requestAnimationFrame(function () { p.classList.add('on'); drawChart(); setTimeout(drawChart, 380); var x = p.querySelector('.gh-hch-x'); if (x && !was) x.focus(); });
  }
  function big(n) { return n >= 1e9 ? (n / 1e9).toFixed(2) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(n >= 1e8 ? 0 : 1) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'K' : String(Math.round(n)); }
  function fillInfo(d) {
    var el = chost().querySelector('.gh-hinfo'); if (!el) return; var r = seed(d.tk + 'info');
    var supply = [1e9, 1e9, 1e9, 5e8, 2.1e8][Math.floor(r() * 5)], mc = supply * d.price, vol = mc * (.08 + r() * .5), holders = Math.round(300 + r() * 4200), ch = d.chg;
    var fees = [['LP', 40, '#5CD68A'], ['Creator', 30, '#CDA77B'], ['Buyback', 20, '#4DA3FF'], ['GHUB', 10, '#C9302C']];
    el.innerHTML = '<div class="gh-hi-hd">Token info <span>sample</span></div>' +
      '<dl class="gh-hi-dl"><div><dt>24h change</dt><dd class="' + (ch >= 0 ? 'gh-up' : 'gh-dn') + '">' + (ch >= 0 ? '+' : '') + (ch * 100).toFixed(1) + '%</dd></div>' +
      '<div><dt>24h volume</dt><dd>' + fp(vol) + ' ETH</dd></div><div><dt>Holders</dt><dd>' + holders.toLocaleString('en-US') + '</dd></div><div><dt>Supply</dt><dd>' + big(supply) + '</dd></div></dl>' +
      '<div class="gh-hi-fee"><div class="gh-hi-ft">Where fees go <span>1% per trade</span></div><div class="gh-hi-bar">' + fees.map(function (f) { return '<i style="width:' + f[1] + '%;background:' + f[2] + '"></i>'; }).join('') + '</div>' +
      '<ul class="gh-hi-lg">' + fees.map(function (f) { return '<li><b style="background:' + f[2] + '"></b>' + f[0] + ' ' + f[1] + '%</li>'; }).join('') + '</ul></div>';
  }
  function closeChart() {
    if (document.querySelector('.gh-schost')) return;
    var h = chost(); if (!h) return; var p = h.querySelector('.gh-hch'); if (p) p.classList.remove('on');
    var pv = h.querySelector('.gh-pnlv'); if (pv) pv.remove(); rpStop(); if (p) { p.classList.remove('gh-rpick'); p.classList.remove('gh-rpon'); }
    focus = false; cur = null; lay(); 
    h.focus();
  }
  function drawChart() {
    var h = chost(), p = h && h.querySelector('.gh-hch'); if (!p || !cur) return;
    var d = cur.d, NF = cur.hist.length, rp = cur.rp, E = rp && !rp.pick ? rp.e : NF - 1, all = cur.hist.slice(0, Math.floor(E) + 1), N = all.length, iv = IV[ivKey];
    if (cur.fit) { var fsp = Math.max(minSpan(), Math.min(NF - 1, iv * 100)), fb = (rp && !rp.pick ? E : NF - 1) + fsp * .04; cur.b = fb; cur.a = fb - fsp; cur.fit = false; }
    var ivs = p.querySelector('.gh-hch-iv'); if (ivs.value !== ivKey) ivs.value = ivKey;
    var Pe = function (t) { return P(Math.min(t, E)); };
    p.querySelectorAll('.gh-hch-tl button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-tl') === tool ? 'true' : 'false'); });
    p.querySelector('.gh-hch-rwb').setAttribute('aria-pressed', rp ? 'true' : 'false');
    var pb = p.querySelector('[data-rp="play"]'), playing = rp && rp.on; pb.innerHTML = playing ? '<svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z"/></svg>Pause' : '<svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M3.5 2l10 6-10 6z"/></svg>Play'; pb.setAttribute('aria-label', playing ? 'Pause' : 'Play'); pb.disabled = !rp || rp.pick;
    p.querySelector('[data-rp="step"]').disabled = !rp || rp.pick || E >= NF - 1;
    p.querySelectorAll('.gh-hch-sp button').forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-sp') === rpSpeed ? 'true' : 'false'); });
    p.querySelectorAll('.gh-hch-ty button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-ty') === chartType ? 'true' : 'false'); });
    var i0 = Math.max(0, Math.min(N - 2, Math.floor(cur.a))), i1 = Math.max(i0 + 1, Math.min(N - 1, Math.ceil(cur.b))), vis = all.slice(i0, i1 + 1);
    var spanH = cur.b - cur.a, fine = spanH < 400, t0 = Math.max(0, cur.a), t1 = Math.max(t0, Math.min(cur.b, E)), smp = [];
    if (fine) { var ns2 = 360; for (var si = 0; si <= ns2; si++) { var st = t0 + (t1 - t0) * si / ns2; smp.push([st, Pe(st)]); } vis = smp.map(function (q2) { return q2[1]; }); }
    var ch = vis[vis.length - 1] / vis[0] - 1, ce = p.querySelector('.gh-hch-chg');
    ce.textContent = (ch >= 0 ? '+' : '') + (ch * 100).toFixed(1) + '% in view · ' + ivKey; ce.className = 'gh-hch-chg ' + (ch >= 0 ? 'gh-up' : 'gh-dn');
    var cv = p.querySelector('canvas'), box = cv.parentNode, W = box.clientWidth, H = box.clientHeight, dpr = window.devicePixelRatio || 1;
    if (!W || !H) return; if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; }
    var g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    var L = 8, R = 76, T = 10, B = 22, pw = W - L - R, ph = H - T - B;
    var lo = Math.min.apply(null, vis), hi = Math.max.apply(null, vis), pad = (hi - lo) * .08 || hi * .05; lo -= pad; hi += pad;
    var zf = spanH / (NF - 1); if (zf > 1) { var mid = (lo + hi) / 2, hr = (hi - lo) / 2 * Math.pow(zf, 1.3); lo = Math.max(0, mid - hr); hi = mid + hr; }
    if (cur.yo) { var yr = hi - lo; lo += cur.yo * yr; hi += cur.yo * yr; }
    var X = function (i) { return L + (i - cur.a) / (cur.b - cur.a) * pw; }, Y = function (v) { return T + (1 - (v - lo) / (hi - lo)) * ph; };
    g.save(); g.font = '11px "Chakra Petch",sans-serif'; g.fillStyle = '#6B6B6B'; g.strokeStyle = '#1E1E1E'; g.lineWidth = 1;
    for (var k = 0; k <= 4; k++) { var v = lo + (hi - lo) * k / 4, y = Math.round(Y(v)) + .5; g.beginPath(); g.moveTo(L, y); g.lineTo(L + pw, y); g.stroke(); g.fillText(fp(v), L + pw + 8, y + 4); }
    var now = Math.floor(Date.now() / 36e5) * 36e5, tAt = function (i) { return new Date(now - (NF - 1 - i) * 36e5); };
    var tOpt = iv < 1 / 60 ? { hour: 'numeric', minute: '2-digit', second: '2-digit' } : iv < 1 ? { hour: 'numeric', minute: '2-digit' } : { hour: 'numeric' };
    var fmtFull = function (i) { var t = tAt(i); return t.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ', ' + t.toLocaleTimeString('en-US', tOpt); };
    p.querySelector('.gh-hch-now').textContent = fp(Pe(E)) + ' ETH';
    p.querySelector('.gh-hch-rpt').textContent = rp ? (rp.pick ? 'Start: ' + fmtFull(rp.px) : fmtFull(E) + (E >= NF - 1 ? ' · caught up' : '')) : '';
    var fmtT = spanH <= .15 ? function (t) { return t.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit' }); } : spanH <= 8 ? function (t) { return t.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); } : spanH <= 48 ? function (t) { return t.toLocaleTimeString('en-US', { hour: 'numeric' }); } : spanH <= 24 * 120 ? function (t) { return t.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); } : spanH <= 24 * 365 * 3 ? function (t) { return t.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }); } : function (t) { return String(t.getFullYear()); };
    var ticks = Math.max(2, Math.min(7, Math.floor(pw / 110)));
    for (var q = 0, lastT = ''; q <= ticks; q++) { var ti = cur.a + (cur.b - cur.a) * q / ticks, txt = fmtT(tAt(ti)); if (txt === lastT) continue; lastT = txt; var tw = g.measureText(txt).width, tx = Math.max(L, Math.min(L + pw - tw, X(ti) - tw / 2)); g.fillText(txt, tx, H - 6); }
    g.beginPath(); g.rect(L, T - 2, pw, ph + 4); g.clip();
    var up = ch >= 0, col = up ? '#5CD68A' : '#F26B5E';
    if (chartType === 'candles') {
      var per = iv * Math.max(1, Math.ceil(spanH / (pw / 4) / iv)), cw = Math.max(1, pw * per / spanH * .7);
      for (var s0 = Math.max(0, Math.floor(cur.a / per) * per); s0 < Math.min(cur.b, E); s0 += per) {
        var seg;
        if (per >= 1) { var j0 = Math.max(0, Math.round(s0)), j1 = Math.min(N - 1, Math.round(s0 + per)); if (j1 <= j0) continue; seg = all.slice(j0, j1 + 1); }
        else { seg = []; var se = Math.min(s0 + per, E); for (var m2 = 0; m2 <= 8; m2++) seg.push(Pe(s0 + (se - s0) * m2 / 8)); }
        var o = seg[0], cl = seg[seg.length - 1], hiV = Math.max.apply(null, seg), loV = Math.min.apply(null, seg), cx = X(s0 + per / 2), upC = cl >= o, cc2 = upC ? '#5CD68A' : '#F26B5E';
        g.strokeStyle = cc2; g.lineWidth = 1; g.beginPath(); g.moveTo(Math.round(cx) + .5, Y(hiV)); g.lineTo(Math.round(cx) + .5, Y(loV)); g.stroke();
        var y1 = Y(Math.max(o, cl)), y2 = Y(Math.min(o, cl)); g.fillStyle = cc2; g.fillRect(cx - cw / 2, y1, cw, Math.max(1.5, y2 - y1));
      }
    } else {
      var path = [], stepI = Math.max(1, (i1 - i0) / (pw * 1.5));
      if (fine) { var lstep = Math.max(iv, (t1 - t0) / pw); for (var lt = Math.floor(t0 / iv) * iv; lt < t1; lt += lstep) path.push([X(Math.max(t0, lt)), Y(Pe(Math.max(t0, lt)))]); path.push([X(t1), Y(Pe(t1))]); }
      else for (var fi = i0; fi <= i1; fi += stepI) { var ii = Math.round(fi), b2 = Math.min(i1, Math.round(fi + stepI)), mx = all[ii], mn = all[ii]; for (var z = ii; z <= b2; z++) { if (all[z] > mx) mx = all[z]; if (all[z] < mn) mn = all[z]; } path.push([X(ii), Y(all[ii])]); if (stepI > 1) { path.push([X(ii), Y(mx)]); path.push([X(ii), Y(mn)]); } }
      if (!fine) path.push([X(i1), Y(all[i1])]);
      var grd = g.createLinearGradient(0, T, 0, T + ph); grd.addColorStop(0, up ? 'rgba(92,214,138,.22)' : 'rgba(242,107,94,.22)'); grd.addColorStop(1, 'rgba(0,0,0,0)');
      g.beginPath(); path.forEach(function (pt, i) { i ? g.lineTo(pt[0], pt[1]) : g.moveTo(pt[0], pt[1]); }); g.lineTo(path[path.length - 1][0], T + ph); g.lineTo(path[0][0], T + ph); g.closePath(); g.fillStyle = grd; g.fill();
      g.beginPath(); path.forEach(function (pt, i) { i ? g.lineTo(pt[0], pt[1]) : g.moveTo(pt[0], pt[1]); }); g.strokeStyle = col; g.lineWidth = 2; g.lineJoin = 'round'; g.stroke();
      if (cur.b >= E) { g.fillStyle = col; g.beginPath(); g.arc(X(E), Y(Pe(E)), 4, 0, 7); g.fill(); }
    }
    var ey = d.noEntry ? -1 : Y(d.entry); if (ey > T && ey < T + ph) { g.setLineDash([4, 4]); g.strokeStyle = '#CDA77B'; g.lineWidth = 1; g.beginPath(); g.moveTo(L, ey); g.lineTo(L + pw, ey); g.stroke(); g.setLineDash([]); g.fillStyle = '#CDA77B'; g.font = '11px "Chakra Petch",sans-serif'; g.fillText('Your avg entry', L + 6, ey - 6); }
    if (rp && !rp.pick && E < NF - 1) { var ex = X(E); g.fillStyle = 'rgba(12,12,12,.55)'; g.fillRect(ex, T - 2, L + pw - ex, ph + 4); g.strokeStyle = 'rgba(77,163,255,.7)'; g.lineWidth = 1; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(Math.round(ex) + .5, T); g.lineTo(Math.round(ex) + .5, T + ph); g.stroke(); g.setLineDash([]); }
    if (rp && rp.pick) { var rx = Math.round(X(rp.px)) + .5; g.fillStyle = 'rgba(77,163,255,.08)'; g.fillRect(rx, T - 2, L + pw - rx, ph + 4); g.strokeStyle = '#4DA3FF'; g.lineWidth = 2; g.beginPath(); g.moveTo(rx, T - 2); g.lineTo(rx, T + ph + 2); g.stroke();
      g.fillStyle = '#4DA3FF'; g.beginPath(); g.moveTo(rx - 7, T + ph / 2 - 9); g.lineTo(rx + 7, T + ph / 2 - 9); g.lineTo(rx + 7, T + ph / 2 + 9); g.lineTo(rx - 7, T + ph / 2 + 9); g.closePath(); g.fill(); g.fillStyle = '#0C0C0C'; g.fillRect(rx - 3, T + ph / 2 - 4, 1.5, 8); g.fillRect(rx + 1.5, T + ph / 2 - 4, 1.5, 8); }
    if (drag && drag.k === 'sel') { var sx0 = Math.max(L, Math.min(drag.x0, drag.x1)), sx1 = Math.min(L + pw, Math.max(drag.x0, drag.x1)); g.fillStyle = 'rgba(205,167,123,.14)'; g.fillRect(sx0, T - 2, sx1 - sx0, ph + 4); g.strokeStyle = 'rgba(205,167,123,.8)'; g.lineWidth = 1; g.strokeRect(Math.round(sx0) + .5, T - 1.5, Math.round(sx1 - sx0), ph + 3); }
    var tip = p.querySelector('.gh-hch-tip');
    if (cur.hx != null && cur.hx >= L && cur.hx <= L + pw && !(rp && rp.pick) && cur.hx <= X(E) + 2 && cur.hx >= X(0) - 2) { var hs = spanH > 400 ? 1 : iv, i2 = Math.max(0, Math.min(E, Math.round((cur.a + (cur.hx - L) / pw * spanH) / hs) * hs)), hx = X(i2), pv2 = Pe(i2), hy = Y(pv2);
      g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(hx, T); g.lineTo(hx, T + ph); g.stroke(); g.fillStyle = '#F2F2F2'; g.beginPath(); g.arc(hx, hy, 3.5, 0, 7); g.fill();
      var tt = tAt(i2); tip.style.display = 'block'; tip.textContent = fp(pv2) + ' ETH · ' + tt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' ' + tt.toLocaleTimeString('en-US', tOpt);
      tip.style.left = Math.min(W - 200, Math.max(0, hx - 80)) + 'px'; tip.style.top = Math.max(0, Math.min(H - 52, hy - 34)) + 'px';
    } else tip.style.display = 'none';
    g.restore();
  }
  function hover(e) { if (!cur) return; var r = e.currentTarget.getBoundingClientRect(); cur.hx = e.clientX - r.left; drawChart(); }
  window.addEventListener('resize', function () { if (focus) drawChart(); });

  /* ---- Generate PnL card: a shareable PNG for this position. Sample data. ---- */
  function pnlCard() {
    if (!cur) return; var d = cur.d, h = chost(), W = 1200, H = 675, c = document.createElement('canvas'); c.width = W; c.height = H; var g = c.getContext('2d');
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

  /* ---- Holder rewards: demo claims (sample data, nothing is sent) ---- */
  function rwNum(t) { return parseFloat(String(t).replace(/[^0-9.]/g, '')) || 0; }
  function rwFmt(n, u) { return u === 'ETH' ? n.toFixed(4) : Math.round(n).toLocaleString('en-US'); }
  function rwTotals() {
    var p = { GHUB: 0, ETH: 0 }, c = { GHUB: 0, ETH: 0 };
    document.querySelectorAll('.gh-rwr').forEach(function (r) { var u = r.getAttribute('data-unit'); p[u] += rwNum(r.querySelector('.gh-rwp').textContent); c[u] += rwNum(r.querySelector('.gh-rwc').textContent); });
    var j = function (o) { var a = []; if (o.GHUB) a.push(rwFmt(o.GHUB, 'GHUB') + ' GHUB'); if (o.ETH) a.push(rwFmt(o.ETH, 'ETH') + ' ETH'); return a.join(' + ') || 'Nothing yet'; };
    var t = document.querySelector('.gh-rwtot'), ct = document.querySelector('.gh-rwct'), all = document.querySelector('.gh-rwall');
    if (t) { t.textContent = j(p); t.style.color = p.GHUB || p.ETH ? '#5CD68A' : '#6B6B6B'; } if (ct) ct.textContent = j(c); if (all) { all.disabled = !(p.GHUB || p.ETH); all.textContent = all.disabled ? 'All claimed' : 'Claim all'; }
  }
  function rwClaim(r) { var u = r.getAttribute('data-unit'), pe = r.querySelector('.gh-rwp'), ce = r.querySelector('.gh-rwc'), b = r.querySelector('.gh-rwb'), v = rwNum(pe.textContent); if (!b || !v) return 0;
    ce.textContent = rwFmt(rwNum(ce.textContent) + v, u) + ' ' + u; pe.textContent = '0 ' + u; pe.style.color = '#6B6B6B'; b.disabled = true; b.textContent = 'Claimed'; return v; }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target : null; if (!t) return;
    var b = t.closest('.gh-rwr .gh-rwb'), a = t.closest('.gh-rwall'), m = document.querySelector('.gh-rwmsg');
    if (b) { var r = b.closest('.gh-rwr'), nm = r.querySelector('b').textContent; rwClaim(r); rwTotals(); if (m) m.textContent = 'Claimed your ' + nm + ' rewards (demo, nothing was sent).'; }
    else if (a) { document.querySelectorAll('.gh-rwr').forEach(rwClaim); rwTotals(); if (m) m.textContent = 'Claimed all rewards (demo, nothing was sent).'; }
  });
  /* sale page: same chart, opened inline for the token in the URL (?t=name&k=ticker&mc=marketcap) */
  function openSale() {
    var host = document.querySelector('.gh-schost'); if (!host) return;
    var q = new URLSearchParams(location.search), h1 = document.querySelector('h1'), nm = q.get('t') || 'Thunder Dumpling', tk = q.get('k') || (q.get('t') ? '' : 'DUMPL') || ('$' + nm.replace(/[^A-Za-z]/g, '').slice(0, 5).toUpperCase());
    if (tk.charAt(0) !== '$') tk = '$' + tk;
    var r = seed(tk + 'sale'), mc = +q.get('mc') || Math.round(8000 + r() * 60000), price = mc / 1e9 / 3500, chg = (r() - .35) * .6;
    var ini = nm.replace(/[^A-Za-z ]/g, '').split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase() || tk.slice(1, 3);
    var hu = Math.floor(r() * 360), pfp = 'background:linear-gradient(135deg,hsl(' + hu + ',70%,55%),hsl(' + ((hu + 60) % 360) + ',70%,35%))';
    var d = { nm: nm, tk: tk, val: 0, pnl: 0, price: price, bal: '', chg: chg, cost: 0, entry: price * (.5 + r() * .3), noEntry: true, pfp: pfp, ini: ini };
    cur = { d: d, hx: null }; cur.hist = history(d); cur.sd = Math.floor(seed(tk + 'fine')() * 1e6); cur.fit = true; tool = 'pan'; focus = true;
    var p = panel(); p.classList.add('gh-tpan');
    p.querySelector('.gh-hch-pfp').setAttribute('style', pfp); p.querySelector('.gh-hch-pfp').textContent = ini;
    p.querySelector('.gh-hch-nm').textContent = nm; p.querySelector('.gh-hch-sub').textContent = tk + ' · MC $' + big(mc) + ' · sample data';
    p.querySelector('.gh-hch-now').textContent = fp(price) + ' ETH';
    if (true) { if (h1) h1.textContent = nm; var tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n; while ((n = tw.nextNode())) { if (n.data.indexOf('$[TICKER]') >= 0) n.data = n.data.replace('$[TICKER]', tk); }
      var lg = h1 && h1.parentNode.previousElementSibling; if (lg && !lg.children.length) { lg.setAttribute('style', lg.getAttribute('style') + ';' + pfp + ';display:flex;align-items:center;justify-content:center;font:400 24px "Russo One",sans-serif;color:#fff'); lg.textContent = ini; } document.title = nm + ' · GHUB'; }
    p.classList.add('on'); drawChart();
    if (window.ResizeObserver) new ResizeObserver(function () { drawChart(); }).observe(host);
  }
  var sTries = 0, sIv = setInterval(function () { if (document.querySelector('.gh-schost') || ++sTries > 100) { clearInterval(sIv); openSale(); } }, 60);
  function scHandle() { var h = document.documentElement.getAttribute('data-ghx'), e = document.querySelector('.gh-sch'); var t = h ? '@' + h : 'your linked account'; if (e && e.textContent !== t) e.textContent = t; }
  scHandle(); new MutationObserver(scHandle).observe(document.documentElement, { attributes: true, attributeFilter: ['data-ghx'] });
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('.gh-scb'); if (!b || b.disabled) return;
    var r = b.closest('.gh-scr'), v = r.querySelector('.gh-scv'), nm = r.querySelector('b').textContent, m = document.querySelector('.gh-scmsg');
    b.disabled = true; b.textContent = 'Claimed'; v.style.color = '#8F8F8F'; v.textContent = '0';
    if (m) m.textContent = 'Verified @' + document.documentElement.getAttribute('data-ghx') + ' and claimed from ' + nm + ' (demo, nothing was sent).';
  });
})();
