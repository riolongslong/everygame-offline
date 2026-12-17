/* ===================== WAYFARER: the engine (no DOM) ===================== */
const rnd=()=>Math.random(),ri=(a,b)=>a+Math.floor(rnd()*(b-a+1)),pickOne=a=>a[Math.floor(rnd()*a.length)],clampN=(v,a,b)=>v<a?a:v>b?b:v;
const LUX=['furs','gems','spices','silk'];
function eqOf(t,g){const T=TOWNS[t];if(g==='prov')return T.pro.includes('prov')?{E:160,f:.6}:{E:70,f:1};
  if(T.black)return{E:30,f:.95};if(T.pro.includes(g))return{E:170,f:.6};if(T.dem.includes(g))return{E:26,f:1.6};if(LUX.includes(g))return{E:6,f:1.3};return{E:50,f:1.05}}
function newGame(diff){const D=DIFFS[diff||'normal'],S={v:1,diff:diff||'normal',day:0,coin:D.coin,hp:100,at:'wheatley',ride:'foot',guards:0,vets:0,cargo:{prov:6},parcels:[],
  rep:{},guild:{merchant:0,warden:0,college:0,shadow:0},mkt:{},seen:{},quests:[],board:{},props:{},loan:null,flags:{ruins:0,sealed:0,lairs:[]},
  stats:{bought:0,sold:0,profit:0,days:0,fights:0,won:0,trips:0,quests:0,deaths:0,best:0},log:[],ending:null,events:[],trip:null,basis:{}};
  for(const t of TK){S.rep[t]=0;S.mkt[t]={};for(const g of GK){const e=eqOf(t,g);S.mkt[t][g]=Math.round(e.E*(.75+rnd()*.5))}}
  S.log.unshift({d:0,t:'You set out from Wheatley with a pack, a little coin and big ideas.'});see(S,'wheatley');refreshBoard(S,'wheatley');return S}
/* ---------- calendar ---------- */
const seasonOf=d=>Math.floor((d%YEAR_LEN)/DAYS_IN_SEASON),yearOf=d=>Math.floor(d/YEAR_LEN)+1,dayIn=d=>(d%DAYS_IN_SEASON)+1;
const dateStr=d=>`${SEASONS[seasonOf(d)]} ${dayIn(d)}, Year ${yearOf(d)}`;
/* ---------- prices ---------- */
function spread(S){let s=DIFFS[S.diff].spread;if(rank(S,'merchant')>=2)s-=.03;return Math.max(.01,s)}
function midPrice(S,t,g){const e=eqOf(t,g),G=GOODS[g],st=S.mkt[t][g];let m=e.f*clampN(Math.pow(e.E/Math.max(st,1),.5),.5,2.4);
  const sea=seasonOf(S.day);if(sea===3&&(g==='grain'||g==='prov'||g==='furs'))m*=1.25;if(sea===2&&g==='grain'&&TOWNS[t].pro.includes('grain'))m*=.85;if(sea===0&&g==='wool')m*=.9;
  for(const ev of S.events)if(ev.t===t&&ev.g===g)m*=ev.m;
  const r=(S.rep[t]||0)/100;return G.p*m*(1-r*.05)}
function unitBuy(S,t,g,extra=0){const st=S.mkt[t][g];S.mkt[t][g]=st-extra;const p=midPrice(S,t,g)*(1+spread(S));S.mkt[t][g]=st;return p}
function unitSell(S,t,g,extra=0){const st=S.mkt[t][g];S.mkt[t][g]=st+extra;const p=midPrice(S,t,g)*(1-spread(S));S.mkt[t][g]=st;return p}
function buyQuote(S,t,g,q){let c=0;for(let i=0;i<q;i++)c+=unitBuy(S,t,g,i);return Math.ceil(c)}
function sellQuote(S,t,g,q){let c=0;for(let i=0;i<q;i++)c+=unitSell(S,t,g,i);return Math.floor(c)}
const canBuyN=(S,t,g)=>Math.max(0,Math.floor(S.mkt[t][g])-(g==='prov'?0:1));
/* ---------- cargo ---------- */
const load=S=>GK.reduce((a,g)=>a+(S.cargo[g]||0)*GOODS[g].w,0)+S.parcels.reduce((a,p)=>a+(p.w||1),0);
const cap=S=>RIDES[S.ride].cap+S.guards*4;
const cargoValue=S=>GK.reduce((a,g)=>a+(S.cargo[g]||0)*GOODS[g].p,0);
function worth(S){return Math.round(S.coin+cargoValue(S)*.8+RIDES[S.ride].price*.6+Object.keys(S.props).length*2000-(S.loan?S.loan.owe:0))}
function maxBuy(S,g){const t=S.at,room=Math.floor((cap(S)-load(S))/GOODS[g].w);let n=Math.min(room,canBuyN(S,t,g));while(n>0&&buyQuote(S,t,g,n)>S.coin)n=Math.floor(n*.9)-(n<10?1:0);return Math.max(0,n)}
function buy(S,g,q){const t=S.at;q=Math.min(q,maxBuy(S,g));if(q<=0)return 0;const c=buyQuote(S,t,g,q);S.coin-=c;S.mkt[t][g]-=q;
  const b=S.basis[g]||{q:0,c:0};S.basis[g]={q:b.q+q,c:b.c+c};S.cargo[g]=(S.cargo[g]||0)+q;S.stats.bought+=c;see(S,t);return c}
