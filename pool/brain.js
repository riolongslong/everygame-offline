/* The computer at the table, with no page code. It works a shot out the way a person does: which balls can go in, which of those are easy,
   and where the white will finish. The table's own physics (imagine) says what would happen. think() is a generator, so the page can spread it over frames.
   who: {err aiming error in radians, perr power error, look how many shots it plays out in its head, safe 0-1 how willing it is to play safe} */
if(typeof require!=='undefined'&&typeof imagine==='undefined')Object.assign(globalThis,require('./physics.js'));
const BRAINS={easy:{err:.062,perr:.3,look:0,safe:0},normal:{err:.031,perr:.18,look:8,safe:.2},hard:{err:.022,perr:.11,look:24,safe:1}};

function lineClear(B,x1,y1,x2,y2,skip){const dx=x2-x1,dy=y2-y1,d=dx*dx+dy*dy;for(const b of B){if(b.in||skip.includes(b.id))continue;const t=((b.x-x1)*dx+(b.y-y1)*dy)/d;if(t<0||t>1)continue;if(Math.hypot(b.x-x1-dx*t,b.y-y1-dy*t)<2*R-.04)return false}return true}
const leftOf=(B,g)=>B.filter(b=>!b.in&&b.c===g).length;
/* the balls a player may hit first */
const targets=(B,g)=>g?(leftOf(B,g)?[g]:['black']):['red','yel'];
/* every ball that can be potted straight, easiest first. ease is roughly the chance for a decent player */
function potsOn(B,g){const c=B[0],want=targets(B,g),out=[];
  for(const b of B){if(b.in||!want.includes(b.c))continue;for(let i=0;i<6;i++){const m=MOUTH[i],dx=m[0]-b.x,dy=m[1]-b.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
    /* a middle pocket can't be entered from too sharp an angle */const mid=i===2||i===3,sq=mid?Math.abs(ux):1;if(mid&&sq<.5)continue;
    const gx=b.x-ux*2*R,gy=b.y-uy*2*R,ax=gx-c.x,ay=gy-c.y,ad=Math.hypot(ax,ay);if(gx<R-.3||gx>TW-R+.3||gy<R-.3||gy>TL-R+.3||ad<.3)continue;
    const cos=(ax*ux+ay*uy)/ad;if(cos<.22)continue;if(!lineClear(B,b.x,b.y,m[0],m[1],[0,b.id])||!lineClear(B,c.x,c.y,gx,gy,[0,b.id]))continue;
    /* how far off the aim may be: the pocket's room at that distance, shrunk by how much a miss on the ball is magnified */
    const room=(mid?1.7*Math.max(.3,sq*1.5-.5):1.5)/Math.max(d,2.5),tol=Math.min(.12,room*2*R*cos/Math.max(ad,3));
    out.push({a:Math.atan2(ay,ax),tol,b:b.id,i,ad,d,cos,ease:1-Math.exp(-tol/.014),pocket:POCKETS[i]})}}
  return out.sort((x,y)=>y.tol-x.tol)}
/* just enough to get there with a bit to spare */
const powerFor=q=>Math.min(.95,Math.sqrt((q.d+9)*2*ROLL/Math.max(.05,q.cos*q.cos)*1.7+q.ad*2*ROLL*1.9)/MAXV*1.12+.015);
/* was it a legal shot, and who has the table after? */
function fairShot(B,g,o){if(o.cueIn||!o.first)return false;return targets(B,g).includes(o.first.c)}
/* what the table is worth to somebody about to play as g: 0 nothing on, 1 a gift */
function worth(B,g){const L=potsOn(B,g);if(!L.length)return 0;return Math.min(1,L[0].ease+(L[1]?L[1].ease*.12:0))}
/* how good a shot turned out. Higher is better */
function scoreShot(B,g,o,q){
  const og=g?(g==='red'?'yel':'red'):null,black=o.potted.some(b=>b.c==='black'),fair=fairShot(B,g,o),on=targets(B,g)[0]==='black';
  if(black)return on&&fair?10:-10;if(!fair)return -3+(o.cueIn?-.5:0);
  const mine=o.potted.filter(b=>g?b.c===g:true),ng=g||(mine[0]&&mine[0].c);
  if(mine.length){const next=worth(o.balls,ng);return 1.2+next*2+mine.length*.25-(o.potted.length-mine.length)*.3}
  /* nothing in: good if the other player is left with nothing */
  return -.2-worth(o.balls,og)*1.8}

