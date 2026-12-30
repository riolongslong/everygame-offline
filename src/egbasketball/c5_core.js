/* =================== ON COURT: THE CORE ===================
   Ten players, one ball, real contact. Whoever has the ball always attacks the hoop at y = 5.25: when possession changes the
   whole world is turned round (flipWorld), arena and camera included, so the picture never jumps.
   Everyone, you included, moves the same way: an intent (wx, wy), limited acceleration, a body that cannot pass through another,
   and jumps that load, fly under gravity and land. p.act is the one thing a player is doing: a dribble move, shot, pass, contest... */
let S=null,raf=0;const keys=new Set();
/* a rating as it stands this minute: tired men are worse at everything, and the coach and good company help a little (p.bo) */
const fat=p=>p.en==null||p.en>=50?1:1-(50-p.en)*.0036,at=(p,k)=>p.a?p.a[k]*fat(p)+(p.bo&&p.bo[k]||0):62;
const GRAV=32,DRILL_SPOTS=[[-21.3,5],[-11,17],[0,29],[11,17],[21.3,5]],LEN=94;
function person(x,y,o){return Object.assign({x,y,z:0,vx:0,vy:0,vz:0,spd:0,wx:0,wy:0,wa:28,rad:.95,hand:1,skin:pick(SKINS),hair:pick(HAIRS),num:ri(0,45),tx:x,ty:y,sk:60,df:60,cool:0,lean:0},o)}
const near=(a,b)=>hyp(a.x-b.x,a.y-b.y),toHoop=p=>hyp(p.x-HOOP.x,p.y-HOOP.y);
function hexRGB(h){const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]}
const clash=(a,b)=>{const p=hexRGB(a),q=hexRGB(b);return hyp(p[0]-q[0],p[1]-q[1],p[2]-q[2])<130};
const light=h=>{const [r,g,b]=hexRGB(h);return r*.3+g*.59+b*.11>170};
function stopLoop(){cancelAnimationFrame(raf);raf=0}
function setTip(t,ms){const e=$('#tip');if(!e)return;e.textContent=t||'';clearTimeout(setTip.t);if(t&&ms)setTip.t=setTimeout(()=>{if(e.textContent===t)e.textContent=''},ms)}
function call(t,cls){const st=$('#stage');if(!st)return;$$('.call',st).forEach(c=>c.remove());const d=document.createElement('div');d.className='call'+(cls?' '+cls:'');d.textContent=t;st.appendChild(d);setTimeout(()=>d.remove(),1400)}
function pop(txt,col){S.pops.push({t:S.t,txt,col:col||'#fff'})}
function shout(p,t){S.shouts=S.shouts||[];if(!S.shouts.some(s=>s.p===p))S.shouts.push({p,t,at:S.t})}
/* a rostered player always looks the same */
const lineLook=l=>{if(!l)return{};const f=faceOf(l.n),b=physOf(l.n,l.pos);return{pos:l.pos,nm:lastName(l.n).split('-')[0],skin:f.skin,hair:f.hair,face:f,ht:b.ht,lb:b.lb}};
/* ---------- who is who ---------- */
const offT=()=>S.os==='us'?S.us:S.th,defT=()=>S.os==='us'?S.th:S.us,allPl=()=>S.pl||[S.me,...S.mates,...S.defs,...(S.off||[])];
const foes=p=>p.team==='us'?S.th:S.us,mine=p=>p.team==='us'?S.us:S.th,iAttack=()=>S.os==='us';
const manOf=p=>foes(p).find(d=>d.man===p);
const balanced=d=>!(d.bite&&S.t<d.bite.until)&&!(d.stumble>S.t)&&!(d.fall!=null&&S.t-d.fall<1.8);
/* the closest opponent, and how much he is really bothering you: one who is behind you or off balance counts for less */
function nearestDef(p,front){let best=null,bd=99;for(const d of foes(p)){let q=near(d,p);if(front){const l=toHoop(p)||1,a=((d.x-p.x)*(HOOP.x-p.x)+(d.y-p.y)*(HOOP.y-p.y))/l;if(a<-.4)q+=2.2;if(!balanced(d))q+=2.4}if(q<bd){bd=q;best=d}}return{d:best,dist:bd}}
const openness=p=>nearestDef(p,true).dist;
/* anything between a and c? 0 is clear, 1 is blocked. wd: half-width in feet */
function laneRisk(a,c,team,wd=2.3){let r=0;for(const d of team){const l2=(c.x-a.x)**2+(c.y-a.y)**2||1,t=clamp(((d.x-a.x)*(c.x-a.x)+(d.y-a.y)*(c.y-a.y))/l2,0,1);if(t<.08||t>.95)continue;const q=hyp(d.x-(a.x+(c.x-a.x)*t),d.y-(a.y+(c.y-a.y)*t));if(q<wd)r=Math.max(r,(wd-q)/wd)}return r}

