/* ===================== ERA SIEGE: screens and controls ===================== */
const $=s=>document.querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const sfx=n=>{try{RG.sfx(n)}catch(e){}};const nf=n=>Math.floor(n).toLocaleString('en-GB');
const SAVEB='eg.erasiege.battle',METAK='eg.erasiege.meta';let G=null,META={wins:{},best:{},played:0,diff:'normal',speed:1};
const UI={tab:'units',cam:0,s:3,W:0,H:0,d:1,paused:false,acc:0,last:0,raf:0,land:null,landKey:'',fx:[],bodies:[],gone:new WeakSet(),shake:0,banner:null,drag:null,follow:true,saveT:0,sfxT:{}};
try{Object.assign(META,JSON.parse(localStorage.getItem(METAK)||'{}'))}catch(e){}
const saveMeta=()=>{try{localStorage.setItem(METAK,JSON.stringify(META))}catch(e){}};
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),2600)}
function modal(h){const o=$('#ov');o.innerHTML=`<div class="sh" role="dialog" aria-modal="true">${h}</div>`;o.hidden=false;return o.firstChild}
function closeModal(){$('#ov').hidden=true;$('#ov').innerHTML=''}
let achDef=false;function ach(id){try{if(!window.EGA)return;if(!achDef){EGA.define('erasiege','Era Siege',ACH.map(a=>({id:a[0],n:a[1],d:a[2],c:a[3]})));achDef=true}if(!EGA.has('erasiege',id))EGA.unlock('erasiege',id)}catch(e){}}
const fmtT=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
/* ---------- title ---------- */
function titleV(){$('#game').hidden=true;$('#app').hidden=false;document.body.classList.remove('ingame');const has=(()=>{try{return!!localStorage.getItem(SAVEB)}catch(e){return false}})();const V=$('#view');
  V.innerHTML=`<div class="hero"><canvas id="heroC"></canvas><h1 class="vh">Era Siege</h1></div><p class="lede">Raise an army in the Stone Age and fight your way to the Age of Steel. Train troops, build turrets, call down the sky, and evolve before your enemy does.</p>
   <div class="menu">${has?'<button class="big" id="tC">Continue battle</button>':''}<div class="seg" role="group" aria-label="Difficulty">${['easy','normal','hard'].map(d=>`<button data-d="${d}" aria-pressed="${META.diff===d}">${d[0].toUpperCase()+d.slice(1)}</button>`).join('')}</div>
   <button class="${has?'alt':'big'}" id="tN">New battle</button><div class="two"><button class="alt" id="tH">How to play</button><button class="alt" id="tR">Records</button></div></div>`;
  if(has)$('#tC').onclick=()=>{try{G=JSON.parse(localStorage.getItem(SAVEB));UID=1+Math.max(0,...G.units.map(u=>u.id));G.fx=[];startGame()}catch(e){toast('That battle could not be loaded.')}};
  $$('[data-d]').forEach(b=>b.onclick=()=>{META.diff=b.dataset.d;saveMeta();sfx('tap');titleV()});
  $('#tN').onclick=()=>{sfx('tap');G=newBattle(META.diff);META.played++;saveMeta();startGame();setTimeout(()=>{if(G&&G.t<1)toast('Train a Club Warrior to begin. The camera follows the fighting; drag to look around.')},600)};
  $('#tH').onclick=howTo;$('#tR').onclick=records;
  requestAnimationFrame(()=>{const c=$('#heroC');if(!c)return;paintEsHero(c,c.getBoundingClientRect(),Math.min(2,devicePixelRatio||1));const h=$('.hero');if(h)esTitle(h)})}
function paintEsHero(c,r,d){c.width=r.width*d;c.height=r.height*d;const g=c.getContext('2d');const s=r.height/170;
    const L=paintLand(2,s,r.height,d);g.setTransform(d,0,0,d,0,0);drawLand(g,L,.5,r.width,r.height,-(L.W-r.width)/2);g.setTransform(d*s,0,0,d*s,d*r.width*.12,d*GROUND_Y(r.height));drawBase(g,2,0,1,0);g.setTransform(-d*s,0,0,d*s,d*r.width*.88,d*GROUND_Y(r.height));drawBase(g,1,1,.5,0);
    const fake=(side,era,idx,x,mode)=>{g.setTransform(d*s*(side?-1:1),0,0,d*s,d*r.width*x,d*GROUND_Y(r.height));drawUnit(g,{side,era,idx,mode,t:.2,p:x*7,id:1,hp:1},0)};
    fake(0,2,2,.36,'walk');fake(0,2,0,.27,'walk');fake(0,0,2,.45,'atk');fake(1,1,2,.6,'walk');fake(1,1,0,.53,'atk');fake(1,1,1,.7,'idle');}
