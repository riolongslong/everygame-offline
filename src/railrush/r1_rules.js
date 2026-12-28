/* =================== THE RULES (no page code) ===================
   z is how far along the line, x across it (lanes at -1, 0, 1 times LANE), y height. Everything on the track comes from R.rnd, so the same seed is
   the same run. The speed depends only on how far you are, and expresses only on where you are, so nothing depends on the frame rate. */
const LANE=2.2,ROOF=3.2,EXP=.75;/* EXP: how fast an express comes, against you */
const LV={easy:{v0:11,vmax:19,acc:.12,gap:[2,3],tier:.55,slip:7},normal:{v0:13.5,vmax:25,acc:.17,gap:[1,3],tier:1,slip:5},hard:{v0:16,vmax:30,acc:.26,gap:[1,2],tier:1.5,slip:5}};
const speedAt=(d,z)=>{const L=LV[d];return Math.min(L.vmax,Math.sqrt(L.v0*L.v0+2*L.acc*z*10/4))};
const cellAt=v=>4+v*.27;
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const ZLEN=620,TUN=64;/* every ZLEN metres a tunnel, and another place at the far end of it */
const inTunnel=z=>{const q=z%ZLEN;return z>200&&q>ZLEN-TUN};
/* Stretches of track, left | middle | right, read away from you. Each has a way through.
   . clear  o coins  l low barrier (jump)  L the same with coins over it  h high barrier (roll)  H with coins under it  e either will do  b buffers (no way past)
   / a ramp, then T train or R train with coins on the roof  M an express coming at you, - the rest of it passing  P something to pick up */
const BITS=[
 [['oooo|.l..|....'],['..l.|oooo|..h.'],['TTT.|ooLo|....'],['/RRR|....|.lP.'],['..h.|.oHo|....'],['L...|...L|.L..'],['....|.bo.|oo..'],['.oo.|b..b|.oo.'],['TT..|.oo.|..TT'],['l...|l..P|oooo']],
 [['TTTT|oLoo|TTTT'],['TTTT|ooHo|TTTT'],['/RRRR|TTTTT|.oLo.'],['l..h|L..h|l..H'],['b..TT|..oo.|TT..b'],['e...e|.oe.o|e...e'],['M-..|oooo|.l..'],['/RRR.|.l..P|TTTT.'],['h..l|H..l|h..L'],['TTT.....|ooo..TTT|TTTT..Po'],['/RR.RR|b..b..|.oo.l.'],['..M-|oooo|h...']],
 [['M-..M-|oooooo|TTTTTT'],['TTTTTT|oL..Ho|TTTTTT'],['/RRR...|TTTT/RR|b..l...'],['e..e..e|L..H..e|e..e..L'],['M-...|...M-|ooooo'],['/RR.RR.R|TTT..T..|M-..l..P'],['TTT......|ooo..TTTT|TTTTT..oo'],['l..h..l|b..b..b|L..H..L'],['b..b..b|.oooooo|b..b..b'],['TTTTT|h..lP|M-..b'],['/RRRRR|/RRRRR|TTTTTT']],
 [['TTTTTTTTT|L..H..L..|TTTTTTTTT'],['/RRRR.|M-.M-.|TTTTTT'],['M-..M-..|..M-..M-|oo..oo..'],['e..h..l..e|L..H..L..H|h..e..h..l'],['TTTT......|oLoo..TTTT|TTTTTT..Ho'],['/RR.RR.RR|TTT..T.TT|b..l..h..'],['b...TTT..b|l...h..l.o|TTT...b..h'],['M-.TTTT|ooL..o.|TTTT.M-']]];
const POW={magnet:{n:'Magnet',t:9,up:1.8,d:'Pulls in every coin nearby'},x2:{n:'Double score',t:10,up:2.2,d:'Everything counts twice'},spring:{n:'Spring shoes',t:10,up:2,d:'Jump high enough to land on a roof'},rocket:{n:'Rocket pack',t:6,up:.9,d:'Over the lot, with coins up there'}};
const BOARDT=18;
/* o: {seed, d: level, zone: where to start, mult, gear: {magnet: 0-5, ... board: 0-5}, perk: what the board does, items: things to look for} */
function makeRun(o){const R={d:o.d,seed:o.seed,rnd:rng(o.seed),own:rng(o.seed^0x5bd1e995),zone0:o.zone||0,mult:o.mult||1,gear:o.gear||{},perk:o.perk||'',items:(o.items||[]).slice(),
  z:0,pz:0,v:0,x:0,y:0,vy:0,lane:0,from:0,roll:0,ground:0,slip:0,safe:0,t:0,fly:0,buf:null,bufT:0,objs:[],next:46,held:[0,0,0],lastBit:'',
  coins:0,score:0,pw:{},charge:.5,board:0,boards:0,dead:false,why:'',jumps:0,rolls:0,roofs:0,close:0,exp:0,pows:0,smash:0,ev:[],got:[],n:0};
  while(R.next<230)gen(R);return R}
