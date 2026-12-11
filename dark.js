/* GHUB "darker look" demo (Dev, 2026-12-11). Off unless the page is opened with ?dark=1 (remembered in this browser;
   ?dark=0 or the pill's Exit turns it off). Every grey box, panel and the page background move closer to black, but not
   all the way, so cards still stand apart from the page. Borders, text, colours and images are untouched.
   How: page CSS rules with a dark grey background get a darker override, and inline styles are matched by attribute. */
(function () {
  var q = new URLSearchParams(location.search).get('dark');
  try { if (q === '1') localStorage.setItem('ghDark', '1'); if (q === '0') localStorage.removeItem('ghDark'); } catch (e) {}
  var on = false; try { on = localStorage.getItem('ghDark') === '1'; } catch (e) {}
  if (!on) return;
  var root = document.documentElement; root.classList.add('gh-dark');

  var MAX = 48; // only near-black greys (and their dark tints) are touched
  function map(c) { return c < 12 ? Math.round(c * .5) : Math.round(6 + (c - 12) * .5); }
  function darker(str) { // 'rgb(20, 20, 20)' / 'rgba(...)' -> darker version, or null if not a dark grey
    var m = /^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/.exec(str || ''); if (!m) return null;
    var r = +m[1], g = +m[2], b = +m[3], a = m[4] == null ? 1 : +m[4];
    if (Math.max(r, g, b) > MAX || a === 0) return null;
    return a < 1 ? 'rgba(' + map(r) + ',' + map(g) + ',' + map(b) + ',' + a + ')' : 'rgb(' + map(r) + ',' + map(g) + ',' + map(b) + ')';
  }
  function hex(n) { return ('0' + n.toString(16)).slice(-2); }

  // inline styles (React writes them as "background: rgb(20, 20, 20)"; hand-written ones as "background:#141414")
  var css = [], cols = [];
  for (var v = 12; v <= MAX; v++) cols.push([v, v, v]);
  [[26, 18, 18], [42, 36, 16], [26, 18, 16], [42, 23, 21]].forEach(function (c) { cols.push(c); });
  cols.forEach(function (c) {
    var rgb = 'rgb(' + c.join(', ') + ')', hx = '#' + c.map(hex).join(''), to = darker(rgb), sel = [];
    ['background: ', 'background-color: '].forEach(function (p) { sel.push('[style*="' + p + rgb + '"]'); });
    ['background:', 'background: ', 'background-color:', 'background-color: '].forEach(function (p) { sel.push('[style*="' + p + hx + '" i]'); });
    if (c[0] === c[1] && c[1] === c[2] && c[0] % 17 === 0) { var sh = '#' + (c[0] / 17).toString(16).repeat(3); sel.push('[style*="background:' + sh + ';" i]'); }
    css.push('html.gh-dark :is(' + sel.join(',') + '){background-color:' + to + ' !important}');
  });
  css.push('html.gh-dark,html.gh-dark body{background-color:rgb(6,6,6) !important}');
  // Why GHUB keeps a little grey (Dev): enough lift to make the reading parts inviting, still darker than before
  css.push('html.gh-dark #why.gh-why{background-color:rgb(11,11,11) !important}html.gh-dark #why .gh-why-c{background-color:rgb(16,16,16) !important}html.gh-dark #why .gh-cmp{background-color:rgb(14,14,14) !important}');
  css.push('.gh-dkpill{position:fixed;right:12px;bottom:52px;z-index:9999;display:flex;align-items:center;gap:8px;font:600 11px/1 ui-monospace,monospace;letter-spacing:.08em;color:#E6E6E6;background:rgba(0,0,0,.8);border:1px solid #3A3A3A;border-radius:999px;padding:6px 6px 6px 10px;text-transform:uppercase}'
    + '.gh-dkpill a{color:#0C0C0C;background:#D9D9D9;border-radius:999px;padding:4px 8px;text-decoration:none}');
  var st = document.createElement('style'); st.textContent = css.join('\n'); (document.head || root).appendChild(st);

  // page stylesheets: every rule with a dark grey background gets a darker twin
  var st2 = document.createElement('style'), done = typeof WeakSet === 'function' ? new WeakSet() : null;
  function split(sel) { var out = [], d = 0, cur = ''; for (var i = 0; i < sel.length; i++) { var ch = sel[i]; if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && !d) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out; }
  function walk(rules, wrapOpen, out) {
    for (var i = 0; i < rules.length; i++) {
      var r = rules[i];
      if (r.cssRules && r.media) { walk(r.cssRules, '@media ' + r.media.mediaText + '{', out); continue; }
      if (r.cssRules && r.conditionText != null && !r.selectorText) { walk(r.cssRules, '@supports ' + r.conditionText + '{', out); continue; }
      if (!r.selectorText || !r.style) continue;
      var to = darker(r.style.backgroundColor); if (!to) continue;
      var sels = split(r.selectorText).map(function (s) { s = s.trim(); return /^(html|:root)\b/.test(s) ? 'html.gh-dark' + s.replace(/^(html|:root)/, '') : 'html.gh-dark ' + s; });
      var rule = sels.join(',') + '{background-color:' + to + ' !important}';
      out.push(wrapOpen ? wrapOpen + rule + '}' : rule);
    }
  }
  function scan() {
    var out = [];
    for (var i = 0; i < document.styleSheets.length; i++) {
      var sh = document.styleSheets[i]; if (sh.ownerNode === st || sh.ownerNode === st2) continue;
      try { walk(sh.cssRules, '', out); } catch (e) {}
    }
    st2.textContent = out.join('\n'); if (!st2.isConnected) document.head.appendChild(st2);
  }

  var L = { en: ['Darker look', 'Exit'], ko: ['더 어두운 화면', '끄기'], ja: ['ダーク表示', '終了'], zh: ['更暗的外观', '退出'], es: ['Aspecto más oscuro', 'Salir'], vi: ['Giao diện tối hơn', 'Thoát'] };
  var pill = document.createElement('div'); pill.className = 'gh-dkpill gh-notr'; pill.setAttribute('data-gh-keep', '');
  function label() { var l = L[root.lang] || L.en; pill.innerHTML = l[0] + ' <a href="?dark=0">' + l[1] + '</a>'; }
  function mount() {
    scan(); label(); document.body.appendChild(pill);
    if (document.querySelector('.gh-splpill')) pill.style.bottom = '92px'; // stack above the spotlight pill
    setTimeout(scan, 1500); setTimeout(scan, 5000); // styles that scripts add a little later
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  new MutationObserver(label).observe(root, { attributes: true, attributeFilter: ['lang'] });
})();
