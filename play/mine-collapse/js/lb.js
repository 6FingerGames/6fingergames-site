/* 6 Finger Games - shared LEADERBOARD core (one source for every game; first used by MINE COLLAPSE, 2026-12-01).
 *
 * The board lives on our server (Supabase, _tools/lb/leaderboard.sql); this file only talks to it and has no screens of its own: each
 * game shows the name box and the board in its own style.
 *  - A run asks for a ticket at its first check-in (FGLB.progress), checks in on the way and is handed in once (FGLB.submit). The server
 *    keeps the time, so a number typed into the console gets nowhere.
 *  - The player's name is bound to an id the server gives (anonymous sign-in behind Cloudflare Turnstile, the same one the HS wallet
 *    uses, kept in localStorage 'fg_hs_session'). That sign-in happens only when a name is first put on the board: playing creates nothing.
 *  - It works only on 6fingergames.com (Turnstile). Anywhere else FGLB.on is false and the games simply show no board.
 *  - Nothing here ever throws into the game or makes it wait: no connection = no board, the game goes on.
 *
 * Usage:   FGLB.init({ game: 'mine-collapse', step: 250 });
 *          FGLB.begin();                 a new run            FGLB.progress(metres);    often, while it goes on
 *          FGLB.place(metres)            -> Promise<null | {all, week, name, best, bestWeek}>   the place it would take
 *          FGLB.submit(metres, name)     -> Promise<{status: 'ok' | 'held' | 'taken' | 'short' | 'chars' | 'bad' | 'no' | 'late' | 'error', ...}>
 *          FGLB.board('week' | 'all')    -> Promise<null | {rows: [{n, name, score, me}], me}>
 * On localhost it talks to a pretend server (_lab/lb_mock.js, never published); add ?lb=real to the address to use the real one.
 */
