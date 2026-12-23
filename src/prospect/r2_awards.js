/* =================== NUMBERS, AWARDS, ALL-STARS ===================
   Season lines become per-game and advanced numbers here; award voters and all-star fans use the same numbers you see. */
const g_=(s,k)=>s?s[SI[k]]:0;
/* every number the tables can show, for one player's line s in league L */
function numbers(p,s,L){const T=L.T[p.t],o={gp:0};if(!s||!s[0]||!T)return o;const g=s[0],m=Math.max(1,s[2]),v=k=>s[SI[k]],t=k=>T.t[TI[k]],op=k=>T.o[TI[k]],TG=Math.max(1,T.t[0]),tm=TG*LGS[L.l].len*5,five=tm/5;
  o.gp=g;o.gs=v('gs');o.min=m/g;for(const k of['pts','reb','orb','ast','stl','blk','fgm','fga','tpm','tpa','ftm','fta','to','pf','pm'])o[k]=v(k)/g;o.drb=o.reb-o.orb;o.hi=v('hi');o.dd=v('dd');o.td=v('td');
  o.fgp=v('fga')?v('fgm')/v('fga')*100:0;o.tpp=v('tpa')?v('tpm')/v('tpa')*100:0;o.ftp=v('fta')?v('ftm')/v('fta')*100:0;o.t2p=v('fga')-v('tpa')>0?(v('fgm')-v('tpm'))/(v('fga')-v('tpa'))*100:0;
  o.efg=v('fga')?(v('fgm')+.5*v('tpm'))/v('fga')*100:0;const tsa=v('fga')+.44*v('fta');o.ts=tsa?v('pts')/(2*tsa)*100:0;o.t3r=v('fga')?v('tpa')/v('fga')*100:0;o.ftr=v('fga')?v('fta')/v('fga')*100:0;
  const share=f=>f/(m/five),tp=t('fga')+.44*t('fta')+t('to');o.usg=tp?(tsa+v('to'))*five/(m*tp)*100:0;
  o.orp=share(v('orb'))/(t('orb')+op('reb')-op('orb')||1)*100;o.drp=share(v('reb')-v('orb'))/(op('orb')+t('reb')-t('orb')||1)*100;o.rbp=share(v('reb'))/(t('reb')+op('reb')||1)*100;
  const fgOn=m/five*t('fgm')-v('fgm');o.asp=fgOn>0?Math.min(70,v('ast')/fgOn*100):0;o.stp=share(v('stl'))/(op('poss')||1)*100;o.blp=share(v('blk'))/(op('fga')-op('tpa')||1)*100;o.top=tsa+v('to')?v('to')/(tsa+v('to'))*100:0;o.atr=v('to')?v('ast')/v('to'):v('ast');
  const po=t('poss')||1,on=m/five*po,h=x=>x/on*100;
  /* box plus-minus, before the team adjustment, using position-weighted box numbers per 100 possessions */
  const q=POSX.indexOf(p.p)/4,w=(a,b)=>a+(b-a)*q;o._b=h(v('pts'))*.86+h(v('tpm'))*.39+h(v('ast'))*w(.58,1.03)-h(v('to'))*.96+h(v('orb'))*w(.61,.18)+h(v('reb')-v('orb'))*w(.12,.18)+h(v('stl'))*w(1.37,1)+h(v('blk'))*w(1.33,.7)-h(v('pf'))*.37-h(v('fga'))*w(.56,.78)-h(v('fta'))*w(.25,.34)+(p.d-L.davg)*.09;
  o._m=m;o.gsc=(v('pts')+.4*v('fgm')-.7*v('fga')-.4*(v('fta')-v('ftm'))+.7*v('orb')+.3*(v('reb')-v('orb'))+v('stl')+.7*v('ast')+.7*v('blk')-.4*v('pf')-v('to'))/g;
  /* efficiency rating: linear weights per minute, scaled later so the league average is 15 */
  o._p=(v('pts')*1.02+v('ast')*.67+v('reb')*.55+v('orb')*.35+v('stl')*1.25+v('blk')*.9-v('to')*1.05-(v('fga')-v('fgm'))*.72-(v('fta')-v('ftm'))*.38-v('pf')*.36)/m;
  o.ort=0;o.drt=0;return o}
