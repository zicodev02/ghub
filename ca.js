/* GHUB: contract address chips (one-click copy) and "view on explorer" links. Shared by home and sale pages. */
(function () {
  var EXP = 'https://sepolia-explorer.giwa.io';
  window.GHUB_EXPLORER = EXP;
  var css = 'html{--gh-cp:"Copied"}html[lang=ko]{--gh-cp:"복사됨"}html[lang=ja]{--gh-cp:"コピーしました"}html[lang=zh]{--gh-cp:"已复制"}html[lang=es]{--gh-cp:"Copiado"}html[lang=vi]{--gh-cp:"Đã sao chép"}'
    + '.gh-ca{position:relative;display:inline-flex;align-items:center;gap:6px;width:max-content;max-width:100%;font-size:12px;color:#A6A6A6;border:1px solid #2E2E2E;background:#0F0F0F;border-radius:6px;padding:3px 8px;cursor:pointer;text-transform:none;letter-spacing:0;vertical-align:middle;transition:border-color .15s,color .15s}'
    + '.gh-ca code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;color:#D9D9D9}.gh-ca-l{font-size:11px;font-weight:700;letter-spacing:.12em;color:#CDA77B}'
    + '.gh-ca:hover,.gh-ca:focus-visible{border-color:#C9302C;color:#F2F2F2;outline:none}.gh-ca.is-copied{border-color:#5CD68A;color:#5CD68A}'
    + '.gh-ca::after{content:var(--gh-cp,"Copied");position:absolute;left:50%;bottom:calc(100% + 6px);transform:translate(-50%,4px);background:#5CD68A;color:#0C0C0C;font-size:11px;font-weight:700;letter-spacing:.08em;padding:3px 8px;border-radius:4px;opacity:0;pointer-events:none;transition:opacity .15s,transform .15s;white-space:nowrap;text-transform:uppercase;z-index:5}'
    + '.gh-ca.is-copied::after{opacity:1;transform:translate(-50%,0)}'
    + '.gh-carow{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:6px}'
    + '.gh-cax{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border:1px solid #2E2E2E;background:#0F0F0F;border-radius:6px;color:#A6A6A6;cursor:pointer;flex:none;transition:border-color .15s,color .15s}'
    + '.gh-cax:hover,.gh-cax:focus-visible{border-color:#C9302C;color:#F2F2F2;outline:none}'
    + '.gh-cax-t{width:auto;padding:0 8px;gap:5px;font-size:12px;font-weight:600;letter-spacing:.06em;text-decoration:none}'
    + '.gh-row .gh-carow{margin-top:0;display:inline-flex}.gh-row .gh-ca{padding:1px 6px}.gh-row .gh-cax{width:20px;height:20px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  function copy(el) {
    var v = el.getAttribute('data-ca'); if (!v) return;
    var done = function () { el.classList.add('is-copied'); clearTimeout(el._cpT); el._cpT = setTimeout(function () { el.classList.remove('is-copied'); }, 1400); };
    var fb = function () { var t = document.createElement('textarea'); t.value = v; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (x) {} t.remove(); done(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(done, fb); else fb();
  }
  function act(e) {
    var t = e.target; if (!t.closest) return;
    var c = t.closest('.gh-ca');
    if (c) { e.preventDefault(); e.stopPropagation(); copy(c); return; }
    var x = t.closest('span.gh-cax[data-href]');
    if (x) { e.preventDefault(); e.stopPropagation(); window.open(x.getAttribute('data-href'), '_blank', 'noopener'); }
  }
  document.addEventListener('click', act, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') act(e); }, true);
})();
/* Sale page: team links (website, X, Telegram) beside the ticker. Sample links until real sales carry the team's own. */
(function () {
  var css = '.gh-slrow{display:flex;flex-wrap:wrap;align-items:center;gap:8px;color:#A6A6A6}.gh-sltk{margin-right:4px}'
    + '.gh-slk{display:inline-flex;flex-wrap:wrap;gap:6px}.gh-slk a{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border:1px solid #2E2E2E;background:#0F0F0F;border-radius:6px;color:#D9D9D9;font-size:12px;font-weight:600;letter-spacing:.06em;text-decoration:none;transition:border-color .15s,color .15s}'
    + '.gh-slk a:hover,.gh-slk a:focus-visible{border-color:#C9302C;color:#F2F2F2;outline:none}.gh-slk a svg{flex:none}.gh-slk .gh-slk-n{font-size:12px;color:#6B6B6B;letter-spacing:.06em}';
  var IC = {
    w: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="8" cy="8" r="6.2"/><path d="M1.8 8h12.4M8 1.8c2 2 2 10.4 0 12.4M8 1.8c-2 2-2 10.4 0 12.4"/></svg>',
    x: '<svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M18.2 2.3h3.4l-7.4 8.4L23 21.7h-6.8l-5.3-6.9-6.1 6.9H1.4l7.9-9L.9 2.3h7l4.8 6.3zm-1.2 17.4h1.9L7 4.2H5z"/></svg>',
    t: '<svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21.9 4.1 18.6 19.6c-.2 1.1-.9 1.4-1.8.9l-5-3.7-2.4 2.3c-.3.3-.5.5-1 .5l.4-5.1 9.2-8.3c.4-.4-.1-.6-.6-.2L6 13.2 1.1 11.7c-1.1-.3-1.1-1.1.2-1.6L20.5 2.7c.9-.3 1.7.2 1.4 1.4z"/></svg>'
  };
  var NM = { w: 'Website', x: 'X', t: 'Telegram' };
  function fill() {
    var box = document.querySelector('.gh-slk'); if (!box) return false;
    if (box.getAttribute('data-done')) return true;
    if (!document.getElementById('gh-slk-css')) { var st = document.createElement('style'); st.id = 'gh-slk-css'; st.textContent = css; document.head.appendChild(st); }
    var q = new URLSearchParams(location.search), k = (q.get('k') || (q.get('t') ? 'token' : 'DUMPL')).replace('$', ''), slug = k.toLowerCase();
    var have = q.has('s') ? q.get('s') : 'wxt';
    var url = { w: 'https://example.com/' + slug, x: 'https://x.com/search?q=%24' + k.toUpperCase(), t: 'https://t.me/s/' + slug + '_sample' };
    var h = '';
    'wxt'.split('').forEach(function (c) { if (have.indexOf(c) >= 0) h += '<a href="' + url[c] + '" target="_blank" rel="noopener noreferrer" title="' + NM[c] + ' (sample link)" aria-label="' + NM[c] + ' (sample link)">' + IC[c] + NM[c] + '</a>'; });
    var tkEl = document.querySelector('.gh-sltk'); if (tkEl && tkEl.textContent.indexOf('[TICKER]') >= 0) tkEl.textContent = '$' + k.toUpperCase();
    box.innerHTML = h || '<span class="gh-slk-n">No links listed</span>';
    box.setAttribute('data-done', '1');
    return true;
  }
  var n = 0, iv = setInterval(function () { if (fill() || ++n > 150) clearInterval(iv); }, 60);
  new MutationObserver(function () { var b = document.querySelector('.gh-slk'); if (b && !b.getAttribute('data-done')) fill(); }).observe(document.documentElement, { childList: true, subtree: true });
})();