function sell(S,g,q){const t=S.at;q=Math.min(q,S.cargo[g]||0);if(q<=0)return 0;const v=sellQuote(S,t,g,q);S.coin+=v;S.mkt[t][g]+=q;
  const b=S.basis[g]||{q:q,c:0},avg=b.q?b.c/b.q:0,profit=v-avg*q;S.basis[g]={q:Math.max(0,b.q-q),c:Math.max(0,b.c-avg*q)};S.cargo[g]-=q;if(!S.cargo[g])delete S.cargo[g];
  S.stats.sold+=v;S.stats.profit+=profit;if(profit>0)addGuild(S,'merchant',profit/90);if(TOWNS[t].black)addGuild(S,'shadow',v/400);
  if(g==='herbs'&&t==='mossbridge')addGuild(S,'college',q*.25);see(S,t);return v}
const avgCost=(S,g)=>{const b=S.basis[g];return b&&b.q?b.c/b.q:null};
/* ---------- what you know ---------- */
function see(S,t){const p={};for(const g of GK)p[g]=[Math.ceil(unitBuy(S,t,g)),Math.floor(unitSell(S,t,g)),Math.floor(S.mkt[t][g])];S.seen[t]={d:S.day,p}}
/* ---------- guilds and reputation ---------- */
function rank(S,g){const p=S.guild[g]||0;let r=0;for(let i=0;i<RANK_AT.length;i++)if(p>=RANK_AT[i])r=i;return Math.min(r,4)+(S.flags['done_'+g]?1:0)}
function addGuild(S,g,n){const before=rank(S,g);S.guild[g]=Math.round((S.guild[g]+n)*10)/10;const after=rank(S,g);if(after>before)note(S,`${GUILDS[g].ic} You are now ${GUILDS[g].ranks[after]} of the ${GUILDS[g].n}.`,'rank');}
function addRep(S,t,n){S.rep[t]=clampN((S.rep[t]||0)+n,-100,100)}
function note(S,t,k){S.log.unshift({d:S.day,t,k});if(S.log.length>80)S.log.length=80;(S.fresh=S.fresh||[]).push({t,k})}
/* ---------- the world turns, one day at a time ---------- */
function tickDay(S){S.day++;S.stats.days++;
  for(const t of TK)for(const g of GK){const e=eqOf(t,g),s=S.mkt[t][g];S.mkt[t][g]=Math.max(0,s+(e.E-s)*.07+(rnd()-.5)*e.E*.04)}
  S.events=S.events.filter(e=>e.until>S.day);
  if(rnd()<.06){const t=pickOne(TK.filter(x=>!TOWNS[x].black)),g=pickOne(GK.filter(x=>x!=='prov')),glut=rnd()<.4;
    S.events.push({t,g,m:glut?.6:1.7,until:S.day+ri(10,22)});S.mkt[t][g]*=glut?1.8:.4;S.rumours=(S.rumours||[]);S.rumours.unshift({d:S.day,t:`${glut?'A glut of':'A shortage of'} ${GOODS[g].n.toLowerCase()} in ${TOWNS[t].n}: prices are ${glut?'falling':'climbing'}.`});S.rumours.length=Math.min(S.rumours.length,12)}
  if(S.day%7===0){const n=Object.keys(S.props).length;if(n){const inc=n*45;S.coin+=inc;note(S,`Your trading posts send ${inc} crowns.`,'coin')}}
  if(S.loan){if(S.day%30===0){S.loan.owe=Math.round(S.loan.owe*1.1);note(S,`Interest: you now owe ${S.loan.owe} crowns.`,'debt')}
    if(S.day>S.loan.due+30&&!S.ending)return end(S,'debt')}
  if(rank(S,'merchant')>=3)for(const t of Object.keys(S.seen))see(S,t);
  for(const q of S.quests)if(q.due&&S.day>q.due&&!q.failed){q.failed=1;note(S,`Too late: ${q.title}.`,'fail');if(q.g)addGuild(S,q.g,-4);if(q.to)addRep(S,q.to,-3);if(q.parcel)S.parcels=S.parcels.filter(p=>p.q!==q.id)}
  S.quests=S.quests.filter(q=>!q.failed);
  if(S.day>=LAST_YEAR*YEAR_LEN&&!S.ending)end(S,'long')}
