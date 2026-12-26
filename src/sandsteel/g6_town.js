/* ===================== SAND & STEEL: walking the town ===================== */
const WD={town:null,key:'',place:null,pk:'',inBg:null,folk:[],walk:null,talkT:0,sel:null,me:{x:.53,tx:.53,p:0,face:1}};
const dprW=()=>Math.min(2,devicePixelRatio||1);
const todName=()=>TOD[SV.tod||0].n;
const _sf0=startFight;startFight=function(foe,mode){hideWorld();return _sf0(foe,mode)};
function hideWorld(){$('#world').hidden=true;$('#place').hidden=true;document.body.classList.remove('inworld')}
const _show0=show;show=function(v,arg){if(v==='ludus'||v==='town')return townShow();if(v==='shop')return enterPlace(arg||'smith');if(v==='arena')return enterPlace('arena');if(v==='records')return SV&&SV.g?enterPlace('hall'):(hideWorld(),_show0('records'));hideWorld();_show0(v)};
/* ---------- the square ---------- */
function townShow(){UI.view='town';$('#app').hidden=true;$('#fight').hidden=true;$('#place').hidden=true;$('#world').hidden=false;document.body.classList.add('inworld');townBuild();townBar();save();
  if(!WD.folk.length)for(let i=0;i<6;i++)WD.folk.push({L:FOLK_L[i%FOLK_L.length],x:Math.random(),y:.77+Math.random()*.1,v:(Math.random()<.5?-1:1)*(.012+Math.random()*.014),p:Math.random()});
  if(!WD.raf)WD.raf=requestAnimationFrame(wLoop)}
function townBuild(){const sc=$('#wscroll'),H=Math.round(sc.clientHeight),d=dprW(),tod=SV.tod||0,k=[H,d,tod].join(':');if(!H)return;
  if(WD.key!==k){WD.key=k;WD.town=paintTown(H,d,tod);const T=WD.town,wide=$('#wwide');wide.style.width=T.W+'px';wide.style.height=H+'px';const c=$('#wc');c.width=T.W*d;c.height=H*d;c.style.width=T.W+'px';c.style.height=H+'px';
    $('#whot').innerHTML=T.hot.map(h=>{const P=PLACES.find(p=>p.id===h.id);return`<button class="hot" data-go="${h.id}" style="left:${h.x}px;top:${h.y}px;width:${h.w}px;height:${h.h}px" aria-label="${esc(P.n)}: ${esc(P.sub)}"><span class="plate">${esc(P.n)}</span></button>`}).join('');
    $$('#whot [data-go]').forEach(b=>b.onclick=()=>goTo(b.dataset.go));
    requestAnimationFrame(()=>{const w=sc.clientWidth;if(T.W>w&&!WD.scrolled){sc.scrollLeft=T.W*WD.me.x-w/2;WD.scrolled=1}})}}
function townBar(){const g=SV.g,need=xpNeed(g.lv);$('#wbar').innerHTML=`<div class="me"><b>${esc(g.name)}</b><span>Level ${g.lv} · ${todName()}</span><div class="xpb" title="Experience"><i style="width:${Math.min(100,g.xp/need*100)}%"></i></div></div>
  <div class="coin">${gold(g.gold)}${g.pts?`<button class="pts" data-go="ludus">${g.pts} point${g.pts>1?'s':''} to spend</button>`:''}${SV.T?`<button class="pts tt" data-go="arena">Bout ${SV.T.bout+1}: ${esc(ARENAS[SV.T.ai].n)}</button>`:''}</div>
  <nav class="meds" aria-label="Places">${PLACES.filter(p=>!p.statue).map(p=>`<button class="med ${p.id==='ludus'&&(g.pts||drillReady())?'new':''}" data-go="${p.id}" title="${esc(p.n)}"><i>${p.icon}</i><small>${esc(p.n.replace('The Bent Nail','Tavern').replace('Training Yard','Training'))}</small></button>`).join('')}<button class="med" id="wMenu" title="Menu"><i>☰</i><small>Menu</small></button></nav>`;
  $$('#wbar [data-go]').forEach(b=>b.onclick=()=>goTo(b.dataset.go));$('#wMenu').onclick=()=>{sfx('tap');modal(`<h2>Sand &amp; Steel</h2><p class="mut">${esc(g.name)} · level ${g.lv} · ${g.wins} wins</p><div class="acts2"><button class="alt" id="mH">How to fight</button><button class="alt" id="mT">Title screen</button><button class="big" data-x>Back to town</button></div>`);
    $('#mH').onclick=howTo;$('#mT').onclick=()=>{closeModal();show('title')};$('#ov [data-x]').onclick=closeModal}}
