/* Pool: the game itself. The table and balls are physics.js, the computer brain.js, trick shots tricks.js, things to buy and the cup shop.js. */
const $=s=>document.querySelector(s),cv=$('#cv');let ctx=cv.getContext('2d');
const ld=(k,d)=>{try{const v=localStorage.getItem('pool.'+k);return v?JSON.parse(v):d}catch(e){return d}};
const sv=(k,v)=>{try{v==null?localStorage.removeItem('pool.'+k):localStorage.setItem('pool.'+k,JSON.stringify(v))}catch(e){}};
/* cfg is the game being played, pick is what the menu shows */
let cfg=Object.assign({mode:'cpu',level:'normal'},ld('cfg',{}));if(!['cpu','two'].includes(cfg.mode))cfg.mode='cpu';if(!BRAINS[cfg.level])cfg.level='normal';
let pick={mode:ld('pick',cfg.mode),level:cfg.level};
/* aim and power are what will be played; aimV and pullV are what is drawn, which glides after them. strike: the stick on its way to the ball; gone: how far it has faded after. spX and spY: where on the white you hit it */
let aimV=-Math.PI/2,pullV=0,strike=null,gone=0,dirty=true,spX=0,spY=0,falls=[],acc=0,ai=null,jobs=[];
let balls=rackBalls(1),turn=0,groups=[null,null],aim=-Math.PI/2,power=0,moving=false,shot=null,ballInHand=false,over=null,hints=3,hintShot=null,ov='menu',msgT='',said=null;
/* live: a game is under way. nShot: shots played in it. visit: balls potted this turn. mine: your shots */
let live_=false,nShot=0,visit=0,mine=0,cup=ld('cup',null),trick=0,tries=0,lastU=0;
const PT={D:null,on:false,seat:()=>PT.D?PT.D.seat():-1,prev:'cpu',q:null,wait:false};
const RC=Object.assign({lv:{easy:[0,0],normal:[0,0],hard:[0,0]},st:0,bs:0,run:0,quick:0,cups:0,pots:0,tk:{}},ld('rec',{})),BAG=Object.assign({own:{}},FREE,ld('bag',{}));for(const p in FREE)if(!CAT[p][BAG[p]])BAG[p]=FREE[p];
const COL=()=>{const c=lookOf('cloth'),b=lookOf('ball');return{red:RG.c(b.a),yel:RG.c(b.b),black:b.k,white:lookOf('white').a,cloth:RG.c(c.a),cloth2:RG.c(c.b),fin:b.m}},calls=g=>lookOf('ball').w[g==='red'?0:1];
/* no opponent: trick shots, and trying something from the shop */const solo=()=>cfg.mode==='trick'||cfg.mode==='try';
const vsCpu=()=>cfg.mode==='cpu'||cfg.mode==='cup',cpuTurn=()=>vsCpu()&&turn===1,online=()=>cfg.mode==='online',theirs=()=>cpuTurn()||online()&&turn!==PT.seat();
const names=()=>online()&&PT.D?PT.D.names().map((n,i)=>i===PT.seat()?'You':n):cfg.mode==='cpu'?['You','Computer']:cfg.mode==='cup'&&cup?['You',cupFoe(cup).n]:cfg.mode==='trick'||cfg.mode==='try'?['You','']:['Player 1','Player 2'];
const cue=()=>balls[0],live=()=>balls.filter(b=>!b.in);
const later=(s,f)=>jobs.push({t:s,f});
const ach=id=>{try{window.EGA&&!EGA.has('pool',id)&&EGA.unlock('pool',id)}catch(e){}};
addEventListener('load',()=>setTimeout(()=>{try{window.EGA&&EGA.define('pool','Pool',ACH.map(a=>({id:a[0],n:a[1],d:a[2],c:a[3]})))}catch(e){}},600));
const saveRec=()=>sv('rec',RC);

function say(t){msgT=t;said=null;$('#msg').textContent=t}
/* what happened, in words that suit whoever is reading: in a party the other phone gets the same facts and says them its own way */
function tell(q){const N=names(),n=N[q.p],me=n==='You';let t='';
  if(q.k==='foul')t=`Foul. ${q.x} ${me?'You have':n+' has'} the ball in hand.`;
  if(q.k==='again')t=me?(q.n>2?`${q.n} in a row! Go again.`:'Potted! Go again.'):`${n} potted. ${n} goes again.`;
  if(q.k==='late')t=`Time's up. ${q.brk?me?'You break':n+' breaks':(me?'You have':n+' has')+' the ball in hand'}.`;
  if(q.k==='turn')t=me?'Your turn.':`${n} to play.`;
  if(q.k==='win')t=`${n} potted the black to win!`;
  if(q.k==='early')t=`${n} potted the black ${q.x||'too early'}.`;
  if(q.k==='rerack')t=`The black went in off the break. ${me?'You break':n+' breaks'} again.`;
  if(q.k==='break')t=me?'Your break. Drag to turn the cue, or tap to aim. Then pull the bar.':`${n} to break.`;
  if(q.k==='col')t=(me?`Potted! You're ${calls(q.x)}. Go again.`:`${n} is ${calls(q.x)} and goes again.`);
  say(t);said=q}

/* ---------- starting, saving, carrying on ---------- */
function newGame(seed){seed=typeof seed==='number'?seed:1+Math.floor(Math.random()*1e8);balls=rackBalls(seed);turn=0;groups=[null,null];over=null;hints=3;nShot=0;visit=0;mine=0;live_=true;fresh();tell({k:'break',p:0});save();render()}
let rackNo=0;function fresh(){rackNo++;ballInHand=false;hintShot=null;aim=aimV=-Math.PI/2;moving=false;strike=null;power=pullV=0;gone=0;falls=[];acc=0;ai=null;jobs=[];spX=spY=0;lastU=0;PT.wait=false;spinDot();setPow()}
function save(){if(online()||solo())return;if(!live_||over){sv('save',null);return}if(moving)return;
  sv('save',{m:cfg.mode,l:cfg.level,b:balls.map(b=>[+b.x.toFixed(4),+b.y.toFixed(4),b.in?1:0,b.c]),t:turn,g:groups,h:ballInHand,hi:hints,n:nShot,v:visit,mi:mine,s:said})}
const kept=()=>{const s=ld('save',null);return s&&Array.isArray(s.b)&&s.b.length===16&&(s.m!=='cup'||cup&&!cup.out&&!cup.won)?s:null};
function carryOn(){if(live_&&!over&&!solo()){close();return}const s=kept();if(!s)return;cfg.mode=s.m;cfg.level=s.l;balls=s.b.map((q,i)=>({id:i,x:q[0],y:q[1],in:!!q[2],c:q[3],vx:0,vy:0,rx:0,ry:0,s:0}));turn=s.t;groups=s.g;over=null;fresh();ballInHand=s.h;hints=s.hi;nShot=s.n;visit=s.v||0;mine=s.mi||0;live_=true;close();if(s.s)tell(s.s);render()}
const close=()=>{ov=null;overlay()};

/* ---------- a shot ---------- */
function shoot(angle,pow,sx=spX,sy=spY,far){
  if(moving||over||strike)return;const c=cue(),brk=!solo()&&nShot===0&&balls.every(b=>!b.in),p=Math.max(.02,Math.min(1,pow));
  if(online()&&!far)PT.D.send({k:'shot',a:angle,p,sx,sy,b:brk?1:0,cx:c.x,cy:c.y});
  /* the ball goes when the stick gets there (frame) */strike={t:0,d:.075+.04*(1-p),from:Math.max(pullV,.12+p*.5),a:angle,p,sx,sy,brk:far?far.b:brk};aim=aimV=angle;power=0;nShot++;if(!theirs())mine++;
  shot={first:null,potted:[],cueIn:false,rails:0,before:0,banked:false,player:turn,isBreak:!!strike.brk,far:!!far};for(const b of balls)b.rl=0;moving=true;acc=0;ballInHand=false;hintShot=null;spX=spY=0;spinDot();spinOpen(false);setPow()}
let lastClack=0,lastRail=0;
const EV={hit(a,b,v){if(shot&&!shot.first&&(a.id===0||b.id===0))shot.first=a.id===0?b:a;const now=performance.now();if(v>4&&now-lastClack>30){lastClack=now;RG.sfx('clack')}},
  rail(b,v){if(!shot)return;if(b.id)b.rl=1;if(shot.first)shot.rails++;else shot.before++;const now=performance.now();if(v>12&&now-lastRail>60){lastRail=now;RG.sfx('place')}},
  pot(b,i){RG.sfx('pocket');RG.buzz(18);potBurst(i);falls.push({c:b.c,id:b.id,x:b.x,y:b.y,i,t:0,o:b.o});if(!shot)return;if(b.id===0)shot.cueIn=true;else{shot.potted.push(b);if(b.rl)shot.banked=true}}};
const settled=()=>!strike&&still(balls);

