/* ===================== INK LEGION: screens and controls ===================== */
const $=s=>document.querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const sfx=n=>{try{RG.sfx(n)}catch(e){}};const nf=n=>Math.floor(n).toLocaleString('en-GB');const fmtT=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
const METAK='eg.inklegion.meta';let META={stars:[],up:{},diff:'normal',speed:1,wins:{},played:0};try{Object.assign(META,JSON.parse(localStorage.getItem(METAK)||'{}'))}catch(e){}
const saveMeta=()=>{try{localStorage.setItem(METAK,JSON.stringify(META))}catch(e){}};
let B=null;const UI={cam:0,s:3,W:0,H:0,d:1,paused:false,acc:0,last:0,raf:0,land:null,lk:'',fx:[],shake:0,banner:null,drag:null,flagMode:false,sfxT:{},panV:0,follow:true};
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),2600)}
function modal(h){const o=$('#ov');o.innerHTML=`<div class="sh" role="dialog" aria-modal="true">${h}</div>`;o.hidden=false;return o.firstChild}
function closeModal(){$('#ov').hidden=true;$('#ov').innerHTML=''}
let achDef=false;function ach(id){try{if(!window.EGA)return;if(!achDef){EGA.define('inklegion','Ink Legion',ACH.map(a=>({id:a[0],n:a[1],d:a[2],c:a[3]})));achDef=true}if(!EGA.has('inklegion',id))EGA.unlock('inklegion',id)}catch(e){}}
const starTotal=()=>META.stars.reduce((a,b)=>a+(b||0),0),starSpent=()=>{let n=0;for(const U of UPGRADES)for(let l=0;l<(META.up[U.id]||0);l++)n+=U.cost[l];return n},starFree=()=>starTotal()-starSpent();
const unlockedTo=()=>{let i=0;while(i<MISSIONS.length&&META.stars[i])i++;return Math.min(i,MISSIONS.length-1)};
/* ---------- menus ---------- */
function stickArt(cv,type,side,mode,t){const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);cv.width=r.width*d;cv.height=r.height*d;const g=cv.getContext('2d'),T=TYPES[type],s=r.height/(T.h+10);
  g.setTransform(d*s,0,0,d*s,d*r.width*.45,d*r.height*.94);drawStick(g,{type,side,mode:mode||'idle',t:t||0,p:.2,id:3,hit:0,carry:type==='miner'?1:0},1)}
function titleV(){$('#game').hidden=true;$('#app').hidden=false;document.body.classList.remove('ingame');const V=$('#view'),nx=unlockedTo();
  V.innerHTML=`<div class="hero"><canvas id="heroC"></canvas><h1 class="vh">Ink Legion</h1></div><p class="lede">Mine gold, raise an army of ink, and knock down the enemy statue. Lead a soldier into battle yourself when it matters.</p>
   <div class="menu"><button class="big" id="tCamp">Campaign<small>Mission ${nx+1} of ${MISSIONS.length} · ${starTotal()} stars</small></button>
   <div class="two"><button class="alt" id="tUp">Upgrades${starFree()?` <span class="dot">${starFree()}</span>`:''}</button><button class="alt" id="tSk">Skirmish</button></div>
   <div class="two"><button class="alt" id="tH">How to play</button><button class="alt" id="tR">Records</button></div></div>`;
  $('#tCamp').onclick=()=>{sfx('tap');campaignV()};$('#tUp').onclick=()=>{sfx('tap');upgradesV()};$('#tSk').onclick=()=>{sfx('tap');skirmishPick()};$('#tH').onclick=howTo;$('#tR').onclick=records;
  requestAnimationFrame(()=>{const c=$('#heroC');if(!c)return;const r=c.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);c.width=r.width*d;c.height=r.height*d;const g=c.getContext("2d"),s=r.height/185;
    const L=paintLand(s,r.height,d,false);g.drawImage(L.c,-(L.W*d-c.width)*.3,0);const gy=GROUND(r.height);
    g.setTransform(d*s,0,0,d*s,d*r.width*.08,d*gy);drawStatue(g,0,1,0);g.setTransform(-d*s,0,0,d*s,d*r.width*.92,d*gy);drawStatue(g,1,.6,0);
    const U=(side,type,x,mode,tt)=>{g.setTransform(d*s*(side?-1:1),0,0,d*s,d*r.width*x,d*gy);drawStick(g,{type,side,mode,t:tt||0,p:x*9,id:(x*100)|0,hit:0,carry:0},0)};
    U(0,'miner',.2,'mine',.2);U(0,'archer',.33,'atk',.25);U(0,'spear',.44,'atk',.2);U(0,'sword',.5,'atk',.2);U(1,'sword',.56,'atk',.1);U(1,'giant',.66,'walk');U(1,'mage',.78,'atk',.2);const h=$('.hero');if(h)ilTitle(h)})}
