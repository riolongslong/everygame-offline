/* ===================== BANNER WAR: army, tech, chronicle, records, modes, results ===================== */
function armyView(v){const C=SV.camp,f=C.fac,R=FAC[f].roster;
  v.innerHTML=`<div class="sec">Your army</div><p class="lead">${FAC[f].blurb} <b>${FAC[f].power.n}:</b> ${FAC[f].power.d}</p>
  <div class="army">${R.map(([t,nm],i)=>{const lock=!C.unl.includes(t),st=unitStats({fac:f,F:FAC[f],tech:C.tech,i:0},t),U=UT[t];
   return`<div class="uc ${lock?'lock':''}" data-t="${t}"><div class="pt"><i data-pt="${f}:${t}:84"></i></div><div><b>${nm}</b><em>${lock?'🔒':'🪙 '+st.cost}</em>
    <div class="sl"><span>❤ ${Math.round(st.hp)}</span><span>⚔ ${Math.round(st.dmg*(st.shots||1))}</span><span>↔ ${Math.round(st.range)}</span><span>» ${Math.round(st.spd)}</span><span>🛡 ${Math.round(st.arm*100)}%</span></div>
    <p class="g">▲ ${U.good}</p><p class="bd">▼ ${U.bad}</p>${lock?`<p style="color:var(--muted)">Unlocks with ${i===C.unl.length?'your next victory':'a later victory'}.</p>`:''}</div></div>`}).join('')}</div>
  <div class="sec">Abilities</div><div class="abpick">${Object.keys(ABIL).map(a=>`<button class="${C.abil.includes(a)?'on':''}" disabled><i>${ABIL[a].ic}</i>${ABIL[a].n}<small>${C.abil.includes(a)?ABIL[a].d:'Take the right guild hall to unlock'}</small></button>`).join('')}</div>`;
  fillPortraits(v);$$('.uc',v).forEach(c=>c.onclick=()=>{sfx('tap');unitInfo(f,c.dataset.t)})}
function techView(v){const C=SV.camp;const spent=TECH.reduce((a,b)=>a+b.nodes.reduce((x,n)=>x+(n.pick?(C.tech[n.id]?n.c[0]:0):n.c.slice(0,C.tech[n.id]||0).reduce((p,q)=>p+q,0)),0),0);
  v.innerHTML=`<div class="sec">Tech &amp; fortifications</div><p class="lead">Gold from victories buys lasting improvements. Each branch ends in a choice between two capstones, and you can't afford everything. You have <b style="color:#ffd977">🪙 ${C.gold}</b> (${spent} invested).</p>
  ${TECH.map((b,bi)=>`<div class="tb"><h4>${b.ic} ${b.b}</h4>${b.nodes.map((n,ni)=>{if(n.pick){const ch=C.tech[n.id],ok=canTech(C,bi,ni);
     return`<div class="tn" style="grid-template-columns:1fr"><div><b>Capstone · 🪙 ${n.c[0]}</b><small>${ch?'Chosen.':ok?'Choose one. This cannot be undone.':'Buy one level of each upgrade above first.'}</small>
      <div class="pk">${n.pick.map(p=>`<button data-b="${bi}" data-n="${ni}" data-p="${p.id}" class="${ch===p.id?'on':''}" ${ch||!ok||C.gold<n.c[0]?'disabled':''}><b>${p.n}</b>${p.d}</button>`).join('')}</div></div></div>`}
    const lv=C.tech[n.id]||0,c=techCost(C,n);return`<div class="tn"><div><b>${n.n}</b><span class="pips">${Array.from({length:n.lv},(x,i)=>`<i class="${i<lv?'f':''}"></i>`).join('')}</span><small>${n.d}</small></div>
     <button data-b="${bi}" data-n="${ni}" ${c==null||C.gold<c?'disabled':''}>${c==null?'Max':'🪙 '+c}</button></div>`}).join('')}</div>`).join('')}`;
  $$('button[data-b]',v).forEach(b=>b.onclick=()=>{const ok=buyTech(C,+b.dataset.b,+b.dataset.n,b.dataset.p);if(ok){sfx('coin');saveNow();
    if((C.tech.picks||[]).length>=6)ach('tech');render()}else sfx('error')})}
