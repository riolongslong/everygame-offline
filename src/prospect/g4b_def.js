/* =================== DEFENCE ===================
   They have the ball and you guard their ball handler. Stay between him and the hoop with the stick,
   slide when the red arrow shows which way he is going, Steal when the ball is on your side,
   and Contest (jump) as he rises to shoot. A steal turns into a fast break the other way. */
const offence=()=>S.off||[],allPl=()=>[S.me,...S.mates,...S.defs,...offence()];
function setupDef(o,us,them){const me=S.me,R=o.roster||{};me.hold=false;me.def=true;S.ph='intro';
  const h=person(rnd(-7,7),rnd(23.5,25.5),{team:'them',kit:them.kit,trim:them.trim,code:o.them.code,rid:R.them?R.them[0]:null,num:R.nums?R.nums[0]:ri(0,45),...lineLook(R.tL&&R.tL[0]),hold:true,think:.8});
  const sp=SPOTS_FOR(h),off=[h,...sp.map(([x,y],i)=>person(x,y,{team:'them',kit:them.kit,trim:them.trim,code:o.them.code,spot:[x,y],cutT:rnd(1.5,5),rid:R.them?R.them[i+1]:null,num:R.nums?R.nums[i+1]:ri(0,45),...lineLook(R.tL&&R.tL[i+1])}))];
  S.off=off;S.holder=h;S.ball.own=h;S.ball.x=h.x;S.ball.y=h.y;S.dph=0;
  const gp=(m,gap)=>{const l=toHoop(m)||1;return[m.x+(HOOP.x-m.x)/l*gap,m.y+(HOOP.y-m.y)/l*gap]};
  [me.x,me.y]=gp(h,3.4);me.man=h;me.tx=me.x;me.ty=me.y;
  S.mates=off.slice(1).map((m,i)=>{const [x,y]=gp(m,4);return person(x,y,{team:'us',kit:us.kit,trim:us.trim,code:o.us.code,def:true,man:m,rid:R.us?R.us[i]:null,num:R.unums?R.unums[i]:ri(0,45),...lineLook(R.uL&&R.uL[i])})});
  S.defs=[];S.dst={stl:0,blk:0,reb:0,pf:0,forced:0};S.clock=14}
function bindDef(){const s=$('#bSteal'),c=$('#bCont');
  s&&s.addEventListener('pointerdown',e=>{e.preventDefault();begin();reachSteal()});
  c&&c.addEventListener('pointerdown',e=>{e.preventDefault();begin();c.classList.add('on');contest()});c&&c.addEventListener('pointerup',()=>c.classList.remove('on'))}
/* where you should stand: on the line from your man to the hoop, a few feet off him */
function guardSpot(m){const l=toHoop(m)||1,gap=toHoop(m)<10?2.2:3.1;return{x:m.x+(HOOP.x-m.x)/l*gap,y:m.y+(HOOP.y-m.y)/l*gap}}
/* how well a defender is placed against the ball: along > 0 means between him and the hoop */
function guardOn(d,m){const l=toHoop(m)||1,ux=(HOOP.x-m.x)/l,uy=(HOOP.y-m.y)/l,rx=d.x-m.x,ry=d.y-m.y;return{along:rx*ux+ry*uy,lat:Math.abs(rx*uy-ry*ux),dist:hyp(rx,ry)}}
const ballGuard=()=>{const h=S.holder;if(!h)return null;let best=null,bd=99;for(const d of[S.me,...S.mates]){const q=near(d,h);if(q<bd){bd=q;best=d}}return best};
function defUpdate(dt){const me=S.me,b=S.ball,Lv=L();
  if(S.ph==='over'){coast(dt);stepBall(dt);allPl().forEach(p=>{p.warn=false});return}
  if(['dlive','dshot','pass'].includes(S.ph)){S.clock-=dt;const ck=$('#ck');if(ck){ck.textContent=Math.max(0,Math.ceil(S.clock));ck.classList.toggle('lo',S.clock<=5)}
    if(S.clock<=0&&S.ph==='dlive'){sfx('buzzer');S.dst.forced++;call('Shot clock violation!','');return dEnd('dclock')}}
  // you: slide with the stick; a contest jump leaves you in the air for a moment
  const v=stickVec();if(me.air){const e=(S.t-me.air)/.78;me.z=Math.max(0,Math.sin(Math.min(1,e)*Math.PI))*(2.2+G.sk.ath*.012);me.contest=e<1;accel(me,me.vx*.5,me.vy*.5,8,dt);if(e>=1){me.air=null;me.z=0;me.contest=false}}
  else if(me.offT>S.t)accel(me,0,0,10,dt);
  else{const sp=mySpeed()*(v.m>.92?1.3:Math.max(.35,v.m))*.98;if(v.m>.12)accel(me,v.x*sp,v.y*sp,30,dt);else accel(me,0,0,34,dt)}
  me.reach=me.reachT>S.t?me.reach:null;
  handlerTick(dt);offBallTick(dt);dMatesTick(dt);collide();boards();
  // the ball
  if(b.own){const o=b.own;if(o.hold&&S.ph!=='dshot'){S.dph+=dt*Math.PI*2*(1.4+o.spd*.07);const s=Math.sin(S.dph);dribAt(o,o.bh||1,Math.abs(s))}
    else if(S.ph==='dshot')Object.assign(b,toWorld(o,shotBall(S.dsh.kind,o.shoot||0)))}
  else stepBall(dt)}
