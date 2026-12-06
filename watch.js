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
  function has(a, n) { return a.some(function (x) { return x.n === n; }); }
  function render() {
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
    var hd = t.closest('.gh-wl-hd');
    if (hd) { e.preventDefault(); setCollapsed(!hd.closest('.gh-wl').classList.contains('gh-wl-c')); }
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var w = document.querySelector('.gh-wl'); if (w && !w.classList.contains('gh-wl-c')) setCollapsed(true); } });

  // line the drawer (and its tab) up with the Cards/List toggle row; when open it runs down to the bottom of the screen
  function align() {
    var w = document.querySelector('.gh-wl'), t = document.querySelector('.gh-hview'); if (!w || !t) return;
    var top = t.getBoundingClientRect().top, open = !w.classList.contains('gh-wl-c');
    top = Math.max(12, Math.min(window.innerHeight - (open ? 220 : 200), top));
    w.style.top = Math.round(top) + 'px';
    if (!open) { w.style.bottom = ''; return; }
    // stop just above the left/right arrows (cards view) or at the end of the list (list view)
    var nav = document.querySelector('.gh-hand-nav'), end = nav && nav.offsetParent ? nav.getBoundingClientRect().top - 12 : 0;
    if (!end) { var h = document.querySelector('.gh-hold'); end = h ? h.getBoundingClientRect().bottom : window.innerHeight - 12; }
    end = Math.min(window.innerHeight - 12, Math.max(top + 180, end));
    w.style.bottom = Math.round(window.innerHeight - end) + 'px';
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
