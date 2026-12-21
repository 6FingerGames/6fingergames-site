/* SWIPE REFLEX v2: abstract feed reflex game, "juiced".
   sections: constants / state / audio+music / layout / cards / input / flow / rewards / fx / update / render / loop / hooks
   HS (Hard Steel Coin): ONE place only, reward.js (SwipeReward). Rule: combo 100 in a row, once per run. */
(() => {
'use strict';
if (typeof Lock === 'undefined' || !Lock.ok()) { if (typeof Lock !== 'undefined') Lock.block(); return; }
const DEV = !!(CFG.lock.allowLocalhost && /^(localhost|127\.0\.0\.1)$/.test(location.hostname));

// ---------- CONSTANTS ----------
const C = {
  ENTER_MS: 130,
  GAP_HIT_MS: 150, GAP_MISS_MS: 260,
  WINDOW_START: 1000, WINDOW_MIN: 430,
  SPEED_STEP: 0.10, SPEED_MAX: 2.4, PER_LEVEL: 5,
  LIVES: 3,
  MIRROR_LV: 3, TRAP_LV: 4, DOUBLE_LV: 5,
  SWIPE_PX: 28, TAP_MS: 300, TAP_DIST: 14,
  HUE_BASE: 205, HUE_STEP: 34,
  GOLD_MIN_LV: 2, GOLD_EVERY: 10, GOLD_CHANCE: 0.2, GOLD_MULT: 5,
  CLUTCH_FRAC: 0.12,
  HS_MIN_PLAY_MS: 40000,
  CONT_MIN_CARDS: 10, CONT_MAX: 2,
  COLORS: {
    left:'#38b6ff', right:'#ffb02e', tap:'#5dff8f',
    mirror:'#ff4fd8', double:'#ff6b4a', trap:'#8a8fa3',
    miss:'#ff4d5e', gold:'#ffd76a'
  },
  MEDALS: [
    {n:10, name:'SPARK',   color:'#5dff8f'},
    {n:25, name:'FLAME',   color:'#ffb02e'},
    {n:50, name:'BLAZE',   color:'#ff6b4a'},
    {n:75, name:'INFERNO', color:'#ff4fd8'},
    {n:100,name:'STEEL',   color:'#9fd8ff'}
  ],
  MAX_PARTICLES: 520
};
const CONFETTI = ['#ff4fd8','#38b6ff','#ffb02e','#5dff8f','#ffd76a','#ff6b4a'];

// ---------- STATE ----------
const S = {
  mode:'title',            // title | playing | paused | over | reward
  score:0, combo:0, bestCombo:0, lives:C.LIVES,
  correct:0, misses:0, level:1, speed:1,
  hue:C.HUE_BASE, hueTarget:C.HUE_BASE,
  card:null, queue:[], spawnIn:0, lastTypes:[],
  overAt:0, newBest:false, overTimer:null,
  best: +(localStorage.getItem('sr_best')||0),
  bestAll: +(localStorage.getItem('sr_bestcombo')||0),
  medalsEver: safeJSON(localStorage.getItem('sr_medals'),[]),
  muted: localStorage.getItem('sr_muted')==='1',
  shake:0, flash:0, flashColor:'#ff4d5e',
  time:0, forceNext:null,
  // v2
  freeze:0, slow:0, slowK:1, beat:0, punch:0, danger:0, hbT:0,
  heat:0, sinceGold:0, medalsRun:[], reactSum:0, reactN:0,
  playMs:0, hsDone:false, hsEarned:false, conts:0, bestAtStart:0, beatMsg:false,
  dragX:0, dragT:0, banner:null
};
function safeJSON(s,d){ try{ const v=JSON.parse(s); return v==null?d:v; }catch(e){ return d; } }
const particles=[], floaters=[], rings=[], lines=[];
let bgShapes=[];

// ---------- DOM ----------
const $=id=>document.getElementById(id);
const cv=$('game'), ctx=cv.getContext('2d');
const elScore=$('score'), elCombo=$('combo'), elLevel=$('level'), elLives=$('lives');
const ovTitle=$('ovTitle'), ovPause=$('ovPause'), ovEnd=$('ovEnd');
const ICON_SOUND='<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" stroke="none"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
const ICON_MUTED='<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" stroke="none"/><line x1="16" y1="9" x2="22" y2="15"/><line x1="22" y1="9" x2="16" y2="15"/></svg>';
for(let i=0;i<C.LIVES;i++){const d=document.createElement('div');d.className='life';elLives.appendChild(d);}
if(location.pathname.indexOf('/play/')===0) document.querySelectorAll('.homebtn').forEach(e=>e.classList.add('on'));  // a way back to the game list (site only)
const vib=ms=>{ try{ if(navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(ms); }catch(e){} };

// ---------- AUDIO + MUSIC ----------
let AC=null, master=null, lp=null, sfxG=null, musG=null, noiseBuf=null;
function audio(){
  if(AC) { if(AC.state==='suspended') AC.resume(); return AC; }
  try{
    AC=new (window.AudioContext||window.webkitAudioContext)();
    master=AC.createGain(); master.gain.value=S.muted?0:0.85;
    lp=AC.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=20000; lp.Q.value=0.7;
    const comp=AC.createDynamicsCompressor();
    sfxG=AC.createGain(); sfxG.gain.value=1; musG=AC.createGain(); musG.gain.value=0.5;
    sfxG.connect(lp); musG.connect(lp); lp.connect(master); master.connect(comp); comp.connect(AC.destination);
    noiseBuf=AC.createBuffer(1,AC.sampleRate*0.5,AC.sampleRate);
    const d=noiseBuf.getChannelData(0);
    for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
  }catch(e){ AC=null; }
  return AC;
}
function setMuted(m){
  S.muted=m; localStorage.setItem('sr_muted',m?'1':'0');
  if(master) master.gain.value=m?0:0.85;
  $('btnMute').innerHTML=m?ICON_MUTED:ICON_SOUND;
  $('btnMuteP').innerHTML=m?ICON_MUTED:ICON_SOUND;
  $('btnMute').classList.toggle('off',m);
  $('btnMuteP').classList.toggle('off',m);
}
function toneT(t,freq,type,dur,vol,slideTo,dest){
  if(!AC) return;
  const o=AC.createOscillator(), g=AC.createGain();
  o.type=type; o.frequency.setValueAtTime(freq,t);
  if(slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20,slideTo),t+dur);
  g.gain.setValueAtTime(0.0001,t);
  g.gain.exponentialRampToValueAtTime(vol,t+0.006);
  g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g); g.connect(dest||sfxG); o.start(t); o.stop(t+dur+0.05);
}
function noiseT(t,dur,vol,ftype,f0,f1,dest){
  if(!AC) return;
  const src=AC.createBufferSource(); src.buffer=noiseBuf;
  const f=AC.createBiquadFilter(); f.type=ftype;
  f.frequency.setValueAtTime(f0,t); if(f1!==f0) f.frequency.exponentialRampToValueAtTime(f1,t+dur);
  const g=AC.createGain();
  g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  src.connect(f); f.connect(g); g.connect(dest||sfxG); src.start(t); src.stop(t+dur+0.05);
}
const tone=(f,ty,d,v,delay=0,sl=null)=>{ if(AC) toneT(AC.currentTime+delay,f,ty,d,v,sl); };
const noise=(d,v,f0,f1,delay=0,ty='lowpass')=>{ if(AC) noiseT(AC.currentTime+delay,d,v,ty,f0,f1); };
// A minor pentatonic from A4, climbs with the combo
const PENTA=[0,3,5,7,10,12,15,17,19,22,24,27];
const hz=(base,st)=>base*Math.pow(2,st/12);
const sfx={
  hit(combo){ const f=hz(440,PENTA[Math.min(combo,PENTA.length-1)]);
    tone(f,'triangle',0.16,0.24); tone(f*2,'sine',0.1,0.08); noise(0.05,0.07,7000,3000,0,'highpass'); },
  swipe(){ noise(0.09,0.06,2500,900,0,'bandpass'); },
  doubleTick(){ tone(880,'sine',0.06,0.14); },
  miss(){ noise(0.3,0.34,1600,160); tone(110,'sine',0.35,0.34,0,38); tone(330,'sawtooth',0.4,0.12,0,70); },
  level(){ [440,554,659,880,1108].forEach((f,i)=>tone(f,'triangle',0.14,0.16,i*0.055)); },
  spawn(){ noise(0.035,0.04,6000,3000); },
  trap(){ tone(660,'sine',0.1,0.13); tone(880,'sine',0.12,0.13,0.09); },
  start(){ tone(300,'sine',0.16,0.2,0,640); },
  over(){ tone(220,'sawtooth',0.6,0.15,0,70); noise(0.5,0.14,900,100,0.05); },
  gold(){ [1319,1568,1976,2637,3136].forEach((f,i)=>tone(f,'sine',0.22,0.13,i*0.045)); noise(0.25,0.06,9000,5000,0,'highpass'); },
  clutch(){ tone(1760,'sine',0.25,0.13); tone(2349,'sine',0.3,0.1,0.06); },
  heal(){ [523,659,784,1046,1318].forEach((f,i)=>tone(f,'triangle',0.2,0.15,i*0.07)); },
  heart(){ tone(70,'sine',0.14,0.45,0,40); tone(70,'sine',0.14,0.35,0.16,40); },
  medal(i){ const seq=[0,4,7,12,16,19,24]; for(let k=0;k<3+i;k++) tone(hz(392,seq[k%seq.length]+(k>6?12:0)),'triangle',0.28,0.17,k*0.07);
    tone(hz(196,0),'sawtooth',0.7,0.1,0,hz(196,7)); noise(0.5,0.1,6000,800,0); },
  steel(){ [0,4,7,12,16,19,24,28,31].forEach((s,k)=>tone(hz(392,s),'triangle',0.5,0.18,k*0.08)); tone(98,'sawtooth',1.2,0.2,0,196); }
};
// music: a 16-step loop, layers join as the level climbs, tempo climbs too
const MU={on:false,step:0,next:0,timer:0,beats:[]};
const ROOTS=[55,55,43.65,49];
const ARP=[0,3,5,7,10,12,10,7,5,3,0,7];
function bpm(){ return 112+Math.min(S.level-1,14)*3.6; }
function musicStart(){
  if(!AC||MU.on) return; MU.on=true; MU.step=0; MU.beats.length=0; MU.next=AC.currentTime+0.06;
  musG.gain.cancelScheduledValues(AC.currentTime); musG.gain.setValueAtTime(0.0001,AC.currentTime); musG.gain.linearRampToValueAtTime(0.5,AC.currentTime+0.5);
  MU.timer=setInterval(musicTick,25);
}
function musicStop(){ clearInterval(MU.timer); MU.on=false; }
function musicTick(){
  if(!AC||S.mode==='paused') return;
  while(MU.next<AC.currentTime+0.14){ playStep(MU.step,MU.next); MU.next+=60/bpm()/4; MU.step++; }
}
function playStep(n,t){
  const s=n%16, bar=Math.floor(n/16)%4, lv=S.level, root=ROOTS[bar];
  if(s%4===0){ // kick
    toneT(t,150,'sine',0.2,0.85,42,musG); MU.beats.push(t);
  } else if(lv>=5 && s===10) toneT(t,150,'sine',0.16,0.6,42,musG);
  if(s%2===1 || lv>=6) noiseT(t,0.04,s%2===1?0.16:0.07,'highpass',7500,7500,musG);
  if(lv>=3 && (s===4||s===12)) noiseT(t,0.13,0.3,'bandpass',1700,1200,musG);
  if([0,3,6,10,12,14].includes(s)){ // bass
    const f=root*(s===6||s===14?2:1);
    const o=AC.createOscillator(), g=AC.createGain(), f2=AC.createBiquadFilter();
    o.type='sawtooth'; o.frequency.value=f; f2.type='lowpass'; f2.frequency.setValueAtTime(900,t); f2.frequency.exponentialRampToValueAtTime(200,t+0.2);
    g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.26,t+0.01); g.gain.exponentialRampToValueAtTime(0.0001,t+0.22);
    o.connect(f2); f2.connect(g); g.connect(musG); o.start(t); o.stop(t+0.25);
  }
  if(lv>=3 && (s%2===0 || lv>=8)){ // arp lead
    const k=(n>>(lv>=8?0:1))%ARP.length, st=ARP[k]+(bar===2?-4:bar===3?-2:0);
    toneT(t,hz(220,st+(lv>=10&&s%8===0?12:0)),'square',0.11,lv>=8?0.045:0.06,null,musG);
  }
}
function muffle(on){ if(!AC) return; const t=AC.currentTime;
  lp.frequency.cancelScheduledValues(t);
  if(on){ lp.frequency.setValueAtTime(lp.frequency.value,t); lp.frequency.exponentialRampToValueAtTime(380,t+0.06);
          lp.frequency.setTargetAtTime(20000,t+0.45,0.18); }
  else lp.frequency.setTargetAtTime(20000,t,0.05);
}