function howTo(){modal(`<h2>How to play</h2><ul class="tips">
 <li><b>Miners</b> dig gold from the rocks and carry it home. More miners, more gold. They run home if danger comes close.</li>
 <li><b>Train</b> soldiers from the bar at the bottom. Each type has a cost and takes room in your army.</li>
 <li><b>Commands</b>: <b>Garrison</b> pulls everyone inside to heal. <b>Defend</b> forms up in front of your statue. <b>Hold</b> plants a flag where you tap. <b>Attack</b> marches on the enemy statue.</li>
 <li><b>Lead a soldier</b>: tap one of your soldiers. Move with ◀ ▶ (or A and D) and strike with ⚔ (or Space). You hit harder when you lead.</li>
 <li><b>Win</b> by breaking the enemy statue, or by surviving when a mission says so. Earn up to 3 stars per mission and spend them on upgrades.</li></ul><button class="big" data-x>Got it</button>`);$('#ov [data-x]').onclick=closeModal}
function records(){const ws=META.wins||{};modal(`<h2>Records</h2><div class="kv"><span>Campaign stars</span><b>${starTotal()} / ${MISSIONS.length*3}</b>${['easy','normal','hard'].map(d=>`<span>Skirmish wins, ${d}</span><b>${ws[d]||0}</b>`).join('')}</div>
  <h3>Trophies</h3><div class="achs">${ACH.map(a=>{let got=false;try{got=window.EGA&&EGA.has('inklegion',a[0])}catch(e){}return`<div class="${got?'':'no'}"><span>${got?'🏆':'🔒'}</span><b>${a[1]}</b><small>${a[2]}</small></div>`}).join('')}</div><button class="big" data-x>Close</button>`);$('#ov [data-x]').onclick=closeModal}
function campaignV(){const V=$('#view'),nx=unlockedTo();
  V.innerHTML=`<div class="scrollhead"><button class="alt sm" id="cBack">‹ Menu</button><h2>Campaign</h2><span class="stars">★ ${starTotal()}</span></div><div class="map">${MISSIONS.map((M,i)=>{const s=META.stars[i]||0,lock=i>nx;return`<button class="node ${lock?'lock':''} ${s?'done':''} ${i===nx&&!s?'next':''}" data-m="${i}" ${lock?'disabled':''} style="--i:${i}"><span class="num">${i+1}</span><b>${esc(M.n)}</b><small>${lock?'Locked':M.waves?'Survive':'Destroy the statue'}</small><span class="st">${[0,1,2].map(k=>`<i class="${k<s?'on':''}">★</i>`).join('')}</span></button>`}).join('')}</div>
   <button class="alt" id="cUp">Spend stars on upgrades${starFree()?` (${starFree()} to spend)`:''}</button>`;
  $('#cBack').onclick=()=>{sfx('tap');titleV()};$('#cUp').onclick=()=>{sfx('tap');upgradesV()};$$('[data-m]').forEach(b=>b.onclick=()=>{sfx('tap');brief(+b.dataset.m)})}
function brief(i){const M=MISSIONS[i];modal(`<p class="kick">Mission ${i+1}</p><h2>${esc(M.n)}</h2><p>${esc(M.st)}</p><div class="kv"><span>Goal</span><b>${M.waves?`Survive ${fmtT(M.survive)}`:'Destroy the enemy statue'}</b><span>Your troops</span><b>${M.unlock.filter(k=>k!=='miner').map(k=>TYPES[k].n).join(', ')}</b><span>Stars</span><b>Win · statue above half · ${M.waves?'statue above 85%':'win inside 8 minutes'}</b></div>
  <div class="row2"><button class="alt" data-x>Back</button><button class="big" id="bGo">To battle</button></div>`);$('#ov [data-x]').onclick=closeModal;$('#bGo').onclick=()=>{closeModal();start({mission:i,up:META.up})}}