/* ---------- roads and travel ---------- */
const roadKey=(a,b)=>a<b?a+'|'+b:b+'|'+a;
const ROADMAP={};for(const r of ROADS)ROADMAP[roadKey(r[0],r[1])]={a:r[0],b:r[1],days:r[2],terr:r[3],danger:r[4]};
const roadsFrom=t=>ROADS.filter(r=>r[0]===t||r[1]===t).map(r=>ROADMAP[roadKey(r[0],r[1])]);
const other=(r,t)=>r.a===t?r.b:r.a;
function travelDays(S,r){const R=RIDES[S.ride],T=TERR[r.terr];let f=1/R.spd;if(R.wheels)f*=R.big?T.wagon:T.cart;if(rank(S,'college')>=3)f*=.85;if(seasonOf(S.day)===3&&r.terr!=='road')f*=1.15;return Math.max(1,Math.round(r.days*f))}
function blocked(S,r){if(load(S)>cap(S))return'Overloaded: sell or drop some cargo first.';if(TERR[r.terr].winter&&seasonOf(S.day)===3&&RIDES[S.ride].big)return'The pass is snowed in for wagons until spring.';return null}
const dailyCost=S=>RIDES[S.ride].up+S.guards*(rank(S,'warden')>=3?3:6);
function startTrip(S,to){const r=ROADMAP[roadKey(S.at,to)];if(!r)return'No road';const b=blocked(S,r);if(b)return b;
  S.trip={from:S.at,to,r:roadKey(S.at,to),n:travelDays(S,r),i:0,enc:0};S.stats.trips++;return null}
/* one day on the road: returns an encounter, or null for a quiet day, or 'arrive' */
function tripDay(S){const T=S.trip;if(!T)return'arrive';tickDay(S);if(S.ending)return'end';T.i++;
  // eat, pay, rest
  const mouths=1+S.guards,food=S.cargo.prov||0;if(food>=mouths){S.cargo.prov=food-mouths;if(!S.cargo.prov)delete S.cargo.prov}else{delete S.cargo.prov;S.hp-=10*(mouths-food>0?1:0)+4;note(S,'No provisions left: you go hungry.','bad')}
  const cost=dailyCost(S);if(S.coin>=cost)S.coin-=cost;else{if(S.guards){note(S,`Unpaid, ${S.guards} guard${S.guards>1?'s':''} walk off.`,'bad');S.guards=0;S.vets=0}S.coin=Math.max(0,S.coin-RIDES[S.ride].up)}
  if(S.hp<=0)return death(S);
  const r=ROADMAP[T.r];
  // bounties on this road always find you
  const bq=S.quests.find(q=>q.k==='bounty'&&q.road===T.r&&!q.met);if(bq&&T.i>=Math.ceil(T.n/2)){bq.met=1;return bandits(S,r,bq)}
  if(T.i<=T.n&&rnd()<.3*(T.enc?0.6:1)){T.enc++;const e=encounter(S,r);if(e)return e}
  if(T.i>=T.n)return'arrive';return null}
function arrive(S){const T=S.trip;S.at=T.to;S.trip=null;see(S,S.at);if(!S.board[S.at]||S.day-S.board[S.at].d>=10)refreshBoard(S,S.at);
  if(!S.visited)S.visited={};S.visited[S.at]=1;const done=questArrive(S);return done}
/* ---------- encounters ---------- */
const ENC_W={bandits:(S,r)=>r.danger*3*DIFFS[S.diff].bandit*(rank(S,'warden')>=2?.6:1)*(.7+Math.min(1,cargoValue(S)/2500)),
 wolves:(S,r)=>['forest','hills','pass'].includes(r.terr)?(seasonOf(S.day)===3?3:1.5):0,storm:(S,r)=>(seasonOf(S.day)===3?2:1)*(r.terr==='pass'?1.5:1),
 wheel:(S,r)=>RIDES[S.ride].wheels?1.3:0,traveller:()=>1,peddler:()=>1,ruins:(S,r)=>['forest','hills','pass','marsh'].includes(r.terr)?.7:.1,
 herbs:(S,r)=>r.terr==='forest'?1.2:0,patrol:(S,r)=>r.danger>=1?.6:0,toll:(S,r)=>r.terr==='road'?1:0};
function encounter(S,r){const ks=Object.keys(ENC_W),w=ks.map(k=>ENC_W[k](S,r));let x=rnd()*w.reduce((a,b)=>a+b,0);for(let i=0;i<ks.length;i++){x-=w[i];if(x<=0)return ENC[ks[i]](S,r)}return null}
let powerOf=S=>Math.round((8*S.hp/100)+S.guards*7+S.vets*4+(S.ride==='horse'?2:0));
function bandits(S,r,bq){const str=Math.round((bq?bq.str:5+r.danger*5+yearOf(S.day)*2)*(0.8+rnd()*.4));
  const name=bq?bq.gang:pickOne(['a ragged band of cutthroats','six riders in grey hoods','the Gallows Boys','deserters with crossbows','a gang of masked highwaymen']);
  const toll=Math.max(15,Math.round(Math.min(S.coin,cargoValue(S))*.12+r.danger*10));const opts=[{id:'fight',label:'Fight',note:`Your strength ${powerOf(S)} against about ${str}`}];
  if(!bq)opts.push({id:'pay',label:`Pay ${toll} crowns`,note:'They let you pass'});
  opts.push({id:'flee',label:'Run for it',note:S.ride==='horse'?'Your horse gives you a good chance':load(S)>cap(S)*.6?'Heavy cargo slows you down':'Worth a try'});
  if(rank(S,'shadow')>=2)opts.push({id:'token',label:'Show the Court\'s token',note:'Half of them will wave you through'});
  if(rank(S,'warden')>=2)opts.push({id:'talk',label:'Name your Warden friends',note:'Some gangs back off'});
  return{k:'bandits',title:bq?bq.gang:'Ambush!',text:bq?`You have found ${bq.gang} on the road, as the Wardens promised. There is no turning back now.`:`${name[0].toUpperCase()+name.slice(1)} step out of the trees and block the road.`,opts,str,toll,bq:bq&&bq.id}}