// ---------- LAYOUT ----------
let W=0,H=0,DPR=1, L={};
function resize(){
  DPR=Math.min(window.devicePixelRatio||1,1.5);
  W=window.innerWidth; H=window.innerHeight;
  cv.width=Math.round(W*DPR); cv.height=Math.round(H*DPR);
  cv.style.width=W+'px'; cv.style.height=H+'px';
  const topH=64, padH=110;
  const availH=H-topH-padH;
  const cw=Math.min(430, W-36, availH*0.74);
  const ch=cw*1.26;
  L={cw, ch, cx:W/2, cy:topH+availH*0.46, topH, padH};
  initBg();
}
function initBg(){
  bgShapes=[];
  for(let i=0;i<14;i++){
    bgShapes.push({
      x:Math.random()*W, y:Math.random()*H,
      r:14+Math.random()*46, sides:3+Math.floor(Math.random()*4),
      rot:Math.random()*6.28, vr:(Math.random()-.5)*0.4,
      vx:(Math.random()-.5)*14, vy:8+Math.random()*22,
      a:0.05+Math.random()*0.08
    });
  }
}
window.addEventListener('resize',resize);

// ---------- CARDS ----------
function pickType(){
  if(S.forceNext){ const t=S.forceNext; S.forceNext=null; return t; }
  const lv=S.level, r=Math.random();
  let t;
  if(lv>=C.DOUBLE_LV && r<0.16) t='double';
  else if(lv>=C.TRAP_LV && r<0.30) t='trap';
  else if(lv>=C.MIRROR_LV && r<0.48) t='mirror';
  else t=['left','right','tap'][Math.floor(Math.random()*3)];
  const lt=S.lastTypes;
  if(lt.length>=2 && lt[lt.length-1]===t && lt[lt.length-2]===t)
    t = t==='left'?'right' : t==='right'?'left' : 'tap';
  if(t==='trap' && lt[lt.length-1]==='trap') t='tap';
  return t;
}
function makeCard(type){
  const shownDir = Math.random()<0.5?'L':'R';
  let required, color;
  switch(type){
    case 'left': required='L'; color=C.COLORS.left; break;
    case 'right': required='R'; color=C.COLORS.right; break;
    case 'tap': required='T'; color=C.COLORS.tap; break;
    case 'mirror': required=shownDir==='L'?'R':'L'; color=C.COLORS.mirror; break;
    case 'double': required='T'; color=C.COLORS.double; break;
    case 'trap': required=null; color=C.COLORS.trap; break;
  }
  S.lastTypes.push(type); if(S.lastTypes.length>4) S.lastTypes.shift();
  // a golden card: a surprise on a plain card, quick prize for a quick hit
  S.sinceGold++;
  const golden=(type==='left'||type==='right'||type==='tap') && S.level>=C.GOLD_MIN_LV && S.sinceGold>=C.GOLD_EVERY && Math.random()<C.GOLD_CHANCE;
  if(golden) S.sinceGold=0;
  return {
    type, required, shownDir, color, golden,
    state:'enter', t:0, activeT:0, taps:0,
    windowMs: Math.max(C.WINDOW_MIN, C.WINDOW_START/S.speed)*(golden?0.85:1),
    exit:null, exitT:0, halfSeed:Math.random()*10, dx0:0
  };
}
function spawnCard(){
  const type=S.queue.shift();
  S.queue.push(pickType());
  S.card=makeCard(type);
  sfx.spawn();
}
function refillQueue(){
  S.queue=[]; S.lastTypes=[];
  for(let i=0;i<3;i++) S.queue.push(pickType());
}
function cardAccepts(){
  const c=S.card;
  return c && (c.state==='active' || (c.state==='enter' && c.t>C.ENTER_MS*0.55));
}
function remainingFrac(){
  const c=S.card;
  if(!c || c.state!=='active') return 1;
  return Math.max(0, 1 - c.activeT/c.windowMs);
}

