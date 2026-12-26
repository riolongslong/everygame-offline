/* ===================== SAND & STEEL: screens ===================== */
const SAVEK='eg.sandsteel.save';let SV=null;
const UI={view:'title',shop:'weapon',busy:false};
const $=s=>document.querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const sfx=n=>{try{RG.sfx(n)}catch(e){}};const nf=n=>Math.round(n).toLocaleString('en-GB');
const gold=n=>`<span class="au">${nf(n)}</span>`;
function save(){try{localStorage.setItem(SAVEK,JSON.stringify(SV))}catch(e){}}
function load(){try{SV=JSON.parse(localStorage.getItem(SAVEK)||'null')}catch(e){SV=null}if(SV&&SV.v!==1)SV=null;if(SV&&SV.F)delete SV.F}
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),2300)}
function modal(h,cls){const o=$('#ov');o.innerHTML=`<div class="sh ${cls||''}" role="dialog" aria-modal="true">${h}</div>`;o.hidden=false;return o.firstChild}
function closeModal(){$('#ov').hidden=true;$('#ov').innerHTML=''}
/* ---------- trophies ---------- */
const ACH=[['first','First blood','Win your first bout',20],['blessed','Blessed','Receive a blessing at the temple',15],['pit','Out of the dust','Win the Dust Pit',40],['harbour','Salt and steel','Win the Harbour Ring',60],['bronze','Bronze glory','Win the Bronze Colosseum',80],
 ['imperial','The senators applaud','Win the Imperial Games',100],['crown','Crowned','Win the Champion\'s Crown',150],['emperor','Freedom','Win the Emperor\'s Arena',300],['lv10','Veteran','Reach level 10',40],['lv20','Legend','Reach level 20',80],
 ['wins50','Fifty and counting','Win 50 bouts',80],['fury','The crowd\'s favourite','Unleash the Crowd\'s Fury',30],['flawless','Untouched','Win a bout without losing any health',60],['showman','Showman','Land three taunts in one bout',40],['gilded','Shining','Own a full set of Gilded or better armour',80]];
let achDef=false;function ach(id){try{if(!window.EGA)return;if(!achDef){EGA.define('sandsteel','Sand & Steel',ACH.map(a=>({id:a[0],n:a[1],d:a[2],c:a[3]})));achDef=true}if(!EGA.has('sandsteel',id))EGA.unlock('sandsteel',id)}catch(e){}}
/* ---------- gladiator portrait (animated) ---------- */
let PORT=[];function portrait(cv,gl,side,mode){const d=Math.min(2,devicePixelRatio||1),r=cv.getBoundingClientRect();cv.width=r.width*d;cv.height=r.height*d;PORT.push({cv,gl,side,mode:mode||'idle'})}
function drawPortraits(t){PORT=PORT.filter(p=>p.cv.isConnected);for(const p of PORT){const g=p.cv.getContext('2d'),W=p.cv.width,H=p.cv.height,s=H/58;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);
  g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.ellipse(W/2,H*.9,W*.22,H*.03,0,0,TAU);g.fill();g.setTransform(p.side?-s:s,0,0,s,W/2,H*.9);drawGlad(g,p.gl,p.side,{mode:p.mode,t:(t*.6)%1,idle:t})}}
/* ---------- the header ---------- */
function topBar(){$('#top').innerHTML=`<span class="wm">Sand <i>&amp;</i> Steel</span><span class="grow"></span>${SV?`<span class="pill">Lv ${SV.g.lv}</span><span class="pill">${gold(SV.g.gold)}</span>`:''}<span id="snd"></span>`;try{$('#snd').appendChild(RG.button())}catch(e){}}
function show(v){UI.view=v;$('#fight').hidden=true;$('#app').hidden=false;topBar();const V=$('#view');({title:titleV,create:createV,ludus:ludusV,shop:shopV,arena:arenaV,records:recordsV})[v](V);V.scrollTop=0;save()}
/* ---------- title ---------- */
function titleV(V){const has=SV&&SV.g;V.innerHTML=`<div class="scroll"><canvas id="heroC" aria-label="Sand and Steel: The Arena of Valtrea"></canvas><h1 class="vh">Sand &amp; Steel</h1>
  <div class="menu">${has?`<button class="rb" id="tC">Continue<small>${esc(SV.g.name)} · level ${SV.g.lv}</small></button>`:''}<button class="rb" id="tN">New gladiator</button><button class="rb" id="tH">How to fight</button>${has?'<button class="rb" id="tR">Hall of fame</button>':''}</div></div>`;
  if(has)$('#tC').onclick=()=>{sfx('tap');show('town')};$('#tN').onclick=()=>{if(has&&!armed())return;sfx('tap');show('create')};$('#tH').onclick=howTo;if(has)$('#tR').onclick=()=>{sfx('tap');show('records')};
  requestAnimationFrame(()=>{const c=$('#heroC');if(!c)return;drawTitleArt(c);brandFonts().then(()=>{if(c.isConnected)drawTitleArt(c)});brArt().then(im=>{if(im&&c.isConnected)drawTitleArt(c)})})}
let armT=0;function armed(){if(Date.now()-armT<4000)return true;armT=Date.now();toast('Tap again: your current gladiator will be lost');return false}
function howTo(){modal(`<h2>How to fight</h2><ul class="tips"><li><b>Close the distance.</b> You can only strike when your weapon reaches. Spears reach furthest, daggers least. Step into a longer weapon and you may take a jab.</li>
 <li><b>Quick</b> rarely misses but hits lightly. <b>Strike</b> is the honest middle. <b>Power</b> hits hard, knocks them back and smashes through a guard, but misses more.</li>
 <li><b>Guard</b> costs nothing and gives back a little stamina. A guard turns most quick blows and strikes aside, and you may <b>counter</b>. It is no use against a power blow.</li>
 <li><b>Read your opponent.</b> When a fighter raises their weapon high, a crushing blow is coming: step back out of reach, or hit them first to break it. Every opponent's style is on their bout card.</li>
 <li><b>Stamina</b> pays for everything. Swing while exhausted and your blows go wild. <b>Rest</b> to recover, but resting leaves you open.</li><li><b>Taunt</b> to drain their stamina, put them off their next swing and win the crowd. Charisma decides whether it lands.</li>
 <li><b>The crowd</b> loves hits, criticals, counters and taunts. Fill the meter to unleash the <b>Fury</b>: a blow that cannot miss or be blocked.</li><li><b>Hints:</b> tap 💡 during a bout and the best move glows. They are on for Easy and your first bout.</li></ul><button class="big" data-x>To the sand</button>`);$('#ov [data-x]').onclick=closeModal}