const ENC={bandits,
 wolves:(S,r)=>({k:'wolves',title:'Wolves',text:'Eyes in the dark between the trees. A wolf pack is circling your camp.',opts:[{id:'fight',label:'Drive them off',note:`Your strength ${powerOf(S)}`},{id:'feed',label:'Throw them provisions',note:'Lose 3 provisions'}],str:5+r.danger*3}),
 storm:()=>({k:'storm',title:'Storm',text:'Black clouds roll in and the road turns to soup.',opts:[{id:'wait',label:'Shelter and wait',note:'Lose a day'},{id:'push',label:'Push on',note:'Risk your health and cargo'}]}),
 wheel:()=>({k:'wheel',title:'Broken wheel',text:'A crack, a lurch, and your wheel splits on a rock.',opts:[{id:'mend',label:'Mend it yourself',note:'Lose a day'},{id:'pay',label:'Pay a passing smith 25 crowns',note:'No delay'}]}),
 traveller:()=>({k:'traveller',title:'A traveller in need',text:'An old pilgrim sits by the milestone, footsore and hungry.',opts:[{id:'help',label:'Share 2 provisions',note:'Kindness travels'},{id:'pass',label:'Walk on'}]}),
 peddler:(S)=>{const g=pickOne(GK.filter(x=>x!=='prov')),p=Math.round(GOODS[g].p*(.6+rnd()*.3));return{k:'peddler',title:'A roadside peddler',text:`A peddler with a creaking barrow offers ${GOODS[g].n.toLowerCase()} at ${p} crowns each, and swaps gossip for free.`,opts:[{id:'buy',label:`Buy 5 for ${p*5}`,note:'If you have room'},{id:'gossip',label:'Just the gossip'}],g,p}},
 ruins:()=>({k:'ruins',title:'Old ruins',text:'Moss-covered stones of a fallen watchtower stand a short walk off the road.',opts:[{id:'explore',label:'Explore',note:'Could be treasure, could be trouble'},{id:'pass',label:'Leave them be'}]}),
 herbs:()=>({k:'herbs',title:'Wild herbs',text:'A clearing thick with feverfew and silverleaf.',opts:[{id:'gather',label:'Gather herbs',note:'Free, if you have room'},{id:'pass',label:'Move on'}]}),
 patrol:()=>({k:'patrol',title:'Wardens on patrol',text:'Riders in blue cloaks hail you. They are hunting bandits on this road.',opts:[{id:'ride',label:'Ride with them a while',note:'Safe passage and their thanks'},{id:'pass',label:'Thank them and go on'}]}),
 toll:(S)=>{const fee=Math.max(8,Math.round(load(S)*.25));return{k:'toll',title:'Toll gate',text:`A royal toll gate. The keeper wants ${fee} crowns${S.parcels.some(p=>p.sealed)?', and he is eyeing your sealed parcel':''}.`,opts:[{id:'pay',label:`Pay ${fee} crowns`},{id:'dodge',label:'Take the back lanes',note:'Lose a day, save the toll'}],fee}}};
