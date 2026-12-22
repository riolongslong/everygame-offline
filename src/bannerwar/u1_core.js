/* ===================== BANNER WAR: saves, trophies and the menus ===================== */
const AB_KEYS='QWER';
const BANNERS=[{id:'house',n:'House colours',col:null,how:'Always yours'},{id:'vet',n:'Veteran blue',col:'#3a5fa8',how:'Fought in the first Banner War'},
 {id:'iron',n:'Iron blue',col:'#2f5fb8',how:'Break the Iron Kingdom'},{id:'clans',n:'Clan red',col:'#a83226',how:'Break the Northern Clans'},{id:'elves',n:'Grove green',col:'#2f7a4e',how:'Break the Elven Dominion'},
 {id:'legion',n:'Legion black',col:'#2a2236',how:'Break the Black Legion'},{id:'horde',n:'Horde rust',col:'#8a3a22',how:'Break the Orc Horde'},
 {id:'gold',n:'Cloth of gold',col:'#e0b020',how:'Win a campaign'},{id:'royal',n:'Royal purple',col:'#6a3aa8',how:'Win a campaign on Hard'},
 {id:'night',n:'Nightwatch',col:'#1c2a40',how:'Reach wave 10 in Survival'},{id:'crimson',n:'Crimson',col:'#c0182c',how:'Win 10 skirmishes'},{id:'snow',n:'Snow white',col:'#e8eef4',how:'Finish all four challenges'}];
const ACH=[['first','First blood','Win your first battle',40],['cap','Kingbreaker','Take an enemy capital',80],['boss','Giant slayer','Defeat an enemy commander',60],
 ['camp','Every banner bows','Win a campaign',250],['camph','Iron crown','Win a campaign on Hard',400],['ten','Lord of ten','Hold 10 territories at once',80],
 ['flaw','Flawless','Win a battle without losing a wall segment',60],['siege','Wall breaker','Bring down all three enemy wall segments in one battle',60],
 ['brace','Brace!','Stop 5 cavalry charges with spears in one battle',50],['fast','Lightning war','Win a battle in under two minutes',60],
 ['raid','Not one step back','Beat back 3 raids',60],['army','Full muster','Unlock every unit of your faction',80],['tech','Grand design','Choose a capstone in all six branches',100],
 ['horde','A sea of steel','Field 40 soldiers at once',40],['surv','The long watch','Reach wave 10 in Survival',100],['skh','Hard won','Win a skirmish on Hard',60],['chall','Proven','Finish all four challenges',120]];
let SV;
function blankSave(){return{v:3,camp:null,rec:{battles:0,wins:0,losses:0,kills:0,fast:0,skirm:0,skH:0,surv:{},chall:{},camps:[]},cos:{own:['house'],sel:'house'},seen:{}}}
function loadSave(){SV=SAVE.get('v3',null);if(!SV||SV.v!==3){SV=blankSave();
    // the first Banner War: old progress becomes a head start
    const old=SAVE.get('prog',null);if(old&&(old.gold||old.xp||old.cq)){SV.vet={gold:Math.min(400,Math.round((old.gold||0)*.5+(old.xp||0)*.1))};SV.cos.own.push('vet')}
    saveNow()}
  SV.rec=Object.assign(blankSave().rec,SV.rec);SV.cos=SV.cos||{own:['house'],sel:'house'};SV.seen=SV.seen||{}}
