/* =================== THE SEASON ENGINE ===================
   Three leagues (academy, college, pro) run side by side. Every game is played possession by possession,
   so every player in every league has a real box score, season line and advanced numbers.
   No drawing and no page code here: src/prospect/season.js runs it in Node. Names come from NAMES (r0_names.js). */
const LGS=[
  {k:'acad',rounds:14,len:32,q:4,pace:57,b2:.475,b3:.315,ft:.67,to:.165,fr:.115,t3:.33,rot:[27,26,25,24,22,14,12,10],size:9,as:8,r0:44,sd:4.5,starters:5},
  {k:'ncaa',rounds:18,len:40,q:2,pace:68,b2:.51,b3:.34,ft:.72,to:.15,fr:.115,t3:.355,rot:[33,32,31,29,26,19,16,14],size:10,as:10,r0:56,sd:4,starters:5},
  {k:'nba',rounds:30,len:48,q:4,pace:99,b2:.538,b3:.345,ft:.775,to:.14,fr:.115,t3:.345,rot:[34.5,33,32,30,28,23,20,16,13,10.5],size:15,as:18,r0:72,sd:4,starters:5}];
/* Seasons are short on purpose (owner's request): 14, 18 and 30 games. The pros' cup groups play in rounds 1, 3, 5, 7 and 9 and its knock-outs start after CUP_R games */
const CUP_R=12;
const ST=['gp','gs','min','pts','reb','orb','ast','stl','blk','fgm','fga','tpm','tpa','ftm','fta','to','pf','pm','hi','dd','td'],SI={};ST.forEach((k,i)=>SI[k]=i);
const TK=['gp','poss','pts','fgm','fga','tpm','tpa','ftm','fta','orb','reb','ast','stl','blk','to','pf'],TI={};TK.forEach((k,i)=>TI[k]=i);
/* a small seeded generator: the same season always has the same fixtures */
const seeded=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const shuf=(a,R=Math.random)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let WD=null;                                   // the world: {yr, nid, P:{id:player}, L:[three leagues]}
const PL=i=>WD.P[i],LG=l=>WD.L[l],teamOf=p=>p&&p.t!=null?LG(p.l).T[p.t]:null,nameL=l=>NAMES.lg[l];
const seasonName=(y=WD.yr)=>`${y}–${String((y+1)%100).padStart(2,'0')}`;
/* ---------- players ---------- */
const rw=(a,b,x)=>clamp(Math.round(a+(b-a)*x),0,99);
function newName(){const N=NAMES.gen;let n,k=0;do{n=pick(N.first)+' '+pick(N.last)}while((WD.used[n]||0)>0&&++k<9);WD.used[n]=1;return n}
/* tendencies: u shots per minute, t share taken as threes, ab/rb/st/bk rates per minute, sh shooting touch (−9 to 9), d defence */
function tend(p,l){const L0=LGS[l],x=p.r-(LG(l)&&LG(l).avg||L0.r0),q=()=>clamp(1+gauss()*.22,.55,1.6),P=p.p;
  p.u=clamp(Math.round(44*Math.exp(x*.033)*q()),14,96);p.tt=clamp(Math.round(({PG:44,SG:52,SF:44,PF:34,C:14})[P]+gauss()*13),0,82);
  p.as=clamp(Math.round(({PG:34,SG:17,SF:14,PF:11,C:10})[P]*Math.exp(x*.018)*q()),3,60);p.rb=clamp(Math.round(({PG:20,SG:20,SF:28,PF:40,C:54})[P]*Math.exp(x*.006)*q()),10,80);
  p.st=clamp(Math.round(({PG:34,SG:30,SF:28,PF:22,C:20})[P]*q()),8,70);p.bk=clamp(Math.round(({PG:6,SG:8,SF:13,PF:22,C:42})[P]*q()),2,90);
  p.sh=clamp(Math.round(gauss()*3.4+(p.tt>45?1.5:p.tt<18?-3:0)),-9,9);p.d=Math.round(clamp(p.r+gauss()*5,30,99))}
function mkPlayer(l,t,o){const p=Object.assign({i:WD.nid++,n:'',p:'SF',a:20,num:ri(0,55),r:60,y:0,l,t,ij:0,c:1,h:[],aw:[]},o);if(!p.n)p.n=newName();if(p.u==null)tend(p,l);p.pt=p.pt||Math.round(clamp(p.r+Math.max(0,25-p.a)*rnd(.6,2.4)+rnd(0,3),p.r,98));p.S=null;p.Q=null;WD.P[p.i]=p;if(t!=null)LG(l).T[t].ps.push(p.i);return p}
const POSX=['PG','SG','SF','PF','C'];
/* ---------- building the world ---------- */
function buildWorld(){WD={yr:NAMES.year,nid:1,P:{},L:[],used:{},dr:null};
  NAMES.teams.forEach((list,l)=>{WD.L.push({l,seed:ri(1,1e9),T:list.map(t=>({c:t[0],n:t[1],k:t[2],cf:t[3],dv:t[4]||'',q:t[5]||LGS[l].r0,s:t[6]||t[1],ps:[]})),hon:[]});if(l===2)LG(2).avg=72});
  NAMES.teams.forEach((list,l)=>list.forEach((t,i)=>{const T=LG(l).T[i],real=(NAMES.squads[l]&&NAMES.squads[l][t[0]])||[];
    for(const x of real)mkPlayer(l,i,l===2?realPro(x):realCollege(x));fillTeam(l,i,true)}));
  for(const L of WD.L)initSeason(L)}