function goTo(id){if(WD.walk)return;sfx('tap');const P=PLACES.find(p=>p.id===id),tx=P.x+P.w/2;WD.me.tx=Math.max(.04,Math.min(.97,tx));WD.walk=id;
  const sc=$('#wscroll'),W=WD.town?WD.town.W:1;const vx=WD.me.tx*W;if(vx<sc.scrollLeft+40||vx>sc.scrollLeft+sc.clientWidth-40)sc.scrollTo({left:vx-sc.clientWidth/2,behavior:'smooth'})}
function wLoop(now){WD.raf=requestAnimationFrame(wLoop);const dt=Math.min(.05,(now-(WD.last||now))/1000);WD.last=now;const t=now/1000;
  if(!$('#world').hidden&&WD.town){townBuild();const T=WD.town,d=dprW(),g=$('#wc').getContext('2d'),H=T.H,W=T.W;g.setTransform(1,0,0,1,0,0);g.drawImage(T.c,0,0);g.setTransform(d,0,0,d,0,0);for(const[x,y]of T.smoke)for(let i=0;i<6;i++){const k=(t*.16+i/6)%1;g.fillStyle=`rgba(236,232,226,${.34*(1-k)})`;g.beginPath();g.arc(x+Math.sin(t*.6+i)*5+k*H*.05,y-k*H*.13,H*(.008+k*.026),0,TAU);g.fill()}
    const lit=TOD[SV.tod||0].lit;if(lit){g.globalCompositeOperation='lighter';for(const[x,y]of T.torches.concat(T.lamps)){const r=H*.06*(1+Math.sin(t*9+x)*.08),gl=g.createRadialGradient(x,y,0,x,y,r);gl.addColorStop(0,`rgba(255,190,90,${.55*lit})`);gl.addColorStop(1,'rgba(255,140,40,0)');g.fillStyle=gl;g.fillRect(x-r,y-r,r*2,r*2)}g.globalCompositeOperation='source-over'}
    for(const[x,y]of T.torches){const f=Math.sin(t*11+x)*1.5;g.fillStyle='#ff9a2a';g.beginPath();g.moveTo(x-4,y+4);g.quadraticCurveTo(x+f,y-12,x+4,y+4);g.fill();g.fillStyle='#ffe08a';g.beginPath();g.moveTo(x-2,y+4);g.quadraticCurveTo(x+f*.5,y-6,x+2,y+4);g.fill()}
    // townsfolk
    const fs=H/235;const folk=WD.folk.slice(0,SV.tod===3?2:6).sort((a,b)=>a.y-b.y);for(const f of folk){g.fillStyle='rgba(40,25,10,.28)';g.beginPath();g.ellipse(f.x*W,f.y*H+1,H*.035,H*.007,0,0,TAU);g.fill();f.x+=f.v*dt*.6;f.p+=dt*1.3;if(f.x>1.03)f.x=-.03;if(f.x<-.03)f.x=1.03;g.save();g.translate(f.x*W,f.y*H);g.scale((f.v<0?-1:1)*fs*(f.y/.82),fs*(f.y/.82));folkPerson(g,f.L,f.p,true);g.restore()}
    // you
    const me=WD.me,s=H/165;if(Math.abs(me.tx-me.x)>.002){const st=Math.sign(me.tx-me.x)*dt*.16;me.face=Math.sign(st);if(Math.abs(me.tx-me.x)<=Math.abs(st)){me.x=me.tx}else me.x+=st;me.p+=dt*1.6;me.walking=1}else{me.walking=0;if(WD.walk){const id=WD.walk;WD.walk=null;enterPlace(id)}}
    g.fillStyle='rgba(40,25,10,.3)';g.beginPath();g.ellipse(me.x*W,H*.935,H*.05,H*.01,0,0,TAU);g.fill();g.save();g.translate(me.x*W,H*.93);g.scale(me.face*s,s);drawGlad(g,SV.g,0,{mode:me.walking?'walk':'idle',p:me.p,idle:t,town:1});g.restore()}
  if(!$('#place').hidden&&WD.place){const c=$('#pc'),r=c.getBoundingClientRect(),d=dprW(),k=[r.width,r.height,d,WD.place,SV.tod].join(':');if(!r.width)return;
    if(WD.pk!==k){WD.pk=k;c.width=r.width*d;c.height=r.height*d;WD.inBg=paintInterior(WD.place,r.width,r.height,d,SV.tod||0)}
    const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.drawImage(WD.inBg,0,0);g.setTransform(d,0,0,d,0,0);
    if(WD.place==='hall'||WD.place==='ludus'||WD.place==='arena'){/* outdoor scenes */}
    WD.talkT=Math.max(0,WD.talkT-dt);if(WD.place!=='hall')drawKeeper(g,WD.place,r.width,r.height,t,WD.talkT>0);
    if(WD.place==='ludus'||WD.place==='hall'){const mob=r.width<760,s=mob?r.height*.0095:r.height/70,x=r.width*(mob?.78:.4);g.save();g.translate(x,mob?r.height*.53:r.height*.97);g.scale(-s,s);drawGlad(g,SV.g,0,drillPose(t));g.restore()}}
  for(const p of PORT)if(!p.cv.isConnected)PORT.splice(PORT.indexOf(p),1)}