function upgradesV(){const V=$('#view');V.innerHTML=`<div class="scrollhead"><button class="alt sm" id="uBack">‹ Menu</button><h2>Upgrades</h2><span class="stars">★ ${starFree()} to spend</span></div><p class="mut">Win missions to earn stars. Upgrades help in the campaign and in skirmishes.</p>
  <div class="ups">${UPGRADES.map(U=>{const l=META.up[U.id]||0,c=U.cost[l];return`<div class="up"><div><b>${esc(U.n)}</b><small>${esc(U.d)}</small><span class="lv">${[...Array(U.max)].map((_,k)=>`<i class="${k<l?'on':''}"></i>`).join('')}</span></div>${l>=U.max?'<em>Max</em>':`<button class="buy" data-u="${U.id}" ${starFree()<c?'disabled':''}>★ ${c}</button>`}</div>`}).join('')}</div>
  <button class="alt" id="uReset">Refund all stars</button>`;
  $('#uBack').onclick=()=>{sfx('tap');titleV()};$$('[data-u]').forEach(b=>b.onclick=()=>{const U=UPGRADES.find(u=>u.id===b.dataset.u),l=META.up[U.id]||0;if(starFree()>=U.cost[l]){META.up[U.id]=l+1;saveMeta();sfx('good');upgradesV()}});
  $('#uReset').onclick=()=>{META.up={};saveMeta();sfx('tap');upgradesV()}}
function skirmishPick(){modal(`<h2>Skirmish</h2><p>Every unit, a full map, and an enemy that mines, trains and attacks like you do. Your upgrades count.</p><div class="seg">${['easy','normal','hard'].map(d=>`<button data-d="${d}" aria-pressed="${META.diff===d}">${d[0].toUpperCase()+d.slice(1)}</button>`).join('')}</div>
  <div class="row2"><button class="alt" data-x>Back</button><button class="big" id="sGo">To battle</button></div>`);$$('#ov [data-d]').forEach(b=>b.onclick=()=>{META.diff=b.dataset.d;saveMeta();sfx('tap');skirmishPick()});$('#ov [data-x]').onclick=closeModal;$('#sGo').onclick=()=>{closeModal();start({diff:META.diff,up:META.up})}}
/* ---------- the battle screen ---------- */
function start(cfg){B=newBattle(cfg);META.played=(META.played||0)+1;saveMeta();$('#app').hidden=true;$('#game').hidden=false;document.body.classList.add('ingame');UI.paused=false;UI.fx=[];UI.lk='';UI.ended=null;UI.flagMode=false;UI.W=0;sizeStage();UI.cam=STATUE_X[0]-40;clampCam();hud();dock();if(!UI.raf){UI.last=0;UI.raf=requestAnimationFrame(loop)}sfx('whistle');
  UI.banner={t:B.M?B.M.n:'Skirmish',sub:B.M?(B.M.waves?`Survive ${fmtT(B.M.survive)}`:'Destroy the enemy statue'):`${cfg.diff} · destroy the enemy statue`,a:0};if(B.M&&cfg.mission===0)setTimeout(()=>toast('Train miners for gold, then swordsmen. Tap a soldier to lead it.'),2800)}
function sizeStage(){const c=$('#cv'),r=c.parentElement.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);if(!r.width)return;if(UI.W===r.width&&UI.H===r.height&&UI.d===d)return;UI.W=r.width;UI.H=r.height;UI.d=d;c.width=r.width*d;c.height=r.height*d;
  UI.s=r.width<700?Math.max(1.6,Math.min(r.height/170,r.width/190)):Math.max(1.4,Math.min(r.height/190,r.width/320));UI.lk='';clampCam();const m=$('#mini'),mr=m.getBoundingClientRect();m.width=mr.width*d;m.height=mr.height*d}
const viewW=()=>UI.W/UI.s;function clampCam(){UI.cam=Math.max(-60,Math.min(WORLD+60-viewW(),UI.cam))}
const toX=x=>(x-UI.cam)*UI.s,toY=y=>GROUND(UI.H)+y*UI.s;
function loop(now){UI.raf=requestAnimationFrame(loop);if($('#game').hidden||!B){UI.last=now;return}const dt=Math.min(.1,(now-(UI.last||now))/1000);UI.last=now;sizeStage();
  if(!UI.paused&&!B.over){UI.acc+=dt*(META.speed||1);let n=0;while(UI.acc>=1/60&&n<8){step(B,1/60);UI.acc-=1/60;n++}eatFx()}if(B.over&&UI.ended!==B)gameOver();
  const L=B.lead!=null?B.units.find(u=>u.id===B.lead):null;if(L&&UI.follow&&!UI.drag){UI.cam+=(L.x-viewW()*.45-UI.cam)*Math.min(1,dt*4);clampCam()}
  if(UI.panV){UI.cam+=UI.panV*dt*viewW()*.9;clampCam();UI.follow=false}draw(dt);hudTick()}