/* ---------- create ---------- */
function createV(V){const c=UI.cr||(UI.cr={name:'',look:{skin:SKINS[2],hair:HAIRS[1],hstyle:'hair',beard:0},w:'sword',diff:'normal',st:{str:2,atk:2,def:2,vit:2,end:1,agi:1,cha:0},left:0});
  const tot=Object.values(c.st).reduce((a,b)=>a+b,0);c.left=10-tot;const g=newGlad({name:c.name,look:c.look,w:c.w,st:c.st});
  V.innerHTML=`<h2 class="sec">Create your gladiator</h2><div class="cr"><div class="crp"><canvas id="crC"></canvas></div><div class="crf">
   <label class="lab" for="crN">Name</label><input id="crN" maxlength="16" value="${esc(c.name)}" placeholder="e.g. Aurelia" autocomplete="off">
   <div class="lab">Skin</div><div class="sw">${SKINS.map(x=>`<button data-k="skin" data-v="${x}" style="background:${x}" aria-pressed="${c.look.skin===x}" aria-label="Skin tone"></button>`).join('')}</div>
   <div class="lab">Hair</div><div class="sw">${HAIRS.map(x=>`<button data-k="hair" data-v="${x}" style="background:${x}" aria-pressed="${c.look.hair===x}" aria-label="Hair colour"></button>`).join('')}</div>
   <div class="seg">${HSTYLES.map(x=>`<button data-k="hstyle" data-v="${x}" aria-pressed="${c.look.hstyle===x}">${({hair:'Short',mohawk:'Crest',long:'Long',bald:'Shaved'})[x]}</button>`).join('')}<button data-k="beard" data-v="${c.look.beard?0:1}" aria-pressed="${!!c.look.beard}">Beard</button></div>
   <div class="lab">Weapon</div><div class="seg wrap">${Object.keys(WEAP).map(w=>`<button data-w="${w}" aria-pressed="${c.w===w}">${WEAP[w].n}</button>`).join('')}</div><p class="mut small">${WEAP[c.w].note}</p>
   <div class="lab">Attributes · <b>${c.left}</b> points left</div><div class="stl">${STATS.map(([k,n,d])=>`<div class="stt"><span><b>${n}</b><small>${d}</small></span><button data-m="${k}" ${c.st[k]<=0?'disabled':''}>−</button><output>${1+c.st[k]}</output><button data-p="${k}" ${c.left<=0?'disabled':''}>+</button></div>`).join('')}</div>
   <div class="lab">Difficulty</div><div class="seg">${['easy','normal','hard'].map(x=>`<button data-d="${x}" aria-pressed="${c.diff===x}">${x[0].toUpperCase()+x.slice(1)}</button>`).join('')}</div>
   <button class="big" id="crGo" ${c.left?'disabled':''}>${c.left?`Spend ${c.left} more point${c.left>1?'s':''}`:'Enter the ludus'}</button></div></div>`;
  const cv=$('#crC');PORT=[];portrait(cv,g,0);
  $('#crN').oninput=e=>{c.name=e.target.value};
  $$('[data-k]',V).forEach(b=>b.onclick=()=>{c.look[b.dataset.k]=b.dataset.k==='beard'?+b.dataset.v:b.dataset.v;sfx('tap');createV(V)});
  $$('[data-w]',V).forEach(b=>b.onclick=()=>{c.w=b.dataset.w;sfx('tap');createV(V)});$$('[data-d]',V).forEach(b=>b.onclick=()=>{c.diff=b.dataset.d;sfx('tap');createV(V)});
  $$('[data-p]',V).forEach(b=>b.onclick=()=>{c.st[b.dataset.p]++;sfx('click');createV(V)});$$('[data-m]',V).forEach(b=>b.onclick=()=>{c.st[b.dataset.m]--;sfx('click');createV(V)});
  $('#crGo').onclick=()=>{const nm=(c.name||'').trim()||PK(NAMES);SV={v:1,g:newGlad({name:nm,look:c.look,w:c.w,st:c.st,diff:c.diff}),T:null,best:{},fights:0};SV.g.pot.heal=1;UI.cr=null;sfx('fanfare');show('ludus');
    setTimeout(()=>modal(`<h2>The ludus</h2><p>Welcome, ${esc(nm)}. Your trainer has paid for your first sword and one healing draught. Earn the rest in the arena.</p><p class="mut">Start with an exhibition bout, or try your luck in the Dust Pit.</p><button class="big" data-x>Let's fight</button>`),300);setTimeout(()=>{const x=$('#ov [data-x]');if(x)x.onclick=closeModal},320)}}
/* ---------- the ludus ---------- */
function ludusV(V){const g=SV.g,need=xpNeed(g.lv);PORT=[];
  V.innerHTML=`<div class="lud"><div class="card"><div class="pc"><canvas id="ldC"></canvas></div><h2>${esc(g.name)}</h2><p class="mut">Level ${g.lv} · ${g.wins} wins · ${g.losses} losses</p>
    <div class="xp"><i style="width:${Math.min(100,g.xp/need*100)}%"></i></div><p class="mut small">${nf(g.xp)} / ${nf(need)} experience</p>
    <div class="kv"><span>Health</span><b>${maxHP(g)}</b><span>Stamina</span><b>${maxST(g)}</b><span>Armour</span><b>${armourOf(g)}</b><span>Weapon</span><b>${TIERS[g.gear.weapon.t].n} ${WEAP[g.gear.weapon.w].n} · ${wDmg(g.gear.weapon.w,g.gear.weapon.t).join('–')}</b><span>Shield</span><b>${SHIELDS[g.gear.shield].n}</b><span>Potions</span><b>${POTIONS.heal.ic}×${g.pot.heal} ${POTIONS.stam.ic}×${g.pot.stam}</b></div></div>
   <div class="side">${g.pts?`<div class="lvl"><b>${g.pts} point${g.pts>1?'s':''} to spend</b><span class="mut small">Make your gladiator stronger.</span></div>`:''}
    <div class="stl">${STATS.map(([k,n,d])=>`<div class="stt"><span><b>${n}</b><small>${d}</small></span><output>${g.st[k]}</output>${g.pts?`<button data-p="${k}" ${g.st[k]>=40?'disabled':''}>+</button>`:''}</div>`).join('')}</div>
    <div class="acts2">${SV.T?`<button class="big" id="lT">Continue: ${esc(ARENAS[SV.T.ai].n)}<small>Bout ${SV.T.bout+1} of ${SV.T.foes.length}</small></button>`:''}
     <button class="${SV.T?'alt':'big'}" id="lA">Tournaments<small>Six arenas, each with a champion</small></button><button class="alt" id="lE">Exhibition bout<small>A quick fight for gold and experience</small></button>
     <button class="alt" id="lS">The market<small>Weapons, armour, shields and potions</small></button><div class="two"><button class="alt" id="lR">Hall of fame</button><button class="alt" id="lM">Title screen</button></div></div></div></div>`;
  portrait($('#ldC'),g,0);
  $$('[data-p]',V).forEach(b=>b.onclick=()=>{g.st[b.dataset.p]++;g.pts--;sfx('click');ludusV(V);save()});
  if(SV.T)$('#lT').onclick=()=>{sfx('tap');boutIntro()};$('#lA').onclick=()=>{sfx('tap');show('arena')};$('#lE').onclick=()=>{sfx('tap');exhibition()};$('#lS').onclick=()=>{sfx('tap');show('shop')};
  $('#lR').onclick=()=>{sfx('tap');show('records')};$('#lM').onclick=()=>{sfx('tap');show('title')}}