/* a drill plays each move once, then you stand ready */
function drillPose(t){const T=WD.tr,k=T&&T.mode!=='idle'?(performance.now()-T.t0)/560:1;if(WD.place==='ludus'&&k<1)return{mode:T.mode,t:k,p:k*2,anim:WEAP[SV.g.gear.weapon.w].anim,idle:t,run:1};return{mode:WD.place==='hall'?'win':'idle',idle:t,t:(t*.5)%1}}
/* ---------- inside a building ---------- */
function say(t,long){$('#pbub').innerHTML=t;WD.talkT=long?2.2:1.4}
function enterPlace(id){UI.view='place';WD.place=id;WD.pk='';WD.sel=null;$('#world').hidden=true;$('#app').hidden=true;$('#fight').hidden=true;$('#place').hidden=false;document.body.classList.add('inworld');
  const P=PLACES.find(p=>p.id===id),K=KEEPERS[id];$('#pname').innerHTML=`<b>${esc(P.n)}</b>${K?`<span>${esc(K.n)}</span>`:''}`;$('#pgold').innerHTML=gold(SV.g.gold);
  $('#pback').onclick=()=>{sfx('tap');WD.me.x=WD.me.tx=Math.max(.04,Math.min(.97,P.x+P.w/2));townShow()};
  say(K?pickOne(K.hi):'The names of the champions are carved in the stone.');({smith:smithP,armoury:armouryP,apoth:apothP,temple:templeP,tavern:tavernP,ludus:ludusP,arena:arenaP,hall:hallP})[id]();
  $('#place').classList.toggle('nokeep',id==='hall');if(!WD.raf)WD.raf=requestAnimationFrame(wLoop);save()}