/* ---------- moving ---------- */
/* ask to go somewhere; the body does what it can */
function go(p,tx,ty,maxS,acc){let dx=tx-p.x,dy=ty-p.y;const d=hyp(dx,dy);if(d<.05){p.wx=p.wy=0;p.wa=acc||28;return d}
  let ux=dx/d,uy=dy/d;/* walk round people who are in the way instead of into them */
  if(d>3)for(const q of allPl()){if(q===p||q===p.man&&p.def)continue;const ex=q.x-p.x,ey=q.y-p.y,a=ex*ux+ey*uy;if(a<.3||a>4.6)continue;const lat=ex*-uy+ey*ux;if(Math.abs(lat)>2)continue;const k=(1-Math.abs(lat)/2)*(1-a/4.6)*1.1*(lat>=0?-1:1);ux+=-uy*k;uy+=dx/d*k}
  const l=hyp(ux,uy)||1,s=Math.min(maxS,d*3.6);p.wx=ux/l*s;p.wy=uy/l*s;p.wa=acc||28;return d}
const halt=(p,a)=>{p.wx=p.wy=0;p.wa=a||30};
const canAct=p=>!p.act&&p.z<=0&&!(p.fall!=null&&S.t-p.fall<1.8);
function leap(p,vz){if(p.z>0)return;p.vz=p.v0=vz;p.z=.001;p.jumpT=S.t}
function setAct(p,k,T,o){p.act=Object.assign({k,t0:S.t,T,u:0},o);return p.act}
/* one player's step: action root motion, or steering, plus gravity */
function stepBody(p,dt){const A0=p.act;if(A0){A0.u=clamp((S.t-A0.t0)/A0.T,0,1);if(A0.tick)A0.tick(p,A0.u,dt);if(p.act===A0&&S.t-A0.t0>=A0.T&&!A0.stay){p.act=null;if(A0.done)A0.done(p)}}
  if(p.hang>S.t){p.z=2.45;p.vz=0;p.vx=p.vy=0;p.spd=0;p.shoot=0;return}
  const air=p.z>0,b=p.bite&&S.t<p.bite.until?p.bite:null;let ax,ay,a=p.wa*clamp(.78+(at(p,'acc')-40)*.0072,.74,1.2);
  if(p.act&&p.act.root){const v=p.act.root(p,p.act.u);ax=v[0];ay=v[1];a=v[2]||90}else if(b){ax=b.x;ay=b.y;a=46}else{ax=p.wx;ay=p.wy}
  if(p.stumble>S.t||p.fall!=null&&S.t-p.fall<1.6){ax*=.12;ay*=.12;a=20}
  if(p.landT!=null&&S.t-p.landT<.16){ax*=.45;ay*=.45}
  if(air&&!(p.act&&p.act.root))a=5;const dx=ax-p.vx,dy=ay-p.vy,d=hyp(dx,dy);if(d>0){const m=Math.min(d,a*dt)/d;p.vx+=dx*m;p.vy+=dy*m}
  p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.ko){p.x+=p.ko.x*dt;p.y+=p.ko.y*dt;p.ko.x*=1-Math.min(1,dt*6);p.ko.y*=1-Math.min(1,dt*6)}
  if(air||p.vz>0){p.z+=p.vz*dt;p.vz-=GRAV*dt;if(p.z<=0){p.landV=-p.vz;p.z=0;p.vz=0;p.landT=S.t;if(p.landV>9&&(p===S.me||S.ball.own===p))sfx('bounce')}}
  p.spd=hyp(p.vx,p.vy);p.x=clamp(p.x,-24.6,24.6);if(!p.oob)p.y=clamp(p.y,.5,LEN-.5);
  // which way he faces
  if(p.yaw==null)p.yaw=wantYaw(p);const wy=wantYaw(p),dy2=angD(wy,p.yaw),rt=(p.shoot>0||p.catT&&S.t-p.catT<.4?13:p.def?12:9.5)*dt;if(!(p.act&&p.act.yaw!=null))p.yaw+=clamp(dy2*Math.min(1,dt*13),-rt,rt);else p.yaw=p.act.yaw}
