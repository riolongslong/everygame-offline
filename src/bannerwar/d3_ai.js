/* ===================== BANNER WAR: the enemy general ===================== */
function dpsVs(a,d){let m=(a.vs&&a.vs[d.cls])||1;if(a.vs&&a.vs.big&&(d.heavy||d.cls==='sie'||d.cls==='cav'))m*=a.vs.big;
  const kind=a.shot?(a.shot==='bolt'?'bolt':a.shot==='stone'?'stone':a.shot==='spear'?'spear':'arrow'):'melee';
  let arm=d.arm;if(kind==='arrow')arm*=1.4;else if(kind==='bolt')arm*=1-(a.ap||0);else if(kind==='stone'||kind==='spear')arm*=.5;
  let x=a.dmg*a.rate*m*(1-cl(arm,0,.8))*(a.shots||1);
  if(kind!=='melee'){if(d.block)x*=1-d.block;if(d.roof)x*=d.roof}else{if(d.cls==='rng')x*=1.5;if(d.cls==='sie')x*=1.3}
  if(a.wallOnly||a.docks)x=0;if(a.splash)x*=1.8;if(a.cleave)x*=1.4;if(a.charge)x*=d.brace?.4:1.15;if(a.minr)x*=.75;if(a.pierce)x*=1.5;return x}
function matchup(a,d){const ta=d.hp/Math.max(.1,dpsVs(a,d)),td=a.hp/Math.max(.1,dpsVs(d,a));let r=td/ta;
  if(a.cls==='rng'&&d.cls!=='rng'&&d.cls!=='cav'&&d.cls!=='sie')r*=1.6;if(a.stealth&&(d.cls==='rng'||d.cls==='sie'))r*=1.6;if(d.wallOnly)r*=a.cls==='inf'||a.cls==='cav'?2:1;return r}
