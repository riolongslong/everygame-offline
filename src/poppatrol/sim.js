/* Plays Pop Patrol without a screen: node src/poppatrol/sim.js [games] [levels] [maps, 0-5] [players]   (after changing a price, a defender, a balloon or a round)
   hints: does whatever the hint says. casual: buys what it likes, in fairly good places. random: anywhere. lazy: three ducks and no more. */
const fs=require('fs'),path=require('path');(0,eval)(fs.readFileSync(path.join(__dirname,'p1_rules.js'),'utf8').replace(/^(const|let) /gm,'var '));
const N=+process.argv[2]||2,LS=(process.argv[3]||'easy,normal,hard').split(','),MS=(process.argv[4]||'0,1,2,3,4,5').split(',').map(Number),WHO=(process.argv[5]||'hints,casual,random,lazy').split(',');
const START=['duck','hedge','crab','owl','stork','toad'];
function play(d,map,seed,who,kinds){const S=makeGame({d,map,seed,kinds}),r=rng(seed+5),use={};const buy=()=>{if(who==='hints'){for(let i=0;i<30;i++){const o=advise(S);if(!o||o.wait||!follow(S,o))break}}
    else if(who==='lazy'){while(S.tw.length<3){const q=bestSpot(S,'duck');if(!q||!put(S,'duck',q[0],q[1]))break}}
    else{if(who==='casual'&&ahead(S,1).tin&&!S.tw.some(canTin)){const q=bestSpot(S,'crab');if(q&&!put(S,'crab',q[0],q[1]))return}for(let i=0;i<14;i++){if(S.tw.length>2&&r()<(who==='casual'?.6:.45)){const t=S.tw[Math.floor(r()*S.tw.length)];if(!upgrade(S,t,t.a>t.b?r()<.8?'a':'b':t.b>t.a?r()<.8?'b':'a':r()<.5?'a':'b')&&r()<.4)break}else{const L=S.kinds.filter(k=>T[k].cost<=S.cash&&(k!=='mole'||S.round>3)),k=L[Math.floor(r()*L.length)];if(!k)break;const P=spots(S,k);const q=P[Math.floor(r()*P.length*(who==='casual'?.3:1))];if(q)put(S,k,q[0],q[1])}}}};
  let t=0;while(!S.over&&S.round<60){buy();startRound(S);const l0=S.lost;let n=0;while(S.running&&!S.over){step(S,1/60);S.ev.length=0;t+=1/60;if(++n%240===0){buy();if(who!=='lazy'&&S.bals.some(b=>b.d>M(S).way[b.w].len*.8)){power(S,'gust')||power(S,'hail')}}if(n>60*240)break}(S.lk=S.lk||[]).push([S.round,S.lost-l0]);if(n>60*240){S.stuck=1;break}}
  S.secs=t;return S}
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
for(const d of LS)for(const who of WHO){const t0=Date.now(),out=[];let W=0,n=0,all=[];for(const m of MS){const Q=Array.from({length:N},(_,i)=>play(d,m,100+i*31+m*7,who,process.env.START?START:undefined));const w=Q.filter(S=>S.won).length;W+=w;n+=N;all.push(...Q);out.push(`${MAPS[m].id} ${w}/${N} r${avg(Q.map(S=>S.round)).toFixed(0)} left${avg(Q.map(S=>S.lives)).toFixed(0)}`)}
  console.log(d.padEnd(6),who.padEnd(6),String(Math.round(W/n*100)).padStart(3)+'%',out.join(' | '),'| minutes at 1x',(avg(all.map(S=>S.secs))/60).toFixed(1),all.some(S=>S.stuck)?'STUCK':'',Date.now()-t0+'ms');
  if(process.env.LEAK){const o={};for(const S of all)for(const[r,n]of S.lk||[])o[r]=(o[r]||0)+n;console.log('    lives lost by round',JSON.stringify(o))}
  if(process.env.SHOW){const S=all[0],c={};S.tw.forEach(t=>{const k=t.k+t.a+t.b;c[k]=(c[k]||0)+1});console.log('   ',JSON.stringify(c),'spent',S.spent,'cash',S.cash,'pops by kind',JSON.stringify(S.tw.reduce((o,t)=>(o[t.k]=(o[t.k]||0)+t.pops,o),{})))}}