/* numbers for everyone in a league; season 'S' or postseason 'Q' */
function table(L,key='S'){L._v=L._v||{};if(L._v[key])return L._v[key];const M2=new Map();let wm=0,wp=0;const per=[];
  for(const T of L.T){const row=[];for(const i of T.ps){const p=PL(i);if(!p||!p[key])continue;const o=numbers(p,p[key],L);if(!o.gp)continue;row.push([p,o]);wm+=o._m;wp+=o._p*o._m}
    const tm=row.reduce((a,x)=>a+x[1]._m,0)||1,po=T.t[1]||1,net=(T.t[2]-T.o[2])/(po)*100,raw=row.reduce((a,x)=>a+x[1]._b*x[1]._m,0)/tm,adj=net/5*1.2-raw,ortg=T.t[2]/po*100,drtg=T.o[2]/(T.o[1]||1)*100;
    for(const[p,o]of row){o.bpm=clamp((o._b+adj)*(o._m/(o._m+90)),-12,16);o.ort=Math.round(clamp(ortg+(o.ts-56)*1.1+(o.asp-14)*.25-(o.top-12)*.5+(o.usg-20)*.12,70,145));o.drt=Math.round(clamp(drtg-(p.d-L.davg)*.22-(o.stp-1.5)*1.3-(o.blp-2)*.35-(o.drp-13)*.12,82,130));o.net=o.ort-o.drt;
      const sh=o._m/Math.max(1,(key==='S'?T.t[0]:o.gp)*LGS[L.l].len);o.vorp=(o.bpm+2)*sh*(key==='S'?T.t[0]:o.gp)/(L.N0||L.N);o.ws48=clamp(.1+o.bpm*.0175,-.1,.4);o.ws=o.ws48*o._m/48;M2.set(p.i,o)}}
  const av=wm?wp/wm:1;for(const o of M2.values())o.per=clamp(15*o._p/av,0,45);
  return L._v[key]=M2}
const num=(p,key='S')=>table(LG(p.l),key).get(p.i)||{gp:0};
const eligible=(p,o,L,f=.72)=>o.gp>=Math.floor(L.R*f)&&o.gp>0;
const isRook=p=>p.y===0;
/* what voters see: how good a season it has been */
function caseFor(k,p,o,L){const T=L.T[p.t],wp=pct(T);if(k==='mvp')return o.bpm*2.3+o.pts*.42+(o.ast+o.reb)*.22+(wp-.5)*(L.l===2?26:L.l===1?15:13)+(p.r-L.avg)*.12;
  if(k==='dpoy'){const dr=T.o[2]/(T.o[1]||1)*100;return(p.d-L.davg)*.42+o.stl*2+o.blk*2.1+(o.reb-o.orb)*.22-(dr-(L._dr||105))*.32+o.min*.05}
  if(k==='roy')return o.pts*.8+o.reb*.5+o.ast*.6+o.bpm*.7+(wp-.5)*5;
  if(k==='six')return o.pts*.85+o.reb*.35+o.ast*.45+o.bpm*.6+(wp-.5)*8;
  if(k==='mip'){const h=p.h.filter(x=>x[1]===L.l).slice(-1)[0];if(!h||h[0]!==WD.yr-1)return-99;return(o.pts-h[5])*1.5+(o.reb-h[6])*.8+(o.ast-h[7])*.9+o.pts*.22+o.bpm*.3-(p.y===1?2.5:0)-(p.a>27?6:0)-(p.y>7?4:0)}
  return 0}
