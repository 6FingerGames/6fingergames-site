/* 6 Finger Games: the ONE HARD STEEL COIN reward window, the same in every game (the user, 2026-12-06, his two mockups).
   A plain dark rounded panel (no game skin), his coin in its laurel wreath standing out over the top with sparkles,
   "YOU GOT n HARD STEEL COIN", and two buttons: FORGOT IT (grey, left) and RECEIVE (gold, right).
   - RECEIVE, registered on the site (profile 'fg_user' in this browser): the coin flies up into the account with a ring
     ("dzinnnk") and the server pays it (FGHS.earn; the server's own limits decide what is really paid). The window then closes.
   - RECEIVE, not registered: "Ohh, you are not registered. If you register, it will be credited." and RECEIVE turns into a green
     REGISTER. REGISTER opens the site's sign-up form (/register/) over the game; as soon as he is registered the form goes away
     and the coin is paid as above. If he closes the form without registering, the window stays with REGISTER.
   - FORGOT IT: the coin drops away, the window closes, nothing is paid.
   The game is paused while the window is up; nothing behind it can be touched.
   Use in a game:  <script src="/js/fg-reward.js"></script>
     FGReward.begin('game-id')                        when a run starts (the server's paid clock starts)
     FGReward.give(n, 'game-id', () => { ...resume })  to give n coins; the callback runs when the window is gone
     FGReward.open                                    true while the window is up (the game ignores its keys then)
   The wallet client is /js/fg-hs.js (window.FGHS). Off 6fingergames.com (local tests) a stand-in pays in memory. */