/* bodies are solid. Weight decides who gives way: a set screen or a squared-up defender holds his ground */
const weight=(p,q)=>{let w=(p.lb?clamp(p.lb/205,.82,1.42):1)*(.7+at(p,'str')*.0045);if(p.act&&p.act.k==='screen')w*=6;if(p.z>0)w*=.8;else if(p.def&&p.spd<4&&balanced(p))w*=1.7;if(p.act&&p.act.k==='ft')w=50;return w};
function collide(){const P=allPl();for(let it=0;it<3;it++)for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],c=P[j];if(Math.abs(a.z-c.z)>4.5)continue;let dx=c.x-a.x,dy=c.y-a.y,d=hyp(dx,dy);const mn=a.rad+c.rad+(a.team!==c.team&&(a.shoot>0||c.shoot>0)?.18:0);if(d>=mn)continue;if(d<.01){dx=.01;dy=.01;d=.014}
    const nx=dx/d,ny=dy/d,ov=mn-d,wa=weight(a,c),wc=weight(c,a),ka=wc/(wa+wc),kc=1-ka;a.x-=nx*ov*ka;a.y-=ny*ov*ka;c.x+=nx*ov*kc;c.y+=ny*ov*kc;
    const vn=(a.vx-c.vx)*nx+(a.vy-c.vy)*ny;if(vn>0){a.vx-=nx*vn*ka;a.vy-=ny*vn*ka;c.vx+=nx*vn*kc;c.vy+=ny*vn*kc;if(it===0&&a.team!==c.team)contact(a,c,vn,nx,ny)}}}
function contact(a,c,vn,nx,ny){for(const[p,q,s]of[[a,c,-1],[c,a,1]]){if(vn>3.5&&!(p.bmp&&S.t-p.bmp.t<.45))p.bmp={t:S.t,x:nx*s,y:ny*s,m:clamp(vn/13,.25,1)};
    // a defender who hits a shooter: remembered, and judged when the shot is over
    if(p.shoot>0&&p.team===S.os&&q.def&&S.ph==='live')onShooterHit(p,q,vn)}}
/* ---------- turning the world round when the ball changes sides ---------- */
function flipWorld(){for(const p of S.pl){p.x=-p.x;p.y=LEN-p.y;p.vx=-p.vx;p.vy=-p.vy;p.yaw=(p.yaw||0)+Math.PI;if(p.yaw>Math.PI)p.yaw-=2*Math.PI;p.job=null;p.cut=null;p.bite=null;p.drive=null;if(p.bmp){p.bmp.x*=-1;p.bmp.y*=-1}p.wx=-p.wx;p.wy=-p.wy}
  const b=S.ball;b.x=-b.x;b.y=LEN-b.y;b.vx=-b.vx;b.vy=-b.vy;if(b.vX)b.vX=[-b.vX[0],b.vX[1],LEN-b.vX[2]];b.bl=null;b.inNet=false;
  if(T3&&CV.init){CV.p.x=-CV.p.x;CV.p.z=LEN-CV.p.z;CV.l.x=-CV.l.x;CV.l.z=LEN-CV.l.z}S.flip=!S.flip;setFlip(S.flip);REC.n=REC.i=0;S.net=-9;S.rimShake=-9;S.hl=null;S.goal=null}

