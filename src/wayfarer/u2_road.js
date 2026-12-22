/* ===================== WAYFARER: the journey screen ===================== */
const SPEEDS=[[1,'×1',1500,16],[4,'×4',420,34],[20,'×20',90,70]];
const RD={paused:false,choice:null,raf:0,last:0,mini:null,miniK:''};
function spd(){return SPEEDS.find(x=>x[0]===(META.speed||4))||SPEEDS[1]}
function rWait(ms){return new Promise(r=>setTimeout(r,ms))}
async function rHold(){while(RD.paused)await rWait(120)}
/* ---------- frame loop ---------- */
function rSize(){const c=$('#rc'),r=c.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);if(!r.width)return;if(RS.W!==r.width||RS.H!==r.height||RS.d!==d){RS.W=r.width;RS.H=r.height;RS.d=d;c.width=r.width*d;c.height=r.height*d;}RS.s=Math.max(1.8,Math.min(RS.H*.0105,RS.W*.95/(frontOf(RS.ride)+80)))}
function rLoop(now){if($('#road').hidden){RD.raf=0;return}RD.raf=requestAnimationFrame(rLoop);const dt=Math.min(.05,(now-(RD.last||now))/1000);RD.last=now;rSize();if(!RS.W)return;
  roadFrame($('#rc').getContext('2d'),S,dt);drawMini()}
/* mini map of the route */
function drawMini(){const c=$('#rmini'),T=S.trip;if(!c||!T)return;const r=c.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);if(!r.width)return;const A=TOWNS[T.from],B=TOWNS[T.to];
  const x0=Math.min(A.x,B.x)-70,x1=Math.max(A.x,B.x)+70,y0=Math.min(A.y,B.y)-60,y1=Math.max(A.y,B.y)+60,k=Math.min(r.width/(x1-x0),r.height/(y1-y0)),key=[r.width,r.height,d,T.r].join(':');
  if(RD.miniK!==key){RD.miniK=key;c.width=r.width*d;c.height=r.height*d;RD.mini=paintMap(MW*k,MH*k,d)}
  const g=c.getContext('2d'),ox=(r.width-(x1-x0)*k)/2-x0*k,oy=(r.height-(y1-y0)*k)/2-y0*k;g.setTransform(1,0,0,1,0,0);g.fillStyle='#e8d3a2';g.fillRect(0,0,c.width,c.height);g.drawImage(RD.mini,ox*d,oy*d);
  g.setTransform(d*k,0,0,d*k,ox*d,oy*d);drawRoads(g,S,T.from);drawTowns(g,S,T.to);const p=roadAt(ROADMAP[T.r],Math.min(1,(T.h+(RS.frac||0))/T.hrs),T.from);
  g.setTransform(d,0,0,d,0,0);const px=p.x*k+ox,py=p.y*k+oy;g.fillStyle='#a8432e';g.strokeStyle='#fff3dc';g.lineWidth=2;g.beginPath();g.moveTo(px,py-9);g.lineTo(px+6,py+3);g.lineTo(px,py);g.lineTo(px-6,py+3);g.closePath();g.fill();g.stroke()}
/* ---------- the panel ---------- */
function rStatus(){const T=S.trip;if(!T)return;const L=load(S),C=cap(S);
  $('#rhead').innerHTML=`<b>${esc(TOWNS[T.from].n)} to ${esc(TOWNS[T.to].n)} · Day ${T.i+1}</b><span>${hhmm(RS.hour%24)}</span>`;
  $('#rstat').innerHTML=`<div><small>Time to destination</small><b>${tripLeft(T)} hour${tripLeft(T)===1?'':'s'}</b></div><div><small>Distance left</small><b>${kmLeft(T)} km</b></div>
   <div class="rs2"><span title="Crowns">${cr(S.coin)}</span><span title="Load" class="${L>C?'dn':''}">📦 ${L}/${C}</span><span title="Health" class="${S.hp<40?'dn':''}">❤ ${Math.max(0,Math.round(S.hp))}</span><span title="Provisions" class="${(S.cargo.prov||0)<1+S.guards?'dn':''}">🍞 ${S.cargo.prov||0}</span>${S.guards?`<span title="Guards">🛡 ${S.guards}</span>`:''}</div>`}
