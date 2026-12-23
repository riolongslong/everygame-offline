/* ---------- the football world ----------
   G.table is your division. G.pyr holds the other three of your country, G.abroad the top division of every other country.
   All of them play every week (simRound), so tables, scorers and cups are real. Clubs are found by name (clubBy), which is unique. */
const blank=t=>Object.assign(t,{p:0,w:0,dr:0,l:0,gf:0,ga:0,pts:0});
const topStr=s=>Math.round((76+(s-79)*.62)*10)/10;
const topDiv=lg=>CLUBS[lg].split('\n').map(r=>{const [name,code,kit,sec,pat,s]=r.split('|');return blank({name,code,kit,sec,pat,str:topStr(+s),sq:mkSquad(lg,code,topStr(+s))})});
const PATS=['plain','plain','plain','stripes','hoops','sleeves','halves','sash'];
function lowDiv(lg,d,used){const out=[],codes=new Set();let guard=0;while(out.length<12&&guard++<900){const c=club(lg);if(used.has(c.name))continue;if(codes.has(c.code)){const n=c.name.normalize('NFD').replace(/[^A-Za-z]/g,'').toUpperCase(),alt=[n.slice(0,3)+n.slice(-1),n[0]+n.slice(-3),n.slice(0,2)+n.slice(-2),n.slice(0,4),n.slice(1,5)].find(x=>!codes.has(x));if(!alt)continue;c.code=alt}used.add(c.name);codes.add(c.code);const kit=pick(KITS),str=DLVL[d]+rnd(-6,6);out.push(blank({...c,kit,sec:pick(['#ffffff','#ffffff','#151515','#f5c400'].filter(k=>k!==kit&&!(lightK(kit)&&k!=='#151515')||k==='#151515'&&kit!=='#111111')),pat:pick(PATS),str,sq:mkSquad(lg,'',str)}))}return out}
/* a new country: its four divisions, every other country's top one */
function buildWorld(lg,keepAbroad){const used=new Set();CLUBS[lg].split('\n').forEach(r=>used.add(r.split('|')[0]));G.pyr={};for(let d=0;d<4;d++)G.pyr[d]=d?lowDiv(lg,d,used):keepAbroad&&keepAbroad[lg]||topDiv(lg);const ab={};for(const k in CLUBS)if(k!==lg)ab[k]=keepAbroad&&keepAbroad[k]||topDiv(k);G.abroad=ab}
const allHome=()=>[0,1,2,3].flatMap(d=>d===G.div?G.table:G.pyr[d]||[]);
const divTable=d=>d===G.div?G.table:G.pyr[d];
function clubBy(n){return allHome().find(t=>t.name===n)||Object.values(G.abroad).flat().find(t=>t.name===n)}
const clubLg=n=>{for(const k in G.abroad)if(G.abroad[k].some(t=>t.name===n))return k;return G.lg};
const divOf=n=>[0,1,2,3].find(d=>divTable(d).some(t=>t.name===n));
/* who scores: strikers most, and the better the likelier */
const SW={FW:5,MF:2.4,DF:.7,GK:0},AW={FW:2.2,MF:4,DF:1.2,GK:.1};
function wpick(sq,W,not){let t=0;const w=sq.map(q=>{const v=q===not?0:W[q[1]]*Math.pow(q[2]/70,3);t+=v;return v});let r=Math.random()*t;for(let i=0;i<sq.length;i++){r-=w[i];if(r<0)return sq[i]}return sq[0]}
/* one game's marks for one side. sc: the scorers already known (your own match), else they are drawn */
function creditSide(t,gf,ga,wk,sc,extra){if(!t.sq)return;const gs=new Map(),as=new Map();if(sc)sc.forEach(q=>gs.set(q,(gs.get(q)||0)+1));else for(let i=0;i<gf;i++)if(Math.random()<.78){const q=wpick(t.sq,SW);gs.set(q,(gs.get(q)||0)+1);if(Math.random()<.6){const a=wpick(t.sq,AW,q);as.set(a,(as.get(a)||0)+1)}}
  t.sq.forEach(q=>{const g=gs.get(q)||0,a=as.get(q)||0,r=clamp(6.35+(q[2]-t.str)*.02+g*1.05+a*.6+(gf>ga?.3:gf<ga?-.3:0)+((q[1]==='GK'||q[1]==='DF')?(ga===0?.8:-.18*ga):0)+rnd(-.6,.6),3.5,10);q[4]+=g;q[5]+=a;q[6]++;q[7]=Math.round((q[7]+r)*10)/10;if(wk)wk.push({n:q[0],c:t.code,k:t.kit,f:q[3],p:q[1],r:+r.toFixed(1),g,a})})}
