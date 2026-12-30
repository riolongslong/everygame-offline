/* =================== THE PLAYERS: MOVEMENT ===================
   Every frame each player gets a pose: where the pelvis, feet, hands and head should be. The pose comes from what the
   game says he is doing (running, dribbling, shooting...), is smoothed so moves flow into each other, then solved into bones. */
const ez=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},lerp=(a,b,k)=>a+(b-a)*k,seg=(t,a,b)=>clamp((t-a)/(b-a),0,1);
/* facing is an angle: 0 looks towards half-way (+y), PI looks at the baseline we attack */
const angTo=(p,x,y)=>Math.atan2(x-p.x,y-p.y);
function toLocal(p,x,y,z){const c=Math.cos(p.yaw),s=Math.sin(p.yaw),dx=x-p.x,dy=y-p.y,k=p.fig?p.fig.size:1;return[(dx*c-dy*s)/k,(z-hgt(p))/k,(dx*s+dy*c)/k]}
function toWorld(p,l){const c=Math.cos(p.yaw),s=Math.sin(p.yaw),k=p.fig?p.fig.size:1;return{x:p.x+(l[0]*c+l[2]*s)*k,y:p.y+(-l[0]*s+l[2]*c)*k,z:(p.z||0)+l[1]*k}}
const hgt=p=>p.zs??(p.z||0);
const holdingBall=p=>S.ball&&S.ball.own===p;
/* which way he wants to look: at the man he is passing to, the ball he is catching, the rim, or where he is running */
function wantYaw(p){const b=S.ball,h=angTo(p,HOOP.x,HOOP.y),v=p.spd>.6?Math.atan2(p.vx,p.vy):null,a=p.act;
  if(a){if(a.k==='pass')return angTo(p,a.to.x,a.to.y);if(a.k==='screen'){const d=a.for&&manOf(a.for);return d?angTo(p,d.x,d.y):h}if(a.k==='contest'||a.k==='board')return angTo(p,b.x,b.y);if(a.mv)return a.k==='step'||p.spd<3?h:h+clamp(angD(v??h,h),-.75,.75)}
  if(p.back>S.t)return h+Math.PI*.82;if(p.shoot>0||S.t-(p.relT??-9)<.6)return h;
  if(p.fall!=null&&S.t-p.fall<1.8)return p.yaw??h;if(b.ps&&b.ps.to===p)return p.spd>8&&v!=null?v+clamp(angD(angTo(p,b.x,b.y),v),-1.1,1.1):angTo(p,b.x,b.y);
  if(p.passT!=null&&S.t-p.passT<.3)return p.yaw??h;if(p.catT!=null&&S.t-p.catT<.16&&holdingBall(p))return p.yaw??h;if(p.box>S.t)return h;
  if(p.def)return p.spd>11&&v!=null&&!(p.hu)?v+clamp(angD(angTo(p,b.x,b.y),v),-.9,.9):angTo(p,b.x,b.y);
  if(holdingBall(p)){if(S.adv&&v!=null&&p.spd>4)return v;return p.spd>4.2&&v!=null?v+clamp(angD(h,v),-.5,.5):h}
  if(p.spd>5.5&&v!=null)return v+clamp(angD(angTo(p,b.x,b.y),v),-.5,.5);return angTo(p,b.x,b.y)}
/* where the ball sits in the shooter's hands: gathered at the hip, up through the set point, off the fingertips */
function shotBall(kind,f,h=1){if(kind==='lay'){const g=ez(seg(f,0,.4)),u=ez(seg(f,.35,1));return[lerp(lerp(-.95,-.15,g),-.42,u)*h,lerp(lerp(2.6,3.9,g),7.45,u),lerp(lerp(.9,.75,g),1.05,u)]}
  if(kind==='float'){const u=ez(seg(f,.25,1));return[lerp(-.5,-.36,u)*h,lerp(3.5,7.35,u),lerp(.9,.85,u)]}
  if(kind==='hook'){const u=ez(seg(f,.2,1));return[lerp(-.6,-.75,u)*h-Math.sin(u*Math.PI)*.9*h,lerp(3.6,7.5,u),lerp(.6,.25,u)]}
  /* a jump shot: exactly where the ball was in the recorded hands */if(MV&&(!window.__photo||window.__photo===2)&&!MVOFF.on){const B=MV.T[S&&S.ph==='ft'?'ft':'jump'].b,x=clamp(f,0,1)*16,i=Math.min(15,Math.floor(x)),k=x-i;return B[i].map((v,j)=>v+(B[i+1][j]-v)*k)}
  const u=ez(seg(f,0,.42)),v=ez(seg(f,.55,1));return[lerp(-.38,-.2,u),lerp(lerp(3.3,6.15,u),7.35,v),lerp(lerp(.98,.55,u),.78,v)]}
function dunkBall(ty,e){const a=ez(seg(e,0,.45)),b=ez(seg(e,.62,1));if(ty===2){const w=lerp(.2,3.7,ez(seg(e,.08,1)));return[-.55,5.3-Math.cos(w)*2.1,.2-Math.sin(w)*1.2]}
  // reverse: his back is to the rim by the end, so the ball goes up and over behind him
  if(ty===5){const u=ez(seg(e,.3,.95));return[-.25,lerp(3.9,7.5,ez(seg(e,.05,.7))),lerp(.8,-1.05,u)]}
  // between the legs: down under the lifted knee, across, then up to the rim
  if(ty===4){const d=ez(seg(e,.05,.38)),x=ez(seg(e,.38,.58)),u=ez(seg(e,.58,.94));return[lerp(lerp(lerp(-.5,.15,d),.75,x),-.4,u),lerp(lerp(3.8,2.1,d),7.4,u),lerp(lerp(.8,.55,d),1.05,u)]}
  const back=ty===1?-.75:-.25;return[lerp(-.35,ty===0?0:-.4,a),lerp(lerp(3.8,7.35,a),7.45,b),lerp(lerp(.8,back,a),1.15,b)]}

