/* Sky Waddle: the rules. No page code here, so node src/skywaddle/season.js can play whole careers.
   Units are metres and seconds. x runs from the top of the ramp, y is height above the sea. */
const G0=9.8,SHELF=14;/* the ice shelf the ramp stands on */
/* bars: bought a notch at a time. slots: named gear, buy any you can afford */
const BARS={hill:{n:'Ramp height',d:'Start higher, leave faster.',c:[30,70,140,260,450,750,1200,1900],v:[26,36,47,60,75,92,111,132,156]},
  kick:{n:'Ramp kick',d:'A steeper lip throws you up, not just out.',c:[40,110,240,460,850,1500],v:[.24,.32,.39,.46,.52,.58,.64]},
  fuel:{n:'Fuel tank',d:'How long an engine can burn.',c:[70,160,330,600,1050,1700],v:[1.6,2.4,3.4,4.8,6.6,9,12]}};
const GEAR={
  sled:[{n:'Bare belly',d:'Free, cold and slow.',c:0,go:.72},{n:'Tea Tray',d:'Borrowed from the café. They know.',c:40,go:.79},{n:'Old Door',d:'Still has the letterbox.',c:180,go:.85},{n:'Proper Sled',d:'Red, so it must be fast.',c:560,go:.9},{n:'Bobsleigh',d:'Built for four. You are one.',c:1400,go:.95},{n:'Rocket Bath',d:'Taps still work.',c:3000,go:1}],
  wing:[{n:'Flippers',d:'You flap. Nothing happens.',c:0,l:0,w:.35},{n:'Umbrella',d:'Slower down is a kind of flying.',c:70,l:1,w:1.1},{n:'Kite',d:'Somebody is missing this.',c:260,l:1.35,w:1.05},{n:'Bed Sheet',d:'Freshly ironed, nearly aerodynamic.',c:700,l:2,w:1.05},{n:'Hang Glider',d:'Finally, something designed to fly.',c:1700,l:2.8,w:.95},{n:'Aeroplane Wings',d:'Do not ask where the plane is.',c:3600,l:3.8,w:.9}],
  jet:[{n:'No engine',d:'Just hope.',c:0,t:0},{n:'Fizzy Pop',d:'Shake well before flight.',c:140,t:9},{n:'Desk Fan',d:'Very long extension lead.',c:420,t:13},{n:'Big Firework',d:'Stand well back. Oh, you can\'t.',c:1050,t:19},{n:'Twin Jets',d:'Both of them point the same way. Mostly.',c:2300,t:26},{n:'Moon Rocket',d:'One careful owner.',c:4400,t:35}],
  hat:[{n:'Woolly hat',d:'Warm, but not dangerous.',c:0,m:1},{n:'Saucepan',d:'Hits a bit harder.',c:90,m:1.7},{n:'Bowling Ball',d:'Strike.',c:380,m:2.8},{n:'Traffic Cone',d:'Pointy end first.',c:1000,m:4.4},{n:'Anvil',d:'Lands before you do.',c:2300,m:6.8}]};