function saveNow(){SAVE.set('v3',SV)}
let achDef=false;function defAch(){if(achDef||!window.EGA)return;EGA.define('bannerwar','Banner War',ACH.map(a=>({id:a[0],n:a[1],d:a[2],c:a[3]})));achDef=true}
function ach(id){try{defAch();if(window.EGA&&!EGA.has('bannerwar',id))EGA.unlock('bannerwar',id)}catch(e){}}
function hasAch(id){try{return window.EGA&&EGA.has('bannerwar',id)}catch(e){return false}}
function giveBanner(id){if(!SV.cos.own.includes(id)){SV.cos.own.push(id);saveNow();const b=BANNERS.find(x=>x.id===id);toast(`New banner: ${b?b.n:id}`)}}
const banCol=()=>{const b=BANNERS.find(x=>x.id===SV.cos.sel);return b&&b.col||null};
function banSVG(col,col2){return`<svg viewBox="0 0 34 40" aria-hidden="true"><rect x="3" y="1" width="2.4" height="38" rx="1" fill="#6b4a2a"/><path d="M5 4 H31 L27 13 L31 22 H5Z" fill="${col}" stroke="rgba(0,0,0,.35)"/><circle cx="16" cy="13" r="3.6" fill="${col2||'#f2c230'}"/></svg>`}
const LOGO='<svg viewBox="-10 -8 84 86" aria-hidden="true"><defs><linearGradient id="lgG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".45" stop-color="#e6bd5c"/><stop offset="1" stop-color="#8a5a18"/></linearGradient><linearGradient id="lgB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4f86e0"/><stop offset="1" stop-color="#1d3f86"/></linearGradient><linearGradient id="lgR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d84a3a"/><stop offset="1" stop-color="#7a1a14"/></linearGradient><linearGradient id="lgS" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f4f7fa"/><stop offset="1" stop-color="#8e99a6"/></linearGradient></defs><g transform="rotate(-45 32 36)"><rect x="30.5" y="-4" width="3" height="54" fill="url(#lgS)"/><path d="M30.5 -4 L32 -9 L33.5 -4Z" fill="#f4f7fa"/><rect x="24" y="49" width="16" height="3.2" rx="1.3" fill="url(#lgG)" stroke="#3a2608" stroke-width=".6"/><rect x="30.7" y="52" width="2.6" height="9" fill="#4a3018"/><circle cx="32" cy="63" r="2.6" fill="url(#lgG)" stroke="#3a2608" stroke-width=".6"/></g><g transform="rotate(45 32 36)"><rect x="30.5" y="-4" width="3" height="54" fill="url(#lgS)"/><path d="M30.5 -4 L32 -9 L33.5 -4Z" fill="#f4f7fa"/><rect x="24" y="49" width="16" height="3.2" rx="1.3" fill="url(#lgG)" stroke="#3a2608" stroke-width=".6"/><rect x="30.7" y="52" width="2.6" height="9" fill="#4a3018"/><circle cx="32" cy="63" r="2.6" fill="url(#lgG)" stroke="#3a2608" stroke-width=".6"/></g><path d="M11 18 H53 V39 C53 54 43 64 32 70 C21 64 11 54 11 39Z" fill="url(#lgG)" stroke="#3a2608" stroke-width="1.2"/><path d="M15 22 H32 V65 C23 60 15 51 15 39Z" fill="url(#lgB)"/><path d="M32 22 H49 V39 C49 51 41 60 32 65Z" fill="url(#lgR)"/><path d="M22 58 V29" stroke="#f3e6c4" stroke-width="1.6" stroke-linecap="round"/><path d="M22.6 29.5 C29 27 33 33 42 29.5 V41 C33 44.5 29 38.5 22.6 41Z" fill="#f6ecd2"/><path d="M15 22 H49" stroke="#fff6d8" stroke-width=".8" opacity=".6"/></svg>';
const UI={view:'menu',tab:'map',sel:null};
const unitName=(f,t)=>(FAC[f].roster.find(r=>r[0]===t)||[t,UT[t].n])[1];
const PCACHE={};function pcv(f,t,px){const k=f+t+px+DPR();if(!PCACHE[k])PCACHE[k]=portrait(f,t,px);const c=document.createElement('canvas');c.width=PCACHE[k].width;c.height=PCACHE[k].height;c.getContext('2d').drawImage(PCACHE[k],0,0);return c}
function fillPortraits(root){root.querySelectorAll('[data-pt]').forEach(el=>{const[f,t,px]=el.dataset.pt.split(':');el.replaceWith(pcv(f,t,+px||64))})}
const TICON={field:'🌾',road:'🛤️',forest:'🌲',mud:'🟫',river:'🌊',hill:'⛰️'};
const OBJN={conquest:'Conquest',siege:'Siege',hold:'Hold the field',boss:'Commander',defend:'Defend',survival:'Survival'};
const OBJD={conquest:'Destroy their keep. Break a wall segment to reach it.',siege:'Their walls are nearly twice as strong. Bring rams, siege towers or catapults.',hold:'Hold most lanes at once (your soldiers alone in the middle of the lane) until the bar fills.',
  boss:'Their commander rides out after a while. Kill them to win, or take the keep.',defend:'Survive until the timer runs out, or destroy the attackers\' keep.',survival:'Wave after wave. Every wave is bigger. How long can your walls stand?'};