/* 'Name|POS|age|num|rating|ppg|rpg|apg|yrs' for the pros */
function realPro(s){const f=s.split('|'),n=k=>f[k]===''||f[k]==null?null:+f[k],o={n:f[0],p:f[1],a:n(2)||24,num:n(3)??ri(0,55),r:n(4)||63,y:n(8)??4};const [ppg,rpg,apg]=[n(5),n(6),n(7)];
  o.l=2;tend(o,2);if(ppg!=null){const m=clamp(11+ppg*.55+(rpg||0)*.45+(apg||0)*.9+(o.r-62)*.35,11,36);o.u=clamp(Math.round(100*ppg/m*1.05),14,99);o.rb=clamp(Math.round(((rpg??4)/m)*170),10,80);o.as=clamp(Math.round(((apg??2)/m)*146),3,60);
    o.h=[[WD.yr-1,2,'',null,0,ppg,rpg??0,apg??0]]}
  if(f[9]){const x=f[9];if(/d/i.test(x))o.d=Math.min(97,o.r+(x.includes('D')?17:8));if(/3/.test(x)){o.tt=Math.max(o.tt,56);o.sh=Math.max(o.sh,5)}if(/r/.test(x)){o.tt=Math.min(o.tt,8);o.sh=Math.min(o.sh,-3)}if(/x/.test(x))o.d=Math.min(o.d,o.r-7);if(/B/.test(x))o.bk=o.p==='C'?/D/.test(x)?o.r>=96?99:88:74:/D/.test(x)?50:38;if(/S/.test(x))o.st=62}
  o.c=ri(1,4);return o}
/* 'Name|POS|year 0-3|num|rating' for college */
function realCollege(s){const f=s.split('|');return{n:f[0],p:f[1],y:+f[2]||0,a:18+(+f[2]||0)+ri(0,1),num:f[3]===''||f[3]==null?ri(0,55):+f[3],r:+f[4]||58}}
const youngAge=(l,y)=>l===0?16+y:18+y;
function fillTeam(l,i,first){const T=LG(l).T[i],L0=LGS[l],have=()=>T.ps.map(PL);while(T.ps.length<L0.size){const j=T.ps.length,cnt={};for(const p of have())cnt[p.p]=(cnt[p.p]||0)+1;
    const pos=POSX.slice().sort((a,b)=>(cnt[a]||0)-(cnt[b]||0)||Math.random()-.5)[0],y=l===2?ri(0,2):l===0?(j<5?1:0):first?ri(0,3):0,
    r=l===2?Math.round(rnd(58,64)):Math.round(clamp(T.q+(j<5?rnd(0,6):rnd(-7,1))+(l===1&&y===0?-1:0),30,l?74:58));mkPlayer(l,i,{p:pos,y,a:l===2?ri(21,26):youngAge(l,y),r,c:l===2?1:4})}}
/* ---------- a season ---------- */
function initSeason(L){Object.assign(L,{R:0,N:LGS[L.l].rounds,ph:'reg',cup:null,as:null,po:null,aw:null,champ:null,seed:ri(1,1e9)});for(const T of L.T)Object.assign(T,{w:0,l:0,cw:0,cl:0,hw:0,hl:0,sk:0,l10:'',t:TK.map(()=>0),o:TK.map(()=>0)});
  L.T.forEach(T=>T.ps.forEach(i=>{const p=PL(i);p.S=null;p.Q=null;p.ij=0}));
  delete L.N0;L.avg=teamAvg(L);if(L.l===2)L.cup={grp:NAMES.cup,done:false};delete L._v}