function rLog(t,k){const el=$('#rlog'),T=S.trip,p=document.createElement('p');p.className='l-'+(k||'amb');p.innerHTML=`<small>${T?`Day ${T.i+1} · `:''}${hhmm(RS.hour%24)}</small>${esc(t)}`;el.appendChild(p);while(el.children.length>80)el.firstChild.remove();el.scrollTop=el.scrollHeight}
function rSpeedBar(){const cur=spd();$('#ract').innerHTML=`<div class="spd" role="group" aria-label="Speed"><button id="rPause" aria-pressed="${RD.paused}">${RD.paused?'▶ Go':'⏸ Stop'}</button>${SPEEDS.map(x=>`<button data-sp="${x[0]}" aria-pressed="${!RD.paused&&x[0]===cur[0]}"><i style="--h:${x[0]===1?1:x[0]===4?2:3}"></i>${x[1]}</button>`).join('')}</div>`;
  $('#rPause').onclick=()=>{RD.paused=!RD.paused;sfx('tap');RS.want=RD.paused?0:spd()[3]*RS.s;rSpeedBar()};
  $$('[data-sp]').forEach(b=>b.onclick=()=>{META.speed=+b.dataset.sp;RD.paused=false;sfx('click');if(RS.mode==='travel'&&!RD.busy)RS.want=spd()[3]*RS.s;rSpeedBar();save()})}
function rChoices(e){return new Promise(res=>{const o=e.opts;$('#ract').innerHTML=`<div class="rq"><b>${esc(e.title)}</b><p>${esc(e.text)}</p><div class="ropts">${o.map(x=>`<button data-o="${x.id}"><b>${esc(x.label)}</b>${x.note?`<small>${esc(x.note)}</small>`:''}</button>`).join('')}</div></div>`;
  $$('[data-o]').forEach(b=>b.onclick=()=>{sfx('tap');res(b.dataset.o)})})}