/* two-bone reach: shoulder/hip s to target t, bending towards pole */
const _d=T3&&V(),_p=T3&&V(),_e=T3&&V(),_X=T3&&V(),_Y=T3&&V(),_Z=T3&&V(),_m=T3&&new T3.Matrix4();
function ik(s,t,a,b,pole,mid,end){_d.copy(t).sub(s);let L0=_d.length()||.001;_d.multiplyScalar(1/L0);L0=clamp(L0,.35,(a+b)*.996);const x=(a*a-b*b+L0*L0)/(2*L0),h=Math.sqrt(Math.max(0,a*a-x*x));_p.copy(pole).addScaledVector(_d,-pole.dot(_d));if(_p.lengthSq()<1e-5)_p.set(0,0,1);_p.normalize();
  mid.copy(s).addScaledVector(_d,x).addScaledVector(_p,h);end.copy(s).addScaledVector(_d,L0)}
/* aim a limb bone: its own -Y runs down the limb, +Z is the hint */
function aim(bone,o,to,zx,zy,zz){_Y.copy(o).sub(to).normalize();_Z.set(zx,zy,zz).addScaledVector(_Y,-(zx*_Y.x+zy*_Y.y+zz*_Y.z));if(_Z.lengthSq()<1e-5)_Z.set(0,.01,1);_Z.normalize();_X.crossVectors(_Y,_Z);_m.makeBasis(_X,_Y,_Z);bone.position.copy(o);bone.quaternion.setFromRotationMatrix(_m)}
function aimHand(bone,o,hd,pn,left){_Y.set(-hd[0],-hd[1],-hd[2]).normalize();_X.set(pn[0],pn[1],pn[2]);if(left)_X.negate();_X.addScaledVector(_Y,-_X.dot(_Y));if(_X.lengthSq()<1e-5)_X.set(1,0,0);_X.normalize();_Z.crossVectors(_X,_Y);_m.makeBasis(_X,_Y,_Z);bone.position.copy(o);bone.quaternion.setFromRotationMatrix(_m)}

/* a pose is a flat list of numbers so it can be smoothed in one pass */
const PZ={px:0,py:1,pz:2,pit:3,rol:4,twi:5,hyaw:6,lx:7,ly:8,lz:9,rx:10,ry:11,rz:12,fl:13,/*13-15 left foot*/fr:16,/*16-18 right foot*/lp:19,rp:20,hy:21,hp:22,hdL:23,/*23-25*/pnL:26,/*26-28*/hdR:29,pnR:32,elL:35,elR:36,shr:37,N:38};
const RATE=new Float32Array(PZ.N).fill(16);for(let i=13;i<=20;i++)RATE[i]=30;for(let i=7;i<=12;i++)RATE[i]=20;RATE[0]=RATE[1]=RATE[2]=18;RATE[3]=RATE[4]=RATE[5]=11;RATE[21]=RATE[22]=8;
const setV=(P,i,x,y,z)=>{P[i]=x;P[i+1]=y;P[i+2]=z};