const pickOne=a=>a[Math.floor(Math.random()*a.length)];
function refreshGold(){$('#pgold').innerHTML=gold(SV.g.gold)}
function panel(h){$('#ppan').innerHTML=h;$('#ppan').scrollTop=0}
function tabs(list,cur,fn){return`<nav class="ptabs">${list.map(([k,n])=>`<button data-tab="${k}" aria-current="${k===cur?'page':'false'}">${n}</button>`).join('')}</nav>`}
function bindTabs(fn){$$('#ppan [data-tab]').forEach(b=>b.onclick=()=>{sfx('tab');fn(b.dataset.tab)})}
function buyBubble(text,price,can,onBuy,why){say(`${text}<div class="bbuy">${can?`<button class="big" id="bBuy">Buy · ${gold(price)}</button>`:`<span class="no">${why||''}</span>`}</div>`,true);if(can)$('#bBuy').onclick=onBuy}
function pay(p,K){const g=SV.g;if(g.gold<p){sfx('error');say(K.poor||'You cannot afford that.');return false}g.gold-=p;sfx('coin');refreshGold();save();return true}
/* the weaponsmith */
function smithP(tab){const g=SV.g,K=KEEPERS.smith;tab=tab||UI.wtab||g.gear.weapon.w;UI.wtab=tab;const cur=g.gear.weapon;
  const tiers=TIERS.map((T,t)=>t).filter(t=>t<=Math.max(1,(cur.w===tab?cur.t:0)+2));
  panel(`${tabs(Object.keys(WEAP).map(w=>[w,WEAP[w].n]),tab)}<p class="pnote">${esc(WEAP[tab].note)}</p><div class="cards">${tiers.map(t=>{const own=cur.w===tab&&cur.t===t,req=wReq(tab,t);return`<button class="card ${own?'own':''} ${g.st.str<req?'locked':''}" data-t="${t}"><canvas class="ia"></canvas><b>${TIERS[t].n} ${esc(WEAP[tab].n)}</b><small>${wDmg(tab,t).join('–')} damage</small><em>${own?'Yours':g.st.str<req?`Strength ${req}`:gold(netW(tab,t))}</em></button>`}).join('')}</div><p class="pnote">Your old weapon is traded in for 30% of what it cost.</p>`);
  bindTabs(smithP);$$('#ppan .card').forEach(b=>{itemArt(b.querySelector('canvas'),'weapon',tab,+b.dataset.t);b.onclick=()=>{sfx('tap');$$('#ppan .card').forEach(x=>x.classList.toggle('sel',x===b));const t=+b.dataset.t,req=wReq(tab,t),own=cur.w===tab&&cur.t===t,W=WEAP[tab];
    const txt=`<b>${TIERS[t].n} ${esc(W.n)}</b><br>${wDmg(tab,t).join(' to ')} damage.${W.acc?` ${W.acc>0?'Easier':'Harder'} to land.`:''}${W.stun?' Can stun.':''}${W.reach>1.2?' Long reach.':''}<br>${own?'You already carry it.':`Your price, ${gold(netW(tab,t))}.`}`;
    if(own)return say(txt);if(g.st.str<req)return buyBubble(txt,0,false,null,K.weak+` (needs strength ${req})`);
    buyBubble(txt,netW(tab,t),true,()=>{if(pay(netW(tab,t),K)){g.gear.weapon={w:tab,t};say(K.buy);smithP(tab)}})}})}