/* their ball handler: probes, telegraphs a drive, attacks a gap, pulls up when open, kicks it out */
function handlerTick(dt){const h=S.holder,me=S.me,Lv=L();if(!h||S.ph!=='dlive'&&S.ph!=='dshot')return;
  if(S.ph==='dshot')return shotTick(dt);
  const gd=ballGuard(),go=guardOn(gd,h),inFront=go.along>.5&&go.lat<2.3&&go.dist<5.5,dSp=(7.6+S.oppStr*.03)*Lv.def,str=S.oppStr;
  h.think-=dt;
  if(h.plan&&h.plan.k==='tele'){h.warn=true;if(S.t>=h.plan.go){h.warn=false;h.plan={k:'drive',s:h.plan.s,until:S.t+1.1}}seek(h,h.x,h.y,1,12,dt);return}
  if(h.plan&&h.plan.k==='drive'){const l=toHoop(h)||1,ux=(HOOP.x-h.x)/l,uy=(HOOP.y-h.y)/l,s=h.plan.s,tx=h.x+(ux*.75-uy*s*.85)*6,ty=h.y+(uy*.75+ux*s*.85)*6;
    // run into a defender squared up in front and the drive dies
    if(inFront&&go.dist<1.7&&go.along>.6&&!(gd.offT>S.t)){h.plan=null;h.think=rnd(.5,.9);if(gd===me){pop('Cut off!','#3fd47a');S.dst.cut=(S.dst.cut||0)+1}accel(h,0,0,30,dt);return}
    seek(h,toHoop(h)<7?HOOP.x:tx,toHoop(h)<7?HOOP.y+1.5:ty,dSp*1.12,24,dt);
    if(toHoop(h)<6.2)return startShot(h,'lay');if(S.t>h.plan.until){h.plan=null;h.think=.2}return}
  if(h.plan&&h.plan.k==='fake'){h.shotK='jump';h.shoot=Math.min(.45,(S.t-h.plan.t0)*2);if(S.t-h.plan.t0>.38){h.shoot=0;h.z=0;const bit=me.air&&S.t-me.air<.6;h.plan=bit?{k:'drive',s:Math.sign(h.x-me.x)||1,until:S.t+1.2}:null;h.think=bit?0:.3;if(bit)call('Bit on the pump fake','small bad')}return}
  // probing: drift side to side at the top
  const px=clamp(h.x+Math.sin(S.t*1.3+h.num)*2,-18,18),py=clamp(h.y,21,25.5);seek(h,px,py,3,10,dt);
  if(h.think>0)return;h.think=rnd(.45,.8);
  const open=go.dist>5.2||go.along<-.3,dist=toHoop(h);
  if(S.clock<2.6)return startShot(h,dist<8?'lay':'jump');
  if(!inFront&&dist<23&&Math.random()<.7){h.plan={k:'drive',s:Math.sign(h.x-gd.x)||1,until:S.t+1.2};return}
  if(open&&dist<25&&Math.random()<.55+str/400)return startShot(h,'jump');
  const mate=offence().filter(m=>m!==h).map(m=>({m,o:Math.min(...[S.me,...S.mates].map(d=>near(d,m)))})).sort((a,c)=>c.o-a.o)[0];
  if(mate&&mate.o>5&&Math.random()<.5&&laneRiskD(h,mate.m)<.5)return dPass(h,mate.m);
  if(go.dist<3.2&&Math.random()<.2)return void(h.plan={k:'fake',t0:S.t});
  if(Math.random()<.55){const s=Math.random()<.5?-1:1;h.plan={k:'tele',s,go:S.t+Lv.wind*(.9-G.tier*.08)};h.bh=s;if(!G.tips.dslide&&S.mode==='def'){G.tips.dslide=1;setTip('The red arrow shows where he is going. Slide that way to stay in front.',3600)}}}
