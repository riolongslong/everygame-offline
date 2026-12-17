/* ===================== BANNER WAR: the battle screen ===================== */
const BV={dpr:Math.min(2,window.devicePixelRatio||1),B:null,mode:null,sel:null,tgt:null,hover:-1,paused:false,raf:0,last:0,W:0,H:0,bg:null,CI:[null,null],acc:0,hud:0,snd:{},coachT:0,stats:null};
const MINE=0;
function startBattle(cfg,mode){const B=newBattle(cfg);BV.B=B;BV.mode=mode;BV.shown=false;BV.out=[];BV.sel=null;BV.tgt=null;BV.hover=-1;BV.paused=false;BV.snd={};BV.coach=SV.seen.tut?0:1;BV.braces=0;BV.peak=0;
  PARTS.length=0;document.body.classList.add('inb');$('#home').hidden=true;$('#battle').hidden=false;closeSheet();
  const F=FAC[cfg.me.fac],E=FAC[cfg.foe.fac];$('#bnm0').textContent=F.short||F.n;$('#bnm1').textContent=E.short||E.n;
  buildDock();resizeBattle(true);warm2(B);BV.last=performance.now();cancelAnimationFrame(BV.raf);BV.raf=requestAnimationFrame(loop);
  try{RG.setMusic&&RG.setMusic(true)}catch(e){}
  sfx('fanfare');banner(mode.kind==='surv'?'Survival':OBJN[B.obj.k],objLine(B),1800);if(BV.coach)setCoach('Tap a unit card, then tap a lane to send it in')}
function leaveBattle(){cancelAnimationFrame(BV.raf);BV.B=null;document.body.classList.remove('inb');$('#battle').hidden=true;$('#home').hidden=false;render()}
function setCoach(t){const c=$('#coach');if(!t){c.hidden=true;return}c.textContent=t;c.hidden=false;BV.coachT=7}
/* ---------- the dock: gold, abilities, power, unit cards ---------- */
function buildDock(){const B=BV.B,S=B.s[MINE],f=S.fac;
  $('#cards').innerHTML=S.roster.map((t,i)=>`<button class="card" data-t="${t}" aria-label="${unitName(f,t)}, ${S.ust[t].cost} gold">${i<9?`<kbd>${i+1}</kbd>`:''}<i data-pt="${f}:${t}:48"></i><b>${S.ust[t].cost}</b><small>${unitName(f,t)}</small><span class="cdm"></span><span class="inf" data-i="${t}" role="button" aria-label="About">i</span></button>`).join('');
  fillPortraits($('#cards'));
  $$('#cards .card').forEach(c=>c.onclick=e=>{if(e.target.dataset.i){e.stopPropagation();unitInfo(f,e.target.dataset.i,true);return}selCard(c.dataset.t)});
  const P=S.F.power;$('#abil').innerHTML=S.abil.map((a,i)=>`<button class="ab" data-a="${a}" title="${ABIL[a].d}"><i>${ABIL[a].ic}</i><span>${ABIL[a].n}<small>${ABIL[a].cost?ABIL[a].cost+'g':'free'} · ${AB_KEYS[i]}</small></span><span class="cdm"></span></button>`).join('')+
    `<button class="ab pow" data-p="1" title="${P.d}"><i>✦</i><span>${P.n}<small>power · R</small></span><span class="cdm"></span></button>`;
  $$('#abil .ab').forEach(b=>b.onclick=()=>b.dataset.p?usePow():useAb(b.dataset.a));
  $$('.lc').forEach(b=>b.remove());const bf=$('.bf');for(let l=0;l<NL;l++){const b=document.createElement('button');b.className='lc';b.dataset.l=l;b.onclick=e=>{e.stopPropagation();cycleStance(l)};bf.appendChild(b)}}
function selCard(t){const B=BV.B;BV.tgt=null;if(BV.sel===t){BV.sel=null}else{BV.sel=t;sfx('tap');const S=B.s[MINE];if(BV.coach===1){BV.coach=2;setCoach('Now tap a lane. Watch the gold bar.')}}updHud(true)}
function useAb(a){const B=BV.B,S=B.s[MINE],A=ABIL[a];if(B.over)return;if((S.acd[a]||0)>0){sfx('error');toast(`${A.n} is recharging`);return}if(S.gold<A.cost){sfx('error');toast(`${A.n} needs ${A.cost} gold`);return}
  if(a==='repair'||a==='scouts'){const r=useAbil(B,MINE,a,0);if(r){sfx('error');toast(r==='full'?'Your walls are whole':String(r))}else sfx('reveal');return}
  BV.sel=null;BV.tgt=BV.tgt&&BV.tgt.a===a?null:{a};sfx('tap');if(BV.tgt)setCoach(`${A.n}: tap a lane`);else setCoach('');updHud(true)}
