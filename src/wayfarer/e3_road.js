/* ===================== WAYFARER: life on the road (hour by hour) ===================== */
const BAL={H:5,D:.9,Y:1.25};
const SKILLS=[['trade','Trade','Better prices at every market, cheaper tolls and bribes'],['travel','Travel','Faster journeys, and the knack of avoiding or fixing trouble on the trail'],
 ['def','Defence','Take less harm in a fight, and keep thieves away from camp'],['atk','Attack','Hit harder and more often when it comes to blows']];
const SKMAX=5,DAY_START=7,DAY_END=19;
const LOOKS={skin:['#f2cfae','#e6b58e','#d09a72','#b57a52','#8a5a3a','#5e3c24'],hair:['#1d1410','#4a3220','#7a5230','#b07a3a','#d8b86a','#9a9a9a'],
 coat:[['Russet jerkin','#8a3a22'],['Forest green','#2f6a42'],['Road grey','#6a6a66'],['Royal blue','#2f4f9a'],['Mustard','#b8862b'],['Plum','#6a3a6a']],
 hat:[['Bare head','hair'],['Traveller\'s hood','hood'],['Long hair','long'],['Wide hat','hat'],['Iron cap','kettle'],['Shaved','bald']]};
function newHero(o){return{name:o.name||'Wren',look:Object.assign({skin:LOOKS.skin[1],hair:LOOKS.hair[1],coat:1,hat:0,beard:0},o.look||{}),sk:Object.assign({trade:0,travel:0,def:0,atk:0},o.sk||{}),xp:0,pts:0,got:0}}
const heroOf=S=>S.hero||(S.hero=newHero({}));
const sk=(S,k)=>(heroOf(S).sk[k]||0);
const xpNeed=S=>10+heroOf(S).got*5;
function gainXP(S,n,out){const H=heroOf(S);if(H.got>=16)return;H.xp+=n;while(H.xp>=xpNeed(S)&&H.got<16){H.xp-=xpNeed(S);H.got++;H.pts++;(out||[]).push('✨ The road has taught you something: a new skill point to spend in your journal.');note(S,'You earned a skill point. Spend it in the journal.','good')}}
function spendPt(S,k){const H=heroOf(S);if(!H.pts||H.sk[k]>=SKMAX)return false;H.sk[k]++;H.pts--;return true}
/* skills feed the old systems */
const _spread0=spread;spread=function(S){return Math.max(.01,_spread0(S)-sk(S,'trade')*.007)};
powerOf=S=>Math.round((8*S.hp/100)+S.guards*7+S.vets*4+(S.ride==='horse'?2:0)+sk(S,'atk')*2.2+sk(S,'def')*1.4);
/* ---------- the journey, hour by hour ---------- */
const KM_DAY=38;
function tripHours(S,r){return Math.max(5,Math.round(travelDays(S,r)*12*(1-sk(S,'travel')*.04)))}
startTrip=function(S,to){const r=ROADMAP[roadKey(S.at,to)];if(!r)return'No road';const b=blocked(S,r);if(b)return b;
  const hrs=tripHours(S,r);S.trip={from:S.at,to,r:roadKey(S.at,to),n:travelDays(S,r),i:0,enc:0,hrs,h:0,km:r.days*KM_DAY,clock:DAY_START,day0:S.day,quiet:0,night:0};S.stats.trips++;return null};
