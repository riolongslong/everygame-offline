/* ===================== BANNER WAR: the campaign (pure logic, no DOM) ===================== */
const SEAT={iron:'Ironhold',clans:'Skjaldvik',elves:'Aelindor',legion:'Vharn Necropolis',horde:'Gorrak\'s Pit'};
/* 26 territories on a 1000 × 640 map. r: home, border, A, B, C, D (realms in rising order). */
const NODES=[
 {id:'h0',n:'',r:'H',x:92,y:330,adj:['h1','h2','b1'],k:'seat'},
 {id:'h1',n:'Brackenford',r:'H',x:175,y:200,adj:['h0','b0','b1'],k:'town'},
 {id:'h2',n:'Saltmarsh',r:'H',x:175,y:465,adj:['h0','b2','b1'],k:'town'},
 {id:'b0',n:'Gallows Hill',r:'X',x:292,y:140,adj:['h1','b1','a0'],k:'field',lay:'hills'},
 {id:'b1',n:'Crossroads Inn',r:'X',x:300,y:315,adj:['h0','h1','h2','b0','b2','b3'],k:'mine',lay:'open'},
 {id:'b2',n:'Fenwick Mill',r:'X',x:292,y:470,adj:['h2','b1','b3','c0'],k:'town',lay:'bog'},
 {id:'b3',n:'Old Watchtower',r:'X',x:395,y:390,adj:['b1','b2','d0','a2','c2'],k:'fort',lay:'mixed'},
 {id:'a0',n:'Thornwall',r:'A',x:430,y:110,adj:['b0','a1','a2'],k:'town',lay:'forest'},
 {id:'a1',n:'Ravenscar',r:'A',x:545,y:70,adj:['a0','a2','a3'],k:'shrine',ab:'fire',lay:'hills'},
 {id:'a2',n:'Wolfsgate',r:'A',x:525,y:205,adj:['a0','a1','a3','b3','d0'],k:'fort',lay:'pass'},
 {id:'a3',n:'Blackmere',r:'A',x:640,y:160,adj:['a1','a2','a4','d1','d3'],k:'mine',lay:'river'},
 {id:'a4',n:'',r:'A',x:705,y:62,adj:['a3','d3'],k:'cap',lay:'open'},
 {id:'c0',n:'Hollowmere',r:'B',x:430,y:520,adj:['b2','c1','c2'],k:'town',lay:'bog'},
 {id:'c1',n:'Greyfen Abbey',r:'B',x:545,y:575,adj:['c0','c2','c3'],k:'shrine',ab:'repair',lay:'mixed'},
 {id:'c2',n:'Kingsbridge',r:'B',x:525,y:440,adj:['c0','c1','c3','b3','d0'],k:'field',lay:'river'},
 {id:'c3',n:'Ashby Fields',r:'B',x:640,y:495,adj:['c1','c2','c4','d2'],k:'mine',lay:'open'},
 {id:'c4',n:'',r:'B',x:705,y:590,adj:['c3','e1'],k:'cap',lay:'forest'},
 {id:'d0',n:'The Long March',r:'C',x:625,y:325,adj:['b3','a2','c2','d1','d2'],k:'field',lay:'open'},
 {id:'d1',n:'Highcairn',r:'C',x:720,y:255,adj:['d0','a3','d3','d4'],k:'fort',lay:'hills'},
 {id:'d2',n:'Redwater',r:'C',x:720,y:405,adj:['d0','c3','d4','e1'],k:'town',lay:'river'},
 {id:'d3',n:'Eagle\'s Eyrie',r:'C',x:805,y:175,adj:['d1','a3','a4','d4','e0'],k:'shrine',ab:'scouts',lay:'pass'},
 {id:'d4',n:'',r:'C',x:800,y:330,adj:['d1','d2','d3','e2'],k:'cap',lay:'mixed'},
 {id:'e0',n:'Gravemoor',r:'D',x:885,y:200,adj:['d3','e2'],k:'fort',lay:'forest'},
 {id:'e1',n:'Cinderfall',r:'D',x:885,y:470,adj:['d2','c4','e2'],k:'town',lay:'bog'},
 {id:'e2',n:'The Bone Road',r:'D',x:895,y:335,adj:['e0','e1','d4','e3'],k:'field',lay:'pass'},
 {id:'e3',n:'',r:'D',x:962,y:335,adj:['e2'],k:'cap',lay:'open'}];