const put=(R,k,lane,z,x)=>{const o=Object.assign({k,lane,z,z0:Math.round(z),len:0,id:++R.n},x);R.objs.push(o);return o};
const coin=(R,l,z,y)=>put(R,'coin',l,z,{y});
/* the next stretch */
function gen(R){const L=LV[R.d],v=speedAt(R.d,R.next),C=cellAt(v),far=Math.min(1,R.next/2600)*L.tier,rnd=R.rnd;
  /* the harder ones come in as you get further */const w=[1,.25+far*1.6,Math.max(0,far*1.7-.2),Math.max(0,far*1.5-.6)],sum=w.reduce((a,b)=>a+b);let q=rnd()*sum,t=0;while(t<3&&(q-=w[t])>0)t++;
  let s;do{s=BITS[t][Math.floor(rnd()*BITS[t].length)][0]}while(s===R.lastBit);R.lastBit=s;let S=s.split('|');if(rnd()<.5)S.reverse();
  const n=Math.max(...S.map(q=>q.length)),z=R.next;
  S.forEach((row,i)=>{const l=i-1;/* an express needs a clear line behind it */const clear=k=>z+k*C>=R.held[i];
    for(let k=0;k<row.length;k++){const c=row[k],zz=z+k*C;
      if(c==='T'||c==='R'||c==='/'){let e=k;const ramp=c==='/';if(ramp)e++;while(row[e]==='T'||row[e]==='R')e++;if(clear(k)){const a=ramp?zz+C:zz,b=z+e*C-.6,g=Math.floor(rnd()*1e6);if(ramp)put(R,'ramp',l,zz+C*.15,{len:C*.85});put(R,'train',l,a,{len:b-a,g,ramp});
          for(let j=ramp?k+1:k;j<e;j++)if(row[j]==='R')for(let m=0;m<3;m++)coin(R,l,z+(j+(m+.5)/3)*C,ROOF+.9);if(ramp)for(let m=1;m<4;m++)coin(R,l,zz+C*(.15+.85*m/4),ROOF*m/4+.9)}else rnd();k=e-1;continue}
      if(c==='M'){const len=2*C*(1+EXP)-1.5;if(clear(k)){put(R,'exp',l,zz,{len,g:Math.floor(rnd()*1e6)});R.held[i]=zz+105+len}else rnd();continue}
      if(c==='P'){const a=rnd(),b=R.own();if(clear(k)){const need=R.items.length&&b<.45&&zz>120;if(need)put(R,'item',l,zz+C/2,{y:1,p:R.items.shift()});else if(a<.9)put(R,'pw',l,zz+C/2,{y:1.1,p:['magnet','x2','spring','rocket','magnet','x2'][Math.floor(a/.9*6)]});else put(R,'parcel',l,zz+C/2,{y:.8})}continue}
      if(!clear(k))continue;
      if(c==='o')for(let m=0;m<3;m++)coin(R,l,zz+(m+.5)/3*C,.9);
      if('lL'.includes(c))put(R,'low',l,zz,{len:.4});if('hH'.includes(c))put(R,'high',l,zz,{len:.4});if(c==='e')put(R,'mid',l,zz,{len:.4});if(c==='b')put(R,'buf',l,zz,{len:1.2});
      if(c==='L')for(let m=-2;m<=2;m++)coin(R,l,zz+m*v*.11,1+1.9*(1-(m/2.6)**2));if(c==='H')for(let m=-1;m<=1;m++)coin(R,l,zz+m*2,.55)}});
  const g=L.gap;R.next=z+(n+g[0]+Math.floor(rnd()*(g[1]-g[0]+1)))*C;
  /* the odd bonus where there would only have been a gap */if(rnd()<.16){const l=Math.floor(rnd()*3)-1,a=rnd();if(R.next>=R.held[l+1]){put(R,'pw',l,R.next-C*.4,{y:1.1,p:['magnet','x2','spring','rocket'][Math.floor(a*4)]});R.next+=C}}}