function foeCard(f){return`<div class="foe"><canvas class="fpc"></canvas><div><b>${esc(f.name)}</b><span class="mut small">Level ${f.lv} · ${TIERS[f.gear.weapon.t].n} ${WEAP[f.gear.weapon.w].n.toLowerCase()}${f.gear.shield!=='none'?' · '+SHIELDS[f.gear.shield].n.toLowerCase():''} · armour ${armourOf(f)}</span>
  <div class="mst">${SK.map(k=>`<span title="${STATS.find(s=>s[0]===k)[1]}">${k.toUpperCase()} <b>${f.st[k]}</b></span>`).join('')}</div>
  <p class="sty"><b>${STYLES[f.style||'balanced'].n}.</b> ${STYLES[f.style||'balanced'].d}${f.sig?` <b>Signature: ${SIGS[f.sig].n}.</b> ${SIGS[f.sig].d}`:''}</p></div></div>`}
function exhibition(){const g=SV.g;let foe=scaleFoe(genFoe(Math.max(1,g.lv+RI(-1,1)),'pit'),DIFF[g.diff].foe);
  const draw=()=>{PORT=PORT.filter(p=>!p.cv.classList.contains('fpc'));const o=modal(`<h2>Exhibition bout</h2>${foeCard(foe)}<p class="mut small">Win: about ${gold(exGold(g,foe))} and ${nf(winXP(foe))} experience, plus whatever the crowd throws.</p><div class="row2"><button class="alt" id="exN">Another opponent</button><button class="big" id="exF">Fight</button></div><button class="alt" data-x style="margin-top:6px">Back</button>`);
    portrait(o.querySelector('.fpc'),foe,1);$('#exN').onclick=()=>{foe=scaleFoe(genFoe(Math.max(1,g.lv+RI(-1,1)),'pit'),DIFF[g.diff].foe);sfx('tap');draw()};$('#exF').onclick=()=>{closeModal();startFight(foe,{kind:'ex'})};$('#ov [data-x]').onclick=closeModal};draw()}
const exGold=(g,f)=>Math.round((40+f.lv*25)*DIFF[g.diff].gold),winXP=(f,boss)=>(40+f.lv*25)*(boss?3:1);
/* ---------- tournaments ---------- */
function arenaV(V){const g=SV.g;V.innerHTML=`<h2 class="sec">Tournaments</h2><p class="mut">Four bouts and a champion. Your wounds carry from bout to bout${DIFF[g.diff].heal<1?', though you get a breather before the champion':''}. Lose once and you are out.</p>
  <div class="ars">${ARENAS.map((A,i)=>{const lock=g.lv<A.lv-1&&!SV.best[A.id],won=SV.best[A.id];return`<div class="ar ${lock?'lock':''} pal-${A.pal}"><div><h3>${A.n}${won?' 🏆':''}</h3><p>${A.d}</p><p class="mut small">From level ${Math.max(1,A.lv-1)} · entry ${gold(A.fee)} · prize up to ${gold(A.prize)} · champion: ${esc(A.boss.n)}</p></div>
   <button class="${lock?'alt':'big'}" data-a="${i}" ${lock||SV.T?'disabled':''}>${SV.T&&SV.T.ai===i?'In progress':lock?`Level ${A.lv-1} needed`:won?'Fight again':'Enter'}</button></div>`}).join('')}</div><button class="alt" id="aB">Back to the ludus</button>`;
  $$('[data-a]',V).forEach(b=>b.onclick=()=>{const i=+b.dataset.a,A=ARENAS[i];if(g.gold<A.fee){sfx('error');toast(`The entry fee is ${A.fee} gold`);return}g.gold-=A.fee;SV.T=tourney(g,i);sfx('whistle');save();boutIntro()});$('#aB').onclick=()=>show('ludus')}
function boutIntro(){const T=SV.T,A=ARENAS[T.ai],f=T.foes[T.bout],boss=T.bout===T.foes.length-1;PORT=PORT.filter(p=>!p.cv.classList.contains('fpc'));
  const o=modal(`<p class="kick">${esc(A.n)} · ${boss?'The champion':`Bout ${T.bout+1} of ${T.foes.length-1}`}</p><div class="brk">${T.foes.map((x,i)=>`<span class="${i<T.bout?'done':i===T.bout?'now':''} ${i===T.foes.length-1?'boss':''}">${i===T.foes.length-1?'👑':i+1}</span>`).join('')}</div>${foeCard(f)}
   <p class="mut small">Your health: ${Math.round(T.hp*100)}%${boss?' (you catch your breath first)':''}. Win: ${gold(boutPay(A,T.bout,boss))}.</p><div class="row2"><button class="alt" id="bQ">Withdraw</button><button class="big" id="bF">${boss?'Face the champion':'Fight'}</button></div><button class="alt" id="bL" style="margin-top:6px">Back to town first</button>`);
  portrait(o.querySelector('.fpc'),f,1);$('#bF').onclick=()=>{closeModal();startFight(f,{kind:'t',boss,hpA:boss?Math.max(T.hp,DIFF[SV.g.diff].heal>=1?1:Math.min(1,T.hp+.5)):T.hp})};
  $('#bQ').onclick=()=>{SV.T=null;save();closeModal();sfx('tick');toast('You withdraw. The entry fee is gone.');show('town')};$('#bL').onclick=()=>{closeModal();show('town')}}
