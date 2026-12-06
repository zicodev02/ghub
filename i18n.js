/* GHUB site-wide translation layer (Dev, 2026-12-06: everything in all 6 languages).
   Page templates translate some strings themselves (the T dictionaries). Everything else that is
   still English on screen is swapped here from window.GH_I18N (i18n-dict.js):
   key = English text with whitespace collapsed; numbers and 0x addresses become {0}, {1}, ...
   value = [ko, ja, zh, es, vi]. The chosen language is remembered across pages (localStorage ghLang). */
(function () {
  var LANGS = ['ko', 'ja', 'zh', 'es', 'vi'];
  var D = window.GH_I18N || {};
  var TOK = /0x[0-9a-fA-F]+(?:…[0-9a-fA-F]*)?|\d(?:[\d,.]*\d)?/g;
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, NOSCRIPT: 1 };
  var ATTRS = ['placeholder', 'aria-label', 'title'];
  var txt = new WeakMap(), att = new WeakMap();

  function lang() { var l = document.documentElement.lang; return LANGS.indexOf(l) >= 0 ? l : 'en'; }
  function tr(src, li) {
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(src), core = m[2].replace(/\s+/g, ' ');
    if (!core || !/[A-Za-z]/.test(core)) return src;
    var hit = D[core], out = null;
    if (hit && hit[li]) out = hit[li];
    else {
      var vals = [], k = 0, key = core.replace(TOK, function (v) { vals.push(v); return '{' + (k++) + '}'; });
      if (k && D[key] && D[key][li]) out = D[key][li].replace(/\{(\d+)\}/g, function (_, i) { return vals[+i] != null ? vals[+i] : ''; });
    }
    return out == null ? src : m[1] + out + m[3];
  }
  function skip(el) { return !el || SKIP[el.tagName] || (el.closest && el.closest('.gh-notr,[contenteditable]')); }
  function doText(n, L) {
    var cur = n.nodeValue, rec = txt.get(n), src = rec && cur === rec.out ? rec.src : cur;
    var out = L === 'en' ? src : tr(src, LANGS.indexOf(L));
    if (out !== cur) n.nodeValue = out;
    txt.set(n, { src: src, out: out });
  }
  function doAttrs(el, L) {
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i]; if (!el.hasAttribute(a)) continue;
      var cur = el.getAttribute(a), m = att.get(el) || {}, rec = m[a], src = rec && cur === rec.out ? rec.src : cur;
      var out = L === 'en' ? src : tr(src, LANGS.indexOf(L));
      if (out !== cur) el.setAttribute(a, out);
      m[a] = { src: src, out: out }; att.set(el, m);
    }
  }
  function walk(root, L) {
    if (root.nodeType === 3) { if (!skip(root.parentElement)) doText(root, L); return; }
    if (root.nodeType !== 1) return;
    if (skip(root)) { if (root.tagName === 'TEXTAREA') doAttrs(root, L); return; }
    doAttrs(root, L);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
      acceptNode: function (n) { if (n.nodeType === 1 && skip(n)) { if (n.tagName === 'TEXTAREA') doAttrs(n, L); return NodeFilter.FILTER_REJECT; } return NodeFilter.FILTER_ACCEPT; }
    }), n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n, L); else doAttrs(n, L); }
  }
  var busy = false, pend = [], full = false, raf = 0, lastL = null;
  function flush() {
    raf = 0; var L = lang(); busy = true;
    if (full || L !== lastL) { walk(document.body, L); full = false; }
    else for (var i = 0; i < pend.length; i++) if (pend[i].isConnected) walk(pend[i], L);
    pend = []; lastL = L; busy = false;
  }
  function later() { if (!raf) raf = requestAnimationFrame(flush); }
  function langSelect() {
    var s = document.querySelectorAll('select');
    for (var i = 0; i < s.length; i++) if (s[i].querySelector('option[value="ja"]')) return s[i];
    return null;
  }
  function restore() {
    var want = null; try { want = localStorage.getItem('ghLang'); } catch (e) {}
    if (!want || want === 'en') return true;
    var s = langSelect(); if (!s) return false;
    if (s.value !== want && s.querySelector('option[value="' + want + '"]')) {
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, want);
      s.dispatchEvent(new Event('change', { bubbles: true }));
    }
    if (document.documentElement.lang !== want) document.documentElement.lang = want;
    return true;
  }
  function start() {
    new MutationObserver(function (ms) {
      if (busy) return;
      for (var i = 0; i < ms.length; i++) {
        var m = ms[i];
        if (m.type === 'attributes') { if (m.target === document.documentElement) full = true; else pend.push(m.target); }
        else if (m.type === 'characterData') pend.push(m.target);
        else for (var j = 0; j < m.addedNodes.length; j++) pend.push(m.addedNodes[j]);
      }
      later();
    }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS.concat(['lang']) });
    document.addEventListener('change', function (e) {
      var s = e.target; if (!s || s.tagName !== 'SELECT' || !s.querySelector('option[value="ja"]')) return;
      try { localStorage.setItem('ghLang', s.value); } catch (x) {}
      if (document.documentElement.lang !== s.value) document.documentElement.lang = s.value;
      full = true; later();
    }, true);
    function go() { var k = 0, iv = setInterval(function () { if (restore() || ++k > 60) clearInterval(iv); }, 100); }
    setTimeout(go, 150);
    full = true; later();
  }
  window.ghI18n = { tr: function (s) { var L = lang(); return L === 'en' ? s : tr(s, LANGS.indexOf(L)); } };
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
})();