/* ---------- encounters on screen ---------- */
async function rStop(){RS.want=0;while(RS.vel>3)await rWait(60)}
async function rGo(){if(!RD.paused)RS.want=spd()[3]*RS.s}
async function approach(a,target){a.fixed=1;RS.want=Math.max(RS.want,spd()[3]*RS.s);while(a.x>target+12)await rWait(40);await rStop()}
async function arriveAll(list){for(let i=0;i<120&&list.some(a=>a.to!=null);i++)await rWait(50)}
async function stageEnc(e){const F=frontOf(S.ride);RS.acts=RS.acts.filter(x=>!x.gone||x.x>-30&&x.x<F+40&&!x.fixed);const n=e.k==='bandits'?foeCount(e.str):e.k==='wolves'?clampN(Math.round(e.str/5),2,7):0;const cast=[];if(e.k!=='storm'&&!n)RS.camT=Math.max(0,F+44-(RS.W*.58-X0b())/RS.s);
  switch(e.k){
  case'bandits':await rStop();for(let i=0;i<n;i++)cast.push(actAdd({id:'f'+i,k:'bandit',L:banditLook(i+(S.day%5)),w:['knife','axe','sword','club','spear'][(i+(S.day%5))%5],x:F+96+i*16,to:F+44+i*Math.min(15,46/Math.max(1,n-1)),y:(i%2?-4:3),face:-1}));sfx('buzzer');await arriveAll(cast);break;
  case'wolves':await rStop();for(let i=0;i<n;i++)cast.push(actAdd({id:'f'+i,k:'wolf',c:['#6a6a6a','#7a7064','#5a5a5e'][i%3],x:F+90+i*14,to:F+46+i*Math.min(14,46/Math.max(1,n-1)),y:(i%2?-5:4),face:-1}));sfx('buzzer');await arriveAll(cast);break;
  case'storm':RS.rain=1.2;sfx('reveal');break;
  case'traveller':await rStop();cast.push(actAdd({k:'pilgrim',L:{skin:'#d09a72',hair:'#c8c8c8',beard:'#c8c8c8',robe:'#c8b890',tunic:'#c8b890',arms:'#c8b890',skirt:'#c8b890',skirtLen:14,beardLen:4,legs:'#8a7a5a',boots:'#4a3a2a',belt:'#6a4a2a',helm:'hood',hood:'#a89870'},x:F+80,to:F+24,face:-1}));await arriveAll(cast);break;
  case'peddler':await rStop();cast.push(actAdd({k:'peddler',L:{skin:'#e6b58e',hair:'#4a3220',tunic:'#6a8a4a',arms:'#6a8a4a',legs:'#5a4a3a',boots:'#3b2c20',belt:'#4a3220',skirt:'#e8dcc0',skirtLen:7,helm:'wide',hood:'#6a4a2a'},x:F+110,to:F+56,face:-1}));await arriveAll(cast);break;
  case'patrol':await rStop();for(let i=0;i<2;i++)cast.push(actAdd({id:'p'+i,k:'rider',L:Object.assign(guardLook(true,i),{cape:'#2a4f9a',capeLen:12,skirt:null}),x:F+90+i*34,to:F+32+i*30,face:-1}));await arriveAll(cast);break;
  case'merchant':case'caravan':await rStop();cast.push(actAdd({k:'merchant',L:{skin:'#d09a72',hair:'#2a1a10',tunic:'#6a3a6a',arms:'#6a3a6a',legs:'#4a3a2a',boots:'#2a2018',belt:'#e0b04a',skirt:'#4a2a4a',skirtLen:6,helm:'wide',hood:'#6a4a2a',beard:'#2a1a10'},x:F+190,to:F+78,face:-1}));RS.camT=Math.max(0,(F+52)-(RS.W*.5-X0b())/RS.s);await arriveAll(cast);break;
  case'toll':{const gt=actAdd({k:'toll',x:110,fixed:1,mode:'idle',face:1});const kp=actAdd({k:'keeper',L:guardLook(false,2),x:100,fixed:1,mode:'idle',face:-1});cast.push(gt,kp);await approach(gt,F+56);break}
  case'crates':case'shrine':case'herbs':{const p=actAdd({k:e.k,x:110,fixed:1,mode:'idle',face:1,y:e.k==='shrine'?-6:4});cast.push(p);await approach(p,F+(e.k==='shrine'?26:46));break}
  case'ruins':{const p=actAdd({k:'ruins',x:130,fixed:1,mode:'idle',face:1});cast.push(p);await approach(p,F+50);break}
  case'ford':{const p=actAdd({k:'ford',x:120,fixed:1,mode:'idle'});cast.push(p);const kp=actAdd({k:'keeper',L:{skin:'#b57a52',hair:'#9a9a9a',tunic:'#4a5a6a',arms:'#4a5a6a',legs:'#3a3028',boots:'#2a2018',belt:'#2a1a10',helm:'wide',hood:'#4a4438',beard:'#9a9a9a'},x:150,fixed:1,mode:'idle',face:-1});cast.push(kp);await approach(p,F+46);break}
  default:await rStop()}
  return cast}
async function exitCast(cast,how){if(!RS.battle)RS.camT=0;if(how==='stay')return;for(const a of cast){if(a.down)continue;
  if(how==='leave'){if(a.k==='bandit'||a.k==='wolf'){a.to=260;a.gone=1;a.run=1}else if(a.k==='merchant'||a.k==='pilgrim'||a.k==='peddler'||a.k==='rider'){a.fixed=1;a.mode='walk';a.to=-200;a.gone=1}else{a.fixed=1;a.gone=1}}
  else if(how==='behind'){a.fixed=1;a.gone=1;if(a.k!=='bandit'&&a.k!=='wolf')a.mode='idle'}}
  const tg=cast.find(a=>a.k==='toll');if(tg)tg.open=1}