function draw(dt){const c=$('#cv'),g=c.getContext('2d'),d=UI.d,s=UI.s,W=UI.W,H=UI.H,t=B.t;g.setTransform(d,0,0,d,0,0);let sx=0;if(UI.shake>0){UI.shake-=dt;sx=(Math.random()-.5)*UI.shake*18}g.save();g.translate(sx,0);
  const night=!!(B.M&&B.M.night),k=[UI.s,UI.H,UI.d,night].join(':');if(UI.lk!==k){UI.lk=k;UI.land=paintLand(UI.s,UI.H,UI.d,night)}g.drawImage(UI.land.c,(-120-UI.cam)*s,0,UI.land.c.width/d,UI.land.c.height/d);
  for(const D of B.deps){const x=toX(D.x);if(x<-60||x>W+60)continue;g.save();g.translate(x,toY(0));g.scale(s,s);drawDeposit(g,D,t);g.restore()}
  for(const side of[0,1]){const x=toX(STATUE_X[side]),S=B.sides[side];if(x<-150||x>W+150)continue;g.save();g.translate(x,toY(0));g.scale(side?-s:s,s);drawStatue(g,side,S.statue.hp/S.statue.max,t);g.restore();
    const bw=Math.min(150,70*s/1.8),by=toY(-124),bx=x-bw/2;g.fillStyle='rgba(28,23,18,.75)';g.fillRect(bx-2,by-2,bw+4,9);g.fillStyle=SIDEC[side].c;g.fillRect(bx,by,bw*S.statue.hp/S.statue.max,5);
    g.font='800 11px Karla, sans-serif';g.textAlign='center';g.fillStyle='#1c1712';g.fillText(`${nf(S.statue.hp)}`,x,by-5)}
  // flag
  const S0=B.sides[0];if(S0.cmd==='hold'||UI.flagMode){const fx=toX(S0.flag);g.strokeStyle='#1c1712';g.lineWidth=2;g.beginPath();g.moveTo(fx,toY(0));g.lineTo(fx,toY(-44));g.stroke();g.fillStyle=SIDEC[0].c;g.beginPath();g.moveTo(fx,toY(-44));g.lineTo(fx+16*s/2,toY(-39));g.lineTo(fx,toY(-34));g.fill()}
  // units
  const us=[...B.units].sort((a,b)=>a.y-b.y);for(const u of us){if(u.hide)continue;const x=toX(u.x);if(x<-80||x>W+80)continue;g.save();g.translate(x,toY(u.y*.6));
    if(u.hp<=0){const kk=Math.min(1,(u.dead||0)*2.4);g.globalAlpha=Math.max(0,1-(u.dead||0)/1.6);g.rotate(-u.face*kk*1.45)}g.scale(u.face*s,s);drawStick(g,u,t);g.restore();
    if(B.lead===u.id){g.strokeStyle='#f2c23a';g.lineWidth=2;g.beginPath();g.ellipse(x,toY(2),12*s/1.5,4*s/1.5,0,0,TAU);g.stroke();g.fillStyle='#f2c23a';g.beginPath();const hy=toY(-TYPES[u.type].h-12+Math.sin(t*5)*2);g.moveTo(x-5,hy-7);g.lineTo(x+5,hy-7);g.lineTo(x,hy);g.fill()}
    if(u.hp>0&&u.hp<u.max){const bw=(u.type==='giant'?30:14)*s/1.6,by=toY(-TYPES[u.type].h-8);g.fillStyle='rgba(28,23,18,.5)';g.fillRect(x-bw/2-1,by-1,bw+2,4);g.fillStyle=SIDEC[u.side].c;g.fillRect(x-bw/2,by,bw*u.hp/u.max,2)}}
  for(const p of B.proj)drawProj(g,p,toX,toY,s);
  // effects
  for(const f of UI.fx){f.a+=dt;const kk=f.a/f.life,x=toX(f.x),y=toY(f.y||0);g.globalAlpha=Math.max(0,1-kk);
    if(f.k==='splat'){g.fillStyle='#1c1712';for(let i=0;i<5;i++){const an=i*1.3+f.r0;g.beginPath();g.arc(x+Math.cos(an)*kk*12*s/2,y+Math.sin(an)*kk*8*s/2-kk*6,(2.4-i*.3)*s/2,0,TAU);g.fill()}}
    else if(f.k==='boom'){const r=f.r*s*(.3+kk*.7);g.fillStyle='rgba(28,23,18,.55)';g.beginPath();g.arc(x,y-r*.2,r,0,TAU);g.fill();g.fillStyle=f.c||SIDEC[0].c;g.globalAlpha=Math.max(0,.6*(1-kk));g.beginPath();g.arc(x,y-r*.3,r*.6,0,TAU);g.fill()}
    else if(f.k==='txt'){g.font=`800 ${f.big?15:12}px Karla, sans-serif`;g.textAlign='center';g.lineWidth=3;g.strokeStyle='rgba(243,234,214,.9)';g.strokeText(f.t,x,y-kk*28);g.fillStyle=f.c||'#1c1712';g.fillText(f.t,x,y-kk*28)}
    else if(f.k==='spark'){g.fillStyle='#f2c23a';for(let i=0;i<4;i++)g.fillRect(x+Math.cos(i*1.6+f.r0)*kk*10,y-6+Math.sin(i*1.6+f.r0)*kk*10,2,2)}
    g.globalAlpha=1}
  UI.fx=UI.fx.filter(f=>f.a<f.life);if(night){g.fillStyle='rgba(20,22,50,.18)';g.fillRect(0,0,W,H)}g.restore();
  if(UI.banner){UI.banner.a+=dt;const b=UI.banner,kk=b.a/2.8;if(kk>=1)UI.banner=null;else{g.globalAlpha=kk<.12?kk/.12:kk>.8?(1-kk)/.2:1;g.fillStyle='rgba(243,234,214,.92)';g.fillRect(0,H*.3,W,H*.17);g.strokeStyle='#1c1712';g.lineWidth=2;g.strokeRect(-2,H*.3,W+4,H*.17);
    g.font=`900 ${Math.min(38,W/13)}px ${getComputedStyle(document.body).getPropertyValue('--disp')}`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=b.c||'#1c1712';g.fillText(b.t,W/2,H*.365);g.font='700 14px Karla, sans-serif';g.fillStyle='#5a4a38';g.fillText(b.sub||'',W/2,H*.425);g.globalAlpha=1;g.textBaseline='alphabetic'}}
  mini()}
