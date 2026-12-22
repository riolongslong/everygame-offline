/* =================== POSSESSIONS =================== */
let S=null,raf=0;const keys=new Set();
const GRAV=32,DRILL_SPOTS=[[-21.3,5],[-11,17],[0,29],[11,17],[21.3,5]];
function person(x,y,o){return Object.assign({x,y,z:0,vx:0,vy:0,spd:0,ph:Math.random()*6,skin:pick(SKINS),hair:pick(HAIRS),num:ri(0,45),tx:x,ty:y},o)}
const near=(a,b)=>hyp(a.x-b.x,a.y-b.y),toHoop=p=>hyp(p.x-HOOP.x,p.y-HOOP.y);
function hexRGB(h){const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]}
const clash=(a,b)=>{const p=hexRGB(a),q=hexRGB(b);return hyp(p[0]-q[0],p[1]-q[1],p[2]-q[2])<130};
const light=h=>{const [r,g,b]=hexRGB(h);return r*.3+g*.59+b*.11>170};
function stopLoop(){cancelAnimationFrame(raf);raf=0}
function setTip(t,ms){const e=$('#tip');if(!e)return;e.textContent=t||'';clearTimeout(setTip.t);if(t&&ms)setTip.t=setTimeout(()=>{if(e.textContent===t)e.textContent=''},ms)}
function call(t,cls){const st=$('#stage');if(!st)return;$$('.call',st).forEach(c=>c.remove());const d=document.createElement('div');d.className='call'+(cls?' '+cls:'');d.textContent=t;st.appendChild(d);setTimeout(()=>d.remove(),1400)}
function pop(txt,col){S.pops.push({t:S.t,txt,col:col||'#fff'})}
const myDef=()=>S.defs.find(d=>d.man===S.me);
const nearestDef=(p)=>{let best=null,bd=99;for(const d of S.defs){const dd=near(d,p);if(dd<bd){bd=dd;best=d}}return{d:best,dist:bd}};
/* opts: {mode:'game'|'shoot'|'handle', title, sit, home, us, them, oppStr, hints} */
/* a rostered player always looks the same */
const lineLook=l=>{if(!l)return{};let h=0;for(const c of l.n)h=(h*31+c.charCodeAt(0))>>>0;return{pos:l.pos,nm:l.n.split(' ').slice(-1)[0],skin:SKINS[[2,3,4,5,1,3,4,2,0,5][h%10]],hair:HAIRS[[0,0,1,4,2,0,5,4][(h>>4)%8]]}};
function startPoss(o,done){stopLoop();closeSheet();if(!init3D()){toast('This device cannot show the 3D court, so your possessions are simulated.');return done({kind:'skip',pts:0,sim:true})}freeFigs();REC.n=REC.i=0;CV.init=false;document.body.classList.add('wide');
  const us={kit:o.us.kit,trim:light(o.us.kit)?'#111':'#fff'};let them={kit:o.them.kit,trim:light(o.them.kit)?'#111':'#fff'};if(clash(us.kit,them.kit))them={kit:'#f2f2f2',trim:o.them.kit};
  const sk=G.sk;S={mode:o.mode,t:0,ph:'intro',done,home:o.home,clock:o.mode==='handle'?20:o.mode==='shoot'?99:14,pops:[],st:{pts:0,fga:0,fgm:0,tpa:0,tpm:0,ast:0,to:0,dunk:0,cross:0},
    mates:[],defs:[],hand:1,dph:0,dir:null,xoCd:0,hints:o.hints??L().hints,oppStr:o.oppStr||50,shots:0,made:0,lives:3,beats:0,net:-9,tipsSeen:{}};
  const me=person(o.mode==='shoot'?DRILL_SPOTS[0][0]:rnd(-9,9),o.mode==='shoot'?DRILL_SPOTS[0][1]:rnd(27,30),{team:'us',kit:us.kit,trim:us.trim,isMe:true,num:G.num,skin:G.look.skin,hair:G.look.hair,band:G.look.band,shoe:G.look.shoe,pos:G.pos,nm:surname(),code:o.us.code});
  S.con=!!o.con;S.dkc=o.dunkc||null;S.score=0;S.tries=0;if(S.con){S.clock=70;S.secs=true}if(S.dkc){me.x=6;me.y=30}
  S.me=me;S.ball={x:me.x,y:me.y,z:2,vx:0,vy:0,vz:0,spin:0,own:me};me.hold=true;
  const R=o.roster||{};
  if(o.mode==='game'){const sp=[...SPOTS_FOR(me)];for(let i=0;i<4;i++){const [x,y]=sp[i];S.mates.push(person(x,y,{team:'us',kit:us.kit,trim:us.trim,code:o.us.code,spot:[x,y],cutT:rnd(2,6),rid:R.us?R.us[i]:null,num:R.unums?R.unums[i]:ri(0,45),...lineLook(R.uL&&R.uL[i])}))}
    [me,...S.mates].forEach((m,i)=>{const d=person(m.x+(HOOP.x-m.x)*.15,m.y+(HOOP.y-m.y)*.12,{team:'them',kit:them.kit,trim:them.trim,man:m,def:true,cool:1.2,code:o.them.code,rid:R.them?R.them[i]:null,num:R.nums?R.nums[i]:ri(0,45),...lineLook(R.tL&&R.tL[i])});S.defs.push(d)})}
  if(o.mode==='def')setupDef(o,us,them);
  if(o.mode==='handle'){S.defs.push(person(me.x,me.y-4,{team:'them',kit:'#3a3f55',trim:'#ffb347',man:me,def:true,cool:1}))}
  const B=o.bug,rb=o.mode==='def'?'<div class="rcol"><button class="rb pass" id="bSteal">Steal</button></div><button class="rb shoot" id="bCont">Contest</button>':o.mode==='game'?'<div class="rcol"><button class="rb mv" id="bMove">Move<small id="mvn"></small></button><button class="rb pass" id="bPass">Pass</button></div><button class="rb shoot" id="bShoot">Shoot<small id="pct"></small></button>':o.mode==='handle'?'':'<button class="rb shoot" id="bShoot">Shoot<small id="pct"></small></button>';
  A.innerHTML=`<div class="stage" id="stage"><canvas id="cv"></canvas><div class="shade"></div><div class="zone" id="zone" aria-label="Movement stick"></div><div class="stick" id="stick"><em>Move</em><i></i></div>
      <div class="bug">${B?`<div class="tm" style="--k:${B.us.kit}"><b>${esc(B.us.code)}</b><i>${B.us.pts}</i></div><div class="tm" style="--k:${B.them.kit}"><b>${esc(B.them.code)}</b><i>${B.them.pts}</i></div><div class="qt" id="ptl">${esc(B.clock)}</div>`:`<div class="qt ttl" id="ptl">${esc(o.title)}</div>`}<div class="ck" id="ck" aria-label="${o.mode==='shoot'?'Shots left':'Shot clock'}">${o.con?'70':o.dunkc?'1/3':o.mode==='shoot'?'5':S.clock}</div>${o.con?'<div class="qt" id="csc">0 pts</div>':''}</div>
      <div class="tools"><button class="tb1" id="hintB">${hintLabel()}</button><button class="tb1" id="camB" aria-label="Change camera">${CAMS[OPT.cam]}</button><button class="tb1" id="menuB" aria-label="Menu">☰</button></div>
      <div class="rbs">${rb}</div><div class="tip" id="tip"></div>
      <div class="intro" id="intro"><div><b>${esc(o.head||'Your ball')}</b><p>${esc(o.sub||'')}</p><small>Tap to start</small></div></div></div>`;
  dressArena(o.home,o.them,B?`${B.us.pts} – ${B.them.pts}`:null);document.body.classList.add('oncourt');
  fitCourt();placeStick();bindPlay();
  $('#hintB').onclick=hint;$('#camB').onclick=()=>{const k=Object.keys(CAMS);OPT.cam=k[(k.indexOf(OPT.cam)+1)%k.length];$('#camB').textContent=CAMS[OPT.cam];sfx('tap')};
  $('#menuB').onclick=()=>{sfx('tap');const real=o.mode==='game'||o.mode==='def';const d=sheet(`<h2>Paused</h2><div class="k">Camera</div><div class="seg">${Object.entries(CAMS).map(([k,v])=>`<button class="gb sm ${OPT.cam===k?'':'grey'}" data-cam="${k}">${v}</button>`).join('')}</div>
    <div class="k">Graphics</div><div class="seg">${[['auto','Auto'],['high','High'],['low','Light']].map(([k,v])=>`<button class="gb sm ${GFX.mode===k?'':'grey'}" data-gfx="${k}">${v}</button>`).join('')}</div><p class="mut" style="margin:4px 0 8px">Choose Light if the game feels slow on this device.</p>
    <div class="k">Replays</div><div class="seg"><button class="gb sm ${OPT.rep?'':'grey'}" data-rp="1">On</button><button class="gb sm ${OPT.rep?'grey':''}" data-rp="0">Off</button></div>
    <button class="gb full" data-x style="margin-top:12px">Carry on</button><button class="gb grey full" id="skipB" style="margin-top:8px">${real?'Sim the rest of the game':'Stop drill'}</button>`);
    const mark=(b,sel)=>$$(sel,d).forEach(x=>x.classList.toggle('grey',x!==b));$$('[data-cam]',d).forEach(b=>b.onclick=()=>{OPT.cam=b.dataset.cam;const c=$('#camB');if(c)c.textContent=CAMS[OPT.cam];mark(b,'[data-cam]')});
    $$('[data-gfx]',d).forEach(b=>b.onclick=()=>{GFX.mode=b.dataset.gfx;localStorage.setItem('pr1.gfx',GFX.mode);setGfx();mark(b,'[data-gfx]')});$$('[data-rp]',d).forEach(b=>b.onclick=()=>{OPT.rep=b.dataset.rp==='1';mark(b,'[data-rp]')});
    $('#skipB').onclick=()=>{if(real&&!confirm('Skip your remaining possessions and sim to the final buzzer?'))return;closeSheet();if(S)finish(real?{kind:'skip',pts:0,sim:true}:{kind:'quit'})}};
  let last=performance.now();const step=now=>{if(!S||!$('#cv')){raf=0;return}const raw=now-last,tot=Math.min(.12,raw/1000),n=Math.max(1,Math.ceil(tot/.034)),dt=tot/n;last=now;S.wall=performance.now();gfxWatch(raw);try{/* slow frames: take several small steps so the game keeps real time */for(let i=0;i<n&&S&&!$('.ov')&&!S.rep;i++){faceTick(dt);update(dt)}if(S)draw($('.ov')?0:tot)}catch(e){console.error("Prospect loop",e)}raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)}
