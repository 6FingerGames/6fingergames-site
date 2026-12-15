'use strict';
/* OLDIES vs ALIEN (6 Finger Games). Idea and all art: Davit. Mechanics and code: Claude. Read DESIGN.md first.
   His art (art/): sky, sun, clouds, the 4 parallax layers, farm props, the cow in parts, the alien saucer + its iris,
   grandpa in parts, grandma in parts, grandma's items, the muzzle flash. Sounds: his recordings and generated effects. */

/* the site lock (js/lock.js): anywhere but 6fingergames.com the page shows the site's link and the game stops here */
if (!Lock.ok()) { Lock.block(); throw new Error('OLDIES vs ALIEN runs only on 6fingergames.com'); }

const W = 1280, H = 720, GY = 640;            // logical screen; GY = ground line
const WW = 1920;                              // the farm is wider than the screen: the camera follows the saucer
const ZOOM = .75;                             // the world is drawn this much smaller, so the screen shows almost all of
const VW = W / ZOOM;                          //   his panorama (art/...panorama referance.png); VW = world width seen at once
const CAM_Y = GY - 655 / ZOOM;                // camera height: the ground line sits at screen y 655

/* ============================ TUNING (all numbers in one place) ============================ */
const TUNE = {
  hp: 5,                                      // saucer health (hits it can take in one run)
  acc: 2800, maxSpd: 470, drag: 5,            // saucer flying (user 2026-12-14: a bit faster, was 2400 / 400)
  minX: 80, maxX: WW - 80, minY: -100, maxY: 360, // where the saucer may fly (low enough to hang an oldie on the barn nail)
  beamRange: 440,                             // how far down the beam reaches
  beamOffHit: 1.0, invHit: 1.3,               // after a hit: beam dead for, saucer safe for (s)
  liftHuman: 260, ropeHuman: 130,             // how fast oldies are pulled up, how far below they hang
  liftCow: 62,                                // how fast the cow is pulled up into the saucer (px/s)
  heavy: { cow: .5, grandpa: .3, grandma: .28 }, // part of the saucer's speed lost while carrying
  pull: { cow: .22, grandpa: .14, grandma: .12 }, // how much a swinging load tugs the saucer sideways
  g: 1500,                                    // gravity for falling bodies
  trap: { well: 11, barrel: 8, nail: 9, hay: 6, chimney: 10 }, // seconds each trap holds grandpa / grandma
  dazed: 1.4, dazeSpeed: 430,                 // dropped hard on the ground: dazed this long
  gpSpeed: 75, gmSpeed: 90,                   // walking speed: grandpa, grandma
  aim: .7, shotGap: .85, reload: 2.6,         // grandpa: aiming time, between his 2 shots, reloading
  pelletSpd: 760, pellets: 4, spread: .07, shootRange: 340,
  throwCool: 2.1, windup: .55, itemG: 900, throwMin: 90, throwMax: 560, // grandma
  harder: .1,                                 // every stolen cow makes the oldies this much faster
  roundWait: 1.3,                             // after a stolen cow: this long, then the round menu
  cowGap: 260,                                // a new round's cow stands at least this far from the last spot
  contFromCows: 1                             // continue (ad) offered once this many cows were stolen
};
const COWS_NEEDED = OldiesReward.COWS;        // decided in reward.js

/* body sizes: the joints his grandpa and grandma pictures are built around */
const LEG = 60, SHOULDER = 54;
const COW_S = .158;                            // his cow pictures -> game size: its back reaches a person's shoulders (LEG+SHOULDER)
const COWY = 76.6;                             // cow centre (where the beam holds it) above the hooves: (745 - COW_O.y) * COW_S
/* farm layout. Picture numbers (rim, base...) are pixels measured on his pictures; s = scale in the game */
/* well and barrel: his side-view pictures (2026-12-15). top = middle of the hole (well row 329, barrel row 15), the base
   (well row 440, barrel row 225) stands on the ground line; catch = where a falling oldie (his hip) drops in */
const WELL = (() => { const s = .62, top = GY - (440 - 329) * s; return { x: 640, s, top, w: 150 * s, catch: Math.min(top - 10, GY - 40) }; })();
const BARREL = (() => { const s = .55; return { x: 840, s, top: GY - (225 - 15) * s, w: 120 * s }; })();
const HAY = (() => { const s = .51; return { x: 1010, s, rx: 188 * s, ry: (396 - 95) * s }; })();
const BARN = (() => { const s = .95, x = 1320, base = 587; return { x, s, base, door: x + 255 * s }; })();   // user: first the house's base line (613), then 2026-12-15 twice ~10 screen px higher (600, 587) so the tractor stands on the grass
const NAIL = { x: BARN.x + 410 * BARN.s, y: BARN.base - (488 - 305) * BARN.s };   // the nail on the barn wall
/* the house chimney (user 2026-12-14): a trap like the barrel, head first, legs out. Measured on his house picture
   (drawn 1:1, left x 10, its bottom row 405 on y 613): the cap is x 345..422, its top edge peaks at row 19 (x 385) and
   falls to row 27 at both ends. The house is in the deep layer, so on the play line the chimney moves a little with
   the camera: deepOff() gives that shift. */
const CHIM = (() => { const X = (x) => 10 + x, Y = (y) => 613 - 405 + y;
  return { x: X(385), top: Y(19), half: 26,
    edge: [[345, 27], [351, 24], [361, 22], [372, 20], [385, 19], [398, 20], [409, 22], [419, 24], [422, 27]].map(([x, y]) => [X(x), Y(y)]) }; })();
function deepOff() { return { x: CAM.x * (1 - DEEP), y: -CAM.r * (1 - fv(DEEP)) / ZOOM }; }
function chimPos(e) { const o = deepOff(); e.x = CHIM.x + o.x; e.y = CHIM.top + o.y + 28; }   // hip deep enough that her dress is inside
const FIELD = [560, 1300];                     // where the round's cow may stand (a new spot every round)

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[(Math.random() * a.length) | 0];

/* ============================ SOUND: his recordings and generated effects ============================ */
const SFX = (() => {
  let ac = null, out = null, master = null, mb = null, nb = null, hum = null, muted = localStorage.getItem('oldies.mute') === '1';
  /* Settings (user 2026-12-15): effects and music each have their own level (0..1, saved); the bar's speaker mutes both */
  const lvl = (k) => { const v = localStorage.getItem(k); return v === null ? 1 : clamp(+v || 0, 0, 1); };
  let fxV = lvl('oldies.fx'), musV = lvl('oldies.mus');
  function init() {
    try {
      if (!ac) {
        const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
        ac = new C(); master = ac.createGain(); master.gain.value = muted ? 0 : .6; master.connect(ac.destination);
        out = ac.createGain(); out.gain.value = fxV; out.connect(master);          // every effect goes here
        mb = ac.createGain(); mb.gain.value = musV; mb.connect(master);            // the music goes here
        nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
        const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        decodeAll();
      }
      if (ac.state === 'suspended') ac.resume();
    } catch (e) { }
  }
  /* his recorded sounds (audio/, user 2026-12-14). Each file starts with a little silence (0.15..0.56 s): playback
     starts 20 ms before its first loud sample, so the bang comes with the shot. Every variant is levelled to the same
     peak, and the same variant never plays twice in a row. His files are not changed.
     His generated effects (user 2026-12-15): audio/sfx/NAME_N.ogg, cut and levelled from audio/Raw files by
     tools/sfx.js (already start on their hit and share one loudness, so they play as they are). Sounds heard often
     have 2-3 variants, one picked at random each time. */
  const SFXN = { grab: 2, whoosh: 3, clang: 3, crash: 3, boom: 3, splash: 3, boing: 3, hay: 3, rip: 1, thud: 3, glass: 2, steal: 2, win: 3, click: 3 };
  const REC = {
    shot: [1, 2, 3, 4, 5, 6].map((i) => `audio/12_gauge_single_barr (${i}).ogg`),
    moo: [1, 2, 3].map((i) => `audio/cow_moo_ (${i}).ogg`),
    beam: ['audio/sfx/beam_1.ogg']
  };
  for (const k in SFXN) REC[k] = Array.from({ length: SFXN[k] }, (_, i) => `audio/sfx/${k}_${i + 1}.ogg`);
  const PEAKLEV = { shot: 1, moo: 1 };                 // his own recordings: levelled here; the effects come levelled
  const raw = {}, bank = {}, lastPick = {};
  for (const k in REC) raw[k] = REC[k].map((src) => fetch(encodeURI(src)).then((r) => r.ok ? r.arrayBuffer() : null).catch(() => null));
  function decodeAll() {
    for (const k in raw) {
      bank[k] = [];
      raw[k].forEach((p) => p.then((a) => a && ac.decodeAudioData(a)).then((buf) => {
        if (!buf) return;
        const chs = []; for (let c = 0; c < buf.numberOfChannels; c++) chs.push(buf.getChannelData(c));
        if (!PEAKLEV[k]) { bank[k].push({ buf, start: 0, gain: 1 }); return; }
        let peak = 0, on = 0;
        for (const d of chs) for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > peak) peak = v; }
        find: for (; on < buf.length; on++) for (const d of chs) if (Math.abs(d[on]) >= peak * .05) break find;
        bank[k].push({ buf, start: Math.max(0, on / buf.sampleRate - .02), gain: Math.min(3, .9 / (peak || 1)) });
      }).catch(() => { }));
    }
  }
  function rec(k, vol, rate) {
    const list = bank[k]; if (!ac || !list || !list.length) return null;
    let i = (Math.random() * list.length) | 0; if (list.length > 1 && i === lastPick[k]) i = (i + 1) % list.length; lastPick[k] = i;
    const v = list[i], s = ac.createBufferSource(), g = ac.createGain();
    s.buffer = v.buf; s.playbackRate.value = rate || 1; g.gain.value = v.gain * (vol == null ? 1 : vol);
    s.connect(g); g.connect(out); s.start(ac.currentTime, v.start);
    return { s, g };
  }
  function fadeOut(h, t) {                             // stop a playing sound softly
    if (!h || !ac) return; const now = ac.currentTime;
    try { h.g.gain.cancelScheduledValues(now); h.g.gain.setValueAtTime(h.g.gain.value, now); h.g.gain.linearRampToValueAtTime(0, now + t); h.s.stop(now + t + .02); } catch (e) { }
  }
  /* how loud each effect plays (the files are levelled alike; these set the mix) */
  const VOL = { beam: .35, grab: .55, whoosh: .55, clang: .8, crash: .6, boom: .9, splash: .75, boing: .75, hay: .7, rip: .7, thud: .7, glass: .7, steal: .75, win: .8, click: .4 };
  let crashSnd = null;
  /* music: his loops (audio/Music_0N_Loop.ogg, user 2026-12-15). Every new run plays the next track, looped by Web
     Audio (sample-exact, no gap). Tracks 2-4 don't meet at their ends (a click), so in a copy of the track its first
     15 ms are crossfaded with the 15 ms after its end point: the loop runs on without a seam. His files are not changed. */
  const MUSIC = [1, 2, 3, 4].map((n) => `audio/Music_0${n}_Loop.ogg`), MUSIC_VOL = .45;
  let mus = null, musWant = -1;
  function loopBuf(buf) {
    const F = Math.round(buf.sampleRate * .015), L = buf.length - F, b2 = ac.createBuffer(buf.numberOfChannels, L, buf.sampleRate);
    for (let c = 0; c < buf.numberOfChannels; c++) {
      const s = buf.getChannelData(c), d = b2.getChannelData(c); d.set(s.subarray(0, L));
      for (let i = 0; i < F; i++) { const k = i / F * Math.PI / 2; d[i] = s[i] * Math.sin(k) + s[L + i] * Math.cos(k); }
    }
    return b2;
  }
  function music(i) {
    musWant = i; if (!ac) return;
    fetch(encodeURI(MUSIC[i % MUSIC.length])).then((r) => r.arrayBuffer()).then((a) => ac.decodeAudioData(a)).then((buf) => {
      if (musWant !== i) return;                       // another track was asked for meanwhile
      const t = ac.currentTime, s = ac.createBufferSource(), g = ac.createGain();
      if (mus) { const o = mus; o.g.gain.setTargetAtTime(0, t, .15); o.s.stop(t + 1); }
      s.buffer = loopBuf(buf); s.loop = true;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(MUSIC_VOL, t + .3);
      s.connect(g); g.connect(mb); s.start(t); mus = { s, g };
    }).catch(() => { });
  }
  function env(g, t, a, d, v) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); }
  /* the shotgun's cock (no recording of it yet): two short clicks made by code */
  function noise(dur, vol, type, f0, f1, delay) {
    if (!ac) return; const t = ac.currentTime + (delay || 0);
    const s = ac.createBufferSource(); s.buffer = nb; const f = ac.createBiquadFilter(); f.type = type;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = ac.createGain(); env(g, t, .005, dur, vol); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + dur + .05);
  }
  return {
    init, music, get muted() { return muted; }, get fxV() { return fxV; }, get musV() { return musV; }, get musicOn() { return musWant >= 0; },   // asked for (it may still be loading)
    setVol(k, v) { v = clamp(v, 0, 1); if (k === 'fx') { fxV = v; if (out) out.gain.value = v; } else { musV = v; if (mb) mb.gain.value = v; } localStorage.setItem('oldies.' + k, v); },
    toggle() { muted = !muted; localStorage.setItem('oldies.mute', muted ? '1' : '0'); if (master) master.gain.value = muted ? 0 : .6; },
    suspend() { if (ac && ac.state === 'running') ac.suspend(); },
    resume() { if (ac && ac.state === 'suspended') ac.resume(); },
    beam(on) {                                       // his hum, a seamless loop, from a random spot each time
      if (!ac) return;
      if (on && !hum) {
        const b = bank.beam && bank.beam[0]; if (!b) return;
        if (!b.loop) b.loop = loopBuf(b.buf);
        const s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime;
        s.buffer = b.loop; s.loop = true; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(VOL.beam, t + .12);
        s.connect(g); g.connect(out); s.start(t, Math.random() * b.loop.duration); hum = { s, g };
      } else if (!on && hum) { fadeOut(hum, .12); hum = null; }
    },
    grab() { rec('grab', VOL.grab); },
    cock() { noise(.05, .3, 'highpass', 2000, 2000); noise(.05, .3, 'highpass', 2600, 2600, .1); },
    shot() { rec('shot', 1, rnd(.97, 1.03)); },                    // his shotgun recordings
    whoosh() { rec('whoosh', VOL.whoosh, rnd(.95, 1.05)); },
    clang() { rec('clang', VOL.clang, rnd(.96, 1.04)); },
    splash() { rec('splash', VOL.splash); },
    boing() { rec('boing', VOL.boing); },
    hay() { rec('hay', VOL.hay); },
    rip() { rec('rip', VOL.rip, rnd(.95, 1.05)); },
    thud() { rec('thud', VOL.thud, rnd(.95, 1.05)); },
    glass() { rec('glass', VOL.glass); },
    steal() { rec('steal', VOL.steal); },
    crash() { crashSnd = rec('crash', VOL.crash); },                    // the saucer falls: its power dies...
    boom() { fadeOut(crashSnd, .08); crashSnd = null; rec('boom', VOL.boom); },   // ...until it hits the ground
    win() { rec('win', VOL.win); },
    ui() { rec('click', VOL.click); },
    moo(vol) { rec('moo', vol, rnd(.96, 1.04)); }                // his cow recordings
  };
})();