function resolve(S,e,id){const out=[];const lose=(g,f)=>{let n=0;for(const k of GK){if(k==='prov'&&g!=='all')continue;const q=Math.floor((S.cargo[k]||0)*f);if(q){S.cargo[k]-=q;n+=q;if(!S.cargo[k])delete S.cargo[k]}}return n};
  const fight=(str,mod=1)=>{S.stats.fights++;const p=powerOf(S)*mod,win=rnd()<p/(p+str);const hurt=win?ri(0,12):ri(14,32);S.hp-=hurt;
    if(!win&&S.guards&&rnd()<.5){S.guards--;if(S.vets>S.guards)S.vets=S.guards;out.push('One of your guards falls.')}return{win,hurt}};
  switch(e.k){
  case'bandits':{if(id==='pay'){S.coin-=e.toll;out.push(`You hand over ${e.toll} crowns. They melt back into the trees.`);break}
    if(id==='token'&&rnd()<.5){out.push('A nod, a grunt, and the gang steps aside.');addGuild(S,'shadow',2);break}
    if(id==='talk'&&rnd()<.4){out.push('They want no trouble with the Wardens and let you pass.');break}
    let mod=1;if(id==='flee'){const ch=.3+(S.ride==='horse'?.4:0)-Math.min(.3,load(S)/Math.max(1,cap(S))*.3);if(rnd()<ch){out.push('You crack the reins and leave them in the dust.');break}out.push('They catch you.');mod=.7}
    if(id==='token'||id==='talk')out.push('They are not impressed.');
    const f=fight(e.str,mod);if(f.win){S.stats.won++;const loot=ri(15,40)*(1+Math.floor(e.str/10));S.coin+=loot;addGuild(S,'warden',e.bq?12:3);out.push(`You win! They flee, leaving ${loot} crowns behind. (−${f.hurt} health)`);
      if(e.bq){const q=S.quests.find(x=>x.id===e.bq);if(q){q.won=1;out.push('The bounty is yours: collect it at any Warden post (Stonewatch) or the next town.')}}}
    else{const c=Math.round(Math.min(S.coin*.25,250+e.str*15));S.coin-=c;const n=lose('goods',.2);out.push(`You are beaten. They take ${c} crowns and ${n} goods. (−${f.hurt} health)`);if(e.bq){const q=S.quests.find(x=>x.id===e.bq);if(q)q.met=0}}break}
  case'wolves':{if(id==='feed'){const n=Math.min(3,S.cargo.prov||0);S.cargo.prov=(S.cargo.prov||0)-n;if(!S.cargo.prov)delete S.cargo.prov;out.push(n?`You toss ${n} provisions and slip away while they feed.`:'You have nothing to throw. You fight.');if(n)break}
    const f=fight(e.str);out.push(f.win?`The pack scatters. (−${f.hurt} health)`:`They savage your camp before you drive them off. (−${f.hurt} health)`);if(!f.win)lose('goods',.1);break}
  case'storm':{if(id==='wait'){S.trip&&S.trip.n++;out.push('You wait out the storm. One day lost.')}else{const h=ri(3,12);S.hp-=h;const n=rnd()<.4?lose('goods',.08):0;out.push(`Soaked to the bone (−${h} health)${n?`, and ${n} goods are ruined`:''}.`)}break}
  case'wheel':{if(id==='pay'&&S.coin>=25){S.coin-=25;out.push('Mended in an hour.')}else{S.trip&&S.trip.n++;out.push('It takes a day, but the wheel holds.')}break}
  case'traveller':{if(id==='help'&&(S.cargo.prov||0)>=2){S.cargo.prov-=2;if(!S.cargo.prov)delete S.cargo.prov;const t=S.trip?S.trip.to:S.at;addRep(S,t,4);addGuild(S,'college',2);
      if(rnd()<.4){const g=pickOne(['gems','silk','spices']);S.cargo[g]=(S.cargo[g]||0)+1;out.push(`The pilgrim blesses you and presses a parcel of ${GOODS[g].n.toLowerCase()} into your hand.`)}else out.push('The pilgrim blesses you. Word of your kindness will spread.')}
    else out.push(id==='help'?'You have nothing to share.':'You walk on.');break}
  case'peddler':{if(id==='buy'){const room=Math.floor((cap(S)-load(S))/GOODS[e.g].w),n=Math.min(5,room,Math.floor(S.coin/e.p));if(n>0){S.coin-=n*e.p;S.cargo[e.g]=(S.cargo[e.g]||0)+n;const b=S.basis[e.g]||{q:0,c:0};S.basis[e.g]={q:b.q+n,c:b.c+n*e.p};out.push(`You buy ${n} ${GOODS[e.g].n.toLowerCase()}.`)}else out.push('You have no room or no coin.')}
    rumour(S,out);break}
  case'ruins':{if(id==='explore'){const x=rnd();if(x<.45){const c=ri(30,160);S.coin+=c;S.flags.ruins++;addGuild(S,'college',6);out.push(`Under a fallen lintel: an old purse with ${c} crowns, and carvings the College would love to see.`)}
      else if(x<.75){S.flags.ruins++;addGuild(S,'college',8);out.push('Nothing to sell, but you sketch strange old carvings for the Lantern College.')}else{const h=ri(8,20);S.hp-=h;out.push(`The floor gives way. You climb out bruised (−${h} health).`)}}else out.push('You leave the ruins to the crows.');break}
  case'herbs':{if(id==='gather'){const n=Math.max(0,Math.min(ri(3,7),Math.floor(cap(S)-load(S))));if(n){S.cargo.herbs=(S.cargo.herbs||0)+n;const b=S.basis.herbs||{q:0,c:0};S.basis.herbs={q:b.q+n,c:b.c};out.push(`You gather ${n} bundles of herbs.`)}else out.push('No room to carry any.')}else out.push('You move on.');break}
  case'patrol':{if(id==='ride'){addGuild(S,'warden',3);if(S.trip&&S.trip.n-S.trip.i>1){S.trip.enc+=3}out.push('You ride with the Wardens. Nobody bothers you for the rest of the way.')}else out.push('They wish you a safe road.');break}
  case'toll':{const sealed=S.parcels.find(p=>p.sealed);if(id==='pay'){if(rank(S,'shadow')>=3){out.push('The keeper sees your ring and waves you through for free.');break}S.coin-=Math.min(S.coin,e.fee);out.push(`You pay ${e.fee} crowns.`);
      if(sealed&&rnd()<.35){S.parcels=S.parcels.filter(p=>p!==sealed);const fine=Math.min(S.coin,80);S.coin-=fine;const q=S.quests.find(x=>x.id===sealed.q);if(q)q.failed=1;addRep(S,S.trip?S.trip.from:S.at,-6);out.push(`He opens your sealed parcel, confiscates it and fines you ${fine}.`)}}
    else{S.trip&&S.trip.n++;out.push('A muddy day on the back lanes, but no toll.')}break}}
  S.hp=Math.min(100,S.hp);if(S.hp<=0)return{lines:out,dead:death(S)};S.coin=Math.max(0,Math.round(S.coin));return{lines:out}}