const AWK=[['mvp','mvp',[10,7,5,3,1]],['dpoy','dpoy',[5,3,1]],['roy','roy',[5,3,1]],['six','six',[5,3,1]],['mip','mip',[5,3,1]]];
const awardName=(k,l)=>NAMES.award[k][l];
/* a hundred voters fill in ballots; the noise keeps close races close, the seed keeps today's race the same all day */
function race(L,k,n=5){const V=table(L);L._dr=L.T.reduce((a,T)=>a+(T.o[1]?T.o[2]/T.o[1]*100:105),0)/L.T.length;const pool=[];
  for(const T of L.T)for(const i of T.ps){const p=PL(i),o=V.get(i);if(!o||!eligible(p,o,L,L.R<L.N*.5?.6:.76))continue;if(k==='roy'&&!isRook(p))continue;if(k==='six'&&o.gs>o.gp*.45)continue;if(k==='mip'&&(L.l===2?p.y<1:p.y<1))continue;pool.push([p,caseFor(k,p,o,L),o])}
  pool.sort((a,b)=>b[1]-a[1]);const top=pool.filter(x=>x[1]>-50).slice(0,9);if(!top.length)return[];const R=seeded(L.seed+L.R*31+k.charCodeAt(0)*977+k.length),pts=AWK.find(a=>a[0]===k)[2],sd=k==='mvp'?2.7:1.7,g=()=>{let s=0;for(let i=0;i<6;i++)s+=R();return(s-3)*1.41};
  const tot=top.map(x=>({p:x[0],o:x[2],pts:0,first:0,c:x[1]}));for(let v=0;v<100;v++){tot.map(x=>[x,x.c+g()*sd]).sort((a,b)=>b[1]-a[1]).slice(0,pts.length).forEach(([x],i)=>{x.pts+=pts[i];if(!i)x.first++})}
  tot.sort((a,b)=>b.pts-a.pts||b.c-a.c);tot.forEach(x=>x.share=x.pts/(pts[0]*100));return tot.slice(0,n)}
/* All-League teams of five: three offensive (two in the academy), two defensive, one or two rookie */
function teamsOf(L,k,sets){const V=table(L);race(L,'dpoy');const pool=[];for(const T of L.T)for(const i of T.ps){const p=PL(i),o=V.get(i);if(!o||!eligible(p,o,L,L.R<L.N*.5?.6:.76)||k==='roy'&&!isRook(p))continue;pool.push([p,caseFor(k,p,o,L),o])}
  pool.sort((a,b)=>b[1]-a[1]);const out=[];for(let i=0;i<sets;i++)out.push(pool.slice(i*5,i*5+5).map(x=>x[0]));return out}
const line3=o=>`${o.pts.toFixed(1)} pts · ${o.reb.toFixed(1)} reb · ${o.ast.toFixed(1)} ast`,lineD=o=>`${o.stl.toFixed(1)} stl · ${o.blk.toFixed(1)} blk · ${o.reb.toFixed(1)} reb`;
/* end of the regular season: the votes are counted for real and written into the record book */
function finalAwards(L){const rec={yr:WD.yr,races:{},teams:{}},l=L.l;const keep=x=>({i:x.p.i,n:x.p.n,t:L.T[x.p.t].c,pts:x.pts,first:x.first,share:+x.share.toFixed(3),s:line3(x.o),d:lineD(x.o),me:x.p.me?1:0});
  for(const[k]of AWK){const r=race(L,k);rec.races[k]=r.map(keep);if(r[0]){give(r[0].p,awardName(k,l))}}
  const nm=p=>({i:p.i,n:p.n,t:L.T[p.t].c,me:p.me?1:0});const sets=(k,cfg,lbl)=>{const T=teamsOf(L,k,cfg);rec.teams[k]=T.map(t=>t.map(nm));T.forEach((t,i)=>t.forEach(p=>give(p,lbl+(cfg>1?` (${['1st','2nd','3rd'][i]} team)`:''))))};
  sets('mvp',l===0?2:3,NAMES.award.all[l]);sets('dpoy',l===2?2:1,NAMES.award.alld[l]);sets('roy',l===2?2:1,NAMES.award.allr[l]);
  const V=table(L);rec.lead={};for(const k of['pts','reb','ast','stl','blk']){let b=null;for(const[i,o]of V){const p=PL(i);if(eligible(p,o,L)&&(!b||o[k]>b.v))b={i,n:p.n,t:L.T[p.t].c,v:o[k]}}if(b){rec.lead[k]={...b,v:b.v.toFixed(1)};if(k==='pts')give(PL(b.i),`${NAMES.lgs[l]} scoring champion`)}}
  L.aw=rec}
