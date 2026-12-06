/* GHUB: launch-look preview. Open any page with ?live=1 to hide sample/demo/preview labels and the testnet banner
   (remembered in this browser until ?live=0 or the "Exit preview" pill). Public visitors keep every label. */
(function () {
  var K = 'ghLivePreview';
  try {
    var q = new URLSearchParams(location.search).get('live');
    if (q === '1') localStorage.setItem(K, '1');
    if (q === '0') localStorage.removeItem(K);
    if (localStorage.getItem(K) !== '1') return;
  } catch (e) { return; }
  var st = document.createElement('style');
  st.textContent = '[data-gh-hide]{display:none !important}'
    + '.gh-lvpill{position:fixed;right:12px;bottom:12px;z-index:9991;display:flex;align-items:center;gap:8px;font:600 11px/1 ui-monospace,monospace;letter-spacing:.08em;color:#9BF0A8;background:rgba(0,0,0,.7);border:1px solid rgba(92,214,138,.4);border-radius:999px;padding:6px 6px 6px 10px;text-transform:uppercase}'
    + '.gh-lvpill a{color:#0C0C0C;background:#5CD68A;border-radius:999px;padding:4px 8px;text-decoration:none}.gh-lvpill a:hover{background:#9BF0A8;color:#0C0C0C}';
  document.head.appendChild(st);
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
    return t === o ? null : t;
  }
  function hide(el) { if (el && !el.hasAttribute('data-gh-hide')) el.setAttribute('data-gh-hide', '1'); }
  function run() {
    var tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n, todo = [];
    while ((n = tw.nextNode())) todo.push(n);
    todo.forEach(function (n) {
      var p = n.parentElement; if (!p || p.closest('script,style,.gh-lvpill')) return;
      var t = n.data.trim(); if (!t) return;
      if (t === 'Testnet.' && p.tagName === 'STRONG') { for (var bn = p; bn && bn !== document.body; bn = bn.parentElement) { if (getComputedStyle(bn).backgroundColor === 'rgb(42, 36, 16)') { hide(bn); break; } } return; }
      if (NOTICE.test(t)) { hide(p.closest('div,p') || p); return; }
      if (LABEL.test(t) && p.textContent.trim() === t) { hide(p); return; }
      var c = clean(n.data);
      if (c != null) { n.data = c; if (!p.textContent.trim()) hide(p); }
    });
    document.querySelectorAll('.gh-samplenote,.gh-proof-tag,.gh-proof-n').forEach(hide);
    if (!document.querySelector('.gh-lvpill')) {
      var d = document.createElement('div'); d.className = 'gh-lvpill';
      d.innerHTML = 'Launch preview <a href="?live=0">Exit</a>'; document.body.appendChild(d);
    }
  }
  var t = 0;
  function soon() { if (t) return; t = setTimeout(function () { t = 0; obs.disconnect(); run(); obs.observe(document.body, { childList: true, subtree: true, characterData: true }); }, 150); }
  var obs = new MutationObserver(soon);
  function start() { run(); obs.observe(document.body, { childList: true, subtree: true, characterData: true }); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