/* ---------- the market ---------- */
function shopV(V){const g=SV.g,tab=UI.shop,tabs=[['weapon','⚔️','Weapons'],['armour','🛡️','Armour'],['shield','🔰','Shields'],['potion','🧪','Potions']];
  let body='';
  if(tab==='weapon'){const cur=g.gear.weapon;body=Object.keys(WEAP).map(w=>{const W=WEAP[w];return`<div class="it"><div><b>${W.n}</b><small>${W.note} Reach ${W.reach>1.2?'long':W.reach<.8?'short':'normal'}${W.acc?` · accuracy ${W.acc>0?'+':''}${Math.round(W.acc*100)}%`:''}${W.stun?' · stuns':''}</small></div>
    <div class="tiers">${TIERS.map((T,t)=>{const own=cur.w===w&&cur.t===t,req=wReq(w,t),price=shopPrice(g,itemPrice('weapon',t)),trade=Math.round(itemPrice('weapon',cur.t)*.3),net=Math.max(0,price-trade);
     if(t>cur.t+2&&!(cur.w!==w&&t<=1))return'';return`<button class="tb ${own?'own':''}" data-w="${w}" data-t="${t}" ${own||g.st.str<req?'disabled':''}><i style="background:${T.m}"></i>${T.n}<small>${wDmg(w,t).join('–')} dmg</small><em>${own?'Yours':g.st.str<req?`Strength ${req}`:gold(net)}</em></button>`}).join('')}</div></div>`}).join('')+`<p class="mut small">Your old weapon is traded in for 30% of its price.</p>`}
  if(tab==='armour')body=AK.map(s=>{const t=g.gear[s],nt=t+1;return`<div class="it"><div><b>${ARMOUR[s].n}</b><small>Now: ${t>=0?`${TIERS[t].n} (armour ${aVal(s,t)})`:'nothing'}</small></div>${nt<=5?`<button class="tb" data-s="${s}"><i style="background:${TIERS[nt].m}"></i>${TIERS[nt].n}<small>armour ${aVal(s,nt)}</small><em>${gold(shopPrice(g,itemPrice(s,nt)))}</em></button>`:'<span class="mut">The finest there is</span>'}</div>`}).join('')+`<p class="mut small">Armour takes the sting out of every blow.</p>`;
  if(tab==='shield')body=Object.entries(SHIELDS).map(([k,S])=>`<div class="it"><div><b>${S.n}</b><small>${S.block?`Blocks about ${Math.round((S.block+g.st.def*.005)*100)}% of blows${S.st?` · heavier: attacks cost ${S.st*2} more stamina`:''}`:'Both hands free, nothing to hide behind.'}${g.gear.weapon.w==='spear'&&k!=='none'?' · awkward with a spear':''}</small></div><button class="tb ${g.gear.shield===k?'own':''}" data-sh="${k}" ${g.gear.shield===k?'disabled':''}><em>${g.gear.shield===k?'Yours':S.price?gold(shopPrice(g,S.price)):'Free'}</em></button></div>`).join('');
  if(tab==='potion')body=Object.entries(POTIONS).map(([k,P])=>`<div class="it"><div><b>${P.ic} ${P.n}</b><small>${P.d} One of each per bout. You have ${g.pot[k]}.</small></div><button class="tb" data-po="${k}" ${g.pot[k]>=3?'disabled':''}><em>${g.pot[k]>=3?'Carrying 3':gold(shopPrice(g,P.price))}</em></button></div>`).join('');
  V.innerHTML=`<h2 class="sec">The market</h2><p class="mut">You have ${gold(g.gold)}.${discount(g)?` Your charisma earns a ${Math.round(discount(g)*100)}% discount.`:''}</p><nav class="stabs">${tabs.map(([k,i,n])=>`<button data-tab="${k}" aria-current="${k===tab?'page':'false'}"><i>${i}</i>${n}</button>`).join('')}</nav><div class="items">${body}</div><button class="alt" id="sB">${SV.T?'Back to the tournament':'Back to the ludus'}</button>`;
  $$('[data-tab]',V).forEach(b=>b.onclick=()=>{UI.shop=b.dataset.tab;sfx('tab');shopV(V)});
  const pay=p=>{if(g.gold<p){sfx('error');toast(`You need ${p} gold`);return false}g.gold-=p;sfx('coin');return true};
  $$('[data-w]',V).forEach(b=>b.onclick=()=>{const w=b.dataset.w,t=+b.dataset.t,net=Math.max(0,shopPrice(g,itemPrice('weapon',t))-Math.round(itemPrice('weapon',g.gear.weapon.t)*.3));if(pay(net)){g.gear.weapon={w,t};toast(`${TIERS[t].n} ${WEAP[w].n}: yours`)}after()});
  $$('[data-s]',V).forEach(b=>b.onclick=()=>{const s=b.dataset.s,t=g.gear[s]+1;if(pay(shopPrice(g,itemPrice(s,t)))){g.gear[s]=t;if(AK.every(x=>g.gear[x]>=4))ach('gilded')}after()});
  $$('[data-sh]',V).forEach(b=>b.onclick=()=>{const k=b.dataset.sh;if(pay(shopPrice(g,SHIELDS[k].price)))g.gear.shield=k;after()});
  $$('[data-po]',V).forEach(b=>b.onclick=()=>{const k=b.dataset.po;if(pay(shopPrice(g,POTIONS[k].price)))g.pot[k]++;after()});
  function after(){save();topBar();shopV(V)}
  $('#sB').onclick=()=>{if(SV.T){show('ludus');boutIntro()}else show('ludus')}}