const netW=(w,t)=>Math.max(0,shopPrice(SV.g,itemPrice('weapon',t))-Math.round(itemPrice('weapon',SV.g.gear.weapon.t)*.3));
/* the armoury */
function armouryP(tab){const g=SV.g,K=KEEPERS.armoury;tab=tab||UI.atab||'helm';UI.atab=tab;
  if(tab==='shield'){panel(`${tabs([...AK.map(k=>[k,ARMOUR[k].n]),['shield','Shields']],tab)}<p class="pnote">A shield blocks blows but makes every attack cost more stamina.</p><div class="cards">${Object.entries(SHIELDS).map(([k,S])=>`<button class="card ${g.gear.shield===k?'own':''}" data-sh="${k}"><canvas class="ia"></canvas><b>${esc(S.n)}</b><small>${S.block?`Blocks about ${Math.round((S.block+g.st.def*.005)*100)}%`:'Both hands free'}</small><em>${g.gear.shield===k?'Yours':S.price?gold(shopPrice(g,S.price)):'Free'}</em></button>`).join('')}</div>`);
    bindTabs(armouryP);$$('#ppan .card').forEach(b=>{itemArt(b.querySelector('canvas'),'shield',b.dataset.sh);b.onclick=()=>{sfx('tap');$$('#ppan .card').forEach(x=>x.classList.toggle('sel',x===b));const k=b.dataset.sh,S=SHIELDS[k],p=shopPrice(g,S.price);
      const txt=`<b>${esc(S.n)}</b><br>${S.block?`Blocks about ${Math.round((S.block+g.st.def*.005)*100)}% of blows.${S.st?` Attacks cost ${S.st*2} more stamina.`:''}`:'Fight with nothing on your arm.'}${g.gear.weapon.w==='spear'&&k!=='none'?' Awkward with a spear.':''}`;
      if(g.gear.shield===k)return say(txt+'<br>You have it already.');buyBubble(txt,p,true,()=>{if(pay(p,K)){g.gear.shield=k;say(K.buy);armouryP('shield')}})}});return}
  const t0=g.gear[tab],opts=[t0+1,t0+2].filter(t=>t>=0&&t<=5);
  panel(`${tabs([...AK.map(k=>[k,ARMOUR[k].n]),['shield','Shields']],tab)}<p class="pnote">You wear: ${t0>=0?`${TIERS[t0].n} (armour ${aVal(tab,t0)})`:'nothing'}.</p><div class="cards">${opts.map(t=>`<button class="card" data-t="${t}"><canvas class="ia tall"></canvas><b>${TIERS[t].n} ${esc(ARMOUR[tab].n.toLowerCase())}</b><small>Armour ${aVal(tab,t)}</small><em>${gold(shopPrice(g,itemPrice(tab,t)))}</em></button>`).join('')||'<p class="pnote">You wear the finest there is.</p>'}</div>`);
  bindTabs(armouryP);$$('#ppan .card').forEach(b=>{const t=+b.dataset.t;itemArt(b.querySelector('canvas'),'armour',g,{slot:tab,t});b.onclick=()=>{sfx('tap');$$('#ppan .card').forEach(x=>x.classList.toggle('sel',x===b));const p=shopPrice(g,itemPrice(tab,t));
    buyBubble(`<b>${TIERS[t].n} ${esc(ARMOUR[tab].n.toLowerCase())}</b><br>Armour ${aVal(tab,t)}${t0>=0?`, up from ${aVal(tab,t0)}`:''}.<br>Your price, ${gold(p)}.`,p,true,()=>{if(pay(p,K)){g.gear[tab]=t;if(AK.every(x=>g.gear[x]>=4))ach('gilded');say(K.buy);armouryP(tab)}})}})}
/* the apothecary */
function apothP(){const g=SV.g,K=KEEPERS.apoth;panel(`<p class="pnote">You may drink one of each in a fight. You can carry three of each.</p><div class="cards">${Object.entries(POTIONS).map(([k,P])=>`<button class="card" data-po="${k}"><canvas class="ia"></canvas><b>${esc(P.n)}</b><small>You have ${g.pot[k]}</small><em>${g.pot[k]>=3?'Full':gold(shopPrice(g,P.price))}</em></button>`).join('')}</div>`);
  $$('#ppan .card').forEach(b=>{const k=b.dataset.po,P=POTIONS[k];itemArt(b.querySelector('canvas'),'potion',k);b.onclick=()=>{sfx('tap');const p=shopPrice(g,P.price);if(g.pot[k]>=3)return say('Three is plenty. Any more and you will rattle.');
    buyBubble(`<b>${esc(P.n)}</b><br>${esc(P.d)}<br>Your price, ${gold(p)}.`,p,true,()=>{if(pay(p,K)){g.pot[k]++;say(K.buy);apothP()}})}})}
