// =====================================================================================================
// GAME LAYER (3/3) - clean menu, HUD, higher/smaller arrow, Free Drive fly, Supabase leaderboard, FX
// =====================================================================================================
const SB_URL='https://lruzawdsjfkaluglbrjm.supabase.co';
const SB_KEY='sb_publishable_Mdsf6UEIRhv96QEss2alAw_PeeknFrN';

const G_CSS=`
:root{--y:#ffd21a;--ink:#0b0c10;--gr:#3cf06e;--rd:#ff5a4d}
#g-root{position:fixed;inset:0;pointer-events:none;font-family:"Segoe UI",Roboto,-apple-system,Helvetica,Arial,sans-serif;color:#fff;z-index:5;user-select:none;-webkit-user-select:none}
#g-root *{box-sizing:border-box}
:where(#g-root) button{all:unset;box-sizing:border-box;cursor:pointer}
#g-root button:focus-visible{outline:2px solid var(--y);outline-offset:2px}
.gd{font-family:Impact,Haettenschweiler,"Arial Narrow Bold","Franklin Gothic Bold",sans-serif;font-weight:400;letter-spacing:.02em}
.hz{height:7px;background:repeating-linear-gradient(-45deg,var(--y) 0 12px,#111 12px 24px);border-radius:2px}
#g-menu{position:absolute;left:0;top:0;bottom:0;width:min(430px,100%);padding:24px 26px 22px;background:linear-gradient(90deg,rgba(7,8,11,.96) 0%,rgba(7,8,11,.9) 80%,rgba(7,8,11,0) 100%);pointer-events:auto;overflow-y:auto;display:none;flex-direction:column;gap:12px}
#g-menu.on{display:flex}
.logo{line-height:.82;margin-top:2px}
.logo b{display:block;font-size:80px;color:var(--y);text-shadow:5px 5px 0 #000}
.logo i{display:block;font-style:normal;font-size:80px;color:transparent;-webkit-text-stroke:2px #fff;margin-top:-4px}
.lbl{font-size:10px;letter-spacing:.18em;text-transform:uppercase;opacity:.6;margin-bottom:5px}
.name-row{display:flex;gap:8px;align-items:center}
#g-name{all:unset;box-sizing:border-box;flex:1;padding:9px 12px;border:1px solid rgba(255,255,255,.22);border-radius:6px;background:rgba(255,255,255,.07);font-size:15px;font-weight:600;user-select:text;-webkit-user-select:text}
#g-name:focus{border-color:var(--y)}
#g-tod-m{padding:9px 12px;border-radius:6px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);font-size:12px;font-weight:700;white-space:nowrap}
#g-tod-m:hover{background:var(--y);color:#0b0c10}
.mb{display:flex;align-items:center;gap:12px;width:100%;padding:12px 14px 12px 0;background:rgba(255,255,255,.06);border-left:6px solid var(--y);border-radius:0 8px 8px 0;transition:transform .12s,background .12s}
.mb:hover,.mb:focus-visible{transform:translateX(5px);background:var(--y);color:#0b0c10}
.mb .tx{flex:1;padding-left:12px}
.mb .t1{font-size:28px;line-height:1}
.mb .t2{font-size:12px;opacity:.78;margin-top:3px}
.mb .ds{font-size:21px;opacity:.9}
.mb.alt{border-left-color:#fff}
.mb.res{border-left-color:var(--gr)}
.card{background:rgba(255,255,255,.055);border:1px solid rgba(255,255,255,.12);border-radius:10px;padding:12px 14px}
.lb-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
.tabs{display:flex;gap:6px}
.tabs button{padding:5px 12px;border-radius:20px;font-size:12px;font-weight:700;background:rgba(255,255,255,.09)}
.tabs button.on{background:var(--y);color:#0b0c10}
.live-dot{display:inline-flex;align-items:center;gap:5px;font-size:10.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;opacity:.8}
.live-dot i{display:inline-block;width:7px;height:7px;border-radius:50%;background:#3cf06e;box-shadow:0 0 8px #3cf06e}
.live-dot.off i{background:#ff9f43;box-shadow:none}
.lbr{display:flex;align-items:center;gap:10px;padding:5px 6px;border-radius:5px;font-size:13.5px}
.lbr:nth-child(odd){background:rgba(255,255,255,.035)}
.lbr .rk{width:26px;font-size:17px;color:var(--y);text-align:right}
.lbr .nm{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lbr .tm{font-variant-numeric:tabular-nums;font-weight:700}
.lbr.me{background:rgba(255,210,26,.18)!important;box-shadow:inset 3px 0 0 var(--y)}
.note{font-size:11px;opacity:.65;line-height:1.4;margin-top:7px}
#g-lb-side{position:absolute;top:16px;right:16px;width:270px;background:rgba(7,8,11,.78);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.15);border-top:4px solid var(--y);border-radius:10px;padding:12px 14px;pointer-events:auto;display:none}
@media (min-width:960px){#g-root.m-menu #g-lb-side{display:block}#g-menu .lb-inline{display:none}}
@media (max-width:959px){#g-lb-side{display:none!important}}
#g-hud{position:absolute;inset:0;display:none}
#g-hud.on{display:block}
#g-vig{position:fixed;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,rgba(255,40,30,0) 48%,rgba(255,40,30,.75) 100%);opacity:0;transition:opacity .08s}
#g-timer{position:absolute;top:12px;left:50%;transform:translateX(-50%);text-align:center;display:none}
#g-time{font-size:54px;line-height:1;text-shadow:3px 3px 0 #000}
#g-cp{display:inline-block;margin-top:4px;font-size:12px;font-weight:700;letter-spacing:.14em;background:rgba(0,0,0,.55);padding:3px 10px;border-radius:3px}
#g-split{font-size:22px;height:26px;margin-top:3px;text-shadow:2px 2px 0 #000}
#g-left{font-size:12px;opacity:.85;margin-top:2px;text-shadow:0 1px 3px #000}
#g-speed{position:absolute;right:22px;bottom:14px;text-align:right;text-shadow:3px 3px 0 #000}
#g-kmh{font-size:90px;line-height:.86}
#g-unit{font-size:13px;font-weight:800;letter-spacing:.2em;opacity:.85}
#g-gear{display:inline-block;margin-left:8px;width:30px;height:30px;line-height:30px;text-align:center;border-radius:5px;background:var(--y);color:#0b0c10;font-size:22px;text-shadow:none;vertical-align:middle}
#g-dmg{margin-top:4px;height:5px;width:120px;margin-left:auto;background:rgba(255,255,255,.18);border-radius:3px;overflow:hidden;display:none}
#g-dmg i{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--y),var(--rd));transition:width .15s}
#g-map{position:absolute;left:16px;bottom:16px;width:196px;height:196px;border-radius:50%;border:3px solid rgba(255,255,255,.85);box-shadow:0 4px 18px rgba(0,0,0,.45)}
#g-msg{position:absolute;top:24%;left:0;right:0;text-align:center;font-size:96px;color:var(--y);text-shadow:6px 6px 0 #000;opacity:0;transition:opacity .22s,transform .22s;transform:scale(.86)}
#g-msg.on{opacity:1;transform:scale(1)}
#g-msg small{display:block;font-size:26px;color:#fff;margin-top:6px}
#g-top{position:absolute;top:12px;left:12px;display:none;gap:6px;pointer-events:auto;flex-wrap:wrap;max-width:calc(100vw - 24px)}
#g-top.on{display:flex}
#g-top button{padding:8px 11px;border-radius:7px;background:rgba(10,12,16,.74);border:1px solid rgba(255,255,255,.22);font-size:12px;font-weight:700}
#g-top button:hover,#g-top button.on{background:var(--y);color:#0b0c10;border-color:var(--y)}
#g-jumps{position:absolute;top:52px;left:12px;display:none;gap:5px;pointer-events:auto;flex-wrap:wrap;max-width:520px}
#g-jumps.on{display:flex}
#g-jumps button{padding:5px 9px;border-radius:20px;background:rgba(10,12,16,.66);border:1px solid rgba(255,255,255,.18);font-size:11px;font-weight:700}
#g-jumps button:hover{background:var(--y);color:#0b0c10}
#g-hint{position:absolute;bottom:18px;left:228px;right:228px;margin:auto;max-width:640px;text-align:center;font-size:12px;line-height:1.5;background:rgba(0,0,0,.55);padding:6px 12px;border-radius:14px;transition:opacity 1s}
#g-res{position:absolute;inset:0;display:none;align-items:center;justify-content:center;pointer-events:auto;background:radial-gradient(ellipse at center,rgba(0,0,0,.35),rgba(0,0,0,.68))}
#g-res.on{display:flex}
.rc{width:min(430px,92vw);background:rgba(9,10,14,.95);border-radius:12px;padding:22px 22px 18px;border-top:8px solid var(--y);box-shadow:0 20px 60px rgba(0,0,0,.65)}
.rc .big{font-size:74px;line-height:.9;color:var(--y);text-shadow:4px 4px 0 #000}
.rc .sub{font-size:13px;opacity:.82;margin:6px 0 12px;min-height:18px}
.rc .btns{display:flex;gap:8px;margin-top:14px}
.rc .btns button{flex:1;text-align:center;padding:11px 0;border-radius:7px;background:rgba(255,255,255,.1);font-weight:800;font-size:13px;letter-spacing:.06em}
.rc .btns button.pri{background:var(--y);color:#0b0c10}
#g-touch{position:absolute;left:0;right:0;bottom:0;height:60%;display:none}
.tb{position:absolute;pointer-events:auto;width:78px;height:78px;border-radius:50%;background:rgba(255,255,255,.15);border:2px solid rgba(255,255,255,.45);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;letter-spacing:.05em;touch-action:none}
.tb.dn{background:rgba(255,210,26,.55)}
body.g-touch #g-map{left:auto;right:12px;top:60px;bottom:auto;width:130px;height:130px}
body.g-touch #g-speed{right:auto;left:16px;top:60px;bottom:auto;text-align:left}
body.g-touch #g-kmh{font-size:54px}
body.g-touch.g-play #g-touch{display:block}
body.g-touch #g-hint,body.g-touch #g-jumps{display:none!important}
body.g-play #btns,body.g-play #help,body.g-menu #btns,body.g-menu #help,body.g-menu #hud,body.g-fly #btns,body.g-fly #help{display:none}
body.g-play #hud{top:auto;bottom:222px;left:18px}body.g-play #hud h1{display:none}body.g-fly #hud{top:auto;bottom:16px;left:16px}
body.g-touch.g-play #hud{display:none}
.minik{font-size:11px;opacity:.6;line-height:1.45}
@media (max-width:700px){.logo b,.logo i{font-size:58px}#g-menu{padding:18px}#g-time{font-size:40px}#g-msg{font-size:66px}}
`;
{const s=document.createElement('style');s.textContent=G_CSS;document.head.appendChild(s)}
const $=id=>document.getElementById(id);
const fmt=ms=>{if(!(ms>=0))return '--:--.--';const t=Math.round(ms/10),cs=t%100,s=Math.floor(t/100)%60,m=Math.floor(t/6000);return String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')+'.'+String(cs).padStart(2,'0')};
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const TOUCH=!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches);
const TK={};
function getPlayerId(){let id=lsGet('gcrrush.pid');if(!id||id.length<12){id=(crypto&&crypto.randomUUID?crypto.randomUUID():('p-'+Math.random().toString(36).slice(2)+Date.now().toString(36)));lsSet('gcrrush.pid',id)}return id}
const PID=getPlayerId();

