/* ---------- week ---------- */
const pois=l=>{let L0=Math.exp(-Math.max(.05,l)),k=0,p=1;do{k++;p*=Math.random()}while(p>L0);return k-1};
function playRound(myScore){const pr=G.fx[G.week],T=G.table;
  pr.forEach(([h,a])=>{let gh,ga;if(T[h].mine||T[a].mine){[gh,ga]=T[h].mine?myScore:[myScore[1],myScore[0]]}
    else{gh=pois(1.35+(T[h].str-T[a].str)/18);ga=pois(1.05+(T[a].str-T[h].str)/18)}
    T[h].p++;T[a].p++;T[h].gf+=gh;T[h].ga+=ga;T[a].gf+=ga;T[a].ga+=gh;
    if(gh>ga){T[h].w++;T[h].pts+=3;T[a].l++}else if(gh<ga){T[a].w++;T[a].pts+=3;T[h].l++}else{T[h].dr++;T[a].dr++;T[h].pts++;T[a].pts++}});
  endWeek()}
function endWeek(){G.week++;G.wk++;G.train=2;G.social=2;if(G.week===Math.floor(G.fx.length/2)&&G.tg)midTalk();const ph=staffOn('physio'),ag=staffOn('agent');
  G.energy=clamp(G.energy+18+bestProp()+(ph?ph.v:0)+(G.happy<30?-8:G.happy>75?5:0),0,100);
  let sp=0;for(const k in G.spon){const d=G.spon[k];sp+=d.pay;d.left--;if(d.left<=0){news(`${d.brand} deal ends`,`${G.name}'s ${SPON_BY[k].n.toLowerCase()} deal with ${d.brand} has come to an end.`);delete G.spon[k]}}
  G.money+=G.wage*(1+(ag?ag.v:0))+(G.captain?Math.round(G.wage*.2):0)+sp;G.cweeks=Math.max(0,G.cweeks-1);
  if(G.partner){G.partner.rel=clamp(G.partner.rel-3,0,100);G.happy+=(G.partner.rel-45)/25;if(G.partner.rel<=0){news(`${surname()} splits up`,`${G.name} and ${G.partner.name} have gone their separate ways.`);G.happy-=15;G.partner=null}}
  G.happy=clamp(G.happy+clamp((lifestyle()-lsTarget())/5,-4,4)+(G.rel.team-50)/40+(G.rel.fans-30)/80,0,100);
  SPONS.forEach(x=>{if(G.spon[x.id]||G.sponOffers[x.id])return;if(G.rel.fans>=x.fans&&Math.random()<.3){const o={brand:pick(x.brands),pay:sponPay(x)};G.sponOffers[x.id]=o;news(`${o.brand} want ${surname()}`,`${o.brand} have offered ${G.name} a ${x.n.toLowerCase()} deal worth ${money(o.pay)} a week.`)}});
  for(const k in G.staff){if(G.staff[k]){G.staff[k].left--;if(G.staff[k].left<=0){news(`${STAFF[k].n} contract ends`,`Your ${STAFF[k].tiers[G.staff[k].tier].t.toLowerCase()} ${STAFF[k].n.toLowerCase()}'s contract has run out.`);delete G.staff[k]}}}
  G.career.maxStar=Math.max(G.career.maxStar,star());save()}
function benchWeek(){const {home,me,opp}=fixture();const a=pois(1.2+(me.str-opp.str)/18+(home?.2:0)),b=pois(1.1+(opp.str-me.str)/18);
  playRound([a,b]);R('boss',7);G.energy=clamp(G.energy+6,0,100);
  news(`${surname()} left out`,`${me.name} ${a}–${b} ${opp.name}. ${G.name} watched from the bench, but the boss noticed the extra effort in training.`);save();toast(`From the bench: ${a}–${b}`);hub()}

/* ---------- ticker ---------- */
const TIPS=['Welcome to the leagues!','Pull back like a catapult to aim. Further back, harder kick.','Strike under the ball to chip it.','Strike the side of the ball to bend it.','Dribble with the stick in the corner (or arrow keys, Shift to sprint), or hold your finger on the pitch.','Corners: float it in and your team-mates attack the header.','Watch the dashed line: pass to a runner beyond it and the flag goes up.','Wear boots or become captain to drag team-mates into runs.','Keep the boss happy or you will drop to the reserves.','Energy drinks top you up before a big game.','Boots boost your skills for a set number of matches.','Good ratings earn skill points. 8.0 or more earns two.','The help button explains everything.'];
function ticker(on){const t=$('#tick');if(!on){t.hidden=true;return}t.hidden=false;const items=[...(G?G.news.slice(-3).reverse().map(n=>n.h):[]),...TIPS];
  const html=items.map(x=>`<span>${esc(x)}</span>`).join('');const d=t.firstElementChild;if(d.dataset.h!==html){d.dataset.h=html;d.innerHTML=html;d.style.setProperty('--d',Math.max(30,items.join(' ').length*.22)+'s')}}