/* the temple */
function templeP(){const g=SV.g,K=KEEPERS.temple,bless=10+g.lv*8,mend=SV.T&&SV.T.hp<1?Math.round((1-SV.T.hp)*(20+g.lv*10)):0;
  panel(`<div class="svc"><button class="card wide" id="tB" ${SV.bless?'disabled':''}><i>🕯️</i><b>Blessing of the Lantern Mother</b><small>${SV.bless?'You are blessed for your next bout.':'The crowd starts your next bout already on your side.'}</small><em>${SV.bless?'Blessed':gold(bless)}</em></button>
   <button class="card wide" id="tM" ${mend?'':'disabled'}><i>🩹</i><b>Tend your wounds</b><small>${SV.T?mend?`You are at ${Math.round(SV.T.hp*100)}% health for your next bout.`:'You are unhurt.':'Only needed during a tournament.'}</small><em>${mend?gold(mend):'·'}</em></button>
   <button class="card wide" id="tP"><i>🙏</i><b>Pray</b><small>Ask for guidance before your next fight.</small><em>Free</em></button></div>`);
  $('#tB').onclick=()=>{if(pay(bless,K)){SV.bless=1;ach('blessed');say('Go with her light. The crowd will love you.');templeP()}};
  $('#tM').onclick=()=>{if(pay(mend,K)){SV.T.hp=1;say('There. Mended, for now.');templeP()}};
  $('#tP').onclick=()=>{sfx('reveal');say(pickOne(['A long weapon keeps death at arm\'s length. Spears reach furthest.','When your stamina runs low, rest. A tired arm swings wide.','Taunt a slow opponent. Drain their stamina, then strike.','Power blows knock your foe back. Use that space.','The crowd\'s fury makes your next blow certain. Save it for when it counts.','Charisma makes the merchants kinder, and your taunts sharper.']),true)}}
/* the tavern */
function tavernP(){const g=SV.g,K=KEEPERS.tavern,nx=ARENAS.find(a=>!SV.best[a.id])||ARENAS[5];
  panel(`<div class="svc"><button class="card wide" id="vR"><i>🛏️</i><b>Rent a bed</b><small>Sleep until morning. It is ${todName().toLowerCase()} now.</small><em>${gold(5)}</em></button>
   <button class="card wide" id="vC"><i>👑</i><b>Ask about the champions</b><small>What does anyone know about ${esc(nx.boss.n)}?</small><em>Free</em></button>
   <button class="card wide" id="vG"><i>💬</i><b>Listen to the gossip</b><small>Somebody always has a story.</small><em>Free</em></button></div>`);
  $('#vR').onclick=()=>{if(pay(5,K)){SV.tod=0;sfx('reveal');say('Sleep well, champion. The sun is up.');tavernP()}};
  $('#vC').onclick=()=>{sfx('tap');const w=WEAP[nx.boss.w];say(`${esc(nx.boss.n)} rules ${esc(nx.n)}. Level ${nx.boss.lv}, fights with ${w.n.toLowerCase()==='twin daggers'?'twin daggers':'a '+w.n.toLowerCase()}${nx.boss.s&&nx.boss.s!=='none'?' and a big shield':''}. ${nx.boss.w==='spear'?'Get inside that reach.':nx.boss.w==='mace'?'Those blows can stun you. Keep your health high.':nx.boss.w==='axe'?'Slow, but every chop hurts. Wear them down.':'Quick on the feet. Keep your stamina up.'}`,true)};
  $('#vG').onclick=()=>{sfx('tap');say(pickOne(['They say the Emperor\'s champion has never been touched.','Mother Quill\'s tonic tastes of feet, but it works.','Brann can make you something gilded, if your arms can lift it.','A girl from the Harbour Ring once won with a broken arm. The crowd still sings about it.','Dame Odela fought in the Imperial Games, before her knee went.','Do not drink the green ale.']),true)}}
/* the training yard: spend level-up points, and one drill after every bout. A drill is five taps on a sweeping bar;
   it fills that stat's own bar (SV.tr, 0-1), and a full bar is worth a point in it. */
