/* GHUB: corner stats readout (.gh-hud). Drag anywhere (position saved), hover × to hide,
   bring back from Navigate > Stats overlay, fades when it sits over page content. */
(function () {
  var KP = 'ghHudPos', KO = 'ghHudOff';
  var css = '.gh-hud{pointer-events:auto !important;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;transition:opacity .25s}'
    + '.gh-hud.gh-hud-drag{cursor:grabbing;opacity:1 !important;box-shadow:0 8px 24px rgba(0,0,0,.6)}'
    + '.gh-hud.gh-hud-dim{opacity:.22}.gh-hud:hover{opacity:1}.gh-hud.gh-hud-off{display:none !important}'
    + '.gh-hud-x{position:absolute;top:2px;right:3px;width:16px;height:16px;display:grid;place-items:center;border-radius:3px;color:#A6A6A6;font:700 12px/1 ui-monospace,monospace;cursor:pointer;opacity:0;transition:opacity .15s,background .15s}'
    + '.gh-hud:hover .gh-hud-x,.gh-hud:focus-within .gh-hud-x{opacity:1}.gh-hud-x:hover{background:#C9302C;color:#fff}'
    + '@media (hover:none){.gh-hud-x{opacity:.8}}'
    + '.gh-menu .gh-hudtg{display:flex;justify-content:space-between;gap:12px;padding:9px 10px;border-radius:6px;color:#D8D8D8;font-size:14px;white-space:nowrap;background:transparent;border:0;text-align:left;font-family:inherit;text-transform:inherit;width:100%}'
    + '.gh-menu .gh-hudtg:hover{background:#1C1C1C;color:#CDA77B}.gh-hudtg small.on{color:#5CD68A}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  var hud = null;
  function off() { return get(KO) === '1'; }
  function syncToggle() {
    var on = !off();
    document.querySelectorAll('.gh-hudtg small').forEach(function (s) { var t = on ? 'ON' : 'OFF', c = on ? 'on' : ''; if (s.textContent !== t) s.textContent = t; if (s.className !== c) s.className = c; });
  }
  function clamp(x, y) {
    var w = hud.offsetWidth || 150, h = hud.offsetHeight || 70;
    return [Math.max(4, Math.min(window.innerWidth - w - 4, x)), Math.max(4, Math.min(window.innerHeight - h - 4, y))];
  }
  function place() {
    if (!hud) return;
    var p = get(KP); if (!p) { hud.style.left = ''; hud.style.top = ''; hud.style.bottom = ''; return; }
    var a = p.split(','), fx = +a[0], fy = +a[1]; if (!(fx >= 0) || !(fy >= 0)) return;
    var c = clamp(fx * window.innerWidth, fy * window.innerHeight);
    hud.style.left = c[0] + 'px'; hud.style.top = c[1] + 'px'; hud.style.bottom = 'auto';
  }
  function apply() { if (!hud) return; hud.classList.toggle('gh-hud-off', off()); place(); dim(); syncToggle(); }
  // fade when over content
  var BIG = /^(HTML|BODY|MAIN|SECTION|HEADER|FOOTER|NAV|ASIDE|FORM)$/;
  function isContent(el) {
    if (!el || el === hud || hud.contains(el)) return false;
    if (BIG.test(el.tagName)) return false;
    var r = el.getBoundingClientRect();
    if (r.width >= window.innerWidth * 0.85 && r.height >= 200) return false; // page-wide wrappers
    return true;
  }
  var dimT = 0;
  function dim() {
    if (!hud || off()) return;
    if (hud.classList.contains('gh-hud-drag')) return;
    var r = hud.getBoundingClientRect(), hit = false, pe = hud.style.pointerEvents;
    hud.style.setProperty('pointer-events', 'none', 'important');
    var pts = [[.15, .2], [.85, .2], [.5, .5], [.15, .85], [.85, .85]];
    for (var i = 0; i < pts.length && !hit; i++) {
      var els = document.elementsFromPoint(r.left + r.width * pts[i][0], r.top + r.height * pts[i][1]);
      if (els.length && isContent(els[0])) hit = true;
    }
    hud.style.pointerEvents = pe;
    hud.classList.toggle('gh-hud-dim', hit);
  }
  function dimSoon() { if (dimT) return; dimT = setTimeout(function () { requestAnimationFrame(function () { dimT = 0; dim(); }); }, 140); } // at most ~7 checks a second while scrolling
  window.addEventListener('scroll', dimSoon, { passive: true });
  window.addEventListener('resize', function () { place(); dimSoon(); });
  // drag
  var drag = null;
  document.addEventListener('pointerdown', function (e) {
    if (!hud || !hud.contains(e.target) || (e.target.closest && e.target.closest('.gh-hud-x'))) return;
    if (e.button !== undefined && e.button !== 0) return;
    var r = hud.getBoundingClientRect();
    drag = { dx: e.clientX - r.left, dy: e.clientY - r.top, id: e.pointerId, moved: false };
    hud.classList.add('gh-hud-drag'); hud.classList.remove('gh-hud-dim');
    try { hud.setPointerCapture(e.pointerId); } catch (x) {}
    e.preventDefault();
  });
  document.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var c = clamp(e.clientX - drag.dx, e.clientY - drag.dy); drag.moved = true;
    hud.style.left = c[0] + 'px'; hud.style.top = c[1] + 'px'; hud.style.bottom = 'auto';
  });
  function end(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    if (drag.moved) { var r = hud.getBoundingClientRect(); set(KP, (r.left / window.innerWidth).toFixed(4) + ',' + (r.top / window.innerHeight).toFixed(4)); }
    drag = null; hud.classList.remove('gh-hud-drag'); dim();
  }
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
  // close / toggle
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t.closest) return;
    if (t.closest('.gh-hud-x')) { e.preventDefault(); set(KO, '1'); apply(); return; }
    var g = t.closest('.gh-hudtg');
    if (g) { e.preventDefault(); if (off()) { set(KO, null); set(KP, null); } else set(KO, '1'); apply(); }
  });
  // find the hud (rendered by the page template) and re-attach if it is re-created
  var scanT = 0;
  function scan() { var h = document.querySelector('.gh-hud'); if (h !== hud) { hud = h; apply(); } syncToggle(); }
  new MutationObserver(function () { if (scanT) return; scanT = setTimeout(function () { scanT = 0; scan(); }, 120); }).observe(document.documentElement, { childList: true, subtree: true });
  var tries = 0, iv = setInterval(function () { scan(); if (hud || ++tries > 100) clearInterval(iv); }, 60);
  setInterval(function () { if (!(window.ghBusy && window.ghBusy())) dim(); }, 1500);
})();