/* where an express is: it meets you exactly at o.z */
const frontOf=(o,z)=>o.k==='exp'?o.z+(o.z-z)*EXP:o.z,backOf=(o,z)=>frontOf(o,z)+o.len;
const solid=k=>k==='train'||k==='exp';
/* what is under you: a roof only counts if you are up there, not if you have run into the front of it */
function groundAt(L,x,z,y){let g=0;for(const o of L){if(o.gone||Math.abs(x-o.lane*LANE)>1.12)continue;if(solid(o.k)){const f=frontOf(o,z);if(y>ROOF-1&&z>=f&&z<=f+o.len)g=Math.max(g,ROOF)}else if(o.k==='ramp'&&z>=o.z&&z<=o.z+o.len+.4){const h=ROOF*Math.min(1,(z-o.z)/o.len);if(y>h-1)g=Math.max(g,h)}}return g}
const gravAt=v=>30+v*.55,jumpV=(v,h)=>Math.sqrt(2*gravAt(v)*h);
/* one swipe: L R U D */
function press(p,a){if(p.dead)return'';if(a==='L'||a==='R'){const l=p.lane+(a==='L'?-1:1);if(l<-1||l>1)return'';p.from=p.lane;p.lane=l;return'side'}
  if(p.fly>0)return'';if(a==='U'){if(p.y<=p.ground+.06){p.vy=jumpV(p.v,p.pw&&p.pw.spring?4.7:p.perk==='leap'&&p.board>0?3:2.15);p.y+=.07;p.roll=0;return'jump'}p.buf='U';p.bufT=.16;return''}
  if(a==='D'){p.roll=.62;if(p.y>p.ground+.1){p.vy=-24;p.buf='D';p.bufT=.4}return'roll'}return''}
/* move one body along and say what it hit. L: what is near */
function move(p,L,dt){p.pz=p.z;p.z+=p.v*dt;const tx=p.lane*LANE,ox=p.x;p.x+=Math.max(-15.5*dt,Math.min(15.5*dt,tx-p.x));if(p.x===tx)p.from=p.lane;
  if(p.fly>0){p.fly-=dt;p.y+=(8.2-p.y)*Math.min(1,dt*4);p.vy=0;if(p.fly<=0)p.safe=Math.max(p.safe,1.6)}else{const soft=p.perk==='float'&&p.board>0&&p.vy<0?.55:1;p.vy-=gravAt(p.v)*soft*dt;p.y+=p.vy*dt}
  p.ground=groundAt(L,p.x,p.z,p.y);p.land=0;if(p.fly<=0&&p.y<=p.ground){p.land=p.vy<-3?1:0;p.y=p.ground;p.vy=0}
  p.roll=Math.max(0,p.roll-dt);p.slip=Math.max(0,p.slip-dt);p.safe=Math.max(0,p.safe-dt);
  if(p.buf){p.bufT-=dt;if(p.y<=p.ground+.02){const b=p.buf;p.buf=null;if(b==='U')press(p,'U');else p.roll=Math.max(p.roll,.45)}else if(p.bufT<=0)p.buf=null}
  if(p.fly>0)return null;
  const m=p.m||0;/* looking ahead, things are treated as a little longer than they are, so nobody is told to leave it to the last moment */
  for(const o of L){if(o.gone||o.k==='ramp'||o.k==='coin'||o.k==='pw'||o.k==='item'||o.k==='parcel')continue;const dx=Math.abs(p.x-o.lane*LANE);if(dx>1.3)continue;
    if(solid(o.k)){const f=frontOf(o,p.z),b=f+o.len;if(p.z<f-.35-m||p.z>b||p.y>=ROOF-.02)continue;/* nearly on the roof: helped up */if(p.y>ROOF-.95&&p.vy<=2){p.y=ROOF;p.vy=0;p.ground=ROOF;continue}
      const pf=frontOf(o,p.pz);if(p.pz<pf-.2-m||p.z-f<.5){if(dx<1.02)return{k:'front',o};continue}
      if(dx<1.2&&Math.abs(tx-o.lane*LANE)<.1&&Math.abs(ox-o.lane*LANE)>=dx)return{k:'side',o};continue}
    if(p.z<o.z-.3-m||p.z>o.z+o.len+.2+m*.5||dx>.98)continue;
    if(o.k==='low'){if(p.y>.72)continue;return{k:p.y>.42?'clip':'front',o}}
    if(o.k==='high'){if(p.roll>0&&p.y<.5||p.y>2.35)continue;return{k:'front',o}}
    if(o.k==='mid'){if(p.roll>0&&p.y<.4||p.y>1.05)continue;return{k:p.y>.7?'clip':'front',o}}
    if(o.k==='buf'){if(p.y>1.95)continue;return{k:'front',o}}}
  return null}