/* ---------- hub ---------- */
function face(){const f=()=>{try{if(window.EGS&&$('#av'))$('#av').innerHTML=EGS.avatarSVG(EGS.equipped('av'),{bare:1})}catch(e){}};f();if(!window.EGS)setTimeout(f,400)}
let hubTab='status';
function hub(){
  stopLoop();if(!G)return title();migrate();
  if(G.week>=G.fx.length&&!G.callup)return review();
  const sf=starF(),st=Math.floor(sf),cu=G.callup,tie=!cu&&pendingTie(),bn=!cu&&benched();
  let hk,ak,kick,line;
  if(tie){const me=G.table[myIdx()],o=tie.c.opp;hk=o.home?o:me;ak=o.home?me:o;kick=`${tie.C.n} · ${tie.C.rounds[tie.c.round]}`;line=`${esc(hk.name)} v ${esc(ak.name)}${tie.k==='cont'?` · ${esc(o.lg)}`:o.div!=null?` · ${esc(divName(o.div))}`:''}`}
  else if(cu){const nt=natTeam();hk=nt;ak=cu;kick=`International call-up · ${esc(G.nat)}`;line=`${esc(nt.name)} v ${esc(cu.name)} · Friendly`}
  else{const {home,me,opp}=fixture();hk=home?me:opp;ak=home?opp:me;kick=`Week ${G.week+1} of ${G.fx.length} · ${esc(divName(G.div))}`;line=`${esc(hk.name)} v ${esc(ak.name)}`}
  const fitTxt=G.energy>=60?'Match fit':G.energy>=30?'Tired':'Exhausted',lst=G.news[G.news.length-1];
  A.innerHTML=`<section class="top"><div class="avr"><div id="av"></div></div>
    <div><div class="plate np"><span>${esc(G.name)}</span><b>${G.age}</b></div>
      <div class="mt"><div class="meter rt" style="--v:${(sf%1).toFixed(3)}" title="Star rating ${st}">${STAR(st)}<em></em><span>Rating</span></div>
        <div class="meter en ${G.energy<30?'lo':''}" style="--v:${(G.energy/100).toFixed(3)}" title="Energy ${Math.round(G.energy)}">${HEART}<em></em><span>Energy</span></div></div></div></section>
  <div class="chips"><div class="chip ${bn?'warn':''}">${cu?'Called up':bn?'Reserves':G.captain?'Captain':'1st Team'}</div><div class="chip ${G.energy>=60?'':G.energy>=30?'off':'warn'}">${fitTxt}</div><div class="chip money">${COIN()}<span>${money(G.money)}</span></div></div>
  <div class="plate fxp ${cu?'intl':''}"><div class="k">${kick}</div>
    <div class="vs"><b style="--k:${hk.kit}">${esc(hk.code)}</b><i>v</i><b style="--k:${ak.kit}">${esc(ak.code)}</b></div>
    <div class="nm">${line}${cu?' · <button class="lnk" id="wd">Withdraw</button>':''}</div>
    <button class="ballbtn" id="play" aria-label="${bn?'Watch from the bench':'Play the match'}">${BALLSVG('pb')}<span class="arr">${ARROW}</span><small>${bn?'Bench':'Play'}</small></button></div>
  <div class="htabs">${[['status','Status'],['contract','Contract'],['spons','Sponsors']].map(([k,l])=>`<button data-h="${k}" aria-pressed="${hubTab===k}">${l}${k==='spons'&&Object.keys(G.sponOffers).length?' <i class="dot"></i>':''}</button>`).join('')}</div>
  <div class="plate htv">${hubTab==='status'?statusTab():hubTab==='contract'?contractTab():sponsTab()}</div>
  <nav class="nav">${[['league','League','cup'],['skills','Skills','cone'],['life','Life','people'],['shop','Shop','cart']].map(([k,l,ic])=>`<button class="gb" data-go="${k}">${ICON[ic]}<span>${l}</span></button>`).join('')}</nav>
  ${lst?`<div class="paper"><div class="mast"><span class="st">★</span><b>THE <span>WIRE</span></b><small>Season ${lst.s} · Week ${lst.w+1}</small></div><div class="bd"><h4>${esc(lst.h)}</h4><p>${esc(lst.t)}</p></div></div>`:''}`;
  face();ticker(true);
  $('#play').onclick=()=>{if(tie){if(bn){benchTie(tie);return}if(G.energy<15){toast('Too tired to play. Have a drink or rest up.');return}return startMatch('tie')}if(cu){if(G.energy<15){toast('Too tired to play. Have a drink first.');return}return startMatch(true)}if(bn)return benchWeek();if(G.energy<15){toast('Too tired to play. Have a drink or rest up.');return}startMatch()};
  if(cu)$('#wd').onclick=()=>{G.callup=null;R('fans',-3);news(`${surname()} pulls out`,`${G.name} has withdrawn from the ${G.nat} squad.`);save();hub()};
  $$('[data-h]').forEach(b=>b.onclick=()=>{hubTab=b.dataset.h;sfx('tab');hub()});
  const bs=$('#bootSlot');if(bs)bs.onclick=()=>{shopTab='boots';shop()};
  $$('[data-dr]').forEach(b=>b.onclick=()=>{const i=+b.dataset.dr,D=DRINKS.find(x=>x.id===G.drinks[i]);if(!D){shopTab='drinks';return shop()}
    if(G.energy>=100){toast('You are already full of energy.');return}G.drinks.splice(i,1);G.energy=Math.min(100,G.energy+D.e);sfx('good');toast(`${D.n}: +${D.e} energy`);save();hub()});
  const rn=$('#renew');if(rn)rn.onclick=renew;
  $$('[data-sp]').forEach(b=>b.onclick=()=>{const k=b.dataset.sp,o=G.sponOffers[k];if(!o)return;G.spon[k]={...o,left:22};delete G.sponOffers[k];G.career.spons++;R('spons',10);news(`${surname()} signs with ${o.brand}`,`${G.name} is the new face of ${o.brand} in a deal worth ${money(o.pay)} a week.`);sfx('coin');save();hub()});
  $$('[data-sx]').forEach(b=>b.onclick=()=>{delete G.sponOffers[b.dataset.sx];sfx('tap');save();hub()});
  $$('[data-go]').forEach(b=>b.onclick=()=>({league,skills,life,shop})[b.dataset.go]())}