function addRes(h,a,gh,ga){h.p++;a.p++;h.gf+=gh;h.ga+=ga;a.gf+=ga;a.ga+=gh;if(gh>ga){h.w++;h.pts+=3;a.l++}else if(gh<ga){a.w++;a.pts+=3;h.l++}else{h.dr++;a.dr++;h.pts++;a.pts++}}
function simRound(T,wk,quiet){const pr=G.fx[G.week],rs=[];if(!pr)return rs;pr.forEach(([i,j])=>{const h=T[i],a=T[j];if(!h||!a)return;const gh=pois(1.45+(h.str-a.str)/18),ga=pois(1.15+(a.str-h.str)/18);addRes(h,a,gh,ga);creditSide(h,gh,ga,wk);creditSide(a,ga,gh,wk);rs.push([h.name,a.name,gh,ga])});return rs}
/* the rest of the football that week */
function worldWeek(){for(const d in G.pyr)if(+d!==G.div)simRound(G.pyr[d]);for(const k in G.abroad)simRound(G.abroad[k])}
function teamOfWeek(wk){const need={GK:1,DF:4,MF:3,FW:3},xi=[];for(const p in need)xi.push(...wk.filter(x=>x.p===p).sort((a,b)=>b.r-a.r).slice(0,need[p]));G.totw={w:G.week,xi}}
/* tables of scorers and so on, you included when it is your division. by: g goals, a assists, r rating */
function leaders(T,by,mineToo){const L0=T.flatMap(t=>(t.sq||[]).map(q=>({n:q[0],f:q[3],c:t.code,k:t.kit,t:t.name,g:q[4],a:q[5],m:q[6],r:q[6]?q[7]/q[6]:0})));if(mineToo){const t=G.table[myIdx()];L0.push({n:G.name,f:'me',c:t.code,k:t.kit,t:t.name,g:G.stat.goals-(G.base?G.base.goals:0),a:G.stat.assists-(G.base?G.base.assists:0),m:G.stat.apps-(G.base?G.base.apps:0),r:(R0=>R0.length?R0.reduce((x,y)=>x+y,0)/R0.length:0)(G.stat.ratings.slice(G.base?G.base.rn:0)),me:1})}const min=by==='r'?Math.max(1,Math.floor(G.week*.5)):0;return L0.filter(x=>x.m>=min&&(by==='r'?x.m:x[by])).sort((x,y)=>y[by]-x[by]||x.m-y.m)}
/* ---------- cups ----------
   c.br: one list per round of ties [home, away, goals, goals, winner on penalties]; c.round is the round you are in while c.alive */
