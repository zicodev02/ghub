/* GHUB "spotlight" demo (Dev, 2026-12-10). Off unless the page is opened with ?spotlight=1 (remembered in this
   browser; ?spotlight=0 or the pill's Exit turns it off). When the visitor stays put, everything around the box
   they're on fades very slowly into darkness; scrolling, a key press or a quick flick of the cursor brings it back.
   One fixed layer with a hole (huge box-shadow), so the page itself is never restyled; only opacity animates. */
(function () {
  var q = new URLSearchParams(location.search).get('spotlight');
  try { if (q === '1') localStorage.setItem('ghSpot', '1'); if (q === '0') localStorage.removeItem('ghSpot'); } catch (e) {}
  var on = q === 'fast'; try { on = on || localStorage.getItem('ghSpot') === '1'; } catch (e) {}
  if (!on) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var WAIT = q === 'fast' ? 600 : 3500;        // ms of stillness before the fade starts
  var FADE = q === 'fast' ? 1500 : 22000;       // ms for the fade to reach full darkness (slow enough to go unnoticed)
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
    + '.gh-splpill{position:fixed;right:12px;bottom:52px;z-index:9999;display:flex;align-items:center;gap:8px;font:600 11px/1 ui-monospace,monospace;letter-spacing:.08em;color:#E9DDFF;background:rgba(0,0,0,.75);border:1px solid rgba(157,77,255,.5);border-radius:999px;padding:6px 6px 6px 10px;text-transform:uppercase}'
    + '.gh-splpill a{color:#0C0C0C;background:#B57BFF;border-radius:999px;padding:4px 8px;text-decoration:none}';
  document.head.appendChild(st);
  var ov = document.createElement('div'); ov.className = 'gh-spl'; ov.setAttribute('aria-hidden', 'true');
  var fl = document.createElement('div'); fl.className = 'gh-splf'; fl.setAttribute('aria-hidden', 'true'); // crushes dark panel fills to black, same everywhere so there's no seam
  var L = { en: ['Spotlight demo', 'Exit'], ko: ['스포트라이트 데모', '끄기'], ja: ['スポットライト デモ', '終了'], zh: ['聚光灯演示', '退出'], es: ['Demo de foco', 'Salir'], vi: ['Bản thử tiêu điểm', 'Thoát'] };
  var pill = document.createElement('div'); pill.className = 'gh-splpill gh-notr'; pill.setAttribute('data-gh-keep', '');
  function label() { var l = L[document.documentElement.lang] || L.en; pill.innerHTML = l[0] + ' <a href="?spotlight=0">' + l[1] + '</a>'; }
  function mount() { document.body.appendChild(fl); document.body.appendChild(ov); label(); document.body.appendChild(pill); }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  if (reduce) return;

  var mx = -1, my = -1, lastT = 0, lastX = 0, lastY = 0, timer = 0, lit = false, target = null, iv = 0;
  // the "box" you're on: nearest ancestor that looks like a card/panel (border or background), not too big
  function boxAt(x, y) {
    var el = document.elementFromPoint(x, y), vw = innerWidth, vh = innerHeight, sect = null;
    for (; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
      if (el === ov || el === fl || el === pill) return null;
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
  function lightUp() {
    if (document.hidden) { arm(); return; }
    var x = mx >= 0 ? mx : innerWidth / 2, y = my >= 0 ? my : innerHeight / 2;
    target = boxAt(x, y); if (!place()) { arm(); return; }
    lit = true; void ov.offsetWidth; ov.classList.add('gh-spl-in'); fl.classList.add('gh-spl-in');
    clearInterval(iv); iv = setInterval(function () { if (lit && !place()) wake(); }, 1500); // follow the box if it changes size
  }
  function arm() { clearTimeout(timer); timer = setTimeout(lightUp, WAIT); }
  function wake() { if (lit) { lit = false; ov.classList.remove('gh-spl-in'); fl.classList.remove('gh-spl-in'); clearInterval(iv); } arm(); }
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
    if (now - (this.__spT || 0) < 120) return; this.__spT = now;
    var nb = boxAt(mx, my); if (nb && nb !== target) { target = nb; place(); } // drift slowly to another box: the light follows
  }, { passive: true });
  document.addEventListener('mouseleave', function () { mx = my = -1; });
  arm();
})();
