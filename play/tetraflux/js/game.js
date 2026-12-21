/* TETRAFLUX by 6 Finger Games. The whole game lives in this one closure (no globals to poke from the console).
   Only the domain lock (js/lock.js), ads (fgads.js) and the HS window (js/reward.js) are outside. */
(function(){
"use strict";
if(!Lock.ok()){Lock.block();return;}
/* ============================== i18n ============================== */
const I18N = {
  en:{tagline:"Gravity is yours.",play:"PLAY",calm:"Calm",standard:"Standard",chaos:"Chaos",
      best:"Best",score:"Score",lines:"Lines",level:"Level",round:"Round",hold:"Hold",next:"Next",fever:"Fever",
      pause:"PAUSED",resume:"RESUME",restart:"RESTART",menu:"Menu",over:"TOPPLED",newBest:"NEW BEST!",
      maxChain:"Max chain",rotate:"Rotate",drop:"Drop",move:"Move",gravity:"Gravity",holdK:"Hold",
      sound:"Sound",volume:"Volume",fullscreen:"Fullscreen",home:"More games",about:"About",back:"Back",
      contAd:"WATCH AD: CONTINUE",
      chain:"CHAIN",flux:"FLUX",pulse:"PULSE",lvl:"LEVEL",combo:"COMBO",feverWord:"FEVER",roundUp:"ROUND {n} CLEAR",
      note0:"Slower fall, relaxed practice. This mode gives no coins.",
      note1:"Clear <b>10 rounds</b> in one run to earn <b>1 Hard Steel coin</b>.",
      note2:"Fastest fall. Clear <b>10 rounds</b> in one run to earn <b>1 Hard Steel coin</b>.",
      aboutP1:"TETRAFLUX is a falling-block puzzle with one rule changed: <b>the floor is not fixed</b>. At any moment you can turn gravity to the left, to the right or up, and every block on the board slides toward the new floor.",
      aboutP2:"Rows and columns both count, so fill a full line in any direction to clear it. A flip that makes a line complete by itself is a <b>FLUX</b> and pays double. Every tenth piece is a <b>PULSE</b> bomb that blasts a 3×3 patch, and long chains fill the <b>FEVER</b> bar.",
      aboutP3:"A run is <b>10 rounds</b> of 8 lines, each round faster than the last. Finish round 10 on Standard or Chaos while signed in to the site and you earn <b>1 Hard Steel coin</b>. After a loss you can continue once by watching an ad, but only if you press that button yourself.",
      kMove:"Move",kGrav:"Turn gravity left / right",kPM:"Pause · Mute",
      aboutBy:"Made by {a} for {s}."},
  ka:{tagline:"გრავიტაცია შენია.",play:"თამაში",calm:"მშვიდი",standard:"სტანდარტული",chaos:"ქაოსი",
      best:"რეკორდი",score:"ქულა",lines:"ხაზები",level:"დონე",round:"რაუნდი",hold:"მარაგი",next:"შემდეგი",fever:"ცხელება",
      pause:"პაუზა",resume:"გაგრძელება",restart:"თავიდან",menu:"მენიუ",over:"დაინგრა",newBest:"ახალი რეკორდი!",
      maxChain:"მაქს. ჯაჭვი",rotate:"შეტრიალება",drop:"ჩამოგდება",move:"სვლა",gravity:"გრავიტაცია",holdK:"მარაგი",
      sound:"ხმა",volume:"ხმის დონე",fullscreen:"სრული ეკრანი",home:"სხვა თამაშები",about:"შესახებ",back:"უკან",
      contAd:"რეკლამა: გაგრძელება",
      chain:"ჯაჭვი",flux:"ფლაქსი",pulse:"იმპულსი",lvl:"დონე",combo:"კომბო",feverWord:"ცხელება",roundUp:"რაუნდი {n} გავლილია",
      note0:"ნელი ვარდნა, მშვიდი ვარჯიში. ამ რეჟიმში მონეტა არ გაიცემა.",
      note1:"ერთ თამაშში გაიარე <b>10 რაუნდი</b> და მიიღე <b>1 Hard Steel მონეტა</b>.",
      note2:"ყველაზე სწრაფი ვარდნა. გაიარე <b>10 რაუნდი</b> და მიიღე <b>1 Hard Steel მონეტა</b>.",
      aboutP1:"TETRAFLUX არის ჩამოვარდნილი ბლოკების თავსატეხი ერთი შეცვლილი წესით: <b>იატაკი უძრავი არ არის</b>. ნებისმიერ მომენტში გრავიტაციას შეგიძლია მარცხნივ, მარჯვნივ ან ზემოთ მიმართო და დაფაზე ყველა ბლოკი ახალ იატაკზე გადაცურდება.",
      aboutP2:"ხაზად ითვლება მწკრივიც და სვეტიც: შეავსე სრული ხაზი ნებისმიერი მიმართულებით და ის გაქრება. თუ გრავიტაციის შემობრუნებით ხაზი თავისით შეივსო, ეს არის <b>FLUX</b> და ქულა ორმაგია. ყოველი მეათე ფიგურა არის <b>PULSE</b> ბომბი, რომელიც 3×3 არეს აფეთქებს, ხოლო გრძელი ჯაჭვები <b>ცხელების</b> ზოლს ავსებს.",
      aboutP3:"ერთი თამაში არის <b>10 რაუნდი</b> და თითო რაუნდი 8 ხაზია; ყოველი მომდევნო რაუნდი უფრო სწრაფია. სტანდარტულ ან ქაოსის რეჟიმში მე-10 რაუნდის გავლაზე, თუ საიტზე შესული ხარ, მიიღებ <b>1 Hard Steel მონეტას</b>. წაგების შემდეგ ერთხელ შეგიძლია რეკლამის ნახვით გააგრძელო, ოღონდ მხოლოდ თუ ამ ღილაკს თვითონ დააჭერ.",
      kMove:"სვლა",kGrav:"გრავიტაციის შემობრუნება მარცხნივ / მარჯვნივ",kPM:"პაუზა · ხმა",
      aboutBy:"შექმნილია {a}-ის მიერ, {s}-ისთვის."}
};
let lang = localStorage.getItem('flux.lang') || 'en';
const t = k => (I18N[lang][k] ?? I18N.en[k] ?? k);
function buildAbout(){
  const a=CFG.about; if(!a)return;
  document.getElementById('aboutBy').textContent=t('aboutBy').replace('{a}',a.author||a.studio).replace('{s}',a.studio);
  const L=(h,n,v)=>h?'<a href="'+h+'" target="_blank" rel="noopener"><b>'+n+'</b><span>'+v+'</span></a>':'';
  document.getElementById('aboutLinks').innerHTML=L(a.email&&'mailto:'+a.email,'E-mail',a.email)+L(a.site,'Website','6fingergames.com')+
    L(a.youtube,'YouTube','@6FingerGames')+L(a.tiktok,'TikTok','@6fingergames')+L(a.itch,'itch.io','6fingergames')+L(a.fab,'Fab','NEW VISION PRODUCTION');
}
function applyLang(){
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el=>el.textContent=t(el.dataset.i18n));
  document.querySelectorAll('[data-i18n-html]').forEach(el=>el.innerHTML=t(el.dataset.i18nHtml));
  document.querySelectorAll('[data-i18n-title]').forEach(el=>{el.title=t(el.dataset.i18nTitle);el.setAttribute('aria-label',el.title);});
  document.getElementById('langBtn').textContent = lang==='en' ? 'ქარ' : 'EN';
  buildAbout();
  if(typeof setDiffNote==='function')setDiffNote();
}
/* ============================== constants ============================== */
const COLS=12, ROWS=12;
const GRAV=[{dr:1,dc:0},{dr:0,dc:-1},{dr:-1,dc:0},{dr:0,dc:1}]; // down,left,up,right (CW)
const SHAPES={
  I:["0000","1111","0000","0000"], J:["100","111","000"], L:["001","111","000"],
  O:["11","11"], S:["011","110","000"], T:["010","111","000"], Z:["110","011","000"], B:["1"]
};
const COLORS={I:'#26bbff',J:'#4f7cff',L:'#ff8a3d',O:'#ffb020',S:'#8fe332',T:'#ff2ea6',Z:'#ff4757',B:'#ffd75e'};
const DARKS ={I:'#0d5f8a',J:'#20337e',L:'#8a3d10',O:'#8a5a08',S:'#3f7212',T:'#8a0f57',Z:'#8a1622',B:'#8a6a10'};
const LIGHTS={I:'#a6f4ff',J:'#a9bdff',L:'#ffc9a0',O:'#ffe59a',S:'#d8ff9c',T:'#ffa8da',Z:'#ffa6ae',B:'#fff4b8'};
const TYPES=['I','J','L','O','S','T','Z'];
const ROTS={};
function rotM(m){const n=m.length,r=[];for(let i=0;i<n;i++){r.push([]);for(let j=0;j<n;j++)r[i][j]=m[n-1-j][i];}return r;}
for(const k in SHAPES){
  let m=SHAPES[k].map(row=>row.split('').map(Number));
  const arr=[m]; for(let i=0;i<3;i++){m=rotM(m);arr.push(m);}
  ROTS[k]=arr;
}
function localCells(type,rot){
  const m=ROTS[type][rot],out=[];
  for(let i=0;i<m.length;i++)for(let j=0;j<m.length;j++)if(m[i][j])out.push([i,j]);
  return out;
}
function localBounds(type,rot){
  const cs=localCells(type,rot);
  let minR=9,maxR=-9,minC=9,maxC=-9;
  for(const[r,c]of cs){minR=Math.min(minR,r);maxR=Math.max(maxR,r);minC=Math.min(minC,c);maxC=Math.max(maxC,c);}
  return{minR,maxR,minC,maxC};
}
const DIFF_BASE=[950,780,560], LOCK_DELAY=0.45, GRAV_CD=1.2;
const ROUNDS=FluxReward.ROUNDS, LINES_PER_ROUND=8;   // one round = 8 lines; the HS goal is in js/reward.js

/* ============================== state ============================== */
const G={
  state:'menu', diff:+(localStorage.getItem('flux.diff')??1),
  grid:null, piece:null, queue:[], bag:[], genCount:0,
  hold:null, holdUsed:false,
  g:0, phase:'fall', phaseT:0, phaseDur:0,
  chain:0, maxChain:0, combo:0, clearedFlag:false, flipFlag:false, pendingReturn:'spawn',
  score:0, dispScore:0, lines:0, level:1, best:+(localStorage.getItem('flux.best')||0),
  fever:0, feverOn:0, spawnCount:0, gravCD:0,
  fallT:0, lockT:0, lockResets:0, softHeld:false,
  shake:0, time:0, clearing:new Set(), moves:[], moveKeys:new Set(),
  particles:[], popups:[], rings:[], dust:[], ambient:[],
  newBest:false, tipT:0,
  runT:0, hsDone:false, hsPending:false, conts:0, snap:null, slowT:0, warp:0, flashes:[], trails:[], clearRows:[], clearCols:[]
};
function emptyGrid(){return Array.from({length:ROWS},()=>Array(COLS).fill(null));}
G.grid=emptyGrid();

/* ============================== audio ============================== */
let AC=null, master=null, lp=null, musicGain=null, musicLP=null, comp=null, noiseBuf=null, adHold=false;
let muted = localStorage.getItem('flux.mute')==='1';
let vol = +(localStorage.getItem('flux.vol')??70);
let nextNote=0, step=0;
function ensureAudio(){
  if(AC) { if(AC.state==='suspended') AC.resume(); return; }
  try{
    AC=new (window.AudioContext||window.webkitAudioContext)();
    comp=AC.createDynamicsCompressor();
    comp.threshold.value=-14;comp.ratio.value=5;comp.attack.value=0.004;comp.release.value=0.2;
    master=AC.createGain(); lp=AC.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=18000; lp.Q.value=0.5;
    musicGain=AC.createGain(); musicLP=AC.createBiquadFilter(); musicLP.type='lowpass'; musicLP.frequency.value=7000; musicLP.Q.value=0.8;
    musicGain.gain.value=0;
    musicGain.connect(musicLP); musicLP.connect(master);
    master.connect(lp); lp.connect(comp); comp.connect(AC.destination);
    noiseBuf=AC.createBuffer(1,AC.sampleRate*1,AC.sampleRate);
    const d=noiseBuf.getChannelData(0); for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    applyVol();
    nextNote=AC.currentTime+0.1;
  }catch(e){AC=null;}
}
function applyVol(){
  if(master) master.gain.setTargetAtTime((muted||adHold)?0:(vol/100)*0.9, AC.currentTime, 0.02);
  const on=document.getElementById('icoSndOn'),off=document.getElementById('icoSndOff');
  on.style.display=muted?'none':'block'; off.style.display=muted?'block':'none';
  document.getElementById('muteBtn').classList.toggle('muted',muted);
  for(const id of['vol','vol2']){const el=document.getElementById(id);el.value=vol;el.style.setProperty('--fill',vol+'%');}
}
function setMute(m){muted=m;localStorage.setItem('flux.mute',m?'1':'0');applyVol();}
function setVol(v){vol=v;localStorage.setItem('flux.vol',v);applyVol();}
function tone(freq,dur,type='sine',gain=0.2,slide=0,when=0,dest){
  if(!AC||muted)return;
  const t0=AC.currentTime+when, o=AC.createOscillator(), g=AC.createGain();
  o.type=type;o.frequency.setValueAtTime(freq,t0);
  if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,freq+slide),t0+dur);
  g.gain.setValueAtTime(0.0001,t0);g.gain.linearRampToValueAtTime(gain,t0+0.006);g.gain.exponentialRampToValueAtTime(0.001,t0+dur);
  o.connect(g);g.connect(dest||master);o.start(t0);o.stop(t0+dur+0.03);
}
function noise(dur,freq,gain=0.3,type='lowpass',slideTo=0,when=0,dest,pan){
  if(!AC||muted)return;
  const t0=AC.currentTime+when,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();
  s.buffer=noiseBuf;s.loop=true;f.type=type;f.frequency.setValueAtTime(freq,t0);f.Q.value=1.2;
  if(slideTo)f.frequency.exponentialRampToValueAtTime(Math.max(30,slideTo),t0+dur);
  g.gain.setValueAtTime(gain,t0);g.gain.exponentialRampToValueAtTime(0.001,t0+dur);
  s.connect(f);f.connect(g);
  if(pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(dest||master);}
  else g.connect(dest||master);
  s.start(t0);s.stop(t0+dur+0.03);
}
const SFX={
  move(){tone(260,0.03,'square',0.035);},
  rotate(){tone(420,0.05,'square',0.06,160);tone(630,0.04,'triangle',0.04,0,0.015);},
  lock(){noise(0.08,500,0.22,'lowpass',90);tone(120,0.09,'sine',0.3,-60);},
  thud(){noise(0.16,260,0.5,'lowpass',50);tone(80,0.16,'sine',0.55,-40);tone(1200,0.03,'square',0.05);},
  hold(){tone(300,0.08,'triangle',0.15,120);tone(450,0.06,'sine',0.08,0,0.04);},
  deny(){tone(120,0.1,'sawtooth',0.1,-40);},
  clear(n,chain){
    const base=392*Math.pow(1.06,Math.min(chain,8)), sc=[0,4,7,12,16,19,24], cnt=Math.min(7,n+2);
    for(let i=0;i<cnt;i++){const f=base*Math.pow(2,sc[i]/12);tone(f,0.2,'sine',0.15,0,i*0.05);tone(f*2.003,0.12,'triangle',0.05,0,i*0.05);}
    noise(0.3,2500,0.07,'highpass',9000);tone(base/2,0.25,'sine',0.2,-30);
  },
  flip(g){
    const pan=[0,-0.85,0,0.85][g], up=g===2;
    if(g===0)noise(0.34,2200,0.3,'bandpass',260,0,undefined,pan);
    else if(up)noise(0.34,260,0.3,'bandpass',2400,0,undefined,pan);
    else noise(0.34,500,0.3,'bandpass',1700,0,undefined,pan);
    tone(up?110:196,0.3,'sawtooth',0.08,up?220:-120);tone(up?880:330,0.2,'sine',0.07,up?-300:300,0.03);
  },
  boom(){noise(0.5,700,0.7,'lowpass',50);tone(60,0.45,'sine',0.7,-25);tone(900,0.08,'square',0.06,-600);},
  fever(){[0,3,7,10,12,15,19].forEach((s,i)=>tone(523*Math.pow(2,s/12),0.14,'triangle',0.15,0,i*0.045));noise(0.4,1500,0.09,'highpass',8000);},
  round(){[0,4,7,12,16].forEach((s,i)=>{tone(523*Math.pow(2,s/12),0.34,'triangle',0.17,0,i*0.07);tone(1046*Math.pow(2,s/12),0.2,'sine',0.05,0,i*0.07+0.02);});noise(0.5,3000,0.06,'highpass',9000,0.2);},
  crash(){noise(1.1,1000,0.6,'lowpass',70);[220,174,146,110,82].forEach((f,i)=>tone(f,0.55,'sawtooth',0.12,-40,i*0.12));}
};
/* music: A minor, Am F C G, 16 sixteenth-steps per bar. Layers come in with the rounds; the filter follows the gravity side. */
const PROG=[{root:55,ch:[220,261.63,329.63]},{root:43.65,ch:[174.61,220,261.63]},{root:65.41,ch:[196,261.63,329.63]},{root:49,ch:[196,246.94,293.66]}];
const ARP=[0,1,2,1,2,1,0,2];
function kick(w){tone(150,0.13,'sine',0.5,-105,w,musicGain);}
function snare(w){noise(0.14,2200,0.22,'bandpass',900,w,musicGain);tone(200,0.08,'triangle',0.12,-60,w,musicGain);}
function hat(w,open){noise(open?0.13:0.035,7500,open?0.05:0.04,'highpass',0,w,musicGain);}
function musicTick(){
  if(!AC||muted||G.state!=='play'||G.phase==='over-anim'){if(AC&&musicGain)musicGain.gain.setTargetAtTime(0,AC.currentTime,0.12);return;}
  musicGain.gain.setTargetAtTime(0.55,AC.currentTime,0.25);
  const hot=G.feverOn>0, rnd=Math.min(G.level,10);
  musicLP.frequency.setTargetAtTime([7000,3600,2300,3600][G.g]*(hot?1.5:1),AC.currentTime,0.15);
  const bpm=Math.min(148,98+rnd*4.5)*(hot?1.05:1), sd=60/bpm/4;
  while(nextNote<AC.currentTime+0.18){
    const w=Math.max(0,nextNote-AC.currentTime), s=step%16, P=PROG[Math.floor(step/16)%4];
    if(s%4===0)kick(w);
    if(rnd>=4&&(s===4||s===12))snare(w);
    if(s%2===1)hat(w,false); else if(rnd>=3&&s===14)hat(w,true);
    if(s%4===0||s===6||s===10)tone(P.root*(s===10?2:1),sd*(s===6?1.2:2.2),'triangle',0.2,0,w,musicGain);
    if(s===0||s===8)tone(P.root*2,sd*3,'sawtooth',0.035,0,w,musicGain);
    if(rnd>=2&&s%2===0){const k=ARP[(s>>1)%8];tone(P.ch[k]*(rnd>=6&&(s&4)?2:1),sd*1.7,'square',0.03+(hot?0.012:0),0,w,musicGain);}
    if(rnd>=3&&s===0)P.ch.forEach(f=>tone(f,sd*15,'sawtooth',0.02,0,w,musicGain));
    if((hot||rnd>=8)&&(s===6||s===14))tone(P.ch[2]*2,sd*2.5,'triangle',0.06,0,w,musicGain);
    nextNote+=sd;step++;
  }
}