/* ---------- a blow-by-blow fight ---------- */
async function runBattle(B){RS.battle=B;const hs=RS.hero||(RS.hero={mode:'idle',t:0});hs.mode='idle';hs.t=0;hs.bx=16;
  const F=frontOf(S.ride);hs.bx=F+16;RS.party.forEach((gd,i)=>{gd.x=F+4-Math.floor(i/2)*11;gd.y=i%2?-5:3;gd.mode='idle';gd.t=0});RS.camT=Math.max(0,(F+34)-(RS.W*.5-X0b())/RS.s);
  const foeA=id=>actBy('f'+id),ourA=id=>id==='you'?hs:RS.party.find(x=>x.id===id);const ux=a=>a===hs?hs.bx:a.x;
  rLog(B.wolves?'The wolves close in.':'Steel is drawn.','bad');let how=null;
  const ctl=document.createElement('div');ctl.className='rq';ctl.innerHTML=`<b>${B.wolves?'Wolves!':'Battle!'}</b><p id="bInfo"></p><div class="ropts two"><button data-b="flee"><b>Flee</b><small>Break and run for it</small></button>${B.wolves?'':'<button data-b="surrender"><b>Surrender</b><small>Throw down your weapon</small></button>'}</div>`;
  $('#ract').innerHTML='';$('#ract').appendChild(ctl);let req=null;$$('[data-b]',ctl).forEach(b=>b.onclick=()=>{req=b.dataset.b;sfx('tap');$$('[data-b]',ctl).forEach(x=>x.disabled=true)});
  const info=()=>{const f=B.foes.filter(x=>!x.down).length,o=B.ours.filter(x=>!x.down&&!x.you).length;$('#bInfo').textContent=`${f} ${B.wolves?'wolves':'foes'} standing · you ${Math.max(0,Math.round(S.hp))} health${S.guards?` · ${o} guard${o===1?'':'s'} fighting`:''}`};
  while(!B.over){info();await rHold();const step=spd()[2]/6;
    if(req){if(req==='flee'){if(battleFlee(S,B)){how='fled';break}rLog('You try to break away, but they cut you off.','bad');req=null;$$('[data-b]',ctl).forEach(x=>x.disabled=false)}else{how='surrender';break}}
    const r=battleRound(S,B);
    for(const ev of r.ev){if(ev.k==='down'){const a=ev.side?foeA(ev.id):ourA(ev.id);if(a){a.mode='down';a.t=0;a.down=1;sfx('boom')}continue}
      const at=ev.foe?foeA(ev.a):ourA(ev.a),tg=ev.foe?ourA(ev.t):foeA(ev.t);if(!at||!tg)continue;at.mode='atk';at.t=0;sfx('swish');await rWait(step*1.1);
      if(ev.hit){if(tg.mode!=='down'){tg.mode='hit';tg.t=0;tg.flash=.25}sfx('hit');roadFx(`−${ev.d}`,ev.foe?'#ff9a7a':'#fff3b0',ux(tg)+(ev.foe?0:0),-36)}else{roadFx('miss','#e8e0d0',ux(tg),-36)}
      rStatus();await rWait(step*1.3);if(at.mode==='atk'){at.mode='idle';at.t=0}if(tg.mode==='hit'){tg.mode='idle';tg.t=0}}
    for(const l of r.lines)rLog(l,/falls/.test(l)?'bad':'good');info();await rWait(step*2)}
  how=how||B.over;const res=battleEnd(S,B,how);
  if(how==='won'){sfx('fanfare');for(const f of B.foes)if(!f.down){const a=foeA(f.id);if(a){a.to=260;a.gone=1;a.run=1}}}
  else if(how==='fled'){sfx('swish')}else if(how==='surrender'){sfx('tick');for(const f of B.foes){const a=foeA(f.id);if(a&&!a.down){a.to=260;a.gone=1;a.run=1}}}else sfx('lose');
  hs.mode='idle';RS.battle=null;RS.camT=0;RS.party=RS.party.filter((gd)=>{const o=B.ours.find(x=>x.id===gd.id);return o&&!o.down});RS.party.forEach((gd,i)=>{gd.x=guardX(i,S.ride);gd.y=0;gd.mode='walk';gd.id='g'+i});
  for(const f of B.foes){const a=foeA(f.id);if(a&&!a.run){a.fixed=1;a.gone=1}}
  return res}
