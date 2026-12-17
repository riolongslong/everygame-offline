/* a whole campaign, played headless. node camp.js [fac] [diff] [player ai|hint|rand] [runs] */
require('./load.js')();
const [fac='iron',diff='normal',mode='hint',RUNS='3',verbose]=process.argv.slice(2);
function rand(B){const S=B.s[0];if((B.rt=(B.rt||0)-1/20)>0)return;B.rt=1+Math.random();const ok=S.roster.filter(t=>!(S.cool[t]>0)&&S.ust[t].cost<=S.gold);if(!ok.length||S.gold<60)return;
  const th=Array(NL).fill(0);for(const u of B.u)if(!u.dead&&u.si===1)th[u.lane]+=1000-u.x;let l=th.indexOf(Math.max(...th));if(!th[l])l=1+Math.floor(Math.random()*4);if(!passable(B,l))l=B.lanes.findIndex((L,i)=>passable(B,i));deploy(B,0,ok[Math.floor(Math.random()*ok.length)],l)}
/* a person: slower, and only follows the hint most of the time. novice: slow and random */
function human(B,hint,lo,hi){if((B.rt=(B.rt||2)-1/20)>0)return;B.rt=lo+Math.random()*(hi-lo);if(hint&&Math.random()<.7){const h=hintFor(B);if(h){if(h.t==='abil')useAbil(B,0,h.id,h.l);else if(h.t==='power')usePower(B,0,h.l);else if(h.t==='unit')deploy(B,0,h.id,h.l)}return}B.rt2=0;rand2(B)}
function rand2(B){const S=B.s[0];const ok=S.roster.filter(t=>!(S.cool[t]>0)&&S.ust[t].cost<=S.gold&&!UT[t].wallOnly);if(!ok.length)return;const th=Array(NL).fill(0);for(const u of B.u)if(!u.dead&&u.si===1)th[u.lane]+=1000-u.x;let l=th.indexOf(Math.max(...th));if(!th[l])l=1+Math.floor(Math.random()*4);if(!passable(B,l))l=B.lanes.findIndex((L,i)=>passable(B,i));deploy(B,0,ok[Math.floor(Math.random()*ok.length)],l)}
function hintP(B){if((B.rt=(B.rt||0)-1/20)>0)return;B.rt=1+Math.random()*.8;const h=hintFor(B);if(!h)return;if(h.t==='abil')useAbil(B,0,h.id,h.l);else if(h.t==='power')usePower(B,0,h.l);else if(h.t==='unit')deploy(B,0,h.id,h.l)}
function fight(cfg){const B=newBattle(cfg);B.auto0=mode==='ai';B.p0smart=.85;let t=0;while(!B.over&&t<900){step(B,1/20);if(mode==='rand')rand(B);if(mode==='hint')hintP(B);if(mode==='human')human(B,1,2.5,4);if(mode==='novice')human(B,0,3,5);t+=1/20}if(!B.over)B.res='lose';return B}
const ORDER=[['Infantry',0],['Command',0],['Archery',0],['Fortress',0],['Infantry',1],['Command',1],['Archery',1],['Fortress',1],['Cavalry',0],['Siege',0]];
function shop(C){let k=0;while(k++<20){let did=false;for(const[bn,ni]of ORDER){const bi=TECH.findIndex(b=>b.b===bn),c=techCost(C,TECH[bi].nodes[ni]);if(c!=null&&C.gold>=c+60&&buyTech(C,bi,ni)){did=true;break}}if(!did)break}}
let tot={turns:0,won:0,lost:0,done:0,caps:0,firstW:0,firstN:0};
for(let r=0;r<+RUNS;r++){const C=newCampaign(fac,diff);let first=true,log=[];
  while(!C.done&&C.turn<140){if(C.abil.includes('reinforce')&&!C.loadout.includes('reinforce'))C.loadout=['volley','reinforce'];
    let id,raid=false;if(C.raid){id=C.raid.id;raid=true}else{const opts=NODES.filter(n=>canAttack(C,n.id)).sort((a,b)=>(C.T[a.id].tier-(C.T[a.id].weak||0))-(C.T[b.id].tier-(C.T[b.id].weak||0)));if(!opts.length)break;id=opts[0].id}
    const cfg=battleCfg(C,id,raid?C.raid:null),B=fight(cfg);if(first){tot.firstN++;if(B.res==='win')tot.firstW++;first=false}
    applyResult(C,id,B.res,B);log.push(`${raid?'RAID ':''}${id}/${NODE[id].k}/t${cfg.foe.tier}:${B.res[0]}`);shop(C);if(!raid)rollRaid(C)}
  const n=NODES.filter(x=>owned(C,x.id)).length;tot.turns+=C.turn;tot.won+=C.won;tot.lost+=C.lost;tot.done+=C.done?1:0;tot.caps+=C.caps.length;
  console.log(`run ${r}: ${C.done?'WON':'stopped'} turn ${C.turn} won ${C.won} lost ${C.lost} raidsWon ${C.raidsWon} territories ${n}/26 capitals ${C.caps.length} units ${C.unl.length}`);if(verbose)console.log(log.join(' '))}
const R=+RUNS;console.log(`${fac} ${diff} ${mode}: finished ${tot.done}/${R}, avg turns ${(tot.turns/R).toFixed(0)}, battles won ${(tot.won/R).toFixed(0)} lost ${(tot.lost/R).toFixed(0)}, capitals ${(tot.caps/R).toFixed(1)}, first battle won ${tot.firstW}/${tot.firstN}`)