function mini(){const c=$('#mini'),d=UI.d,W=c.width/d,H=c.height/d;if(!W)return;const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.fillStyle='#e9dcbc';g.fillRect(0,0,W,H);const X=x=>(x+60)/(WORLD+120)*W;
  g.fillStyle='#b8a170';g.fillRect(0,H*.72,W,H*.28);for(const D of B.deps)if(D.g>0){g.fillStyle='#f2c23a';g.fillRect(X(D.x)-2,H*.55,4,4)}
  for(const s of[0,1]){g.fillStyle=SIDEC[s].c;g.fillRect(X(STATUE_X[s])-4,H*.15,8,H*.6)}for(const u of B.units){if(u.hp<=0||u.hide)continue;g.fillStyle=u.type==='miner'?SIDEC[u.side].l:SIDEC[u.side].c;const h=u.type==='giant'?7:4;g.fillRect(X(u.x)-1,H*.7-h,2.2,h)}
  if(B.sides[0].cmd==='hold'){g.fillStyle='#1c1712';g.fillRect(X(B.sides[0].flag)-.5,H*.2,1.5,H*.5)}g.strokeStyle='#1c1712';g.lineWidth=1.5;g.strokeRect(X(UI.cam),1,viewW()/(WORLD+120)*W,H-2)}