function posePlayer(p,f,dt,now){const A0=f.A||(f.A={cur:null,ph:Math.random(),P:new Float32Array(PZ.N),idle:Math.random()*9,lv:[0,0]}),P=A0.P,sc=f.size,c=Math.cos(p.yaw),s=Math.sin(p.yaw),b=S.ball;
  const vx=(p.vx*c-p.vy*s)/sc,vz=(p.vx*s+p.vy*c)/sc,sp=Math.min(20,hyp(vx,vz)),mv=clamp(sp/2.2,0,1),run=clamp((sp-5)/7,0,1),dx=sp>.2?vx/sp:0,dz=sp>.2?vz/sp:1,side=Math.abs(dx),zz=hgt(p),air=zz>.12,has=holdingBall(p),t=now+A0.idle;
  // how hard he is changing direction leans the body into it
  const ax=clamp((vx-A0.lv[0])/Math.max(.008,dt),-40,40),az=clamp((vz-A0.lv[1])/Math.max(.008,dt),-40,40);A0.lv[0]=vx;A0.lv[1]=vz;
  const livePh=S.ph==='live'||S.ph==='inb',ready=livePh&&!p.def&&!has,ac=p.act,ak=ac?ac.k:'',screen=ak==='screen',boxing=p.box>now;const guard=p.def&&run<.75&&livePh||screen||boxing,mvA=ac&&ac.mv,drib=has&&!p.shoot&&(p.drb||mvA)&&!(ac&&!mvA&&ak!=='ft'),grip=has&&!p.shoot&&!drib;let cr=guard?.62:drib?.42:grip?.4:ready?.2:.06;cr+=run*.14;if(p.stumble>now)cr+=.2;if(mvA)cr+=ak==='hesi'&&ac.u<.6?-.32:ak==='step'?.05:.24*Math.sin(ac.u*Math.PI);if(p.back>now)cr+=.28;
  // coming down: knees and hips soak it up, more from higher
  const ld=p.landT!=null?now-p.landT:9,lk=ld<.34?Math.sin(Math.PI*Math.pow(ld/.34,.55))*clamp((p.landV||9)/14,.4,1.1):0;cr+=lk*.62;
  // ----- legs: planted foot travels back under him exactly as fast as he moves forward
  const stride=guard?1.7+sp*.17:2.7+sp*.34,duty=guard?.6:lerp(.62,.36,clamp(sp/15,0,1)),S0=stride*duty;A0.ph=(A0.ph+sp*dt/stride)%1;const base=guard?.92:drib?.5:lerp(ready?.62:.42,.17,run);
  for(let i=0;i<2;i++){const L=i===0,sg=L?1:-1,u=(A0.ph+(L?0:.5))%1;let al,lift=0,pit=0;if(u<duty){const w=u/duty;al=S0*(.5-w);pit=w>.62?(w-.62)/.38*(.25+.55*run):w<.12?-(1-w/.12)*.22*run:0;lift=w>.62?(w-.62)/.38*(.1+.16*run):0}
    else{const w=(u-duty)/(1-duty);al=S0*(-.5+ez(w));lift=Math.sin(Math.PI*Math.pow(w,.8))*(guard?.16:.2+run*.95)+(.1+.16*run)*(1-w);pit=lerp(.35+.9*run,-.2*run,ez(w))}
    const o=L?PZ.fl:PZ.fr,bx=sg*base,ox=clamp(dx*al,L?-.75:-1.5,L?1.5:.75);setV(P,o,bx+ox*mv,ANK+lift*mv,(guard?(L?.12:-.1):drib?(L?.28:-.22)*(1-run):0)+dz*al*mv);P[L?PZ.lp:PZ.rp]=pit*mv*(dz>-.2?1:.3)}
  const cyc=A0.ph*Math.PI*2,bob=Math.cos(cyc*2+.6)*mv*(.035+run*.07);
  setV(P,PZ.px,Math.sin(cyc)*-.05*mv,HIP+.05-cr+bob+Math.sin(t*1.9)*.012,-(guard?.28:0)-cr*.12+run*.12);
  P[PZ.pit]=(guard?.52:drib?.24:grip?.3:.04)+lk*.3+run*.24+clamp(az*.006,-.16,.2);P[PZ.rol]=clamp(-ax*.007,-.2,.2);P[PZ.twi]=Math.sin(cyc)*.24*run*(has?.4:1);P[PZ.hyaw]=Math.sin(cyc)*-.13*run;P[PZ.shr]=0;P[PZ.elL]=P[PZ.elR]=0;
  // ----- arms: swing against the legs when running, hang loose when standing
  const sw=Math.sin(cyc),bent=clamp(sp/6,0,1);for(const L of[1,0]){const sg=L?1:-1,q=sw*sg*-1;setV(P,L?PZ.lx:PZ.rx,sg*lerp(.8,.62,run)-sg*Math.max(0,q)*.18*run,lerp(2.98,3.75,bent)+q*.42*run+Math.sin(t*1.9)*.02,lerp(.14,.42,bent)+q*(.3+run*.95)*mv);setV(P,L?PZ.hdL:PZ.hdR,-sg*.1,lerp(-1,.05,bent),lerp(.12,1,bent));setV(P,L?PZ.pnL:PZ.pnR,-sg,0,0)}
  if(ready&&sp<5){const k=1-sp/5,w=Math.sin(t*2.3)*.05;for(const L of[1,0]){const sg=L?1:-1,o=L?PZ.lx:PZ.rx;P[o]=lerp(P[o],sg*.74,k);P[o+1]=lerp(P[o+1],3.62+w,k);P[o+2]=lerp(P[o+2],.72,k);setV(P,L?PZ.hdL:PZ.hdR,sg*.1,.25,1);setV(P,L?PZ.pnL:PZ.pnR,-sg*.8,.1,.5)}P[PZ.pit]+=.16*k;P[PZ.px]+=Math.sin(t*1.1)*.07*k}
  if(guard){const w=Math.sin(t*3.1)*.12;for(const L of[1,0]){const sg=L?1:-1;setV(P,L?PZ.lx:PZ.rx,sg*1.42,3.95+w*sg+(L?.25:0),.72);setV(P,L?PZ.hdL:PZ.hdR,sg*.55,.55,.6);setV(P,L?PZ.pnL:PZ.pnR,-sg*.25,.1,1)}}
  // ----- dribbling: the hand rides the ball up and pushes it down, the other arm keeps the defender off
  const bl=toLocal(p,b.x,b.y,b.z);
  /* both hands on the ball */
  const two=(x,y,z,w=.36)=>{for(const L of[1,0]){const sg=L?1:-1;setV(P,L?PZ.lx:PZ.rx,x+sg*w,y-.05,z-.1);setV(P,L?PZ.hdL:PZ.hdR,-sg*.25,.45,.85);setV(P,L?PZ.pnL:PZ.pnR,-sg,.05,.1)}};
  const hands=f.A.hw||(f.A.hw=[{w:0},{w:0}]);hands[0].on=hands[1].on=0;
  if(drib){const hu=p.hsw?clamp((now-p.hsw.t)/HSW[p.hsw.k],0,1):9,left=p.hsw?(hu<.4?p.hsw.h<0:p.hand<0):mvA?bl[0]>.05:(p.hand||1)<0,i=left?PZ.lx:PZ.rx,j=left?PZ.rx:PZ.lx,sg=left?1:-1,low=bl[1]<1.7;
    if(mvA){setV(P,i,bl[0]+sg*.03,Math.max(bl[1]+.5,2.6-cr*.55),bl[2]-.2);setV(P,left?PZ.hdL:PZ.hdR,-sg*.08,low?-.42:-.12,1);setV(P,left?PZ.pnL:PZ.pnR,0,-1,-.12)}
    else{/* the hand stays on the ball while he has it, follows through, and goes to meet it (dribHand) */const o={},h=left?-1:1,q=p.hsw?(hu<.4?[bl[0],Math.max(bl[1]+.46,2.1),bl[2]-.26]:dribHand(p,lerp(.72,.999,(hu-.4)/.6),h,o)):dribHand(p,p.dc||0,h,o),n=o.n||[0,1,0],d=[-n[0]*(n[2]-n[1]*.2),-n[1]*(n[2]-n[1]*.2)-.2,1-n[2]*(n[2]-n[1]*.2)],X=hands[left?0:1];
      /* what was left over from a catch or a move is in the hand too */if(!p.hsw&&(p.dc||0)<HD&&now-p.dOfT<.3){const e=dribPos(p);q[0]+=bl[0]-e[0];q[1]+=bl[1]-e[1];q[2]+=bl[2]-e[2]}setV(P,i,...q);setV(P,left?PZ.hdL:PZ.hdR,...d);setV(P,left?PZ.pnL:PZ.pnR,-n[0],-n[1],-n[2]);X.on=!p.hsw||hu<.25||hu>.4?1:0}
    if(p.hsw&&p.hsw.k==='legs'){const k=Math.sin(hu*Math.PI),fw=p.hsw.h>0?PZ.fl:PZ.fr,bk=fw===PZ.fl?PZ.fr:PZ.fl;P[fw+2]=lerp(P[fw+2],1.25,k);P[bk+2]=lerp(P[bk+2],-1.0,k);P[fw]=lerp(P[fw],fw===PZ.fl?.6:-.6,k);P[bk]=lerp(P[bk],bk===PZ.fl?.65:-.65,k)}
    setV(P,j,-sg*.98,3.7-run*.1,.68+run*.2);setV(P,left?PZ.hdR:PZ.hdL,sg*.35,.35,.8);setV(P,left?PZ.pnR:PZ.pnL,-sg*.5,-.2,.8);P[PZ.twi]+=sg*-.16;P[PZ.rol]+=sg*-.05;
    if(mvA){const u=ac.u,o=ac.out||0;/* sell it with the shoulders and hips, then go: out is to his left when positive */const jab=Math.sin(seg(u,0,.4)*Math.PI),go2=Math.sin(seg(u,.3,1)*Math.PI);if(ak!=='step'&&ak!=='hesi'){P[PZ.px]+=o*(-jab*.34+go2*.3);P[PZ.rol]+=o*(jab*.3-go2*.26);P[PZ.twi]+=o*(-jab*.25+go2*.3);P[PZ.pit]+=.16*go2;P[PZ.shr]=.05*jab}
      if(ak==='btl'){const k=Math.sin(u*Math.PI),fw=(p.hand||1)>0?PZ.fl:PZ.fr,bk=fw===PZ.fl?PZ.fr:PZ.fl;P[fw+2]=lerp(P[fw+2],1.35,k);P[bk+2]=lerp(P[bk+2],-1.05,k);P[fw]=lerp(P[fw],fw===PZ.fl?.55:-.55,k);P[bk]=lerp(P[bk],bk===PZ.fl?.6:-.6,k);P[fw+1]=lerp(P[fw+1],ANK,k);P[bk+1]=lerp(P[bk+1],ANK+.08,k)}
      if(ak==='cross'||ak==='inout'){const k=jab,ft=o>0?PZ.fr:PZ.fl;P[ft]=lerp(P[ft],o>0?-1.25:1.25,k);P[ft+1]=lerp(P[ft+1],ANK,k)}
      if(ak==='behind'){P[PZ.pit]+=.12*go2;P[i+2]=Math.min(P[i+2],bl[2]+.1)}
      if(ak==='hesi'){const k=Math.sin(seg(u,0,.66)*Math.PI);P[PZ.pit]-=.2*k;P[PZ.shr]=.12*k;P[PZ.hp]=-.1*k}
      if(ak==='step'){const k=seg(u,.2,1);P[PZ.pit]-=.12*Math.sin(k*Math.PI);if(u<.32){P[PZ.fl+2]=lerp(P[PZ.fl+2],1.35,seg(u,0,.2));P[PZ.fl+1]=ANK}}}}
  else if(grip){two(bl[0],bl[1],bl[2],ak==='pass'&&ac.u>.42?.6:.36);if(ak!=='pass'){P[PZ.twi]+=(p.hand||1)*.1}if(p.rebT&&now-p.rebT<.55){P[PZ.elL]=P[PZ.elR]=0;P[PZ.pit]=.1}else if(!ac&&sp<2){/* pivoting on the ball of one foot */P[PZ.fr+2]+=.35+Math.sin(t*4.4)*.22;P[PZ.fr]-=.12}}
  // ----- off the floor: knees come up as he rises, legs reach for the floor as he falls
  if(air){const k=clamp(zz/.9,0,1),up=clamp((p.vz||0)/9,-1,1),r1=clamp(p.spd/9,0,1),n1=(p.num%3-1)*.12,lo=(o,x,y,z,pt,pi)=>{P[o]=lerp(P[o],x,k);P[o+1]=lerp(P[o+1],y,k);P[o+2]=lerp(P[o+2],z,k);P[pi]=lerp(P[pi],pt,k)};lo(PZ.fl,.4+n1,.42+Math.max(0,up)*.32+r1*.2,-.1-up*.22+r1*.35,.6,PZ.lp);lo(PZ.fr,-.4+n1,.5+Math.max(0,up)*.5+r1*.35,-.28-Math.max(0,up)*.3,.75,PZ.rp);P[PZ.py]=lerp(P[PZ.py],HIP+.05,k);P[PZ.pz]=lerp(P[PZ.pz],up*.08,k);P[PZ.pit]+=(up>0?-.04:.1)*k}
  // ----- passes and catches: a step into it, thumbs down; hands out early for the ball, giving as it arrives
  const pt=now-(p.passT??-9);if(pt<.34&&!has){const u=ez(pt/.08),v=1-ez(seg(pt,.16,.34));for(const L of[1,0]){const sg=L?1:-1;setV(P,L?PZ.lx:PZ.rx,sg*.34,4.35,lerp(.9,2.0,u*v));setV(P,L?PZ.hdL:PZ.hdR,sg*.35,-.15,1);setV(P,L?PZ.pnL:PZ.pnR,sg*.4,-.6,.5)}P[PZ.pit]+=.2*u*v;P[PZ.fr+2]+=.95*u*v;P[PZ.fr+1]=ANK}
  if(ak==='pass'){P[PZ.fr+2]+=.6*ac.u;P[PZ.pit]+=.1*ac.u}
  if(b.ps&&b.ps.to===p&&!has){const u=clamp((now-b.ps.t0)/b.ps.T,0,1),k=ez(seg(u,.12,.6));for(const L of[1,0]){const sg=L?1:-1,o=L?PZ.lx:PZ.rx;P[o]=lerp(P[o],clamp(bl[0]*.3,-.9,.9)+sg*.34,k);P[o+1]=lerp(P[o+1],clamp(bl[1],3.2,6.6)*.5+2.25,k);P[o+2]=lerp(P[o+2],1.35,k);setV(P,L?PZ.hdL:PZ.hdR,sg*.1,.75,.55);setV(P,L?PZ.pnL:PZ.pnR,-sg*.3,.1,1)}P[PZ.py]-=.18*k;P[PZ.pit]+=.08*k}
  // ----- shots
  const me=p.isMe,ft=now-(p.relT??-9);
  if(p.shoot>0&&p.shotK==='dunk'){const e=p.shoot,ty=p.dunkTy|0,q=dunkBall(ty,e),k=ez(seg(e,.62,1));if(ty===0)two(q[0],q[1],q[2],.3);else{setV(P,PZ.rx,q[0]-.02,q[1]-.38,q[2]-.2);setV(P,PZ.hdR,0,1-k*1.5,.35+k);setV(P,PZ.pnR,.2,-.2,1);setV(P,PZ.lx,.95,4.6,.4)}
    if(ty===4){if(e>.36&&e<.62){setV(P,PZ.lx,q[0]+.05,q[1]-.3,q[2]);setV(P,PZ.hdL,0,-.4,.9)}}
    P[PZ.pit]=lerp(-.28,.42,k);setV(P,PZ.fl,.4,lerp(1.5,.9,k),lerp(-.75,.35,k));setV(P,PZ.fr,-.4,lerp(1.15,1.2,k),lerp(-.4,.6,k));P[PZ.lp]=.9;P[PZ.rp]=.8;P[PZ.hp]=0;if(ty===4){const up=ez(seg(e,.08,.34))*(1-ez(seg(e,.62,.9)));setV(P,PZ.fr,-.35,lerp(1.2,2.3,up),lerp(-.4,1.5,up));P[PZ.pit]+=.3*up}}
  else if(p.hang>now){for(const L of[1,0]){const sg=L?1:-1;setV(P,L?PZ.lx:PZ.rx,sg*.5,7.2,.55);setV(P,L?PZ.hdL:PZ.hdR,0,.8,.6);setV(P,L?PZ.pnL:PZ.pnR,0,-.4,1)}const w=Math.sin((p.hang-now)*7)*.35;setV(P,PZ.fl,.42,1.35,.25+w);setV(P,PZ.fr,-.42,1.1,.45+w);P[PZ.pit]=.1;P[PZ.lp]=P[PZ.rp]=.6}
  else if(p.shoot>0){const e=p.shoot,K=p.shotK,h=p.sHand||1,q=shotBall(K,e,h),v=ez(seg(e,.55,1)),A1=h>0?[PZ.rx,PZ.hdR,PZ.pnR,PZ.fr,PZ.rp,PZ.lx,PZ.hdL,PZ.pnL,PZ.fl,PZ.lp]:[PZ.lx,PZ.hdL,PZ.pnL,PZ.fl,PZ.lp,PZ.rx,PZ.hdR,PZ.pnR,PZ.fr,PZ.rp],g=-h;
    if(K==='lay'){/* gather in two hands, long last step, knee drives up on the shooting side, other arm keeps the defender off */const w=ez(seg(e,.35,.6));if(e<.42){two(q[0],q[1],q[2]);P[A1[8]+2]=lerp(P[A1[8]+2],1.35,Math.sin(e/.42*Math.PI));P[PZ.pit]=.42}else{setV(P,A1[0],q[0]-g*.03,q[1]-.42,q[2]-.12);setV(P,A1[1],0,.6,.8);setV(P,A1[2],0,.9,-.3);setV(P,A1[5],-g*lerp(.35,1.0,w),lerp(4.2,4.7,w),.85);setV(P,A1[6],-g*.3,.5,.8);setV(P,A1[2+5],g*.6,-.1,.7);setV(P,A1[3],g*.36,lerp(.5,2.15,w),lerp(.1,.85,w));P[A1[4]]=.55;setV(P,A1[8],-g*.32,.38,lerp(.2,-.6,w));P[A1[9]]=.85;P[PZ.pit]=lerp(.34,-.04,w);P[PZ.rol]=g*-.12*w;P[PZ.twi]=g*.3*w}}
    else if(K==='float'||K==='hook'){const w=ez(seg(e,.3,.7)),hk=K==='hook';setV(P,A1[0],q[0]-g*.02,q[1]-.42,q[2]-.12);setV(P,A1[1],hk?-g*.4:0,.9,.35);setV(P,A1[2],hk?-g*.6:0,.2,.8);setV(P,A1[5],-g*lerp(.4,hk?1.25:.9,w),lerp(4,hk?5:4.6,w),hk?.35:.8);setV(P,A1[3],g*.4,lerp(.4,hk?1.7:1.2,w),lerp(0,.5,w));P[A1[4]]=.6;P[PZ.pit]=lerp(.25,-.05,w);P[PZ.twi]=hk?g*.75*w:0;P[PZ.rol]=hk?g*-.2*w:0}
    else{const load=Math.sin(Math.PI*clamp(e/.6,0,1)),nd=seg(e,.4,.55),fd=ac&&ac.o&&ac.o.fade?1:0;if(!air){P[PZ.py]=HIP+.05-load*.72;P[PZ.pz]=-load*.26;setV(P,PZ.fl,.42,ANK+nd*.22,-.02);setV(P,PZ.fr,-.42,ANK+nd*.22,.18);P[PZ.lp]=P[PZ.rp]=nd*.65}
      P[PZ.pit]=lerp(.34*load,-.06-fd*.24,v);P[PZ.twi]=.1;if(fd&&air){P[PZ.fl+2]=.75;P[PZ.fl+1]=.95;P[PZ.fr+2]=.35}setV(P,PZ.rx,q[0]-.04,q[1]-lerp(.36,.42,v),q[2]-lerp(.24,.2,v));setV(P,PZ.hdR,0,lerp(.35,.95,v),lerp(-.7,-.15,v));setV(P,PZ.pnR,0,lerp(.9,.35,v),lerp(.3,1,v));P[PZ.elR]=1;
      setV(P,PZ.lx,q[0]+.42,q[1]-.32,q[2]-.05);setV(P,PZ.hdL,-.15,1,.1);setV(P,PZ.pnL,-1,0,0)}}
  else if(ft<.8&&p.relK&&!has){const k=ez(ft/.1),o=1-ez(seg(ft,.5,.8)),h=p.relH||1,X=h>0?PZ.rx:PZ.lx,g=-h;if(p.relK!=='dunk'){P[X]=lerp(P[X],g*.3,o);P[X+1]=lerp(P[X+1],lerp(6.9,7.05,k),o);P[X+2]=lerp(P[X+2],.85,o);setV(P,h>0?PZ.hdR:PZ.hdL,0,lerp(.9,-.75,k),.75);setV(P,h>0?PZ.pnR:PZ.pnL,0,-.6,lerp(1,-.4,k));P[h>0?PZ.elR:PZ.elL]=1;if(p.relK==='jump'){P[PZ.lx]=lerp(P[PZ.lx],.42,o);P[PZ.ly]=lerp(P[PZ.ly],6.1,o);P[PZ.lz]=lerp(P[PZ.lz],.8,o);setV(P,PZ.hdL,0,1,.2)}}}
  // ----- defence: a hand up on the close-out, a full stretch at a shot, a reach for the ball
  const wall=ak==='contest'&&!p.def?0:ak==='contest';if(p.contest||wall){const k=ac&&ac.hand?ac.hand<0:(p.num&1)===1,b2=ac&&ac.two,sw=p.swat?seg(now-p.swat,0,.16):0,hx=(k?1:-1)*lerp(.42,clamp(bl[0],-1,1),.4);setV(P,k?PZ.lx:PZ.rx,hx,lerp(7.3,6.3,sw),lerp(.7,1.5,sw));setV(P,k?PZ.hdL:PZ.hdR,0,lerp(.95,-.4,sw),lerp(.3,1,sw));setV(P,k?PZ.pnL:PZ.pnR,0,-.2,1);if(b2)setV(P,k?PZ.rx:PZ.lx,(k?-1:1)*.5,7.0,.6);else setV(P,k?PZ.rx:PZ.lx,(k?-1:1)*1.15,air?4.9:4.6,.35);setV(P,k?PZ.hdR:PZ.hdL,0,b2?.9:.1,.6);P[PZ.pit]=air?-.05:.12;P[PZ.rol]+=(k?-1:1)*.1;P[PZ.shr]=.14;if(air&&!b2){const o=k?PZ.fr:PZ.fl;P[o+1]+=.35;P[o+2]-=.35}}
  else if(p.hu&&!has){const k=(p.num&1)===1;setV(P,k?PZ.lx:PZ.rx,(k?1:-1)*.5,6.5,.95);setV(P,k?PZ.hdL:PZ.hdR,0,.9,.4);setV(P,k?PZ.pnL:PZ.pnR,0,-.1,1);P[PZ.pit]=Math.min(P[PZ.pit],.26);P[PZ.py]+=.2}
  if(p.reach){const L=bl[0]>0;setV(P,L?PZ.lx:PZ.rx,clamp(bl[0],-1.6,1.6),clamp(bl[1]+.1,2,4.4),clamp(bl[2],.6,2.1));setV(P,L?PZ.hdL:PZ.hdR,0,-.2,1);setV(P,L?PZ.pnL:PZ.pnR,L?-1:1,.3,0);P[PZ.pit]+=.26;P[PZ.twi]+=L?-.4:.4;const o=L?PZ.fl:PZ.fr;P[o+2]+=.6}
  // ----- screens: feet wide, arms crossed on the chest. Boxing out: wide and low, arms back to feel him
  if(screen){P[PZ.fl]=.95;P[PZ.fr]=-.95;P[PZ.pit]=.08;P[PZ.py]+=.2;for(const L of[1,0]){const sg=L?1:-1;setV(P,L?PZ.lx:PZ.rx,-sg*.28,4.35+(L?.1:-.1),.62);setV(P,L?PZ.hdL:PZ.hdR,-sg,.15,.1);setV(P,L?PZ.pnL:PZ.pnR,0,0,-1)}}
  if(boxing&&!air)for(const L of[1,0]){const sg=L?1:-1;setV(P,L?PZ.lx:PZ.rx,sg*1.35,4.3,-.15);setV(P,L?PZ.hdL:PZ.hdR,sg*.6,.6,-.2)}
  if(p.seal>now){setV(P,PZ.rx,-.9,5.9,.7);setV(P,PZ.hdR,0,1,.3);setV(P,PZ.pnR,0,0,1);P[PZ.py]-=.3}
  if(p===S.me&&S.callT&&now-S.callT<.9&&!has){setV(P,PZ.rx,-.55,7.0,.3);setV(P,PZ.hdR,0,1,0)}
  // ----- going up for a rebound: both arms, late and high
  if(ak==='board'){const k=air?1:.4;for(const L of[1,0]){const sg=L?1:-1,o=L?PZ.lx:PZ.rx;P[o]=lerp(P[o],clamp(bl[0]*.5,-.5,.5)+sg*.4,k);P[o+1]=lerp(P[o+1],7.2,k);P[o+2]=lerp(P[o+2],.55,k);setV(P,L?PZ.hdL:PZ.hdR,-sg*.1,1,.25);setV(P,L?PZ.pnL:PZ.pnR,-sg*.5,0,.9)}P[PZ.pit]=-.04}
  // ----- knocked: the chest takes the hit and the feet catch up
  if(p.bmp){const e=now-p.bmp.t;if(e<.5){const k=Math.sin(Math.PI*Math.pow(e/.5,.5))*p.bmp.m,lx=p.bmp.x*c-p.bmp.y*s,lz=p.bmp.x*s+p.bmp.y*c;P[PZ.rol]+=clamp(-lx*.42*k,-.45,.45);P[PZ.pit]+=clamp(lz*.42*k,-.45,.45);P[PZ.px]+=lx*.16*k;P[PZ.pz]+=lz*.16*k}}
  if(p.back>now){P[PZ.pit]=.12;P[PZ.pz]-=.15+Math.max(0,Math.sin(now*9))*.25}
  // ----- reactions once the play is dead
  if(p.cele&&now>p.cele.t&&now<(p.cele.until??1e9)&&!has&&!air){const e=now-p.cele.t,k=p.cele.k,o=ez(e/.25);if(k==='three'){for(const L of[1,0]){const sg=L?1:-1;setV(P,L?PZ.lx:PZ.rx,sg*1.15,6.75+Math.sin(e*9)*.08,.25);setV(P,L?PZ.hdL:PZ.hdR,sg*.1,1,0);setV(P,L?PZ.pnL:PZ.pnR,0,0,1)}}
    else if(k==='flex'){for(const L of[1,0]){const sg=L?1:-1;setV(P,L?PZ.lx:PZ.rx,sg*1.0,5.95,.42);setV(P,L?PZ.hdL:PZ.hdR,-sg*.5,.8,-.2);setV(P,L?PZ.pnL:PZ.pnR,-sg,0,-.3)}P[PZ.pit]=.12+Math.sin(e*14)*.04}
    else if(k==='pump'){const w=Math.abs(Math.sin(e*5.5));setV(P,PZ.rx,-.6,3.9+w*1.5,.9);setV(P,PZ.hdR,.1,.9,.35);P[PZ.pit]=.2*(1-w)}
    else if(k==='clap'){const w=Math.abs(Math.sin(e*11))*.3;for(const L of[1,0]){const sg=L?1:-1;setV(P,L?PZ.lx:PZ.rx,sg*(.12+w),4.7,1.05);setV(P,L?PZ.hdL:PZ.hdR,0,.8,.6);setV(P,L?PZ.pnL:PZ.pnR,-sg,0,0)}}
    else if(k==='hips'){for(const L of[1,0]){const sg=L?1:-1;setV(P,L?PZ.lx:PZ.rx,sg*.7,3.78,.06);setV(P,L?PZ.hdL:PZ.hdR,-sg*.6,-.3,.6);setV(P,L?PZ.pnL:PZ.pnR,-sg,0,0)}}
    else if(k==='down'){for(const L of[1,0]){const sg=L?1:-1;setV(P,L?PZ.lx:PZ.rx,sg*.72,3.72,-.02);setV(P,L?PZ.hdL:PZ.hdR,-sg*.6,-.3,.6);setV(P,L?PZ.pnL:PZ.pnR,-sg,0,0);}P[PZ.pit]=.16*o}}
  // ----- crossed over so badly he sits down
  const fe=p.fall!=null?now-p.fall:9;if(fe<1.8){const k=ez(fe/.32)*(1-ez(seg(fe,1.25,1.8)));const M=(i,v)=>P[i]=lerp(P[i],v,k);M(PZ.py,.72);M(PZ.pz,-.7);M(PZ.pit,-.42);M(PZ.fl,.62);M(PZ.fl+1,ANK+.05);M(PZ.fl+2,1.35);M(PZ.fr,-.55);M(PZ.fr+1,ANK);M(PZ.fr+2,1.75);M(PZ.lx,.95);M(PZ.ly,.45);M(PZ.lz,-1.45);M(PZ.rx,-.95);M(PZ.ry,.45);M(PZ.rz,-1.5);M(PZ.lp,-.5);M(PZ.rp,-.5)}
  else if(p.stumble>now){P[PZ.rol]+=Math.sin(now*15)*.16;P[PZ.pit]+=.16;P[PZ.lx]+=.35;P[PZ.rx]-=.35;P[PZ.ly]+=.5;P[PZ.ry]+=.5}
  // ----- eyes on the ball, or on the rim when shooting
  const look=p.lk?toLocal(p,...p.lk):p.shoot>0||ft<.8?toLocal(p,HOOP.x,HOOP.y,HOOP.z):has&&p.spd<12?toLocal(p,HOOP.x,HOOP.y+4,6):bl,ly=look[1]-5.9;P[PZ.hy]=clamp(Math.atan2(look[0],look[2]),-1.15,1.15);P[PZ.hp]=clamp(-Math.atan2(ly,Math.max(1,hyp(look[0],look[2]))),-.7,.45);if(p.cele&&p.cele.k==='down')P[PZ.hp]=.5;
  // ----- smooth and solve
  let C=A0.cur;if(!C)C=A0.cur=Float32Array.from(P);else{const fast=p.shoot>0||ac||pt<.38||b.ps&&b.ps.to===p||p.catT!=null&&now-p.catT<.3?1.7:1;for(let i=0;i<PZ.N;i++)C[i]+=(P[i]-C[i])*(1-Math.exp(-RATE[i]*fast*dt))
    /* a hand on the ball is exactly on it, not a moment behind */for(const s of[0,1]){const X=hands[s];X.w=clamp(X.w+(X.on?dt*8:-dt*9),0,1);if(X.w>0&&X.on)for(const o of s?[PZ.rx,PZ.hdR,PZ.pnR]:[PZ.lx,PZ.hdL,PZ.pnL])for(let k=0;k<3;k++)C[o+k]=lerp(C[o+k],P[o+k],ez(X.w))}}
  f.root.position.set(p.x,zz,p.y);f.root.rotation.y=p.yaw;f.root.scale.setScalar(sc);solvePose(f,C);if(MV&&(!window.__photo||window.__photo===2)&&!MVOFF.on)mvFor(p,f,C,dt,now,{ak,ac,has,air,guard,screen,boxing,drib,mvA,bl:bl[0],vx,vz})}