/* ---------- the header ---------- */
function renderTop(){const C=SV.camp,inC=UI.view==='camp'&&C;$('#top').innerHTML=`<div class="wm${inC?' sm':''}">${LOGO}<span>Banner War</span></div><div class="grow"></div>
  ${inC?`<div class="rankp"><b>${rankOf(C.renown)}</b>${C.renown} renown</div><span class="goldp">🪙 ${C.gold}</span>`:''}<span id="snd"></span>`;try{$('#snd').appendChild(RG.button())}catch(e){}}
function render(){renderTop();const v=$('#view');$('#tabs').hidden=UI.view!=='camp';closeSheet();
  if(UI.view==='menu')menuView(v);else if(UI.view==='camp'){renderTabs();({map:mapView,army:armyView,tech:techView,log:logView,rec:recView})[UI.tab](v)}else if(UI.view==='rec')recView(v,true);
  v.scrollTop=0}
function renderTabs(){const T=[['map','🗺️','Map'],['army','🛡️','Army'],['tech','⚒️','Tech'],['log','📜','Chronicle'],['menu','🏠','Menu']];
  $('#tabs').innerHTML=T.map(([k,i,n])=>`<button data-t="${k}" ${UI.tab===k?'aria-current="page"':''}><i>${i}</i>${n}</button>`).join('');
  $$('#tabs button').forEach(b=>b.onclick=()=>{sfx('tab');if(b.dataset.t==='menu'){UI.view='menu'}else UI.tab=b.dataset.t;render()})}
/* ---------- main menu with a painted battle scene ---------- */
function menuView(v){const C=SV.camp;
  v.innerHTML=`<div class="hero"><canvas id="heroC" aria-hidden="true"></canvas><h1 class="vh">Banner War: six lanes, two strongholds, one banner left standing</h1></div>
  <div class="menu">${C&&!C.done?`<button class="mb big" id="mCont"><i>🗺️</i><b>Continue campaign</b><small>${FAC[C.fac].n} · ${({easy:'Easy',normal:'Normal',hard:'Hard'})[C.diff]} · turn ${C.turn} · ${NODES.filter(n=>owned(C,n.id)).length}/26 territories${C.raid?' · <span style="color:#ff9a8a">raid!</span>':''}</small></button>`:''}
   <button class="mb ${C&&!C.done?'':'big'}" id="mNew"><i>⚔️</i><b>New campaign</b><small>Conquer 26 territories, four realms and their commanders.</small></button>
   <button class="mb" id="mSk"><i>🏳️</i><b>Skirmish</b><small>One battle, your rules. Every unit unlocked.</small></button>
   <button class="mb" id="mSv"><i>🌙</i><b>Survival</b><small>Endless waves. Best: ${Math.max(0,...Object.values(SV.rec.surv||{}))||'—'}</small></button>
   <button class="mb" id="mCh"><i>🎯</i><b>Challenges</b><small>${Object.keys(SV.rec.chall).length}/4 complete</small></button>
   <button class="mb" id="mRec"><i>🏆</i><b>Records</b><small>Trophies, banners and battle stats.</small></button>
   <button class="mb" id="mHow"><i>📖</i><b>How to play</b><small>Lanes, counters, walls and gold.</small></button></div>`;
  const h=$('#mCont');if(h)h.onclick=()=>{sfx('tap');UI.view='camp';UI.tab='map';render()};
  $('#mNew').onclick=()=>{sfx('tap');newCampSheet()};$('#mSk').onclick=()=>{sfx('tap');skirmSheet()};$('#mSv').onclick=()=>{sfx('tap');survSheet()};$('#mCh').onclick=()=>{sfx('tap');challSheet()};
  $('#mRec').onclick=()=>{sfx('tap');UI.view='rec';render()};$('#mHow').onclick=()=>{sfx('tap');howTo()};
  requestAnimationFrame(()=>{paintHero($('#heroC'));const h=$('.hero');if(h)bwTitle(h)})}
