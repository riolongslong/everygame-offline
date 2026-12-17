require('./load.js')();
function bot(diff,days,verbose){const S=newGame(diff);let log=[];const ord=['foot','mule','cart','wagon'];
 while(!S.ending&&S.day<days){const t=S.at;
  // sell everything that makes a profit here (or everything if heavy)
  for(const g of GK){if(g==='prov'||!S.cargo[g])continue;const a=avgCost(S,g)||0;if(unitSell(S,t,g)>a*1.02||S.day%40===0)sell(S,g,S.cargo[g])}
  // upgrade
  const ni=ord.indexOf(S.ride)+1;if(ni<ord.length){const k=ord[ni];if(S.coin>RIDES[k].price*1.6)buyRide(S,k)}
  const want=Math.min(4,Math.floor(cargoValue(S)/600)+(S.coin>1500?1:0));while(S.guards<want&&!hire(S,false));
  if(S.hp<55)rest(S);
  // pick the best one-hop trade using true prices
  let best=null;for(const r of roadsFrom(t)){if(blocked(S,r))continue;const to=other(r,t);for(const g of GK){if(g==='prov')continue;const b=unitBuy(S,t,g),sl=unitSell(S,to,g);const m=(sl-b)/GOODS[g].w;if(m>0&&(!best||m>best.m))best={to,g,m,r}}}
  if(!best){const r=pickOne(roadsFrom(t).filter(r=>!blocked(S,r)));best={to:other(r,t),r}}
  const need=(travelDays(S,best.r)+2)*(1+S.guards);if((S.cargo.prov||0)<need)buy(S,'prov',need-(S.cargo.prov||0));
  if(best.g){const list=GK.filter(g=>g!=='prov').map(g=>({g,m:(unitSell(S,best.to,g)-unitBuy(S,t,g))/GOODS[g].w})).filter(x=>x.m>0).sort((a,b)=>b.m-a.m);
    for(const x of list){let q=maxBuy(S,x.g);while(q>0&&unitBuy(S,t,x.g,q-1)>unitSell(S,best.to,x.g,q-1)*.95)q=Math.floor(q*.9);buy(S,x.g,q)}}
  if(startTrip(S,best.to)){for(const g of GK)if(S.cargo[g]&&g!=='prov')sell(S,g,S.cargo[g]);continue}
  while(true){const e=tripDay(S);if(e==='end')break;if(e==='arrive'){arrive(S);break}if(e&&e!=='woke'&&e.k){let c=e.opts[0].id;if(e.k==='bandits'){c=powerOf(S)*1.2>e.str?'fight':e.opts.find(o=>o.id==='pay')?'pay':'flee'}if(e.k==='storm')c='wait';if(e.k==='wheel')c='pay';
     const r=resolve(S,e,c);if(r.dead==='end')break}if(e==='woke')break;if(!S.trip)break}
  if((S.day<160?S.day%20<3:S.day%90<3)&&verbose)log.push(`${S.day} coin ${S.coin} ride ${S.ride} g${S.guards} worth ${worth(S)} hp ${S.hp}`)}
 return{S,log}}
const [diff,N,days]=process.argv.slice(2);const res=[];for(let i=0;i<(+N||5);i++){const {S,log}=bot(diff||'normal',+days||720,i===0);if(i===0)console.log(log.join('\n'));res.push([S.day,S.coin,worth(S),S.ride,S.stats.deaths,S.ending&&S.ending.k,S.stats.fights,S.stats.won].join(' '))}console.log(res.join('\n'))