const FGLB = (() => {
  const API = 'https://utahrvverfexwnoostyo.supabase.co';
  const KEY = 'sb_publishable_tNqXOuGI2orD92iBk0Y9Vw_5RiSdcCD';   // public key, safe to show
  const SITEKEY = '0x4AAAAAAGBtgHQ2blDS1nDH';                        // Turnstile public site key
  const S_KEY = 'fg_hs_session';                                     // the session, shared with the HS wallet (js/fg-hs.js)
  const HOSTS = ['6fingergames.com', 'www.6fingergames.com'];
  const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname), real = isLocal && /[?&]lb=real\b/.test(location.search);
  let cfg = { game: '', step: 250 }, on = HOSTS.includes(location.hostname) || real, mock = null;
  let run = null;                                  // this run: { id, asked, last, busy, dead }

  const get = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const put = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  function call(path, body, token, ms) {
    const c = typeof AbortController === 'function' ? new AbortController() : null, t = setTimeout(() => { if (c) c.abort(); }, ms || 8000);
    return fetch(API + path, { method: 'POST', signal: c ? c.signal : undefined, headers: { apikey: KEY, Authorization: 'Bearer ' + (token || KEY), 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) })
      .then((r) => r.text().then((x) => { let d = null; try { d = x ? JSON.parse(x) : null; } catch (e) {} if (!r.ok) { const er = new Error((d && (d.msg || d.message || d.error_description)) || 'HTTP ' + r.status); er.status = r.status; throw er; } return d; }))
      .finally(() => clearTimeout(t));
  }

  // ---- Cloudflare Turnstile: loaded only when a player is signed in for the first time; almost always invisible ----
  let ts = null;
  function captcha() {
    ts = ts || new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; s.async = true; s.onload = res; s.onerror = () => { ts = null; rej(new Error('captcha script')); }; document.head.appendChild(s); });
    return ts.then(() => new Promise((res, rej) => {
      const box = document.createElement('div'); box.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:2147483000'; document.body.appendChild(box);
      let id, over = false, errors = 0;
      const end = () => { if (over) return false; over = true; clearTimeout(t); try { window.turnstile.remove(id); } catch (e) {} box.remove(); return true; };
      const t = setTimeout(() => { if (end()) rej(new Error('captcha timeout')); }, 90000);
      id = window.turnstile.render(box, { sitekey: SITEKEY, appearance: 'interaction-only', action: 'leaderboard',
        callback: (tok) => { if (end()) res(tok); },
        'error-callback': (code) => { if (++errors >= 4 && end()) rej(new Error('captcha ' + code)); return true; },
        'expired-callback': () => { if (end()) rej(new Error('captcha expired')); } });
    }));
  }
  // ---- the session ----
  function keep(d) { const s = { access: d.access_token, refresh: d.refresh_token, exp: d.expires_at || (Math.floor(Date.now() / 1000) + (d.expires_in || 3600)), uid: d.user && d.user.id, anon: !!(d.user && d.user.is_anonymous) }; put(S_KEY, s); return s; }
  const good = (s) => s && s.exp * 1000 > Date.now() + 60000;
  let busy = null;
  function session(make) {
    const s = get(S_KEY);
    if (good(s)) return Promise.resolve(s);
    if (!s && !make) return Promise.resolve(null);
    if (busy) return busy;
    const signIn = () => captcha().then((tok) => call('/auth/v1/signup', { data: {}, gotrue_meta_security: { captcha_token: tok } })).then(keep);
    busy = (s ? call('/auth/v1/token?grant_type=refresh_token', { refresh_token: s.refresh }).then(keep).catch((e) => {
      const now = get(S_KEY); if (good(now)) return now;               // another tab, or the HS wallet, has refreshed it meanwhile
      if (e.status === 400 || e.status === 401) { put(S_KEY, null); return make ? signIn() : null; }
      throw e;
    }) : signIn()).finally(() => { busy = null; });
    return busy;
  }
  // who: 0 nobody needed, 1 signed in if they already are, 2 must be signed in
  function rpc(name, args, who) {
    if (mock) return mock.rpc(name, args, who);
    return (who ? session(who === 2).then((s) => s || (who === 2 ? session(true) : null)) : Promise.resolve(null)).then((s) => call('/rest/v1/rpc/' + name, args, s && s.access));
  }
  const within = (p, ms) => Promise.race([p, new Promise((res) => setTimeout(() => res(null), ms))]).catch(() => null);

  function init(o) {
    Object.assign(cfg, o);
    if (isLocal && !real) { const s = document.createElement('script'); s.src = '_lab/lb_mock.js'; s.onload = () => { mock = window.FGLB_MOCK || null; on = !!mock; }; document.head.appendChild(s); }
  }
  function begin() { run = { id: null, last: 0, busy: null, dead: false, wait: 0 }; }
  // called often while the run goes on: asks for the ticket at the first step, then checks in at every further one
  function progress(m) {
    const r = run; m = Math.floor(m);
    if (!on || !r || r.dead || r.busy || m < r.last + cfg.step || Date.now() < r.wait) return;
    const fail = () => { r.wait = Date.now() + 4000; };                // no connection: again in a moment
    if (!r.id) {
      if (m > cfg.step * 1.8) { r.dead = true; return; }               // never got a ticket: this run is not for the board
      r.busy = rpc('lb_start', { p_game: cfg.game, p_score: m }).then((id) => { if (id) { r.id = id; r.last = m; } else r.dead = true; }, fail);
    } else r.busy = rpc('lb_check', { p_run: r.id, p_score: m }).then((ok) => { if (ok === false) r.dead = true; else r.last = m; }, fail);
    r.busy = r.busy.then(() => { r.busy = null; });
  }
  function place(m) { const r = run; return !on || !r || r.dead || !r.id ? Promise.resolve(null) : within(rpc('lb_place', { p_game: cfg.game, p_score: Math.floor(m) }, 1), 4000); }
  function submit(m, name) {
    const r = run; if (!on || !r || !r.id) return Promise.resolve({ status: 'late' });
    return Promise.resolve(r.busy).then(() => rpc('lb_submit', { p_run: r.id, p_score: Math.floor(m), p_name: name || '' }, 2))
      .then((d) => d || { status: 'error' }, (e) => ({ status: 'error', error: String(e && e.message || e) }));
  }
  function board(period) { return on ? within(rpc('lb_board', { p_game: cfg.game, p_period: period, p_limit: 10 }, 1), 6000) : Promise.resolve(null); }
  // the nickname of the site's own profile (kept in this browser only), to start the name box with
  function nick() { const u = get('fg_user'); return u && typeof u.nick === 'string' ? u.nick.trim().slice(0, 14) : ''; }
  return { init, begin, progress, place, submit, board, nick, get on() { return on; }, get run() { return run; } };
})();
