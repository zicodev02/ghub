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
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