function laneRiskD(a,c){let r=0;for(const d of[S.me,...S.mates]){const t=clamp(((d.x-a.x)*(c.x-a.x)+(d.y-a.y)*(c.y-a.y))/((c.x-a.x)**2+(c.y-a.y)**2||1),0,1),dd=hyp(d.x-(a.x+(c.x-a.x)*t),d.y-(a.y+(c.y-a.y)*t));if(dd<2&&t>.1&&t<.92)r=Math.max(r,(2-dd)/2)}return r}
function offBallTick(dt){const mSp=7+S.oppStr*.02;for(const m of offence()){if(m===S.holder)continue;if(!m.spot)m.spot=[clamp(m.x,-20,20),clamp(m.y,6,28)];m.cutT=(m.cutT||0)-dt;
  if(m.cutT<=0){m.cutT=rnd(2.4,4.2);if(!m.cut&&Math.random()<.25&&S.ph==='dlive'&&!offence().some(o=>o.cut)){m.cut={x:m.x<0?-3:3,y:rnd(6,9)}}else{m.cut=null;const opts=[[-20.5,5.5],[20.5,5.5],[-17,20],[17,20],[0,27.5],[-10,4.5],[10,4.5],[-9.5,26],[9.5,26]].filter(s=>S.holder&&hyp(s[0]-S.holder.x,s[1]-S.holder.y)>8&&offence().every(o=>o===m||hyp(s[0]-o.x,s[1]-o.y)>6));if(opts.length)m.spot=pick(opts)}}
  const tg=m.cut||{x:m.spot[0],y:m.spot[1]};seek(m,tg.x,tg.y,m.cut?mSp:mSp*.55,16,dt);if(m.cut&&hyp(m.x-m.cut.x,m.y-m.cut.y)<1)m.cut=null}}
/* your team-mates guard their men, and one steps across to help when the ball beats you */
function dMatesTick(dt){const Lv=L(),h=S.holder,sp=(7+S.oppStr*.02)*(G.lvl==='easy'?1.05:1);let helper=null;
  if(h&&S.ph==='dlive'&&h.plan&&h.plan.k==='drive'&&toHoop(h)<15){const g=guardOn(S.me,h);if(g.along<.3||g.dist>3.5)helper=S.mates.slice().sort((a,c)=>near(a,h)-near(c,h))[0]}
  for(const d of S.mates){const m=d.man;let t;if(S.ph==='shot'||S.ph==='loose'){t={x:d.x+(HOOP.x-d.x)*.3,y:d.y+(HOOP.y+3.5-d.y)*.3}}
    else if(d===helper){const l=toHoop(h)||1;t={x:h.x+(HOOP.x-h.x)/l*2.2,y:h.y+(HOOP.y-h.y)/l*2.2};if(!S.helpSaid){S.helpSaid=1;shout(d,'Help!')}}
    else if(m===h)t=guardSpot(m);
    else{const l=toHoop(m)||1,gap=4+(h?Math.min(5,near(m,h)*.15):3);t={x:m.x+(HOOP.x-m.x)/l*gap,y:m.y+(HOOP.y-m.y)/l*gap};if(h){const k=near(m,h)||1;t.x+=(h.x-m.x)/k*1.4;t.y+=(h.y-m.y)/k*1.4}}
    const f=Math.min(1,dt/Lv.lag);d.tx+=(t.x-d.tx)*f;d.ty+=(t.y-d.ty)*f;seek(d,d.tx,d.ty,sp,20,dt);d.contest=false}}