/* a season begun when seasons were longer: keep its fixtures, but end it at the new length (or now, if already past it) */
function shorten(L){const n=LGS[L.l].rounds;if(L.ph==='reg'&&L.N>n){L.N0=L.N;L.N=Math.max(L.R,n)}}
const teamAvg=L=>{let a=0,b=0;for(const T of L.T){const s=strength(L.l,T);a+=s.o;b+=s.d}L.davg=b/L.T.length;return a/L.T.length};
/* the rotation: best players first, but never five guards; each gets a share of the minutes */
function rotation(l,T,vary){const ps=T.ps.map(PL).filter(p=>!(p.ij>0)),rot=LGS[l].rot;ps.sort((a,b)=>b.r-a.r);const st=[],big=p=>p.p==='C'||p.p==='PF',gd=p=>p.p==='PG'||p.p==='SG';
  for(const p of ps){if(st.length>=5)break;if(big(p)&&st.filter(big).length>=3||gd(p)&&st.filter(gd).length>=3||p.p==='C'&&st.filter(x=>x.p==='C').length>=2)continue;st.push(p)}
  for(const p of ps)if(st.length<5&&!st.includes(p))st.push(p);const me=ps.find(p=>p.me);let bench=ps.filter(p=>!st.includes(p)).slice(0,rot.length-5);
  if(me&&!st.includes(me)&&!bench.includes(me)){bench.pop();bench.push(me)}
  if(me&&bench.includes(me)){const k=Math.min(bench.indexOf(me),1);bench=bench.filter(p=>p!==me);bench.splice(k,0,me)}
  const L0=[...st,...bench],mn=L0.map((p,j)=>Math.max(3,rot[j]*(vary?1+gauss()*.07:1))),s=mn.reduce((a,c)=>a+c,0),k=LGS[l].len*5/s;return L0.map((p,j)=>({p,m:mn[j]*k,st:j<5}))}
function strength(l,T){let o=0,d=0,n=0;for(const x of rotation(l,T)){o+=x.p.r*x.m;d+=x.p.d*x.m;n+=x.m}return{o:o/n,d:d/n}}
/* ---------- one game ---------- */
const LINE=['pts','reb','orb','ast','stl','blk','fgm','fga','tpm','tpa','ftm','fta','to','pf','pm'];
function mkSide(l,T,o){o=o||{};const R0=o.list?o.list:rotation(l,T,true),LL=LG(l);const S1={T,l,L:R0.map((x,j)=>{const p=x.p,z={p,id:p.i,n:p.n,num:p.num,pos:p.p,r:p.r,me:!!p.me,start:x.st,min:Math.round(x.m)};for(const k of LINE)z[k]=0;return z}),t:TK.map(()=>0)};
  let O=0,D=0,n=0;for(const x of R0){O+=x.p.r*x.m;D+=x.p.d*x.m;n+=x.m}S1.off=O/n-LL.avg;S1.def=D/n-LL.davg;
  const cum=f=>{let s=0;return S1.L.map((z,i)=>s+=Math.max(.01,f(z.p,R0[i].m,z)))},mu=o.meUse||1;S1.cU=cum((p,m)=>p.u*m*(p.me?mu:1));S1.cR=cum((p,m)=>p.rb*m);S1.cA=cum((p,m)=>p.as*m);S1.cS=cum((p,m)=>p.st*m);S1.cB=cum((p,m)=>p.bk*m);S1.cF=cum((p,m)=>m*(p.p==='C'?1.4:1));S1.bq=clamp(.2*Math.pow(S1.cB[S1.cB.length-1]/n/20,.7),.1,.36);
  // round the minutes so a team adds up exactly
  let d=LGS[l].len*5-S1.L.reduce((a,z)=>a+z.min,0);for(let i=0;d&&i<40;i++){const z=S1.L[i%S1.L.length];z.min+=Math.sign(d);d-=Math.sign(d)}return S1}
