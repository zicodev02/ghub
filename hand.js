/* GHUB portfolio: Cards/List switch and the "hand of cards" holdings view. */
(function () {
  var idx = 0, lock = 0, wAcc = 0, wLast = 0, wStep = 0, wT = null;
  function hand() { return document.querySelector('.gh-hand'); }
  function lay() {
    var h = hand(); if (!h) return;
    var cs = h.querySelectorAll('.gh-hc'), n = cs.length, filled = h.querySelectorAll('.gh-hc:not(.gh-hc-e)').length, w = h.clientWidth, step = Math.min(46, Math.max(24, w / 22));
    idx = Math.max(0, Math.min(n - 1, idx));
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
    var nav = h.parentNode, pos = nav.querySelector('.gh-hand-pos');
    if (pos) pos.textContent = (idx < filled ? 'Card ' + (idx + 1) + ' of ' + filled : 'Empty slot') + ' · ' + filled + ' held';
    var b = nav.querySelectorAll('.gh-hand-b'); if (b.length) { b[0].disabled = idx === 0; b[1].disabled = idx === n - 1; }
  }
  function go(dir) { var now = Date.now(); if (now - lock < 220) return; lock = now; idx += dir; lay(); }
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
    if (c && !c.classList.contains('gh-front')) { e.preventDefault(); var cs = [].slice.call(hand().querySelectorAll('.gh-hc')); idx = cs.indexOf(c); lay(); }
  });
  document.addEventListener('wheel', function (e) {
    var h = hand(); if (!h || !h.contains(e.target)) return;
    e.preventDefault(); /* the page never scrolls while the cursor is on the cards */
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
    var h = hand(); if (!h || !h.contains(document.activeElement)) return;
    var dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!dir) return; e.preventDefault();
    var now = Date.now();
    if (!e.repeat) { kGap = 380; kLast = now; lock = 0; go(dir); return; }
    if (now - kLast < kGap) return; kGap = Math.max(55, kGap * .78); kLast = now; fast(kGap); lock = 0; go(dir);
  });
  document.addEventListener('keyup', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') stopHold(); });
  var sx = null;
  document.addEventListener('pointerdown', function (e) { var h = hand(); if (h && h.contains(e.target)) sx = e.clientX; });
  document.addEventListener('pointerup', function (e) { if (sx == null) return; var dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) { lock = 0; go(dx < 0 ? 1 : -1); } });
  window.addEventListener('resize', lay);
  var tries = 0, iv = setInterval(function () {
    if (hand() || ++tries > 100) { clearInterval(iv); var v = 'cards'; try { v = localStorage.getItem('gh-hview') === 'list' ? 'list' : 'cards'; } catch (e) {} setView(v); lay(); }
  }, 50);
})();
