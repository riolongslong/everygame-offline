/* =================== FROM ONE SEASON TO THE NEXT ===================
   Players age, improve, decline and retire; contracts end; the draft moves college stars to the pros;
   colleges recruit from the academies; new teenagers arrive. */
/* a season line kept for the player page: [year, league, team, games, minutes, points, rebounds, assists, FG%, 3P%, steals, blocks] */
function archive(L){const V=table(L);for(const T of L.T)for(const i of T.ps){const p=PL(i),o=V.get(i);if(!o||!o.gp)continue;p.h.push([WD.yr,L.l,T.c,o.gp,+o.min.toFixed(1),+o.pts.toFixed(1),+o.reb.toFixed(1),+o.ast.toFixed(1),+o.fgp.toFixed(1),+o.tpp.toFixed(1),+o.stl.toFixed(1),+o.blk.toFixed(1)]);if(p.h.length>(p.me?30:6))p.h.shift()}
  const R=L.aw||{races:{},teams:{},lead:{}};L.hon.push({yr:WD.yr,champ:L.champ!=null?L.T[L.champ].c:'',fmvp:L.po&&L.po.mvp?[L.po.mvp.n,L.po.mvp.t,L.po.mvp.s]:null,cup:L.cup&&L.cup.win!=null?L.T[L.cup.win].c:null,
    w:Object.fromEntries(Object.entries(R.races).map(([k,r])=>[k,r[0]?[r[0].n,r[0].t,k==='dpoy'?r[0].d:r[0].s,r[0].me]:null])),first:(R.teams.mvp||[])[0],as:L.as&&L.as.g?[PL(L.as.g.mvp)?PL(L.as.g.mvp).n:'']:null,tp:L.as&&L.as.tp&&PL(L.as.tp.w)?PL(L.as.tp.w).n:'',dk:L.as&&L.as.dk&&PL(L.as.dk.w)?PL(L.as.dk.w).n:''});if(L.hon.length>25)L.hon.shift()}
/* a year older: the young climb towards their ceiling, the old slip */
function age(p,o){const a=p.a;p.a++;if(p.me)return;const sc=clamp((102-p.r)/30,.25,1.15),hs=o&&o.min?clamp(o.min/28,.45,1.15):.6;let g;
  if(p.l===2){g=a<=20?2.6:a<=22?2.1:a<=24?1.3:a<=26?.6:a<=29?.05:a<=31?-.7:a<=33?-1.5:a<=35?-2.4:-3.4;if(g>0)g*=sc*hs*(p.r>=p.pt?.35:1);g+=gauss()*(a<25?1.5:1.1)*Math.min(1,sc+.15)}
  else g=(a<=18?2.9:a<=20?2.5:1.7)*hs*(p.r>=p.pt?.4:1)+gauss()*1.6;
  const r0=p.r;p.r=Math.round(clamp(p.r+g,30,98));const d=p.r-r0;p.d=Math.round(clamp(p.d+d*.8+gauss()*.8-(a>32?.4:0),30,99));p.u=Math.round(clamp(p.u*(1+d*.022),14,99))}