/* ---------- all-star voting: millions of fan votes, piling up week by week ---------- */
function fame(p,o,L){const T=L.T[p.t],c=caseFor('mvp',p,o,L);return Math.exp((c+ (p.r-L.avg)*.35)*.07)*(1+(p.y>9&&p.r>L.avg+10?.55:0))*(1+(pct(T)-.5)*.5)*(p.me?1.15:1)}
const VOTE0=[500,25e3,62e3];
function votes(L){const V=table(L),at=LGS[L.l].as,g=clamp(L.R/at,.02,1),out={};for(const s of sides(L.l))out[s.k]=[];for(const T of L.T)for(const i of T.ps){const p=PL(i),o=V.get(i);if(!o||o.gp<L.R*.5)continue;const R=seeded(L.seed+p.i*7919),n=(.8+R()*.4)*VOTE0[L.l]*fame(p,o,L)*Math.pow(g,1.25);out[sideOf(L.l,T)].push({p,o,v:Math.round(n)})}
  for(const k in out)out[k].sort((a,b)=>b.v-a.v);return out}
const sides=l=>NAMES.sides[l],sideOf=(l,T)=>{const c=confs(l).find(c=>c.k===T.cf);return c?c.side:sides(l)[0].k};
function pickStars(L){const V=votes(L),A1=L.as={votes:{},sq:{},cap:{},done:false};for(const s of sides(L.l)){const all=V[s.k];A1.votes[s.k]=all.slice(0,12).map(x=>[x.p.i,x.v]);const st=all.slice(0,5),rest=all.slice(5).sort((a,b)=>caseFor('mvp',b.p,b.o,L)-caseFor('mvp',a.p,a.o,L)).slice(0,7);A1.sq[s.k]=[...st,...rest].map(x=>x.p.i);A1.cap[s.k]=st[0]&&st[0].p.i}
  const tb=table(L),pool=f=>{const r=[];for(const T of L.T)for(const i of T.ps){const p=PL(i),o=tb.get(i);if(o&&o.gp>=L.R*.45&&f(p,o))r.push([p,o])}return r};
  const y=pool(p=>L.l===2?p.y<=1:p.y===0).sort((a,b)=>caseFor('roy',b[0],b[1],L)-caseFor('roy',a[0],a[1],L)).slice(0,20).map(x=>x[0].i);A1.rs=[y.filter((x,i)=>i%4===0||i%4===3),y.filter((x,i)=>i%4===1||i%4===2)];
  const me=PL(WD.me),mo=me&&me.l===L.l?tb.get(me.i):null;
  const th=pool((p,o)=>o.tpa>=(L.l===2?4:2.2)).sort((a,b)=>b[1].tpm*2+b[1].tpp*.22+b[0].sh*.3-a[1].tpm*2-a[1].tpp*.22-a[0].sh*.3).map(x=>x[0].i);let tf=th.slice(0,8);if(mo&&mo.gp&&!tf.includes(me.i)&&(th.indexOf(me.i)>-1&&th.indexOf(me.i)<30||G.sk.sht>=me.r+2))tf[7]=me.i;A1.tp={f:tf};
  const dk=pool(p=>p.a<=(L.l===2?27:25)&&p.p!=='C'&&!p.me).map(x=>[x[0].i,x[0].d*.12+x[0].r*.16-x[0].tt*.05+Math.random()*9]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);let df=dk.slice(0,4);if(mo&&mo.gp&&G.sk.ath>=[48,58,68][L.l])df[3]=me.i;A1.dk={f:df};
  for(const k in A1.sq)A1.sq[k].forEach(i=>give(PL(i),NAMES.award.star[L.l]))}
/* one round of the shoot-out: five racks of five, the last ball of each worth two: 30 at most */
const tpScore=p=>{let s=0;const c=clamp(.5+p.sh*.022+(p.tt-40)*.0012+gauss()*.05,.28,.82);for(let r=0;r<5;r++)for(let b=0;b<5;b++)if(Math.random()<c)s+=b===4?2:1;return s};
const starTeam=ids=>{const L0=ids.map(PL).filter(Boolean);const o=L0.slice(0,12);return o.map((p,j)=>({p,m:[27,26,25,24,23,20,19,18,17,15,14,12][j]||8,st:j<5}))};
function exSim(l,ta,tb,A1,B1){const L0={...LGS[l],pace:LGS[l].pace*1.06,b2:LGS[l].b2+.07,b3:LGS[l].b3+.03,fr:.03},LL=LG(l),scale=x=>{const s=x.reduce((a,c)=>a+c.m,0),k=LGS[l].len*5/s;return x.map(c=>({...c,m:c.m*k}))};const H=mkSide(l,ta,{list:scale(starTeam(A1))}),A2=mkSide(l,tb,{list:scale(starTeam(B1))});H.off=A2.off=H.def=A2.def=0;
  for(let i=0;i<L0.pace;i++){possess(H,A2,L0,LL,0);possess(A2,H,L0,LL,0)}while(H.t[2]===A2.t[2]){possess(H,A2,L0,LL,0);possess(A2,H,L0,LL,0)}endGame(H,A2,L0,0);return{H,A:A2,s:[H.t[2],A2.t[2]],ot:0}}