const NODE=Object.fromEntries(NODES.map(n=>[n.id,n]));
const REGION={H:{n:'Homeland',tier:[0,0]},X:{n:'The Borderlands',tier:[0,1]},A:{tier:[1,3],cap:4},B:{tier:[2,3],cap:5},C:{tier:[4,5],cap:6},D:{tier:[6,7],cap:8}};
const KIND={seat:{n:'Your seat',ic:'🏰'},town:{n:'Market town',ic:'🏘️',d:'Taxes: +40 gold when taken.'},mine:{n:'Silver mine',ic:'⛏️',d:'+25 gold after every battle while you hold it.'},
  fort:{n:'Fortress',ic:'🏯',d:'A siege: walls are far stronger. Taking it adds 10% to your own walls.'},field:{n:'Battlefield',ic:'⚑',d:'Hold most of the lanes at once to win the field.'},
  shrine:{n:'Guild hall',ic:'🔔',d:'Unlocks a new ability.'},cap:{n:'Capital',ic:'👑',d:'The enemy commander rides out. Defeat them to break the realm.'}};
const RANKS=['Squire','Knight','Baron','Viscount','Earl','Marquess','Duke','High King'];
const rankOf=r=>RANKS[Math.min(RANKS.length-1,Math.floor(Math.sqrt(r/120)))];
function realmsFor(fac){const fin=fac==='legion'?'iron':'legion',rest=PLAYABLE.filter(f=>f!==fac&&f!==fin);return{A:'horde',B:rest[0],C:rest[1],D:fin}}
function newCampaign(fac,diff){const R=realmsFor(fac),T={};
  for(const n of NODES){let owner=n.r==='H'?fac:n.r==='X'?({b0:R.A,b1:R.C,b2:R.B,b3:R.C})[n.id]:R[n.r];const rg=REGION[n.r];
    const tier=n.k==='cap'?rg.cap:n.r==='H'?0:rg.tier[0]+((n.id.charCodeAt(1)*7+n.x)%(rg.tier[1]-rg.tier[0]+1));T[n.id]={owner,tier,lost:0}}
  const F=FAC[fac];return{v:3,fac,diff:diff||'normal',gold:200,renown:0,turn:1,R,T,unl:F.roster.slice(0,4).map(r=>r[0]),abil:['volley','rally','reinforce'],loadout:['volley','rally'],
    tech:{},won:0,lost:0,raidsWon:0,raid:null,log:[`You raise your banner over ${SEAT[fac]}.`],done:false,started:Date.now(),bestT:0,caps:[],stats:{kills:0,lost:0,segs:0,bosses:0}}}
const nodeName=(C,id)=>{const n=NODE[id];if(n.n)return n.n;if(id==='h0')return SEAT[C.fac];return SEAT[C.T[id].owner]||'Capital'};
const owned=(C,id)=>C.T[id].owner===C.fac;
const canAttack=(C,id)=>!owned(C,id)&&NODE[id].adj.some(a=>owned(C,a));
function aiTech(tier){const l=n=>Math.max(0,Math.min(3,Math.floor((tier-n)/2)));return{blades:l(1),mail:l(1),bodkin:l(2),horses:l(3),stone:l(2),towers:l(2),engineers:l(4),treasury:l(3)}}
/* which enemy units a realm fields at a given strength */
function aiRoster(fac,tier){const r=FAC[fac].roster.map(x=>x[0]);return r.slice(0,Math.max(2,Math.min(r.length,4+tier)))}
function objFor(C,id,raid){const n=NODE[id];if(raid)return{k:'defend',t:150};
  if(C.won<2&&n.k!=='cap')return{k:'conquest'};// learn to break a wall before anything fancier
  if(n.k==='cap')return{k:'boss',at:45};if(n.k==='field')return{k:'hold',t:55};if(n.k==='fort')return{k:'siege'};return{k:'conquest'}}