function logView(v){const C=SV.camp;const own=NODES.filter(n=>owned(C,n.id)).length;
  v.innerHTML=`<div class="sec">Chronicle</div><div class="stgrid"><div><b>${C.won}</b>victories</div><div><b>${C.lost}</b>defeats</div><div><b>${own}</b>territories</div><div><b>${C.stats.kills}</b>enemies slain</div><div><b>${C.stats.segs}</b>walls broken</div><div><b>${C.caps.length}/4</b>realms broken</div></div>
  <p class="lead">${rankOf(C.renown)} ${esc(SEAT[C.fac])} · ${C.renown} renown · ${({easy:'Easy',normal:'Normal',hard:'Hard'})[C.diff]}</p>
  <div class="log">${C.log.slice(0,40).map(l=>`<div>${esc(l)}</div>`).join('')}</div>`}
function recView(v,top){const R=SV.rec;
  v.innerHTML=`${top?'<button class="go2" id="rcBack" style="width:auto;padding:8px 14px">← Menu</button>':''}<div class="sec">Records</div>
  <div class="stgrid"><div><b>${R.battles}</b>battles</div><div><b>${R.wins}</b>wins</div><div><b>${R.kills}</b>enemies slain</div><div><b>${R.fast?fmtT(R.fast):'—'}</b>fastest win</div><div><b>${Math.max(0,...Object.values(R.surv))||'—'}</b>best wave</div><div><b>${R.camps.length}</b>campaigns won</div></div>
  ${R.camps.length?`<div class="log">${R.camps.slice(-6).reverse().map(c=>`<div>🏆 ${FAC[c.fac].n} · ${c.diff} · ${c.turns} turns</div>`).join('')}</div>`:''}
  <div class="sec">Banners</div><p class="lead">Your banner flies over your keep and every lane you hold.</p>
  <div class="bans">${BANNERS.map(b=>{const own=SV.cos.own.includes(b.id),col=b.col||'#c9973a';return`<button data-b="${b.id}" class="${SV.cos.sel===b.id?'on':''}" ${own?'':'disabled'} title="${b.how}">${banSVG(col)}${b.n}<br><small style="color:var(--muted);font-weight:700">${own?(SV.cos.sel===b.id?'Flying':'Fly it'):b.how}</small></button>`}).join('')}</div>
  <div class="sec">Trophies</div><div class="achs">${ACH.map(a=>{const g=hasAch(a[0]);return`<div class="${g?'':'no'}"><span>${g?'🏆':'🔒'}</span><b>${a[1]}</b><small>${a[2]} · ${a[3]} chips</small></div>`}).join('')}</div>`;
  const b=$('#rcBack');if(b)b.onclick=()=>{sfx('tap');UI.view='menu';render()};
  $$('.bans button',v).forEach(b=>b.onclick=()=>{sfx('flag');SV.cos.sel=b.dataset.b;saveNow();recView(v,top)})}
