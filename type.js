/* GHUB typography helper: marks sentence-length text for normal case and
   tells the page which language is showing so CJK text gets the right font. */
(function () {
  var SKIP = 'H1,H2,H3,H4,SUMMARY,BUTTON,LABEL,TH,OPTION,SCRIPT,STYLE,TEXTAREA,INPUT,SELECT';
  function words(el) {
    var t = '';
    for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3) t += n.textContent;
    t = t.trim();
    return t ? t.split(/\s+/).length : 0;
  }
  function mark() {
    var all = document.body.querySelectorAll('*');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (SKIP.indexOf(el.tagName) >= 0 || el.hasAttribute('data-ghlc')) continue;
      if (el.closest('.gh-onair,.gh-hud,.gh-caps,button,h1,h2,h3,summary,svg')) continue;
      if (words(el) >= 7) el.setAttribute('data-ghlc', '');
    }
    var lg = 'en';
    var sels = document.querySelectorAll('select');
    for (var j = 0; j < sels.length; j++) if (sels[j].querySelector('option[value="ja"]')) { lg = sels[j].value || 'en'; break; }
    if (document.documentElement.lang !== lg) document.documentElement.lang = lg;
  }
  var t = 0;
  function soon() { if (t) return; t = 1; var go = function () { t = 0; mark(); }; if (window.ghIdle) window.ghIdle(go, 160); else setTimeout(go, 160); }
  function start() {
    mark();
    new MutationObserver(soon).observe(document.body, { childList: true, subtree: true, characterData: true });
    document.addEventListener('change', soon, true);
  }
  // Size every dropdown to the option that is showing (not its longest option), so boxes fit their text (Dev, 2026-12-10).
  var cv = document.createElement('canvas').getContext('2d');
  function fitSel(sel) {
    if (!sel || sel.multiple || sel.hasAttribute('data-gh-nofit') || !sel.offsetParent) return;
    var o = sel.options[sel.selectedIndex]; if (!o) return;
    var cs = getComputedStyle(sel), t = o.text.trim();
    if (cs.textTransform === 'uppercase') t = t.toUpperCase();
    cv.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    var ls = parseFloat(cs.letterSpacing) || 0;
    var w = Math.ceil(cv.measureText(t).width + ls * t.length + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth) + 2);
    if (sel.style.width !== w + 'px') sel.style.setProperty('width', w + 'px', 'important');
    sel.style.setProperty('min-width', '0', 'important'); sel.style.setProperty('flex', 'none', 'important');
  }
  function fitAll() { var s = document.querySelectorAll('select'); for (var i = 0; i < s.length; i++) fitSel(s[i]); }
  var ft = 0;
  function fitSoon() { if (ft) return; ft = 1; var go = function () { ft = 0; fitAll(); }; if (window.ghIdle) window.ghIdle(go, 80); else setTimeout(go, 80); }
  document.addEventListener('change', function (e) { if (e.target && e.target.tagName === 'SELECT') { fitSel(e.target); fitSoon(); } }, true);
  window.addEventListener('resize', fitSoon);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitSoon);
  new MutationObserver(fitSoon).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['lang'] });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