/* ---------- the trip ---------- */
async function rHour(){const T=S.trip,ms=spd()[2],t0=performance.now();RS.want=RD.paused?0:spd()[3]*RS.s;
  while(true){await rHold();const k=(performance.now()-t0)/ms;RS.frac=Math.min(.999,k);if(k>=1)break;await rWait(Math.min(60,ms/4))}RS.frac=0}
async function rNight(){RS.mode='camp';RS.want=0;RS.rain=0;rLog(pickOne(CAMP_LINES[RS.terr]||CAMP_LINES.road),'night');const ms=spd()[2]*1.6,t0=performance.now(),h0=RS.hour;
  while(true){await rHold();const k=(performance.now()-t0)/ms;if(k>=1)break;RS.hour=h0+k*12;await rWait(40)}RS.hour=DAY_START}
async function handleEnc(e,night){RD.busy=1;const cast=await stageEnc(e);rLog(e.text.replace(' What is your action?',''),'enc');sfx(e.k==='bandits'||e.k==='wolves'?'buzzer':'reveal');
  const id=await rChoices(e);let r=resolve(S,e,id),how='leave';
  if(r.battle){rSpeedBar();const b=await runBattle(r.battle);for(const l of r.lines)rLog(l,'bad');r={lines:b.lines,dead:b.dead};how='behind'}
  else if(e.k==='bandits'&&(id==='slip'||id==='flee'))how='behind';
  else if(e.k==='patrol'&&id==='ride'){for(const c of cast){c.escort=1;c.face=1;c.to=null}cast[0].x=F+14;if(cast[1])cast[1].x=F+40;how='stay'}
  for(const l of r.lines)rLog(l,/lost|lose|beaten|bait|swept|worse|−\d+ health|confiscat|take|ruin/i.test(l)?'bad':'good');rStatus();exitCast(cast,how);
  if(r.enc){const r2=await handleEnc(r.enc,night);RD.busy=0;return r2}
  RD.busy=0;rSpeedBar();await rWait(spd()[2]*.6);return r}