/* ---------- skirmish, survival and challenges ---------- */
function skirmSheet(){const o=SV.sk||{me:'iron',foe:'clans',lay:'open',obj:'conquest',diff:'normal',tech:0,ab:['volley','rally']};
  const draw=()=>{const ov=openOv(`<h2>Skirmish</h2><div class="lab">You</div>${segUI('skMe',PLAYABLE.map(f=>[f,FAC[f].short||FAC[f].n]),o.me)}
   <div class="lab">Enemy</div>${segUI('skFoe',Object.keys(FAC).map(f=>[f,FAC[f].short||FAC[f].n]),o.foe)}
   <div class="lab">Battlefield</div>${segUI('skLay',[...Object.keys(LAYOUTS).map(k=>[k,k[0].toUpperCase()+k.slice(1)]),['rand','Random']],o.lay)}
   <div class="lanes">${(o.lay==='rand'?Array(6).fill(null):LAYOUTS[o.lay]).map(t=>t?`<span><i>${TICON[t]}</i>${TERRN[t].split(' ')[0]}</span>`:'<span><i>❔</i>?</span>').join('')}</div>
   <div class="lab">Objective</div>${segUI('skObj',[['conquest','Conquest'],['siege','Siege'],['hold','Hold'],['boss','Commander']],o.obj)}
   <div class="lab">Armies</div>${segUI('skT',[[0,'Raw recruits'],[4,'Veterans'],[8,'Elite']],o.tech)}
   <div class="lab">Difficulty</div>${segUI('skD',DIFF,o.diff)}
   <div class="lab">Abilities (2)</div><div class="abpick">${Object.keys(ABIL).map(a=>`<button data-a="${a}" class="${o.ab.includes(a)?'on':''}"><i>${ABIL[a].ic}</i>${ABIL[a].n}</button>`).join('')}</div>
   <button class="go" id="skGo">Fight</button><button class="go2" id="skX">Back</button>`);
   bindSeg('skMe',v=>{o.me=v;draw()});bindSeg('skFoe',v=>{o.foe=v});bindSeg('skLay',v=>{o.lay=v;draw()});bindSeg('skObj',v=>o.obj=v);bindSeg('skT',v=>o.tech=+v);bindSeg('skD',v=>o.diff=v);
   $$('.abpick button',ov).forEach(b=>b.onclick=()=>{sfx('tap');const a=b.dataset.a;if(o.ab.includes(a))o.ab=o.ab.filter(x=>x!==a);else{o.ab.push(a);if(o.ab.length>2)o.ab.shift()}draw()});
   $('#skX').onclick=()=>{sfx('tap');closeOv()};
   $('#skGo').onclick=()=>{SV.sk=o;saveNow();closeOv();const lay=o.lay==='rand'?pick(Object.keys(LAYOUTS)):o.lay,tt=aiTech(+o.tech);
     startBattle({layout:lay,diff:o.diff,obj:o.obj==='boss'?{k:'boss',at:45}:o.obj==='hold'?{k:'hold',t:55}:{k:o.obj},me:{fac:o.me,tech:tt,abil:o.ab,ban:banCol()},foe:{fac:o.foe,tech:tt,tier:+o.tech}},{kind:'skirm'})}};draw()}
function survSheet(){const o=SV.sv||{me:'iron',foe:'legion',diff:'normal'};
  const draw=()=>{openOv(`<h2>Survival</h2><p>Waves arrive every 22 seconds and grow every time. You have every unit and the full tech of a veteran army. Your best: <b>${SV.rec.surv[o.diff]||0}</b> waves on ${o.diff}.</p>
   <div class="lab">You</div>${segUI('svMe',PLAYABLE.map(f=>[f,FAC[f].short||FAC[f].n]),o.me)}<div class="lab">The tide</div>${segUI('svFoe',Object.keys(FAC).map(f=>[f,FAC[f].short||FAC[f].n]),o.foe)}
   <div class="lab">Difficulty</div>${segUI('svD',DIFF,o.diff)}<button class="go" id="svGo">Man the walls</button><button class="go2" id="svX">Back</button>`);
   bindSeg('svMe',v=>o.me=v);bindSeg('svFoe',v=>o.foe=v);bindSeg('svD',v=>{o.diff=v;draw()});$('#svX').onclick=()=>{sfx('tap');closeOv()};
   $('#svGo').onclick=()=>{SV.sv=o;saveNow();closeOv();startBattle({layout:'open',diff:o.diff,obj:{k:'survival'},me:{fac:o.me,tech:aiTech(4),abil:['volley','repair'],ban:banCol()},foe:{fac:o.foe,tech:aiTech(2),tier:0}},{kind:'surv'})}};draw()}