function rumour(S,out){const t=pickOne(TK.filter(x=>x!==S.at));see(S,t);const ev=(S.rumours||[])[0];out.push(`News of ${TOWNS[t].n}'s market goes in your ledger.${ev?' Also: '+ev.t:''}`)}
function death(S){S.stats.deaths++;const D=DIFFS[S.diff];if(D.death==='end'||(D.death==='wake2'&&S.stats.deaths>2)){end(S,'lost');return'end'}
  const lostC=Math.round(S.coin*.5);S.coin-=lostC;for(const g of GK)if(S.cargo[g]&&g!=='prov')S.cargo[g]=Math.floor(S.cargo[g]/2);S.hp=40;S.guards=0;S.vets=0;
  const t=S.trip?(S.trip.i>S.trip.n/2?S.trip.to:S.trip.from):S.at;S.trip=null;S.at=t;see(S,t);
  note(S,`You collapse on the road and wake in ${TOWNS[t].n}'s inn, lighter by ${lostC} crowns and half your goods.${D.death==='wake2'?` (${3-S.stats.deaths} more and the road takes you.)`:''}`,'bad');return'woke'}
/* ---------- town services ---------- */
function rest(S){const c=4+S.guards*2;if(S.coin<c)return'You cannot pay for a bed.';S.coin-=c;tickDay(S);S.hp=Math.min(100,S.hp+(rank(S,'college')>=2?50:25));see(S,S.at);return null}
function hire(S,vet){if(S.guards>=6)return'Six guards is the most you can lead.';const fee=vet?40:15;if(S.coin<fee)return`Hiring costs ${fee} crowns.`;if(vet&&rank(S,'warden')<1)return'Only friends of the Wardens can hire their veterans.';S.coin-=fee;S.guards++;if(vet)S.vets++;return null}
function dismiss(S){if(!S.guards)return'You have no guards.';S.guards--;if(S.vets>S.guards)S.vets=S.guards;return null}
const rideValue=S=>Math.round(RIDES[S.ride].price*.6);
function buyRide(S,k){const R=RIDES[k];if(k===S.ride)return'You already have one.';const svc=TOWNS[S.at].svc;if(R.wheels&&!svc.includes('wright'))return'Only a wainwright sells carts and wagons.';if(!R.wheels&&k!=='foot'&&!svc.includes('stable')&&!svc.includes('wright'))return'There is no stable here.';
  const net=R.price-rideValue(S);if(S.coin<net)return`You need ${net} crowns, after trading in your ${RIDES[S.ride].n.toLowerCase()}.`;
  const nl=load(S)-RIDES[S.ride].cap+R.cap;S.coin-=net;S.ride=k;if(load(S)>cap(S))note(S,'You are overloaded: lighten your cargo before you leave.','bad');return null}
function borrow(S,n){if(S.loan)return'Pay off your current loan first.';const max=Math.round(300+Math.max(0,worth(S))*.4);n=Math.min(n,max);S.coin+=n;S.loan={owe:Math.round(n*1.1),due:S.day+60};note(S,`You borrow ${n} crowns. ${S.loan.owe} is due by ${dateStr(S.loan.due)}.`,'debt');return null}
const loanMax=S=>Math.round(300+Math.max(0,worth(S))*.4);
function repay(S){if(!S.loan)return'You owe nothing.';const p=Math.min(S.coin,S.loan.owe);S.coin-=p;S.loan.owe-=p;if(S.loan.owe<=0){S.loan=null;note(S,'Your debt is paid in full.','good')}return null}
const PROP_COST={aldermoor:4000,mossbridge:2600,sunreach:3000,stonewatch:2400};
function buyProp(S){const t=S.at,c=PROP_COST[t];if(!c)return'No property for sale here.';if(S.props[t])return'You already own a trading post here.';if(rank(S,'merchant')<1)return'Only guild members may hold a trading post.';if(S.coin<c)return`A trading post costs ${c} crowns.`;
  S.coin-=c;S.props[t]=1;addGuild(S,'merchant',15);addRep(S,t,10);note(S,`You buy a trading post in ${TOWNS[t].n}. It will pay 45 crowns a week.`,'good');return null}