// ---------- INPUT ----------
function press(action){ // 'L' | 'R' | 'T'
  audio();
  if(S.mode==='title'){ startGame(); return; }
  if(S.mode==='over'){ if(performance.now()-S.overAt>450) restart(); return; }
  if(S.mode!=='playing') return;
  padFlash(action);
  if(!cardAccepts()) return;
  const c=S.card;
  if(action!=='T') sfx.swipe();
  if(c.type==='trap'){ resolveMiss('trap'); return; }
  if(c.type==='double'){
    if(action==='T'){
      c.taps++;
      if(c.taps>=2) resolveHit();
      else { sfx.doubleTick(); burst(L.cx,L.cy,c.color,8,140); vib(8); }
    } else resolveMiss('wrong');
    return;
  }
  if(action===c.required) resolveHit(); else resolveMiss('wrong');
}
function padFlash(a){
  const el = a==='L'?$('padL') : a==='R'?$('padR') : $('padT');
  el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit');
  setTimeout(()=>el.classList.remove('hit'),130);
}
window.addEventListener('keydown',e=>{
  if(ovAbout.classList.contains('show')){ if(e.key==='Escape'){ closeAbout(); e.preventDefault(); } return; }
  if(e.repeat || (typeof SwipeReward!=="undefined"&&SwipeReward.open)) return;
  const k=e.key;
  if(k==='ArrowLeft'||k==='a'||k==='A'){ e.preventDefault(); press('L'); }
  else if(k==='ArrowRight'||k==='d'||k==='D'){ e.preventDefault(); press('R'); }
  else if(k===' '||k==='ArrowDown'||k==='s'||k==='S'||k==='Enter'){ e.preventDefault(); press('T'); }
  else if(k==='p'||k==='P'||k==='Escape'){ togglePause(); }
  else if(k==='m'||k==='M'){ setMuted(!S.muted); }
  else if(k==='f'||k==='F'){ toggleFull(); }
  else if(k==='r'||k==='R'){ if(S.mode==='over'||S.mode==='paused') restart(); }
});
[['padL','L'],['padR','R'],['padT','T']].forEach(([id,a])=>{
  $(id).addEventListener('pointerdown',e=>{ e.preventDefault(); press(a); });
});
// swipe / tap on canvas: the card follows the finger
let ptr=null;
cv.addEventListener('pointerdown',e=>{
  ptr={x:e.clientX,y:e.clientY,t:performance.now(),done:false,id:e.pointerId};
  try{ cv.setPointerCapture(e.pointerId); }catch(_){}
});
cv.addEventListener('pointermove',e=>{
  if(!ptr||ptr.done||e.pointerId!==ptr.id) return;
  const dx=e.clientX-ptr.x, dy=e.clientY-ptr.y;
  S.dragT=Math.max(-90,Math.min(90,dx*0.8));
  if(Math.abs(dx)>C.SWIPE_PX && Math.abs(dx)>Math.abs(dy)*1.2){
    ptr.done=true; if(S.card) S.card.dx0=S.dragX; press(dx<0?'L':'R'); S.dragT=0;
  }
});
function ptrEnd(e){
  if(!ptr||e.pointerId!==ptr.id) return;
  const dx=e.clientX-ptr.x, dy=e.clientY-ptr.y, dt=performance.now()-ptr.t;
  if(!ptr.done && dt<C.TAP_MS && Math.hypot(dx,dy)<C.TAP_DIST) press('T');
  ptr=null; S.dragT=0;
}
cv.addEventListener('pointerup',ptrEnd);
cv.addEventListener('pointercancel',()=>{ ptr=null; S.dragT=0; });
cv.addEventListener('contextmenu',e=>e.preventDefault());
ovTitle.addEventListener('pointerdown',e=>{ if(e.target===ovTitle) startGame(); });
ovEnd.addEventListener('pointerdown',e=>{ if(e.target===ovEnd && performance.now()-S.overAt>450) restart(); });

