/* =================== ON COURT: MOVES, SHOTS AND YOUR CONTROLS ===================
   A move carries the body: a jab one way, a push off the other foot, the ball travelling its own path. If it works the defender goes
   the wrong way; if not he stays with you. Shots leave the floor, hang and land, and a defender in your chest is in your chest. */
const MOVES={cross:{T:.38,n:['Crossover!','Killer cross!']},btl:{T:.44,n:['Between the legs!']},behind:{T:.46,n:['Behind the back!']},inout:{T:.44,n:['In and out!']},hesi:{T:.46,n:['Hesitation!']},spin:{T:.6,n:['Spin move!']},step:{T:.46,n:['Step-back!']}};
/* k: the move, u: unit vector he is heading along, o.sd: which way a spin goes */
function dribMove(p,k,u,o){if(!canAct(p)||!p.hold||p.shoot>0)return false;startDrib(p);const M=MOVES[k],h=p.hand||1,lx=u.y,ly=-u.x,/* left of the way he faces */d=manOf(p)&&near(manOf(p),p)<5.6?manOf(p):nearestDef(p).dist<4.6?nearestDef(p).d:null,hol=p.yaw,run=clamp(p.spd/12,0,1);
  /* out: the side he finishes on. For a crossover from the right hand that is his left */
  const out={cross:h,btl:h,behind:h,inout:-h,hesi:-h,spin:o&&o.sd||(d?Math.sign((p.x-d.x)*lx+(p.y-d.y)*ly)||h:h),step:0}[k],E=v=>ez(v);let root,ball,A0;const f=4+run*6;
  if(k==='cross'){root=(q,v)=>v<.34?[u.x*f*.6-lx*out*5,u.y*f*.6-ly*out*5,80]:[u.x*(f+1)+lx*out*12.5,u.y*(f+1)+ly*out*12.5,95];ball=(q,v)=>{const w=E(seg(v,.2,.9));return[lerp(-1.15*h,1.0*h,w),Math.max(.4,2.35-Math.sin(clamp(w,0,1)*Math.PI)*2.0),1.25+Math.sin(w*Math.PI)*.3]}}
  if(k==='btl'){root=(q,v)=>v<.3?[u.x*f*.4-lx*out*3,u.y*f*.4-ly*out*3,60]:[u.x*f*.9+lx*out*8.5,u.y*f*.9+ly*out*8.5,80];ball=(q,v)=>{const w=E(seg(v,.15,.85));return[lerp(-1.0*h,1.0*h,w),Math.max(.4,2.5-Math.sin(w*Math.PI)*2.15),lerp(.95,.55,w)-Math.sin(w*Math.PI)*.75]}}
  if(k==='behind'){root=(q,v)=>[u.x*(f+3)+lx*out*8.5*E(v*1.5),u.y*(f+3)+ly*out*8.5*E(v*1.5),70];ball=(q,v)=>{const w=E(seg(v,.1,.9));return[lerp(-1.1*h,1.1*h,w),w<.55?lerp(2.9,2.3,w/.55):Math.max(.42,2.3-Math.sin((w-.55)/.45*Math.PI*.62)*1.95),lerp(.5,.7,w)-Math.sin(w*Math.PI)*1.75]}}
  if(k==='inout'){root=(q,v)=>v<.45?[u.x*f*.6+lx*-out*5.5,u.y*f*.6+ly*-out*5.5,80]:[u.x*(f+3)+lx*out*10,u.y*(f+3)+ly*out*10,95];ball=(q,v)=>[(-1.0+Math.sin(E(v)*Math.PI)*1.15)*h,2.55-Math.sin(E(seg(v,.35,1))*Math.PI)*2.1,1.35]}
  if(k==='hesi'){root=(q,v)=>v<.62?[u.x*2.2,u.y*2.2,34]:[u.x*15,u.y*15,95];ball=(q,v)=>v<.6?[-.9*h,lerp(2.4,3.7,E(v/.35)),1.0]:[-.95*h,lerp(3.7,.5,E((v-.6)/.4)),1.5]}
  if(k==='step'){root=(q,v)=>v<.26?[u.x*6.5,u.y*6.5,80]:[-u.x*lerp(17,3,seg(v,.26,.95)),-u.y*lerp(17,3,seg(v,.26,.95)),110];ball=(q,v)=>v<.5?[-.9*h,Math.max(.4,2.4-Math.sin(seg(v,0,.5)*Math.PI)*2),1.0]:[lerp(-.9,-.42,E((v-.5)/.5))*h,lerp(2.4,3.45,E((v-.5)/.5)),.98]}
  if(k==='spin'){const y0=Math.atan2(u.x,u.y);root=(q,v)=>{const a=v<.5?1:.25;return[u.x*(4+v*8)+lx*out*11*a,u.y*(4+v*8)+ly*out*11*a,95]};ball=(q,v)=>{const w=E(seg(v,.15,.95));return[lerp(-.75*h,-.85*-out,w),1.9+Math.sin(w*Math.PI)*.7,.72]};A0={y0,out}}
  const a=setAct(p,k,M.T,{root,ball,mv:1,out,hand0:h});if(A0)a.tick=(q,v)=>{a.yaw=A0.y0-A0.out*Math.PI*2*ez(v)};if(k==='step')a.tick=(q,v)=>{if(!a.hop&&v>.28){a.hop=1;leap(q,4.6)}};
  a.done=q=>{if(k==='cross'||k==='btl'||k==='behind')q.hand=-h;if(k==='spin')q.hand=-out;q.dph=k==='step'?1.5:Math.PI*.95;q.burst=S.t+.75;if(k==='step'){q.drb=false;q.sbT=S.t+1.3}else q.drb=true};
  if(k==='step')sfx('slide');else sfx('slide');return moveVs(p,d,k,out,lx,ly)}