function statusTab(){return `<div class="k">Season targets</div><div class="tgs">${tgProg().map(x=>`<div class="tg ${x.ok?'ok':''}"><span>${x.k}</span><b>${x.dec?x.v.toFixed(1):x.v}<small> / ${x.dec?x.t.toFixed(1):x.t}</small></b><i style="--v:${clamp(x.v/x.t,0,1).toFixed(3)}"></i></div>`).join('')}</div>
  <div class="k" style="margin-top:12px">Cups</div><div class="cups">${['cup','cont'].filter(k=>G[k]).map(k=>{const c=G[k],C=COMP[k];return `<div class="cupr ${c.alive?'':'out'}"><span>${C.n}</span><b>${c.alive?`${C.rounds[c.round]} · week ${C.weeks[c.round]+1}`:c.round>=C.rounds.length?'Winners!':'Knocked out'}</b></div>`}).join('')}</div>
  <div class="k" style="margin-top:12px">Kit bag</div><div class="bagg">
    <button class="slot boot" id="bootSlot" aria-label="Boots">${G.boots&&G.boots.left>0?bootSVG(...G.boots.c)+`<small>${esc(G.boots.n)} · ${G.boots.left}</small>`:'<span>+ Boots</span>'}</button>
    ${[0,1,2,3].map(i=>{const D=DRINKS.find(x=>x.id===G.drinks[i]);return `<button class="slot" data-dr="${i}" aria-label="${D?'Drink '+D.n:'Empty drink slot'}">${D?canSVG(D.c)+`<small>+${D.e}</small>`:'<span>+</span>'}</button>`}).join('')}</div>
  <div class="rels">${[['Boss',G.rel.boss],['Team-mates',G.rel.team],['Fans',G.rel.fans],['Happiness',G.happy]].map(([n,v])=>`<div class="rl"><span>${n}</span><i style="--v:${(v/100).toFixed(3)};${v<25?'--c:linear-gradient(90deg,#b8141c,#ff4a4a)':''}"></i></div>`).join('')}</div>`}
function contractTab(){const me=G.table[myIdx()],can=G.wk-G.lastRenew>=8;
  return `<div class="ctab">${[['Club',`<b class="ccode" style="--k:${me.kit}">${esc(me.code)}</b> ${esc(me.name)}`],['Wage',COIN()+money(G.wage).slice(1)+' <small>a week</small>'],['Goal bonus',COIN()+money(G.gb).slice(1)],['Assist bonus',COIN()+money(G.ab).slice(1)],['Contract',`${Math.ceil(G.cweeks/22*10)/10} seasons left`],['Captain',G.captain?`Yes · ${COIN()}${money(G.wage*.2).slice(1)} a week`:'No']].map(([k,v])=>`<div class="cr"><span>${k}</span><b>${v}</b></div>`).join('')}</div>
  <div class="cgrid"><button class="gb renew" id="renew" ${can?'':'disabled'}><span>Renew contract</span>${SIGN}</button><div class="tv"><span class="it">Transfer value</span><b class="it">${money(tValue())}</b></div></div>
  ${can?'':`<p class="mut" style="margin:8px 0 0">You can ask again in ${8-(G.wk-G.lastRenew)} weeks.</p>`}`}