const pk=(S1,c)=>{const x=Math.random()*c[c.length-1];for(let i=0;i<c.length;i++)if(x<c[i])return S1.L[i];return S1.L[c.length-1]};
/* one possession: returns points; ev (optional) is filled in for the live feed */
function possess(A1,B1,L0,LL,hm,ev){const a=A1.t,x=Math.random(),edge=A1.off*.0052-B1.def*.0052+hm;a[1]++;
  if(x<L0.to){const p=pk(A1,A1.cU);p.to++;a[14]++;if(Math.random()<.56){const s=pk(B1,B1.cS);s.stl++;B1.t[12]++;if(ev){ev.k='stl';ev.by=s}}else if(ev)ev.k='to';if(ev)ev.p=p;return 0}
  if(Math.random()<.085){pk(B1,B1.cF).pf++;B1.t[15]++}
  for(let tr=0;tr<4;tr++){const p=pk(A1,A1.cU),q=p.p,three=Math.random()*100<q.tt*(L0.t3/.41),sk=(q.r-LL.avg)*.0018+edge;
    if(Math.random()<L0.fr*(three?.12:1.5)){const ftp=clamp(L0.ft+q.sh*.013,.4,.95),n=three?3:2;let m=0;for(let i=0;i<n;i++)if(Math.random()<ftp)m++;p.fta+=n;p.ftm+=m;p.pts+=m;a[8]+=n;a[7]+=m;a[2]+=m;pk(B1,B1.cF).pf++;B1.t[15]++;if(ev){ev.k='ft';ev.p=p;ev.m=m;ev.n=n}return m}
    const pr=three?L0.b3+q.sh*.0065+sk*.75:L0.b2+(q.p==='C'?.045:q.p==='PF'?.015:-.018)+sk;p.fga++;a[4]++;if(three){p.tpa++;a[6]++}
    if(Math.random()<pr){const pts=three?3:2;p.fgm++;a[3]++;if(three){p.tpm++;a[5]++}p.pts+=pts;a[2]+=pts;let as=null;if(Math.random()<(three?.8:.52)){for(let i=0;i<4&&(!as||as===p);i++)as=pk(A1,A1.cA);if(as!==p){as.ast++;a[11]++}else as=null}
      let and=0;if(!three&&Math.random()<.045){p.fta++;a[8]++;if(Math.random()<L0.ft){p.ftm++;p.pts++;a[7]++;a[2]++;and=1}}if(ev){ev.k='fg';ev.p=p;ev.three=three;ev.as=as;ev.and=and}return pts+and}
    if(!three&&Math.random()<B1.bq){const b=pk(B1,B1.cB);b.blk++;B1.t[13]++;if(ev&&!ev.blk)ev.blk=b}
    if(Math.random()<.26){const r=pk(A1,A1.cR);r.orb++;r.reb++;a[9]++;a[10]++;continue}
    if(Math.random()<.09){if(ev){ev.k='miss';ev.p=p}return 0}
    const r=pk(B1,B1.cR);r.reb++;B1.t[10]++;if(ev){ev.k='miss';ev.p=p;ev.by=r}return 0}
  return 0}
function endGame(A1,B1,L0,ot){const mg=A1.t[2]-B1.t[2],tm=L0.len+ot*5;for(const[S1,g]of[[A1,mg],[B1,-mg]])for(const z of S1.L){if(ot)z.min=Math.min(tm,Math.round(z.min*tm/L0.len));z.pm=Math.round(g*z.min/tm+gauss()*6.5*Math.sqrt(z.min/tm)+(z.p.r-(LG(S1.l).avg||60))*.12*z.min/tm)}}
function simGame(l,h,a,neutral){const L0=LGS[l],LL=LG(l),H=mkSide(l,LL.T[h]),A1=mkSide(l,LL.T[a]),hm=neutral?0:.011;let n=Math.round(L0.pace+gauss()*3.5);const form=gauss()*.012;for(let i=0;i<n;i++){possess(H,A1,L0,LL,hm+form);possess(A1,H,L0,LL,-hm-form)}let ot=0;
  while(H.t[2]===A1.t[2]){ot++;for(let i=0;i<Math.round(L0.pace*5/L0.len);i++){possess(H,A1,L0,LL,hm);possess(A1,H,L0,LL,-hm)}}endGame(H,A1,L0,ot);return{h,a,H,A:A1,s:[H.t[2],A1.t[2]],ot}}
/* add a box score to season (S) or postseason (Q) lines and to the table */
function addLine(p,z,key){const s=p[key]||(p[key]=ST.map(()=>0));s[0]++;if(z.start)s[1]++;s[2]+=z.min;for(const k of LINE)s[SI[k]]+=z[k];if(z.pts>s[18])s[18]=z.pts;const d=['pts','reb','ast','stl','blk'].filter(k=>z[k]>=10).length;if(d>1)s[19]++;if(d>2)s[20]++}
/* what: 'reg' counts everywhere, 'conf' (college cups) counts in stats and record, 'post' goes to postseason lines, 'ex' (cup final) nowhere */
function applyGame(l,G1,what){const LL=LG(l);if(what!=='ex')for(const S1 of[G1.H,G1.A])for(const z of S1.L)addLine(z.p,z,what==='post'?'Q':'S');
  if(what==='reg'||what==='conf'){const H=LL.T[G1.h],A1=LL.T[G1.a],hw=G1.s[0]>G1.s[1];H.t[0]++;A1.t[0]++;H.o[0]++;A1.o[0]++;for(let i=1;i<TK.length;i++){H.t[i]+=G1.H.t[i];H.o[i]+=G1.A.t[i];A1.t[i]+=G1.A.t[i];A1.o[i]+=G1.H.t[i]}
    const res=(T,w,cf,home)=>{if(w){T.w++;if(cf)T.cw++;if(home)T.hw++}else{T.l++;if(cf)T.cl++;if(home)T.hl++}T.sk=w?Math.max(1,T.sk+1):Math.min(-1,T.sk-1);T.l10=(T.l10+(w?'W':'L')).slice(-10)};const cf=H.cf===A1.cf;res(H,hw,cf,1);res(A1,!hw,cf,0)}
  for(const S1 of[G1.H,G1.A])for(const i of S1.T.ps){const p=PL(i);if(!p)continue;if(p.ij>0)p.ij--;else if(!p.me&&Math.random()<(l===2?.009:.007)&&S1.L.some(z=>z.p===p))p.ij=Math.max(1,Math.round(Math.exp(rnd(.1,l===2?2.2:1.6))))}}