/* ============================== canvas setup ============================== */
let ctx;const cv=document.getElementById('board');ctx=cv.getContext('2d');
let cell=32, boardPx=384, dpr=1;
function resize(){
  const wrap=document.getElementById('boardWrap');
  const stage=document.getElementById('stage');
  const padH=document.getElementById('pad').offsetHeight;
  const lp=window.matchMedia('(orientation:landscape) and (max-height:520px)').matches;
  const headH=lp?40:56, mHud=document.getElementById('mHud');
  const mh=(getComputedStyle(mHud).display!=='none')?mHud.offsetHeight:0;
  const small=window.innerWidth<=480||lp;
  const availH=window.innerHeight-headH-mh-padH-(lp?6:small?8:24);
  const panelsW=(window.innerWidth>860)?2*158+36+24:(lp?2*118+16+16:0);
  const availW=window.innerWidth-panelsW-(small?4:24);
  const pad=small?44:60;
  boardPx=Math.max(220,Math.min(availH-(small?60:pad),availW-pad,560));
  dpr=Math.min(window.devicePixelRatio||1,window.innerWidth<=860?1.5:1.75);cellCache.clear();
  cv.style.width=boardPx+'px';cv.style.height=boardPx+'px';
  cv.width=Math.round(boardPx*dpr);cv.height=Math.round(boardPx*dpr);
  cell=boardPx/COLS;
}
window.addEventListener('resize',resize);