function renew(){if(G.wk-G.lastRenew<8)return;G.lastRenew=G.wk;const mk=market();
  if(G.rel.boss<35){toast('The boss won’t talk terms until your relationship improves.');sfx('bad')}
  else if(mk>G.wage*1.04){const old=G.wage;G.wage=mk;G.gb=Math.round(mk*.3);G.ab=Math.round(mk*.15);G.cweeks=44;news(`${surname()} signs new deal`,`${G.name} has signed a new two-season contract worth ${money(mk)} a week, up from ${money(old)}.`);toast(`New deal: ${money(mk)} a week!`);sfx('fanfare')}
  else{G.cweeks=Math.max(G.cweeks,44);toast('The club extended your deal on the same terms. Improve your rating for a pay rise.');sfx('tap')}
  save();hub()}
function sponsTab(){return `<div class="rl" style="margin-bottom:8px"><span>Sponsor relationship</span><i style="--v:${(G.rel.spons/100).toFixed(3)}"></i></div>`+SPONS.map(x=>{const d=G.spon[x.id],o=G.sponOffers[x.id];
  return `<div class="spr ${d?'on':o?'off':'lock'}"><span class="it">${x.n}</span>${d?`<b>${esc(d.brand)}</b><em>${COIN()}${money(d.pay).slice(1)}<small>/wk · ${d.left} left</small></em>`:o?`<b>${esc(o.brand)} offer</b><em><button class="gb sm" data-sp="${x.id}">Sign ${money(o.pay)}</button><button class="lnk" data-sx="${x.id}" aria-label="Turn down">✕</button></em>`:`<b class="mut">Locked</b><em class="mut">${x.fans} fans</em>`}</div>`}).join('')+`<p class="mut" style="margin:8px 0 0">Offers arrive as your fan rating grows. Deals last 22 weeks and pay every week. Play badly and sponsors lose interest.</p>`}
/* ---------- sub screens ---------- */
function screen(title,render){
  const d=document.createElement('div');d.className='scr';
  d.innerHTML=`<div class="in"><div class="sh"><div class="chip money">${COIN()}<span class="mny">${money(G.money)}</span></div><div class="grow"></div><button class="xb" aria-label="Close">✕</button></div><div class="ttl it">${title}</div><div class="body"></div></div>`;
  document.body.appendChild(d);sfx('tap');document.body.style.overflow='hidden';
  const api={m(){$('.mny',d).textContent=money(G.money)},el:$('.body',d),close(){d.remove();document.body.style.overflow='';hub()},refresh(){$('.mny',d).textContent=money(G.money);render(api)},d};
  $('.xb',d).onclick=api.close;render(api);return api}
function buy(p,api,fn){if(G.money<p){toast(`You need ${money(p)}.`);sfx('bad');return}G.money-=p;fn();sfx('coin');save();api.refresh()}

