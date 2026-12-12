/* GHUB: old-TV switch-off when going to Hub Verified, switch-on when it opens. */
(function () {
  var css = '.gh-tv{position:fixed;inset:0;z-index:2147483000;pointer-events:none}'
    + '.gh-tv i{position:absolute;left:0;right:0;height:0;background:#000}.gh-tv .t{top:0}.gh-tv .b{bottom:0}'
    + '.gh-tv b{position:absolute;left:0;right:0;top:50%;height:3px;margin-top:-1.5px;background:#fff;opacity:0;box-shadow:0 0 14px #fff,0 0 42px rgba(181,123,255,.95)}'
    + '.gh-tv.off{animation:ghTvFlash .22s ease-out}'
    + '.gh-tv.off i{animation:ghTvClose .28s cubic-bezier(.65,0,.9,.35) forwards}'
    + '.gh-tv.off b{animation:ghTvLine .36s .24s ease-in forwards}'
    + '.gh-tv.on i{height:50.5%;animation:ghTvOpen .45s .4s cubic-bezier(.2,.7,.3,1) forwards}'
    + '.gh-tv.on b{animation:ghTvLineIn .45s ease-out forwards}'
    + '@keyframes ghTvFlash{0%{background:rgba(255,255,255,.22)}100%{background:transparent}}'
    + '@keyframes ghTvClose{to{height:50.5%}}'
    + '@keyframes ghTvLine{0%{opacity:1;transform:scaleX(1)}75%{opacity:1;transform:scaleX(.012)}100%{opacity:0;transform:scaleX(0)}}'
    + '@keyframes ghTvLineIn{0%{opacity:0;transform:scaleX(0)}12%{opacity:1;transform:scaleX(.012)}80%{opacity:1;transform:scaleX(1)}100%{opacity:0;transform:scaleX(1)}}'
    + '@keyframes ghTvOpen{from{height:50.5%}to{height:0}}'
    + 'html.gh-tvwait,html.gh-tvwait body{background:#000!important}html.gh-tvwait body>*{visibility:hidden}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isPH = /prehype\.html$/.test(location.pathname);
  function make(cls) { var d = document.createElement('div'); d.className = 'gh-tv ' + cls; d.setAttribute('aria-hidden', 'true'); d.innerHTML = '<i class="t"></i><i class="b"></i><b></b>'; document.body.appendChild(d); return d; }
  var on = false; try { on = sessionStorage.getItem('ghTv') === '1'; sessionStorage.removeItem('ghTv'); } catch (e) {}
  if (on && isPH && !reduce) {
    document.documentElement.classList.add('gh-tvwait');
    var start = function () { var d = make('on'); document.documentElement.classList.remove('gh-tvwait'); setTimeout(function () { d.remove(); }, 950); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 60); }); else setTimeout(start, 60);
    setTimeout(function () { document.documentElement.classList.remove('gh-tvwait'); }, 2500);
  }
  document.addEventListener('click', function (e) {
    if (isPH || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || a.target === '_blank') return;
    var u; try { u = new URL(a.getAttribute('href'), location.href); } catch (x) { return; }
    if (u.origin !== location.origin || !/prehype\.html$/.test(u.pathname)) return;
    e.preventDefault(); e.stopPropagation();
    if (reduce) { location.href = u.href; return; }
    try { sessionStorage.setItem('ghTv', '1'); } catch (x) {}
    make('off');
    setTimeout(function () { location.href = u.href; }, 640);
  }, true);
})();
/* GHUB: close the header Portfolio menu on outside click or Escape. */
(function () {
  document.addEventListener('click', function (e) { document.querySelectorAll('details.gh-pf[open],details.gh-more[open]').forEach(function (d) { if ((e.target.isConnected && !d.contains(e.target)) || (e.target.closest && e.target.closest('.gh-pfm a,.gh-menu a'))) d.removeAttribute('open'); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') document.querySelectorAll('details.gh-pf[open],details.gh-more[open]').forEach(function (d) { d.removeAttribute('open'); }); });
})();
/* GHUB: the corner back link returns to the previous GHUB page when there is one, else home. */
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a.gh-back'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  try { if (document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1) { e.preventDefault(); history.back(); } } catch (err) {}
});

/* GHUB: "Connect wallet" opens a side panel with suggested wallets. UI only: nothing really connects.
   On pages where the button already has a demo action (e.g. the sale page), picking a wallet runs it. */
(function () {
  var WALLETS = [
    { n: 'Phantom', s: 'Popular', c: 'linear-gradient(135deg,#AB9FF2,#5B4BC4)', i: 'P' },
    { n: 'MetaMask', s: 'Browser extension', c: 'linear-gradient(135deg,#F6851B,#C35A0B)', i: 'M' },
    { n: 'Rabby Wallet', s: 'Browser extension', c: 'linear-gradient(135deg,#8697FF,#4C5FD5)', i: 'R' },
    { n: 'Zerion Wallet', s: 'Mobile and extension', c: 'linear-gradient(135deg,#3E7BFA,#1D3FBF)', i: 'Z' }
  ];
  var RE = /^\s*(connect wallet|지갑 연결|ウォレット接続|连接钱包|conectar billetera|kết nối ví)\s*$/i, panel = null, origin = null, bypass = false, lastFocus = null;
  function css() {
    if (document.getElementById('gh-wd-css')) return;
    var st = document.createElement('style'); st.id = 'gh-wd-css';
    st.textContent = '.gh-wd-bg{position:fixed;inset:0;z-index:300;background:rgba(0,0,0,.55);backdrop-filter:blur(2px);opacity:0;transition:opacity .25s}' +
      '.gh-wd-bg.on{opacity:1}' +
      '.gh-wd{position:fixed;top:0;right:0;bottom:0;z-index:301;width:min(380px,100vw);box-sizing:border-box;background:#121212;border-left:1px solid #2E2E2E;box-shadow:-24px 0 60px rgba(0,0,0,.6);padding:22px;display:flex;flex-direction:column;gap:16px;transform:translateX(100%);transition:transform .3s cubic-bezier(.2,.8,.2,1);font-family:"Chakra Petch",var(--gh-cjk),sans-serif;text-transform:uppercase;color:#F2F2F2;overflow-y:auto}' +
      '.gh-wd.on{transform:none}' +
      '.gh-wd-h{display:flex;align-items:center;justify-content:space-between;gap:12px}' +
      '.gh-wd-h h2{margin:0;font-family:"Russo One",sans-serif;font-weight:400;font-size:22px}' +
      '.gh-wd-x{width:36px;height:36px;border-radius:8px;border:1px solid #363636;background:transparent;color:#F2F2F2;font-size:20px;line-height:1;cursor:pointer}' +
      '.gh-wd-x:hover{border-color:#C9302C}' +
      '.gh-wd-p{margin:0;color:#A6A6A6;font-size:14px;line-height:1.5}' +
      '.gh-wd-l{display:grid;gap:8px}' +
      '.gh-wd-w{display:flex;align-items:center;gap:14px;width:100%;box-sizing:border-box;padding:12px 14px;border-radius:12px;border:1px solid #2A2A2A;background:#171717;color:#F2F2F2;font:inherit;text-align:left;cursor:pointer;transition:border-color .15s,background .15s}' +
      '.gh-wd-w:hover,.gh-wd-w:focus-visible{border-color:#CDA77B;background:#1C1C1C;outline:none}' +
      '.gh-wd-i{width:40px;height:40px;border-radius:10px;flex:none;display:grid;place-items:center;font-family:"Russo One",sans-serif;font-size:18px;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.35)}' +
      '.gh-wd-n{font-weight:700;font-size:15px;letter-spacing:.02em}.gh-wd-s{font-size:12px;color:#8F8F8F;margin-top:2px}' +
      '.gh-wd-go{margin-left:auto;color:#6B6B6B;font-size:18px}' +
      '.gh-wd-o .gh-wd-i{background:#1F1F1F;border:1px dashed #4A4A4A;color:#A6A6A6}' +
      '.gh-wd-sep{font-size:11px;letter-spacing:.14em;color:#6B6B6B;margin-top:4px}' +
      '.gh-wd-st{display:none;flex-direction:column;align-items:center;text-align:center;gap:12px;padding:28px 8px}' +
      '.gh-wd.busy .gh-wd-st{display:flex}.gh-wd.busy .gh-wd-l,.gh-wd.busy .gh-wd-sep,.gh-wd.busy .gh-wd-p{display:none}' +
      '.gh-wd-sp{width:46px;height:46px;border-radius:50%;border:3px solid #2A2A2A;border-top-color:#F26B5E;animation:ghwdspin .8s linear infinite}' +
      '.gh-wd.done .gh-wd-sp{animation:none;border-color:#CDA77B;display:grid;place-items:center}' +
      '@keyframes ghwdspin{to{transform:rotate(360deg)}}' +
      '.gh-wd-ok{border:1px solid #363636;border-radius:8px;padding:10px 18px;background:transparent;color:#F2F2F2;font:inherit;font-weight:600;cursor:pointer;display:none}.gh-wd.done .gh-wd-ok{display:inline-block}' +
      '.gh-wd-f{margin-top:auto;font-size:11px;letter-spacing:.06em;line-height:1.6;color:#6B6B6B;border-top:1px solid #222;padding-top:12px}' +
      '@media (prefers-reduced-motion:reduce){.gh-wd,.gh-wd-bg{transition:none}}';
    document.head.appendChild(st);
  }
  window.ghWdCss = css;
  function row(w, other) {
    return '<button type="button" class="gh-wd-w' + (other ? ' gh-wd-o' : '') + '" data-w="' + w.n + '"><span class="gh-wd-i" aria-hidden="true"' + (other ? '' : ' style="background:' + w.c + '"') + '>' + w.i + '</span><span><div class="gh-wd-n">' + w.n + '</div><div class="gh-wd-s">' + w.s + '</div></span><span class="gh-wd-go" aria-hidden="true">›</span></button>';
  }
  function build() {
    css();
    var bg = document.createElement('div'); bg.className = 'gh-wd-bg';
    var p = document.createElement('aside'); p.className = 'gh-wd'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true'); p.setAttribute('aria-labelledby', 'gh-wd-t');
    p.innerHTML = '<div class="gh-wd-h"><h2 id="gh-wd-t">Connect wallet</h2><button type="button" class="gh-wd-x" aria-label="Close">×</button></div>' +
      '<p class="gh-wd-p">Pick a wallet to use on GHUB. You will need GIWA Sepolia testnet (chain 91342).</p>' +
      '<div class="gh-wd-sep">SUGGESTED</div><div class="gh-wd-l">' + WALLETS.map(function (w) { return row(w); }).join('') + '</div>' +
      '<div class="gh-wd-sep">MORE</div><div class="gh-wd-l">' + row({ n: 'Other wallets', s: 'WalletConnect, browser wallets and more', i: '+' }, true) + '</div>' +
      '<div class="gh-wd-st" aria-live="polite"><div class="gh-wd-sp"></div><div class="gh-wd-n gh-wd-sn"></div><div class="gh-wd-s gh-wd-ss"></div><button type="button" class="gh-wd-ok">Done</button></div>' +
      '<div class="gh-wd-f">' + (window.GH_LIVE ? 'GHUB NEVER ASKS FOR YOUR SEED PHRASE.' : 'DEMO. WALLETS ARE NOT CONNECTED YET: THIS IS A UI PREVIEW ON GIWA SEPOLIA TESTNET. GHUB NEVER ASKS FOR YOUR SEED PHRASE.') + '</div>';
    document.body.appendChild(bg); document.body.appendChild(p);
    bg.addEventListener('click', close);
    p.addEventListener('click', function (e) {
      if (e.target.closest('.gh-wd-x') || e.target.closest('.gh-wd-ok')) { close(); return; }
      var w = e.target.closest('.gh-wd-w'); if (w) pick(w.getAttribute('data-w'));
    });
    panel = { bg: bg, p: p };
  }
  function open(btn) {
    if (!panel) build();
    origin = btn; lastFocus = document.activeElement;
    document.querySelectorAll('details[open]').forEach(function (d) { d.removeAttribute('open'); });
    panel.p.classList.remove('busy', 'done'); panel.bg.style.display = ''; panel.p.style.display = '';
    requestAnimationFrame(function () { panel.bg.classList.add('on'); panel.p.classList.add('on'); var f = panel.p.querySelector('.gh-wd-w'); if (f) f.focus(); });
  }
  function close() {
    if (!panel) return; clearTimeout(panel.t);
    panel.bg.classList.remove('on'); panel.p.classList.remove('on');
    setTimeout(function () { if (!panel.p.classList.contains('on')) { panel.bg.style.display = 'none'; } }, 320);
    if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus();
  }
  function pick(name) {
    var p = panel.p; p.classList.add('busy'); p.classList.remove('done');
    if (window.GH_LIVE) {
      p.classList.add('done'); p.querySelector('.gh-wd-sp').textContent = '⏳';
      p.querySelector('.gh-wd-sn').textContent = 'Wallet connections open soon';
      p.querySelector('.gh-wd-ss').textContent = 'GHUB is finishing its contracts on GIWA. You will be able to connect ' + name + ' here when launches open. Follow @HubonGIWA on X for the date.';
      return;
    }
    p.querySelector('.gh-wd-sn').textContent = 'Opening ' + name + '…';
    p.querySelector('.gh-wd-ss').textContent = 'Approve the request in your wallet.';
    panel.t = setTimeout(function () {
      var btn = origin, acts = btn && btn.hasAttribute('data-gh-act');
      p.classList.add('done');
      p.querySelector('.gh-wd-sp').textContent = '✓';
      var addr = '0x'; for (var i = 0; i < 40; i++) addr += '0123456789abcdef'[Math.floor(Math.random() * 16)];
      if (window.ghWallet) window.ghWallet.set({ a: addr, n: name });
      p.querySelector('.gh-wd-sn').textContent = name + ' connected (demo)';
      p.querySelector('.gh-wd-ss').textContent = 'Demo wallet ' + addr.slice(0, 6) + '…' + addr.slice(-4) + ' on GIWA Sepolia. Nothing real is connected yet.';
      if (acts && document.contains(btn)) { bypass = true; btn.click(); bypass = false; }
      panel.t = setTimeout(close, 1100);
    }, 1100);
  }
  window.addEventListener('click', function (e) {
    if (bypass) return;
    var b = e.target.closest && e.target.closest('button'); if (!b || !(RE.test(b.textContent || '') || b.hasAttribute('data-gh-wd'))) return;
    if (b.closest('.gh-wd')) return;
    if (window.ghWallet && window.ghWallet.get() && !b.classList.contains('gh-cwb')) return;
    e.preventDefault(); e.stopPropagation(); open(b);
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel && panel.p.classList.contains('on')) close(); });
})();

/* GHUB: link socials (mainly X) to your profile. Demo only: the handle is kept in this browser, nothing is sent to X. */
(function () {
  var KEY = 'gh-x', panel = null, lastFocus = null;
  function get() { try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); return v && /^[A-Za-z0-9_]{1,15}$/.test(v.h) ? v : null; } catch (e) { return null; } }
  function put(v) { try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); } catch (e) {} paint(); if (window.ghWallet && window.ghWallet.paint) window.ghWallet.paint(); }
  function av(h) { return '<span class="gh-xav" aria-hidden="true">' + h.charAt(0).toUpperCase() + '</span>'; }
  function paint() {
    var v = get(), root = document.documentElement;
    if (v) root.setAttribute('data-ghx', v.h); else root.removeAttribute('data-ghx');
    if (!v) return;
    document.querySelectorAll('.gh-pf-h').forEach(function (el) { if (el.getAttribute('data-h') !== v.h) { el.innerHTML = av(v.h) + '@' + v.h; el.setAttribute('data-h', v.h); } });
    document.querySelectorAll('.gh-pfx-on').forEach(function (el) { if (el.textContent !== '@' + v.h) el.textContent = '@' + v.h; });
    document.querySelectorAll('.gh-xrow-on').forEach(function (el) { if (el.getAttribute('data-h') !== v.h) { el.innerHTML = av(v.h) + '<span>@' + v.h + '</span><a href="https://x.com/' + v.h + '" target="_blank" rel="noopener noreferrer" style="color:#A6A6A6;font-weight:500;font-size:13px">View on X ↗</a>'; el.setAttribute('data-h', v.h); } });
  }
  function css() {
    if (window.ghWdCss) window.ghWdCss();
    if (document.getElementById('gh-xp-css')) return;
    var st = document.createElement('style'); st.id = 'gh-xp-css';
    st.textContent = '.gh-xp-card{border:1px solid #2A2A2A;background:#171717;border-radius:12px;padding:14px;display:grid;gap:12px}' +
      '.gh-xp-top{display:flex;align-items:center;gap:12px}.gh-xp-ic{width:40px;height:40px;border-radius:10px;background:#000;border:1px solid #333;display:grid;place-items:center;color:#fff;flex:none}' +
      '.gh-xp-f{display:flex;gap:8px}.gh-xp-in{flex:1;min-width:0;display:flex;align-items:center;border:1px solid #363636;border-radius:8px;background:#0E0E0E;padding:0 10px;color:#8F8F8F}' +
      '.gh-xp-in input{flex:1;min-width:0;background:transparent;border:0;outline:0;color:#F2F2F2;font:inherit;font-size:15px;padding:10px 4px;text-transform:none}' +
      '.gh-xp-in:focus-within{border-color:#CDA77B}' +
      '.gh-xp-go{background:#C9302C;color:#fff;border:0;border-radius:8px;padding:0 16px;font:inherit;font-weight:700;cursor:pointer;min-height:42px}.gh-xp-go:hover{background:#D9403B}' +
      '.gh-xp-err{font-size:12px;color:#F26B5E;min-height:14px;text-transform:none}' +
      '.gh-xp-on{display:flex;align-items:center;gap:12px;text-transform:none}.gh-xp-on .gh-xav{width:40px;height:40px;font-size:17px}' +
      '.gh-xp-un{margin-left:auto;background:transparent;border:1px solid #363636;color:#A6A6A6;border-radius:8px;padding:8px 12px;font:inherit;font-size:12px;font-weight:600;cursor:pointer}.gh-xp-un:hover{border-color:#C9302C;color:#F2F2F2}' +
      '.gh-xp-soon{opacity:.5;cursor:default}.gh-xp-soon .gh-wd-go{font-size:11px;letter-spacing:.1em}';
    document.head.appendChild(st);
  }
  var XI = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M18.2 2.3h3.4l-7.4 8.4L23 21.7h-6.8l-5.3-6.9-6.1 6.9H1.4l7.9-9L.9 2.3h7l4.8 6.3zm-1.2 17.4h1.9L7 4.2H5z"/></svg>';
  function body() {
    var v = get();
    var x = v ? '<div class="gh-xp-on">' + av(v.h) + '<div><div class="gh-wd-n">@' + v.h + '</div><div class="gh-wd-s">Shown on your profile</div></div><button type="button" class="gh-xp-un">Unlink</button></div>'
      : '<form class="gh-xp-form" novalidate><div class="gh-xp-f"><label class="gh-xp-in">@<input name="h" maxlength="64" autocomplete="off" spellcheck="false" placeholder="yourhandle" aria-label="Your X handle"></label><button class="gh-xp-go" type="submit">Link X</button></div><div class="gh-xp-err" aria-live="polite"></div></form>';
    return '<div class="gh-wd-h"><h2 id="gh-xp-t">Socials</h2><button type="button" class="gh-wd-x" aria-label="Close">×</button></div>' +
      '<p class="gh-wd-p">Link your X so other traders can see who is behind the wallet. Your handle and picture show on your profile and next to your trades.</p>' +
      '<div class="gh-xp-card"><div class="gh-xp-top"><span class="gh-xp-ic">' + XI + '</span><div><div class="gh-wd-n">X</div><div class="gh-wd-s">' + (v ? 'Linked' : 'Recommended') + '</div></div></div>' + x + '</div>' +
      '<div class="gh-wd-sep">MORE SOON</div><div class="gh-wd-l">' +
      ['Telegram', 'Farcaster', 'Discord'].map(function (n) { return '<div class="gh-wd-w gh-xp-soon" aria-disabled="true"><span class="gh-wd-i" style="background:#1F1F1F;border:1px solid #333;color:#8F8F8F">' + n.charAt(0) + '</span><span><div class="gh-wd-n">' + n + '</div></span><span class="gh-wd-go">SOON</span></div>'; }).join('') + '</div>' +
      '<div class="gh-wd-f">DEMO. REAL SIGN-IN WITH X COMES LATER. YOUR HANDLE IS ONLY SAVED IN THIS BROWSER AND NOTHING IS SENT TO X.</div>';
  }
  function render() { panel.p.innerHTML = body(); var i = panel.p.querySelector('input'); if (i) setTimeout(function () { i.focus(); }, 50); }
  function open() {
    css();
    if (!panel) {
      var bg = document.createElement('div'); bg.className = 'gh-wd-bg';
      var p = document.createElement('aside'); p.className = 'gh-wd'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true'); p.setAttribute('aria-labelledby', 'gh-xp-t');
      document.body.appendChild(bg); document.body.appendChild(p); panel = { bg: bg, p: p };
      bg.addEventListener('click', close);
      p.addEventListener('click', function (e) {
        if (e.target.closest('.gh-wd-x')) return close();
        if (e.target.closest('.gh-xp-un')) { put(null); render(); }
      });
      p.addEventListener('submit', function (e) {
        e.preventDefault(); var inp = p.querySelector('input'), h = (inp.value || '').trim().replace(/^@/, '').replace(/^https?:\/\/(www\.)?(x|twitter)\.com\//i, '').split(/[/?#]/)[0];
        if (!/^[A-Za-z0-9_]{1,15}$/.test(h)) { p.querySelector('.gh-xp-err').textContent = 'Use 1 to 15 letters, numbers or underscores.'; inp.focus(); return; }
        put({ h: h, t: Date.now() }); render();
      });
    }
    lastFocus = document.activeElement;
    document.querySelectorAll('details[open]').forEach(function (d) { d.removeAttribute('open'); });
    render(); panel.bg.style.display = '';
    requestAnimationFrame(function () { panel.bg.classList.add('on'); panel.p.classList.add('on'); });
  }
  function close() {
    if (!panel) return; panel.bg.classList.remove('on'); panel.p.classList.remove('on');
    setTimeout(function () { if (!panel.p.classList.contains('on')) panel.bg.style.display = 'none'; }, 320);
    if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus();
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-gh-x]'); if (b) { e.preventDefault(); open(); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel && panel.p.classList.contains('on')) close(); });
  window.addEventListener('storage', function (e) { if (e.key === KEY) paint(); });
  paint(); var n = 0, iv = setInterval(function () { paint(); if (++n > 40) clearInterval(iv); }, 250);
  if (window.MutationObserver) new MutationObserver(function () { if (get()) paint(); }).observe(document.documentElement, { childList: true, subtree: true });
})();