function usePow(){const B=BV.B,S=B.s[MINE],P=S.F.power;if(B.over)return;if(S.pcd>0){sfx('error');toast(`${P.n} returns in ${Math.ceil(S.pcd)}s`);return}
  if(P.id==='horn'){usePower(B,MINE,0);sfx('reveal');return}BV.sel=null;BV.tgt=BV.tgt&&BV.tgt.p?null:{p:1};sfx('tap');setCoach(BV.tgt?`${P.n}: tap a lane`:'');updHud(true)}
function cycleStance(l){const S=BV.B.s[MINE],o=['adv','hold','charge'],n=o[(o.indexOf(S.stance[l])+1)%3];S.stance[l]=n;sfx('click');toast(`Lane ${l+1}: ${({adv:'advance',hold:'hold the line',charge:'charge!'})[n]}`);updHud(true)}
function laneAct(l){const B=BV.B;if(!B||B.over||l<0)return;
  if(BV.tgt){const r=BV.tgt.p?usePower(B,MINE,l):useAbil(B,MINE,BV.tgt.a,l);if(r){sfx('error');toast(r==='river'?'Nobody can fight in the river':r==='gold'?'Not enough gold':String(r))}else{sfx('reveal');BV.tgt=null;setCoach('')}updHud(true);return}
  if(!BV.sel){const t=B.lanes[l].terr;toast(`${TICON[t]} ${TERRN[t]}: ${TERRD[t]}`);return}
  const r=deploy(B,MINE,BV.sel,l);if(r){sfx('error');const m={gold:`Need ${B.s[MINE].ust[BV.sel].cost} gold`,cool:'Still mustering',river:'Nobody can cross the river',full:'The field is full',over:''};if(m[r])toast(m[r]);return}
  sfx('place');if(BV.coach===2){BV.coach=3;SV.seen.tut=1;saveNow();setCoach('Break a wall segment, then the keep behind it')}}
/* ---------- input ---------- */
function laneAtY(y){for(let l=0;l<NL;l++)if(y>=LAY.ly[l]&&y<LAY.ly[l]+LAY.lhs[l])return l;return y<LAY.sky?-1:NL-1}
function bindBattleInput(){const cv=$('#bcv');
  cv.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect();BV.down={x:e.clientX-r.left,y:e.clientY-r.top}});
  cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();BV.hover=laneAtY(e.clientY-r.top)});
  cv.addEventListener('pointerleave',()=>{if(matchMedia('(hover:hover)').matches)BV.hover=-1});
  cv.addEventListener('pointerup',e=>{const r=cv.getBoundingClientRect(),y=e.clientY-r.top;if(BV.paused||!BV.down)return;BV.hover=laneAtY(y);laneAct(laneAtY(y));BV.down=null});
  $('#pauseB').onclick=()=>pauseMenu();
  addEventListener('keydown',e=>{const B=BV.B;if(!B||$('#battle').hidden||document.querySelector('.ov.open,.ov:not([hidden])')&&!BV.paused)return;const k=e.key;
    if(k==='p'||k==='P'||k==='Escape'){e.preventDefault();pauseMenu();return}if(BV.paused)return;
    if(/^[1-9]$/.test(k)){const t=B.s[MINE].roster[+k-1];if(t)selCard(t)}else if('qwe'.includes(k.toLowerCase())&&k.length===1){const a=B.s[MINE].abil['qwe'.indexOf(k.toLowerCase())];if(a)useAb(a)}
    else if(k==='r'||k==='R')usePow();else if(k==='ArrowUp'){e.preventDefault();BV.hover=Math.max(0,(BV.hover<0?3:BV.hover)-1)}else if(k==='ArrowDown'){e.preventDefault();BV.hover=Math.min(NL-1,(BV.hover<0?2:BV.hover)+1)}
    else if(k===' '||k==='Enter'){e.preventDefault();laneAct(BV.hover<0?2:BV.hover)}})}