/* ---------- who you are playing as ---------- */
/* with "the whole team" on you are always the man with the ball, and on defence whoever you switch to; with "just me" it never changes */
const TEAM=()=>S&&S.mode==='live';
const SKL=()=>{const m=S.me;return{hnd:at(m,'hnd'),sht:at(m,'mid'),ath:(at(m,'vrt')+at(m,'agi'))/2,pas:at(m,'pas'),sta:at(m,'sta')}};
function setMe(p){if(!TEAM()||!p||p.team!=='us'||p===S.me)return;S.me=p;S.dir=null;S.queued=0;S.dunkRoll=null;S.swT=S.t;p.read=0;if(typeof btns==='function')btns()}
/* the best man to take over on defence: near the ball and between it and the hoop. next: the one after the man you have now */
function bestDef(next){const b=S.ball,h=S.holder,x=h?h.x:b.x,y=h?h.y:b.y,L1=(S.ph==='air'||S.ph==='loose')&&S.land?[S.land.x,S.land.y]:[x,y],sc=p=>hyp(p.x-L1[0],p.y-L1[1])+(h&&p.y>h.y+1?4:0)+(p.stumble>S.t?3:0);const c=S.us.filter(p=>!next||p!==S.me).sort((a,q)=>sc(a)-sc(q));return c[0]}
function switchBtn(){if(!TEAM()||S.ph!=='live'&&S.ph!=='air'&&S.ph!=='loose'||S.n<2)return;setMe(bestDef(true));sfx('tap')}

/* ---------- the ball ---------- */
/* everything about where the ball sits on a body is given in his own space: x to his left, y up, z in front. Right hand is hand = 1 */
const HOLD=h=>[-.42*h,3.45,.98];
function carryPos(p){const A0=p.act,h=p.hand||1;if(p.shoot>0&&p.shotK)return p.shotK==='dunk'?dunkBall(p.dunkTy|0,p.shoot):shotBall(p.shotK,p.shoot,p.sHand||1);
  if(A0&&A0.ball)return A0.ball(p,A0.u,h);
  if(p.drb)return dribPos(p);
  const e=p.catT!=null?S.t-p.catT:9;let q=HOLD(h);if(p.rebT&&S.t-p.rebT<.55){const k=ez((S.t-p.rebT-.25)/.3);q=[lerp(0,q[0],k),lerp(6.4,q[1],k),lerp(.55,q[2],k)]}
  else if(e<.26&&p.catP){const k=ez(e/.26);q=q.map((v,i)=>lerp(p.catP[i],v,k))}else{q[0]+=Math.sin(S.t*2.6)*.12;q[1]+=Math.sin(S.t*3.3)*.05}return q}
/* the bounce: pushed down hard, up into the hand; faster and further ahead at speed */
/* changing hands on the run (owner: they only ever used one): one low bounce across the front, started from the top of a dribble. It is only
   looking after the ball, not a move: nobody is beaten by it. He keeps the ball on the side away from his man, on the outside by the touchline,
   and otherwise swaps now and then, the better his handling the more often */
const HSW=.4,lefty=p=>p.num%7===3;
function handTick(p){const w=p.hsw;if(w){if(S.t-w.t>=HSW||!p.drb||p.act||p.shoot>0)p.hsw=null;else return}
  if(!p.drb||p.act||p.shoot>0||p.back>S.t||Math.abs(Math.sin(p.dph||0))<.93)return;if(p.swN==null||p.swN<S.t-6)p.swN=S.t+rnd(.8,2.2);if(S.t<(p.swT||0))return;
  const h=p.hand||1,d=manOf(p)||nearestDef(p).d,k=d?near(d,p):99;let go=0;if(k<6.5){const q=toLocal(p,d.x,d.y,4),sd=q[0]<0?1:-1;if(Math.abs(q[0])>.7)go=sd===h;else go=S.t>p.swN}
  else if(Math.abs(p.x)>17&&p.spd>5){const q=toLocal(p,0,p.y,4),sd=q[0]<0?1:-1;go=sd===h}else go=S.t>p.swN;
  if(!go)return;p.hsw={t:S.t,h};p.hand=-h;p.swT=S.t+1.1;p.swN=S.t+rnd(1.6,4.6)*clamp(1.9-at(p,'hnd')*.011,.8,1.5)*(p.hand===(lefty(p)?-1:1)?1.25:.8);w||(p.dph=Math.PI*.5)}