const LANDMARKS=[
  {label:'One Horizon',x:20.5,z:0,h:PI},
  {label:'Genpact',x:-2,z:205,h:0},
  {label:'AIT Chowk',x:12,z:2262,h:PI},
  {label:'Sec 55-56',x:-268,z:3120,h:Math.atan2(0.295,-0.955)},
  {label:'GC Ext',x:-560,z:3588,h:-PI/2},
  {label:'Grand Hyatt',x:-910,z:4010,h:PI},
  {label:'Grand Arch',x:55,z:4578,h:-PI/2}
];

// ---------------------------------------------------------------- DOM
function buildUI(){const R=document.createElement('div');R.id='g-root';R.innerHTML=`
<div id="g-vig"></div>
<div id="g-menu">
  <div class="logo gd"><b>GCR</b><i>RUSH</i></div>
  <div class="hz"></div>
  <div>
    <div class="lbl">Your name &middot; shown on the leaderboard</div>
    <div class="name-row">
      <input id="g-name" maxlength="18" spellcheck="false" autocomplete="off" placeholder="Enter your name">
      <button id="g-tod-m">Golden</button>
    </div>
  </div>
  <button class="mb res" id="g-resume" style="display:none"><div class="tx"><div class="t1 gd">RESUME RACE</div><div class="t2">Clock is paused</div></div></button>
  <button class="mb" id="g-r1"><div class="tx"><div class="t1 gd">RACE 1</div><div class="t2" id="g-r1s">One Horizon &rarr; Golf Course Ext</div></div><div class="ds gd" id="g-r1d"></div></button>
  <button class="mb" id="g-r2"><div class="tx"><div class="t1 gd">RACE 2</div><div class="t2" id="g-r2s">Golf Course Ext &rarr; One Horizon</div></div><div class="ds gd" id="g-r2d"></div></button>
  <button class="mb alt" id="g-free"><div class="tx"><div class="t1 gd">FREE DRIVE</div><div class="t2">No clock &middot; press F to fly around</div></div><div class="ds gd">FLY</div></button>
  <div class="card lb-inline">
    <div class="lb-head">
      <div class="tabs"><button id="g-t1" class="on">Race 1</button><button id="g-t2">Race 2</button></div>
      <span class="live-dot" id="g-ldot"><i></i><span>Live</span></span>
    </div>
    <div id="g-lb"></div>
    <div class="note" id="g-lbn"></div>
  </div>
  <div class="minik"><b>Controls:</b> WASD / arrows drive &middot; E / B nitro flames &middot; Space jump &middot; Shift drift &middot; H horn &middot; F fly (Free Drive) &middot; R reset &middot; C camera &middot; T light</div>
</div>
<div id="g-lb-side">
  <div class="lb-head">
    <div class="tabs"><button id="g-st1" class="on">Race 1</button><button id="g-st2">Race 2</button></div>
    <span class="live-dot" id="g-sldot"><i></i><span>Live</span></span>
  </div>
  <div id="g-slb"></div>
  <div class="note" id="g-slbn"></div>
</div>
<div id="g-hud">
  <div id="g-timer"><div id="g-time" class="gd">00:00.00</div><div id="g-cp">CHECKPOINT 0 / 0</div><div id="g-split" class="gd"></div><div id="g-left"></div></div>
  <div id="g-speed"><span id="g-kmh" class="gd">0</span><div><span id="g-unit">KM/H</span><span id="g-gear" class="gd">N</span></div><div id="g-dmg"><i></i></div></div>
  <canvas id="g-map" width="400" height="400"></canvas>
  <div id="g-msg" class="gd"></div>
  <div id="g-hint">WASD drive &middot; Space jump &middot; Shift drift &middot; H horn &middot; R reset &middot; C camera &middot; Esc menu</div>
  <div id="g-touch">
    <div class="tb" data-k="left" style="left:16px;bottom:26px;width:92px;height:92px">&#9664;</div>
    <div class="tb" data-k="right" style="left:120px;bottom:26px;width:92px;height:92px">&#9654;</div>
    <div class="tb" data-k="gas" style="right:16px;bottom:26px;width:96px;height:96px">GAS</div>
    <div class="tb" data-k="brake" style="right:124px;bottom:26px">BRAKE</div>
    <div class="tb" data-k="jump" style="right:16px;bottom:134px">JUMP</div>
    <div class="tb" data-k="hb" style="right:106px;bottom:116px">DRIFT</div>
    <div class="tb" data-k="horn" style="right:24px;bottom:226px;width:62px;height:62px">HORN</div>
  </div>
</div>
<div id="g-top">
  <button id="g-bm">Menu</button>
  <button id="g-bfly">Fly (F)</button>
  <button id="g-bc">Camera</button>
  <button id="g-btod">Golden</button>
  <button id="g-bfx">FX: High</button>
  <button id="g-bs">Sound on</button>
</div>
<div id="g-jumps"></div>
<div id="g-res"><div class="rc"><div class="lbl" id="g-rt"></div><div class="big gd" id="g-rtime"></div><div class="sub" id="g-rsub"></div><div id="g-rlb"></div><div class="note" id="g-rnote"></div>
  <div class="btns"><button class="pri" id="g-again">RACE AGAIN</button><button id="g-rfree">FREE DRIVE</button><button id="g-rmenu">MENU</button></div></div></div>`;
  document.body.appendChild(R);if(TOUCH)document.body.classList.add('g-touch');
  const nm=$('g-name');nm.value=racerName();
  const saveName=()=>{const v=nm.value.replace(/[\u0000-\u001f]/g,'').trim().slice(0,18);if(v){nm.value=v;lsSet('gcrrush.name',v)}else nm.value=racerName()};
  nm.addEventListener('change',saveName);nm.addEventListener('blur',saveName);
  for(const [k,el] of [['r1','g-r1'],['r2','g-r2']]){const tr=TRACKS[k];$(el+'s').textContent=tr.sub+' · '+tr.gates.length+' gates';$(el+'d').textContent=(tr.len/1000).toFixed(1)+' km'}
  const jb=$('g-jumps');for(const lm of LANDMARKS){const b=document.createElement('button');b.textContent=lm.label;b.addEventListener('click',e=>{e.currentTarget.blur();jumpTo(lm)});jb.appendChild(b)}
  const click=(id,fn)=>$(id).addEventListener('click',e=>{audioInit();e.currentTarget.blur();fn()});
  click('g-r1',()=>goRace('r1'));click('g-r2',()=>goRace('r2'));click('g-free',()=>goFree());click('g-resume',()=>resumeRace());
  click('g-t1',()=>{LB.tab='r1';renderLB()});click('g-t2',()=>{LB.tab='r2';renderLB()});
  click('g-st1',()=>{LB.tab='r1';renderLB()});click('g-st2',()=>{LB.tab='r2';renderLB()});
  click('g-bm',()=>openMenu());click('g-bfly',()=>toggleFly());
  click('g-bc',()=>{ST.cam=ST.cam==='chase'?'hood':'chase'});click('g-bs',()=>toggleMute());
  const flipTod=()=>{setTime(!golden);syncTodBtn()};
  click('g-tod-m',flipTod);click('g-btod',flipTod);syncTodBtn();
  click('g-bfx',()=>{if(window.__FX){const f=window.__FX.toggleFast();$('g-bfx').textContent=f?'FX: Fast':'FX: High'}});
  click('g-again',()=>goRace(RACE.key||'r1'));click('g-rfree',()=>goFree());click('g-rmenu',()=>openMenu());
  for(const b of R.querySelectorAll('.tb')){const k=b.dataset.k,on=e=>{e.preventDefault();audioInit();TK[k]=true;b.classList.add('dn')},off=e=>{TK[k]=false;b.classList.remove('dn')};
    b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('pointerleave',off)}}