/* ---------- fixtures ---------- */
const SCH={};
function fixtures(L){const k=L.l+'-'+L.seed;if(SCH[k])return SCH[k];for(const q in SCH)if(q.startsWith(L.l+'-'))delete SCH[q];const R=seeded(L.seed),n=L.T.length,N0=L.N0||L.N;let out;
  const circle=()=>{const o=shuf([...Array(n).keys()],R),rs=[];let a=o.slice();for(let r=0;r<n-1;r++){const g=[];for(let i=0;i<n/2;i++){const h=a[i],w=a[n-1-i];g.push((r+i)%2?[w,h]:[h,w])}rs.push(g);a=[a[0],a[n-1],...a.slice(1,n-1)]}return rs};
  const met={},key=(a,b)=>a<b?a+'-'+b:b+'-'+a,home=Array(n).fill(0),add=(g,a,b)=>{met[key(a,b)]=(met[key(a,b)]||0)+1;const h=home[a]<=home[b]?[a,b]:[b,a];home[h[0]]++;g.push(h)};
  /* pair everyone off, inside the conference where wanted, preferring sides who have met least */
  const greedy=want=>{let best=null,bs=1e9;for(let k=0;k<6;k++){const o=shuf([...Array(n).keys()],R),used=new Set(),ps=[];let sc=0;for(const a of o){if(used.has(a))continue;let b=null,q=1e9;for(const c of o){if(c===a||used.has(c))continue;const same=L.T[a].cf===L.T[c].cf,w=want(a,c,same);if(w>=900)continue;const v=(met[key(a,c)]||0)*10+w+R()*2;if(v<q){q=v;b=c}}if(b==null){b=o.find(c=>c!==a&&!used.has(c));q=40}used.add(a);used.add(b);ps.push([a,b]);sc+=q}if(sc<bs){bs=sc;best=ps}}const g=[];best.forEach(([a,b])=>add(g,a,b));return g};
  if(L.l===2&&!L.N0){ // five cup nights (everyone meets the other four in the group, one side a night sits out and plays another), then sides who have not met
    const ix=c=>L.T.findIndex(t=>t.c===c),G5=L.cup.grp.map(g=>shuf(g.t.map(ix),R)),cup=[];for(let r=0;r<5;r++){const g=[],bye=[];for(const q of G5){bye.push(q[r]);add(g,q[(r+1)%5],q[(r+4)%5]);add(g,q[(r+2)%5],q[(r+3)%5])}shuf(bye,R);while(bye.length)add(g,bye.pop(),bye.pop());cup.push(g)}
    const rest=[];for(let i=0;i<L.N-5;i++)rest.push(greedy((a,b,s)=>(met[key(a,b)]?60:0)+(s?0:3)));out=[];while(cup.length||rest.length){if(cup.length&&out.length%2===0)out.push(cup.shift());else out.push(rest.shift())}}
  else if(L.l===2){const c1=circle(),c2=c1.map(r=>r.map(([h,a])=>[a,h]));out=shuf(c1,R);const rest=c2.slice();for(let i=0;i<24;i++)rest.push(greedy((a,b,s)=>s?0:30));out=out.concat(shuf(rest,R))}
  else if(L.l===0){const c1=circle();out=shuf(c1,R);for(const r of c1)for(const[h,a]of r){met[key(h,a)]=1;home[h]++}for(let i=0;i<N0-15;i++)out.push(greedy((a,b,s)=>s?0:30))}
  else{const sz={};L.T.forEach(t=>sz[t.cf]=(sz[t.cf]||0)+1);out=[];for(let r=0;r<N0;r++){const cr=t=>r>=N0-Math.min(L.N0?20:11,2*(sz[L.T[t].cf]-1));out.push(greedy((a,b,s)=>{const A1=cr(a),B1=cr(b);if(A1&&B1)return s?0:25;if(A1!==B1)return 35;return s?900:Math.abs(L.T[a].q-L.T[b].q)*.5}))}}
  // home and away: return games go the other way round, and nobody drifts far from an even split
  const hb=Array(n).fill(0),last={};out=out.map(r=>r.map(([a,b])=>{const q=key(a,b),h=last[q]===a?b:last[q]===b?a:hb[a]===hb[b]?(R()<.5?a:b):hb[a]<hb[b]?a:b,v=(Math.abs(hb[a]-hb[b])>3)?(hb[a]<hb[b]?a:b):h,w=v===a?b:a;hb[v]++;hb[w]--;last[q]=v;return[v,w]}));
  return SCH[k]=out}