let shopTab='boots';
function shop(){screen(shopTab==='staff'?'Hire Staff':shopTab==='boots'?'Get Boots':'Energy Drinks',api=>{const E=api.el;
  $('.ttl',api.d).textContent=shopTab==='staff'?'Hire Staff':shopTab==='boots'?'Get Boots':'Energy Drinks';
  let h=`<div class="tabs3">${[['staff','Staff'],['boots','Boots'],['drinks','Energy']].map(([k,l])=>`<button class="gb ${shopTab===k?'':'dk'}" data-t="${k}">${l}</button>`).join('')}</div>`;
  if(shopTab==='staff'){for(const [k,S0] of Object.entries(STAFF)){const on=G.staff[k];h+=`<div class="grp it">${S0.n}${on?` <span class="mut">· ${S0.tiers[on.tier].t} hired, ${on.left} matches left</span>`:''}</div>`;
      S0.tiers.forEach((t,i)=>{const p=price(t.p),act=on&&on.tier===i;h+=`<div class="sc ${act?'own':''}"><div class="pic">${ICON[S0.pic]}</div><div><h4>${S0.n} – ${t.t}</h4><p>${S0.d(t)}<br>Contract: ${t.m} matches</p></div><button class="price" data-s="${k}:${i}">${COIN()}${money(p).slice(1)}</button></div>`})}}
  if(shopTab==='boots'){h+=`<p class="mut" style="margin:8px 2px 0">Boots add to your skills for a set number of matches. ${G.boots&&G.boots.left>0?`You're wearing <b>${esc(G.boots.n)}</b> (${G.boots.left} matches left).`:''}</p>`;
    BOOTS.forEach(b=>{const p=price(b.p);h+=`<div class="sc"><div class="pic">${bootSVG(...b.c)}</div><div><h4>${b.n}</h4><p>Pace +${b.pace} · Power +${b.power}<br>Technique +${b.tech} · ${b.m} matches</p></div><button class="price" data-b="${b.id}">${COIN()}${money(p).slice(1)}</button>${b.tag?`<span class="rib ${b.red?'red':''}">${b.tag}</span>`:''}</div>`})}
  if(shopTab==='drinks'){h+=`<p class="mut" style="margin:8px 2px 0">Carry up to four. Tap one in your kit bag to drink it. ${G.drinks.length}/4 carried.</p>`;
    DRINKS.forEach(dk=>{const p=price(dk.p);h+=`<div class="sc"><div class="pic">${canSVG(dk.c)}</div><div><h4>${dk.n}</h4><p>+${dk.e} energy</p></div><button class="price" data-d="${dk.id}" ${G.drinks.length>=4?'disabled':''}>${COIN()}${money(p).slice(1)}</button></div>`})}
  E.innerHTML=h;
  $$('[data-t]',E).forEach(b=>b.onclick=()=>{shopTab=b.dataset.t;sfx('tab');api.refresh()});
  $$('[data-s]',E).forEach(b=>b.onclick=()=>{const [k,i]=b.dataset.s.split(':'),t=STAFF[k].tiers[+i];buy(price(t.p),api,()=>{G.staff[k]={tier:+i,left:t.m};toast(`${STAFF[k].n} hired for ${t.m} matches.`)})});
  $$('[data-b]',E).forEach(b=>b.onclick=()=>{const B=BOOTS.find(x=>x.id===b.dataset.b);buy(price(B.p),api,()=>{G.boots={id:B.id,n:B.n,pace:B.pace,power:B.power,tech:B.tech,left:B.m,c:B.c};toast(`New boots: ${B.n}.`)})});
  $$('[data-d]',E).forEach(b=>b.onclick=()=>{if(G.drinks.length>=4)return;const D=DRINKS.find(x=>x.id===b.dataset.d);buy(price(D.p),api,()=>{G.drinks.push(D.id)})})})}

function skills(){screen('Skills',api=>{const E=api.el;
  E.innerHTML=`<div class="plate pad"><div class="row" style="display:flex;justify-content:space-between;align-items:center"><span class="k">Your skills</span><span class="chip ${G.sp?'':'off'}" style="min-height:30px;font-size:16px;padding:2px 10px">${G.sp} skill point${G.sp===1?'':'s'}</span></div>
    ${SK.map(([k,n])=>{const b=k==='stam'?0:bootB(k);return `<div class="skr"><span class="it" style="font-size:20px">${n}</span><div class="meter" style="--v:${G.sk[k]/100}"><em></em>${b?`<u style="--a:${G.sk[k]/100};--b:${Math.min(b,99-G.sk[k])/100}"></u>`:''}</div><b>${k==='stam'?G.sk[k]:eff(k)}</b><button class="gb sm" data-k="${k}" ${G.sp<1||G.sk[k]>=99?'disabled':''} aria-label="Improve ${n}">+</button></div>`}).join('')}
    <p class="mut" style="margin:12px 0 0">Top speed when sprinting: <b style="color:var(--acc)">${Math.round(mySpeed()*.86*1.3*.68*2.045)} mph</b>. Pace: run faster, more chances a match. Power: hit it harder. Technique: more accurate, more bend. Stamina: tire less. Yellow stripes are boot boosts.</p></div>
  <div class="grp it">Training · ${G.train} of 2 sessions left this week</div>
  ${DRILLS.map(d=>`<button class="drill" data-d="${d.id}" ${G.train<1||G.energy<TRAIN_EN?'disabled':''}>${ICON[d.ic]}<div><b>${d.n}</b><small>${d.d}</small><em>${d.sk} · −${TRAIN_EN} energy</em></div></button>`).join('')}
  <button class="drill rest" id="rest" ${G.train<1||G.energy>=100?'disabled':''}>${ICON.medic}<div><b>Rest day</b><small>Skip a session to recover. Fresher legs on Saturday.</small><em>+16 energy · +2 happiness</em></div></button>
  ${G.energy<TRAIN_EN?'<p class="mut">Too tired to train. Have a drink, or take a rest day.</p>':''}`;
  $$('[data-k]',E).forEach(b=>b.onclick=()=>{if(G.sp<1)return;G.sp--;G.sk[b.dataset.k]=Math.min(99,G.sk[b.dataset.k]+2);sfx('good');save();api.refresh()});
  const rb=$('#rest',E);if(rb)rb.onclick=()=>{if(G.train<1||G.energy>=100)return;G.train--;G.energy=Math.min(100,G.energy+16);G.happy=clamp(G.happy+2,0,100);save();sfx('good');toast('Rest day: +16 energy');api.refresh()};
  $$('[data-d]',E).forEach(b=>b.onclick=()=>{if(G.train<1||G.energy<TRAIN_EN)return;api.d.remove();document.body.style.overflow='';startDrill(b.dataset.d)})})}

