/* GHUB: Dashboard watchlist. "+" bars on holdings add a token; list saved in this browser (localStorage ghWatch). */
(function () {
  var K = 'ghWatch', KC = 'ghWatchCollapsed';
  function load() { try { return JSON.parse(localStorage.getItem(K)) || []; } catch (e) { return []; } }
  function save(a) { try { localStorage.setItem(K, JSON.stringify(a)); } catch (e) {} }
  function esc(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function fromCard(btn) {
    var c = btn.closest('.gh-hc');
    if (c) {
      var q = function (s) { var e = c.querySelector(s); return e ? e.textContent.trim() : ''; };
      var pf = c.querySelector('.gh-hc-pfp'), price = '';
      c.querySelectorAll('.gh-hc-dl div').forEach(function (d) { if (/price/i.test(d.querySelector('dt').textContent)) price = d.querySelector('dd').textContent.trim(); });
      return { n: q('.gh-hc-nm'), tk: q('.gh-hc-tk'), chg: q('.gh-hc-chg'), px: price, ini: pf ? pf.textContent.trim() : '', bg: pf ? pf.style.background : '' };
    }
    var r = btn.closest('.gh-mkr'); if (!r) return null;
    var cells = r.children, nm = r.querySelector('span[style*="font-weight"]'), tk = r.querySelector('.gh-sub');
    var name = nm ? nm.textContent.trim() : '';
    var card = Array.prototype.find.call(document.querySelectorAll('.gh-hc'), function (x) { var e = x.querySelector('.gh-hc-nm'); return e && e.textContent.trim() === name; });
    if (card) return fromCard(card.querySelector('.gh-wl-add') || card);
    return { n: name, tk: tk ? tk.textContent.trim().replace('$', '') : '', chg: cells[4] ? cells[4].textContent.trim() : '', px: cells[2] ? cells[2].textContent.trim() : '', ini: name.split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2), bg: '#262626' };
  }

  // tokens people can add from the panel's + button (sample catalog until the API is live) + current holdings
  var CAT = [['Quiet Quokka','QUOKKA/ETH'],['Cloud Kimchi','CKIM/GHUB'],['Ironbark Compute','IRNBK/GHUB'],['Ember Engine','EMBER/GHUB'],['Copper Comet Club','CCOMET/GHUB'],['Silverline Oracle','SLVR/GHUB'],['Waffle Wizard','WAFFLE/GHUB'],['Lunar Lychee','LYCHEE/GHUB'],['Prism Harbor','PRISM/GHUB'],['Orbital Lantern DAO','ORBIT/ETH'],['Hotpot Heroes','HOTPOT/GHUB'],['Hanok Heights Finance','HANOK/GHUB'],['Neon Tiger Club','NTIGER/GHUB']];
  function hs(t) { var h = 7; for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h; }
  function mk(n, tk) {
    var h = hs(n), hue = h % 360, px = (2 + h % 900) / 1e7, chg = ((h >>> 8) % 900) / 10 - 30;
    return { n: n, tk: tk, px: px.toPrecision(2).replace(/e-(\d+)/, function (m, d) { return 'e-' + d; }) + ' ETH', chg: (chg >= 0 ? '+' : '') + chg.toFixed(1) + '%',
      ini: n.split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase(), bg: 'linear-gradient(135deg,hsl(' + hue + ',72%,58%),hsl(' + ((hue + 80) % 360) + ',70%,32%))' };
  }
  function fixPx(t) { var v = parseFloat(t.px); if (v && v < 1) t.px = v.toFixed(Math.max(2, 1 - Math.floor(Math.log10(v)) + 1)) + ' ETH'; return t; }
  function catalog() {
    var out = [], seen = {};
    document.querySelectorAll('.gh-hc:not(.gh-hc-e) .gh-wl-add').forEach(function (b) { var t = fromCard(b); if (t && t.n && !seen[t.n]) { seen[t.n] = 1; t.held = 1; out.push(t); } });
    CAT.forEach(function (c) { if (!seen[c[0]]) { seen[c[0]] = 1; out.push(fixPx(mk(c[0], c[1]))); } });
    return out;
  }
  var pickQ = '', picking = false;
  function renderPick() {
    var box = document.querySelector('.gh-wl-pick'); if (!box) return;
    var a = load(), q = pickQ.trim().toLowerCase(), ca = (pickQ.match(/0x[a-fA-F0-9]{40}/) || [])[0], items = catalog();
    if (ca) items = [fixPx(Object.assign(mk('Unlisted ' + ca.slice(0, 6) + '…' + ca.slice(-4), 'CA ' + ca.slice(0, 6) + '…' + ca.slice(-4)), { ca: ca }))];
    else if (q) items = items.filter(function (t) { return (t.n + ' ' + t.tk).toLowerCase().indexOf(q) >= 0; });
    box.querySelector('.gh-wl-res').innerHTML = items.length ? items.map(function (t, i) {
      var on = has(a, t.n);
      return '<button type="button" class="gh-wl-pr' + (on ? ' on' : '') + '" data-k="' + esc(JSON.stringify(t)) + '"><span class="gh-wl-pf" style="background:' + esc(t.bg) + '">' + esc(t.ini) + '</span>'
        + '<span class="gh-wl-nm"><b>' + esc(t.n) + '</b><span>' + esc(t.tk) + (t.held ? ' · held' : '') + '</span></span><span class="gh-wl-pa">' + (on ? '✓' : '+') + '</span></button>';
    }).join('') : '<div class="gh-wl-empty">No match. Try a name, a ticker, or paste a contract address.</div>';
  }
  function setPicking(on) {
    picking = on; var w = document.querySelector('.gh-wl'); if (!w) return;
    w.classList.toggle('gh-wl-picking', on);
    if (on) { pickQ = ''; var i = w.querySelector('.gh-wl-q'); if (i) { i.value = ''; setTimeout(function () { i.focus(); }, 50); } renderPick(); }
  }
  function ensureUI() {
    var body = document.querySelector('.gh-wl-body'); if (!body || body.querySelector('.gh-wl-plus')) return;
    var plus = document.createElement('div'); plus.className = 'gh-wl-plus';
    plus.innerHTML = '<button type="button" class="gh-wl-pbtn" aria-label="Add a token to your watchlist"><span aria-hidden="true">+</span></button><span>Add a token</span>';
    body.appendChild(plus);
    var pick = document.createElement('div'); pick.className = 'gh-wl-pick';
    pick.innerHTML = '<div class="gh-wl-ph"><input class="gh-wl-q" type="text" placeholder="Search name, ticker or paste CA" aria-label="Search tokens to add" autocomplete="off"><button type="button" class="gh-wl-done">Done</button></div><div class="gh-wl-res"></div>';
    body.appendChild(pick);
    pick.querySelector('.gh-wl-q').addEventListener('input', function (e) { pickQ = e.target.value; renderPick(); });
    pick.querySelector('.gh-wl-q').addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); setPicking(false); } });
  }
  function has(a, n) { return a.some(function (x) { return x.n === n; }); }
  function render() {
    ensureUI();
    var a = load(), list = document.querySelector('.gh-wl-list'), cnt = document.querySelector('.gh-wl-n');
    if (cnt) cnt.textContent = a.length;
    if (list) {
      list.innerHTML = a.length ? a.map(function (x, i) {
        var up = !/^-/.test(x.chg);
        return '<div class="gh-wl-r"><span class="gh-wl-pf" style="background:' + esc(x.bg || '#262626') + '">' + esc(x.ini) + '</span>'
          + '<span class="gh-wl-nm"><b>' + esc(x.n) + '</b><span>' + esc(x.tk) + '</span></span>'
          + '<span class="gh-wl-px"><b>' + esc(x.px) + '</b><span style="color:' + (up ? '#5CD68A' : '#F26B5E') + '">' + esc(x.chg) + '</span></span>'
          + '<button type="button" class="gh-wl-rm" data-i="' + i + '" aria-label="Remove ' + esc(x.n) + ' from watchlist" title="Remove">×</button></div>';
      }).join('') : '<div class="gh-wl-empty">No tokens yet. Tap the <b>+</b> bar under any token to add it here.</div>';
    }
    document.querySelectorAll('.gh-wl-add').forEach(function (b) {
      var t = fromCardName(b), on = t && has(a, t);
      b.classList.toggle('on', !!on);
      var lab = on ? 'Remove from watchlist' : 'Add to watchlist';
      b.setAttribute('aria-label', lab); b.title = lab;
      var sp = b.querySelector('span'), txt = on ? (b.classList.contains('gh-wl-add-s') ? '✓' : '✓ Watching') : '+';
      if (sp && sp.textContent !== txt) sp.textContent = txt;
    });
  }
  function fromCardName(b) { var t = fromCard(b); return t && t.n; }
  function setCollapsed(c) {
    var w = document.querySelector('.gh-wl'); if (!w) return;
    w.classList.toggle('gh-wl-c', c); var h = w.querySelector('.gh-wl-hd'); if (h) h.setAttribute('aria-expanded', String(!c));
    try { localStorage.setItem(KC, c ? '1' : '0'); } catch (e) {}
    if (typeof align === 'function') align();
  }
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t.closest) return;
    var add = t.closest('.gh-wl-add');
    if (add) {
      e.preventDefault(); e.stopPropagation();
      var tok = fromCard(add); if (!tok || !tok.n) return;
      var a = load();
      if (has(a, tok.n)) a = a.filter(function (x) { return x.n !== tok.n; }); else a.unshift(tok);
      save(a); render(); var cn = document.querySelector('.gh-wl-n'); if (cn) { cn.classList.remove('gh-wl-pop'); void cn.offsetWidth; cn.classList.add('gh-wl-pop'); } return;
    }
    var rm = t.closest('.gh-wl-rm');
    if (rm) { e.preventDefault(); var a2 = load(); a2.splice(+rm.getAttribute('data-i'), 1); save(a2); render(); return; }
    if (t.closest('.gh-wl-pbtn')) { e.preventDefault(); setPicking(true); return; }
    if (t.closest('.gh-wl-done')) { e.preventDefault(); setPicking(false); return; }
    var pr = t.closest('.gh-wl-pr');
    if (pr) { e.preventDefault(); var tk = JSON.parse(pr.getAttribute('data-k')), a3 = load(); delete tk.held; if (has(a3, tk.n)) a3 = a3.filter(function (x) { return x.n !== tk.n; }); else a3.unshift(tk); save(a3); render(); renderPick(); return; }
    var hd = t.closest('.gh-wl-hd');
    if (hd) { e.preventDefault(); setCollapsed(!hd.closest('.gh-wl').classList.contains('gh-wl-c')); }
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var w = document.querySelector('.gh-wl'); if (w && !w.classList.contains('gh-wl-c')) setCollapsed(true); } });

  // pinned to the page beside the holdings (scrolls with the page, Dev 2026-12-06): top lines up with the
  // Cards/List toggle row; when open it runs down to just above the left/right arrows (or the end of the list)
  function align() {
    var w = document.querySelector('.gh-wl'), t = document.querySelector('.gh-hview'); if (!w || !t) return;
    w.style.position = 'absolute';
    var op = w.offsetParent || document.body, or = op.getBoundingClientRect();
    var tr = t.getBoundingClientRect(), open = !w.classList.contains('gh-wl-c');
    var hh = Array.prototype.find.call(document.querySelectorAll('h2'), function (h) { return /^holdings$/i.test(h.textContent.trim()); });
    var hb = hh && hh.parentElement && hh.parentElement.parentElement ? hh.parentElement.parentElement.getBoundingClientRect().bottom + 20 : tr.bottom + 20;
    tr = { top: Math.max(tr.bottom + 12, hb) };
    w.style.top = Math.round(tr.top - or.top) + 'px';
    w.style.left = Math.round(-or.left) + 'px';
    w.style.bottom = '';
    if (!open) { w.style.height = ''; return; }
    var nav = document.querySelector('.gh-hand-nav'), end = nav && nav.offsetParent ? nav.getBoundingClientRect().top - 12 : 0;
    if (!end) { var h = document.querySelector('.gh-hold'); end = h ? h.getBoundingClientRect().bottom : tr.top + 400; }
    w.style.height = Math.round(Math.max(180, end - tr.top)) + 'px';
  }
  window.addEventListener('scroll', align, { passive: true }); window.addEventListener('resize', align);
  setInterval(align, 500);
  // keep the + bars from starting a card drag in the holdings fan
  document.addEventListener('pointerdown', function (e) { if (e.target.closest && e.target.closest('.gh-wl-add')) e.stopPropagation(); }, true);
  var n = 0, iv = setInterval(function () {
    if (document.querySelector('.gh-wl') || ++n > 150) {
      clearInterval(iv);
      var c = false; try { c = localStorage.getItem(KC) === '1'; } catch (e) {}
      if (localStorage.getItem(KC) == null) c = true;
      setCollapsed(c); render();
    }
  }, 60);
})();