function counterScore(st,enemies){let s=0;for(const e of enemies){const r=matchup(st,e.st);s+=(e.st.cost*(e.hp/e.max))*cl(Math.log2(r),-2,2.2)}return s/Math.pow(st.cost,.35)}
const val=u=>u.st.cost*(u.hp/u.max)*(u.st.wallOnly?.6:1);
function think(B,si,dt){const A=B.ai[si];A.t-=dt;if(A.t>0||B.over)return;const S=B.s[si],E=B.s[1-si],D=DIFFS[B.cfg.diff||'normal'],smart=si?D.smart:(B.p0smart??.85);
  A.t=(.85+Math.random()*.6)*(si?D.think:1);const mw=wallX(si),scout=S.scoutT>0;
  const L=[];for(let l=0;l<NL;l++){if(!passable(B,l))continue;const mine=[],th=[];for(const u of B.u){if(u.dead||u.lane!==l||u.onWall)continue;if(u.si===si)mine.push(u);else if(!u.stealth||scout)th.push(u)}
    const vm=mine.reduce((a,u)=>a+val(u),0),vt=th.reduce((a,u)=>a+val(u),0),near=th.length?Math.min(...th.map(u=>Math.abs(u.x-mw))):1000;
    const segMine=S.segs[SEGOF(l)],segTheirs=E.segs[SEGOF(l)];
    L.push({l,mine,th,vm,vt,near,threat:vt-vm*.85+(near<380?(380-near)*.45:0)+(segMine.dead?40:0)-(segMine.hp/segMine.max)*10,weak:(segTheirs.dead?0:segTheirs.hp/segTheirs.max)})}
  if(!L.length)return;
  const roll=Math.random();
  // 1) the faction power
  if(S.pcd<=0&&roll<.5+smart*.5){const p=S.F.power.id;let pl=null;
    if(p==='wall')pl=L.filter(x=>x.threat>40&&x.mine.length>=3).sort((a,b)=>b.threat-a.threat)[0];
    else if(p==='roots')pl=L.filter(x=>x.th.length>=4&&x.near<450).sort((a,b)=>b.th.length-a.th.length)[0];
    else if(p==='horn'){if(B.u.filter(u=>!u.dead&&u.si===si).length>=9)pl=L.sort((a,b)=>b.mine.length-a.mine.length)[0]}
    else if(p==='raise')pl=L.filter(x=>x.mine.length>=2&&x.th.length>=2).sort((a,b)=>b.threat-a.threat)[0];
    else pl=L.filter(x=>x.mine.length>=4&&x.th.length>=2).sort((a,b)=>b.mine.length-a.mine.length)[0];
    if(pl&&usePower(B,si,pl.l)==='')return}
  // 2) abilities
  for(const id of S.abil){if((S.acd[id]||0)>0||S.gold<ABIL[id].cost)continue;let pl=null;
    if(id==='volley')pl=L.filter(x=>x.th.filter(u=>!u.st.block&&!u.st.roof).length>=4).sort((a,b)=>b.th.length-a.th.length)[0];
    if(id==='fire')pl=L.filter(x=>x.th.length>=4&&x.near<520).sort((a,b)=>b.th.length-a.th.length)[0];
    if(id==='rally')pl=L.filter(x=>x.mine.length>=4&&x.th.length>=2).sort((a,b)=>b.mine.length-a.mine.length)[0];
    if(id==='reinforce')pl=L.filter(x=>x.threat>60).sort((a,b)=>b.threat-a.threat)[0];
    if(id==='repair'&&S.segs.some(g=>g.dead||g.hp<g.max*.35))pl=L[0];
    if(id==='scouts'&&B.u.some(u=>!u.dead&&u.si!==si&&u.stealth))pl=L[0];
    if(pl&&Math.random()<.4+smart*.6&&useAbil(B,si,id,pl.l)==='')return}
  // 3) stances: dig in where outnumbered, charge where winning
  if(si===1||B.auto0)for(const x of L){S.stance[x.l]=x.threat>70&&x.mine.length<=3&&x.near<520?'hold':x.vm>x.vt*2.2&&x.mine.length>=4?'charge':'adv'}
  const avail=S.roster.filter(t=>!(S.cool[t]>0)),afford=avail.filter(t=>S.ust[t].cost<=S.gold);
  const best=(enemies,pool,noSiege)=>{let b=null,bs=-1e9;for(const t of pool){const st=S.ust[t];if(noSiege&&st.cls==='sie')continue;if(st.wallOnly||st.docks)continue;
      let sc=counterScore(st,enemies)+(Math.random()-.5)*(1-smart)*6;if(sc>bs){bs=sc;b=t}}return b};
  // 4) defend the hottest lane
  const hot=L.filter(x=>x.threat>30).sort((a,b)=>b.threat-a.threat)[0];
  if(hot){let t=best(hot.th,afford,true);
    if(!t&&hot.threat>110)t=afford.slice().sort((a,b)=>S.ust[a].cost-S.ust[b].cost)[0];
    if(t){deploy(B,si,t,hot.l);A.plan=null;return}
    // can't answer yet: save for the right unit if it is close
    const want=best(hot.th,avail,true);if(want&&S.ust[want].cost-S.gold<40)return}
  // 5) the attack plan
  if(!A.plan||!L.some(x=>x.l===A.plan.lane)){const seen=S.seen||{};
    // a phantom army of what the opponent likes to send, so picks answer their habits
    const fake=[];for(const t in seen){const st=E.ust[t];if(st)for(let i=0;i<Math.min(4,seen[t]);i++)fake.push({st,hp:st.hp,max:st.hp})}
    const tgt=L.slice().sort((a,b)=>(a.vt-a.vm*.6+a.weak*120)-(b.vt-b.vm*.6+b.weak*120))[Math.random()<smart?0:Math.floor(Math.random()*L.length)];
    const pool=S.roster.filter(t=>!UT[t].wallOnly),front=best(fake.length?fake:tgt.th,pool.filter(t=>['inf','cav'].includes(UT[t].cls)))||pool[0],
      sup=best(fake.length?fake:tgt.th,pool.filter(t=>UT[t].cls==='rng'||UT[t].cls==='sp'))||front;
    const list=[front,front,sup];
    const sieges=S.roster.filter(t=>UT[t].cls==='sie');
    if(sieges.length&&(B.t>50||S.tier>=2)&&Math.random()<.45+smart*.3){const wall=tgt.weak>0;const s=wall&&tgt.th.length<=2?sieges.find(t=>t==='ram'||t==='tower')||sieges[0]:sieges.find(t=>t==='catapult'||t==='ballista')||sieges[0];list.push(s)}
    if(tgt.th.some(u=>u.st.cls==='rng'||u.st.cls==='sie')){const r=S.roster.find(t=>t==='cav'||t==='assassin');if(r)list.splice(1,0,r)}
    // a feint: one cheap soldier down another lane, so the whole field matters
    let fl=null;const others=L.filter(x=>x.l!==tgt.l);if(others.length&&Math.random()<.35){fl=others[Math.floor(Math.random()*others.length)].l;list.splice(1,0,pool.slice().sort((a,b)=>S.ust[a].cost-S.ust[b].cost)[0])}
    A.plan={lane:tgt.l,list,i:0,fl,fi:1}}
  const P=A.plan,next=P.list[P.i];if(!next){A.plan=null;return}
  const st=S.ust[next];
  if(st&&st.cost<=S.gold&&!(S.cool[next]>0)){if(deploy(B,si,next,P.fl!=null&&P.i===P.fi?P.fl:P.lane)===''){P.i++;if(P.i>=P.list.length)A.plan=null}}
  else if(S.gold>=S.cap*.95&&afford.length){deploy(B,si,afford[Math.floor(Math.random()*afford.length)],P.lane)}}