async function travel(to){UI.panX=null;const e=startTrip(S,to);if(e){sfx('error');toast(e);return}UI.travel=true;document.body.classList.add('travelling','onroad');closeModal();
  $('#road').hidden=false;$('#rlog').innerHTML='';RD.paused=false;roadReset(S);RS.hero={mode:'walk',t:0};RS.hour=DAY_START;rSize();if(!RD.raf){RD.last=0;RD.raf=requestAnimationFrame(rLoop)}
  rSpeedBar();rStatus();sfx('tap');const r=ROADMAP[S.trip.r];rLog(`You set out from ${TOWNS[S.trip.from].n} for ${TOWNS[S.trip.to].n}: ${S.trip.km} km of ${TERR[r.terr].n.toLowerCase()}.`,'dawn');
  let end=null;
  while(S.trip){if(S.trip.clock>=DAY_END){await rNight()}else await rHour();
    const res=tripHour(S);RS.hour=S.trip?S.trip.clock:RS.hour;
    for(const l of res.lines)if(!(l.k==='night'&&RS.mode==='camp'&&CAMP_LINES[RS.terr]&&CAMP_LINES[RS.terr].includes(l.t)))rLog(l.t,l.k);rStatus();
    if(res.phase==='end'||res.phase==='woke'){end=res.phase;break}
    if(res.enc){const r2=await handleEnc(res.enc,res.phase==='camp');if(r2&&r2.dead){end=r2.dead;break}if(res.phase==='camp'){const r3=endNight(S,[]);for(const l of r3.lines)rLog(l.t,l.k);if(r3.phase==='end'||r3.phase==='woke'){end=r3.phase;break}}}
    if(res.phase==='dawn'||res.phase==='camp'){RS.mode='travel';RS.hour=DAY_START;RS.rain=0}
    if(res.phase==='arrive'){await rStop();sfx('place');await rWait(spd()[2]*.8);break}
    checkAch();save()}
  // leave the road
  await rWait(300);$('#road').hidden=true;document.body.classList.remove('travelling','onroad');UI.travel=false;RS.acts=[];
  if(end==='end'||S.ending){save();return render()}
  if(end==='woke'){sfx('lose');UI.sel=null;render();return}
  const lines=arrive(S);UI.sel=null;UI.panX=null;const T=TOWNS[S.at];
  if(!lines.length){toast(`You arrive in ${T.n}.`)}else{modal(`<div class="scn"><img src="${townScene(S.at)}" alt=""><h2>${esc(T.n)}</h2></div><p class="mut">${dateStr(S.day)}</p><div class="res">${lines.map(l=>`<p>${esc(l)}</p>`).join('')}</div><button class="big" data-x>To the market</button>`);$('#ov [data-x]').onclick=()=>{closeModal();setTab('market')};sfx('coin')}
  if(heroOf(S).pts)toast(`You have ${heroOf(S).pts} skill point${heroOf(S).pts>1?'s':''} to spend in your journal.`);
  UI.tab='market';if(window.innerWidth<900)UI.mtab='market';render()}
/* ---------- the hero ---------- */
function heroCard(){const H=heroOf(S);return`<h3>${esc(H.name)}</h3><div class="hsk">${SKILLS.map(([k,n,d])=>`<div class="hr"><span><b>${n}</b><small>${d}</small></span><span class="box">${[...Array(SKMAX)].map((_,i)=>`<i class="${i<H.sk[k]?'on':''}"></i>`).join('')}</span>${H.pts&&H.sk[k]<SKMAX?`<button data-sk="${k}" aria-label="Raise ${n}">+</button>`:''}</div>`).join('')}</div>
  <p class="mut small">${H.pts?`<b class="up">${H.pts} point${H.pts>1?'s':''} to spend.</b> `:''}${H.got>=16?'You have learned all the road can teach.':`Next point in ${xpNeed(S)-H.xp} more days and deeds on the road.`}</p>`}