const CUPK=['cont','shd','lcup','cup'];
/* the continental cups are played between neighbours: Europe on one side, the Americas and Saudi Arabia on the other */
const WEST=['USA','Brazil','Argentina','Saudi Arabia'],sameSide=lg=>WEST.includes(lg)===WEST.includes(G.lg);
const tie0=(a,b)=>[a,b,null,null,null];
const tieWin=t=>t[2]==null?null:t[2]>t[3]?t[0]:t[3]>t[2]?t[1]:t[4];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const drawTies=names=>{const n=shuffle([...names]),o=[];for(let i=0;i<n.length;i+=2)o.push(tie0(n[i],n[i+1]));return o};
const natSide=n=>({name:n,code:n.replace(/[^A-Za-z]/g,'').slice(0,3).toUpperCase(),kit:KITS[hash(n)%KITS.length],str:62+hash(n+'s')%24});
const cupSide=(k,n)=>k==='tour'?natSide(n):clubBy(n)||{name:n,code:n.slice(0,3).toUpperCase(),kit:'#888888',str:60};
function newCup(k,from){const me=G.table[myIdx()].name,C=COMP[k],size=2**(C.rounds.length-from);let pool;
  if(k==='cont'||k==='shd'){const lo=k==='shd'?3:0,ab=Object.keys(G.abroad).filter(sameSide).flatMap(l=>[...G.abroad[l]].sort((a,b)=>b.str-a.str).slice(lo,lo+(WEST.includes(G.lg)?4:3))).sort((a,b)=>b.str-a.str+rnd(-2,2)),hm=(G.div===0?G.table:G.pyr[0]).filter(t=>!t.mine).sort((a,b)=>b.str-a.str).slice(lo,lo+3);pool=[...hm,...ab].map(t=>t.name)}
  else if(k==='lcup')pool=shuffle([...G.table].filter(t=>!t.mine).map(t=>t.name)).concat(shuffle(allHome().filter(t=>!t.mine&&!G.table.includes(t)).map(t=>t.name)));
  else pool=allHome().filter(t=>!t.mine).sort((a,b)=>b.str-a.str+rnd(-14,14)).map(t=>t.name);
  return{alive:1,round:from,br:[...Array(from).fill([]),drawTies([me,...pool.slice(0,size-1)])]}}
function playTie(k,t){if(t[2]!=null)return;const a=cupSide(k,t[0]),b=cupSide(k,t[1]);t[2]=pois(1.35+(a.str-b.str)/18);t[3]=pois(1.15+(b.str-a.str)/18);if(t[2]===t[3])t[4]=Math.random()<.5+(a.str-b.str)/120?t[0]:t[1]}
/* finish the round in hand and draw the next one */
function cupNext(k){const c=G[k];if(!c||!c.br||c.win)return;const R0=c.br[c.br.length-1];R0.forEach(t=>playTie(k,t));const w=R0.map(tieWin);if(w.length===1){c.win=w[0];if(k!=='tour'&&clubBy(w[0])&&!clubBy(w[0]).mine)news(`${w[0]} win the ${COMP[k].n}`,`${w[0]} beat ${R0[0].slice(0,2).find(x=>x!==w[0])} in the final of the ${COMP[k].n}.`)}else c.br.push(drawTies(w))}
/* cup ties played without you */
function cupsWeek(){for(const k of CUPK){const c=G[k];if(c&&c.br&&!c.win&&COMP[k].weeks[c.br.length-1]===G.week)cupNext(k)}}
const myTie=(k,c)=>{const me=k==='tour'?G.nat:G.table[myIdx()].name;return c.br&&c.br[c.round]&&c.br[c.round].find(t=>t[0]===me||t[1]===me)};
function pendingTie(){if(G.tour&&G.tour.alive&&G.week>=G.fx.length){const c=G.tour,t=myTie('tour',c);if(t){const o=t[0]===G.nat?t[1]:t[0];c.opp={...natSide(o),home:t[0]===o};return{k:'tour',C:COMP.tour,c}}}
  if(G.callup||G.tieDone===G.week)return null;for(const k of CUPK){const c=G[k];if(!c||!c.alive)continue;const C=COMP[k];if(C.weeks[c.round]!==G.week)continue;const t=myTie(k,c);if(!t||t[2]!=null)continue;const me=G.table[myIdx()].name,on=t[0]===me?t[1]:t[0],o=clubBy(on);if(!o)continue;c.opp={...o,home:t[0]===on,div:divOf(on),lg:clubLg(on)};return{k,C,c}}return null}
