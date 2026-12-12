/* MINE COLLAPSE - sound. Used by game.js as the global `Snd`.
 * Recorded sounds: sfx/<name>_<n>.ogg, listed in js/sfx_list.js, built from the raw recordings by _tools/make_sfx.js
 * (all takes of one sound already have the same loudness; MIX below sets how loud each sound plays in the game).
 * They load after the first tap. Until a sound has loaded, or if the browser cannot decode Ogg, the old synthesised
 * version plays instead, so there is never silence or waiting. Music streams from sfx/mus_<n>.ogg. */
const Snd = (() => {
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ls = {
    get(k, d) { try { const v = localStorage.getItem('mc_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('mc_' + k, JSON.stringify(v)); } catch (e) {} }
  };
  const BASE = 'sfx/', LIST = typeof SFX_LIST !== 'undefined' ? SFX_LIST : {};
  const MOBILE = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  // how loud each recorded one-shot plays (1 = as the file is)
  const MIX = {
    v_jump: 0.4, v_land_hard: 0.5, v_throw: 0.5, v_dash: 0.5, v_hurt: 0.72, v_scared: 0.6, v_relief: 0.5, v_cough: 0.55,
    v_hit_small: 0.55, v_hit_big: 0.9, v_death_buried: 0.9, v_death_choke: 0.8, v_death_lava: 0.9, v_ledge: 0.68, v_fall: 0.85, v_leap: 0.8,
    rumble_far: 0.6, drip: 0.32, pebbles_far: 0.38, creak_far: 0.45, cable_creak: 0.42, heart_slow: 0.9,
    slowmo_in: 0.85, slowmo_out: 0.75, st_revive: 0.6, st_record: 0.6, st_gameover: 0.6, ui_click: 0.42,
    land_roll: 0.6, hit_floor: 0.42, hit_cart: 0.65, stal_crack: 0.6, stal_fall: 0.5, stal_impact: 0.75, stal_shatter: 0.65,
    floor_crack: 0.6, floor_collapse: 0.6, slab_far: 0.55, lava_splash: 0.85, cart_start: 0.55, cart_board: 0.65, cart_crash: 0.7,
    cart_fall: 0.6, boulder_loose: 0.75, boulder_pass: 0.7, leap_in: 1, leap_fly: 0.9, leap_out: 0.95,
    gate_iron_smash: 0.8, gate_wood_smash: 0.7, lock_break: 0.55, gate_swing: 0.5, v_push: 0.5,
  };
  // how much of it goes into the cave reverb
  const WET = { drip: 0.9, creak_far: 0.6, pebbles_far: 0.6, rumble_far: 0.45, cable_creak: 0.35, v_fall: 0.55, heart_slow: 0.1, slowmo_in: 0.3, slowmo_out: 0.15, ui_click: 0.05, st_revive: 0.15, st_record: 0.15, st_gameover: 0.15, slab_far: 0.5, cart_fall: 0.5, floor_collapse: 0.3, stal_crack: 0.35, stal_impact: 0.3, boulder_loose: 0.35, gate_iron_smash: 0.3, gate_swing: 0.3, leap_in: 0.2, leap_fly: 0.1, leap_out: 0.05 };
  // loops at full level
  const LOOPV = { col_near: 1.0, col_far: 0.8, amb_mine: 0.55, wind: 0.42, lantern_hum: 0.6, br_calm: 0.22, br_heavy: 0.42, br_lowair: 0.55,
    lava: 0.7, cart_roll: 0.6, cart_ride: 0.75, boulder_roll: 0.9, floor_break: 0.7, grit: 0.5, cart_sparks: 0.55, col_roll: 0.55 };
  // behind him, on the left: where the collapse is. COL_PAN for the rockslide loops, BEHIND_PAN for the rocks rolling and breaking loose in it
  const COL_PAN = -0.72, BEHIND_PAN = -0.85, BEHIND = ['boulder_loose', 'boulder_pass'];
  // what loads first
  const PRI = ['col_far', 'col_near', 'amb_mine', 'br_calm', 'br_heavy', 'v_jump', 'v_hurt', 'v_dash', 'v_land_hard', 'v_throw', 'v_death_buried', 'ui_click', 'wind', 'drip', 'creak_far', 'rumble_far', 'br_lowair', 'v_scared', 'v_relief'];
  const MENU_TRACK = 3;                       // which sfx/mus_N.ogg plays in the menu; the others take turns during runs

  let envG = null, envV = 0, held = false;   // held: on pause everything stops, the mine and the music (the user, 2026-12-06)   // (the game opens in the menu: no mine sound there, the user 2026-12-06)
  let ac = null, master = null, wet = null, noiseBuf = null, slowF = null, comp = null, meter = null, clearBus = null, musOut = null;
  // pause: the music and the mine go muffled and a bit quieter, as if behind a wall (like SCRAP CORE); the button clicks stay clear
  const MUFF_HZ = 650, OPEN_HZ = 20000, MUFF_V = 0;   // MUFF_V: the game's sound on pause: none (the user, 2026-12-06: pause stops everything; the buttons' own bus, uiBus, does not go through it)
  let pauseF = null, pauseG = null, uiBus = null, muff = false;
  let rumG = null, rumF = null, windG = null, padG = null, padF = null, zipG = null, zipF = null, cartG = null;
  let cartV = 0, beatT = 0, beatN = 0, hbT = 0, breathT = 0.6, dripT = 1.5, creakT = 5, boomT = 9, pebT = 6, scaredT = 0, reliefT = 0, peakDanger = 0, behindT = 2, behindN = 0;
  let muted = ls.get('muted', '0') === '1', vol = parseFloat(ls.get('vol', '0.8'));
  let musVol = parseFloat(ls.get('musVol', '1')), sfxVol = parseFloat(ls.get('sfxVol', '1'));   // the two sliders under the main volume
  if (!(musVol >= 0 && musVol <= 1)) musVol = 1; if (!(sfxVol >= 0 && sfxVol <= 1)) sfxVol = 1;
  let on = false;

  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.2;
      // slow motion: everything goes through a low-pass that closes when time slows down (muffled, heavy, far away)
      slowF = ac.createBiquadFilter(); slowF.type = 'lowpass'; slowF.frequency.value = 20000; slowF.Q.value = 0.9;
      pauseF = ac.createBiquadFilter(); pauseF.type = 'lowpass'; pauseF.Q.value = 0.6; pauseF.frequency.value = muff ? MUFF_HZ : OPEN_HZ;
      pauseG = ac.createGain(); pauseG.gain.value = muff ? MUFF_V : 1;
      uiBus = ac.createGain(); uiBus.connect(comp);
      master = ac.createGain(); master.connect(slowF); slowF.connect(pauseF); pauseF.connect(pauseG); pauseG.connect(comp); comp.connect(ac.destination);
      clearBus = ac.createGain(); clearBus.connect(pauseF);   // past the slow-motion filter: the big-jump sounds stay sharp while the rest goes deep
      musOut = ac.createGain(); musOut.connect(slowF);         // music (and the stings): its own volume, still slowed in the big jump and muffled on pause
      apply();
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      // cave reverb (generated impulse)
      const len = Math.floor(ac.sampleRate * 1.9), imp = ac.createBuffer(2, len, ac.sampleRate);
      for (let c = 0; c < 2; c++) { const ch = imp.getChannelData(c); for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
      const conv = ac.createConvolver(); conv.buffer = imp;
      wet = ac.createGain(); wet.gain.value = 0.55; wet.connect(conv); const wo = ac.createGain(); wo.gain.value = 0.7; conv.connect(wo); wo.connect(master);
      envG = ac.createGain(); envG.gain.value = held ? 0 : envV; envG.connect(master);   // the mine's own sound (loops, rumble, wind, the drone): silent in the menu, fades in on start
      const loopNoise = (f0, q, type) => { const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = ac.createBiquadFilter(); f.type = type || 'lowpass'; f.frequency.value = f0; f.Q.value = q || 0.7; const g = ac.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(envG); s.start(); return { f, g }; };
      const r = loopNoise(120); rumG = r.g; rumF = r.f;
      const w = loopNoise(380, 0.6, 'bandpass'); windG = w.g;
      const z = loopNoise(2200, 3, 'bandpass'); zipG = z.g; zipF = z.f;
      const cw = loopNoise(260, 1.2, 'bandpass'); cartG = cw.g;
      // dark drone pad
      padF = ac.createBiquadFilter(); padF.type = 'lowpass'; padF.frequency.value = 150; padG = ac.createGain(); padG.gain.value = 0;
      [55, 55.9, 82.5].forEach((f, i) => { const o = ac.createOscillator(); o.type = i === 2 ? 'sine' : 'sawtooth'; o.frequency.value = f; const g = ac.createGain(); g.gain.value = i === 2 ? 0.5 : 1; o.connect(g); g.connect(padF); o.start(); });
      padF.connect(padG); padG.connect(envG);
      load();
      if (musMode) music(musMode);
    } catch (e) { ac = null; }
  }
  function apply() { const fx = muted ? 0 : vol * sfxVol; if (master) master.gain.value = fx; if (uiBus) uiBus.gain.value = fx; if (clearBus) clearBus.gain.value = fx; if (musOut) musOut.gain.value = muted ? 0 : vol * musVol; }
  function muffle(v, now) {   // now: at once (the context is about to be suspended, a glide would play out only on return)
    v = !!v; if (v === muff && !now) return; muff = v;
    if (!ac || !pauseF) return;
    const t = ac.currentTime, tc = now ? 0.001 : v ? 0.12 : 0.2;
    pauseF.frequency.cancelScheduledValues(t); pauseF.frequency.setTargetAtTime(v ? MUFF_HZ : OPEN_HZ, t, tc);
    pauseG.gain.cancelScheduledValues(t); pauseG.gain.setTargetAtTime(v ? MUFF_V : 1, t, tc);
  }
  function sendWet(node, amt) { if (!wet || !amt) return; const g = ac.createGain(); g.gain.value = amt; node.connect(g); g.connect(wet); }
  function tone(f0, f1, dur, type, v, delay, w) {
    if (!ac || !on) return;
    const t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v || 0.2, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); sendWet(g, w); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(dur, v, f0, f1, type, delay, w, q) {
    if (!ac || !on) return;
    const t = ac.currentTime + (delay || 0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; s.loop = true; f.type = type || 'lowpass'; f.Q.value = q || 0.8; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + Math.min(0.02, dur / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); sendWet(g, w); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }
  // one breath: inhale (rising) then exhale; `heavy` = gasping
  function breath(k, heavy) {
    const d = heavy ? 0.16 : 0.26;
    noise(d, 0.05 + k * 0.11, 700, 1900, 'bandpass', 0, 0.15, 1.4);
    noise(d * 1.2, 0.04 + k * 0.1, 1500, 600, 'bandpass', d + 0.03, 0.15, 1.4);
    if (heavy) tone(180, 120, 0.12, 'sine', 0.03 * k, d + 0.05);
  }

  /* ---------- recorded sounds ---------- */
  const bufs = {}, lastIdx = {}, loops = {};
  let loading = false, okN = 0, badN = 0;
  const has = (n) => !!(bufs[n] && bufs[n].length);
  function decodeBuf(ab) { return new Promise((res, rej) => { const p = ac.decodeAudioData(ab, res, rej); if (p && p.then) p.then(res, rej); }); }
  // (the user 2026-12-12: everything is loaded before the game starts) the files are fetched while the loading screen shows,
  // before any tap (no sound may be decoded yet then); load() decodes them from here instead of fetching them again
  const pre = {};
  function jobList() {
    const names = Object.keys(LIST).filter((n) => !LIST[n].stream);
    const rank = (n) => { const i = PRI.indexOf(n); return i < 0 ? 99 : i; };
    names.sort((a, b) => rank(a) - rank(b));
    const jobs = [];
    for (const n of names) { const k = MOBILE && !LIST[n].loop ? Math.min(2, LIST[n].n) : LIST[n].n; for (let i = 1; i <= k; i++) jobs.push([n, i]); }
    return jobs;
  }
  function prefetch() {
    if (!window.fetch) return [];
    return jobList().map(([n, i]) => { const u = BASE + n + '_' + i + '.ogg'; return pre[u] = fetch(u).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null); });
  }
  function load() {
    if (loading || !ac || !window.fetch) return; loading = true;
    const jobs = jobList();
    let next = 0;
    const worker = async () => {
      while (next < jobs.length) {
        if (badN >= 3 && okN === 0) return;          // this browser cannot decode them: stay with the synthesised sounds
        const [n, i] = jobs[next++];
        try {
          const u = BASE + n + '_' + i + '.ogg'; let ab = pre[u] ? await pre[u] : null; delete pre[u];
          if (!ab) { const r = await fetch(u); if (!r.ok) { badN++; continue; } ab = await r.arrayBuffer(); }
          const b = await decodeBuf(ab);
          (bufs[n] = bufs[n] || []).push(b); okN++;
          if (LIST[n].loop) startLoop(n);
          if (n === 'boulder_roll') startLoopAs('col_roll', 'boulder_roll', 0.8, BEHIND_PAN);   // also rolling inside the collapse, slower and deeper
        } catch (e) { badN++; }
      }
    };
    for (let w = 0; w < 4; w++) worker();
  }
  function pick(n) {
    const a = bufs[n]; if (!a || !a.length) return null;
    let i = Math.floor(Math.random() * a.length); if (a.length > 1 && i === lastIdx[n]) i = (i + 1) % a.length;
    lastIdx[n] = i; return a[i];
  }
  // o: v (volume), rate, det (random pitch spread), pan, wet, delay, any (play even when the game sounds are off: menus, stings)
  function play(n, o) {
    o = o || {};
    if (!ac || !master || (!on && !o.any)) return null;
    const b = pick(n); if (!b) return null;
    const t = ac.currentTime + (o.delay || 0), s = ac.createBufferSource(); s.buffer = b;
    s.playbackRate.value = (o.rate || 1) * (1 + (Math.random() * 2 - 1) * (o.det == null ? 0.04 : o.det));
    const g = ac.createGain(); g.gain.value = (MIX[n] == null ? 0.5 : MIX[n]) * (o.v == null ? 1 : o.v);
    s.connect(g); let out = g;
    if (o.pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = cl(o.pan, -1, 1); g.connect(p); out = p; }
    if (o.ui && uiBus) { out.connect(uiBus); s.start(t); return s; }   // menu buttons: past the pause muffle, dry
    if (o.mus && musOut) { out.connect(musOut); s.start(t); return s; }   // the stings follow the music volume
    s._g = g;
    if (o.clear && clearBus) { out.connect(clearBus); sendWet(out, WET[n] || 0); s.start(t, o.offset || 0); return s; }
    out.connect(master);
    sendWet(out, o.wet != null ? o.wet : WET[n] != null ? WET[n] : n.startsWith('v_') ? 0.12 : 0.2);
    s.start(t);
    return s;
  }
  // the miner has one voice: a new line waits until the last one is nearly over, unless it is forced (deaths, the big jump)
  let voiceSrc = null, voiceEnd = 0;
  function voice(n, o) {
    o = o || {};
    if (!ac || (!on && !o.any) || !has(n)) return false;
    if (o.p != null && Math.random() > o.p) return false;
    const now = ac.currentTime;
    if (now < voiceEnd && !o.force) return false;
    if (voiceSrc && o.force) { try { voiceSrc.stop(); } catch (e) {} }
    const s = play(n, { ...o, det: 0.025 }); if (!s) return false;
    voiceSrc = s; voiceEnd = now + (s.buffer.duration / s.playbackRate.value) * 0.85;
    // he cannot pant and grunt at once: the breathing stops dead under the voice line and comes back after it (the user asked)
    breathOff = now + (o.delay || 0) + s.buffer.duration / s.playbackRate.value + BREATH_BACK;
    for (const b of BREATHS) { const L = loops[b]; if (!L) continue; L.g.gain.cancelScheduledValues(now); L.g.gain.setTargetAtTime(0, now + (o.delay || 0), 0.012); L.cur = 0; }
    return true;
  }
  const BREATHS = ['br_heavy', 'br_lowair', 'br_calm'], BREATH_BACK = 0.12;   // s of silence after the line before he breathes again
  let breathOff = 0;
  function startLoop(n) {
    if (loops[n] || !has(n)) return;
    const s = ac.createBufferSource(); s.buffer = bufs[n][0]; s.loop = true;
    const g = ac.createGain(); g.gain.value = 0; s.connect(g);
    let p = null; if (ac.createStereoPanner) { p = ac.createStereoPanner(); g.connect(p); p.connect(envG); } else g.connect(envG);
    if (n === 'col_near' || n === 'col_far') sendWet(g, 0.25);
    s.start(0, Math.random() * s.buffer.duration);
    loops[n] = { g, p, cur: -1 };
    if (n === 'col_near' || n === 'col_far') { if (p) p.pan.value = n === 'col_near' ? COL_PAN : COL_PAN * 0.75; }   // the collapse is behind him, on the left
    if (!on) idleLoops();
  }
  // a second loop made from another sound's recording (own name, rate and place in the stereo picture)
  function startLoopAs(key, n, rate, pan) {
    if (loops[key] || !has(n)) return;
    const s = ac.createBufferSource(); s.buffer = bufs[n][0]; s.loop = true; s.playbackRate.value = rate;
    const g = ac.createGain(); g.gain.value = 0; s.connect(g);
    let p = null; if (ac.createStereoPanner) { p = ac.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(envG); sendWet(p, 0.3); } else g.connect(envG);
    s.start(0, Math.random() * s.buffer.duration);
    loops[key] = { g, p, cur: -1 };
    if (!on) idleLoops();
  }
  function loopTo(n, v, tc) {
    const L = loops[n]; if (!L) return;
    v = cl(v, 0, 1); if (Math.abs(L.cur - v) < 0.004) return;
    L.cur = v; L.g.gain.setTargetAtTime(v * (LOOPV[n] || 1), ac.currentTime, tc || 0.15);
  }
  let idleK = 1;   // how loud the mine is while nobody plays: full in the menu, lower on pause and game over (the user asked)
  function envRamp(sec) {
    if (!envG) return; const v = held ? 0 : envV;
    const g = envG.gain, t = ac.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + (sec || 0.01));
  }
  function idleLoops() {   // menus, pause, game over: only the mine itself breathes
    for (const n in loops) loopTo(n, (n === 'amb_mine' ? 0.75 : n === 'wind' ? 0.6 : 0) * idleK, 0.4);
  }

  // big-jump sounds (they play past the slow-motion filter); stopped with a short fade on touchdown, death or a restart
  const LEAP_FLY_AT = 0.45;   // s after the takeoff boom: the flight sound swells in as the boom dies away
  let leapSrc = [], riser = null;
  function leapStop(fade) {
    if (ac) { const t = ac.currentTime; for (const s of leapSrc) { try { if (s._g) { s._g.gain.cancelScheduledValues(t); s._g.gain.setTargetAtTime(0, t, fade || 0.04); } s.stop(t + (fade || 0.04) * 6); } catch (e) {} } }
    leapSrc = []; riser = null;
  }

  /* ---------- music (streamed) ---------- */
  const MUS_N = LIST.mus ? LIST.mus.n : 0;
  const MUS_BASE = 0.6;   // music level under the volume sliders (it swells a little more as the collapse closes in)
  let musMode = null, musCur = null, musBus = null, runLast = 0;   // no music in the menu (the user): it starts with a run, or while the settings are open
  let duckK = 1;   // the music pushed right down for a moment (the scream down the big loop)
  function duck(v) { duckK = v ? 0.08 : 1; if (musBus && ac) musBus.gain.setTargetAtTime(MUS_BASE * duckK, ac.currentTime, v ? 0.12 : 0.6); }
  function voiceCut(fade) {   // the voice line stops now, with a quick fade (no click)
    if (!ac || !voiceSrc) return;
    const s = voiceSrc, t = ac.currentTime, f = fade || 0.06; voiceSrc = null; voiceEnd = 0;
    try { if (s._g) { s._g.gain.cancelScheduledValues(t); s._g.gain.setTargetAtTime(0, t, f / 3); } s.stop(t + f + 0.02); } catch (e) {}
  }
  function musicOn() { return !!(musCur && !musCur.el.paused && musCur.el.readyState > 2); }
  function musTrack(mode) {
    if (mode === 'menu' || MUS_N < 2) return Math.min(MENU_TRACK, MUS_N);
    const pool = []; for (let i = 1; i <= MUS_N; i++) if (i !== MENU_TRACK && i !== runLast) pool.push(i);
    if (!pool.length) for (let i = 1; i <= MUS_N; i++) if (i !== MENU_TRACK) pool.push(i);
    runLast = pool[Math.floor(Math.random() * pool.length)]; return runLast;
  }
  function music(mode) {
    musMode = mode;
    if (!ac || !MUS_N) return;
    if (musCur && musCur.mode === mode && mode) return;
    if (musCur) {   // fade the old track out
      const old = musCur; musCur = null;
      old.g.gain.setTargetAtTime(0, ac.currentTime, 0.5);
      setTimeout(() => { try { old.el.pause(); old.node.disconnect(); old.el.removeAttribute('src'); old.el.load(); } catch (e) {} }, 2600);
    }
    if (!mode) return;
    if (!musBus) { musBus = ac.createGain(); musBus.gain.value = MUS_BASE; musBus.connect(musOut || master); }
    try {
      const el = new Audio(); el.preload = 'auto'; el.loop = mode === 'menu'; el.src = BASE + 'mus_' + musTrack(mode) + '.ogg';
      const node = ac.createMediaElementSource(el), g = ac.createGain(); g.gain.value = 0; node.connect(g); g.connect(musBus);
      const me = { el, node, g, mode }; musCur = me;
      el.addEventListener('ended', () => { if (musCur === me && musMode === 'run') { musCur = null; music('run'); } });
      const p = el.play(); if (p && p.catch) p.catch(() => {});
      g.gain.setTargetAtTime(1, ac.currentTime + 0.3, mode === 'menu' ? 1.2 : 0.6);
    } catch (e) {}
  }

  return {
    init, apply, has, prefetch,
    get muted() { return muted; }, set muted(v) { muted = v; ls.set('muted', v ? '1' : '0'); apply(); },
    get vol() { return vol; }, set vol(v) { vol = v; ls.set('vol', String(v)); apply(); },
    get musVol() { return musVol; }, set musVol(v) { musVol = v; ls.set('musVol', String(v)); apply(); },
    get sfxVol() { return sfxVol; }, set sfxVol(v) { sfxVol = v; ls.set('sfxVol', String(v)); apply(); },
    env(v, sec) { envV = v; envRamp(sec); },         // the mine's sound up or down: 0 in the menu, 1 in play (a fade over sec)
    hold(v) {                                        // pause: the mine fades out and the music stops; back: both go on where they were
      if (v === held) return; held = v; envRamp(v ? 0.25 : 0.5);
      if (musCur) { if (v) musCur.el.pause(); else if (musCur.el.paused) { const p = musCur.el.play(); if (p && p.catch) p.catch(() => {}); } }
    },
    setOn(v, k) { on = v; idleK = k == null ? 1 : k; if (!v && ac) { [rumG, windG, padG, zipG, cartG].forEach((g) => { if (g) g.gain.value = 0; }); idleLoops(); } },
    suspend() { if (ac) ac.suspend(); if (musCur) musCur.el.pause(); },
    resume() { if (ac) ac.resume(); if (musCur && musCur.el.paused && !held) { const p = musCur.el.play(); if (p && p.catch) p.catch(() => {}); } },
    voice, music,
    // test helper: what has loaded, loop levels, music state, output level (peak/rms in dBFS over the last 50 ms)
    debug() {
      if (!ac) return null;
      if (!meter) { meter = ac.createAnalyser(); meter.fftSize = 2048; comp.connect(meter); }
      const d = new Float32Array(meter.fftSize); meter.getFloatTimeDomainData(d); let pk = 0, e = 0; for (const v of d) { pk = Math.max(pk, Math.abs(v)); e += v * v; }
      const lv = {}, pan = {}; for (const n in loops) { lv[n] = +loops[n].g.gain.value.toFixed(3); if (loops[n].p) pan[n] = +loops[n].p.pan.value.toFixed(2); }
      return { ctx: ac.state, gains: { fx: master && +master.gain.value.toFixed(3), mus: musOut && +musOut.gain.value.toFixed(3), bus: musBus && +musBus.gain.value.toFixed(3), comp: comp && +(comp.reduction.value !== undefined ? comp.reduction.value : comp.reduction).toFixed(1) }, ok: okN, bad: badN, sounds: Object.keys(bufs).length, loops: lv, pan, behind: behindN, music: musCur ? { src: musCur.el.src.split("/").pop(), t: +musCur.el.currentTime.toFixed(1), paused: musCur.el.paused, ready: musCur.el.readyState, bus: musBus && +musBus.gain.value.toFixed(2) } : null, peak: +(20 * Math.log10(pk + 1e-9)).toFixed(1), rms: +(10 * Math.log10(e / d.length + 1e-12)).toFixed(1), voiceBusy: ac.currentTime < voiceEnd, muff, pauseHz: pauseF ? Math.round(pauseF.frequency.value) : null, pauseV: pauseG ? +pauseG.gain.value.toFixed(2) : null };
    },
    sfx(n, o) { return !!play(n, o); },
    sting(n) { if (!play(n, { any: true, det: 0, mus: true })) { if (n === 'st_gameover') tone(110, 55, 1.4, 'sine', 0.2); } },
    ui() { if (!play('ui_click', { any: true, ui: true, det: 0.03 })) tone(520, 780, 0.09, 'square', 0.08); },
    // the pointer comes onto a stone button in the menu: a small knock of stone (the user's own ui_hover when it exists)
    uiHover() { const own = has('ui_hover'); play(own ? 'ui_hover' : 'stal_impact', { any: true, ui: true, v: own ? 1 : 0.3, rate: own ? 1 : 1.6, det: 0.06 }); },
    muffle, duck, voiceCut,
    // big jump: k 0 = normal .. 1 = deepest slow motion
    setSlow(k) { if (slowF) slowF.frequency.setTargetAtTime(20000 * Math.pow(0.03, cl(k, 0, 1)), ac.currentTime, 0.04); },
    // the same at once, no glide (into the water: the world goes deaf in one instant, the user 2026-12-08)
    slowNow(k) { if (slowF) { const f = slowF.frequency; f.cancelScheduledValues(ac.currentTime); f.setValueAtTime(20000 * Math.pow(0.03, cl(k, 0, 1)), ac.currentTime); } },
    // takeoff: the boom at once, the flight sound swelling in under it; leapRiser starts the rush so that it ends on touchdown
    leap(perfect) {
      voice('v_leap', { force: true });
      leapStop(0.02);
      const a = play('leap_in', { det: 0, clear: true }), b = a && play('leap_fly', { det: 0, clear: true, delay: LEAP_FLY_AT });
      if (a) leapSrc.push(a); if (b) leapSrc.push(b);
      if (!a && !play('slowmo_in', { det: 0 })) { tone(70, 30, 1.6, 'sine', 0.4, 0, 0.7); noise(1.2, 0.22, 500, 60, 'lowpass', 0, 0.8); }
      if (perfect) { tone(660, 660, 0.9, 'sine', 0.05, 0.05, 0.9); tone(990, 990, 1.0, 'sine', 0.04, 0.12, 0.9); }
    },
    leapFast() { if (riser || has('leap_out')) return; if (!play('slowmo_out', { det: 0 })) noise(0.4, 0.2, 250, 2600, 'bandpass', 0, 0.3, 1.2); },
    // left: real seconds until the feet touch the floor. Starts the rush once that is no more than its length, cut so that it ends there
    leapRiser(left) {
      if (riser || !ac || !on || !has('leap_out')) return;
      const b = bufs.leap_out[0], d = b.duration; if (left > d) return;
      riser = play('leap_out', { det: 0, rate: 1, clear: true, offset: Math.max(0, d - Math.max(0.05, left)) });
      if (!riser) return; leapSrc.push(riser);
      const t = ac.currentTime;   // the flight sound gives way to it
      for (const s of leapSrc) if (s !== riser && s._g) { s._g.gain.cancelScheduledValues(t); s._g.gain.setTargetAtTime(0, t, Math.max(0.08, left * 0.6)); }
    },
    leapStop,
    roll() { if (play('land_roll')) return; noise(0.4, 0.24, 1200, 180, 'lowpass', 0, 0.35); tone(120, 60, 0.18, 'sine', 0.16); noise(0.25, 0.12, 2400, 900, 'bandpass', 0.18, 0.3, 2); },
    heart() { if (!play('heart_slow', { det: 0.02 })) { tone(62, 34, 0.22, 'sine', 0.42); tone(54, 30, 0.26, 'sine', 0.32, 0.2); } },   // slow-motion heartbeat
    slam() { noise(0.5, 0.45, 900, 50, 'lowpass', 0, 0.6); tone(70, 30, 0.35, 'sine', 0.35); },
    jump() {
      if (has('v_jump')) { noise(0.08, 0.07, 900, 300, 'bandpass'); return; }   // push-off scuff only: no voice when he jumps (the user's rule)
      tone(240, 480, 0.13, 'triangle', 0.13); noise(0.08, 0.06, 900, 300, 'bandpass');
    },
    land(hard) { noise(0.09, hard ? 0.18 : 0.1, 700, 120, 'lowpass', 0, 0.3); if (hard) tone(90, 45, 0.12, 'sine', 0.15); },   // no voice on landing
    step(vol, puddle) {
      if (puddle) { noise(0.14, 0.13 * vol, 1600, 500, 'bandpass', 0, 0.4); return; }
      noise(0.05, 0.07 * vol, 2600 + Math.random() * 700, 1400, 'bandpass', 0, 0.25, 2); tone(330 + Math.random() * 60, 200, 0.05, 'triangle', 0.025 * vol);
    },
    dash() { noise(0.4, 0.1, 350, 3200, 'bandpass'); },   // a rush of air, no voice: dashing is running, not an event
    coin(n) { const f = 880 * Math.pow(1.0595, Math.min(n, 12)); tone(f, f * 1.5, 0.12, 'square', 0.06, 0, 0.3); tone(f * 2, f * 2, 0.1, 'sine', 0.045, 0.05, 0.3); },
    gem() { tone(1318, 1318, 0.14, 'triangle', 0.12, 0, 0.4); tone(1760, 1760, 0.2, 'triangle', 0.12, 0.08, 0.4); tone(2349, 2349, 0.3, 'triangle', 0.1, 0.16, 0.5); },
    tank() { noise(0.5, 0.2, 5000, 1800, 'highpass', 0, 0.3); tone(330, 440, 0.2, 'triangle', 0.1, 0.05); tone(495, 660, 0.25, 'triangle', 0.1, 0.15); },
    smash(kind) {   // what broke: a cart and a stalactite have their own recordings
      if (kind === 'cart' && play('hit_cart')) return;
      if (kind === 'stal' && play('stal_shatter')) return;
      noise(0.3, 0.32, 2800, 180, 'lowpass', 0, 0.35); tone(140, 50, 0.22, 'square', 0.15);
    },
    hit() { noise(0.5, 0.45, 1500, 70, 'lowpass', 0, 0.5); tone(110, 36, 0.4, 'sawtooth', 0.28, 0, 0.4); },
    // his reaction to a hit: a short grunt for a rock or a crate, a loud shout for a cart, the boulder, a falling spike or a crash.
    // v_hit_small / v_hit_big when they are recorded; until then v_hurt, quieter and higher or louder and lower
    hurtVoice(big) {
      if (big) { if (!voice('v_hit_big', { force: true })) voice('v_hurt', { force: true, v: 1.3, rate: 0.92 }); }
      else if (!voice('v_hit_small', { force: true })) voice('v_hurt', { force: true, v: 0.55, rate: 1.05 });
    },
    bank() { [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.22, 'triangle', 0.13, i * 0.07, 0.4)); noise(0.3, 0.05, 6000, 3000, 'highpass', 0.2); },
    // the crystal hall: a crystal rings when he lands on it, one note higher with every crystal up the row (a little tune all the way up);
    // missed, a dull clink. 'crystal_ring' (his recording, when he makes one) is played at the note's pitch; until then glass-like tones
    crystal(k, ok) {
      const semi = [0, 3, 5, 7, 10, 12, 15, 17][Math.min(7, k)], r = Math.pow(2, semi / 12);
      if (play('crystal_ring', { rate: ok ? r : r * 0.75, det: 0, v: ok ? 1 : 0.5, wet: 0.6 })) return;
      const f = 784 * r;
      if (!ok) { tone(f * 0.5, f * 0.47, 0.35, 'triangle', 0.07, 0, 0.5); noise(0.06, 0.08, 5000, 2500, 'highpass'); return; }
      tone(f, f, 1.6, 'sine', 0.12, 0, 0.9); tone(f * 2.76, f * 2.76, 0.7, 'sine', 0.035, 0.004, 0.9); tone(f * 5.4, f * 5.4, 0.3, 'sine', 0.018, 0.008, 0.9);
      noise(0.05, 0.07, 9000, 6000, 'highpass');
    },
    shatter() {   // a crystal bursting behind him (his 'crystal_shatter' when he makes one)
      if (play('crystal_shatter', { det: 0.06 })) return;
      noise(0.6, 0.22, 7000, 2500, 'highpass', 0, 0.6);
      for (let i = 0; i < 7; i++) { const f = 1800 + Math.random() * 3200; tone(f, f * 0.98, 0.25 + Math.random() * 0.3, 'sine', 0.025, i * 0.035 + Math.random() * 0.03, 0.7); }
    },
    hall() { if (play('crystal_hall', { det: 0 })) return; [523, 784, 1047, 1568].forEach((f, i) => tone(f, f, 2.4, 'sine', 0.035, i * 0.18, 1)); },   // into the crystal hall: a soft shimmer
    full() { tone(200, 150, 0.15, 'square', 0.08); },
    near() { tone(900, 1700, 0.12, 'sawtooth', 0.06, 0, 0.2); },
    warn() { tone(90, 38, 1.2, 'sawtooth', 0.26, 0, 0.5); tone(180, 66, 1, 'square', 0.08); noise(1.2, 0.28, 320, 55, 'lowpass', 0, 0.6); play('rumble_far', { v: 1.3, rate: 0.85, det: 0 }); },
    // into the lava: a deep heavy plunge, then a long hiss of burning, settling into a low roar (code stand-in until a recorded one)
    burn() { noise(0.9, 0.55, 900, 40, 'lowpass', 0, 0.8); tone(52, 26, 1.2, 'sine', 0.45, 0, 0.5); noise(2.6, 0.26, 5200, 2400, 'highpass', 0.05, 0.5, 0.6); noise(2.2, 0.14, 2600, 900, 'bandpass', 0.15, 0.5, 0.9); noise(3.2, 0.22, 260, 60, 'lowpass', 0.25, 0.7); },
    thud() { noise(0.22, 0.3, 800, 55, 'lowpass', 0, 0.6); tone(78, 32, 0.25, 'sine', 0.3, 0, 0.3); },
    crack() { noise(0.18, 0.2, 4200, 900, 'bandpass', 0, 0.3, 2); noise(0.12, 0.16, 3200, 600, 'bandpass', 0.09, 0.3, 2); noise(0.1, 0.12, 5200, 1200, 'bandpass', 0.2, 0.3, 2); },
    crumble() { noise(0.6, 0.25, 1500, 120, 'lowpass', 0, 0.6); this.crack(); play('pebbles_far', { v: 1.4, rate: 1.1, wet: 0.3 }); },
    crash() { noise(1.8, 0.7, 2200, 35, 'lowpass', 0, 0.9); tone(70, 24, 1.5, 'sawtooth', 0.4, 0, 0.6); tone(46, 22, 1.8, 'sine', 0.35); },
    revive() { this.sting('st_revive'); if (!has('st_revive')) [392, 523, 659, 784].forEach((f, i) => tone(f, f, 0.18, 'triangle', 0.12, i * 0.06, 0.4)); },
    cough() { if (voice('v_cough')) return; if (has('v_cough')) return; for (let i = 0; i < 3; i++) { noise(0.12, 0.2, 900, 300, 'bandpass', i * 0.17, 0.3); tone(200, 120, 0.1, 'sawtooth', 0.05, i * 0.17); } },
    grab() { noise(0.14, 0.18, 4200, 1800, 'bandpass', 0, 0.3, 3); tone(1200, 900, 0.16, 'triangle', 0.06, 0, 0.3); play('cable_creak', { v: 0.8, rate: 1.1 }); },
    zipOn(v) { if (zipG) { zipG.gain.value = v ? 0.1 : 0; } },
    zipPitch(k) { if (zipF) zipF.frequency.value = 1800 + k * 1500; },
    cart(v) { cartV = on ? clamp01(v) : 0; if (cartG) cartG.gain.value = loops.cart_roll ? 0 : cartV * 0.22; if (!on) { loopTo('cart_roll', 0); loopTo('cart_ride', 0); } },
    drip() { if (play('drip', { v: 0.6 + Math.random() * 0.6, det: 0.12, pan: Math.random() * 1.4 - 0.4 })) return; const f = 1500 + Math.random() * 1400; tone(f, f * 0.45, 0.13, 'sine', 0.04 + Math.random() * 0.03, 0, 1); },
    creak() { if (play('creak_far', { v: 0.7 + Math.random() * 0.5, det: 0.08, pan: Math.random() * 1.6 - 0.8 })) return; const f = 70 + Math.random() * 60; tone(f, f * (1.3 + Math.random() * 0.6), 0.9, 'sawtooth', 0.025, 0, 0.9); noise(0.8, 0.03, 500, 900, 'bandpass', 0, 0.8, 5); },
    boom() { if (play('rumble_far', { det: 0.06, pan: -0.3 })) return; noise(1.4, 0.22, 200, 40, 'lowpass', 0, 0.9); tone(50, 28, 1.2, 'sine', 0.2, 0, 0.5); },
    // continuous layer. s = {danger, speed01, surge, air, stam, grounded, dashing, t, lamp, lampPan}
    tick(dt, s) {
      if (!ac || !on) return;
      const danger = s.danger, recCol = !!(loops.col_near || loops.col_far), mus = musicOn();
      // the collapse: two recorded rockslides (far, then right behind), with the synthesised rumble kept underneath as sub-bass
      rumG.gain.value = cl(0.05 + danger * 0.6 + (s.surge ? 0.28 : 0), 0, 0.95) * (recCol ? 0.35 : 1);
      rumF.frequency.value = 80 + danger * 240 + (s.surge ? 130 : 0);
      if (recCol) {
        const near = cl(Math.pow(cl((danger - 0.2) / 0.65, 0, 1), 1.3) + (s.surge ? 0.35 : 0), 0, 1);
        loopTo('col_near', near, 0.25);
        loopTo('col_far', cl(0.4 + danger * 0.5 + (s.surge ? 0.2 : 0), 0, 1) * (1 - 0.45 * near), 0.25);
      }
      // rocks rolling and breaking loose inside the collapse, from the left: a rolling bed that grows as it closes in, and single
      // rocks (the boulder recordings, never the same take twice in a row) at changing gaps, places and pitches. Quieter while the
      // real boulder is out, so it is not doubled.
      const bq = 1 - 0.6 * (s.boulder || 0);
      loopTo('col_roll', cl(0.35 + danger * 0.65 + (s.surge ? 0.25 : 0), 0, 1) * bq, 0.3);
      behindT -= dt;
      if (behindT <= 0) {
        behindT = (3.4 - 2.6 * danger) * (0.6 + Math.random() * 0.8) * (s.surge ? 0.55 : 1);
        const n = BEHIND[(Math.random() * BEHIND.length) | 0]; behindN++;
        play(n, { v: (0.22 + 0.55 * danger + (s.surge ? 0.15 : 0)) * bq, pan: BEHIND_PAN + (Math.random() - 0.5) * 0.25, rate: 0.82 + Math.random() * 0.28, det: 0, wet: 0.35 });
      }
      windG.gain.value = loops.wind ? 0 : 0.04 + 0.025 * Math.sin(s.t * 0.37) + 0.02 * Math.sin(s.t * 0.9);
      loopTo('wind', 0.65 + 0.35 * Math.sin(s.t * 0.23), 0.5);
      loopTo('amb_mine', 1 - danger * 0.45, 0.5);
      loopTo('lantern_hum', (s.lamp || 0) * (s.lamp || 0), 0.1);
      // things that sound while they are near: lava pits, rolling carts, the boulder, a floor breaking up, sand trickling from the roof
      const pan = (n, p) => { if (loops[n] && loops[n].p) loops[n].p.pan.setTargetAtTime(cl(p || 0, -0.9, 0.9), ac.currentTime, 0.1); };
      loopTo('lava', s.lava || 0, 0.2); pan('lava', s.lavaPan);
      loopTo('cart_ride', s.ride ? 1 : 0, 0.12);
      loopTo('cart_sparks', (s.sparks || 0) * (s.sparks || 0), 0.1);   // only above the cart's own speed: loudest when fast enough for an iron gate
      loopTo('cart_roll', cartV * (s.ride ? 0.35 : 1), 0.12);
      loopTo('boulder_roll', s.boulder || 0, 0.08); pan('boulder_roll', s.boulderPan);
      loopTo('floor_break', s.crumble || 0, 0.15);
      loopTo('grit', s.rain ? 1 : 0.0, 0.4);
      if (loops.lantern_hum && loops.lantern_hum.p) loops.lantern_hum.p.pan.setTargetAtTime(cl(s.lampPan || 0, -0.9, 0.9), ac.currentTime, 0.1);
      padG.gain.value = (0.05 + 0.07 * danger + (s.surge ? 0.05 : 0)) * (mus ? 0.35 : 1);
      padF.frequency.value = 130 + danger * 260 + 40 * Math.sin(s.t * 0.5);
      if (musBus) musBus.gain.setTargetAtTime((MUS_BASE + danger * MUS_BASE * 0.45) * duckK, ac.currentTime, duckK < 1 ? 0.12 : 0.5);
      // pulse (only when no music is playing: it would fight the music's own beat)
      const bpm = 104 + s.speed01 * 34 + danger * 40;
      beatT -= dt;
      if (beatT <= 0) {
        beatT += 60 / bpm / 2;
        const n = beatN++ % 8;
        if (!mus) {
          if (n % 2 === 0) tone(60, 36, 0.22, 'sine', 0.26 + danger * 0.14);
          if (n === 3 || n === 7) noise(0.04, 0.035 + danger * 0.05, 7000, 5000, 'highpass');
          if (danger > 0.35 && (n === 1 || n === 5)) tone(46, 38, 0.12, 'sine', 0.18 * danger);
        }
      }
      hbT -= dt;
      if (danger > 0.6 && hbT <= 0) { hbT = 0.62 - danger * 0.28; tone(68, 38, 0.12, 'sine', 0.34); tone(58, 34, 0.14, 'sine', 0.28, 0.14); }
      // breathing: calm when fresh, panting when tired, wheezing when low on air, coughing with none
      const low = s.air < 35, tired = s.stam < 30 || s.dashing;
      if (loops.br_calm || loops.br_heavy || loops.br_lowair) {
        const none = s.air <= 0;
        const held = ac.currentTime < breathOff ? 0 : 1;   // 0 while a voice line plays
        loopTo('br_lowair', (!none && low ? 1 : 0) * held, held ? 0.3 : 0.012);
        loopTo('br_heavy', (!none && !low ? cl(0.62 + 0.38 * Math.max(tired ? 1 : 0, danger), 0, 1) : 0) * held, held ? 0.3 : 0.012);
        loopTo('br_calm', 0, 0.4);   // not used while running: he pants
        if (none) { breathT -= dt; if (breathT <= 0) { breathT = 1.1 + Math.random() * 0.5; this.cough(); } }
      } else {
        breathT -= dt;
        if (breathT <= 0) {
          if (s.air <= 0) { breathT = 1.1; this.cough(); }
          else { breathT = low ? 0.5 + s.air * 0.006 : tired ? 0.75 : 1.5; breath(low ? 1 : tired ? 0.6 : 0.2, low || tired); }
        }
      }
      // a few words when the collapse almost gets him and when he gets away
      scaredT -= dt; reliefT -= dt; peakDanger = Math.max(peakDanger * Math.pow(0.5, dt / 6), danger);
      // (no scared or relieved lines any more: while he runs only his breathing is heard, the user's rule)
      // cave ambience
      dripT -= dt; if (dripT <= 0) { dripT = 0.9 + Math.random() * 3.2; this.drip(); }
      creakT -= dt; if (creakT <= 0) { creakT = 5 + Math.random() * 8; this.creak(); }
      boomT -= dt; if (boomT <= 0) { boomT = 8 + Math.random() * 12 - danger * 5; this.boom(); }
      pebT -= dt; if (pebT <= 0) { pebT = 6 + Math.random() * 10; play('pebbles_far', { v: 0.5 + Math.random() * 0.5, det: 0.1, pan: Math.random() * 1.6 - 0.8 }); }
    }
  };
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
})();