/* ============================ CANVAS ============================ */
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
/* the canvas fills the whole window, no bars (user 2026-12-14): the width always shows the logical 1280, the view
   stands on the bottom edge. A wider window sees less sky (logical rows VTOP0..H; the sun and clouds stay at the top),
   a taller one more sky. VH = logical height seen. When the saucer flies up, the view rises after it (CAM.r) */
let VS = 1, K0 = 1, VH = H, VTOP0 = 0;
function resize() {
  const iw = innerWidth, ih = innerHeight, s = iw / W, dpr = Math.min(2, devicePixelRatio || 1);
  VS = s; K0 = s * dpr; VH = ih / s; VTOP0 = H - VH;
  cv.width = Math.round(iw * dpr); cv.height = Math.round(ih * dpr);
  cv.style.width = iw + 'px'; cv.style.height = ih + 'px'; cv.style.left = '0px'; cv.style.top = '0px';
}
addEventListener('resize', resize); resize();

/* ============================ INPUT ============================ */
const K = {};
let touchBeam = false, joy = null, isTouch = matchMedia('(pointer:coarse)').matches;
addEventListener('keydown', (e) => {
  const c = e.code;
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(c)) e.preventDefault();
  if (e.repeat) return;
  K[c] = true; SFX.init();
  if (c === 'Escape' || c === 'KeyP') togglePause();
  else if ((c === 'Space' || c === 'Enter') && G.mode === 'title' && !G.panel) { startRun(); }
  else if (c === 'Enter' && G.mode === 'dead') startRun();
  else if ((c === 'Space' || c === 'Enter') && G.mode === 'round') nextRound();
});
addEventListener('keyup', (e) => { K[e.code] = false; });
addEventListener('blur', () => { for (const k in K) K[k] = false; touchBeam = false; joy = null; if (G.mode === 'play') togglePause(); });
document.addEventListener('visibilitychange', () => {   // a hidden tab is silent (music too)
  if (document.hidden) { if (G.mode === 'play') togglePause(); SFX.suspend(); } else if (!contBusy) SFX.resume();   // not during an ad
});

function toGame(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / VS, y: (e.clientY - r.top) / VS }; }
cv.addEventListener('pointerdown', (e) => {
  SFX.init();
  if (e.pointerType === 'mouse') return;
  if (!isTouch) { isTouch = true; updateBar(); }
  const p = toGame(e);
  if (G.mode === 'play' && p.x < W * .6) { joy = { id: e.pointerId, ox: p.x, oy: p.y, dx: 0, dy: 0 }; cv.setPointerCapture(e.pointerId); }
});
cv.addEventListener('pointermove', (e) => {
  if (!joy || e.pointerId !== joy.id) return;
  const p = toGame(e); let dx = p.x - joy.ox, dy = p.y - joy.oy; const d = Math.hypot(dx, dy);
  if (d > 70) { dx *= 70 / d; dy *= 70 / d; }
  joy.dx = dx; joy.dy = dy;
});
const joyEnd = (e) => { if (joy && e.pointerId === joy.id) joy = null; };
cv.addEventListener('pointerup', joyEnd); cv.addEventListener('pointercancel', joyEnd);
const beamBtn = document.getElementById('beamBtn');
beamBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); SFX.init(); touchBeam = true; beamBtn.classList.add('on'); beamBtn.setPointerCapture(e.pointerId); });
const beamUp = () => { touchBeam = false; beamBtn.classList.remove('on'); };
beamBtn.addEventListener('pointerup', beamUp); beamBtn.addEventListener('pointercancel', beamUp);
beamBtn.addEventListener('contextmenu', (e) => e.preventDefault());

function inputVec() {
  let x = (K.ArrowRight || K.KeyD ? 1 : 0) - (K.ArrowLeft || K.KeyA ? 1 : 0);
  let y = (K.ArrowDown || K.KeyS ? 1 : 0) - (K.ArrowUp || K.KeyW ? 1 : 0);
  if (joy) { const jx = joy.dx / 70, jy = joy.dy / 70; if (Math.hypot(jx, jy) > .15) { x = jx; y = jy; } }
  return { x, y };
}
const beamHeld = () => !!(K.Space || touchBeam);

/* ============================ STATE ============================ */
const G = { mode: 'title', t: 0, cows: 0, best: Math.max(0, Math.floor(+localStorage.getItem('oldies.best') || 0)), grace: 0, shake: 0, flash: 0,
  hsVoid: false, hsDone: false, deadT: 0, wonT: 0, roundT: 0, cowX: 0, conts: 0 };
let ents = [], pellets = [], items = [], parts = [], texts = [];
const S = {};
let shotId = 0;

function mkHuman(kind, x) {
  return { kind, x, y: GY - LEG, vx: 0, vy: 0, rot: 0, av: 0, state: 'walk', st: 0, face: 1, ph: rnd(0, 6), moving: false,
    cool: 1.2, reload: 0, shots: 0, aimA: 0, recoil: 0, flash: 0, kick: 9, armA: kind === 'grandpa' ? .45 : 0, farA: 0, leanA: 0, hipA: 0, flopA: 0, headA: 0, throwT: 0, noTrap: 0, angry: 0, soft: false,
    side: kind === 'grandpa' ? -1 : 1, chat: rnd(1, 3) };
}
function mkCow(x) {
  return { kind: 'cow', x, y: GY - COWY, vx: 0, vy: 0, rot: 0, av: 0, state: 'stand', face: 1, ph: rnd(0, 6),
    moo: rnd(3, 9), noTrap: 0, angry: 0, throwT: 0 };
}
/* ONE cow per round; every round it stands somewhere else */
function newCowX() {
  let x = rnd(FIELD[0], FIELD[1]);
  for (let i = 0; i < 20 && G.cowX && Math.abs(x - G.cowX) < TUNE.cowGap; i++) x = rnd(FIELD[0], FIELD[1]);
  return (G.cowX = x);
}
function resetWorld() {
  ents = [mkHuman('grandpa', 380), mkHuman('grandma', 300), mkCow(newCowX())];
  pellets = []; items = []; parts = []; texts = [];
  Object.assign(S, { x: 700, y: 140, vx: 0, vy: 0, hp: TUNE.hp, inv: 0, beamOff: 0, beam: false, load: null, L: 0, tilt: 0,
    crashed: false, landed: false, dig: 0, rot: 0, spin: 0, enter: 0, gx: 0, gy: 1 });
  updateCam(0, true);
}

/* ============================ RUN FLOW ============================ */
const $ = (id) => document.getElementById(id);
const show = (id) => { $(id).classList.add('show'); fitIn($(id)); }, hide = (id) => $(id).classList.remove('show');
let musN = (Math.random() * 4) | 0;               // his 4 music loops: each run the next one
function startRun() {
  SFX.init(); SFX.ui(); SFX.music(musN++);
  resetWorld();
  S.y = -300; S.enter = 1.3;
  G.cows = 0; G.hsVoid = false; G.hsDone = false; G.conts = 0; G.grace = 2.2; G.mode = 'play'; G.deadT = 0;
  K.Space = false; touchBeam = false;
  ['title', 'pause', 'death', 'round'].forEach(hide);
  OldiesReward.begin();
  updateBar();
}
function toMenu() {
  resetWorld(); G.mode = 'title';
  ['pause', 'death', 'round'].forEach(hide);
  $('tBest').textContent = G.best; show('title'); updateBar();
}
function togglePause() {
  if (G.mode === 'play') { G.mode = 'pause'; SFX.beam(false); show('pause'); }
  else if (G.mode === 'pause') { G.mode = 'play'; hide('pause'); }
  updateBar();
}
/* the loss board's 5 stars (user 2026-12-15, his art/UI/star.webp): cows stolen out of COWS_NEEDED. It tells the player how far the run got;
   a lost run never has all 5, those need the cows: watch an ad, CONTINUE, and steal the rest. Filled ones pop in order. */
function showStars(n) {
  let s = '';
  for (let i = 0; i < 5; i++) s += '<span class="slot' + (i < n ? ' on' : '') + '" style="animation-delay:' + (.15 + i * .16).toFixed(2) + 's">'
    + (i < n ? '<i></i>' : '') + '</span>';
  const box = $('dStars'); box.innerHTML = s; box.setAttribute('aria-label', n + ' / 5');
}
function showDeath() {
  G.mode = 'dead'; SFX.beam(false);
  $('dCows').textContent = G.cows; $('dN').textContent = COWS_NEEDED;
  showStars(clamp(Math.round(G.cows / COWS_NEEDED * 5), 0, 5));
  contFree = typeof FGAds === 'undefined' || !FGAds.available(); updateCont();
  show('death'); updateBar();
}
function win() {
  G.mode = 'won'; G.wonT = 2.4; S.inv = 99; SFX.beam(false); SFX.win();
  if (S.load) release(S.load);
}
/* a cow stolen (not the last one): a moment to enjoy it, then the round menu; behind its blur the next round
   is already set up (oldies back home, the new cow on a new spot). The saucer keeps its damage: it is one run. */
function endRound() { G.mode = 'roundEnd'; G.roundT = TUNE.roundWait; S.inv = 99; SFX.beam(false); }
function showRound() {
  const hp = S.hp; resetWorld(); S.hp = hp; S.y = -300; S.enter = 1.3;
  G.mode = 'round'; $('rCows').textContent = G.cows; $('rN').textContent = COWS_NEEDED;
  show('round'); updateBar();
}
function nextRound() {
  if (G.mode !== 'round') return;
  SFX.ui(); hide('round'); G.mode = 'play'; G.grace = 1.2; K.Space = false; touchBeam = false; updateBar();
}
function finishWin() {
  if (!G.hsVoid && !G.hsDone) { G.hsDone = true; G.mode = 'reward'; OldiesReward.give(() => toMenu()); }
  else toMenu();
}

/* CONTINUE after a crash: always the player's choice (the button), only by a watched ad. No ad available:
   he is told so and continues for free, but that run no longer earns the HS coin (same rule as GLAIVE). */
let contFree = false, contBusy = false;
function updateCont() {
  const can = G.cows >= TUNE.contFromCows;
  $('contWrap').classList.toggle('on', can);
  if (!can) return;
  $('contBtn').querySelector('.s').textContent = contFree ? T('free') : T('ad');
  $('contNote').textContent = contFree && !G.hsVoid ? T('freeNote') : '';
  fitIn($('death'));
}
async function tryContinue() {
  if (contBusy || G.mode !== 'dead' || G.cows < TUNE.contFromCows) return;
  SFX.ui();
  if (contFree) { doContinue(false); return; }
  contBusy = true;
  const r = await FGAds.reward('continue');
  contBusy = false;
  if (G.mode !== 'dead') return;
  if (r.ok) doContinue(true);
  else if (r.reason === 'unavailable') { contFree = true; updateCont(); }
}
function doContinue(paid) {
  if (!paid) G.hsVoid = true;
  G.conts++; hide('death'); G.mode = 'play';
  Object.assign(S, { hp: TUNE.hp, crashed: false, landed: false, rot: 0, spin: 0, vx: 0, vy: 0, enter: 1.2, inv: 3, beamOff: 0, load: null });
  pellets = []; items = [];
  // room to breathe: both oldies sit down dazed for a moment
  for (const e of ents) if (e.kind !== 'cow' && ['walk', 'aim', 'windup'].includes(e.state)) { e.state = 'dazed'; e.st = 2.5; e.y = GY - 16; }
  K.Space = false; touchBeam = false;
  updateBar();
}
$('playBtn').onclick = startRun;
$('resumeBtn').onclick = togglePause;
$('pMenuBtn').onclick = toMenu;
$('againBtn').onclick = startRun;
$('dMenuBtn').onclick = toMenu;
$('contBtn').onclick = tryContinue;
$('nextBtn').onclick = nextRound;
$('rMenuBtn').onclick = toMenu;
$('pauseBtn').onclick = togglePause;
$('muteBtn').onclick = () => { SFX.init(); SFX.toggle(); updateBar(); };
const onSite = location.pathname.startsWith('/play/');
function updateBar() {
  $('pauseBtn').style.display = G.mode === 'play' ? 'flex' : 'none';
  $('homeBtn').style.display = onSite && ['title', 'pause', 'dead', 'round'].includes(G.mode) ? 'flex' : 'none';
  $('muteBtn').classList.toggle('off', SFX.muted);
  beamBtn.style.display = isTouch && G.mode === 'play' ? 'block' : 'none';
  $('keysPC').style.display = isTouch ? 'none' : 'block';
  $('keysTouch').style.display = isTouch ? 'block' : 'none';
}
/* --- words, Settings, About (user 2026-12-15). Words: js/lang.js. About: the same as MINE COLLAPSE's --- */
const ABOUT = { studio: '6 Finger Games', author: 'Davit.T', email: 'play@6fingergames.com', site: 'https://6fingergames.com',
  youtube: 'https://www.youtube.com/@6FingerGames', tiktok: 'https://www.tiktok.com/@6fingergames', itch: 'https://6fingergames.itch.io/',
  fab: 'https://www.fab.com/sellers/NEW%20VISION%20PRODUCTION' };