function syncTodBtn(){const t=golden?'Day':'Golden';if($('g-tod-m'))$('g-tod-m').textContent=t;if($('g-btod'))$('g-btod').textContent=t}
function racerName(){let n=lsGet('gcrrush.name');if(!n){n='Racer '+(100+((Math.random()*900)|0));lsSet('gcrrush.name',n)}return n.slice(0,18)}
function jumpTo(lm){placePlayer(lm.x,lm.z,lm.h);CAM.h=lm.h;CAM.orb=0;if(ST.mode==='fly'){const f0=-Math.sin(lm.h),f1=-Math.cos(lm.h);camera.position.set(lm.x-f0*26,18,lm.z-f1*26);yaw=lm.h;pitch=-0.38}flash(lm.label.toUpperCase(),'',900)}

// ---------------------------------------------------------------- modes (Race 1, Race 2, Free Drive with Fly toggle)
function setMode(m){ST.mode=m;const play=m==='drive'||m==='race',freeAny=m==='drive'||m==='fly',B=document.body.classList;
  B.toggle('g-play',play);B.toggle('g-fly',m==='fly');B.toggle('g-menu',m==='menu');
  $('g-root').classList.toggle('m-menu',m==='menu');
  $('g-menu').classList.toggle('on',m==='menu');$('g-hud').classList.toggle('on',play);$('g-top').classList.toggle('on',play||m==='fly');
  $('g-jumps').classList.toggle('on',freeAny&&!TOUCH);
  $('g-bfly').style.display=freeAny?'':'none';$('g-bfly').textContent=m==='fly'?'Drive (F)':'Fly (F)';$('g-bfly').classList.toggle('on',m==='fly');
  $('g-bc').style.display=play?'':'none';$('g-bs').style.display=play?'':'none';$('g-timer').style.display=m==='race'?'block':'none';
  if(m!=='race')$('g-res').classList.remove('on');
  if(m==='menu'&&innerWidth>820)camera.setViewOffset(innerWidth,innerHeight,-innerWidth*0.1,0,innerWidth,innerHeight);else camera.clearViewOffset();
  if(m==='menu'){$('g-resume').style.display=(RACE.on&&RACE.phase!=='done')?'flex':'none';clearTrafficNear(PL.x,PL.z,44);syncTodBtn();renderLB();lbFetch()}
  if(play){$('g-hint').textContent=m==='drive'?'WASD drive · E nitro flames · F fly around · Space jump · Shift drift · H horn · R reset · Esc menu':'WASD drive · E nitro flames · Space jump · Shift drift · H horn · R reset · C camera · Esc menu';
    $('g-hint').style.opacity=TOUCH?0:1;clearTimeout(setMode.ht);setMode.ht=setTimeout(()=>{$('g-hint').style.opacity=0},8000)}}