$('btnPlay').addEventListener('click',startGame);
$('btnAgain').addEventListener('click',()=>restart());
$('btnPause').addEventListener('click',togglePause);
$('btnResume').addEventListener('click',togglePause);
$('btnRestartP').addEventListener('click',()=>restart());
$('btnMute').addEventListener('click',()=>{ audio(); setMuted(!S.muted); });
$('btnMuteP').addEventListener('click',()=>{ audio(); setMuted(!S.muted); });
$('btnFull').addEventListener('click',toggleFull);
$('btnFullP').addEventListener('click',toggleFull);
$('btnCont').addEventListener('click',continueByAd);
// About: who made it, then the studio's contacts and pages (each opens in a new tab; an empty link in CFG is left out)
const ovAbout=$('ovAbout');
(function buildAbout(){
  const a=CFG.about; if(!a) return;
  const link=(href,name,what)=>href?'<a href="'+href+'" target="_blank" rel="noopener"><b>'+name+'</b><span>'+what+'</span></a>':'';
  $('aboutBy').textContent='This game was made by '+(a.author||a.studio)+' and is the property of '+a.studio+'.';
  $('aboutLinks').innerHTML=link(a.email&&'mailto:'+a.email,'E-mail',a.email)+link(a.youtube,'YouTube','@6FingerGames')+link(a.tiktok,'TikTok','@6fingergames')+
    link(a.itch,'itch.io',a.itch&&a.itch.replace(/^https?:\/\//,'').replace(/\/$/,''))+link(a.fab,'Fab','NEW VISION PRODUCTION')+link(a.site,'6fingergames.com','');
})();
function openAbout(){ ovAbout.classList.add('show'); }
function closeAbout(){ ovAbout.classList.remove('show'); }
document.querySelectorAll('[data-about]').forEach(b=>b.addEventListener('click',openAbout));
$('btnAboutBack').addEventListener('click',closeAbout);
ovAbout.addEventListener('pointerdown',e=>{ if(e.target===ovAbout) closeAbout(); });
function toggleFull(){
  try{
    if(document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen();
  }catch(e){}
}
function togglePause(){
  if(S.mode==='playing'){ S.mode='paused'; ovPause.classList.add('show'); musicStop(); }
  else if(S.mode==='paused'){ S.mode='playing'; ovPause.classList.remove('show'); audio(); musicStart(); }
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden && S.mode==='playing') togglePause();
});

// ---------- FLOW ----------
function startGame(){
  audio(); sfx.start();
  resetRun();
  S.mode='playing';
  ovTitle.classList.remove('show'); ovEnd.classList.remove('show'); ovPause.classList.remove('show');
  spawnCard();
  syncHud();
  musicStart();
  if(typeof SwipeReward!=="undefined") SwipeReward.begin();      // the server's paid clock starts
}
function restart(){ musicStop(); startGame(); }
function resetRun(){
  clearTimeout(S.overTimer); S.overTimer=null;
  S.score=0; S.combo=0; S.bestCombo=0; S.lives=C.LIVES;
  S.correct=0; S.misses=0; S.level=1; S.speed=1;
  S.hueTarget=C.HUE_BASE; S.card=null; S.spawnIn=0;
  S.newBest=false; S.shake=0; S.flash=0;
  S.freeze=0; S.slow=0; S.slowK=1; S.punch=0; S.danger=0; S.heat=0; S.sinceGold=0;
  S.medalsRun=[]; S.reactSum=0; S.reactN=0; S.playMs=0; S.hsDone=false; S.hsEarned=false;
  S.conts=0; S.bestAtStart=S.best; S.beatMsg=false; S.banner=null; S.dragX=0; S.dragT=0;
  particles.length=0; floaters.length=0; rings.length=0; lines.length=0;
  muffle(false);
  refillQueue();
}
function say(text,color,size,dy){ floaters.push({x:L.cx,y:L.cy-L.ch*(dy||0.62),vy:-40,text,color,life:1,max:1,size:size||34}); }
function levelUp(){
  S.level++;
  S.speed=Math.min(C.SPEED_MAX, 1+(S.level-1)*C.SPEED_STEP);
  S.hueTarget=(C.HUE_BASE+(S.level-1)*C.HUE_STEP)%360;
  sfx.level();
  rings.push({x:L.cx,y:L.cy,r:30,vr:620,color:C.COLORS.gold,life:0.55,max:0.55,width:5});
  floaters.push({x:L.cx,y:L.cy-L.ch*0.62,vy:-46,text:'LV '+S.level,color:C.COLORS.gold,life:0.9,max:0.9,size:30});
  if(S.level%3===0) say('FASTER!', '#ff4fd8', 30, 0.5);
}
function heatOf(n){ return n>=75?4 : n>=50?3 : n>=25?2 : n>=10?1 : 0; }
function medalAward(m,idx){
  S.medalsRun.push(m.n);
  if(S.medalsEver.indexOf(m.n)<0){ S.medalsEver.push(m.n); localStorage.setItem('sr_medals',JSON.stringify(S.medalsEver)); }
  S.banner={text:m.name,sub:m.n+' IN A ROW',color:m.color,life:1.7,max:1.7};
  S.freeze=m.n>=100?120:70; S.slow=0.45; S.slowK=0.35; S.flash=0.35; S.flashColor='#ffffff';
  S.score+=m.n*5; S.shake=Math.max(S.shake,10);
  confetti(L.cx,L.cy,40+idx*24);
  rings.push({x:L.cx,y:L.cy,r:20,vr:900,color:m.color,life:0.7,max:0.7,width:8});
  if(m.n===100) sfx.steel(); else sfx.medal(idx);
  if(m.n===25||m.n===75){ if(S.lives<C.LIVES){ S.lives++; setTimeout(()=>{ sfx.heal(); say('+1 LIFE','#ff7a8a',32,0.4); },420); } }
  vib([30,40,60]);
}
function resolveHit(){
  const c=S.card;
  S.combo++; S.correct++;
  S.bestCombo=Math.max(S.bestCombo,S.combo);
  const mult=Math.min(5,1+Math.floor(S.combo/5));
  const rem=c.state==='active'?remainingFrac():1;
  const react=c.state==='active'?c.activeT:0;
  S.reactSum+=react; S.reactN++;
  const clutch=c.state==='active' && rem<C.CLUTCH_FRAC && c.type!=='trap';
  const fast=c.state==='active' && c.activeT<c.windowMs*0.28 && c.type!=='trap';
  let pts=10*mult*(c.golden?C.GOLD_MULT:1);
  if(clutch) pts+=25; else if(fast) pts+=5*mult;
  S.score+=pts;
  if(c.type==='trap') sfx.trap(); else sfx.hit(S.combo);
  const flyDir = c.type==='trap' ? 'down' : (c.required==='L'?'left':c.required==='R'?'right':'up');
  c.state='exit'; c.exit={kind:'hit',dir:flyDir}; c.exitT=0;
  burst(L.cx,L.cy,c.color,26+S.heat*6,340+S.heat*40);
  rings.push({x:L.cx,y:L.cy,r:20,vr:520,color:c.color,life:0.35,max:0.35,width:4});
  floaters.push({x:L.cx,y:L.cy-L.ch*0.34,vy:-70,text:'+'+pts,color:c.golden?C.COLORS.gold:c.color,life:0.7,max:0.7,size:24});
  S.punch=Math.min(0.05,S.punch+0.018+S.heat*0.004);
  vib(c.golden?[10,20,10]:8);
  if(c.golden){ sfx.gold(); confetti(L.cx,L.cy,46); S.freeze=Math.max(S.freeze,55); say('GOLD ×'+C.GOLD_MULT,C.COLORS.gold,38,0.55); S.flash=Math.max(S.flash,0.18); S.flashColor='#ffd76a'; }
  if(clutch){ sfx.clutch(); say('CLUTCH!','#ff4d5e',34,0.5); S.slow=0.25; S.slowK=0.4; S.freeze=Math.max(S.freeze,40); }
  else if(fast && !c.golden){ floaters.push({x:L.cx,y:L.cy+L.ch*0.36,vy:-30,text:Math.round(react)+' ms',color:'#9fd8ff',life:0.6,max:0.6,size:16}); }
  if(S.combo>0 && S.combo%5===0 && !C.MEDALS.some(m=>m.n===S.combo)){
    floaters.push({x:L.cx,y:L.cy-L.ch*0.5,vy:-40,text:'×'+S.combo,color:C.COLORS.gold,life:0.9,max:0.9,size:40});
    S.flash=Math.max(S.flash,0.22); S.flashColor='#ffffff'; S.freeze=Math.max(S.freeze,35);
  }
  const mIdx=C.MEDALS.findIndex(m=>m.n===S.combo);
  if(mIdx>=0) medalAward(C.MEDALS[mIdx],mIdx);
  const nh=heatOf(S.combo);
  if(nh>S.heat && mIdx<0){ say(['','HOT!','ON FIRE!','UNSTOPPABLE!','LEGEND!'][nh],C.MEDALS[Math.max(0,nh-1)].color,34,0.5); }
  S.heat=nh;
  if(!S.beatMsg && S.bestAtStart>0 && S.score>S.bestAtStart){ S.beatMsg=true; say('NEW BEST!','#ffd76a',36,0.45); sfx.gold(); }
  if(S.correct%C.PER_LEVEL===0) levelUp();
  S.spawnIn=C.GAP_HIT_MS;
  syncHud(true);
  if(S.combo>=SwipeReward.COMBO && !S.hsDone){ S.hsDone=true; giveHS(); }
}
function giveHS(){
  if(S.playMs<C.HS_MIN_PLAY_MS) return;             // a 100-card streak cannot honestly take less than this
  S.hsEarned=true;
  setTimeout(()=>{
    if(S.mode!=='playing') return;
    S.mode='reward'; musicStop();
    SwipeReward.give(()=>{ if(S.mode==='reward'){ S.mode='playing'; audio(); musicStart(); } });
  },900);
}
function resolveMiss(reason){
  const c=S.card;
  const had=S.combo;
  S.misses++; S.combo=0; S.lives--; S.heat=0;
  sfx.miss(); muffle(true); vib([60,30,60]);
  S.shake=16; S.flash=0.45; S.flashColor=C.COLORS.miss; S.punch=-0.03;
  S.slow=S.lives<=0?0.7:0.4; S.slowK=S.lives<=0?0.18:0.3;
  c.state='exit'; c.exit={kind:'tear'}; c.exitT=0;
  burst(L.cx,L.cy,C.COLORS.miss,16,240);
  floaters.push({x:L.cx,y:L.cy-L.ch*0.34,vy:-50,
    text: reason==='slow'?'SLOW': reason==='trap'?'TRAP!':'WRONG',
    color:C.COLORS.miss,life:0.7,max:0.7,size:22});
  if(had>=10) floaters.push({x:L.cx,y:L.cy-L.ch*0.5,vy:-24,text:'STREAK LOST: '+had,color:'#9aa0b5',life:1.1,max:1.1,size:18});
  S.spawnIn=C.GAP_MISS_MS;
  syncHud();
  if(S.lives<=0){ S.overTimer=setTimeout(gameOver,520); }
}
function gameOver(){
  if(S.mode!=='playing' || S.lives>0) return;
  S.mode='over'; S.overAt=performance.now();
  musicStop(); sfx.over();
  if(S.score>S.best){ S.best=S.score; S.newBest=true; localStorage.setItem('sr_best',S.best); }
  if(S.bestCombo>S.bestAll){ S.bestAll=S.bestCombo; localStorage.setItem('sr_bestcombo',S.bestAll); }
  $('endScore').textContent=S.score;
  $('stCombo').textContent=S.bestCombo;
  $('stCards').textContent=S.correct;
  $('stReact').textContent=S.reactN?Math.round(S.reactSum/S.reactN):'-';
  $('stBest').textContent=S.best;
  $('newBest').classList.toggle('show',S.newBest);
  $('titleBest').textContent=S.best;
  // medals + the chase toward the steel coin
  const mw=$('medals'); mw.innerHTML='';
  C.MEDALS.forEach(m=>{
    const d=document.createElement('div'); d.className='medal';
    d.style.setProperty('--mc',m.color);
    if(S.medalsEver.indexOf(m.n)>=0) d.classList.add('got');
    if(S.medalsRun.indexOf(m.n)>=0) d.classList.add('new');
    d.innerHTML='<b>'+m.n+'</b>'+m.name.slice(0,4);
    mw.appendChild(d);
  });
  $('stkBest').textContent=S.bestAll;
  $('streakFill').style.width='0%'; setTimeout(()=>{ $('streakFill').style.width=Math.min(100,S.bestAll)+'%'; },60);
  const nx=C.MEDALS.find(m=>m.n>S.bestAll);
  $('nextMedal').textContent=S.hsEarned?'STEEL COIN EARNED!':(nx?'NEXT: '+nx.name+' at '+nx.n+'  (your best '+S.bestAll+')':'');
  const canCont=typeof FGAds!=="undefined" && FGAds.available() && S.conts<C.CONT_MAX && S.correct>=C.CONT_MIN_CARDS;
  $('btnCont').hidden=!canCont;
  ovEnd.classList.add('show');
}
async function continueByAd(){
  if(S.mode!=="over" || typeof FGAds==="undefined") return;
  const r=await FGAds.reward('continue');
  if(!r.ok || S.mode!=='over') return;                // the reward only after a watched ad
  S.conts++; S.lives=1; S.mode='playing'; S.card=null; S.spawnIn=400; S.combo=0; S.heat=0;
  ovEnd.classList.remove('show'); muffle(false); audio(); musicStart(); syncHud();
  say('ONE MORE LIFE','#ff7a8a',34,0.5);
}
function syncHud(pop=false){
  elScore.textContent=S.score;
  elCombo.textContent=S.combo>0?'×'+S.combo:'';
  elCombo.classList.toggle('hot',S.combo>=10);
  if(pop){ elCombo.classList.remove('pop'); void elCombo.offsetWidth; elCombo.classList.add('pop'); }
  elLevel.textContent='LV '+S.level;
  [...elLives.children].forEach((el,i)=>el.classList.toggle('lost',i>=S.lives));
}
if(typeof FGAds!=="undefined") FGAds.init({
  onStart:()=>{ if(AC&&AC.state==='running') AC.suspend(); },
  onEnd:()=>{ if(AC&&AC.state==='suspended') AC.resume(); }
});

// ---------- PARTICLES ----------
function burst(x,y,color,n,spd){
  for(let i=0;i<n;i++){
    if(particles.length>=C.MAX_PARTICLES) break;
    const a=Math.random()*6.283, v=spd*(0.35+Math.random()*0.85);
    particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,
      life:0.45+Math.random()*0.4, max:0.85, color,
      size:2+Math.random()*4, kind:Math.random()<0.4?'streak':'dot',
      rot:Math.random()*6.28, vr:(Math.random()-.5)*10});
  }
}
function confetti(x,y,n){
  for(let i=0;i<n;i++){
    if(particles.length>=C.MAX_PARTICLES) break;
    const a=-Math.PI/2+(Math.random()-.5)*2.4, v=300+Math.random()*560;
    particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1.1+Math.random()*0.9,max:2,
      color:CONFETTI[i%CONFETTI.length],size:5+Math.random()*5,kind:'conf',rot:Math.random()*6.28,vr:(Math.random()-.5)*16});
  }
}
function updateFx(dt){
  for(let i=particles.length-1;i>=0;i--){
    const p=particles[i];
    p.life-=dt; if(p.life<=0){ particles.splice(i,1); continue; }
    if(p.kind==='ember'){ p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy-=60*dt; continue; }
    p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=(p.kind==='conf'?520:680)*dt; p.vx*=Math.pow(p.kind==='conf'?0.3:0.14,dt);
    p.rot+=p.vr*dt;
  }
  for(let i=floaters.length-1;i>=0;i--){
    const f=floaters[i]; f.life-=dt; f.y+=f.vy*dt;
    if(f.life<=0) floaters.splice(i,1);
  }
  for(let i=rings.length-1;i>=0;i--){
    const r=rings[i]; r.life-=dt; r.r+=r.vr*dt;
    if(r.life<=0) rings.splice(i,1);
  }
  const fast=Math.max(0,S.speed-1.25);
  if(S.mode==='playing' && S.speed>1.25 && Math.random()<dt*22*(S.speed-1)){
    const side=Math.random()<0.5;
    lines.push({x:side?Math.random()*W*0.18:W-Math.random()*W*0.18,
      y:-40, v:900+Math.random()*700*S.speed, len:50+Math.random()*90, life:1.2});
  }
  for(let i=lines.length-1;i>=0;i--){
    const l=lines[i]; l.y+=l.v*dt; l.life-=dt;
    if(l.y>H+60||l.life<=0) lines.splice(i,1);
  }
  // fire around the card: grows with the streak
  if(S.mode==='playing' && S.heat>=2 && S.card && S.card.state!=='exit' && Math.random()<dt*S.heat*26){
    const side=Math.random()<0.5?-1:1;
    particles.push({x:L.cx+side*L.cw*0.5*Math.random()+ (Math.random()-.5)*20,y:L.cy+L.ch*0.35*(Math.random()*2-1),
      vx:(Math.random()-.5)*40,vy:-80-Math.random()*120,life:0.6+Math.random()*0.4,max:1,
      color:S.heat>=4?'#ff4fd8':S.heat===3?'#ff6b4a':'#ffb02e',size:3+Math.random()*4,kind:'ember',rot:0,vr:0});
  }
  S.shake=Math.max(0,S.shake-dt*46);
  S.flash=Math.max(0,S.flash-dt*1.7);
  S.beat=Math.max(0,S.beat-dt*5);
  S.punch+=(0-S.punch)*Math.min(1,dt*9);
  S.danger=Math.max(0,S.danger-dt*1.6);
  if(S.banner){ S.banner.life-=dt; if(S.banner.life<=0) S.banner=null; }
  S.dragX+=(S.dragT-S.dragX)*Math.min(1,dt*18);
  let dh=((S.hueTarget-S.hue+540)%360)-180;
  S.hue=(S.hue+dh*Math.min(1,dt*2.2)+360)%360;
  for(const b of bgShapes){
    b.x+=b.vx*dt; b.y+=b.vy*dt*S.speed; b.rot+=b.vr*dt;
    if(b.y>H+b.r){ b.y=-b.r; b.x=Math.random()*W; }
    if(b.x<-b.r) b.x=W+b.r; if(b.x>W+b.r) b.x=-b.r;
  }
  if(AC && MU.beats.length){ const now=AC.currentTime; while(MU.beats.length&&MU.beats[0]<=now){ MU.beats.shift(); S.beat=1; } }
}