/* does the defender bite? */
function moveVs(p,d,k,out,lx,ly){if(!d||!balanced(d)||near(d,p)>5.6)return{d:null};const me=p===S.me,skl=(at(p,'hnd')*2+at(p,'agi'))/3;p.recent=(p.recent||[]).filter(t=>S.t-t<2.4);const spam=p.recent.length*.14;p.recent.push(S.t);let c=clamp(.42+(skl-(at(d,'prd')+at(d,'lat'))/2)*.0085+(me?L().bonus*1.6:0)+(d.wind!=null?.22:0)+Math.min(.12,d.spd*.014)-spam+({hesi:.04,spin:-.05,step:.05}[k]||0),.1,.93);
  if(d===S.me)c=.0;if(Math.random()<c){const ank=Math.random()<.1*(skl/60)*(k==='step'||k==='hesi'?.5:1.2),w=k==='step'?.5:.42;d.wind=null;d.warn=false;d.cool=S.t+1.9;
      if(k==='step'){const l=near(d,p)||1;d.bite={x:(d.x-p.x)/l*5.5,y:(d.y-p.y)/l*5.5,until:S.t+w}}else if(k==='hesi')d.bite={x:(p.x-d.x)*.9,y:(p.y-d.y)*.9,until:S.t+.5};else d.bite={x:-lx*out*8.5,y:-ly*out*8.5,until:S.t+w+.06};
      if(ank){d.fall=S.t+.12;d.bite=null}return{d,ok:true,ank}}
  if(d!==S.me)d.read=S.t+.7;return{d,ok:false}}