const gearT=(R,k)=>POW[k].t+POW[k].up*(R.gear[k]||0);
const boardTime=R=>BOARDT+3*(R.gear.board||0)+(R.perk==='long'?8:0);
function stepOn(R){if(R.dead||R.board>0||R.charge<1||R.fly>0)return false;R.charge=0;R.board=boardTime(R);R.boards++;R.ev.push(['board']);return true}
const nearOf=(R,ahead)=>R.objs.filter(o=>!o.gone&&o.k!=='coin'&&frontOf(o,R.z)<R.z+ahead&&backOf(o,R.z)>R.z-3);
function knock(R,o){/* a board takes the crash for you, and clears what is just ahead */if(R.board>0){R.board=0;R.safe=2;R.smash++;for(const q of R.objs)if(q.k!=='coin'&&q.k!=='pw'&&q.k!=='item'&&q.k!=='parcel'&&frontOf(q,R.z)<R.z+34&&backOf(q,R.z)>R.z-1&&(q===o||!solid(q.k)||q.lane===o.lane)){q.gone=1;q.blast=1}R.objs.forEach(q=>{if(q.k==='ramp'&&q.lane===o.lane&&q.z<R.z+40)q.gone=1});R.ev.push(['smash',o]);return}
  R.dead=true;R.why=o.k;R.ev.push(['crash',o])}
/* one step of the whole run; what happened is left in R.ev */
function step(R,dt){R.t+=dt;if(R.dead)return;R.v=speedAt(R.d,R.z)*(R.fly>0?1.45:1)*(R.perk==='fast'&&R.board>0?1.12:1);const L=nearOf(R,14),was=R.y>R.ground+.1,oz=R.z;
  const hit=move(R,L,dt),dz=R.z-oz;R.score+=dz*R.mult*(R.pw.x2?2:1)*(R.perk==='fast'&&R.board>0?1.25:1);if(R.land&&was)R.ev.push(['land']);if(R.ground>=ROOF-.1&&R.y<ROOF+.1)R.roofs+=dz;
  if(hit){if(R.safe>0){if(hit.k!=='side')hit.o.gone=1;else{R.lane=R.from}}
    else if(hit.k==='front')knock(R,hit.o);
    else if(R.slip>0&&R.board<=0){R.dead=true;R.why='caught';R.ev.push(['crash',hit.o])}
    else{if(hit.k==='side'){R.lane=R.from!==hit.o.lane?R.from:Math.max(-1,Math.min(1,hit.o.lane+(R.x<hit.o.lane*LANE?-1:1)));R.from=R.lane}else hit.o.gone=1;if(R.board<=0)R.slip=LV[R.d].slip;R.ev.push(['slip',hit.o])}}
  for(const k in R.pw){R.pw[k]-=dt;if(R.pw[k]<=0){delete R.pw[k];R.ev.push(['off',k])}}
  if(R.board>0){R.board-=dt;if(R.board<=0){R.board=0;R.ev.push(['off','board'])}}
  const mag=R.pw.magnet?5.5:R.perk==='magnet'&&R.board>0?3.2:0;
  for(const o of R.objs){if(o.gone)continue;const dz=o.z-R.z;
    if(o.k==='exp'){if(!o.seen&&R.z>o.z-1){o.seen=1;if(Math.abs(R.x-o.lane*LANE)<LANE*1.5&&R.y<ROOF){R.exp++;R.ev.push(['whoosh',o])}}continue}
    if(dz>14||dz<-3)continue;if(o.k==='coin'){const dx=Math.abs(R.x-o.lane*LANE)*1;if(o.pull){o.pull+=dt;if(o.pull>.22){o.gone=1;take(R,o)}}else if(dx<1.05&&Math.abs(dz)<.9&&Math.abs(o.y-R.y-.9)<1.35){o.gone=1;take(R,o)}else if(mag&&dz<mag&&dz>-1&&Math.abs(o.y-R.y-.9)<4)o.pull=.01;continue}
    if((o.k==='pw'||o.k==='item'||o.k==='parcel')&&Math.abs(dz)<1&&Math.abs(R.x-o.lane*LANE)<1.2&&Math.abs(o.y-R.y-.9)<1.6){o.gone=1;if(o.k==='pw')power(R,o.p);else if(o.k==='item'){R.got.push(o.p);R.ev.push(['item',o.p])}else{const n=[25,40,60,100][Math.floor(R.own()*4)];R.coins+=n;R.ev.push(['parcel',n])}continue}
    if(solid(o.k)&&!o.near&&dz<0&&dz>-2&&Math.abs(R.x-o.lane*LANE)<LANE*1.25&&R.y<ROOF-1&&R.sideT&&R.t-R.sideT<.38&&R.sideL===o.lane){o.near=1;R.close++;R.score+=25*R.mult;R.ev.push(['close'])}}
  if(R.z>(R.tidy||0)){R.tidy=R.z+6;R.objs=R.objs.filter(o=>backOf(o,R.z)>R.z-14&&!(o.gone&&!o.blast))}while(R.next<R.z+230)gen(R)}