function howTo(){modal(`<h2>How to play</h2><ul class="tips">
 <li><b>Train troops</b> from the bar at the bottom. Melee fighters hold the line, ranged troops shoot over them, heavy units smash through. Up to five wait in the queue.</li>
 <li><b>Gold</b> trickles in, and every enemy you kill pays out. <b>Experience</b> comes from kills too.</li>
 <li><b>Evolve</b> when the experience bar fills: new troops, new turrets, a stronger base. The enemy is evolving too.</li>
 <li><b>Turrets</b> sit on your walls and shoot anything that comes close. Buy more slots for more turrets. Sell old ones for half price.</li>
 <li><b>Special attack</b>: call down meteors, arrows, fire, artillery or bombers on the enemy. It recharges.</li>
 <li><b>The camera</b> follows the fighting. Drag the battlefield, use the side arrows or tap the map strip to look around yourself, then tap <b>Follow the battle</b> to hand the camera back.</li>
 <li><b>Keys</b>: 1 2 3 train · Space special · E evolve · ← → look · F follow · P pause.</li></ul><button class="big" data-x>To battle</button>`);$('#ov [data-x]').onclick=closeModal}
function records(){const ws=META.wins||{},bs=META.best||{};modal(`<h2>Records</h2><div class="kv"><span>Battles started</span><b>${META.played||0}</b>${['easy','normal','hard'].map(d=>`<span>Wins on ${d}</span><b>${ws[d]||0}${bs[d]?` · best ${fmtT(bs[d])}`:''}</b>`).join('')}</div>
  <h3>Trophies</h3><div class="achs">${ACH.map(a=>{let got=false;try{got=window.EGA&&EGA.has('erasiege',a[0])}catch(e){}return`<div class="${got?'':'no'}"><span>${got?'🏆':'🔒'}</span><b>${a[1]}</b><small>${a[2]}</small></div>`}).join('')}</div><button class="big" data-x>Close</button>`);$('#ov [data-x]').onclick=closeModal}
/* ---------- the battle screen ---------- */
function startGame(){$('#app').hidden=true;$('#game').hidden=false;document.body.classList.add('ingame');UI.paused=false;UI.fx=[];UI.bodies=[];UI.landKey='';closeModal();sizeStage();UI.cam=BASE_X[0]-40;clampCam();UI.follow=true;hud();buildDock();if(!UI.raf){UI.last=0;UI.raf=requestAnimationFrame(loop)}sfx('whistle')}
function sizeStage(){const c=$('#cv'),r=c.parentElement.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);if(!r.width)return;if(UI.W===r.width&&UI.H===r.height&&UI.d===d)return;UI.W=r.width;UI.H=r.height;UI.d=d;c.width=r.width*d;c.height=r.height*d;
  UI.s=r.width<700?Math.max(1.6,Math.min(r.height/230,r.width/170)):Math.max(1.3,Math.min(r.height/255,r.width/260));SC=()=>UI.s;UI.landKey='';clampCam();const m=$('#mini'),mr=m.getBoundingClientRect();m.width=mr.width*d;m.height=mr.height*d}
const viewW=()=>UI.W/UI.s;function clampCam(){UI.cam=Math.max(-70,Math.min(WORLD+70-viewW(),UI.cam))}
/* the camera follows the fighting: the clash between the two front lines, or the enemy nearest your gate */
function followTarget(){let mf=null,ef=null;for(const u of G.units){if(u.hp<=0)continue;if(u.side===0){if(mf==null||u.x>mf)mf=u.x}else if(ef==null||u.x<ef)ef=u.x}
  let f=mf==null?BASE_X[0]+40:mf+50;if(ef!=null)f=mf==null?Math.max(f,Math.min(ef+20,BASE_X[0]+420)):Math.min(f,ef+20);return f-viewW()*(UI.W<700?.62:.58)}