/* ============================== pieces ============================== */
function nextType(){
  G.genCount++;
  if(G.genCount%10===0)return 'B';
  if(!G.bag.length){G.bag=TYPES.slice();for(let i=G.bag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[G.bag[i],G.bag[j]]=[G.bag[j],G.bag[i]];}}
  return G.bag.pop();
}
function cellsOf(p){return localCells(p.type,p.rot).map(([r,c])=>[p.r+r,p.c+c]);}
function collides(cells){
  for(const[r,c]of cells){
    if(r<0||r>=ROWS||c<0||c>=COLS)return true;
    if(G.grid[r][c])return true;
  }
  return false;
}
function placeSpawn(p){
  const b=localBounds(p.type,p.rot), h=b.maxR-b.minR+1, w=b.maxC-b.minC+1, g=GRAV[G.g];
  if(g.dr===1){p.r=-b.minR;p.c=Math.round((COLS-w)/2)-b.minC;}
  else if(g.dr===-1){p.r=ROWS-1-b.maxR;p.c=Math.round((COLS-w)/2)-b.minC;}
  else if(g.dc===-1){p.c=COLS-1-b.maxC;p.r=Math.round((ROWS-h)/2)-b.minR;}
  else{p.c=-b.minC;p.r=Math.round((ROWS-h)/2)-b.minR;}
}
function spawn(){
  const type=G.queue.shift(); G.queue.push(nextType());
  const p={type,rot:0,r:0,c:0,vr:0,vc:0};
  placeSpawn(p);
  if(collides(cellsOf(p))){
    const g=GRAV[G.g];
    let ok=false;
    for(let i=0;i<3;i++){p.r-=g.dr;p.c-=g.dc;if(!collides(cellsOf(p))){ok=true;break;}}
    if(!ok){G.piece=p;gameOver();return;}
  }
  G.piece=p;G.phase='fall';G.fallT=0;G.lockT=0;G.lockResets=0;G.spawnCount++;
  drawPreviews();
}
function speed(){return Math.max(110,DIFF_BASE[G.diff]*Math.pow(0.87,G.level-1))/1000;}
function canMove(p,dr,dc){return !collides(cellsOf(p).map(([r,c])=>[r+dr,c+dc]));}
let moveSndT=0;
function tryMove(dr,dc,silent){
  const p=G.piece;if(!p||G.phase!=='fall')return false;
  if(!canMove(p,dr,dc))return false;
  p.r+=dr;p.c+=dc;
  p.vr-=dr*cell*0.45;p.vc-=dc*cell*0.45;
  if(!silent&&G.time-moveSndT>0.05){SFX.move();moveSndT=G.time;}
  if(!canMove(p,GRAV[G.g].dr,GRAV[G.g].dc)&&G.lockResets<10){G.lockT=0;G.lockResets++;}
  return true;
}
const KICKS=[[0,0],[0,-1],[0,1],[-1,0],[1,0],[0,-2],[0,2],[-2,0],[2,0]];
function tryRotate(dir){
  const p=G.piece;if(!p||G.phase!=='fall'||p.type==='B'||p.type==='O')return;
  const nr=(p.rot+dir+4)%4;
  for(const[kr,kc]of KICKS){
    const test={...p,rot:nr,r:p.r+kr,c:p.c+kc};
    if(!collides(cellsOf(test))){
      p.rot=nr;p.r=test.r;p.c=test.c;SFX.rotate();
      if(!canMove(p,GRAV[G.g].dr,GRAV[G.g].dc)&&G.lockResets<10){G.lockT=0;G.lockResets++;}
      return;
    }
  }
  SFX.deny();
}
function ghostCells(){
  const p=G.piece,g=GRAV[G.g];let d=0;
  while(!collides(cellsOf(p).map(([r,c])=>[r+g.dr*(d+1),c+g.dc*(d+1)])))d++;
  return cellsOf(p).map(([r,c])=>[r+g.dr*d,c+g.dc*d]);
}
function hardDrop(){
  const p=G.piece;if(!p||G.phase!=='fall')return;
  const g=GRAV[G.g];let d=0;const c0=cellsOf(p);
  while(canMove(p,g.dr,g.dc)){p.r+=g.dr;p.c+=g.dc;d++;}
  if(d>0){G.score+=2*d;G.trails.push({a:c0,b:cellsOf(p),color:COLORS[p.type],t:0});
    for(const[r,c]of cellsOf(p))for(let i=0;i<2;i++)
      addParticle((c+0.5)*cell,(r+0.5)*cell,'spark',COLORS[p.type],-g.dc*40+(Math.random()-0.5)*60,-g.dr*40+(Math.random()-0.5)*60,0.3);
  }
  G.shake=Math.min(6,2+d*0.25);SFX.thud();
  lockPiece(true);
}
function holdPiece(){
  const p=G.piece;
  if(!p||G.phase!=='fall'||G.holdUsed||p.type==='B'){SFX.deny();return;}
  SFX.hold();G.holdUsed=true;
  const cur=p.type;
  if(G.hold){const h=G.hold;G.hold=cur;const np={type:h,rot:0,r:0,c:0,vr:0,vc:0};placeSpawn(np);
    if(collides(cellsOf(np))){G.piece=np;gameOver();return;}G.piece=np;}
  else{G.hold=cur;spawn();}
  G.fallT=0;G.lockT=0;G.lockResets=0;drawPreviews();
}