function take(R,o){R.coins++;if(R.board<=0&&R.charge<1){R.charge=Math.min(1,R.charge+1/(70-6*(R.gear.board||0)));if(R.charge>=1)R.ev.push(['ready'])}R.ev.push(['coin',o])}
function power(R,k){R.pows++;const t=gearT(R,k);if(k==='rocket'){R.fly=t;R.roll=0;R.buf=null;R.board=0;/* a trail of coins up there, wandering from lane to lane */let l=R.lane,z=R.z+16;const v=speedAt(R.d,R.z)*1.45,e=R.z+v*t-6;while(z<e){for(let i=0;i<7&&z<e;i++,z+=2.6)coin(R,l,z,9.1);l=l===0?(R.own()<.5?-1:1):0;z+=3}}else R.pw[k]=t;R.ev.push(['power',k])}
function swipe(R,a){const r=press(R,a);if(r==='jump')R.jumps++;if(r==='roll')R.rolls++;if(r==='side'){R.sideT=R.t;R.sideL=R.from}if(r)R.ev.push([r]);return r}
/* look ahead: the next things to do to stay in one piece, as [[seconds from now, swipe], ...], or null if there is no way. Used by the hints and the tests */
function plan(R,secs=2.4,ease=.09){if(R.fly>0)return[];const r=lookFor(R,secs,ease*R.v);return r||(ease?lookFor(R,secs,0):null)}
function lookFor(R,secs,m){const S=.13,D=Math.ceil(secs/S),v0=speedAt(R.d,R.z),L=nearOf(R,v0*(secs+.4)*(1+EXP)+20);let left=2600;const seen=new Set();
  const body=o=>({z:o.z,x:o.x,y:o.y,vy:o.vy,v:o.v,lane:o.lane,from:o.from,roll:o.roll,ground:o.ground,slip:o.slip,safe:o.safe,fly:0,buf:o.buf,bufT:o.bufT,pw:o.pw,perk:o.perk,board:o.board,m});
  const go=(p,d,last)=>{if(d>=D)return[];if(--left<0)return null;const key=d+'/'+last+'/'+p.lane+'/'+Math.round(p.x*4)+'/'+Math.round(p.y*5)+'/'+Math.round(p.vy/2)+'/'+(p.roll>0?Math.ceil(p.roll*5):0);if(seen.has(key))return null;seen.add(key);
    const c=p.lane===0?0:p.lane<0?1:-1,acts=['',...(c>0?'RLUD':'LRUD')];for(const a of acts){if(a&&last>0)continue;if(a==='L'&&p.lane<0||a==='R'&&p.lane>0)continue;if(a==='U'&&p.y>p.ground+.06)continue;const q=body(p);if(a)press(q,a);let bad=null;for(let i=0;i<4&&!bad;i++){q.v=speedAt(R.d,q.z);bad=move(q,L,S/4);if(bad&&q.safe>0)bad=null}
      if(bad)continue;const r=go(q,d+1,a?1:0);if(r)return a?[[d*S,a],...r]:r}return null};
  return go(body(R),0,0)}