let lifeTab='people',lsTab='property',stTab='career',casG=null,bet=0;
function life(){screen('Life',api=>{const E=api.el;
  E.innerHTML=`<div class="mt" style="padding-left:14px;margin:0 0 12px"><div class="meter hp" style="--v:${(G.happy/100).toFixed(3)}">${SMILE(G.happy)}<em></em><span>Happiness</span></div><div class="meter en ${G.energy<30?'lo':''}" style="--v:${(G.energy/100).toFixed(3)}">${HEART}<em></em><span>Energy</span></div></div>
    <div class="tabs3" style="--n:4">${[['people','People'],['lifestyle','Lifestyle'],['casino','Casino'],['stats','Stats']].map(([k,l])=>`<button class="gb ${lifeTab===k?'':'dk'}" data-t="${k}">${l}</button>`).join('')}</div><div id="lv"></div>`;
  $$('[data-t]',E).forEach(b=>b.onclick=()=>{lifeTab=b.dataset.t;casG=null;sfx('tab');api.refresh()});
  const V=$('#lv',E);({people:lpeople,lifestyle:lstyle,casino:lcasino,stats:lstats})[lifeTab](V,api)})}
function lpeople(V,api){const P=G.partner;
  V.innerHTML=`<p class="mut" style="margin:8px 2px">${G.social?`${G.social} social plan${G.social>1?'s':''} left this week.`:'No social plans left this week.'} Tap an arrow to see what you can do.</p>`+
  [['boss','Boss',G.rel.boss],['team','Team',G.rel.team],['fans','Fans',G.rel.fans],['partner',P?esc(P.name):'Partner',P?P.rel:0],['spons','Sponsors',G.rel.spons]].map(([k,l,v])=>`<div class="pbar"><div class="pb"><em style="--v:${(v/100).toFixed(3)}"></em><span class="it">${l}&nbsp; ${k==='partner'&&!P?'Single':Math.round(v)}</span></div><button class="ar" data-p="${k}" aria-label="${l} actions">${ARROW}</button></div>`).join('');
  $$('[data-p]',V).forEach(b=>b.onclick=()=>acts(b.dataset.p,api))}
function actList(k){const P=G.partner;return {
  boss:[{id:'chat',n:'Chat with the boss',d:'Boss +3 to +8',pic:'chat'},{id:'extra',n:'Extra training',d:'Boss +6, random skill +1, −10 energy',pic:'brief'}],
  team:[{id:'night',n:'Night out with the lads',d:'Team-mates +6 to +11, −10 energy',pic:'people',cost:60},{id:'five',n:'Five-a-side',d:'Team-mates +5, −8 energy',pic:'cone'}],
  fans:[{id:'meet',n:'Meet and greet',d:'Fans +4 to +8, −6 energy',pic:'cup'},{id:'charity',n:'Charity visit',d:'Fans, boss and happiness up',pic:'gift',cost:150},{id:'press',n:'Big interview',d:'Risky: could go either way',pic:'chat'}],
  partner:P?[{id:'date',n:'Date night',d:`${P.name} +10, happiness +4`,pic:'gift',cost:80},{id:'gift',n:'Buy a gift',d:`${P.name} +15`,pic:'gift',cost:250},{id:'away',n:'Weekend away',d:`${P.name} +25, happiness +10, energy +10`,pic:'house',cost:900},{id:'family',n:'Day with family',d:'Happiness +10, energy +8',pic:'house'}]
    :[{id:'ask',n:'Ask someone out',d:'More fans and a better lifestyle help',pic:'chat',cost:60},{id:'family',n:'Day with family',d:'Happiness +10, energy +8',pic:'house'}],
  spons:[{id:'shoot',n:'Photoshoot',d:'Sponsors +8, −8 energy',pic:'gift'},{id:'post',n:'Social media post',d:'Sponsors +4, fans +2',pic:'chat'}]}[k]}