const hintLabel=()=>S.hints>50?'Hint':`Hint · ${S.hints}`;
function SPOTS_FOR(me){const all=[[-20.5,5.5],[20.5,5.5],[-17,20],[17,20],[0,27.5]];return all.sort((a,b)=>hyp(b[0]-me.x,b[1]-me.y)-hyp(a[0]-me.x,a[1]-me.y)).slice(0,4)}
function begin(){if(!S||S.ph!=='intro')return;const i=$('#intro');i&&i.remove();S.ph=S.mode==='def'?'dlive':'live';sfx('whistle');
  if(S.mode==='def'){if(!G.tips.def){G.tips.def=1;setTip('Defence! Stay between your man and the hoop. Steal when the ball is on your side, Contest when he rises to shoot.',4600)}return}
  if(S.dkc){const b=$('#bShoot');if(b)b.firstChild.textContent='Dunk';setTip('Drive at the rim, then hold Dunk near the hoop and let go in the green.',3600)}
  else if(S.mode==='shoot')setTip('Hold Shoot, let go in the green at the top of the meter.',3200);
  else if(S.mode==='handle')setTip('He keeps reaching in. When you see the red !, snap the stick the other way.',3600);
  else if(!G.tips.move){G.tips.move=1;setTip('Drag the stick to dribble. Push it all the way to drive. Hold Shoot and let go in the green.',4200)}}
/* ---------- input ---------- */
function placeStick(){const s=$('#stick');if(!s)return;s.style.left='88px';s.style.top=(H-(H>W?120:84))+'px';s.classList.remove('on','burst');s.querySelector('i').style.cssText=''}
function bindPlay(){const st=$('#stage'),zone=$('#zone'),stk=$('#stick'),R=50;
  zone.addEventListener('pointerdown',e=>{e.preventDefault();begin();const r=st.getBoundingClientRect();const cx=clamp(e.clientX-r.left,62,r.width*.52-20),cy=clamp(e.clientY-r.top,r.height*.54+40,r.height-62);
    S.stk={id:e.pointerId,cx,cy,x:0,y:0,m:0};stk.style.left=cx+'px';stk.style.top=cy+'px';stk.classList.add('on');zone.setPointerCapture(e.pointerId);mvStick(e)});
  const mvStick=e=>{if(!S||!S.stk||S.stk.id!==e.pointerId)return;const r=st.getBoundingClientRect();let dx=(e.clientX-r.left-S.stk.cx)/R,dy=(e.clientY-r.top-S.stk.cy)/R;const m=hyp(dx,dy);if(m>1){dx/=m;dy/=m}
    S.stk.x=dx;S.stk.y=dy;S.stk.m=Math.min(1,m);const k=stk.querySelector('i');k.style.setProperty('--x',dx*R+'px');k.style.setProperty('--y',dy*R+'px');stk.classList.toggle('burst',m>.92)};
  zone.addEventListener('pointermove',mvStick);
  const upStick=e=>{if(S&&S.stk&&S.stk.id===e.pointerId){S.stk=null;placeStick()}};zone.addEventListener('pointerup',upStick);zone.addEventListener('pointercancel',upStick);
  $('#cv').addEventListener('pointerdown',e=>{if(!S)return;if(S.ph==='intro')return begin();const r=$('#cv').getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    let best=null,bd=46;for(const m of S.mates){const p=proj(m.x,m.y,3.5),d=hyp(p[0]-x,p[1]-y);if(d<Math.max(bd,p[2]*2.4)&&d<bd+12){bd=d;best=m}}if(best)tapPass(best)});
  $('#intro').addEventListener('pointerdown',e=>{e.stopPropagation();begin()});
  const bs=$('#bShoot');if(bs){bs.addEventListener('pointerdown',e=>{e.preventDefault();begin();bs.classList.add('on');bs.setPointerCapture(e.pointerId);pressShoot()});const rel=()=>{bs.classList.remove('on');releaseShoot()};bs.addEventListener('pointerup',rel);bs.addEventListener('pointercancel',rel)}
  const bm=$('#bMove');if(bm)bm.addEventListener('pointerdown',e=>{e.preventDefault();begin();doMove()});
  if(S.mode==='def')bindDef();
  const bp=$('#bPass');if(bp)bp.addEventListener('click',()=>{begin();if(S.ph==='live')tapPass(bestMate());else if(S.ph==='mate'){S.callFor=S.t;shout(S.me,'Here!')}});
  if(!window.__prKeys){window.__prKeys=1;addEventListener('keydown',onKey);addEventListener('keyup',onKey);addEventListener('blur',()=>keys.clear())}
  addEventListener('resize',onResize)}
function onResize(){if(!S||!$('#cv'))return removeEventListener('resize',onResize);fitCourt();placeStick()}
function onKey(e){if(!S||!$('#cv')||$('.ov'))return;const k=e.key.length===1?e.key.toLowerCase():e.key,down=e.type==='keydown';
  const mv=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d','Shift'];if(mv.includes(k)){e.preventDefault();down?keys.add(k):keys.delete(k);if(down&&k!=='Shift')begin();return}
  if(S.mode==='def'){if(down&&!e.repeat){if(k===' '){e.preventDefault();begin();contest()}else if(k==='e'||k==='q'){begin();reachSteal()}else if(k==='h')hint()}if(k===' ')e.preventDefault();return}
  if(down&&!e.repeat&&(k==='f'||k==='c')){begin();doMove();return}
  if(k===' '){e.preventDefault();if(down&&!e.repeat){begin();pressShoot()}else if(!down)releaseShoot();return}
  if(down&&!e.repeat&&(k==='e'||k==='q'||k==='p')){begin();if(S.ph==='live')tapPass(bestMate());else if(S.ph==='mate')S.callFor=S.t;return}
  if(down&&!e.repeat&&'1234'.includes(k)){const m=S.mates[+k-1];if(m&&S.ph==='live')tapPass(m)}
  if(down&&!e.repeat&&k==='h')hint()}
function stickVec(){if(S.stk&&S.stk.m>.12)return camVec(S.stk.x,S.stk.y,S.stk.m);let x=0,y=0;if(keys.has('ArrowLeft')||keys.has('a'))x--;if(keys.has('ArrowRight')||keys.has('d'))x++;if(keys.has('ArrowUp')||keys.has('w'))y--;if(keys.has('ArrowDown')||keys.has('s'))y++;
  if(!x&&!y)return{x:0,y:0,m:0};const l=hyp(x,y),m=keys.has('Shift')?1:.74;return camVec(x/l*m,y/l*m,m)}