/* ---------- hints: the move a good general would make now, and why (for side 0) ---------- */
const PLU=n=>/man$/.test(n)?n.replace(/man$/,'men'):/(s|x)$/.test(n)?n:n+'s';
const LANEN=l=>['top lane','second lane','third lane','fourth lane','fifth lane','bottom lane'][l];
function laneInfo(B,si){const S=B.s[si],E=B.s[1-si],mw=wallX(si),scout=S.scoutT>0,out=[];
  for(let l=0;l<NL;l++){if(!passable(B,l)){out.push(null);continue}const mine=[],th=[];for(const u of B.u){if(u.dead||u.lane!==l||u.onWall)continue;if(u.si===si)mine.push(u);else if(!u.stealth||scout)th.push(u)}
    const vm=mine.reduce((a,u)=>a+val(u),0),vt=th.reduce((a,u)=>a+val(u),0),near=th.length?Math.min(...th.map(u=>Math.abs(u.x-mw))):1000,seg=S.segs[SEGOF(l)],eseg=E.segs[SEGOF(l)];
    out.push({l,mine,th,vm,vt,near,danger:(vt-vm*.9)*(near<420?1.6:near<650?1:.5)+(seg.dead&&vt>0?80:0),eweak:eseg.dead?0:eseg.hp/eseg.max})}return out}