function setFollow(on){if(UI.follow===on)return;UI.follow=on;const fb=$('#fol');if(fb)fb.hidden=on}
const toX=x=>(x-UI.cam)*UI.s,toY=y=>GROUND_Y(UI.H)+y*UI.s;
function landFor(era){const k=[era,UI.s,UI.H,UI.d].join(':');if(UI.landKey!==k){UI.landKey=k;UI.land=paintLand(era,UI.s,UI.H,UI.d)}return UI.land}
function loop(now){UI.raf=requestAnimationFrame(loop);if($('#game').hidden||!G){UI.last=now;return}const dt=Math.min(.1,(now-(UI.last||now))/1000);UI.last=now;sizeStage();
  if(!UI.paused&&!G.over){UI.acc+=dt*(META.speed||1);let n=0;while(UI.acc>=1/60&&n<8){step(G,1/60);UI.acc-=1/60;n++}consumeFx();if(G.over)gameOver()}
  UI.saveT-=dt;if(UI.saveT<=0&&!G.over){UI.saveT=5;try{const o=Object.assign({},G,{fx:[]});localStorage.setItem(SAVEB,JSON.stringify(o))}catch(e){}}
  if(UI.panV){UI.cam+=UI.panV*dt*viewW()*.9;clampCam()}else if(UI.follow&&!UI.drag){const k=Math.min(1,dt*2.2);UI.cam+=(followTarget()-UI.cam)*k;clampCam()}
  const fb=$('#fol');if(fb&&fb.hidden!==!!UI.follow)fb.hidden=!!UI.follow
  draw(dt);hudTick()}
