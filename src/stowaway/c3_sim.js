/* ---------- the rules: moving, working, killing, breaking things. No page code: what the page wants to know it hears through `on` ---------- */
const LV={easy:{vis:330,kcd:42,imp:1,botSee:300,jobs:6},normal:{vis:280,kcd:26,imp:1,botSee:300,jobs:6},hard:{vis:235,kcd:60,imp:2,botSee:300,jobs:6}};
let diff='normal',G=null;const on={input:()=>[0,0],meet(){},kill(){},end(){},clank(){},sab(){},fixed(){},tick(){}};
const FIX={lights:[700,905,'Fuse Room'],core:[190,712,'Core']},CORE_T=45;
/* a new ship: role is crew, imp or random; me is what to call the player */
function build(role,me,last){const L=LV[diff],cols=CREW.slice().sort(()=>Math.random()-.5),cast=CAST.map((_,i)=>i).sort(()=>Math.random()-.5),trips=TRIPS.filter(t=>t.k!==last);
  const trip=pick(trips).k;const ppl=cols.map(([,c],i)=>({i,n:i?CAST[cast[i]].n:me||'You',cast:cast[i],c,hair:pick([null,null,'#2a1a10','#6b3a1a','#d8a840','#141414','#b0401c']),x:1200+Math.cos(i/8*TAU)*120,y:290+Math.sin(i/8*TAU)*100,alive:true,me:i===0,imp:false,path:[],task:null,tasks:[],wait:rand(0,2.5),face:1,walk:0,kcd:Math.max(24,L.kcd*.7)+rand(0,6),vent:0}));
  const r=role==='random'?(Math.random()<.3?'imp':'crew'):role,idx=r==='imp'?[0]:[];/* as the stowaway you get a partner on Easy and are on your own on Hard */const many=r==='imp'?(diff==='easy'?2:1):L.imp;while(idx.length<many){const k=irand(1,7);if(!idx.includes(k))idx.push(k)}idx.forEach(k=>ppl[k].imp=true);
  const jobs=trip==='short'?4:L.jobs;ppl.forEach(p=>{p.tasks=STATIONS.map((_,i)=>i).sort(()=>Math.random()-.5).slice(0,jobs).map(s=>({s,done:false}));mindOf(p)});
  if(trip==='pairs'){const C=ppl.filter(p=>!p.me).sort(()=>Math.random()-.5);for(let i=0;i+1<C.length;i+=2){C[i+1].pal=C[i].i;C[i].palOf=C[i+1].i}}
  G={ppl,me:ppl[0],bodies:[],t:0,over:false,meeting:false,emerg:trip==='twice'?2:1,botEmerg:1,kills:[],lastMeet:0,meets:0,hints:3,cam:{x:1200,y:290},trip,sab:null,sabCd:rand(22,38),outs:[],story:[]};USED=USED.slice(-70);return G}
function mindOf(p){p.track=[];p.mem={};p.know=[];p.sus=Array.from({length:8},()=>(Math.random()-.5)*.4);p.tail={};p.style=pick(Object.keys(STYLES));p.said=p.ans=p.talk=null}
const alive=()=>G.ppl.filter(p=>p.alive),crewAlive=()=>alive().filter(p=>!p.imp),impAlive=()=>alive().filter(p=>p.imp);
function taskProgress(){let d=0,n=0;for(const p of G.ppl){if(p.imp)continue;for(const t of p.tasks){n++;if(t.done)d++}}return n?d/n:0}
/* seconds between kills; quicker when you are the one hunting on the easier levels */
const rest=()=>LV[diff].kcd*(G.trip==='pairs'?.85:1)*(G.me.imp?{easy:.8,normal:.7,hard:.4}[diff]:1);
const dark=()=>(G.trip==='dim'?.82:1)*(G.sab&&G.sab.k==='lights'?.5:1);
const sight=p=>p.me||p.rem?LV[diff].vis*(p.imp?1.25:dark()):LV[diff].botSee*(p.imp?1:dark()),sees=(p,x,y,k=1)=>dist(p.x,p.y,x,y)<sight(p)*k&&lineOK(p.x,p.y,x,y);
/* a real person (sham: the simulator standing in for one), and someone whose moves are not ours to make */
const human=p=>(p.me||p.rem)&&(!p.auto||p.sham),hands=p=>!p.auto&&(p.me||p.rem);
function step(dt){G.t+=dt;const me=G.me;if(!me.auto){const[mx,my]=on.input();move(me,mx*230,my*230,dt,!me.alive)}
  for(const p of G.ppl){if(hands(p))continue;if(!p.alive){ghostTasks(p,dt);continue}if(p.imp)impBot(p,dt);else crewBot(p,dt);if(G.meeting||G.over)return}
  /* twice a second everybody notices who is about */
  if(Math.floor(G.t*2)!==Math.floor((G.t-dt)*2)){const A=alive();for(const p of A){visit(p.track,roomAt(p.x,p.y),G.t);let near=[];for(const q of A)if(q!==p&&sees(p,q.x,q.y)){remember(p,q,G.t);near.push(q)}
      if(!p.imp&&near.length===1&&dist(p.x,p.y,near[0].x,near[0].y)<150&&roomAt(p.x,p.y)!=='Galley')p.tail[near[0].i]=(p.tail[near[0].i]||0)+.5;else for(const k in p.tail)p.tail[k]=Math.max(0,p.tail[k]-.12)}}
  for(const p of G.ppl)p.kcd=Math.max(0,p.kcd-dt);trouble(dt);
  for(const p of alive()){if(hands(p))continue;for(const b of G.bodies)if(!b.found&&dist(p.x,p.y,b.x,b.y)<190&&sees(p,b.x,b.y)){/* a stowaway walks past, unless it likes to play the innocent */if(p.imp){if(b.by!==p.i||!b.play||G.t<b.play)continue}return meeting(p,b)}}
  checkEnd();on.tick()}