// ---------- UPDATE ----------
// dt = real time (the card's own clock: always fair), dtFx = scaled by slow motion (effects, exits, gaps)
function update(dt,dtFx){
  S.time+=dt;
  updateFx(dtFx);
  if(S.mode!=='playing') return;
  S.playMs+=dt*1000;
  // last life: the heart beats, the edges pulse
  if(S.lives===1 && S.card){ S.hbT-=dt; if(S.hbT<=0){ S.hbT=0.85; S.danger=1; sfx.heart(); } }
  const c=S.card;
  if(c){
    if(c.state==='enter'){
      c.t+=dt*1000;
      if(c.t>=C.ENTER_MS){ c.state='active'; c.activeT=0; }
    } else if(c.state==='active'){
      c.activeT+=dt*1000;
      if(c.activeT>=c.windowMs){
        if(c.type==='trap') resolveHit(); else resolveMiss('slow');
      }
    } else if(c.state==='exit'){
      c.exitT+=dtFx*1000;
      const dur=c.exit.kind==='hit'?220:380;
      if(c.exitT>=dur) S.card=null;
    }
  } else {
    S.spawnIn-=dtFx*1000;
    if(S.spawnIn<=0 && S.lives>0) spawnCard();
  }
}
function tick(dt){
  if(S.freeze>0){ S.freeze-=dt*1000; S.time+=dt; return; }   // hit-stop: the whole world holds for a breath
  let k=1;
  if(S.slow>0){ S.slow-=dt; k=S.slowK; if(S.slow<=0) S.slowK=1; }
  update(dt,dt*k);
}