const tripLeft=T=>Math.max(0,T.hrs-T.h);
const kmLeft=T=>Math.round(T.km*tripLeft(T)/T.hrs);
const hhmm=h=>`${String(Math.floor(h)).padStart(2,'0')}:00`;
/* eat and pay once a day on the road */
function eatPay(S,out){const mouths=1+S.guards,food=S.cargo.prov||0;if(food>=mouths){S.cargo.prov=food-mouths;if(!S.cargo.prov)delete S.cargo.prov}
  else{delete S.cargo.prov;S.hp-=14;out.push({t:'Your provisions have run out. You go to sleep hungry (−14 health).',k:'bad'})}
  const cost=dailyCost(S);if(S.coin>=cost)S.coin-=cost;else{if(S.guards){out.push({t:`Unpaid, ${S.guards} guard${S.guards>1?'s':''} walk off in the night.`,k:'bad'});S.guards=0;S.vets=0}S.coin=Math.max(0,S.coin-RIDES[S.ride].up)}
  if(S.hp<=0)return death(S);return null}
/* returns {lines:[{t,k}], enc, phase:'road'|'camp'|'arrive'|'end'|'woke'} */
function tripHour(S){const T=S.trip,out=[];if(!T)return{lines:out,phase:'arrive'};const r=ROADMAP[T.r];
  if(T.clock>=DAY_END){// make camp: the night passes
    out.push({t:pickOne(CAMP_LINES[r.terr]||CAMP_LINES.road),k:'night'});
    const nt=nightEvent(S,r);if(nt){if(nt.lines)out.push(...nt.lines);if(nt.enc)return{lines:out,enc:nt.enc,phase:'camp'}}
    return endNight(S,out)}
  T.h++;T.clock++;
  if(T.h>=T.hrs){if(T.clock>13){tickDay(S);const d=eatPay(S,out);if(d)return{lines:out,phase:d}}{const g=[];gainXP(S,2,g);out.push(...g.map(t=>({t,k:'good'})))}out.push({t:`${TOWNS[T.to].n} comes into view.`,k:'arrive'});return{lines:out,phase:'arrive'}}
  // bounties on this road always find you
  const bq=S.quests.find(q=>q.k==='bounty'&&q.road===T.r&&!q.met);if(bq&&T.h>=T.hrs/2){bq.met=1;return{lines:out,enc:bandits(S,r,bq),phase:'road'}}
  if(rnd()<.026*(T.enc?.6:1)*(T.calm>T.h?0:1)){const e=roadEncounter(S,r);if(e){T.enc++;return{lines:out,enc:e,phase:'road'}}}
  if(rnd()<.32){const a=ambient(S,r);if(a)out.push(a)}
  return{lines:out,phase:'road'}}
function endNight(S,out){const T=S.trip;tickDay(S);T.i++;T.night++;if(S.ending)return{lines:out,phase:'end'};const d=eatPay(S,out);if(d)return{lines:out,phase:d};
  {const g=[];gainXP(S,1,g);out.push(...g.map(t=>({t,k:'good'})))}T.clock=DAY_START;out.push({t:pickOne(DAWN_LINES),k:'dawn'});return{lines:out,phase:'dawn'}}
/* ---------- choice encounters on the road ---------- */
const ENC2_W={crates:(S,r)=>.8,ford:(S,r)=>['marsh','track','forest','road'].includes(r.terr)?.7:.2,caravan:()=>.8,shrine:(S,r)=>.5,lame:(S,r)=>S.ride!=='foot'?.55*(1-sk(S,'travel')*.12):0};
function roadEncounter(S,r){const W1=Object.assign({},ENC_W);for(const k of['storm','wheel'])if(W1[k]){const f=W1[k];W1[k]=(S,r)=>f(S,r)*(1-sk(S,'travel')*.12)}
  const all=Object.assign(W1,ENC2_W),ks=Object.keys(all),w=ks.map(k=>all[k](S,r));let x=rnd()*w.reduce((a,b)=>a+b,0);
  for(let i=0;i<ks.length;i++){x-=w[i];if(x<=0){const e=(ENC[ks[i]]||ENC2[ks[i]])(S,r);if(e&&e.k==='wolves')e.text='Grey shapes slip out of the trees. A wolf pack is circling the caravan.';return e}}return null}