/* ---------- rules after each shot ---------- */
let judge=function(){moving=false;if(cfg.mode==='trick'){judgeTrick();return}if(cfg.mode==='try'){tryJudge();return}if(online()&&shot.far){PT.wait=true;render();return}
  const p=shot.player,o=1-p,g=groups[p],pots=shot.potted.filter(b=>b.c!=='black'),black=shot.potted.some(b=>b.c==='black');
  /* what was still up when the shot was played */const left=g?groupLeft(g)+pots.filter(b=>b.c===g).length:0,onBlack=g&&!left;let foul=null;
  if(shot.cueIn)foul='The white went in.';else if(!shot.first)foul='No ball was hit.';
  else if(onBlack&&shot.first.c!=='black')foul='The black had to be hit first.';else if(g&&left&&shot.first.c!==g)foul='Wrong colour hit first.';else if(!g&&shot.first.c==='black')foul='The black can\'t be hit first yet.';
  if(p===0&&!foul)RC.pots+=pots.length;
  if(black&&shot.isBreak){/* nobody's fault: rack them again */balls=rackBalls(nShot*7919+balls.length);nShot=0;turn=p;fresh();RG.sfx('shuffle');tell({k:'rerack',p});save();render();if(online())sendTable();return}
  if(black){const ok=g&&groupLeft(g)===0&&!foul;over={w:ok?p:o};tell({k:ok?'win':'early',p,x:ok?'':g&&groupLeft(g)===0?'on a foul':''});if(ok)visit+=shot.potted.length;finish();if(online())sendTable();render();return}
  const own=!foul&&pots.length&&(g?pots.some(b=>b.c===g):true);
  if(!g&&!foul&&pots.length&&!shot.isBreak){groups[p]=pots[0].c;groups[o]=pots[0].c==='red'?'yel':'red';RG.sfx('coin')}
  if(shot.cueIn){const c=cue();c.in=false;c.x=TW/2;c.y=TL*.78;c.vx=c.vy=c.rx=c.ry=c.s=0;nudgeFree(c)}
  if(own){visit+=pots.filter(b=>!groups[p]||b.c===groups[p]).length;if(p===0&&vsCpu()&&visit>=5)ach('run5');if(p===0&&vsCpu()&&visit>RC.run)RC.run=visit;tell(!g&&groups[p]?{k:'col',p,x:groups[p]}:{k:'again',p,n:visit})}
  else{turn=o;visit=0;if(foul){ballInHand=true;RG.sfx('buzzer');tell({k:'foul',p:o,x:foul})}else tell({k:'turn',p:o})}
  saveRec();save();if(online())sendTable();render()};
/* ---------- the shot clock (owner's request): a minute for each shot, then the other player has the ball in hand ----------
   It runs on the phone of whoever is to play, which says when it is out; a friend's phone only shows it. Playing alone or on one phone, it waits while something is open over the table. */
const CLOCK=60;let clkKey='',clkLeft=0,clkT=Date.now(),clkS=null;
setInterval(()=>{const t=Date.now(),dt=t-clkT;clkT=t;const run=live_&&!over&&!moving&&!strike&&!PT.wait&&!solo()&&!cpuTurn();
  if(!run){if(clkS!==null&&(moving||over||!live_||solo()||cpuTurn())){clkS=null;clkKey='';render()}return}
  const k=[cfg.mode,rackNo,nShot,turn].join();if(k!==clkKey){clkKey=k;clkLeft=CLOCK*1000}
  else if(online())clkLeft-=dt;else if(!ov&&!document.hidden&&!document.getElementById('egLeave')&&!document.getElementById('egf'))clkLeft-=Math.min(dt,1000);
  const s=Math.max(0,Math.ceil(clkLeft/1000));if(s!==clkS){clkS=s;if(s>0&&s<=5&&canAct())RG.sfx('tick');render()}
  if(clkLeft<=0&&canAct())timeUp()},200);
function timeUp(){const o=1-turn,brk=nShot===0;/* whatever a finger was doing is dropped, or letting go would play the other person's shot */ptr=null;dragging=null;pwStart=null;turnKey=0;spT=null;power=0;hintShot=null;spX=spY=0;spinDot();spinOpen(false);setPow();
  turn=o;visit=0;ballInHand=!brk;ai=null;RG.sfx('buzzer');tell({k:'late',p:o,brk:brk?1:0});save();if(online())sendTable();render()}
const groupLeft=g=>leftOf(balls,g);
function nudgeFree(c){for(let k=0;k<400;k++){if(live().every(b=>b===c||Math.hypot(b.x-c.x,b.y-c.y)>2*R+.1))return;c.y-=.4;if(c.y<R){c.y=TL-R;c.x=R+Math.random()*(TW-2*R)}}}
function finish(){const w=over.w===0;live_=true;
  RG.sfx(vsCpu()&&!w||online()&&over.w!==PT.seat()?'lose':'fanfare');
  if(cfg.mode==='cpu'){const q=RC.lv[cfg.level];q[w?0:1]++;if(w){RC.st++;RC.bs=Math.max(RC.bs,RC.st);if(!RC.quick||mine<RC.quick)RC.quick=mine;ach('first');if(cfg.level==='hard')ach('hard');if(RC.st>=5)ach('streak')}else RC.st=0}
  if(vsCpu()&&w){if(visit>RC.run)RC.run=visit;if(visit>=8)ach('clear')}
  if(cfg.mode==='cup'&&cup){over.cup=cup.at;over.foe=cupFoe(cup).n;if(w){over.pay=PRIZE[cup.at]*5;const n=PRIZE[cup.at],why=cup.at===2?'the Back Room Cup':ROUND[cup.at]+' won';later(1.6,()=>{try{EGS.earn(n,why)}catch(e){}})}cupNext(cup,w);if(cup.won){RC.cups++;ach('cup')}sv('cup',cup)}
  over.coins=over.pay||(cfg.mode==='cpu'?(w?{easy:80,normal:140,hard:220}[cfg.level]||140:30):cfg.mode==='cup'?30:online()&&PT.seat()>=0?(over.w===PT.seat()?120:40):0);wonAt(over.coins);
  saveRec();save();later(.95,()=>{ov='end';overlay()})}

/* ---------- trick shots ---------- */
function startTrick(i){trick=i;tries=0;cfg.mode='trick';live_=true;over=null;hints=1;groups=[null,null];turn=0;setTrick();close();say(TRICKS[i].d)}
function setTrick(keep){const a=aim,u=lastU;balls=trickBalls(TRICKS[trick]);fresh();if(keep){aim=aimV=a;lastU=u}else{const b=balls[1],c=cue();aim=aimV=Math.atan2(b.y-c.y,b.x-c.x)}render()}
function judgeTrick(){const t=TRICKS[trick],bad=trickMiss(t,{...shot,balls});tries++;
  if(!bad){RG.sfx('fanfare');RG.buzz(30);const first=!RC.tk[trick];RC.tk[trick]=Math.min(RC.tk[trick]||99,tries);saveRec();over={w:0,trick:1,first};if(first){wonAt(75);later(1.2,()=>{try{EGS.earn(15,'trick shot')}catch(e){}})}if(TRICKS.every((_,i)=>RC.tk[i]))ach('tricks');say(t.n+': done!');later(.8,()=>{ov='end';overlay()});render();return}
  RG.sfx('error');say(bad+' Try again.');later(1,()=>{if(cfg.mode==='trick'&&!over){setTrick(true);say(bad+' '+t.d)}})}

/* ---------- hints and the computer ---------- */
function hint(){if(!canAct()||!EGH.has(hints))return;
  if(cfg.mode==='trick'){const q=ANSWERS[trick];if(!q)return;hints=EGH.take(hints);aim=q[0];glide=true;spX=q[2];spY=q[3];hintShot={p:q[1],why:'trick'};spinDot();RG.sfx('hint');say('Aim and spin are set. Pull to the mark and let go.');render();return}
  const B=copyBalls(balls),s=thinkNow(B,groups[turn],{err:0,perr:0,look:18,safe:1},null,{hand:ballInHand,brk:nShot===0&&balls.every(b=>!b.in)});hints=EGH.take(hints);
  if(ballInHand){cue().x=B[0].x;cue().y=B[0].y}aim=s.a;glide=true;spX=s.sx||0;spY=s.sy||0;hintShot={p:s.p,why:s.why,pocket:s.why==='pot'&&s.q?s.q.pocket:null};spinDot();RG.sfx('hint');
  const spun=spY>.2?' Hit high on the white, so it runs on.':spY<-.2?' Hit low on the white, so it comes back.':'';
  say(s.why==='pot'?`Pot into the ringed pocket. Pull to the mark.${spun}`:s.why==='break'?'Break hard. Pull to the mark.':'No good pot here. This leaves them something awkward. Pull to the mark.');aimSent(true);render()}
function brainNow(){const b=BRAINS[cfg.level];if(cfg.mode!=='cup'||!cup)return b;const f=cupFoe(cup),k=[1.2,1,.88][cup.at];return{err:b.err*f.e*k,perr:b.perr,look:b.look+(cup.at===2?4:0),safe:cfg.level==='easy'?0:f.s*(cfg.level==='hard'?1:.6),hit:f.h}}
/* the computer's turn: think (a few milliseconds a frame), turn the cue, draw it back, hit */
function cpuStep(dt){
  if(!ai){const B=copyBalls(balls);ai={t:0,B,g:think(B,groups[1],brainNow(),null,{hand:ballInHand,brk:nShot===0&&balls.every(b=>!b.in)}),ph:0};return}
  ai.t+=dt;if(!ai.r){const end=performance.now()+5;do{const q=ai.g.next();if(q.done){ai.r=q.value;break}}while(performance.now()<end);return}
  if(ai.ph===0&&ai.t>.55){ai.ph=1;ai.t=0;if(ballInHand){const c=cue();c.x=ai.B[0].x;c.y=ai.B[0].y}aim=ai.r.a;glide=true;dirty=true;const h=brainNow().hit;if(h&&ai.r.why!=='safe')ai.r.p=Math.min(1,ai.r.p*h)}
  if(ai.ph===1&&ai.t>.55){ai.ph=2;ai.t=0;power=ai.r.p}
  if(ai.ph===2&&ai.t>.45){const r=ai.r;ai=null;shoot(r.a,r.p,r.sx||0,r.sy||0)}}

/* ---------- drawing ---------- */
/* LS: on a wide screen the table lies on its side. The table keeps its own upright measurements (X, Y); P turns them into places on the screen */
let S=1,OX=0,OY=0,DPR=1,VR={width:1,height:1},LS=false,TBL=null,stickAt=null,PLK='',SPR={},CSP={},path=null;
function size(){DPR=Math.min(2,devicePixelRatio||1);const r=cv.getBoundingClientRect();if(!r.width||!r.height)return;VR={width:r.width,height:r.height};cv.width=Math.round(r.width*DPR);cv.height=Math.round(r.height*DPR);
  LS=r.width>r.height*1.15;const w=LS?r.height:r.width,h=LS?r.width:r.height,pad=7;S=Math.min(w/(TW+pad*2),h/(TL+pad*2));OX=(w-TW*S)/2;OY=(h-TL*S)/2;TBL=null;SPR={};CSP={};floorUp();render()}