function acts(k,api){const L0=actList(k),d=document.createElement('div');d.className='ov';
  d.innerHTML=`<div class="bx"><h3 class="it">${{boss:'The boss',team:'Team-mates',fans:'Fans',partner:G.partner?esc(G.partner.name):'Love life',spons:'Sponsors'}[k]}</h3>
  ${k==='partner'&&!G.partner?`<div class="k" style="margin:4px 0 6px">Interested in</div><div class="seg" id="pf">${[['w','Women'],['m','Men'],['any','Anyone']].map(([v,l])=>`<button class="gb sm ${G.pref===v?'':'dk'}" data-v="${v}">${l}</button>`).join('')}</div>`:''}
  ${L0.map(a=>`<div class="sc"><div class="pic">${ICON[a.pic]}</div><div><h4>${a.n}</h4><p>${a.d}</p></div><button class="price" data-a="${a.id}" ${G.social<1?'disabled':''}>${a.cost?COIN()+money(price(a.cost)).slice(1):'Go'}</button></div>`).join('')}
  <button class="gb grey full" style="margin-top:12px" data-x>Close</button></div>`;
  document.body.appendChild(d);d.onclick=e=>{if(e.target===d||e.target.hasAttribute('data-x'))d.remove()};
  $$('#pf .gb',d).forEach(b=>b.onclick=()=>{G.pref=b.dataset.v;$$('#pf .gb',d).forEach(x=>x.classList.toggle('dk',x!==b));save()});
  $$('[data-a]',d).forEach(b=>b.onclick=()=>{if(doAct(k,b.dataset.a)){d.remove();api.refresh()}})}
function doAct(k,id){if(G.social<1)return false;const a=actList(k).find(x=>x.id===id),c=a.cost?price(a.cost):0;if(G.money<c){toast(`You need ${money(c)}.`);sfx('bad');return false}
  G.money-=c;G.social--;let t='';const P=G.partner,en=v=>G.energy=clamp(G.energy+v,0,100),hp=v=>G.happy=clamp(G.happy+v,0,100);
  if(id==='chat'){const v=ri(3,8);R('boss',v);t=`The boss appreciated the chat. Boss +${v}.`}
  if(id==='extra'){R('boss',6);en(-10);const sk=pick(['pace','power','tech','stam']);G.sk[sk]=Math.min(99,G.sk[sk]+1);t=`Extra work noticed. Boss +6, ${SK.find(x=>x[0]===sk)[1]} +1.`}
  if(id==='night'){const v=ri(6,11);R('team',v);en(-10);hp(3);t=`Good night out. Team-mates +${v}.`}
  if(id==='five'){R('team',5);en(-8);t='A fun game of five-a-side. Team-mates +5.'}
  if(id==='meet'){const v=ri(4,8);R('fans',v);en(-6);t=`The fans loved it. Fans +${v}.`}
  if(id==='charity'){R('fans',4);R('boss',3);hp(6);t='A rewarding afternoon. Fans, boss and happiness up.';news(`${surname()} visits local hospital`,`${G.name} gave up an afternoon to visit young fans in hospital.`)}
  if(id==='press'){if(Math.random()<.55+G.rel.fans/400){R('fans',8);R('boss',3);t='Great interview. Fans +8, boss +3.';news(`${surname()} impresses`,`${G.name} gave a confident interview this week, praising team-mates and the manager.`)}else{R('fans',-4);R('boss',-7);t='That interview backfired. Boss −7.';news(`${surname()} in hot water`,`Comments from ${G.name} in a weekend interview have not gone down well at the club.`)}}
  if(id==='family'){hp(10);en(8);t='A quiet day with family. Happiness +10.'}
  if(id==='ask'){const ch=clamp(.22+G.rel.fans/300+Math.min(1,lifestyle()/Math.max(1,lsTarget()))*.2+G.happy/500,.1,.9);
    if(Math.random()<ch){const pool=G.pref==='w'?NAMES.w:G.pref==='m'?NAMES.m:[...NAMES.w,...NAMES.m],n=pick(pool);G.partner={name:n,rel:45};G.career.partner++;hp(8);t=`It went well! You're now seeing ${n}.`;news(`${surname()} in new romance`,`${G.name} has been spotted out and about with ${n}.`)}else{hp(-3);t='Not this time. Maybe next week.'}}
  if(id==='date'){P.rel=clamp(P.rel+10,0,100);hp(4);en(-5);t=`A lovely evening. ${P.name} +10.`}
  if(id==='gift'){P.rel=clamp(P.rel+15,0,100);t=`${P.name} loved it. +15.`}
  if(id==='away'){P.rel=clamp(P.rel+25,0,100);hp(10);en(10);t=`A great weekend away. ${P.name} +25.`}
  if(id==='shoot'){R('spons',8);en(-8);t='The sponsors are thrilled with the shoot. +8.'}
  if(id==='post'){R('spons',4);R('fans',2);t='Nice post. Sponsors +4, fans +2.'}
  sfx('tap');toast(t);save();return true}