/* bandits get Frontier-style choices */
const _bandits0=bandits;bandits=function(S,r,bq){const e=_bandits0(S,r,bq);if(!bq)e.str=Math.round(e.str*(1+S.guards*.1));const toll=Math.max(10,Math.round(e.toll*(1-sk(S,'trade')*.08)));e.toll=toll;
  const opts=[{id:'battle',label:'Battle',note:`${foeCount(e.str)} of them. Your strength ${powerOf(S)} against about ${e.str}`}];
  if(sk(S,'travel')>=2&&!bq)opts.push({id:'slip',label:'Slip away',note:'You know these roads. Lose a couple of hours'});
  opts.push({id:'flee',label:'Flee',note:S.ride==='horse'?'Your horse gives you a good chance':load(S)>cap(S)*.6?'Heavy cargo slows you down':'Worth a try'});
  if(!bq)opts.push({id:'pay',label:`Bargain: ${toll} crowns`,note:'They let you pass'});
  if(!bq)opts.push({id:'surrender',label:'Surrender',note:'Hand over some goods. Nobody gets hurt'});
  for(const o of e.opts)if(o.id==='token'||o.id==='talk')opts.push(o);e.opts=opts;const NUM=['','one','two','three','four','five','six','seven','eight','nine'],nf=foeCount(e.str);const G=pickOne([['cutthroats in grey hoods','cutthroat'],['masked highwaymen','highwayman'],['deserters with notched swords','deserter'],['ragged brigands','brigand'],['footpads','footpad']]);e.unit=G[1];if(!bq)e.text=`${NUM[nf][0].toUpperCase()+NUM[nf].slice(1)} ${G[0]} step out of the trees and block the road.`;e.text=e.text.replace(/\.$/,'')+'. What is your action?';return e};
ENC.bandits=bandits;
const foeCount=str=>clampN(Math.round(str/6),2,8);
const ENC2={
 crates:()=>({k:'crates',title:'Abandoned goods',text:'Crates and barrels lie tumbled in the ditch, the cart that carried them long gone. Do you want to open them?',opts:[{id:'open',label:'Open the crates and barrels',note:'Could be anything'},{id:'pass',label:'Leave them be'}]}),
 ford:(S)=>{const fee=Math.max(6,Math.round(load(S)*.15));return{k:'ford',title:'A swollen ford',text:'Rain upstream has turned the ford into a brown torrent. A ferryman with a flat-bottomed raft waits on the bank.',fee,
   opts:[{id:'wade',label:'Wade across',note:sk(S,'travel')>=3?'You can read the water':'Risky with cargo'},{id:'ferry',label:`Pay the ferryman ${fee} crowns`},{id:'bridge',label:'Search for a bridge',note:'Lose four hours'}]}},
 caravan:(S)=>{const own=GK.filter(g=>g!=='prov'&&(S.cargo[g]||0)>0);const g=own.length?pickOne(own):null;const p=g?Math.round(GOODS[g].p*(.95+rnd()*.35+sk(S,'trade')*.04)):0;
   return{k:'caravan',title:'A merchant caravan',text:g?`A merchant caravan heading the other way pulls over. Their factor eyes your ${GOODS[g].n.toLowerCase()} and offers ${p} crowns apiece.`:'A merchant caravan heading the other way pulls over. Their factor shares the news from the towns behind them.',g,p,
   opts:g?[{id:'sell',label:`Sell up to 10 for ${p} each`},{id:'news',label:'Just swap news'}]:[{id:'news',label:'Swap news'}]}},
 shrine:()=>({k:'shrine',title:'A wayside shrine',text:'A little stone shrine to the Lantern Mother, hung with ribbons left by other travellers.',opts:[{id:'offer',label:'Leave 5 crowns and rest a while',note:'Recover some health'},{id:'pass',label:'Nod and walk on'}]}),
 lame:(S)=>({k:'lame',title:'Lame',text:`Your ${S.ride==='cart'||S.ride==='horse'?'horse':S.ride==='wagon'?'lead ox':'mule'} is limping badly.`,opts:[{id:'rest',label:'Rest it for a few hours',note:'Lose three hours'},{id:'push',label:'Push on regardless',note:sk(S,'travel')>=2?'You know a poultice that should help':'Risk it getting worse'}]})};