function challSheet(){const ov=openOv(`<h2>Challenges</h2><p>Fixed battles with a twist. Each can be finished once for a trophy; replay them as often as you like.</p>
  <div class="log">${CHALL.map(c=>`<button class="mb" data-c="${c.id}" style="width:100%;min-height:0"><i>${SV.rec.chall[c.id]?'✅':'🎯'}</i><b>${c.n}</b><small>${c.d} You: ${FAC[c.me.fac].n}. Foe: ${FAC[c.foe.fac].n}.</small></button>`).join('')}</div><button class="go2" id="chX">Back</button>`);
  $('#chX').onclick=()=>{sfx('tap');closeOv()};$$('[data-c]',ov).forEach(b=>b.onclick=()=>{const c=CHALL.find(x=>x.id===b.dataset.c);closeOv();
    startBattle({layout:c.layout,diff:c.diff,obj:c.obj,me:{fac:c.me.fac,roster:c.me.roster,tech:aiTech(3),abil:['volley','rally'],ban:banCol()},foe:{fac:c.foe.fac,roster:c.foe.roster,tech:aiTech(c.foe.tier),tier:c.foe.tier}},{kind:'chall',id:c.id})})}
/* ---------- the end of a battle ---------- */
function lossTip(B){const S=B.s[MINE],avg=BV.gn?BV.gs/BV.gn:0,top=Object.keys(BV.foeDep).sort((a,b)=>BV.foeDep[b]*B.s[1].ust[b].cost-BV.foeDep[a]*B.s[1].ust[a].cost)[0];
  if(avg>S.cap*.55)return`Your purse sat at ${Math.round(avg)} gold on average. Spend it: troops win battles, gold does not.`;
  if(top){const st=B.s[1].ust[top];let best=null,bs=-1e9;for(const t of S.roster){if(UT[t].wallOnly||UT[t].docks)continue;const sc=matchup(S.ust[t],st);if(sc>bs){bs=sc;best=t}}if(best&&bs>1.3)return`Their ${PLU(st.name)} did the damage. ${PLU(S.ust[best].name)} are strong against them (tap ⓘ on a card to check).`}
  const worst=BV.lostL.indexOf(Math.max(...BV.lostL));if(Math.max(...BV.lostL)>=8)return`You lost ${BV.lostL[worst]} soldiers on the ${LANEN(worst)}. Watch for red lanes and set a lane to Hold while you gather.`;
  if(!BV.abUsed)return'You never used an ability. An Arrow Volley or your faction power on a crowded lane can turn a battle.';
  if(!SV.hints)return'Switch on hints with 💡 at the top right: the glowing card and lane are a good move.';
  return'Gather a few soldiers before you push: troops that march together beat troops sent one by one.'}