function pauseMenu(){if(!BV.B||BV.B.over)return;BV.paused=true;sfx('open');const B=BV.B;
  openOv(`<h2>Paused</h2><p>${OBJN[B.obj.k]}: ${objLine(B)}</p><div class="stgrid"><div><b>${fmtT(B.t)}</b>time</div><div><b>${B.s[0].kills}</b>kills</div><div><b>${B.s[0].lost}</b>fallen</div></div>
  <button class="go" id="pzR">Resume</button><button class="go2" id="pzH">How to play</button><button class="go2" id="pzQ">${BV.mode.kind==='camp'?'Retreat (counts as a defeat)':'Leave battle'}</button>`,()=>{BV.paused=false;BV.last=performance.now()});
  $('#pzR').onclick=()=>{closeOv();BV.paused=false;BV.last=performance.now()};$('#pzH').onclick=()=>{howTo()};
  $('#pzQ').onclick=()=>{closeOv();BV.paused=false;if(BV.mode.kind==='camp'||BV.mode.kind==='surv'){end(B,'lose','retreat');BV.B.endT=3}else leaveBattle()}}
const fmtT=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
function objLine(B){const O=B.obj;if(O.k==='hold'){const need=B.need||Math.ceil(B.lanes.filter((L,l)=>passable(B,l)).length*.65);return`Hold ${need} lanes · ${Math.floor(B.score[0])}/${O.t} vs ${Math.floor(B.score[1])}`}
  if(O.k==='defend')return`Survive ${fmtT(Math.max(0,O.t-B.t))}`;if(O.k==='boss')return B.bossOut?(B.boss&&!B.boss.dead?`Kill ${B.boss.st.name}`:'Commander slain'):`Commander in ${fmtT(Math.max(0,(O.at||40)-B.t))}`;
  if(O.k==='survival')return`Wave ${B.wave}${O.waves?'/'+O.waves:''} · next ${B.wave>=(O.waves||1e9)?'—':Math.ceil(B.waveT)+'s'}`;return'Destroy their keep'}
/* ---------- sizing ---------- */
function resizeBattle(force){const cv=$('#bcv'),r=cv.parentElement.getBoundingClientRect(),W=Math.round(r.width),H=Math.round(r.height);BV.dpr=Math.min(W*H>420000?1.5:2,window.devicePixelRatio||1);if(!force&&W===BV.W&&H===BV.H)return;BV.W=W;BV.H=H;const d=DPR();cv.width=W*d;cv.height=H*d;
  LAY.W=0;layout(W,H);const B=BV.B;if(!B)return;BV.bg=paintField(TERRK(B),B.lanes);BV.fg=paintFG();BV.CI=[paintCastle2(B.s[0].fac),paintCastle2(B.s[1].fac)];
  for(const k in FR2)delete FR2[k];warm2(B);$$('.lc').forEach(b=>{const l=+b.dataset.l;b.style.top=(LY(l,0)-15)+'px';b.hidden=!passable(B,l)})}
const TERRK=B=>FAC[B.s[1].fac].terr||'meadow';
/* ---------- the loop ---------- */
function loop(now){BV.raf=requestAnimationFrame(loop);const B=BV.B;if(!B)return;let dt=Math.min(.1,(now-BV.last)/1000);BV.last=now;resizeBattle();
  if(!BV.paused){const sp=BV.fast||1;BV.acc+=dt*sp;let n=0;while(BV.acc>=1/30&&n<6*sp){const pre=B.over;step(B,1/30);BV.acc-=1/30;n++;if(!pre&&B.over)onEnd()}if(n>=6*sp)BV.acc=0;stepParts(dt);
    for(const u of B.u){u._mv=u._px!=null&&Math.abs(u.x-u._px)>.01?1:0;u._px=u.x}events(B)}
  draw(B,dt);if((BV.hud+=dt)>.1){BV.hud=0;updHud()}if(BV.coachT>0&&(BV.coachT-=dt)<=0&&BV.coach>=3)setCoach('');
  if(B.over&&B.endT>2.3&&!BV.shown){BV.shown=true;results()}}
function events(B){const ev=B.ev;B.ev=[];const t=B.t;for(const e of ev){
  if(e.k==='kill'&&e.si===1)B.s[0].kc=(B.s[0].kc||0)+1;
  if(e.k==='brace'&&e.si===MINE)BV.braces++;
  if(e.k==='breach'){sfx('boom');setTimeout(()=>sfx('drop'),180);toast(e.si===MINE?'💥 Your wall is breached!':'💥 Their wall is down! Strike the keep.')}
  if(e.k==='boss'){sfx('buzzer');banner(e.n||'The commander rides out',e.si===MINE?'':'Bring spears and bolts',1600)}
  if(e.k==='dock'&&e.si===1)toast('⚠️ A siege tower reached your wall!');
  if(e.k==='power'&&e.si===1){sfx('hit');toast(`Enemy: ${B.s[1].F.power.n}!`)}
  if(e.k==='abil'&&e.si===1&&e.id==='volley')sfx('swish');
  if(e.k==='ctl'&&e.si===MINE)sfx('flag');
  if(e.k==='wave'){sfx('whistle');banner(`Wave ${e.n||B.wave}`,'',1000)}}
  const alive=B.u.filter(u=>!u.dead&&u.si===MINE).length;BV.peak=Math.max(BV.peak,alive)}