function dribPos(p){const w=p.hsw;if(w&&p.drb){const u=clamp((S.t-w.t)/HSW,0,1),k=ez(u),run=clamp(p.spd/16,0,1),x=.98-run*.1;return[-lerp(w.h*x,-w.h*x,k),Math.max(.42,2.7-Math.sin(k*Math.PI)*2.3),lerp(.6,1.75,run)+Math.sin(k*Math.PI)*.35]}
  const s=Math.sin(p.dph||0),hgt=Math.abs(s),run=clamp(p.spd/16,0,1),h=p.hand||1;return[-(.98-run*.1)*h,Math.max(BALL_R/(p.fig?p.fig.size:1),lerp(.4,2.75-(p.def?0:run*.1),hgt)),lerp(.55,1.75,run)+Math.cos(p.dph||0)*.08]}
function placeHeld(p,dt){const b=S.ball;if(p.drb)handTick(p);if(p.hsw){const u=(S.t-p.hsw.t)/HSW;if(u>.5&&!p.hsw.b){p.hsw.b=1;sfx('bounce')}p.dph=Math.PI*.5}else if(p.drb&&!(p.act&&p.act.ball)&&!(p.shoot>0)){const pr=Math.sin(p.dph||0);p.dph=(p.dph||0)+dt*Math.PI*(2.55+p.spd*.035)*1.0;const s=Math.sin(p.dph);if(pr>0!==s>0)sfx('bounce')}
  const q=toWorld(p,carryPos(p));b.x=q.x;b.y=q.y;b.z=Math.max(BALL_R,q.z);b.vx=p.vx;b.vy=p.vy;b.vz=0}
function giveBall(p,how){const b=S.ball;for(const q of allPl())q.hold=false;b.own=p;b.ps=null;b.fl=null;b.inNet=false;p.hold=true;p.drb=false;p.def=false;S.holder=p;S.holdT=S.t;p.th=rnd(.25,.6);p.pumped=0;p.drive=null;p.dph=1.6;
  if(how==='catch'){p.catT=S.t;p.catP=toLocal(p,b.x,b.y,b.z).map((v,i)=>clamp(v,[-1.5,1.6,-.6][i],[1.5,7.6,1.9][i]));p.catP=[p.catP[0],p.catP[1],p.catP[2]];sfx('tap')}
  if(how==='reb'){p.rebT=S.t;sfx('tap')}if(S.ph!=='net'&&S.ph!=='inb')setMe(p);if(p===S.me){S.dir=null;S.dunkRoll=null}}
const startDrib=(p)=>{if(p.drb||!p.hold)return;p.drb=true;p.dph=Math.PI*.5;p.hsw=null;/* off on the side away from his man, or with his better hand */const d=manOf(p)||nearestDef(p).d,q=d&&near(d,p)<6?toLocal(p,d.x,d.y,4)[0]:0;p.hand=Math.abs(q)>.6?q<0?-1:1:lefty(p)?-1:1};
/* ---------- passing: a wind-up, a real flight to the hands, a catch ---------- */
function pass(from,to,o){if(!from.hold||from.act&&from.act.k==='pass'||from.shoot>0)return false;const d=near(from,to),bl=laneRisk(from,to,foes(from),2.1);let ty=o&&o.ty;if(!ty&&(to.cut||to.job&&(to.job.k==='roll'||to.job.k==='cut')||S.adv&&to.spd>11)&&toHoop(to)<18&&toHoop(to)>3.5&&d>8&&d<40&&at(to,'dnk')>60&&S.mode==='live'&&foes(to).filter(q=>toHoop(q)<6).length<(to===S.me?1:2)&&(to.vx*(HOOP.x-to.x)+to.vy*(HOOP.y-to.y))>0)ty='oop';if(!ty)ty=d>32?'lob':bl>.25&&d<24?'bounce':d>20&&bl>.1?'over':d<6?'hand':'chest';
  from.drb=false;S.meter=null;from.shoot=0;const T=ty==='hand'?.16:.3,rel=ty==='hand'?.5:.42;const a0=from.yaw;setAct(from,'pass',T,{ty,to,ball:(p,u)=>ty==='over'||ty==='lob'?[0,lerp(5.2,7.1,ez(u/rel)),lerp(.8,.2,ez(u/rel))]:[0,lerp(3.6,4.35,ez(u/rel)),lerp(.95,.62,Math.sin(Math.min(1,u/rel)*Math.PI))+(u>rel*.7?.5:0)],
    tick:(p,u)=>{if(u>=rel&&S.ball.own===p)release(p,to,ty)}});to.rcv=S.t;return true}
