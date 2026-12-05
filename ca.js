/* GHUB: contract address chips (one-click copy) and "view on explorer" links. Shared by home and sale pages. */
(function () {
  var EXP = 'https://sepolia-explorer.giwa.io';
  window.GHUB_EXPLORER = EXP;
  var css = '.gh-ca{position:relative;display:inline-flex;align-items:center;gap:6px;width:max-content;max-width:100%;font-size:12px;color:#A6A6A6;border:1px solid #2E2E2E;background:#0F0F0F;border-radius:6px;padding:3px 8px;cursor:pointer;text-transform:none;letter-spacing:0;vertical-align:middle;transition:border-color .15s,color .15s}'
    + '.gh-ca code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;color:#D9D9D9}.gh-ca-l{font-size:10px;font-weight:700;letter-spacing:.12em;color:#CDA77B}'
    + '.gh-ca:hover,.gh-ca:focus-visible{border-color:#C9302C;color:#F2F2F2;outline:none}.gh-ca.is-copied{border-color:#5CD68A;color:#5CD68A}'
    + '.gh-ca::after{content:"Copied";position:absolute;left:50%;bottom:calc(100% + 6px);transform:translate(-50%,4px);background:#5CD68A;color:#0C0C0C;font-size:11px;font-weight:700;letter-spacing:.08em;padding:3px 8px;border-radius:4px;opacity:0;pointer-events:none;transition:opacity .15s,transform .15s;white-space:nowrap;text-transform:uppercase;z-index:5}'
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