/* ---------- records ---------- */
function recordsV(V){const g=SV&&SV.g;V.innerHTML=`<h2 class="sec">Hall of fame</h2>${g?`<div class="kv wide"><span>Gladiator</span><b>${esc(g.name)}, level ${g.lv}</b><span>Bouts won</span><b>${g.wins}</b><span>Bouts lost</span><b>${g.losses}</b><span>Knockouts in under five blows</span><b>${g.kos||0}</b></div>`:''}
  <h3>Champions' titles</h3><div class="ars">${ARENAS.map(A=>`<div class="ar sm ${SV&&SV.best[A.id]?'':'lock'}"><h3>${SV&&SV.best[A.id]?'🏆':'🔒'} ${A.n}</h3><p class="mut small">${SV&&SV.best[A.id]?`Won ${SV.best[A.id]} time${SV.best[A.id]>1?'s':''}`:`Champion: ${esc(A.boss.n)}`}</p></div>`).join('')}</div>
  <h3>Trophies</h3><div class="achs">${ACH.map(a=>{let got=false;try{got=window.EGA&&EGA.has('sandsteel',a[0])}catch(e){}return`<div class="${got?'':'no'}"><span>${got?'🏆':'🔒'}</span><b>${a[1]}</b><small>${a[2]}</small></div>`}).join('')}</div><button class="alt" id="rB">Back</button>`;
  $('#rB').onclick=()=>show(SV&&SV.g?'ludus':'title')}
/* ===================== the fight ===================== */
let F=null,FS=null,FM=null,ARENA_BG=null,ABK='';
function startFight(foe,mode){const g=SV.g;F=newFight(g,foe,{hpA:mode.hpA,smart:DIFF[g.diff].smart*(mode.boss?DIFF[g.diff].boss:1),boss:mode.boss,arena:mode.kind==='t'?ARENAS[SV.T.ai].pal:'pit'});F.turn=0;
  FM=Object.assign({hp0:F.f[0].hp,taunts:0,turns:0,guards:0,tired:0,windHits:0,counters:0},mode);LOGL=[];HS=0;SHK=0;if(SV.bless){F.crowd=45;SV.bless=0;mode.blessed=1}FS=[{mode:'idle',t:0,x:F.x[0]},{mode:'idle',t:0,x:F.x[1]}];FXL.length=0;CAM={c:50,w:100};
  $('#app').hidden=true;$('#fight').hidden=false;document.body.classList.add('infight');ABK='';fSize();fHud();fActs();sfx('whistle');
  fLog(mode.boss?`${foe.name} strides out to a roar from the stands.`:`${foe.name} faces you across the sand.`);if(!fLoopOn){fLoopOn=true;requestAnimationFrame(fLoop)}
  if(!SV.tutDone)setTimeout(()=>{if(!F)return;const o=modal(`<p class="kick">Your first bout</p><h2>Sand under your feet</h2><ul class="tips"><li><b>Advance</b> until your weapon reaches, then <b>Strike</b>.</li><li>Watch the blue flask. When stamina runs low, <b>Guard</b> or <b>Rest</b>.</li><li>If they raise their weapon high, step <b>Back</b>.</li><li>The <b>glowing button</b> is a good move. Hints stay on for this bout; tap 💡 to switch them on or off later.</li></ul><button class="big" data-x>Fight!</button>`);o.querySelector('[data-x]').onclick=closeModal},450)}
const hintsOn=()=>SV.hints!=null?!!SV.hints:(!!DIFF[SV.g.diff].hint||!SV.tutDone);
let fLoopOn=false,fLast=0,HEAT=0,CHEER=0;
function fSize(){const c=$('#acv'),r=c.parentElement.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1),k=r.width+':'+r.height+':'+F.arena;if(ABK===k)return;ABK=k;c.width=r.width*d;c.height=r.height*d;ARENA_BG=paintArena(r.width,r.height,d,F.arena,1)}
let CAM={c:50,w:100};const AX=x=>{const c=$('#acv'),W=c.width/Math.min(2,devicePixelRatio||1),m=W*.07;return m+(x-(CAM.c-CAM.w/2))/CAM.w*(W-2*m)};
function camStep(W,dt,snap){const a=FS[0].x,b=FS[1].x,dist=Math.abs(b-a),tw=W<700?clamp(dist+34+(FS[0].mode==='ko'||FS[1].mode==='ko'?40:0),44,100):100,tc=clamp((a+b)/2,tw/2,100-tw/2),k=snap?1:Math.min(1,dt*3);CAM.w+=(tw-CAM.w)*k;CAM.c+=(tc-CAM.c)*k}
function fLoop(now){if($('#fight').hidden||!F){fLoopOn=false;return}requestAnimationFrame(fLoop);const rdt=Math.min(.05,(now-(fLast||now))/1000);fLast=now;fSize();const dt=HS>0?(HS-=rdt,rdt*.08):rdt;
  const c=$('#acv'),d=Math.min(2,devicePixelRatio||1),W=c.width/d,H=c.height/d,g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);if(SHK>0){SHK=Math.max(0,SHK-rdt*40);g.translate((R1()-.5)*SHK,(R1()-.5)*SHK*.6)}g.save();g.translate(-12,-8);g.scale((W+24)/W,(H+16)/H);g.drawImage(ARENA_BG,0,0,W,H);HEAT+=((F.crowd/170+(CHEER>0?.6:0))-HEAT)*Math.min(1,rdt*4);if(CHEER>0)CHEER-=rdt;drawArenaLive(g,ARENA_BG,now/1000,Math.min(1,HEAT));g.restore();
  camStep(W,dt,false);const ppu=(W*.86)/CAM.w,s=Math.min(H*.0098,ppu*.62),gy=H*(W<760?.94:.9);
  for(let i=0;i<2;i++){const st=FS[i];st.t+=dt/(st.dur||1);st.idle=(st.idle||0)+dt;if(st.mode==='walk')st.p=(st.p||0)+dt*(st.run?2.6:1.9);if(st.tw){const k=Math.min(1,(now-st.tw.t0)/st.tw.ms);st.x=st.tw.a+(st.tw.b-st.tw.a)*(k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2);if(k>=1)st.tw=null}}
  for(let i=0;i<2;i++){const st=FS[i],x=AX(st.x);g.fillStyle='rgba(40,20,0,.25)';g.beginPath();g.ellipse(x,gy+2,22*s/4,5*s/4,0,0,TAU);g.fill()}
  for(const i of[1,0]){const st=FS[i],x=AX(st.x);g.save();g.translate(x,gy);if(st.flash>0){st.flash-=dt;g.filter='brightness(1.7) saturate(1.4)'}g.scale(i?-s:s,s);
    const fi=F.f[i],md=st.mode==='idle'&&fi.guard?'block':st.mode==='idle'&&fi.wind?'wind':st.mode==='idle'&&fi.stun?'dazed':st.mode;fi.g.tired=fi.st<fi.smax*.2;drawGlad(g,fi.g,i,{mode:md,t:Math.min(.999,st.t),p:st.p,idle:st.idle,a:st.a,v:st.v,back:st.back,run:st.run});g.restore();
    if(!F.over&&st.mode!=='ko'){const tg=fi.stun?['DAZED','#ffd060']:fi.wind?['WINDING UP!','#ff6a3a']:fi.guard?['GUARD','#9ad0ff']:fi.rage?['RAGE','#ff6a3a']:null;if(tg)tag(g,x,gy-64*s,tg[0],tg[1],s)}
    if(st.say&&st.say.t>0){st.say.t-=dt;bubble(g,x,gy-58*s,st.say.text,s)}}
  drawFX(g,dt,s/4.5);drawHUD(g,W,H);if(HUDB!==LHB){LHB=HUDB;$('#fight').style.setProperty('--hudb',Math.round(HUDB)+'px')}placeMeds()}
