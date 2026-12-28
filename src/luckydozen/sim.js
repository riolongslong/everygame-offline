/* What every machine really pays back: node src/luckydozen/sim.js [tune] [goes, in thousands] [machines]
   Pub machines are played three ways: as the hints say, casually (nudges and holds by eye, a few steps of a feature), and lazily (never uses anything, collects at once).
   BET=5 checks that rounding at a small stake doesn't tip a machine over 100%.
   "tune" sets each machine's k so it pays back TARGET over time and writes f1b_tune.js. */
const fs=require('fs'),vm=require('vm'),path=require('path'),{Worker,isMainThread,workerData,parentPort}=require('worker_threads');
const TARGET=.94,tune=process.argv.includes('tune'),A=process.argv.slice(2).filter(x=>x!=='tune'),N=(+A[0]||300)*1000,H=__dirname;
const C=vm.createContext({console,Math});const T=path.join(H,'f1b_tune.js');vm.runInContext((fs.existsSync(T)?fs.readFileSync(T,'utf8'):'')+fs.readFileSync(H+'/f1_rules.js','utf8')+fs.readFileSync(H+'/f2_games.js','utf8')+';this.LD=LD;this.GAMES=GAMES',C);const{LD,GAMES}=C;
function run(id,how,n,seed){const M=GAMES.find(g=>g.id===id),R=LD.rnd(seed),bet=+process.env.BET||1000;let out=0,hit=0,big=0,feats=0,top=0,sq=0,dry=0,maxdry=0;const P=M.type==='pub'?LD.pubNew(M):null;let held=null;
 for(let i=0;i<n;i++){let w=0,f=0;if(!P){const r=LD.play(M,bet,R);w=r.total;for(const s of r.steps){if(s.k==='boxes'){w+=LD.boxPay(s,[0,1,2].slice(0,s.n));f=1}if(/free$|pots$|wheel|boxes/.test(s.k)||s.streak)f=1}}
  else{const r=LD.pubSpin(M,P,bet,held,R);held=null;w=r.win;
   if(P.nudge&&how!=='lazy'){const b=LD.bestNudge(M,P);if(b.go&&(how==='best'||R()<.7)){for(let c=0;c<3&&P.nudge;c++)for(let q=0;q<Math.abs(b.go[c])&&P.nudge;q++)w+=LD.pubNudge(M,P,bet,c,Math.sign(b.go[c])).win}}
   if(P.hold){if(how==='best')held=LD.bestHold(M,P).held;else if(how==='casual'){const a=[0,1,2].map(c=>LD.at(M,P.st,c));held=a.map((s,i)=>a.some((q,j)=>j!==i&&q===s))}}
   if(r.feat){f=1;const F=LD.feature(M,bet,R);let k=0;while(!F.over){const o=LD.odds(M,F);if(how==='best'?!o.go:how==='casual'?(k>=3||o.p<.6):true)break;k++;if(F.k==='hilo')LD.hilo(M,F,o.hi,R);else if(F.k==='bangers'){let j;do j=LD.ri(R,12);while(F.open[j]);LD.cut(M,F,j)}else LD.roll(M,F,R)}w+=LD.bank(M,F)}}
  out+=w;sq+=w*w;if(w)hit++;if(w>=20*bet)big++;if(f)feats++;top=Math.max(top,w);if(w<bet)dry++;else{maxdry=Math.max(maxdry,dry);dry=0}}
 return{id,how,rtp:out/n/bet,hit:hit/n,feat:feats/n,big:big/n,top:top/bet,sd:Math.sqrt(sq/n/bet/bet),dry:maxdry}}
if(!isMainThread){parentPort.postMessage(run(...workerData))}
else(async()=>{const L=(A[1]?A[1].split(','):GAMES.map(g=>g.id)),J=[];for(const id of L){const M=GAMES.find(g=>g.id===id);for(const h of M.type==='pub'?['best','casual','lazy']:['best'])J.push([id,h,h==='best'?N:N/3,777+J.length])}
 const out=[];await Promise.all([0,1,2,3].map(async()=>{for(let j;j=J.shift();)out.push(await new Promise((k,no)=>{const w=new Worker(__filename,{workerData:j,argv:[]});w.on('message',k);w.on('error',no)}))}));
 const pc=x=>(x*100).toFixed(1).padStart(6)+'%';out.sort((a,b)=>L.indexOf(a.id)-L.indexOf(b.id));for(const r of out)console.log(r.id.padEnd(11),r.how.padEnd(7),'back',pc(r.rtp),' any win',pc(r.hit),' feature 1 in',r.feat?Math.round(1/r.feat):'-',' 20x+ 1 in',r.big?Math.round(1/r.big):'-',' top',Math.round(r.top)+'x',' swing',r.sd.toFixed(1),' longest without',r.dry);
 if(tune){const o={};for(const M of GAMES){const r=out.find(x=>x.id===M.id&&x.how==='best');o[M.id]=r?+(M.k*TARGET/r.rtp).toFixed(3):M.k}fs.writeFileSync(T,'/* made by sim.js tune: what each machine\'s prizes are multiplied by, so that it pays back '+TARGET*100+'% over time */\nconst TUNED='+JSON.stringify(o)+';\n');console.log('tuned',JSON.stringify(o))}})();