/* ---------- drawing the field ---------- */
function draw(dt){const c=$('#cv'),g=c.getContext('2d'),d=UI.d,s=UI.s,W=UI.W,H=UI.H,t=G.t;g.setTransform(d,0,0,d,0,0);
  let sx=0;if(UI.shake>0){UI.shake-=dt;sx=(Math.random()-.5)*UI.shake*20}g.save();g.translate(sx,0);
  g.fillStyle='#171009';g.fillRect(-20,0,W+40,H);const L=landFor(G.sides[0].era);drawLand(g,L,(UI.cam+70)/(WORLD+140-viewW()),W,H,(-100-UI.cam)*s);landLife(g,G.sides[0].era,W,H,performance.now()/1000);
  // the enemy's land tint at the far end
  if(G.sides[1].era!==G.sides[0].era){const x0=toX(WORLD-300);const gr=g.createLinearGradient(x0,0,toX(WORLD+60),0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(120,40,20,.12)');g.fillStyle=gr;g.fillRect(x0,0,W,H)}
  // bases and turrets
  for(const side of[0,1]){const S=G.sides[side],bx=toX(BASE_X[side]);if(bx<-110*s||bx>W+110*s)continue;g.save();g.translate(bx,toY(0));g.scale(side?-s:s,s);drawBase(g,S.era,side,S.base.hp/S.base.max,t);
    for(let k=0;k<S.slots;k++){const tu=S.turrets.find(q=>q.slot===k);g.save();g.translate(16,-turretY(S,k));drawMount(g,S.era,!tu);g._es=side;if(tu)drawTurret(g,tu.era,tu.idx,tu.ang,tu.fire,t);else{if(side===0&&UI.tab==='turrets'){g.strokeStyle='rgba(255,240,180,.9)';g.lineWidth=1;g.setLineDash([2,2]);g.strokeRect(-8,-12,16,14);g.setLineDash([])}}g.restore()}
    g.restore();
    // base health bar
    const bw=Math.min(160,90*s/2.2),bh=8,by=Math.max(20,toY(-186)),bxx=bx-bw/2;g.fillStyle='rgba(0,0,0,.55)';g.fillRect(bxx-2,by-2,bw+4,bh+4);g.fillStyle=side?'#c0392b':'#3a8ad0';g.fillRect(bxx,by,bw*Math.max(0,S.base.hp/S.base.max),bh);
    g.font='800 11px Karla, sans-serif';g.textAlign='center';g.fillStyle='#fff';g.strokeStyle='rgba(0,0,0,.7)';g.lineWidth=3;const lab=`${nf(S.base.hp)} / ${nf(S.base.max)}`;g.strokeText(lab,bx,by-5);g.fillText(lab,bx,by-5)}
  // the fallen stay where they dropped for a while
  for(const u of G.units)if(u.hp<=0&&!UI.gone.has(u)){UI.gone.add(u);UI.bodies.push(Object.assign({},u,{dead:0,heavy:unitDef(u.era,u.idx).kind==='heavy'}));if(UI.bodies.length>16)UI.bodies.shift()}
  for(const b of UI.bodies){if(!UI.paused)b.dead+=dt;const x=toX(b.x);if(x<-90*s||x>W+90*s)continue;const life=b.heavy?9:6,a=clamp((life-b.dead)/1.2,0,1);g.save();g.globalAlpha=a;g.translate(x,toY(((b.id%3)-1)*2.2));g.scale(b.side?-s:s,s);drawUnit(g,b,t);g.restore()}
  UI.bodies=UI.bodies.filter(b=>b.dead<(b.heavy?9:6));
  // units, back to front
  const us=G.units.filter(u=>u.hp>0).sort((a,b)=>((a.id%3)-(b.id%3)));
  for(const u of us){const x=toX(u.x);if(x<-60*s||x>W+60*s)continue;const yo=((u.id%3)-1)*2.2,kb=u.hit>0?u.hit/.18:0;g.save();g.translate(x-(u.side?-1:1)*kb*1.4*s,toY(yo));g.scale(u.side?-s:s,s);if(kb)g.rotate(-kb*.06);drawUnit(g,u,t);if(kb>.4){g.globalCompositeOperation='lighter';SK.glow(g,2,-22,15,'255,220,170',kb*.45);g.globalCompositeOperation='source-over'}g.restore();
    if(u.hp<u.max){const U=unitDef(u.era,u.idx),bw=(U.kind==='heavy'?30:16)*s*.8,by=toY(U.kind==='heavy'?(U.mount==='tank'?-62:U.mount==='mammoth'?-92:U.mount==='cannon'?-54:-66):U.id==='grenadier'?-60:-54);g.fillStyle='rgba(14,8,6,.75)';g.fillRect(x-bw/2-1,by-1,bw+2,5);g.fillStyle=u.side?'#e8503c':'#56b0f4';g.fillRect(x-bw/2,by,bw*u.hp/u.max,3)}}
  // projectiles and specials
  for(const p of G.proj)if(!p.done)drawProj(g,p,toX,toY);for(const f of G.falls)drawFall(g,f,toX,toY,H);
  // effects
  for(const f of UI.fx){f.a+=dt;const k=f.a/f.life,x=toX(f.x),y=toY(f.y||0);if(f.k==='boom'){const r=(f.r||20)*s,q=1-Math.pow(1-k,3);if(f.c==='dust'){g.fillStyle=`rgba(214,190,150,${.5*(1-k)})`;for(let i=0;i<4;i++){g.beginPath();g.arc(x+(i-1.5)*r*.3*q,y-r*.1*q,r*(.1+q*.12),0,TAU);g.fill()}}
     else{g.globalAlpha=1;g.fillStyle=`rgba(255,236,190,${.5*(1-k)})`;g.beginPath();g.ellipse(x,y,r*q*1.1,r*q*.2,0,0,TAU);g.fill();for(let i=0;i<9;i++){const a=i*2.4+f.x,d=r*(.12+(i%3)*.16)*q;g.fillStyle=`rgba(${50+i*6},${42+i*6},${44+i*6},${.6*(1-k)})`;g.beginPath();g.arc(x+Math.cos(a)*d*1.3,y-r*.34*q-Math.abs(Math.sin(a))*d-k*r*.3,r*(.14+q*.2),0,TAU);g.fill()}
      if(k<.6){const e=1-k/.6;for(const[c,z]of[[f.c||'#ff9a30',1],['#ffd860',.68],['#fffbe4',.38]]){g.fillStyle=rgba(c,e);g.beginPath();for(let i=0;i<16;i++){const a=i/16*TAU+f.x,l=r*z*(i%2?.34:.62)*(.4+q*.6);g.lineTo(x+Math.cos(a)*l,y-r*.24+Math.sin(a)*l*.86)}g.fill()}}
      g.fillStyle='#2a1e18';for(let i=0;i<8;i++){const vx=Math.cos(i*2.3+f.x)*r*.9,vy=-r*(.9+(i%3)*.3);g.globalAlpha=1-k;g.save();g.translate(x+vx*k,y+vy*k+r*1.5*k*k);g.rotate(k*9+i);const w=s*(1+(i%3)*.6);g.fillRect(-w,-w*.6,w*2,w*1.2);g.restore()}g.globalAlpha=1}}
    else if(f.k==='spark'){g.globalAlpha=Math.max(0,1-k);g.strokeStyle='#fff3b0';g.lineWidth=s*.7;g.lineCap='round';for(let i=0;i<7;i++){const a=i*.9+f.r0,q=(1-(1-k)*(1-k))*s*9;g.beginPath();g.moveTo(x+Math.cos(a)*q,y-16*s/3+Math.sin(a)*q);g.lineTo(x+Math.cos(a)*q*.55,y-16*s/3+Math.sin(a)*q*.55);g.stroke()}g.globalAlpha=1}
    else if(f.k==='txt'){g.globalAlpha=Math.max(0,1-k*k);g.font=`800 ${f.big?16:12}px Karla, sans-serif`;g.textAlign='center';g.lineWidth=3;g.strokeStyle='rgba(0,0,0,.7)';g.strokeText(f.t,x,y-58*s-k*30);g.fillStyle=f.c;g.fillText(f.t,x,y-58*s-k*30);g.globalAlpha=1}}
  UI.fx=UI.fx.filter(f=>f.a<f.life);
  g.restore();
  // banner
  if(UI.banner){UI.banner.a+=dt;const b=UI.banner,k=b.a/2.6;if(k>=1)UI.banner=null;else{g.globalAlpha=k<.15?k/.15:k>.8?(1-k)/.2:1;g.fillStyle='rgba(20,12,6,.75)';g.fillRect(0,H*.32,W,H*.16);const bf=getComputedStyle(document.body).getPropertyValue('--disp');let bs=Math.min(40,W/14);g.font=`900 ${bs}px ${bf}`;const bw0=g.measureText(b.t).width;if(bw0>W-28){bs*=(W-28)/bw0;g.font=`900 ${bs}px ${bf}`}g.textAlign='center';g.textBaseline='middle';g.fillStyle=b.c||'#ffd977';g.fillText(b.t,W/2,H*.38);g.font='700 14px Karla, sans-serif';g.fillStyle='#f4ecd8';g.fillText(b.sub||'',W/2,H*.44);g.globalAlpha=1;g.textBaseline='alphabetic'}}
  drawMini()}
function drawMini(){const c=$('#mini'),d=UI.d,W=c.width/d,H=c.height/d;if(!W)return;const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);g.fillStyle='rgba(20,12,6,.6)';g.fillRect(0,0,W,H);const X=x=>(x+70)/(WORLD+140)*W;
  g.fillStyle='rgba(120,160,80,.5)';g.fillRect(0,H*.7,W,H*.3);g.fillStyle='#3a8ad0';g.fillRect(X(BASE_X[0])-5,H*.25,10,H*.6);g.fillStyle='#c0392b';g.fillRect(X(BASE_X[1])-5,H*.25,10,H*.6);
  for(const u of G.units){if(u.hp<=0)continue;g.fillStyle=u.side?'#ff7a6a':'#8ad0ff';const h=unitDef(u.era,u.idx).kind==='heavy'?5:3;g.fillRect(X(u.x)-1,H*.62-h,2.2,h)}
  g.strokeStyle='#ffd977';g.lineWidth=1.5;g.strokeRect(X(UI.cam),1,viewW()/(WORLD+140)*W,H-2)}
function consumeFx(){for(const e of G.fx){if(e.k==='die'){UI.fx.push({k:'spark',x:e.x,y:-14,a:0,life:.5,r0:Math.random()*6});if(e.side===1){const U=unitDef(e.era,e.idx);UI.fx.push({k:'txt',x:e.x,y:-10,t:`+${Math.round(U.cost*KILL_GOLD)}`,c:'#ffd977',a:0,life:1.1})}snd('hit',.08)}
  else if(e.k==='boom'){UI.fx.push({k:'boom',x:e.x,y:e.y>-5?0:e.y,r:e.r,a:0,life:.6,c:['firepot','fireball','meteor'].includes(e.kind)?'#ff8a2a':e.kind==='arrowrain'?'dust':'#ffc060'});snd(e.kind==='arrowrain'?'swish':'boom',.12);if(e.r>40)UI.shake=Math.max(UI.shake,.18)}
  else if(e.k==='hit'){UI.fx.push({k:'spark',x:e.x,y:e.y,a:0,life:.3,r0:Math.random()*6})}
  else if(e.k==='basehit'){if(e.s===0){UI.shake=Math.max(UI.shake,.08);snd('bad',.6)}}
  else if(e.k==='evolve'){const E=ERAS[e.era];UI.banner={t:e.s?`The enemy enters the ${E.n}`:`You enter the ${E.n}!`,sub:e.s?'Their army grows stronger.':'New troops, new turrets, a stronger base.',c:e.s?'#ff9a7a':'#ffd977',a:0};sfx(e.s?'buzzer':'fanfare');if(!e.s){ach(['','bronze','castle','powder','steel'][e.era]);UI.landKey='';buildDock()}}
  else if(e.k==='special'){UI.banner={t:ERAS[e.era].special.n,sub:e.s?'The enemy calls down the sky!':'',c:e.s?'#ff9a7a':'#ffd977',a:1.2};sfx('reveal')}}
  G.fx.length=0}
function snd(n,gap){const t=performance.now()/1000;if((UI.sfxT[n]||0)>t)return;UI.sfxT[n]=t+gap;sfx(n)}
/* ---------- the dock ---------- */
function unitPortrait(cv,era,idx){const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);cv.width=r.width*d;cv.height=r.height*d;const g=cv.getContext('2d'),U=unitDef(era,idx),s=r.height/(U.kind==='heavy'?(U.mount==='mammoth'?88:U.mount==='tank'?62:U.mount==='cannon'?56:72):U.id==='grenadier'?60:50);
  g.setTransform(d*s,0,0,d*s,d*r.width*(U.kind==='heavy'?.45:.5),d*r.height*.95);drawUnit(g,{side:0,era,idx,mode:'idle',t:0,p:0,id:1,hp:1},0)}