/* ============================== locking & resolution ============================== */
function lockPiece(quiet){
  const p=G.piece;if(!p)return;
  const cs=cellsOf(p);
  for(const[r,c]of cs)G.grid[r][c]=p.type;
  G.flashes.push({cells:cs,t:0});if(!quiet&&p.type!=='B')SFX.lock();
  G.piece=null;G.holdUsed=false;G.chain=0;G.clearedFlag=false;G.pendingReturn='spawn';
  if(p.type==='B'){
    const[r,c]=cs[0];explode(r,c);
    const mv=settle();
    if(mv.length){G.moves=mv;G.moveKeys=new Set(mv.map(m=>m.tr+','+m.tc));G.phase='settle';G.phaseT=0;G.phaseDur=settleDur(mv);}
    else resolveStep();
  } else resolveStep();
}
function explode(r,c){
  SFX.boom();G.slowT=0.35;G.shake=10;
  G.rings.push({x:(c+0.5)*cell,y:(r+0.5)*cell,r:cell*0.4,max:cell*3.4,life:0.45,t:0,color:'#ffd75e'});
  let n=0;
  for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){
    const rr=r+dr,cc=c+dc;
    if(rr<0||rr>=ROWS||cc<0||cc>=COLS)continue;
    if(G.grid[rr][cc]){shatterCell(rr,cc,G.grid[rr][cc],5);G.grid[rr][cc]=null;n++;}
  }
  G.score+=15*n*G.level;
  addPopup((c+0.5)*cell,(r+0.5)*cell,t('pulse'),'#ffd75e',20);
  for(let i=0;i<26;i++){const a=Math.random()*Math.PI*2,s=120+Math.random()*220;
    addParticle((c+0.5)*cell,(r+0.5)*cell,'spark','#ffd75e',Math.cos(a)*s,Math.sin(a)*s,0.5);}
}
function findLines(){
  const rows=[],cols=[];
  for(let r=0;r<ROWS;r++)if(G.grid[r].every(v=>v))rows.push(r);
  for(let c=0;c<COLS;c++){let full=true;for(let r=0;r<ROWS;r++)if(!G.grid[r][c]){full=false;break;}if(full)cols.push(c);}
  return{rows,cols};
}
function resolveStep(){
  const{rows,cols}=findLines();
  const n=rows.length+cols.length;
  if(n>0){
    G.chain++;G.maxChain=Math.max(G.maxChain,G.chain);G.clearedFlag=true;
    let pts=100*n*n*G.chain*G.level*(G.feverOn>0?2:1);
    const flux=G.flipFlag&&G.chain===1;
    if(flux)pts*=2;
    G.score+=pts;
    G.fever=Math.min(100,G.fever+18*n+(flux?12:0));
    if(G.fever>=100&&G.feverOn<=0){G.feverOn=8;SFX.fever();addPopup(boardPx/2,boardPx*0.3,t('feverWord'),'#ff2ea6',30);G.rings.push({x:boardPx/2,y:boardPx/2,r:cell,max:boardPx*0.8,life:0.6,t:0,color:'#ff2ea6'});}
    const set=new Set();let sx=0,sy=0,cnt=0;
    for(const r of rows)for(let c=0;c<COLS;c++){set.add(r+','+c);sx+=c;sy+=r;cnt++;}
    for(const c of cols)for(let r=0;r<ROWS;r++){set.add(r+','+c);sx+=c;sy+=r;cnt++;}
    G.clearing=set;G.clearRows=rows;G.clearCols=cols;
    const px=(sx/cnt+0.5)*cell,py=(sy/cnt+0.5)*cell;
    addPopup(px,py,'+'+pts,flux?'#ffd75e':'#26bbff',22);
    if(flux)addPopup(px,py-cell*0.9,t('flux')+' ×2','#ffd75e',24);
    else if(G.chain>1)addPopup(px,py-cell*0.9,t('chain')+' ×'+G.chain,'#ff2ea6',24);
    const oldLvl=G.level;
    G.lines+=n;G.level=Math.floor(G.lines/LINES_PER_ROUND)+1;
    SFX.clear(n,G.chain);
    if(n>=3||G.chain>=3)G.slowT=0.55;
    if(G.level>oldLvl){
      SFX.round();G.slowT=0.8;G.warp=1;
      addPopup(boardPx/2,boardPx*0.42,t('roundUp').replace('{n}',G.level-1),'#8fe332',24);
      G.rings.push({x:boardPx/2,y:boardPx/2,r:cell,max:boardPx*0.9,life:0.7,t:0,color:'#8fe332'});
      // HS: round ROUNDS cleared in one run, Standard/Chaos only, with real play time behind it
      if(G.level>ROUNDS&&!G.hsDone&&G.diff>0&&G.runT>=FluxReward.MIN_SECONDS){G.hsDone=true;G.hsPending=true;}
    }
    G.shake=Math.min(9,2+n*1.5+G.chain);
    G.phase='clear';G.phaseT=0;G.phaseDur=0.24;
    updateHud();
  } else {
    if(G.pendingReturn==='spawn'){
      G.combo=G.clearedFlag?G.combo+1:0;
      if(G.combo>=2){G.score+=50*G.combo*G.level;addPopup(boardPx/2,boardPx*0.2,t('combo')+' ×'+G.combo,'#b06cff',20);}
      G.flipFlag=false;
      spawn();
    } else {
      G.flipFlag=false;resumeFall();
    }
  }
}
function finishClear(){
  for(const key of G.clearing){
    const[r,c]=key.split(',').map(Number);
    const type=G.grid[r][c];
    if(type)shatterCell(r,c,type,3);
    G.grid[r][c]=null;
  }
  G.clearing=new Set();
  const mv=settle();
  if(mv.length){G.moves=mv;G.moveKeys=new Set(mv.map(m=>m.tr+','+m.tc));G.phase='settle';G.phaseT=0;G.phaseDur=settleDur(mv);}
  else resolveStep();
}
function settle(){
  const g=GRAV[G.g],ng=emptyGrid(),mv=[];
  if(g.dr!==0){
    for(let c=0;c<COLS;c++){
      let write=g.dr===1?ROWS-1:0;
      for(let i=0;i<ROWS;i++){
        const rr=g.dr===1?ROWS-1-i:i;
        const v=G.grid[rr][c];
        if(v){ng[write][c]=v;if(write!==rr)mv.push({fr:rr,fc:c,tr:write,tc:c,type:v});write-=g.dr;}
      }
    }
  } else {
    for(let r=0;r<ROWS;r++){
      let write=g.dc===1?COLS-1:0;
      for(let i=0;i<COLS;i++){
        const cc=g.dc===1?COLS-1-i:i;
        const v=G.grid[r][cc];
        if(v){ng[r][write]=v;if(write!==cc)mv.push({fr:r,fc:cc,tr:r,tc:write,type:v});write-=g.dc;}
      }
    }
  }
  G.grid=ng;
  return mv;
}
function settleDur(mv){
  let d=0;for(const m of mv)d=Math.max(d,Math.abs(m.tr-m.fr)+Math.abs(m.tc-m.fc));
  return Math.min(0.36,0.14+d*0.035);
}
function resumeFall(){
  const p=G.piece,g=GRAV[G.g];
  if(!p){spawn();return;}
  let guard=0;
  while(collides(cellsOf(p))&&guard++<ROWS+COLS){p.r-=g.dr;p.c-=g.dc;}
  if(collides(cellsOf(p))){gameOver();return;}
  p.vr=0;p.vc=0;G.phase='fall';G.fallT=0;G.lockT=0;G.lockResets=0;
}
function flipGravity(idx){
  if(G.state!=='play'||G.phase!=='fall'||!G.piece||G.gravCD>0||idx===G.g){if(idx!==G.g)SFX.deny();return;}
  G.g=idx;G.gravCD=GRAV_CD;G.flipFlag=true;G.chain=0;G.pendingReturn='resume';
  for(const k in held)delete held[k];G.softHeld=false;
  SFX.flip(idx);G.shake=4;G.warp=1;
  G.rings.push({x:boardPx/2,y:boardPx/2,r:cell,max:boardPx*0.75,life:0.4,t:0,color:'#26bbff'});
  for(const d of G.dust){d.vx=GRAV[idx].dc*30;d.vy=GRAV[idx].dr*30;}
  const mv=settle();
  if(mv.length){G.moves=mv;G.moveKeys=new Set(mv.map(m=>m.tr+','+m.tc));G.phase='settle';G.phaseT=0;G.phaseDur=settleDur(mv);}
  else resolveStep();
  updateGravBtns();updatePadIcons();
}

/* ============================== game flow ============================== */
function newGame(){
  G.grid=emptyGrid();G.piece=null;G.queue=[];G.bag=[];G.genCount=0;
  G.hold=null;G.holdUsed=false;G.g=0;G.phase='fall';G.chain=0;G.maxChain=0;G.combo=0;
  G.score=0;G.dispScore=0;G.lines=0;G.level=1;G.fever=0;G.feverOn=0;G.spawnCount=0;
  G.gravCD=0;G.fallT=0;G.lockT=0;G.softHeld=false;G.shake=0;G.newBest=false;
  G.runT=0;G.hsDone=false;G.hsPending=false;G.conts=0;G.snap=null;G.slowT=0;G.warp=0;G.flashes=[];G.trails=[];G.clearRows=[];G.clearCols=[];step=0;
  for(const k in held)delete held[k];
  G.particles=[];G.popups=[];G.rings=[];G.clearing=new Set();G.moves=[];G.flipFlag=false;
  for(let i=0;i<3;i++)G.queue.push(nextType());
  G.state='play';
  if(!localStorage.getItem('flux.seen')){G.tipT=6;localStorage.setItem('flux.seen','1');}
  hide('menu');hide('pause');hide('over');
  FluxReward.begin();   // the server's paid clock starts with the run
  spawn();updateHud();updateGravBtns();updatePadIcons();drawPreviews();
  ensureAudio();if(AC)nextNote=AC.currentTime+0.1;
}
function gameOver(){
  if(G.phase==='over-anim')return;
  G.snap=G.grid.map(r=>r.slice());   // for the optional "watch an ad: continue"
  SFX.crash();G.shake=15;
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(G.grid[r][c]){shatterCell(r,c,G.grid[r][c],9,true);G.grid[r][c]=null;}
  if(G.piece)for(const[r,c]of cellsOf(G.piece))shatterCell(r,c,G.piece.type,9,true);
  G.piece=null;G.phase='over-anim';G.phaseT=0;G.phaseDur=1.35;
  G.newBest=G.score>G.best;
  if(G.newBest){G.best=G.score;localStorage.setItem('flux.best',G.best);}
}
function showOver(){
  G.state='over';
  document.getElementById('overScore').textContent=G.score;
  document.getElementById('oLines').textContent=G.lines;
  document.getElementById('oRound').textContent=G.level;
  document.getElementById('oChain').textContent=G.maxChain;
  document.getElementById('oBest').textContent=G.best;
  document.getElementById('newBest').style.display=G.newBest?'block':'none';
  document.getElementById('contBtn').style.display=(typeof FGAds!=="undefined"&&FGAds.available()&&G.conts<1&&G.lines>=2*LINES_PER_ROUND&&G.snap)?'block':'none';
  show('over');
}
/* continue after a loss: only ever started by the player pressing the ad button. Clears the 5 lines nearest the spawn side. */
function doContinue(){
  if(!G.snap)return;
  G.grid=G.snap.map(r=>r.slice());G.snap=null;G.conts++;
  const g=GRAV[G.g];
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){
    const d=g.dr===1?r:g.dr===-1?ROWS-1-r:g.dc===-1?COLS-1-c:c;
    if(d<5&&G.grid[r][c]){shatterCell(r,c,G.grid[r][c],5);G.grid[r][c]=null;}
  }
  G.state='play';G.phase='fall';G.chain=0;G.clearing=new Set();G.moves=[];G.moveKeys=new Set();G.piece=null;
  for(const k in held)delete held[k];G.softHeld=false;
  hide('over');SFX.fever();
  G.rings.push({x:boardPx/2,y:boardPx/2,r:cell,max:boardPx*0.9,life:0.6,t:0,color:'#ffd75e'});
  spawn();updateHud();ensureAudio();if(AC)nextNote=AC.currentTime+0.1;
}
function toMenu(){
  G.state='menu';G.piece=null;G.grid=emptyGrid();G.particles=[];G.popups=[];G.rings=[];
  hide('pause');hide('over');show('menu');
  document.getElementById('menuBest').textContent=G.best;
}
function pauseGame(){
  if(G.state!=='play')return;
  G.state='pause';show('pause');
}
function resumeGame(){
  if(G.state!=='pause')return;
  G.state='play';hide('pause');
  if(AC)nextNote=AC.currentTime+0.1;
}
function show(id){document.getElementById(id).classList.remove('hidden');}
function hide(id){document.getElementById(id).classList.add('hidden');}

