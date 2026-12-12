/* GHUB: live mode (default) vs sample view.
   Live (what visitors see): sample sales, prices and stats are hidden ([data-gh-sample]) and clean empty states show ([data-gh-empty]);
   leftover "sample/demo/preview" wording is stripped. Sample view for design work: open any page with ?demo=1 (remembered in this
   browser until ?demo=0 or the Exit pill). */
/* Scroll-aware scheduling (2026-12-10, Dev: site felt laggy while scrolling): pages ask ghBusy() and push
   background work (re-scans, live ticks, reorders) to just after the scroll settles instead of doing it mid-scroll. */
(function () {
  var last = -1e9, now = function () { return (window.performance && performance.now()) || Date.now(); };
  var mark = function () { last = now(); };
  window.addEventListener('scroll', mark, { passive: true, capture: true });
  window.addEventListener('wheel', mark, { passive: true });
  window.addEventListener('touchmove', mark, { passive: true });
  window.ghBusy = function () { return now() - last < 220; };
  // run fn after delay ms, waiting for the page to stop scrolling first
  window.ghIdle = function (fn, delay) { setTimeout(function w() { if (window.ghBusy()) setTimeout(w, 120); else fn(); }, delay || 0); };
})();
(function () {
  // Guard against a crash where something other than the page (browser auto-translate, extensions, a late script)
  // moves or replaces a node the page renderer still owns. Without this the whole page can blank out with
  // "Failed to execute 'removeChild'". Same workaround React's own issue tracker recommends (facebook/react#11538).
  if (typeof Node !== 'function' || !Node.prototype || Node.prototype.__ghGuard) return;
  var rm = Node.prototype.removeChild, ins = Node.prototype.insertBefore;
  Node.prototype.removeChild = function (child) { if (child && child.parentNode !== this) return child; return rm.apply(this, arguments); };
  Node.prototype.insertBefore = function (node, ref) { if (ref && ref.parentNode !== this) return node; return ins.apply(this, arguments); };
  Node.prototype.__ghGuard = true;
})();
(function () {
  // Referral links: remember the first ?ref=<ending> a visitor arrives with, so it can be attached to their
  // wallet when they connect (backend does the real linking). First link wins; it is never overwritten.
  try {
    var r = (new URLSearchParams(location.search).get('ref') || '').trim().toLowerCase();
    if (/^[a-z0-9][a-z0-9_-]{1,18}[a-z0-9]$/.test(r) && !localStorage.getItem('ghRefBy')) localStorage.setItem('ghRefBy', JSON.stringify({ r: r, t: Date.now() }));
  } catch (e) {}
})();
(function () {
  var K = 'ghDemo', demo = false;
  try {
    var q = new URLSearchParams(location.search).get('demo');
    if (q === '1' || q === 'wallet') localStorage.setItem(K, '1');
    if (q === '0') { localStorage.removeItem(K); localStorage.removeItem('gh-w'); }
    // ?demo=wallet: sample view with a sample wallet already connected, to check the signed-in pages (Dev, 2026-12-12)
    if (q === 'wallet' && !localStorage.getItem('gh-w')) localStorage.setItem('gh-w', JSON.stringify({ a: '0x7a3f9c2e41b8d05e6f1a2c3b4d5e6f708192a3b4', n: 'MetaMask' }));
    demo = localStorage.getItem(K) === '1';
    localStorage.removeItem('ghLivePreview');
  } catch (e) {}
  window.GH_LIVE = !demo;
  document.documentElement.classList.add(demo ? 'gh-demo' : 'gh-live');
  var base = document.createElement('style');
  base.textContent = 'html{--gh-ex:"Example"}html[lang=ko]{--gh-ex:"예시"}html[lang=ja]{--gh-ex:"例"}html[lang=zh]{--gh-ex:"示例"}html[lang=es]{--gh-ex:"Ejemplo"}html[lang=vi]{--gh-ex:"Ví dụ"}'
    + 'html.gh-live [data-gh-sample]{display:none !important}html.gh-demo [data-gh-empty]{display:none !important}'
    + '.gh-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;padding:48px 24px;border:1px dashed #2E2E2E;border-radius:18px;background:rgba(20,20,20,.6);color:#A6A6A6}'
    + '.gh-empty h3{margin:0;font-family:"Russo One",var(--gh-cjk),sans-serif;font-weight:400;font-size:22px;color:#F2F2F2;letter-spacing:.01em}'
    + '.gh-empty p{margin:0;max-width:520px;font-size:14px;line-height:1.6;text-transform:none}'
    + '.gh-empty .gh-empty-b{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:6px}'
    + '.gh-empty .gh-empty-b a{display:inline-flex;align-items:center;min-height:42px;padding:0 16px;border-radius:6px;font-weight:600;font-size:14px;text-decoration:none;border:1px solid #363636;color:#F2F2F2}'
    + '.gh-empty .gh-empty-b a.p{background:#C9302C;border-color:#C9302C;color:#fff}.gh-empty .gh-empty-b a.ph{background:#4A1F8A;border-color:#7A3FD0;color:#E9DDFF}'
    + '.gh-demopill{position:fixed;right:12px;bottom:12px;z-index:9991;display:flex;align-items:center;gap:8px;font:600 11px/1 ui-monospace,monospace;letter-spacing:.08em;color:#F5D26B;background:rgba(0,0,0,.75);border:1px solid rgba(245,210,107,.4);border-radius:999px;padding:6px 6px 6px 10px;text-transform:uppercase}'
    + '.gh-demopill a{color:#0C0C0C;background:#F5D26B;border-radius:999px;padding:4px 8px;text-decoration:none}';
  (document.head || document.documentElement).appendChild(base);
  if (demo) {
    var pill = function () { if (!document.querySelector('.gh-demopill')) { var d = document.createElement('div'); d.className = 'gh-demopill'; d.innerHTML = 'Sample view <a href="?demo=0">Exit</a>'; document.body.appendChild(d); } };
    if (document.body) pill(); else document.addEventListener('DOMContentLoaded', pill);
    return;
  }
  var LABEL = /^(\(?(sample|samples|sample data|sample entries|sample portfolio|sample dashboard|demo|preview)\)?\.?)$/i;
  var NOTICE = /everything on this page is a preview|preview with sample|^preview with$|preview only\.|numbers below are samples|sample data · trading opens|preview mode: every step/i;
  var BAD = /\b(sample|samples|demo|illustrative)\b|not real pri|preview with|design preview|in this preview|placeholders? until/i;
  function clean(t) {
    var o = t;
    t = t.replace(/\s*\((sample|demo)\)/gi, '');
    // " · "-separated fragments
    if (t.indexOf('·') >= 0) t = t.split(/\s*·\s*/).filter(function (f) { return !/^(sample( data)?\.?|demo)$/i.test(f.trim()) && !/^sample\b/i.test(f.trim()); }).join(' · ');
    // whole sentences
    if (BAD.test(t)) {
      var parts = t.split(/(?<=[.;])\s+/), keep = parts.filter(function (s) { return !BAD.test(s); });
      if (keep.length < parts.length) t = keep.join(' ');
    }
    t = t.replace(/@sample_creator/g, '@creator');
    t = t.replace(/0x\[[A-Z ]+\](…\[[A-Z]+\])?/g, 'Not deployed yet').replace(/^\[(CONTRACT ADDRESS)\]$/, 'Not deployed yet');
    t = t.replace(/\[COUNTDOWN\]/g, 'soon').replace(/\[TGE %\] at TGE, then monthly/, 'Set by the team').replace(/^\[(TOKENS FOR SALE|START DATE, UTC|END DATE, UTC|LOCK PERIOD|DATE, UTC|END DATE)\]$/, 'TBA').replace(/\[(HARD CAP|PRICE|RAISED)\] ETH/g, 'TBA');
    t = t.replace(/\[(FEE|X|APR)\]%/g, 'TBA').replace(/^\[(AMOUNT|DATE|USD)\]$/, 'TBA').replace(/\[GHUB TOKEN\]/g, 'GHUB').replace(/≈ \$\[USD\]/g, '');
    return t === o ? null : t;
  }
  function hide(el) { if (el && !el.hasAttribute('data-gh-sample')) el.setAttribute('data-gh-sample', '1'); }
  function run() {
    var tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n, todo = [];
    while ((n = tw.nextNode())) todo.push(n);
    todo.forEach(function (n) {
      var p = n.parentElement; if (!p || p.closest('script,style,.gh-demopill,[data-gh-keep]')) return;
      var t = n.data.trim(); if (!t) return;
      if (NOTICE.test(t)) { hide(p.closest('div,p') || p); return; }
      if (LABEL.test(t) && p.textContent.trim() === t) { hide(p); return; }
      if (/^\[[^\]]{25,}\]$/.test(t)) { hide(p); return; }
      var c = clean(n.data);
      if (c != null) { n.data = c; if (!p.textContent.trim()) hide(p); }
    });
    document.querySelectorAll('.gh-samplenote,.gh-proof-tag,.gh-proof-n').forEach(hide);
    document.querySelectorAll('a[href*="%5B"],a[href*="["]').forEach(function (x) { if (!x.closest('[data-gh-keep]')) hide(x); });
  }
  var t = 0;
  function soon() { if (t) return; t = 1; window.ghIdle(function () { t = 0; obs.disconnect(); run(); obs.observe(document.body, { childList: true, subtree: true, characterData: true }); }, 150); }
  var obs = new MutationObserver(soon);
  function start() { run(); obs.observe(document.body, { childList: true, subtree: true, characterData: true }); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