function eatFx(){for(const e of B.fx){if(e.k==='hit'){if(Math.random()<.5)UI.fx.push({k:'splat',x:e.x,y:e.y,a:0,life:.45,r0:Math.random()*6});snd('hit',.07)}
  else if(e.k==='die'){UI.fx.push({k:'splat',x:e.x,y:-10,a:0,life:.8,r0:Math.random()*6});snd(e.type==='giant'?'boom':'bad',.1)}
  else if(e.k==='boom'){UI.fx.push({k:'boom',x:e.x,y:0,r:e.r,a:0,life:.5});snd('boom',.12);if(e.r>36)UI.shake=Math.max(UI.shake,.15)}
  else if(e.k==='quake'){UI.shake=Math.max(UI.shake,.12)}
  else if(e.k==='gold'){if(e.side===0){UI.fx.push({k:'txt',x:e.x+20,y:-60,t:`+${e.n}`,c:'#9a6a10',a:0,life:1});snd('coin',.25)}}
  else if(e.k==='chip'){UI.fx.push({k:'spark',x:e.x,y:-8,a:0,life:.35,r0:Math.random()*6});snd('tick',.15)}
  else if(e.k==='statue'){if(e.s===0)snd('buzzer',1.2)}
  else if(e.k==='wave'){UI.banner={t:`Wave ${e.n} of ${e.of}`,sub:'Here they come!',a:.2,c:SIDEC[1].d};sfx('buzzer')}
  else if(e.k==='ach')ach(e.id)}B.fx.length=0}
function snd(n,gap){const t=performance.now()/1000;if((UI.sfxT[n]||0)>t)return;UI.sfxT[n]=t+gap;sfx(n)}
/* ---------- HUD and dock ---------- */
function hud(){$('#hud').innerHTML=`<button class="hb" id="hP" aria-label="Pause">⏸</button><span class="gold au" id="hG"></span><span class="pop" id="hPop" title="Army size"></span><span class="obj" id="hObj"></span><span class="grow"></span><span class="tm" id="hT"></span><button class="hb" id="hS" aria-label="Game speed">×1</button><button class="hb" id="hH" aria-label="Hint">?</button><span id="snd"></span>`;
  try{$('#snd').appendChild(RG.button())}catch(e){}$('#hP').onclick=pause;$('#hS').onclick=()=>{META.speed=META.speed===2?1:2;saveMeta();sfx('tap')};$('#hH').onclick=hint}
function dock(){const S=B.sides[0];$('#cmds').innerHTML=[['garrison','🏰','Garrison'],['defend','🛡️','Defend'],['hold','🚩','Hold'],['attack','⚔️','Attack']].map(([k,i,n])=>`<button class="cmd" data-c="${k}" aria-pressed="${S.cmd===k}"><i>${i}</i>${n}</button>`).join('');
  $$('#cmds [data-c]').forEach(b=>b.onclick=()=>{const c=b.dataset.c;if(c==='hold'){UI.flagMode=true;toast('Tap the battlefield to plant your flag.');sfx('tap');if(S.cmd!=='hold')command(B,0,'hold');dock();return}UI.flagMode=false;command(B,0,c);sfx(c==='attack'?'whistle':'tab');dock()});
  $('#units').innerHTML=ORDER.map(k=>{const T=TYPES[k],ok=S.units.includes(k);return ok?`<button class="uc" data-t="${k}" title="${esc(T.n)}: ${esc(T.desc)}"><canvas></canvas><b>${esc(T.n)}</b><span class="cost">${T.cost}</span><span class="qn" id="q_${k}"></span><i class="bar" id="qb_${k}"></i></button>`:''}).join('');
  $$('#units [data-t]').forEach(b=>{stickArt(b.querySelector('canvas'),b.dataset.t,0,'idle');b.onclick=()=>doTrain(b.dataset.t)})}
function doTrain(k){if(!B||B.over)return;if(train(B,0,k)){sfx('click')}else{const S=B.sides[0];sfx('error');toast(S.gold<TYPES[k].cost?'Not enough gold.':S.queues[k].length>=5?'That queue is full.':'Your army is at full strength. Upgrade Barracks for more room.')}}
function hudTick(){if(!B||!$('#hG'))return;const S=B.sides[0];$('#hG').textContent=nf(S.gold);$('#hPop').textContent=`👥 ${popOf(B,0)}/${S.cap}`;$('#hT').textContent=fmtT(B.t);$('#hS').textContent='×'+(META.speed||1);
  $('#hObj').textContent=B.M&&B.M.waves?`Survive ${fmtT(Math.max(0,B.M.survive-B.t))}`:'';
  for(const k of ORDER){const b=$(`#units [data-t="${k}"]`);if(!b)continue;const q=S.queues[k];b.disabled=!canTrain(B,0,k);$('#q_'+k).textContent=q.length?q.length:'';$('#qb_'+k).style.width=q.length?((1-q[0].left/q[0].total)*100)+'%':'0'}
  const mn=B.units.filter(u=>u.side===0&&u.type==='miner'&&u.hp>0).length;if(mn>=12)ach('miners');$('#lead').hidden=B.lead==null}