function turretPortrait(cv,era,idx){const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);cv.width=r.width*d;cv.height=r.height*d;const g=cv.getContext('2d'),s=r.height/27;g.setTransform(d*s,0,0,d*s,d*r.width*.4,d*r.height*.7);g.setTransform(d,0,0,d,0,0);const bg=g.createRadialGradient(r.width/2,r.height*.6,0,r.width/2,r.height*.6,r.width*.6);bg.addColorStop(0,'rgba(255,240,200,.35)');bg.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=bg;g.fillRect(0,0,r.width,r.height);g.setTransform(d*s,0,0,d*s,d*r.width*.4,d*r.height*.7);drawMount(g,era);drawTurret(g,era,idx,.25,0,0)}
function buildDock(){if(!G)return;const S=G.sides[0],E=ERAS[S.era];
  $('#dock').innerHTML=`<nav class="dtabs"><button data-tab="units" aria-current="${UI.tab==='units'?'page':'false'}">Troops</button><button data-tab="turrets" aria-current="${UI.tab==='turrets'?'page':'false'}">Turrets</button></nav>
   <div class="dbody">${UI.tab==='units'?`<div class="q" id="queue" aria-label="Training queue"></div>${E.units.map((U,i)=>`<button class="uc" data-u="${i}" title="${esc(U.n)}: ${U.kind}, ${U.hp} health, ${U.dmg} damage"><canvas></canvas><b>${esc(U.n)}</b><span class="cost">${nf(U.cost)}</span><kbd>${i+1}</kbd></button>`).join('')}`
   :`${E.turrets.map((T,i)=>`<button class="uc tc" data-t="${i}" title="${esc(T.n)}: ${T.dmg} damage, range ${T.range}"><canvas></canvas><b>${esc(T.n)}</b><span class="cost">${nf(T.cost)}</span></button>`).join('')}
     <div class="slots">${[0,1,2].map(k=>{const tu=S.turrets.find(q=>q.slot===k);return k<S.slots?(tu?`<button class="sl full" data-sell="${k}" title="Sell for half price"><b>${esc(turDef(tu.era,tu.idx).n)}</b><small>Sell +${nf(turDef(tu.era,tu.idx).cost*.5)}</small></button>`:`<div class="sl empty"><b>Slot ${k+1}</b><small>Empty</small></div>`):(k===S.slots?`<button class="sl buy" data-slot="1"><b>New slot</b><small>${nf(SLOT_COST[k])} gold</small></button>`:`<div class="sl lock"><b>Slot ${k+1}</b><small>Locked</small></div>`)}).join('')}</div>`}
   <button class="spec" id="spec" title="${esc(E.special.n)}"><i></i><b>${esc(E.special.n)}</b><small id="specT"></small></button></div>`;
  $$('#dock [data-tab]').forEach(b=>b.onclick=()=>{UI.tab=b.dataset.tab;sfx('tab');buildDock()});
  $$('#dock [data-u]').forEach(b=>{unitPortrait(b.querySelector('canvas'),S.era,+b.dataset.u);b.onclick=()=>doTrain(+b.dataset.u)});
  $$('#dock [data-t]').forEach(b=>{turretPortrait(b.querySelector('canvas'),S.era,+b.dataset.t);b.onclick=()=>{if(buildTurret(G,0,+b.dataset.t)){sfx('place');if(S.turrets.length>=3)ach('turret3');buildDock()}else{sfx('error');toast(freeSlot(S)<0?'No free slot. Sell a turret or buy a new slot.':'Not enough gold.')}}});
  $$('#dock [data-sell]').forEach(b=>b.onclick=()=>{const v=sellTurret(G,0,+b.dataset.sell);sfx('coin');toast(`Sold for ${v} gold.`);buildDock()});
  $$('#dock [data-slot]').forEach(b=>b.onclick=()=>{if(buySlot(G,0)){sfx('coin');buildDock()}else{sfx('error');toast('Not enough gold.')}});
  $('#spec').onclick=doSpecial;hudTick(true)}