/* their shot: a short rise you can contest; release decides the make with your contest */
function startShot(h,kind){S.ph='dshot';h.plan=null;h.warn=false;S.dsh={p:h,kind,t0:S.t,T:kind==='lay'?.5:.74};sfx('tap');
  if(G.lvl==='easy'||!G.tips.dcont){G.tips.dcont=1;call('Contest!','small')}}
function shotTick(dt){const D=S.dsh,h=D.p,e=(S.t-D.t0)/D.T;h.shotK=D.kind;h.shoot=clamp(e,.01,1);h.z=(D.kind==='lay'?1.8:2.1)*Math.sin(seg(e,D.kind==='lay'?.25:.5,1)*Math.PI*.5);
  if(D.kind==='lay'){const l=toHoop(h)||1;seek(h,HOOP.x,HOOP.y+1.2,6,20,dt)}else accel(h,0,0,30,dt);
  if(e<1)return;
  // the release: who is on him, and are they in the air?
  let best=null,bd=99;for(const d of[S.me,...S.mates]){const q=near(d,h);if(q<bd){bd=q;best=d}}
  const jumping=best&&(best.contest||best.z>.6),d=toHoop(h),three=isThree(h)&&D.kind==='jump',me=S.me,mine=best===me;
  let c=(D.kind==='lay'?.68:d<12?.53:d<18?.48:d<22.5?.45:three?.41:.44)+(G.lvl==='hard'?.09:G.lvl==='easy'?0:.07);c+=(S.oppStr-55)*.004-L().bonus;
  let tag;if(bd<2.8&&jumping){c*=.42;tag='Smothered!'}else if(bd<2.2){c*=.66;tag='Contested'}else if(bd<3.6){c*=.8;tag='Contested'}else if(bd>6){c*=1.12;tag='Wide open'}
  if(mine&&tag)pop(tag,tag==='Wide open'?'#ff6b6b':'#3fd47a');
  // a block, or a foul for jumping into him
  if(jumping&&bd<2.4){const bp=(D.kind==='lay'?.3:.15)*(.6+(mine?G.sk.ath:50)/100)*(1-bd/2.4)+.05;
    if(Math.random()<bp){h.shoot=0;h.z=0;const b=S.ball;b.own=null;h.hold=false;b.x=h.x;b.y=h.y-.6;b.z=8;b.vx=rnd(-10,10);b.vy=rnd(4,10);b.vz=rnd(2,5);b.fl=null;S.shot={def:true,make:false,pts:0};
      if(mine){S.dst.blk++;call(pick(['Blocked!','Get that out of here!','Rejected!']));sfx('hit');vib(40);ach('block');S.hl={k:'block',t:S.t,who:me}}else{bxe(best,'blk');call('Blocked!','small')}
      S.ph='loose';S.looseT=S.t;S.looseKind='dblock';return}
    if(bd<1.15&&Math.random()<.22){h.shoot=0;h.z=0;if(mine)S.dst.pf++;else bxe(best,'pf');const ft=(Math.random()<.72)+(Math.random()<.72);call(`Foul! ${ft} of 2 free throws`,'small bad');sfx('whistle');S.ftThem=ft;if(h.rid!=null){bxe(h,'fta',2);bxe(h,'ftm',ft);bxe(h,'pts',ft)}return dEnd('dfoul')}}
  const make=Math.random()<clamp(c,.06,.85);launchD(h,D.kind,make,three)}