function hintFor(B){const si=0,S=B.s[si];if(B.over)return null;const L=laneInfo(B,si).filter(Boolean);if(!L.length)return null;
  const avail=S.roster.filter(t=>!(S.cool[t]>0)&&!UT[t].wallOnly&&!UT[t].docks),afford=avail.filter(t=>S.ust[t].cost<=S.gold);
  const pick=(foes,pool)=>{let b=null,bs=-1e9;for(const t of pool){const sc=counterScore(S.ust[t],foes);if(sc>bs){bs=sc;b=t}}return b};
  const nm=t=>S.ust[t].name,why=(t,foes)=>{const top={};for(const u of foes)top[u.st.name]=(top[u.st.name]||0)+u.st.cost;const k=Object.keys(top).sort((a,b)=>top[b]-top[a])[0];return k?`${PLU(nm(t))} are strong against their ${PLU(k)}`:''};
  // 1) a lane about to break
  const hot=L.filter(x=>x.danger>45).sort((a,b)=>b.danger-a.danger)[0];
  if(hot){const sh=hot.th.filter(u=>!u.st.block&&!u.st.roof).length;
    if(S.pcd<=0&&S.F.power.id!=='horn'&&S.F.power.id!=='raise'&&hot.th.length>=3)return{t:'power',l:hot.l,why:`Use ${S.F.power.n} on the ${LANEN(hot.l)}: it is about to break.`};
    if(S.abil.includes('volley')&&!(S.acd.volley>0)&&S.gold>=ABIL.volley.cost&&sh>=4)return{t:'abil',id:'volley',l:hot.l,why:`An Arrow Volley will thin the crowd on the ${LANEN(hot.l)}.`};
    if(S.abil.includes('fire')&&!(S.acd.fire>0)&&S.gold>=ABIL.fire.cost&&hot.th.length>=4)return{t:'abil',id:'fire',l:hot.l,why:`Fire Pots on the ${LANEN(hot.l)}: they are bunched up.`};
    if(S.abil.includes('reinforce')&&!(S.acd.reinforce>0))return{t:'abil',id:'reinforce',l:hot.l,why:`Free Reinforcements for the ${LANEN(hot.l)}.`};
    const t=pick(hot.th,afford);if(t)return{t:'unit',id:t,l:hot.l,why:`Defend the ${LANEN(hot.l)}. ${why(t,hot.th)}.`};
    const w=pick(hot.th,avail);if(w)return{t:'save',id:w,l:hot.l,why:`Save up for a ${nm(w)} to defend the ${LANEN(hot.l)}.`}}
  if(S.abil.includes('repair')&&!(S.acd.repair>0)&&S.gold>=ABIL.repair.cost&&S.segs.some(g=>g.dead||g.hp<g.max*.4))return{t:'abil',id:'repair',l:0,why:'Your wall is crumbling: send the Masons.'};
  // 2) press an attack: back up a lane you are winning, or open the weakest one
  let push=L.filter(x=>x.vm>0&&x.vm>=x.vt).sort((a,b)=>(b.vm-b.vt)-(a.vm-a.vt))[0],second=false;
  // a lane that is safely yours: open a second front instead of piling on
  if(push&&push.vm>push.vt*2+160){const o=L.filter(x=>x.l!==push.l&&x.vt<60).sort((a,b)=>(a.vt+a.eweak*120+Math.abs(a.l-push.l)*-8)-(b.vt+b.eweak*120+Math.abs(b.l-push.l)*-8))[0];if(o){push=null;second=o}}
  const tgt=second||push||L.slice().sort((a,b)=>(a.vt+a.eweak*150)-(b.vt+b.eweak*150))[0];
  const enemyMix=B.u.filter(u=>!u.dead&&u.si===1&&!u.stealth);
  const sieges=avail.filter(t=>UT[t].cls==='sie');
  if(tgt.vm>=120&&tgt.th.length<=1&&tgt.eweak>0&&sieges.length){const s=sieges.find(t=>S.ust[t].cost<=S.gold);if(s)return{t:'unit',id:s,l:tgt.l,why:`Your troops hold the ${LANEN(tgt.l)}: send a ${nm(s)} to batter their wall.`};if(S.gold<S.cap*.9)return{t:'save',id:sieges[0],l:tgt.l,why:`Save for a ${nm(sieges[0])} to batter their wall.`}}
  if(S.gold<70&&S.gold<S.cap*.9)return{t:'wait',why:'Let your gold build up for a moment: troops sent together win.'};
  const front=pick(enemyMix.length?enemyMix:tgt.th,afford.filter(t=>UT[t].cls==='inf'||UT[t].cls==='cav'))||afford[0];
  const sup=pick(enemyMix.length?enemyMix:tgt.th,afford.filter(t=>UT[t].cls==='rng'));
  const lead=tgt.mine.filter(u=>u.st.cls==='inf'||u.st.cls==='cav').length,t=lead>=2&&sup&&tgt.mine.filter(u=>u.st.cls==='rng').length<lead?sup:front;
  if(!t)return null;return{t:'unit',id:t,l:tgt.l,why:second?`The ${LANEN(L.find(x=>x.vm>x.vt*2+160).l)} is yours. Open a second front on the ${LANEN(tgt.l)}.`:push?`Reinforce the push on the ${LANEN(tgt.l)}.`:`Open a new front on the ${LANEN(tgt.l)}: it is their weakest.`}}