function onEnd(){const B=BV.B,win=B.res==='win',M=BV.mode,R=SV.rec,S=B.s[MINE],out=[];BV.shown=false;BV.out=out;sfx(win?'fanfare':'lose');
  if(B.why!=='retreat'||M.kind==='camp'){R.battles++;R.kills+=S.kills;if(win){R.wins++;if(!R.fast||B.t<R.fast)R.fast=Math.round(B.t)}else R.losses++}
  if(win){ach('first');if(S.segs.every(s=>!s.dead))ach('flaw');if(B.s[1].segs.every(s=>s.dead))ach('siege');if(B.t<120)ach('fast');if(B.boss&&B.boss.dead)ach('boss')}
  if(BV.braces>=5)ach('brace');if(BV.peak>=40)ach('horde');
  // chips: a small earn per win, inside the daily cap
  if(win&&window.EGS)try{const c=M.kind==='camp'?8+Math.max(0,(BV.B.s[1].tier||0))*2:M.kind==='chall'?15:6;const got=EGS.earn&&EGS.earn(c,'Banner War');const n=typeof got==='number'?got:c;if(n>0)out.push(['🪙',`+${n} chips`])}catch(e){}
  if(!win&&B.why!=='retreat')out.push(['💡',lossTip(B)]);if(win&&M.kind==='camp'){SV.seen.tut2=1;saveNow()}
  if(M.kind==='camp'){const C=SV.camp;out.push(...applyResult(C,M.id,B.why==='retreat'?'lose':B.res,B));if(!M.raid&&!C.done){const r=rollRaid(C);if(r)out.push(['⚔️',`The ${FAC[r.by].n} march on ${nodeName(C,r.id)}!`])}
    if(C.raidsWon>=3)ach('raid');if(NODES.filter(n=>owned(C,n.id)).length>=10)ach('ten');if(C.caps.length)ach('cap');if(C.unl.length>=FAC[C.fac].roster.length)ach('army');
    for(const f of C.caps)if(BANNERS.some(b=>b.id===f))giveBanner(f);
    if(C.done&&!C.recorded){C.recorded=1;R.camps.push({fac:C.fac,diff:C.diff,turns:C.turn});ach('camp');giveBanner('gold');if(C.diff==='hard'){ach('camph');giveBanner('royal')}}}
  if(M.kind==='skirm'&&win){R.skirm++;if(B.cfg.diff==='hard'){R.skH++;ach('skh')}if(R.skirm>=10)giveBanner('crimson')}
  if(M.kind==='surv'){const w=Math.max(0,B.wave-1);if(w>(R.surv[B.cfg.diff]||0)){R.surv[B.cfg.diff]=w;out.push(['🌙',`New best: ${w} waves survived`])}else out.push(['🌙',`${w} waves survived`]);if(w>=10){ach('surv');giveBanner('night')}}
  if(M.kind==='chall'&&win){if(!R.chall[M.id]){R.chall[M.id]=1;out.push(['🎯','Challenge complete'])}if(Object.keys(R.chall).length>=CHALL.length){ach('chall');giveBanner('snow')}}
  saveNow()}
function results(){const B=BV.B,win=B.res==='win',M=BV.mode,S=B.s[MINE],E=B.s[1];
  const why={keep:win?'Their keep has fallen.':'Your keep has fallen.',boss:win?'Their commander is dead.':'Your keep has fallen.',field:win?'The field is yours.':'They held the field.',held:win?'You held out to the last.':'They held out to the last.',waves:'Every wave broken.',retreat:'You sounded the retreat.',time:'Time ran out.'}[B.why]||'';
  const o=openOv(`<div class="res"><h2>${M.kind==='surv'?'The walls fall':win?'Victory':'Defeat'}</h2><div class="why">${why}</div></div>
   <div class="stgrid"><div><b>${fmtT(B.t)}</b>time</div><div><b>${S.kills}</b>slain</div><div><b>${S.lost}</b>fallen</div><div><b>${E.segs.filter(s=>s.dead).length}/3</b>walls broken</div><div><b>${S.dep}</b>deployed</div><div><b>${Math.round(S.spent)}</b>gold spent</div></div>
   <div class="rw">${BV.out.map(([i,t])=>`<div><span>${i}</span>${esc(t)}</div>`).join('')}</div>
   ${M.kind==='camp'?`<button class="go" id="rsA">${SV.camp.done?'See your realm':'Back to the map'}</button>`:`<button class="go" id="rsA">Fight again</button><button class="go2" id="rsB">Menu</button>`}`);
  o.classList&&o.classList.add('resov');
  $('#rsA').onclick=()=>{sfx('tap');closeOv();if(M.kind==='camp'){UI.view='camp';UI.tab='map';leaveBattle()}else{const cfg=B.cfg;leaveBattle();startBattle(JSON.parse(JSON.stringify(cfg)),M)}};
  const b=$('#rsB');if(b)b.onclick=()=>{sfx('tap');closeOv();UI.view='menu';leaveBattle()}}
/* ---------- boot ---------- */
function boot(){loadSave();try{defAch()}catch(e){}bindBattleInput();addEventListener('resize',()=>{if(UI.view==='menu'&&!BV.B)requestAnimationFrame(()=>paintHero($('#heroC')));if(UI.view==='camp'&&UI.tab==='map')MAPBGK=''});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&BV.B&&!BV.B.over&&!BV.paused)pauseMenu()});
  UI.view=SV.camp&&!SV.camp.done?'menu':'menu';render()}