/* ---------- shooting: everyone uses this ---------- */
/* o: {T length to the top of the jump, fade, euro, ty dunk type} */
function beginShot(p,kind,o){o=o||{};const u=toHoopDir(p),r=toHoop(p),x=p.x-HOOP.x,sh=kind==='jump'||kind==='hook'?(kind==='hook'?(x>0?-1:1):1):Math.abs(x)<.8?p.hand||1:x>0?1:-1;p.act=null;p.drive=null;p.back=0;p.shotK=kind;p.sHand=sh;p.shoot=.01;p.warn=false;p.tele=null;p.hand=sh;const vx0=p.vx,vy0=p.vy,T=o.T;let lift,vz,root;const wasDr=p.drb;p.drb=false;
  if(kind==='jump'){lift=.46;vz=Math.min(13.4,GRAV*(1-lift)*T);const fx=o.fade?-u.x*6.4:vx0*.34,fy=o.fade?-u.y*6.4:vy0*.34;root=(q,f)=>q.z>0?[fx,fy,60]:[fx*(o.fade?.7:1)*(1-f),fy*(o.fade?.7:1)*(1-f),46]}
  else if(kind==='hook'||kind==='float'){lift=.4;vz=Math.min(12,GRAV*(1-lift)*T);const k=kind==='float'?.55:.2;root=()=>[vx0*k+u.x*(kind==='float'?2.5:0),vy0*k+u.y*(kind==='float'?2.5:0),50]}
  else if(kind==='lay'){/* two steps and up, to the side of the rim he is coming from; a euro step swings him round first */lift=.44;vz=Math.min(14,GRAV*(1-lift)*T);const sx=Math.abs(x)<.8?sh:Math.sign(x),rx=HOOP.x+sx*1.55,ry=Math.max(HOOP.y+.9,Math.min(p.y,HOOP.y+2.2)),e=o.euro||0;root=(q,f)=>{const left=Math.max(.05,(1-f)*T),tx=(rx-q.x)/left,ty=(ry-q.y)/left,m=hyp(tx,ty),c=Math.min(1,17.5/(m||1));let ex=0,ey=0;if(e&&f<.44){const w=f<.22?-1:1.25;ex=-u.y*e*10*w;ey=u.x*e*10*w}return[tx*c*(e&&f<.44?.55:1)+ex,ty*c*(e&&f<.44?.55:1)+ey,95]}}
  else{lift=.34;vz=0;const x0=p.x,y0=p.y,a=Math.atan2(x0-HOOP.x,Math.max(.8,y0-HOOP.y));p.dunkTy=o.ty??(at(p,'dnk')>86&&Math.random()<.34?pick([2,3,2,5]):at(p,'dnk')>74&&Math.random()<.45?pick([1,2,5]):Math.random()<.5?1:0);const ex=HOOP.x+Math.sin(a)*1.4,ey=HOOP.y+Math.cos(a)*1.4;root=(q,f)=>{const left=Math.max(.04,(1-f)*T),m=hyp(ex-q.x,ey-q.y)/left,c=Math.min(1,20/(m||1));return[(ex-q.x)/left*c,(ey-q.y)/left*c,120]};vz=(2.95+16*((1-lift)*T)**2)/((1-lift)*T)}
  const A0=setAct(p,'shot',T,{stay:true,kind,root:(q,v)=>root(q,q.shoot),o,wasDr,tick:(q)=>{const f=(S.t-A0.t0)/T;q.shoot=clamp(f,.01,1);if(!A0.up&&f>=lift){A0.up=1;leap(q,vz)}if(q.dunkTy>=3&&kind==='dunk'){const y=angTo(q,HOOP.x,HOOP.y);if(q.dunkTy===3)A0.yaw=y+Math.PI*2*ez(q.shoot);if(q.dunkTy===5)A0.yaw=y+Math.PI*.96*ez(seg(q.shoot,.1,.7))}
    if(q!==S.me||AUTO){if(f>=1)finishShot(q,.42+rnd(-.12,.12),false)}else if(kind==='dunk'){if(S.meter&&f>1.03)releaseShoot();if(f>=1&&A0.q)finishShot(q,A0.q[0],A0.q[1]);else if(f>1.45)finishShot(q,-.6,false)}else if(f>=1.3&&S.meter)releaseShoot()}});return A0}
function aiShot(p,k){if(!canAct(p))return;endPlayFor(p);beginShot(p,k,{T:{jump:.76,lay:.64,dunk:.62,float:.6,hook:.7}[k],fade:k==='jump'&&openness(p)<2.6&&Math.random()<.45})}
const endPlayFor=()=>{if(S.play)endPlay()};
/* contact with a shooter: is it a foul? judged once for each defender */
function onShooterHit(p,q,vn){const A0=p.act;if(!A0||A0.k!=='shot'||p.shoot<.12||A0.foul)return;A0.hits=A0.hits||new Set();if(A0.hits.has(q))return;A0.hits.add(q);A0.bump=Math.max(A0.bump||0,vn);
  let c=.13+vn*.034+(q.z>0?.14:0)-(q.spd<2.5&&q.z<=0?.2:0);c*=p===S.me?{easy:1.2,normal:.95,hard:.8}[MX.lvl]:q===S.me?.8:.6;if(S.mode==='live'&&!S.noFoul&&Math.random()<clamp(c,0,.5)){A0.foul=q;sfx('whistle')}}