/* records a cup result; returns the line for the report */
function tieResult(k,us,them,played){const c=G[k],C=COMP[k],o=c.opp,rn=C.rounds[c.round],nat=k==='tour',me=nat?natTeam():G.table[myIdx()];if(!nat)G.tieDone=G.week;let win=us>them,pens='';
  if(us===them){let a=0,b=0;const p=clamp(.74+(me.str-o.str)/200,.6,.88),q=clamp(.74+(o.str-me.str)/200,.6,.88);for(let i=0;i<5||a===b;i++){a+=Math.random()<p?1:0;b+=Math.random()<q?1:0;if(i>=12){if(a===b)a++;break}}win=a>b;pens=` (${a}–${b} on penalties)`}
  const t=myTie(k,c);if(t){const h=t[0]===me.name;t[2]=h?us:them;t[3]=h?them:us;if(us===them)t[4]=win?me.name:o.name}
  if(!win){c.alive=0;c.opp=null}cupNext(k);if(nat)while(!c.win&&!c.alive)cupNext(k);
  const res=`${me.name} ${us}–${them} ${o.name}${pens}`;G.crec=G.crec||{};
  if(win){c.round++;c.opp=null;if(c.round>=C.rounds.length){c.alive=0;G.career.trophies.push(`${C.n} ${G.season}`);R('fans',nat?25:15);R('boss',nat?4:10);G.money+=G.wage*({cont:8,shd:5,cup:3,lcup:2,tour:6})[k];news(`${C.n} winners!`,nat?`${res}. ${G.name} is a national hero after ${G.nat} win the ${C.n}!`:`${res}. ${G.name} and ${me.name} lift the ${C.n}!`);if(nat)G.energy=100;return `🏆 ${C.n} winners!`}
    const nx=myTie(k,c),on=nx&&(nx[0]===me.name?nx[1]:nx[0]);news(`${me.name} through`,`${res}. Into the ${C.rounds[c.round].toLowerCase()} of the ${C.n}${on?`, where ${on} are waiting`:''}.`);return `Through to the ${C.rounds[c.round].toLowerCase()}${on?` v ${on}`:''}${pens}`}
  news(`${C.n} exit`,`${res}. ${me.name} are out of the ${C.n} in the ${rn.toLowerCase()}.${nat?` ${c.win} went on to win it.`:''}`);return `Out of the ${C.n}${pens}`}
/* the summer tournament, every second season, if your country wants you */
function summerCall(){if(G.tour||G.season%2||star()<3)return;if(!(star()>=5||avg()>=6.7))return;const T=[...ALLNATS].filter(n=>n!==G.nat).sort((a,b)=>natSide(b).str-natSide(a).str+rnd(-9,9)).slice(0,7);G.tour={alive:1,round:0,br:[drawTies([G.nat,...T])]};G.energy=Math.max(G.energy,85);news(`${surname()} off to the ${COMP.tour.n}`,`${G.name} is in the ${G.nat} squad for this summer's ${COMP.tour.n}: eight nations, three games to glory.`);save()}
/* ---------- growing older, and the transfer market ----------
   Players improve until about 24, hold, then fade from 30 and retire in their mid-thirties, when a youngster takes the place. The spoof stars stay 33. */
function older(q,t){const star_=String(q[3])[0]==='s';q[8]=(q[8]||25)+(star_&&q[8]>=33?0:1);const a=q[8],d=a<23?rnd(0,3):a<30?rnd(-1.5,1.5):star_?rnd(-1,1):-rnd(0,2.6);q[2]=Math.round(clamp(q[2]+d+(t.str-q[2])*.06,35,96));
  if(!star_&&(a>=36||a>=33&&Math.random()<.35)){if(q[2]>=82)news(`${q[0]} retires`,`${q[0]} of ${t.name} has retired at the age of ${a}.`);const lg=clubLg(t.name),S0=FN[lg]||FN.England;let n;do n=pick(FN.x)+' '+pick(S0);while(t.sq.some(x=>x[0]===n));q[0]=n;q[3]=ri(1,1e6);q[8]=ri(17,20);q[2]=Math.round(clamp(t.str+rnd(-9,1),35,90))}}