/* sound throttling: busy battles must not machine-gun the same clip */
function snd(n,gap){const t=performance.now();if((BV.snd[n]||0)>t)return;BV.snd[n]=t+gap*1000*(.8+Math.random()*.5);sfx(n)}
const _fxSpawn=fxSpawn;fxSpawn=function(f,B,CI){_fxSpawn(f,B,CI);if(!BV.B)return;
  if(f.k==='spark')snd(f.heavy?'hit':'clack',.09);else if(f.k==='block')snd('kick',.14);else if(f.k==='boom')snd('boom',.25);else if(f.k==='collapse'){sfx('boom');snd('drop',.3)}
  else if(f.k==='chip')snd('clack',.2);else if(f.k==='fire'||f.k==='oil')snd('burn',.4);else if(f.k==='raise'||f.k==='repair')snd('reveal',.5)};
function draw(B,dt){const cv=$('#bcv'),g=cv.getContext('2d'),d=DPR(),W=BV.W,H=BV.H;g.setTransform(d,0,0,d,0,0);
  const sh=B.shake>0?B.shake*8:0;if(sh)g.translate((Math.random()-.5)*sh,(Math.random()-.5)*sh);
  g.drawImage(BV.bg,0,0,W,H);
  // river shimmer
  for(let l=0;l<NL;l++)if(B.lanes[l].terr==='river'){g.save();g.globalAlpha=.25;g.strokeStyle='#cfe8ff';g.lineWidth=1;const s=SCL(l);for(let i=0;i<10;i++){const x=XS(150+((i*97+B.t*25)%700),LY(l,0)),y=LY(l,((i*37)%7)/9-.35);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+5*s,y-1.5*s,x+10*s,y);g.stroke()}g.restore()}
  // lane under the finger
  const act=BV.sel||BV.tgt;if(act&&BV.hover>=0){const l=BV.hover,ok=passable(B,l);g.fillStyle=ok?(BV.tgt?'rgba(255,170,60,.13)':'rgba(255,240,180,.12)'):'rgba(255,60,40,.14)';g.fillRect(0,LAY.ly[l],W,LAY.lhs[l]);
    if(ok&&BV.sel){const x=SX(XW[0]+30,l);g.strokeStyle='rgba(255,240,180,.7)';g.setLineDash([4,4]);g.beginPath();g.moveTo(x,LY(l,0));g.lineTo(x+60*SCL(l),LY(l,0));g.stroke();g.setLineDash([])}}
  else if(act){g.fillStyle='rgba(255,240,180,.05)';for(let l=0;l<NL;l++)if(passable(B,l))g.fillRect(0,LAY.ly[l]+2,W,LAY.lhs[l]-4)}
  // lane control flags
  for(let l=0;l<NL;l++){const c=B.lanes[l].ctl;if(c<0||!passable(B,l))continue;const s=SCL(l),x=SX(500,l,-.95),y=LY(l,-.95);g.fillStyle='#4a3018';g.fillRect(x-.8*s,y-22*s,1.6*s,22*s);const S=B.s[c];bannerCloth(g,x,y-22*s,9*s,S.ban||S.F.col,S.F.col2,B.t*1.5+l,s*.7)}
  drawCastle(g,B.s[0],0,B,BV.CI[0]);drawCastle(g,B.s[1],1,B,BV.CI[1]);
  const us=B.u.slice().sort((a,b)=>(a.dead?0:1)-(b.dead?0:1)||(a.onWall?1:0)-(b.onWall?1:0)||LY(a.lane,a.y)-LY(b.lane,b.y));for(const u of us)drawUnit(g,u,B,MINE);
  for(const p of B.shots){if(!p._s&&p.t>=0){p._s=1;if(p.k==='stone')snd('boom',.6);else snd(p.k==='spear'?'bounce':'swish',.07)}drawShot(g,p,B,BV.CI)}
  drawParts(g);drawFx(g,B,BV.CI);try{ambient(g,TERRK(B),dt,B.t)}catch(e){}
  if(BV.fg)g.drawImage(BV.fg,0,0,W,H);
  if(B.flash){g.fillStyle=`rgba(${B.flash.c},${B.flash.t*.35})`;g.fillRect(0,0,W,H)}
  if(B.over){const k=Math.min(1,B.endT/1.5);g.fillStyle=`rgba(10,6,2,${k*.35})`;g.fillRect(0,0,W,H)}}