let LHB=-1;
function tag(g,x,y,t,c,s){const k=Math.max(.85,s/4.5);g.save();g.font=`900 ${Math.round(12*k)}px Karla, sans-serif`;const w=g.measureText(t).width+14*k,h=20*k;g.fillStyle='rgba(30,14,4,.82)';g.beginPath();g.roundRect(x-w/2,y-h,w,h,h/2);g.fill();g.strokeStyle=c;g.lineWidth=2;g.stroke();g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y-h/2+1);g.restore()}
function bubble(g,x,y,t,s){g.font=`700 ${Math.round(13*Math.max(.8,s/4))}px Karla, sans-serif`;const w=g.measureText(t).width+16,h=26*Math.max(.8,s/4);g.fillStyle='#fffaf0';g.strokeStyle='#3a2616';g.lineWidth=1.5;g.beginPath();g.roundRect(x-w/2,y-h,w,h,10);g.fill();g.stroke();g.beginPath();g.moveTo(x-6,y);g.lineTo(x,y+8);g.lineTo(x+6,y);g.fill();g.fillStyle='#3a2616';g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y-h/2)}
function fHud(){const bar=(f,i)=>`<div class="fb ${i?'r':''}"><div class="fn"><b>${esc(f.g.name)}</b><small>Lv ${f.g.lv}</small></div><div class="hb"><i style="width:${f.hp/f.max*100}%"></i><span>${Math.round(f.hp)}/${f.max}</span></div><div class="sb"><i style="width:${f.st/f.smax*100}%"></i><span>${Math.round(f.st)} stamina</span></div></div>`;
  $('#fhud').innerHTML=`${bar(F.f[0],0)}<div class="crowd" title="The crowd"><span>Crowd</span><div class="cm"><i style="height:${F.crowd}%"></i></div>${F.crowd>=100?'<b>FURY!</b>':''}</div>${bar(F.f[1],1)}`}
const ACTS=[['ret','⬅','Back'],['rest','💤','Rest'],['guard','🛡️','Guard'],['heal','🧪','Draught'],['stam','⚗️','Tonic'],['taunt','📣','Taunt'],['quick','🗡️','Quick'],['strike','⚔️','Strike'],['power','💥','Power'],['fury','🔥','Fury'],['adv','➡','Advance']];
function fActs(){const my=F.turn===0&&!UI.busy&&!F.over,f=F.f[0],H=my&&hintsOn()?hint(F):null;$('#fhb').setAttribute('aria-pressed',hintsOn());$('#fhint').textContent=H?'💡 '+H[1]:'';
  $('#acts').innerHTML=ACTS.filter(([a])=>canDo(Object.assign({},F,{over:false}),0,a)).map(([a,ic,n])=>{const ok=my&&canDo(F,0,a),c=cost(F,0,a);let sub='';
    if(['quick','strike','power','fury'].includes(a)){const[lo,hi]=dmgRange(F,0,a);sub=inReach(F,0)?`${Math.round(hitChance(F,0,a)*100)}% · ${lo}–${hi}`:'out of reach'}else if(a==='taunt')sub=`${Math.round(CL(.45+(f.g.st.cha-F.f[1].g.st.cha)*.04,.12,.9)*100)}%`;else if(a==='rest')sub=`+${Math.round(18+f.g.st.end*1.6)} stamina`;else if(a==='guard')sub=`${Math.round(guardChance(f)*100)}% block`;else if(a==='heal')sub=`+${Math.round(f.max*.4)} health`;else if(a==='stam')sub='+60 stamina';
    const full=`${sub}${c&&!['adv','ret'].includes(a)?` · ${c} stamina`:''}`,short=sub.split(' · ')[0];return`<button data-a="${a}" title="${n}: ${full}" aria-label="${n}. ${full}" class="${a==='fury'?'fury':''} ${c>f.st&&['quick','strike','power'].includes(a)?'tired':''} ${H&&H[0]===a?'hint':''}" ${ok?'':'disabled'}><i>${ic}</i><b>${n}</b><small><span class="p">${short}</span><span class="x">${full.slice(short.length)}</span></small></button>`}).join('');
  $$('#acts button').forEach(b=>b.onclick=()=>playerAct(b.dataset.a))}
let LOGL=[],HS=0,SHK=0;
function fLog(t,i){LOGL.push({t,i});if(LOGL.length>2)LOGL.shift();$('#flog').innerHTML=LOGL.map((l,k)=>`<div class="${l.i===0?'lme':l.i===1?'lth':''} ${k<LOGL.length-1?'old':''}">${esc(l.t)}</div>`).join('')}
const YOU=i=>i===0?'You':F.f[1].g.name,VB=(i,you,they)=>i===0?you:they,CY=()=>$('#acv').height/Math.min(2,devicePixelRatio||1);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function playerAct(a){if(UI.busy||F.turn!==0||F.over)return;UI.busy=true;const f=F.f[0];if(['quick','strike','power'].includes(a)&&f.st<cost(F,0,a))FM.tired++;if(a==='guard')FM.guards++;fActs();FM.turns++;if(a==='fury')ach('fury');await play(act(F,0,a));
  if(!F.over){await wait(300);const w=F.f[1].wind,hp=f.hp;await play(act(F,1,think(F,1)));if(w&&f.hp<hp-f.max*.12)FM.windHits++}UI.busy=false;fHud();fActs();if(F.over)finish()}