/* Compact phone header: one row (logo, search, Profile, menu button); nav, network and language fold into the menu. */
(function () {
  var css = '@media (max-width:640px){' +
    'header>div{display:flex !important;flex-wrap:wrap !important;align-items:center !important;gap:8px !important;padding:10px 16px !important;row-gap:10px !important}' +
    'header .gh-hl{display:contents !important}header .gh-brand{order:1;flex:none;gap:0 !important}header .gh-socs{display:none !important}' +
    'header svg.gh-logo{height:30px !important}' +
    'header>div>form.gh-search{order:2;flex:1 1 0 !important;min-width:0 !important;max-width:none !important;width:auto !important;min-height:38px !important}' +
    'header>div>form.gh-search input{min-height:36px !important}header>div>form.gh-search button{display:none !important}' +
    'header>div>form.gh-search:not(:focus-within){flex:0 0 38px !important;width:38px !important;padding:0 !important;justify-content:center !important;cursor:pointer}header>div>form.gh-search:not(:focus-within) input{position:absolute !important;inset:0;opacity:0;width:100% !important;cursor:pointer}header>div>form.gh-search{position:relative}header>div>form.gh-search:not(:focus-within) svg{margin:0 auto !important}' +
    'header>div>form.gh-search:focus-within{order:6 !important;flex:1 1 100% !important}' +
    '.gh-hud{display:none !important}' +
    'header>div>div:not(.gh-hl){display:contents !important}header>div>*,header>div>div>*{order:5}' +
    'header .gh-pf{order:3;flex:none}header .gh-pf>summary{min-height:38px !important;padding:0 10px !important;font-size:13px !important;gap:5px !important}' +
    '.gh-mb{order:4;flex:none;display:inline-grid !important;place-items:center;width:38px;height:38px;border:1px solid #363636;border-radius:6px;background:transparent;color:#F2F2F2;cursor:pointer;padding:0}' +
    'html.gh-mopen .gh-mb{border-color:#C9302C}' +
    'header nav,header .gh-lang{display:none !important}' +
    'html.gh-mopen header nav{display:flex !important;order:10;flex-basis:100%;gap:22px !important;padding:6px 2px 2px;border-top:1px solid #262626}' +
    'html.gh-mopen header .gh-lang{display:flex !important;order:11;flex:1 1 calc(50% - 4px);min-width:0;box-sizing:border-box}' +
    'html.gh-mopen header .gh-lang select{min-width:0;flex:1}' +
    '.gh-tn{font-size:11px !important;line-height:1.4 !important;padding-top:6px !important;padding-bottom:6px !important}' + '.gh-onair{flex-wrap:nowrap !important;overflow-x:auto;white-space:nowrap;padding:6px 16px !important;scrollbar-width:none}.gh-onair::-webkit-scrollbar{display:none}' +
    '}.gh-mb{display:none}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var ICO = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  var ICX = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  function setOpen(on) { var r = document.documentElement; r.classList.toggle('gh-mopen', on); var b = document.querySelector('.gh-mb'); if (b) { b.setAttribute('aria-expanded', on ? 'true' : 'false'); b.innerHTML = on ? ICX : ICO; } }
  function ensure() {
    var row = document.querySelector('header>div'); if (!row) return;
    if (!row.querySelector('.gh-mb')) { var b = document.createElement('button'); b.type = 'button'; b.className = 'gh-mb'; b.setAttribute('aria-label', 'Menu'); b.setAttribute('aria-expanded', 'false'); b.innerHTML = ICO; row.appendChild(b); if (document.documentElement.classList.contains('gh-mopen')) setOpen(true); }
    if (!document.querySelector('.gh-tn')) { var t = [].slice.call(document.querySelectorAll('body div')).filter(function (x) { return /^\s*Testnet\./i.test(x.textContent) && x.textContent.length < 260; }).pop(); if (t) { while (t.parentElement && t.parentElement !== document.body && /^\s*Testnet\./i.test(t.parentElement.textContent) && t.parentElement.textContent.length < 260) t = t.parentElement; t.classList.add('gh-tn'); } }
    if (!document.querySelector('.gh-onair')) { var d = [].slice.call(document.querySelectorAll('div')).filter(function (x) { return x.children.length > 3 && /^\s*On air/i.test(x.textContent); })[0]; if (d) d.classList.add('gh-onair'); }
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.gh-mb')) { setOpen(!document.documentElement.classList.contains('gh-mopen')); return; }
    if (document.documentElement.classList.contains('gh-mopen') && e.target.closest && (e.target.closest('header nav a') || !e.target.closest('header'))) setOpen(false);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  var k = 0, iv = setInterval(function () { ensure(); if (++k > 40) clearInterval(iv); }, 250);
  if (window.MutationObserver) new MutationObserver(function () { if (!document.querySelector('header .gh-mb')) ensure(); }).observe(document.documentElement, { childList: true, subtree: true });
})();

/* GHUB: demo wallet state. Disconnected: header shows a "Connect wallet" button. Connected: it becomes "My GHUB" (the old Profile menu),
   whose first row shows the wallet as 0x1234…abcd with a disconnect button. Kept in this browser only (localStorage gh-w). */
(function () {
  var KEY = 'gh-w';
  try { if (window.GH_LIVE) localStorage.removeItem(KEY); } catch (e) {}
  function get() { try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); return v && /^0x[0-9a-fA-F]{40}$/.test(v.a) ? v : null; } catch (e) { return null; } }
  function short(a) { return a.slice(0, 6) + '…' + a.slice(-4); }
  var IDIS = '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 17H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h5"/><path d="M15 8l4 4-4 4"/><path d="M19 12H9"/></svg>';
  var st = document.createElement('style');
  st.textContent = 'html:not([data-ghw]) details.gh-pf{display:none !important}html[data-ghw] .gh-cwb{display:none !important}' +
    '.gh-cwb{background:#C9302C;color:#FFFFFF;border:0;border-radius:6px;padding:0 18px;min-height:44px;font:inherit;font-size:15px;font-weight:600;white-space:nowrap;cursor:pointer;text-transform:inherit}.gh-cwb:hover{background:#D9403B}' +
    '.gh-pf .gh-pf-l,.gh-pf .gh-pf-h{display:none !important}.gh-pf-my{display:inline-flex;align-items:center;gap:8px}.gh-pf-my i{display:none}' +
    'html[data-ghw] .gh-pfm .gh-pfc{display:none !important}' +
    '.gh-pf-av{display:none;width:26px;height:26px;border-radius:50%;margin:0 0 0 -8px;order:-1;place-items:center;font-family:"Russo One",sans-serif;font-size:13px;color:#fff;background:linear-gradient(135deg,#F26B5E,#7A1C18);box-shadow:0 0 0 1px rgba(255,255,255,.18)}html[data-ghx] .gh-pf-av[data-h]:not([data-h=""]){display:inline-grid}' +
    '.gh-pfwal{display:flex;align-items:center;gap:8px;padding:0 4px 0 10px;min-height:43px;margin:0;border-bottom:1px solid #262626}' +
    '.gh-pfwal span{flex:1;font-family:"Chakra Petch",monospace;font-size:14px;font-weight:600;color:#F2F2F2;letter-spacing:.04em;text-transform:none;white-space:nowrap}' +
    '.gh-pfm .gh-pfwal-x{width:32px !important;height:32px;flex:none;padding:0 !important;display:grid !important;place-items:center;border:0 !important;border-radius:6px;color:#A6A6A6 !important;background:transparent}' +
    '.gh-pfm .gh-pfwal-x:hover{color:#F26B5E !important;background:transparent}' +
    '.gh-pfm a[href="portfolio.html"]{color:#CDA77B !important;font-weight:600}.gh-pfm a[href="portfolio.html"]:hover{color:#E3C49A !important}' +
    '.gh-pfm{gap:4px !important;padding:10px !important;min-width:240px !important}.gh-pfm>a,.gh-pfm>button{padding-top:13px !important;padding-bottom:13px !important}'+
    '.gh-menu hr,.gh-pfm hr{display:none !important}.gh-pfwal{border-bottom:0 !important}' +
    '[role=dialog][aria-label="Launch date"] div,.gh-fpanel div,#gh-filters div{border-top-color:transparent !important}' +
    '@media (max-width:640px){header .gh-cwb{order:3;flex:none;min-height:38px;padding:0 12px;font-size:13px}}' +
    // My GHUB: boxless, like the network/language pickers next to it (Dev, 2026-12-12)
    '@media (min-width:641px){header .gh-pf>summary{border:0 !important;padding:0 !important;background:transparent !important;color:#A6A6A6 !important;gap:6px !important}' +
    'header .gh-pf>summary:hover,header .gh-pf[open]>summary{color:#CDA77B !important}header .gh-pf .gh-pf-av{margin:0 !important}}';
  document.head.appendChild(st);
  function paint() {
    var v = get(), root = document.documentElement;
    if (v) root.setAttribute('data-ghw', '1'); else root.removeAttribute('data-ghw');
    document.querySelectorAll('details.gh-pf').forEach(function (pf) {
      var prev = pf.previousElementSibling;
      if (!prev || !prev.classList.contains('gh-cwb')) { var c = pf.querySelector('.gh-pfc'), b = document.createElement('button'); b.type = 'button'; b.className = 'gh-cwb'; b.textContent = (c && c.textContent.trim()) || 'Connect wallet'; pf.parentNode.insertBefore(b, pf); }
      else { var c2 = pf.querySelector('.gh-pfc'), t2 = c2 && c2.textContent.trim(); if (t2 && prev.textContent !== t2) prev.textContent = t2; }
      var sm = pf.querySelector('summary'); if (sm && !sm.querySelector('.gh-pf-my')) { var m = document.createElement('span'); m.className = 'gh-pf-my'; m.textContent = 'My GHUB'; sm.insertBefore(m, sm.firstChild); }
      if (sm) { var avs = sm.querySelector('.gh-pf-av'); if (!avs) { avs = document.createElement('span'); avs.className = 'gh-pf-av'; avs.setAttribute('aria-hidden', 'true'); sm.appendChild(avs); }
        var xh = ''; try { var xv = JSON.parse(localStorage.getItem('gh-x') || 'null'); if (xv && /^[A-Za-z0-9_]{1,15}$/.test(xv.h)) xh = xv.h; } catch (e) {}
        if (avs.getAttribute('data-h') !== xh) { avs.setAttribute('data-h', xh); avs.textContent = xh ? xh.charAt(0).toUpperCase() : ''; avs.title = xh ? '@' + xh : ''; } }
      var menu = pf.querySelector('.gh-pfm'); if (!menu) return;
      var row = menu.querySelector('.gh-pfwal');
      if (v) { if (!row) { row = document.createElement('div'); row.className = 'gh-pfwal'; row.innerHTML = '<span></span><button type="button" class="gh-pfwal-x" aria-label="Disconnect wallet" title="Disconnect wallet">' + IDIS + '</button>'; menu.insertBefore(row, menu.firstChild); }
        var sp = row.querySelector('span'); if (sp.textContent !== short(v.a)) { sp.textContent = short(v.a); sp.title = v.a + (v.n ? ' · ' + v.n : '') + ' (demo)'; } }
      else if (row) row.remove();
    });
  }
  window.ghWallet = { paint: function () { paint(); }, get: get, set: function (v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} paint(); } };
  document.addEventListener('click', function (e) {
    var x = e.target.closest && e.target.closest('.gh-pfwal-x'); if (!x) return;
    e.preventDefault(); try { localStorage.removeItem(KEY); } catch (er) {} document.querySelectorAll('details.gh-pf[open]').forEach(function (d) { d.removeAttribute('open'); }); paint();
  });
  window.addEventListener('storage', function (e) { if (e.key === KEY) paint(); });
  var k = 0, iv = setInterval(function () { paint(); if (++k > 40) clearInterval(iv); }, 250);
  if (window.MutationObserver) new MutationObserver(function () { var pf = document.querySelector('details.gh-pf'); if (pf && (!pf.previousElementSibling || !pf.previousElementSibling.classList.contains('gh-cwb') || !pf.querySelector('.gh-pf-my') || (!!get() !== !!pf.querySelector('.gh-pfwal')) || (pf.querySelector('.gh-pfc') && pf.previousElementSibling.textContent !== pf.querySelector('.gh-pfc').textContent.trim()))) paint(); }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  paint();
})();