function hint(){const S=B.sides[0],mn=B.units.filter(u=>u.side===0&&u.type==='miner'&&u.hp>0).length,army=armyPower(B,0),foe=armyPower(B,1),near=armyPower(B,1,u=>u.x<700);let h;
  if(mn<4)h='More miners means more gold. Aim for six or more.';else if(near>army)h='The enemy is pushing towards you. Defend, or Garrison to heal and let your statue archers help.';
  else if(army>foe*1.4&&army>5)h='Your army is much stronger. Attack!';else if(S.gold>600)h='Gold is piling up. Spend it: a Spearman or a Mage can turn a fight.';else if(B.lead==null)h='Tap one of your soldiers to lead it yourself. You hit 50% harder.';else h='Hold the middle mines with a flag to choke their gold.';sfx('hint');toast(h)}
function pause(){UI.paused=true;sfx('tap');modal(`<h2>Paused</h2><p class="mut">${B.M?esc(B.M.n):'Skirmish'} · ${fmtT(B.t)}</p><div class="acts2"><button class="big" data-x>Resume</button><button class="alt" id="pH">How to play</button><button class="alt" id="pR">Restart</button><button class="alt" id="pQ">Leave the battle</button></div>`);
  $('#ov [data-x]').onclick=()=>{closeModal();UI.paused=false};$('#pH').onclick=howTo;$('#pR').onclick=()=>{closeModal();start(B.cfg)};$('#pQ').onclick=()=>{closeModal();B=null;B&&0;titleV()}}
function gameOver(){if(UI.ended===B)return;UI.ended=B;UI.paused=true;const win=B.over.winner===0,st=stars(B);let chips=0,extra='';
  if(win){ach('first');if(B.cfg.mission!=null){const i=B.cfg.mission,old=META.stars[i]||0;if(st>old){META.stars[i]=st;extra=`<p class="gain">+${st-old} star${st-old>1?'s':''} to spend on upgrades</p>`}if(st===3)ach('stars');if(starTotal()>=30)ach('allstars');if(i===2)ach('m3');if(i===5)ach('m6');if(i===9)ach('m10');if(i===11)ach('king')}
    else{META.wins[B.cfg.diff]=(META.wins[B.cfg.diff]||0)+1;if(B.cfg.diff==='hard')ach('hard')}
    try{if(window.EGS&&EGS.earn)chips=EGS.earn(B.cfg.mission!=null?8+B.cfg.mission*2:{easy:12,normal:25,hard:45}[B.cfg.diff],'Ink Legion')||0}catch(e){}sfx('fanfare')}else sfx('lose');
  if(B.sides[0].stats.leadKills>=10)ach('leadkill');saveMeta();const S=B.sides[0],next=B.cfg.mission!=null&&win&&B.cfg.mission<MISSIONS.length-1;
  setTimeout(()=>{modal(`<p class="kick">${B.M?`Mission ${B.cfg.mission+1}`:'Skirmish · '+B.cfg.diff} · ${fmtT(B.t)}</p><h2>${win?(B.over.survived?'You held!':'Victory!'):'Your statue has fallen'}</h2>${win&&B.cfg.mission!=null?`<p class="bigstars">${[0,1,2].map(k=>`<i class="${k<st?'on':''}">★</i>`).join('')}</p>`:''}${extra}
    <div class="kv"><span>Soldiers trained</span><b>${S.stats.trained}</b><span>Enemies defeated</span><b>${S.stats.kills}</b><span>Gold mined</span><b>${nf(S.stats.gold)}</b><span>Defeated while leading</span><b>${S.stats.leadKills}</b>${chips?`<span>Chips</span><b>+${chips}</b>`:''}</div>
    <div class="row2"><button class="alt" id="oM">${B.cfg.mission!=null?'Campaign':'Menu'}</button><button class="big" id="oA">${next?'Next mission':win?'Play again':'Try again'}</button></div>`);
    $('#oM').onclick=()=>{closeModal();const m=B.cfg.mission;B=null;m!=null?(titleV(),campaignV()):titleV()};$('#oA').onclick=()=>{closeModal();const c=B.cfg;if(next){B=null;titleV();brief(c.mission+1)}else start(c)}},win?1300:900)}