/* resolve the new encounters, and the reworked bandit choices */
const _resolve0=resolve;resolve=function(S,e,id){const T=S.trip,out=[];
  if(e.k==='bandits'){if(id==='slip'){T.hrs+=2;gainXP(S,1,out);out.push('You lead the caravan off the road and down an old drovers\' track. By the time they notice, you are long gone. (Two hours lost)');return{lines:out}}
    if(id==='surrender'){let n=0;for(const g of GK){if(g==='prov')continue;const q=Math.ceil((S.cargo[g]||0)*.3);if(q){S.cargo[g]-=q;n+=q;if(!S.cargo[g])delete S.cargo[g]}}const c=Math.round(S.coin*.1);S.coin-=c;
      out.push(n||c?`You raise your hands. They help themselves to ${n} goods${c?` and ${c} crowns`:''} and wave you on with a grin.`:'You raise your hands. They find nothing worth taking, laugh, and wave you on.');return{lines:out}}
    if(id==='battle')return{lines:out,battle:newBattle(S,e)};
    if(id==='flee'){const ch=.3+(S.ride==='horse'?.4:0)+sk(S,'travel')*.05-Math.min(.3,load(S)/Math.max(1,cap(S))*.3);if(rnd()<ch){out.push('You crack the reins and leave them in the dust.');gainXP(S,1,out);return{lines:out}}
      out.push('They run you down. There is nothing for it but to fight.');return{lines:out,battle:newBattle(S,e,true)}}
    if(id==='token'||id==='talk'){const r=_resolve0(S,e,id);return r}
    return _resolve0(S,e,id)}
  if(e.k==='wolves'&&id==='fight')return{lines:out,battle:newBattle(S,e)};
  if(e.k==='storm'&&id==='wait'){T.hrs+=6;out.push('You shelter under an overhang and wait out the worst of it. (Six hours lost)');return{lines:out}}
  if(e.k==='wheel'&&id!=='pay'){const h=sk(S,'travel')>=3?2:5;T.hrs+=h;out.push(`You jack the axle on a log and lash the spokes. It takes ${h} hours, but the wheel holds.`);gainXP(S,1,out);return{lines:out}}
  if(e.k==='wheel'&&S.coin<25){T.hrs+=5;out.push('You cannot pay the smith, so you mend it yourself. (Five hours lost)');return{lines:out}}
  if(e.k==='toll'&&id==='dodge'){T.hrs+=5;out.push('A muddy detour through the back lanes, but no toll. (Five hours lost)');return{lines:out}}
  if(e.k==='toll'&&id==='pay'){e.fee=Math.max(4,Math.round(e.fee*(1-sk(S,'trade')*.08)))}
  if(e.k==='patrol'&&id==='ride'){addGuild(S,'warden',3);T.calm=T.hrs;out.push('You ride with the Wardens. Nobody bothers you for the rest of the way.');return{lines:out}}
  const lose=(f)=>{let n=0;for(const g of GK){if(g==='prov')continue;const q=Math.floor((S.cargo[g]||0)*f);if(q){S.cargo[g]-=q;n+=q;if(!S.cargo[g])delete S.cargo[g]}}return n};
  switch(e.k){
  case'crates':{if(id!=='open'){out.push('You leave the crates where they lie.');break}const x=rnd();
    if(x<.42){const g=pickOne(GK.filter(k=>k!=='prov'&&k!=='gems')),room=Math.floor((cap(S)-load(S))/GOODS[g].w),n=Math.max(0,Math.min(ri(3,9),room));
      if(n){S.cargo[g]=(S.cargo[g]||0)+n;const b=S.basis[g]||{q:0,c:0};S.basis[g]={q:b.q+n,c:b.c};out.push(`Inside: ${n} ${GOODS[g].n.toLowerCase()}, still good. You load what you can carry.`)}else out.push(`Inside: good ${GOODS[g].n.toLowerCase()}, but you have no room to carry any.`)}
    else if(x<.6){const c=ri(10,45);S.coin+=c;out.push(`Under a barrel lid: a forgotten purse with ${c} crowns.`)}
    else if(x<.82)out.push('After searching carefully, you find nothing of value and decide to carry on.');
    else{out.push('It was bait. Figures rise from the long grass!');return{lines:out,enc:bandits(S,ROADMAP[T.r])}}break}
  case'ford':{if(id==='ferry'){const f=Math.min(S.coin,e.fee);S.coin-=f;out.push(`The ferryman poles you across, dry and grumbling. (−${f} crowns)`);break}
    if(id==='bridge'){T.hrs+=4;out.push('You find a narrow bridge two miles upstream. (Four hours lost)');break}
    if(rnd()<.35+sk(S,'travel')*.12){out.push('You pick your line carefully and splash across without losing a thing.');gainXP(S,1,out)}else{const n=lose(.12),h=ri(3,9);S.hp-=h;out.push(`The current knocks you off your feet. You drag the caravan out, but ${n} load${n===1?'':'s'} of goods ${n===1?'is':'are'} swept away (−${h} health).`)}break}
  case'caravan':{if(id==='sell'&&e.g){const n=Math.min(10,S.cargo[e.g]||0);S.cargo[e.g]-=n;if(!S.cargo[e.g])delete S.cargo[e.g];S.coin+=n*e.p;const b=S.basis[e.g];if(b&&b.q){const avg=b.c/b.q,pr=Math.round((e.p-avg)*n);S.stats.profit+=Math.max(0,pr);b.q=Math.max(0,b.q-n);b.c=Math.max(0,b.c-avg*n)}
      out.push(`You sell ${n} ${GOODS[e.g].n.toLowerCase()} for ${n*e.p} crowns, right there on the roadside.`);addGuild(S,'merchant',1)}
    rumour(S,out);break}
  case'shrine':{if(id==='offer'&&S.coin>=5){S.coin-=5;const h=12+ri(0,10);S.hp=Math.min(100,S.hp+h);out.push(`You rest in the shade of the shrine. (+${h} health)`)}else out.push('You nod to the shrine and walk on.');break}
  case'lame':{if(id==='rest'){T.hrs+=3;out.push('You rest the beast and bind its leg. It walks better. (Three hours lost)')}
    else if(sk(S,'travel')>=2||rnd()<.5){out.push('A poultice of river mud and comfrey, and it soon walks sound again.')}else{T.hrs+=Math.round(T.hrs*.25);out.push('It gets worse. You crawl along at half pace for the rest of the day.')}break}
  default:return _resolve0(S,e,id)}
  S.hp=Math.min(100,S.hp);if(S.hp<=0)return{lines:out,dead:death(S)};S.coin=Math.max(0,Math.round(S.coin));return{lines:out}};