function bindHero(p){$$('[data-sk]',p).forEach(b=>b.onclick=()=>{if(spendPt(S,b.dataset.sk)){sfx('good');save();renderPanel()}})}
const _journal0=journalTab;journalTab=function(p){_journal0(p);const h=document.createElement('div');h.className='herobox';h.innerHTML=heroCard();p.insertBefore(h,p.children[1]);bindHero(h)};
/* character creation */
function createHero(diff){return new Promise(done=>{const pts0={easy:8,normal:6,hard:5}[diff]||6;const st={name:'',look:{skin:LOOKS.skin[1],hair:LOOKS.hair[1],coat:0,hat:1,beard:0},sk:{trade:0,travel:0,def:0,atk:0}};
  const rnd1=()=>{st.look={skin:pickOne(LOOKS.skin),hair:pickOne(LOOKS.hair),coat:ri(0,LOOKS.coat.length-1),hat:ri(0,LOOKS.hat.length-1),beard:rnd()<.4?1:0}};
  const left=()=>pts0-Object.values(st.sk).reduce((a,b)=>a+b,0);
  const T=$('#title');T.innerHTML=`<div class="tbg dim"><canvas id="tmap"></canvas></div><div class="tin"><div class="tcard cre"><h2>Your traveller</h2><div class="crg"><div class="crl"><input id="cName" maxlength="16" placeholder="Name" autocomplete="off"><canvas id="cPrev"></canvas>
   <div class="carr">${[['coat','Coat'],['hat','Head']].map(([k,n])=>`<div><button data-a="${k}" data-d="-1" aria-label="Previous ${n}">◀</button><span><b>${n}</b><small id="cv_${k}"></small></span><button data-a="${k}" data-d="1" aria-label="Next ${n}">▶</button></div>`).join('')}
   <div class="sw">${LOOKS.skin.map(c=>`<button data-skin="${c}" style="background:${c}" aria-label="Skin tone"></button>`).join('')}</div><div class="sw">${LOOKS.hair.map(c=>`<button data-hair="${c}" style="background:${c}" aria-label="Hair colour"></button>`).join('')}</div></div>
   <div class="two"><button class="alt" id="cBeard">Beard</button><button class="alt" id="cRand">Randomise</button></div></div>
   <div class="crr"><p class="pleft"><b id="cLeft"></b> points remaining</p>${SKILLS.map(([k,n,d])=>`<div class="hr"><span><b>${n}</b><small>${d}</small></span><span class="box" id="cb_${k}"></span><span class="pm"><button data-m="${k}" aria-label="Lower ${n}">−</button><button data-p="${k}" aria-label="Raise ${n}">+</button></span></div>`).join('')}
   <p class="mut small">The road teaches as you go: you earn more points by travelling and surviving it.</p></div></div><button class="big" id="cGo">Begin journey</button></div></div>`;
  const draw=()=>{$('#cv_coat').textContent=LOOKS.coat[st.look.coat][0];$('#cv_hat').textContent=LOOKS.hat[st.look.hat][0];$('#cLeft').textContent=left();
    for(const[k]of SKILLS){$('#cb_'+k).innerHTML=[...Array(SKMAX)].map((_,i)=>`<i class="${i<st.sk[k]?'on':''}"></i>`).join('');$(`[data-m="${k}"]`).disabled=!st.sk[k];$(`[data-p="${k}"]`).disabled=!left()||st.sk[k]>=SKMAX}
    $$('[data-skin]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.skin===st.look.skin));$$('[data-hair]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.hair===st.look.hair));$('#cBeard').setAttribute('aria-pressed',!!st.look.beard);
    };
  // the traveller strolls through the country while you dress them
  const PV={t:0,last:0,L:null};const stroll=now=>{const c=$('#cPrev');if(!c)return;requestAnimationFrame(stroll);const r=c.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);if(!r.width)return;const W=Math.round(r.width),H=Math.round(r.height);if(!PV.L||PV.W!==W){PV.W=W;PV.L=['far','mid','back','near'].map(k=>paintLayer(k,'road',false,W,H,d))}if(c.width!==Math.round(W*d)){c.width=Math.round(W*d);c.height=Math.round(H*d)}
    PV.t+=PV.last?Math.min(.05,(now-PV.last)/1000):0;PV.last=now;const g=c.getContext('2d'),s=H/62;g.setTransform(d,0,0,d,0,0);SK.sky(g,W,H*.8,['#5f9cd4','#b4d8ec','#fbeecb']);PV.L.forEach((Q,i)=>{const o=(PV.t*17*s*[.08,.3,.7,1][i]+W*2)%Q.TW;g.drawImage(Q.c,-o,0,Q.TW,H);g.drawImage(Q.c,Q.TW-o,0,Q.TW,H)});
    g.fillStyle='rgba(30,20,10,.28)';g.beginPath();g.ellipse(W/2,H*.865,11*s,2.4*s,0,0,TAU);g.fill();g.setTransform(d*s,0,0,d*s,d*W/2,d*H*.86);RS.d=d;person(g,{L:heroLook({hero:{name:'',look:st.look,sk:st.sk}}),mode:'walk',p:PV.t*.95,w:'staff',pack:2})};requestAnimationFrame(stroll);
  $$('[data-a]').forEach(b=>b.onclick=()=>{const k=b.dataset.a,n=LOOKS[k].length;st.look[k]=(st.look[k]+ +b.dataset.d+n)%n;sfx('tap');draw()});
  $$('[data-skin]').forEach(b=>b.onclick=()=>{st.look.skin=b.dataset.skin;sfx('tap');draw()});$$('[data-hair]').forEach(b=>b.onclick=()=>{st.look.hair=b.dataset.hair;sfx('tap');draw()});
  $('#cBeard').onclick=()=>{st.look.beard=st.look.beard?0:1;sfx('tap');draw()};$('#cRand').onclick=()=>{rnd1();sfx('dice');draw()};
  $$('[data-p]').forEach(b=>b.onclick=()=>{if(left()>0&&st.sk[b.dataset.p]<SKMAX){st.sk[b.dataset.p]++;sfx('click');draw()}});$$('[data-m]').forEach(b=>b.onclick=()=>{if(st.sk[b.dataset.m]>0){st.sk[b.dataset.m]--;sfx('click');draw()}});
  $('#cGo').onclick=()=>{if(left()>0&&!$('#cGo').dataset.ok){$('#cGo').dataset.ok=1;toast(`You still have ${left()} point${left()>1?'s':''} to place. Tap again to keep them for later.`);return}
    sfx('fanfare');const H=newHero({name:($('#cName').value||'').trim()||pickOne(['Wren','Tamsin','Edric','Mabel','Osric','Hollis','Bryony','Corin']),look:st.look,sk:st.sk});H.pts=left();done(H)};
  requestAnimationFrame(()=>{titleScene();draw()})})}