/* ============================== fx ============================== */
function addParticle(x,y,kind,color,vx,vy,life,size){
  if(G.particles.length>420)return;
  G.particles.push({x,y,vx,vy,life,maxLife:life,color,kind,size:size||(kind==='shard'?cell*0.42:3),rot:Math.random()*6.28,vr:(Math.random()-0.5)*10});
}
function shatterCell(r,c,type,power,big){
  const x=(c+0.5)*cell,y=(r+0.5)*cell;
  const n=big?4:3;
  for(let i=0;i<n;i++){
    const a=Math.random()*Math.PI*2,s=(big?160:70)+Math.random()*power*30;
    addParticle(x+(Math.random()-0.5)*cell*0.5,y+(Math.random()-0.5)*cell*0.5,'shard',COLORS[type],
      Math.cos(a)*s+(big?(x-boardPx/2)*1.6:0),Math.sin(a)*s+(big?(y-boardPx/2)*1.6:0),big?1.5:0.7,big?cell*0.5:cell*0.34);
  }
  for(let i=0;i<2;i++)addParticle(x,y,'spark',COLORS[type],(Math.random()-0.5)*160,(Math.random()-0.5)*160,0.4);
}
function addPopup(x,y,text,color,size){
  G.popups.push({x,y,text,color,size,life:1.0,maxLife:1.0});
}
function initDust(){
  G.dust=[];
  for(let i=0;i<24;i++)G.dust.push({x:Math.random()*560,y:Math.random()*560,vx:0,vy:30,s:1+Math.random()*2,a:0.05+Math.random()*0.1});
}
initDust();

/* ============================== update ============================== */
const held={};
function update(dt){
  const real=dt;
  if(G.slowT>0&&G.state==='play'){G.slowT-=real;dt*=0.4;}   // slow motion on big clears: world slows, sound muffles
  G.time+=dt;
  musicTick();
  if(lp)lp.frequency.setTargetAtTime(G.slowT>0&&G.state==='play'?700:18000,AC.currentTime,0.05);
  // ambient menu pieces
  if(G.state==='menu'){
    if(Math.random()<dt*0.8&&G.ambient.length<8){
      const ty=TYPES[Math.floor(Math.random()*7)];
      G.ambient.push({type:ty,rot:Math.floor(Math.random()*4),x:Math.random()*boardPx,y:-60,vy:40+Math.random()*50,rotA:Math.random()*6.28,vr:(Math.random()-0.5)*0.8,a:0.35});
    }
    for(const a of G.ambient){a.y+=a.vy*dt;a.rotA+=a.vr*dt;}
    G.ambient=G.ambient.filter(a=>a.y<boardPx+80);
  }
  // particles / popups / rings always animate (except pause freeze for gameplay ones? keep fx alive)
  if(G.state!=='pause'){
    const g=GRAV[G.g];
    for(const p of G.particles){
      p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
      p.vx+=g.dc*500*dt;p.vy+=g.dr*500*dt;p.rot+=p.vr*dt;
    }
    G.particles=G.particles.filter(p=>p.life>0&&p.x>-80&&p.x<boardPx+80&&p.y>-80&&p.y<boardPx+80);
    for(const p of G.popups){p.life-=dt;p.y-=g.dr*40*dt;p.x-=g.dc*40*dt;}
    G.popups=G.popups.filter(p=>p.life>0);
    for(const r of G.rings)r.t+=dt;
    G.rings=G.rings.filter(r=>r.t<r.life);
    for(const d of G.dust){
      d.x+=GRAV[G.g].dc*30*dt;d.y+=GRAV[G.g].dr*30*dt;
      if(d.x<0)d.x+=boardPx;if(d.x>boardPx)d.x-=boardPx;
      if(d.y<0)d.y+=boardPx;if(d.y>boardPx)d.y-=boardPx;
    }
    G.shake=Math.max(0,G.shake-dt*22);
    for(const f of G.flashes)f.t+=dt;G.flashes=G.flashes.filter(f=>f.t<0.22);
    for(const f of G.trails)f.t+=dt;G.trails=G.trails.filter(f=>f.t<0.28);
    G.warp=Math.max(0,G.warp-dt*1.8);
  }
  if(G.state!=='play')return;
  G.gravCD=Math.max(0,G.gravCD-dt);G.runT+=real;
  G.tipT=Math.max(0,G.tipT-dt);
  if(G.hsPending&&G.phase==='fall'&&G.piece){   // the HS window: game paused until it is gone
    G.hsPending=false;G.state='reward';for(const k in held)delete held[k];G.softHeld=false;
    FluxReward.give(()=>{if(G.state==='reward'){G.state='play';if(AC)nextNote=AC.currentTime+0.1;}});
    return;
  }
  if(G.feverOn>0){G.feverOn-=dt;G.fever=Math.max(0,100*G.feverOn/8);if(G.feverOn<=0){G.feverOn=0;G.fever=0;}}
  else G.fever=Math.max(0,G.fever-3*dt);
  // DAS
  for(const k in held){
    const h=held[k];if(!h.move)continue;
    h.t+=dt;
    if(h.t>0.17){h.arr+=dt;while(h.arr>0.055){h.arr-=0.055;tryMove(h.move[0],h.move[1]);}}
  }
  if(G.piece){G.piece.vr*=Math.pow(0.0001,dt);G.piece.vc*=Math.pow(0.0001,dt);}
  if(G.phase==='fall'&&G.piece){
    const g=GRAV[G.g];
    G.fallT+=dt*(G.softHeld?14:1);
    const iv=speed();
    while(G.fallT>=iv){
      G.fallT-=iv;
      if(canMove(G.piece,g.dr,g.dc)){
        G.piece.r+=g.dr;G.piece.c+=g.dc;
        G.piece.vr-=g.dr*cell*0.5;G.piece.vc-=g.dc*cell*0.5;
        if(G.softHeld)G.score+=1;
      } else break;
    }
    if(!canMove(G.piece,g.dr,g.dc)){
      G.lockT+=dt;
      if(G.lockT>=LOCK_DELAY)lockPiece();
    } else G.lockT=0;
  }
  else if(G.phase==='clear'){G.phaseT+=dt;if(G.phaseT>=G.phaseDur)finishClear();}
  else if(G.phase==='settle'){G.phaseT+=dt;if(G.phaseT>=G.phaseDur){G.moves=[];G.moveKeys=new Set();resolveStep();}}
  else if(G.phase==='over-anim'){G.phaseT+=dt;if(G.phaseT>=G.phaseDur)showOver();}
  // score lerp
  G.dispScore+=(G.score-G.dispScore)*Math.min(1,dt*10);
  if(Math.abs(G.score-G.dispScore)<1)G.dispScore=G.score;
  updateHudLight();
}

