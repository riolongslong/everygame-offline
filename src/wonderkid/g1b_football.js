/* ---------- the football world ----------
   G.table is your division. G.pyr holds the other three of your country, G.abroad the top division of every other country.
   All of them play every week (simRound), so tables, scorers and cups are real. Clubs are found by name (clubBy), which is unique. */
const blank=t=>Object.assign(t,{p:0,w:0,dr:0,l:0,gf:0,ga:0,pts:0});
const topStr=s=>Math.round((76+(s-79)*.62)*10)/10;
const topDiv=lg=>CLUBS[lg].split('\n').map(r=>{const [name,code,kit,sec,pat,s]=r.split('|');return blank({name,code,kit,sec,pat,str:topStr(+s),sq:mkSquad(lg,code,topStr(+s))})});
const PATS=['plain','plain','plain','stripes','hoops','sleeves','halves','sash'];
function lowDiv(lg,d,used){const out=[],codes=new Set();let guard=0;while(out.length<12&&guard++<900){const c=club(lg);if(used.has(c.name)||codes.has(c.code))continue;used.add(c.name);codes.add(c.code);const kit=pick(KITS),str=DLVL[d]+rnd(-6,6);out.push(blank({...c,kit,sec:pick(['#ffffff','#ffffff','#151515','#f5c400'].filter(k=>k!==kit&&!(lightK(kit)&&k!=='#151515')||k==='#151515'&&kit!=='#111111')),pat:pick(PATS),str,sq:mkSquad(lg,'',str)}))}return out}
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
function leaders(T,by,mineToo){const L0=T.flatMap(t=>(t.sq||[]).map(q=>({n:q[0],f:q[3],c:t.code,k:t.kit,t:t.name,g:q[4],a:q[5],m:q[6],r:q[6]?q[7]/q[6]:0})));if(mineToo){const t=G.table[myIdx()];L0.push({n:G.name,f:'me',c:t.code,k:t.kit,t:t.name,g:G.stat.goals,a:G.stat.assists,m:G.stat.apps,r:avg(),me:1})}const min=by==='r'?Math.max(1,Math.floor(G.week*.5)):0;return L0.filter(x=>x.m>=min&&(by==='r'?x.m:x[by])).sort((x,y)=>y[by]-x[by]||x.m-y.m)}
/* ---------- cups ----------
   c.br: one list per round of ties [home, away, goals, goals, winner on penalties]; c.round is the round you are in while c.alive */
const CUPK=['cont','lcup','cup'];
const tie0=(a,b)=>[a,b,null,null,null];
const tieWin=t=>t[2]==null?null:t[2]>t[3]?t[0]:t[3]>t[2]?t[1]:t[4];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const drawTies=names=>{const n=shuffle([...names]),o=[];for(let i=0;i<n.length;i+=2)o.push(tie0(n[i],n[i+1]));return o};
const natSide=n=>({name:n,code:n.replace(/[^A-Za-z]/g,'').slice(0,3).toUpperCase(),kit:KITS[hash(n)%KITS.length],str:62+hash(n+'s')%24});
const cupSide=(k,n)=>k==='tour'?natSide(n):clubBy(n)||{name:n,code:n.slice(0,3).toUpperCase(),kit:'#888888',str:60};
function newCup(k,from){const me=G.table[myIdx()].name,C=COMP[k],size=2**(C.rounds.length-from);let pool;
  if(k==='cont'){const best=Object.keys(G.abroad).flatMap(l=>[...G.abroad[l]].sort((a,b)=>b.str-a.str).slice(0,2)),home=G.div===0?[...G.table].filter(t=>!t.mine).sort((a,b)=>b.str-a.str).slice(0,3):[...G.pyr[0]].slice(0,3);pool=[...best,...home].map(t=>t.name)}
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
  if(win){c.round++;c.opp=null;if(c.round>=C.rounds.length){c.alive=0;G.career.trophies.push(`${C.n} ${G.season}`);R('fans',nat?25:15);R('boss',nat?4:10);G.money+=G.wage*({cont:8,cup:3,lcup:2,tour:6})[k];news(`${C.n} winners!`,nat?`${res}. ${G.name} is a national hero after ${G.nat} win the ${C.n}!`:`${res}. ${G.name} and ${me.name} lift the ${C.n}!`);if(nat)G.energy=100;return `🏆 ${C.n} winners!`}
    const nx=myTie(k,c),on=nx&&(nx[0]===me.name?nx[1]:nx[0]);news(`${me.name} through`,`${res}. Into the ${C.rounds[c.round].toLowerCase()} of the ${C.n}${on?`, where ${on} are waiting`:''}.`);return `Through to the ${C.rounds[c.round].toLowerCase()}${on?` v ${on}`:''}${pens}`}
  news(`${C.n} exit`,`${res}. ${me.name} are out of the ${C.n} in the ${rn.toLowerCase()}.${nat?` ${c.win} went on to win it.`:''}`);return `Out of the ${C.n}${pens}`}