function* think(B,g,who,rnd,opt){rnd=rnd||Math.random;opt=opt||{};const c=B[0],W=who;let best=null,left=W.look;
  const take=(sh,s,why,q)=>{if(!best||s>best.s)best={...sh,s,why,q}};
  if(opt.hand){/* free to put the white anywhere: look for the spot with the easiest ball */let sp=null;const old=[c.x,c.y],n=W.look?70:16;
    for(let k=0;k<n;k++){const x=R+.3+rnd()*(TW-2*R-.6),y=R+.3+rnd()*(TL-2*R-.6);if(B.some(b=>b.id&&!b.in&&Math.hypot(b.x-x,b.y-y)<2*R+.25))continue;c.x=x;c.y=y;const L=potsOn(B,g),v=(L[0]?L[0].tol:0)+(L[1]&&W.look?L[1].tol*.15:0)+rnd()*.002;if(!sp||v>sp.v)sp={x,y,v};if(k%12===11)yield}
    c.x=sp?sp.x:old[0];c.y=sp?sp.y:old[1]}
  if(opt.brk)return{a:Math.atan2(B[1].y-c.y,B[1].x-c.x)+(rnd()-.5)*.03,p:.9+rnd()*.1,sx:0,sy:0,why:'break',brk:1};
  const L=potsOn(B,g);yield;
  if(!W.look){/* Easy: goes for something it can see, not always the best */const q=L[Math.min(L.length-1,rnd()<.3?1:0)];if(q)return wobble({a:q.a,p:powerFor(q),sx:0,sy:0,why:'pot',q},W,rnd)}
  /* play the likely ones out in the head, with different spin and pace, and see where the white stops */
  const tries=[[0,1],[-.75,1.05],[.75,.95],[0,1.4],[-.75,1.5],[.75,1.35]],few=L.filter(q=>q.ease>.1).slice(0,W.look>20?7:4);
  for(const [k,[sy,m]] of tries.entries())for(const q of few){if(left--<=0)break;const sh={a:q.a,p:Math.min(1,powerFor(q)*m),sx:0,sy},o=imagine(B,sh);yield;const inn=o.potted.some(b=>b.id===q.b),s=scoreShot(B,g,o,q);
    /* a hard pot is worth what comes in when it drops and what is left when it doesn't */
    take(sh,inn?s*q.ease-(1-q.ease)*.9-k*.01:s*.5-1,'pot',q)}
  if(!best&&L[0])take({a:L[0].a,p:powerFor(L[0]),sx:0,sy:0},-1,'pot',L[0]);
  /* nothing easy: look for a safe shot, or any way at all of reaching a ball */
  const need=!best||best.s<(W.safe>.6?-.25:-.6);
  if(need&&(W.safe||!best)){const n=W.look?W.look*1.6:14,T=B.filter(b=>!b.in&&targets(B,g).includes(b.c));
    for(let k=0;k<n&&T.length;k++){const b=T[k%T.length],d=Math.hypot(b.x-c.x,b.y-c.y),free=lineClear(B,c.x,c.y,b.x,b.y,[0,b.id]);
      /* straight at an edge of a ball if it can be seen, else off a cushion */
      let a=Math.atan2(b.y-c.y,b.x-c.x)+(rnd()-.5)*4.4*R/Math.max(d,3);if(!free||k%5===4){const s=k%4,tx=s===0?2*R-b.x:s===1?2*(TW-R)-b.x:b.x,ty=s===2?2*R-b.y:s===3?2*(TL-R)-b.y:b.y;a=Math.atan2(ty-c.y,tx-c.x)+(rnd()-.5)*.04}
      const sh={a,p:.1+rnd()*.35,sx:0,sy:0},o=imagine(B,sh);yield;const s=scoreShot(B,g,o);take(sh,s>-1?s*(W.safe>.6?1:.8)-.2:s,'safe')}}
  if(!best){const b=B.find(b=>!b.in&&targets(B,g).includes(b.c))||B.find(b=>b.id&&!b.in);best={a:b?Math.atan2(b.y-c.y,b.x-c.x):0,p:.4,sx:0,sy:0,why:'hit',s:-4}}
  return wobble(best,W,rnd)}
/* nobody is perfect: a bell-shaped miss in aim and pace */
function wobble(sh,W,rnd){const n=()=>(rnd()+rnd()+rnd()+rnd()-2)*.87*2;return{...sh,a:sh.a+n()*W.err*.6,p:Math.max(.05,Math.min(1,sh.p*(1+n()*W.perr*.5)))}}
const thinkNow=(...x)=>{const g=think(...x);let r;do r=g.next();while(!r.done);return r.value};
if(typeof module!=='undefined')module.exports={BRAINS,lineClear,potsOn,powerFor,targets,worth,think,thinkNow,fairShot,leftOf};