let HEROT=0;
function paintHero(cv){if(!cv)return;const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);if(!r.width)return;cv.width=r.width*d;cv.height=r.height*d;const g=cv.getContext('2d');
  const save={...LAY};LAY.W=0;layout(r.width,r.height*1.25);const bg=paintField('meadow',['field','road','field','road','field','field'].map(t=>({terr:t})));
  g.setTransform(d,0,0,d,0,0);g.drawImage(bg,0,0,r.width,r.height*1.25);
  const S0={fac:'iron',keep:{hp:1,max:1},segs:[0,1,2].map(()=>({hp:1,max:1})),F:FAC.iron},S1={fac:'clans',keep:{hp:1,max:1},segs:[0,1,2].map((x,i)=>({hp:i===1?.3:1,max:1})),F:FAC.clans};
  const fB={t:HEROT,s:[S0,S1],over:false};drawCastle(g,S0,0,fB,paintCastle2('iron'));drawCastle(g,S1,1,fB,paintCastle2('clans'));
  const men=[];for(let i=0;i<30;i++){const si=i%2,j=i>>1,l=1+j%5,dep=j/5|0,jit=(j*37)%11*3;men.push({si,l,x:si?522+dep*74+jit:478-dep*74-jit,y:((j*13)%9)/6-.7,t:(si?['berserker','swords','spear','archer']:['swords','knight','spear','archer'])[dep===2&&j%2?3:(j+dep)%3]})}
  men.sort((a,b)=>LY(a.l,a.y)-LY(b.l,b.y));for(const m of men){const f=frames2((m.si?'clans':'iron')+':'+m.t),fr=f.get(m.t==='archer'?OA+2:(m.x>420&&m.x<580?(m.x%2?OA:OB)+4:(m.x|0)%NWF));const x=SX(m.x,m.l,m.y),y=LY(m.l,m.y),sc=DS(m.l)/(DPR()*1.06);
    g.save();g.translate(x,y);if(m.si)g.scale(-1,1);g.scale(sc,sc);g.drawImage(fr.c,-fr.ox,-fr.oy);g.restore()}
  Object.assign(LAY,save);LAY.W=0}
/* ---------- sheets (bottom panel on the map) ---------- */
function closeSheet(){const s=$('.tsheet');if(s)s.remove()}
function sheet(html){closeSheet();const d=document.createElement('div');d.className='tsheet';d.innerHTML=html;document.body.appendChild(d);const x=d.querySelector('.x');if(x)x.onclick=()=>{sfx('tap');closeSheet();UI.sel=null;drawMap()};return d}
/* ---------- new campaign ---------- */
function newCampSheet(){let fac=SV.camp&&SV.camp.fac||'iron',diff='normal';
  const draw=()=>{const o=openOv(`<h2>New <b>campaign</b></h2>${SV.camp&&!SV.camp.done?'<p style="color:#ff9a8a">This replaces your campaign in progress.</p>':''}
   <div class="lab">Your kingdom</div><div class="fpick">${PLAYABLE.map(f=>`<button data-f="${f}" class="${f===fac?'on':''}"><i data-pt="${f}:${FAC[f].roster[0][0]}:56"></i><b style="color:${FAC[f].col2}">${FAC[f].n}</b><small>${FAC[f].style}</small></button>`).join('')}</div>
   <p style="font-size:13px"><b>${FAC[fac].power.n}:</b> ${FAC[fac].power.d}</p>
   <div class="lab">Difficulty</div>${segUI('ncD',DIFF,diff)}<p style="font-size:12.5px;color:var(--muted)">Easy: slower enemies and gentle raids. Hard: sharp commanders who punish every mistake.</p>
   ${SV.vet?`<p style="font-size:12.5px">🎖️ Veteran of the first Banner War: you start with <b>${SV.vet.gold}</b> extra gold.</p>`:''}
   <button class="go" id="ncGo">Raise the banner</button><button class="go2" id="ncX">Not now</button>`);fillPortraits(o);
   $$('.fpick button').forEach(b=>b.onclick=()=>{sfx('tap');fac=b.dataset.f;draw()});bindSeg('ncD',v=>diff=v);$('#ncX').onclick=()=>{sfx('tap');closeOv()};
   $('#ncGo').onclick=()=>{sfx('fanfare');SV.camp=newCampaign(fac,diff);if(SV.vet)SV.camp.gold+=SV.vet.gold;saveNow();closeOv();UI.view='camp';UI.tab='map';render();
     setTimeout(()=>banner(FAC[fac].short||FAC[fac].n,'Pick a territory next to yours and attack',2200),200)}};draw()}