function openMenu(){if(ST.mode==='menu')return;if(ST.mode==='race'&&RACE.phase!=='done')RACE.paused=true;for(const k in keys)keys[k]=false;setMode('menu')}
function goRace(k){$('g-res').classList.remove('on');startRace(k);RACE.paused=false;flash('');setMode('race');CAM.h=PL.h;CAM.orb=0}
function resumeRace(){RACE.paused=false;setMode('race')}
function goFree(){RACE.on=false;RACE.phase='';RACE.paused=false;clearRaceMeshes();clearTrafficNear(PL.x,PL.z,32);setMode('drive');CAM.h=PL.h;CAM.orb=0;arrow.visible=false;flash('FREE DRIVE','Press F anytime to fly around',1800)}
function goFly(){if(RACE.on)return;setMode('fly');camera.clearViewOffset();const f0=-Math.sin(PL.h),f1=-Math.cos(PL.h);camera.position.set(PL.x-f0*16,PL.y+8,PL.z-f1*16);yaw=PL.h;pitch=-0.34;camera.fov=64;camera.updateProjectionMatrix();arrow.visible=false;where.textContent='Fly mode — WASD move · Q/E down/up · Shift fast · drag to look · F to drive'}
function toggleFly(){if(ST.mode==='drive')goFly();else if(ST.mode==='fly'){setMode('drive');CAM.h=PL.h;CAM.orb=0;flash('DRIVING','',700)}}
let msgT=0;function flash(t,sub,ms=1000){const m=$('g-msg');if(!m)return;m.textContent=t;if(sub){const s=document.createElement('small');s.textContent=sub;m.appendChild(s)}m.classList.toggle('on',!!t);msgT=ms/1000}

// ---------------------------------------------------------------- sleek, higher, smaller guide arrow (out of your face!)
let arrow=null;
function buildArrow(){const sh=new THREE.Shape([[0,-1.4],[0.88,-0.2],[0.34,-0.2],[0.34,0.85],[-0.34,0.85],[-0.34,-0.2],[-0.88,-0.2]].map(p=>new THREE.Vector2(p[0],p[1])));
  const g=new THREE.ExtrudeGeometry(sh,{depth:0.16,bevelEnabled:true,bevelThickness:0.03,bevelSize:0.03,bevelSegments:1});g.rotateX(PI/2);g.translate(0,0.08,0);
  arrow=new THREE.Group();
  const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:0x42f572,emissive:0x138030,transparent:true,opacity:0.86}));
  const e=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x062e11,side:THREE.BackSide,transparent:true,opacity:0.65}));
  e.scale.set(1.07,1.25,1.07);arrow.add(e,m);arrow.visible=false;arrow.userData.dynamic=true;scene.add(arrow)}
function arrowUpdate(dt){if(!(ST.mode==='race'&&RACE.on&&RACE.phase!=='done')){arrow.visible=false;return}const tr=RACE.tr,ni=nearIdx(tr,PL.x,PL.z,RACE.ri);RACE.ri=ni.i;
  const target=tr.cum[RACE.ri]+44;let j=RACE.ri;while(j<tr.pts.length-1&&tr.cum[j]<target)j++;const g=tr.gates[RACE.gate];let tx=tr.pts[j][0],tz=tr.pts[j][1];
  if(g&&tr.cum[g.i]-tr.cum[RACE.ri]<44){tx=tr.pts[g.i][0];tz=tr.pts[g.i][1]}
  if(ni.d>60){tx=tr.pts[RACE.ri][0];tz=tr.pts[RACE.ri][1]}
  arrow.visible=true;
  const hood=ST.cam==='hood',f0=-Math.sin(PL.h),f1=-Math.cos(PL.h);
  const ax=PL.x+f0*(hood?8.5:2.2),az=PL.z+f1*(hood?8.5:2.2);
  const ay=PL.y+(hood?3.45:4.55)+Math.sin(ST.t*3.5)*0.06;
  arrow.position.set(ax,ay,az);
  const want=Math.atan2(-(tx-ax),-(tz-az));arrow.rotation.order='YXZ';arrow.rotation.y=angLerp(arrow.rotation.y,want,1-Math.exp(-10*dt));
  arrow.rotation.x=hood?0.22:0.32;arrow.scale.setScalar(hood?0.28:0.34)}

// ---------------------------------------------------------------- race logic per frame
function bestSplits(k){try{return JSON.parse(lsGet('gcrrush.splits.'+k)||'null')}catch(e){return null}}
function raceUpdate(dt,fx){const R=RACE,tr=R.tr;if(!R.on)return;
  if(R.phase==='count'){const before=Math.ceil(R.cd-0.6);R.cd-=dt;const n=Math.ceil(R.cd-0.6);if(n!==before||R.cd+dt>=3.6){if(n>0){flash(String(n),'',900);beep(520,0.18)}}
    if(R.cd<=0.6){R.phase='run';flash('GO!','',900);beep(880,0.35)}return}
  if(R.phase!=='run')return;R.t+=dt;
  const g=tr.gates[R.gate],a=(PL.x-g.c[0])*g.n[0]+(PL.z-g.c[1])*g.n[1],lat=Math.abs((PL.x-g.c[0])*g.n[1]-(PL.z-g.c[1])*g.n[0]);
  if(R.prevA<0&&a>=0&&lat<g.hw+8){R.splits.push(R.t);const bs=bestSplits(R.key),sp=$('g-split');
    if(bs&&bs[R.gate]!==undefined){const d=R.t-bs[R.gate];sp.textContent=(d<0?'−':'+')+Math.abs(d).toFixed(2);sp.style.color=d<0?'var(--gr)':'var(--rd)';clearTimeout(raceUpdate.st);raceUpdate.st=setTimeout(()=>{sp.textContent=''},3000)}
    R.gate++;beep(g.finish?990:760,0.22);if(g.finish){finishRace();return}flash('CHECKPOINT','',700);const ng=tr.gates[R.gate];R.prevA=(PL.x-ng.c[0])*ng.n[0]+(PL.z-ng.c[1])*ng.n[1]}else R.prevA=a;
  const i=Math.min(R.ri,tr.pts.length-2),tx=tr.pts[i+1][0]-tr.pts[i][0],tz=tr.pts[i+1][1]-tr.pts[i][1],tl=Math.hypot(tx,tz)||1,along=(PL.vx*tx+PL.vz*tz)/tl;
  if(along<-4){R.ww+=dt;if(R.ww>1.2&&msgT<=0)flash('WRONG WAY','',600)}else R.ww=0;
  if(fx.roof){R.stunts++;flash('ROOF HOP!','',800)}}