const DRILL={str:['Chop the post','atk'],atk:['Hit the marks','atk'],def:['Raise your guard','block'],vit:['Take the blows','hit'],end:['Run the yard','walk'],agi:['Dodge the sandbag','walk'],cha:['Play to the crowd','taunt']},DR_N=5;
const drillReady=()=>SV.trF!==(SV.fights||0);
function ludusP(){const g=SV.g,need=xpNeed(g.lv),rd=drillReady(),tr=SV.tr||(SV.tr={});WD.tr=null;
  panel(`${g.pts?`<p class="lvl"><b>${g.pts} point${g.pts>1?'s':''} to spend</b>Tap + on anything you want to raise.</p>`:''}
   <div class="drl ${rd?'':'off'}"><b>${rd?'Time for a drill':'Drill done'}</b><small>${rd?'Pick one thing to train. Fill its bar and it goes up by one.':'Fight a bout, then come back for another.'}</small></div>
   <div class="stl">${STATS.map(([k,n,d])=>{const mx=g.st[k]>=40;return`<div class="stt ${rd?'t':''} ${g.pts?'p':''}"><span><b>${n}</b><small>${d}</small><span class="pr" role="img" aria-label="${Math.round((tr[k]||0)*100)}% trained"><u style="width:${(tr[k]||0)*100}%"></u></span></span><output>${g.st[k]}</output>${g.pts?`<button data-p="${k}" ${mx?'disabled':''} aria-label="Raise ${n}">+</button>`:''}${rd?`<button class="tr" data-tr="${k}" ${mx?'disabled':''} aria-label="Train ${n}">Train</button>`:''}</div>`}).join('')}</div>
   <div class="stat0" style="margin-top:12px"><b>${esc(g.name)}</b><span>Level ${g.lv} · ${g.wins} wins · ${g.losses} losses</span><div class="xpb"><i style="width:${Math.min(100,g.xp/need*100)}%"></i></div><small>${nf(g.xp)} / ${nf(need)} experience to the next level</small></div>
   <div class="kv"><span>Health</span><b>${maxHP(g)}</b><span>Stamina</span><b>${maxST(g)}</b><span>Armour</span><b>${armourOf(g)}</b><span>Weapon</span><b>${TIERS[g.gear.weapon.t].n} ${WEAP[g.gear.weapon.w].n}</b></div>`);
  $$('#ppan [data-p]').forEach(b=>b.onclick=()=>{g.st[b.dataset.p]++;g.pts--;sfx('good');say(pickOne(['Good. Feel that?','Yes! Again!','Stronger already.','That will tell in the arena.']));const y=$('#ppan').scrollTop;ludusP();$('#ppan').scrollTop=y;save()});
  $$('#ppan [data-tr]').forEach(b=>b.onclick=()=>{sfx('tap');drill(b.dataset.tr)})}
function drill(k){const g=SV.g,ttl=DRILL[k][0],nm=STATS.find(x=>x[0]===k)[1],E={easy:1.35,normal:1,hard:.78}[g.diff]||1,res=[];let zone,z0,t0=performance.now(),wait=0,done=false;
  SV.trF=SV.fights||0;save();
  const next=()=>{zone=(.25-res.length*.022)*E;z0=.08+Math.random()*(.84-zone);t0=performance.now();const G=$('#dz'),Y=$('#dg');if(!G)return;G.style.cssText=`left:${z0*100}%;width:${zone*100}%`;Y.style.cssText=`left:${(z0+zone*.36)*100}%;width:${zone*28}%`};
  panel(`<div class="drl"><b>${ttl}</b><small>Tap when the white line is in the green. Gold in the middle counts double.</small></div><div class="dpips">${'<u></u>'.repeat(DR_N)}</div><div class="dbar" id="dbar"><i id="dz"></i><i class="g" id="dg"></i><s id="dm"></s></div><button class="big dgo" id="dGo">Now!</button>`);
  say(pickOne(['Eyes on the mark.','Breathe. Wait for it.','Five good ones. Begin!']));WD.tr={mode:'idle',t0:0};next();
  const pos=()=>{const per=(1.5-res.length*.09)*(g.diff==='hard'?.88:1),u=((performance.now()-t0)/1000/per)%2;return u<1?u:2-u};
  const tick=()=>{const m=$('#dm');if(!m||done)return;if(!wait)m.style.left=pos()*100+'%';requestAnimationFrame(tick)};tick();
  const hit=()=>{if(wait||done||!$('#dm'))return;const x=pos(),q=x>=z0+zone*.36&&x<=z0+zone*.64?2:x>=z0&&x<=z0+zone?1:0;res.push(q);$$('.dpips u')[res.length-1].className=['m','h','g'][q];
    WD.tr={mode:q?DRILL[k][1]:'dazed',t0:performance.now()};sfx(q===2?'fanfare':q?'good':'error');say(q===2?pickOne(['Perfect!','Yes! Like that!','Beautiful.']):q?pickOne(['Good.','Solid.','Again.']):pickOne(['Too hasty.','Missed. Again!','Watch the line.']));wait=1;
    setTimeout(()=>{wait=0;if(!$('#dm'))return;if(res.length>=DR_N)end();else next()},620)};
  const key=e=>{if(!$('#dGo'))return removeEventListener('keydown',key);if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();hit()}};addEventListener('keydown',key);
  $('#dGo').onpointerdown=e=>{e.preventDefault();hit()};$('#dbar').onpointerdown=e=>{e.preventDefault();hit()};
  function end(){done=true;const sc=res.reduce((a,b)=>a+b,0);let now=(SV.tr[k]||0)+.1+sc*.05,up=0;if(now>=1){up=1;g.st[k]=Math.min(40,g.st[k]+1);now-=1}SV.tr[k]=now;save();sfx(up?'fanfare':'good');ludusP();
    say(up?`<b>${nm} goes up to ${g.st[k]}!</b> That is real work.`:`${sc>7?'Superb.':sc>4?'Good session.':'We will call that a warm-up.'} ${nm} is ${Math.round(now*100)}% of the way to its next point.`,true)}}