/* ---------- campaign map ---------- */
let MAPC=null;
function mapView(v){const C=SV.camp,n=NODES.filter(x=>owned(C,x.id)).length;
  v.innerHTML=`${C.done?`<div class="raid" style="background:linear-gradient(90deg,#4a3a12,#2e2410);border-color:#ffd977;animation:none"><div><b>🏆 The war is won</b><small>${FAC[C.fac].n} rules every land. Start a new campaign from the menu to play again.</small></div></div>`:''}
   ${C.raid?`<div class="raid"><div><b>⚔️ Raid on ${esc(nodeName(C,C.raid.id))}</b><small>The ${FAC[C.raid.by].n} are at the walls. Defend it or lose it.</small></div><button id="rdGo">Defend</button></div>`:''}
   <div class="ctop"><div><small>${FAC[C.fac].n} · turn ${C.turn}</small><b>${n} of 26 territories</b></div><div class="cprog"><i style="width:${n/26*100}%"></i></div></div>
   <div class="mapwrap"><canvas id="mapC" aria-label="Campaign map. Tap a territory."></canvas></div>
   <p class="lead" style="margin-top:8px">Tap a glowing territory next to your own to attack it. Capitals 👑 hide the realm's commander. Tech and new units come from victories.</p>`;
  const rd=$('#rdGo');if(rd)rd.onclick=()=>{sfx('tap');preBattle(C.raid.id,true)};
  const cv=$('#mapC');MAPC=cv;requestAnimationFrame(drawMap);
  cv.onclick=e=>{const r=cv.getBoundingClientRect(),sx=(e.clientX-r.left)/r.width*1000,sy=(e.clientY-r.top)/r.height*640;let best=null,bd=46;for(const n of NODES){const d=Math.hypot(n.x-sx,n.y-sy);if(d<bd){bd=d;best=n}}
    if(best){sfx('tap');UI.sel=best.id;drawMap();nodeSheet(best.id)}}}