/* GHUB: cursor-following glow on .gh-why-c cards (sets --mx/--my). */
document.addEventListener('pointermove', function (e) { var c = e.target.closest && e.target.closest('.gh-why-c'); if (!c) return; var r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px'); }, { passive: true });

/* GHUB: Why GHUB cards fade in on scroll; shooting stars light up a card's border when they pass over it (window.ghWhyHit). */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, io = null, rects = [], rt = 0;
  function setup() {
    var cards = [].slice.call(document.querySelectorAll('.gh-why-c')); if (!cards.length || cards[0].__wv) return !!cards.length;
    cards.forEach(function (c) { c.__wv = 1; });
    if (reduce || !window.IntersectionObserver) return true;
    io = new IntersectionObserver(function (es) {
      var vis = es.filter(function (e) { return e.isIntersecting; }).map(function (e) { return e.target; });
      vis.forEach(function (c, i) { io.unobserve(c); c.style.setProperty('--wd', (i * 0.07) + 's'); requestAnimationFrame(function () { c.classList.add('gh-wv-in'); }); setTimeout(function () { c.classList.remove('gh-wv', 'gh-wv-in'); c.style.removeProperty('--wd'); }, 800 + i * 70); });
    }, { threshold: 0.15 });
    cards.forEach(function (c) { if (c.getBoundingClientRect().top > innerHeight) { c.classList.add('gh-wv'); io.observe(c); } });
    return true;
  }
  var k = 0, iv = setInterval(function () { if (setup() || ++k > 40) clearInterval(iv); }, 250);
  window.ghWhyHit = function (x, y) {
    var now = Date.now(); if (now - rt > 400) { rt = now; rects = [].slice.call(document.querySelectorAll('.gh-why-c')).map(function (c) { return [c, c.getBoundingClientRect()]; }); }
    for (var i = 0; i < rects.length; i++) { var c = rects[i][0], r = rects[i][1];
      if (x >= r.left - 4 && x <= r.right + 4 && y >= r.top - 4 && y <= r.bottom + 4) { c.classList.add('gh-why-hit'); clearTimeout(c.__ht); c.__ht = setTimeout(function (el) { return function () { el.classList.remove('gh-why-hit'); }; }(c), 700); } }
  };
  /* scroll to #hash once the page has rendered (pages draw after load) */
  if (location.hash.length > 1) { var n = 0, h = decodeURIComponent(location.hash.slice(1)), hv = setInterval(function () { var el = document.getElementById(h); if (el) { el.scrollIntoView(); clearInterval(hv); } else if (++n > 30) clearInterval(hv); }, 150); }
})();