const MVOFF={on:false};

const q1=T3&&new T3.Quaternion(),q2=T3&&new T3.Quaternion(),q3=T3&&new T3.Quaternion(),eu=T3&&new T3.Euler(0,0,0,'YXZ'),J=T3&&Array.from({length:16},()=>V()),tg=T3&&V(),pl=T3&&V();
/* where an elbow may point (owner's complaint, twice: they bent like nobody's do). Worked out in the chest's own frame from where the hand is: down, a little
   out and back when the hand is low; out and down when it is up. have: the way it points now, kept if it is within lim radians of that */
const eA=T3&&V(),eB=T3&&V(),eC=T3&&V(),eQ=T3&&new T3.Quaternion();
function elbowPole(out,sg,q,sh,w,have,lim){eA.copy(w).sub(sh);const l=eA.length()||1;eC.copy(eA).applyQuaternion(eQ.copy(q).invert());const k=clamp((eC.y+.35)/1.35,0,1),fr=clamp(eC.z/1.4,0,1);eA.divideScalar(l);
  eB.set(sg*lerp(.34+.1*fr,.8,k),lerp(-1,-.5,k),lerp(-.62,.1,k)).applyQuaternion(q);eB.addScaledVector(eA,-eB.dot(eA));if(eB.lengthSq()<1e-4)eB.set(sg*.3,0,-1).applyQuaternion(q);eB.normalize();
  if(!have)return out.copy(eB);eC.copy(have).addScaledVector(eA,-have.dot(eA));if(eC.lengthSq()<1e-5)return out.copy(eB);eC.normalize();const c=clamp(eC.dot(eB),-1,1),a=Math.acos(c);if(a<=lim)return out.copy(eC);const u=lim/a,sn=Math.sin(a);if(sn<.02)return out.copy(eB);return out.copy(eB).multiplyScalar(Math.sin((1-u)*a)/sn).addScaledVector(eC,Math.sin(u*a)/sn).normalize()}