/* ---------- moving ---------- */
const mySpeed=()=>(6.1+G.sk.ath*.042)*(.8+.2*G.energy/100);
function accel(p,tvx,tvy,a,dt){const dx=tvx-p.vx,dy=tvy-p.vy,d=hyp(dx,dy),m=Math.min(d,a*dt);if(d>0){p.vx+=dx/d*m;p.vy+=dy/d*m}p.x+=p.vx*dt;p.y+=p.vy*dt;p.spd=hyp(p.vx,p.vy);p.ph+=p.spd*dt*1.35;p.x=clamp(p.x,-24.4,24.4);p.y=clamp(p.y,.6,40)}
function seek(p,tx,ty,maxS,a,dt){const dx=tx-p.x,dy=ty-p.y,d=hyp(dx,dy),s=Math.min(maxS,d*3.2);accel(p,d?dx/d*s:0,d?dy/d*s:0,a,dt)}
function update(dt){const me=S.me,b=S.ball;S.t+=dt;if(S.mode==='def'&&S.ph!=='intro')return defUpdate(dt);
  if(S.ph==='intro'){S.dph+=dt*6;if(S.mode!=='def')dribbleBall(dt,true);return}
  if(S.ph==='over'){coast(dt);stepBall(dt);S.defs.forEach(d=>{d.warn=false;d.reach=null});return}
  if(['live','mate','pass'].includes(S.ph)&&S.mode!=='shoot'){S.clock-=dt;const ck=$('#ck');if(ck){ck.textContent=Math.max(0,Math.ceil(S.clock));ck.classList.toggle('lo',S.clock<=5)}
    if(S.clock<=0){if(S.mode==='handle')return endDrill();sfx('buzzer');return end('clock')}}
  if(S.con&&S.ph!=='over'){S.clock-=dt;const ck=$('#ck');if(ck){ck.textContent=Math.max(0,Math.ceil(S.clock));ck.classList.toggle('lo',S.clock<=10)}if(S.clock<=0&&S.ph==='live'&&!S.meter){sfx('buzzer');return endDrill()}}
  // you: the stick sets direction and pace, full push is a burst
  const v=stickVec(),canMove=!S.meter&&S.ph!=='shot'&&S.ph!=='dunk'&&!S.anim;let sp=mySpeed()*(v.m>.92?1.36:Math.max(.35,v.m))*(S.dipT>S.t?.7:1)*(S.burstT>S.t?1.3:1);
  if(S.anim)animTick(dt);
  if(canMove&&v.m>.12){accel(me,v.x*sp,v.y*sp,26,dt);if(me.hold)crossCheck(v)}else if(S.ph!=='dunk')accel(me,0,0,S.meter?40:30,dt);
  if(v.m>.92&&canMove&&me.hold){G.energy=Math.max(0,G.energy-dt*.6*(1.25-G.sk.sta/200))}
  if(S.meter)meterTick(dt);
  if(S.ph==='dunk')dunkTick(dt);
  // the ball
  if(b.own===me&&S.meter&&S.ph!=='dunk')Object.assign(b,toWorld(me,shotBall(S.meter.kind,me.shoot||0)));else if(b.own===me&&me.hold&&S.ph!=='dunk')dribbleBall(dt);else if(!b.own||b.own.team==='them')stepBall(dt);
  matesTick(dt);defTick(dt);collide();boards();mateShotTick();
  if(S.ph==='live'&&S.mode!=='shoot')stealTick(dt);
  if(S.mode==='game'&&S.ph==='live'&&(!S.mvT||S.t>S.mvT)){S.mvT=S.t+.2;const e=$('#mvn');if(e)e.textContent=moveName(moveKind())}
  // Easy: the Shoot button shows your chance
  if(S.ph==='live'&&(!S.pctT||S.t>S.pctT)){S.pctT=S.t+.25;const pc=$('#pct');if(pc)pc.textContent=G.lvl==='easy'?Math.round(makeChance(me,shotKind(me),.5)*100)+'%':''}}
function dribbleBall(dt,idle){const me=S.me,b=S.ball,h=S.hand,xo=S.xoT!=null?clamp((S.t-S.xoT)/.2,0,1):1,side=xo<1?-h+(2*h)*xo:h;
  const prev=Math.sin(S.dph);S.dph+=dt*Math.PI*2*(1.5+me.spd*.07);const s=Math.sin(S.dph);if(!idle&&prev>0&&s<=0||!idle&&prev<0&&s>=0){sfx('bounce')}
  dribAt(me,side,xo<1?.55+Math.abs(s)*.45:Math.abs(s),S.behind!=null&&S.t-S.behind<.2?-Math.sin((S.t-S.behind)/.2*Math.PI)*1.5:0,xo<1)}
/* the bounce beside a dribbler: side 1 is his right hand */
function dribAt(p,side,h,back,low){const b=S.ball,q=toWorld(p,[-side*.86,0,.78+(back||0)+Math.min(.5,p.spd*.035)]);p.twoH=false;b.x=q.x;b.y=q.y;b.z=BALL_R+h*(low?1.3:2.35);p.ballHand=side>0?1:-1;p.bz=b.z}
/* both hands on the ball at the chest */
function carry(p){const q=toWorld(p,[-.12,4.05,.92]);p.twoH=true;Object.assign(S.ball,q)}
/* a sharp change of direction is a crossover: it beats a defender who is reaching in */
function crossCheck(v){const a=Math.atan2(v.y,v.x);if(v.m<.45)return;
  if(S.dir!=null&&Math.abs(angD(a,S.dir))>1.75&&S.me.spd>2.2&&S.t>S.xoCd&&S.ph==='live'&&!S.meter){crossover(Math.abs(angD(a,S.dir)))}S.dir=a}
function crossover(turn){S.xoT=S.t;S.xoCd=S.t+.42;S.hand=-S.hand;S.dipT=S.t+.12;sfx('slide');const hnd=G.sk.hnd;let beat=false;
  for(const d of S.defs){const dd=near(d,S.me);if(d.wind!=null&&dd<4.8){const pb=clamp(.5+hnd/190+L().bonus*1.5,.4,.95);if(Math.random()<pb){beat=true;d.wind=null;d.warn=false;d.reach=null;d.stumble=S.t+.95;d.cool=S.t+1.7}}
    else if(d.man===S.me&&dd<4&&Math.random()<hnd/300){d.stumble=S.t+.5}}
  if(beat){S.st.cross++;S.beats++;call(pick(turn>2.6?['Spin move!','Behind the back!']:['Crossover!','Between the legs!','Crossover!']),'small');sfx('good');ach('cross');vib(20);if(S.mode==='handle')pop('+1','#3fd47a')}}
/* defenders reach for the ball; a red ! warns you first */
function stealTick(dt){const me=S.me;for(const d of S.defs){if(d.stumble>S.t)continue;const dd=near(d,me);
  if(d.wind==null){if(d.man!==me&&S.mode!=='handle')continue;if(S.t<d.cool||dd>3.9||S.meter)continue;const rate=(S.mode==='handle'?1.3:.34+G.tier*.08)*L().def;
    if(Math.random()<rate*dt){d.wind=S.t;d.windT=L().wind*(1-G.tier*.05);d.warn=true;sfx('tick');if(!G.tips.wind&&S.mode==='game'){G.tips.wind=1;setTip('A red ! means he is reaching in. Snap the stick the other way to cross him over.',3600)}}continue}
  const e=S.t-d.wind;if(e<d.windT)continue;
  d.warn=false;d.reach={s:d.x<me.x?1:-1,x:(me.x-d.x),t:S.t};d.wind=null;
  const shield=Math.sign(d.x-me.x)!==S.hand&&Math.abs(d.x-me.x)>.4,p=clamp(.58-G.sk.hnd/230+G.tier*.05-L().bonus-(shield?.2:0),.08,.85);
  if(dd<3.4&&Math.random()<p){sfx('bad');if(S.mode==='handle'){S.lives--;call('Stolen!','bad');pop('−1 life','#ff6b6b');d.cool=S.t+1.6;d.reach=null;if(S.lives<=0)return endDrill();continue}
    S.ball.own=d;d.hold=true;me.hold=false;S.st.to++;bxe(d,'stl');return end('steal')}
  d.cool=S.t+1.5;setTimeout(()=>{d.reach=null},280)}}