/* a label that is too wide for its button or sign gets a smaller font (long words in some languages) */
function fitIn(root) {
  root.querySelectorAll('.barB .m, .barB .s, .sign h2, .planks h2').forEach((el) => {
    el.style.fontSize = ''; const box = el.parentElement.clientWidth, w = el.scrollWidth;
    if (box > 0 && w > box) el.style.fontSize = parseFloat(getComputedStyle(el).fontSize) * box / w * .96 + 'px';
  });
}
addEventListener('resize', () => document.querySelectorAll('.scr.show').forEach(fitIn));
function applyLang() {
  document.documentElement.lang = LANG;
  document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = T(el.dataset.t); });
  document.querySelectorAll('[data-tt]').forEach((el) => { el.title = T(el.dataset.tt); el.setAttribute('aria-label', el.title); });
  $('story').innerHTML = T('story').replace('{n}', '<b id="tN">' + COWS_NEEDED + '</b>');
  $('bestTxt').innerHTML = T('best').replace('{n}', '<b id="tBest">' + G.best + '</b>');
  $('credit').textContent = T('credit').replace('{a}', ABOUT.author).replace('{s}', ABOUT.studio);
  document.querySelectorAll('#langs button').forEach((b) => b.classList.toggle('on', b.dataset.l === LANG));
  document.querySelectorAll('.scr.show').forEach(fitIn);
}
$('langs').innerHTML = LANGS.map(([k, n]) => '<button data-l="' + k + '">' + n + '</button>').join('');
$('langs').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; LANG = b.dataset.l; localStorage.setItem('oldies.lang', LANG); applyLang(); SFX.init(); SFX.ui(); };
{ const link = (href, name, what) => '<a href="' + href + '" target="_blank" rel="noopener"><b>' + name + '</b>' + (what ? '<span>' + what + '</span>' : '') + '</a>';
  $('links').innerHTML = link('mailto:' + ABOUT.email, 'E-mail', ABOUT.email) + link(ABOUT.youtube, 'YouTube', '@6FingerGames') + link(ABOUT.tiktok, 'TikTok', '@6fingergames') +
    link(ABOUT.itch, 'itch.io', '6fingergames.itch.io') + link(ABOUT.fab, 'Fab', 'NEW VISION PRODUCTION') + link(ABOUT.site, '6fingergames.com', ''); }
function openPanel(id) { SFX.init(); SFX.ui(); G.panel = id; hide('title'); show(id); }
function closePanel() { if (!G.panel) return; SFX.ui(); hide(G.panel); G.panel = null; show('title'); }
const paintVol = (r) => r.style.setProperty('--v', r.value + '%');
$('setBtn').onclick = () => { $('fxVol').value = Math.round(SFX.fxV * 100); $('musVol').value = Math.round(SFX.musV * 100); paintVol($('fxVol')); paintVol($('musVol')); openPanel('settings'); };
$('aboutBtn').onclick = () => openPanel('about');
$('setBack').onclick = $('aboutBack').onclick = closePanel;
$('fxVol').oninput = (e) => { SFX.init(); SFX.setVol('fx', e.target.value / 100); paintVol(e.target); };
$('fxVol').onchange = () => SFX.moo(.8);                         // let go: hear how loud the effects are now
$('musVol').oninput = (e) => { SFX.init(); SFX.setVol('mus', e.target.value / 100); paintVol(e.target); if (!SFX.musicOn) SFX.music(musN++); };   // no music yet: start one to hear it
applyLang();
if (typeof FGAds !== 'undefined') FGAds.init({ onStart: () => SFX.suspend(), onEnd: () => SFX.resume() });

/* ============================ EFFECTS ============================ */
function say(x, y, txt, col, size) { texts.push({ x, y, txt, col: col || '#fff', size: size || 26, life: 1.2, max: 1.2 }); }
function burst(x, y, n, o) {
  for (let i = 0; i < n; i++) {
    const a = rnd(o.a0 ?? 0, o.a1 ?? Math.PI * 2), s = rnd(o.s0 ?? 40, o.s1 ?? 200), life = rnd(o.l0 ?? .4, o.l1 ?? .9);
    parts.push({ x: x + rnd(-(o.spread || 0), o.spread || 0), y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: o.g ?? 0, life, max: life,
      r: rnd(o.r0 ?? 3, o.r1 ?? 6), col: pick(o.cols), kind: o.kind || 'dot', grow: o.grow || 0 });
  }
}
const dust = (x, y, n) => burst(x, y, n, { a0: Math.PI, a1: Math.PI * 2, s0: 30, s1: 160, cols: ['#a8916b', '#8c7756', '#c2ad86'], r0: 5, r1: 10, grow: 14, l0: .4, l1: .8 });

/* ============================ SAUCER ============================ */
function anchor() { return { x: S.x, y: S.y + 24 }; }
function updateSaucer(dt) {
  if (S.crashed) {
    if (!S.landed) {
      S.vy += 800 * dt; S.x += S.vx * dt * .5; S.y += S.vy * dt; S.rot += S.spin * dt;
      if (Math.random() < .6) burst(S.x, S.y, 1, { cols: ['#555', '#777', '#333'], s0: 10, s1: 40, r0: 8, r1: 14, grow: 20, l0: .6, l1: 1 });
      if (S.y >= GY - 28) {
        S.y = GY - 28; S.landed = true; S.rot = S.spin > 0 ? .35 : -.35; S.vx = S.vy = 0;
        dust(S.x, GY, 30); G.shake = 16; SFX.boom(); say(S.x, S.y - 70, 'BLORP!', '#8dffa6', 34); G.deadT = 1.5;
      }
    } else {
      S.dig = Math.min(DIG, S.dig + 240 * dt);   // it plunges a little deeper after the hit
      if (Math.random() < .25) burst(S.x + rnd(-30, 30), S.y - 10, 1, { cols: ['#555', '#666'], a0: -2, a1: -1.1, s0: 20, s1: 50, r0: 6, r1: 10, grow: 16, l0: .8, l1: 1.3 });
    }
    S.beam = false; return;
  }
  S.inv -= dt; S.beamOff -= dt;
  if (S.enter > 0) {                                     // flying in at the start of a run / after a continue
    S.enter -= dt; S.y += (150 - S.y) * Math.min(1, dt * 3); S.vx *= .9; S.vy = 0; S.beam = false;
    S.tilt *= .9; return;
  }
  const play = G.mode === 'play';
  const v = play ? inputVec() : { x: 0, y: 0 };
  const f = 1 - (S.load ? TUNE.heavy[S.load.kind] : 0);
  S.vx += v.x * TUNE.acc * dt; S.vy += v.y * TUNE.acc * dt;
  if (!v.x) S.vx *= Math.exp(-TUNE.drag * dt);
  if (!v.y) S.vy *= Math.exp(-TUNE.drag * dt);
  const m = TUNE.maxSpd * f, sp = Math.hypot(S.vx, S.vy);
  if (sp > m) { S.vx *= m / sp; S.vy *= m / sp; }
  S.x += S.vx * dt; S.y += S.vy * dt;
  if (S.x < TUNE.minX) { S.x = TUNE.minX; S.vx = 0; } if (S.x > TUNE.maxX) { S.x = TUNE.maxX; S.vx = 0; }
  if (S.y < TUNE.minY) { S.y = TUNE.minY; S.vy = 0; } if (S.y > TUNE.maxY) { S.y = TUNE.maxY; S.vy = 0; }
  S.tilt += ((S.vx / TUNE.maxSpd) * .22 - S.tilt) * Math.min(1, dt * 8);
  S.beam = play && beamHeld() && S.beamOff <= 0;
  if (!S.beam && S.load) release(S.load);
  if (S.beam && !S.load) tryGrab();
  if (play && S.hp <= 2 && Math.random() < .12) burst(S.x + rnd(-40, 40), S.y, 1, { cols: ['#555', '#777'], a0: -2, a1: -1.1, s0: 20, s1: 50, r0: 5, r1: 8, grow: 12, l0: .5, l1: .9 });
}
function grabbable(e) {
  if (e.kind === 'cow') return ['stand', 'fly'].includes(e.state);
  return ['walk', 'aim', 'windup', 'dazed', 'getup', 'fly'].includes(e.state);
}
function grabPoint(e) { return e.kind === 'cow' ? { x: e.x, y: e.y } : { x: e.x, y: e.y - 25 }; }
function tryGrab() {
  const a = anchor(); let best = null, bd = 1e9;
  for (const e of ents) {
    if (!grabbable(e)) continue;
    const p = grabPoint(e), dy = p.y - a.y;
    if (dy <= 0 || dy > TUNE.beamRange) continue;
    if (Math.abs(p.x - a.x) > 26 + dy * .28) continue;
    if (dy < bd) { bd = dy; best = e; }
  }
  if (!best) return;
  S.load = best; best.state = 'held'; S.L = Math.hypot(best.x - a.x, best.y - a.y); best.av = 0;
  SFX.grab();
  if (best.kind === 'grandpa') say(best.x, best.y - 110, pick(T('gpGrab')), '#ffe27a');
  else if (best.kind === 'grandma') say(best.x, best.y - 110, pick(T('gmGrab')), '#ffb3d0');
  else { say(best.x, best.y - 60, 'MOO?!', '#fff'); SFX.moo(); }
}
function release(e) {
  if (S.load === e) S.load = null;
  if (e.state !== 'held') return;
  e.state = 'fly'; e.av = clamp(e.vx * .012, -8, 8) * (e.kind === 'cow' ? .3 : 1);
}
function hitsSaucer(x, y, r) {
  if (S.crashed || S.enter > 0 || G.mode !== 'play' || S.inv > 0) return false;
  const dx = (x - S.x) / (88 + r), dy = (y - S.y) / (30 + r);          // the saucer (his picture: rim +-86, -34..+31)
  const ex = (x - S.x) / (51 + r), ey = (y - (S.y - 68)) / (53 + r);   // the glass dome
  return dx * dx + dy * dy < 1 || ex * ex + ey * ey < 1;
}
function hitSaucer(x, y) {
  S.hp--; S.inv = TUNE.invHit; S.beamOff = TUNE.beamOffHit; G.shake = 12; G.flash = .5;
  if (S.load) release(S.load);
  burst(x, y, 14, { cols: ['#ffe27a', '#fff', '#ffb347'], s0: 120, s1: 380, r0: 2, r1: 4, kind: 'spark', l0: .2, l1: .45 });
  SFX.clang();
  if (S.hp <= 0) crash();
}
function crash() {
  S.crashed = true; S.landed = false; S.dig = 0; S.spin = (S.vx >= 0 ? 1 : -1) * 2.6; S.vy = -140; S.beam = false;
  if (S.load) release(S.load);
  SFX.beam(false); SFX.crash();
}