/* ---------- the notice board ---------- */
let QID=1;
function refreshBoard(S,t){const offers=[],T=TOWNS[t],day=S.day,yr=yearOf(day);
  const far=TK.filter(x=>x!==t&&!TOWNS[x].black);
  // a delivery contract: goods from where they are made to where they are wanted
  for(let i=0;i<2;i++){const to=pickOne(far),g=pickOne(TOWNS[to].dem.length?TOWNS[to].dem:['tools']);const q=ri(6,14)*(GOODS[g].w>2?1:2)*(yr>2?2:1),pay=Math.round(q*GOODS[g].p*(1.35+rnd()*.35)+60);
    offers.push({id:'q'+(QID++)+day,k:'deliver',g:'merchant',title:`${q} ${GOODS[g].n.toLowerCase()} for ${TOWNS[to].n}`,text:`The guild factor in ${TOWNS[to].n} needs ${q} ${GOODS[g].n.toLowerCase()}. Deliver them by the deadline.`,good:g,qty:q,to,pay,due:day+ri(18,30),from:t})}
  {const to=pickOne(far);const r=dist(t,to);offers.push({id:'q'+(QID++)+day,k:'courier',g:rnd()<.5?'merchant':'college',title:`A letter for ${TOWNS[to].n}`,text:`Carry a sealed letter to ${TOWNS[to].n}. It weighs nothing, but it must arrive on time.`,to,pay:30+r*12,due:day+Math.ceil(r*1.8)+4,parcel:1,from:t})}
  if(rnd()<.6){const to=pickOne(far);offers.push({id:'q'+(QID++)+day,k:'relief',g:'college',title:`Hunger in ${TOWNS[to].n}`,text:`Bad harvests in ${TOWNS[to].n}. The College asks for 20 sacks of grain, at a fair price plus their thanks.`,good:'grain',qty:20,to,pay:260,due:day+25,rep:12,from:t})}
  if(t==='stonewatch'||rnd()<.45){const cand=ROADS.filter(r=>r[4]>=2),r=pickOne(cand),gang=pickOne(['the Black Dogs','the Weasel Brothers','Old Mag\'s Crew','the Hollow Men','the Rook Gang']);
    offers.push({id:'q'+(QID++)+day,k:'bounty',g:'warden',title:`Bounty: ${gang}`,text:`${gang[0].toUpperCase()+gang.slice(1)} haunt the road between ${TOWNS[r[0]].n} and ${TOWNS[r[1]].n}. Travel that road, beat them, and collect.`,road:roadKey(r[0],r[1]),gang,str:14+r[4]*7+yr*3,pay:120+r[4]*80+yr*30,due:day+40,from:t})}
  if(t==='blackfen'||(rank(S,'shadow')>=1&&rnd()<.5)){const to=pickOne(far);offers.push({id:'q'+(QID++)+day,k:'courier',g:'shadow',sealed:1,title:`A sealed parcel for ${TOWNS[to].n}`,text:`No questions. Get it to a contact in ${TOWNS[to].n}. Toll keepers must not open it.`,to,pay:110+dist(t,to)*25,due:day+Math.ceil(dist(t,to)*1.8)+5,parcel:1,from:t})}
  if(t==='stonewatch'&&rank(S,'warden')>=4)offers.push(...lairQuests(S));
  S.board[t]={d:day,offers}}
function dist(a,b){const D={[a]:0},Q=[a];while(Q.length){const x=Q.shift();for(const r of roadsFrom(x)){const y=other(r,x);if(D[y]==null||D[y]>D[x]+r.days){D[y]=D[x]+r.days;Q.push(y)}}}return D[b]||6}
function accept(S,id){const b=S.board[S.at],o=b&&b.offers.find(x=>x.id===id);if(!o)return'Gone.';if(S.quests.length>=5)return'You can carry at most five tasks at once.';
  if(o.parcel){if(load(S)+1>cap(S))return'No room for the parcel.';S.parcels.push({q:o.id,w:1,sealed:o.sealed})}b.offers=b.offers.filter(x=>x!==o);S.quests.push({...o});note(S,`Taken on: ${o.title}.`,'quest');return null}
function questArrive(S){const out=[];const t=S.at;
  for(const q of S.quests.slice()){if(q.k==='bounty'&&q.won){finishQ(S,q,out);continue}
    if(q.to!==t)continue;
    if(q.parcel){S.parcels=S.parcels.filter(p=>p.q!==q.id);finishQ(S,q,out);continue}
    if(q.good&&(S.cargo[q.good]||0)>=q.qty){S.cargo[q.good]-=q.qty;if(!S.cargo[q.good])delete S.cargo[q.good];const b=S.basis[q.good];if(b&&b.q){const a=b.c/b.q;S.basis[q.good]={q:Math.max(0,b.q-q.qty),c:Math.max(0,b.c-a*q.qty)}}finishQ(S,q,out)}}
  finalArrive(S,out);return out}