function collide(){const all=allPl();for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],c=all[j],dx=c.x-a.x,dy=c.y-a.y,d=hyp(dx,dy),mn=1.45;
  if(d>0&&d<mn){const ov=mn-d,ux=dx/d,uy=dy/d,ka=a.isMe?.3:c.isMe?.7:.5;a.x-=ux*ov*ka;a.y-=uy*ov*ka;c.x+=ux*ov*(1-ka);c.y+=uy*ov*(1-ka);if(a.isMe&&c.team==='them'||c.isMe&&a.team==='them'){S.me.vx*=.97;S.me.vy*=.97}}}}
/* ---------- team-mates ---------- */
function bestMate(){let best=null,bs=-99;for(const m of S.mates){const o=nearestDef(m).dist,lane=laneRisk(S.me,m);const sc=o*1.2-lane*3-toHoop(m)*.05;if(sc>bs){bs=sc;best=m}}return best}
function laneRisk(a,c){let r=0;for(const d of S.defs){const t=clamp(((d.x-a.x)*(c.x-a.x)+(d.y-a.y)*(c.y-a.y))/((c.x-a.x)**2+(c.y-a.y)**2||1),0,1),px=a.x+(c.x-a.x)*t,py=a.y+(c.y-a.y)*t,dd=hyp(d.x-px,d.y-py);if(dd<2&&t>.1&&t<.92)r=Math.max(r,(2-dd)/2)}return r}
function shout(p,t){S.shouts=S.shouts||[];S.shouts.push({p,t,at:S.t})}
function matesTick(dt){const b=S.ball,mSp=7.2+S.oppStr*.01;
  for(const m of S.mates){if(m.hold){if(S.ph!=='mate'){m.hold=false;continue}seek(m,m.x+(HOOP.x-m.x)*.02,m.y,1,10,dt);m.ph+=dt*2;S.dph+=dt*Math.PI*3;dribAt(m,1,Math.abs(Math.sin(S.dph)));continue}
    if(S.ph==='shot'||S.ph==='loose'){seek(m,m.x+(HOOP.x-m.x)*.4,m.y+(HOOP.y+4-m.y)*.4,mSp,16,dt);continue}
    m.cutT-=dt;if(m.cutT<=0){m.cutT=rnd(2.8,4.5);if(!m.cut&&Math.random()<.28&&S.ph==='live'&&!S.mates.some(o=>o.cut)){m.cut={x:m.x<0?-3.2:3.2,y:rnd(6,9)};shout(m,pick(['Cutting!','Back door!']))}else{m.cut=null;const opts=[[-20.5,5.5],[20.5,5.5],[-17,20],[17,20],[0,27.5],[-10,4.5],[10,4.5],[-9.5,26],[9.5,26]].filter(s=>hyp(s[0]-S.me.x,s[1]-S.me.y)>8&&S.mates.every(o=>o===m||hyp(s[0]-o.x,s[1]-o.y)>6));if(opts.length)m.spot=pick(opts)}}
    const tg=m.cut||{x:m.spot[0],y:m.spot[1]};seek(m,tg.x,tg.y,m.cut?mSp*1.05:mSp*.6,16,dt);if(m.cut&&hyp(m.x-m.cut.x,m.y-m.cut.y)<1)m.cut.done=(m.cut.done||0)+dt;if(m.cut&&m.cut.done>1.1)m.cut=null}
  // the mate with the ball decides: shoot when open, give it back, or wait
  if(S.ph==='mate'&&S.holder){const m=S.holder,held=S.t-S.holdT,o=nearestDef(m).dist,myOpen=nearestDef(S.me).dist>3.4;
    if(S.callFor&&S.t-S.callFor>.15){S.callFor=null;return passTo(m,S.me)}
    if(held>S.holdDur){if((o>5.5&&toHoop(m)<24.5&&Math.random()<.6)||S.clock<2.4||(toHoop(m)<8&&o>3))return mateShoot(m);if(myOpen||held>3.2)return passTo(m,S.me);S.holdDur+=.4}}
  S.mates.forEach(m=>m.open=(G.lvl==='easy'||S.showOpen>S.t)&&S.ph==='live'&&nearestDef(m).dist>5.2)}
/* ---------- defence ---------- */
function defTick(dt){const Lv=L(),dSp=(6.9+S.oppStr*.034)*Lv.def,me=S.me,bh=S.ph==='live'||S.ph==='dunk'?me:S.ph==='mate'?S.holder:null,gapOn=G.lvl==='easy'?3.6:G.lvl==='hard'?2.7:3.1;
  // help defence: if you beat your man near the hoop, the nearest other defender steps across, leaving his man open
  let helper=null;const d0=myDef();if(d0&&bh===me&&S.ph==='live'&&toHoop(me)<17&&toHoop(me)+1.2<toHoop(d0)&&near(me,d0)>2.6){helper=S.defs.filter(d=>d!==d0&&!(d.stumble>S.t)).sort((a,c)=>near(a,me)-near(c,me))[0]||null}
  for(const d of S.defs){const m=d.man;let tx,ty;if(d.hold){d.def=false;seek(d,d.x,d.y+3,dSp,12,dt);continue}
    if(S.ph==='shot'||S.ph==='loose'){tx=d.x+(HOOP.x-d.x)*.35;ty=d.y+(HOOP.y+3.5-d.y)*.35;d.def=false}
    else if(d===helper){const ux=(HOOP.x-me.x)/toHoop(me),uy=(HOOP.y-me.y)/toHoop(me);tx=me.x+ux*2.4;ty=me.y+uy*2.4;d.def=true;if(!S.helpTold&&S.mode==='game'){S.helpTold=1;shout(d,'Help!')}}
    else if(m===bh){const L0=toHoop(m)||1;tx=m.x+(HOOP.x-m.x)/L0*gapOn;ty=m.y+(HOOP.y-m.y)/L0*gapOn;d.def=true}
    else{const L0=toHoop(m)||1,gap=4.2+Math.min(6,(bh?near(m,bh):8)*.18);tx=m.x+(HOOP.x-m.x)/L0*gap;ty=m.y+(HOOP.y-m.y)/L0*gap;if(bh){const k=hyp(bh.x-m.x,bh.y-m.y)||1;tx+=(bh.x-m.x)/k*1.3;ty+=(bh.y-m.y)/k*1.3}d.def=true;if(m.cut)d.lagX=(d.lagX||0)+dt}
    // reaction lag: they chase where you were a moment ago
    const f=Math.min(1,dt/(Lv.lag*(m&&m.cut?2.2:1)));d.tx+=(tx-d.tx)*f;d.ty+=(ty-d.ty)*f;
    const slow=d.stumble>S.t?.25:d.wind!=null?.55:1;seek(d,d.tx,d.ty,dSp*slow,d.stumble>S.t?6:21,dt);d.contest=false}
  if(S.meter){const n=nearestDef(me);if(n.d&&n.dist<6&&!(n.d.stumble>S.t)){n.d.contest=true;seek(n.d,me.x,me.y-1,dSp*1.1,30,dt);n.d.z=Math.max(n.d.z,2.1*Math.sin(seg((S.t-S.meter.t0)/S.meter.T,.5,1)*Math.PI*.5))}}
  for(const d of S.defs){if(!d.contest&&d.z>0)d.z=Math.max(0,d.z-dt*6)}}
/* ---------- shooting ---------- */
function shotKind(p){const d=toHoop(p);if(S.dkc&&p.isMe)return'dunk';if(p.isMe&&d<5.8&&p.spd>4.2&&(G.sk.ath>=50||G.sk.ath/100>(S.dunkRoll??(S.dunkRoll=Math.random()))))return'dunk';return d<8.5?'lay':'jump'}
const isThree=p=>toHoop(p)>=ARC-.05||(Math.abs(p.x)>=CORNER_X&&p.y<=CORNER_Y);
function makeChance(p,kind,q){const d=toHoop(p),sk=G.sk;let c;
  if(kind==='dunk')c=.9;else if(kind==='lay')c=.62+((sk.ath+sk.hnd)/2-50)*.004;else{c=d<12?.5:d<18?.45:d<22.5?.42:isThree(p)?.38-Math.max(0,d-25)*.045:.4;c+=(sk.sht-50)*.0055}
  if(q>=.6)c+=kind==='jump'?.26:.14;else if(q>=0)c+=q*.18;else c*=clamp(1+q*.85,.2,1);
  const n=nearestDef(p),cd=n.d&&!(n.d.stumble>S.t)?n.dist:99;if(cd<2)c*=.55;else if(cd<3.5)c*=.78;else if(cd>6)c*=1.1;
  c*=.85+.15*G.energy/100;c+=L().bonus;if(S.mode==='shoot')c+=.06;return clamp(c,.03,.96)}
