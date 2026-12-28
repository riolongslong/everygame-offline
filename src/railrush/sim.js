/* Plays Rail Rush without a screen: node src/railrush/sim.js [runs] [easy,normal,hard]   (after changing a rule, a speed or a stretch of track)
   sharp: looks ahead all the time, so if it dies the track was unfair. person: sees things late, now and then swipes wrongly or not at all. */
const fs=require('fs'),path=require('path');(0,eval)(fs.readFileSync(path.join(__dirname,'r1_rules.js'),'utf8').replace(/^(const|let) /gm,'var '));
const N=+process.argv[2]||12,LS=(process.argv[3]||'easy,normal,hard').split(',');
function run(d,seed,who,max){const R=makeRun({seed,d,gear:{},perk:''}),r=rng(seed+99);let todo=[],next=0;while(!R.dead&&R.z<max){
    if(who==='sharp'){if(R.t>=next){const p=plan(R,2);todo=p?p.map(a=>[a[0]+R.t,a[1]]):(R.stuck=(R.stuck||0)+1,todo);next=R.t+.13}}
    else if(R.t>=next){/* looks again about three times a second; sometimes reads it wrongly, and gets worse as it speeds up */const p=plan(R,1.7,.17);if(p){const late=.02+r()*.09,k=.012+Math.max(0,R.v-13)*.0035;todo=p.slice(0,2).map(a=>[a[0]+R.t+late,r()<k?'LRUD'[Math.floor(r()*4)]:r()<k?'':a[1]])}next=R.t+.3+r()*.08}
    while(todo.length&&todo[0][0]<=R.t+1e-6){const a=todo.shift()[1];if(a)swipe(R,a)}
    if(who==='person'&&R.charge>=1&&r()<.004)stepOn(R);
    step(R,1/60);R.ev.length=0}
  return R}
const avg=a=>Math.round(a.reduce((x,y)=>x+y,0)/a.length),med=a=>Math.round(a.slice().sort((x,y)=>x-y)[a.length>>1]);let bad=0;
for(const d of LS)for(const who of['sharp','person']){const n=who==='sharp'?Math.ceil(N/3):N,max=who==='sharp'?3500:9000,t=Date.now(),Q=Array.from({length:n},(_,i)=>run(d,1000+i*77,who,max)),why={};Q.forEach(R=>{const w=R.dead?R.why:'still going';why[w]=(why[w]||0)+1});if(who==='sharp'){const x=Q.filter(R=>R.dead);bad+=x.length;x.forEach(R=>console.log('   sharp died',d,'seed',R.seed,'at',Math.round(R.z),R.why,R.lastBit))}
  console.log(d.padEnd(7),who.padEnd(7),'metres',String(avg(Q.map(R=>R.z))).padStart(5),'middle',String(med(Q.map(R=>R.z))).padStart(5),'seconds',String(avg(Q.map(R=>R.t))).padStart(4),'coins',String(avg(Q.map(R=>R.coins))).padStart(4),'power',avg(Q.map(R=>R.pows)),'expresses',avg(Q.map(R=>R.exp)),JSON.stringify(why),(Date.now()-t)+'ms')}
console.log(bad+' unfair');