function release(p,to,ty){const b=S.ball,d=near(p,to),sp={hand:22,chest:44,bounce:36,over:46,lob:38,oop:40}[ty]*(.86+at(p,'pas')*.0025);const q=toWorld(p,ty==='over'||ty==='lob'||ty==='oop'?[0,7.1,.9]:[0,4.3,1.5]);p.hold=false;p.passT=S.t;p.th=9;b.own=null;b.x=q.x;b.y=q.y;b.z=q.z;S.holder=null;S.rcv=to;
  b.ps={from:p,to,ty,t0:S.t,T:clamp(d/sp,.12,1.4),p0:{x:q.x,y:q.y,z:q.z},seen:new Set(),risk:1.25-at(p,'pas')*.0062-at(p,'vis')*.0018};S.lastPass={from:p,to,t:S.t};if(to.team==='us')setMe(to);sfx('tap');if(S.onPass)S.onPass(p,to)}
/* the ball comes to where his hands will be; he turns, reaches and takes it */
function stepPass(){const b=S.ball,P=b.ps,u=clamp((S.t-P.t0)/P.T,0,1),to=P.to,oo=P.ty==='oop'&&P.T*(1-u)<.3&&to.z<=0?leap(to,11):0,yb=Math.atan2(P.p0.x-to.x,P.p0.y-to.y),c=toWorld({...to,yaw:yb,fig:to.fig},[0,to.z>1?6.8:4.55,1.35]);
  b.x=lerp(P.p0.x,c.x,u);b.y=lerp(P.p0.y,c.y,u);if(P.ty==='bounce'){const k=.6;b.z=u<k?lerp(P.p0.z,BALL_R,Math.pow(u/k,1.5)):lerp(BALL_R,3.2,Math.sin((u-k)/(1-k)*Math.PI*.5));if(u>=k&&!P.bn){P.bn=1;sfx('bounce')}}else b.z=lerp(P.p0.z,c.z,u)+Math.sin(u*Math.PI)*(P.ty==='oop'?7.5:P.ty==='lob'?6.5:P.ty==='over'?1.6:.35);b.spin-=.2;
  // hands in the passing lane
  if(P.ty!=='hand')for(const d of foes(P.from)){if(P.seen.has(d)||u<.1||u>.93)continue;const q=hyp(d.x-b.x,d.y-b.y);if(q>1.9||b.z>7.6+d.z)continue;P.seen.add(d);const mineD=d===S.me,pr=((mineD?.24:.17)+(at(d,'stl')-55)*.0042+(at(d,'daw')-55)*.0016)*(ARCH[d.ar]&&ARCH[d.ar].g||1)*(1.15-q/2.2)*(P.ty==='bounce'?.6:1)*P.risk*1.9*(d.team==='them'?L().def:1);
    if(Math.random()<pr){if(Math.random()<.6)return stolen(d,P.from,'pick');b.ps=null;b.vx=rnd(-10,10);b.vy=rnd(-6,12);b.vz=rnd(3,8);S.touch=d.team;d.reach={x:0};d.reachT=S.t+.3;loose('tip');return}}
  if(u>=1){const f=P.from;if(P.ty==='oop'&&toHoop(to)<9.5){giveBall(to,'catch');to.catP=null;to.hand=1;S.oop=S.t;beginShot(to,'dunk',{T:.42,ty:to.a&&at(to,'dnk')>78?pick([0,1,2]):0,oop:1});if(to===S.me)S.meter=null;to.z=Math.max(to.z,.5);to.vz=(2.95-to.z+16*.1764)/.42;if(to.act)to.act.up=1;if(to.act)to.act.q=[1,Math.random()<.72+at(to,'dnk')*.0022];return}giveBall(to,'catch');to.rcv=0;if(P.ty==='hand')to.catP=null;S.afterCatch&&S.afterCatch(to,f)}}