/* the green window: a slice of the meter's top. Release inside it and the shot always drops.
   It narrows when a defender is up on you, widens with Shooting and just after a step-back. */
function greenWin(kind){const sk=G.sk,n=nearestDef(S.me),cd=n.d&&!(n.d.stumble>S.t)?n.dist:99;let w=L().win*(kind==='lay'?1.25:kind==='dunk'?1.9:1)*(1+(sk.sht-50)/200);
  w*=cd<2?.42:cd<3.5?.66:cd>6?1.15:1;w*=1-G.tier*.15;if(S.sbT>S.t)w*=1.3;if(S.mode==='shoot')w*=1.15;return{w:clamp(w,.025,.4),cd}}
/* the exact moment of a press, between frames: green windows are too fine to round to the last frame */
const nowT=()=>S.t+clamp((performance.now()-(S.wall||performance.now()))/1000,0,.12);
function pressShoot(){if(!S||S.ph!=="live"||S.meter||!S.me.hold||S.anim||S.con&&S.clock<=0)return;if(S.dkc&&(toHoop(S.me)>11||S.me.spd<3.5)){setTip(S.me.spd<3.5?'You need a run-up: push the stick all the way.':'Get closer before you take off.',1600);return}const kind=shotKind(S.me),gw=greenWin(kind);
  S.meter={t0:nowT(),kind,T:S.con?.72:S.dkc?.82:kind==='jump'?.9:kind==='lay'?.7:.55,win:S.dkc?gw.w*S.dkc.w*.8:gw.w,cd:gw.cd,c:1};if(kind==='dunk'){S.ph='dunk';S.dunk={t0:S.t,x0:S.me.x,y0:S.me.y}}sfx('tap')}
function meterTick(){const m=S.meter,f=(S.t-m.t0)/m.T;S.me.shoot=clamp(f,0,1);S.me.shotK=m.kind;if(m.kind==='jump')S.me.z=2.2*Math.sin(seg(f,.5,1)*Math.PI*.5);else if(m.kind==='lay')S.me.z=1.9*Math.sin(seg(f,.25,1)*Math.PI*.5);if(f>=1.3)releaseShoot()}
/* q is 1 for a green release; outside the window it falls away with the miss in timing */
function releaseShoot(){if(!S||!S.meter)return;const m=S.meter,f=Math.min(1.32,(nowT()-m.t0)/m.T),off=f-m.c,ao=Math.abs(off),green=ao<=m.win/2;S.meter=null;S.lastM=m;
  const q=green?1:clamp(.5-(ao-m.win/2)/(m.win*1.4),-2,.5),side=off<0?'early':'late';
  if(green)ach('green');S.lastQ={q,green,f,t:S.t,txt:green?'GREEN':ao<m.win*1.25?'Slightly '+side:ao<m.win*3?side[0].toUpperCase()+side.slice(1):'Very '+side};
  if(green){sfx('good');vib(25)}
  if(m.kind==='dunk'){S.dunk.q=q;S.dunk.green=green;return}shoot(S.me,m.kind,q,green)}
/* take off, wind up, throw it down. Three finishes: two hands, tomahawk, windmill */
function dunkTick(dt){const me=S.me,D=S.dunk,TT=S.dkc?.9:.6,e=S.t-D.t0,f=Math.min(1,e/TT);if(D.ty==null){D.ty=S.dkc?S.dkc.id:G.sk.ath>70&&Math.random()<.35?2:Math.random()<.5?1:0;D.a=Math.atan2(D.x0-HOOP.x,Math.max(.8,D.y0-HOOP.y))}
  const tx=HOOP.x+Math.sin(D.a)*1.25,ty=HOOP.y+Math.cos(D.a)*1.25;me.x=lerp(D.x0,tx,f);me.y=lerp(D.y0,ty,f);me.vx=me.vy=0;me.spd=3;me.z=(S.dkc?3.7:3)*Math.sin(Math.min(1,f*1.15)*Math.PI*.5);if(D.ty===3||D.ty===5){const h=angTo(me,HOOP.x,HOOP.y);me.yaw=h+(D.ty===3?Math.PI*2*ez(f):Math.PI*.96*ez(seg(f,.1,.7)))};me.shoot=Math.max(.01,f);me.shotK='dunk';me.dunkTy=D.ty;Object.assign(S.ball,toWorld(me,dunkBall(D.ty,f)));
  if(S.meter&&e>TT+.02)releaseShoot();if(e>=TT&&D.q!=null){S.ph='shot';shoot(me,'dunk',D.q,D.green)}else if(e>=TT+.35){S.meter=null;S.ph='shot';shoot(me,'dunk',-.5)}}
function shoot(p,kind,q,green){const me=S.me,mine=p===me,b=S.ball;S.meter=null;p.hold=false;p.twoH=false;p.shoot=0;p.relT=S.t;p.relK=kind;b.own=null;S.ph='shot';S.shooter=p;
  const three=isThree(p)&&kind==='jump',pts=three?3:2,n=nearestDef(p),cd=n.d&&!(n.d.stumble>S.t)?n.dist:99;
  let chance=mine?makeChance(p,kind,q):clamp(.36+(nearestDef(p).dist>5?.1:0)+(S.oppStr<0?0:(60-S.oppStr)*.003)+(toHoop(p)<8?.18:0)+L().bonus*.5,.15,.8);
  if(mine){S.st.fga++;if(three)S.st.tpa++}
  const blk=cd<2.2&&kind!=='dunk'?(kind==='jump'?.1:.2)*(2.2-cd)/2.2*(q<0?1.6:1)*(1-G.sk.ath/260):kind==='dunk'&&cd<1.6?.12*(1-G.sk.ath/150):0;
  if(S.mode!=='shoot'&&!green&&Math.random()<blk){S.res={kind:'block'};b.x=p.x;b.y=p.y-.6;b.z=8.5;b.vx=rnd(-12,12);b.vy=rnd(6,14);b.vz=rnd(2,6);b.fl=null;n.d.z=2.4;bxe(n.d,'blk');if(mine)S.st.fga++;call('Blocked!','bad');sfx('hit');S.ph='loose';S.looseT=S.t;S.looseKind='block';p.z=0;return}
  if(S.dkc)chance=q>=.3?1:q>=0?.62:.05;
  const make=green||Math.random()<chance,and1=make&&cd<1.9&&S.mode==='game'&&Math.random()<.22,swish=make&&(green||Math.random()<.4)&&kind==='jump';
  S.shot={mine,pts,three,make,and1,kind,q,green,swish,t:S.t,assist:!mine&&S.lastPasser===me};
  if(kind==='dunk'){b.fl=null;p.z=0;if(make){p.hang=S.t+(S.dunk&&S.dunk.ty===0?.75:.3);b.x=HOOP.x;b.y=HOOP.y;b.z=HOOP.z+.3;b.vx=0;b.vy=0;b.vz=-14;b.inNet=true;S.net=S.t;S.rimShake=S.t;sfx('hit');scored()}else{b.x=HOOP.x;b.y=HOOP.y+.6;b.z=HOOP.z+.2;b.vx=rnd(-8,8);b.vy=rnd(6,11);b.vz=rnd(6,9);sfx('rim');S.rimShake=S.t;S.ph='loose';S.looseT=S.t;call('Rimmed out!','bad')}return}
  // flight: aim at the rim centre, or a spot on the rim (or short) for a miss
  const rel=toWorld(p,shotBall(kind,1));p.z=0;const d=hyp(HOOP.x-rel.x,HOOP.y-rel.y);let tgt,then;
  if(make){if(swish||kind==='lay'&&Math.random()<.5){tgt={x:HOOP.x,y:HOOP.y,z:HOOP.z+.15};then='swish'}else{const a=Math.atan2(rel.y-HOOP.y,rel.x-HOOP.x)+rnd(-.8,.8)+(Math.random()<.5?Math.PI:0);tgt={x:HOOP.x+Math.cos(a)*RIM,y:HOOP.y+Math.sin(a)*RIM,z:HOOP.z+.2};then='rimin'}}
  else if(q<-.7&&kind==='jump'&&Math.random()<.5){tgt={x:HOOP.x+rnd(-1,1),y:HOOP.y+rnd(1.6,2.6),z:HOOP.z-.8};then='air'}
  else{const a=Math.atan2(rel.y-HOOP.y,rel.x-HOOP.x)+(Math.random()<.5?rnd(-.6,.6):Math.PI+rnd(-.7,.7));tgt={x:HOOP.x+Math.cos(a)*RIM*1.05,y:HOOP.y+Math.sin(a)*RIM*1.05,z:HOOP.z+.2};then='out'}
  const T=(kind==='lay'?.55:.78)+d*.019,vz=(tgt.z-rel.z+GRAV*T*T/2)/T;b.x=rel.x;b.y=rel.y;b.z=rel.z;b.fl={t0:S.t,T,p0:rel,p1:tgt,vz,then};sfx('swish')}
