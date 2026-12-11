/* GHUB spotlight (Dev, 2026-12-10; LIVE for everyone since 2026-12-11). On by default on devices with a mouse;
   ?spotlight=0 turns it off in this browser (?spotlight=1 back on; ?spotlight=fast = short timings for testing). When the visitor stays put, everything around the box
   they're on fades very slowly into darkness; scrolling, a key press or a quick flick of the cursor brings it back.
   One fixed layer with a hole (huge box-shadow), so the page itself is never restyled; only opacity animates. */
(function () {
  var q = new URLSearchParams(location.search).get('spotlight');
  try { if (q === '0') localStorage.setItem('ghSpot', '0'); if (q === '1' || q === 'fast') localStorage.removeItem('ghSpot'); } catch (e) {}
  var on = true; try { on = localStorage.getItem('ghSpot') !== '0'; } catch (e) {}
  // it follows the cursor, so only where there is one (phones and tablets keep the normal page)
  if (q !== 'fast' && window.matchMedia && !matchMedia('(hover: hover) and (pointer: fine)').matches) on = false;
  if (!on) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var WAIT = q === 'fast' ? 600 : 3500;        // ms of stillness before the fade starts
  var FADE = q === 'fast' ? 1500 : 22000;       // ms for the fade to reach full darkness (slow enough to go unnoticed)
  var DEEP_FADE = q === 'fast' ? 1500 : 12000; // stage 2: the section itself fades until only its key item is left
  var DARK = 0.82;        // how dark the surroundings get
  var PAD = 80, FEATHER = 80, FLICK = 1.6; // px around the box; soft edge width; cursor speed (px/ms) that counts as a flick

  var st = document.createElement('style');
  // The hole blends into the dark: an inset shadow feathers its edge inward, and a backdrop filter crushes the
  // panel fills inside it (dark greys) to black while text, images and buttons stay bright. No visible box.
  var D = 'rgba(0,0,0,' + DARK + ')';
  st.textContent = '.gh-spl{position:fixed;left:0;top:0;width:0;height:0;z-index:9998;pointer-events:none;border-radius:' + FEATHER + 'px;opacity:0;will-change:opacity;'
    + 'box-shadow:0 0 0 200vmax ' + D + ',inset 0 0 ' + FEATHER + 'px ' + Math.round(FEATHER * .6) + 'px ' + D + ';'
    + 'transition:opacity .35s ease-out}'
    + '.gh-splf{position:fixed;inset:0;z-index:9997;pointer-events:none;opacity:0;-webkit-backdrop-filter:contrast(1.35) brightness(.96);backdrop-filter:contrast(1.35) brightness(.96);transition:opacity .35s ease-out}'
    + '.gh-splf.gh-spl-in{transition:opacity ' + FADE + 'ms cubic-bezier(.4,0,.6,1);opacity:1}'
    + '.gh-spl.gh-spl-in{transition:opacity ' + FADE + 'ms cubic-bezier(.4,0,.6,1),left 1.2s ease,top 1.2s ease,width 1.2s ease,height 1.2s ease;opacity:1}'
    + '.gh-spl2{position:fixed;inset:0;z-index:9998;pointer-events:none;opacity:0;background-size:100% 100%;transition:opacity .35s ease-out}'
    + '.gh-spl2.gh-spl-in{opacity:1}'
    + '.gh-splf{-webkit-mask-size:100% 100%;mask-size:100% 100%}'
    + '@keyframes gh-splj{0%{transform:translateX(-3px) skewX(-4deg);filter:drop-shadow(3px 0 var(--sg1)) drop-shadow(-3px 0 var(--sg2))}22%{transform:translateX(3px);clip-path:inset(34% 0 22% 0);filter:drop-shadow(-2px 0 var(--sg1)) drop-shadow(2px 0 var(--sg2))}44%{transform:none;clip-path:none;filter:none;opacity:.55}66%{opacity:1;transform:translateX(-1px);filter:drop-shadow(2px 0 var(--sg1))}100%{transform:none;filter:none;opacity:1}}'
    + '.gh-splj{--sg1:rgba(201,48,44,.9);--sg2:rgba(205,167,123,.8);animation:gh-splj .5s steps(1) 1 both}'
    + '.gh-splj.gh-splv{--sg1:rgba(181,123,255,.95);--sg2:rgba(90,160,255,.85)}'
    + '@keyframes gh-splz{0%{transform:translateX(-3px) skewX(-6deg);text-shadow:3px 0 var(--sg1),-3px 0 var(--sg2);clip-path:inset(0 0 52% 0)}25%{transform:translateX(3px);text-shadow:-3px 0 var(--sg1),2px 0 var(--sg2);clip-path:inset(38% 0 0 0)}50%{transform:none;opacity:.35;clip-path:none;text-shadow:none}75%{opacity:1;transform:translateX(-1px);text-shadow:2px 0 var(--sg1)}100%{opacity:0}}'
    + '.gh-splc{position:fixed;z-index:9999;pointer-events:none;white-space:pre;--sg1:#C9302C;--sg2:#CDA77B;animation:gh-splz .55s steps(1) 1 both}'
    + '.gh-splc.gh-splv{--sg1:#B57BFF;--sg2:#5AA0FF}'
    + 'html.gh-spl-on .gh-zch{visibility:hidden}'
    + '.gh-splfc{position:fixed;z-index:9998;pointer-events:none;transition:opacity .35s ease-out}'
    + '.gh-splpill{position:fixed;right:12px;bottom:52px;z-index:9999;display:flex;align-items:center;gap:8px;font:600 11px/1 ui-monospace,monospace;letter-spacing:.08em;color:#E9DDFF;background:rgba(0,0,0,.75);border:1px solid rgba(157,77,255,.5);border-radius:999px;padding:6px 6px 6px 10px;text-transform:uppercase}'
    + '.gh-splpill a{color:#0C0C0C;background:#B57BFF;border-radius:999px;padding:4px 8px;text-decoration:none}';
  document.head.appendChild(st);
  var ov = document.createElement('div'); ov.className = 'gh-spl'; ov.setAttribute('aria-hidden', 'true');
  var dp = document.createElement('div'); dp.className = 'gh-spl2'; dp.setAttribute('aria-hidden', 'true');
  var fl = document.createElement('div'); fl.className = 'gh-splf'; fl.setAttribute('aria-hidden', 'true'); // crushes dark panel fills to black, same everywhere so there's no seam
  var L = { en: ['Spotlight demo', 'Exit'], ko: ['스포트라이트 데모', '끄기'], ja: ['スポットライト デモ', '終了'], zh: ['聚光灯演示', '退出'], es: ['Demo de foco', 'Salir'], vi: ['Bản thử tiêu điểm', 'Thoát'] };
  var pill = document.createElement('div'); pill.className = 'gh-splpill gh-notr'; pill.setAttribute('data-gh-keep', '');
  function label() { var l = L[document.documentElement.lang] || L.en; pill.innerHTML = l[0] + ' <a href="?spotlight=0">' + l[1] + '</a>'; }
  function mount() { document.body.appendChild(fl); document.body.appendChild(ov); document.body.appendChild(dp); }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  if (reduce) return;

  var mx = -1, my = -1, lastT = 0, lastX = 0, lastY = 0, timer = 0, lit = false, target = null, iv = 0;
  // the "box" you're on: nearest ancestor that looks like a card/panel (border or background), not too big
  function boxAt(x, y) {
    var el = document.elementFromPoint(x, y), vw = innerWidth, vh = innerHeight, sect = null;
    for (; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
      if (el === ov || el === fl || el === dp || el === pill || el === fc) return null;
      var r = el.getBoundingClientRect(); if (r.width < 200 || r.height < 90) continue;
      var cs = getComputedStyle(el), boxy = parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderLeftWidth) > 0 || (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent') || cs.backgroundImage !== 'none';
      if (/^(HEADER|FOOTER|NAV)$/.test(el.tagName)) return null;
      if (boxy && r.width * r.height < vw * vh * 0.7 && r.width < vw - 40) return el;
      if (!sect && (el.tagName === 'SECTION' || el.tagName === 'MAIN' || el.tagName === 'ASIDE')) sect = el;
    }
    return sect;
  }
  function place() {
    if (!target || !target.isConnected) return false;
    var r = target.getBoundingClientRect(), t = Math.max(r.top, -PAD), b = Math.min(r.bottom, innerHeight + PAD);
    if (b - t < 60) return false;
    ov.style.left = (r.left - PAD) + 'px'; ov.style.top = (t - PAD) + 'px'; ov.style.width = (r.width + PAD * 2) + 'px'; ov.style.height = (b - t + PAD * 2) + 'px';
    return true;
  }

  // ---- Stage 2 (home page first): after the surroundings are dark, the section keeps fading until only its key
  // item is left. Moving the cursor brings everything back with a small glitch that ripples out from that item
  // through what's immediately around it (nothing far away).
  function vis(el) { if (!el || !el.isConnected) return null; var r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth ? r : null; }
  function inGrid(el) { var w = el.closest('.gh-gridwrap'), r = vis(el); if (!r) return false; if (!w) return true; var b = w.getBoundingClientRect(); return r.top >= b.top - 4 && r.bottom <= b.bottom + 4; }
  var RULES = [
    { at: '.gh-hero', keep: function () { return [document.querySelector('.gh-hero .gh-hcta')]; },
      near: '.gh-hero h1,.gh-hero p,.gh-hero .gh-hcta,.gh-hero .gh-phtoggle' },
    { at: '#sales', keep: function () {
        var u = mx >= 0 ? document.elementFromPoint(mx, my) : null, pcs = document.querySelectorAll('#sales .gh-pc');
        if (u && pcs[0] && pcs[0].contains(u)) return [pcs[0]]; // on GHUB's top ten: only the table stays
        // anywhere else in sales (cards, chart, live trades): the candlesticks and the token card stay
        var cv = document.querySelector('.gh-tc-cv'), card = null, pk = document.querySelector('.gh-peek');
        if (pk && vis(pk)) card = pk;
        if (!card && u && u.closest) card = u.closest('.gh-grid-c');
        if (!card && cv) { var k = cv.getAttribute('data-tok'); document.querySelectorAll('.gh-grid-c[data-k]').forEach(function (c) { if (!card && c.getAttribute('data-k') === k && inGrid(c)) card = c; }); }
        if (card && !inGrid(card) && card !== pk) card = null;
        return [cv, card];
      },
      near: '#sales .gh-grid-c,#sales .gh-peek,#sales .gh-tc-cv,#sales .gh-tc-id,#sales .gh-tc-px,#sales h2,#sales .gh-pc' }
  ];
  var rule = null, keeps = [], deep = false, deepT = 0, dx0 = 0, dy0 = 0, dIv = 0, dStart = 0, dLast = 0, hole = null, kIn = [];
  function ruleAt(x, y) {
    var el = document.elementFromPoint(x, y); if (!el || !el.closest) return null;
    for (var i = 0; i < RULES.length; i++) if (el.closest(RULES[i].at)) return RULES[i];
    return null;
  }
  function sm(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  function svgUrl(body) { return 'url("data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + innerWidth + '" height="' + innerHeight + '">' + body + '</svg>') + '")'; }
  function krect(r, fill) { var P = 10; return '<rect x="' + (r.left - P) + '" y="' + (r.top - P) + '" width="' + (r.width + 2 * P) + '" height="' + (r.height + 2 * P) + '" rx="14" fill="' + fill + '" filter="url(#b)"/>'; }
  var BLUR = '<filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter><filter id="h" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="24"/></filter>';
  // Stage 2 darkness is drawn as one image: the area outside the old spotlight goes from 82% to fully black, the old
  // spotlight area from clear to black (Dev), and the kept items are cut out so they stay fully bright the whole time.
  // Floating candles (Dev): the chart canvas itself goes dark with everything else; a copy that keeps only the
  // coloured candle pixels (no grid, axes, labels, price tag or box) sits on top, so the candles float in black.
  var fc = null, fcLast = 0;
  function isFloat(el) { return el && el.tagName === 'CANVAS' && el.classList.contains('gh-tc-cv'); }
  function floatDraw(force) {
    var src = keeps.filter(isFloat)[0], now = performance.now(); if (!src) return;
    if (!force && now - fcLast < 500) return; fcLast = now;
    var r = vis(src); if (!r || !src.width || !src.height) return;
    if (!fc) { fc = document.createElement('canvas'); fc.className = 'gh-splfc'; fc.setAttribute('aria-hidden', 'true'); document.body.appendChild(fc); }
    var W = src.width, H = src.height, k = W / r.width, cut = Math.round(64 * k); // right axis + price tag
    if (fc.width !== W || fc.height !== H) { fc.width = W; fc.height = H; }
    fc.style.left = r.left + 'px'; fc.style.top = r.top + 'px'; fc.style.width = r.width + 'px'; fc.style.height = r.height + 'px';
    var g = fc.getContext('2d'), d; try { d = src.getContext('2d').getImageData(0, 0, W, H); } catch (e) { return; }
    var a = d.data;
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) { var i = (y * W + x) * 4, mx2 = Math.max(a[i], a[i + 1], a[i + 2]), mn = Math.min(a[i], a[i + 1], a[i + 2]);
      if (x >= W - cut || a[i + 3] < 200 || mx2 - mn < 70) a[i + 3] = 0; }
    g.putImageData(d, 0, 0);
  }
  function floatOff() { if (fc) { var f = fc; fc = null; f.style.opacity = '0'; setTimeout(function () { f.remove(); }, 400); } }
  function paint() {
    var now = performance.now(), t = (now - dStart) / DEEP_FADE; if (t >= 1 && now - dLast < 1500) return; dLast = now;
    var e = sm(t), aOut = DARK + (1 - DARK) * e, g = Math.round(255 * e / aOut), kb = Math.round(255 * (1 - sm(t * 3))), holes = '';
    keeps.forEach(function (el, i) { var r = vis(el); if (r && !isFloat(el)) holes += krect(r, kIn[i] ? 'black' : 'rgb(' + kb + ',' + kb + ',' + kb + ')'); });
    floatDraw();
    var hr = hole ? '<rect x="' + (hole.l + 70) + '" y="' + (hole.t + 70) + '" width="' + Math.max(0, hole.w - 140) + '" height="' + Math.max(0, hole.h - 140) + '" rx="40" fill="rgb(' + g + ',' + g + ',' + g + ')" filter="url(#h)"/>' : '';
    dp.style.backgroundImage = svgUrl('<defs>' + BLUR + '<mask id="m"><rect width="100%" height="100%" fill="white"/>' + hr + holes + '</mask></defs><rect width="100%" height="100%" fill="black" fill-opacity="' + aOut.toFixed(3) + '" mask="url(#m)"/>');
    var fm = svgUrl('<defs>' + BLUR + '<mask id="m"><rect width="100%" height="100%" fill="white"/>' + keeps.map(function (el) { var r = vis(el); return r && !isFloat(el) ? krect(r, 'black') : ''; }).join('') + '</mask></defs><rect width="100%" height="100%" fill="black" mask="url(#m)"/>');
    fl.style.webkitMaskImage = fm; fl.style.maskImage = fm; // the black-crushing filter skips the kept items too
  }
  function goDeep() {
    if (!lit || document.hidden) return;
    var x = mx >= 0 ? mx : innerWidth / 2, y = my >= 0 ? my : innerHeight / 2;
    rule = ruleAt(x, y); if (!rule) return;
    keeps = rule.keep().filter(function (e) { return e && vis(e); }); if (!keeps.length) return;
    hole = { l: parseFloat(ov.style.left) || 0, t: parseFloat(ov.style.top) || 0, w: parseFloat(ov.style.width) || 0, h: parseFloat(ov.style.height) || 0 };
    kIn = keeps.map(function (el) { var r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; return cx > hole.l + 60 && cx < hole.l + hole.w - 60 && cy > hole.t + 60 && cy < hole.t + hole.h - 60; });
    deep = true; dx0 = mx; dy0 = my; dStart = performance.now(); dLast = 0; paint();
    dp.style.transition = 'none'; dp.classList.add('gh-spl-in'); void dp.offsetWidth; dp.style.transition = '';
    ov.style.transition = 'none'; ov.classList.remove('gh-spl-in'); void ov.offsetWidth; // the drawn layer takes over at the same darkness
    clearInterval(dIv); dIv = setInterval(paint, 150);
  }
  function endDeep() { clearInterval(dIv); floatOff(); fl.style.webkitMaskImage = fl.style.maskImage = ''; }
  function bgOf(el) { for (; el && el.nodeType === 1; el = el.parentElement) { var c = getComputedStyle(el).backgroundColor; if (c && c !== 'transparent' && !/,\s*0\)$/.test(c)) return c; } return '#0C0C0C'; }
  function wave() {
    var src = keeps.map(vis).filter(function (r) { return r; }); if (!src.length || !rule) return;
    // distance from the nearest kept item; the wave reaches things in order and stops at R
    var R = 260, dist = function (x, y) { var m = 1e9; src.forEach(function (r) { var ddx = Math.max(r.left - x, 0, x - r.right), ddy = Math.max(r.top - y, 0, y - r.bottom); m = Math.min(m, Math.hypot(ddx * .5, ddy * 1.5)); }); return m; };
    var els = document.querySelectorAll(rule.near), chars = [];
    els.forEach(function (el) {
      var r = vis(el); if (!r || (el.closest('.gh-grid-c') && !inGrid(el.closest('.gh-grid-c')))) return;
      var d = dist(r.left + r.width / 2, r.top + r.height / 2), box = /^(A|BUTTON|CANVAS)$/.test(el.tagName) || el.classList.contains('gh-grid-c') || el.classList.contains('gh-peek');
      if (box && d < R && keeps.indexOf(el) < 0) { // the whole item gives a short jolt
        el.classList.remove('gh-splj'); void el.offsetWidth;
        if (el.closest('.gh-phtoggle,#prehype,.gh-phc')) el.classList.add('gh-splv');
        el.style.animationDelay = Math.round(30 + d * 1.1) + 'ms'; el.classList.add('gh-splj');
        setTimeout(function () { el.classList.remove('gh-splj', 'gh-splv'); el.style.animationDelay = ''; }, 700 + d * 1.1);
      }
      if (box) return;
      var tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n;
      while ((n = tw.nextNode())) { var t = n.textContent; for (var i = 0; i < t.length; i++) { if (!t[i].trim()) continue;
        var rg = document.createRange(); rg.setStart(n, i); rg.setEnd(n, i + 1); var cr = rg.getBoundingClientRect(); if (!cr.width) continue;
        var cd = dist(cr.left + cr.width / 2, cr.top + cr.height / 2); if (cd < R) chars.push({ n: n, c: t[i], r: cr, d: cd }); } }
    });
    chars.sort(function (a, b) { return a.d - b.d; });
    var made = 0;
    chars.slice(0, 220).forEach(function (o) {
      if (Math.random() < .5 || made > 90) return; made++; // not every letter: keeps it light
      var pe = o.n.parentElement, cs = getComputedStyle(pe), sp = document.createElement('span');
      sp.className = 'gh-splc' + (pe.closest('.gh-phtoggle') ? ' gh-splv' : ''); sp.textContent = o.c;
      sp.style.cssText += ';left:' + o.r.left + 'px;top:' + o.r.top + 'px;width:' + o.r.width + 'px;height:' + o.r.height + 'px;line-height:' + o.r.height + 'px;font:' + cs.font + ';letter-spacing:' + cs.letterSpacing + ';color:' + cs.color + ';text-transform:' + cs.textTransform + ';background:' + bgOf(pe) + ';animation-delay:' + Math.round(30 + o.d * 1.1) + 'ms';
      document.body.appendChild(sp); setTimeout(function () { sp.remove(); }, 650 + o.d * 1.1);
    });
  }
  function lightUp() {
    if (document.hidden) { arm(); return; }
    var x = mx >= 0 ? mx : innerWidth / 2, y = my >= 0 ? my : innerHeight / 2;
    target = boxAt(x, y); if (!place()) { arm(); return; }
    lit = true; document.documentElement.classList.add('gh-spl-on'); ov.style.transition = ''; void ov.offsetWidth; ov.classList.add('gh-spl-in'); fl.classList.add('gh-spl-in');
    clearInterval(iv); iv = setInterval(function () { if (lit && !place()) wake(); }, 1500); // follow the box if it changes size
    clearTimeout(deepT); deepT = setTimeout(goDeep, FADE + 300);
  }
  function arm() { clearTimeout(timer); timer = setTimeout(lightUp, WAIT); }
  function wake() {
    clearTimeout(deepT);
    if (deep) { deep = false; dp.classList.remove('gh-spl-in'); endDeep(); wave(); }
    if (lit) { lit = false; document.documentElement.classList.remove('gh-spl-on'); ov.classList.remove('gh-spl-in'); fl.classList.remove('gh-spl-in'); clearInterval(iv); }
    arm();
  }
  window.addEventListener('scroll', wake, { passive: true, capture: true });
  window.addEventListener('wheel', wake, { passive: true });
  window.addEventListener('touchstart', wake, { passive: true });
  window.addEventListener('keydown', wake, true);
  window.addEventListener('resize', wake);
  document.addEventListener('pointerdown', wake, true);
  document.addEventListener('pointermove', function (e) {
    var now = e.timeStamp || performance.now(), dt = now - lastT, d = Math.hypot(e.clientX - lastX, e.clientY - lastY);
    lastT = now; lastX = e.clientX; lastY = e.clientY; mx = e.clientX; my = e.clientY;
    if (dt > 0 && dt < 120 && d / dt > FLICK) { wake(); return; }  // a quick flick brings everything back
    if (!lit) { arm(); return; }                                    // still moving slowly: restart the wait
    if (deep) { if (Math.hypot(mx - dx0, my - dy0) > 6) wake(); return; } // down to one item: any real move brings it all back
    if (now - (this.__spT || 0) < 120) return; this.__spT = now;
    var nb = boxAt(mx, my); if (nb && nb !== target) { target = nb; place(); } // drift slowly to another box: the light follows
  }, { passive: true });
  document.addEventListener('mouseleave', function () { mx = my = -1; });
  arm();
})();