/* the arena */
function arenaP(){const g=SV.g;
  panel(`${SV.T?`<button class="card wide hot2" id="aT"><i>⚔️</i><b>${esc(ARENAS[SV.T.ai].n)}</b><small>Bout ${SV.T.bout+1} of ${SV.T.foes.length}. Your health ${Math.round(SV.T.hp*100)}%</small><em>Fight</em></button>`:''}
   <button class="card wide" id="aE" ${SV.T?'disabled':''}><i>🗡️</i><b>Exhibition bout</b><small>A single fight for gold and experience</small><em>Choose</em></button>
   <h3 class="ph">Tournaments</h3><div class="ars">${ARENAS.map((A,i)=>{const lock=g.lv<A.lv-1&&!SV.best[A.id],won=SV.best[A.id];return`<button class="ar pal-${A.pal} ${lock?'lock':''}" data-a="${i}" ${lock||SV.T?'disabled':''}><b>${won?'🏆 ':''}${esc(A.n)}</b><small>${lock?`Level ${A.lv-1} needed`:`Entry ${A.fee} · prize up to ${A.prize} · champion ${esc(A.boss.n)}`}</small></button>`}).join('')}</div>`);
  if(SV.T)$('#aT').onclick=()=>{sfx('tap');boutIntro()};$('#aE').onclick=()=>{sfx('tap');exhibition()};
  $$('#ppan [data-a]').forEach(b=>b.onclick=()=>{const i=+b.dataset.a,A=ARENAS[i];sfx('tap');say(`<b>${esc(A.n)}</b><br>${esc(A.d)}<br>Entry ${gold(A.fee)}. Four bouts, then ${esc(A.boss.n)}.<div class="bbuy"><button class="big" id="aGo">Enter · ${gold(A.fee)}</button></div>`,true);
    $('#aGo').onclick=()=>{if(g.gold<A.fee){sfx('error');say('No coin, no glory. Come back when you can pay.');return}g.gold-=A.fee;refreshGold();SV.T=tourney(g,i);sfx('whistle');save();arenaP();boutIntro()}})}
/* the hall of fame */
function hallP(){const g=SV.g;panel(`<div class="kv wide"><span>Bouts won</span><b>${g.wins}</b><span>Bouts lost</span><b>${g.losses}</b><span>Quick knockouts</span><b>${g.kos||0}</b></div><h3 class="ph">Champions' titles</h3><div class="ars">${ARENAS.map(A=>`<div class="ar sm ${SV.best[A.id]?'':'lock'}"><b>${SV.best[A.id]?'🏆':'🔒'} ${esc(A.n)}</b><small>${SV.best[A.id]?`Won ${SV.best[A.id]} time${SV.best[A.id]>1?'s':''}`:`Champion: ${esc(A.boss.n)}`}</small></div>`).join('')}</div>
  <h3 class="ph">Trophies</h3><div class="achs">${ACH.map(a=>{let got=false;try{got=window.EGA&&EGA.has('sandsteel',a[0])}catch(e){}return`<div class="${got?'':'no'}"><span>${got?'🏆':'🔒'}</span><b>${a[1]}</b><small>${a[2]}</small></div>`}).join('')}</div>`)}