// ---------- RENDER ----------
function rr(x,y,w,h,r){
  ctx.beginPath();
  if(ctx.roundRect) ctx.roundRect(x,y,w,h,r);
  else{
    ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r);
    ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath();
  }
}
function hsl(h,s,l,a=1){ return `hsla(${h},${s}%,${l}%,${a})`; }

function drawBg(){
  const g=ctx.createLinearGradient(0,0,0,H);
  const lift=S.beat*3+S.heat*2;
  g.addColorStop(0,hsl(S.hue,42,17+lift));
  g.addColorStop(0.55,hsl(S.hue,48,12+lift*0.7));
  g.addColorStop(1,hsl((S.hue+40)%360,45,9+lift*0.4));
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  for(const b of bgShapes){
    ctx.save(); ctx.translate(b.x,b.y); ctx.rotate(b.rot);
    ctx.strokeStyle=hsl((S.hue+b.r*3)%360,70,62,b.a*(1+S.beat*0.8));
    ctx.lineWidth=2; ctx.beginPath();
    for(let i=0;i<=b.sides;i++){
      const a=i/b.sides*6.283;
      const px=Math.cos(a)*b.r, py=Math.sin(a)*b.r;
      i?ctx.lineTo(px,py):ctx.moveTo(px,py);
    }
    ctx.stroke(); ctx.restore();
  }
  const rg=ctx.createRadialGradient(L.cx,L.cy,10,L.cx,L.cy,L.cw*(1.15+S.beat*0.12));
  rg.addColorStop(0,hsl(S.hue,80,55,0.14+S.beat*0.1+S.heat*0.03));
  rg.addColorStop(1,hsl(S.hue,80,55,0));
  ctx.fillStyle=rg; ctx.fillRect(0,0,W,H);
  ctx.lineWidth=2;
  for(const l of lines){
    ctx.strokeStyle=`rgba(255,255,255,${0.16*Math.min(1,l.life)})`;
    ctx.beginPath(); ctx.moveTo(l.x,l.y); ctx.lineTo(l.x,l.y+l.len); ctx.stroke();
  }
}
function drawGlyph(c,w,h,pulse){
  const col=c.color, cx=0, cy=-h*0.04;
  ctx.lineCap='round'; ctx.lineJoin='round';
  const gs=Math.min(w,h)*0.30;
  if(c.type==='left'||c.type==='right'||c.type==='mirror'){
    const dir=(c.type==='mirror'?c.shownDir:(c.type==='left'?'L':'R'))==='R'?1:-1;
    ctx.strokeStyle=col; ctx.lineWidth=gs*0.22;
    ctx.beginPath();
    ctx.moveTo(cx-dir*gs*0.55,cy-gs*0.62);
    ctx.lineTo(cx+dir*gs*0.45,cy);
    ctx.lineTo(cx-dir*gs*0.55,cy+gs*0.62);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx-dir*gs*0.95,cy); ctx.lineTo(cx+dir*gs*0.42,cy);
    ctx.stroke();
    if(c.type==='mirror'){
      ctx.strokeStyle=col; ctx.lineWidth=3;
      const by=cy+gs*1.05;
      ctx.beginPath(); ctx.moveTo(cx-gs*0.5,by-6); ctx.lineTo(cx+gs*0.5,by-6);
      ctx.moveTo(cx+gs*0.28,by-12); ctx.lineTo(cx+gs*0.5,by-6); ctx.lineTo(cx+gs*0.28,by);
      ctx.moveTo(cx-gs*0.5,by+8); ctx.lineTo(cx+gs*0.5,by+8);
      ctx.moveTo(cx-gs*0.28,by+2); ctx.lineTo(cx-gs*0.5,by+8); ctx.lineTo(cx-gs*0.28,by+14);
      ctx.stroke();
    }
  } else if(c.type==='tap'){
    const r=gs*0.42*(1+0.10*Math.sin(pulse*7));
    ctx.fillStyle=col; ctx.beginPath(); ctx.arc(cx,cy,r*0.5,0,6.283); ctx.fill();
    ctx.strokeStyle=col; ctx.lineWidth=gs*0.14;
    ctx.beginPath(); ctx.arc(cx,cy,r,0,6.283); ctx.stroke();
    ctx.globalAlpha*=0.45;
    ctx.beginPath(); ctx.arc(cx,cy,r*1.55*(1+0.06*Math.sin(pulse*7+1)),0,6.283); ctx.stroke();
  } else if(c.type==='double'){
    ctx.strokeStyle=col; ctx.lineWidth=gs*0.13;
    ctx.beginPath(); ctx.arc(cx-gs*0.3,cy,gs*0.42,0,6.283); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx+gs*0.3,cy,gs*0.42,0,6.283); ctx.stroke();
    ctx.fillStyle=col; ctx.font=`900 ${gs*0.5}px 'Segoe UI',Arial`;
    ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText('×2',cx,cy+gs*0.95);
    if(c.taps===1){
      ctx.fillStyle=col; ctx.beginPath(); ctx.arc(cx-gs*0.3,cy,gs*0.2,0,6.283); ctx.fill();
    }
  } else if(c.type==='trap'){
    ctx.strokeStyle=col; ctx.lineWidth=gs*0.22;
    ctx.beginPath();
    ctx.moveTo(cx-gs*0.5,cy-gs*0.5); ctx.lineTo(cx+gs*0.5,cy+gs*0.5);
    ctx.moveTo(cx+gs*0.5,cy-gs*0.5); ctx.lineTo(cx-gs*0.5,cy+gs*0.5);
    ctx.stroke();
    ctx.globalAlpha*=0.5; ctx.lineWidth=3;
    ctx.beginPath(); ctx.arc(cx,cy,gs*0.95,0,6.283); ctx.stroke();
  }
}
function star(x,y,r,rot){
  ctx.beginPath();
  for(let i=0;i<10;i++){ const a=rot+i*Math.PI/5-Math.PI/2, rad=i%2?r*0.45:r;
    i?ctx.lineTo(x+Math.cos(a)*rad,y+Math.sin(a)*rad):ctx.moveTo(x+Math.cos(a)*rad,y+Math.sin(a)*rad); }
  ctx.closePath();
}
function drawCardFace(c,w,h,pulse){
  const g=ctx.createLinearGradient(-w/2,-h/2,w/2,h/2);
  g.addColorStop(0,'#31314a'); g.addColorStop(1,'#232338');
  // glow from the streak: ember orange, then fire, then pink, then ice-steel
  if(S.heat>=1 && c.state!=='exit'){
    ctx.shadowColor=S.heat>=4?hsl((S.time*240)%360,100,65):['','#ffb02e','#ff8a2e','#ff4d2e','#ff4fd8'][S.heat];
    ctx.shadowBlur=10+S.heat*8;
  }
  rr(-w/2,-h/2,w,h,24); ctx.fillStyle=g; ctx.fill();
  ctx.shadowBlur=0;
  const rg=ctx.createRadialGradient(-w*0.28,-h*0.34,4,-w*0.28,-h*0.34,w*0.95);
  rg.addColorStop(0,c.color+'2e'); rg.addColorStop(1,c.color+'00');
  rr(-w/2,-h/2,w,h,24); ctx.fillStyle=rg; ctx.fill();
  rr(-w/2,-h/2,w,h,24);
  if(c.golden){
    const gg=ctx.createLinearGradient(-w/2,-h/2,w/2,h/2);
    const ph=(pulse*0.8)%1;
    gg.addColorStop(0,'#ffd76a'); gg.addColorStop(Math.min(.98,ph),'#fff6c8'); gg.addColorStop(1,'#ffb02e');
    ctx.strokeStyle=gg; ctx.lineWidth=6; ctx.stroke();
    ctx.fillStyle='#ffd76a'; star(-w/2+30,-h/2+30,15+Math.sin(pulse*8)*2,pulse*1.5); ctx.fill();
    ctx.fillStyle='rgba(255,215,106,.08)'; rr(-w/2,-h/2,w,h,24); ctx.fill();
  } else { ctx.strokeStyle=c.color; ctx.lineWidth=3; ctx.stroke(); }
  ctx.fillStyle=c.color;
  rr(-w*0.16,-h/2+12,w*0.32,5,3); ctx.fill();
  ctx.save(); drawGlyph(c,w,h,pulse); ctx.restore();
  if(c.state==='active'||c.state==='enter'){
    const frac=c.state==='enter'?1:remainingFrac();
    const rad=Math.min(w,h)*0.30*1.35;
    ctx.lineWidth=5; ctx.strokeStyle='rgba(255,255,255,0.10)';
    ctx.beginPath(); ctx.arc(0,-h*0.04,rad,0,6.283); ctx.stroke();
    ctx.strokeStyle=frac<0.3?C.COLORS.miss:c.color;
    ctx.beginPath(); ctx.arc(0,-h*0.04,rad,-Math.PI/2,-Math.PI/2+6.283*frac); ctx.stroke();
  }
  if(c.state==='active'){
    const frac=remainingFrac();
    const bw=w-48;
    ctx.fillStyle='rgba(255,255,255,0.10)';
    rr(-bw/2,h/2-22,bw,6,3); ctx.fill();
    ctx.fillStyle=frac<0.3?C.COLORS.miss:c.color;
    if(frac>0.01){ rr(-bw/2,h/2-22,bw*frac,6,3); ctx.fill(); }
  }
}
function drawQueue(){
  const baseY=L.cy+L.ch/2+12;
  for(let i=S.queue.length-1;i>=0;i--){
    const t=S.queue[i];
    const col=C.COLORS[t]||'#888';
    const sc=0.94-i*0.06;
    const w=L.cw*sc, h=L.ch*sc;
    const top=baseY+i*16;
    if(top>H-L.padH+24) continue;
    const y=top+h/2;
    ctx.save(); ctx.translate(L.cx,y); ctx.globalAlpha=0.55-i*0.14;
    rr(-w/2,-h/2,w,h,20);
    ctx.fillStyle='#26263c'; ctx.fill();
    ctx.strokeStyle=col; ctx.lineWidth=2; ctx.stroke();
    ctx.fillStyle=col; rr(-w*0.14,-h/2+10,w*0.28,4,2); ctx.fill();
    ctx.restore();
  }
}
function jaggedPath(w,h,seed,side){
  ctx.beginPath();
  const steps=7;
  const edge=side===0?-w/2:w/2;
  ctx.moveTo(edge,-h/2);
  for(let i=0;i<=steps;i++){
    const y=-h/2+h*i/steps;
    const x=(i%2? -1:1)*(4+((seed*13+i*7)%9));
    ctx.lineTo(x,y);
  }
  ctx.lineTo(edge,h/2); ctx.closePath();
}
function drawCard(){
  const c=S.card; if(!c) return;
  const w=L.cw, h=L.ch;
  let x=L.cx, y=L.cy, rot=0, alpha=1, sc=1+S.beat*0.012;
  if(c.state==='enter'){
    const p=Math.min(1,c.t/C.ENTER_MS), e=1-Math.pow(1-p,3);
    y=L.cy+(1-e)*h*0.85; alpha=e;
    if(c.type==='mirror') x=L.cx+(1-e)*w*0.3*(c.shownDir==='L'?1:-1);
  } else if(c.state==='active'){
    x=L.cx+S.dragX; rot=S.dragX*0.0016;
  } else if(c.state==='exit'){
    const p=Math.min(1,c.exitT/(c.exit.kind==='hit'?220:380));
    if(c.exit.kind==='hit'){
      const e=p*p, bx=L.cx+c.dx0;
      x=bx;
      if(c.exit.dir==='left') x=bx-e*W*0.8;
      else if(c.exit.dir==='right') x=bx+e*W*0.8;
      else if(c.exit.dir==='up') y=L.cy-e*H*0.7;
      else y=L.cy+e*H*0.6;
      rot=(c.exit.dir==='left'?-1:c.exit.dir==='right'?1:0)*e*0.25+c.dx0*0.0016*(1-e);
      alpha=1-p; sc=1+e*0.08;
      ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.scale(sc,sc); ctx.globalAlpha=alpha;
      drawCardFace(c,w,h,S.time); ctx.restore();
      return;
    } else {
      const e=p, fall=e*e*H*0.55;
      for(let side=0;side<2;side++){
        const dx=(side?1:-1)*e*w*0.34;
        const r=(side?1:-1)*e*0.5;
        ctx.save();
        ctx.translate(x+dx,y+fall); ctx.rotate(r); ctx.globalAlpha=1-e*0.9;
        jaggedPath(w,h,c.halfSeed,side); ctx.clip();
        drawCardFace(c,w,h,S.time);
        ctx.restore();
      }
      return;
    }
  }
  ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.scale(sc,sc); ctx.globalAlpha=alpha;
  // cheap soft shadow (no per-frame blur filter: it is slow on phones)
  ctx.save(); ctx.fillStyle='#000';
  for(let k=3;k>=1;k--){ ctx.globalAlpha=alpha*0.09; rr(-w/2+6-k*3,-h/2+12-k*3,w+k*6,h+k*6,24+k*3); ctx.fill(); }
  ctx.restore();
  drawCardFace(c,w,h,S.time);
  ctx.restore();
}
function drawFx(){
  for(const p of particles){
    const a=Math.max(0,p.life/p.max);
    ctx.globalAlpha=a;
    if(p.kind==='streak'){
      ctx.strokeStyle=p.color; ctx.lineWidth=p.size*0.6;
      ctx.beginPath(); ctx.moveTo(p.x,p.y);
      ctx.lineTo(p.x-p.vx*0.03,p.y-p.vy*0.03); ctx.stroke();
    } else if(p.kind==='ember'){
      ctx.globalCompositeOperation='lighter'; ctx.fillStyle=p.color;
      ctx.beginPath(); ctx.arc(p.x,p.y,p.size*a+0.5,0,6.283); ctx.fill();
      ctx.globalCompositeOperation='source-over';
    } else {
      ctx.fillStyle=p.color;
      ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot);
      if(p.kind==='conf') ctx.fillRect(-p.size/2,-p.size/4,p.size,p.size/2);
      else ctx.fillRect(-p.size/2,-p.size/2,p.size,p.size);
      ctx.restore();
    }
  }
  ctx.globalAlpha=1;
  for(const r of rings){
    ctx.globalAlpha=Math.max(0,r.life/r.max)*0.8;
    ctx.strokeStyle=r.color; ctx.lineWidth=r.width*(r.life/r.max);
    ctx.beginPath(); ctx.arc(r.x,r.y,r.r,0,6.283); ctx.stroke();
  }
  ctx.globalAlpha=1;
  ctx.textAlign='center'; ctx.textBaseline='middle';
  for(const f of floaters){
    const a=Math.max(0,f.life/f.max), pop=1+Math.max(0,(f.max-f.life)<0.12?(0.12-(f.max-f.life))*4:0);
    ctx.globalAlpha=Math.min(1,a*1.6);
    ctx.font=`900 ${f.size*pop}px 'Segoe UI',Arial`;
    ctx.lineWidth=4; ctx.strokeStyle='rgba(10,10,20,.6)'; ctx.strokeText(f.text,f.x,f.y);
    ctx.fillStyle=f.color; ctx.fillText(f.text,f.x,f.y);
  }
  ctx.globalAlpha=1;
}
function drawBanner(){
  const b=S.banner; if(!b) return;
  const p=1-b.life/b.max, a=p<0.1?p/0.1:Math.min(1,b.life/0.4);
  const sc=p<0.15?1.5-p/0.15*0.5:1;
  const y=Math.max(L.topH+70,L.cy-L.ch*0.62);
  ctx.save(); ctx.translate(L.cx,y); ctx.scale(sc,sc); ctx.globalAlpha=a;
  const bw=Math.min(W-24,420);
  const bg=ctx.createLinearGradient(-bw/2,0,bw/2,0);
  bg.addColorStop(0,'rgba(0,0,0,0)'); bg.addColorStop(0.2,'rgba(8,8,18,.82)'); bg.addColorStop(0.8,'rgba(8,8,18,.82)'); bg.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=bg; ctx.fillRect(-bw/2,-44,bw,88);
  ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.shadowColor=b.color; ctx.shadowBlur=24;
  ctx.fillStyle=b.color; ctx.font=`900 ${Math.min(54,bw/7)}px 'Segoe UI',Arial`; ctx.fillText(b.text,0,-8);
  ctx.shadowBlur=0;
  ctx.fillStyle='#f2f3f8'; ctx.font=`800 15px 'Segoe UI',Arial`; ctx.fillText(b.sub,0,28);
  ctx.restore();
}
function drawStreakBar(){
  // thin bar over the whole top: the road to 100 in a row (= the steel coin)
  const total=SwipeReward.COMBO, f=Math.min(1,S.combo/total);
  ctx.fillStyle='rgba(255,255,255,0.08)'; ctx.fillRect(0,0,W,5);
  if(f>0){
    const g=ctx.createLinearGradient(0,0,W,0);
    g.addColorStop(0,'#38b6ff'); g.addColorStop(0.5,'#ff4fd8'); g.addColorStop(1,'#ffb02e');
    ctx.fillStyle=g; ctx.fillRect(0,0,W*f,5);
    ctx.fillStyle='rgba(255,255,255,.9)'; ctx.fillRect(W*f-2,0,3,5);
  }
  ctx.fillStyle='rgba(255,255,255,0.35)';
  for(const m of C.MEDALS) ctx.fillRect(W*m.n/total-1,0,2,5);
}
function render(){
  ctx.setTransform(DPR,0,0,DPR,0,0);
  drawBg();
  ctx.save();
  const pz=1+S.punch;
  ctx.translate(L.cx,L.cy); ctx.scale(pz,pz); ctx.translate(-L.cx,-L.cy);
  if(S.shake>0) ctx.translate((Math.random()-.5)*S.shake,(Math.random()-.5)*S.shake);
  drawQueue();
  drawCard();
  drawFx();
  ctx.restore();
  drawBanner();
  drawStreakBar();
  if(S.flash>0){
    const g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.25,W/2,H/2,Math.max(W,H)*0.72);
    g.addColorStop(0,'rgba(0,0,0,0)');
    g.addColorStop(1,S.flashColor);
    ctx.globalAlpha=Math.min(0.55,S.flash);
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    ctx.globalAlpha=1;
  }
  if(S.mode==='playing' && S.lives===1 && S.danger>0){        // last life: red edges pulse with the heartbeat
    const g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.3,W/2,H/2,Math.max(W,H)*0.7);
    g.addColorStop(0,'rgba(255,0,40,0)'); g.addColorStop(1,'rgba(255,0,40,1)');
    ctx.globalAlpha=0.38*S.danger; ctx.fillStyle=g; ctx.fillRect(0,0,W,H); ctx.globalAlpha=1;
  }
}

