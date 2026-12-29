/* Score games as party contests: same start on both devices, live scores, one winner, play again.
   node src/party_test/contests.js <screenshot folder> game,game,...   (run a few games per process, side by side) */
const {party}=require('./party');let bad=0,N=0;
/* same: something that must match on both devices; hi / lo: end the game well on one device and badly on the other */
const G={'2048':['JSON.stringify(tiles.map(t=>[t.v,t.r,t.c]))','score=900;over=true','score=100;over=true'],
 doughrings:['JSON.stringify(DRING.S.P)','DRING.cheat(40)','DRING.cheat(75)'],
 buttonbox:['JSON.stringify(BBOX.S.p.map(p=>p&&p.c))+BBOX.S.moves','BBOX.S.score=9000;BBOX.S.over=2','BBOX.S.score=300;BBOX.S.over=2'],contagion:['JSON.stringify([CONTAG.S.dz,CONTAG.S.at,CONTAG.S.r])','CONTAG.S.C.forEach((c,i)=>{c.i=POP[i];c.d=0;c.m=1})','CONTAG.S.cure=100'],luckydozen:['LDZ.S.M.id','LDZ.S.PT.credits=2400;LDZ.S.PT.over=true','LDZ.S.PT.credits=300;LDZ.S.PT.over=true'],littlebang:['LBANG.S.q.join()+LBANG.S.w','LBANG.S.score=5000;LBANG.S.over=true','LBANG.S.score=90;LBANG.S.over=true'],
 digdrop:['S.lv+"/"+S.target','S.seeds=2;S.over=true;win()','S.seeds=1;S.over=true;win()'],
 gotcha:['G.i+G.diff','G.i=9;G.lives=0','G.i=2;G.lives=0'],higherlower:['G.a.n+G.b.n','G.streak=8;G.lives=0','G.streak=3;G.lives=0'],
 hotspot:['target[0]','submitGuess(target[0])','submitGuess(C.find(c=>c[0]!==target[0])[0]);submitGuess(target[0])'],
 jetdash:['S.d','S.run=900;S.dead=true;finish()','S.run=300;S.dead=true;finish()'],quackers:['ARC.diff','S.score=12;S.dead=true;finish()','S.score=4;S.dead=true;finish()'],slicerush:['ARC.diff','S.score=80;finish()','S.score=30;finish()'],
 ninenations:['G.cs.join()+G.cats.join()','let g=0;while(!G.done&&g++<20){const t=G.cs[G.at];place(G.cats.map((c,j)=>[G.put.includes(j)?-1:scoreOf(t,c),j]).sort((a,b)=>b[0]-a[0])[0][1])}','let g=0;while(!G.done&&g++<20){const t=G.cs[G.at];place(G.cats.map((c,j)=>[G.put.includes(j)?1e9:scoreOf(t,c),j]).sort((a,b)=>a[0]-b[0])[0][1])}'],
 numbermatch:['S.cells.join()','S.score=300;ov="stuck"','S.score=50;ov="stuck"'],perfectseason:['G.seed','G.result={w:60}','G.result={w:41}'],spinxi:['G.seed+G.form','G.res=[];G.wins=7','G.res=[];G.wins=2'],
 railrush:['JSON.stringify(R.objs.slice(0,8).map(o=>[o.k||o.t||o.type,o.lane,Math.round(o.z*0+(o.z0||0))]))','R.score=900;R.dead=true;over()','R.score=200;R.dead=true;over()'],
 rarebit:['game.bag.slice(0,5).join()','game.i=5;game.picks=[{r:5}]','game.i=5'],skywaddle:['P.day+"/"+P.cash','P.best.d=800;P.day=6','P.best.d=200;P.day=6'],
 solitaire:['JSON.stringify(G.tab||G.t0||G.cols||Object.values(G).filter(Array.isArray).slice(0,2))','G.found[0]=Array(13).fill({});G.found[1]=G.found[2]=G.found[3]=G.found[0];G.t=100','G.found[0]=Array(13).fill({});G.found[1]=G.found[2]=G.found[3]=G.found[0];G.t=300'],
 egbasketball:['EBP.sig()','EBP.test(40)','EBP.test(12)'],muddyboots:['MBP.sig()','MBP.test(6)','MBP.test(2)'],wonderkid:['WKP.sig()','WKP.test(6)','WKP.test(2)'],prospect:['PRP.sig()','PRP.test(28)','PRP.test(11)'],daily:['DLYP.sig()','DLYP.test(200)','DLYP.test(90)'],wayfarer:['JSON.stringify(S.mkt)+S.coin','S.coin+=900;S.day=12;render()','S.day=12;render()'],
 twisty:['G.a','G.v=[...G.a];win()','G.hints=3;G.v=[...G.a];win()'],shortfuse:['SFUSE.lvl','SFUSE.test(20)','SFUSE.test(45)'],casino:['1','W.bal+=500','W.bal-=100'],
 starsigns:['JSON.stringify(STARS.S.steps)','STARS.S.score=700;STARS.S.over=true','STARS.S.score=300;STARS.S.over=true'],
 iq:['JSON.stringify(IQT.L.map(q=>[q.q,q.a,q.num,q.opts,q.grid]))','IQT.s=900;IQT.i=15;partyNext()','IQT.s=300;IQT.i=15;partyNext()']};
(async()=>{const list=process.argv[3]?process.argv[3].split(','):Object.keys(G);const P=await party({names:['Leo','Lila'],widths:[1280,390],shots:process.argv[2],args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const [a,b]=P.pages,{sleep,wait}=P;
for(const g of list){const ok=(n,c,x)=>{N++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+g+': '+n+(!c&&x!=null?' — '+x:''))},E=P.errs.length;try{const [same,hi,lo]=G[g];
  await P.go(g);await wait(()=>a.evaluate(()=>/same start/.test(document.querySelector('.egp-card small')?.textContent||'')),5000);
  await P.start(1);await sleep(g==='rarebit'?2500:900);const [x,y]=await Promise.all(P.pages.map(p=>p.evaluate(e=>String((0,eval)(e)),same)));ok('same start',x===y&&x!=='undefined',x.slice(0,120)+' v '+y.slice(0,120));
  ok('both names on the live board',(await a.innerText('#egpRace')).includes('Lila')&&(await b.innerText('#egpRace')).includes('Leo'));await P.shot(g+'-play');
  await b.evaluate(e=>(0,eval)('{'+e+'}'),hi);await sleep(900);
  if(g!=='casino'){await a.evaluate(e=>(0,eval)('{'+e+'}'),lo);ok('Lila wins on both screens',await wait(async()=>/Lila wins/i.test(await a.innerText('#egpRace'))&&/You win/i.test(await b.innerText('#egpRace')),6000),(await a.innerText('#egpRace')).replace(/\n/g,' '));await P.shot(g+'-end');
    await a.click('#egpRace button:not(.x)');await sleep(g==='rarebit'?6000:4800);ok('play again restarts both',!/wins|You win/i.test(await a.innerText('#egpRace')+await b.innerText('#egpRace')),(await a.innerText('#egpRace')))}
  else ok('chips won show on the other device',await wait(async()=>/\+500/.test(await a.innerText('#egpRace')),4000));
  if(P.errs.length>E)ok('no script errors',false,P.errs.slice(E).join(' ; '))}catch(e){ok('ran',false,e.message.split('\n').slice(0,2).join(' '))}}
console.log(bad+' failed of '+N);await P.end()})();