/* the release: contest, block, make or miss */
function finishShot(p,q,green){const A0=p.act,kind=p.shotK,o=A0&&A0.o||{},me=p===S.me,foul=A0&&A0.foul,r=toHoop(p);S.meter=null;const three=kind==='jump'&&isThree(p),pts=three?3:2;p.act=null;
  // hands in front of the shot
  let blk=null;if(!green&&S.mode==='live')for(const d of foes(p)){const k=near(d,p),up=d.z>.7||d.act&&d.act.k==='contest'&&S.t-d.act.t0>.1;if(!up||k>3.4)continue;const a=((d.x-p.x)*(HOOP.x-p.x)+(d.y-p.y)*(HOOP.y-p.y))/(r||1);if(a<-.3)continue;let c=({jump:.13,lay:.26,dunk:.1,float:.09,hook:.1}[kind])*(1.35-k/3.4)*Math.exp((at(d,'blk')-66)*.021)*clamp(1+((d.ht||79)-(p.ht||79))*.03,.7,1.4)*(1+(d.z-p.z)*.12)*(q<0?1.4:1);if(d===S.me)c*=1.6;if(p===S.me)c*=.8;if(o.oop)c*=.4;if(Math.random()<c){blk=d;break}}
  if(blk&&!foul){const b=S.ball;S.touch=blk.team;bxe(p,'fga');if(three)bxe(p,'tpa');bxe(blk,'blk');p.shoot=0;p.relT=null;const w=toWorld(p,[0,7,.7]);S.shot={p,kind,make:false,t:S.t};loose('block');b.x=w.x;b.y=w.y;b.z=w.z;const l=toHoop(p)||1;b.vx=-(HOOP.x-p.x)/l*8+rnd(-7,7);b.vy=-(HOOP.y-p.y)/l*8+rnd(-3,8);b.vz=rnd(1,6);sfx('hit');S.land=null;blk.swat=S.t;
    if(blk===S.me){vib(40);S.st.blk=(S.st.blk||0)+1;S.hl={k:'block',t:S.t,who:blk};call(pick(['Blocked!','Get that out of here!','Rejected!']))}else call('Blocked!',p===S.me?'bad':'small');return}
  const op0=openness(p),cx=ctxOf(op0);let c=makeP(p,kind,q)*(A0&&A0.bump?.84:1);if(green)c=kind==='dunk'?.99:Math.max(c+.2,clamp([.36,.52,.72,.9,.97][CTX.indexOf(cx)]+(at(p,isThree(p)?'thr':KA[kind]||'mid')-75)*.0045+L().bonus,.2,1));if(S.mode==='shoot')c=green?1:clamp(shotBase(p,kind)+.12+(q>=0?q*.2:q*.3),.05,.95);if(me)S.lastC={c:Math.round(c*100),cx:cx[1],t:S.t};const mk=(o.oop&&A0.q?A0.q[1]:false)||Math.random()<c*(foul&&!green?.7:1);const swish=mk&&(green||Math.random()<.4)&&kind!=='dunk';
  if(kind==='dunk'){const b=S.ball;p.shoot=0;p.hold=false;p.drb=false;b.own=null;b.fl=null;S.holder=null;S.shooter=p;p.relT=S.t;p.relK='dunk';S.ph='air';S.touch=p.team;S.shot={p,kind,make:mk,pts:2,q,green,foul,t:S.t,fx:p.x,fy:p.y};sfx(mk?'hit':'rim');S.rimShake=S.t;
    if(mk){p.hang=S.t+((p.dunkTy|0)===0||S.dkc?.6:.28);b.x=HOOP.x;b.y=HOOP.y;b.z=HOOP.z+.3;b.vx=0;b.vy=0;b.vz=-14;b.inNet=true;S.net=S.t;made()}else{b.x=HOOP.x;b.y=HOOP.y+.6;b.z=HOOP.z+.2;b.vx=rnd(-8,8);b.vy=rnd(6,11);b.vz=rnd(6,9);missed('Rimmed out!')}return}
  if(p.act==null&&A0&&A0.bump>4&&p.z>.5&&Math.random()<.25)p.fallL=1;launch(p,kind,mk,{pts,three,q,green,swish,foul,air:q<-.7&&kind==='jump'&&Math.random()<.5})}