/* the floor under the table, on its own canvas behind the page */
function floorUp(){const f=$('#floorCv'),w=innerWidth,h=innerHeight,d=Math.min(2,devicePixelRatio||1),k=lookOf('floor').n+w+'x'+h;if(f.dataset.k===k)return;f.dataset.k=k;f.width=w*d;f.height=h*d;const g=f.getContext('2d');g.scale(d,d);paintFloor(g,lookOf('floor'),w,h)}
function newLook(){TBL=null;SPR={};CSP={};path=null;for(const b of balls)b.o=null;floorUp();PLK='';render()}
const X=x=>OX+x*S,Y=y=>OY+y*S,PX=(x,y)=>LS?VR.width-Y(y):X(x),PY=(x,y)=>LS?X(x):Y(y),turned=a=>LS?a+Math.PI/2:a;
/* ask for a redraw: however many times it is asked, it happens once, on the next frame */
function render(){dirty=true}
const dot=(x,y,r)=>{ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()};
const line=(x1,y1,x2,y2)=>{ctx.beginPath();ctx.moveTo(PX(x1,y1),PY(x1,y1));ctx.lineTo(PX(x2,y2),PY(x2,y2));ctx.stroke()};
/* how far the aiming lines go: to the first ball, on from that ball, and on for the white (short at the owner's request) */const AIDS={easy:[999,11,11],normal:[999,6,6],hard:[34,3,0]},aids=()=>AIDS[solo()?'easy':vsCpu()?cfg.level:'normal'];
function rayHit(x,y,a){let best=null,bt=1e9;const dx=Math.cos(a),dy=Math.sin(a);for(const b of balls){if(b.in||b.id===0)continue;const fx=b.x-x,fy=b.y-y,t=fx*dx+fy*dy;if(t<=0)continue;const s=Math.abs(fx*dy-fy*dx);if(s>2*R)continue;const tt=t-Math.sqrt(4*R*R-s*s);if(tt<bt){bt=tt;best=b}}return best?{b:best,t:bt,cx:x+dx*bt,cy:y+dy*bt}:null}
const wallT=(x,y,a)=>{const dx=Math.cos(a),dy=Math.sin(a);let t=1e9;if(dx>0)t=Math.min(t,(TW-R-x)/dx);if(dx<0)t=Math.min(t,(R-x)/dx);if(dy>0)t=Math.min(t,(TL-R-y)/dy);if(dy<0)t=Math.min(t,(R-y)/dy);return Math.max(0,t)};
/* where the white goes after it hits: played out with just the two balls, so spin shows */
function whitePath(h,len){const p=pwStart!=null&&power>.05?power:hintShot?hintShot.p:lastU?toPow(lastU):.3,k=[aimV,p,spX,spY,cue().x,cue().y,h.b.id,len].join();if(path&&path.k===k)return path;
  const Q=copyBalls([cue(),h.b]),pts=[];let hit=false,far=0,n=0,sunk=false;strikeBall(Q[0],aimV,p,spX,spY);const on={hit(){if(!hit){hit=true;pts.push([h.cx,h.cy])}},rail(){},pot(b){if(b.id===0)sunk=true}};let lx=h.cx,ly=h.cy;
  while(n++<900&&!still(Q)&&!sunk){tick(Q,on);if(hit){far+=Math.hypot(Q[0].x-lx,Q[0].y-ly);lx=Q[0].x;ly=Q[0].y;if(n%2===0)pts.push([lx,ly]);if(far>len)break}}
  return path={k,pts,sunk}}
const base=(k,c)=>c==='red'?k.red:c==='yel'?k.yel:c==='black'?k.black:k.white;
/* a shaded ball, painted once for each colour */
function sprite(k,c){const rr=R*S,fin=c==='white'?'':k.fin,key=c+base(k,c)+fin+rr.toFixed(2);if(SPR[key])return SPR[key];const o=document.createElement('canvas'),z=Math.ceil(rr*(fin==='neon'?3.4:2.4)*DPR);o.width=o.height=z;const g=o.getContext('2d');g.scale(DPR,DPR);const m=z/DPR/2,q=base(k,c),w=c==='white';
  if(fin==='neon'&&c!=='black'){const h=g.createRadialGradient(m,m,rr*.8,m,m,rr*1.65);h.addColorStop(0,q);h.addColorStop(1,'transparent');g.globalAlpha=.5;g.fillStyle=h;g.fillRect(0,0,m*2,m*2);g.globalAlpha=1}
  g.fillStyle=q;g.beginPath();g.arc(m,m,rr,0,7);g.fill();skinBall(g,fin,rr,m,m);
  const lit=g.createRadialGradient(m-rr*.35,m-rr*.42,rr*.08,m,m,rr);lit.addColorStop(0,`rgba(255,255,255,${w?.75:.38})`);lit.addColorStop(.42,'rgba(255,255,255,0)');lit.addColorStop(.6,'rgba(0,0,0,.05)');lit.addColorStop(1,`rgba(0,0,0,${w?.4:.6})`);g.fillStyle=lit;g.beginPath();g.arc(m,m,rr,0,7);g.fill();return SPR[key]=o}
const shade=(h,f)=>{if(h[0]!=='#'){const v=h.match(/\d+/g);return v?`rgb(${v.slice(0,3).map(q=>Math.min(255,Math.round(q*f)))})`:h}return`rgb(${[1,3,5].map(i=>Math.min(255,Math.round(parseInt(h.substr(i,2),16)*f)))})`};
/* how a ball is turned: a few marks on its surface, carried round as it rolls */
function marks(b){const id=b.c==='white'?lookOf('white').n:'';if(b.o&&b.ok===id)return b.o;b.ok=id;const t=b.id*2.4;
  return b.o=(b.c==='white'?lookOf('white').m:b.c==='black'?[[0,0,1,.5,'#f4f0e6',8],[0,0,-1,.5,'#f4f0e6',8]]:[[Math.sin(t)*.5,Math.cos(t)*.5,.866,.3,'rgba(255,255,255,.62)'],[-Math.sin(t)*.5,-Math.cos(t)*.5,-.866,.3,'rgba(255,255,255,.62)']]).map(v=>{const L=Math.hypot(v[0],v[1],v[2]);return[v[0]/L,v[1]/L,v[2]/L,v[3],v[4],v[5]]})}
function roll(b,dt){const v=Math.hypot(b.rx,b.ry);if(v<.05&&!b.s)return;const M=marks(b),th=Math.min(1.2,v*dt/R),ax=v?-b.ry/v:0,ay=v?b.rx/v:0,co=Math.cos(th),si=Math.sin(th),z=(b.s||0)*dt/R*.6,cz=Math.cos(z),sz=Math.sin(z);
  for(const q of M){const[x,y,w]=q,d=(ax*x+ay*y)*(1-co);let nx=x*co+ay*w*si+ax*d,ny=y*co-ax*w*si+ay*d;const nz=w*co+(ax*y-ay*x)*si;if(z){const t=nx*cz-ny*sz;ny=nx*sz+ny*cz;nx=t}const L=Math.hypot(nx,ny,nz)||1;q[0]=nx/L;q[1]=ny/L;q[2]=nz/L}}