(() => {
  if (window.FGReward) return;
  const me = document.currentScript && document.currentScript.src || location.href;
  const COIN = new URL('../img/hs_coin.webp', me).href, REG = new URL('../register/#register', me).href, HS = new URL('fg-hs.js', me).href;
  const USER = 'fg_user', onSite = /(^|\.)6fingergames\.com$/.test(location.hostname);
  const T = {
    got: (n) => 'YOU GOT ' + n + ' HARD STEEL COIN' + (n === 1 ? '' : 'S'),
    forgot: 'FORGOT IT', receive: 'RECEIVE', register: 'REGISTER',
    nope: 'Ohh, you are not registered. If you register, it will be credited.'
  };
  let FG = null, open = false;

  function wallet() {                                // the site's wallet client, loaded once
    if (FG) return Promise.resolve(FG);
    if (window.FGHS) return Promise.resolve(FG = window.FGHS);
    if (!onSite) {                                   // local tests: pays in memory
      let bal = 0;
      FG = { start: () => Promise.resolve({ active: true }), earn: (n) => Promise.resolve({ paid: n, balance: bal += n }), cached: () => bal };
      return Promise.resolve(FG);
    }
    return new Promise((res) => {
      const s = document.createElement('script'); s.src = HS;
      s.onload = () => res(FG = window.FGHS || null); s.onerror = () => res(null);
      document.head.appendChild(s);
    });
  }
  const registered = () => { try { return !!JSON.parse(localStorage.getItem(USER)); } catch (e) { return false; } };

  // ---- the coin's ring (made here: no sound file for it) ----
  let ac = null;
  function ring() {
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { return; }
    const t = ac.currentTime, out = ac.createGain(); out.gain.value = 0.22; out.connect(ac.destination);
    [[2093, 1, 2.6], [2637, 0.6, 2.2], [3520, 0.45, 1.6], [4186, 0.3, 1.2], [5274, 0.18, 0.8], [6272, 0.12, 0.5]].forEach(([f, v, d]) => {
      const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f * (1 + (Math.random() - 0.5) * 0.004);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0008, t + d);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.05);
    });
  }

  // ---- the look (one place, injected once) ----
  const CSS = `
#fgRw{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.55);font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;-webkit-user-select:none;user-select:none;animation:fgRwIn .25s ease-out}
@keyframes fgRwIn{from{opacity:0}}
#fgRw .p{position:relative;width:min(440px,88vw);padding:clamp(96px,22vw,128px) 28px 26px;margin-top:clamp(70px,16vw,96px);border-radius:26px;background:linear-gradient(#34373c,#25272b);box-shadow:0 18px 50px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.08);text-align:center;color:#fff;animation:fgRwPop .45s cubic-bezier(.2,1.4,.4,1)}
@keyframes fgRwPop{from{transform:scale(.7);opacity:0}}
#fgRw .em{position:absolute;left:50%;top:0;width:clamp(200px,48vw,260px);transform:translate(-50%,-42%);pointer-events:none}
#fgRw .glow{position:absolute;inset:-18%;border-radius:50%;background:radial-gradient(closest-side,rgba(255,214,110,.55),rgba(255,190,60,.18) 60%,transparent);animation:fgRwGlow 2.4s ease-in-out infinite}
@keyframes fgRwGlow{50%{transform:scale(1.08);opacity:.75}}
#fgRw .coin{position:relative;display:block;width:100%;height:auto}
#fgRw .sp{position:absolute;width:18px;height:18px;margin:-9px;background:radial-gradient(closest-side,#fff,rgba(255,240,190,.9) 30%,transparent);clip-path:polygon(50% 0,58% 42%,100% 50%,58% 58%,50% 100%,42% 58%,0 50%,42% 42%);animation:fgRwTw 1.6s ease-in-out infinite}
@keyframes fgRwTw{0%,100%{transform:scale(.2) rotate(0);opacity:0}50%{transform:scale(1) rotate(45deg);opacity:1}}
#fgRw h2{margin:0 0 22px;font-size:clamp(22px,6vw,30px);line-height:1.15;font-weight:900;letter-spacing:.01em}
#fgRw .msg{min-height:0;margin:-8px 0 18px;font-size:16px;line-height:1.35;color:#ffd98a}
#fgRw .msg:empty{display:none}
#fgRw .b{display:flex;gap:14px}
#fgRw button{flex:1;padding:14px 8px;border:0;border-radius:14px;font:inherit;font-size:clamp(16px,4.4vw,19px);font-weight:900;letter-spacing:.03em;cursor:pointer;white-space:nowrap;transition:transform .1s,filter .15s}
#fgRw button:hover{filter:brightness(1.12)}#fgRw button:active{transform:scale(.96)}
#fgRw .no{background:#5a5e65;color:#e9eaec;box-shadow:inset 0 -3px 0 rgba(0,0,0,.25)}
#fgRw .yes{background:linear-gradient(#ffd45a,#f0a81c);color:#3a2300;box-shadow:inset 0 -3px 0 rgba(120,60,0,.35),0 0 16px rgba(255,190,60,.35)}
#fgRw .yes.reg{background:linear-gradient(#5fdc6a,#2fa53c);color:#06300c;box-shadow:inset 0 -3px 0 rgba(0,60,10,.35),0 0 16px rgba(80,220,100,.35)}
#fgRwReg{position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483001;background:transparent;color-scheme:normal}
#fgRw button:disabled{opacity:.5;pointer-events:none}
#fgRw .shake{animation:fgRwSh .4s}
@keyframes fgRwSh{25%{transform:translateX(-6px)}50%{transform:translateX(5px)}75%{transform:translateX(-3px)}}`;
  function css() { if (document.getElementById('fgRwCss')) return; const s = document.createElement('style'); s.id = 'fgRwCss'; s.textContent = CSS; document.head.appendChild(s); }

  function show(n, game, done) {
    css(); open = true;
    const el = document.createElement('div'); el.id = 'fgRw';
    const sparks = [[8, 30, 0], [88, 22, .5], [18, 78, .9], [82, 70, .3], [50, 4, 1.2], [96, 50, .7]]
      .map(([x, y, d]) => '<i class="sp" style="left:' + x + '%;top:' + y + '%;animation-delay:' + d + 's"></i>').join('');
    el.innerHTML = '<div class="p"><div class="em"><div class="glow"></div><img class="coin" src="' + COIN + '" alt="HARD STEEL COIN" draggable="false">' + sparks + '</div>' +
      '<h2>' + T.got(n) + '</h2><p class="msg"></p><div class="b"><button class="no">' + T.forgot + '</button><button class="yes">' + T.receive + '</button></div></div>';
    document.body.appendChild(el);
    const panel = el.querySelector('.p'), em = el.querySelector('.em'), msg = el.querySelector('.msg'), no = el.querySelector('.no'), yes = el.querySelector('.yes');
    const stop = (e) => { e.stopPropagation(); };     // nothing behind the window gets the keys
    window.addEventListener('keydown', stop, true); window.addEventListener('keyup', stop, true);
    const close = () => {
      unhook(); window.removeEventListener('keydown', stop, true); window.removeEventListener('keyup', stop, true);
      el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: 'forwards' }).onfinish = () => { el.remove(); open = false; if (done) done(); };
    };
    setTimeout(ring, 250);

    no.onclick = () => {                             // FORGOT IT: the coin drops away, nothing paid
      no.disabled = yes.disabled = true;
      em.animate([{ transform: 'translate(-50%,-42%) rotate(0)', opacity: 1 }, { transform: 'translate(-50%,-62%) rotate(-12deg)', opacity: 1, offset: .25 },
        { transform: 'translate(-50%,260%) rotate(40deg)', opacity: 0 }], { duration: 750, easing: 'cubic-bezier(.5,0,.8,.5)', fill: 'forwards' });
      setTimeout(close, 650);
    };
    let frame = null;
    function unframe() { if (frame) { frame.remove(); frame = null; } }
    function signUp() {                              // the site's sign-up form over the game
      if (frame) return;
      frame = document.createElement('iframe'); frame.id = 'fgRwReg'; frame.title = 'Register'; frame.src = REG;
      document.body.appendChild(frame);
    }
    function onStore(e) { if (e.key === USER && registered()) { unframe(); pay(); } }
    function onMsg(e) { if (e.origin === location.origin && e.data && e.data.fg === 'register-closed') { unframe(); if (registered()) pay(); } }
    window.addEventListener('storage', onStore); window.addEventListener('message', onMsg);
    const unhook = () => { window.removeEventListener('storage', onStore); window.removeEventListener('message', onMsg); unframe(); };
    yes.onclick = () => {
      if (yes.classList.contains('reg')) return signUp();
      if (!registered()) {                           // not registered: the note, and RECEIVE becomes REGISTER
        msg.textContent = T.nope; yes.textContent = T.register; yes.classList.add('reg');
        panel.classList.remove('shake'); void panel.offsetWidth; panel.classList.add('shake'); return;
      }
      pay();
    };
    let paid = false;
    function pay() {                                 // RECEIVE (registered): the coin flies up into the account, the server pays
      if (paid) return; paid = true;
      no.disabled = yes.disabled = true; msg.textContent = '';
      em.animate([{ transform: 'translate(-50%,-42%) scale(1)', opacity: 1 }, { transform: 'translate(-50%,-70%) scale(1.08)', opacity: 1, offset: .3 },
        { transform: 'translate(-50%,-260%) scale(.15)', opacity: 0 }], { duration: 1200, easing: 'cubic-bezier(.45,.05,.4,1)', fill: 'forwards' });
      setTimeout(ring, 900);
      wallet().then((f) => f && f.earn ? f.earn(n, game) : null).catch(() => null);
      setTimeout(close, 1500);
    }
  }

  window.FGReward = {
    get open() { return open; },
    begin(game) { new Image().src = COIN; wallet().then((f) => { if (f && f.start) f.start(game).catch(() => {}); }); },
    give(n, game, done) { wallet().then(() => show(n, game, done)); }
  };
})();