/* a player's price in millions: it climbs steeply with ability and falls with age */
const plVal=(r,a)=>.2*Math.pow(1.17,r-50)*(a<=23?1.35:a>=33?.25:a>=30?.55:1);
const mil=v=>LGc().cur+(v>=1?(v>=10?Math.round(v):Math.round(v*10)/10)+'m':Math.max(10,Math.round(v*100)*10)+'k');
/* n deals: a club finds someone better than its weakest player in a position, and that player goes the other way or on to the smaller club */
function worldMoves(n,winter,clubs){const T=clubs||[...allHome(),...Object.values(G.abroad).flat()],out=[],moved=new Set();for(let k=0;k<n*6&&out.length<n*2;k++){const b=pick(T);if(!b.sq||Math.random()>(b.str-40)/45)continue;const p=pick(['FW','FW','MF','MF','DF','GK']),y=b.sq.filter(q=>q[1]===p&&!moved.has(q[0])).sort((a,c)=>a[2]-c[2])[0];if(!y)continue;
    const C=[];for(let i=0;i<14;i++){const s=pick(T);if(s===b||!s.sq||s.str>b.str+4)continue;for(const q of s.sq)if(q[1]===p&&!moved.has(q[0])&&q[2]>y[2]+1&&q[2]<b.str+12&&!b.sq.some(z=>z[0]===q[0])&&!s.sq.some(z=>z[0]===y[0]))C.push([s,q])}if(!C.length)continue;const[s,x]=C.sort((a,c)=>c[1][2]-a[1][2])[Math.floor(Math.random()*Math.min(3,C.length))];
    s.sq[s.sq.indexOf(x)]=y;b.sq[b.sq.indexOf(y)]=x;moved.add(x[0]);moved.add(y[0]);const fee=(q,m)=>Math.round(plVal(q[2],q[8]||25)*m*rnd(.8,1.35)*100)/100;out.push({n:x[0],f:x[3],p,a:x[8],r:x[2],from:s.name,to:b.name,fee:fee(x,winter?1.15:1),w:winter},{n:y[0],f:y[3],p,a:y[8],r:y[2],from:b.name,to:s.name,fee:Math.random()<.3?0:fee(y,.7),w:winter})}
  return out.sort((a,b)=>b.fee-a.fee)}
function moveNews(){const m=G.moves,mine=G.table[myIdx()]?.name,own=m.find(x=>x.to===mine);if(m[0])news(`${m[0].n} joins ${m[0].to}`,`The biggest deal of the window: ${m[0].n} leaves ${m[0].from} for ${m[0].to} for ${mil(m[0].fee)}.${m[1]?` ${m[1].n} has joined ${m[1].to} for ${mil(m[1].fee)}.`:''}`);if(own)news(`${own.to} sign ${own.n}`,`${own.n}, ${own.a}, has arrived from ${own.from}${own.fee?` for ${mil(own.fee)}`:' on a free transfer'}.`)}
/* ---------- the winter window: open for three weeks at the halfway point ---------- */
const WIN=[11,14];
function windowTick(){if(G.week===WIN[0]){const M2=worldMoves(9,1);G.moves=[...M2,...(G.moves||[]).filter(m=>!m.w)];const keep=G.moves;G.moves=M2;moveNews();G.moves=keep;G.win={offers:winterOffers()};news('The transfer window is open',G.win.offers.length?`${G.win.offers.length===1?'One club has':G.win.offers.length+' clubs have'} made an offer for ${G.name}. See Contract. The window closes before week ${WIN[1]+1}.`:`No offers for ${G.name} yet. The window closes before week ${WIN[1]+1}.`)}
  if(G.win&&G.week>=WIN[1]){G.win=null;G.req=0}}
