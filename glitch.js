/* GHUB idle glitches (Dev, 2026-12-14): replaces the red shooting stars.
   When the page sits still for a few seconds, small glitches pop up at random spots on screen:
   a few letters of visible text jolt with a red/gold split, or a thin torn "scan line" slice flickers.
   Any scroll, key, click or real mouse move stops them. Off under reduced motion.
   Testing: ?glitch=fast (short wait, frequent glitches), ?glitch=0 turns them off for this browser, ?glitch=1 back on. */
(function () {
  if (window.__ghGlitch) return; window.__ghGlitch = 1;
  var q = null; try { q = new URLSearchParams(location.search).get('glitch'); } catch (e) {}
  try { if (q === '0' || q === '1') localStorage.setItem('ghGlitch', q); if (localStorage.getItem('ghGlitch') === '0' && q !== 'fast') return; } catch (e) {}
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var FAST = q === 'fast';
  var WAIT = FAST ? 500 : 2500;            // ms of stillness before glitches start
  var GAP_MIN = FAST ? 1000 : 5000, GAP_MAX = GAP_MIN; // ms between glitches (Dev: once every 5 s)
  var RED = '#C9302C', GOLD = '#CDA77B';

  var st = document.createElement('style');
  st.textContent =
    '@keyframes gh-glt{0%{transform:translateX(-3px) skewX(-6deg);text-shadow:3px 0 ' + RED + ',-3px 0 ' + GOLD + ';clip-path:inset(0 0 52% 0)}'
    + '20%{transform:translateX(3px);text-shadow:-3px 0 ' + RED + ',2px 0 ' + GOLD + ';clip-path:inset(40% 0 0 0)}'
    + '40%{transform:none;opacity:.35;clip-path:none;text-shadow:none}'
    + '60%{opacity:1;transform:translateX(-2px) skewX(4deg);text-shadow:2px 0 ' + RED + ';clip-path:inset(20% 0 30% 0)}'
    + '80%{transform:translateX(1px);text-shadow:-1px 0 ' + GOLD + ';clip-path:none}100%{opacity:0}}'
    + '.gh-glt{position:fixed;z-index:10000;pointer-events:none;white-space:pre;animation:gh-glt .5s steps(1) 1 both}'
    + '@keyframes gh-gls{0%{transform:translateX(0);opacity:.9}25%{transform:translateX(-7px);opacity:.5}50%{transform:translateX(5px);opacity:1}75%{transform:translateX(-2px) scaleX(.6);opacity:.6}100%{opacity:0}}'
    + '.gh-gls{position:fixed;z-index:10000;pointer-events:none;animation:gh-gls .32s steps(1) 1 both;mix-blend-mode:screen}';
  (document.head || document.documentElement).appendChild(st);

  var last = performance.now(), timer = 0, mx = -1, my = -1;
  function busy() { return document.hidden || (window.ghBusy && window.ghBusy()); }
  function stir() { last = performance.now(); clearTimeout(timer); timer = setTimeout(tick, WAIT); }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  // a few letters of some visible text jolt
  function textGlitch() {
    var root = document.querySelector('.gh-root') || document.body, VW = innerWidth, VH = innerHeight, cands = [];
    var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n, seen = 0;
    for (n = tw.nextNode(); n && seen < 1500; n = tw.nextNode()) {
      seen++;
      var t = n.textContent; if (!t || t.trim().length < 2) continue;
      var p = n.parentElement; if (!p || p.closest('select,option,script,style,input,textarea,.gh-pulse,[aria-hidden="true"]')) continue;
      var rg = document.createRange(); rg.selectNodeContents(n); var r = rg.getBoundingClientRect();
      if (!r.width || r.bottom < 0 || r.top > VH || r.right < 0 || r.left > VW) continue;
      cands.push(n);
    }
    if (!cands.length) return false;
    var node = cands[Math.floor(Math.random() * cands.length)], txt = node.textContent;
    var len = 1 + Math.floor(Math.random() * 4), start = Math.floor(Math.random() * Math.max(1, txt.length - len + 1));
    var cs = getComputedStyle(node.parentElement), made = 0;
    for (var o = start; o < Math.min(txt.length, start + len); o++) {
      if (!txt[o].trim()) continue;
      var rg2 = document.createRange(); rg2.setStart(node, o); rg2.setEnd(node, o + 1);
      var b = rg2.getBoundingClientRect(); if (!b.width || b.top < 0 || b.bottom > VH) continue;
      var el = document.createElement('span'); el.className = 'gh-glt'; el.textContent = txt[o];
      el.style.cssText = 'left:' + b.left + 'px;top:' + b.top + 'px;width:' + b.width + 'px;height:' + b.height + 'px;line-height:' + b.height + 'px;font:' + cs.font
        + ';letter-spacing:' + cs.letterSpacing + ';color:' + cs.color + ';text-transform:' + cs.textTransform + ';background:#0C0C0C;animation-delay:' + Math.round(Math.random() * 60) + 'ms';
      document.body.appendChild(el); made++;
      (function (e) { setTimeout(function () { e.remove(); }, 650); })(el);
    }
    return made > 0;
  }

  // a small torn scan-line slice: 2-3 thin bars
  function sliceGlitch() {
    var VW = innerWidth, VH = innerHeight, x = rnd(20, VW - 180), y = rnd(60, VH - 60), bars = 2 + Math.floor(Math.random() * 2);
    for (var i = 0; i < bars; i++) {
      var el = document.createElement('div'), c = [RED, GOLD, 'rgba(255,255,255,.55)'][Math.floor(Math.random() * 3)];
      el.className = 'gh-gls';
      el.style.cssText = 'left:' + (x + rnd(-18, 18)) + 'px;top:' + (y + i * rnd(3, 9)) + 'px;width:' + rnd(24, 150) + 'px;height:' + (1 + Math.floor(Math.random() * 3)) + 'px;background:' + c
        + ';box-shadow:0 0 6px ' + c + ';animation-delay:' + Math.round(i * 40) + 'ms';
      document.body.appendChild(el);
      (function (e) { setTimeout(function () { e.remove(); }, 480); })(el);
    }
  }

  function tick() {
    if (performance.now() - last < WAIT) { timer = setTimeout(tick, WAIT); return; }
    if (!busy()) { if (Math.random() < 0.6) { if (!textGlitch()) sliceGlitch(); } else sliceGlitch(); }
    timer = setTimeout(tick, rnd(GAP_MIN, GAP_MAX));
  }

  ['scroll', 'wheel', 'touchstart', 'keydown', 'pointerdown', 'resize'].forEach(function (ev) { window.addEventListener(ev, stir, { passive: true, capture: true }); });
  document.addEventListener('pointermove', function (e) { // ignore tiny jitter
    if (mx < 0 || Math.abs(e.clientX - mx) + Math.abs(e.clientY - my) > 6) { mx = e.clientX; my = e.clientY; stir(); }
  }, { passive: true });
  stir();
})();