function scored(){const s=S.shot;if(s.def)return dScored();if(!s.mine&&S.shooter&&S.shooter.rid!=null){const p=S.shooter;bxe(p,'pts',s.pts);bxe(p,'fgm');bxe(p,'fga');if(s.three){bxe(p,'tpm');bxe(p,'tpa')}}
  if(s.mine&&S.lastPasser&&S.lastPasser!==S.me&&S.lastPasser.rid!=null)bxe(S.lastPasser,'ast');if(s.mine){S.st.pts+=s.pts;S.st.fgm++;if(s.three)S.st.tpm++;if(s.kind==='dunk'){S.st.dunk++;ach('dunk')}if(s.three)ach('three')}else if(s.assist)S.st.ast++;
  pop('+'+s.pts,s.three?'#ffd23f':'#fff');sfx('cheer');vib(30);
  const words=s.kind==='dunk'?['Slam!','Posterised!','Throw it down!']:s.three?(s.swish?['Splash!','Swish!','From downtown!']:['Three!','Bang!']):s.kind==='lay'?['And it rolls in!','Laid in!','Finger roll!']:s.swish?['Swish!','Nothing but net!','Cash!']:['Bucket!','Good!','In and out… no, in!'];
  if(S.dkc){S.tries++;S.made=1;S.dq=[s.q,s.green];call(s.green?'What a dunk!':'Slam!');S.hl={k:'dunk',t:S.t,who:S.me};return endDunk(false)}
  if(S.mode==='shoot'){S.made++;if(S.con){const v=S.shots%5===4?2:1;S.score+=v;const c=$('#csc');if(c)c.textContent=S.score+' pts'}call(pick(words),'small');S.ph='wait';return nextDrillShot()}
  if(s.and1){const ft=Math.random()<.55+G.sk.sht*.004;S.ft=ft;if(s.mine){S.st.fta=1;S.st.ftm=ft?1:0}if(ft&&s.mine)S.st.pts++;setTimeout(()=>call(ft?'And one!':'And one… missed the free throw','small'),650)}
  call(s.mine?pick(words):s.assist?'Assist!':'Bucket!');end(s.mine?'make':s.assist?'assist':'matemake',true)}
function stepBall(dt){const b=S.ball;if(b.own){carry(b.own);return}
  if(b.fl){const F0=b.fl,e=S.t-F0.t0,u=Math.min(1,e/F0.T);b.x=F0.p0.x+(F0.p1.x-F0.p0.x)*u;b.y=F0.p0.y+(F0.p1.y-F0.p0.y)*u;b.z=F0.p0.z+F0.vz*u*F0.T-GRAV*(u*F0.T)**2/2;b.spin-=dt*14;
    if(F0.pass&&F0.pass.def){const r=F0.pass;if(r.ic&&u>=r.ic.u){bxe(r.ic.d,'stl');S.dst.stl--;return dSteal('Picked off!')}if(u>=1){b.fl=null;b.own=r.to;r.to.hold=true;S.holder=r.to;r.to.think=rnd(.25,.55);r.to.plan=null;S.ph='dlive'}return}
    if(F0.pass){const r=F0.pass;if(r.ic&&u>=r.ic.u){bxe(r.ic.d,'stl');b.fl=null;const d=r.ic.d;b.own=d;d.hold=true;call('Picked off!','bad');sfx('bad');if(r.from===S.me)S.st.to++;return end('steal',true)}if(u>=1){b.fl=null;catchBall(r.to,r.from)}return}
    if(u>=1){b.fl=null;const th=F0.then;
      if(th==='swish'){b.x=HOOP.x;b.y=HOOP.y;b.vx=b.vy=0;b.vz=-12;b.inNet=true;S.net=S.t;if(S.shot.make)scored()}
      else if(th==='rimin'){sfx('rim');S.rimShake=S.t;b.fl={t0:S.t,T:.32,p0:{x:b.x,y:b.y,z:b.z},p1:{x:HOOP.x,y:HOOP.y,z:HOOP.z+.1},vz:(.1-.1+GRAV*.32*.32/2)/.32,then:'swish'}}
      else if(th==='air'){b.vx=(F0.p1.x-F0.p0.x)/F0.T*.5;b.vy=(F0.p1.y-F0.p0.y)/F0.T*.5;b.vz=-8;missed('Airball!')}
      else{sfx('rim');S.rimShake=S.t;const ax=b.x-HOOP.x,ay=b.y-HOOP.y,l=hyp(ax,ay)||1,v=rnd(5,9);b.vx=ax/l*v+rnd(-2,2);b.vy=ay/l*v+(ay<0?0:2);b.vz=rnd(5,9);missed(pick(['Off the rim','Rattled out','Back iron']))}}
    return}
  // free flight
  b.vz-=GRAV*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.spin+=dt*hyp(b.vx,b.vy)*.6;
  if(b.inNet){b.vx*=.8;b.vy*=.8;if(b.z<HOOP.z-1.8)b.inNet=false}
  if(!b.inNet&&b.y<BOARD_Y+.25&&b.y>BOARD_Y-.6&&b.z>8.9&&b.z<12.4&&Math.abs(b.x)<3&&b.vy<0){b.vy=Math.abs(b.vy)*.55;sfx('clack')}
  if(b.z<.4&&b.vz<0){b.z=.4;b.vz=Math.abs(b.vz)>4?-b.vz*.58:0;b.vx*=.8;b.vy*=.8;if(Math.abs(b.vz)>1)sfx('bounce')}
  if(S.ph==='loose'&&S.t-S.looseT>.95)rebound()}
function missed(t){const s=S.shot;if(s&&s.def)dMissed();else if(s&&!s.mine&&S.shooter&&S.shooter.rid!=null){bxe(S.shooter,'fga');if(s.three)bxe(S.shooter,'tpa')}S.ph='loose';S.looseT=S.t;if(S.con){S.ph='wait';call(t,'small bad');return nextDrillShot()}if(S.mode==='shoot'){call(t,'small bad');return}call(t,'small bad');sfx('miss')}
/* who gets the rebound: usually the defence */
function rebound(){const b=S.ball;if(S.mode==='def'||S.looseKind==='dblock')return dRebound();S.ph='loose';const off=S.mode!=='shoot'&&Math.random()<.24+G.sk.ath/500;
  if(S.dkc){S.ph='wait';S.tries++;if(S.tries>=3)return endDunk(true);const ck=$('#ck');if(ck)ck.textContent=(S.tries+1)+'/3';return later(()=>{if(!S)return;const me=S.me;me.x=S.tries%2?-6:6;me.y=30;me.vx=me.vy=0;me.z=0;me.hang=0;me.hold=true;S.ball.own=me;S.ball.fl=null;S.ball.inNet=false;S.ph='live';S.dunk=null;S.shot=null;S.dir=null},500)}
  if(S.mode==='shoot'){S.ph='wait';return nextDrillShot()}
  const side=off?[S.me,...S.mates]:S.defs,who=side.sort((a,c)=>near(a,b)-near(c,b))[0];
  if(!off){who.hold=true;b.own=who;b.fl=null;bxe(who,'reb');return end(S.looseKind==='block'?'block':S.shot&&S.shot.mine?'miss':'matemiss')}
  if(who===S.me)S.st.reb=(S.st.reb||0)+1;else bxe(who,'reb');S.lastPasser=null;call('Offensive rebound!','small');sfx('good');S.clock=Math.max(S.clock,14);b.fl=null;b.vx=b.vy=b.vz=0;S.looseKind=null;S.dunkRoll=null;
  if(who===S.me){S.me.hold=true;b.own=S.me;S.ph='live';S.dir=null}else{catchBall(who,null)}}