function move(p,vx,vy,dt,ghost){const nx=p.x+vx*dt,ny=p.y+vy*dt;if(ghost||walk(nx,p.y))p.x=nx;if(ghost||walk(p.x,ny))p.y=ny;if(Math.abs(vx)+Math.abs(vy)>1){p.walk+=dt*10;if(vx)p.face=vx>0?1:-1}else p.walk=0}
function follow(p,dt,sp){if(!p.path.length)return true;const[tx,ty]=p.path[0],d=dist(p.x,p.y,tx,ty);if(d<8){p.path.shift();if(!p.path.length)p.walk=0;return!p.path.length}move(p,(tx-p.x)/d*sp,(ty-p.y)/d*sp,dt,false);
  if(p.stuck!==undefined&&dist(p.x,p.y,p.lx||0,p.ly||0)<.5){p.stuck+=dt;if(p.stuck>.6){p.path=route(p.x,p.y,...p.path[p.path.length-1]);p.stuck=0}}else p.stuck=0;p.lx=p.x;p.ly=p.y;return false}
const goTo=(p,x,y,j=12)=>{p.path=route(p.x,p.y,x+rand(-j,j),y+rand(-j,j))};
/* ---- the crew ---- */
function crewBot(p,dt){/* something is broken: whoever is closest goes */
  if(p.fix){if(!G.sab||G.sab.k!==p.fix){p.fix=null;p.path=[];p.task=null}else{if(p.path.length){follow(p,dt,205);return}if(dist(p.x,p.y,...FIX[p.fix])<60){G.sab.work=(G.sab.work||0)+dt;if(G.sab.work>(G.sab.k==='core'?3.5:3))mend(p)}else goTo(p,...FIX[p.fix]);return}}
  /* it knows something, or feels followed: to the alarm */
  if(p.alarm){if(!G.botEmerg||G.sab&&G.sab.k==='core'){p.alarm=0;p.path=[]}else{if(!p.path.length&&dist(p.x,p.y,1200,330)>60)goTo(p,1200,335,20);if(follow(p,dt,205)&&dist(p.x,p.y,1200,330)<70){G.botEmerg--;meeting(p,null)}return}}
  else if(G.botEmerg&&G.t-G.lastMeet>25&&(p.know.some(k=>k.k==='vent'&&!k.told&&by(k.q).alive)||Object.entries(p.tail).some(([k,v])=>v>18&&by(+k).alive)&&CAST[p.cast].bold>.45)){p.alarm=1;p.path=[];p.task=null;p.wait=0;return}
  if(p.wait>0){p.wait-=dt;p.walk=0;if(p.wait<=0&&p.task){p.task.done=true;p.task=null}return}
  const lead=p.pal!=null&&by(p.pal).alive&&!by(p.pal).me?by(p.pal):null;if(lead&&dist(p.x,p.y,lead.x,lead.y)>190){if(!p.path.length||G.t>(p.re||0)){p.re=G.t+1.2;goTo(p,lead.x,lead.y,30);p.task=null}follow(p,dt,200);return}
  if(!p.task){const T=p.tasks.filter(t=>!t.done);p.task=lead?T.sort((a,b)=>dist(p.x,p.y,STATIONS[a.s][2],STATIONS[a.s][3])-dist(p.x,p.y,STATIONS[b.s][2],STATIONS[b.s][3]))[0]:T[0];
    if(!p.task){if(!p.path.length){const s=pick(STATIONS);goTo(p,s[2],s[3]+16)}if(follow(p,dt,165))p.wait=rand(1,5);return}const s=STATIONS[p.task.s];goTo(p,s[2],s[3]+14)}
  if(follow(p,dt,185))p.wait=rand(12,21)}