async function play(evs){for(const e of evs){const st=FS[e.i],other=FS[1-e.i],who=YOU(e.i),H=CY(),X=()=>AX(st.x);
  if(e.k==='move'){st.mode='walk';st.run=!!e.fast;st.back=(e.to-e.from)*(e.i?-1:1)<0;st.t=0;const ms=e.fast?300:460;st.tw={a:e.from,b:e.to,t0:performance.now(),ms};fxDust(AX(e.from),H*.9);sfx(e.fast?'kick':'tap');await wait(ms+20);st.mode='idle';fLog(`${who} ${st.back?VB(e.i,'fall back','falls back'):e.fast?VB(e.i,'charge','charges'):VB(e.i,'advance','advances')}.`,e.i)}
  else if(e.k==='atk'){st.mode='atk';st.a=e.a;st.v=(st.v||0)+1;st.t=0;st.dur=e.a==='quick'?.44:e.a==='power'||e.a==='fury'?.76:.6;sfx('swish');await wait(e.a==='quick'?190:e.a==='power'||e.a==='fury'?330:260)}
  else if(e.k==='hit'){const x=X(),y=H*.6,big=!e.block&&(e.crit||e.a==='power'||e.a==='fury');st.mode=e.block?'block':'hit';st.v=(st.v||0)+1;st.t=e.block?.3:0;st.dur=big?.6:.45;CHEER=big?1.6:.7;fxBurst(x+(e.i?-1:1)*H*.04,y,H*(e.block?.045:big?.13:.075),e.block?'#d8ecff':e.crit?'#ffd84a':'#ffe9b0');if(big)fxDust(x,H*.9,14,1.6);st.flash=e.block?0:.15;
    fxSpark(x,y,e.block?8:big?22:12,e.block?'#d8ecff':'#ffd060');fxText(x,y-20,e.block?(e.guard?'GUARDED':'BLOCKED')+(e.d?` −${e.d}`:''):`−${e.d}`,e.block?'#cfe6ff':e.crit?'#ffd060':'#ff8a6a',true);if(e.crit)fxText(x,y-62,'CRITICAL!','#ffd060',true);
    if(!e.block){HS=big?.17:.08;SHK=big?12:5}else{HS=.05;SHK=2}
    sfx(e.block?'clack':big?'boom':'hit');if(!e.block&&e.i===1&&big)sfx('cheer');fHud();
    fLog(e.block?`${who} ${VB(e.i,'turn the blow aside','turns the blow aside')}${e.d?` (−${e.d})`:''}.`:`${YOU(1-e.i)} ${VB(1-e.i,'hit','hits')} for ${e.d}${e.crit?'. Critical!':e.a==='fury'?'. The crowd goes wild!':'.'}`,1-e.i);await wait(big?480:380);if(F.f[e.i].hp>0)st.mode='idle';await wait(160);other.mode='idle'}
  else if(e.k==='miss'){fxText(X(),H*.55,'MISS','#fff');sfx('miss');fLog(`${YOU(1-e.i)} ${VB(1-e.i,'miss','misses')}.`,1-e.i);await wait(380);other.mode='idle'}
  else if(e.k==='push'){st.tw={a:e.from,b:e.to,t0:performance.now(),ms:260};await wait(270)}
  else if(e.k==='stun'){fxText(X(),H*.42,'STUNNED','#ffd060',true);await wait(300)}
  else if(e.k==='stunned'){st.mode='hit';st.t=0;fLog(`${who} ${VB(e.i,'are','is')} still seeing stars.`,e.i);fxText(X(),H*.45,'💫','#fff');await wait(650);st.mode='idle'}
  else if(e.k==='guard'){st.mode='block';st.t=0;fxText(X(),H*.5,`GUARD +${e.gain}`,'#9ad0ff');sfx('clack');fLog(`${who} ${VB(e.i,'raise your guard','raises their guard')}.`,e.i);fHud();await wait(420);st.mode='idle'}
  else if(e.k==='wind'){st.mode='wind';st.t=0;fxText(X(),H*.4,'!!','#ff5a2a',true);sfx('whistle');fLog(`${who} raises the ${WEAP[F.f[e.i].g.gear.weapon.w].n.toLowerCase().replace(/^twin /,'')} high!`,e.i);await wait(650);st.mode='idle'}
  else if(e.k==='gbreak'){fxText(X(),H*.44,'GUARD BROKEN','#ffd060',true);sfx('boom');await wait(200)}
  else if(e.k==='break'){fxText(X(),H*.38,'INTERRUPTED','#ffd060',true);sfx('good');fLog(`${who} ${VB(e.i,'lose your wind-up','loses the wind-up')}.`,e.i);await wait(350)}
  else if(e.k==='counter'){st.mode='idle';fxText(X(),H*.4,'COUNTER!','#8affc8',true);sfx('clack');if(e.i===0)FM.counters++;fLog(`${who} ${VB(e.i,'counter','counters')}!`,e.i);await wait(260)}
  else if(e.k==='jab'){fxText(X(),H*.42,'JAB','#ffd8a0');fLog(`${who} ${VB(e.i,'catch them stepping in','catches you stepping in')}.`,e.i);await wait(200)}
  else if(e.k==='sig'){st.mode='taunt';CHEER=1.4;st.t=0;st.dur=.9;fxText(X(),H*.34,e.n.toUpperCase(),'#ffd060',true);SHK=8;sfx('cheer');fLog(`${who} ${VB(e.i,'use','uses')} ${e.n}!`,e.i);await wait(900);st.mode='idle'}
  else if(e.k==='taunt'){st.mode='taunt';st.v=(st.v||0)+1;if(e.ok)CHEER=1.4;st.t=0;st.dur=.9;st.say={text:e.text,t:1.4};sfx(e.ok?'cheer':'tick');fLog(e.ok?`${who} ${VB(e.i,'taunt','taunts')}, and it lands!`:`${who} ${VB(e.i,'taunt','taunts')}. Nobody cares.`,e.i);if(e.ok&&e.i===0)FM.taunts++;await wait(900);st.mode='idle'}
  else if(e.k==='drain'){fxText(X(),H*.5,`−${e.n} stamina`,'#9ad8ff');fHud();await wait(300)}
  else if(e.k==='rest'){st.mode='rest';st.t=0;fxText(X(),H*.5,`+${e.gain}`,'#9ad8ff');fLog(`${who} ${VB(e.i,'catch your breath','catches their breath')}.`,e.i);fHud();await wait(650);st.mode='idle'}
  else if(e.k==='potion'){st.mode='drink';st.t=0;fxText(X(),H*.5,e.what==='heal'?`+${e.n} health`:`+${e.n} stamina`,e.what==='heal'?'#8aff9a':'#9ad8ff');sfx('reveal');if(!e.quiet)fLog(`${who} ${VB(e.i,'drink','drinks')} a ${e.what==='heal'?'healing draught':'stamina tonic'}.`,e.i);fHud();await wait(700);st.mode='idle'}
  else if(e.k==='ko'){st.mode='ko';st.t=0;st.dur=.95;st.v=(st.v||0)+1;CHEER=5;fxDust(X(),H*.9,16,1.8);fxWeapon(X(),H*.62,H*.93,F.f[e.i].g,e.i?1:-1);HS=.3;SHK=14;sfx('boom');other.mode='win';other.v=(other.v||0)+1;other.t=0;if(e.i===1){fxConfetti($('#acv').width/Math.min(2,devicePixelRatio||1));sfx('cheer')}await wait(1100)}}
  fHud()}