function doTrain(i){if(!G||G.over)return;if(train(G,0,i)){sfx('click')}else{sfx('error');toast(G.sides[0].queue.length>=QMAX?'The queue is full.':'Not enough gold.')}}
function doSpecial(){if(!G||G.over)return;if(special(G,0)){ach('special')}else{sfx('error');toast(`Recharging: ${Math.ceil(G.sides[0].spec)}s`)}}
function doEvolve(){if(!G||G.over)return;if(evolve(G,0)){}else sfx('error')}
function hud(){$('#hud').innerHTML=`<button class="hb" id="hP" aria-label="Pause"><i class="pz" aria-hidden="true"></i></button><div class="gold" aria-label="Gold"><span class="au" id="hG"></span></div>
  <div class="xp"><div class="xpl"><b id="hE"></b><small id="hX"></small></div><div class="xpb"><i id="hXB"></i></div></div><button class="evo" id="hEv" hidden>Evolve!</button>
  <span class="tm" id="hT"></span><button class="hb" id="hS" aria-label="Game speed">×1</button><button class="hb" id="hH" aria-label="Hint">?</button><span id="snd"></span>`;
  try{$('#snd').appendChild(RG.button())}catch(e){}$('#hP').onclick=pause;$('#hEv').onclick=doEvolve;$('#hS').onclick=()=>{META.speed=META.speed===2?1:2;saveMeta();sfx('tap');hudTick(true)};$('#hH').onclick=hint}