/* GHUB: launch loading screen. A wide jump pad holds the GHUB wordmark; flames and an aura build while the page loads,
   then the wordmark lifts off (the pad stays) and the site appears. Shows when the site is opened or refreshed, not when moving between pages (Dev, 2026-12-06); skipped for reduced motion
   and when the Hub Verified TV effect is playing. */
(function () {
  try {
    var nv = performance.getEntriesByType && performance.getEntriesByType('navigation')[0], ty = nv ? nv.type : 'navigate';
    var inside = false; try { inside = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (e2) {}
    if (ty === 'back_forward' || (ty !== 'reload' && inside)) return;
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (ty !== 'reload' && sessionStorage.getItem('ghTv')) return;
  } catch (e) { return; }
  var SVG = '<svg class="gh-ld-svg" viewBox="-90 -20 398 200" aria-hidden="true" overflow="visible"><defs><linearGradient id="ldfr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A2120"/><stop offset="1" stop-color="#1A0E0D"/></linearGradient><linearGradient id="ldsd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A1716"/><stop offset="1" stop-color="#120A0A"/></linearGradient><radialGradient id="ldtop" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#2E1B1A"/><stop offset="1" stop-color="#170E0E"/></radialGradient><radialGradient id="ldcore" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#FF7A5C" stop-opacity=".95"/><stop offset=".55" stop-color="#C9302C" stop-opacity=".55"/><stop offset="1" stop-color="#C9302C" stop-opacity=".18"/></radialGradient><filter id="ldsoft" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="6"/></filter><linearGradient id="ldwm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#FBEDEC"/><stop offset="1" stop-color="#E9C9C4"/></linearGradient><linearGradient id="ldnz" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1A1212"/><stop offset=".4" stop-color="#6A5A56"/><stop offset=".6" stop-color="#3A2E2C"/><stop offset="1" stop-color="#120C0C"/></linearGradient><radialGradient id="ldaura"><stop offset="0" stop-color="#F26B5E" stop-opacity=".55"/><stop offset=".5" stop-color="#C9302C" stop-opacity=".22"/><stop offset="1" stop-color="#C9302C" stop-opacity="0"/></radialGradient><radialGradient id="ldpadg"><stop offset="0" stop-color="#FFB36B" stop-opacity=".8"/><stop offset="1" stop-color="#F26B5E" stop-opacity="0"/></radialGradient><linearGradient id="ldfo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB25A"/><stop offset=".3" stop-color="#FF6A2B" stop-opacity=".9"/><stop offset=".7" stop-color="#C9302C" stop-opacity=".45"/><stop offset="1" stop-color="#7A1410" stop-opacity="0"/></linearGradient><linearGradient id="ldfm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1C4"/><stop offset=".45" stop-color="#FFC15E" stop-opacity=".85"/><stop offset="1" stop-color="#FF7A2E" stop-opacity="0"/></linearGradient><radialGradient id="ldsplash"><stop offset="0" stop-color="#FFB25A" stop-opacity=".7"/><stop offset=".5" stop-color="#F26B3A" stop-opacity=".25"/><stop offset="1" stop-color="#C9302C" stop-opacity="0"/></radialGradient><linearGradient id="ldfi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".6" stop-color="#FFF6DD" stop-opacity=".9"/><stop offset="1" stop-color="#FFE1A8" stop-opacity="0"/></linearGradient><filter id="ldglow" x="-20%" y="-60%" width="140%" height="220%"><feDropShadow dx="0" dy="0" stdDeviation="1.4" flood-color="#FF5A3C" flood-opacity=".85"/><feDropShadow dx="0" dy="0" stdDeviation="5" flood-color="#C9302C" flood-opacity=".45"/></filter><filter id="ldturb" x="-80%" y="-10%" width="260%" height="130%"><feTurbulence type="fractalNoise" baseFrequency="0.09 0.16" numOctaves="2" seed="3" result="n"><animate attributeName="baseFrequency" dur="0.6s" values="0.09 0.16;0.1 0.22;0.08 0.19;0.09 0.16" repeatCount="indefinite"/></feTurbulence><feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="1.1"/></filter><filter id="ldturb2" x="-80%" y="-10%" width="260%" height="130%"><feTurbulence type="fractalNoise" baseFrequency="0.14 0.26" numOctaves="1" seed="9" result="n"><animate attributeName="baseFrequency" dur="0.45s" values="0.14 0.26;0.16 0.32;0.14 0.26" repeatCount="indefinite"/></feTurbulence><feDisplacementMap in="SourceGraphic" in2="n" scale="3" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation=".5"/></filter><filter id="ldblur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.2"/></filter></defs><g class="gh-ld-pad"><ellipse class="gh-ld-padglow" cx="109.0" cy="93.3" rx="250" ry="50" fill="url(#ldpadg)"/><ellipse cx="109.0" cy="181.4" rx="195" ry="12" fill="#000" opacity=".55" filter="url(#ldsoft)"/><path d="M-66.3 103.5L-14.3 135.3L-14.3 167.5L-66.3 122.5Z" fill="url(#ldsd)"/><path d="M-66.3 122.5L-14.3 167.5" stroke="#CDA77B" stroke-opacity=".35" stroke-width=".8"/><path class="gh-ld-led" d="M-66.3 113.0L-14.3 151.4" stroke="#F26B5E" stroke-width="1.1" stroke-linecap="round"/><path d="M-14.3 135.3L232.3 135.3L232.3 167.5L-14.3 167.5Z" fill="url(#ldfr)"/><path d="M-14.3 167.5L232.3 167.5" stroke="#CDA77B" stroke-opacity=".35" stroke-width=".8"/><path class="gh-ld-led" d="M-14.3 151.4L232.3 151.4" stroke="#F26B5E" stroke-width="1.1" stroke-linecap="round"/><path d="M232.3 135.3L284.3 103.5L284.3 122.5L232.3 167.5Z" fill="url(#ldsd)"/><path d="M232.3 167.5L284.3 122.5" stroke="#CDA77B" stroke-opacity=".35" stroke-width=".8"/><path class="gh-ld-led" d="M232.3 151.4L284.3 113.0" stroke="#F26B5E" stroke-width="1.1" stroke-linecap="round"/><path d="M219.9 86.8L145.5 80.9L72.5 80.9L-1.9 86.8L-66.3 103.5L-14.3 135.3L232.3 135.3L284.3 103.5Z" fill="url(#ldtop)" stroke="#CDA77B" stroke-width="1.3" stroke-linejoin="round"/><path d="M217.2 87.0L144.7 81.1L73.3 81.1L0.8 87.0L-59.6 103.2L-6.4 132.6L224.4 132.6L277.6 103.2Z" fill="none" stroke="#FFFFFF" stroke-opacity=".06" stroke-width=".8"/><path d="M201.1 87.9L140.4 82.6L77.6 82.6L16.9 87.9L-23.6 101.0L29.3 120.4L188.7 120.4L241.6 101.0Z" fill="none" stroke="#CDA77B" stroke-opacity=".35" stroke-width=".8"/><path d="M178.7 89.2L201.1 87.9M133.8 84.8L140.4 82.6M84.2 84.8L77.6 82.6M39.3 89.2L16.9 87.9M18.4 98.6L-23.6 101.0M61.3 109.5L29.3 120.4M156.7 109.5L188.7 120.4M199.6 98.6L241.6 101.0" stroke="#CDA77B" stroke-opacity=".3" stroke-width=".8"/><path class="gh-ld-core" d="M178.7 89.2L133.8 84.8L84.2 84.8L39.3 89.2L18.4 98.6L61.3 109.5L156.7 109.5L199.6 98.6Z" fill="url(#ldcore)" stroke="#F26B5E" stroke-width="1.1" stroke-linejoin="round"/><path class="gh-ld-pulse" d="M178.7 89.2L133.8 84.8L84.2 84.8L39.3 89.2L18.4 98.6L61.3 109.5L156.7 109.5L199.6 98.6Z" fill="none" stroke="#F26B5E" stroke-width="1.2"/><path d="M154.2 90.6L125.9 87.5L92.1 87.5L63.8 90.6L55.8 96.4L83.8 101.9L134.2 101.9L162.2 96.4Z" fill="none" stroke="#FBEDEC" stroke-opacity=".22" stroke-width=".7"/><ellipse cx="213.5" cy="87.2" rx="1.71" ry="0.86" fill="#120A0A" stroke="#CDA77B" stroke-opacity=".7" stroke-width=".5"/><ellipse cx="143.8" cy="81.4" rx="1.38" ry="0.69" fill="#120A0A" stroke="#CDA77B" stroke-opacity=".7" stroke-width=".5"/><ellipse cx="74.2" cy="81.4" rx="1.38" ry="0.69" fill="#120A0A" stroke="#CDA77B" stroke-opacity=".7" stroke-width=".5"/><ellipse cx="4.5" cy="87.2" rx="1.71" ry="0.86" fill="#120A0A" stroke="#CDA77B" stroke-opacity=".7" stroke-width=".5"/><ellipse cx="-50.8" cy="102.6" rx="2.62" ry="1.31" fill="#120A0A" stroke="#CDA77B" stroke-opacity=".7" stroke-width=".5"/><ellipse cx="3.2" cy="129.4" rx="4.19" ry="2.09" fill="#120A0A" stroke="#CDA77B" stroke-opacity=".7" stroke-width=".5"/><ellipse cx="214.8" cy="129.4" rx="4.19" ry="2.09" fill="#120A0A" stroke="#CDA77B" stroke-opacity=".7" stroke-width=".5"/><ellipse cx="268.8" cy="102.6" rx="2.62" ry="1.31" fill="#120A0A" stroke="#CDA77B" stroke-opacity=".7" stroke-width=".5"/><path d="M201.0 85.5L199.2 85.6M188.9 84.5L187.4 84.7M177.6 83.6L175.3 83.9M167.1 82.8L166.1 82.9M157.3 82.0L156.5 82.2M130.7 81.0L130.3 81.2M119.8 81.0L119.7 81.2M109.0 81.0L109.0 81.4M98.2 81.0L98.3 81.2M87.3 81.0L87.7 81.2M60.7 82.0L61.5 82.2M50.9 82.8L51.9 82.9M40.4 83.6L42.7 83.9M29.1 84.5L30.6 84.7M17.0 85.5L18.8 85.6M-9.1 89.1L-6.5 89.2M-16.5 91.1L-13.5 91.1M-24.8 93.3L-18.7 93.3M-34.4 95.8L-30.5 95.7M-45.4 98.7L-40.9 98.6M-56.1 107.3L-50.3 106.8M-50.1 110.8L-44.2 110.1M-43.3 114.8L-32.4 113.3M-35.3 119.4L-29.0 118.3M-25.8 124.9L-19.5 123.4M37.4 134.0L41.2 131.8M73.2 134.0L75.1 131.8M109.0 134.0L109.0 130.2M144.8 134.0L142.9 131.8M180.6 134.0L176.8 131.8M243.8 124.9L237.5 123.4M253.3 119.4L247.0 118.3M261.3 114.8L250.4 113.3M268.1 110.8L262.2 110.1M274.1 107.3L268.3 106.8M263.4 98.7L258.9 98.6M252.4 95.8L248.5 95.7M242.8 93.3L236.7 93.3M234.5 91.1L231.5 91.1M227.1 89.1L224.5 89.2" stroke="#CDA77B" stroke-opacity=".45" stroke-width=".6"/><path d="M-47.0 118.2L-47.0 125.4M-47.0 129.2L-47.0 138.9M47.4 139.2L47.4 148.8M47.4 154.0L47.4 167.1M109.0 139.2L109.0 148.8M109.0 154.0L109.0 167.1M170.6 139.2L170.6 148.8M170.6 154.0L170.6 167.1M265.0 118.2L265.0 125.4M265.0 129.2L265.0 138.9" stroke="#000" stroke-opacity=".55" stroke-width=".7"/><rect x="51.7" y="158.2" width="14.3" height="3.2" rx="1" fill="#0A0606" stroke="#CDA77B" stroke-opacity=".3" stroke-width=".4"/><rect x="80.4" y="158.2" width="14.3" height="3.2" rx="1" fill="#0A0606" stroke="#CDA77B" stroke-opacity=".3" stroke-width=".4"/><rect x="109.0" y="158.2" width="14.3" height="3.2" rx="1" fill="#0A0606" stroke="#CDA77B" stroke-opacity=".3" stroke-width=".4"/><rect x="137.6" y="158.2" width="14.3" height="3.2" rx="1" fill="#0A0606" stroke="#CDA77B" stroke-opacity=".3" stroke-width=".4"/><rect x="166.3" y="158.2" width="14.3" height="3.2" rx="1" fill="#0A0606" stroke="#CDA77B" stroke-opacity=".3" stroke-width=".4"/></g><ellipse class="gh-ld-splash" cx="109" cy="97" rx="150" ry="13" fill="url(#ldsplash)" filter="url(#ldsoft)"/><g class="gh-ld-ship"><ellipse class="gh-ld-aura" cx="109" cy="52" rx="150" ry="60" fill="url(#ldaura)"/><g class="gh-ld-flames"><g class="gh-ldf" style="--d:0.02s" transform="translate(14 73.5) scale(1 0.95)"><path class="o" filter="url(#ldturb)" d="M-7 0C-9.5 10 -8.5 27 0 50C8.5 27 9.5 10 7 0Z"/><path class="m" filter="url(#ldturb2)" d="M-4.6 0C-5.6 8 -4.4 19 0 32C4.4 19 5.6 8 4.6 0Z"/><path class="i" d="M-2.6 0C-2.9 4 -1.8 9 0 15C1.8 9 2.9 4 2.6 0Z"/><path class="sd" d="M0 17L1.2 20.5L0 24L-1.2 20.5ZM0 27L.9 29.6L0 32.2L-.9 29.6Z"/><ellipse class="nz" cx="0" cy="0.5" rx="6" ry="2.2"/></g><g class="gh-ldf" style="--d:0.03s" transform="translate(40 73.5) scale(1 0.98)"><path class="o" filter="url(#ldturb)" d="M-7 0C-9.5 10 -8.5 27 0 50C8.5 27 9.5 10 7 0Z"/><path class="m" filter="url(#ldturb2)" d="M-4.6 0C-5.6 8 -4.4 19 0 32C4.4 19 5.6 8 4.6 0Z"/><path class="i" d="M-2.6 0C-2.9 4 -1.8 9 0 15C1.8 9 2.9 4 2.6 0Z"/><path class="sd" d="M0 17L1.2 20.5L0 24L-1.2 20.5ZM0 27L.9 29.6L0 32.2L-.9 29.6Z"/><ellipse class="nz" cx="0" cy="0.5" rx="6" ry="2.2"/></g><g class="gh-ldf" style="--d:0.08s" transform="translate(70 73.5) scale(1 0.91)"><path class="o" filter="url(#ldturb)" d="M-7 0C-9.5 10 -8.5 27 0 50C8.5 27 9.5 10 7 0Z"/><path class="m" filter="url(#ldturb2)" d="M-4.6 0C-5.6 8 -4.4 19 0 32C4.4 19 5.6 8 4.6 0Z"/><path class="i" d="M-2.6 0C-2.9 4 -1.8 9 0 15C1.8 9 2.9 4 2.6 0Z"/><path class="sd" d="M0 17L1.2 20.5L0 24L-1.2 20.5ZM0 27L.9 29.6L0 32.2L-.9 29.6Z"/><ellipse class="nz" cx="0" cy="0.5" rx="6" ry="2.2"/></g><g class="gh-ldf" style="--d:0.16s" transform="translate(95 73.5) scale(1 1.08)"><path class="o" filter="url(#ldturb)" d="M-7 0C-9.5 10 -8.5 27 0 50C8.5 27 9.5 10 7 0Z"/><path class="m" filter="url(#ldturb2)" d="M-4.6 0C-5.6 8 -4.4 19 0 32C4.4 19 5.6 8 4.6 0Z"/><path class="i" d="M-2.6 0C-2.9 4 -1.8 9 0 15C1.8 9 2.9 4 2.6 0Z"/><path class="sd" d="M0 17L1.2 20.5L0 24L-1.2 20.5ZM0 27L.9 29.6L0 32.2L-.9 29.6Z"/><ellipse class="nz" cx="0" cy="0.5" rx="6" ry="2.2"/></g><g class="gh-ldf" style="--d:0.04s" transform="translate(123 73.5) scale(1 1.05)"><path class="o" filter="url(#ldturb)" d="M-7 0C-9.5 10 -8.5 27 0 50C8.5 27 9.5 10 7 0Z"/><path class="m" filter="url(#ldturb2)" d="M-4.6 0C-5.6 8 -4.4 19 0 32C4.4 19 5.6 8 4.6 0Z"/><path class="i" d="M-2.6 0C-2.9 4 -1.8 9 0 15C1.8 9 2.9 4 2.6 0Z"/><path class="sd" d="M0 17L1.2 20.5L0 24L-1.2 20.5ZM0 27L.9 29.6L0 32.2L-.9 29.6Z"/><ellipse class="nz" cx="0" cy="0.5" rx="6" ry="2.2"/></g><g class="gh-ldf" style="--d:0.06s" transform="translate(148 73.5) scale(1 1.01)"><path class="o" filter="url(#ldturb)" d="M-7 0C-9.5 10 -8.5 27 0 50C8.5 27 9.5 10 7 0Z"/><path class="m" filter="url(#ldturb2)" d="M-4.6 0C-5.6 8 -4.4 19 0 32C4.4 19 5.6 8 4.6 0Z"/><path class="i" d="M-2.6 0C-2.9 4 -1.8 9 0 15C1.8 9 2.9 4 2.6 0Z"/><path class="sd" d="M0 17L1.2 20.5L0 24L-1.2 20.5ZM0 27L.9 29.6L0 32.2L-.9 29.6Z"/><ellipse class="nz" cx="0" cy="0.5" rx="6" ry="2.2"/></g><g class="gh-ldf" style="--d:0.02s" transform="translate(178 73.5) scale(1 0.93)"><path class="o" filter="url(#ldturb)" d="M-7 0C-9.5 10 -8.5 27 0 50C8.5 27 9.5 10 7 0Z"/><path class="m" filter="url(#ldturb2)" d="M-4.6 0C-5.6 8 -4.4 19 0 32C4.4 19 5.6 8 4.6 0Z"/><path class="i" d="M-2.6 0C-2.9 4 -1.8 9 0 15C1.8 9 2.9 4 2.6 0Z"/><path class="sd" d="M0 17L1.2 20.5L0 24L-1.2 20.5ZM0 27L.9 29.6L0 32.2L-.9 29.6Z"/><ellipse class="nz" cx="0" cy="0.5" rx="6" ry="2.2"/></g><g class="gh-ldf" style="--d:0.19s" transform="translate(204 73.5) scale(1 0.94)"><path class="o" filter="url(#ldturb)" d="M-7 0C-9.5 10 -8.5 27 0 50C8.5 27 9.5 10 7 0Z"/><path class="m" filter="url(#ldturb2)" d="M-4.6 0C-5.6 8 -4.4 19 0 32C4.4 19 5.6 8 4.6 0Z"/><path class="i" d="M-2.6 0C-2.9 4 -1.8 9 0 15C1.8 9 2.9 4 2.6 0Z"/><path class="sd" d="M0 17L1.2 20.5L0 24L-1.2 20.5ZM0 27L.9 29.6L0 32.2L-.9 29.6Z"/><ellipse class="nz" cx="0" cy="0.5" rx="6" ry="2.2"/></g></g><g class="gh-ld-nzl" fill="url(#ldnz)" stroke="#CDA77B" stroke-width=".5" stroke-opacity=".8"><path d="M9.8 69H18.2L19.6 74H8.4Z"/><path d="M35.8 69H44.2L45.6 74H34.4Z"/><path d="M65.8 69H74.2L75.6 74H64.4Z"/><path d="M90.8 69H99.2L100.6 74H89.4Z"/><path d="M118.8 69H127.2L128.6 74H117.4Z"/><path d="M143.8 69H152.2L153.6 74H142.4Z"/><path d="M173.8 69H182.2L183.6 74H172.4Z"/><path d="M199.8 69H208.2L209.6 74H198.4Z"/></g><g class="gh-ld-wm" fill="url(#ldwm)" stroke="#FFFFFF" stroke-opacity=".5" stroke-width=".4" filter="url(#ldglow)" transform="translate(0 30)"><path d="M0 0H44L38 7H14V33H31V18H44V40H0Z"/><path transform="translate(58 0)" d="M0 0H12V16.5H32V0H44V40H32V23.5H12V40H0Z"/><path transform="translate(116 0) scale(0.66667)" d="M0 0H18V50H48V0H66V60H0Z"/><path fill-rule="evenodd" transform="translate(174 0) scale(0.72727)" d="M0 0H56V21H61V55H0ZM16 7V21H45V7ZM16 29V48H45V29Z"/></g></g></svg>';
  var st = document.createElement('style');
  st.textContent = '.gh-ld{position:fixed;inset:0;z-index:100000;background:#0C0C0C;display:grid;place-items:center;overflow:hidden;transition:opacity .5s ease}' +
    '.gh-ld.out{opacity:0;pointer-events:none}' +
    '.gh-ld::before{content:"";position:absolute;inset:0;background:radial-gradient(520px circle at 50% 52%,rgba(201,48,44,.14),transparent 70%)}' +
    '.gh-ld-wrap{position:relative;display:flex;flex-direction:column;align-items:center;gap:22px}' +
    '.gh-ld-svg{display:block;width:min(680px,94vw);height:auto;overflow:visible;transform-origin:50% 75%;animation:ghldWalk 1.8s cubic-bezier(.22,.61,.36,1) forwards}' +
    '.gh-ld svg *{transform-box:fill-box}' +
    '.gh-ld-ship{transform-box:view-box !important;transform-origin:109px 70px}' +
    '.gh-ld-aura{transform-origin:center;opacity:.15;animation:ghldAura 1.8s ease-in forwards}' +
    '.gh-ld-flames{transform-origin:50% 0;transform:scaleY(.15);animation:ghldBuild 1.8s cubic-bezier(.4,0,.6,1) forwards}' +
    '.gh-ldf .o{fill:url(#ldfo)}.gh-ldf .m{fill:url(#ldfm)}.gh-ldf .i{fill:url(#ldfi)}.gh-ldf .sd{fill:#FFF4D6;opacity:.3;animation:ghldSd .12s steps(2) infinite}.gh-ldf .nz{fill:#FFF3D0;opacity:.85}.gh-ld-flames{mix-blend-mode:screen}' +
    '.gh-ld-splash{transform-origin:center;opacity:0;animation:ghldSplash 1.8s ease-in forwards}.gh-ld.go .gh-ld-splash{animation:ghldSplashGo .9s ease-out forwards}' +
    '.gh-ldf{transform-origin:50% 0}.gh-ldf>path{transform-origin:50% 0;animation:ghldFlick .13s ease-in-out infinite alternate;animation-delay:var(--d)}.gh-ldf .m{animation-duration:.09s}.gh-ldf .nz,.gh-ldf .sd{transform-origin:center}' +
    '.gh-ldf .i{animation-duration:.07s}' +
    '.gh-ld-wm{animation:ghldHum 2.4s ease-in-out infinite}' +
    '.gh-ld-padglow{transform-origin:center;opacity:.2;animation:ghldAura 1.8s ease-in forwards}' +
    '.gh-ld-core{animation:ghldCore 1.2s ease-in-out infinite alternate}' +
    '.gh-ld-pulse{transform-origin:center;animation:ghldPulse 1.4s ease-out infinite}' +
    '.gh-ld-led{animation:ghldLed 1.2s ease-in-out infinite alternate}' +
    '.gh-ld-arr{transform-origin:center;animation:ghldArr .9s ease-in-out infinite}' +
        '.gh-ld-bar{width:200px;height:3px;border-radius:3px;background:#1E1E1E;overflow:hidden}' +
    '.gh-ld-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#C9302C,#FFB36B,#CDA77B);transition:width .25s}' +
    '.gh-ld-t{font:600 11px/1 "Chakra Petch",sans-serif;letter-spacing:.28em;color:#8F8F8F;text-transform:uppercase}' +
    '.gh-ld.go .gh-ld-ship{animation:ghldUp .9s cubic-bezier(.5,0,.85,.3) forwards}' +
    '.gh-ld.go .gh-ld-flames{animation:ghldBlast .9s ease-in forwards}' +
    '.gh-ld.go .gh-ld-padglow{animation:ghldFlash .9s ease-out forwards}' +
    '.gh-ld.go .gh-ld-pulse{animation:ghldPulse .6s ease-out infinite}' +
    '.gh-ld.go .gh-ld-bar,.gh-ld.go .gh-ld-t{opacity:0;transition:opacity .25s}' +
    '@keyframes ghldWalk{0%{transform:scale(.9) translateY(10px);opacity:0}25%{opacity:1}100%{transform:scale(1) translateY(0);opacity:1}}' +
    '@keyframes ghldBuild{0%{transform:scaleY(.15) scaleX(.7)}60%{transform:scaleY(.6) scaleX(.9)}100%{transform:scaleY(1) scaleX(1)}}' +
    '@keyframes ghldFlick{0%{transform:scaleY(.9) scaleX(1.04)}100%{transform:scaleY(1.07) scaleX(.96)}}' +
    '@keyframes ghldSd{0%{opacity:.18}100%{opacity:.38}}' +
    '@keyframes ghldSplash{0%{opacity:0;transform:scaleX(.5)}100%{opacity:1;transform:scaleX(1)}}' +
    '@keyframes ghldSplashGo{0%{opacity:1;transform:scale(1)}30%{opacity:1;transform:scale(1.3,1.6)}100%{opacity:0;transform:scale(1.5,1.2)}}' +
    '@keyframes ghldAura{0%{opacity:.12;transform:scale(.7)}100%{opacity:1;transform:scale(1.08)}}' +
    '@keyframes ghldHum{0%,100%{transform:translate(0px,30px)}50%{transform:translate(0px,28.5px)}}' +
    '@keyframes ghldCore{0%{opacity:.75}100%{opacity:1}}' +
    '@keyframes ghldPulse{0%{transform:scale(1);opacity:.8}100%{transform:scale(1.7);opacity:0}}' +
    '@keyframes ghldLed{0%{opacity:.45}100%{opacity:1}}' +
    '@keyframes ghldArr{0%,100%{transform:translateY(0);opacity:.8}50%{transform:translateY(-2px);opacity:1}}' +
    '@keyframes ghldUp{0%{transform:translateY(0)}18%{transform:translateY(4px) scaleY(.97)}100%{transform:translateY(-900px) scaleY(1.12)}}' +
    '@keyframes ghldBlast{0%{transform:scaleY(1)}20%{transform:scaleY(1.9) scaleX(1.25)}100%{transform:scaleY(3.6) scaleX(1.1);opacity:.5;filter:blur(2px)}}' +
    '@keyframes ghldFlash{0%{opacity:1;transform:scale(1.08)}25%{opacity:1;transform:scale(1.35)}100%{opacity:.25;transform:scale(1)}}' +
    '@keyframes ghldBurst{0%{opacity:1}100%{transform:translateY(-30px) scale(1.5);opacity:0}}';
  (document.head || document.documentElement).appendChild(st);
  var d = document.createElement('div'); d.className = 'gh-ld'; d.setAttribute('aria-hidden', 'true');
  d.innerHTML = '<div class="gh-ld-wrap">' + SVG + '<div class="gh-ld-bar"><i></i></div><div class="gh-ld-t">Preparing launch</div></div>';
  document.documentElement.appendChild(d);
  var t0 = Date.now(), bar = d.querySelector('.gh-ld-bar i'), done = false, p = 0;
  var tick = setInterval(function () { p = Math.min(done ? 100 : 90, p + (done ? 25 : 5 + Math.random() * 6)); bar.style.width = p + '%'; }, 120);
  function launch() {
    if (d.__go) return; d.__go = 1; done = true; bar.style.width = '100%';
    d.querySelector('.gh-ld-t').textContent = 'Lift-off';
    setTimeout(function () { clearInterval(tick); d.classList.add('go'); }, 150);
    setTimeout(function () { d.classList.add('out'); }, 950);
    setTimeout(function () { d.remove(); st.remove(); }, 1500);
  }
  function ready() { setTimeout(launch, Math.max(0, 1800 - (Date.now() - t0))); }
  if (document.readyState === 'complete') ready(); else window.addEventListener('load', ready);
  setTimeout(launch, 4500);
})();

/* GHUB: Newsroom carousel arrows (home). */
(function () {
  function upd(row) { var sec = row.closest('.gh-nws'); if (!sec) return; var b = sec.querySelectorAll('.gh-nws-b'); if (b.length < 2) return; b[0].disabled = row.scrollLeft < 4; b[1].disabled = row.scrollLeft + row.clientWidth > row.scrollWidth - 4; }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.gh-nws-b'); if (!b) return;
    var row = b.closest('.gh-nws').querySelector('.gh-nws-row'), c = row.querySelector('.gh-nws-c'), step = c ? c.getBoundingClientRect().width + 16 : row.clientWidth * .8;
    row.scrollBy({ left: +b.getAttribute('data-nwd') * step * Math.max(1, Math.floor(row.clientWidth / step) - 1), behavior: 'smooth' });
  });
  document.addEventListener('scroll', function (e) { if (e.target.classList && e.target.classList.contains('gh-nws-row')) upd(e.target); }, true);
  var n = 0, iv = setInterval(function () { var r = document.querySelector('.gh-nws-row'); if (r || ++n > 100) { clearInterval(iv); if (r) { upd(r); window.addEventListener('resize', function () { upd(r); }); } } }, 80);
})();