/* ---------- at night ---------- */
function nightEvent(S,r){const x=rnd(),out=[];
  if(x<.12){// thieves
    const guard=S.guards*.12+sk(S,'def')*.08;if(rnd()<.25+guard){const c=ri(5,30);S.coin+=c;out.push({t:`A thief creeps into camp, but ${S.guards?'your guard':'you'} wake${S.guards?'s':''} in time. He drops a purse of ${c} crowns as he runs.`,k:'good'})}
    else{const own=GK.filter(g=>g!=='prov'&&(S.cargo[g]||0)>0);if(own.length){const g=pickOne(own),n=Math.max(1,Math.ceil(S.cargo[g]*.15));S.cargo[g]-=n;if(!S.cargo[g])delete S.cargo[g];out.push({t:`At dawn you find the ropes cut: thieves made off with ${n} ${GOODS[g].n.toLowerCase()} in the night.`,k:'bad'})}
      else{const c=Math.min(S.coin,ri(5,25));S.coin-=c;out.push({t:`A thief lifts ${c} crowns from your coat while you sleep.`,k:'bad'})}}return{lines:out}}
  if(x<.2&&['forest','hills','pass'].includes(r.terr))return{lines:out,enc:Object.assign(ENC.wolves(S,r),{title:'Wolves in the night'})};
  if(x<.32){const tales=['Another party shares your fire and their news.','A tinker camped by the road swaps stories over the fire.','A shepherd brings a pot of stew to your fire and talks prices.'];out.push({t:pickOne(tales),k:'night'});const o=[];rumour(S,o);out.push(...o.map(t=>({t,k:'news'})));return{lines:out}}
  if(x<.4){out.push({t:pickOne(['Rain drums on the canvas all night. Nobody sleeps much.','An owl keeps watch with you until the fire burns low.','The stars are out, more of them than you can count.','A fox steals a heel of bread and is gone before you can shout.']),k:'night'});return{lines:out}}
  return null}