/* ============================ ENTITIES ============================ */
function diff() { return 1 + TUNE.harder * G.cows; }
function updateEnt(e, dt) {
  e.noTrap -= dt; e.angry -= dt; e.throwT -= dt; e.flash -= dt;
  switch (e.state) {
    case 'held': updateHeld(e, dt); break;
    case 'fly': updateFly(e, dt); break;
    case 'chimney': chimPos(e);   // falls through: same timer and chatter
    case 'well': case 'barrel': case 'hay': case 'nail':
      e.st -= dt; if (e.st <= 0) exitTrap(e); else trapChatter(e, dt); break;
    case 'dazed': e.st -= dt; if (e.st <= 0) { e.state = 'getup'; e.st = .35; } break;
    case 'getup': e.st -= dt; e.y += ((GY - LEG) - e.y) * Math.min(1, dt * 12); if (e.st <= 0) { e.y = GY - LEG; e.state = 'walk'; } break;
    default: if (e.kind === 'cow') aiCow(e, dt); else aiHuman(e, dt);
  }
  if (e.kind === 'cow') udderSpring(e, dt); else if (e.kind === 'grandpa') gpAnim(e, dt); else gmAnim(e, dt);
}
function updateHeld(e, dt) {
  const a = anchor(), cow = e.kind === 'cow';
  S.L = Math.max(cow ? 0 : TUNE.ropeHuman, S.L - (cow ? TUNE.liftCow : TUNE.liftHuman) * dt);
  e.vy += TUNE.g * dt; e.vx *= 1 - .6 * dt; e.vy *= 1 - .6 * dt;
  e.x += e.vx * dt; e.y += e.vy * dt;
  const dx = e.x - a.x, dy = e.y - a.y, d = Math.hypot(dx, dy) || 1;
  if (d > S.L) {
    const nx = dx / d, ny = dy / d;
    e.x = a.x + nx * S.L; e.y = a.y + ny * S.L;
    const rv = (e.vx - S.vx) * nx + (e.vy - S.vy) * ny;
    if (rv > 0) { e.vx -= rv * nx; e.vy -= rv * ny; S.vx += rv * nx * TUNE.pull[e.kind]; }
  }
  const foot = cow ? COWY : 22;
  if (e.y > GY - foot) { e.y = GY - foot; if (e.vy > 0) e.vy = 0; }
  const swing = Math.atan2(e.x - a.x, e.y - a.y);
  e.rot += ((cow ? -.6 : -1) * swing - e.rot) * Math.min(1, dt * 6);
  e.ph += dt;
  if (cow) { if (S.L < 36) steal(e); }
  else checkNail(e);
}
function updateFly(e, dt) {
  e.vy += TUNE.g * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.rot += e.av * dt;
  if (e.x < 20) { e.x = 20; e.vx = Math.abs(e.vx) * .4; } if (e.x > WW - 20) { e.x = WW - 20; e.vx = -Math.abs(e.vx) * .4; }
  if (e.y < 30) { e.y = 30; e.vy = Math.abs(e.vy) * .3; }
  if (e.kind === 'cow') { if (e.y >= GY - COWY) landCow(e); return; }
  if (e.noTrap <= 0 && checkTraps(e)) return;
  if (e.y >= GY - 22) landHuman(e);
}
function checkNail(e) {
  if (e.noTrap > 0) return false;
  const cx = e.x + Math.sin(e.rot) * SHOULDER, cy = e.y - Math.cos(e.rot) * SHOULDER;   // the collar
  if (Math.hypot(cx - NAIL.x, cy - NAIL.y) < 30) { if (S.load === e) S.load = null; trapIn(e, 'nail'); return true; }
  return false;
}
function checkTraps(e) {
  if (checkNail(e)) return true;
  if (e.vy > 0 && Math.abs(e.x - WELL.x) < WELL.w / 2 - 12 && e.y >= WELL.catch && e.y < WELL.top + 40) { trapIn(e, 'well'); return true; }
  if (e.vy > 0 && Math.abs(e.x - BARREL.x) < BARREL.w / 2 - 6 && e.y >= BARREL.top - 10 && e.y < BARREL.top + 40) { trapIn(e, 'barrel'); return true; }
  if (e.vy > 0) { const o = deepOff(), top = CHIM.top + o.y;
    if (Math.abs(e.x - (CHIM.x + o.x)) < CHIM.half && e.y >= top - 10 && e.y < top + 40) { trapIn(e, 'chimney'); return true; } }
  const hx = (e.x - HAY.x) / HAY.rx, hy = (e.y - GY) / HAY.ry;
  if (hx * hx + hy * hy < .85) { trapIn(e, 'hay'); return true; }
  return false;
}
function trapIn(e, kind) {
  e.state = kind; e.st = TUNE.trap[kind]; e.vx = e.vy = 0; e.av = 0; e.ph = rnd(0, 6); e.chat = rnd(1.5, 3);
  if (kind === 'well') {
    e.x = WELL.x; e.y = WELL.top + 144; e.rot = 0; SFX.splash(); G.shake = 6;
    burst(WELL.x, WELL.top, 18, { a0: -2.4, a1: -.7, s0: 150, s1: 380, g: 900, cols: ['#7fc8ff', '#bfe6ff', '#4a9be0'], r0: 3, r1: 5, l0: .5, l1: .9 });
    say(WELL.x, WELL.top - 60, 'SPLASH!', '#7fc8ff', 34);
  } else if (kind === 'barrel') {
    e.x = BARREL.x; e.y = BARREL.top + 16; e.rot = Math.PI; SFX.boing(); G.shake = 6;   // only the legs stick out
    say(BARREL.x, BARREL.top - 90, 'BONK!', '#ffe27a', 34);
  } else if (kind === 'chimney') {
    chimPos(e); e.rot = Math.PI; SFX.boing(); G.shake = 6;   // only the legs stick out, like the barrel
    burst(e.x, e.y - 28, 16, { a0: -2.6, a1: -.5, s0: 40, s1: 160, cols: ['#3b3b3b', '#555', '#2a2a2a'], r0: 5, r1: 10, grow: 14, l0: .5, l1: 1 });
    say(e.x, e.y - 100, 'POOF!', '#d9d9d9', 34);
  } else if (kind === 'hay') {
    e.x = clamp(e.x, HAY.x - 45, HAY.x + 45); e.y = GY - HAY.ry + 25; e.rot = Math.PI * (e.x < HAY.x ? .88 : 1.12); SFX.hay();
    burst(e.x, GY - HAY.ry + 10, 22, { a0: -2.8, a1: -.3, s0: 80, s1: 300, g: 700, cols: ['#e8c65a', '#c9a23a', '#f3dc8a'], r0: 2, r1: 3, kind: 'straw', l0: .6, l1: 1.1 });
    say(e.x, GY - HAY.ry - 40, 'FLUMP!', '#f3dc8a', 34);
  } else {
    e.x = NAIL.x; e.y = NAIL.y + SHOULDER; e.rot = 0; SFX.rip(); G.shake = 4;
    say(NAIL.x, NAIL.y - 60, 'SNAG!', '#ffffff', 34);
  }
}
function trapChatter(e, dt) {
  e.chat -= dt; if (e.chat > 0) return;
  e.chat = rnd(2, 3.5);
  const line = e.kind === 'grandpa' ? pick(T('gpTrap')) : pick(T('gmTrap'));
  const y = e.state === 'well' ? WELL.top - 30 : e.state === 'nail' ? e.y - 120 : e.y - 90;
  say(e.x, y, e.state === 'well' ? line.toLocaleLowerCase(LANG) : line, e.state === 'well' ? '#9fb3d9' : '#fff', 20);
}
function exitTrap(e) {
  const k = e.state, dir = e.x < WW / 2 ? 1 : -1;
  e.state = 'fly'; e.soft = true; e.angry = 4; e.rot = 0; e.av = 0; e.noTrap = .8;
  if (k === 'well') { e.x = WELL.x; e.y = WELL.top - 30; e.vx = dir * 170; e.vy = -420; }
  else if (k === 'barrel') { e.x = BARREL.x; e.y = BARREL.top - 30; e.vx = dir * 150; e.vy = -480; e.av = dir * 7; }
  else if (k === 'chimney') { e.y -= 58; e.vx = dir * 150; e.vy = -480; e.av = dir * 7;
    burst(e.x, e.y, 10, { a0: -2.6, a1: -.5, s0: 40, s1: 140, cols: ['#3b3b3b', '#555'], r0: 4, r1: 8, grow: 12, l0: .4, l1: .8 }); }
  else if (k === 'hay') { e.y = GY - HAY.ry; e.vx = dir * 130; e.vy = -380; SFX.hay(); burst(e.x, GY - HAY.ry, 10, { a0: -2.6, a1: -.5, s0: 60, s1: 200, g: 700, cols: ['#e8c65a', '#c9a23a'], kind: 'straw', l0: .5, l1: .9 }); }
  else { e.vx = 0; e.vy = 40; SFX.rip(); say(e.x, e.y - 100, 'RIIIP!', '#fff', 26); e.noTrap = .6; }
  say(e.x, (k === 'well' ? WELL.top : e.y) - 70, 'GRRR!', '#ff8a6a', 28);
}
function landHuman(e) {
  const imp = e.vy;
  e.y = GY - 16; e.vx = e.vy = 0; e.rot = 0; e.av = 0;
  if (!e.soft && imp > TUNE.dazeSpeed) { e.state = 'dazed'; e.st = TUNE.dazed; SFX.thud(); dust(e.x, GY, 12); G.shake = 5; say(e.x, e.y - 90, 'OOF!', '#fff', 26); }
  else { e.state = 'getup'; e.st = .35; dust(e.x, GY, 5); }
  e.soft = false;
}
function landCow(e) {
  const imp = e.vy;
  e.x = clamp(e.x, 120, WW - 120); e.y = GY - COWY; e.vx = e.vy = 0; e.rot = 0; e.av = 0; e.state = 'stand';   // stays where it lands
  if (imp > 500) { SFX.moo(); SFX.thud(); dust(e.x, GY, 14); say(e.x, e.y - 60, 'MOO!!', '#fff', 26); }
}
function steal(e) {
  S.load = null; ents.splice(ents.indexOf(e), 1);
  G.cows++; SFX.steal();
  burst(S.x, S.y + 20, 20, { cols: ['#8dffa6', '#fff', '#ffe27a'], s0: 60, s1: 220, r0: 2, r1: 4, kind: 'spark', l0: .3, l1: .7 });
  say(S.x, S.y - 70, T('cow1'), '#8dffa6', 34);
  if (G.cows > G.best) { G.best = G.cows; localStorage.setItem('oldies.best', G.best); }
  if (G.mode !== 'play') return;
  if (G.cows >= COWS_NEEDED) win(); else endRound();
}
function aiCow(e, dt) {                        // the cow does not walk: it stands and moos now and then
  e.y = GY - COWY;
  e.moo -= dt; if (e.moo <= 0) { e.moo = rnd(7, 14); if (G.mode === 'play') { SFX.moo(.5); say(e.x + e.face * 50, e.y - 50, 'moo', '#fff', 18); } }   // a calm moo: quieter
}
function aiHuman(e, dt) {
  const d = diff(), play = G.mode === 'play';
  e.cool -= dt; e.reload -= dt; e.moving = false;
  if (!play) return;
  const gp = e.kind === 'grandpa';
  if (e.state === 'walk') {
    let tx = S.x + e.side * (gp ? 80 : 300);
    if (tx < 50 || tx > WW - 50) { e.side *= -1; tx = S.x + e.side * (gp ? 80 : 300); }
    tx = clamp(tx, 50, WW - 50);
    const dx = tx - e.x, spd = (gp ? TUNE.gpSpeed : TUNE.gmSpeed) * Math.sqrt(d) * (e.angry > 0 ? 1.25 : 1);
    if (Math.abs(dx) > 12) { e.x += Math.sign(dx) * spd * dt; e.face = Math.sign(dx); e.ph += dt * 9 * spd / 80; e.moving = true; }
    if (G.grace > 0 || S.crashed || S.enter > 0) return;
    const ddx = S.x - e.x;
    if (gp && e.reload <= 0 && e.cool <= 0 && Math.abs(ddx) < TUNE.shootRange) {
      e.state = 'aim'; e.st = TUNE.aim / d; e.face = Math.sign(ddx) || e.face; SFX.cock();
      e.aimA = gpAim(e);
    } else if (!gp && e.cool <= 0 && Math.abs(ddx) > TUNE.throwMin && Math.abs(ddx) < TUNE.throwMax) {
      e.state = 'windup'; e.st = TUNE.windup; e.face = Math.sign(ddx) || e.face; e.item = pick(['slipper', 'pin', 'pan', 'jar', 'brick']);
    }
  } else if (e.state === 'aim') {
    e.face = Math.sign(S.x - e.x) || e.face;
    e.aimA = gpAim(e);
    e.st -= dt;
    if (e.st <= 0) {
      fire(e); e.shots++;
      if (e.shots >= 2) { e.shots = 0; e.reload = TUNE.reload / d; e.cool = 0; } else e.cool = TUNE.shotGap / d;
      e.state = 'walk';
    }
  } else if (e.state === 'windup') {
    e.face = Math.sign(S.x - e.x) || e.face;
    e.st -= dt;
    if (e.st <= 0) { throwItem(e); e.cool = TUNE.throwCool / d; e.state = 'walk'; e.throwT = .3; }
  }
}
function fire(e) {
  const { x: hx, y: hy } = gpMuzzle(e);           // the shot leaves his barrel's end
  const tx = S.x + S.vx * .12, ty = S.y + S.vy * .12, base = Math.atan2(ty - hy, tx - hx), id = ++shotId;
  for (let i = 0; i < TUNE.pellets; i++) {
    const a = base + (i - (TUNE.pellets - 1) / 2) * TUNE.spread + rnd(-.02, .02);
    pellets.push({ x: hx, y: hy, px: hx, py: hy, vx: Math.cos(a) * TUNE.pelletSpd, vy: Math.sin(a) * TUNE.pelletSpd, life: 1.2, id });
  }
  SFX.shot(); G.shake = Math.max(G.shake, 3);
  e.flash = MUZZLE.t;                              // his muzzle flash on the gun (drawn with the gun)
  e.kick = 0;                                      // the kick (отдача): gun up and back, body bends back, hat pops up
}
function throwItem(e) {
  // it leaves her fist as she held it: its middle (it flies turning round its middle), turned as her arm was
  const h = gmHand(e), [, ax, ay, is, gx, gy] = ITEM[e.item] || ITEM.slipper, r0 = e.face * (e.armA + e.leanA);
  const hx = h.x + (Math.cos(r0) * (ax - gx) - Math.sin(r0) * (ay - gy)) * is, hy = h.y + (Math.sin(r0) * (ax - gx) + Math.cos(r0) * (ay - gy)) * is;
  const T = clamp(.75 + Math.abs(S.x - hx) / 800, .75, 1.4);
  const tx = S.x + S.vx * T * .5, ty = S.y + S.vy * T * .5;
  items.push({ x: hx, y: hy, vx: (tx - hx) / T, vy: (ty - hy - .5 * TUNE.itemG * T * T) / T, rot: r0, av: rnd(8, 14) * e.face, type: e.item || 'slipper' });
  SFX.whoosh();
}
function updateShots(dt) {
  for (let i = pellets.length - 1; i >= 0; i--) {
    const p = pellets[i]; p.px = p.x; p.py = p.y; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
    if (hitsSaucer(p.x, p.y, 4)) { hitSaucer(p.x, p.y); pellets = pellets.filter((q) => q.id !== p.id); i = pellets.length; continue; }
    if (p.life <= 0 || p.y < CAM_Y - 30 || p.x < -30 || p.x > WW + 30) pellets.splice(i, 1);
  }
  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i]; it.vy += TUNE.itemG * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.rot += it.av * dt;
    if (hitsSaucer(it.x, it.y, 14)) { hitSaucer(it.x, it.y); breakItem(it); items.splice(i, 1); continue; }
    if (it.y >= GY - 8) { breakItem(it); items.splice(i, 1); }
    else if (it.x < -60 || it.x > WW + 60) items.splice(i, 1);
  }
}
function breakItem(it) {
  if (it.type === 'jar') { SFX.glass(); burst(it.x, it.y, 12, { cols: ['#d9f2ff', '#b0d8f0', '#c0392b'], s0: 80, s1: 260, g: 900, r0: 2, r1: 4, l0: .4, l1: .8 }); }
  else { if (it.y >= GY - 8) SFX.thud(); dust(it.x, Math.min(it.y, GY), 6); }
}
function updateParts(dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 1.5 * dt; p.r += p.grow * dt; p.life -= dt;
    if (p.life <= 0) parts.splice(i, 1);
  }
  for (let i = texts.length - 1; i >= 0; i--) { const t = texts[i]; t.y -= 40 * dt; t.life -= dt; if (t.life <= 0) texts.splice(i, 1); }
}