/* GHUB: header logo area kept clean (Dev, 2026-12-06): the X / Telegram / chart icons move out of the header into a
   "Community" row at the top of the Navigate menu. */
(function () {
  var st = document.createElement('style');
  st.textContent = 'header .gh-socs{display:none !important}header nav details.gh-more:not(.gh-nx){display:none !important}'
    + '.gh-menu a.gh-mhv{color:#B57BFF !important}.gh-menu a.gh-mhv:hover{color:#D3AEFF !important}'
    + '.gh-menu a.gh-mlt{color:#F26B5E !important}.gh-menu a.gh-mlt:hover{color:#FF8F84 !important}'
    + '@media (max-width:1799px){header nav{gap:16px !important}}@media (max-width:1439px){header nav{gap:13px !important}header nav .gh-nx summary{font-size:14px}}@media (min-width:1200px) and (max-width:1799px){header>div>.gh-search{width:clamp(220px,calc(100vw - 1180px),460px) !important}}'
    + '@media (max-width:640px){html.gh-mopen header nav{gap:14px !important}header nav .gh-nx summary{font-size:14px}}'
    /* Navigate sits right beside the search bar (Dev, 2026-12-06) */
    + '@media (min-width:1280px){header .gh-hl{justify-self:stretch !important}header .gh-hl>nav{margin:0 auto}}'
    + '@media (min-width:641px) and (max-width:1279px){header .gh-hl>nav{margin:0 auto}}'
    + '@media (min-width:1200px) and (max-width:1279px){header>div{display:flex !important}header .gh-hl{display:contents !important}header>div>.gh-search{width:auto !important;max-width:300px !important}}@media (min-width:1280px) and (max-width:1359px){header>div>.gh-search{width:170px !important}header nav{gap:10px !important}header nav .gh-nx summary{font-size:13px}}'
    + '.gh-menu .gh-msoc{display:flex;gap:8px;padding:6px 10px 4px}'
    + '.gh-cmenu{min-width:200px}.gh-cmenu a{justify-content:flex-start !important;align-items:center;gap:12px !important}'
    + '.gh-cmenu .gh-cic{display:flex;align-items:center;justify-content:center;width:28px;height:28px;flex:none;border:1px solid #363636;border-radius:7px;color:#A6A6A6}'
    + '.gh-cmenu a:hover .gh-cic{color:#F2F2F2;border-color:#CDA77B}'
    + '.gh-menu .gh-msoc a{display:flex !important;align-items:center;justify-content:center;width:34px !important;height:34px;padding:0 !important;border:1px solid #363636 !important;border-radius:8px;color:#A6A6A6}'
    + '.gh-menu .gh-msoc a:hover{color:#F2F2F2;border-color:#CDA77B !important;background:transparent}';
  document.head.appendChild(st);
  /* 2026-12-06 (Dev): Navigate split into Trade / Earn / Learn / Community dropdowns (6 languages).
     The template's own Navigate menu stays in the DOM but hidden; Sales and Hub Verified text is read from it. */
  var NT = {
    en: { trade: 'Trade', earn: 'Earn', learn: 'Learn', comm: 'Community', launch: 'Launch a token', swap: 'Swap', bridge: 'Bridge', air: 'Airdrop points', stake: 'Staking', buy: 'Buyback', ref: 'Referrals', why: 'Why GHUB', sec: 'Security', faq: 'FAQ', api: 'Builders & API', docs: 'GIWA docs', disp: 'Display', stats: 'Stats overlay', soon: 'SOON', prev: 'PREVIEW' },
    ko: { trade: '거래', earn: '수익', learn: '알아보기', comm: '커뮤니티', launch: '토큰 발행', swap: '스왑', bridge: '브리지', air: '에어드롭 포인트', stake: '스테이킹', buy: '바이백', ref: '추천', why: '왜 GHUB인가', sec: '보안', faq: '자주 묻는 질문', api: '빌더 & API', docs: 'GIWA 문서', disp: '화면', stats: '통계 오버레이', soon: '곧 출시', prev: '미리보기' },
    ja: { trade: 'トレード', earn: '稼ぐ', learn: '学ぶ', comm: 'コミュニティ', launch: 'トークンを発行', swap: 'スワップ', bridge: 'ブリッジ', air: 'エアドロップポイント', stake: 'ステーキング', buy: 'バイバック', ref: '紹介', why: 'GHUBを選ぶ理由', sec: 'セキュリティ', faq: 'よくある質問', api: 'ビルダー & API', docs: 'GIWAドキュメント', disp: '表示', stats: '統計オーバーレイ', soon: '近日', prev: 'プレビュー' },
    zh: { trade: '交易', earn: '赚取', learn: '了解', comm: '社区', launch: '发行代币', swap: '兑换', bridge: '跨链桥', air: '空投积分', stake: '质押', buy: '回购', ref: '推荐', why: '为什么选择 GHUB', sec: '安全', faq: '常见问题', api: '开发者与 API', docs: 'GIWA 文档', disp: '显示', stats: '数据浮窗', soon: '即将推出', prev: '预览' },
    es: { trade: 'Operar', earn: 'Ganar', learn: 'Aprender', comm: 'Comunidad', launch: 'Lanzar un token', swap: 'Swap', bridge: 'Puente', air: 'Puntos de airdrop', stake: 'Staking', buy: 'Recompra', ref: 'Referidos', why: 'Por qué GHUB', sec: 'Seguridad', faq: 'Preguntas frecuentes', api: 'Desarrolladores y API', docs: 'Docs de GIWA', disp: 'Pantalla', stats: 'Panel de estadísticas', soon: 'PRONTO', prev: 'AVANCE' },
    vi: { trade: 'Giao dịch', earn: 'Kiếm', learn: 'Tìm hiểu', comm: 'Cộng đồng', launch: 'Phát hành token', swap: 'Hoán đổi', bridge: 'Cầu nối', air: 'Điểm airdrop', stake: 'Staking', buy: 'Mua lại', ref: 'Giới thiệu', why: 'Vì sao chọn GHUB', sec: 'Bảo mật', faq: 'Câu hỏi thường gặp', api: 'Nhà phát triển & API', docs: 'Tài liệu GIWA', disp: 'Hiển thị', stats: 'Lớp phủ thống kê', soon: 'SẮP CÓ', prev: 'XEM TRƯỚC' }
  };
  function lang() {
    var out = 'en';
    document.querySelectorAll('header .gh-lang select').forEach(function (x) { if (NT[x.value]) out = x.value; });
    return out;
  }
  function esc(t) { var d = document.createElement('div'); d.textContent = t; return d.innerHTML; }
  var CHEV = '<svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M3 6l5 5 5-5"></path></svg>';
  var built = '';
  function ensure() {
    var src = document.querySelector('header .gh-socs');
    var nv = document.querySelector('header nav details.gh-more:not(.gh-nx)');
    if (!src || !nv) return;
    var L = lang(), t = NT[L], om = nv.querySelector('.gh-menu');
    var salesA = om && om.querySelector('a[href="./#sales"]'), hvA = om && om.querySelector('a.gh-mph');
    var sales = salesA ? salesA.textContent : 'Sales', hv = hvA ? hvA.textContent : 'Hub Verified';
    var key = L + '|' + sales + '|' + hv;
    var have = nv.parentNode.querySelector('.gh-nx');
    if (have && built === key) return;
    nv.parentNode.querySelectorAll('.gh-nx').forEach(function (x) { x.remove(); });
    built = key;
    function a(h, l, sm, cls, ext) { return '<a href="' + h + '"' + (cls ? ' class="' + cls + '"' : '') + (ext ? ' target="_blank" rel="noopener noreferrer"' : '') + ' role="menuitem">' + esc(l) + (sm ? ' <small>' + esc(sm) + '</small>' : '') + '</a>'; }
    var hud = nv.querySelector('.gh-hudtg small'), hudOn = hud ? hud.textContent : 'ON';
    var groups = [
      ['trade', a('create.html', t.launch, '', 'gh-mlt') + a('prehype.html', hv, '', 'gh-mhv') + a('./#sales', sales) + a('swap.html', t.swap) + a('bridge.html', t.bridge, 'GIWA')],
      ['earn', a('airdrop.html', t.air, t.prev) + a('staking.html', t.stake, t.soon) + a('buyback.html', t.buy, t.soon) + a('referral.html', t.ref, t.soon)],
      ['learn', a('./#why', t.why) + a('security.html', t.sec) + a('./#faq', t.faq) + a('builders.html', t.api) + a('https://docs.giwa.io', t.docs, '', '', true)
        + '<hr><span class="gh-mgl">' + esc(t.disp) + '</span><button type="button" class="gh-hudtg" role="menuitem">' + esc(t.stats) + ' <small class="' + (hudOn === 'ON' ? 'on' : '') + '">' + esc(hudOn) + '</small></button>'],
      ['comm', '']
    ];
    var ref = nv.nextSibling;
    groups.forEach(function (g) {
      var d = document.createElement('details'); d.className = 'gh-more gh-nx' + (g[0] === 'comm' ? ' gh-comm' : '');
      d.innerHTML = '<summary>' + esc(t[g[0]]) + ' ' + CHEV + '</summary><div class="gh-menu' + (g[0] === 'comm' ? ' gh-cmenu' : '') + '" role="menu">' + g[1] + '</div>';
      if (g[0] === 'comm') {
        var m = d.querySelector('.gh-menu');
        src.querySelectorAll('a').forEach(function (x) {
          var c = document.createElement('a'); c.href = x.getAttribute('href'); c.target = '_blank'; c.rel = 'noopener noreferrer'; c.setAttribute('role', 'menuitem');
          var ic = document.createElement('span'); ic.className = 'gh-cic'; var svg = x.querySelector('svg'); if (svg) ic.appendChild(svg.cloneNode(true));
          var tx = document.createElement('span'); tx.textContent = (x.getAttribute('aria-label') || '').replace(/^GHUB on /, '');
          c.appendChild(ic); c.appendChild(tx); m.appendChild(c);
        });
      }
      nv.parentNode.insertBefore(d, ref);
    });
  }
  document.addEventListener('change', function (e) { if (e.target.closest && e.target.closest('.gh-lang')) setTimeout(ensure, 60); }, true);
  setInterval(ensure, 1500);
  var k = 0, iv = setInterval(function () { ensure(); if (++k > 40) clearInterval(iv); }, 250);
  document.addEventListener('toggle', function (e) { if (e.target.classList && e.target.classList.contains('gh-more')) ensure(); }, true);
})();

/* GHUB: Hub Verified perks ladder levels rise in one by one when scrolled into view (Dev, 2026-12-06). */
(function () {
  function go() {
    var el = document.getElementById('ph-perks'); if (!el) return false;
    if (!('IntersectionObserver' in window)) { el.classList.add('gh-pkin'); return true; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { el.classList.add('gh-pkin'); io.disconnect(); } }); }, { threshold: 0.15 });
    io.observe(el); return true;
  }
  var k = 0, iv = setInterval(function () { if (go() || ++k > 40) clearInterval(iv); }, 250);
})();