/* the summer tournament, every second season, if your country wants you */
function summerCall(){if(G.tour||G.season%2||star()<3)return;if(!(star()>=5||avg()>=6.7))return;const T=[...ALLNATS].filter(n=>n!==G.nat).sort((a,b)=>natSide(b).str-natSide(a).str+rnd(-9,9)).slice(0,7);G.tour={alive:1,round:0,br:[drawTies([G.nat,...T])]};G.energy=Math.max(G.energy,85);news(`${surname()} off to the ${COMP.tour.n}`,`${G.name} is in the ${G.nat} squad for this summer's ${COMP.tour.n}: eight nations, three games to glory.`);save()}
/* ---------- summer: promotion, relegation, transfers ---------- */
function turnSeason(){const D0=[0,1,2,3].map(d=>divTable(d));const S1=D0.map(t=>sortT(t));G.ups=[];
  G.champs={};S1.forEach((t,d)=>G.champs[d]=t[0].name);G.champsAb={};for(const k in G.abroad)G.champsAb[k]=sortT(G.abroad[k])[0].name;
  const nx=S1.map(t=>[...t]);for(let d=0;d<3;d++){const dn=S1[d].slice(-2),up=S1[d+1].slice(0,2);nx[d]=nx[d].filter(t=>!dn.includes(t)).concat(up);nx[d+1]=nx[d+1].filter(t=>!up.includes(t)).concat(dn);up.forEach(t=>t.str+=(DLVL[d]-t.str)*.45);dn.forEach(t=>t.str-=(t.str-DLVL[d+1])*.35)}
  const everyone=[...nx.flat(),...Object.values(G.abroad).flat()];everyone.forEach(t=>{t.str=clamp(t.str+rnd(-1.5,1.5),42,90);blank(t);(t.sq||[]).forEach(q=>{q[4]=q[5]=q[6]=q[7]=0;q[2]=Math.round(clamp(q[2]+rnd(-2,2)+(t.str-q[2])*.06,35,96))})});
  // big moves of the summer
  G.moves=[];const big=[...nx[0],...Object.values(G.abroad).flat()].filter(t=>!t.mine);for(let i=0;i<4;i++){const a=pick(big),b=pick(big);if(a===b||!a.sq||!b.sq)continue;const p=pick(['FW','FW','MF']),x=a.sq.filter(q=>q[1]===p).sort((m,n)=>n[2]-m[2])[0],y=b.sq.filter(q=>q[1]===p).sort((m,n)=>m[2]-n[2])[0];if(!x||!y||G.moves.some(m=>m[0]===x[0]||m[0]===y[0]))continue;a.sq[a.sq.indexOf(x)]=y;b.sq[b.sq.indexOf(y)]=x;G.moves.push([x[0],a.name,b.name,x[3]])}
  if(G.moves.length)news(`${G.moves[0][0]} joins ${G.moves[0][2]}`,`The biggest move of the summer so far: ${G.moves[0][0]} has left ${G.moves[0][1]} for ${G.moves[0][2]}.${G.moves[1]?` ${G.moves[1][0]} has also swapped ${G.moves[1][1]} for ${G.moves[1][2]}.`:''}`);
  return nx}
/* brings a career from before all this up to date without losing anything */
function migrateWorld(){if(!G.pyr||!G.abroad){buildWorld(G.lg);const mineDiv=G.pyr[G.div];
    if(G.div===0){const new0=[...mineDiv].sort((a,b)=>b.str-a.str),old=[...G.table].filter(t=>!t.mine).sort((a,b)=>b.str-a.str);old.forEach((t,i)=>{const n=new0[i];if(n)Object.assign(t,{name:n.name,code:n.code,kit:n.kit,sec:n.sec,pat:n.pat,sq:n.sq})})}
    delete G.pyr[G.div]}
  G.table.forEach(t=>{if(!t.sq)t.sq=mkSquad(G.lg,'',t.str);t.pat=t.pat||PATS[hash(t.name)%PATS.length];t.sec=t.sec||(lightK(t.kit)?'#151515':'#ffffff')});
  const have=new Set(G.table.map(t=>t.name));for(const d in G.pyr)G.pyr[d].forEach(t=>{if(have.has(t.name)){t.name+=' Reserves'}have.add(t.name)});
  for(const k of ['cup','cont'])if(G[k]&&G[k].alive&&!G[k].br)G[k]=newCup(k,G[k].round);
  if(G.lcup===undefined)G.lcup=G.week<COMP.lcup.weeks[0]?newCup('lcup',0):null;
  G.look=G.look||lookFor(G.name);G.gear=G.gear||[];G.rl=G.rl||[];G.rec=G.rec||{};G.biz=G.biz||{};G.st=G.st||{q:[],done:{},log:[]};G.num=G.num||({ST:9,WING:7,MID:10})[G.pos]||9;
  for(const o of[G.stat,G.career])for(const k of['shots','sot','kp','drb'])o[k]=o[k]||0}