/* moving up a league keeps the rating but resets the tendencies to the new level of company */
function moveTo(p,l,t,y,c){if(p.t!=null&&LG(p.l).T[p.t])LG(p.l).T[p.t].ps=LG(p.l).T[p.t].ps.filter(i=>i!==p.i);const up=l>p.l;p.l=l;p.t=t;p.y=y;p.c=c||1;p.ij=0;if(up&&!p.me){p.u=clamp(Math.round(p.u*.82),14,90);p.rb=clamp(Math.round(p.rb*.95),10,80)}LG(l).T[t].ps.push(p.i)}
function drop(p){if(p.t!=null){const T=LG(p.l).T[p.t];if(T)T.ps=T.ps.filter(i=>i!==p.i)}if(!p.me)delete WD.P[p.i];else p.t=null}
const need=(T)=>{const c={PG:0,SG:0,SF:0,PF:0,C:0};for(const i of T.ps){const p=PL(i);if(p)c[p.p]+=clamp((p.r-60)/12,.2,2.4)}return c};
/* how scouts see a college player */
const scout=(p,o)=>p.r+(23-p.a)*1.15+(p.pt-p.r)*.28+(o&&o.gp?clamp((o.bpm)*.28+(o.pts-10)*.12,-2,4):0);
/* the mock draft: this year's college players, best first */
function mockDraft(){const L=LG(1),V=table(L),r=[];for(const T of L.T)for(const i of T.ps){const p=PL(i);if(p)r.push([p,scout(p,V.get(i))])}return r.sort((a,b)=>b[1]-a[1])}
const mockPick=p=>{const m=mockDraft().map(x=>x[0]);let n=1;for(const q of m){if(q===p)return n;const k=m.indexOf(q);if(q.y>=3||k<45)n++}return 99};
function draftOrder(){const L=LG(2),post=new Set();if(L.po&&L.po.sd)for(const cf in L.po.sd)L.po.sd[cf].slice(0,8).forEach(i=>post.add(i));const o=order(L).reverse(),lot=o.filter(i=>!post.has(i)),rest=o.filter(i=>post.has(i));
  // the lottery: the worst records have the best chance of the first four picks
  const w=[14,14,14,12.5,10.5,9,7.5,6,4.5,3,2,1.5,1,.5],pool=lot.map((t,i)=>[t,w[i]||.5]),top=[];while(top.length<4&&pool.length){let x=Math.random()*pool.reduce((a,c)=>a+c[1],0),k=0;while(k<pool.length-1&&(x-=pool[k][1])>0)k++;top.push(pool.splice(k,1)[0][0])}
  return{first:[...top,...pool.map(x=>x[0]),...rest],second:o,lot:lot.length}}