async function finishRace(){const R=RACE,tr=R.tr,ms=Math.round(R.t*1000);R.phase='done';flash('');
  const prevBest=localBest(R.key),valid=ms>=tr.minMs;if(valid&&(!prevBest||ms<prevBest))lsSet('gcrrush.splits.'+R.key,JSON.stringify(R.splits));
  $('g-rt').textContent=tr.name.toUpperCase()+' · '+tr.sub.toUpperCase();$('g-rtime').textContent=fmt(ms);
  $('g-rsub').textContent=!valid?'Time is impossibly fast for this route, so it was not saved.':(prevBest&&ms>=prevBest?'Your best is '+fmt(prevBest)+' (+'+((ms-prevBest)/1000).toFixed(2)+' s)':(prevBest?'New personal best! '+((prevBest-ms)/1000).toFixed(2)+' s faster':'First finish on '+tr.name+'!'));
  $('g-rnote').textContent=valid?'Posting to the live leaderboard…':'';$('g-rlb').textContent='';$('g-res').classList.add('on');beep(660,0.4);
  if(!valid)return;const res=await submitTime(R.key,ms);
  if(res.posted)$('g-rnote').textContent='Posted to the live leaderboard — share the link to challenge friends!';
  else if(res.shared&&!res.posted)$('g-rnote').textContent='Your faster record ('+fmt(res.cur)+') still stands.';
  else $('g-rnote').textContent=LB.note||'Saved on this device (offline).';
  renderLB($('g-rlb'),R.key,8)}

// ---------------------------------------------------------------- Supabase public leaderboard (with localStorage fallback)
const LB={mode:'wait',rows:{r1:[],r2:[]},loaded:{r1:false,r2:false},tab:'r1',note:'',busy:false};
function localBest(k){const v=+lsGet('gcrrush.best.'+k);return v>0?v:null}
const cleanRow=d=>{d=d||{};const ms=Number(d.ms);return {pid:String(d.player_id||''),name:(String(d.name==null?'Racer':d.name).replace(/[\u0000-\u001f\u2028\u2029]/g,'').trim().slice(0,18))||'Racer',ms:isFinite(ms)&&ms>0?Math.round(ms):0}};
function dedupeBest(list){const seen=new Set(),out=[];for(const r of list){if(!r.ms)continue;const key=r.pid||('n:'+r.name);if(seen.has(key))continue;seen.add(key);out.push(r)}return out}
async function sbFetchTrack(k){
  const u=`${SB_URL}/rest/v1/gcr_rush_scores?track=eq.${k}&select=player_id,name,ms,created_at&order=ms.asc,created_at.asc&limit=120`;
  const r=await fetch(u,{headers:{apikey:SB_KEY,Authorization:'Bearer '+SB_KEY}});
  if(!r.ok)throw new Error('HTTP '+r.status);
  const data=await r.json();
  LB.rows[k]=dedupeBest(data.map(cleanRow));LB.loaded[k]=true}
async function lbFetch(){if(LB.busy)return;LB.busy=true;
  try{await Promise.all([sbFetchTrack('r1'),sbFetchTrack('r2')]);LB.mode='shared';LB.note=''}
  catch(e){if(LB.mode!=='shared')LB.mode='local';LB.note='Can’t reach live leaderboard right now — showing this device.'}
  finally{LB.busy=false;renderLB()}}
function lbInit(){renderLB();lbFetch()}
async function submitTime(k,ms){const prev=localBest(k);if(!prev||ms<prev)lsSet('gcrrush.best.'+k,String(ms));
  const nmEl=$('g-name');const raw=nmEl?nmEl.value:racerName();const name=raw.replace(/[\u0000-\u001f]/g,'').trim().slice(0,18)||racerName();lsSet('gcrrush.name',name);
  const mine=LB.rows[k].find(r=>r.pid===PID);
  if(mine&&ms>=mine.ms&&mine.name===name)return {shared:true,posted:false,cur:mine.ms};
  try{
    const r=await fetch(`${SB_URL}/rest/v1/gcr_rush_scores`,{method:'POST',headers:{apikey:SB_KEY,Authorization:'Bearer '+SB_KEY,'Content-Type':'application/json',Prefer:'return=minimal'},
      body:JSON.stringify({track:k,player_id:PID,name,ms,car:'Thar'})});
    if(!r.ok)throw new Error('HTTP '+r.status);
    LB.mode='shared';LB.note='';await sbFetchTrack(k);renderLB();
    const cur=LB.rows[k].find(x=>x.pid===PID);return {shared:true,posted:true,cur:cur?cur.ms:ms}
  }catch(e){LB.note='Saved on this device (couldn’t reach live leaderboard).';return {shared:false}}}
function paintBoard(box,noteEl,dotEl,k,lim){
  if(!box)return;box.textContent='';
  const rows=LB.mode==='shared'?LB.rows[k]:[],lb=localBest(k);
  const row=(rk,name,ms,me)=>{const d=document.createElement('div');d.className='lbr'+(me?' me':'');const a=document.createElement('span');a.className='rk gd';a.textContent=rk;const b=document.createElement('span');b.className='nm';b.textContent=name;const c=document.createElement('span');c.className='tm';c.textContent=fmt(ms);d.append(a,b,c);box.appendChild(d)};
  rows.slice(0,lim).forEach((r,i)=>row(i+1,r.name,r.ms,r.pid===PID));
  const onBoard=rows.some(r=>r.pid===PID);
  if(LB.mode==='wait'){const e=document.createElement('div');e.className='note';e.textContent='Loading live times…';box.appendChild(e)}
  else if(LB.mode==='shared'&&!rows.length){const e=document.createElement('div');e.className='note';e.textContent='No times yet — set the first record!';box.appendChild(e)}
  if(lb&&!onBoard)row('•',racerName()+' (local)',lb,true);
  if(LB.mode==='local'&&!lb){const e=document.createElement('div');e.className='note';e.textContent='No times yet on this device.';box.appendChild(e)}
  if(dotEl){const live=LB.mode==='shared';dotEl.classList.toggle('off',!live);dotEl.querySelector('span').textContent=live?'Live':'Local'}
  if(noteEl)noteEl.textContent=LB.mode==='shared'?'Anyone with the link can compete. Best time per player.':(LB.note||'')}