function solvePose(f,C){const B=f.bones,rot=(q,y,x,z)=>q.setFromEuler(eu.set(x,y,z)),at=(o,q,x,y,z,out)=>out.set(x,y,z).applyQuaternion(q).add(o);
  const pel=J[0].set(C[0],C[1],C[2]);rot(q1,C[6],C[3]*.45,C[4]*.6);B[0].position.copy(pel);B[0].quaternion.copy(q1);
  const sp=at(pel,q1,0,.4,0,J[1]);rot(q2,C[5]*.45,C[3]*.85,C[4]*.8);B[1].position.copy(sp);B[1].quaternion.copy(q2);
  const ch=at(sp,q2,0,.55,0,J[2]);rot(q3,C[5],C[3]*1.15,C[4]);B[2].position.copy(ch);B[2].quaternion.copy(q3);
  const nk=at(ch,q3,0,1,0,J[3]);rot(q2,C[5]*.5+C[21]*.45,C[3]*.55+C[22]*.4,C[4]*.5);B[3].position.copy(nk);B[3].quaternion.copy(q2);
  const hd=at(nk,q2,0,.27,.02,J[4]);rot(q2,C[21],C[22]+C[3]*.12,C[4]*.2);B[4].position.copy(hd);B[4].quaternion.copy(q2);
  for(const L of[1,0]){const sg=L?1:-1,i=L?5:8,o=L?7:10,h=L?23:29,n=L?26:32,up=clamp((C[o+1]-5)/2.2,0,1);const sh=at(ch,q3,sg*(.74-up*.1),.75+C[37]+up*.2,up*.04,J[5]);tg.set(C[o],C[o+1],C[o+2]);
    // elbows point back and out; tucked under the ball when shooting
    const el=C[L?35:36];pl.set(sg*lerp(.75,.12,el),lerp(-.55,-.45,el)-up*.1,lerp(-.75,up>.4?.65:-.35,el));if(up>.5&&el<.5)pl.set(sg*.9,-.1,.35);elbowPole(pl,sg,q3,sh,tg,pl,el>.4?.8:.4);ik(sh,tg,UA,FA,pl,J[6],J[7]);_e.copy(_p);
    aim(B[i],sh,J[6],-_e.x,-_e.y,-_e.z);aim(B[i+1],J[6],J[7],-_e.x,-_e.y,-_e.z);aimHand(B[i+2],J[7],[C[h],C[h+1],C[h+2]],[C[n],C[n+1],C[n+2]],L)}
  for(const L of[1,0]){const sg=L?1:-1,i=L?11:14,o=L?13:16,pt=C[L?19:20];const hp=at(pel,q1,sg*.36,-.05,0,J[8]);tg.set(C[o],C[o+1],C[o+2]);pl.set(sg*(.12+Math.max(0,sg*C[o]-.5)*.55),.1,1);ik(hp,tg,TH,SH,pl,J[9],J[10]);_e.copy(_p);aim(B[i],hp,J[9],_e.x,_e.y,_e.z);aim(B[i+1],J[9],J[10],_e.x,_e.y,_e.z);
    rot(q2,sg*(.16+Math.max(0,sg*C[o]-.6)*.4),pt,0);B[i+2].position.copy(J[10]);B[i+2].quaternion.copy(q2)}}