/* ---------- free agency money ---------- */
const salary=r=>Math.round(clamp(1.3+Math.pow(Math.max(0,r-60)/36,2.1)*58,1.3,62)*10)/10;
/* the whole summer. ch: what you decided: {k:'stay'} {k:'college',t} {k:'draft'} {k:'sign',t,c} {k:'trade',t} */
function summer(ch){const me=PL(WD.me),l0=me.l,NB=LG(2),NC=LG(1),AC=LG(0);const Vs=WD.L.map(L=>table(L));
  const mock=mockDraft(),ord=draftOrder(),out={};
  for(const L of WD.L)archive(L);
  for(const L of WD.L)L.T.forEach(T=>T.ps.slice().forEach(i=>{const p=PL(i);if(p)age(p,Vs[L.l].get(i))}));
  // ----- the pros: retirements and expiring deals
  const fa=[];for(const T of NB.T)for(const i of T.ps.slice()){const p=PL(i);if(!p||p.me)continue;p.y++;p.c--;if(p.a>=34&&Math.random()<clamp((p.a-33)*.13-(p.r-68)*.03,0,.95)||p.a>=43||p.r<60&&p.a>26){if(p.r>=78||p.aw.length>4)(out.ret=out.ret||[]).push([p.n,T.c,p.a]);drop(p);continue}
    if(p.c<=0){if(Math.random()<(p.r>=84?.78:.55))p.c=ri(1,4);else{T.ps=T.ps.filter(x=>x!==i);fa.push(p);p.t=null}}}
  // ----- a few trades, like for like
  out.tr=[];for(let k=0;k<7;k++){const a=ri(0,29),b=ri(0,29);if(a===b)continue;const x=pick(NB.T[a].ps.map(PL).filter(p=>p&&!p.me&&p.r>=70&&p.r<91)),y=x&&NB.T[b].ps.map(PL).filter(p=>p&&!p.me&&Math.abs(p.r-x.r)<=2&&p.p!==x.p)[0];if(!x||!y)continue;moveTo(x,2,b,x.y,x.c);moveTo(y,2,a,y.y,y.c);out.tr.push([x.n,NB.T[a].c,NB.T[b].c,y.n])}
  if(l0===2){me.y++;me.c--;if(ch.k==='sign'){moveTo(me,2,ch.t,me.y,ch.c)}else if(ch.k==='trade')moveTo(me,2,ch.t,me.y,Math.max(1,me.c))}
  // ----- the draft
  const cls=[];for(const[p,s]of mock){if(!PL(p.i))continue;if(p.me){if(ch.k==='draft')cls.push([p,s]);continue}const rk=mock.findIndex(x=>x[0]===p);if(p.y>=3||rk<32&&Math.random()<.92||rk<60&&Math.random()<.4)cls.push([p,s])}
  cls.sort((a,b)=>b[1]-a[1]);const prof=cls.slice(0,110).map(x=>x[0]);out.dr=[];const picks=[...ord.first.map((t,i)=>[i+1,t]),...ord.second.map((t,i)=>[31+i,t])];
  for(const[n,t]of picks){if(!prof.length)break;const T=NB.T[t],nd=need(T),av=Object.values(nd).reduce((a,c)=>a+c,0)/5;const best=prof.slice(0,n<=10?3:5).map((p,i)=>[p,-i*2.2+(av-nd[p.p])*.9+Math.random()*1.4]).sort((a,b)=>b[1]-a[1])[0][0];prof.splice(prof.indexOf(best),1);
    const from=NC.T[best.t].c;const r=best.r;moveTo(best,2,t,0,n<=30?4:2);if(!best.me)best.r=Math.round(clamp(Math.max(best.r,60)+(n<=3?rnd(0,2):0),58,80));best.dp=[WD.yr+1,n,T.c];out.dr.push([n,T.c,best.n,best.p,from,best.me?1:0,r])}
  if(ch.k==='draft'&&me.l===1){const t=NB.T.map((T,i)=>[i,T.ps.length+Math.random()]).sort((a,b)=>a[1]-b[1])[0][0];moveTo(me,2,t,0,2);me.dp=[WD.yr+1,0,NB.T[t].c]}
  // seniors who were not picked move on from the game
  for(const T of NC.T)for(const i of T.ps.slice()){const p=PL(i);if(p&&!p.me&&p.y>=3)drop(p)}
  // ----- sign the free agents: teams with the most room choose first
  fa.sort((a,b)=>b.r-a.r);for(const p of fa){const c=NB.T.map((T,i)=>[i,T.ps.length<15?(need(T)[p.p]*-1.3)+gauss()*1.1-T.ps.length*.12+(p.r>80?pct(T)*1.5:0):-99]).sort((a,b)=>b[1]-a[1])[0];if(c[1]<-90){drop(p);continue}p.t=c[0];p.c=ri(1,4);NB.T[c[0]].ps.push(p.i);if(p.r>=80)(out.fa=out.fa||[]).push([p.n,NB.T[c[0]].c,p.r])}
  NB.T.forEach((T,i)=>{const ps=T.ps.map(PL).sort((a,b)=>b.r+(b.y===0?6:0)-a.r-(a.y===0?6:0));for(const p of ps.slice(15))if(!p.me)drop(p);fillTeam(2,i)});
  // ----- college: a year on, transfers, then recruits from the academies
  for(const T of NC.T)for(const i of T.ps){const p=PL(i);if(!p.me)p.y++}
  if(l0===1&&ch.k!=='draft')me.y++;
  const all=[];NC.T.forEach((T,t)=>T.ps.forEach(i=>{const p=PL(i);if(!p.me&&Math.random()<.16)all.push([p,t])}));
  for(const[p,t]of all){const T=NC.T.map((x,i)=>[i,-Math.abs(x.q+2-p.r)+gauss()*2-(x.ps.length>=10?30:0)-(i===t?50:0)]).sort((a,b)=>b[1]-a[1])[0];if(T[1]>-12)moveTo(p,1,T[0],p.y)}
  if(ch.k==='college')moveTo(me,1,ch.t,0);
  const rec=[];for(const T of AC.T)for(const i of T.ps.slice()){const p=PL(i);if(p.me)continue;p.y++;if(p.y>=2)rec.push(p)}
  rec.sort((a,b)=>b.r-a.r);const pres=NC.T.map((T,i)=>[i,T.q+gauss()*3]).sort((a,b)=>b[1]-a[1]);
  rec.forEach((p,k)=>{let t=null;for(const[i]of pres){if(NC.T[i].ps.length<10&&!NC.T[i]._rc){t=i;break}}if(t==null){pres.forEach(x=>NC.T[x[0]]._rc=0);t=(pres.find(x=>NC.T[x[0]].ps.length<10)||[])[0]}if(t==null||k>70){drop(p);return}p.a=18;p.r=Math.round(clamp(p.r+rnd(0,4),40,74));moveTo(p,1,t,0);NC.T[t]._rc=1});NC.T.forEach(T=>{delete T._rc});
  NC.T.forEach((T,i)=>{T.q=clamp(T.q+gauss()*1+(NAMES.teams[1][i][5]-T.q)*.25+(rate(NC)[i]>18?.5:0),44,70);
    // one or two blue-chip freshmen find the biggest programmes
    if(T.q>60&&T.ps.length<10&&Math.random()<.6)mkPlayer(1,i,{a:18,y:0,r:Math.round(rnd(T.q,T.q+9)),pt:ri(80,94),p:pick(POSX),c:4});while(T.ps.length>11){const p=T.ps.map(PL).filter(p=>!p.me).sort((a,b)=>a.r-b.r)[0];drop(p)}fillTeam(1,i)});
  // ----- academy: a new intake
  if(l0===0&&ch.k==='stay')me.y++;AC.T.forEach((T,i)=>{T.q=clamp(T.q+gauss()+(NAMES.teams[0][i][5]-T.q)*.3,36,52);fillTeam(0,i)});
  WD.yr++;WD.dr={yr:WD.yr,list:out.dr,lot:ord.lot};WD.sum=out;for(const L of WD.L){L.now=[];initSeason(L)}return out}
