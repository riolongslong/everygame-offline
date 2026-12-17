/* headless battles. node sim.js [fac] [diff] [player] [N]
   player: ai (the enemy's own brain), rand (random card sent at the most threatened lane), hint (follows the in-game hints) */
require('./load.js')();
const [fac='iron',diff='normal',mode='ai',N='16',only]=process.argv.slice(2);
function rand(B){const S=B.s[0];if((B.rt=(B.rt||0)-1/20)>0)return;B.rt=1+Math.random();const ok=S.roster.filter(t=>!(S.cool[t]>0)&&S.ust[t].cost<=S.gold);if(!ok.length||S.gold<60)return;
  const th=Array(NL).fill(0);for(const u of B.u)if(!u.dead&&u.si===1)th[u.lane]+=1000-u.x;let l=th.indexOf(Math.max(...th));if(!th[l])l=1+Math.floor(Math.random()*4);if(!passable(B,l))l=B.lanes.findIndex((L,i)=>passable(B,i));
  deploy(B,0,ok[Math.floor(Math.random()*ok.length)],l)}
/* a person: slower, and only follows the hint most of the time. novice: slow and random */
function human(B,hint,lo,hi){if((B.rt=(B.rt||2)-1/20)>0)return;B.rt=lo+Math.random()*(hi-lo);if(hint&&Math.random()<.7){const h=hintFor(B);if(h){if(h.t==='abil')useAbil(B,0,h.id,h.l);else if(h.t==='power')usePower(B,0,h.l);else if(h.t==='unit')deploy(B,0,h.id,h.l)}return}B.rt2=0;rand2(B)}
function rand2(B){const S=B.s[0];const ok=S.roster.filter(t=>!(S.cool[t]>0)&&S.ust[t].cost<=S.gold&&!UT[t].wallOnly);if(!ok.length)return;const th=Array(NL).fill(0);for(const u of B.u)if(!u.dead&&u.si===1)th[u.lane]+=1000-u.x;let l=th.indexOf(Math.max(...th));if(!th[l])l=1+Math.floor(Math.random()*4);if(!passable(B,l))l=B.lanes.findIndex((L,i)=>passable(B,i));deploy(B,0,ok[Math.floor(Math.random()*ok.length)],l)}
function hintP(B){if((B.rt=(B.rt||0)-1/20)>0)return;B.rt=.9+Math.random()*.6;const h=hintFor(B);if(!h)return;if(h.t==='abil')useAbil(B,0,h.id,h.l);else if(h.t==='power')usePower(B,0,h.l);else if(h.t==='unit')deploy(B,0,h.id,h.l)}
function battle(cfg){const B=newBattle(cfg);B.auto0=mode==='ai';B.p0smart=.85;let t=0;while(!B.over&&t<900){step(B,1/20);if(mode==='rand')rand(B);if(mode==='hint')hintP(B);if(mode==='human')human(B,1,2.5,4);if(mode==='novice')human(B,0,3,5);t+=1/20}return{B,t}}
const C=newCampaign(fac,diff);const nodes=(only?only.split(','):NODES.filter(n=>canAttack(C,n.id)).map(n=>n.id).concat(NODES.filter(n=>C.T[n.id].tier===2).slice(0,2).map(n=>n.id),NODES.filter(n=>C.T[n.id].tier===4).slice(0,1).map(n=>n.id)));
for(const id of nodes){let w=0,T=0,k=0,l=0;for(let i=0;i<+N;i++){const{B,t}=battle(battleCfg(C,id));if(B.res==='win')w++;T+=t;k+=B.s[0].kills;l+=B.s[0].lost}
  console.log(id.padEnd(4),NODE[id].k.padEnd(5),'foe',C.T[id].owner.padEnd(6),'tier',C.T[id].tier,'obj',objFor(C,id).k.padEnd(9),'win',(w/N).toFixed(2),'secs',Math.round(T/N),'K/L',Math.round(k/N)+'/'+Math.round(l/N))}