/* the flight reuses the court's ball physics: S.shot.def routes the result back here */
function launchD(h,kind,make,three){const b=S.ball;b.own=null;h.hold=false;h.twoH=false;h.shoot=0;h.relT=S.t;h.relK=kind;S.ph='shot';S.shooter=h;
  S.shot={def:true,mine:false,pts:three?3:2,three,make,kind,swish:make&&Math.random()<.45,t:S.t};
  const rel=toWorld(h,shotBall(kind,1)),d=hyp(HOOP.x-rel.x,HOOP.y-rel.y);let tgt,then;
  if(make){if(S.shot.swish||kind==='lay'){tgt={x:HOOP.x,y:HOOP.y,z:HOOP.z+.15};then='swish'}else{const a=rnd(0,7);tgt={x:HOOP.x+Math.cos(a)*RIM,y:HOOP.y+Math.sin(a)*RIM,z:HOOP.z+.2};then='rimin'}}
  else{const a=Math.atan2(rel.y-HOOP.y,rel.x-HOOP.x)+(Math.random()<.5?rnd(-.6,.6):Math.PI+rnd(-.7,.7));tgt={x:HOOP.x+Math.cos(a)*RIM*1.05,y:HOOP.y+Math.sin(a)*RIM*1.05,z:HOOP.z+.2};then='out'}
  const T=(kind==='lay'?.55:.78)+d*.019,vz=(tgt.z-rel.z+GRAV*T*T/2)/T;b.x=rel.x;b.y=rel.y;b.z=rel.z;b.fl={t0:S.t,T,p0:rel,p1:tgt,vz,then};sfx('swish');h.z=0}
function dPass(from,to){const b=S.ball;from.hold=false;from.twoH=false;from.passT=S.t;b.own=null;S.ph='pass';
  const tx=to.x+to.vx*.4,ty=to.y+to.vy*.4,p0={x:from.x+(tx-from.x)*.08,y:from.y+(ty-from.y)*.08,z:4.3},d=hyp(tx-p0.x,ty-p0.y),T=Math.max(.24,d/44);
  let ic=null;for(const df of S.mates){const t=clamp(((df.x-p0.x)*(tx-p0.x)+(df.y-p0.y)*(ty-p0.y))/(d*d||1),0,1),dd=hyp(df.x-(p0.x+(tx-p0.x)*t),df.y-(p0.y+(ty-p0.y)*t));
    if(dd<1.6&&t>.15&&t<.9&&Math.random()<.35*(1.6-dd)/1.6){ic={u:t,d:df};break}}
  b.x=p0.x;b.y=p0.y;b.z=p0.z;b.fl={t0:S.t,T,p0,p1:{x:tx,y:ty,z:4},vz:(4-4.3+GRAV*T*T/2)/T,pass:{from,to,ic,def:true}};sfx('tap')}
/* your buttons */
function reachSteal(){const me=S.me;if(!S||S.mode!=='def'||me.air||S.t<(me.stCd||0))return;me.stCd=S.t+.85;const b=S.ball;
  me.reach={s:b.x<me.x?-1:1,x:clamp(b.x-me.x,-2,2)};me.reachT=S.t+.3;sfx('slide');
  // a pass in the air near you
  if(S.ph==='pass'&&hyp(b.x-me.x,b.y-me.y)<2.6&&b.z<7){if(Math.random()<.5+G.sk.ath/300)return dSteal('Picked off!');return}
  const h=S.holder;if(S.ph!=='dlive'||!h)return;const dh=near(me,h),db=hyp(b.x-me.x,b.y-me.y);
  if(dh>3.4){me.offT=S.t+.25;return}
  const p=clamp(.1+G.sk.hnd/420+G.sk.ath/700+(db<2.2?.12:0)+(h.plan&&h.plan.k==='tele'?.06:0)-G.tier*.03+L().bonus,.04,.48);
  if(Math.random()<p)return dSteal(pick(['Stolen!','Picked his pocket!','Steal!']));
  if(dh<1.7&&Math.random()<.28){S.dst.pf++;call('Reach-in foul','small bad');sfx('whistle');S.clock=Math.max(S.clock,10);h.plan=null;h.think=.6;return}
  // a lunge that misses leaves you off balance: he goes by
  me.offT=S.t+.4;if(dh<3&&Math.random()<.6){h.plan={k:'drive',s:Math.sign(h.x-me.x)||1,until:S.t+1.2};call('Off balance','small bad')}}