function ghostTasks(p,dt){if(!p.imp&&Math.random()<dt/38){const t=p.tasks.find(t=>!t.done);if(t)t.done=true}}
/* ---- the stowaway ---- */
function impBot(p,dt){const S=STYLES[p.style],A=alive();if(p.kcd<=0)p.ready=(p.ready||0)+dt;else p.ready=0;
  if(p.duct!=null){/* on the way to a duct */if(follow(p,dt,205)){const v=VENTS[p.duct];if(dist(p.x,p.y,v[0],v[1])<40)useVent(p,p.duct);p.duct=null}return}
  if(p.flee>0){p.flee-=dt;if(follow(p,dt,195))p.walk=0;return}
  /* break something, to split people up */
  if(!G.sab&&G.sabCd<=0&&G.t-G.lastMeet>10&&Math.random()<dt*(.02+S.sab*.09))sabotage(Math.random()<.55?'lights':'core',p);
  const bold=G.trip==='pairs'||p.ready>24/S.risk?2:p.ready>7/S.risk?1:0,watch=(q)=>A.filter(o=>o!==q&&o!==p&&!o.imp&&sees(o,q.x,q.y)).length;
  if(p.kcd<=0&&G.t-G.lastMeet>7){const T=A.filter(q=>!q.imp).map(q=>[q,watch(q)]).filter(x=>x[1]<=bold).sort((a,b)=>a[1]*400+dist(p.x,p.y,a[0].x,a[0].y)-b[1]*400-dist(p.x,p.y,b[0].x,b[0].y));
    if(T.length){const q=T[0][0];if(dist(p.x,p.y,q.x,q.y)<46&&watch(q)<=bold){kill(p,q);const b=G.bodies[G.bodies.length-1];if(Math.random()<S.report)b.play=G.t+rand(2,6);
        const v=VENTS.map((v,i)=>[i,dist(p.x,p.y,v[0],v[1])]).sort((a,b)=>a[1]-b[1])[0];if(b.play){p.flee=7;goTo(p,p.x,p.y,40)}else if(v[1]<330&&Math.random()<S.duct){p.duct=v[0];p.path=route(p.x,p.y,VENTS[v[0]][0],VENTS[v[0]][1]+16)}else{p.flee=6;const s=pick(STATIONS.filter(s=>dist(s[2],s[3],p.x,p.y)>400));goTo(p,s[2],s[3]+14)}return}
      if(!p.hunt||G.t-p.hunt>.8){p.hunt=G.t;p.path=route(p.x,p.y,q.x,q.y)}follow(p,dt,205);return}}
  /* otherwise look busy; some take the ducts for no better reason than speed */
  if(p.wait>0){p.wait-=dt;p.walk=0;return}if(!p.path.length||follow(p,dt,180)){if(!p.path.length){const v=VENTS.findIndex(v=>dist(p.x,p.y,v[0],v[1])<260);if(v>=0&&Math.random()<S.duct*.22&&!A.some(o=>o!==p&&!o.imp&&sees(o,VENTS[v][0],VENTS[v][1]))){p.duct=v;p.path=route(p.x,p.y,VENTS[v][0],VENTS[v][1]+16);return}
      const s=pick(STATIONS);goTo(p,s[2],s[3]+14);p.wait=rand(4,10)}}}