function lossTip(foe){const g=SV.g,S=STYLES[foe.style||'balanced'];
  if(FM.windHits)return'When they raise their weapon high, step Back out of reach, or hit them first to break the wind-up.';
  if(FM.tired>=2)return`You swung while exhausted ${FM.tired} times. Tired blows go wild: Guard or Rest before you run dry.`;
  if(foe.style==='turtle'||foe.style==='duellist')return`${S.n}s live behind their guard. Power blows smash through it; quick jabs are wasted.`;
  if(g.pts)return`You have ${g.pts} unspent points. Visit the Training Yard.`;
  if(!FM.guards&&F.f[1].hp>F.f[1].max*.4)return'Try Guard when they are fresh. It turns most blows aside, gives back stamina and can earn a counter.';
  if(armourOf(g)===0&&g.gold>=45)return'You are fighting bare. The Armoury sells a helmet for about 45 gold.';
  if(foe.lv>g.lv)return'They were stronger than you. Win a few exhibition bouts and come back with better gear.';
  return'Read their style on the bout card before you fight. Every fighter has a weakness.'}
function finish(){const g=SV.g,win=F.win===0,foe=F.f[1].g,boss=FM.boss,lines=[];SV.fights=(SV.fights||0)+1;SV.tod=((SV.tod||0)+1)%4;
  if(win){g.wins++;ach('first');if(F.f[0].hp>=FM.hp0)ach('flawless');if(FM.taunts>=3)ach('showman');if(FM.turns<=5){g.kos=(g.kos||0)+1}if(g.wins>=50)ach('wins50');
    const cg=Math.round(F.crowd*.08*(g.lv+2));let gp=0;if(FM.kind==='ex')gp=exGold(g,foe);else{const A=ARENAS[SV.T.ai];gp=Math.round(boutPay(A,SV.T.bout,boss)*DIFF[g.diff].gold)}g.gold+=gp+cg;lines.push(`Prize money: ${gold(gp)}`);if(cg)lines.push(`The crowd throws ${gold(cg)}`);
    const up=gainXP(g,winXP(foe,boss));lines.push(`+${nf(winXP(foe,boss))} experience`);if(up)lines.push(`<b>Level up!</b> You are level ${g.lv} with ${g.pts} points to spend.`);if(g.lv>=10)ach('lv10');if(g.lv>=20)ach('lv20');
    if(FM.kind==='t'){const T=SV.T;T.hp=Math.min(1,F.f[0].hp/F.f[0].max+DIFF[g.diff].heal);T.bout++;if(T.bout>=T.foes.length){const A=ARENAS[T.ai];SV.best[A.id]=(SV.best[A.id]||0)+1;ach(A.id);lines.push(`🏆 <b>Champion of ${esc(A.n.replace(/^The /,'the '))}!</b>`);SV.T=null;
      try{if(window.EGS&&EGS.earn){const n=EGS.earn(10+T.ai*6,'Sand & Steel');if(n)lines.push(`+${n} chips`)}}catch(e){}}}}
  else{g.losses++;const xp=Math.round(winXP(foe)*.25);gainXP(g,xp);lines.push(`+${xp} experience for the lesson`);lines.push(`<span class="tip">💡 ${esc(lossTip(foe))}</span>`);if(FM.kind==='t'){lines.push(`You are out of ${esc(ARENAS[SV.T.ai].n.replace(/^The /,'the '))}.`);SV.T=null}}
  if(!SV.T)lines.push('🏋️ The Training Yard has a new drill for you');
  SV.tutDone=1;save();sfx(win?'fanfare':'lose');
  setTimeout(()=>{const o=modal(`<p class="kick">${FM.kind==='t'?esc(ARENAS[(SV.T?SV.T.ai:ARENAS.findIndex(a=>a.pal===F.arena))].n):'Exhibition'}</p><h2>${win?'Victory!':'Defeat'}</h2><p>${win?`${esc(foe.name)} yields. The crowd ${F.crowd>60?'roars your name':'applauds'}.`:`${esc(foe.name)} stands over you. You will be back.`}</p><div class="rw">${lines.map(l=>`<div>${l}</div>`).join('')}</div>
    <div class="row2">${SV.T?`<button class="alt" id="fL">To town</button><button class="big" id="fN">Next bout</button>`:`<button class="big" id="fL" style="grid-column:1/-1">Leave the arena</button>`}</div>`);
    $('#fL').onclick=()=>{closeModal();endFight();enterPlace('arena')};const n=$('#fN');if(n)n.onclick=()=>{closeModal();endFight();enterPlace('arena');boutIntro()}},900)}
function endFight(){$('#fight').hidden=true;$('#app').hidden=false;document.body.classList.remove('infight');F=null}
/* ---------- boot ---------- */
function boot(){load();$('#fhb').onclick=()=>{if(!SV||!F)return;SV.hints=hintsOn()?0:1;save();sfx('hint');toast(SV.hints?'Hints on: the best move glows':'Hints off');fActs()};addEventListener('resize',()=>{if(F)ABK=''});(function tick(t){drawPortraits(t/1000);requestAnimationFrame(tick)})(0);
  $('#fquit').onclick=()=>{if(UI.busy||!F)return;modal(`<h2>Yield?</h2><p>Walking away counts as a defeat${FM.kind==='t'?' and ends your tournament':''}.</p><div class="row2"><button class="alt" data-x>Keep fighting</button><button class="big" id="yY">Yield</button></div>`);
    $('#ov [data-x]').onclick=closeModal;$('#yY').onclick=()=>{closeModal();F.over=true;F.win=1;finish()}};
  document.fonts.ready.then(()=>show(SV&&SV.g?'title':'title'))}