function renderLB(target,key,max){
  if(target){paintBoard(target,null,null,key||LB.tab,max||8);return}
  const k=LB.tab;
  for(const [id,t] of [['g-t1','r1'],['g-t2','r2'],['g-st1','r1'],['g-st2','r2']])if($(id))$(id).classList.toggle('on',k===t);
  paintBoard($('g-lb'),$('g-lbn'),$('g-ldot'),k,8);
  paintBoard($('g-slb'),$('g-slbn'),$('g-sldot'),k,10)}

// ---------------------------------------------------------------- sound (layered Web Audio crash, crunch, glass, scrape)
const AU={ctx:null,on:true};
function audioInit(){if(AU.ctx){if(AU.ctx.state==='suspended')AU.ctx.resume();return}try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const ctx=new C();AU.ctx=ctx;
  const ms=ctx.createGain();ms.gain.value=0.55;ms.connect(ctx.destination);AU.master=ms;
  const o1=ctx.createOscillator(),o2=ctx.createOscillator(),lp=ctx.createBiquadFilter(),g=ctx.createGain();o1.type='sawtooth';o2.type='square';lp.type='lowpass';lp.frequency.value=380;lp.Q.value=3;g.gain.value=0;o1.connect(lp);o2.connect(lp);lp.connect(g);g.connect(ms);o1.start();o2.start();AU.eng={o1,o2,lp,g};
  const nb=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AU.noise=nb;
  const sk=ctx.createBufferSource();sk.buffer=nb;sk.loop=true;const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1100;bp.Q.value=2.5;const sg=ctx.createGain();sg.gain.value=0;sk.connect(bp);bp.connect(sg);sg.connect(ms);sk.start();AU.sk=sg;
  const h1=ctx.createOscillator(),h2=ctx.createOscillator(),hf=ctx.createBiquadFilter(),hg=ctx.createGain();h1.type='square';h2.type='square';h1.frequency.value=415;h2.frequency.value=518;hf.type='bandpass';hf.frequency.value=950;hf.Q.value=1.1;hg.gain.value=0;h1.connect(hf);hf.connect(hg);h2.connect(hf);hg.connect(ms);h1.start();h2.start();AU.horn=hg}catch(e){AU.ctx=null}}
function toggleMute(){AU.on=!AU.on;if(AU.master)AU.master.gain.value=AU.on?0.55:0;$('g-bs').textContent=AU.on?'Sound on':'Sound off'}
function boom(v,isCar){if(!AU.ctx||!AU.on)return;const c=AU.ctx,t=c.currentTime,k=Math.min(1,v/16);
  const sub=c.createOscillator(),sg=c.createGain();sub.type='sine';sub.frequency.setValueAtTime(110+k*40,t);sub.frequency.exponentialRampToValueAtTime(28,t+0.28);
  sg.gain.setValueAtTime(0.32+k*0.45,t);sg.gain.exponentialRampToValueAtTime(0.001,t+0.32);sub.connect(sg);sg.connect(AU.master);sub.start(t);sub.stop(t+0.35);
  const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=AU.noise;f.type='bandpass';f.frequency.setValueAtTime(isCar?920+v*50:480+v*60,t);f.Q.value=isCar?1.2:0.7;
  g.gain.setValueAtTime(Math.min(0.9,0.16+v*0.045),t);g.gain.exponentialRampToValueAtTime(0.001,t+0.35+k*0.2);s.connect(f);f.connect(g);g.connect(AU.master);s.start(t);s.stop(t+0.6);
  if(isCar&&v>8){for(let i=0;i<3;i++){const o=c.createOscillator(),og=c.createGain(),st=t+Math.random()*0.09;o.type='triangle';o.frequency.value=2200+Math.random()*2600;og.gain.setValueAtTime(0.05*k,st);og.gain.exponentialRampToValueAtTime(0.001,st+0.09);o.connect(og);og.connect(AU.master);o.start(st);o.stop(st+0.12)}}}
function scrapeSnd(){if(!AU.ctx||!AU.on)return;const c=AU.ctx,t=c.currentTime,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
  s.buffer=AU.noise;f.type='highpass';f.frequency.value=2400;g.gain.setValueAtTime(0.08,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.12);s.connect(f);f.connect(g);g.connect(AU.master);s.start(t);s.stop(t+0.14)}
function beep(f,len){if(!AU.ctx||!AU.on)return;const c=AU.ctx,t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0.18,t);g.gain.exponentialRampToValueAtTime(0.001,t+len);o.connect(g);g.connect(AU.master);o.start(t);o.stop(t+len+0.05)}
const GEARS=[0,8,15,24,33,99];let gearNow=1;
function audioUpdate(dt,inp,driving){if(!AU.ctx)return;const v=Math.abs(PL.vf);let gi=1;while(gi<5&&v>=GEARS[gi])gi++;if(driving&&gi>PL.prevGear&&inp.gas){PL.flameT=0.22;boom(2.2,false)}PL.prevGear=gi;gearNow=gi;const lo=GEARS[gi-1],hi=GEARS[gi]===99?56:GEARS[gi],fr=clamp((v-lo)/(hi-lo),0,1),thr=driving&&inp.gas?1:0;
  const rpm=driving?850+fr*3300+thr*350:820,f=rpm/60*2,t=AU.ctx.currentTime,E=AU.eng;E.o1.frequency.setTargetAtTime(f,t,0.05);E.o2.frequency.setTargetAtTime(f*0.5,t,0.05);E.lp.frequency.setTargetAtTime(240+rpm*0.22+thr*500,t,0.06);
  E.g.gain.setTargetAtTime(driving?(0.07+thr*0.08+fr*0.03):(ST.mode==='menu'?0.03:0),t,0.08);
  AU.sk.gain.setTargetAtTime(driving&&PL.ground&&(PL.slip>2.6||(inp.hb&&v>5))?clamp(PL.slip*0.03,0.05,0.22):0,t,0.05);
  AU.horn.gain.setTargetAtTime(driving&&inp.horn?0.16:0,t,0.015)}

// ---------------------------------------------------------------- HUD + minimap
const MM={roads:[],rings:[]};let mmCtx=null,areaT=0;
function mmPrepare(){const R=[];R.push({p:[[6,ZMIN],[6,ZMAX]],w:50});for(const [pts,w] of ARMS)R.push({p:pts,w:w+2});for(const r of (EXT.roads||[]))R.push({p:r.p,w:r.w+2});for(const r of (ROUTE.roads||[]))R.push({p:r.p,w:(r.w||8)+2});
  for(const k in ROUTE.segs)R.push({p:ROUTE.segs[k].pts,w:ROUTE.segs[k].hw*1.25});MM.roads=R;MM.rings=[[RC[0],RC[1],(RI+RO)/2,RO-RI+2],[ROUTE.ring[0],ROUTE.ring[1],32,14]];mmCtx=$('g-map').getContext('2d')}
