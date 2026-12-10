/* GHUB demo: "Apply for Hub Verified" form on create.html (#gh-phapply) and the Dashboard to-do list on
   portfolio.html (#gh-todo). Demo only: everything is kept in this browser (localStorage), nothing is sent.
   Keys: ghPhDraft (form draft), ghPhSent (submitted), ghTodoGone (cleared to-dos), ghTodoPh (draft to-do). */
(function () {
  var S = {
    en: { opt: '(optional)', apT: 'Apply for Hub Verified', apS: 'Get verified and featured, before or after your token launches. We review the contract, team and tokenomics first.', apOpen: 'Start application', apCont: 'Continue application', apHide: 'Hide', fName: 'Project name', fCt: 'Contact (Telegram, X or email)', fDate: 'Launch date (planned, or when it launched)', fCa: 'Token contract address (if already live)', fLinks: 'Website and socials', fWhy: 'Why should we feature it?', fSub: 'Submit application', fLater: 'Complete later', mLater: 'Saved. You can finish it any time from the to-do list on your Dashboard.', mSent: window.GH_LIVE ? 'Thanks! Online applications open soon. For now, message @HubonGIWA on X with your project name and we will follow up.' : 'Thanks! Demo only: applications are not sent yet while GHUB is in preview.', mNeed: 'Add a project name and a contact first.', toDash: 'Go to Dashboard',
      tdT: 'To-do', tdE: 'All done. Nothing left on your list.', tdPh: 'Finish your Hub Verified application', tdPhS: 'Saved for later in Launch a token', tdAd: 'Check out Airdrop points', tdAdS: 'Season 1: earn GHUB points', tdSt: 'Have a look at Staking', tdStS: 'Coming soon: see the preview' },
    ko: { opt: '(선택)', apT: '허브 인증 신청', apS: '토큰 출시 전이든 후든 인증과 추천 노출을 받으세요. 컨트랙트, 팀, 토크노믹스를 먼저 검토합니다.', apOpen: '신청 시작', apCont: '신청 이어서 하기', apHide: '숨기기', fName: '프로젝트 이름', fCt: '연락처 (텔레그램, X 또는 이메일)', fDate: '런치 날짜 (예정일 또는 출시일)', fCa: '토큰 컨트랙트 주소 (이미 출시된 경우)', fLinks: '웹사이트 및 소셜', fWhy: '추천해야 하는 이유', fSub: '신청 제출', fLater: '나중에 완료', mLater: '저장했습니다. 대시보드의 할 일 목록에서 언제든 이어서 작성할 수 있습니다.', mSent: window.GH_LIVE ? '감사합니다! 온라인 신청은 곧 열립니다. 지금은 X에서 @HubonGIWA로 프로젝트 이름을 보내 주시면 연락드리겠습니다.' : '감사합니다! 데모 단계라 신청서는 아직 전송되지 않습니다.', mNeed: '프로젝트 이름과 연락처를 먼저 입력하세요.', toDash: '대시보드로 이동',
      tdT: '할 일', tdE: '모두 완료했습니다. 남은 할 일이 없습니다.', tdPh: '허브 인증 신청 마무리하기', tdPhS: '런치하기에서 나중에 하기로 저장됨', tdAd: '에어드롭 포인트 확인하기', tdAdS: '시즌 1: GHUB 포인트 적립', tdSt: '스테이킹 살펴보기', tdStS: '출시 예정: 미리보기 보기' },
    ja: { opt: '(任意)', apT: 'ハブ認証に申し込む', apS: 'ローンチ前でも後でも、認証と注目枠での紹介を受けられます。まずコントラクト、チーム、トークノミクスを審査します。', apOpen: '申し込みを始める', apCont: '申し込みを続ける', apHide: '閉じる', fName: 'プロジェクト名', fCt: '連絡先（Telegram、X、メール）', fDate: 'ローンチ日（予定日または実施日）', fCa: 'トークンのコントラクトアドレス（ローンチ済みの場合）', fLinks: 'ウェブサイトとSNS', fWhy: '紹介すべき理由', fSub: '申し込みを送信', fLater: 'あとで完了する', mLater: '保存しました。ダッシュボードのTo-doリストからいつでも続きを入力できます。', mSent: window.GH_LIVE ? 'ありがとうございます。オンライン申請はまもなく開始します。今はXで@HubonGIWAにプロジェクト名を送ってください。折り返しご連絡します。' : 'ありがとうございます。デモのため、申し込みはまだ送信されません。', mNeed: 'まずプロジェクト名と連絡先を入力してください。', toDash: 'ダッシュボードへ',
      tdT: 'To-do', tdE: 'すべて完了しました。残りのタスクはありません。', tdPh: 'ハブ認証の申し込みを完了する', tdPhS: 'トークンのローンチで「あとで」に保存済み', tdAd: 'エアドロップポイントを確認する', tdAdS: 'シーズン1：GHUBポイントを獲得', tdSt: 'ステーキングを見てみる', tdStS: '近日公開：プレビューを見る' },
    zh: { opt: '(可选)', apT: '申请Hub 认证', apS: '无论上线前后，都可获得认证和精选展示。我们会先审核合约、团队和代币经济。', apOpen: '开始申请', apCont: '继续申请', apHide: '收起', fName: '项目名称', fCt: '联系方式（Telegram、X 或邮箱）', fDate: '发行日期（计划或已发行日期）', fCa: '代币合约地址（如已上线）', fLinks: '网站和社交账号', fWhy: '为什么应该精选你的项目？', fSub: '提交申请', fLater: '稍后完成', mLater: '已保存。你可以随时在控制台的待办列表中继续填写。', mSent: window.GH_LIVE ? '谢谢！在线申请即将开放。目前请在 X 上私信 @HubonGIWA 并附上项目名称，我们会跟进。' : '谢谢！目前为演示版本，申请暂不会发送。', mNeed: '请先填写项目名称和联系方式。', toDash: '前往控制台',
      tdT: '待办', tdE: '全部完成，列表已清空。', tdPh: '完成你的Hub 认证申请', tdPhS: '已在发行代币中保存为稍后完成', tdAd: '查看空投积分', tdAdS: '第 1 季：赚取 GHUB 积分', tdSt: '了解质押', tdStS: '即将推出：查看预览' },
    es: { opt: '(opcional)', apT: 'Solicitar Hub Verified', apS: 'Verifica y destaca tu token, antes o después del lanzamiento. Primero revisamos el contrato, el equipo y la tokenómica.', apOpen: 'Empezar solicitud', apCont: 'Continuar solicitud', apHide: 'Ocultar', fName: 'Nombre del proyecto', fCt: 'Contacto (Telegram, X o email)', fDate: 'Fecha de lanzamiento (prevista o real)', fCa: 'Contrato del token (si ya está activo)', fLinks: 'Web y redes', fWhy: '¿Por qué deberíamos destacarlo?', fSub: 'Enviar solicitud', fLater: 'Completar más tarde', mLater: 'Guardado. Puedes terminarla cuando quieras desde la lista de tareas de tu Dashboard.', mSent: window.GH_LIVE ? '¡Gracias! Las solicitudes en línea abren pronto. Por ahora, escribe a @HubonGIWA en X con el nombre de tu proyecto y te responderemos.' : '¡Gracias! Es una demo: las solicitudes aún no se envían.', mNeed: 'Añade primero el nombre del proyecto y un contacto.', toDash: 'Ir al Dashboard',
      tdT: 'Pendientes', tdE: 'Todo listo. No te queda nada pendiente.', tdPh: 'Termina tu solicitud de Hub Verified', tdPhS: 'Guardada para después en Lanzar un token', tdAd: 'Mira los puntos de airdrop', tdAdS: 'Temporada 1: gana puntos GHUB', tdSt: 'Echa un vistazo al staking', tdStS: 'Próximamente: ver la vista previa' },
    vi: { opt: '(tùy chọn)', apT: 'Đăng ký Hub Verified', apS: 'Được xác minh và giới thiệu nổi bật, trước hoặc sau khi ra mắt. Chúng tôi sẽ xem xét hợp đồng, đội ngũ và tokenomics trước.', apOpen: 'Bắt đầu đăng ký', apCont: 'Tiếp tục đăng ký', apHide: 'Ẩn', fName: 'Tên dự án', fCt: 'Liên hệ (Telegram, X hoặc email)', fDate: 'Ngày ra mắt (dự kiến hoặc đã ra mắt)', fCa: 'Địa chỉ hợp đồng token (nếu đã ra mắt)', fLinks: 'Website và mạng xã hội', fWhy: 'Vì sao nên giới thiệu dự án?', fSub: 'Gửi đăng ký', fLater: 'Hoàn thành sau', mLater: 'Đã lưu. Bạn có thể hoàn thành bất cứ lúc nào từ danh sách việc cần làm trong Dashboard.', mSent: window.GH_LIVE ? 'Cảm ơn! Đăng ký trực tuyến sắp mở. Hiện tại, hãy nhắn @HubonGIWA trên X kèm tên dự án và chúng tôi sẽ liên hệ lại.' : 'Cảm ơn! Đây là bản demo nên đăng ký chưa được gửi đi.', mNeed: 'Hãy nhập tên dự án và thông tin liên hệ trước.', toDash: 'Đến Dashboard',
      tdT: 'Việc cần làm', tdE: 'Đã xong hết. Không còn việc nào.', tdPh: 'Hoàn tất đăng ký Hub Verified', tdPhS: 'Đã lưu để làm sau trong Ra mắt token', tdAd: 'Xem điểm airdrop', tdAdS: 'Mùa 1: kiếm điểm GHUB', tdSt: 'Tìm hiểu staking', tdStS: 'Sắp ra mắt: xem bản xem trước' }
  };
  function L() { var l = document.documentElement.lang || 'en'; return S[l] || S.en; }
  function get(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  var css = '.gh-pa{display:flex;flex-direction:column;gap:14px}.gh-pa-opt{display:flex;align-items:flex-start;gap:12px;cursor:pointer}.gh-pa-opt input{width:20px;height:20px;margin-top:2px;accent-color:#9D4DFF;flex:none}.gh-pa-ot{display:flex;flex-direction:column;gap:4px}.gh-pa-ot b{font-weight:600;color:#B57BFF}.gh-pa-ot b small{color:#8F8F8F;font-weight:500;font-size:inherit}.gh-pa-ot span{font-size:13px;color:#A6A6A6;line-height:1.5;text-transform:none}.gh-pa>.gh-pa-f,.gh-pa>.gh-pa-act,.gh-pa>.gh-pa-msg{margin-left:32px}@media (max-width:560px){.gh-pa>.gh-pa-f,.gh-pa>.gh-pa-act,.gh-pa>.gh-pa-msg{margin-left:0}}'
    + '.gh-pa-btn{background:linear-gradient(90deg,#6A2BD8,#9D4DFF);color:#fff;border:0;border-radius:6px;padding:0 18px;min-height:44px;font-weight:600;cursor:pointer;font-family:inherit;text-transform:uppercase;letter-spacing:.04em}.gh-pa-btn.gh-pa-ghost{background:transparent;border:1px solid #5A3A8A;color:#D9C2FF}'
    + '.gh-pa-f{display:grid;grid-template-columns:1fr 1fr;gap:12px}.gh-pa-f label{display:flex;flex-direction:column;gap:6px;font-size:12px;color:#A6A6A6;letter-spacing:.08em}.gh-pa-f .gh-pa-w{grid-column:1/-1}.gh-pa-f input,.gh-pa-f textarea{background:#0C0C0C;border:1px solid #363636;border-radius:8px;padding:10px 12px;color:#F2F2F2;font-size:14px;font-family:inherit;text-transform:none;color-scheme:dark;box-sizing:border-box;width:100%}.gh-pa-f textarea{min-height:84px;resize:vertical}.gh-pa-f input:focus,.gh-pa-f textarea:focus{outline:none;border-color:#9D4DFF}'
    + '.gh-pa-act{display:flex;gap:10px;flex-wrap:wrap;align-items:center}.gh-pa-msg{font-size:13px;color:#C9A2FF;text-transform:none}.gh-pa-msg a{color:#E2C6FF;text-decoration:underline;margin-left:6px}@media (max-width:699px){.gh-pa-f{grid-template-columns:1fr}}'
    + '.gh-tdw{position:absolute;top:52px;right:24px;z-index:40}.gh-tdb{position:relative;width:48px;height:48px;border-radius:12px;border:1px solid #363636;background:#141414;color:#D9D9D9;display:grid;place-items:center;cursor:pointer;transition:border-color .15s,color .15s}.gh-tdb:hover,.gh-tdb[aria-expanded="true"]{border-color:#C9302C;color:#fff}.gh-tdb-n{position:absolute;top:-7px;right:-7px;min-width:20px;height:20px;border-radius:99px;background:#C9302C;color:#fff;font-size:11px;font-weight:700;display:grid;place-items:center;padding:0 5px;box-sizing:border-box;box-shadow:0 0 0 3px #0C0C0C}.gh-td{position:absolute;top:calc(100% + 10px);right:0;width:min(360px,calc(100vw - 32px));border:1px solid #363636;border-radius:14px;background:#121212;padding:14px;display:flex;flex-direction:column;gap:10px;box-shadow:0 18px 40px rgba(0,0,0,.6)}.gh-td-hd{display:flex;align-items:center;gap:10px;font-size:13px;font-weight:600;letter-spacing:.12em;color:#CDA77B}.gh-td-hd b{background:#C9302C;color:#fff;border-radius:99px;font-size:11px;padding:1px 7px;letter-spacing:0}'
    + '.gh-td-l{display:flex;flex-direction:column;gap:8px}.gh-td-i{display:flex;align-items:center;gap:12px;border:1px solid #2E2E2E;border-radius:10px;padding:12px 14px;background:#0F0F0F;color:#F2F2F2;cursor:pointer;text-align:left;font-family:inherit;transition:border-color .15s,transform .15s}.gh-td-i:hover{border-color:#C9302C;transform:translateY(-1px)}.gh-td-ph:hover{border-color:#9D4DFF}'
    + '.gh-td-c{flex:none;width:18px;height:18px;border-radius:5px;border:2px solid #4A4A4A}.gh-td-ph .gh-td-c{border-color:#9D4DFF}.gh-td-t{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}.gh-td-t b{font-size:14px;font-weight:600}.gh-td-t span{font-size:12px;color:#8F8F8F;text-transform:none}.gh-td-a{flex:none;color:#6B6B6B}.gh-td-e{font-size:13px;color:#8F8F8F;text-transform:none}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // ---------- Create page: Apply for Hub Verified ----------
  var FIELDS = [['name', 'fName', 'input', ''], ['ct', 'fCt', 'input', ''], ['date', 'fDate', 'date', ''], ['ca', 'fCa', 'input', ''], ['links', 'fLinks', 'input', ''], ['why', 'fWhy', 'textarea', 'gh-pa-w']];
  var paOpen = false, paMsg = '', applyHashDone = false;
  function drawApply(root) {
    var t = L(), d = get('ghPhDraft', null) || {}, hasDraft = !!get('ghPhDraft', null);
    var h = '<label class="gh-pa-opt"><input type="checkbox" data-pa="tog"' + (paOpen ? ' checked' : '') + '><span class="gh-pa-ot"><b>' + esc(t.apT) + ' <small>' + esc(t.opt) + '</small></b><span>' + esc(t.apS) + '</span></span></label>';
    if (paOpen) {
      h += '<div class="gh-pa-f">' + FIELDS.map(function (f) {
        var v = esc(d[f[0]] || '');
        var c = f[2] === 'textarea' ? '<textarea data-k="' + f[0] + '">' + v + '</textarea>' : '<input type="' + (f[2] === 'date' ? 'date' : 'text') + '" data-k="' + f[0] + '" value="' + v + '">';
        return '<label class="' + f[3] + '">' + esc(t[f[1]]) + c + '</label>';
      }).join('') + '</div><div class="gh-pa-act"><button type="button" class="gh-pa-btn" data-pa="send">' + esc(t.fSub) + '</button><button type="button" class="gh-pa-btn gh-pa-ghost" data-pa="later">' + esc(t.fLater) + '</button></div>';
    }
    if (paMsg) h += '<div class="gh-pa-msg" role="status">' + esc(t[paMsg]) + (paMsg === 'mLater' ? '<a href="portfolio.html#gh-todo">' + esc(t.toDash) + ' →</a>' : '') + '</div>';
    root.innerHTML = h;
  }
  function readForm(root) { var o = {}; root.querySelectorAll('[data-k]').forEach(function (el) { o[el.getAttribute('data-k')] = el.value.trim(); }); return o; }
  function initApply() {
    var root = document.getElementById('gh-phapply'); if (!root || root.getAttribute('data-on')) return; root.setAttribute('data-on', '1'); root.className = 'gh-pa';
    if (/apply/.test(location.hash) && !applyHashDone) { applyHashDone = true; paOpen = true; setTimeout(function () { root.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 400); }
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-pa]'); if (!b) return; var a = b.getAttribute('data-pa');
      if (a === 'tog') { if (paOpen) put('ghPhDraft', Object.assign(get('ghPhDraft', {}) || {}, readForm(root))); paOpen = !paOpen; paMsg = ''; }
      else {
        var f = readForm(root);
        if (!f.name || !f.ct) { if (a === 'send') { paMsg = 'mNeed'; drawApply(root); return; } }
        if (a === 'later') { put('ghPhDraft', f); put('ghTodoPh', true); paOpen = false; paMsg = 'mLater'; }
        if (a === 'send') { try { localStorage.removeItem('ghPhDraft'); } catch (x) {} put('ghTodoPh', false); put('ghPhSent', true); paOpen = false; paMsg = 'mSent'; }
      }
      drawApply(root);
    });
    root.addEventListener('input', function () { put('ghPhDraft', readForm(root)); });
    drawApply(root);
  }

  // ---------- Dashboard: to-do list ----------
  function items() {
    var t = L(), gone = get('ghTodoGone', []) || [], out = [];
    if (get('ghTodoPh', false)) out.push({ id: 'ph', c: 'gh-td-ph', t: t.tdPh, s: t.tdPhS, h: 'create.html#apply' });
    if (gone.indexOf('air') < 0) out.push({ id: 'air', c: '', t: t.tdAd, s: t.tdAdS, h: 'airdrop.html' });
    if (gone.indexOf('stk') < 0) out.push({ id: 'stk', c: '', t: t.tdSt, s: t.tdStS, h: 'staking.html' });
    return out;
  }
  var tdOpen = false;
  function drawTodo(root) {
    var t = L(), it = items();
    var h = '<button type="button" class="gh-tdb" data-tdb="1" aria-expanded="' + tdOpen + '" aria-label="' + esc(t.tdT) + ' (' + it.length + ')" title="' + esc(t.tdT) + '">'
      + '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="M3.5 6.5 12 13l8.5-6.5"></path></svg>'
      + (it.length ? '<b class="gh-tdb-n">' + it.length + '</b>' : '') + '</button>';
    if (tdOpen) h += '<div class="gh-td" role="dialog" aria-label="' + esc(t.tdT) + '"><div class="gh-td-hd">' + esc(t.tdT) + (it.length ? '<b>' + it.length + '</b>' : '') + '</div>'
      + (it.length ? '<div class="gh-td-l">' + it.map(function (x) {
        return '<a class="gh-td-i ' + x.c + '" href="' + x.h + '" data-td="' + x.id + '"><span class="gh-td-c" aria-hidden="true"></span><span class="gh-td-t"><b>' + esc(x.t) + '</b><span>' + esc(x.s) + '</span></span><span class="gh-td-a" aria-hidden="true">→</span></a>';
      }).join('') + '</div>' : '<div class="gh-td-e">' + esc(t.tdE) + '</div>') + '</div>';
    root.innerHTML = h;
  }
  function initTodo() {
    var root = document.getElementById('gh-todo'); if (!root || root.getAttribute('data-on')) return; root.setAttribute('data-on', '1');
    root.addEventListener('click', function (e) {
      if (e.target.closest('[data-tdb]')) { tdOpen = !tdOpen; drawTodo(root); return; }
      var a = e.target.closest('[data-td]'); if (!a) return; var id = a.getAttribute('data-td');
      if (id === 'ph') put('ghTodoPh', false); else { var g = get('ghTodoGone', []) || []; if (g.indexOf(id) < 0) g.push(id); put('ghTodoGone', g); }
      tdOpen = false;
    });
    document.addEventListener('click', function (e) { if (tdOpen && e.target.isConnected && !root.contains(e.target)) { tdOpen = false; drawTodo(root); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && tdOpen) { tdOpen = false; drawTodo(root); } });
    if (/gh-todo/.test(location.hash)) tdOpen = true;
    drawTodo(root);
  }

  var lastLang = '';
  function tick() {
    initApply(); initTodo();
    var l = document.documentElement.lang || 'en';
    if (l !== lastLang) { lastLang = l; var a = document.getElementById('gh-phapply'), b = document.getElementById('gh-todo'); if (a && a.getAttribute('data-on')) drawApply(a); if (b && b.getAttribute('data-on')) drawTodo(b); }
  }
  var n = 0, iv = setInterval(function () { tick(); if (++n > 40) clearInterval(iv); }, 150);
  new MutationObserver(tick).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  // Hub Verified is an option inside step 2 of Launch a token (Dev, 2026-12-10): re-attach when that step is shown again,
  // and open step 2 when arriving from the Dashboard to-do (create.html#apply)
  if (document.getElementById('gh-phapply') || /create\.html/.test(location.pathname) || /apply/.test(location.hash)) {
    var mT = 0; new MutationObserver(function () { if (mT) return; mT = setTimeout(function () { mT = 0; var a = document.getElementById('gh-phapply'); if (a && !a.getAttribute('data-on')) initApply(); }, 60); }).observe(document.documentElement, { childList: true, subtree: true });
    if (/apply/.test(location.hash)) { var k2 = 0, i2 = setInterval(function () { if (document.getElementById('gh-phapply') || ++k2 > 30) { clearInterval(i2); if (document.getElementById('gh-phapply')) initApply(); return; } var b = document.querySelectorAll('.gh-stp button')[1]; if (b && !b.disabled) b.click(); }, 200); }
  }
  window.addEventListener('pageshow', function () { var b = document.getElementById('gh-todo'); if (b && b.getAttribute('data-on')) drawTodo(b); });
})();
/* Launch settings: "Optional" sits inside optional fields; on focus the real example text shows instead.
   Inputs carry data-opt (and data-ph = example text; data-dt = date field shown as text until focused). */
(function () {
  var OPT = { en: 'Optional', ko: '선택 사항', ja: '任意', zh: '可选', es: 'Opcional', vi: 'Không bắt buộc' };
  function word() { return OPT[document.documentElement.lang] || OPT.en; }
  function rest(el) { if (el.getAttribute('data-dt') && !el.value) el.type = 'text'; el.placeholder = word(); }
  document.addEventListener('focusin', function (e) {
    var el = e.target; if (!el.getAttribute || !el.hasAttribute('data-opt')) return;
    if (el.getAttribute('data-dt')) { el.type = 'datetime-local'; el.style.colorScheme = 'dark'; }
    el.placeholder = el.getAttribute('data-ph') || '';
  });
  document.addEventListener('focusout', function (e) { var el = e.target; if (el.hasAttribute && el.hasAttribute('data-opt')) rest(el); });
  function all() { document.querySelectorAll('input[data-opt]').forEach(function (el) { if (el !== document.activeElement) { if (el.getAttribute('data-dt') && el.value) el.type = 'datetime-local'; el.placeholder = word(); } }); }
  setInterval(all, 800);
})();