const bestLine=(G1)=>{const S1=G1.s[0]>G1.s[1]?G1.H:G1.A;return S1.L.slice().sort((a,b)=>b.pts+b.reb+b.ast*1.3-a.pts-a.reb-a.ast*1.3)[0]};
const starSides=l=>sides(l).map(s=>({c:s.c,n:s.n,k:s.col,cf:s.k,t:[],q:0,ps:[]})),rookSides=l=>[{c:'SUN',n:'Team Sunrise',k:'#e0662b',ps:[]},{c:'TID',n:'Team Tide',k:'#2467c9',ps:[]}];
/* plays whatever part of the weekend has not been played yet */
function weekendPart(L,part){const A1=L.as,l=L.l;
  if(part==='rs'&&!A1.rg){const[a,b]=rookSides(l),g=exSim(l,a,b,A1.rs[0],A1.rs[1]);saveEx(L,'rg',g,NAMES.award.rsmvp[l])}
  if(part==='tp'&&!A1.tp.w)finishThree(L,{});
  if(part==='dk'&&!A1.dk.w)finishDunk(L,{});
  if(part==='g'&&!A1.g){const[a,b]=starSides(l),K=sides(l),g=exSim(l,a,b,A1.sq[K[0].k],A1.sq[K[1].k]);saveEx(L,'g',g,NAMES.award.asmvp[l])}}
function saveEx(L,k,g,aw){const m=bestLine(g),slim=S1=>S1.L.map(z=>[z.id,z.min,z.pts,z.reb,z.ast,z.tpm,z.stl,z.blk]);L.as[k]={s:g.s,mvp:m.id,ln:`${m.pts} pts, ${m.reb} reb, ${m.ast} ast`,b:[slim(g.H),slim(g.A)]};give(PL(m.id),aw)}
/* your: {r1,fin} are your own scores where you played them */
function finishThree(L,your){const T=L.as.tp,me=WD.me;T.r1=T.f.map(i=>i===me&&your.r1!=null?your.r1:tpScore(PL(i)));const o=T.f.map((i,j)=>[i,T.r1[j]+Math.random()*.4]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]);T.fi=o;T.fs=null;if(your.r1!=null&&o.includes(me)&&your.fin==null)return'final';T.fs=o.map(i=>i===me&&your.fin!=null?your.fin:tpScore(PL(i)));T.w=o[T.fs.map((s,j)=>s+Math.random()*.4).reduce((b,s,j,a)=>s>a[b]?j:b,0)];give(PL(T.w),NAMES.award.three[L.l]);return'done'}
const dunkScore=p=>{let s=0;const b=clamp(7.4+(p.d-60)*.02+gauss()*.8,6,9.6);for(let i=0;i<5;i++)s+=clamp(Math.round(b+gauss()*.6),6,10);return s};
function finishDunk(L,your){const D=L.as.dk,me=WD.me,two=p=>dunkScore(p)+dunkScore(p);D.r1=D.f.map(i=>i===me&&your.r1!=null?your.r1:two(PL(i)));const o=D.f.map((i,j)=>[i,D.r1[j]+Math.random()*.4]).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0]);D.fi=o;D.fs=null;if(your.r1!=null&&o.includes(me)&&your.fin==null)return'final';D.fs=o.map(i=>i===me&&your.fin!=null?your.fin:two(PL(i)));D.w=D.fs[0]===D.fs[1]?pick(o):D.fs[0]>D.fs[1]?o[0]:o[1];give(PL(D.w),NAMES.award.dunk[L.l]);return'done'}
function playWeekend(L){if(!L.as)pickStars(L);for(const k of['rs','tp','dk','g'])weekendPart(L,k);L.as.done=true;honour(L,NAMES.award.asmvp[L.l],PL(L.as.g.mvp),null)}