let MAPBG=null,MAPBGK='';
function drawMap(){const cv=MAPC;if(!cv||!cv.isConnected||!SV.camp)return;const C=SV.camp,r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1),W=r.width,H=W*.64;cv.style.height=H+'px';cv.width=W*d;cv.height=H*d;const g=cv.getContext('2d'),k=W/1000;
  if(MAPBGK!==W+':'+d){MAPBGK=W+':'+d;MAPBG=paintMapBG(W,H,d)}g.drawImage(MAPBG,0,0);g.setTransform(d*k,0,0,d*k,0,0);
  // territory washes in the owner's colour
  for(const n of NODES){const o=C.T[n.id].owner,col=FAC[o].col;const gr=g.createRadialGradient(n.x,n.y,0,n.x,n.y,78);gr.addColorStop(0,rgba(col,.34));gr.addColorStop(1,rgba(col,0));g.fillStyle=gr;g.fillRect(n.x-80,n.y-80,160,160)}
  // roads
  g.setLineDash([6,6]);g.lineWidth=2.2;for(const n of NODES)for(const a of n.adj)if(a>n.id){const m=NODE[a];g.strokeStyle=owned(C,n.id)&&owned(C,a)?'rgba(90,60,20,.75)':'rgba(90,60,20,.4)';g.beginPath();g.moveTo(n.x,n.y);g.quadraticCurveTo((n.x+m.x)/2+(n.y-m.y)*.08,(n.y+m.y)/2+(m.x-n.x)*.08,m.x,m.y);g.stroke()}g.setLineDash([]);
  // region names
  g.textAlign='center';g.font='italic 700 19px Georgia,serif';g.fillStyle='rgba(70,45,15,.55)';
  for(const[r,x,y]of[['A',590,30],['B',590,626],['C',800,455],['D',905,98]]){const f=C.R[r];g.fillText(FAC[f].n,x,y)}
  g.fillText(REGION.X.n,330,600);g.fillText(FAC[C.fac].n,120,90);
  const t=performance.now()/1000;
  for(const n of NODES){const T=C.T[n.id],o=T.owner,F=FAC[o],mine=o===C.fac,att=canAttack(C,n.id),cap=n.k==='cap'||n.k==='seat',R=cap?21:16,sel=UI.sel===n.id,raid=C.raid&&C.raid.id===n.id;
    if(att||raid){g.save();g.globalAlpha=.35+.25*Math.sin(t*3+n.x);g.fillStyle=raid?'#ff5040':'#fff3c0';g.beginPath();g.arc(n.x,n.y,R+9,0,TAU);g.fill();g.restore()}
    g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(n.x+2,n.y+R*.9,R*.9,R*.3,0,0,TAU);g.fill();
    // a heater shield in the owner's colours
    g.save();g.translate(n.x,n.y);g.beginPath();g.moveTo(-R,-R*.8);g.lineTo(R,-R*.8);g.lineTo(R,0);g.quadraticCurveTo(R*.9,R*.8,0,R*1.1);g.quadraticCurveTo(-R*.9,R*.8,-R,0);g.closePath();
    const sg=g.createLinearGradient(0,-R,0,R);sg.addColorStop(0,shade(F.col,1.3));sg.addColorStop(1,shade(F.col,.7));g.fillStyle=sg;g.fill();g.lineWidth=sel?4:2.2;g.strokeStyle=sel?'#fff':mine?'#ffd977':'#2a1a08';g.stroke();
    g.font=`${cap?20:15}px serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(n.id==='h0'?'🏰':KIND[n.k].ic,0,0);g.restore();
    if(!mine){g.fillStyle='#2a1a08';g.font='800 11px Nunito,sans-serif';g.textAlign='center';g.fillText('★'.repeat(Math.max(1,Math.min(5,Math.ceil((T.tier-(T.weak||0)+1)/2)))),n.x,n.y+R+20)}
    g.font='800 13px Georgia,serif';g.textAlign='center';g.textBaseline='alphabetic';const nm=nodeName(C,n.id),ly=n.x>940?n.y+R+(mine?18:34):n.y-R-6,lx=n.x>940?Math.min(n.x,990-g.measureText(nm).width/2):n.x;g.lineWidth=3.5;g.strokeStyle='rgba(245,230,195,.9)';g.strokeText(nm,lx,ly);g.fillStyle='#2a1a08';g.fillText(nm,lx,ly)}
  g.setTransform(1,0,0,1,0,0);if(UI.view==='camp'&&UI.tab==='map'&&!document.hidden)setTimeout(()=>requestAnimationFrame(drawMap),120)}
function paintMapBG(W,H,d){const c=mkC(W*d,H*d),g=c.getContext('2d');g.scale(d,d);const k=W/1000;const R=RNG(77);
  const gr=g.createRadialGradient(W/2,H/2,W*.1,W/2,H/2,W*.75);gr.addColorStop(0,'#efe0b8');gr.addColorStop(1,'#c8ad78');g.fillStyle=gr;g.fillRect(0,0,W,H);
  for(let i=0;i<900;i++){g.fillStyle=`rgba(${R()<.5?'120,90,40':'255,250,230'},${R()*.08})`;g.fillRect(R()*W,R()*H,R()*3+1,R()*2+1)}
  g.save();g.scale(k,k);
  // sea on the far west edge, rivers, mountains, forests
  g.fillStyle='rgba(70,120,150,.35)';g.beginPath();g.moveTo(0,0);for(let y=0;y<=640;y+=20)g.lineTo(30+Math.sin(y*.05)*10,y);g.lineTo(0,640);g.fill();
  g.strokeStyle='rgba(60,110,150,.5)';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(380,0);g.bezierCurveTo(400,140,350,250,420,330);g.bezierCurveTo(480,400,600,360,640,420);g.bezierCurveTo(690,480,760,520,780,640);g.stroke();
  const mtn=(x,y,s)=>{g.fillStyle='rgba(110,85,55,.55)';g.beginPath();g.moveTo(x-s,y);g.lineTo(x,y-s*1.2);g.lineTo(x+s,y);g.fill();g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.moveTo(x-s*.3,y-s*.85);g.lineTo(x,y-s*1.2);g.lineTo(x+s*.3,y-s*.85);g.fill()};
  for(const[x,y,s]of[[480,40,16],[610,35,20],[660,100,14],[760,110,18],[860,95,15],[940,150,17],[950,500,15],[860,560,18],[250,60,13],[210,580,12]])mtn(x,y,s);
  const tr=(x,y)=>{g.fillStyle='rgba(60,90,40,.5)';g.beginPath();g.arc(x,y,6,0,TAU);g.fill();g.fillStyle='rgba(90,60,30,.5)';g.fillRect(x-1,y+4,2,4)};
  for(let i=0;i<70;i++)tr(400+R()*560,R()*640);for(let i=0;i<25;i++)tr(60+R()*300,R()*640);
  g.strokeStyle='rgba(90,60,20,.5)';g.lineWidth=3;g.strokeRect(8,8,984,624);g.lineWidth=1;g.strokeRect(14,14,972,612);
  // compass
  g.translate(60,575);g.fillStyle='rgba(90,60,20,.6)';for(let i=0;i<4;i++){g.rotate(Math.PI/2);g.beginPath();g.moveTo(0,-22);g.lineTo(5,0);g.lineTo(-5,0);g.fill()}
  g.restore();return c}
function nodeSheet(id){const C=SV.camp,n=NODE[id],T=C.T[id],F=FAC[T.owner],mine=T.owner===C.fac,att=canAttack(C,id),raid=C.raid&&C.raid.id===id;
  const lay=(LAYOUTS[n.lay||'open']).map(t=>`<span title="${TERRN[t]}"><i>${TICON[t]}</i>${TERRN[t].split(' ')[0]}</span>`).join(''),cfg=battleCfg(C,id,raid?C.raid:null),o=cfg.obj;
  const d=sheet(`<div class="th"><span class="cr" style="background:${F.col}">${n.id==='h0'?'🏰':KIND[n.k].ic}</span><div><b>${esc(nodeName(C,id))}</b><small>${mine?'Yours':F.n} · ${KIND[n.k].n}</small></div><button class="x" aria-label="Close">✕</button></div>
   ${mine&&!raid?`<p>${n.id==='h0'?'Your seat of power. It cannot be taken while you live.':'Held by your banner.'}${n.k==='mine'?' Its silver pays 25 gold after every battle.':''}</p>`:`
   <p>${KIND[n.k].d||''}</p><div class="chips"><span>${OBJN[o.k]}</span><span>Strength <span class="strength">${'★'.repeat(Math.max(1,Math.min(5,Math.ceil((cfg.foe.tier+1)/2))))}</span></span>${T.weak?`<span class="w">Bloodied −${T.weak}</span>`:''}${raid?'':`<span>Reward 🪙 ${rewardFor(C,id)}</span>`}</div>
   <div class="lab">The field, lane by lane</div><div class="lanes">${lay}</div>
   <div class="lab">Their army</div><div class="foes">${cfg.foe.roster.map(t=>`<i data-pt="${cfg.foe.fac}:${t}:40"></i>`).join('')}</div>
   ${n.k==='cap'?`<p>👑 <b>${BOSS[T.owner].n}</b> leads this army in person.</p>`:''}
   ${att||raid?`<button class="go" id="atk">${raid?'Defend':'Attack'}</button>`:`<p style="color:var(--muted)">Take a neighbouring territory first.</p>`}`}`);
  fillPortraits(d);const b=d.querySelector('#atk');if(b)b.onclick=()=>{sfx('tap');closeSheet();preBattle(id,raid)}}
/* ---------- before a campaign battle: pick abilities ---------- */
function preBattle(id,raid){const C=SV.camp,cfg=battleCfg(C,id,raid?C.raid:null),n=NODE[id],max=C.tech.picks&&C.tech.picks.includes('council')?3:2;
  let pick=C.loadout.filter(a=>C.abil.includes(a)).slice(0,max);
  const draw=()=>{const o=openOv(`<h2>${raid?'Defend':'Battle for'} <b>${esc(nodeName(C,id))}</b></h2><p>Against the <b style="color:${FAC[cfg.foe.fac].col2}">${FAC[cfg.foe.fac].n}</b>. ${OBJD[cfg.obj.k]}</p>
    <div class="lanes">${LAYOUTS[n.lay||'open'].map(t=>`<span><i>${TICON[t]}</i>${TERRN[t].split(' ')[0]}</span>`).join('')}</div>
    <div class="lab">Abilities to bring (${pick.length}/${max})</div><div class="abpick">${C.abil.map(a=>`<button data-a="${a}" class="${pick.includes(a)?'on':''}"><i>${ABIL[a].ic}</i>${ABIL[a].n}<small>${ABIL[a].cost?ABIL[a].cost+' gold':'free'} · ${ABIL[a].cd}s</small></button>`).join('')}</div>
    <p style="font-size:12.5px;color:var(--muted)">${pick.map(a=>`<b>${ABIL[a].n}:</b> ${ABIL[a].d}`).join('<br>')}</p>
    <button class="go" id="pbGo">To battle</button><button class="go2" id="pbX">Back to the map</button>`);
    $$('.abpick button').forEach(b=>b.onclick=()=>{sfx('tap');const a=b.dataset.a;if(pick.includes(a))pick=pick.filter(x=>x!==a);else{pick.push(a);if(pick.length>max)pick.shift()}draw()});
    $('#pbX').onclick=()=>{sfx('tap');closeOv()};$('#pbGo').onclick=()=>{C.loadout=pick.slice();saveNow();closeOv();const c2=battleCfg(C,id,raid?C.raid:null);c2.me.ban=banCol();startBattle(c2,{kind:'camp',id,raid:!!raid})}};draw()}
function howTo(){openOv(`<h2>How to <b>play</b></h2><ul>
 <li><b>Six lanes, two strongholds.</b> Your castle is on the left. Each pair of lanes is guarded by one of your three wall segments, and your keep stands behind them.</li>
 <li><b>Deploy:</b> tap a unit card, then tap a lane. Units cost gold and need a moment to muster again. Gold flows in over time, faster for every lane you control, and you earn a bounty for every kill.</li>
 <li><b>Read the field.</b> A lane glowing red at your wall is about to break. Green <i>counter!</i> means your troops are hitting what they are strong against; red means theirs are. Tap the arrow by your wall to set a lane to Advance, Hold (wait by your wall and take less damage) or Charge.</li>
 <li><b>Hints:</b> tap 💡 in battle and the best card and lane glow, with the reason underneath. They are on for Easy and your first campaign battles.</li>
 <li><b>Counters win battles.</b> Spears stop cavalry charges cold. Shield bearers soak arrows and cover the troops behind them. Cavalry and assassins tear through archers and siege engines. Catapults and rams crack walls but die if left alone.</li>
 <li><b>Walls:</b> break a segment and the enemy keep is open in those two lanes. Towers shoot anyone close to a standing wall.</li>
 <li><b>Lane orders</b> (the buttons on the left): ➜ advance, ⛨ hold at your line (tougher), » charge (faster and harder-hitting, but exposed).</li>
 <li><b>Abilities</b> cost gold and recharge. Your faction power is free but slow to return.</li>
 <li><b>Terrain:</b> roads are fast, mud is slow, forests hide assassins and blunt horses and arrows, hills give archers range, rivers can't be crossed.</li>
 <li><b>Keys:</b> <span class="kbd">1</span>–<span class="kbd">9</span> pick units, <span class="kbd">Q</span><span class="kbd">W</span><span class="kbd">E</span> abilities, <span class="kbd">R</span> power, <span class="kbd">↑</span><span class="kbd">↓</span> lane, <span class="kbd">Space</span> deploy, <span class="kbd">P</span> pause.</li></ul>
 <button class="go" id="htX">Understood</button>`);$('#htX').onclick=()=>{sfx('tap');closeOv()}}