/* =================== YOU =================== */
const mySpeed=()=>runS(S.me)*1.03;
const isThree=p=>toHoop(p)>=ARC-.05||(Math.abs(p.x)>=CORNER_X&&p.y<=CORNER_Y);
function shotKind(p){const r=toHoop(p);if(S.mode==='shoot')return'jump';const u=toHoopDir(p),v=stickVec(),tw=p.vx*u.x+p.vy*u.y,st=v.m>.2?(v.x*u.x+v.y*u.y)/v.m:0,front=foes(p).filter(d=>{const a=(d.x-p.x)*u.x+(d.y-p.y)*u.y;return a>.2&&a<4.6&&Math.abs((d.x-p.x)*-u.y+(d.y-p.y)*u.x)<1.9}).length,dk=at(p,'dnk');
  if(p.back>S.t-.2&&r<13&&r>4)return'hook';/* a clear run and enough spring: he throws it down. Slide up from Drive to insist */if(r<9.6&&tw>5.4&&(!front||S.slam&&dk>72)&&(dk>=74||dk/100>(S.dunkRoll??(S.dunkRoll=Math.random()*.55+.4))||S.slam&&dk>55))return'dunk';
  if(r<4.6)return'lay';if(r<12.5&&(tw>4.6||st>.55))return front&&r>6?'float':'lay';return'jump'}
const KA={lay:'lay',dunk:'dnk',float:'lay',hook:'pst',ft:'ft'};
/* the green window: a slice of the meter's top. Release inside it and the shot always drops.
   It narrows when a defender is up on you, widens with Shooting and just after a step-back. */
function greenWin(kind){const m=S.me,k=KA[kind]||(isThree(m)?'thr':'mid'),cd=S.mode==='shoot'||S.ph==='ft'?9:openness(m);let w=L().win*(kind==='lay'?1.3:kind==='dunk'?2.1:kind==='ft'?1.25:kind==='float'||kind==='hook'?1.1:1)*(.55+(at(m,k)*.8+at(m,'siq')*.2)*.0072);if(kind!=='ft'){w*=cd<1.9?.5:cd<2.9?.72:cd>6?1.14:1;if(m.sbT>S.t)w*=1.2}if(m.en<30)w*=.85;return{w:clamp(w,.024,.4),cd}}
/* the exact moment of a press, between frames: green windows are too fine to round to the last frame */
const nowT=()=>S.t+clamp((performance.now()-(S.wall||performance.now()))/1000,0,.12);
function pressShoot(){if(!S)return;const me=S.me;if(S.tip){const T=S.tip;if(!T.ja&&T.t>.75){T.ja=T.t-.75;setAct(T.a,'board',.7);leap(T.a,11);sfx('tap')}return}if(S.ph==='ft')return ftPress();if(!iAttack()||S.ph==='loose'||S.ph==='air')return jumpBtn();if(S.ph!=='live'||S.meter||S.con&&S.clock<=0)return;
  if(!me.hold){if(S.ball.ps&&S.ball.ps.to===me)S.queued=S.t;else if(S.callT==null||S.t-S.callT>.8)callBall();return}
  if(me.act&&me.act.mv&&me.act.k==='step'&&S.t-me.act.t0>.26){me.act.done(me);me.act=null}if(me.act||me.z>.4||me.shoot>0)return;
    const kind=shotKind(me),gw=greenWin(kind),u=toHoopDir(me),v=stickVec(),tw=v.m>.25?(v.x*u.x+v.y*u.y)/v.m:0,sw=v.m>.4?(v.x*-u.y+v.y*u.x)/v.m:0;const T=kind==='jump'?.84-(at(me,'siq')-70)*.0016:kind==='lay'?.68:kind==='float'?.6:kind==='hook'?.74:.62;
  setTip('',1);S.meter={t0:nowT(),kind,T,win:gw.w,cd:gw.cd,c:1};beginShot(me,kind,{T,fade:kind==='jump'&&tw<-.45&&S.mode==='live',euro:kind==='lay'&&Math.abs(sw)>.6&&toHoop(me)>5?Math.sign(sw):0,ty:undefined});me.act.t0=S.meter.t0;if(S.play)endPlay();S.slam=0;sfx('tap')}