function winterOffers(){const a=avg(),o=[],ag=staffOn('agent');let n=(a>=7.3?2:a>=6.7?1:0)+(G.req?1:0)+(ag&&ag.v>=.35?1:0);if(G.stat.apps<5)n=G.req?1:0;
  if(G.div===0&&star()>=6&&a>=7&&n){const lg=pick(Object.keys(G.abroad));o.push(offerFrom(pick(sortT(G.abroad[lg]).slice(0,8)),lg,0,rnd(1.05,1.3)));n--}
  for(let k=0;k<Math.min(3,n);k++){const d=k===0&&a>=7?Math.max(0,G.div-1):G.div,L1=(divTable(d)||[]).filter(t=>!t.mine&&!o.some(x=>x.name===t.name));if(L1.length)o.push(offerFrom(pick(L1),G.lg,d,rnd(1,1.2)))}return o}
/* what a club puts on the table: wage, a signing fee, how long, and how they see you */
function offerFrom(t,lg,d,k){const ag=staffOn('agent'),need=t.str-(38+star()*4.6),role=need<-4?'Star player':need<6?'First team':'Squad player',wage=Math.round(DWAGE[d]*(LG[lg].m||1)*(1+star()/(lg===G.lg?10:8))*(1+(ag?ag.v:0))*k*(role==='Star player'?1.08:role==='Squad player'?.92:1)/10)*10;
  return{name:t.name,code:t.code,lg,div:d,wage,role,len:ri(2,4),fee:Math.round(wage*rnd(3,9)/50)*50}}
/* put on a new shirt. The new division must already be in place as G.table */
function joinClub(o){G.wage=o.wage;G.gb=Math.round(o.wage*.3);G.ab=Math.round(o.wage*.15);G.cweeks=(o.len||2)*22;G.money+=o.fee||0;G.captain=false;G.req=0;G.rel.boss={'Star player':62,'First team':50,'Squad player':40}[o.role]||50;G.rel.team=42;news(`${surname()} completes move`,`${G.name} has signed for ${o.name} on ${money(o.wage)} a week${o.fee?`, with a signing fee of ${money(o.fee)}`:''}.`)}
function signWinter(o){archive();const cur=G.table[myIdx()],od=G.div,ol=G.lg;delete cur.mine;G.homeLg=G.homeLg||G.lg;
  if(o.lg!==G.lg){const w=G.week,ab={...G.abroad,[G.lg]:divTable(0)};G.lg=o.lg;buildWorld(G.lg,ab);for(let i=0;i<w;i++){G.week=i;for(const d of[1,2,3])simRound(G.pyr[d])}G.week=w;G.table=G.pyr[0];delete G.pyr[0];G.div=0}
  else if(o.div!==G.div){G.pyr[G.div]=G.table;G.table=G.pyr[o.div];delete G.pyr[o.div];G.div=o.div}
  G.table.find(t=>t.name===o.name).mine=true;if(od!==G.div||ol!==G.lg)G.base={goals:G.stat.goals,assists:G.stat.assists,apps:G.stat.apps,rn:G.stat.ratings.length};
  for(const k of CUPK)if(G[k]&&G[k].alive){G[k].alive=0;G[k].tied=1;G[k].opp=null}G.win=null;G.lastR=null;G.res=[];G.totw=null;G.form=[];G.st.vow=null;G.role=o.role;joinClub(o);save();sfx('fanfare');hub()}