/* ============================== rendering ============================== */
function roundRect(x,y,w,h,r){
  ctx.beginPath();
  ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
}
const cellCache=new Map();
function cellSprite(s,type,glow){
  const key=type+"|"+Math.round(s*10)+"|"+glow+"|"+dpr;
  let sp=cellCache.get(key);if(sp)return sp;
  const gp=Math.ceil(glow*1.6)+2,sz=Math.ceil((s+gp*2)*dpr);
  const cn=document.createElement("canvas");cn.width=sz;cn.height=sz;
  const c=cn.getContext("2d"),save=ctx;
  c.setTransform(dpr,0,0,dpr,0,0);
  ctx=c;drawCellBase(gp,gp,s,type,glow);ctx=save;
  sp={cn,gp,sz:sz/dpr};cellCache.set(key,sp);return sp;
}
function drawCell(x,y,s,type,alpha=1,glow=0){
  const sp=cellSprite(s,type,glow);
  ctx.globalAlpha=alpha;
  ctx.drawImage(sp.cn,x-sp.gp,y-sp.gp,sp.sz,sp.sz);
  drawCellGlyph(x,y,s,type,alpha);
  ctx.globalAlpha=1;
}
function drawCellBase(x,y,s,type,glow){
  const pad=Math.max(1,s*0.07),w=s-pad*2,rr=s*0.2;
  if(glow>0){ctx.shadowColor=COLORS[type];ctx.shadowBlur=glow;}
  const gr=ctx.createLinearGradient(x,y,x+w*0.6,y+s);
  gr.addColorStop(0,LIGHTS[type]);gr.addColorStop(0.42,COLORS[type]);gr.addColorStop(1,DARKS[type]);
  ctx.fillStyle=gr;
  roundRect(x+pad,y+pad,w,w,rr);ctx.fill();
  ctx.shadowBlur=0;
  // inset glass core
  const ins=s*0.15,cw=w-ins*2;
  const cg=ctx.createLinearGradient(x,y+pad+ins,x,y+pad+ins+cw);
  cg.addColorStop(0,'rgba(255,255,255,0.20)');cg.addColorStop(0.5,'rgba(255,255,255,0.03)');cg.addColorStop(1,'rgba(0,0,0,0.28)');
  ctx.fillStyle=cg;roundRect(x+pad+ins,y+pad+ins,cw,cw,rr*0.55);ctx.fill();
  // top specular
  const sp=ctx.createLinearGradient(x,y+pad,x,y+pad+w*0.5);
  sp.addColorStop(0,'rgba(255,255,255,0.55)');sp.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=sp;
  ctx.beginPath();ctx.moveTo(x+pad+rr,y+pad+1);ctx.lineTo(x+pad+w-rr,y+pad+1);ctx.quadraticCurveTo(x+pad+w-1,y+pad+1,x+pad+w-1,y+pad+rr);
  ctx.lineTo(x+pad+w-1,y+pad+w*0.32);ctx.quadraticCurveTo(x+pad+w*0.5,y+pad+w*0.46,x+pad+1,y+pad+w*0.32);
  ctx.lineTo(x+pad+1,y+pad+rr);ctx.quadraticCurveTo(x+pad+1,y+pad+1,x+pad+rr,y+pad+1);ctx.fill();
  ctx.strokeStyle='rgba(0,0,0,0.45)';ctx.lineWidth=1;
  roundRect(x+pad,y+pad,w,w,rr);ctx.stroke();
}
function drawCellGlyph(x,y,s,type,alpha){
  // distinct inner glyph per type (helps colour-blind players)
  ctx.strokeStyle='rgba(255,255,255,0.42)';ctx.fillStyle='rgba(255,255,255,0.42)';ctx.lineWidth=Math.max(1,s*0.05);
  const cx=x+s/2,cy=y+s/2,u=s*0.16;
  ctx.beginPath();
  switch(type){
    case 'I':for(let i=-1;i<=1;i++){ctx.moveTo(cx-u,cy+i*u*0.8);ctx.lineTo(cx+u,cy+i*u*0.8);}ctx.stroke();break;
    case 'O':ctx.arc(cx,cy,u*0.7,0,6.29);ctx.stroke();break;
    case 'T':ctx.moveTo(cx,cy-u);ctx.lineTo(cx+u,cy+u*0.8);ctx.lineTo(cx-u,cy+u*0.8);ctx.closePath();ctx.stroke();break;
    case 'S':ctx.moveTo(cx-u,cy);ctx.lineTo(cx+u,cy);ctx.moveTo(cx,cy-u);ctx.lineTo(cx,cy+u);ctx.stroke();break;
    case 'Z':ctx.moveTo(cx-u*0.8,cy-u*0.8);ctx.lineTo(cx+u*0.8,cy+u*0.8);ctx.moveTo(cx+u*0.8,cy-u*0.8);ctx.lineTo(cx-u*0.8,cy+u*0.8);ctx.stroke();break;
    case 'J':ctx.arc(cx,cy,u*0.75,0,6.29);ctx.stroke();ctx.beginPath();ctx.arc(cx,cy,u*0.25,0,6.29);ctx.fill();break;
    case 'L':ctx.moveTo(cx-u,cy-u);ctx.lineTo(cx-u,cy+u);ctx.lineTo(cx+u,cy+u);ctx.stroke();break;
    case 'B':{const pulse=0.6+0.4*Math.sin(G.time*8);ctx.globalAlpha=alpha*pulse;
      for(let i=0;i<4;i++){const a=i*Math.PI/4;ctx.moveTo(cx-Math.cos(a)*u,cy-Math.sin(a)*u);ctx.lineTo(cx+Math.cos(a)*u,cy+Math.sin(a)*u);}ctx.stroke();break;}
  }
}
function easeOut(x){return 1-Math.pow(1-x,3);}
/* starfield behind everything: drifts toward the gravity side, streaks on every flip and round-up */
const sc=document.getElementById('stars'),sctx=sc.getContext('2d');
const STARS=Array.from({length:90},()=>({x:Math.random(),y:Math.random(),z:0.25+Math.random()*0.75}));
function drawStars(dt){
  const W=window.innerWidth,H=window.innerHeight,d=1;
  if(sc.width!==Math.round(W*d)||sc.height!==Math.round(H*d)){sc.width=Math.round(W*d);sc.height=Math.round(H*d);}
  sctx.setTransform(d,0,0,d,0,0);sctx.clearRect(0,0,W,H);
  const g=GRAV[G.g],hot=G.feverOn>0,sp=(0.012+G.warp*0.45)*(hot?1.8:1);
  sctx.lineCap='round';
  for(const s of STARS){
    s.x=(s.x+g.dc*sp*s.z*dt+1)%1;s.y=(s.y+g.dr*sp*s.z*dt+1)%1;
    const px=s.x*W,py=s.y*H,L=G.warp*70*s.z;
    sctx.globalAlpha=0.22+0.55*s.z;
    const col=hot?'#ff9bd6':(s.z>0.8?'#bfeaff':'#8fa4ff');
    if(L>2){sctx.strokeStyle=col;sctx.lineWidth=0.7+s.z;sctx.beginPath();sctx.moveTo(px,py);sctx.lineTo(px-g.dc*L,py-g.dr*L);sctx.stroke();}
    else{sctx.fillStyle=col;const q=0.8+s.z*1.4;sctx.fillRect(px,py,q,q);}
  }
  sctx.globalAlpha=1;
}
function render(){
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,boardPx,boardPx);
  const shx=(Math.random()-0.5)*G.shake,shy=(Math.random()-0.5)*G.shake;
  ctx.save();ctx.translate(shx,shy);
  const hot=G.feverOn>0, g0=GRAV[G.g];
  // bg
  ctx.fillStyle='#0a0a14';ctx.fillRect(-10,-10,boardPx+20,boardPx+20);
  const bgGrad=ctx.createRadialGradient(boardPx/2,boardPx/2,boardPx*0.1,boardPx/2,boardPx/2,boardPx*0.75);
  bgGrad.addColorStop(0,hot?'rgba(255,46,166,0.14)':'rgba(38,224,255,0.07)');
  bgGrad.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=bgGrad;ctx.fillRect(0,0,boardPx,boardPx);
  // the floor: a lit edge on the side gravity pulls toward
  {
    const fx=g0.dc===1?boardPx:0,fy=g0.dr===1?boardPx:0;
    const horiz=g0.dr!==0;
    const fg=horiz?ctx.createLinearGradient(0,fy,0,fy-g0.dr*cell*2.6):ctx.createLinearGradient(fx,0,fx-g0.dc*cell*2.6,0);
    const pulse=0.55+0.25*Math.sin(G.time*3);
    fg.addColorStop(0,(hot?'rgba(255,46,166,':'rgba(38,224,255,')+(0.42*pulse)+')');fg.addColorStop(1,'rgba(38,224,255,0)');
    ctx.fillStyle=fg;
    if(horiz)ctx.fillRect(0,g0.dr===1?boardPx-cell*2.6:0,boardPx,cell*2.6);else ctx.fillRect(g0.dc===1?boardPx-cell*2.6:0,0,cell*2.6,boardPx);
    ctx.strokeStyle=hot?'rgba(255,120,200,0.9)':'rgba(120,235,255,0.9)';ctx.lineWidth=2;
    ctx.beginPath();
    if(horiz){const y=g0.dr===1?boardPx-1:1;ctx.moveTo(0,y);ctx.lineTo(boardPx,y);}else{const x=g0.dc===1?boardPx-1:1;ctx.moveTo(x,0);ctx.lineTo(x,boardPx);}
    ctx.stroke();
  }
  // grid
  ctx.strokeStyle='rgba(120,140,230,0.085)';ctx.lineWidth=1;
  ctx.beginPath();
  for(let i=1;i<COLS;i++){ctx.moveTo(i*cell,0);ctx.lineTo(i*cell,boardPx);}
  for(let i=1;i<ROWS;i++){ctx.moveTo(0,i*cell);ctx.lineTo(boardPx,i*cell);}
  ctx.stroke();
  // dust drifting with gravity
  for(const d of G.dust){
    ctx.globalAlpha=d.a*(hot?1.6:1);
    ctx.fillStyle=hot?'#ff2ea6':'#26e0ff';
    ctx.fillRect(d.x/560*boardPx,d.y/560*boardPx,d.s,d.s);
  }
  ctx.globalAlpha=1;
  // ambient menu pieces
  if(G.state==='menu'){
    for(const a of G.ambient){
      ctx.save();ctx.translate(a.x,a.y);ctx.rotate(a.rotA);ctx.globalAlpha=a.a;
      const cs=localCells(a.type,a.rot),b=localBounds(a.type,a.rot);
      const s=cell*0.8;
      for(const[r,c]of cs)drawCell((c-b.minC-(b.maxC-b.minC+1)/2)*s,(r-b.minR-(b.maxR-b.minR+1)/2)*s,s,a.type,a.a);
      ctx.restore();
    }
    ctx.globalAlpha=1;
  }
  // hard-drop trails
  for(const f of G.trails){
    const k=1-f.t/0.28;ctx.globalAlpha=0.32*k;ctx.fillStyle=f.color;
    for(let i=0;i<f.a.length;i++){
      const[r0,c0]=f.a[i],[r1,c1]=f.b[i];
      const x=Math.min(c0,c1)*cell+cell*0.18,y=Math.min(r0,r1)*cell+cell*0.18;
      const w=(Math.abs(c1-c0)+1)*cell-cell*0.36,h=(Math.abs(r1-r0)+1)*cell-cell*0.36;
      roundRect(x,y,w,h,cell*0.2);ctx.fill();
    }
  }
  ctx.globalAlpha=1;
  // settled cells
  const settleT=G.phase==='settle'?easeOut(Math.min(1,G.phaseT/G.phaseDur)):1;
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){
    const v=G.grid[r][c];if(!v)continue;
    if(G.phase==='settle'&&G.moveKeys.has(r+','+c))continue;
    drawCell(c*cell,r*cell,cell,v,1,hot?7:2);
  }
  if(G.phase==='settle'){
    for(const m of G.moves){
      const x=(m.fc+(m.tc-m.fc)*settleT)*cell,y=(m.fr+(m.tr-m.fr)*settleT)*cell;
      drawCell(x,y,cell,m.type,1,6);
    }
  }
  // landing flash
  for(const f of G.flashes){
    ctx.globalAlpha=0.7*(1-f.t/0.22);ctx.fillStyle='#fff';
    for(const[r,c]of f.cells){roundRect(c*cell+2,r*cell+2,cell-4,cell-4,cell*0.18);ctx.fill();}
  }
  ctx.globalAlpha=1;
  // clearing flash + a light beam sweeping along every cleared line
  if(G.phase==='clear'){
    const k=Math.min(1,G.phaseT/G.phaseDur),f=0.5+0.5*Math.sin(k*Math.PI*3);
    for(const key of G.clearing){
      const[r,c]=key.split(',').map(Number);
      ctx.globalAlpha=0.4+f*0.6;ctx.fillStyle='#ffffff';
      roundRect(c*cell+1,r*cell+1,cell-2,cell-2,cell*0.16);ctx.fill();
    }
    ctx.globalAlpha=1;
    const bx=-boardPx*0.3+k*boardPx*1.6;
    for(const r of G.clearRows){
      const bg=ctx.createLinearGradient(bx-boardPx*0.25,0,bx+boardPx*0.25,0);
      bg.addColorStop(0,'rgba(255,255,255,0)');bg.addColorStop(0.5,'rgba(255,255,255,0.85)');bg.addColorStop(1,'rgba(255,255,255,0)');
      ctx.fillStyle=bg;ctx.fillRect(0,r*cell,boardPx,cell);
    }
    for(const c of G.clearCols){
      const bg=ctx.createLinearGradient(0,bx-boardPx*0.25,0,bx+boardPx*0.25);
      bg.addColorStop(0,'rgba(255,255,255,0)');bg.addColorStop(0.5,'rgba(255,255,255,0.85)');bg.addColorStop(1,'rgba(255,255,255,0)');
      ctx.fillStyle=bg;ctx.fillRect(c*cell,0,cell,boardPx);
    }
  }
  // ghost + piece
  if(G.piece&&(G.phase==='fall'||G.phase==='settle')){
    const p=G.piece;
    if(G.phase==='fall'){
      const gc=ghostCells();
      ctx.setLineDash([4,4]);ctx.strokeStyle=COLORS[p.type];ctx.globalAlpha=0.4;ctx.lineWidth=1.5;
      for(const[r,c]of gc){roundRect(c*cell+2,r*cell+2,cell-4,cell-4,cell*0.14);ctx.stroke();}
      ctx.setLineDash([]);ctx.globalAlpha=1;
    }
    const glow=p.type==='B'?18:(hot?13:9);
    for(const[r,c]of cellsOf(p))drawCell(c*cell+p.vc,r*cell+p.vr,cell,p.type,1,glow);
    if(G.phase==='fall'&&G.lockT>0){
      ctx.globalAlpha=0.3*(G.lockT/LOCK_DELAY);
      ctx.fillStyle='#fff';
      for(const[r,c]of cellsOf(p)){roundRect(c*cell+2,r*cell+2,cell-4,cell-4,cell*0.14);ctx.fill();}
      ctx.globalAlpha=1;
    }
  }
  // rings
  for(const r of G.rings){
    const k=r.t/r.life;
    ctx.globalAlpha=(1-k)*0.75;ctx.strokeStyle=r.color;ctx.lineWidth=3*(1-k)+1;
    ctx.beginPath();ctx.arc(r.x,r.y,r.r+(r.max-r.r)*easeOut(k),0,6.29);ctx.stroke();
  }
  ctx.globalAlpha=1;
  // particles
  for(const p of G.particles){
    const a=Math.max(0,p.life/p.maxLife);
    ctx.globalAlpha=a;
    if(p.kind==='shard'){
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);
      ctx.fillStyle=p.color;
      roundRect(-p.size/2,-p.size/2,p.size,p.size,p.size*0.2);ctx.fill();
      ctx.strokeStyle='rgba(255,255,255,0.5)';ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(-p.size*0.3,-p.size*0.35);ctx.lineTo(p.size*0.3,-p.size*0.35);ctx.stroke();
      ctx.restore();
    } else {
      ctx.fillStyle=p.color;
      ctx.fillRect(p.x-p.size/2,p.y-p.size/2,p.size,p.size);
    }
  }
  ctx.globalAlpha=1;
  // popups
  for(const p of G.popups){
    const a=Math.max(0,p.life/p.maxLife);
    ctx.globalAlpha=a;
    ctx.font=`${p.size}px 'Russo One','Noto Sans Georgian',sans-serif`;
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.lineWidth=4;ctx.strokeStyle='rgba(6,6,14,0.85)';
    const scale=1+(1-a)*0.15;
    ctx.save();ctx.translate(p.x,p.y);ctx.scale(scale,scale);
    ctx.strokeText(p.text,0,0);ctx.fillStyle=p.color;ctx.fillText(p.text,0,0);
    ctx.restore();
  }
  ctx.globalAlpha=1;
  // danger vignette
  if(G.state==='play'){
    const g=GRAV[G.g];let danger=0;
    for(let i=0;i<3;i++){
      for(let j=0;j<(g.dr!==0?COLS:ROWS);j++){
        const r=g.dr===1?i:(g.dr===-1?ROWS-1-i:j);
        const c=g.dr!==0?j:(g.dc===-1?COLS-1-i:i);
        if(G.grid[r]&&G.grid[r][c])danger++;
      }
    }
    if(danger>4){
      const a=Math.min(0.4,(danger-4)*0.035)*(0.7+0.3*Math.sin(G.time*6));
      const vg=ctx.createRadialGradient(boardPx/2,boardPx/2,boardPx*0.35,boardPx/2,boardPx/2,boardPx*0.72);
      vg.addColorStop(0,'rgba(255,71,87,0)');vg.addColorStop(1,`rgba(255,71,87,${a})`);
      ctx.fillStyle=vg;ctx.fillRect(0,0,boardPx,boardPx);
    }
  }
  // slow-motion tint
  if(G.slowT>0){ctx.globalAlpha=Math.min(0.14,G.slowT*0.2);ctx.fillStyle='#8fd8ff';ctx.fillRect(0,0,boardPx,boardPx);ctx.globalAlpha=1;}
  // fever frame
  if(hot){
    ctx.strokeStyle=`rgba(255,46,166,${0.5+0.3*Math.sin(G.time*7)})`;
    ctx.lineWidth=3;roundRect(1.5,1.5,boardPx-3,boardPx-3,10);ctx.stroke();
  }
  ctx.restore();
}