/* ---------- fights, blow by blow ---------- */
const FOE_NAMES={bandits:['cutthroat','highwayman','brigand','footpad','deserter','ruffian'],wolves:['wolf','grey wolf','she-wolf','old wolf']};
const youW=S=>Math.max(3,8*S.hp/100)+sk(S,'atk')*2.2+sk(S,'def')*1.4+(S.ride==='horse'?2:0);
function newBattle(S,e,caught){const wolves=e.k==='wolves',n=wolves?clampN(Math.round(e.str/5),2,7):foeCount(e.str),w=e.str/n;
  const foes=[];for(let i=0;i<n;i++){const hp=Math.round(w*BAL.H*(.9+rnd()*.2));foes.push({id:i,n:wolves?pickOne(FOE_NAMES.wolves):(e.unit||pickOne(FOE_NAMES.bandits)),hp,max:hp,w,down:0})}
  if(!wolves&&n>=4){foes[0].n='ringleader';foes[0].w=w*1.5;foes[0].hp=foes[0].max=Math.round(foes[0].max*1.5);foes[0].boss=1}
  const ours=[{id:'you',n:heroOf(S).name,you:1,down:0}];for(let i=0;i<S.guards;i++){const vet=i<S.vets,gw=vet?11:7,hp=Math.round(gw*BAL.H);ours.push({id:'g'+i,n:vet?'veteran':'guard',vet,w:gw,hp,max:hp,down:0})}
  return{k:e.k,e,foes,ours,round:0,n0:n,hp0:S.hp,caught:!!caught,over:null,wolves}}