/* ============================ MAIN LOOP ============================ */
function update(dt) {
  G.t += dt; G.shake = Math.max(0, G.shake - dt * 30); G.flash = Math.max(0, G.flash - dt * 2);
  if (G.mode !== 'title' && G.mode !== 'round') updateSaucer(dt);   // 'round': next round set up, waits behind the menu
  updateGaze(dt);
  if (G.mode === 'play') G.grace -= dt;
  for (const e of ents.slice()) updateEnt(e, dt);
  updateShots(dt); updateParts(dt);
  if (G.mode === 'roundEnd') { G.roundT -= dt; if (G.roundT <= 0) showRound(); }
  updateCam(dt);
  if (S.landed && G.mode === 'play') { G.deadT -= dt; if (G.deadT <= 0) showDeath(); }
  if (G.mode === 'won') { G.wonT -= dt; if (G.wonT <= 0) finishWin(); }
  SFX.beam(S.beam && G.mode === 'play');
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(.033, (now - last) / 1000); last = now;
  if (G.mode !== 'pause' && G.mode !== 'reward') update(dt);
  if (Lock.blocked) { SFX.suspend(); return; }       // the lock took the page: everything stops
  draw();
  requestAnimationFrame(frame);
}

/* ============================ ART (his pictures, art/) ============================ */
const ART_SRC = {
  sky: 'sky_8px.webp', sun: '6.webp', cloud1: 'Claud_01.webp', cloud2: 'Claud_02.webp', cloud3: 'Claud_03.webp',
  hills: '4.webp', corn: '3.webp', fence: '2.webp', lawn: '1.webp',
  house: 'small farmhouse.webp', tractor: 'farm tractor.webp', bush1: 'bush_01.webp', bush2: 'bush_02.webp', bush3: 'bush_03.webp',
  barn: 'big red wooden barn.webp', well: 'old stone water well.webp', barrel: 'old wooden barrel.webp', hay: 'haystack.webp',
  cowBody: 'Cow/Cow Body.webp', cowHead: 'Cow/Cow Head.webp', cowLids: 'Cow/Cow eyelids.webp', cowUdder: "Cow/Cow's udder.webp",
  cowTail: 'Cow/Tail.webp', cowLegFN: 'Cow/Front right leg.webp', cowLegFB: 'Cow/Cow Front left Leg.webp',
  cowLegBN: 'Cow/Cow Back Right leg.webp', cowLegBB: 'Cow/Left Back Leg.webp',
  alien: 'Alien/Alien.webp', eyeball: 'Alien/Eyeball.webp', sadFace: 'Alien/Sad Face.webp', blueAlien: 'Alien/Blue alien.webp',
  iSlipper: 'Characters/Slipper.webp', iPin: 'Characters/Wooden rolling pin.webp', iPan: 'Characters/Cast-iron skillet.webp',
  iJar: 'Characters/Raspberry Preserves.webp', iBrick: 'Characters/Brick.webp', muzzle: 'Characters/Muzzle.webp',
  gpArmB: 'Characters/Layer 8.webp', gpLegB: 'Characters/Layer 5.webp', gpBody: 'Characters/Layer 4.webp', gpLegF: 'Characters/Layer 6.webp',
  gpBrim: 'Characters/Layer 4 copy.webp', gpHead: 'Characters/Layer 2.webp', gpHat: 'Characters/Layer 3.webp', gpArmF: 'Characters/Layer 11.webp',
  gmArmB: 'Characters/GrandMom_Left arm.webp', gmLegB: 'Characters/GrandMom_Left Leg.webp', gmLegF: 'Characters/GrandMom_Right Leg.webp',
  gmSkirt: 'Characters/GrandMom_Skirt.webp', gmChest: 'Characters/GrandMom_Chest.webp', gmHead: 'Characters/GrandMom_Head.webp',
  gmArmF: 'Characters/GrandMom_Right arm.webp',
  hudBoard: 'UI/Board_01.webp'
};
const MIP = {};                                // each picture + its halved copies, so it stays clean when drawn small
function mipChain(img) {
  const L = [img]; let c = img;
  while (c.width > 48 && c.height > 48) {
    const n = document.createElement('canvas'); n.width = Math.ceil(c.width / 2); n.height = Math.ceil(c.height / 2);
    const x = n.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, n.width, n.height);
    L.push(n); c = n;
  }
  return L;
}
function loadArt() {
  return Promise.all(Object.entries(ART_SRC).map(([k, f]) => new Promise((res) => {
    const i = new Image();
    i.onload = () => { MIP[k] = mipChain(i); res(); };
    i.onerror = () => { console.warn('missing picture: art/' + f); res(); };
    i.src = encodeURI('art/' + f);
  })));
}
/* draw picture k at x,y (natural size unless w,h given); eff = screen pixels per picture pixel, picks the copy */
let EFFK = 1;                                  // ZOOM while the world is drawn (it is drawn smaller), else 1
function spr(k, x, y, eff, w, h) {
  const m = MIP[k]; if (!m) return;
  const lv = Math.min(m.length - 1, Math.max(0, Math.floor(-Math.log2(Math.max(eff * EFFK, 1e-3)))));
  ctx.drawImage(m[lv], x, y, w ?? m[0].width, h ?? m[0].height);
}
/* draw picture k at scale s so that its pixel (px,py) lands on the world point (ax,ay) */
function prop(k, ax, ay, px, py, s) {
  const m = MIP[k]; if (!m) return;
  spr(k, ax - px * s, ay - py * s, s * K0, m[0].width * s, m[0].height * s);
}

/* ============================ DRAWING ============================ */
function ell(x, y, rx, ry, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); }

/* --- camera: follows the saucer a little (soft), sideways only. World -> screen: (world - CAM) * ZOOM --- */
const CAM = { x: 0, y: CAM_Y, r: 0 }, CAM_FOLLOW = 3, RISE_M = 40, PV = .35;
function updateCam(dt, snap) {
  const k = snap ? 1 : Math.min(1, dt * CAM_FOLLOW);
  const tx = clamp(S.x - VW / 2, 0, WW - VW);
  CAM.x += (tx - CAM.x) * k;
  /* rise: keep the saucer's dome RISE_M below the window top (never while it flies in); at most back to the full
     1280 x 720 picture, so the sky picture never runs out */
  const top = (S.y - (SAUCER_O.y - 11) * SAUCER_S - CAM.y) * ZOOM - VTOP0;
  const want = S.enter > 0 ? 0 : clamp(RISE_M - top, 0, Math.max(0, VTOP0));
  CAM.r += (want - CAM.r) * k;
}
/* vertical parallax of a layer whose sideways parallax is f: softer than sideways (PV), so while the view rises
   no sky opens between the hills and the lawn (measured: his 4.webp ends 49 px under the lawn's solid top) */
const fv = (f) => 1 - (1 - f) * PV;

/* --- scenery (parallax), drawn in screen pixels: sky, sun, clouds, then the 4 layers back to front.
   [picture, parallax (1 = moves with the ground), x, y, scale] at camera 0. Heights and sizes copy his panorama
   (it is these same 4 pictures at 2092 wide): hills crest, then corn, fence, lawn. Each layer is wide enough for the
   whole camera trip; the lawn's soft top edge has the hills behind it, so no sky shows between layers --- */
const LAYERS = [                                 // 6th field: repeat the picture sideways (his 2.webp joins end to end)
  ['hills', .3, 0, 404, .79],
  ['corn', .6, 0, 441, .82],
  ['fence', .85, 0, 536.9, .7, true],
  ['lawn', 1, 0, 285.7, .86]                    // raised (user): its solid grass starts at y 628, behind every prop's foot
];
const SUN = { x: 200, y: 120, s: .2, f: .03, spin: .1 };      // centre of the sun on the screen; it turns slowly (rad/s)
const CLOUDS = [{ k: 'cloud1', x: 380, y: 30, s: .7, v: 7 }, { k: 'cloud2', x: 840, y: 140, s: .56, v: 5 }, { k: 'cloud3', x: 1180, y: 25, s: .58, v: 9 }];
const CLOUD_F = .1, CLOUD_WRAP = W + 700;                    // clouds drift right slowly and come back in from the left
function drawSky() {
  const cx = CAM.x * ZOOM;                                   // camera trip in screen pixels
  const sh = Math.max(H, VH), r = CAM.r;
  if (MIP.sky) ctx.drawImage(MIP.sky[0], 0, 0, W, sh); else { ctx.fillStyle = '#5fb8f5'; ctx.fillRect(0, 0, W, sh); }
  if (MIP.sun) {
    const m = MIP.sun[0], s = SUN.s; ctx.save(); ctx.translate(SUN.x - cx * SUN.f, SUN.y + r * SUN.f); ctx.rotate(G.t * SUN.spin);
    spr('sun', -m.width * s / 2, -m.height * s / 2, s * K0, m.width * s, m.height * s); ctx.restore();
  }
  for (const c of CLOUDS) {
    if (!MIP[c.k]) continue;
    const m = MIP[c.k][0], x = ((c.x + 600 + G.t * c.v - cx * CLOUD_F) % CLOUD_WRAP + CLOUD_WRAP) % CLOUD_WRAP - 600;
    spr(c.k, x, c.y + r * fv(CLOUD_F), c.s * K0, m.width * c.s, m.height * c.s);   // up/down with the world, like the hills (user 2026-12-15: not glued to the camera)
  }
  for (const [k, f, x, y0, s, tile] of LAYERS) {
    if (!MIP[k]) continue;
    const m = MIP[k][0], w = m.width * s, y = y0 - VTOP0 + r * fv(f);
    if (!tile) { spr(k, x - cx * f, y, s * K0, w, m.height * s); continue; }
    const step = w - 1;                                      // 1 px overlap: no hairline between the copies
    for (let px = ((x - cx * f) % step + step) % step - step; px < W; px += step) spr(k, px, y, s * K0, w, m.height * s);
  }
}
/* house, bushes: a little behind the play line, so they move a little slower than the ground */
const DEEP = .92;
const DEEP_PROPS = [   // [picture, left x, ground y, scale, picture's bottom row]
  ['house', 10, 613, 1, 405], ['bush3', 150, 630, .5, 156], ['bush2', 452, 630, .55, 151],
  ['bush1', 1235, 630, .55, 154]
];
function drawDeep() {
  ctx.save(); ctx.translate(CAM.x * (1 - DEEP), -CAM.r * (1 - fv(DEEP)) / ZOOM);
  for (const [k, x, gy, s, b] of DEEP_PROPS) prop(k, x, gy, 0, b, s);
  ctx.restore();
}
/* foreground (user): his bushes close to the camera, only their leaf tops show at the bottom edge, and they slide
   faster than the ground: that gives the farm depth. [picture, x at camera 0, screen px above the bottom edge, scale] */
const FORE = [['bush3', -70, 52, 1.6], ['bush1', 430, 42, 1.5], ['bush2', 880, 56, 1.6], ['bush3', 1250, 46, 1.5]], FORE_F = 1.3;
function drawFore() {
  const cx = CAM.x * ZOOM * FORE_F, oy = VH + CAM.r * fv(FORE_F);   // stands on the window's bottom edge
  for (const [k, x, up, s] of FORE) { if (!MIP[k]) continue; const m = MIP[k][0]; spr(k, x - cx, oy - up, s * K0, m.width * s, m.height * s); }
}
/* props on the play line. Well and barrel: whole picture behind, its front part again over whoever fell in */
function drawBarn() { prop('barn', BARN.x, BARN.base, 0, 488, BARN.s); }
/* the tractor (user 2026-12-14): in front of the barn's left side and door, on the play line */
const TRACTOR = { x: 1370, base: 628, s: .5 };
function drawTractor() { prop('tractor', TRACTOR.x, TRACTOR.base, 0, 329, TRACTOR.s); }
function drawWellBack() { prop('well', WELL.x, WELL.top, 173, 329, WELL.s); }
function drawWellFront() {                       // front stones (edge measured on his picture) + the hanging bucket
  const s = WELL.s; ctx.save(); ctx.translate(WELL.x - 173 * s, WELL.top - 329 * s); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, 327); ctx.lineTo(62, 327); ctx.quadraticCurveTo(175, 345, 290, 325);
  ctx.lineTo(373, 325); ctx.lineTo(373, 454); ctx.lineTo(0, 454); ctx.closePath(); ctx.rect(146, 262, 64, 78); ctx.clip();
  spr('well', 0, 0, s * K0); ctx.restore();
}
function drawBarrelBack() { prop('barrel', BARREL.x, BARREL.top, 93, 15, BARREL.s); }
function drawBarrelFront() {                     // front of the rim and the barrel body
  const s = BARREL.s; ctx.save(); ctx.translate(BARREL.x - 93 * s, BARREL.top - 15 * s); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(28, 14); ctx.quadraticCurveTo(93, 26, 158, 14);
  ctx.lineTo(186, 14); ctx.lineTo(186, 233); ctx.lineTo(0, 233); ctx.closePath(); ctx.clip();
  spr('barrel', 0, 0, s * K0); ctx.restore();
}
function drawHay() { prop('hay', HAY.x, GY, 193, 396, HAY.s); }

/* --- grandpa / grandma: cut-out puppets from his parts --- */
function drawHuman(e) {
  if (e.kind === 'grandpa') drawGrandpa(e); else drawGrandma(e);
  if (e.state === 'aim' && Math.floor(G.t * 8) % 2) say1('!', e.x, e.y - 125, '#ff6a4a');
  if (e.kind === 'grandpa' && e.reload > 0 && e.state === 'walk') smallLabel('reloading', e.x, e.y - 120);
  if (e.state === 'dazed') for (let i = 0; i < 3; i++) { const a = G.t * 4 + i * 2.1; drawStar(e.x + Math.cos(a) * 24, e.y - 92 + Math.sin(a) * 7); }
  if (e.angry > 0 && Math.random() < .15) burst(e.x + rnd(-10, 10), e.y - 110, 1, { cols: ['#ddd', '#fff'], a0: -2, a1: -1.1, s0: 30, s1: 60, r0: 4, r1: 6, grow: 10, l0: .4, l1: .7 });
}
/* --- grandpa: his parts (art/Characters, Layer N; user 2026-12-15). Each part's place was found by fitting it onto
   his whole GrandPa.png: all at scale 1, nothing turned except the fist arm (52°). All numbers are GrandPa.png px.
   [picture, pivot on the part x,y, joint in GrandPa.png x,y, rest turn]. GP_O = the hip (e.x,e.y): the near boot's
   sole is 286 px lower = LEG at GP_S. Drawn in his Photoshop order, back to front --- */