/* cup nights: the first meeting of two sides in the same group */
function cupTag(L,r,g){if(!L.cup||(L.N0?r>=29:r>8||r%2))return null;const G1=L.cup.grp.find(x=>x.t.includes(L.T[g[0]].c)&&x.t.includes(L.T[g[1]].c));return G1||null}
/* ---------- tables ---------- */
const pct=T=>T.w+T.l?T.w/(T.w+T.l):0,diff=T=>T.t[0]?(T.t[2]-T.o[2])/T.t[0]:0;
function rate(L){if(L._r&&L._rk===L.R+L.ph)return L._r;const n=L.T.length,op=L.T.map(()=>[]),F=fixtures(L);for(let r=0;r<L.R;r++)for(const[h,a]of F[r]){op[h].push(a);op[a].push(h)}
  const base=L.T.map(T=>(T.q-LGS[L.l].r0)*.6),mg=L.T.map(T=>clamp(diff(T),-22,22));let s=mg.slice();for(let k=0;k<14;k++)s=mg.map((m,i)=>op[i].length?m+op[i].reduce((a,c)=>a+s[c],0)/op[i].length*.9:base[i]);
  const w=Math.min(1,L.R/12);L._r=s.map((v,i)=>v*w+base[i]*(1-w)*1.2+(pct(L.T[i])-.5)*16*w);L._rk=L.R+L.ph;return L._r}
function order(L,cf,byConf){const r=rate(L),k=T=>byConf&&T.cw+T.cl?T.cw/(T.cw+T.cl):pct(T);return L.T.map((T,i)=>i).filter(i=>!cf||L.T[i].cf===cf).sort((a,b)=>k(L.T[b])-k(L.T[a])||pct(L.T[b])-pct(L.T[a])||r[b]-r[a])}
const ranking=L=>{const r=rate(L);return L.T.map((t,i)=>i).sort((a,b)=>r[b]-r[a])};
const confs=l=>NAMES.conf[l];
function cupTable(L,g){const F=fixtures(L),rec={};g.t.forEach(c=>rec[c]={c,i:L.T.findIndex(t=>t.c===c),w:0,l:0,d:0});for(const x of(L.cup.res||[])){if(x.g!==g.n)continue;const H=rec[L.T[x.h].c],A1=rec[L.T[x.a].c],m=x.s[0]-x.s[1];H.d+=m;A1.d-=m;if(m>0){H.w++;A1.l++}else{A1.w++;H.l++}}return Object.values(rec).sort((a,b)=>b.w-b.l-(a.w-a.l)||b.d-a.d)}
/* ---------- the calendar: one step is one day ---------- */
function dayOf(L){if(L.ph==='reg'){
    if(L.l===2&&L.cup&&!L.cup.done&&L.R>=(L.N0?29:CUP_R)){if(!L.cup.st)startCup(L);const s=L.cup.st[L.cup.st.length-1];return{k:'cup',nm:s.n,games:s.ser.map(m=>({h:m.a,a:m.b,m,neutral:s.n!=='Quarter-finals'}))}}
    if(L.R>=LGS[L.l].as&&!(L.as&&L.as.done))return{k:'as',games:[]};
    if(L.R<L.N)return{k:'round',games:fixtures(L)[L.R].map(g=>({h:g[0],a:g[1],cup:cupTag(L,L.R,g)}))};return{k:'close',games:[]}}
  if(L.ph==='post'){const s=L.po.st[L.po.st.length-1],games=[];for(const m of s.ser)if(m.win==null){const k=m.g.length,hf=m.bo>1?(m.bo===3?[0,1,0]:[0,0,1,1,0,1,0])[k]===0:true;games.push({h:hf?m.a:m.b,a:hf?m.b:m.a,m,neutral:s.nt})}return{k:'post',nm:s.n,games}}
  return{k:'end',games:[]}}