function battleRound(S,B){const L=[],ev=[],living=a=>a.filter(x=>!x.down);B.round++;
  const swing=(w,ac)=>rnd()<ac?Math.max(1,Math.round(w*BAL.D/ac*(.6+rnd()*.8))):0;
  // your side swings
  for(const o of living(B.ours)){const tg=living(B.foes);if(!tg.length)break;const f=tg.find(x=>x.boss)&&rnd()<.3?tg.find(x=>x.boss):pickOne(tg);
    const ac=o.you?.62+sk(S,'atk')*.02:.62,d=swing(o.you?youW(S):o.w,ac);
    if(d){f.hp-=d;ev.push({a:o.id,t:f.id,hit:1,d});if(f.hp<=0){f.down=1;ev.push({k:'down',side:1,id:f.id});L.push(`${o.you?'You strike':`Your ${o.n} strikes`} down ${f.boss?'the':'a'} ${f.n}!`)}}
    else ev.push({a:o.id,t:f.id,hit:0})}
  if(!living(B.foes).length){B.over='won'}
  else if(living(B.foes).length<=B.n0/2&&rnd()<(B.wolves?.35:.25)){B.over='won';L.push(B.wolves?'The pack loses its nerve and melts into the dark.':'The rest of them break and run for the trees.')}
  if(!B.over){// they swing back
    for(const f of living(B.foes)){const tg=living(B.ours);if(!tg.length)break;const o=tg.length===1||rnd()<.4?tg[0]:pickOne(tg.slice(1));const you=!!o.you;
      const ac=(you?.62-sk(S,'def')*.025:.62)*(B.caught&&B.round===1?1.2:1);let d=swing(f.w,Math.min(.95,ac));if(you&&d)d=Math.max(1,Math.round(d*(1-sk(S,'def')*.06)*BAL.Y));
      if(d){if(you){S.hp-=d;ev.push({a:f.id,t:'you',hit:1,d,foe:1})}else{o.hp-=d;ev.push({a:f.id,t:o.id,hit:1,d,foe:1});if(o.hp<=0){o.down=1;ev.push({k:'down',side:0,id:o.id});L.push(`Your ${o.n} falls!`)}}}
      else ev.push({a:f.id,t:o.id,hit:0,foe:1})}
    if(S.hp<=Math.max(12,B.hp0*.3))B.over='lost'}
  return{lines:L,ev}}
function battleEnd(S,B,how){const out=[],e=B.e;S.stats.fights++;
  // fallen guards leave the party
  const lost=B.ours.filter(o=>!o.you&&o.down);if(lost.length){const v=lost.filter(o=>o.vet).length;S.guards-=lost.length;S.vets=Math.max(0,S.vets-v);out.push(`${lost.length} of your guards ${lost.length>1?'are':'is'} too badly hurt to go on, and turn back.`)}
  if(how==='won'){S.stats.won++;gainXP(S,3,out);if(B.wolves){out.push('The road is yours again.')}else{const loot=ri(15,40)*(1+Math.floor(e.str/10));S.coin+=loot;addGuild(S,'warden',e.bq?12:3);out.push(`Victory! They leave ${loot} crowns in the dirt.`);
      if(e.bq){const q=S.quests.find(x=>x.id===e.bq);if(q){q.won=1;out.push('The bounty is yours: collect it at any Warden post (Stonewatch) or the next town.')}}}}
  else if(how==='fled'){out.push('You break away and run until your lungs burn.')}
  else if(how==='surrender'){let n=0;for(const g of GK){if(g==='prov')continue;const q=Math.ceil((S.cargo[g]||0)*.35);if(q){S.cargo[g]-=q;n+=q;if(!S.cargo[g])delete S.cargo[g]}}const c=Math.round(S.coin*.15);S.coin-=c;out.push(`You throw down your weapon. They take ${n} goods and ${c} crowns.`);if(e.bq){const q=S.quests.find(x=>x.id===e.bq);if(q)q.met=0}}
  else{if(B.wolves){let n=0;for(const g of GK){if(g==='prov')continue;const q=Math.floor((S.cargo[g]||0)*.1);if(q){S.cargo[g]-=q;n+=q;if(!S.cargo[g])delete S.cargo[g]}}out.push(`The wolves tear through your packs before they lose interest${n?` (${n} goods ruined)`:''}.`)}
    else{const c=Math.round(Math.min(S.coin*.25,250+e.str*15));S.coin-=c;let n=0;for(const g of GK){if(g==='prov')continue;const q=Math.floor((S.cargo[g]||0)*.2);if(q){S.cargo[g]-=q;n+=q;if(!S.cargo[g])delete S.cargo[g]}}
      out.push(`You are beaten. They strip ${c} crowns and ${n} goods from the caravan and leave you in the ditch.`);if(e.bq){const q=S.quests.find(x=>x.id===e.bq);if(q)q.met=0}}}
  S.coin=Math.max(0,Math.round(S.coin));if(S.hp<=0)return{lines:out,dead:death(S)};S.hp=Math.max(S.hp,1);return{lines:out}}