const SLOT={sled:'Sled',wing:'Wings',jet:'Engine',hat:'Headgear'};
/* the things in the way: you break them with speed and a hard hat, a bit more each day */
const BIG=[{id:'sid',n:'Sid the Snowman',at:.1,hp:55,tall:26,pay:150},{id:'hut',n:'The Fish Hut',at:.28,hp:260,tall:34,pay:500},{id:'ship',n:'The Stuck Ship',at:.56,hp:950,tall:62,pay:1500},{id:'wall',n:'The Great Ice Wall',at:1,hp:2200,tall:1e9,pay:4000}];
const LV={easy:{goal:2000,coin:1.5,hp:.7},normal:{goal:3000,coin:1,hp:1},hard:{goal:4000,coin:.9,hp:1.25}};
/* Morris's stall: paid for with fish, which come from medals */
const STALL=[{id:'magnet',n:'Fridge Magnet',c:3,d:'Coins drift towards you.',say:'Took it off a fridge. The fridge was still in use.'},
  {id:'boots',n:'Spring Boots',c:4,d:'Your first splash bounces you back up.',say:'One owner, a kangaroo. Very upset to see them go.'},
  {id:'radio',n:'Weather Radio',c:3,d:'Grumpy clouds only half as grumpy.',say:'It only gets one station. It is mostly complaining.'},
  {id:'can',n:'Spare Can',c:5,d:'An extra two seconds of fuel.',say:'Do not sniff it. I sniffed it. I saw my nan.'},
  {id:'purse',n:'Lucky Purse',c:6,d:'15% more money from every flight.',say:'Found it on the ice. Finders keepers. Losers pay double.'},
  {id:'gull',n:'Gull Insurance',c:2,d:'Gulls get out of your way.',say:'Nice wings you have there. Shame if a gull happened to them.'},
  {id:'party',n:'Party Hat',c:1,d:'Just for looks.',say:'It is always someone\'s birthday. Probably.',hat:1},
  {id:'prop',n:'Propeller Cap',c:2,d:'Just for looks. Spins.',say:'Does it help you fly? Legally, I have to say no.',hat:1},
  {id:'crown',n:'Paper Crown',c:4,d:'Just for looks.',say:'Real gold. Real gold-coloured paper.',hat:1}];
const MEDALS=[['d1','First Splash','Fly 100 m',f=>f.d>=100],['d2','Long Way Home','Fly 500 m',f=>f.d>=500],['d3','Over the Horizon','Fly 1,500 m',f=>f.d>=1500],['d4','Frequent Flyer','Fly 3,000 m',f=>f.d>=3000],
  ['h1','Look, No Ground','Reach 100 m high',f=>f.h>=100],['h2','Head in the Clouds','Reach 300 m high',f=>f.h>=300],['h3','Nosebleed','Reach 800 m high',f=>f.h>=800],['h4','Nearly Space','Reach 1,500 m high',f=>f.h>=1500],
  ['s1','Bit Windy','Go 150 km/h',f=>f.s>=150],['s2','Speeding Ticket','Go 300 km/h',f=>f.s>=300],['s3','Beak Melter','Go 600 km/h',f=>f.s>=600],
  ['t1','Hang Time','Stay up 20 seconds',f=>f.t>=20],['t2','Bring a Book','Stay up 60 seconds',f=>f.t>=60],
  ['k','Stone Skimmer','Skip off the water 3 times in a flight',f=>f.skips>=3],['c','Cloud Nine','Bounce off 4 happy clouds in a flight',f=>f.happy>=4],['g','Sorry, Gull','Bump into a gull',f=>f.gulls>=1],['n','No Engine Needed','Fly 800 m without boosting',f=>f.d>=800&&!f.burnt],
  ['b1','Snow Problem','Smash Sid the Snowman',(f,P)=>P.big.sid<=0],['b2','Gone Fishing','Smash the Fish Hut',(f,P)=>P.big.hut<=0],['b3','Man Overboard','Smash the Stuck Ship',(f,P)=>P.big.ship<=0],['b4','Wall? What Wall?','Smash the Great Ice Wall',(f,P)=>P.big.wall<=0]];