/* ---------- passing ---------- */
function tapPass(m){if(!m||S.ph!=='live'||S.meter||!S.me.hold)return;passTo(S.me,m)}
function passTo(from,to){const b=S.ball;from.hold=false;from.twoH=false;from.passT=S.t;b.own=null;S.ph='pass';S.lastPasser=from;S.callFor=null;
  const lead=.45,tx=to.x+to.vx*lead,ty=to.y+to.vy*lead,p0={x:from.x+(tx-from.x)*.08,y:from.y+(ty-from.y)*.08,z:4.3},d=hyp(tx-p0.x,ty-p0.y),sp=42+G.sk.pas*.14,T=Math.max(.22,d/sp);
  let ic=null;if(S.mode==='game'){for(const df of S.defs){if(df.stumble>S.t)continue;const t=clamp(((df.x-p0.x)*(tx-p0.x)+(df.y-p0.y)*(ty-p0.y))/(d*d||1),0,1),px=p0.x+(tx-p0.x)*t,py=p0.y+(ty-p0.y)*t,dd=hyp(df.x-px,df.y-py);
    if(dd<1.7&&t>.15&&t<.9){const pi=(.32+G.tier*.08)*L().def*(1.7-dd)/1.7*(1-(from===S.me?G.sk.pas:55)/230);if(Math.random()<pi){ic={u:t,d:df};break}}}}
  b.x=p0.x;b.y=p0.y;b.z=p0.z;b.fl={t0:S.t,T,p0,p1:{x:tx,y:ty,z:4},vz:(4-4.3+GRAV*T*T/2)/T,pass:{from,to,ic}};sfx('tap')}
function catchBall(to,from){const b=S.ball;b.own=to;to.hold=true;S.dunkRoll=null;
  if(to===S.me){S.ph='live';S.dir=null;S.hand=1}else{S.ph='mate';S.holder=to;S.holdT=S.t;S.holdDur=rnd(.9,1.8);if(from===S.me&&!G.tips.call&&S.mode==='game'){G.tips.call=1;setTip('Move to get open, then press Pass to call for it back.',3400)}}}
function mateShoot(m){S.msh={m,kind:toHoop(m)<8.5?'lay':'jump',t0:S.t};m.shoot=0;S.ph='shot'}
/* a team-mate's shot: gather, rise, release */
function mateShotTick(){const Q=S.msh;if(!Q)return;const m=Q.m,f=(S.t-Q.t0)/(Q.kind==='lay'?.55:.75);m.shotK=Q.kind;m.shoot=clamp(f,.01,1);m.z=2.1*Math.sin(seg(f,Q.kind==='lay'?.25:.5,1)*Math.PI*.5);Object.assign(S.ball,toWorld(m,shotBall(Q.kind,m.shoot)));if(f>=1){S.msh=null;shoot(m,Q.kind,.3);m.z=0}}
/* ---------- end of the possession ---------- */
/* once the play is dead everyone slows down and reacts */
function coast(dt){for(const p of allPl()){if(p.hang>S.t)continue;accel(p,0,0,14,dt);if(p.def){p.def=false;p.contest=false}}}
/* players near the ball go up for a rebound */
function boards(){if(S.ph!=='loose'||S.mode==='shoot')return;const b=S.ball;for(const T of[[S.me,...S.mates],[...S.defs,...offence()]]){const p=T.slice().sort((a,c)=>near(a,b)-near(c,b))[0];if(!p||near(p,b)>7)continue;p.reb=S.t+.3;if(p.hopT==null&&!(p.hopL>S.looseT)&&S.t-S.looseT>.42&&!p.air){p.hopT=S.t;p.hopL=S.t}}}
/* who celebrates, who drops their head, and how loud the building gets */
function react(good,star,k){const home=S.home&&S.me.code===S.home.code,us=[S.me,...S.mates],them=[...S.defs,...offence()];S.cheerTo=good===home?(k==='three'||k==='flex'?.95:.7):.16;
  for(const p of us)p.cele=good?{t:S.t+(p===star?.55:rnd(.4,1)),k:p===star?k:'clap'}:Math.random()<.5?{t:S.t+rnd(.5,1),k:'down'}:null;for(const p of them)p.cele=good?Math.random()<.6?{t:S.t+rnd(.4,1),k:'down'}:null:{t:S.t+(p===star?.5:rnd(.4,1)),k:p===star?k:'clap'}}
/* finish, with a replay first when there was something worth seeing again */
/* a timer that waits while the pause menu is open */
function later(fn,ms){setTimeout(function go(){$('.ov')&&S?setTimeout(go,200):fn()},ms)}
function wrapUp(r,ms){const rp=wantReplay();if(!rp)return later(()=>{if(S&&S.res===r)finish(r)},ms);later(()=>{if(S&&S.res===r)startReplay(rp,()=>{if(S&&S.res===r)finish(r)})},Math.max(1300,ms-500))}
function end(kind,keepCall){if(S.ph==='over')return;S.ph='over';S.meter=null;S.me.shoot=0;const st=S.st;
  {const made=['make','assist','matemake'].includes(kind),s0=S.shot;react(made,made?S.shooter:null,made&&s0.three?'three':made&&s0.kind==='dunk'?'flex':'pump')}
  const pts=kind==='make'||kind==='assist'||kind==='matemake'?S.shot.pts+(S.shot.and1&&S.ft?1:0):0;
  S.res={kind,pts,them:0,st:{...st},dst:S.dst?{...S.dst}:null,fast:!!S.fast,and1:S.shot&&S.shot.and1};
  if(!keepCall){const msg={steal:'Stolen!',clock:'Shot clock!',miss:'Defensive rebound',matemiss:'They rebound',block:'Their ball'}[kind];if(msg)setTimeout(()=>call(msg,'small bad'),kind==='steal'||kind==='clock'?0:450)}
  const r=S.res;wrapUp(r,1900)}
function finish(res){const done=S&&S.done;if(res&&S){res.hintsLeft=S.hints;res.ev=S.ev||[]}stopLoop();removeEventListener('resize',onResize);S=null;freeFigs();keys.clear();document.body.classList.remove('wide','oncourt');done&&done(res)}
function endDunk(miss){S.ph='over';const r={kind:'drill',miss,tries:Math.max(1,S.tries),q:S.dq?S.dq[0]:-1,green:S.dq?S.dq[1]:false};S.res=r;if(miss)call('Out of tries','bad');wrapUp(r,1800)}
/* contest balls come quickly: the next one is ready as soon as the last has landed */
function nextDrillShot(){later(()=>{if(!S||S.ph==='over')return;S.shots++;const ck=$('#ck');if(ck&&!S.con)ck.textContent=5-S.shots;if(S.shots>=(S.con?25:5)||S.con&&S.clock<=0)return endDrill();const [x,y]=DRILL_SPOTS[S.con?Math.floor(S.shots/5):S.shots];if(S.con&&S.shots%5===4)pop('Money ball','#ffd23f');const me=S.me;me.x=x;me.y=y;me.vx=me.vy=0;me.z=0;me.hold=true;S.ball.own=me;S.ball.inNet=false;S.ph='live';S.dir=null;S.shot=null},S.con?(S.shots%5===4?420:60):700)}
function endDrill(){if(S.ph==='over')return;S.ph='over';const r=S.mode==='shoot'?{kind:'drill',made:S.made,score:S.score}:{kind:'drill',beats:S.beats,lives:S.lives};S.res=r;call(S.con?`${S.score} points`:S.mode==='shoot'?`${S.made} of 5`:`${S.beats} crossovers`);later(()=>{if(S&&S.res===r)finish(r)},1500)}
/* ---------- hints ---------- */
function hint(){if(!S||S.ph==='intro'||S.ph==='over')return;if(S.hints<=0){toast('No hints left this game.');return}
  const me=S.me;let t;
  if(S.mode==='shoot')t='Let go when the marker is inside the green band, near the top. Perfect timing makes most shots.';
  else if(S.mode==='def')t=defHint();
  else if(S.mode==='handle')t='Wait for the red !, then snap the stick hard the other way. Keep the ball on the side away from him.';
  else if(S.ph==='mate'){t=nearestDef(me).dist>3.4?'You are open: press Pass to call for the ball.':'Cut towards the hoop or out to the corner to lose your man, then call for it.'}
  else if(S.ph!=='live')return;
  else{const lane=S.defs.every(d=>{const dx=HOOP.x-me.x,dy=HOOP.y-me.y,l2=dx*dx+dy*dy,u=clamp(((d.x-me.x)*dx+(d.y-me.y)*dy)/l2,0,1);return hyp(d.x-(me.x+dx*u),d.y-(me.y+dy*u))>2.4||u<.05}),open=nearestDef(me).dist>4.4,bm=bestMate(),bo=bm?nearestDef(bm).dist:0;
    if(lane&&toHoop(me)<21){t='The lane is open! Push the stick all the way towards the hoop, then hold Shoot near the rim.';S.arrow=S.t+2.6}
    else if(open&&toHoop(me)<25){t=`You are open${isThree(me)?' for three':''}: hold Shoot and let go in the green.`}
    else if(bm&&bo>5){t=`Number ${bm.num} is open: tap him or press Pass.`;S.showOpen=S.t+3;bm.flash=S.t+2}
    else t='He is all over you. Wait for the red !, snap the stick the other way to cross him, then go.'}
  if(S.hints<50)S.hints--;$('#hintB').textContent=hintLabel();setTip(t,4200);sfx('hint')}