/* q is 1 for a green release; outside the window it falls away with the miss in timing */
function releaseShoot(){if(!S)return;S.queued=0;if(!S.meter)return;if(S.ph==='ft')return ftRelease();const m=S.meter,me=S.me,f=Math.min(1.32,(nowT()-m.t0)/m.T);
  // let go before leaving the floor: a pump fake
  if(f<.42&&m.kind==='jump'&&S.mode==='live')return pumpFake(me);
  const off=f-m.c,ao=Math.abs(off),green=ao<=m.win/2;S.meter=null;S.lastM=m;const q=green?1:clamp(.5-(ao-m.win/2)/(m.win*1.4),-2,.5),side=off<0?'early':'late';if(green){sfx('good');vib(25)}
  S.lastQ={q,green,f,t:S.t,txt:relText(off,m.win,green)};if(m.kind==='dunk'){if(me.act)me.act.q=[q,green];return}finishShot(me,q,green)}
function pumpFake(p){S.meter=null;p.act=null;p.shoot=0;p.drb=false;p.pumped=S.t;p.th=.1;const d=nearestDef(p).d;setAct(p,'pump',.2,{ball:(q,u)=>[lerp(-.3,-.42,u),lerp(5.2,3.45,ez(u)),.9]});if(d&&near(d,p)<5.5&&!d.act&&balanced(d)&&Math.random()<.28+at(p,'mid')*.0035-(at(d,'daw')-60)*.005+(p===S.me?L().bonus:0)&&d!==S.me){const l=near(d,p)||1;d.vx=(p.x-d.x)/l*4;d.vy=(p.y-d.y)/l*4;setAct(d,'contest',.75,{hand:1});leap(d,10);d.bite={x:0,y:0,until:S.t+.95};if(p===S.me)call('He bit on the fake!','small')}else if(p===S.me)call('Pump fake','small')}
/* ---------- your dribble moves ---------- */
function moveKind(){const me=S.me,v=stickVec(),u=toHoopDir(me),d=manOf(me),q=d?near(d,me):9;if(v.m<.3)return S.t%1.3<.65?'btl':'inout';const fw=(v.x*u.x+v.y*u.y)/v.m;if(fw<-.5)return'step';const lx=u.y,ly=-u.x,lat=(v.x*lx+v.y*ly)/v.m;if(fw>.72)return q<4?'spin':'hesi';/* towards the empty hand: cross. Towards the ball hand: in and out */return Math.sign(lat)===(me.hand||1)?(me.spd>8?'behind':'cross'):'inout'}
const moveName=k=>({cross:'Cross',btl:'Legs',behind:'Behind',step:'Step-back',spin:'Spin',hesi:'Hesi',inout:'In-out'})[k];
function doMove(forced){const me=S.me;if(!S||S.ph!=='live'||!me.hold||S.meter||!canAct(me)||S.t<(S.mvCd||0)||S.mode==='shoot')return;const k=forced||moveKind(),v=stickVec(),h=toHoopDir(me);let u=h;if(me.spd>5&&k!=='step'&&k!=='spin'){const l=me.spd;u={x:me.vx/l,y:me.vy/l}}if(S.play&&S.play.k!=='pnr'&&S.play.k!=='horns'&&S.play.h===me&&S.t-S.play.t0>2.5)endPlay();
  const r=dribMove(me,k,u);if(!r)return;S.mvCd=S.t+MOVES[k].T+.05;S.dir=null;S.st.moves=(S.st.moves||0)+1;me.en=Math.max(0,me.en-.5);
  if(r.d&&r.ok){S.st.cross=(S.st.cross||0)+1;S.beats++;bxe(me,'moves');call(r.ank?'ANKLES!':pick(MOVES[k].n),r.ank?'':'small');sfx('good');vib(r.ank?40:18);if(r.ank)S.hl={k:'ank',t:S.t+.35,who:me};if(S.mode==='handle')pop('+1','#3fd47a')}
  else if(r.d&&Math.random()<.16*clamp(1.5-at(me,'hnd')*.0115+(at(r.d,'stl')-70)*.006,.15,1)*(near(r.d,me)<3.3?1.5:.5)*(S.mode==='live'?1:0)){setTimeout(()=>{if(S&&S.ph==='live'&&me.hold&&near(r.d,me)<4)stolen(r.d,me,'strip')},200)}}