/* ============================== previews & hud ============================== */
function drawMini(canvas,type,dim){
  const c2=canvas.getContext('2d');
  const w=canvas.width,h=canvas.height;
  c2.clearRect(0,0,w,h);
  if(!type)return;
  const cs=localCells(type,0),b=localBounds(type,0);
  const bw=b.maxC-b.minC+1,bh=b.maxR-b.minR+1;
  const s=Math.min((w-12)/bw,(h-12)/bh,22);
  const ox=(w-bw*s)/2-b.minC*s,oy=(h-bh*s)/2-b.minR*s;
  for(const[r,c]of cs){
    const x=ox+c*s,y=oy+r*s,pad=1.5;
    const gr=c2.createLinearGradient(x,y,x+s*0.7,y+s);
    gr.addColorStop(0,COLORS[type]);gr.addColorStop(1,DARKS[type]);
    c2.fillStyle=gr;
    c2.beginPath();
    const rr=s*0.16;
    c2.moveTo(x+pad+rr,y+pad);c2.arcTo(x+s-pad,y+pad,x+s-pad,y+s-pad,rr);c2.arcTo(x+s-pad,y+s-pad,x+pad,y+s-pad,rr);
    c2.arcTo(x+pad,y+s-pad,x+pad,y+pad,rr);c2.arcTo(x+pad,y+pad,x+s-pad,y+pad,rr);c2.fill();
    c2.strokeStyle='rgba(255,255,255,0.4)';c2.lineWidth=1;
    c2.beginPath();c2.moveTo(x+pad+2,y+pad+1);c2.lineTo(x+s-pad-2,y+pad+1);c2.stroke();
  }
}
function drawPreviews(){
  drawMini(document.getElementById('holdCv'),G.hold);
  drawMini(document.getElementById('mHold'),G.hold);
  for(let i=0;i<3;i++)drawMini(document.getElementById('next'+i),G.queue[i]);
  drawMini(document.getElementById('mNext'),G.queue[0]);
}
let lastHud={};
function setTxt(id,v){if(lastHud[id]!==v){lastHud[id]=v;document.getElementById(id).textContent=v;}}
function updateHud(){
  setTxt('bestVal',G.best);setTxt('menuBest',G.best);
  const rl=G.level>ROUNDS?String(G.level):G.level+'/'+ROUNDS;
  setTxt('roundVal',rl);setTxt('mRound',rl);setTxt('linesVal',G.lines);setTxt('mLines',G.lines);
  const pc=((G.lines%LINES_PER_ROUND)/LINES_PER_ROUND*100)+'%';
  document.getElementById('roundFill').style.width=pc;document.getElementById('mRoundFill').style.width=pc;
  setTxt('roundTag',G.hsDone?'★ HS':(G.diff>0?'HS '+ROUNDS:''));
}
function updateHudLight(){
  const s=Math.round(G.dispScore);
  setTxt('scoreVal',s);setTxt('mScore',s);
  const f=document.getElementById('feverFill');
  f.style.width=G.fever+'%';
  document.getElementById('feverCard').classList.toggle('hot',G.feverOn>0);
  // gravity cooldown rings
  const pct=G.gravCD/GRAV_CD;
  for(const b of gravBtns){
    const active=+b.dataset.g===G.g;
    b.classList.toggle('active',active);
    b.classList.toggle('tip',G.tipT>0&&!active);
    b.classList.toggle('cooling',pct>0&&!active);
    if(pct>0&&!active)b.style.background=`conic-gradient(var(--surface2) ${(1-pct)*360}deg, #1a1a26 0deg)`;
    else b.style.background='';
  }
}
const gravBtns=[...document.querySelectorAll('.gbtn')];
function updateGravBtns(){for(const b of gravBtns)b.classList.toggle('active',+b.dataset.g===G.g);}
function updatePadIcons(){
  const vert=GRAV[G.g].dr!==0;
  document.getElementById('mvLico').style.transform=vert?'':'rotate(90deg)';
  document.getElementById('mvRico').style.transform=vert?'':'rotate(90deg)';
  const ang=[0,90,180,-90][G.g];
  document.getElementById('dropIco').style.transform=`rotate(${ang}deg)`;
}