const GP_S = .21, GP_O = { x: 185, y: 548 }, GP_NECK = { x: 190, y: 330 }, GP_HAT = { x: 180, y: 160 };
const GP = {
  armB: ['gpArmB', 39.7, 44.3, 242.5, 352.2, .912],  // fist arm (Layer 8): its shoulder ball, behind everything
  legB: ['gpLegB', 50.5, 45, 239, 549.5, 0],         // far leg (Layer 5), behind the body
  body: ['gpBody', 0, 0, 63, 255.5, 0],              // overalls + shirt (Layer 4)
  legF: ['gpLegF', 69.5, 45, 133.5, 561, 0],         // near leg (Layer 6), over the body
  brim: ['gpBrim', 0, 0, 2, 140, 0],                 // the hat's back brim (Layer 4 copy), behind the head
  head: ['gpHead', 0, 0, 74, 109, 0],                // head + beard (Layer 2)
  hat: ['gpHat', 0, 0, 0, 42, 0],                    // straw hat (Layer 3)
  armF: ['gpArmF', 27, 62.6, 101.4, 376, 0]          // gun arm (Layer 11): straight arm, the gun level at rest
};
const GP_TIP = { x: 624, y: 40 };                    // the barrel's end on the gun-arm picture
const GP_LEGL = 273;                                 // near leg: hip joint -> sole (walking: the hip dips so the feet stay down)
/* the kick of a shot (отдача), 0..1: up in .03 s, gone in ~.35 s. gun = turn up, push = shoulder back (picture px),
   lean = whole body bends back, head = head snaps back; the hat jumps hatUp px and lands again after hatT s */
const KICK = { up: .03, back: 9, gun: .3, push: 18, lean: .14, head: .06, hatUp: 55, hatT: .34, hatTilt: .16 };
function gpKick(t) { return t < KICK.up ? t / KICK.up : Math.exp(-(t - KICK.up) * KICK.back); }
function gpShoulder(e) { return { x: e.x + e.face * (GP.armF[3] - GP_O.x) * GP_S, y: e.y + (GP.armF[4] - GP_O.y) * GP_S }; }
function gpAim(e) { const s = gpShoulder(e); return clamp(Math.atan2(S.y - s.y, (S.x - s.x) * e.face), -1.5, .35); }
function gpMuzzle(e) {                               // the world point of the barrel's end at aim angle e.aimA
  const s = gpShoulder(e), a = e.aimA, dx = (GP_TIP.x - GP.armF[1]) * GP_S, dy = (GP_TIP.y - GP.armF[2]) * GP_S;
  return { x: s.x + e.face * (Math.cos(a) * dx - Math.sin(a) * dy), y: s.y + Math.sin(a) * dx + Math.cos(a) * dy };
}
function gpAnim(e, dt) {                             // the gun arm and the head turn smoothly to where they should be
  const s = e.state, t = G.t, held = s === 'held' || s === 'fly' || s === 'nail';
  e.kick += dt;
  let arm = .45, head;                               // walking: the gun pointed down in front
  if (held) arm = -1.1 + Math.sin(t * 11 + e.ph) * .6;
  else if (s === 'dazed') arm = .3;
  else if (s === 'aim' || e.kick < .5) arm = e.aimA; // up at the saucer, and kept up a moment after a shot
  else if (e.reload > 0) arm = .7;
  if (held) head = Math.sin(t * 9 + e.ph) * .2;
  else if (s === 'dazed') head = Math.sin(t * 5) * .15;
  else head = clamp(Math.atan2(S.y - (e.y - 70), Math.abs(S.x - e.x) + 40) * .45, -.25, .2);   // looks up / down at the saucer (not further back: the face stays clear of the raised arm)
  e.armA += (arm - e.armA) * (1 - Math.exp(-dt * 14));
  e.headA += (head - e.headA) * (1 - Math.exp(-dt * 7));
}
function gpPose(e) {                                 // legs, the fist arm, lean, walking dip
  const t = G.t, s = e.state, p = { lf: 0, lb: 0, arm: 0, lean: 0, bob: 0 };
  if (s === 'walk' && e.moving) { const w = Math.sin(e.ph); p.lf = w * .45; p.lb = -w * .45; p.arm = w * .35; p.lean = .04; p.bob = GP_LEGL * (1 - Math.cos(w * .45)); }
  if (s === 'aim') p.lean = -.05;
  if (s === 'held' || s === 'fly' || s === 'nail') { const f = t * 14 + e.ph; p.lf = Math.sin(f) * .7; p.lb = Math.sin(f + 2.2) * .7; p.arm = -2.4 + Math.sin(t * 12 + 1 + e.ph) * .5; }
  if (s === 'barrel' || s === 'hay' || s === 'chimney') { const f = t * 12 + e.ph; p.lf = Math.sin(f) * .55; p.lb = Math.sin(f + 2) * .55; }
  if (s === 'dazed') { p.lf = -1.45; p.lb = -1.35; p.arm = .3; }
  if (s === 'getup') p.lf = p.lb = -1.45 * Math.max(0, e.st / .35);
  return p;
}
function gpPart(n, a, eff) {
  const [k, px, py, jx, jy, r] = GP[n];
  ctx.save(); ctx.translate(jx, jy); if (r + a) ctx.rotate(r + a); ctx.translate(-px, -py); spr(k, 0, 0, eff); ctx.restore();
}
function drawGrandpa(e) {
  const P = gpPose(e), eff = GP_S * K0, k = gpKick(e.kick), lean = P.lean - KICK.lean * k;
  const ht = e.kick / KICK.hatT, hat = ht < 1 ? { y: -4 * KICK.hatUp * ht * (1 - ht), a: -KICK.hatTilt * Math.sin(Math.PI * ht) } : null;
  const upper = () => { ctx.translate(GP_O.x, GP_O.y); ctx.rotate(lean); ctx.translate(-GP_O.x, -GP_O.y); };   // body bends at the hip
  const hatOn = (n) => { ctx.save(); if (hat) { ctx.translate(GP_HAT.x, GP_HAT.y + hat.y); ctx.rotate(hat.a); ctx.translate(-GP_HAT.x, -GP_HAT.y); } gpPart(n, 0, eff); ctx.restore(); };
  ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.rot); ctx.scale(e.face * GP_S, GP_S); ctx.translate(-GP_O.x, -GP_O.y + P.bob);
  ctx.save(); upper(); gpPart('armB', P.arm, eff); ctx.restore();
  gpPart('legB', P.lb, eff);
  ctx.save(); upper(); gpPart('body', 0, eff); ctx.restore();
  gpPart('legF', P.lf, eff);
  ctx.save(); upper();
  ctx.save(); ctx.translate(GP_NECK.x, GP_NECK.y); ctx.rotate(e.headA - KICK.head * k); ctx.translate(-GP_NECK.x, -GP_NECK.y);
  hatOn('brim'); gpPart('head', 0, eff); hatOn('hat');
  ctx.restore();
  // the gun arm keeps its aim while the body leans; a shot turns it up and pushes the shoulder back
  const [ka, px, py, jx, jy] = GP.armF;
  ctx.translate(jx - KICK.push * k, jy); ctx.rotate(Math.max(-1.5, e.armA - KICK.gun * k) - lean); ctx.translate(-px, -py);   // never past straight up
  spr(ka, 0, 0, eff);
  if (e.flash > 0) { e.flashM = ctx.getTransform(); e.flashT = G.t; }   // where the barrel is: the flash is drawn later, on top
  ctx.restore();
  ctx.restore();
}
/* --- grandma: her parts (art/Characters/GrandMom_*.png, user 2026-12-15). Every part was fitted onto his whole
   Grandmom.png: all at scale 1, nothing turned. All numbers are Grandmom.png px. [picture, pivot on the part x,y,
   joint in Grandmom.png x,y]. GM_O = the hip (e.x,e.y): the near slipper's sole is 272 px lower = LEG at GM_S.
   She is turned a little toward us, so her near arm (the fist: it holds what she throws) hangs on her back side and
   the far arm (open hand) in front. Drawn in his Photoshop order, back to front --- */
const GM_S = LEG / 272, GM_O = { x: 195, y: 552 }, GM_NECK = { x: 215, y: 305 };
/* her skirt and chest are apart (user 2026-12-15) so she bends at the waist like a real body: the chest (e.leanA) and
   the skirt (e.hipA, turning at the hip joint GM_O) go opposite ways. Throwing over her head: chest back, belly forward;
   letting go: chest forward, bottom back. Sitting on her bottom: the skirt lies forward over her legs, the chest stays
   up. The chest bends at the waist (the apron band, GM_WAIST). GM_HIP = how much the skirt goes against the chest */
const GM_WAIST = { x: 200, y: 470 }, GM_HIP = .5;
const GM = {
  armB: ['gmArmB', 35.7, 46.7, 257.2, 366.2],        // far arm, open hand (Left arm), behind everything
  legB: ['gmLegB', 41, 42.3, 238, 548.3],            // far leg (Left Leg)
  legF: ['gmLegF', 67.5, 48, 151, 554],              // near leg (Right Leg)
  skirt: ['gmSkirt', 0, 0, 49, 428],                 // skirt + apron, over the legs
  chest: ['gmChest', 0, 0, 96, 255.5],
  head: ['gmHead', 0, 0, 69.5, 91],                  // head, headscarf, bun, glasses
  armF: ['gmArmF', 68, 42.4, 129, 359.9]             // near arm, the fist (Right arm), over everything
};
const GM_HAND = { x: 80, y: 268 };                   // inside her fist (near-arm picture): what she throws sits here
/* her throw, over the top. Arm angle 0 = hanging down, + = back. In the first part of the windup (back) the arm goes
   back and up behind her head (up), then whips over the top and lets go above her head (top), then follows through
   forward and down (follow) */