const FISH=id=>/[34]$/.test(id)?3:/2$/.test(id)?2:1;
function newSave(d){const big={};for(const b of BIG)big[b.id]=Math.round(b.hp*LV[d].hp);return{v:2,cash:0,day:1,fish:0,lv:{hill:0,kick:0,fuel:0},own:{sled:0,wing:0,jet:0,hat:0},had:{sled:[0],wing:[0],jet:[0],hat:[0]},stall:{},wear:'',med:{},big,best:{d:0,h:0,s:0},won:false}}
/* old saves: keep the day, the money and the bests, and swap stars for gear */
function bring(o,d){if(!o||o.v===2)return o;const P=newSave(d),l=o.lv||{},g=(k,n)=>{n=Math.min(GEAR[k].length-1,n||0);P.own[k]=n;P.had[k]=[...Array(n+1).keys()]};P.cash=o.cash||0;P.day=o.day||1;Object.assign(P.best,o.best);P.won=!!o.won;P.lv.hill=Math.min(8,Math.round((l.ramp||0)*1.6));P.lv.kick=Math.min(6,l.ramp||0);P.lv.fuel=l.fuel||0;g('sled',l.sled);g('wing',l.glider);g('jet',l.rocket);if(P.won)for(const k in P.big)P.big[k]=0;return P}
const bar=(P,k)=>BARS[k].v[P.lv[k]],gear=(P,k)=>GEAR[k][P.own[k]],tank=P=>gear(P,'jet').t?bar(P,'fuel')+(P.stall.can?2:0):0;
const ramp=P=>{const h=bar(P,'hill');return{h,L:h*1.55+10}};
/* the slide: steep at the top, flat at the bottom, then a lip as steep as the kick */
function rampY(P,x){const{h,L}=ramp(P),lip=L*.8,k=Math.tan(bar(P,'kick'));if(x<=lip)return SHELF+h*Math.pow(Math.max(0,1-x/lip),1.9);const u=(Math.min(x,L)-lip)/(L-lip);return SHELF+k*(L-lip)*u*u*.5}
const slope=(P,x)=>Math.atan2(rampY(P,x+.4)-rampY(P,x-.4),.8);
function rng(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const bigX=(d,b)=>LV[d].goal*b.at;
/* a new flight. Everything in the sky is laid out from one seed */
function newFlight(P,d,seed){const r=rng(seed),{L}=ramp(P),f={P,diff:d,L,x:.5,y:0,vx:1.5,vy:0,th:0,phase:'ramp',t:0,air:0,fuel:tank(P),maxH:0,maxS:0,skips:0,happy:0,gulls:0,coins:0,hits:[],sky:[],ev:[],burnt:false,on:false,sprung:!P.stall.boots,done:false};f.y=rampY(P,f.x);
  const far=Math.max(LV[d].goal*1.6,P.best.d+2500);
  for(let x=70;x<far;x+=34+r()*52){const q=r(),y=20+r()*r()*420+Math.min(200,x*.05),near=BIG.some(b=>Math.abs(bigX(d,b)-x)<50);if(near)continue;const o={x:L+x,y,s:r()};
    if(q<.4)o.k='coin';else if(q<.6){o.k='happy';o.y=16+r()*r()*240}else if(q<.73){o.k='grump';o.y=40+r()*300}else if(q<.85){o.k='gull';o.y=25+r()*200}else if(q<.92)o.k='balloon';else o.k='can';
    if(o.k==='coin'){const n=3+Math.floor(r()*4),up=(r()-.5)*.8;for(let i=0;i<n;i++)f.sky.push({k:'coin',x:o.x+i*7,y:Math.max(9,o.y+i*7*up),s:r(),v:2+Math.floor(x/260)})}else f.sky.push(o)}
  f.sky.sort((a,b)=>a.x-b.x);f.i0=0;return f}
const say=(f,k,o)=>f.ev.push([k,o]);
function step(f,inp,dt){if(f.done)return;const P=f.P;f.t+=dt;
  if(f.phase==='ramp'){const a=slope(P,f.x),go=gear(P,'sled').go;let v=Math.hypot(f.vx,f.vy);v+=(-G0*Math.sin(a)-(1-go)*4.2*Math.cos(a)-v*v*(1-go)*.004)*dt;v=Math.max(3,v);f.x+=v*Math.cos(a)*dt;f.y=rampY(P,f.x);f.th=a;f.vx=v*Math.cos(a);f.vy=v*Math.sin(a);f.maxS=Math.max(f.maxS,v);
    if(f.x>=f.L){const k=bar(P,'kick'),w=v*(.86+.14*go);f.phase='air';f.vx=w*Math.cos(k);f.vy=w*Math.sin(k);f.th=k;say(f,'jump')}return}
  if(f.phase==='air')air(f,inp,dt);
  else{/* bobbing to a stop */f.vx*=Math.pow(.16,dt);f.x+=f.vx*dt;f.y=0;f.th*=Math.pow(.05,dt);f.stop=(f.stop||0)+dt;if(f.vx<2.5&&f.stop>.7){f.done=true}}}
function air(f,inp,dt){const P=f.P,W=gear(P,'wing'),J=gear(P,'jet');f.air+=dt;
  let v=Math.hypot(f.vx,f.vy)||.1;const va=Math.atan2(f.vy,f.vx),turn=(inp.up?1:0)-(inp.dn?1:0),grip=W.l?1:.45;
  f.th+=turn*1.9*dt;let al=f.th-va;al=Math.atan2(Math.sin(al),Math.cos(al));al=Math.max(-.6,Math.min(.6,al));if(!turn)al*=Math.pow(.32,dt);f.th=va+al;
  const thin=Math.exp(-f.y/2600),q=v*v*thin,stall=Math.abs(al)>.42?.45:1;
  const lift=Math.max(-16,Math.min(24,q*W.l*.009*Math.sin(2*(al+(W.l?.05:0)))*stall*grip)),drag=q*(.0014*W.w+.004*al*al*(1+W.l*.55)),slow=W.l?Math.max(0,-f.vy)*.05*W.l:0;
  let ax=-drag*f.vx/v-lift*f.vy/v,ay=-G0-drag*f.vy/v+lift*f.vx/v+Math.min(6,slow);
  f.on=!!(inp.boost&&f.fuel>0);if(f.on){ax+=Math.cos(f.th)*J.t;ay+=Math.sin(f.th)*J.t;f.fuel=Math.max(0,f.fuel-dt);f.burnt=true;if(!f.fuel)say(f,'dry')}
  /* the weather */
  while(f.i0<f.sky.length&&f.sky[f.i0].x<f.x-60)f.i0++;
  for(let i=f.i0;i<f.sky.length;i++){const o=f.sky[i],dx=o.x-f.x,dy=o.y-f.y;if(dx>90)break;if(o.got)continue;
    if(o.k==='coin'){const R=P.stall.magnet?26:0;if(R&&Math.hypot(dx,dy)<R){o.x-=dx*Math.min(1,dt*9);o.y-=dy*Math.min(1,dt*9)}if(Math.abs(dx)<6.5&&Math.abs(dy)<7.5){o.got=1;f.coins+=o.v;say(f,'coin',o)}}
    else if(o.k==='happy'){if(Math.abs(dx)<13&&Math.abs(dy)<9&&!o.hit){o.hit=f.t;f.happy++;f.vy=Math.max(f.vy*.3,0)+15;f.vx*=1.04;f.vx+=3;f.th=Math.atan2(f.vy,f.vx);say(f,'happy',o)}}
    else if(o.k==='grump'){if(dx>4&&dx<58&&Math.abs(dy)<22){const k=P.stall.radio?.5:1;o.blow=f.t;ax-=9*k;ay+=(dy>0?-5:5)*k;if(!o.told){o.told=1;say(f,'grump',o)}}}
    else if(o.k==='gull'){if(P.stall.gull&&Math.abs(dx)<40&&Math.abs(dy)<30)o.y+=(dy>=0?1:-1)*60*dt;else if(Math.abs(dx)<7&&Math.abs(dy)<7){o.got=2;o.hit=f.t;f.gulls++;f.vx*=.88;f.vy*=.88;say(f,'gull',o)}}
    else if(o.k==='balloon'){if(Math.abs(dx)<9&&Math.abs(dy)<12){o.got=1;const n=15+Math.floor((f.x-f.L)/45);f.coins+=n;say(f,'balloon',{x:o.x,y:o.y,n})}}
    else if(o.k==='can'&&Math.abs(dx)<8&&Math.abs(dy)<8){o.got=1;if(J.t){f.fuel=Math.min(tank(P),f.fuel+tank(P)*.35)}else f.coins+=8;say(f,'can',o)}}
  f.vx+=ax*dt;f.vy+=ay*dt;const px=f.x;f.x+=f.vx*dt;f.y+=f.vy*dt;v=Math.hypot(f.vx,f.vy);f.maxS=Math.max(f.maxS,v);f.maxH=Math.max(f.maxH,f.y);
  /* something big in the way */
  for(const b of BIG){const X=f.L+bigX(f.diff,b);if(P.big[b.id]<=0||px>X||f.x<X-6||f.y>b.tall)continue;const n=Math.round(12+v*gear(P,'hat').m*1.15),left=P.big[b.id];P.big[b.id]=Math.max(0,left-n);const down=P.big[b.id]<=0;f.hits.push({id:b.id,n:Math.min(n,left),down});say(f,down?'smash':'thud',{b,n,x:X,y:f.y});if(down){f.vx*=.8;f.vy=Math.max(f.vy,4);if(b.id==='wall'){P.won=true;f.won=true}}else{f.x=X-6.5;f.vx=-Math.min(14,v*.22);f.vy=7;f.th=.6}break}
  if(f.y<=0){const steep=Math.abs(f.vy)/Math.max(1,Math.abs(f.vx));f.y=0;
    if(!f.sprung){f.sprung=true;f.y=.1;f.vy=Math.max(17,Math.abs(f.vy)*.8);f.vx=Math.max(6,f.vx);f.th=Math.atan2(f.vy,f.vx);say(f,'spring')}
    else if(steep<.4&&f.vx>13){f.y=.05;f.vy=Math.abs(f.vy)*.5+1.5;f.vx*=.8;f.skips++;f.th=Math.max(0,Math.min(.2,f.th));say(f,'skip')}
    else{f.phase='sea';f.vx=Math.max(0,f.vx)*.5;f.vy=0;say(f,'splash',{v})}}}
/* the end of a flight: what it paid, and any medals */
function pay(f){const P=f.P,k=LV[f.diff].coin*(P.stall.purse?1.15:1),d=Math.max(0,Math.round(f.x-f.L)),h=Math.round(f.maxH),s=Math.round(f.maxS*3.6),row=[];const add=(n,v,c)=>{c=Math.round(c*k);if(c>0)row.push([n,v,c])};
  add('For being brave','',35);add('Distance',d.toLocaleString('en-GB')+' m',d*1.05);add('Height',h.toLocaleString('en-GB')+' m',h*.8);add('Time in the air',Math.round(f.air)+' s',f.air*3);if(f.coins)add('Picked up','',f.coins);
  for(const q of f.hits){const b=BIG.find(b=>b.id===q.id);add(q.down?b.n+' smashed!':'Hit '+b.n,q.n+' damage',q.n*1+(q.down?b.pay:0))}
  const tot=row.reduce((a,r)=>a+r[2],0),best=d>P.best.d;P.cash+=tot;P.day++;P.best.d=Math.max(P.best.d,d);P.best.h=Math.max(P.best.h,h);P.best.s=Math.max(P.best.s,s);
  const st={d,h,s,t:f.air,skips:f.skips,happy:f.happy,gulls:f.gulls,burnt:f.burnt},med=[];for(const m of MEDALS)if(!P.med[m[0]]&&m[3](st,P)){P.med[m[0]]=P.day-1;const n=FISH(m[0]);P.fish+=n;med.push([m[1],m[2],n])}
  return{row,tot,best,med,d,h,s}}
const nextBig=P=>BIG.find(b=>P.big[b.id]>0)||null;
/* what to buy next: the most use for the money you have. Used by the hints and by the test player */
function advice(P,d){const nb=nextBig(P),reach=nb&&P.best.d>=bigX(d,nb)*.9,W={hill:1,kick:.8,fuel:P.own.jet?.8:0,sled:.9,wing:P.own.wing?1.3:3,jet:P.own.jet?1.2:1.8,hat:reach?2.2:.1},L=[];
  for(const k in BARS){const c=BARS[k].c[P.lv[k]];if(c)L.push({k,c,w:W[k]})}for(const k in GEAR){let i=GEAR[k].length-1;while(i>P.own[k]&&GEAR[k][i].c>P.cash)i--;const j=i>P.own[k]?i:P.own[k]+1;if(GEAR[k][j])L.push({k,i:j,c:GEAR[k][j].c,w:W[k]*(1+.35*(j-P.own[k]-1))})}
  const can=L.filter(o=>o.c<=P.cash&&o.w>0);can.sort((a,b)=>b.w/Math.pow(b.c,.55)-a.w/Math.pow(a.c,.55));return can[0]||null}
function buy(P,o){if(!o||o.c>P.cash)return false;P.cash-=o.c;if(BARS[o.k])P.lv[o.k]++;else{P.own[o.k]=o.i;P.had[o.k].push(o.i)}return true}