/* ---------- input ---------- */
function pickUnit(px,py){const wx=UI.cam+px/UI.s;let best=null,bd=18;for(const u of B.units){if(u.side!==0||u.hp<=0||u.hide||u.type==='miner')continue;const d=Math.abs(u.x-wx);if(d<bd&&py>toY(-TYPES[u.type].h-14)&&py<toY(8)){bd=d;best=u}}return best}
function bindInput(){const st=$('#stage');
  st.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;UI.drag={x:e.clientX,y:e.clientY,cam:UI.cam,moved:0};st.setPointerCapture(e.pointerId)});
  st.addEventListener('pointermove',e=>{if(!UI.drag)return;const dx=e.clientX-UI.drag.x;if(Math.abs(dx)>6)UI.drag.moved=1;if(UI.drag.moved){UI.cam=UI.drag.cam-dx/UI.s;clampCam();UI.follow=false}});
  st.addEventListener('pointerup',e=>{const D=UI.drag;UI.drag=null;if(!D||D.moved||!B)return;const r=st.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top;
    if(UI.flagMode){command(B,0,'hold',UI.cam+px/UI.s);UI.flagMode=false;sfx('place');dock();return}const u=pickUnit(px,py);if(u){B.lead=u.id;UI.follow=true;ach('lead');sfx('select'in{}?'tap':'click');toast(`You lead a ${TYPES[u.type].n}. Move ◀ ▶, strike ⚔.`)}});
  st.addEventListener('pointercancel',()=>{UI.drag=null});st.addEventListener('wheel',e=>{UI.cam+=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)/UI.s;clampCam();UI.follow=false;e.preventDefault()},{passive:false});
  $('#mini').addEventListener('pointerdown',e=>{const r=$('#mini').getBoundingClientRect(),f=(e.clientX-r.left)/r.width;UI.cam=f*(WORLD+120)-60-viewW()/2;clampCam();UI.follow=false});
  const hold=(id,on,off)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();on()});for(const ev of['pointerup','pointerleave','pointercancel'])b.addEventListener(ev,off)};
  hold('#pL',()=>UI.panV=-1,()=>UI.panV=0);hold('#pR',()=>UI.panV=1,()=>UI.panV=0);
  hold('#lL',()=>{if(B)B.leadMove=-1;UI.follow=true},()=>{if(B)B.leadMove=0});hold('#lR',()=>{if(B)B.leadMove=1;UI.follow=true},()=>{if(B)B.leadMove=0});hold('#lA',()=>{if(B)B.leadAtk=true},()=>{if(B)B.leadAtk=false});
  $('#lX').onclick=()=>{if(B){B.lead=null;B.leadMove=0;B.leadAtk=false}sfx('tap')};
  addEventListener('keydown',e=>{if($('#game').hidden||!B||!$('#ov').hidden)return;const k=e.key.toLowerCase(),L=B.lead!=null;
    if(L&&(k==='a'||k==='arrowleft'))B.leadMove=-1;else if(L&&(k==='d'||k==='arrowright'))B.leadMove=1;else if(L&&(k===' '||k==='j')){B.leadAtk=true;e.preventDefault()}else if(k==='escape'){B.lead=null}
    else if(k==='arrowleft')UI.panV=-1;else if(k==='arrowright')UI.panV=1;else if('123456'.includes(k)&&k)doTrain(ORDER[+k-1]);else if(k==='g'||k==='f'||k==='h'||k==='t'){const c={g:'garrison',f:'defend',h:'hold',t:'attack'}[k];command(B,0,c);dock()}else if(k==='p')pause()});
  addEventListener('keyup',e=>{if(!B)return;const k=e.key.toLowerCase();if(['a','d','arrowleft','arrowright'].includes(k)){B.leadMove=0;UI.panV=0}if(k===' '||k==='j')B.leadAtk=false});
  addEventListener('resize',()=>{UI.W=0;if(B)dock()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&B&&!B.over&&$('#ov').hidden&&!$('#game').hidden)pause()})}
function boot(){bindInput();document.fonts.ready.then(titleV)}