function mmDraw(){const c=mmCtx,W=400,sp=Math.hypot(PL.vx,PL.vz),sc=(0.95-Math.min(0.4,sp*0.009));c.clearRect(0,0,W,W);c.save();c.beginPath();c.arc(W/2,W/2,W/2,0,7);c.clip();
  c.fillStyle='rgba(16,20,18,.82)';c.fillRect(0,0,W,W);c.translate(W/2,W/2);c.rotate(PL.h);c.scale(sc,sc);c.translate(-PL.x,-PL.z);c.lineCap='round';c.lineJoin='round';
  const vr=W/sc*0.75;c.strokeStyle='#59606b';for(const r of MM.roads){const p=r.p;let near=false;for(const q of p)if(Math.abs(q[0]-PL.x)<vr+400&&Math.abs(q[1]-PL.z)<vr+400){near=true;break}if(!near&&p.length>2)continue;
    c.lineWidth=r.w;c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke()}
  for(const [x,z,r,w] of MM.rings){c.lineWidth=w;c.beginPath();c.arc(x,z,r,0,7);c.stroke()}
  if(ST.mode==='race'&&RACE.on){const tr=RACE.tr;c.strokeStyle='#ffd21a';c.lineWidth=4/sc;c.beginPath();const a=Math.max(0,RACE.ri-5);for(let i=a;i<tr.pts.length;i+=2){const q=tr.pts[i];if(i===a)c.moveTo(q[0],q[1]);else c.lineTo(q[0],q[1])}c.stroke();
    const g=tr.gates[RACE.gate];if(g){c.fillStyle=g.finish?'#fff':'#3cf06e';c.beginPath();c.arc(tr.pts[g.i][0],tr.pts[g.i][1],7/sc,0,7);c.fill()}}
  c.fillStyle='#d9dee6';for(const k of CARS){if(k.state===3||k.state===2)continue;const dx=k.x-PL.x,dz=k.z-PL.z;if(dx*dx+dz*dz>vr*vr)continue;c.fillRect(k.x-1.5/sc,k.z-1.5/sc,3/sc,3/sc)}
  c.restore();c.save();c.translate(W/2,W/2);c.fillStyle='#ffd21a';c.strokeStyle='#000';c.lineWidth=3;c.beginPath();c.moveTo(0,-14);c.lineTo(10,11);c.lineTo(0,6);c.lineTo(-10,11);c.closePath();c.fill();c.stroke();
  c.rotate(PL.h);c.fillStyle='#fff';c.font='bold 22px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('N',0,-W/2+20);c.restore()}
function areaName(x,z,y){if(Math.abs(x-6)<75&&z>ZMIN-30&&z<ZMAX-20){if(z<-100)return 'Golf Course Road · north end';if(z<150)return 'Golf Course Road · One Horizon Center';if(z<295)return y<-2?'Genpact Chowk underpass':'Genpact Chowk';if(z<640)return 'Sector 53-54 Rapid Metro';if(z<1900)return 'Golf Course Road';return 'Sector 54 Chowk · Suncity'}
  if(Math.hypot(x-ROUTE.ring[0],z-ROUTE.ring[1])<60)return 'AIT Chowk';const N={A:'Golf Course Road south · Raghvendra Marg',B:'Golf Course Extension Road',B2:'Golf Course Extension Road',B3:'Golf Course Extension Road',C:'Dayma Road · Sector 58',C2:'Dayma Road · Sector 58',D:'Archview Drive · Ireo Grand Arch',D2:'Archview Drive'};
  let best='Gurugram',bd=70;for(const k in SEGP){const pr=SEGP[k].proj(x,z);if(pr.d<bd){bd=pr.d;best=N[k]||'Gurugram'}}return best}
function hudUpdate(dt){if(msgT>0){msgT-=dt;if(msgT<=0)$('g-msg').classList.remove('on')}
  if(ST.flashV>0){ST.flashV=Math.max(0,ST.flashV-dt*3.8);const v=$('g-vig');if(v)v.style.opacity=ST.flashV.toFixed(2)}
  if(ST.nearCd>0)ST.nearCd-=dt;
  const play=ST.mode==='drive'||ST.mode==='race';if(!play)return;
  const kmh=Math.round(Math.abs(PL.vf)*3.6);$('g-kmh').textContent=kmh;$('g-gear').textContent=PL.vf<-0.3?'R':(kmh<1?'N':String(gearNow));
  const db=$('g-dmg');if(db){db.style.display=PL.dmg>0.2?'block':'none';db.firstElementChild.style.width=Math.min(100,PL.dmg/5*100)+'%'}
  if(ST.mode==='race'&&RACE.on){$('g-time').textContent=fmt(RACE.t*1000);$('g-cp').textContent=RACE.phase==='done'?'FINISHED':'CHECKPOINT '+Math.min(RACE.gate,RACE.tr.gates.length-1)+' / '+(RACE.tr.gates.length-1);
    $('g-left').textContent=RACE.phase==='done'?'':((RACE.tr.len-RACE.tr.cum[RACE.ri])/1000).toFixed(1)+' km to the finish';
    RACE.gm.forEach((g,i)=>{const v=RACE.phase!=='done'&&(i===RACE.gate||i===RACE.gate+1);g.grp.visible=v;if(v)g.mat.opacity=i===RACE.gate?(g.grp.children.length&&RACE.tr.gates[i].finish?0.6:0.65+Math.sin(ST.t*6)*0.25):0.25})}
  mmDraw();areaT-=dt;if(areaT<=0){areaT=0.5;where.textContent=areaName(PL.x,PL.z,PL.y)}}
function fxHandle(fx){
  if(fx.scrape){spawnSparks(fx.px,PL.y+0.6,fx.pz,fx.nx*3,2,fx.nz*3,3);scrapeSnd()}
  if(fx.hit>2.4){
    const hard=fx.hit>9,mega=fx.hit>14;
    CAM.shake=Math.min(1.3,CAM.shake+fx.hit/11);
    if(fx.nx!==undefined){CAM.punchX+=fx.nx*Math.min(0.9,fx.hit*0.04);CAM.punchZ+=fx.nz*Math.min(0.9,fx.hit*0.04)}
    boom(fx.hit,!!fx.car);
    spawnSparks(fx.px!==undefined?fx.px:PL.x,PL.y+0.7,fx.pz!==undefined?fx.pz:PL.z,(fx.nx||0)*4,2.8,(fx.nz||0)*4,Math.min(26,Math.ceil(fx.hit*1.8)));
    spawnDust(fx.px!==undefined?fx.px:PL.x,PL.y+0.25,fx.pz!==undefined?fx.pz:PL.z,Math.min(10,Math.ceil(fx.hit*0.55)),0.95);
    if(hard){spawnDebris(fx.px!==undefined?fx.px:PL.x,PL.y+0.8,fx.pz!==undefined?fx.pz:PL.z,(fx.nx||0)*3,3,(fx.nz||0)*3,Math.min(10,Math.ceil(fx.hit*0.5)),fx.car?fx.col:0x8c8a84);
      ST.flashV=Math.min(0.85,fx.hit/18);if(mega)ST.hitstop=0.045;if(msgT<=0)flash(mega?'SLAM!':'CRASH!','',550)}}
  if(fx.near&&ST.nearCd<=0&&msgT<=0){ST.nearCd=1.8;flash('NEAR MISS!','',600);beep(980,0.08)}
  if(fx.land>4.5){CAM.shake=Math.min(1,CAM.shake+fx.land/18);boom(fx.land*0.4,false);spawnDust(PL.x,PL.y+0.15,PL.z,Math.min(10,Math.ceil(fx.land*0.8)),0.85)}
  if(fx.jump)beep(300,0.12);
  if(fx.roof){boom(4,true);spawnSparks(PL.x,PL.y+0.2,PL.z,0,2,0,8)}}

// ---------------------------------------------------------------- input
function readInput(){const K=keys;return {gas:!!(K.KeyW||K.ArrowUp||TK.gas),brake:!!(K.KeyS||K.ArrowDown||TK.brake),steer:((K.KeyD||K.ArrowRight||TK.right)?1:0)-((K.KeyA||K.ArrowLeft||TK.left)?1:0),hb:!!(K.ShiftLeft||K.ShiftRight||TK.hb),jump:!!(K.Space||TK.jump),horn:!!(K.KeyH||TK.horn),boost:!!(K.KeyE||K.KeyB)}}
addEventListener('keydown',e=>{const tg=e.target;if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA')){e.stopPropagation();if(e.key==='Enter'||e.key==='Escape')tg.blur();return}
  if(!ST.ready)return;const play=ST.mode==='drive'||ST.mode==='race';
  if(play&&['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
  if(e.repeat)return;audioInit();
  if(e.code==='KeyT'){setTimeout(syncTodBtn,0)}
  if(e.code==='KeyF'&&(ST.mode==='drive'||ST.mode==='fly')){toggleFly();return}
  if(play){if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();openMenu()}else if(e.code==='KeyR'){if(!(ST.mode==='race'&&RACE.phase==='count'))respawnPlayer()}else if(e.code==='KeyC')ST.cam=ST.cam==='chase'?'hood':'chase';else if(e.code==='KeyM')toggleMute();
    else if(e.code==='Enter'&&ST.mode==='race'&&RACE.phase==='done')goRace(RACE.key)}
  else if(ST.mode==='fly'&&e.code==='Escape')openMenu();
  else if(ST.mode==='menu'&&e.code==='Escape'&&RACE.on&&RACE.paused&&RACE.phase!=='done')resumeRace()},true);
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;for(const k in TK)TK[k]=false});
renderer.domElement.addEventListener('pointerdown',e=>{CAM.drag=true;CAM.lx=e.clientX;CAM.ly=e.clientY;CAM.idle=0;audioInit()});
addEventListener('pointerup',()=>{CAM.drag=false;CAM.idle=0});
addEventListener('pointermove',e=>{if(!CAM.drag||!(ST.mode==='drive'||ST.mode==='race'))return;CAM.orb-=(e.clientX-CAM.lx)*0.006;CAM.orbP=clamp(CAM.orbP+(e.clientY-CAM.ly)*0.003,-0.25,0.6);CAM.lx=e.clientX;CAM.ly=e.clientY;CAM.idle=0});
addEventListener('resize',()=>{if(ST.mode==='menu'&&innerWidth>820)camera.setViewOffset(innerWidth,innerHeight,-innerWidth*0.1,0,innerWidth,innerHeight);else camera.clearViewOffset()});