function drawBall(k,b,x,y,sc,a){const rr=R*S*sc;if(a!==1)ctx.globalAlpha=a;const im=sprite(k,b.c),w=im.width/DPR*sc;ctx.drawImage(im,x-w/2,y-w/2,w,w);
  /* marks are flat discs on the ball: near the edge they are squashed, and past it they are cut off by it */
  const c=b.c,M=marks(b);ctx.save();ctx.beginPath();ctx.arc(x,y,rr,0,7);ctx.clip();for(const m of M){const z=m[3];if(m[2]<-z*.6)continue;const mx=LS?-m[1]:m[0],my=LS?m[0]:m[1],d=Math.sqrt(1-z*z);ctx.save();ctx.translate(x+mx*rr*d,y+my*rr*d);const an=Math.atan2(my,mx);ctx.rotate(an);ctx.scale(Math.max(.06,m[2]),1);ctx.fillStyle=m[4];dot(0,0,rr*z);if(m[5]&&m[2]>.15){ctx.rotate(-an);ctx.fillStyle='#111';ctx.font=`800 ${rr*.78}px system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('8',0,rr*.05)}ctx.restore()}
  if(c==='white'&&M.length>2){const e=ctx.createRadialGradient(x-rr*.3,y-rr*.35,rr*.3,x,y,rr);e.addColorStop(0,'rgba(0,0,0,0)');e.addColorStop(1,'rgba(0,0,0,.3)');ctx.fillStyle=e;ctx.fillRect(x-rr,y-rr,rr*2,rr*2)}ctx.restore();
  ctx.fillStyle='rgba(255,255,255,.72)';ctx.beginPath();ctx.ellipse(x-rr*.38,y-rr*.42,rr*.24,rr*.14,-.6,0,7);ctx.fill();if(RG.prefs.cb!=='off'&&c==='yel'){ctx.strokeStyle='#fff';ctx.lineWidth=rr*.24;ctx.beginPath();ctx.arc(x,y,rr*.7,0,7);ctx.stroke()}ctx.globalAlpha=1}
/* the cue, painted once at this size */
function cueSprite(q,u){const key=q.n+u.toFixed(2);if(CSP[key])return CSP[key];const p=q.g?3:1.4,w=(49.6+p*2)*u,h=(1.6+p*2)*u,c=document.createElement('canvas'),d=Math.min(DPR,Math.max(1,DPR));c.width=Math.ceil(w*d);c.height=Math.ceil(h*d);const g=c.getContext('2d');g.scale(d,d);g.translate(w-p*u,h/2);drawCue(g,q,u,48);return CSP[key]={c,x:w-p*u,y:h/2,w,h}}
const tableKey=k=>k.cloth+k.cloth2+lookOf('cloth').n+lookOf('rail').n;
function paintFalls(k,L){for(const q of L){const P2=POCKETS[q.i],u=Math.min(1,q.t/.26),e=1-(1-u)**2,x=q.x+(P2[0]-q.x)*e,y=q.y+(P2[1]-q.y)*e;drawBall(k,q,PX(x,y),PY(x,y),1-u*.38,1-Math.max(0,u-.45)/.55)}}
function paintShadows(B,f){const rr=R*S;ctx.fillStyle='rgba(0,0,0,.33)';for(const b of B)if(!b.in){const x=b.px!=null&&moving&&f<1?b.px+(b.x-b.px)*f:b.x,y=b.py!=null&&moving&&f<1?b.py+(b.y-b.py)*f:b.y;b.dx=PX(x,y);b.dy=PY(x,y);dot(b.dx+rr*.28,b.dy+rr*.38,rr)}}
function paintStick(at,dir,back,q,al){const a=turned(dir),ca=Math.cos(a),sa=Math.sin(a),x=PX(at.x,at.y),y=PY(at.x,at.y);ctx.save();ctx.globalAlpha=al;
  ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();const sh=(d,w,o)=>{const l=-(back+d)*S;return[x+ca*l-sa*w*S+o*S*.7,y+sa*l+ca*w*S+o*S]};[[0,-.3,.8],[48,-.72,2.6],[48,.72,2.6],[0,.3,.8]].forEach((v,i)=>{const z=sh(...v);i?ctx.lineTo(...z):ctx.moveTo(...z)});ctx.fill();
  const n=cueSprite(q,S);ctx.translate(x,y);ctx.rotate(a);ctx.drawImage(n.c,-back*S-n.x,-n.y,n.w,n.h);ctx.restore()}
function paint(){
  const k=COL(),W=VR.width,H=VR.height,f=moving&&!strike?acc/TICK:1;ctx.setTransform(DPR,0,0,DPR,0,0);ctx.clearRect(0,0,W,H);
  const key=tableKey(k);if(!TBL||TBL.key!==key){TBL=paintTable(LS?H:W,LS?W:H,k);TBL.key=key}
  if(LS){ctx.save();ctx.translate(W,0);ctx.rotate(Math.PI/2);ctx.drawImage(TBL,0,0,H,W);ctx.restore()}else ctx.drawImage(TBL,0,0,W,H);
  const c=cue(),A=aids(),showCue=!over&&!c.in&&!PT.wait&&(!moving||strike||gone<1);
  /* the ring a trick shot's white has to stop in */
  if(cfg.mode==='trick'&&TRICKS[trick].home){const q=TRICKS[trick].home;ctx.fillStyle='rgba(255,255,255,.09)';ctx.strokeStyle='rgba(255,226,150,.85)';ctx.lineWidth=2;ctx.setLineDash([6,5]);ctx.beginPath();ctx.arc(PX(q[0],q[1]),PY(q[0],q[1]),q[2]*S,0,7);ctx.fill();ctx.stroke();ctx.setLineDash([])}
  if(!moving&&showCue){
    const hit=rayHit(c.x,c.y,aimV),dx=Math.cos(aimV),dy=Math.sin(aimV),full=hit?hit.t:wallT(c.x,c.y,aimV),t=Math.min(full,A[0]);ctx.lineCap='round';
    ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=1.6;ctx.setLineDash([4,6]);line(c.x,c.y,c.x+dx*t,c.y+dy*t);ctx.setLineDash([]);
    if(hit&&t===full){ctx.strokeStyle='rgba(255,255,255,.8)';ctx.beginPath();ctx.arc(PX(hit.cx,hit.cy),PY(hit.cx,hit.cy),R*S,0,7);ctx.stroke();
      const nx=(hit.b.x-hit.cx)/2/R,ny=(hit.b.y-hit.cy)/2/R;ctx.strokeStyle='rgba(255,255,255,.6)';line(hit.b.x,hit.b.y,hit.b.x+nx*A[1],hit.b.y+ny*A[1]);
      if(A[2]&&!theirs()){const q=whitePath(hit,A[2]);ctx.strokeStyle=q.sunk?'rgba(255,110,90,.9)':'rgba(150,220,255,.75)';ctx.lineWidth=1.6;ctx.setLineDash([1,5]);ctx.beginPath();q.pts.forEach((v,i)=>i?ctx.lineTo(PX(v[0],v[1]),PY(v[0],v[1])):ctx.moveTo(PX(v[0],v[1]),PY(v[0],v[1])));ctx.stroke();ctx.setLineDash([])}}}
  // balls falling into pockets go under the rest
  const rr=R*S;paintFalls(k,falls);paintShadows(balls,f);fxPaint(ctx);
  for(const b of balls)if(!b.in){drawBall(k,b,b.dx,b.dy,1,1);if(b.id===0&&ballInHand&&!theirs()&&!moving&&!over){ctx.strokeStyle=RG.c('#5ad38b');ctx.lineWidth=2.4;ctx.setLineDash([4,4]);ctx.beginPath();ctx.arc(b.dx,b.dy,rr*1.9,0,7);ctx.stroke();ctx.setLineDash([])}}
  if(hintShot&&hintShot.pocket&&!moving){const q=hintShot.pocket;ctx.strokeStyle=RG.c('#5ad38b');ctx.lineWidth=3;ctx.beginPath();ctx.arc(PX(q[0],q[1]),PY(q[0],q[1]),q[2]*S*1.35,0,7);ctx.stroke()}
  if(showCue){
    // the stick: drawn back by the pull, through the ball when it strikes, then away
    const at=stickAt||c,q=CUES[cpuTurn()?(cfg.mode==='cup'&&cup?cupFoe(cup).q:'ash'):online()&&theirs()?PT.q||'ash':PV&&PV.cue||BAG.cue]||CUES.ash;let back=2.2+pullV*11;if(strike)back=2.2+strike.from*11-(strike.from*11+.85)*Math.min(1,strike.t/strike.d)**2;else if(moving)back=1.35-Math.min(1,gone*2.2)*1.6+Math.max(0,gone-.45)*5;
    paintStick(at,aimV,back,q,moving&&!strike?Math.max(0,1-gone):1)}
  renderPlayers()}
function renderPlayers(){
  const N=names(),k=COL();let h;
  if(cfg.mode==='try')h='<div class="pl on"><span class="nm">Practice table</span><span class="grp"><span class="sm">Nothing bought yet</span></span></div>';
  else if(cfg.mode==='trick')h=`<div class="pl on"><span class="nm">${trick+1}. ${TRICKS[trick].n}</span><span class="grp"><span class="sm">${tries?tries+(tries===1?' try':' tries'):'First go'}</span></span></div>`;
  else h=[0,1].map(p=>{const g=groups[p],dots=g?balls.filter(b=>b.c===g).sort((a,b)=>b.in-a.in).map(b=>`<i class="${b.in?'gone':'in'}" style="--c:${g==='red'?k.red:k.yel}"></i>`).join('')+`<i class="bk${groupLeft(g)?'':' in'}"></i>`:/* nobody has a colour yet: both, so you can see what has gone in */`<span class="both" role="img" aria-label="Potted so far: ${['red','yel'].map(q=>balls.filter(b=>b.c===q&&b.in).length+' '+calls(q)).join(', ')}">${['red','yel'].map(q=>`<span>${balls.filter(b=>b.c===q).sort((a,b)=>b.in-a.in).map(b=>`<i class="${b.in?'gone':'in'}" style="--c:${q==='red'?k.red:k.yel}"></i>`).join('')}</span>`).join('')}</span>`,ck=!over&&turn===p&&clkS!==null?`<span class="ck${clkS<=10?' low':''}">${clkS>=60?'1:00':'0:'+String(clkS).padStart(2,'0')}</span>`:'';
    return `<div class="pl${!over&&turn===p?' on':''}"><span class="nm">${N[p]}${ck}</span><span class="grp${g?' set':''}">${dots}</span></div>`}).join('');
  if(h!==PLK){PLK=h;$('#players').innerHTML=h}
  const ht=`Hint (${EGH.n(hints)})`,hb=$('#hint');if(hb.textContent!==ht)hb.textContent=ht;hb.hidden=cfg.mode==='try';hb.disabled=moving||!!over||!EGH.has(hints)||theirs();$('#spin').disabled=moving||!!over||theirs();
  /* where the hint says to pull to, or where you pulled to last time on a trick shot */const m=hintShot?toPull(hintShot.p):cfg.mode==='trick'&&lastU?lastU:0,e=$('#mark');e.hidden=!m||moving;e.className=hintShot?'mk':'mk old';if(m)e.style.top=4+m*(pwH-8)+'px'}
/* the table itself, painted once */
function paintTable(w,h,k){const o=document.createElement('canvas');o.width=Math.round(w*DPR);o.height=Math.round(h*DPR);const c=o.getContext('2d');c.scale(DPR,DPR);let sd=21;const Rn=()=>(sd=sd*16807%2147483647)/2147483647;
  const x0=X(0),y0=Y(0),x1=X(TW),y1=Y(TL),cu=1.15*S,fr=5*S,ou=fr+cu;
  // floor shadow and outer frame
  c.fillStyle='rgba(0,0,0,.55)';c.beginPath();c.roundRect(x0-ou+(LS?S*1.6:S*.8),y0-ou+(LS?-S*.8:S*1.6),x1-x0+ou*2,y1-y0+ou*2,fr*.9);c.fill();
  const wd=c.createLinearGradient(x0-ou,0,x1+ou,0);const RL=lookOf('rail'),CQ=lookOf('cloth');wd.addColorStop(0,RL.w[0]);wd.addColorStop(.12,RL.w[2]);wd.addColorStop(.5,RL.w[1]);wd.addColorStop(.88,RL.w[2]);wd.addColorStop(1,RL.w[0]);
  c.fillStyle=wd;c.beginPath();c.roundRect(x0-ou,y0-ou,x1-x0+ou*2,y1-y0+ou*2,fr*.9);c.fill();
  // grain
  c.save();c.beginPath();c.roundRect(x0-ou,y0-ou,x1-x0+ou*2,y1-y0+ou*2,fr*.9);c.clip();
  const grain=(rx,ry,rw,rh,vert)=>{c.save();c.beginPath();c.rect(rx,ry,rw,rh);c.clip();for(let i=0;i<40;i++){c.strokeStyle=`rgba(${Rn()<.5?'20,8,2':'190,110,60'},${.08+Rn()*.12})`;c.lineWidth=.6+Rn()*1.4;c.beginPath();
    if(vert){const xx=rx+Rn()*rw;c.moveTo(xx,ry);for(let yy=ry;yy<ry+rh;yy+=12)c.lineTo(xx+Math.sin(yy/50+i)*1.2,yy)}else{const yy=ry+Rn()*rh;c.moveTo(rx,yy);for(let xx=rx;xx<rx+rw;xx+=12)c.lineTo(xx,yy+Math.sin(xx/50+i)*1.2)}c.stroke()}c.restore()};
  if(RL.m!=='wood')railSkin(c,RL,x0-ou,y0-ou,x1-x0+ou*2,y1-y0+ou*2,ou,Rn);else{grain(x0-ou,y0-ou,ou,y1-y0+ou*2,true);grain(x1,y0-ou,ou,y1-y0+ou*2,true);grain(x0,y0-ou,x1-x0,ou,false);grain(x0,y1,x1-x0,ou,false)}
  c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1;for(const[a1,b1,a2,b2] of [[x0-ou,y0-ou,x0-cu,y0-cu],[x1+ou,y0-ou,x1+cu,y0-cu],[x0-ou,y1+ou,x0-cu,y1+cu],[x1+ou,y1+ou,x1+cu,y1+cu]]){c.beginPath();c.moveTo(a1,b1);c.lineTo(a2,b2);c.stroke()}c.restore();
  // top bevel and brass inlay
  c.strokeStyle='rgba(255,210,160,.18)';c.lineWidth=1.5;c.beginPath();c.roundRect(x0-ou+1.5,y0-ou+1.5,x1-x0+ou*2-3,y1-y0+ou*2-3,fr*.85);c.stroke();
  c.strokeStyle=RL.t;c.globalAlpha=RL.m==='neon'?1:.6;c.lineWidth=RL.m==='neon'?S*.35:Math.max(1,S*.14);if(RL.m==='neon'){c.shadowColor=RL.t;c.shadowBlur=S*3}c.beginPath();c.roundRect(x0-cu-fr*.35,y0-cu-fr*.35,x1-x0+(cu+fr*.35)*2,y1-y0+(cu+fr*.35)*2,fr*.4);c.stroke();if(RL.m==='neon'){c.strokeStyle=RL.i;c.shadowColor=RL.i;c.beginPath();c.roundRect(x0-ou+S*.6,y0-ou+S*.6,x1-x0+ou*2-S*1.2,y1-y0+ou*2-S*1.2,fr*.8);c.stroke();c.shadowBlur=0}c.globalAlpha=1;
  // baize
  const bz=c.createRadialGradient(X(TW/2),Y(TL*.42),S*4,X(TW/2),Y(TL/2),S*72);bz.addColorStop(0,shadeK(k.cloth,1.18));bz.addColorStop(.55,k.cloth);bz.addColorStop(1,k.cloth2);c.fillStyle=bz;c.fillRect(x0-cu,y0-cu,x1-x0+cu*2,y1-y0+cu*2);
  for(let i=0;i<(x1-x0)*(y1-y0)/9;i++){c.fillStyle=Rn()<.5?'rgba(255,255,255,.035)':'rgba(0,0,0,.05)';c.fillRect(x0-cu+Rn()*(x1-x0+cu*2),y0-cu+Rn()*(y1-y0+cu*2),1,1)}
  weave(c,CQ,x0,y0,x1-x0,y1-y0,S);
  // cushions: rubber strips with angled jaws at each pocket
  const cush=(ax,ay,bx,by,nx,ny,ja,jb)=>{const t=cu,dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L;c.beginPath();c.moveTo(ax+nx*t,ay+ny*t);c.lineTo(bx+nx*t,by+ny*t);c.lineTo(bx-ux*jb,by-uy*jb);c.lineTo(ax+ux*ja,ay+uy*ja);c.closePath();
    const gg=c.createLinearGradient(ax+nx*t,ay+ny*t,ax,ay);gg.addColorStop(0,shadeK(k.cloth2,.75));gg.addColorStop(.7,shadeK(k.cloth,.95));gg.addColorStop(1,shadeK(k.cloth,1.25));c.fillStyle=gg;c.fill()};
  const cj=.84*S,mj=.38*S,pc=CJ*S-cj,pm=MJ*S-mj;
  cush(x0+pc,y0,x1-pc,y0,0,-1,cj,cj);cush(x0+pc,y1,x1-pc,y1,0,1,cj,cj);
  cush(x0,y0+pc,x0,Y(TL/2)-pm,-1,0,cj,mj);cush(x0,Y(TL/2)+pm,x0,y1-pc,-1,0,mj,cj);cush(x1,y0+pc,x1,Y(TL/2)-pm,1,0,cj,mj);cush(x1,Y(TL/2)+pm,x1,y1-pc,1,0,mj,cj);
  // pearl diamonds in the frame
  for(const t of [.125,.25,.375,.625,.75,.875]){for(const xx of [x0-cu-fr*.62,x1+cu+fr*.62]){sight(c,xx,Y(TL*t),.55*S,RL)}}
  for(const t of [.25,.5,.75]){for(const yy of [y0-cu-fr*.62,y1+cu+fr*.62])sight(c,X(TW*t),yy,.55*S,RL)}
  // baulk line and spot
  c.strokeStyle='rgba(255,255,255,.16)';c.lineWidth=1;c.beginPath();c.moveTo(x0,Y(TL*.78));c.lineTo(x1,Y(TL*.78));c.stroke();c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.arc(X(TW/2),Y(TL*.25),.3*S,0,7);c.fill();
  // lamp light pooled on the cloth
  const lp=c.createRadialGradient(X(TW/2),Y(TL/2),S*10,X(TW/2),Y(TL/2),S*60);lp.addColorStop(0,'rgba(255,236,190,.08)');lp.addColorStop(1,'rgba(0,0,0,.18)');c.fillStyle=lp;c.fillRect(x0-cu,y0-cu,x1-x0+cu*2,y1-y0+cu*2);
  // pockets: a leather collar let into the wood, and a hole that gets darker as it goes down
  for(const[px,py,pr] of POCKETS){const X2=X(px),Y2=Y(py),r=pr*S*1.03;
    const pl=c.createRadialGradient(X2-r*.4,Y2-r*.5,1,X2,Y2,r*1.45);pl.addColorStop(0,RL.k[0]);pl.addColorStop(.7,RL.k[1]);pl.addColorStop(1,RL.k[1]);c.fillStyle=pl;c.beginPath();c.arc(X2,Y2,r*1.3,0,7);c.fill();c.strokeStyle=RL.t;c.globalAlpha=.55;c.lineWidth=Math.max(1,S*.12);c.stroke();c.globalAlpha=1;
    const hg=c.createRadialGradient(X2,Y2+r*.15,r*.1,X2,Y2,r);hg.addColorStop(0,'#000');hg.addColorStop(.8,'#070403');hg.addColorStop(1,'#2a1a10');c.fillStyle=hg;c.beginPath();c.arc(X2,Y2,r,0,7);c.fill()}
  return o}
/* the markers along the frame */
function sight(c,x,y,r,q){c.fillStyle=q.i;if(q.m==='neon'){c.shadowColor=q.i;c.shadowBlur=r*4}if(q.h==='star')starAt(c,x,y,r*1.5);else{c.beginPath();if(q.h==='dot')c.arc(x,y,r*.85,0,7);else if(q.h==='sq')c.rect(x-r*.8,y-r*.8,r*1.6,r*1.6);else{c.moveTo(x,y-r*1.4);c.lineTo(x+r,y);c.lineTo(x,y+r*1.4);c.lineTo(x-r,y);c.closePath()}}c.fill();c.shadowBlur=0;c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=.6;c.stroke()}
/* frames that aren't wood */
function railSkin(c,q,x,y,w,h,o,Rn){const m=q.m;
  if(m==='metal'||m==='chrome'){for(let i=0;i<w/1.6;i++){c.fillStyle=Rn()<.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.05)';c.fillRect(x+Rn()*w,y,1,h)}for(let i=0;i<h/2;i++){c.fillStyle=Rn()<.5?'rgba(255,255,255,.05)':'rgba(0,0,0,.04)';c.fillRect(x,y+Rn()*h,w,1)}const g=c.createLinearGradient(x,y,x+w,y+h);for(let i=0;i<=10;i++)g.addColorStop(i/10,i%2?'rgba(255,255,255,.34)':'rgba(0,0,0,.13)');c.fillStyle=g;c.fillRect(x,y,w,h);if(m==='chrome'){c.strokeStyle='#e8ecf4';c.lineWidth=S*.5;for(const k of[.8,1.7]){c.beginPath();c.roundRect(x+S*k,y+S*k,w-S*k*2,h-S*k*2,o*.6);c.stroke()}}}
  if(m==='plank'){c.strokeStyle='rgba(70,110,120,.35)';c.lineWidth=Math.max(1,S*.12);for(let i=1;i<4;i++){const k=o/4*i;c.strokeRect(x+k,y+k,w-k*2,h-k*2)}for(let i=0;i<60;i++){c.fillStyle='rgba(120,100,70,.16)';c.fillRect(x+Rn()*w,y+Rn()*h,S*(.3+Rn()),S*(.2+Rn()*2))}}
  if(m==='brick'){const a=S*3,b=S*1.35;for(let j=0,v=y;v<y+h;v+=b,j++)for(let u=x-(j%2)*a/2;u<x+w;u+=a){c.fillStyle=shadeK(q.w[1],.78+Rn()*.5);c.fillRect(u+S*.1,v+S*.1,a-S*.2,b-S*.2)}c.fillStyle='rgba(0,0,0,.06)';c.fillRect(x,y,w,h)}
  if(m==='marble'||m==='ice'){const ice=m==='ice';for(let i=0;i<46;i++){let a=x+Rn()*w,b=y+Rn()*h;c.strokeStyle=ice?'rgba(255,255,255,.65)':`rgba(110,110,130,${.12+Rn()*.3})`;c.lineWidth=.5+Rn()*S*.22;c.beginPath();c.moveTo(a,b);for(let k=0;k<6;k++){a+=(Rn()-.3)*S*4;b+=(Rn()-.3)*S*4;c.lineTo(a,b)}c.stroke();if(ice){c.fillStyle='rgba(60,150,200,.13)';c.beginPath();c.moveTo(a,b);c.lineTo(a+S*3*Rn(),b+S*3);c.lineTo(a-S*3,b+S*3*Rn());c.fill()}}}
}
function shadeK(h,f){if(h[0]!=='#')return h;const v=[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(h.substr(i,2),16)*f))));return`rgb(${v})`}

/* ---------- loop ---------- */
let last=0;
function loop(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;frame(dt);requestAnimationFrame(loop)}
function frame(dt){
  if(ov==='shop'){roomFrame(dt);return}
  if(jobs.length){const J=jobs;jobs=[];const go=[];for(const j of J){j.t-=dt;(j.t<=0?go:jobs).push(j)}for(const j of go)j.f()}
  if(falls.length){dirty=true;for(const q of falls)q.t+=dt;falls=falls.filter(q=>q.t<.26)}
  if(FX.length){dirty=true;fxStep(dt)}
  if(strike){strike.t+=dt;dirty=true;if(strike.t>=strike.d){const c=cue(),q=strike;stickAt={x:c.x,y:c.y};strikeBall(c,q.a,q.p,q.sx,q.sy,q.brk);for(const b of balls){b.px=b.x;b.py=b.y}strike=null;gone=0;pullV=0;acc=0;RG.sfx('clack');RG.buzz(12)}}
  else if(moving){gone=Math.min(1,gone+dt*3.2);dirty=true;acc+=dt;while(acc>=TICK){acc-=TICK;for(const b of balls){b.px=b.x;b.py=b.y}tick(balls,EV)}for(const b of balls)if(!b.in&&(b.rx||b.ry))roll(b,dt);if(!cue().in)trailStep(cue(),dt);if(settled()&&!falls.length)judge()}
  if(!moving){stickAt=null;
    if(cpuTurn()&&!over&&!ov&&live_)cpuStep(dt);
    /* arrow keys: a tap is a hair, holding speeds up */if(turnKey&&canAct()){turnT+=dt;aim+=turnKey*dt*(turnT<.18?.12:Math.min(1.3,.25+(turnT-.18)*.9));hintShot=null;dirty=true}
    if(pwStart==='key'){keyT+=dt;const u=keyT%2.4/1.2;setPull(u>1?2-u:u)}
    const d=Math.atan2(Math.sin(aim-aimV),Math.cos(aim-aimV));if(dragging==='aim'&&!glide||Math.abs(d)<.0004){if(d){aimV=aim;dirty=true}glide=false}else{aimV+=d*(1-Math.exp(-dt*13));dirty=true}
    const e=power-pullV;if(Math.abs(e)>.002){pullV+=e*(1-Math.exp(-dt*(pwStart!=null?34:9)));dirty=true}else pullV=power}
  if(dirty){dirty=false;paint()}}

/* ---------- input ---------- */
/* A drag turns the cue by how far your finger goes round the white, from wherever it was, so touching the table never makes it jump. Slow fingers turn it finely.
   A quick tap swings it round to point where you tapped. */
let dragging=null,ptr=null,glide=false,turnKey=0,turnT=0,keyT=0;
const canAct=()=>!moving&&!strike&&!over&&!ov&&live_&&!PT.wait&&!theirs();
let BOX=null;const toTable=e=>{const x=e.clientX-BOX.left,y=e.clientY-BOX.top;return LS?{x:(y-OX)/S,y:(VR.width-x-OY)/S}:{x:(x-OX)/S,y:(y-OY)/S}};
cv.addEventListener('pointerdown',e=>{spinOpen(false);if(!canAct()||ptr)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}BOX=cv.getBoundingClientRect();const p=toTable(e),c=cue();
  dragging=(ballInHand&&Math.hypot(p.x-c.x,p.y-c.y)<R*4)?'place':'aim';ptr={id:e.pointerId,x:p.x,y:p.y,t:e.timeStamp,t0:e.timeStamp,far:0,ox:c.x-p.x,oy:c.y-p.y};render()});
cv.addEventListener('pointermove',e=>{if(!ptr||e.pointerId!==ptr.id)return;const L=dragging==='aim'&&e.getCoalescedEvents?e.getCoalescedEvents():[];if(L.length>1)for(const q of L)move(q);else move(e)});
const letGo=e=>{if(!ptr||e.pointerId!==ptr.id)return;const q=ptr,was=dragging;ptr=null;dragging=null;if(e.type==='pointerup'&&was==='aim'&&q.far*S<9&&e.timeStamp-q.t0<320&&canAct()){const p=toTable(e),c=cue();if(Math.hypot(p.x-c.x,p.y-c.y)>R*1.5){aim=Math.atan2(p.y-c.y,p.x-c.x);glide=true;hintShot=null}}aimSent(true);render()};
cv.addEventListener('pointerup',letGo);cv.addEventListener('pointercancel',letGo);cv.addEventListener('lostpointercapture',letGo);
let aimSent=()=>{};
function move(e){const p=toTable(e),c=cue(),q=ptr;if(!q||!canAct())return;
  if(dragging==='place'){placeAt(p.x+q.ox,p.y+q.oy);hintShot=null}
  else{const dx=p.x-q.x,dy=p.y-q.y,go=Math.hypot(dx,dy)*S,dt=Math.max(4,e.timeStamp-q.t);q.far+=Math.hypot(dx,dy);
    if(go>0){const ax=q.x-c.x,ay=q.y-c.y,bx=p.x-c.x,by=p.y-c.y,far=Math.max(16,(Math.hypot(ax,ay)+Math.hypot(bx,by))/2),speed=q.v=(q.v??go/dt)*.7+go/dt*.3,gain=Math.min(1,.3+speed*1.9);
      /* the part of the movement that goes round the ball, as an angle; close to the ball it is no wilder than further out */
      if(q.far*S>3){aim+=Math.max(-.6,Math.min(.6,(ax*by-ay*bx)/Math.max(R,(Math.hypot(ax,ay)+Math.hypot(bx,by))/2)/far))*gain;glide=false;hintShot=null}}
    q.x=p.x;q.y=p.y;q.t=e.timeStamp}
  aimSent();render()}
/* the ball in hand slides round other balls instead of sticking */
function placeAt(x,y){const c=cue(),fit=()=>{x=Math.max(R,Math.min(TW-R,x));y=Math.max(R,Math.min(TL-R,y))};fit();for(let k=0;k<8;k++){let ok=true;for(const b of live()){if(b===c)continue;const dx=x-b.x,dy=y-b.y,d=Math.hypot(dx,dy);if(d<2*R+.06){ok=false;const n=d||1;x=b.x+(d?dx/n:1)*(2*R+.08);y=b.y+(d?dy/n:0)*(2*R+.08);fit()}}if(ok){c.x=x;c.y=y;return}}}
/* the bar: how far you pull (0 to 1) against how hard it hits, finer at the soft end */
const toPow=u=>u*(.42+.58*u),toPull=p=>(-.42+Math.sqrt(.1764+2.32*p))/1.16;
const pw=$('#power');let pwStart=null,pwId=null,pwH=300;
function setPull(u){u=Math.max(0,Math.min(1,u));if(hintShot&&Math.abs(u-toPull(hintShot.p))<.022)power=hintShot.p;else power=toPow(u);setPow();aimSent();render()}
pw.addEventListener('pointerdown',e=>{spinOpen(false);if(!canAct()||pwStart!=null)return;try{pw.setPointerCapture(e.pointerId)}catch(_){}pwId=e.pointerId;pwStart=e.clientY;power=0;setPow()});
pw.addEventListener('pointermove',e=>{if(pwStart==null||e.pointerId!==pwId)return;setPull((e.clientY-pwStart)/(pwH*.62))});
const pwEnd=(e,ok)=>{const p=power,u=toPull(p);pwStart=null;power=0;if(ok&&u>.06&&canAct()){lastU=u;shoot(aim,p)}else aimSent(true);setPow();render()};
pw.addEventListener('pointerup',e=>{if(pwStart!=null&&e.pointerId===pwId)pwEnd(e,true)});pw.addEventListener('pointercancel',e=>{if(pwStart!=null&&e.pointerId===pwId)pwEnd(e,false)});
function setPow(){pwH=pw.clientHeight||300;const on=pwStart!=null,u=toPull(power),q=$('#stk');$('#fill').style.clipPath=`inset(0 0 ${(1-u)*100}% 0 round 18px)`;q.style.transform=`translateY(${u*pwH*.48}px)`;q.style.transition=on?'none':'transform .16s cubic-bezier(.3,1.6,.5,1)';pw.classList.toggle('on',on&&u>.06);$('#pc').textContent=on&&u>.06?Math.round(u*100)+'%':'';}
/* spin: press the little white ball and slide to where you want to hit it */
const spB=$('#spin'),spP=$('#spinP');let spT=null,spN=0;
function spinDot(){for(const e of document.querySelectorAll('.spd')){e.style.left=50+spX*36+'%';e.style.top=50-spY*36+'%'}spB.classList.toggle('used',!!(spX||spY));$('#spinT').textContent=spinWords();render()}
const spinWords=()=>{const a=Math.abs(spX)>.15,b=Math.abs(spY)>.15,v=spY>0?'the white runs on':'the white comes back',s=spX>0?'right':'left';return!a&&!b?'Middle: the white mostly stops':[b?v:'',a?`kicks ${s} off cushions`:''].filter(Boolean).join(', ').replace(/^./,c=>c.toUpperCase())};
function spinOpen(on){spP.hidden=!on;spB.setAttribute('aria-expanded',on);clearTimeout(spN)}
function spinGrab(e){if(!canAct())return;e.preventDefault();spinOpen(true);const el=e.currentTarget;try{el.setPointerCapture(e.pointerId)}catch(_){}const r=$('#spinBig').getBoundingClientRect();if(el!==spB){spX=(e.clientX-r.left-r.width/2)/(r.width*.36);spY=-(e.clientY-r.top-r.height/2)/(r.width*.36);clampSpin()}spT={x:e.clientX,y:e.clientY,sx:spX,sy:spY,w:r.width*.36,id:e.pointerId,far:0,small:el===spB};spinDot()}
function clampSpin(){const d=Math.hypot(spX,spY);if(d>1){spX/=d;spY/=d}if(Math.hypot(spX,spY)<.09)spX=spY=0;hintShot=null}
const spinMove=e=>{if(!spT||e.pointerId!==spT.id)return;const dx=e.clientX-spT.x,dy=e.clientY-spT.y;spT.far=Math.max(spT.far,Math.hypot(dx,dy));if(spT.far<4)return;spX=spT.sx+dx/spT.w;spY=spT.sy-dy/spT.w;clampSpin();spinDot()},spinEnd=e=>{if(!spT||e.pointerId!==spT.id)return;const q=spT;spT=null;setPow();if(q.small&&q.far>8)spN=setTimeout(()=>spinOpen(false),650)};
let wasOpen=false;spB.addEventListener('pointerdown',e=>{wasOpen=!spP.hidden;spinGrab(e)});spB.addEventListener('click',e=>{if(!canAct())return;if(e.detail===0)spinOpen(spP.hidden);else if(wasOpen)spinOpen(false)});$('#spinBig').addEventListener('pointerdown',spinGrab);
for(const el of[spB,$('#spinBig')]){el.addEventListener('pointermove',spinMove);el.addEventListener('pointerup',spinEnd);el.addEventListener('pointercancel',spinEnd)}
$('#spin0').onclick=()=>{spX=spY=0;spinDot();spinOpen(false)};
addEventListener('keydown',e=>{if(e.key==='Escape'){if(!spP.hidden)spinOpen(false);else if(pwStart==='key'){pwStart=null;power=0;setPow();render()}else if(ov==='menu'&&live_&&!over)close();return}
  if(!canAct()||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA/.test(e.target.tagName))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();const k=e.key==='ArrowLeft'?-1:1;if(turnKey!==k){turnKey=k;turnT=0;aim+=k*.0035;hintShot=null;render()}return}
  const w={w:[0,1],s:[0,-1],a:[-1,0],d:[1,0]}[e.key.toLowerCase()];if(w){spX+=w[0]*.25;spY+=w[1]*.25;clampSpin();spinDot();spinOpen(true);clearTimeout(spN);spN=setTimeout(()=>spinOpen(false),1200);return}
  if(e.key===' '){e.preventDefault();if(!e.repeat&&pwStart==null){document.activeElement&&document.activeElement.blur();pwStart='key';keyT=0}}});
addEventListener('keyup',e=>{if(e.key==='ArrowLeft'&&turnKey<0||e.key==='ArrowRight'&&turnKey>0)turnKey=0;if(e.key===' '&&pwStart==='key')pwEnd(e,true)});addEventListener('blur',()=>{turnKey=0;if(pwStart==='key'){pwStart=null;power=0;setPow()}});

/* ---------- screens ---------- */
const head=(id,s)=>window.EGPEOPLE?`<svg viewBox="0 0 100 100" width="${s}" height="${s}" aria-hidden="true">${EGPEOPLE.svg(id)}</svg>`:`<b class="hd">${id[0].toUpperCase()}</b>`,myHead=s=>{let me='rookie';try{me=EGS.look()||me}catch(e){}return head(me,s)};
/* the Cue Room has its own coins, won at the table */const PURSE=()=>EGS.purse('pool'),chips=()=>{try{return PURSE().n}catch(e){return 0}},wonAt=n=>{try{PURSE().add(n)}catch(e){}},fmt=n=>n.toLocaleString('en-GB');
function overlay(){
  let h='';const seg=(k,l,c)=>`<div class="seg${c||''}">${l.map(([v,t])=>`<button data-k="${k}" data-v="${v}" aria-pressed="${pick[k]===v}">${t}</button>`).join('')}</div>`,wrap=(x,c)=>`<div class="overlay"><div class="sheet ${c||''}"><div class="in">${x}</div></div></div>`;
  const lv=seg('level',[['easy','Easy'],['normal','Normal'],['hard','Hard']]);
  if(ov==='menu'){const on=live_&&!over&&!solo(),s=on||kept(),L={cpu:'the computer',two:'two players',cup:'the cup',online:'your party game'},m=pick.mode,done=Object.keys(RC.tk).length;
    if(online()&&on)h=wrap('<h2>8-Ball Pool</h2><p>You\'re in a game with your party.</p><div class="row"><button class="go" data-a="carry">Carry on</button></div>');
    else h=wrap(`<h2>8-Ball Pool</h2>${s?`<button class="go wide" data-a="carry">Carry on<small>Your game: ${L[on?cfg.mode:s.m]}</small></button>`:'<p>Pot all your colour, then the black. Drag to turn the cue, pull the bar and let go.</p>'}
    <span class="lbl">${s?'Or start again':'Play'}</span>${seg('mode',[['cpu','Vs computer'],['two','Two players'],['cup','The cup'],['trick','Trick shots']],' four')}
    ${m==='cpu'||m==='cup'?`${lv}<p class="sm2">${{easy:'Long aiming lines. The computer misses plenty.',normal:'Shorter lines. The computer plans ahead.',hard:'A short line, and it will leave you nothing.'}[pick.level]}</p>`:`<p class="sm2">${m==='two'?'Take turns on this phone.':`Twelve set-ups, one shot each. ${done} done so far.`}</p>`}
    <div class="row"><button class="go${s?' two':''}" data-a="start">${m==='cup'?(cup&&!cup.out&&!cup.won&&cup.lv===pick.level?'Back to the cup':'Enter the cup'):m==='trick'?'Choose a trick':'Rack them up'}</button></div>
    <div class="row sml"><button class="alt" data-a="shop">The Cue Room</button><button class="alt" data-a="recs">Records</button></div>`)}
  if(ov==='end'){const N=names(),w=over.w===0;
    if(over.trick)h=wrap(`<h2>Nailed it!</h2><p>${TRICKS[trick].n}, ${tries===1?'first go. Show-off.':`in ${tries} tries.`}</p><div class="row">${trick<11?'<button class="go" data-a="nextT">Next trick</button>':''}<button class="alt" data-a="tricks">All tricks</button></div>`);
    else if(cfg.mode==='cup'){const c=cup;h=wrap(`<h2>${w?(c.won?'You win the cup!':'You win!'):over.foe+' wins'}</h2><p>${msgT}</p><p>${w?`${c.won?'The Back Room Cup is yours.':`You're through to the ${ROUND[c.at].toLowerCase()}.`} +${over.pay} coins`:'You lost this one. The cup carries on without you.'}</p><div class="row"><button class="go" data-a="cup">See the draw</button></div>`)}
    else h=wrap(`<h2>${online()?(over.w===PT.seat()?'You win!':N[over.w]+' wins. You lost this one.'):cfg.mode==='cpu'?(w?'You win!':'Computer wins'):N[over.w]+' wins!'}</h2><p>${msgT}</p>${over.coins?`<p class="sm2">+${over.coins} coins for the Cue Room.</p>`:''}${cfg.mode==='cpu'&&w?`<p class="sm2">${mine} shots.${RC.st>1?` ${RC.st} wins in a row.`:''}${RC.quick===mine?' Your quickest yet.':''}</p>`:''}<div class="row"><button class="go" data-a="again">Play again</button>${online()?'':'<button class="alt" data-a="menu">Menu</button>'}</div>`)}
  if(ov==='cup'){const c=cup,done=c.out||c.won,nm=i=>i===-1?'You':FOLK[i].n,col=c.r.slice(0,3).concat([[]]).slice(0,3).map((q,k)=>c.r[k]||Array(8>>k).fill(null)),foe=done?null:cupFoe(c);
    h=wrap(`<h2 class="s">The Back Room Cup</h2><div class="brk">${['Quarters','Semis','Final'].map(t=>`<span class="lbl">${t}</span>`).join('')}${col.map((R0,k)=>`<div>${Array.from({length:R0.length/2},(_,m)=>`<div class="tie">${[0,1].map(z=>{const i=R0[m*2+z],nx=c.r[k+1],lost=nx&&i!=null&&!nx.includes(i);return i==null?'<span class="who q">?</span>':`<span class="who${i===-1?' me':''}${lost?' lost':''}">${i===-1?myHead(24):head(FOLK[i].id,24)}<b>${nm(i)}</b></span>`}).join('')}</div>`).join('')}</div>`).join('')}</div>
    ${done?`<p>${c.won?'Champion! Your name is on the board.':`${nm(c.r[c.r.length-1][0])}${c.r[c.r.length-1].length>1?' and the others play on':' takes the cup'}.`}</p>`:`<div class="foe">${head(foe.id,64)}<div><b>${ROUND[c.at]}: ${foe.n}</b><span>“${foe.say}”</span><span class="pz">Prize: ${PRIZE[c.at]*5} coins</span></div></div>`}
    <div class="row"><button class="go" data-a="${done?'newcup':'playcup'}">${done?'New cup':'Play'}</button><button class="alt" data-a="menu">Back</button></div>`,'wide')}
  if(ov==='tricks')h=wrap(`<h2 class="s">Trick shots</h2><p class="sm2">75 coins and 15 chips the first time you do each one.</p><div class="tks">${TRICKS.map((t,i)=>`<button data-t="${i}" class="${RC.tk[i]?'done':''}" aria-label="${t.n}${RC.tk[i]?', done':''}"><canvas data-m="${i}" width="80" height="130"></canvas><b>${t.n}</b><small>${RC.tk[i]?`✓ ${RC.tk[i]===1?'first go':RC.tk[i]+' tries'}`:['Easy','Normal','Hard'][t.lv]}</small></button>`).join('')}</div><div class="row"><button class="alt" data-a="menu">Back</button></div>`,'wide');
  if(ov==='recs'){const w=['easy','normal','hard'].map(l=>`<tr><td>${l[0].toUpperCase()+l.slice(1)}</td><td>${RC.lv[l][0]}</td><td>${RC.lv[l][1]}</td></tr>`).join(''),R1=[['Best run of pots',RC.run],['Quickest win',RC.quick?RC.quick+' shots':'None yet'],['Winning streak',RC.st],['Best streak',RC.bs],['Cups won',RC.cups],['Trick shots',Object.keys(RC.tk).length+' of 12'],['Balls potted',fmt(RC.pots)]];
    h=wrap(`<h2 class="s">Records</h2><table class="rt"><tr><th>Computer</th><th>Won</th><th>Lost</th></tr>${w}</table><table class="rt">${R1.map(q=>`<tr><td>${q[0]}</td><td>${q[1]}</td></tr>`).join('')}</table><div class="row"><button class="alt" data-a="menu">Back</button></div>`)}
  if(ov==='shop'){roomOpen();return}
  const o=$('#ov'),old=o.querySelector('.in'),top=old&&o.dataset.v===ov?old.scrollTop:0;o.innerHTML=h;o.dataset.v=ov||'';const nw=o.querySelector('.in');if(nw&&top)nw.scrollTop=top;
  for(const c of o.querySelectorAll('[data-m]'))mini(c,TRICKS[c.dataset.m]);}
function mini(c,t){const g=c.getContext('2d'),k=COL(),s=1.16,ox=11,oy=7;g.fillStyle='#5a2a12';g.beginPath();g.roundRect(2,0,76,130,9);g.fill();g.fillStyle=k.cloth;g.fillRect(ox-3,oy-3,TW*s+6,TL*s+6);g.fillStyle='#080504';for(const p of POCKETS){g.beginPath();g.arc(ox+p[0]*s,oy+p[1]*s,4,0,7);g.fill()}if(t.home){g.strokeStyle='#ffe296';g.beginPath();g.arc(ox+t.home[0]*s,oy+t.home[1]*s,t.home[2]*s,0,7);g.stroke()}for(const b of trickBalls(t)){g.fillStyle=base(k,b.c);g.beginPath();g.arc(ox+b.x*s,oy+b.y*s,2.7,0,7);g.fill()}}
const A={start(){if(online()){return}cfg.level=pick.level;sv('pick',pick.mode);sv('cfg',{mode:pick.mode==='two'?'two':'cpu',level:cfg.level});if(pick.mode==='trick'){ov='tricks';overlay();return}if(pick.mode==='cup'){if(!cup||cup.out||cup.won||cup.lv!==pick.level){cup=newCup(pick.level);sv('cup',cup)}ov='cup';overlay();return}cfg.mode=pick.mode;close();RG.sfx('shuffle');newGame()},
  again(){if(online()){close();if(PT.seat()===0){const n=1+Math.floor(Math.random()*1e8);PT.D.send({k:'new',n});newGame(n)}else{PT.D.send({k:'again'});say('Asked for a rematch…')}return}close();RG.sfx('shuffle');newGame()},
  carry(){carryOn()},menu(){ov='menu';overlay()},shop(){if(cfg.mode==='try'){live_=false}ov='shop';overlay()},recs(){ov='recs';overlay()},tricks(){pick.mode='trick';ov='tricks';overlay()},nextT(){startTrick(trick+1)},cup(){ov='cup';overlay()},
  newcup(){cup=newCup(cup.lv);sv('cup',cup);overlay()},
  playcup(){const s=kept();if(live_&&!over&&cfg.mode==='cup'){close();return}if(s&&s.m==='cup'){live_=false;carryOn();return}cfg.mode='cup';cfg.level=cup.lv;close();RG.sfx('shuffle');newGame()},
  buy(){roomBuy()},tryit(){tryOut()},shopback(){roomShut();ov='menu';overlay()}};
$('#ov').addEventListener('click',e=>{const q=s=>e.target.closest(s);let b;
  if(b=q('[data-k]')){pick[b.dataset.k]=b.dataset.v;RG.sfx('click');overlay();return}
  if(b=q('[data-t]')){RG.sfx('click');startTrick(+b.dataset.t);return}
  if(b=q('[data-a]')){if(!['start','again','playcup'].includes(b.dataset.a))RG.sfx('click');A[b.dataset.a]()}});
$('#menuBtn').onclick=()=>{spinOpen(false);if(cfg.mode==='try'){A.shop();return}if(cfg.mode==='trick'){ov='tricks'}else ov='menu';overlay()};$('#hint').onclick=hint;
RG.onChange(()=>{SPR={};TBL=null;render()});addEventListener('resize',size);addEventListener('eg-people',()=>{if(ov==='cup')overlay()});
size();setPow();spinDot();if(window.ResizeObserver)new ResizeObserver(size).observe(cv);requestAnimationFrame(loop);setTimeout(overlay,0);

/* ---------- party: two people from a party at the pool table play each other ----------
   The shooter's device decides what happened; the other device plays the same shot, then snaps to the shooter's result. */
let sendTable=()=>{};
(function(){let t0=0,lastAim=0;
  sendTable=()=>PT.D.send({k:'snap',balls:balls.map(b=>({id:b.id,x:b.x,y:b.y,in:b.in,c:b.c})),turn,groups,over,ballInHand,note:said,n:nShot,v:visit});
  aimSent=now=>{if(online()&&PT.D&&!moving&&turn===PT.seat()&&(now||Date.now()-lastAim>110)){lastAim=Date.now();const c=cue();PT.D.send({k:'aim',a:aim,cx:c.x,cy:c.y,p:Math.round(power*100)/100,q:BAG.cue})}};
  const start=n=>{close();newGame(n||1)};
  function roster(){const ready=PT.D.ready();
    if(ready&&!PT.on){PT.on=true;if(!online())PT.prev=cfg.mode==='two'?'two':'cpu';cfg.mode='online';const n=1+Math.floor(Math.random()*1e8);start(PT.seat()===0?n:1);if(PT.seat()===0)PT.D.send({k:'new',n})}
    else if(!ready&&PT.on){PT.on=false;cfg.mode=PT.prev||'cpu';live_=false;over=null;fresh();ov='menu';overlay();say('Your party opponent left.')}
    else if(PT.on)render()}
  function hook(){if(!window.EGParty){if(++t0<60)setTimeout(hook,250);return}if(!EGParty.active)return;
    PT.D=EGParty.duel({sure:true});
    PT.D.on(m=>{if(!m)return;if(m.k==='new'&&!PT.on&&PT.D.ready()){PT.on=true;PT.prev='cpu';cfg.mode='online'}if(!online())return;
      if(m.k==='new')start(+m.n||1);
      else if(m.k==='again'&&PT.seat()===0){const n=1+Math.floor(Math.random()*1e8);PT.D.send({k:'new',n});start(n)}
      else if(m.k==='aim'&&!moving&&turn!==PT.seat()){aim=+m.a||0;glide=true;power=Math.max(0,Math.min(1,+m.p||0));if(CUES[m.q])PT.q=m.q;const c=cue();if(ballInHand){c.x=+m.cx;c.y=+m.cy}render()}
      else if(m.k==='shot'&&!moving&&!over){const c=cue();c.x=+m.cx;c.y=+m.cy;c.in=false;shoot(+m.a,+m.p,+m.sx||0,+m.sy||0,{b:!!m.b})}
      else if(m.k==='snap'&&Array.isArray(m.balls)){const go=()=>{if(moving){setTimeout(go,60);return}PT.wait=false;
          for(const s of m.balls){const b=balls.find(x=>x.id===s.id);if(b){b.x=+s.x;b.y=+s.y;b.in=!!s.in;b.vx=b.vy=b.rx=b.ry=b.s=0}}
          turn=m.turn===1?1:0;groups=m.groups||[null,null];ballInHand=!!m.ballInHand;nShot=+m.n||0;visit=+m.v||0;moving=false;power=0;if(m.note)tell(m.note);
          const was=over;over=m.over||null;render();if(over&&!was){if(PT.seat()>=0){over.coins=over.w===PT.seat()?120:40;wonAt(over.coins)}else over.coins=0;RG.sfx(over.w===PT.seat()?'fanfare':'lose');later(.9,()=>{ov='end';overlay()})}};go()}});
    PT.D.onRoster(roster);PT.D.onStart(()=>{const p=PT.prev;PT.on=false;roster();PT.prev=p});roster()}
  hook()})();