/* ---------- shots in flight, the rim, and the ball running loose ---------- */
function launch(p,kind,make,o){const b=S.ball,A0=p.act;const rel=toWorld(p,p.shotK==='dunk'?dunkBall(p.dunkTy|0,1):shotBall(p.shotK||kind,1,p.sHand||1));p.hold=false;p.drb=false;p.shoot=0;p.relT=S.t;p.relK=kind;p.relH=p.sHand||1;b.own=null;S.holder=null;S.shooter=p;S.touch=p.team;S.ph='air';
  const d=hyp(HOOP.x-rel.x,HOOP.y-rel.y),bank=kind==='lay'&&Math.abs(rel.x)>1.1&&rel.y>4.4;let tgt,then;S.shot=Object.assign({p,kind,make,t:S.t,fx:p.x,fy:p.y},o);
  if(make){if(o.swish||kind==='lay'&&!bank){tgt={x:HOOP.x,y:HOOP.y,z:HOOP.z+.15};then='swish'}else if(bank){tgt={x:HOOP.x+Math.sign(rel.x)*.55,y:BOARD_Y+BALL_R,z:HOOP.z+1.35};then='bank'}else{const a=Math.atan2(rel.y-HOOP.y,rel.x-HOOP.x)+rnd(-.8,.8)+(Math.random()<.5?Math.PI:0);tgt={x:HOOP.x+Math.cos(a)*RIM,y:HOOP.y+Math.sin(a)*RIM,z:HOOP.z+.2};then='rimin'}}
  else if(o.air){tgt={x:HOOP.x+rnd(-1,1),y:HOOP.y+rnd(1.6,2.6),z:HOOP.z-.8};then='air'}
  else{const a=Math.atan2(rel.y-HOOP.y,rel.x-HOOP.x)+(Math.random()<.5?rnd(-.7,.7):Math.PI+rnd(-.8,.8));tgt={x:HOOP.x+Math.cos(a)*RIM*1.05,y:HOOP.y+Math.sin(a)*RIM*1.05,z:HOOP.z+.2};then='out'}
  const T=(kind==='lay'?.42:kind==='float'?.95:.8)+d*.0185,vz=(tgt.z-rel.z+GRAV*T*T/2)/T;b.x=rel.x;b.y=rel.y;b.z=rel.z;b.fl={t0:S.t,T,p0:rel,p1:tgt,vz,then};sfx('swish')}
function stepFlight(){const b=S.ball,F0=b.fl,e=S.t-F0.t0,u=Math.min(1,e/F0.T);b.x=lerp(F0.p0.x,F0.p1.x,u);b.y=lerp(F0.p0.y,F0.p1.y,u);b.z=F0.p0.z+F0.vz*u*F0.T-GRAV*(u*F0.T)**2/2;if(u<1)return;b.fl=null;const th=F0.then,s=S.shot;
  if(th==='swish'){b.x=HOOP.x;b.y=HOOP.y;b.vx=b.vy=0;b.vz=-12;b.inNet=true;S.net=S.t;made()}
  else if(th==='bank'){sfx('clack');b.fl={t0:S.t,T:.2,p0:{x:b.x,y:b.y,z:b.z},p1:{x:HOOP.x,y:HOOP.y,z:HOOP.z+.1},vz:(HOOP.z+.1-b.z+GRAV*.04/2)/.2,then:'swish'}}
  else if(th==='rimin'){sfx('rim');S.rimShake=S.t;b.fl={t0:S.t,T:.32,p0:{x:b.x,y:b.y,z:b.z},p1:{x:HOOP.x,y:HOOP.y,z:HOOP.z+.1},vz:(-.1+GRAV*.0512)/.32,then:'swish'}}
  else if(th==='air'){b.vx=(F0.p1.x-F0.p0.x)/F0.T*.5;b.vy=(F0.p1.y-F0.p0.y)/F0.T*.5;b.vz=-8;missed('Airball!')}
  else{sfx('rim');S.rimShake=S.t;const ax=b.x-HOOP.x,ay=b.y-HOOP.y,l=hyp(ax,ay)||1,lg=toHoop(s.p)>20,v=rnd(lg?6:3,lg?12:8);b.vx=ax/l*v+rnd(-3,3);b.vy=Math.abs(ay/l*v)*(Math.random()<.2?-.4:1)+rnd(0,3);b.vz=rnd(6,12);missed(pick(['Off the rim','Rattled out','Back iron','Short']))}}
