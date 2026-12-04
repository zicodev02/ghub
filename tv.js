/* GHUB: old-TV switch-off when going to Pre-hype, switch-on when it opens. */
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
  document.addEventListener('click', function (e) { document.querySelectorAll('details.gh-pf[open]').forEach(function (d) { if (!d.contains(e.target) || (e.target.closest && e.target.closest('.gh-pfm a'))) d.removeAttribute('open'); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') document.querySelectorAll('details.gh-pf[open]').forEach(function (d) { d.removeAttribute('open'); }); });
})();
/* GHUB: the corner back link returns to the previous GHUB page when there is one, else home. */
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a.gh-back'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  try { if (document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1) { e.preventDefault(); history.back(); } } catch (err) {}
});