/* a sharp change of direction with the stick is a crossover too */
function crossCheck(v){const me=S.me,a=Math.atan2(v.y,v.x);if(v.m<.45){return}if(S.dir!=null&&me.drb&&Math.abs(angD(a,S.dir))>1.9&&me.spd>3&&S.t>(S.mvCd||0)&&canAct(me)){const u=toHoopDir(me),lat=v.x*u.y+v.y*-u.x;if(Math.abs(lat)>.35)doMove(Math.sign(lat)===(me.hand||1)?'cross':'inout')}S.dir=a}
/* ---------- your team-mates ---------- */
/* the man you are pointing at; with the stick at rest, the best placed one */
function bestMate(){const me=S.me,v=stickVec();let b=null,bs=-99;for(const m of S.mates){const o=openness(m),l=laneRisk(me,m,foes(me),2.2),d=near(m,me)||1,dir=v.m>.35?((m.x-me.x)*v.x+(m.y-me.y)*v.y)/d/v.m:0,sc=o*.75-l*4.5-toHoop(m)*.05+(m.cut?2.2:0)-(d>34?3:0)+dir*7+(m.flash>S.t?4:0);if(sc>bs){bs=sc;b=m}}return b}
function passBtn(){if(!S)return;if(S.ev&&S.ev.k==='line')return evPass();if(!iAttack())return reachSteal();if(S.ph!=='live')return;if(S.me.hold)tapPass(bestMate());else callBall()}
function tapPass(m){const me=S.me;if(!m||S.ph!=='live'||!me.hold)return;if(S.meter){S.meter=null;me.act=null;me.shoot=0}if(me.act&&me.act.k==='pass')return;if(me.act)me.act=null;pass(me,m)}
function callBall(){S.callT=S.t;shout(S.me,pick(['Here!','Ball!','I\'m open!']))}
/* ask for a screen */
function pickBtn(){if(!S||!iAttack()||S.ph!=='live'||!S.me.hold||S.adv||S.play&&S.play.k==='pnr')return;endPlay();startPlay('pnr');S.play.s=S.me.x>9?-1:S.me.x<-9?1:S.play.s;sfx('tap');call('Pick!','small')}
/* ---------- on defence ---------- */
function reachSteal(){const me=S.me;if(!S||me.z>0||me.act||S.t<(me.stCd||0)||S.ph!=='live')return;me.stCd=S.t+.8;me.en=Math.max(0,me.en-.4);const b=S.ball;me.reach={x:0};me.reachT=S.t+.3;sfx('slide');const h=S.holder;if(b.ps){const q=hyp(b.x-me.x,b.y-me.y);if(q<3&&Math.random()<.4+at(me,'stl')*.0035)return stolen(me,b.ps.from,'pick');return}if(!h)return;const q=near(me,h);if(q>3.9){me.stumble=S.t+.18;return}
  const p=clamp(.155+(at(me,'stl')-at(h,'hnd'))*.0062+(h.drb?.05:-.05)+(h.tele?.07:0)+L().bonus,.03,.5);if(Math.random()<p)return stolen(me,h,'strip');if(q<2.5&&Math.random()<.24)return reachFoul(me,h);me.stumble=S.t+.42;if(Math.random()<.6&&!h.drive&&!h.act){h.tele=null;h.warn=false;attack(h,Math.sign((h.x-me.x))||1)}}
/* contest a shot, block it, or go up for a rebound */
function jumpBtn(){const me=S.me;if(!S||me.z>0||me.act||S.t<(me.jCd||0))return;me.jCd=S.t+.35;const sh=offT().find(p=>p.shoot>0);sfx('tap');if(!iAttack()&&sh&&near(sh,me)<8){const k=near(sh,me)||1,gx=sh.x+(me.x-sh.x)/k*2.2,gy=sh.y+(me.y-sh.y)/k*2.2;me.vx=clamp((gx-me.x)*2.4,-8,8);me.vy=clamp((gy-me.y)*2.4,-8,8);setAct(me,'contest',.75,{hand:1})}else if(S.ph==='air'||S.ph==='loose')setAct(me,'board',.7);else{setAct(me,'contest',.75,{hand:1});const h=S.holder;if(h&&near(h,me)<4.6&&!iAttack()&&!h.act&&Math.random()<.5){attack(h,Math.sign(h.x-me.x)||1);call('Jumped too early','small bad')}}
  leap(me,9.4+at(me,'vrt')*.045)}