function stepFree(dt){const b=S.ball;b.vz-=GRAV*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.spin+=dt*hyp(b.vx,b.vy)*.6;if(b.inNet){b.vx*=.8;b.vy*=.8;if(b.z<HOOP.z-1.8)b.inNet=false}
  if(!b.inNet&&b.y<BOARD_Y+.25&&b.y>BOARD_Y-.6&&b.z>8.9&&b.z<12.4&&Math.abs(b.x)<3&&b.vy<0){b.vy=Math.abs(b.vy)*.55;sfx('clack')}
  if(b.z<BALL_R&&b.vz<0){b.z=BALL_R;b.vz=Math.abs(b.vz)>4?-b.vz*.62:0;b.vx*=.86;b.vy*=.86;if(Math.abs(b.vz)>1)sfx('bounce')}}
/* where the ball will be when it comes down to grabbing height, and when */
function landing(h=8.4){const b=S.ball;let{x,y,z,vx,vy,vz}=b,t=0;if(b.fl){const F0=b.fl;t=Math.max(0,F0.T-(S.t-F0.t0));x=F0.p1.x;y=F0.p1.y;z=F0.p1.z;vx=(F0.p1.x-F0.p0.x)*.25;vy=3.5;vz=8}
  for(let i=0;i<60;i++){t+=.03;vz-=GRAV*.03;x+=vx*.03;y+=vy*.03;z+=vz*.03;if(vz<0&&z<=h)break;if(z<BALL_R)break}return{x:clamp(x,-24,24),y:clamp(y,1.2,LEN-1.2),t}}
function loose(kind){S.ph='loose';S.looseT=S.t;S.looseK=kind;S.ball.own=null;S.holder=null;S.ball.ps=null;S.ball.fl=null;for(const p of allPl()){p.hold=false;p.drb=false}}
/* anyone whose hands can reach a loose ball may take it; the taller, better placed and braver usually do */
function looseTick(dt){const b=S.ball;if(S.t-S.looseT<.16)return;if(Math.abs(b.x)>25.6||b.y<-.6||b.y>LEN+.6){if(b.z<3||Math.abs(b.x)>27)return outOfPlay()}
  if(b.inNet||b.z>8&&b.vz>2)return;if(S.t-S.looseT>5)return secured(allPl().slice().sort((x,y)=>hyp(x.x-b.x,x.y-b.y)-hyp(y.x-b.x,y.y-b.y))[0]);let c=[];for(const p of allPl()){if(p.fall!=null&&S.t-p.fall<1.5||p.shoot>0)continue;const q=hyp(b.x-p.x,b.y-p.y),r=(p===S.me?2.15:1.85),top=p.z+7.5+((p.ht||79)-79)*.09;if(q<r&&b.z<top&&(p.z>.4||b.z<7.2||S.t-S.looseT>1.4))c.push([p,(r-q+.2)*(p.z>.4?1.7:1)*(p===S.me?1.45:1)*Math.exp((at(p,p.def?'drb':'orb')-65)*.022)*(p.box>S.t-.5?1.25:1)*(ARCH[p.ar]&&ARCH[p.ar].b||1)*(tacOf(p).board||1)])}
  if(!c.length)return;const w=c.reduce((a,x)=>a+x[1],0);if(Math.random()>dt*11*w)return;let x=Math.random()*w;for(const[p,k]of c){x-=k;if(x<=0)return secured(p)}}