/* ---------- the title: a caravan on the evening road ---------- */
const titleParty=()=>({ride:'wagon',guards:2,vets:1,day:40,trip:null,cargo:{cloth:24,wine:24,spices:12},hero:newHero({look:{skin:LOOKS.skin[1],hair:LOOKS.hair[2],coat:0,hat:3,beard:0}})});
function titleSetup(W,H,d,s,hour){const T=titleParty();Object.assign(RS,{terr:'road',winter:false,acts:[],fx:[],dust:[],mode:'travel',rain:0,snow:0,lkey:'',ride:'wagon',battle:null,cam:0,camT:0,hero:{mode:'walk',t:0},W,H,d,s,hour,frac:0,party:[]});for(let i=0;i<2;i++)RS.party.push({id:'g'+i,vet:i<1,L:guardLook(i<1,i),x:guardX(i,'wagon'),mode:'walk',t:0});return T}
let titleRaf=0;function titleScene(){cancelAnimationFrame(titleRaf);let T=null,last=0,w=0,h=0;const still=matchMedia('(prefers-reduced-motion: reduce)').matches;const f=now=>{const c=$('#tmap');if(!c||$('#title').hidden||!$('#road').hidden)return;titleRaf=requestAnimationFrame(f);if(c.style.visibility==='hidden')return;const r=c.parentElement.getBoundingClientRect();if(!r.width)return;
  if(!T||w!==r.width||h!==r.height){w=r.width;h=r.height;const d=Math.min(w*h>900000?1.25:2,devicePixelRatio||1);c.style.width=w+'px';c.style.height=h+'px';c.width=w*d;c.height=h*d;T=titleSetup(w,h,d,Math.max(1.5,Math.min(h*.0062,w>999?w/262:w/190)),17.6);RS.wx=900;last=0}
  const dt=last?Math.min(.05,(now-last)/1000):.016;if(still&&last)return;last=now;RS.want=still?0:13*RS.s;roadFrame(c.getContext('2d'),T,dt)};titleRaf=requestAnimationFrame(f)}