function finishQ(S,q,out){S.coin+=q.pay;S.quests=S.quests.filter(x=>x!==q);S.stats.quests++;if(q.g)addGuild(S,q.g,q.k==='bounty'?18:q.sealed?14:10);if(q.to)addRep(S,q.to,q.rep||5);if(q.sealed)S.flags.sealed++;if(q.lair&&!S.flags.lairs.includes(q.lair))S.flags.lairs.push(q.lair);
  out.push(`✔ ${q.title}: +${q.pay} crowns.`);note(S,`Completed: ${q.title} (+${q.pay}).`,'good')}
/* ---------- the four great tasks and the endings ---------- */
const FINAL={
 merchant:{t:'aldermoor',n:'The Grand Charter',d:'Bring 8 silk, 8 gems and 8 spices to the guildhall in Aldermoor and pay the 3,000 crown charter fee. Then own trading posts in three towns and 15,000 crowns to claim the title of Merchant Prince.'},
 warden:{t:'stonewatch',n:'The Red Hand',d:'The Red Hand gang holds three lairs: on the Highcrag pass, the Blackfen causeway and the Elder Wood road. Take the bounties at Stonewatch and break all three.'},
 college:{t:'mossbridge',n:'The Lost Atlas',d:'Explore five ruins on the roads of the Reach, then bring 30 herbs and 2,000 crowns to the College to fund the expedition that finds the Atlas.'},
 shadow:{t:'blackfen',n:'The Crownless Night',d:'Deliver six sealed parcels for the Court, then bring 4,000 crowns to Blackfen to buy every guard captain in the Reach for one night.'}};
const LAIRS=[['highcrag','stonewatch'],['blackfen','redvine'],['aldermoor','elmshade']];
function finalState(S,g){const F=S.flags;if(g==='merchant')return{ready:!F.charter&&rank(S,'merchant')>=4,req:[['8 silk',(S.cargo.silk||0)>=8],['8 gems',(S.cargo.gems||0)>=8],['8 spices',(S.cargo.spices||0)>=8],['3,000 crowns',S.coin>=3000]],claim:F.charter?[['Trading posts in 3 towns',Object.keys(S.props).length>=3],['15,000 crowns',S.coin>=15000]]:null};
  if(g==='warden')return{ready:rank(S,'warden')>=4,req:LAIRS.map(l=>[`Lair on the ${TOWNS[l[0]].n}–${TOWNS[l[1]].n} road`,F.lairs.includes(roadKey(l[0],l[1]))])};
  if(g==='college')return{ready:rank(S,'college')>=4,req:[[`Explore 5 ruins (${F.ruins})`,F.ruins>=5],['30 herbs',(S.cargo.herbs||0)>=30],['2,000 crowns',S.coin>=2000]]};
  if(g==='shadow')return{ready:rank(S,'shadow')>=4,req:[[`6 sealed parcels (${F.sealed})`,F.sealed>=6],['4,000 crowns',S.coin>=4000]]}}
function lairQuests(S){const out=[];for(const l of LAIRS){const k=roadKey(l[0],l[1]);if(S.flags.lairs.includes(k)||S.quests.some(q=>q.lair===k))continue;
  out.push({id:'lair'+k,k:'bounty',g:'warden',lair:k,title:`The Red Hand: ${TOWNS[l[0]].n} road`,text:`A Red Hand lair commands the road between ${TOWNS[l[0]].n} and ${TOWNS[l[1]].n}. Ride it and break them.`,road:k,gang:'the Red Hand',str:46+yearOf(S.day)*3,pay:500,due:S.day+90})}return out}
function finalArrive(S,out){for(const q of S.quests)if(q.lair&&q.won&&!S.flags.lairs.includes(q.lair))S.flags.lairs.push(q.lair)}
function doFinal(S,g){const st=finalState(S,g),F=S.flags;if(!st.ready&&!(g==='merchant'&&F.charter))return'Not yet.';
  if(g==='merchant'){if(!F.charter){if(!st.req.every(x=>x[1]))return'You do not have everything yet.';for(const x of['silk','gems','spices']){S.cargo[x]-=8;if(!S.cargo[x])delete S.cargo[x]}S.coin-=3000;F.charter=1;note(S,'The Grand Charter is sealed with your name on it.','good');return null}
    if(!st.claim.every(x=>x[1]))return'Not yet.';return end(S,'prince')}
  if(!st.req.every(x=>x[1]))return'You do not have everything yet.';
  if(g==='warden')return end(S,'warden');
  if(g==='college'){S.cargo.herbs-=30;S.coin-=2000;return end(S,'atlas')}
  if(g==='shadow'){S.coin-=4000;return end(S,'shadow')}}
const HOMESTEAD=3000;
function retire(S){if(!TOWNS[S.at].svc.includes('homestead'))return'There is no farm for sale here.';if(S.day<60)return'You have barely started.';if(S.coin<HOMESTEAD)return`A homestead costs ${HOMESTEAD} crowns.`;S.coin-=HOMESTEAD;return end(S,'quiet')}
function end(S,k){if(S.ending)return null;S.ending={k,day:S.day,worth:worth(S)};note(S,`${ENDINGS[k].n}.`,'end');return null}
function score(S){return Math.max(0,worth(S))+S.stats.quests*50+Object.values(S.guild).reduce((a,b)=>a+b,0)*5}