// ---------- MAIN LOOP ----------
let lastT=performance.now();
function frame(now){
  const dt=Math.min(0.05,(now-lastT)/1000); lastT=now;
  tick(dt); render();
  requestAnimationFrame(frame);
}

// ---------- DEBUG HOOKS (localhost only: they would be a cheat door on the live site) ----------
if(DEV){
  window.render_game_to_text=function(){
    const c=S.card;
    return JSON.stringify({
      mode:S.mode, score:S.score, combo:S.combo, lives:S.lives, level:S.level, speed:+S.speed.toFixed(2), best:S.best, heat:S.heat,
      card:c?{type:c.type,required:c.required,state:c.state,golden:c.golden,
        remainingMs:c.state==='active'?Math.round(c.windowMs-c.activeT):null,taps:c.taps}:null,
      queue:S.queue.slice(), medals:S.medalsRun, playMs:Math.round(S.playMs), hsEarned:S.hsEarned
    });
  };
  window.advanceTime=function(ms){ let left=ms; while(left>0){ const d=Math.min(16,left); tick(d/1000); left-=d; } render(); };
  window.__game={ press, start:startGame, restart, setMuted, C, S, gameOver, bpm,
    forceNext:t=>{ S.queue[0]=t; } };
}

// ---------- BOOT ----------
setMuted(S.muted);
$('titleBest').textContent=S.best;
resize();
refillQueue();
syncHud();
requestAnimationFrame(frame);
})();