/* anyone who can see either end sees who it is */
function useVent(p,i){const j=VENTS[i][3][0],see=(x,y,r)=>{for(const o of alive())if(o!==p&&!o.imp&&sees(o,x,y,.85))o.know.push({k:'vent',q:p.i,r,t:G.t})};see(VENTS[i][0],VENTS[i][1],VENTS[i][2]);p.x=VENTS[j][0];p.y=VENTS[j][1]+20;p.path=[];p.flee=0;see(p.x,p.y,VENTS[j][2]);if(G.trip==='loud')on.clank(VENTS[j][2],p);G.story.push({k:'vent',t:G.t,p:p.i,r:VENTS[i][2],to:VENTS[j][2]})}
function kill(k,v){v.alive=false;k.kcd=rest();k.ready=0;const room=roomAt(v.x,v.y);G.bodies.push({x:v.x,y:v.y,i:v.i,c:v.c,t:G.t,room,found:false,by:k.i});
  const wit=alive().filter(o=>o!==k&&!o.imp&&sees(o,k.x,k.y,.9));for(const o of wit)o.know.push({k:'kill',q:k.i,r:room,t:G.t});G.kills.push({k:k.i,v:v.i,t:G.t,wit:wit.map(o=>o.i),r:room});G.story.push({k:'kill',t:G.t,p:k.i,q:v.i,r:room});on.kill(k,v,wit)}
/* ---- breaking and mending ---- */
function sabotage(k,p){if(G.sab||G.sabCd>0||G.meeting)return false;G.sab={k,t:k==='core'?CORE_T:0,by:p?p.i:-1};G.story.push({k:'sab',t:G.t,p:p?p.i:-1,w:k});
  const[x,y]=FIX[k],F=alive().filter(o=>!hands(o)&&!o.imp).sort((a,b)=>dist(a.x,a.y,x,y)-dist(b.x,b.y,x,y)).slice(0,k==='core'?3:2);for(const o of F){o.fix=k;o.path=route(o.x,o.y,x+rand(-26,26),y+rand(-10,18));o.task=null;o.wait=0}on.sab(k,p);return true}
function mend(p){const k=G.sab&&G.sab.k;if(!k)return;G.sab=null;G.sabCd=G.trip==='storm'?rand(20,34):rand(34,52);on.fixed(k,p)}
function trouble(dt){G.sabCd=Math.max(0,G.sabCd-dt);if(G.sab&&G.sab.k==='core'){G.sab.t-=dt;if(G.sab.t<=0){G.sab.t=0;return end(G.me.imp,'The core gave out before anyone could mend it.')}
    if(!alive().some(o=>o.fix)&&Math.random()<dt){const o=alive().filter(o=>!hands(o)&&!o.imp)[0];if(o){o.fix='core';o.path=route(o.x,o.y,...FIX.core)}}}
  if(G.trip==='storm'&&!G.sab&&G.sabCd<=0&&G.t-G.lastMeet>14&&Math.random()<dt*.08)sabotage(Math.random()<.6?'lights':'core',null)}
function checkEnd(){if(G.over)return;const c=crewAlive().length,i=impAlive().length;
  if(i===0)return end(!G.me.imp,'Every stowaway is off the ship.');if(i>=c)return end(G.me.imp,i>1?'The stowaways have the numbers. The ship is theirs.':'There is nobody left to stop the stowaway.');
  if(taskProgress()>=1)return end(!G.me.imp,'Every job is done. The ship made it home.')}
function meeting(rep,body){if(G.meeting||G.over)return;G.meeting=true;if(body)G.bodies.forEach(b=>b.found=true);G.vote=null;G.votes=null;convene(rep,body);on.meet(rep,body)}
/* apply the result and put everyone back round the table */
function settle(V,out){learn(V,out);if(out>=0){const p=by(out);p.alive=false;G.story.push({k:'out',t:G.t,p:out,n:Object.values(V).filter(v=>v===out).length})}else G.story.push({k:'skip',t:G.t});G.meeting=false;G.lastMeet=G.t;G.bodies=G.bodies.filter(b=>!b.found);if(G.sab)G.sab=null;G.sabCd=Math.max(G.sabCd,rand(18,30));
  alive().forEach((p,k)=>{p.x=1200+Math.cos(k/8*TAU)*120;p.y=290+Math.sin(k/8*TAU)*100;p.path=[];p.task=p.fix=p.duct=null;p.alarm=0;p.wait=rand(0,2);p.flee=0;p.ready=0;p.tail={};p.kcd=Math.max(p.kcd,rest()*.6);p.know=p.know.filter(k=>by(k.q).alive)})}
function end(won,why){if(G.over)return;G.over=true;G.won=won;G.winImp=!!((won&&G.me.imp)||(!won&&!G.me.imp));on.end(won,why)}