/* play the whole day; mine is your own finished game {h,a,H,A,s,ot}, or null to sim it too */
function playDay(L,mine){const D=dayOf(L),l=L.l;delete L._v;
  if(D.k==='end')return D;if(D.k==='as'){playWeekend(L);return D}if(D.k==='close'){closeRegular(L);return D}
  for(const g of D.games){const own=mine&&g.h===mine.h&&g.a===mine.a?mine:null,G1=own||simGame(l,g.h,g.a,g.neutral);g.s=G1.s;g.ot=G1.ot;
    if(WD.me&&!own){const p=PL(WD.me);const z=p&&p.l===l&&(G1.H.L.find(x=>x.me)||G1.A.L.find(x=>x.me));if(z)WD.mz={z,g,G1}}
    if(D.k==='round'){applyGame(l,G1,'reg');if(g.cup)(L.cup.res=L.cup.res||[]).push({g:g.cup.n,h:g.h,a:g.a,s:G1.s})}
    else{const m=g.m,fl=g.h!==m.a,sc=fl?[G1.s[1],G1.s[0]]:G1.s;m.g.push(sc);if(sc[0]>sc[1])m.w[0]++;else m.w[1]++;if(m.w[0]>m.bo/2)m.win=m.a;else if(m.w[1]>m.bo/2)m.win=m.b;
      const st=D.k==='cup'?L.cup:L.po,fin=st.st[st.st.length-1].fin;applyGame(l,G1,D.k==='cup'?'ex':st.st[st.st.length-1].what);
      if(fin){const F=st.fs||(st.fs={});for(const S1 of[G1.H,G1.A])for(const z of S1.L){const f=F[z.p.i]||(F[z.p.i]=[0,0,0,0,0]);f[0]++;f[1]+=z.pts+z.reb*1.1+z.ast*1.4+z.stl*2+z.blk*2-z.to-(z.fga-z.fgm)*.6;f[2]+=z.pts;f[3]+=z.reb;f[4]+=z.ast}}}}
  if(D.k==='round')L.R++;
  if(D.k==='cup')nextCup(L);if(D.k==='post'){const s=L.po.st[L.po.st.length-1];if(s.ser.every(m=>m.win!=null))nextStage(L)}
  return D}
const ser=(a,b,bo,x)=>Object.assign({a,b,bo,w:[0,0],g:[],win:null},x);
const starOf=(st,t,L)=>{const F=st.fs||{};let b=null,v=-1e9;for(const i in F){const p=PL(i);if(p&&p.t===t&&p.l===L.l&&F[i][1]>v){v=F[i][1];b=p}}if(!b)return null;const f=F[b.i];return{i:b.i,n:b.n,t:L.T[t].c,s:`${(f[2]/f[0]).toFixed(1)} pts, ${(f[3]/f[0]).toFixed(1)} reb, ${(f[4]/f[0]).toFixed(1)} ast`,me:!!b.me}};
/* the in-season cup: six group winners and two wild cards, then knock-out nights */
function startCup(L){const q=[];for(const cf of confs(2)){const gs=L.cup.grp.filter(g=>g.cf===cf.k).map(g=>cupTable(L,g)),wn=gs.map(t=>t[0]).sort((a,b)=>b.w-a.w||b.d-a.d),wc=gs.map(t=>t[1]).sort((a,b)=>b.w-a.w||b.d-a.d)[0];const s=[...wn,wc].map(x=>x.i);q.push(ser(s[0],s[3],1),ser(s[1],s[2],1))}L.cup.st=[{n:'Quarter-finals',ser:q}]}
function nextCup(L){const C=L.cup,s=C.st[C.st.length-1],w=s.ser.map(m=>m.win);if(w.length===4)C.st.push({n:'Semi-finals',ser:[ser(w[0],w[1],1),ser(w[2],w[3],1)]});else if(w.length===2)C.st.push({n:'Cup final',fin:true,ser:[ser(w[0],w[1],1)]});else{C.done=true;C.win=w[0];C.mvp=starOf(C,w[0],L);honour(L,NAMES.award.cupw,null,w[0]);if(C.mvp)give(PL(C.mvp.i),NAMES.award.cupmvp)}}
/* ---------- the postseason ---------- */
function closeRegular(L){finalAwards(L);L.ph='post';L.po={st:[]};L.po.first=order(L)[0];
  if(L.l===2){L.po.sd={};const s=[];for(const cf of confs(2)){const o=order(L,cf.k);L.po.sd[cf.k]=o.slice(0,10);s.push(ser(o[6],o[7],1,{cf:cf.k,x:'78'}),ser(o[8],o[9],1,{cf:cf.k,x:'910'}))}L.po.st.push({n:'Play-in',what:'ex',ser:s})}
  else if(L.l===1){const s=[];for(const cf of confs(1)){const o=order(L,cf.k,true),k=o.length>=8?8:4;const b=k===8?[[0,7],[3,4],[1,6],[2,5]]:[[0,3],[1,2]];b.forEach(([x,y])=>s.push(ser(o[x],o[y],1,{cf:cf.k})))}L.po.cc={};L.po.st.push({n:'Conference tournaments',what:'conf',ct:1,nt:1,ser:s})}
  else{const o=order(L).slice(0,8);L.po.st.push({n:'Quarter-finals',what:'post',nt:1,ser:[[0,7],[3,4],[1,6],[2,5]].map(([x,y])=>ser(o[x],o[y],1,{sa:x+1,sb:y+1}))})}}