function battleCfg(C,id,raid){const t=C.T[id],foe=raid?raid.by:t.owner,early=!raid&&C.won<2&&NODE[id].k!=='cap',tier=raid?raid.tier:early?Math.min(C.won-1,t.tier-(t.weak||0)):Math.max(-2,t.tier-(t.weak||0));
  return{layout:NODE[id].lay||'open',diff:C.diff,obj:objFor(C,id,raid),me:{fac:C.fac,tech:C.tech,abil:C.loadout,roster:C.unl,ban:C.ban,wallB:C.fortB||0},foe:{fac:foe,tech:aiTech(tier),roster:aiRoster(foe,tier),tier,early:early?C.won+1:0},node:id,raid:!!raid}}
const rewardFor=(C,id)=>{const n=NODE[id],t=C.T[id];return Math.round((110+45*t.tier)*(n.k==='cap'?2:1)+(n.k==='town'?40:0))};
/* after a battle: returns a list of things that happened, for the results screen */
function applyResult(C,id,res,B){const out=[],n=NODE[id],raid=C.raid&&C.raid.id===id?C.raid:null,T=C.T[id],win=res==='win';C.turn++;
  if(B){C.stats.kills+=B.s[0].kills;C.stats.lost+=B.s[0].lost;C.stats.segs+=B.s[1].segs.filter(s=>s.dead).length;if(B.boss&&B.boss.dead)C.stats.bosses++}
  const mines=NODES.filter(m=>m.k==='mine'&&owned(C,m.id)).length;if(mines){C.gold+=25*mines;out.push(['⛏️',`Your mines send ${25*mines} gold`])}
  if(raid){C.raid=null;if(win){C.raidsWon++;const g=60+20*raid.tier;C.gold+=g;C.renown+=30;out.push(['🛡️',`Raid repelled: ${nodeName(C,id)} stays yours`],['💰',`+${g} gold`]);C.log.unshift(`Turn ${C.turn}: beat back a ${FAC[raid.by].n} raid on ${nodeName(C,id)}.`)}
    else{T.owner=raid.by;T.lost++;C.lost++;out.push(['🔥',`${nodeName(C,id)} falls to the ${FAC[raid.by].n}`]);C.log.unshift(`Turn ${C.turn}: lost ${nodeName(C,id)} to a ${FAC[raid.by].n} raid.`)}
    return out}
  if(win){const was=T.owner,g=rewardFor(C,id);T.owner=C.fac;T.weak=0;C.won++;C.gold+=g;const rn=40+15*T.tier;C.renown+=rn;out.push(['🏴',`${nodeName(C,id)} is yours`],['💰',`+${g} gold`],['⭐',`+${rn} renown`]);
    C.log.unshift(`Turn ${C.turn}: took ${nodeName(C,id)} from the ${FAC[was].n}.`);
    const nx=FAC[C.fac].roster.map(r=>r[0]).filter(t=>!C.unl.includes(t)),k=n.k==='cap'?2:1;for(const t of nx.slice(0,k)){C.unl.push(t);out.push(['🆕',`New unit: ${FAC[C.fac].roster.find(r=>r[0]===t)[1]}`])}
    if(n.k==='shrine'&&n.ab&&!C.abil.includes(n.ab)){C.abil.push(n.ab);out.push([ABIL[n.ab].ic,`New ability: ${ABIL[n.ab].n}`])}
    if(n.k==='fort'){C.fortB=(C.fortB||0)+.1;out.push(['🏯','Your walls are 10% stronger'])}
    if(n.k==='cap'){C.caps.push(was);out.push(['👑',`The ${FAC[was].n} is broken. Their banner colours are yours to fly.`]);
      // the realm surrenders what it still holds
      for(const m of NODES)if(m.r===n.r&&C.T[m.id].owner===was){C.T[m.id].owner=C.fac}
      if(n.id==='e3'){C.done=true;out.push(['🏆','The war is won. Every banner bows to yours.'])}}}
  else{const g=Math.min(C.gold,Math.round(40+C.gold*.15));C.gold-=g;C.lost++;C.renown+=10;T.weak=Math.min(2,(T.weak||0)+1);out.push(['💀',`Defeat at ${nodeName(C,id)}`],['🩸','Their garrison is bloodied too: it will be weaker next time'],['💸',`The retreat costs ${g} gold`]);C.log.unshift(`Turn ${C.turn}: driven back at ${nodeName(C,id)}.`)}
  return out}
