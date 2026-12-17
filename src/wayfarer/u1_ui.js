/* ===================== WAYFARER: screens ===================== */
const SAVEK='eg.wayfarer.save',METAK='eg.wayfarer.meta';
let S=null,META={endings:{},best:0,games:0};
const UI={tab:'town',mtab:'map',sel:null,travel:false,fast:false,lg:'grain'};
const $=s=>document.querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const sfx=n=>{try{RG.sfx(n)}catch(e){}};
const fmtN=n=>Math.round(n).toLocaleString('en-GB');
const cr=n=>`<span class="cr">${fmtN(n)}</span>`;
function save(){try{if(S)localStorage.setItem(SAVEK,JSON.stringify(S));localStorage.setItem(METAK,JSON.stringify(META))}catch(e){}}
function loadAll(){try{META=Object.assign(META,JSON.parse(localStorage.getItem(METAK)||'{}'));S=JSON.parse(localStorage.getItem(SAVEK)||'null')}catch(e){S=null}if(S&&S.v!==1)S=null;if(S&&S.trip){S.at=S.trip.from;S.trip=null}}
/* ---------- trophies ---------- */
const ACH=[['profit','First profit','Sell goods for more than you paid',20],['cart','Wheels','Buy a horse and cart',30],['wagon','Rolling warehouse','Buy an ox wagon',50],['k5','Comfortable','Be worth 5,000 crowns',40],
 ['k20','Wealthy','Be worth 20,000 crowns',80],['fight','Steel and nerve','Win a fight on the road',30],['q10','Reliable','Complete 10 tasks',50],['explorer','Wayfarer','Visit every town in the Reach',60],
 ['rank3','Somebody','Reach the third rank of any guild',60],['post','Trading house','Buy a trading post',60],['prince','Merchant Prince','Reach the Merchant Prince ending',150],['warden','Warden of the Roads','Reach the Warden ending',150],
 ['atlas','Cartographer Royal','Reach the Lost Atlas ending',150],['shadow','The Crownless King','Reach the Shadow Court ending',150],['quiet','A Quiet Life','Retire to a homestead',60],['long','The Long Road','Travel for six full years',80]];
let achDef=false;function ach(id){try{if(!window.EGA)return;if(!achDef){EGA.define('wayfarer','Wayfarer',ACH.map(a=>({id:a[0],n:a[1],d:a[2],c:a[3]})));achDef=true}if(!EGA.has('wayfarer',id))EGA.unlock('wayfarer',id)}catch(e){}}
function checkAch(){if(!S)return;if(S.stats.profit>0)ach('profit');if(S.ride==='cart'||S.ride==='wagon')ach('cart');if(S.ride==='wagon')ach('wagon');const w=worth(S);if(w>=5000)ach('k5');if(w>=20000)ach('k20');
  if(S.stats.won)ach('fight');if(S.stats.quests>=10)ach('q10');if(S.visited&&TK.every(t=>S.visited[t]))ach('explorer');if(Object.keys(GUILDS).some(g=>rank(S,g)>=3))ach('rank3');if(Object.keys(S.props).length)ach('post')}
