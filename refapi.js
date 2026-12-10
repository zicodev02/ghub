/* GHUB custom referral endings (Dev, 2026-12-10): a person picks their own ending for ?ref=<ending>,
   and each ending can only ever be claimed once.

   window.ghRefApi is the one place the page talks to. Right now it is a STAND-IN that only remembers claims
   in this browser, so two people on different computers could pick the same ending. When the backend is
   ready, replace the three functions below with calls to it (same shapes); the page needs no other change.

   Backend contract the page expects:
     check(ending)                 -> Promise<{ ok: true } | { ok: false, reason: 'taken' | 'reserved' | 'invalid' }>
     claim(ending, wallet, sig)    -> Promise<{ ok: true, ending } | { ok: false, reason: 'taken' | 'reserved' | 'invalid' | 'has_one' }>
                                      Must be atomic (unique index on the lower-case ending) so two people
                                      claiming at the same moment can't both win. sig = wallet signature of
                                      the message from claimMessage(), so nobody can claim for someone else's wallet.
     mine(wallet)                  -> Promise<string | null>   the ending this wallet already owns
   The same rules as rule() below must be enforced on the server too. */
(function () {
  var RESERVED = ['ghub', 'giwa', 'upbit', 'admin', 'administrator', 'official', 'support', 'help', 'team', 'staff', 'mod', 'moderator',
    'dev', 'devs', 'founder', 'ceo', 'security', 'verify', 'verified', 'hubverified', 'airdrop', 'claim', 'reward', 'rewards', 'giveaway',
    'free', 'wallet', 'metamask', 'phantom', 'rabby', 'zerion', 'binance', 'coinbase', 'ethereum', 'eth', 'null', 'undefined', 'test', 'root',
    'system', 'hubongiwa', 'ghubofficial', 'ghubteam', 'ghubsupport'];
  // Endings that already exist in this preview, so "taken" can be tried.
  var SAMPLE_TAKEN = ['moon', 'alpha', 'whale', 'degen', 'wagmi', 'satoshi', 'hodl', 'pump', 'kimchi', 'seoul', 'korea', 'crypto', 'trader', 'gmgm'];
  var KC = 'ghRefClaims', KM = 'ghRefMine';
  function load(k) { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function norm(s) { return String(s || '').trim().toLowerCase(); }
  // Returns null when the ending is allowed, otherwise a reason code the page turns into words.
  function rule(e) {
    if (!e) return 'empty';
    if (e.length < 3) return 'short';
    if (e.length > 20) return 'long';
    if (/[^a-z0-9_-]/.test(e)) return 'chars';
    if (/^[-_]|[-_]$/.test(e)) return 'edge';
    if (/[-_]{2}/.test(e)) return 'double';
    if (/^0x[0-9a-f]{4,}$/.test(e) || /^[0-9a-f]{32,}$/.test(e)) return 'addr';
    var flat = e.replace(/[-_]/g, '');
    for (var i = 0; i < RESERVED.length; i++) if (flat === RESERVED[i] || (RESERVED[i].length >= 4 && flat.indexOf(RESERVED[i]) === 0 && /^(ghub|giwa|upbit|official|support|admin)/.test(flat))) return 'reserved';
    return null;
  }
  function taken(e) { var c = load(KC); return SAMPLE_TAKEN.indexOf(e) >= 0 || !!c[e]; }
  function later(v) { return new Promise(function (r) { setTimeout(function () { r(v); }, 250 + Math.random() * 250); }); }
  window.ghRefApi = window.ghRefApi || {
    mock: true,
    norm: norm,
    rule: rule,
    claimMessage: function (e, wallet) { return 'Claim GHUB referral link ending "' + norm(e) + '" for ' + wallet; },
    check: function (e) {
      e = norm(e); var r = rule(e);
      if (r) return later({ ok: false, reason: r === 'reserved' ? 'reserved' : 'invalid' });
      return later(taken(e) ? { ok: false, reason: 'taken' } : { ok: true });
    },
    claim: function (e, wallet) {
      e = norm(e); var r = rule(e); var w = norm(wallet);
      if (r) return later({ ok: false, reason: r === 'reserved' ? 'reserved' : 'invalid' });
      var mine = load(KM); if (mine[w]) return later({ ok: false, reason: 'has_one' });
      if (taken(e)) return later({ ok: false, reason: 'taken' });
      var c = load(KC); c[e] = w; save(KC, c); mine[w] = e; save(KM, mine);
      return later({ ok: true, ending: e });
    },
    mine: function (wallet) { return later(load(KM)[norm(wallet)] || null); },
    suggest: function (e) {
      e = norm(e).replace(/[^a-z0-9_-]/g, '').replace(/^[-_]+|[-_]+$/g, '').slice(0, 16);
      if (e.length < 3) return [];
      var out = [], tries = [e + '_gh', e + '1', 'its' + e, e + '-giwa', e + '7', e + 'x'];
      for (var i = 0; i < tries.length && out.length < 3; i++) { var t = tries[i].slice(0, 20); if (!rule(t) && !taken(t)) out.push(t); }
      return out;
    }
  };
})();