function contest(){const me=S.me;if(!S||S.mode!=='def'||me.air||S.t<(me.jCd||0))return;me.air=S.t;me.jCd=S.t+1;sfx('tap');
  if(S.ph==='dlive'&&S.holder&&!(S.holder.plan&&S.holder.plan.k==='fake')&&near(me,S.holder)<4){const h=S.holder;if(Math.random()<.5){h.plan={k:'drive',s:Math.sign(h.x-me.x)||1,until:S.t+1.1};call('Jumped too early','small bad')}}}
/* a steal: the ball is yours and the possession flips into a fast break */
function dSteal(t){const me=S.me,b=S.ball,h=S.holder||(b.fl&&b.fl.pass&&b.fl.pass.from);S.dst.stl++;call(t);sfx('good');vib(40);ach('steal');
  if(h){h.hold=false;h.stumble=S.t+.8}if(h&&h.rid!=null)bxe(h,'to');
  b.fl=null;b.own=me;me.hold=true;me.def=false;me.air=null;me.z=0;me.reach=null;S.holder=null;
  // flip the sides: your team-mates attack, their players get back
  S.mates.forEach(m=>{m.def=false;m.contest=false;m.man=null;m.cutT=rnd(1,2);m.spot=pick([[-20.5,5.5],[20.5,5.5],[-17,20],[17,20]])});
  S.defs=offence().map(o=>{o.def=true;o.hold=false;o.plan=null;o.warn=false;o.cool=S.t+1.5;o.tx=o.x;o.ty=o.y;return o});
  const mine=[me,...S.mates];S.defs.forEach((d,i)=>d.man=mine[i]||me);S.off=[];
  S.mode='game';S.ph='live';S.clock=10;S.hand=1;S.dir=null;S.fast=true;S.dunkRoll=null;
  const rb=$('.rbs');if(rb){rb.innerHTML='<div class="rcol"><button class="rb mv" id="bMove">Move<small id="mvn"></small></button><button class="rb pass" id="bPass">Pass</button></div><button class="rb shoot" id="bShoot">Shoot<small id="pct"></small></button>';rebindAtt()}
  setTip('Fast break! Attack the hoop before they get back.',2600)}
function rebindAtt(){const bs=$('#bShoot');bs.addEventListener('pointerdown',e=>{e.preventDefault();bs.classList.add('on');bs.setPointerCapture(e.pointerId);pressShoot()});const rel=()=>{bs.classList.remove('on');releaseShoot()};bs.addEventListener('pointerup',rel);bs.addEventListener('pointercancel',rel);
  $('#bMove').addEventListener('pointerdown',e=>{e.preventDefault();doMove()});$('#bPass').addEventListener('click',()=>{if(S.ph==='live')tapPass(bestMate());else if(S.ph==='mate'){S.callFor=S.t;shout(S.me,'Here!')}})}
/* results */
function dScored(){const s=S.shot;pop('+'+s.pts,'#ff6b6b');sfx('miss');if(S.shooter&&S.shooter.rid!=null){bxe(S.shooter,'pts',s.pts);bxe(S.shooter,'fgm');bxe(S.shooter,'fga');if(s.three){bxe(S.shooter,'tpm');bxe(S.shooter,'tpa')}}
  call(s.three?'They hit the three':'They score','small bad');dEnd('dscore',s.pts)}