/* the enemy strikes back: maybe a raid on a border territory */
function rollRaid(C,rnd=Math.random){if(C.done||C.raid)return null;const ch={easy:.18,normal:.28,hard:.38}[C.diff]||.28;if(C.turn<4||rnd()>ch)return null;
  const tgts=NODES.filter(n=>owned(C,n.id)&&n.id!=='h0'&&n.adj.some(a=>!owned(C,a)));if(!tgts.length)return null;const n=tgts[Math.floor(rnd()*tgts.length)];
  const foes=n.adj.filter(a=>!owned(C,a)).map(a=>C.T[a]);const by=foes[Math.floor(rnd()*foes.length)];C.raid={id:n.id,by:by.owner,tier:Math.max(0,by.tier-1)};
  C.log.unshift(`Turn ${C.turn}: the ${FAC[by.owner].n} march on ${nodeName(C,n.id)}!`);return C.raid}
/* tech: levelled nodes and either/or picks */
function techCost(C,node){const lv=C.tech[node.id]||0;if(node.pick)return C.tech[node.id]?null:node.c[0];return lv>=node.lv?null:node.c[lv]}
function canTech(C,bi,ni){const b=TECH[bi],node=b.nodes[ni];if(node.pick){const req=b.nodes.filter(x=>!x.pick).every(x=>(C.tech[x.id]||0)>=1);return req}return true}
function buyTech(C,bi,ni,pickId){const node=TECH[bi].nodes[ni],c=techCost(C,node);if(c==null||C.gold<c||!canTech(C,bi,ni))return false;C.gold-=c;
  if(node.pick){if(!node.pick.some(x=>x.id===pickId))return false;C.tech[node.id]=pickId;(C.tech.picks=C.tech.picks||[]).push(pickId)}else C.tech[node.id]=(C.tech[node.id]||0)+1;return true}
/* challenges: fixed scenarios with a twist */
const CHALL=[
 {id:'line',n:'The Thin Line',d:'Spears and archers only, against a horde of wolf riders. Brace!',me:{fac:'iron',roster:['spear','archer','shield']},foe:{fac:'horde',roster:['cav','swords','berserker'],tier:0},layout:'open',obj:{k:'defend',t:120},diff:'easy'},
 {id:'walls',n:'Siege Breaker',d:'Their walls are doubled. Rams, a catapult and nerve.',me:{fac:'clans',roster:['swords','ram','catapult','shield','tower']},foe:{fac:'iron',roster:['swords','archer','spear','xbow'],tier:2},layout:'open',obj:{k:'siege'},diff:'normal'},
 {id:'night',n:'The Long Night',d:'The dead never stop. Survive six waves.',me:{fac:'elves',roster:['swords','archer','spear','longbow','shield','heavy']},foe:{fac:'legion',roster:['swords','archer','spear','heavy','cav'],tier:0},layout:'forest',obj:{k:'survival',waves:6},diff:'normal'},
 {id:'giant',n:'Giant Slayer',d:'Gorrak Ironjaw comes for you. Kill him before he reaches your keep.',me:{fac:'legion',roster:['swords','spear','xbow','ballista','assassin']},foe:{fac:'horde',roster:['swords','archer','shield'],tier:1},layout:'mixed',obj:{k:'boss',at:20},diff:'normal'}];