/* the arc runs from below your hip round to above your head; the top notch is the release point */
function drawMeter(g,p){const m=S.meter||S.lastM;if(!m)return;const live=!!S.meter,Q=S.lastQ,mp=proj(p.x,p.y,hgt(p)+3.6),k=mp[2],R=clamp(k*3.4,44,120),cx=mp[0]+k*.4,cy=mp[1];
  const A0=1.05,A1=-1.2,span=A1-A0,TOP=1.12,ang=u=>A0+span*clamp(u/TOP,0,1),lw=clamp(k*.5,8,17);
  const f=live?(S.t-m.t0)/m.T:Q.f,fill=clamp(f/m.c,0,TOP),g0=(m.c-m.win/2)/m.c,g1=(m.c+m.win/2)/m.c;
  const fade=live?1:clamp((1-(S.t-Q.t))*2.2,0,1);g.save();g.globalAlpha=fade;g.lineCap='round';
  // track
  g.strokeStyle='rgba(0,0,0,.62)';g.lineWidth=lw+5;g.beginPath();g.arc(cx,cy,R,A0,A1,true);g.stroke();
  g.strokeStyle='rgba(255,255,255,.16)';g.lineWidth=lw;g.beginPath();g.arc(cx,cy,R,A0,A1,true);g.stroke();
  // Easy shows the green window; every level shows the notch at the top
  if(G.lvl==='easy'){g.strokeStyle='rgba(63,212,122,.45)';g.lineCap='butt';g.beginPath();g.arc(cx,cy,R,ang(g0),ang(g1),true);g.stroke();g.lineCap='round'}
  // the fill: white while rising, green on a green release, dulled on a miss-timed one
  const col=!live&&Q.green?'#3fd47a':!live?(Q.q>=0?'#f4e6a1':'#ff8f8f'):'#ffffff';
  if(fill>0){if(!live&&Q.green){g.shadowColor='#3fd47a';g.shadowBlur=18}g.strokeStyle=col;g.lineWidth=lw;g.beginPath();g.arc(cx,cy,R,A0,ang(fill),true);g.stroke();g.shadowBlur=0}
  const nt=ang(1),ni=R-lw*.9,no=R+lw*.9;g.strokeStyle='#3fd47a';g.lineWidth=3;g.lineCap='butt';g.beginPath();g.moveTo(cx+Math.cos(nt)*ni,cy+Math.sin(nt)*ni);g.lineTo(cx+Math.cos(nt)*no,cy+Math.sin(nt)*no);g.stroke();
  if(!live){const big=Q.green,fs=Math.round(clamp(k*(big?1.5:1.1),big?24:17,40));g.font=`italic 900 ${fs}px "Barlow Condensed",sans-serif`;g.textAlign='left';g.textBaseline='middle';
    const right=cx+R+lw+fs*4.5<W,tx=right?cx+R+lw:cx+R*.3,ty=right?cy-R*.6:cy-R-fs;g.lineWidth=4;g.strokeStyle='#000';g.strokeText(Q.txt.toUpperCase(),tx,ty);g.fillStyle=big?'#3fd47a':Q.q>=0?'#ffd23f':'#ff6b6b';g.fillText(Q.txt.toUpperCase(),tx,ty)}
  g.restore()}

/* ---------- dribble moves: the Move button plus the stick's direction ----------
   sideways: crossover (or behind the back when the ball is already on that side)
   back, away from the hoop: step-back, room for a jumper and a wider green window
   towards the hoop: spin past a defender in your face, or a hesitation burst when he is off you */
function moveKind(){const me=S.me,v=stickVec(),hx=HOOP.x-me.x,hy=HOOP.y-me.y,hl=hyp(hx,hy)||1,n=nearestDef(me);
  if(v.m<.3)return'cross';const fw=(v.x*hx+v.y*hy)/hl/(v.m||1);
  if(fw<-.5)return'step';if(fw>.55)return n.dist<4.2?'spin':'hesi';const side=Math.sign(v.x)||1;return side===S.hand?'behind':'cross'}
const moveName=k=>({cross:'Cross',behind:'Behind',step:'Step-back',spin:'Spin',hesi:'Hesi'})[k];
function doMove(){if(!S||S.ph!=='live'||!S.me.hold||S.meter||S.anim||S.t<(S.mvCd||0))return;const me=S.me,kind=moveKind(),n=nearestDef(me),d=n.d&&n.dist<5&&!(n.d.stumble>S.t)?n.d:null;
  S.recent=(S.recent||[]).filter(t=>S.t-t<2.2);const spam=S.recent.length*.13;S.recent.push(S.t);S.mvCd=S.t+.45;S.st.moves=(S.st.moves||0)+1;
  G.energy=Math.max(0,G.energy-.35);const hnd=G.sk.hnd;let p=clamp(.4+hnd/170+L().bonus*1.5-G.tier*.04-spam+(d&&d.wind!=null?.15:0),.12,.93);if(kind==='spin')p-=.06;if(kind==='hesi')p+=.05;
  const ok=!d||Math.random()<p,hx=HOOP.x-me.x,hy=HOOP.y-me.y,hl=hyp(hx,hy)||1,ux=hx/hl,uy=hy/hl;sfx('slide');
  if(kind==='cross'||kind==='behind'){S.xoT=S.t;S.hand=-S.hand;S.dipT=S.t+.1;S.behind=kind==='behind'?S.t:null}
  if(kind==='step')S.anim={k:'step',t0:S.t,T:.3,x0:me.x,y0:me.y,dx:-ux*3.4,dy:-uy*3.4};
  if(kind==='spin'){const sx=d?Math.sign(me.x-d.x)||1:1,tx=d?d.x+ux*1.7+(-uy)*sx*1.6:me.x+ux*3,ty=d?d.y+uy*1.7+ux*sx*1.6:me.y+uy*3;S.anim={k:'spin',t0:S.t,T:.42,x0:me.x,y0:me.y,dx:tx-me.x,dy:ty-me.y,ok,yaw0:me.yaw,dir:sx}}
  if(kind==='hesi'){S.dipT=S.t+.28;S.burstT=S.t+.95}
  const label=kind==='cross'?pick(['Crossover!','Between the legs!']):{behind:'Behind the back!',step:'Step-back!',spin:'Spin move!',hesi:'Hesitation!'}[kind];
  if(!d){call(label,'small');if(kind!=='step'&&kind!=='hesi')S.burstT=S.t+.5;return}
  if(ok){const ank=Math.random()<.14*(hnd/60)*(kind==='step'?.5:1);d.wind=null;d.warn=false;d.reach=null;d.stumble=S.t+(ank?1.8:kind==='step'?.75:kind==='hesi'?.5:.9);d.cool=S.t+1.8;if(ank){d.fall=S.t;S.hl={k:'ank',t:S.t+.35,who:me}}
    if(kind==='step')S.sbT=S.t+1.5;if(kind!=='step')S.burstT=S.t+.7;S.st.cross++;S.beats++;bxe(me,'moves');
    call(ank?'ANKLES!':label,ank?'':'small');sfx('good');vib(ank?40:18);if(d.wind!=null||ank)ach('cross');if(ank)ach('cross')}
  else{call(kind==='spin'?'Cut off':'He stays in front','small bad');S.dipT=S.t+.35;
    if(kind==='spin'&&Math.random()<.3*(1-hnd/110)){sfx('bad');S.ball.own=d;d.hold=true;me.hold=false;S.st.to++;bxe(me,'to');bxe(d,'stl');setTimeout(()=>call('Stripped!','bad'),300);return end('steal',true)}}}
function animTick(){const A0=S.anim,me=S.me,u=clamp((S.t-A0.t0)/A0.T,0,1),e=u<.5?2*u*u:1-2*(1-u)*(1-u);me.x=A0.x0+A0.dx*e;me.y=A0.y0+A0.dy*e;me.vx=A0.dx/A0.T*.3;me.vy=A0.dy/A0.T*.3;
  if(A0.k==='step')me.z=Math.sin(u*Math.PI)*.55;if(u>=1){me.z=0;S.anim=null}}
/* box-score events, applied to the game's box when the possession ends */
function bxe(p,f,n){if(!S)return;(S.ev=S.ev||[]).push([p.team==='us'?'us':'them',p.isMe?-1:p.rid,f,n||1])}