function battleFlee(S,B){const ch=.35+(S.ride==='horse'?.35:0)+sk(S,'travel')*.05-Math.min(.25,load(S)/Math.max(1,cap(S))*.25);return rnd()<ch}
/* ---------- the flavour of the road ---------- */
const CAMP_LINES={road:['The sun sets. You make camp in a hedged field beside the king\'s road.','Dusk. You pull off the road and light a fire.'],track:['Night falls. You camp in the lee of a dry-stone wall.'],
 hills:['You make camp in a fold of the hills, out of the wind.','The light goes. You camp beside a cairn on the ridge.'],forest:['You make camp under the great trees. Every crack of a twig sounds like a footstep.'],
 marsh:['You camp on a hummock of dry ground while the frogs sing.'],pass:['You shelter for the night between two boulders. The cold bites.']};
const DAWN_LINES=['Dawn. You break camp and press on.','First light. You stamp out the fire and get moving.','A grey morning. You load up and take to the road.','The sun is up. Time to go.'];
const AMB={any:[['A milestone tells you the way is good.'],['You pass a farmer driving geese to market.'],['A pedlar\'s dog follows you for a mile, then loses interest.'],['Two pilgrims wish you a safe road.'],['You stop to water the animals at a stream.'],
  ['A post rider thunders past, scattering gravel.'],['You share a few words with a carter going the other way.'],['A gibbet creaks at the crossroads. You do not linger.'],['Crows argue over a fallen apple tree.'],['You pass the burnt shell of a farmhouse.']],
 road:[['The king\'s road runs straight and true between the fields.'],['A coach and four rattles past in a cloud of dust.'],['Children wave from a cottage door.']],
 forest:[['Sunlight comes down through the leaves in long gold bars.'],['Something large moves off through the undergrowth.'],['The trees close in overhead. It goes dim and quiet.']],
 hills:[['The road climbs. Below, the whole valley spreads out like a map.'],['Sheep scatter off the road ahead of you.'],['A buzzard turns slow circles overhead.']],
 pass:[['Loose stones clatter away down the slope.'],['The wind howls through the pass.'],['Snow lies in the gullies even now.']],
 marsh:[['The causeway runs dead straight across the reed beds.'],['Mist hangs over the black water.'],['A heron lifts off, slow and grey.']],
 track:[['The track is rutted and the going is slow.'],['Hedges grow so tall here they meet overhead.']],
 winter:[['Frost crunches under the wheels.'],['Snow begins to fall, soft and silent.']],summer:[['The heat shimmers off the road.'],['Bees drone in the hedgerows.']]};
function ambient(S,r){const T=S.trip,x=rnd(),sea=seasonOf(S.day);
  if(x<.06){const c=ri(1,6);S.coin+=c;return{t:`Something glints in the dust: ${c} crown${c>1?'s':''}.`,k:'good'}}
  if(x<.1&&S.ride!=='foot'){if(sk(S,'travel')>=2)return{t:`A shoe works loose, but you have it nailed back on in minutes.`,k:'news'};T.hrs+=1;return{t:'A loose shoe costs you an hour at the roadside.',k:'bad'}}
  if(x<.14&&sk(S,'travel')>=1){T.hrs=Math.max(T.h+1,T.hrs-1);return{t:'You spot a shortcut over the fields and save an hour.',k:'good'}}
  if(x<.17){const n=ri(1,3);if(load(S)+n<=cap(S)){S.cargo.prov=(S.cargo.prov||0)+n;return{t:`You forage ${n} provision${n>1?'s':''} from the hedgerows.`,k:'good'}}}
  const pool=AMB.any.concat(AMB[r.terr]||[],sea===3?AMB.winter:sea===1?AMB.summer:[]);return{t:pickOne(pool)[0],k:'amb'}}