/* what you do each tick. With no input your player still plays: he holds his defensive position or runs the play */
function meTick(dt){const me=S.me,hold=me.hold;let v=stickVec();const drv=S.drv&&iAttack();if(drv){if(v.m<.2&&hold){/* straight at the hoop, bending round whoever is square in the way */const u=toHoopDir(me),r=toHoop(me);let x=u.x,y=u.y;for(const d of foes(me)){const ax=(d.x-me.x)*u.x+(d.y-me.y)*u.y,sd=(d.x-me.x)*-u.y+(d.y-me.y)*u.x;if(ax>0&&ax<5.5&&Math.abs(sd)<2.6&&r>4){const k=(1-Math.abs(sd)/2.6)*.95*-(Math.sign(sd)||me.hand||1);x+=-u.y*k;y+=u.x*k}}const l=hyp(x,y)||1;v={x:x/l,y:y/l,m:1}}else if(v.m>.2)v={x:v.x/v.m,y:v.y/v.m,m:1}}
  if(!iAttack()&&S.grd&&S.ph==='live'&&S.t-S.grd>.16&&v.m<.55){/* held: he slides with his man, close and square */const kp=me.read;me.read=0;aiDef(me,dt);me.read=kp;me.wx*=1.05;me.wy*=1.05;return}
  const on=v.m>.12;if(S.ph==='ft'||S.ph==='inb'&&me.inb){return}
  if(hold&&S.queued&&S.t-S.queued<1.2&&S.ph==='live'){S.queued=0;pressShoot()}
  if(S.meter||me.shoot>0)return;const live=S.ph==='live'||S.ph==='net'||S.ph==='inb'||S.ph==='air'||S.ph==='loose';if(!live){halt(me);return}
  const spr=v.m>.92,top=mySpeed()*(hold?.93:1)*(me.burst>S.t?1.12:1)*(drv?1.045:1)*(!iAttack()&&!spr?.98:1),sp=spr?top:Math.max(3,top*.72*v.m);
  /* backing him down: a big man near the hoop with a man on him, Drive held */if(hold&&drv&&S.mode==='live'&&!S.adv){const r=toHoop(me),d=manOf(me)||nearestDef(me).d;if(d&&r<15&&r>5&&near(d,me)<4&&balanced(d)&&toHoop(d)<r&&at(me,'pst')>64&&me.spd<7){if(!me.drb)startDrib(me);me.back=S.t+.25;const u=toHoopDir(me),k=clamp(4+(at(me,'str')-at(d,'str'))*.07+(at(me,'pst')-70)*.03,2,7);me.wx=u.x*k+v.x*2;me.wy=u.y*k+v.y*2;me.wa=22;return}}
  if(on){if(hold&&!me.drb&&S.mode!=='shoot'&&S.t-S.holdT>.12&&!(me.act)){startDrib(me);me.burst=S.t+.5}if(S.mode==='shoot'&&S.con)return halt(me);me.wx=v.x/v.m*sp;me.wy=v.y/v.m*sp;me.wa=hold?34:36;if(hold){crossCheck(v);const u=toHoopDir(me),lat=v.x*u.y+v.y*-u.x;/* keep the ball away from him when just running */const d=manOf(me);if(me.drb&&canAct(me)&&d&&near(d,me)<5&&S.t>(me.swT||0)){const s=Math.sign((d.x-me.x)*Math.cos(me.yaw)-(d.y-me.y)*Math.sin(me.yaw));if(s===-(me.hand||1)&&Math.abs(lat)<.4&&me.spd>6){me.swT=S.t+1.6}}}
    }
  else{S.dir=null;if(S.ph==='net'){if(!netRun(me))halt(me);return}if(hold||S.mode!=='live')halt(me,34);else if(iAttack()&&S.ph==='live')offBall(me,dt);else if(iAttack())boxOut(me);else{/* let go of the stick and you hold position */const kp=me.read;me.read=0;aiDef(me,dt);me.read=kp}}}