/* ============================== input ============================== */
function keyAction(key){
  const vert=GRAV[G.g].dr!==0;
  if(key==='ArrowLeft')return vert?{move:[0,-1]}:(G.g===1?{soft:true}:null);
  if(key==='ArrowRight')return vert?{move:[0,1]}:(G.g===3?{soft:true}:null);
  if(key==='ArrowDown')return vert?(G.g===0?{soft:true}:{move:[1,0]}):{move:[1,0]};
  if(key==='ArrowUp')return vert?(G.g===2?{soft:true}:{rotate:1}):{move:[-1,0]};
  return null;
}
window.addEventListener('keydown',e=>{
  if(e.repeat||FluxReward.open)return;
  if(!document.getElementById('about').classList.contains('hidden')){if(e.key==='Escape'||e.key==='Enter')hide('about');return;}
  ensureAudio();
  const k=e.key;
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(k))e.preventDefault();
  if(k==='m'||k==='M'){setMute(!muted);return;}
  if(k==='p'||k==='P'||k==='Escape'){
    if(G.state==='play')pauseGame();else if(G.state==='pause')resumeGame();
    return;
  }
  if(k==='Enter'){
    if(G.state==='menu')newGame();
    else if(G.state==='over')newGame();
    else if(G.state==='pause')resumeGame();
    return;
  }
  if(G.state!=='play')return;
  if(k===' '){hardDrop();return;}
  if(k==='z'||k==='Z'){tryRotate(-1);return;}
  if(k==='x'||k==='X'){tryRotate(1);return;}
  if(k==='c'||k==='C'||k==='Shift'){holdPiece();return;}
  if(k==='q'||k==='Q'){flipGravity((G.g+3)%4);return;}
  if(k==='e'||k==='E'){flipGravity((G.g+1)%4);return;}
  const a=keyAction(k);
  if(!a)return;
  if(a.move){tryMove(a.move[0],a.move[1]);held[k]={move:a.move,t:0,arr:0};}
  else if(a.soft){G.softHeld=true;held[k]={soft:true};}
  else if(a.rotate)tryRotate(a.rotate);
});
window.addEventListener('keyup',e=>{
  delete held[e.key];
  G.softHeld=Object.values(held).some(h=>h.soft);
});
window.addEventListener('blur',()=>{for(const k in held)delete held[k];G.softHeld=false;if(G.state==='play')pauseGame();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G.state==='play')pauseGame();});

/* pointer on board */
let pDown=null;
function pointerLane(e){
  const rect=cv.getBoundingClientRect();
  const px=(e.clientX-rect.left)/rect.width*COLS;
  const py=(e.clientY-rect.top)/rect.height*ROWS;
  return{px,py};
}
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{
  ensureAudio();
  if(G.state!=='play')return;
  e.preventDefault();
  if(e.button===2){hardDrop();return;}
  pDown={x:e.clientX,y:e.clientY,t:performance.now(),moved:0};
  cv.setPointerCapture(e.pointerId);
});
cv.addEventListener('pointermove',e=>{
  if(G.state!=='play'||!G.piece||G.phase!=='fall')return;
  if(e.pointerType==='touch'&&!pDown)return;
  const{px,py}=pointerLane(e);
  const vert=GRAV[G.g].dr!==0;
  const target=Math.floor(vert?px:py);
  const b=localBounds(G.piece.type,G.piece.rot);
  let center=vert?G.piece.c+(b.minC+b.maxC+1)/2:G.piece.r+(b.minR+b.maxR+1)/2;
  let steps=0;
  while(Math.floor(center)!==target&&steps++<COLS){
    const dir=Math.sign(target-center);
    const ok=vert?tryMove(0,dir,true):tryMove(dir,0,true);
    if(!ok)break;
    center=vert?G.piece.c+(b.minC+b.maxC+1)/2:G.piece.r+(b.minR+b.maxR+1)/2;
  }
  if(steps>0&&G.time-moveSndT>0.06){SFX.move();moveSndT=G.time;}
  if(pDown)pDown.moved=Math.max(pDown.moved,Math.hypot(e.clientX-pDown.x,e.clientY-pDown.y));
});
cv.addEventListener('pointerup',e=>{
  if(!pDown)return;
  const dt=performance.now()-pDown.t;
  const dx=e.clientX-pDown.x,dy=e.clientY-pDown.y;
  const g=GRAV[G.g];
  const along=(dx*g.dc+dy*g.dr)/(boardPx/COLS);
  if(G.state==='play'&&G.phase==='fall'){
    if(along>2&&dt<350)hardDrop();
    else if(pDown.moved<10&&dt<300)tryRotate(1);
  }
  pDown=null;
});
cv.addEventListener('pointercancel',()=>pDown=null);

/* pad buttons */
function bindRepeat(btn,fn){
  let iv=null,to=null;
  const start=e=>{e.preventDefault();ensureAudio();btn.classList.add('pressed');fn();
    to=setTimeout(()=>{iv=setInterval(fn,60);},180);};
  const stop=()=>{btn.classList.remove('pressed');clearTimeout(to);clearInterval(iv);iv=to=null;};
  btn.addEventListener('pointerdown',start);
  btn.addEventListener('pointerup',stop);btn.addEventListener('pointerleave',stop);btn.addEventListener('pointercancel',stop);
}
function padMove(dir){
  const vert=GRAV[G.g].dr!==0;
  if(vert)tryMove(0,dir);else tryMove(dir,0);
}
bindRepeat(document.getElementById('mvL'),()=>padMove(-1));
bindRepeat(document.getElementById('mvR'),()=>padMove(1));
document.getElementById('rotBtn').addEventListener('pointerdown',e=>{e.preventDefault();ensureAudio();tryRotate(1);});
document.getElementById('dropBtn').addEventListener('pointerdown',e=>{e.preventDefault();ensureAudio();hardDrop();});
document.getElementById('holdBtn').addEventListener('pointerdown',e=>{e.preventDefault();ensureAudio();holdPiece();});
document.getElementById('pauseBtn').addEventListener('pointerdown',e=>{e.preventDefault();ensureAudio();if(G.state==='play')pauseGame();else if(G.state==='pause')resumeGame();});
for(const b of gravBtns)b.addEventListener('pointerdown',e=>{e.preventDefault();ensureAudio();flipGravity(+b.dataset.g);});

/* header & overlays */
document.getElementById('muteBtn').addEventListener('click',()=>{ensureAudio();setMute(!muted);});
document.getElementById('vol').addEventListener('input',e=>{ensureAudio();setVol(+e.target.value);});
document.getElementById('vol2').addEventListener('input',e=>{ensureAudio();setVol(+e.target.value);});
document.getElementById('langBtn').addEventListener('click',()=>{lang=lang==='en'?'ka':'en';localStorage.setItem('flux.lang',lang);applyLang();});
document.getElementById('fsBtn').addEventListener('click',()=>{
  if(document.fullscreenElement)document.exitFullscreen();
  else document.documentElement.requestFullscreen().catch(()=>{});
});
document.getElementById('playBtn').addEventListener('click',()=>{ensureAudio();newGame();});
document.getElementById('resumeBtn').addEventListener('click',resumeGame);
document.getElementById('pRestartBtn').addEventListener('click',newGame);
document.getElementById('pMenuBtn').addEventListener('click',toMenu);
document.getElementById('againBtn').addEventListener('click',newGame);
document.getElementById('oMenuBtn').addEventListener('click',toMenu);
for(const ch of document.querySelectorAll('.chip')){
  ch.addEventListener('click',()=>{
    G.diff=+ch.dataset.diff;localStorage.setItem('flux.diff',G.diff);setDiffNote();updateHud();
    document.querySelectorAll('.chip').forEach(c=>c.classList.toggle('sel',c===ch));
  });
}
document.querySelectorAll('.chip').forEach(c=>c.classList.toggle('sel',+c.dataset.diff===G.diff));
function setDiffNote(){document.getElementById('diffNote').innerHTML=t('note'+G.diff);}
document.getElementById('aboutBtn').addEventListener('click',()=>show('about'));
document.getElementById('aboutBack').addEventListener('click',()=>hide('about'));
document.getElementById('about').addEventListener('pointerdown',e=>{if(e.target.id==='about')hide('about');});
document.getElementById('contBtn').addEventListener('click',async()=>{
  const b=document.getElementById('contBtn');b.disabled=true;
  const r=await FGAds.reward('continue');b.disabled=false;
  if(r.ok)doContinue();
});
if(typeof FGAds!=="undefined")FGAds.init({onStart(){adHold=true;if(AC)applyVol();},onEnd(){adHold=false;if(AC)applyVol();}});

/* ============================== boot ============================== */
setDiffNote();applyLang();applyVol();resize();updateHud();updateGravBtns();updatePadIcons();drawPreviews();
document.getElementById('menuBest').textContent=G.best;
let lastT=performance.now();
function loop(now){
  if(now-lastT<14){requestAnimationFrame(loop);return;}
  const dt=Math.min(0.05,(now-lastT)/1000);lastT=now;
  update(dt);render();drawStars(dt);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
window.addEventListener('resize',()=>{resize();drawPreviews();});
})();