/* ---------- where you can go ---------- */
function collegeOffers(){const me=PL(WD.me),NC=LG(1),o=num(me),s=me.r+(o.gp?clamp(o.bpm*.5,-3,5):0)+(me.aw.filter(a=>a[0]===WD.yr).length?2:0);/* the better you are, the bigger the programmes that call */
  const c=NC.T.map((T,i)=>[i,T.q,s+7-T.q]).filter(x=>x[2]>-1.5&&x[2]<11).sort(()=>Math.random()-.5);c.sort((a,b)=>b[1]-a[1]);const out=[];const step=Math.max(1,Math.floor(Math.min(c.length,34)/6));for(let i=0;i<c.length&&out.length<6;i+=step)out.push(c[i][0]);if(!out.length)NC.T.map((T,i)=>[i,T.q]).sort((a,b)=>a[1]-b[1]).slice(0,4).forEach(x=>out.push(x[0]));return out}
const roleAt=(l,t,r)=>{const q=LG(l).T[t].ps.map(PL).filter(p=>p&&!p.me).filter(p=>p.r>=r).length;return q<1?'Go-to star':q<5?'Starter':q<7?'Sixth man':'Bench role'};
function proOffers(){const me=PL(WD.me),NB=LG(2),o=num(me),c=NB.T.map((T,i)=>[i,-need(T)[me.p]*2+gauss()*2+pct(T)*2]).filter(x=>x[0]!==me.t).sort((a,b)=>b[1]-a[1]).slice(0,me.r>=84?5:me.r>=74?4:3);return[me.t,...c.map(x=>x[0])].map(t=>({t,c:ri(2,4),sal:Math.round(salary(me.r+(o.gp?clamp(o.bpm*.4,-2,4):0))*rnd(.92,1.1)*10)/10}))}
/* ---------- saving: the world packs into short arrays ---------- */
function packWorld(w){const P=Object.values(w.P).map(p=>[p.i,p.n,p.p,p.a,p.num,p.r,p.y,p.l,p.t,p.ij,p.c,p.h,p.aw,[p.u,p.tt,p.as,p.rb,p.st,p.bk,p.sh,p.d,p.pt],p.S,p.Q,p.me?1:0,p.dp||0]);const L=w.L.map(l=>{const o={...l};delete o._v;delete o._r;delete o._rk;delete o._dr;return o});return{yr:w.yr,nid:w.nid,me:w.me,dr:w.dr,sum:w.sum,P,L}}
function unpackWorld(d){const P={},used={};for(const a of d.P){const[i,n,p,ag,num,r,y,l,t,ij,c,h,aw,z,S1,Q1,me,dp]=a,o={i,n,p,a:ag,num,r,y,l,t,ij,c,h,aw,u:z[0],tt:z[1],as:z[2],rb:z[3],st:z[4],bk:z[5],sh:z[6],d:z[7],pt:z[8],S:S1,Q:Q1};if(me)o.me=true;if(dp)o.dp=dp;P[i]=o;used[n]=1}return{yr:d.yr,nid:d.nid,me:d.me,dr:d.dr,sum:d.sum,P,L:d.L,used}}