function dMissed(){const s=S.shot;if(S.shooter&&S.shooter.rid!=null){bxe(S.shooter,'fga');if(s.three)bxe(S.shooter,'tpa')}}
function dRebound(){const b=S.ball,ours=Math.random()<.73+G.sk.ath/700-G.tier*.02+(S.looseKind==='dblock'?.1:0);
  if(ours){const who=[S.me,...S.mates].sort((a,c)=>near(a,b)-near(c,b))[0];if(who===S.me){S.dst.reb++;call('Rebound!','small')}else{bxe(who,'reb');call('Stop!','small')}b.own=who;who.hold=true;b.fl=null;return dEnd('stop')}
  const who=offence().sort((a,c)=>near(a,b)-near(c,b))[0];if(who.rid!=null)bxe(who,'reb');b.fl=null;b.vx=b.vy=b.vz=0;b.own=who;who.hold=true;S.holder=who;who.think=.5;who.plan=null;S.ph='dlive';S.clock=Math.max(S.clock,8);S.looseKind=null;call('Offensive rebound','small bad')}
function dEnd(kind,pts){if(S.ph==='over')return;S.ph='over';const them=kind==='dfoul'?S.ftThem||0:pts||0;
  S.res={kind,pts:0,them,st:{...S.st},dst:{...S.dst}};react(!them,them?S.shooter:S.hl?S.me:null,them&&S.shot&&S.shot.three?'three':S.hl?'flex':'pump');const r=S.res;wrapUp(r,1700)}
/* drawing extras: the spot to guard, the drive arrow, the shooter ring */
function drawDef(g){const me=S.me,h=S.holder;if(S.mode!=='def')return;
  if(h&&(S.ph==='dlive')&&(G.lvl==='easy'||S.ringT>S.t)&&me.man===h){const t=guardSpot(h),p=proj(t.x,t.y,0),ok=guardOn(me,h).along>.5&&guardOn(me,h).lat<1.6;g.strokeStyle=ok?'rgba(63,212,122,.9)':'rgba(255,255,255,.7)';g.lineWidth=2.5;g.setLineDash([5,4]);g.beginPath();g.ellipse(p[0],p[1],p[2]*1.2,p[2]*.48,0,0,7);g.stroke();g.setLineDash([])}
  if(h&&h.plan&&h.plan.k==='tele'&&G.lvl!=='hard'){const l=toHoop(h)||1,ux=(HOOP.x-h.x)/l,uy=(HOOP.y-h.y)/l,s=h.plan.s,a=proj(h.x,h.y,0),c=proj(h.x+(ux*.6-uy*s)*4.5,h.y+(uy*.6+ux*s)*4.5,0);
    g.strokeStyle='#ff3b30';g.fillStyle='#ff3b30';g.lineWidth=4;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(c[0],c[1]);g.stroke();const an=Math.atan2(c[1]-a[1],c[0]-a[0]);g.beginPath();g.moveTo(c[0]+Math.cos(an)*9,c[1]+Math.sin(an)*9);g.lineTo(c[0]+Math.cos(an+2.4)*9,c[1]+Math.sin(an+2.4)*9);g.lineTo(c[0]+Math.cos(an-2.4)*9,c[1]+Math.sin(an-2.4)*9);g.closePath();g.fill()}
  if(S.ph==='dshot'&&S.dsh){const p=proj(S.dsh.p.x,S.dsh.p.y,0),e=(S.t-S.dsh.t0)/S.dsh.T;g.strokeStyle=`rgba(255,210,63,${1-e*.5})`;g.lineWidth=3;g.beginPath();g.ellipse(p[0],p[1],p[2]*(1+e),p[2]*.45*(1+e),0,0,7);g.stroke()}}
function defHint(){const me=S.me,h=S.holder;if(S.ph==='dshot')return'He is shooting: tap Contest now and jump at him.';if(S.ph==='pass')return'A pass is in the air. If it comes near you, tap Steal to pick it off.';
  if(!h)return'Get back and find your man.';const g=guardOn(me,h);S.ringT=S.t+3.5;
  if(g.along<.5||g.lat>1.8)return'Get between him and the hoop: stand on the dashed ring.';if(g.dist>4.5)return'You are giving him room to shoot. Close in to the ring.';
  return'Good position. When the red arrow shows, slide that way. Steal when the ball is on your side; Contest only once he rises.'}