let lastHud='';function hudTick(force){if(!G||!$("#hG"))return;const S=G.sides[0],nx=ERAS[S.era+1],cur=ERAS[S.era];$('#hG').textContent=nf(S.gold);$('#hE').textContent=cur.n;
  const need=nx?nx.xp-cur.xp:1,have=nx?S.xp-cur.xp:1;$('#hX').textContent=nx?`${nf(S.xp)} / ${nf(nx.xp)} XP`:`${nf(S.xp)} XP`;$('#hXB').style.width=Math.min(100,have/need*100)+'%';$('#hEv').hidden=!canEvolve(G,0);$('#hT').textContent=fmtT(G.t);$('#hS').textContent='×'+(META.speed||1);
  const q=$('#queue');if(q){const k=JSON.stringify(S.queue.map(x=>x.idx));q.innerHTML=[0,1,2,3,4].map(i=>{const it=S.queue[i];return`<i class="${it?'on':''}" style="${it&&i===0?`--p:${(1-it.left/it.total)*100}%`:''}">${it?'·':''}</i>`}).join('')}
  $$('#dock [data-u]').forEach(b=>{const U=cur.units[+b.dataset.u];b.disabled=S.gold<U.cost||S.queue.length>=QMAX});$$('#dock [data-t]').forEach(b=>{b.disabled=S.gold<cur.turrets[+b.dataset.t].cost||freeSlot(S)<0});
  const sp=$('#spec');if(sp){const P=cur.special,f=S.spec>0?S.spec/P.cd:0;sp.style.setProperty('--cd',(f*360)+'deg');sp.classList.toggle('ready',f<=0);$('#specT').textContent=f>0?`${Math.ceil(S.spec)}s`:'Ready'}
  if(G.sides[0].units!=null){}const army=G.units.filter(u=>u.side===0&&u.hp>0).length;if(army>=15)ach('army')}
function hint(){const S=G.sides[0],F=G.sides[1],foes=G.units.filter(u=>u.side===1&&u.hp>0),near=foes.filter(u=>u.x<BASE_X[0]+350),mine=G.units.filter(u=>u.side===0&&u.hp>0);let h;
  if(canEvolve(G,0))h='You can evolve now. New troops are much stronger than the old ones.';else if(near.length>=4&&S.spec<=0)h='A crowd of enemies is at your gate. Use your special attack.';
  else if(S.base.hp/S.base.max<.4&&freeSlot(S)>=0)h='Your base is taking a beating. A turret in that empty slot will help.';else if(F.era>S.era)h='The enemy is an age ahead of you. Hold back with turrets and save experience to evolve.';
  else if(!S.queue.length&&S.gold>=ERAS[S.era].units[0].cost)h='Your barracks are idle. Keep the queue busy.';else if(mine.length>5&&!mine.some(u=>unitDef(u.era,u.idx).kind==='ranged'))h='Mix in ranged troops: they shoot over your front line.';
  else if(S.gold>ERAS[S.era].units[2].cost*1.5)h=`You have gold to spare. A ${ERAS[S.era].units[2].n} will smash through their line.`;else h='Keep the pressure on. Kills pay gold and experience.';sfx('hint');toast(h)}
function pause(){UI.paused=true;sfx('tap');modal(`<h2>Paused</h2><p class="mut">${esc(ERAS[G.sides[0].era].n)} · ${fmtT(G.t)} · ${META.diff}</p><div class="acts2"><button class="big" data-x>Resume</button><button class="alt" id="pH">How to play</button><button class="alt" id="pQ">Save and quit</button><button class="alt" id="pG">Give up</button></div>`);
  $('#ov [data-x]').onclick=()=>{closeModal();UI.paused=false};$('#pH').onclick=howTo;$('#pQ').onclick=()=>{try{localStorage.setItem(SAVEB,JSON.stringify(Object.assign({},G,{fx:[]})))}catch(e){}closeModal();G=null;titleV()};
  $('#pG').onclick=()=>{closeModal();G.over={winner:1,quit:1};gameOver()}}