const RG4=['East','West','South','Midwest'],SEED=[1,16,8,9,5,12,4,13,6,11,3,14,7,10,2,15];
function nextStage(L){const P=L.po,s=P.st[P.st.length-1],pairs=(n,o)=>{const w=s.ser,r=[];for(let i=0;i<w.length;i+=2){const a=w[i],b=w[i+1],sa=a.win===a.a?a.sa:a.sb,sb=b.win===b.a?b.sa:b.sb,f=sa!=null&&sb<sa;r.push(ser(f?b.win:a.win,f?a.win:b.win,o.bo||1,{cf:a.cf,sa:f?sb:sa,sb:f?sa:sb}))}P.st.push({n,...o,ser:r})};
  if(L.l===2){
    if(s.n==='Play-in'&&!P.pi2){P.pi2=1;const r=[];for(const cf of confs(2)){const a=s.ser.find(m=>m.cf===cf.k&&m.x==='78'),b=s.ser.find(m=>m.cf===cf.k&&m.x==='910');P.sd[cf.k][6]=a.win;r.push(ser(a.win===a.a?a.b:a.a,b.win,1,{cf:cf.k}))}P.st.push({n:'Play-in',what:'ex',ser:r});return}
    if(s.n==='Play-in'){const r=[];for(const cf of confs(2)){const sd=P.sd[cf.k];sd[7]=s.ser.find(m=>m.cf===cf.k).win;for(const[x,y]of[[0,7],[3,4],[2,5],[1,6]])r.push(ser(sd[x],sd[y],3,{cf:cf.k,sa:x+1,sb:y+1}))}P.st.push({n:'First round',what:'post',ser:r});return}
    if(s.ser.length===8)return pairs('Conference semi-finals',{bo:3,what:'post'});if(s.ser.length===4)return pairs('Conference finals',{bo:3,what:'post'});
    if(s.ser.length===2){const[a,b]=s.ser.map(m=>m.win),f=pct(L.T[b])>pct(L.T[a]);P.cw=[a,b];P.st.push({n:NAMES.award.finals,what:'post',fin:true,ser:[ser(f?b:a,f?a:b,5)]});return}}
  else if(L.l===1){
    if(s.ct){const by={};for(const m of s.ser)(by[m.cf]=by[m.cf]||[]).push(m.win);const r=[];for(const cf in by){const w=by[cf];if(w.length===1){P.cc[cf]=w[0];honour(L,`${cf} champions`,null,w[0])}else for(let i=0;i<w.length;i+=2)r.push(ser(w[i],w[i+1],1,{cf}))}
      if(r.length){P.st.push({n:'Conference tournaments',what:'conf',ct:1,nt:1,ser:r});return}
      delete L._r;const rk=ranking(L),au=Object.values(P.cc),fld=[...au];for(const i of rk)if(fld.length<64&&!fld.includes(i))fld.push(i);const rr=rate(L);fld.sort((a,b)=>rr[b]-rr[a]);P.auto=au;P.fld=fld;
      const rg=[[],[],[],[]];fld.forEach((t,i)=>{const ln=Math.floor(i/4),k=ln%2?3-i%4:i%4;rg[k][ln]=t});P.rg=rg;const ss=[];rg.forEach((g,k)=>{for(let i=0;i<16;i+=2)ss.push(ser(g[SEED[i]-1],g[SEED[i+1]-1],1,{cf:RG4[k],sa:SEED[i],sb:SEED[i+1]}))});P.st.push({n:'First round',what:'post',nt:1,mm:1,ser:ss});return}
    const nx={32:'Second round',16:'Sweet Sixteen',8:'Elite Eight',4:'Final Four',2:'National championship'}[s.ser.length];if(nx)return pairs(nx,{what:'post',nt:1,mm:1,fin:s.ser.length===2})}
  else{if(s.ser.length>1)return pairs(s.ser.length===4?'Semi-finals':'Final',{what:'post',nt:1,fin:s.ser.length===2})}
  // the last series is over
  L.ph='done';L.champ=s.ser[0].win;P.mvp=starOf(P,L.champ,L);honour(L,NAMES.award.champs[L.l],null,L.champ);if(P.mvp)give(PL(P.mvp.i),NAMES.award.fmvp[L.l]);
  const T=L.T[L.champ];if(WD.me&&T.ps.includes(WD.me))give(PL(WD.me),NAMES.award.champs[L.l])}
/* ---------- honours ---------- */
function give(p,a){if(!p)return;p.aw=p.aw||[];p.aw.push([WD.yr,a]);if(p.me&&WD.onAward)WD.onAward(a)}
function honour(L,a,p,t){(L.now=L.now||[]).push([a,p?p.n:'',t!=null?L.T[t].c:''])}
/* run a league forward until test() says stop */
function runUntil(L,test){let k=0;while(L.ph!=='done'&&!test(L)&&k++<400)playDay(L,null)}
/* the leagues you are not in keep pace with yours */
function catchUp(l){const M1=LG(l);for(const L of WD.L){if(L.l===l)continue;if(M1.ph==='done')runUntil(L,()=>false);else if(M1.ph==='post')runUntil(L,x=>x.ph==='post');else runUntil(L,x=>x.ph!=='reg'||x.R/x.N>=M1.R/M1.N)}}