// ---------------------------------------------------------------- boot + per-frame hook
function initWorld(){try{setupCW();populate();buildNPCMeshes();const np=setupParked(),nc=COLL.build();setupThar();setupSkid();setupParticles();gateMeshes();buildTracks();buildArrow();
  if(window.RFX)RFX.init();else setTime(golden);
  buildUI();mmPrepare();ST.ready=true;setMode('menu');lbInit();
  window.__G={ST,PL,CAM,RACE,CARS,FREE,CW,TRACKS,LB,COLL,THAR_ROOT:THAR&&THAR.root,startRace,goRace,goFree,goFly,toggleFly,openMenu,respawnPlayer,placePlayer,lbFetch};
  console.log('GCR Rush ready:',CARS.length,'cars (',np,'parked ),',nc,'collision segments')}catch(e){console.error('game init failed',e)}}
setTimeout(initWorld,80);
let lastJump=false,honkT=0;
function frame(dt){if(!ST.ready)return false;ST.t+=dt;
  if(ST.hitstop>0){ST.hitstop-=dt;updateParticles(dt*0.2);hudUpdate(dt);return ST.mode!=='fly'}
  const inp=readInput(),fx={hit:0,land:0,jump:0,roof:0,car:0,wall:0,scrape:0,near:0},play=(ST.mode==='drive'||ST.mode==='race');
  NEAR.length=0;for(const c of CARS){if(c.state!==0&&c.state!==1&&c.state!==2)continue;if(Math.abs(c.x-PL.x)<40&&Math.abs(c.z-PL.z)<40)NEAR.push(c)}
  if(play){const R=RACE,hold=ST.mode==='race'&&R.phase==='count',done=ST.mode==='race'&&R.phase==='done',ji=inp.jump&&!lastJump;lastJump=inp.jump;
    const pin=hold?{gas:false,brake:true,steer:0,hb:true,jump:false,horn:false,boost:false}:done?{gas:false,brake:true,steer:0,hb:false,jump:false,horn:false,boost:false}:{gas:inp.gas,brake:inp.brake,steer:inp.steer,hb:inp.hb,jump:ji,horn:inp.horn,boost:inp.boost};
    const sp=Math.hypot(PL.vx,PL.vz),n=Math.min(8,Math.max(1,Math.ceil(sp*dt/0.35)));for(let i=0;i<n;i++){playerStep(dt/n,pin,fx);pin.jump=false;freeCollide()}
    if(hold){PL.vx=PL.vz=0}if(PL.ghost>0)PL.ghost-=dt;
    if(inp.horn&&ST.t-honkT>0.45){honkT=ST.t;honk(PL.x,PL.z,-Math.sin(PL.h),-Math.cos(PL.h))}
    skidMarks(PL.ground&&(PL.slip>2.6||(pin.hb&&Math.abs(PL.vf)>5)||(pin.brake&&PL.vf>14)));
    if(ST.mode==='race')raceUpdate(dt,fx);fxHandle(fx)}else lastJump=false;
  for(const cw of CW)cw.obs.length=0;if(play)addObs(PL.x,PL.z,PL.vx,PL.vz,2.1);for(const c of FREE)addObs(c.x,c.z,c.vx,c.vz,c.T.L/2);
  const cam=camera.position;for(const cw of CW)laneUpdate(cw,dt,cam);freeUpdate(dt,play?PL.x:cam.x,play?PL.z:cam.z);
  updateParticles(dt);
  tharVisual(dt,play?inp:null);
  if(ST.mode==='menu')camShow(dt);else if(play)camGame(dt);
  renderCars();arrowUpdate(dt);hudUpdate(dt);audioUpdate(dt,inp,play);
  return ST.mode!=='fly'}
return {frame};