function lstyle(V,api){const ls=lifestyle(),tg=lsTarget();
  V.innerHTML=`<div class="plate pad" style="margin-top:8px"><div class="rl"><span>Lifestyle ${ls} / ${tg}</span><i style="--v:${Math.min(1,ls/Math.max(1,tg)).toFixed(3)};--c:linear-gradient(90deg,#d79c00,#ffd23f)"></i></div>
    <p class="mut" style="margin:8px 0 0">${ls>=tg?'Your lifestyle matches your status. Happy players recover faster.':'Fans expect a star to live like one. Below target, happiness slowly drops.'}</p></div>
    <div class="tabs3" style="margin-top:10px">${[['items','Items'],['vehicles','Vehicles'],['property','Property']].map(([k,l])=>`<button class="gb sm ${lsTab===k?'':'dk'}" data-l="${k}">${l}</button>`).join('')}</div>
    <div class="lgrid">${LIFE[lsTab].map(it=>{const own=G.own.includes(it.id);return `<div class="lc ${own?'own':''}"><div class="la">${ART[it.id]}</div><h4 class="it">${it.n}</h4><p>Lifestyle +${it.ls}${it.fans?` · Fans +${it.fans}`:''}${it.en?` · +${it.en} energy/wk`:''}</p><button class="price" data-i="${it.id}" ${own?'disabled':''}>${own?'Owned ✓':COIN()+money(price(it.p)).slice(1)}</button></div>`}).join('')}</div>`;
  $$('[data-l]',V).forEach(b=>b.onclick=()=>{lsTab=b.dataset.l;sfx('tab');api.refresh()});
  $$('[data-i]',V).forEach(b=>b.onclick=()=>{const it=LIFE_BY[b.dataset.i];buy(price(it.p),api,()=>{G.own.push(it.id);if(it.fans)R('fans',it.fans);G.happy=clamp(G.happy+4,0,100);news(`${surname()} splashes out`,`${G.name} has been spotted with a new ${it.n.toLowerCase()}.`)})})}
function midTalk(){const P=tgProg(),half=x=>x.dec?x.v>=x.t-.2:x.v>=x.t*.45,on=P.filter(half).length,n=surname(),miss=P.filter(x=>!half(x)).map(x=>x.k.toLowerCase());
  if(on===3){R('boss',6);news(`Boss delighted with ${n}`,`Halfway through the season, the manager says ${G.name} is “on course for every target we set”.`)}
  else if(on>=1){news(`Boss wants more from ${n}`,`The manager has asked ${G.name} to improve: ${miss.join(' and ')} ${miss.length>1?'are':'is'} behind where they should be.`)}
  else{R('boss',-8);news(`Pressure on ${n}`,`The manager is unhappy with ${G.name}'s first half of the season. Behind on goals, games and rating.`)}}
function benchTie(tie){const me=G.table[myIdx()],o=tie.c.opp,a=pois(1.1+(me.str-o.str)/18),b=pois(1.1+(o.str-me.str)/18);tieResult(tie.k,a,b,false);toast(`From the bench: ${a}–${b}`);save();hub()}
/* records a cup result; returns the line for the report */
function tieResult(k,us,them,played,myPen){const c=G[k],C=COMP[k],o=c.opp,rn=C.rounds[c.round],me=G.table[myIdx()];G.tieDone=G.week;let win=us>them,pens='';
  if(us===them){let a=0,b=0,sh=0;const p=clamp(.74+(me.str-o.str)/200,.6,.88),q=clamp(.74+(o.str-me.str)/200,.6,.88);for(let i=0;i<5||a===b;i++){a+=(i===0&&myPen!=null?myPen:Math.random()<p)?1:0;b+=Math.random()<q?1:0;if(i>=12)break}win=a>b;pens=` (${a}–${b} on penalties)`}
  const n=surname(),res=`${me.name} ${us}–${them} ${o.name}${pens}`;
  if(win){c.round++;c.opp=null;if(c.round>=C.rounds.length){c.alive=0;G.career.trophies.push(`${C.n} ${G.season}`);R('fans',15);R('boss',10);G.money+=k==='cont'?G.wage*8:G.wage*3;news(`${C.n} winners!`,`${res}. ${G.name} and ${me.name} lift the ${C.n}!`);return `🏆 ${C.n} winners!`}
    news(`${me.name} through`,`${res}. Into the ${C.rounds[c.round].toLowerCase()} of the ${C.n}.`);return `Through to the ${C.rounds[c.round].toLowerCase()}${pens}`}
  c.alive=0;c.opp=null;news(`${C.n} exit`,`${res}. ${me.name} are out of the ${C.n} in the ${rn.toLowerCase()}.`);return `Out of the ${C.n}${pens}`}