/* ---------- the last few seconds, for replays ---------- */
const RN=210,RF=5+17*7,REC={buf:null,n:0,i:0,on:true};
function recFrame(now){if(REC.n&&now-REC.last<.03&&now>REC.last)return;REC.last=now;if(!REC.buf)REC.buf=new Float32Array(RN*(12*RF+12));const o=REC.i*(12*RF+12),B=REC.buf;B[o]=now;const b=AR.ball;B.set([b.position.x,b.position.y,b.position.z,b.quaternion.x,b.quaternion.y,b.quaternion.z,b.quaternion.w,S.net,S.rimShake||-9],o+1);
  POOL.forEach((f,k)=>{if(k>11)return;let a=o+12+k*RF;const r=f.root;B[a++]=f.owner?1:0;B[a++]=r.position.x;B[a++]=r.position.y;B[a++]=r.position.z;B[a++]=r.rotation.y;for(const n of f.bones){B[a++]=n.position.x;B[a++]=n.position.y;B[a++]=n.position.z;B[a++]=n.quaternion.x;B[a++]=n.quaternion.y;B[a++]=n.quaternion.z;B[a++]=n.quaternion.w}});REC.i=(REC.i+1)%RN;REC.n=Math.min(RN,REC.n+1)}
/* show the recorded moment at time t; returns false once past the end */
function playFrame(t){const Z=12*RF+12,B=REC.buf;let best=-1,bt=-1;for(let k=0;k<REC.n;k++){const o=k*Z;if(B[o]<=t&&B[o]>bt){bt=B[o];best=k}}if(best<0)return null;const o=best*Z,b=AR.ball;b.position.set(B[o+1],B[o+2],B[o+3]);b.quaternion.set(B[o+4],B[o+5],B[o+6],B[o+7]);tickHoop(t,B[o+8],B[o+9]);
  // blend towards the next frame so slow motion stays smooth
  const nx=(best+1)%RN,o2=nx*Z,ok=nx<REC.n&&B[o2]>bt,k=ok?clamp((t-bt)/(B[o2]-bt),0,1):0;if(k)b.position.lerp(tg.set(B[o2+1],B[o2+2],B[o2+3]),k);
  POOL.forEach((f,i)=>{if(i>11)return;let a=o+12+i*RF,c=o2+12+i*RF;f.root.visible=!!B[a];const g=(x,y)=>x+(y-x)*k;f.root.position.set(g(B[a+1],B[c+1]),g(B[a+2],B[c+2]),g(B[a+3],B[c+3]));f.root.rotation.y=g(B[a+4],B[c+4]);a+=5;c+=5;for(const n of f.bones){n.position.set(g(B[a],B[c]),g(B[a+1],B[c+1]),g(B[a+2],B[c+2]));n.quaternion.set(B[a+3],B[a+4],B[a+5],B[a+6]);if(k)n.quaternion.slerp(q1.set(B[c+3],B[c+4],B[c+5],B[c+6]),k);a+=7;c+=7}});return b.position}