const THROW = { back: .7, up: 2.5, top: 3.6, follow: 4.95 };
const wrapA = (a) => a - Math.PI * 2 * Math.round(a / (Math.PI * 2));   // to -PI..PI
function gmAnim(e, dt) {                             // arms, lean and head move smoothly to where they should be
  const s = e.state, t = G.t, held = s === 'held' || s === 'fly' || s === 'nail', w = s === 'walk' && e.moving ? Math.sin(e.ph) : 0;
  let arm = -w * .35, far = w * .35, lean = w ? .04 : 0, head, r = 30;
  if (s === 'windup') {
    const k = 1 - e.st / TUNE.windup, q = Math.max(0, (k - THROW.back) / (1 - THROW.back));
    arm = k < THROW.back ? .3 + k / THROW.back * (THROW.up - .3) : THROW.up + q * q * (THROW.top - THROW.up);
    far = k < THROW.back ? -1.2 * k / THROW.back : -1.2 + q * 1.7;   // the free hand points at the saucer, then swings back
    lean = k < THROW.back ? -.22 * k / THROW.back : -.22 + q * .32;
    r = 40;
  } else if (e.throwT > 0) { arm = THROW.follow; far = .6; lean = .2; r = 25; }
  else if (held) { arm = 2.5 + Math.sin(t * 12 + 1 + e.ph) * .5; far = -2.5 + Math.sin(t * 11 + e.ph) * .5; }
  else if (s === 'dazed') { arm = .5; far = .35; }
  const down = s === 'barrel' || s === 'chimney' || s === 'hay';   // head first in it: her arms and skirt fall toward her head
  if (down) { arm = Math.PI; far = Math.PI - .2; }
  let hip = -lean * GM_HIP;
  if (s === 'dazed') { lean = -.06; hip = -.75; }      // sitting: skirt over the lap, chest up
  if (held) head = Math.sin(t * 9 + e.ph) * .2;
  else if (s === 'dazed') head = Math.sin(t * 5) * .15;
  else head = clamp(Math.atan2(S.y - (e.y - 70), Math.abs(S.x - e.x) + 40) * .3, -.12, .12);   // looks up / down at the saucer, only a little
  const f = 1 - Math.exp(-dt * r);
  e.armA = wrapA(e.armA + wrapA(arm - e.armA) * f);  // the short way round: over the top when she throws
  e.farA += (far - e.farA) * f;
  e.leanA += (lean - e.leanA) * (1 - Math.exp(-dt * 12));
  e.hipA += (hip - e.hipA) * (1 - Math.exp(-dt * 12));
  e.flopA += ((down ? Math.PI : 0) - e.flopA) * (1 - Math.exp(-dt * 10));   // the skirt flops over at the waist
  e.headA += (head - e.headA) * (1 - Math.exp(-dt * 7));
}
function gmPose(e) {                                 // legs, the walking dip, sitting height
  const t = G.t, s = e.state, p = { lf: 0, lb: 0, bob: 0, lift: 0 };
  if (s === 'walk' && e.moving) { const w = Math.sin(e.ph); p.lf = w * .45; p.lb = -w * .45; p.bob = (GM_O.y + 272 - GM.legF[4]) * (1 - Math.cos(w * .45)); }
  if (s === 'held' || s === 'fly' || s === 'nail') { const f = t * 14 + e.ph; p.lf = Math.sin(f) * .7; p.lb = Math.sin(f + 2.2) * .7; }
  if (s === 'barrel' || s === 'hay' || s === 'chimney') { const f = t * 12 + e.ph; p.lf = Math.sin(f) * .55; p.lb = Math.sin(f + 2) * .55; }
  if (s === 'dazed' || s === 'getup') {
    // sitting she sits on her skirt: the body goes up just so far that the skirt rests on the ground, not in it; the
    // straight legs reach down so the slippers stay on the ground (also while she gets up)
    p.lift = Math.max(0, gmSkirtLow(e.hipA) - (GM_O.y + (GY - e.y) / GM_S));
    const a = Math.acos(clamp(((GY - e.y) / GM_S + p.lift - 50) / 222, -1, 1));
    p.lf = -a; p.lb = -a + .12;
  }
  return p;
}
const rotP = (x, y, c, a) => [c.x + Math.cos(a) * (x - c.x) - Math.sin(a) * (y - c.y), c.y + Math.sin(a) * (x - c.x) + Math.cos(a) * (y - c.y)];
function gmHand(e) {                                 // the world point of her fist (standing): the throw leaves from here
  const [, px, py, jx, jy] = GM.armF, ls = e.hipA;
  let [x, y] = rotP(jx + GM_HAND.x - px, jy + GM_HAND.y - py, { x: jx, y: jy }, e.armA);   // shoulder
  [x, y] = rotP(x, y, GM_WAIST, e.leanA - ls); [x, y] = rotP(x, y, GM_O, ls);             // waist, hip
  return { x: e.x + e.face * (x - GM_O.x) * GM_S, y: e.y + (y - GM_O.y) * GM_S };
}
let GM_SKIRT_PTS = null;                             // the skirt's edge points (Grandmom.png px), read once from his picture
function gmSkirtLow(a) {                             // the lowest point of the skirt turned a at the hip joint (Grandmom.png y)
  if (!GM_SKIRT_PTS) {
    const m = MIP.gmSkirt; if (!m) return GM_O.y;
    const im = m[0], w = im.width, h = im.height, c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, w, h).data, A = (x, y) => d[(y * w + x) * 4 + 3] > 128;
    const [, , , ox, oy] = GM.skirt, pts = [];
    for (let x = 0; x < w; x += 3) for (let y = h - 1; y >= 0; y--) if (A(x, y)) { pts.push([ox + x, oy + y]); break; }
    for (let y = 0; y < h; y += 3) { for (let x = 0; x < w; x++) if (A(x, y)) { pts.push([ox + x, oy + y]); break; } for (let x = w - 1; x >= 0; x--) if (A(x, y)) { pts.push([ox + x, oy + y]); break; } }
    GM_SKIRT_PTS = pts;
  }
  const c = Math.cos(a), sn = Math.sin(a); let lo = -1e9;
  for (const [x, y] of GM_SKIRT_PTS) lo = Math.max(lo, GM_O.y + (x - GM_O.x) * sn + (y - GM_O.y) * c);
  return lo;
}
function gmPart(n, a, eff) {
  const [k, px, py, jx, jy] = GM[n];
  ctx.save(); ctx.translate(jx, jy); if (a) ctx.rotate(a); ctx.translate(-px, -py); spr(k, 0, 0, eff); ctx.restore();
}
function drawGrandma(e) {
  const P = gmPose(e), eff = GM_S * K0, ls = e.hipA;
  const turn = (c, a) => { ctx.translate(c.x, c.y); ctx.rotate(a); ctx.translate(-c.x, -c.y); };
  const hips = () => turn(GM_O, ls), waist = () => turn(GM_WAIST, e.leanA - ls);   // the skirt turns at the hip joint, the chest bends at the waist
  ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.rot); ctx.scale(e.face * GM_S, GM_S); ctx.translate(-GM_O.x, -GM_O.y + P.bob - P.lift);
  ctx.save(); hips(); waist(); gmPart('armB', e.farA, eff); ctx.restore();
  gmPart('legB', P.lb, eff); gmPart('legF', P.lf, eff);
  ctx.save(); hips(); ctx.save(); turn(GM_WAIST, e.flopA); gmPart('skirt', 0, eff); ctx.restore(); waist(); gmPart('chest', 0, eff);
  ctx.save(); ctx.translate(GM_NECK.x, GM_NECK.y); ctx.rotate(e.headA); ctx.translate(-GM_NECK.x, -GM_NECK.y); gmPart('head', 0, eff); ctx.restore();
  const [k, px, py, jx, jy] = GM.armF;
  ctx.translate(jx, jy); ctx.rotate(e.armA); ctx.translate(-px, -py);
  if (e.state === 'windup') {                        // what she throws, in her fist (behind the fingers), turned as it will fly
    ctx.save(); ctx.translate(GM_HAND.x, GM_HAND.y); ctx.rotate(-e.armA - e.leanA); ctx.scale(e.face / GM_S, 1 / GM_S);
    ctx.rotate(e.face * (e.armA + e.leanA)); const [ik, , , is, gx, gy] = ITEM[e.item] || ITEM.slipper; prop(ik, 0, 0, gx, gy, is); ctx.restore();
  }
  spr(k, 0, 0, eff);
  ctx.restore(); ctx.restore();
}
function say1(t, x, y, col) { ctx.font = '900 30px "Arial Black",sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 6; ctx.strokeStyle = '#000'; ctx.strokeText(t, x, y); ctx.fillStyle = col; ctx.fillText(t, x, y); }
function smallLabel(t, x, y) { ctx.font = '700 13px "Trebuchet MS",sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.strokeText(t, x, y); ctx.fillStyle = '#ffe27a'; ctx.fillText(t, x, y); }
function drawStar(x, y) {
  ctx.fillStyle = '#ffe27a'; ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 3 : 7; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
  ctx.fill();
}
/* grandma's items: his pictures (art/Characters, user 2026-12-15). [picture, its middle (opaque box centre), scale,
   where her fist holds it x,y]: a slipper ~37 px long (by the heel), skillet ~50 (the handle), rolling pin ~52 wide
   (a handle), jam jar ~28 tall (round its lower half), brick ~34 (one end) */
const ITEM = { slipper: ['iSlipper', 167, 87, .116, 285, 105], pin: ['iPin', 169, 116, .154, 38, 188], pan: ['iPan', 179, 118, .14, 318, 52],
  jar: ['iJar', 94, 127, .112, 94, 190], brick: ['iBrick', 144, 106, .128, 50, 118] };
/* grandpa's muzzle flash: his picture has a clear barrel-shaped hole (x 85..146, ~45 px tall, middle row 196); his
   gun's barrel (35 px thick on the gun-arm picture) goes into it and its end sits at the hole's end. s = scale on the
   gun-arm picture. Shown this long, 100% */
const MUZZLE = { ax: 146, ay: 196, s: 1, t: .12 };
/* the muzzle flash is drawn after everything on the play line, at the gun tip found while drawing grandpa this frame */
function drawMuzzles() {
  for (const e of ents) if (e.flash > 0 && e.flashM && e.flashT === G.t) {
    const m = MIP.muzzle, s = MUZZLE.s; if (!m) return;
    ctx.save(); ctx.setTransform(e.flashM);
    spr('muzzle', GP_TIP.x - MUZZLE.ax * s, GP_TIP.y - MUZZLE.ay * s, s * GP_S * K0, m[0].width * s, m[0].height * s); ctx.restore();
  }
}
function drawItemShape(type) { const [k, ax, ay, s] = ITEM[type] || ITEM.slipper; prop(k, 0, 0, ax, ay, s); }
/* --- the cow: his parts joined at joints. [picture, pivot on the part x,y, joint on the body x,y, scale, rest angle].
   All numbers are pixels of his pictures. The places were measured by fitting every part onto his whole-cow
   picture (all parts are cut at the same size, so scale 1, no turn); COW_O = the cow's centre on the body
   picture (the beam holds it there) --- */
const COW_O = { x: 345, y: 260 };
const COW_RIG = {
  legFB: ['cowLegFB', 90, 60, 549.2, 342.9, 1, 0],    // far front leg (behind the body)
  legBB: ['cowLegBB', 75, 30, 262.8, 397.4, 1, 0],    // far back leg
  tail: ['cowTail', 340, 150, 75.4, 137.3, 1, 0],
  udder: ['cowUdder', 160, 20, 228.6, 336.7, 1, 0],
  legBN: ['cowLegBN', 200, 70, 98, 312.9, 1, 0],      // near back leg (over the body)
  legFN: ['cowLegFN', 100, 60, 471.2, 246.9, 1, 0],   // near front leg
  head: ['cowHead', 140, 370, 606.1, 179.4, 1, 0]
};
const COW_LIDS = { x: 217.8, y: 107.7 };              // where the eyelids sit on the head picture
function cowPart(key, ang, eff, after) {
  const [k, px, py, jx, jy, sc, rest] = COW_RIG[key];
  ctx.save(); ctx.translate(jx, jy); ctx.rotate(rest + ang); ctx.scale(sc, sc); ctx.translate(-px, -py);
  spr(k, 0, 0, eff * sc); if (after) after(eff * sc);
  ctx.restore();
}
/* --- his long udder on a spring (user 2026-12-15). ud = how far it hangs past his picture (udder picture px),
   ua = its swing (rad). It is a weight under the body: it lags behind the body's own movement. Lifted: it stretches
   down a bit (and the kicking shakes it). A landing: it keeps going down, then bounces like a spring and settles.
   Falling free: it floats up a little. Stretched it gets a little thinner --- */
const UDDER = { len: 210, k: 330, c: 3.6, gain: .35, kA: 260, cA: 3.2, aGain: .02, hold: 24, kick: 5, min: -.12, max: .42, amax: .35, thin: .45 };
function udderSpring(e, dt) {
  if (!(dt > 0)) return;
  if (e.uy === undefined || Math.abs(e.y - e.uy) > 200 || Math.abs(e.x - e.ux) > 200) {   // first frame, or put somewhere new
    e.uy = e.y; e.ux = e.x; e.uvy = 0; e.uvx = 0; e.ud = e.ud || 0; e.udv = 0; e.ua = e.ua || 0; e.uav = 0; return;
  }
  const vy = (e.y - e.uy) / dt, vx = (e.x - e.ux) / dt;
  const ay = clamp((vy - e.uvy) / dt, -80000, 80000), ax = clamp((vx - e.uvx) / dt, -80000, 80000);
  e.uy = e.y; e.ux = e.x; e.uvy = vy; e.uvx = vx;
  const rest = e.state === 'held' ? UDDER.hold + Math.sin(G.t * 16 + 1) * UDDER.kick : 0;
  e.udv += (-UDDER.k * (e.ud - rest) - UDDER.c * e.udv - ay * UDDER.gain / COW_S) * dt;
  e.ud += e.udv * dt;
  e.ud = clamp(e.ud, -UDDER.len, 2 * UDDER.len);                 // only a safety net: the drawing eases off softly (drawUdder)
  e.uav += (-UDDER.kA * e.ua - UDDER.cA * e.uav + ax * e.face * UDDER.aGain) * dt;
  e.ua += e.uav * dt;
  if (Math.abs(e.ua) > UDDER.amax) { e.ua = Math.sign(e.ua) * UDDER.amax; e.uav *= -.3; }
}
function drawUdder(e, eff) {
  const x = (e.ud || 0) / UDDER.len, m = x > 0 ? UDDER.max : -UDDER.min;      // a hard landing stretches it long, but never past max
  const sy = 1 + m * Math.tanh(x / m), sx = 1 - (sy - 1) * UDDER.thin, [k, px, py, jx, jy] = COW_RIG.udder;
  ctx.save(); ctx.translate(jx, jy); ctx.rotate(e.ua || 0); ctx.scale(sx, sy); ctx.translate(-px, -py);
  spr(k, 0, 0, eff * Math.max(sx, sy)); ctx.restore();
}
function drawCow(e) {
  // the cow just stands (his picture's pose). In the beam: legs kick, and the eyelids go -> eyes wide open
  const t = G.t, held = e.state === 'held' || e.state === 'fly', eff = COW_S * K0;
  const leg = (i) => held ? Math.sin(t * 16 + i * 1.7) * .5 : 0;
  ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.rot); ctx.scale(e.face * COW_S, COW_S); ctx.translate(-COW_O.x, -COW_O.y);
  cowPart('legFB', leg(1), eff); cowPart('legBB', leg(0), eff);
  cowPart('tail', Math.sin(t * 2.6 + e.ph) * .22 + (held ? Math.sin(t * 13) * .35 : 0), eff);
  drawUdder(e, eff);
  spr('cowBody', 0, 0, eff);
  cowPart('legBN', leg(1), eff); cowPart('legFN', leg(0), eff);
  cowPart('head', held ? Math.sin(t * 9) * .15 : 0, eff, (ef) => { if (!held) spr('cowLids', COW_LIDS.x, COW_LIDS.y, ef); });
  ctx.restore();
}
function drawEnt(e) { if (e.kind === 'cow') drawCow(e); else drawHuman(e); }
function drawWellHands(e) {                    // last seconds in the well: the head comes up and the hands grab the rim
  if (e.st > 2.5) return;
  // the head comes up in front of the bucket (it is wider than the gap beside it); only what is above the front stones
  // shows (their edge, as in drawWellFront). The eye line goes from 38 below the rim to 6 above
  const gp = e.kind === 'grandpa', k = 1 - e.st / 2.5, ws = WELL.s;
  ctx.save(); ctx.translate(WELL.x - 173 * ws, WELL.top - 329 * ws); ctx.scale(ws, ws);
  ctx.beginPath(); ctx.moveTo(0, -600); ctx.lineTo(0, 327); ctx.lineTo(62, 327); ctx.quadraticCurveTo(175, 345, 290, 325);
  ctx.lineTo(373, 325); ctx.lineTo(373, -600); ctx.closePath(); ctx.clip(); ctx.scale(1 / ws, 1 / ws);
  ctx.translate(173 * ws + 3, 329 * ws + 38 - k * 44);
  if (gp) { ctx.scale(GP_S, GP_S); ctx.translate(-200, -215); gpPart('brim', 0, GP_S * K0); gpPart('head', 0, GP_S * K0); gpPart('hat', 0, GP_S * K0); }
  else { ctx.scale(GM_S, GM_S); ctx.translate(-205, -240); gmPart('head', 0, GM_S * K0); }   // her eyes: Grandmom.png y 240
  ctx.restore();
  // the fists on the rim, one each side of the head; the arm goes down, inside the well. His: the end of Layer 8 (turned
  // up), hers: her near arm upside down
  for (const [x, f] of [[WELL.x - 24, -1], [WELL.x + 30, 1]]) {
    ctx.save(); ctx.beginPath(); ctx.rect(x - 40, WELL.top - 60, 80, 66); ctx.clip(); ctx.translate(x, WELL.top - 4);
    if (gp) { ctx.scale(f * GP_S, GP_S); ctx.rotate(-Math.PI / 2); ctx.translate(-264, -65); spr('gpArmB', 0, 0, GP_S * K0); }
    else { ctx.scale(f * GM_S, GM_S); ctx.rotate(Math.PI); ctx.translate(-GM_HAND.x, -GM_HAND.y - 20); spr('gmArmF', 0, 0, GM_S * K0); }
    ctx.restore();
  }
}
/* --- the saucer: his Alien.png (alien + dome + saucer in one picture). SAUCER_O = the picture's point at S.x,S.y
   (middle of the rim). His eye picture has no iris: his Eyeball.png slides inside the eye white (EYE, picture px)
   towards what is happening below, so the alien seems to watch it --- */
const SAUCER_S = .19, SAUCER_O = { x: 502, y: 650 };
const EYE = { x: 527.5, y: 207, rx: 31, ry: 28 };     // eye white centre and how far the iris may move in it
function gazeTarget() {
  if (S.load) return grabPoint(S.load);                      // what it is lifting
  let best = null, bd = 1e9;
  for (const it of items) { const d = Math.hypot(it.x - S.x, it.y - S.y); if (d < bd) { bd = d; best = it; } }
  if (best) return best;                                     // a thrown thing coming at it
  for (const e of ents) if (e.state === 'aim' || e.state === 'windup') return { x: e.x, y: e.y - SHOULDER };   // who is about to shoot / throw
  const cow = ents.find((e) => e.kind === 'cow' && e.state === 'stand');
  return cow ? grabPoint(cow) : { x: S.x, y: GY };           // else the cow
}
function updateGaze(dt) {
  const t = gazeTarget(), a = S.tilt + S.rot, c = Math.cos(a), s = Math.sin(a);
  const lx = (EYE.x - SAUCER_O.x) * SAUCER_S, ly = (EYE.y - SAUCER_O.y) * SAUCER_S;
  const dx = t.x - (S.x + c * lx - s * ly), dy = t.y - (S.y + s * lx + c * ly);
  const ux = c * dx + s * dy, uy = -s * dx + c * dy, d = Math.hypot(ux, uy) || 1, k = Math.min(1, d / 150) / d;
  const f = Math.min(1, dt * 8);
  S.gx += (ux * k - S.gx) * f; S.gy += (uy * k - S.gy) * f;
}
/* crashed and landed (user 2026-12-14): stuck in the ground. It sinks DIG px more and everything below the play line is
   cut away, so its low rim looks buried. The tilted saucer reaches ~40 px below S.y, landed S.y = GY - 28, so ~20 px go under */
const DIG = 8;
function drawSaucer() {
  const bob = S.crashed ? 0 : Math.sin(G.t * 3) * 3;
  ctx.save();
  if (S.landed) { ctx.beginPath(); ctx.rect(S.x - 400, S.y - 600, 800, GY - (S.y - 600)); ctx.clip(); }
  ctx.translate(S.x, S.y + bob + (S.landed ? S.dig : 0)); ctx.rotate(S.tilt + S.rot);
  if (S.inv > 0 && S.inv < 50 && !S.crashed && Math.floor(G.t * 20) % 2) ctx.globalAlpha = .45;
  prop('alien', 0, 0, SAUCER_O.x, SAUCER_O.y, SAUCER_S);
  // crashed: his sad mouth over the grin. Its top-left pixel sits on Alien.png pixel (371, 209), 1:1 (found by
  // matching his two screenshots, 2026-12-14)
  if (S.crashed) prop('sadFace', (371 - SAUCER_O.x) * SAUCER_S, (209 - SAUCER_O.y) * SAUCER_S, 0, 0, SAUCER_S);
  prop('eyeball', (EYE.x + S.gx * EYE.rx - SAUCER_O.x) * SAUCER_S, (EYE.y + S.gy * EYE.ry - SAUCER_O.y) * SAUCER_S, 26, 26, SAUCER_S);
  ctx.restore();
}
function drawBeam() {
  if (!S.beam) return;
  const bob = Math.sin(G.t * 3) * 3, ax = S.x, ay = S.y + bob + 20;
  const by = S.load ? S.load.y + (S.load.kind === 'cow' ? COWY * .5 : 30) : Math.min(ay + TUNE.beamRange, GY);
  const h = Math.max(10, by - ay), w0 = 18, w1 = 18 + h * .28;
  const g = ctx.createLinearGradient(0, ay, 0, by); g.addColorStop(0, 'rgba(150,255,180,.45)'); g.addColorStop(1, 'rgba(150,255,180,.08)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(ax - w0, ay); ctx.lineTo(ax + w0, ay); ctx.lineTo(ax + w1, by); ctx.lineTo(ax - w1, by); ctx.fill();
  ctx.strokeStyle = 'rgba(210,255,220,.45)'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const k = ((G.t * .9 + i / 4) % 1), y = by - k * h, w = w1 + (w0 - w1) * k;
    ctx.beginPath(); ctx.ellipse(ax, y, w, 4, 0, 0, Math.PI * 2); ctx.stroke();
  }
}
function drawShots() {
  ctx.strokeStyle = '#ffe9a0'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const p of pellets) { ctx.beginPath(); ctx.moveTo(p.px - p.vx * .015, p.py - p.vy * .015); ctx.lineTo(p.x, p.y); ctx.stroke(); }
  ctx.lineCap = 'butt';
  for (const it of items) { ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.rot); drawItemShape(it.type); ctx.restore(); }
}
function drawParts() {
  for (const p of parts) {
    const k = p.life / p.max; ctx.globalAlpha = Math.min(1, k * 1.5);
    if (p.kind === 'spark' || p.kind === 'straw') {
      ctx.strokeStyle = p.col; ctx.lineWidth = p.r; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * .03, p.y - p.vy * .03); ctx.stroke();
    } else ell(p.x, p.y, p.r, p.r, p.col);
  }
  ctx.globalAlpha = 1;
}
function drawTexts() {
  ctx.textAlign = 'center';
  for (const t of texts) {
    const k = t.life / t.max, pop = k > .85 ? 1 + (k - .85) * 3 : 1;
    ctx.globalAlpha = Math.min(1, k * 2.5);
    ctx.font = `900 ${Math.round(t.size * pop)}px "Arial Black",sans-serif`;
    ctx.lineWidth = 6; ctx.strokeStyle = '#000'; ctx.strokeText(t.txt, t.x, t.y); ctx.fillStyle = t.col; ctx.fillText(t.txt, t.x, t.y);
  }
  ctx.globalAlpha = 1;
}
function drawHUD() {
  if (G.mode === 'title') return;
  /* two of his Board_01 boards: the saucer and its hits left (one small saucer each), the cow head and the cows */
  const hb = HUD_S, bw = 474 * hb, cy = 12 + 76 * hb, barX = 212 * hb, barW = 206 * hb;
  // his Blue alien.png in the board's round window (window centre 140,72, dark inside r ~53; his alien reaches 76 px
  // from its middle 66,64, so .69 keeps the horn tips inside the window) (user 2026-12-14)
  hudBoard(14); prop('blueAlien', 14 + 140 * hb, 12 + 72 * hb, 66, 64, .69 * hb);
  for (let i = 0; i < S.hp; i++) hudSaucer(14 + barX + barW * (i + .5) / TUNE.hp, cy, .043 * hb);
  const cx = (W - bw) / 2;
  hudBoard(cx); prop('cowHead', cx + 140 * hb, cy, 260, 242, .185 * hb);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `900 ${Math.round(48 * hb)}px "Arial Black",sans-serif`; ctx.fillStyle = '#5b3a1a';
  ctx.fillText(`${G.cows} / ${COWS_NEEDED}`, cx + barX + barW / 2, cy + 2); ctx.textBaseline = 'alphabetic';
  ctx.strokeStyle = '#000';
  if (G.hsVoid) { ctx.font = '700 14px "Trebuchet MS",sans-serif'; ctx.lineWidth = 4; const ny = 30 + 158 * hb; ctx.strokeText(T('noHS'), W / 2, ny); ctx.fillStyle = '#ffb39a'; ctx.fillText(T('noHS'), W / 2, ny); }
  if (G.mode === 'play' && G.grace > 0 && G.cows === 0) bigText(T('goal').replace('{n}', COWS_NEEDED), '#ffe27a', VH * .42);
  if (G.mode === 'won' || G.mode === 'reward') bigText(T('herd'), '#8dffa6', VH * .42);
  if (S.beamOff > 0 && !S.crashed && G.mode === 'play') {
    const bx = (S.x - CAM.x) * ZOOM, by = (S.y - CAM.y + 52) * ZOOM - VTOP0 + CAM.r;
    ctx.font = '900 16px "Arial Black",sans-serif'; ctx.lineWidth = 4; const bd = T('beamDown'); ctx.strokeText(bd, bx, by); ctx.fillStyle = '#ff8a6a'; ctx.fillText(bd, bx, by);
  }
  if (joy) {
    ctx.globalAlpha = .3; ell(joy.ox, joy.oy, 70, 70, '#fff'); ctx.globalAlpha = .6; ell(joy.ox + joy.dx, joy.oy + joy.dy, 28, 28, '#fff'); ctx.globalAlpha = 1;
  }
}
const HUD_S = .48;                               // his Board_01 (474 x 158) on the HUD (user: smaller, was .7)
function hudBoard(x) { if (MIP.hudBoard) spr('hudBoard', x, 12, HUD_S * K0, 474 * HUD_S, 158 * HUD_S); }
function hudSaucer(x, y, s) {                    // his saucer picture, small, with its eye
  prop('alien', x, y, 501, 413, s);
  prop('eyeball', x + (EYE.x - 501) * s, y + (EYE.y - 413) * s, 26, 26, s);
}
function bigText(t, col, y) {
  ctx.textAlign = 'center'; ctx.font = '900 56px "Arial Black",sans-serif'; ctx.lineWidth = 10; ctx.strokeStyle = '#000';
  ctx.strokeText(t, W / 2, y); ctx.fillStyle = col; ctx.fillText(t, W / 2, y);
}
const hiddenIn = (e) => e.state === 'well' || e.state === 'barrel' || e.state === 'hay' || e.state === 'chimney';
/* legs out of the chimney: the body is cut along the cap's top edge, so it is inside */
function drawChimneyLegs() {
  const o = deepOff(), E = CHIM.edge;
  for (const e of ents) if (e.state === 'chimney') {
    // everything above the cap's edge shows, also past its sides (kicking legs reach out further than the cap is wide)
    const a = E[0], b = E[E.length - 1];
    ctx.save(); ctx.beginPath(); ctx.moveTo(a[0] + o.x - 300, -2000); ctx.lineTo(a[0] + o.x - 300, a[1] + o.y + 1.5);
    for (const [x, y] of E) ctx.lineTo(x + o.x, y + o.y + 1.5);
    ctx.lineTo(b[0] + o.x + 300, b[1] + o.y + 1.5); ctx.lineTo(b[0] + o.x + 300, -2000); ctx.closePath(); ctx.clip(); drawEnt(e); ctx.restore();
  }
}
function draw() {
  ctx.setTransform(K0, 0, 0, K0, 0, 0);
  if (G.shake > 0) ctx.translate(rnd(-1, 1) * G.shake, rnd(-1, 1) * G.shake);
  drawSky();
  ctx.save(); ctx.translate(0, CAM.r - VTOP0); ctx.scale(ZOOM, ZOOM); ctx.translate(-CAM.x, -CAM.y); EFFK = ZOOM;   // the world, seen by the camera
  drawDeep(); drawChimneyLegs(); drawBarn(); drawTractor(); drawWellBack(); drawBarrelBack();
  ctx.save(); ctx.beginPath(); ctx.rect(-50, -50, WW + 100, GY + 50); ctx.clip();   // bodies stuck in barrel / hay / well
  for (const e of ents) if (hiddenIn(e) && e.state !== 'chimney') drawEnt(e);
  ctx.restore();
  drawWellFront(); drawBarrelFront(); drawHay();
  for (const e of ents) if (e.state === 'well') drawWellHands(e);
  for (const e of ents) if (!hiddenIn(e) && e !== S.load) drawEnt(e);
  drawBeam(); drawSaucer(); if (S.load) drawEnt(S.load);   // the load in front of the saucer: the cow goes up over it
  drawMuzzles();                                            // over every person, cow and prop
  drawShots(); drawParts(); drawTexts();
  ctx.restore(); EFFK = 1;
  drawFore();
  ctx.setTransform(K0, 0, 0, K0, 0, 0);
  drawHUD();
  if (G.flash > 0) { ctx.fillStyle = `rgba(255,60,40,${G.flash * .35})`; ctx.fillRect(0, 0, W, VH); }
}

/* ============================ START ============================ */
/* his UI sheet (art/UI): every element with data-sp="x,y,w,h" shows that piece of it, at any size */
const UI_SHEET = { src: encodeURI('art/UI/Colorful Farm Game UI.webp'), w: 1536, h: 1024 };
document.querySelectorAll('[data-sp]').forEach((el) => {
  const [x, y, w, h] = el.dataset.sp.split(',').map(Number), S2 = UI_SHEET;
  Object.assign(el.style, { backgroundImage: `url("${S2.src}")`, backgroundRepeat: 'no-repeat',
    backgroundSize: `${S2.w / w * 100}% ${S2.h / h * 100}%`,
    backgroundPosition: `${x / (S2.w - w) * 100}% ${y / (S2.h - h) * 100}%`, aspectRatio: `${w} / ${h}` });
  if (el.classList.contains('pnl')) el.style.setProperty('--ar', w / h);
});
$('tN').textContent = COWS_NEEDED; $('tBest').textContent = G.best;
resetWorld(); updateBar();
loadArt();
requestAnimationFrame(frame);