/* ---------- toast & modal ---------- */
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),2400)}
function modal(html,cls){const o=$('#ov');o.innerHTML=`<div class="sh ${cls||''}" role="dialog" aria-modal="true">${html}</div>`;o.hidden=false;return o.firstChild}
function closeModal(){const o=$('#ov');o.hidden=true;o.innerHTML=''}
$('#ov').addEventListener('click',e=>{if(e.target.id==='ov'&&!UI.travel)closeModal()});
/* ---------- title ---------- */
function titleScreen(){$('#game').hidden=true;$('#title').hidden=false;document.body.classList.remove('ingame');
  const has=S&&!S.ending,ends=Object.keys(META.endings);
  $('#title').innerHTML=`<div class="tbg"><canvas id="tmap"></canvas></div><div class="tin"><div class="tcard">
   <div class="tlogo"></div><h1 class="vh">Wayfarer: a trading journey through the Amber Reach</h1><p class="lede">Buy low, sell high and keep your purse on the road. Join the guilds, take on their tasks, and choose how your story ends.</p>
   ${has?`<button class="big" id="tCont">Continue the journey<small>${dateStr(S.day)} · ${esc(TOWNS[S.at].n)} · ${fmtN(S.coin)} crowns</small></button>`:''}
   <div class="lab">New journey</div><div class="seg" id="tDiff">${[['easy','Easy'],['normal','Normal'],['hard','Hard']].map(([k,n])=>`<button data-v="${k}" aria-pressed="${k==='normal'}">${n}</button>`).join('')}</div>
   <p class="dnote" id="tNote"></p><button class="${has?'alt':'big'}" id="tNew">Set out${has?' (a fresh start)':''}</button>
   <div class="trow"><button class="alt" id="tHow">How to play</button><button class="alt" id="tEnd">Endings ${ends.length}/${Object.keys(ENDINGS).length-2}</button></div></div></div>`;
  let diff='normal';const notes={easy:'Kinder bandits, cheaper trading and a fuller purse. If you fall, you wake up in an inn.',normal:'The road as it is. Fall three times and it is over.',hard:'Thin margins, hungry bandits and one life.'};
  const setD=v=>{diff=v;$$('#tDiff button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));$('#tNote').textContent=notes[v]};setD('normal');
  $$('#tDiff button').forEach(b=>b.onclick=()=>{sfx('tap');setD(b.dataset.v)});
  if(has)$('#tCont').onclick=()=>{sfx('tap');startGame()};
  $('#tNew').onclick=async()=>{if(has&&!confirmNew())return;sfx('tap');const H=await createHero(diff);S=newGame(diff);S.hero=H;META.games++;save();startGame();setTimeout(intro,300)};
  $('#tHow').onclick=()=>{sfx('tap');howTo()};$('#tEnd').onclick=()=>{sfx('tap');endingsGallery()};requestAnimationFrame(()=>{const h=$('.tlogo');if(h)wfTitleLogo(h)});BK.loadArt('art/title.png').then(im=>{const b=$('.tbg');if(im&&b){b.style.background=`#2a1a0e url(art/title.png) center/cover no-repeat`;const m=$('#tmap');if(m)m.style.visibility='hidden'}});
  requestAnimationFrame(()=>{const c=$('#tmap');if(!c)return;const r=c.parentElement.getBoundingClientRect(),W=Math.max(r.width,r.height*MW/MH),H=W*MH/MW,d=Math.min(2,devicePixelRatio||1);c.style.width=W+'px';c.style.height=H+'px';
    const m=paintMap(W,H,d);c.width=m.width;c.height=m.height;const g=c.getContext('2d');g.drawImage(m,0,0);g.setTransform(d*W/MW,0,0,d*W/MW,0,0);drawRoads(g,null,null);drawTowns(g,null,null)})}
let confirmArmed=0;function confirmNew(){if(Date.now()-confirmArmed<4000)return true;confirmArmed=Date.now();toast('Tap again to abandon your current journey');return false}
function intro(){modal(`<h2>Wheatley, ${dateStr(0)}</h2><p>You have a pack on your back, ${S.coin} crowns in your purse and six days of bread.</p>
 <ul class="tips"><li><b>Buy where a thing is made, sell where it is wanted.</b> Each town lists what it makes and what it craves.</li><li><b>Prices move.</b> Buying pushes a price up, selling pushes it down, and markets recover over days.</li>
 <li><b>Pack provisions.</b> Everyone in your party eats one a day on the road.</li><li><b>Tap a town on the map</b> next to yours to travel there.</li></ul><button class="big" data-x>Open the market</button>`);
 $('#ov [data-x]').onclick=()=>{closeModal();setTab('market')}}
function howTo(){modal(`<h2>How to play</h2><ul class="tips">
 <li><b>Trade.</b> Each town makes some goods cheaply and pays well for others. Your ledger remembers every price you have seen and how old it is.</li>
 <li><b>Travel.</b> Tap a neighbouring town on the map. The days a road takes depend on the ground and what you ride. Every day costs provisions, wages and fodder.</li>
 <li><b>Carry more.</b> A mule, horse, cart or ox wagon carries more but costs upkeep. Wagons crawl through marsh and cannot cross the snowy passes in winter.</li>
 <li><b>On the road.</b> Watch the journey unfold hour by hour. When trouble or opportunity finds you, you choose: battle, flee, bargain or surrender; open the crates or leave them; wade the ford or pay the ferryman. Change the speed or stop at any time.</li>
 <li><b>Danger.</b> Roads marked ☠ attract bandits, more so when your cargo is rich. Guards fight beside you and add carrying room, but need paying.</li>
 <li><b>Your skills.</b> Trade, Travel, Defence and Attack. Every day on the road and every fight survived teaches you something: spend new points in your journal.</li>
 <li><b>Guilds.</b> The Merchants (Aldermoor), the Wardens (Stonewatch), the Lantern College (Mossbridge) and the Shadow Court (Blackfen). Rise through their ranks for perks and a final task, and each final task leads to a different ending.</li>
 <li><b>Notice boards</b> offer deliveries, letters, relief runs and bounties. Deadlines matter.</li>
 <li><b>Endings.</b> Become Merchant Prince, Warden of the Roads, Cartographer Royal or the Crownless King, retire to a farm, or simply travel for six years.</li></ul><button class="big" data-x>On the road</button>`);$('#ov [data-x]').onclick=closeModal}
function endingsGallery(){modal(`<h2>Endings</h2><div class="egal">${Object.entries(ENDINGS).map(([k,E])=>{const got=META.endings[k];return`<div class="eg ${got?'got':''}"><span>${got?E.ic:'？'}</span><b>${got?E.n:'Undiscovered'}</b><small>${got?E.d:(k==='lost'||k==='debt'?'A bad end. Best avoided.':'Keep travelling.')}</small></div>`}).join('')}</div>
 <p class="mut">Best fortune: ${fmtN(META.best||0)} crowns.</p><button class="big" data-x>Close</button>`);$('#ov [data-x]').onclick=closeModal}
/* ---------- the game screen ---------- */
function startGame(){$('#title').hidden=true;$('#game').hidden=false;document.body.classList.add('ingame');UI.sel=null;MAPK='';resize();render();}
function setTab(t){UI.tab=t==='map'?UI.tab:t;UI.mtab=t;render()}
function render(){if(!S)return;if(S.ending)return endingScreen();renderTop();renderPanel();renderInfo();drawMapNow();checkAch();save();flushNotes()}
function flushNotes(){if(!S.fresh||!S.fresh.length)return;const n=S.fresh.splice(0);for(const x of n.slice(-2))toast(x.t)}
function renderTop(){const L=load(S),C=cap(S);
  $('#stats').innerHTML=`<span class="st coin" title="Crowns">${cr(S.coin)}</span><span class="st" title="Date">📅 ${dateStr(S.day)}</span><span class="st ${S.hp<40?'warn':''}" title="Health">❤ ${Math.max(0,Math.round(S.hp))}</span>
   <span class="st ${L>C?'warn':''}" title="Load">${RIDES[S.ride].ic} ${L}/${C}</span><span class="st" title="Provisions">🍞 ${S.cargo.prov||0}</span>${S.guards?`<span class="st" title="Guards">🛡 ${S.guards}</span>`:''}`;
  $$('#mtabs button').forEach(b=>b.setAttribute('aria-current',b.dataset.t===UI.mtab?'page':'false'));$$('#ptabs button').forEach(b=>b.setAttribute('aria-current',b.dataset.t===UI.tab?'page':'false'));
  document.body.dataset.mtab=UI.mtab}
function renderPanel(){const t=window.innerWidth>=900?UI.tab:(UI.mtab==='map'?'roads':UI.mtab);const p=$('#pbody');
  ({town:townTab,market:marketTab,ledger:ledgerTab,journal:journalTab,roads:roadsTab})[t](p)}
function renderInfo(){const el=$('#mapInfo');if(!el||window.innerWidth<900)return;const goods=GK.filter(g=>S.cargo[g]);
  el.innerHTML=`<div class="mi"><div><h3>📍 ${esc(TOWNS[S.at].n)}</h3><p class="mut small">${dateStr(S.day)} · ${SEASONS[seasonOf(S.day)]}${seasonOf(S.day)===3?': passes are snowed in for wagons':''}</p>
   <div class="cg">${goods.length?goods.map(g=>`<span>${GOODS[g].ic} ${S.cargo[g]}</span>`).join(''):'<span class="mut">Nothing in your pack</span>'}${S.parcels.length?`<span>✉️ ${S.parcels.length}</span>`:''}</div></div>
   <div class="rds">${roadsFrom(S.at).map(roadRow).join('')}</div></div>`;$$('.rd',el).forEach(b=>b.onclick=()=>routeSheet(b.dataset.to))}
/* ---------- market ---------- */
function bestElsewhere(g){let best=null;for(const[t,k]of Object.entries(S.seen)){if(t===S.at)continue;const v=k.p[g][1];if(!best||v>best.v)best={t,v,age:S.day-k.d}}return best}
function marketTab(p){const t=S.at,T=TOWNS[t];
  p.innerHTML=`<div class="ph"><div><h2>${esc(T.n)} market</h2><p class="mut">${T.black?'The black market buys anything and asks nothing.':`Makes ${T.pro.map(g=>GOODS[g].n.toLowerCase()).join(', ')||'little'} · wants ${T.dem.map(g=>GOODS[g].n.toLowerCase()).join(', ')||'little'}`}</p></div><button class="hint" id="mHint">Hint</button></div>
   <div class="mk"><div class="mh"><span>Goods</span><span>Yours</span><span>Buy</span><span>Sell</span><span class="dsk">Best sale you know</span></div>
   ${GK.map(g=>{const G=GOODS[g],own=S.cargo[g]||0,b=Math.ceil(unitBuy(S,t,g)),sl=Math.floor(unitSell(S,t,g)),stock=Math.floor(S.mkt[t][g]),be=bestElsewhere(g),ac=avgCost(S,g),tag=T.pro.includes(g)?'pro':T.dem.includes(g)?'dem':'';
     return`<button class="mr ${tag}" data-g="${g}"><span class="gn"><i>${G.ic}</i><b>${G.n}</b><small>${stock<1&&g!=='prov'?'none for sale':stock+' in stock'}${tag==='pro'?' · made here':tag==='dem'?' · wanted':''}</small></span>
      <span class="yo">${own?`<b>${own}</b>${ac!=null?`<small>paid ${Math.round(ac)}</small>`:''}`:'–'}</span><span class="pb">${b}</span><span class="ps ${ac!=null&&sl>ac?'up':ac!=null&&sl<ac?'dn':''}">${sl}</span>
      <span class="dsk be">${be?`${be.v} in ${esc(TOWNS[be.t].n)}<small>${be.age?be.age+'d ago':'today'}</small>`:'<small>no news yet</small>'}</span></button>`}).join('')}</div>
   <p class="mut small">Prices are per unit. Each unit you buy nudges the price up; each unit you sell nudges it down. ${RIDES[S.ride].ic} You can carry ${cap(S)-load(S)} more weight.</p>`;
  $$('.mr',p).forEach(b=>b.onclick=()=>{sfx('tap');tradeSheet(b.dataset.g)});$('#mHint').onclick=hint}
function tradeSheet(g){const G=GOODS[g],t=S.at;let q=1,mode=(S.cargo[g]||0)>0&&unitSell(S,t,g)>(avgCost(S,g)||0)?'sell':'buy';
  const draw=()=>{const own=S.cargo[g]||0,mb=maxBuy(S,g),max=mode==='buy'?mb:own;q=Math.max(0,Math.min(q,max));const tot=mode==='buy'?buyQuote(S,t,g,q):sellQuote(S,t,g,q),ac=avgCost(S,g),be=bestElsewhere(g);
    const o=modal(`<div class="tsh"><h2>${G.ic} ${G.n}</h2><div class="seg sm" id="tsM"><button data-v="buy" aria-pressed="${mode==='buy'}">Buy</button><button data-v="sell" aria-pressed="${mode==='sell'}">Sell</button></div></div>
     <div class="kv"><span>Here</span><b>buy ${Math.ceil(unitBuy(S,t,g))} · sell ${Math.floor(unitSell(S,t,g))}</b><span>You carry</span><b>${own}${ac!=null?` (paid ${Math.round(ac)} each)`:''}</b>
      <span>Weight</span><b>${G.w} each · room for ${Math.floor((cap(S)-load(S))/G.w)}</b><span>Best sale you know</span><b>${be?`${be.v} in ${esc(TOWNS[be.t].n)} (${be.age?be.age+' days ago':'today'})`:'none yet'}</b></div>
     <div class="qty"><button data-d="-10">−10</button><button data-d="-1">−</button><output>${q}</output><button data-d="1">+</button><button data-d="10">+10</button><button data-d="max">Max ${max}</button></div>
     <div class="tot">${mode==='buy'?'Cost':'You receive'} ${cr(tot)}${q?` <small>(${(tot/q).toFixed(1)} each)</small>`:''}${mode==='sell'&&ac!=null&&q?` <small class="${tot-ac*q>=0?'up':'dn'}">${tot-ac*q>=0?'profit':'loss'} ${fmtN(Math.abs(tot-ac*q))}</small>`:''}</div>
     <div class="row2"><button class="alt" data-x>Close</button><button class="big" id="tsGo" ${q?'':'disabled'}>${mode==='buy'?'Buy':'Sell'} ${q}</button></div>`);
    $$('#tsM button').forEach(b=>b.onclick=()=>{mode=b.dataset.v;q=1;sfx('tap');draw()});
    $$('.qty button',o).forEach(b=>b.onclick=()=>{const d=b.dataset.d;q=d==='max'?max:q+(+d);sfx('click');draw()});
    $('#ov [data-x]').onclick=()=>{closeModal();render()};
    $('#tsGo').onclick=()=>{if(mode==='buy'){const c=buy(S,g,q);if(c){sfx('coin');toast(`Bought ${q} ${G.n.toLowerCase()} for ${c}`)}}else{const v=sell(S,g,q);if(v){sfx('coin');toast(`Sold ${q} ${G.n.toLowerCase()} for ${v}`)}}closeModal();render()}};draw()}
/* the hint uses only prices you have actually seen */
function hint(){const t=S.at;let best=null;
  for(const r of roadsFrom(t)){const to=other(r,t),k=S.seen[to];if(!k)continue;const days=travelDays(S,r);
    for(const g of GK){if(g==='prov')continue;const b=unitBuy(S,t,g),sl=k.p[g][1],m=sl-b;if(m<=0||canBuyN(S,t,g)<1)continue;const n=Math.min(maxBuy(S,g),Math.floor(S.coin/Math.max(1,b)));const gain=m*Math.min(n,25)/days;if(!best||gain>best.gain)best={g,to,m,days,gain,age:S.day-k.d}}}
  const sellHere=GK.filter(g=>S.cargo[g]&&g!=='prov'&&avgCost(S,g)!=null&&unitSell(S,t,g)>avgCost(S,g)*1.05);
  let msg=sellHere.length?`<p>Sell your <b>${sellHere.map(g=>GOODS[g].n.toLowerCase()).join(', ')}</b> here at a profit.</p>`:'';
  if(best)msg+=`<p>From what you know, <b>${GOODS[best.g].n.toLowerCase()}</b> bought here sells for about <b>${Math.round(best.m)} more each</b> in <b>${esc(TOWNS[best.to].n)}</b> (${best.days} day${best.days>1?'s':''} away, price seen ${best.age?best.age+' days ago':'today'}).</p>`;
  else msg+='<p>You have no news from the neighbouring towns yet. Visit them, or buy news at the inn, and the ledger will fill up.</p>';
  const unseen=roadsFrom(t).map(r=>other(r,t)).filter(x=>!S.seen[x]);if(unseen.length)msg+=`<p class="mut">You have never seen the markets of ${unseen.map(x=>TOWNS[x].n).join(', ')}.</p>`;
  sfx('hint');modal(`<h2>A trader's hunch</h2>${msg}<button class="big" data-x>Thanks</button>`);$('#ov [data-x]').onclick=closeModal}
/* ---------- town ---------- */
function roadRow(r){const to=other(r,S.at),b=blocked(S,r),d=travelDays(S,r),known=rank(S,'college')>=1||(S.visited&&S.visited[to]);
  return`<button class="rd" data-to="${to}" ${b?'disabled':''}><span><b>${esc(TOWNS[to].n)}</b><small>${TERR[r.terr].n} · ${d} day${d>1?'s':''}${known?` · ${r.danger?'☠'.repeat(r.danger):'safe'}`:' · danger unknown'}</small>${b?`<em>${b}</em>`:''}</span><i>➜</i></button>`}
function roadsTab(p){p.innerHTML=`<h3>Roads from ${esc(TOWNS[S.at].n)}</h3><div class="rds">${roadsFrom(S.at).map(roadRow).join('')}</div><p class="mut small">Or tap a town on the map.</p>`;$$('.rd',p).forEach(b=>b.onclick=()=>routeSheet(b.dataset.to))}
function townTab(p){const t=S.at,T=TOWNS[t],sv=T.svc,rep=S.rep[t]||0;
  const h=[];h.push(`<div class="ph"><div><h2>${esc(T.n)}</h2><p class="mut">${esc(T.d)}</p><p class="mut small">Standing here: ${rep>=30?'honoured':rep>=10?'liked':rep<=-20?'distrusted':'a stranger'} (${rep>0?'+':''}${Math.round(rep)})</p></div></div>`);
  h.push(`<section class="sv"><h3>🛣️ Roads</h3><div class="rds">${roadsFrom(t).map(roadRow).join('')}</div></section>`);
  if(S.quests.length)h.push(`<section class="sv"><h3>📜 Your tasks</h3>${questList()}</section>`);
  h.push(`<section class="sv"><h3>🍺 The inn</h3><p class="mut small">A bed, a hot meal and gossip from the road.</p><div class="acts"><button data-a="rest">Rest a day<small>${4+S.guards*2} crowns · heals ${rank(S,'college')>=2?50:25}</small></button>
    <button data-a="news">Buy news<small>5 crowns · prices from another town</small></button><button data-a="hire">Hire a guard<small>15 crowns + ${rank(S,'warden')>=3?3:6}/day</small></button>${rank(S,'warden')>=1?`<button data-a="vet">Hire a Warden veteran<small>40 crowns, much tougher</small></button>`:''}${S.guards?`<button data-a="dismiss">Dismiss a guard<small>You have ${S.guards}</small></button>`:''}</div></section>`);
  if(sv.includes('stable')||sv.includes('wright'))h.push(`<section class="sv"><h3>🐴 ${sv.includes('wright')?'Stables and wainwright':'Stables'}</h3><div class="rides">${RK.filter(k=>k!=='foot').map(k=>{const R=RIDES[k],can=!R.wheels||sv.includes('wright'),own=S.ride===k,net=R.price-rideValue(S);
     return`<button class="ride ${own?'own':''}" data-r="${k}" ${own||!can?'disabled':''}><i>${R.ic}</i><b>${R.n}</b><small>carries ${R.cap} · ${R.spd>1?'fast':R.spd<1?'slow':'steady'} · ${R.up}/day</small><em>${own?'Yours':!can?'Not sold here':`${fmtN(net)} crowns${S.ride!=='foot'?' after trade-in':''}`}</em></button>`}).join('')}</div><p class="mut small">${RIDES[S.ride].d}</p></section>`);
  if(sv.includes('board')){const b=S.board[t];h.push(`<section class="sv"><h3>📌 Notice board</h3>${b&&b.offers.length?b.offers.map(o=>`<div class="qo"><div><b>${esc(o.title)}</b><p>${esc(o.text)}</p><small>${o.pay} crowns · ${GUILDS[o.g].ic} ${GUILDS[o.g].n}${o.due?` · by ${dateStr(o.due)}`:''}</small></div><button data-q="${o.id}">Take it</button></div>`).join(''):'<p class="mut">Nothing new. Notices change every ten days.</p>'}</section>`)}
  const gs=sv.find(x=>x.startsWith('guild:'));if(gs)h.push(guildHall(gs.split(':')[1]));
  if(sv.includes('bank'))h.push(`<section class="sv"><h3>🏦 ${t==='blackfen'?'The moneylender':'The counting house'}</h3>${S.loan?`<p>You owe <b>${fmtN(S.loan.owe)}</b>, due ${dateStr(S.loan.due)}. Ten per cent is added every month. Thirty days past the date, the bailiffs come.</p><div class="acts"><button data-a="repay">Repay what you can</button></div>`:`<p class="mut">Borrow up to ${fmtN(loanMax(S))} crowns, repaid with 10% interest within 60 days.</p><div class="acts">${[200,500,1000,loanMax(S)].filter((v,i,a)=>v<=loanMax(S)&&a.indexOf(v)===i).map(v=>`<button data-l="${v}">Borrow ${fmtN(v)}</button>`).join('')}</div>`}</section>`);
  if(PROP_COST[t])h.push(`<section class="sv"><h3>🏠 Trading post</h3>${S.props[t]?'<p>Your trading post here pays 45 crowns every week.</p>':`<p class="mut">A warehouse and counter that pays 45 crowns a week and counts towards becoming Merchant Prince. Guild members only.</p><div class="acts"><button data-a="prop">Buy for ${fmtN(PROP_COST[t])}</button></div>`}</section>`);
  if(sv.includes('homestead'))h.push(`<section class="sv"><h3>🏡 A farm for sale</h3><p class="mut">Settle down here for ${fmtN(HOMESTEAD)} crowns. This ends your journey.</p><div class="acts"><button data-a="retire">Buy the farm and retire</button></div></section>`);
  p.innerHTML=h.join('');
  $$('.rd',p).forEach(b=>b.onclick=()=>routeSheet(b.dataset.to));
  $$('[data-a]',p).forEach(b=>b.onclick=()=>townAct(b.dataset.a));$$('[data-r]',p).forEach(b=>b.onclick=()=>{const e=buyRide(S,b.dataset.r);if(e){sfx('error');toast(e)}else{sfx('coin');toast(`Your new ${RIDES[S.ride].n.toLowerCase()} is ready.`)}render()});
  $$('[data-q]',p).forEach(b=>b.onclick=()=>{const e=accept(S,b.dataset.q);if(e){sfx('error');toast(e)}else sfx('reveal');render()});
  $$('[data-l]',p).forEach(b=>b.onclick=()=>{borrow(S,+b.dataset.l);sfx('coin');render()});
  $$('[data-fin]',p).forEach(b=>b.onclick=()=>{const e=doFinal(S,b.dataset.fin);if(e){sfx('error');toast(e)}else sfx('fanfare');render()})}
function townAct(a){let e=null;if(a==='rest'){e=rest(S);if(!e){sfx('tick');toast('You sleep well.')}}else if(a==='news'){if(S.coin<5)e='You need 5 crowns.';else{S.coin-=5;const out=[];rumour(S,out);toast(out[0]);sfx('reveal')}}
  else if(a==='hire')e=hire(S,false);else if(a==='vet')e=hire(S,true);else if(a==='dismiss')e=dismiss(S);else if(a==='repay')e=repay(S);else if(a==='prop')e=buyProp(S);else if(a==='retire')e=retire(S);
  if(e){sfx('error');toast(e)}else if(a==='hire'||a==='vet')sfx('coin');render()}
function guildHall(g){const G=GUILDS[g],rk=rank(S,g),pts=S.guild[g],nx=RANK_AT[Math.min(5,rk+1)],F=FINAL[g],st=finalState(S,g);
  return`<section class="sv guild" style="--gc:${G.col}"><h3>${G.ic} ${G.n}</h3><p class="mut small">${G.d}</p><p>You are <b>${G.ranks[rk]}</b>.${rk<4?` <span class="mut">${Math.max(0,Math.ceil(nx-pts))} more standing to the next rank.</span>`:''}</p>
   <div class="bar"><i style="width:${Math.max(0,Math.min(100,pts/RANK_AT[4]*100))}%"></i></div><ul class="perks">${G.perks.map((pk,i)=>pk?`<li class="${rk>=i?'on':''}">${rk>=i?'✔':'🔒'} <b>${G.ranks[i]}:</b> ${pk}</li>`:'').join('')}</ul>
   ${rk>=4||S.flags.charter&&g==='merchant'?`<div class="fin"><b>${F.n}</b><p>${F.d}</p><ul>${(st.claim||st.req).map(([n,ok])=>`<li class="${ok?'ok':''}">${ok?'✔':'○'} ${n}</li>`).join('')}</ul><button class="big" data-fin="${g}">${g==='merchant'&&!S.flags.charter?'Seal the charter':'Claim your place'}</button></div>`:''}
   <p class="mut small">${g==='merchant'?'Standing comes from profitable trade and guild deliveries.':g==='warden'?'Standing comes from beating bandits and claiming bounties.':g==='college'?'Standing comes from exploring ruins, helping travellers, relief runs and herbs sold in Mossbridge.':'Standing comes from sealed parcels and business in Blackfen.'}</p></section>`}
function questList(){return`<div class="ql">${S.quests.map(q=>`<div class="qi"><b>${esc(q.title)}</b><small>${q.k==='bounty'?(q.won?'Beaten: claim it in any town':`Ride the ${TOWNS[ROADMAP[q.road].a].n}–${TOWNS[ROADMAP[q.road].b].n} road`):`To ${TOWNS[q.to].n}`}${q.due?` · by ${dateStr(q.due)} (${q.due-S.day} days)`:''} · ${q.pay} crowns</small></div>`).join('')}</div>`}
/* ---------- ledger and journal ---------- */
function ledgerTab(p){const g=UI.lg,towns=Object.keys(S.seen).sort((a,b)=>S.seen[b].p[g][1]-S.seen[a].p[g][1]);
  p.innerHTML=`<h2>Ledger</h2><p class="mut small">Every price you have seen, and how long ago. Markets change while you are away.</p><div class="gch">${GK.map(k=>`<button data-g="${k}" aria-pressed="${k===g}">${GOODS[k].ic}<span>${GOODS[k].n}</span></button>`).join('')}</div>
   <div class="lt"><div class="lh"><span>Town</span><span>Buy</span><span>Sell</span><span>Seen</span></div>${towns.map(t=>{const k=S.seen[t],a=S.day-k.d;return`<div class="lr ${t===S.at?'here':''}"><span>${esc(TOWNS[t].n)}${TOWNS[t].pro.includes(g)?' <em>makes</em>':TOWNS[t].dem.includes(g)?' <em class="w">wants</em>':''}</span><span>${k.p[g][2]<1&&g!=='prov'?'–':k.p[g][0]}</span><span><b>${k.p[g][1]}</b></span><span class="${a>15?'old':''}">${a?a+'d':'today'}</span></div>`}).join('')}</div>
   <p class="mut small">${TK.length-Object.keys(S.seen).length} towns you have no news from.</p>`;
  $$('.gch button',p).forEach(b=>b.onclick=()=>{UI.lg=b.dataset.g;sfx('tap');ledgerTab(p)})}
function journalTab(p){const w=worth(S);
  p.innerHTML=`<h2>Journal</h2><div class="kv"><span>Fortune</span><b>${cr(w)}</b><span>Days on the road</span><b>${S.stats.days} (${LAST_YEAR*YEAR_LEN-S.day} left)</b><span>Trading profit</span><b>${fmtN(S.stats.profit)}</b><span>Tasks done</span><b>${S.stats.quests}</b><span>Fights won</span><b>${S.stats.won} of ${S.stats.fights}</b>${S.loan?`<span>Debt</span><b class="dn">${fmtN(S.loan.owe)} by ${dateStr(S.loan.due)}</b>`:''}</div>
   <h3>Tasks</h3>${S.quests.length?questList():'<p class="mut">None. Look at the notice boards.</p>'}
   <h3>Guilds</h3><div class="gl">${Object.entries(GUILDS).map(([k,G])=>{const rk=rank(S,k);return`<div class="gi" style="--gc:${G.col}"><span>${G.ic}</span><b>${G.n}</b><small>${G.ranks[rk]} · ${Math.round(S.guild[k])} standing · hall in ${TOWNS[G.town].n}</small><div class="bar"><i style="width:${Math.max(0,Math.min(100,S.guild[k]/RANK_AT[4]*100))}%"></i></div></div>`}).join('')}</div>
   <h3>Diary</h3><div class="diary">${S.log.slice(0,30).map(l=>`<p><small>${dateStr(l.d)}</small>${esc(l.t)}</p>`).join('')}</div>
   <div class="row2"><button class="alt" id="jEnd">Endings</button><button class="alt" id="jHow">How to play</button><button class="alt" id="jMenu">Title screen</button></div>`;
  $('#jEnd').onclick=endingsGallery;$('#jHow').onclick=howTo;$('#jMenu').onclick=()=>{save();titleScreen()}}
/* ---------- the map ---------- */
let MAPC=null,MAPK='',MAPBG=null,RAF=0,CAR=null;
function resize(){MAPK='';drawMapNow()}
function mapGeom(){const c=$('#map'),r=c.parentElement.getBoundingClientRect();let k=Math.min(r.width/MW,r.height/MH);const narrow=r.width<700;
  if(narrow)k=Math.max(k,Math.min(r.height*.66/MH,1.1));const W=MW*k,H=MH*k;let ox=(r.width-W)/2,oy=(r.height-H)/2;
  if(narrow&&W>r.width){const fx=UI.panX!=null?UI.panX:(S?TOWNS[S.at].x:MW/2);ox=Math.max(r.width-W,Math.min(0,r.width/2-fx*k));UI.panX=(r.width/2-ox)/k}
  if(narrow)oy=Math.max(0,Math.min((r.height*.66-H)/2,oy));return{c,W,H,k,ox,oy,rw:r.width,rh:r.height,narrow}}
function drawMapNow(car){const M=mapGeom(),d=Math.min(2,devicePixelRatio||1);if(!M.W)return;const key=M.W+':'+M.H+':'+d+':'+M.rw+':'+M.rh;
  if(MAPK!==key){MAPK=key;MAPBG=paintMap(M.W,M.H,d);M.c.width=M.rw*d;M.c.height=M.rh*d;M.c.style.width=M.rw+'px';M.c.style.height=M.rh+'px'}
  const g=M.c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.fillStyle='#2a1f14';g.fillRect(0,0,M.c.width,M.c.height);g.drawImage(MAPBG,M.ox*d,M.oy*d);
  g.setTransform(d*M.k,0,0,d*M.k,M.ox*d,M.oy*d);drawRoads(g,S,S&&!S.trip?S.at:null);drawTowns(g,S,UI.sel);
  const p=car||CAR||(S?{x:TOWNS[S.at].x,y:TOWNS[S.at].y-30}:null);if(p&&S)drawCaravan(g,p.x,p.y+(car||CAR?0:0),S,performance.now()/1000)}
function mapClick(e){if(!S||UI.travel||UI.dragged)return;const M=mapGeom(),r=M.c.getBoundingClientRect(),x=(e.clientX-r.left-M.ox)/M.k,y=(e.clientY-r.top-M.oy)/M.k;let best=null,bd=40;
  for(const[id,T]of Object.entries(TOWNS)){const dd=Math.hypot(T.x-x,T.y-8-y);if(dd<bd){bd=dd;best=id}}if(!best)return;sfx('tap');UI.sel=best;drawMapNow();
  if(best===S.at){setTab(window.innerWidth>=900?'town':'town');return}routeSheet(best)}
function routeSheet(to){const r=ROADMAP[roadKey(S.at,to)],T=TOWNS[to],k=S.seen[to];UI.sel=to;drawMapNow();
  if(!r){modal(`<h2>${esc(T.n)}</h2><p>${esc(T.d)}</p><p class="mut">No road leads there directly from ${esc(TOWNS[S.at].n)}. Travel through a neighbouring town.</p>${k?`<p class="mut small">Last news of its market: ${S.day-k.d} days ago.</p>`:''}<button class="big" data-x>Close</button>`);$('#ov [data-x]').onclick=()=>{closeModal();UI.sel=null;drawMapNow()};return}
  const d=travelDays(S,r),b=blocked(S,r),mouths=1+S.guards,need=d*mouths,have=S.cargo.prov||0,cost=d*dailyCost(S),known=rank(S,'college')>=1||(S.visited&&S.visited[to]);
  const o=modal(`<h2>To ${esc(T.n)}</h2><p class="mut">${esc(T.d)}</p><div class="kv"><span>Road</span><b>${TERR[r.terr].n}</b><span>Journey</span><b>${d} day${d>1?'s':''} ${RIDES[S.ride].ic}</b><span>Danger</span><b>${known?(r.danger?'☠'.repeat(r.danger):'Quiet road'):'Unknown'}</b>
    <span>Provisions</span><b class="${have<need?'dn':''}">${need} needed, you have ${have}</b><span>Wages and fodder</span><b>${cost} crowns</b>${k?`<span>Last news</span><b>${S.day-k.d?S.day-k.d+' days ago':'today'}</b>`:''}</div>
    ${T.pro.length||T.dem.length?`<p class="small">Makes <b>${T.pro.map(g=>GOODS[g].n.toLowerCase()).join(', ')||'–'}</b> · wants <b>${T.dem.map(g=>GOODS[g].n.toLowerCase()).join(', ')||'–'}</b></p>`:''}
    ${b?`<p class="dn">${b}</p>`:have<need?'<p class="dn">You are short of provisions: you will go hungry on the road.</p>':''}
    <div class="row2"><button class="alt" data-x>Not yet</button><button class="big" id="goBtn" ${b?'disabled':''}>Set off</button></div>`);
  $('#ov [data-x]').onclick=()=>{closeModal();UI.sel=null;drawMapNow()};$('#goBtn').onclick=()=>{closeModal();travel(to)}}
/* ---------- travelling ---------- */
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function anim(r,from,t0,t1,ms){return new Promise(res=>{const st=performance.now();const f=now=>{const k=Math.min(1,(now-st)/ms),p=roadAt(r,t0+(t1-t0)*k,from);CAR={x:p.x,y:p.y-4};drawMapNow(CAR);if(k<1)requestAnimationFrame(f);else res()};requestAnimationFrame(f)})}
async function travel(to){UI.panX=null;const e=startTrip(S,to);if(e){sfx('error');toast(e);return}UI.travel=true;UI.fast=false;document.body.classList.add('travelling');if(window.innerWidth<900){UI.mtab='map';renderTop()}
  const r=ROADMAP[S.trip.r],from=S.trip.from;sfx('tap');$('#hurry').hidden=false;$('#hurry').onclick=()=>{UI.fast=true;sfx('click')};
  let res=null;
  while(true){const T=S.trip;if(!T)break;const t0=T.i/T.n,t1=Math.min(1,(T.i+1)/T.n);await anim(r,from,t0,t1,UI.fast?140:780);res=tripDay(S);renderTop();
    if(res==='end'||res==='woke')break;if(res==='arrive')break;if(res&&res.k){UI.fast=false;const r2=await encounterUI(res);if(r2&&(r2.dead==='end'||r2.dead==='woke')){res=r2.dead;break}}
    if(!S.trip)break}
  $('#hurry').hidden=true;CAR=null;UI.travel=false;document.body.classList.remove('travelling');
  if(res==='end'||S.ending){save();return render()}
  if(res==='woke'){sfx('lose');UI.sel=null;render();return}
  const lines=arrive(S);UI.sel=null;UI.panX=null;sfx('place');const T=TOWNS[S.at];
  const quick=!lines.length;if(quick){toast(`You arrive in ${T.n}.`)}else{modal(`<h2>${esc(T.n)}</h2><p class="mut">${dateStr(S.day)}</p><div class="res">${lines.map(l=>`<p>${esc(l)}</p>`).join('')}</div><button class="big" data-x>To the market</button>`);$('#ov [data-x]').onclick=()=>{closeModal();setTab('market')};sfx('coin')}
  UI.tab='market';if(window.innerWidth<900)UI.mtab='market';render()}
function encounterUI(e){return new Promise(res=>{sfx(e.k==='bandits'||e.k==='wolves'?'buzzer':'reveal');
  const o=modal(`<div class="scn"><img src="${scene(e.k)}" alt=""><h2>${esc(e.title)}</h2></div><p>${esc(e.text)}</p><div class="opts">${e.opts.map(x=>`<button data-o="${x.id}"><b>${esc(x.label)}</b>${x.note?`<small>${esc(x.note)}</small>`:''}</button>`).join('')}</div>`,'enc');
  $$('[data-o]',o).forEach(b=>b.onclick=()=>{const r=resolve(S,e,b.dataset.o);renderTop();const good=/win|pass|blesses|treasure|crowns behind|herbs|Mended|melt|slip/i.test(r.lines.join(' '));sfx(r.dead?'lose':good?'good':'tick');
    const o2=modal(`<div class="scn"><img src="${scene(e.k)}" alt=""><h2>${esc(e.title)}</h2></div><div class="res">${r.lines.map(l=>`<p>${esc(l)}</p>`).join('')}</div><button class="big" data-x>${r.dead==='end'?'…':r.dead==='woke'?'Wake up':'Carry on'}</button>`,'enc');
    $('#ov [data-x]').onclick=()=>{closeModal();res(r)}})})}
/* ---------- the end ---------- */
function endingScreen(){const E=ENDINGS[S.ending.k],k=S.ending.k,first=!META.endings[k];META.endings[k]=1;META.best=Math.max(META.best||0,S.ending.worth);if(ACH.some(a=>a[0]===k))ach(k);
  if(first&&window.EGS&&EGS.earn&&!['lost','debt'].includes(k))try{EGS.earn(25,'Wayfarer')}catch(e){}save();
  $('#game').hidden=true;$('#title').hidden=false;$('#title').innerHTML=`<div class="tbg dim"><canvas id="tmap"></canvas></div><div class="tin"><div class="tcard end"><div class="eic">${E.ic}</div><p class="kick">${dateStr(S.ending.day)}</p><h1>${E.n}</h1><p class="lede">${E.d}</p>
   <div class="kv"><span>Fortune</span><b>${cr(S.ending.worth)}</b><span>Days travelled</span><b>${S.stats.days}</b><span>Tasks completed</span><b>${S.stats.quests}</b><span>Score</span><b>${fmtN(score(S))}</b></div>
   <p class="mut">${Object.keys(META.endings).length} of ${Object.keys(ENDINGS).length} endings found.</p><button class="big" id="eNew">A new journey</button><button class="alt" id="eGal">All endings</button></div></div>`;
  sfx(['lost','debt'].includes(k)?'lose':'fanfare');$('#eNew').onclick=()=>{localStorage.removeItem(SAVEK);S=null;titleScreen()};$('#eGal').onclick=endingsGallery;
  requestAnimationFrame(()=>{const c=$('#tmap');if(!c)return;const r=c.parentElement.getBoundingClientRect(),W=Math.max(r.width,r.height*MW/MH),H=W*MH/MW,d=Math.min(2,devicePixelRatio||1);c.style.width=W+'px';c.style.height=H+'px';const m=paintMap(W,H,d);c.width=m.width;c.height=m.height;c.getContext('2d').drawImage(m,0,0)})}
/* ---------- boot ---------- */
function boot(){loadAll();
  $('#map').addEventListener('click',mapClick);
  {const c=$('#map');let st=null;c.addEventListener('pointerdown',e=>{st={x:e.clientX,p:UI.panX};UI.dragged=false});
   c.addEventListener('pointermove',e=>{if(!st)return;const dx=e.clientX-st.x;if(Math.abs(dx)>6)UI.dragged=true;if(UI.dragged){const M=mapGeom();UI.panX=st.p-dx/M.k;drawMapNow()}});
   addEventListener('pointerup',()=>{st=null;setTimeout(()=>UI.dragged=false,30)})}addEventListener('resize',()=>{if(S&&!$('#game').hidden){resize();renderPanel()}});
  $$('#mtabs button').forEach(b=>b.onclick=()=>{if(UI.travel)return;sfx('tab');setTab(b.dataset.t)});$$('#ptabs button').forEach(b=>b.onclick=()=>{if(UI.travel)return;sfx('tab');UI.tab=b.dataset.t;render()});
  $('#menuB').onclick=()=>{if(UI.travel)return;save();titleScreen()};
  document.fonts.ready.then(()=>titleScreen());setInterval(()=>{if(S&&!UI.travel&&!$('#game').hidden)drawMapNow()},1000)}
