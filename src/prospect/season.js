/* Season check, no browser: builds the world and plays whole seasons through the real engine.
   node src/prospect/season.js [years]   prints league averages, leaders, award races, bracket, draft and timings. */
const fs=require('fs'),vm=require('vm'),D=__dirname+'/',Y=+process.argv[2]||1;
const src=`const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const gauss=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};let G={sk:{sht:50,hnd:50,ath:50,pas:50,sta:50}};
`+['r0_names.js','r1_engine.js','r2_awards.js','r3_years.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+`
const Y=${Y};
const now=()=>performance.now(),f1=x=>x.toFixed(1);
let t0=now();buildWorld();console.log('build ms',Math.round(now()-t0),'players',Object.keys(WD.P).length);
const me=mkPlayer(0,0,{n:'Test Player',p:'SF',a:16,y:0,r:46,me:true});WD.me=me.i;
for(let y=0;y<Y;y++){t0=now();for(const L of WD.L){let k=0;while(L.ph!=='done'&&k++<600)playDay(L,null)}const ms=Math.round(now()-t0);
 console.log('\\n==== '+seasonName()+' season ms',ms);
 for(const L of WD.L){const T=L.T,g=T.reduce((a,t)=>a+t.t[0],0),s=k=>T.reduce((a,t)=>a+t.t[TI[k]],0);console.log(NAMES.lgs[L.l],'pts',f1(s('pts')/g),'FG',f1(s('fgm')/s('fga')*100),'3P',f1(s('tpm')/s('tpa')*100),'3PA',f1(s('tpa')/g),'FTA',f1(s('fta')/g),'reb',f1(s('reb')/g),'ast',f1(s('ast')/g),'stl',f1(s('stl')/g),'blk',f1(s('blk')/g),'to',f1(s('to')/g),'pf',f1(s('pf')/g),'| avg r',f1(L.avg));
  const o=order(L);console.log(' best',o.slice(0,6).map(i=>T[i].c+' '+T[i].w+'-'+T[i].l+' '+f1(diff(T[i]))).join(', '),'| worst',o.slice(-3).map(i=>T[i].c+' '+T[i].w+'-'+T[i].l).join(', '));
  const V=table(L),R=k=>[...V].filter(([i,o])=>eligible(PL(i),o,L)).sort((a,b)=>b[1][k]-a[1][k]).slice(0,5).map(([i,o])=>PL(i).n+' '+f1(o[k])).join(', ');for(const k of L.l?['pts','reb','ast','stl','blk','per','bpm','ws','ts','usg']:['pts','bpm'])console.log('  '+k+':',R(k));
  for(const k in L.aw.races)console.log('  '+k+':',L.aw.races[k].map(x=>x.n+' '+x.t+' '+x.pts+'('+x.first+')').join(', '));
  console.log('  champ',T[L.champ].c,L.po.mvp&&L.po.mvp.n,L.cup&&L.cup.win!=null?'cup '+T[L.cup.win].c:'','AS',L.as.g.s.join('-'),PL(L.as.g.mvp).n,'3pt',PL(L.as.tp.w).n,L.as.tp.r1.join(','),'dunk',PL(L.as.dk.w).n,L.as.dk.r1.join(','));
  if(L.l)console.log('  votes',Object.entries(L.as.votes).map(([k,v])=>k+': '+v.slice(0,5).map(x=>PL(x[0]).n+' '+x[1]).join(', ')).join(' | '));
  if(L.l===1)console.log('  FF',L.po.st.find(s=>s.n==='Final Four').ser.map(m=>T[m.a].c+'('+m.sa+') '+m.g[0].join('-')+' '+T[m.b].c+'('+m.sb+')').join(' | '),'stages',L.po.st.map(s=>s.ser.length).join(','))}
 const j=JSON.stringify(packWorld(WD));WD=unpackWorld(JSON.parse(j));t0=now();const m=PL(WD.me);const ch=m.l===0?(m.y>=1?{k:'college',t:collegeOffers()[0]}:{k:'stay'}):m.l===1?(m.y>=1?{k:'draft'}:{k:'stay'}):{k:'stay'};m.r=Math.min(90,m.r+7);console.log('save KB',Math.round(j.length/1024),'mock pick',m.l===1?mockPick(m):'-');const o=summer(ch);console.log('summer ms',Math.round(now()-t0),'me',PL(WD.me).l,PL(WD.me).t,'draft',o.dr.slice(0,8).map(d=>d.slice(0,5).join(' ')+' r'+PL(Object.keys(WD.P).find(i=>WD.P[i].n===d[2])).r).join(', '),'players',Object.keys(WD.P).length,'sizes',WD.L.map(L=>Math.min(...L.T.map(t=>t.ps.length))+'-'+Math.max(...L.T.map(t=>t.ps.length))).join(' '))}
`;vm.runInThisContext(src,{filename:'season'});