/* ---------- summer: promotion, relegation, transfers ---------- */
function turnSeason(){const D0=[0,1,2,3].map(d=>divTable(d));const S1=D0.map(t=>sortT(t));G.ups=[];
  G.champs={};S1.forEach((t,d)=>G.champs[d]=t[0].name);G.champsAb={};for(const k in G.abroad)G.champsAb[k]=sortT(G.abroad[k])[0].name;
  const nx=S1.map(t=>[...t]);for(let d=0;d<3;d++){const dn=S1[d].slice(-2),up=S1[d+1].slice(0,2);nx[d]=nx[d].filter(t=>!dn.includes(t)).concat(up);nx[d+1]=nx[d+1].filter(t=>!up.includes(t)).concat(dn);up.forEach(t=>t.str+=(DLVL[d]-t.str)*.45);dn.forEach(t=>t.str-=(t.str-DLVL[d+1])*.35)}
  const everyone=[...nx.flat(),...Object.values(G.abroad).flat()];everyone.forEach(t=>{t.str=clamp(t.str+rnd(-1.5,1.5),42,90);blank(t);(t.sq||[]).forEach(q=>{q[4]=q[5]=q[6]=q[7]=0;older(q,t)})});
  G.moves=worldMoves(26,0,[...nx.flat(),...Object.values(G.abroad).flat()]);moveNews();
  return nx}
/* brings a career from before all this up to date without losing anything */
function migrateWorld(){if(!G.pyr||!G.abroad){buildWorld(G.lg);const mineDiv=G.pyr[G.div];
    if(G.div===0){const new0=[...mineDiv].sort((a,b)=>b.str-a.str),old=[...G.table].filter(t=>!t.mine).sort((a,b)=>b.str-a.str);old.forEach((t,i)=>{const n=new0[i];if(n)Object.assign(t,{name:n.name,code:n.code,kit:n.kit,sec:n.sec,pat:n.pat,sq:n.sq})})}
    delete G.pyr[G.div]}
  G.table.forEach(t=>{if(!t.sq)t.sq=mkSquad(G.lg,'',t.str);t.pat=t.pat||PATS[hash(t.name)%PATS.length];t.sec=t.sec||(lightK(t.kit)?'#151515':'#ffffff')});
  const have=new Set(G.table.map(t=>t.name));for(const d in G.pyr)G.pyr[d].forEach(t=>{if(have.has(t.name)){t.name+=' Reserves'}have.add(t.name)});
  for(const k of ['cup','cont'])if(G[k]&&G[k].alive&&!G[k].br)G[k]=newCup(k,G[k].round);
  if(G.lcup===undefined)G.lcup=G.week<COMP.lcup.weeks[0]?newCup('lcup',0):null;
  for(const k in CLUBS)if(k!==G.lg&&!G.abroad[k]){const T=topDiv(k),w=G.week;for(let i=0;i<Math.min(w,G.fx.length);i++){G.week=i;simRound(T)}G.week=w;G.abroad[k]=T}
  for(const t of[...allHome(),...Object.values(G.abroad).flat()])for(const q of t.sq||[])if(q[8]==null)q[8]=String(q[3])[0]==='s'?ri(24,32):ri(18,33);
  if(G.moves&&Array.isArray(G.moves[0]))G.moves=[];G.moves=G.moves||[];G.log=G.log||[];G.paid=G.paid||{};if(G.shd===undefined)G.shd=null;
  if(G.eco!==2){const had=G.own.length+Object.keys(G.biz||{}).length+Object.keys(G.spon||{}).length;for(const id of[...G.own,...Object.keys(G.biz||{})])if(OLDP[id])G.paid[id]=G.paid[id]||Math.round(OLDP[id]*LGc().m/10)*10;for(const k in G.spon)G.spon[k].pay=Math.min(G.spon[k].pay,sponPay(SPON_BY[k]));G.sponOffers={};G.eco=2;if(had)news('Money gets tighter','Sponsors now pay by division, prices have gone up and big things cost money to run. Everything you already own is still yours.')}
  G.look=G.look||lookFor(G.name);G.gear=G.gear||[];G.rl=G.rl||[];G.rec=G.rec||{};G.biz=G.biz||{};G.st=G.st||{q:[],done:{},log:[]};G.num=G.num||({ST:9,WING:7,MID:10})[G.pos]||9;
  for(const o of[G.stat,G.career])for(const k of['shots','sot','kp','drb','cs','st'])o[k]=o[k]||0}