/* ---------- HUD numbers ---------- */
function updHud(force){const B=BV.B;if(!B)return;const S=B.s[MINE],E=B.s[1];
  const held=B.lanes.filter(L=>L.ctl===MINE).length,esc=B.t<150?1:B.t<300?1.25:1.55;$('#gold').textContent=Math.floor(S.gold);$('#goldbar').style.width=(S.gold/S.cap*100)+'%';$('#inc').textContent=`+${(S.inc*esc+held*.55).toFixed(1)}/s · ${held} lane${held===1?'':'s'}`;
  for(const[si,el]of[[0,'#w0'],[1,'#w1']]){const X=B.s[si];$(el).innerHTML=X.segs.map(s=>`<i class="${s.dead?'dead':''}"><b style="width:${s.hp/s.max*100}%"></b></i>`).join('')+`<i class="k"><b style="width:${X.keep.hp/X.keep.max*100}%"></b></i>`}
  $('#bobj').innerHTML=`<b>${OBJN[B.obj.k]}</b>${esc2(objLine(B))}`;
  $$('#cards .card').forEach(c=>{const t=c.dataset.t,st=S.ust[t],cd=S.cool[t]||0;c.classList.toggle('sel',BV.sel===t);c.classList.toggle('poor',S.gold<st.cost);c.querySelector('.cdm').style.height=(cd>0?cd/st.train*100:0)+'%'});
  $$('#abil .ab').forEach(b=>{if(b.dataset.p){const P=S.F.power;b.querySelector('.cdm').style.width=(S.pcd>0?S.pcd/P.cd*100:0)+'%';b.classList.toggle('ready',S.pcd<=0);b.classList.toggle('on',!!(BV.tgt&&BV.tgt.p));return}
    const a=b.dataset.a,A=ABIL[a],cd=S.acd[a]||0;b.querySelector('.cdm').style.width=(cd>0?cd/A.cd*100:0)+'%';b.classList.toggle('poor',S.gold<A.cost);b.classList.toggle('on',!!(BV.tgt&&BV.tgt.a===a))});
  $$('.lc').forEach(b=>{const st=S.stance[+b.dataset.l];b.className='lc '+st;b.textContent=({adv:'➜',hold:'⛨',charge:'»'})[st];b.title=({adv:'Advance',hold:'Hold the line',charge:'Charge'})[st]})}
const esc2=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]);
/* ---------- unit card info ---------- */
function unitInfo(f,t,inBattle){const st=BV.B&&inBattle?BV.B.s[MINE].ust[t]:unitStats({fac:f,F:FAC[f],tech:SV.camp&&SV.camp.fac===f?SV.camp.tech:{},i:0},t),U=UT[t];if(inBattle&&BV.B&&!BV.B.over)BV.paused=true;
  const o=openOv(`<div class="uc" style="border:0;background:none;padding:0"><div class="pt"><i data-pt="${f}:${t}:84"></i></div><div><b>${unitName(f,t)}</b><em>🪙 ${st.cost}</em><p>${U.d}</p></div></div>
   <div class="stgrid"><div><b>${Math.round(st.hp)}</b>health</div><div><b>${Math.round(st.dmg*(st.shots||1))}</b>damage</div><div><b>${(1/U.rate).toFixed(1)}s</b>per strike</div><div><b>${Math.round(st.range)}</b>range</div><div><b>${Math.round(st.spd)}</b>speed</div><div><b>${Math.round(st.arm*100)}%</b>armour</div></div>
   <p><span style="color:var(--good)">▲ Strong against:</span> ${U.good}<br><span style="color:var(--bad)">▼ Weak against:</span> ${U.bad}</p><p style="color:var(--muted);font-size:12.5px">Musters in ${st.train.toFixed(1)}s.</p><button class="go" id="uiX">Back</button>`,()=>{if(BV.B)BV.paused=false;BV.last=performance.now()});
  fillPortraits(o);$('#uiX').onclick=()=>{closeOv();if(BV.B){BV.paused=false;BV.last=performance.now()}}}