function gameOver(){if(UI.ended===G)return;UI.ended=G;UI.paused=true;try{localStorage.removeItem(SAVEB)}catch(e){}const win=G.over.winner===0,S=G.sides[0],d=G.diff;let chips=0;
  if(win){META.wins=META.wins||{};META.wins[d]=(META.wins[d]||0)+1;META.best=META.best||{};if(!META.best[d]||G.t<META.best[d])META.best[d]=Math.round(G.t);ach('first');if(d==='hard')ach('hard');if(G.t<720)ach('fast');if(G.low>=1)ach('flawless');if(G.low<.15)ach('comeback');
    try{if(window.EGS&&EGS.earn)chips=EGS.earn({easy:15,normal:30,hard:50}[d],'Era Siege')||0}catch(e){}sfx('fanfare')}else sfx('lose');saveMeta();
  setTimeout(()=>{modal(`<p class="kick">${fmtT(G.t)} · ${d}</p><h2>${win?'Victory!':G.over.quit?'You gave up':'Your base has fallen'}</h2><p>${win?`The enemy stronghold burns. You reached the ${esc(ERAS[S.era].n)}.`:'The enemy marches through your gates. Try again, and evolve sooner.'}</p>
    <div class="kv"><span>Troops trained</span><b>${S.stats.spawned}</b><span>Enemies killed</span><b>${S.stats.kills}</b><span>Troops lost</span><b>${S.stats.lost}</b><span>Specials used</span><b>${S.stats.specials}</b>${chips?`<span>Chips</span><b>+${chips}</b>`:''}</div>
    <div class="row2"><button class="alt" id="oM">Menu</button><button class="big" id="oA">Play again</button></div>`);$('#oM').onclick=()=>{closeModal();G=null;titleV()};$('#oA').onclick=()=>{closeModal();G=newBattle(d);META.played++;saveMeta();startGame()}},win?1200:900)}
/* ---------- input ---------- */
function bindInput(){const st=$('#stage');const fb=document.createElement('button');fb.id='fol';fb.className='fol';fb.hidden=true;fb.innerHTML='<i aria-hidden="true"></i>Follow the battle';fb.onclick=()=>{setFollow(true);sfx('tap')};st.appendChild(fb);
  st.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;UI.drag={x:e.clientX,cam:UI.cam,moved:0};st.setPointerCapture(e.pointerId)});
  st.addEventListener('pointermove',e=>{if(!UI.drag)return;const dx=e.clientX-UI.drag.x;if(Math.abs(dx)>4){UI.drag.moved=1;setFollow(false)}UI.cam=UI.drag.cam-dx/UI.s;clampCam()});
  st.addEventListener('pointerup',()=>{UI.drag=null});st.addEventListener('pointercancel',()=>{UI.drag=null});
  st.addEventListener('wheel',e=>{setFollow(false);UI.cam+=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)/UI.s;clampCam();e.preventDefault()},{passive:false});
  const mini=$('#mini');mini.addEventListener('pointerdown',e=>{const r=mini.getBoundingClientRect(),f=(e.clientX-r.left)/r.width;UI.cam=f*(WORLD+140)-70-viewW()/2;clampCam();setFollow(false);sfx('tap')});
  for(const[id,v]of[['#pL',-1],['#pR',1]]){const b=$(id);const on=()=>{UI.panV=v;setFollow(false)},off=()=>{UI.panV=0};b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointerleave',off);b.addEventListener('pointercancel',off)}
  addEventListener('keydown',e=>{if($('#game').hidden||!G||!$('#ov').hidden)return;const k=e.key.toLowerCase();if(k==='1'||k==='2'||k==='3')doTrain(+k-1);else if(k===' '){doSpecial();e.preventDefault()}else if(k==='e')doEvolve();else if(k==='p')pause();else if(k==='arrowleft'||k==='a'){UI.panV=-1;setFollow(false)}else if(k==='arrowright'||k==='d'){UI.panV=1;setFollow(false)}else if(k==='f'){setFollow(!UI.follow);sfx('tap')}});
  addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(['arrowleft','arrowright','a','d'].includes(k))UI.panV=0});
  addEventListener('resize',()=>{UI.W=0;if(G)buildDock()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&!G.over&&$('#ov').hidden&&!$('#game').hidden)pause()})}
function boot(){bindInput();document.fonts.ready.then(titleV)}
