/* =================== CAREER =================== */
function avatar(){const ph=portrait();if(ph)return`<img src="${ph}" alt="" style="width:100%;height:100%;object-fit:cover;display:block">`;return avatarSVG()}
function avatarSVG(){const k=myClub().kit,t=light(k)?'#111':'#fff',L0=G.look;return`<svg viewBox="0 0 100 100"><defs><radialGradient id="avb" cx="50%" cy="30%"><stop offset="0" stop-color="#4a3d63"/><stop offset="1" stop-color="#1b1c2a"/></radialGradient></defs><rect width="100" height="100" fill="url(#avb)"/>
  <path d="M14 100c2-22 16-30 36-30s34 8 36 30z" fill="${k}"/><path d="M30 74l20 10 20-10" fill="none" stroke="${t}" stroke-width="4"/><path d="M26 76c-4 8-5 16-5 24M74 76c4 8 5 16 5 24" stroke="${L0.skin}" stroke-width="9" fill="none"/>
  <text x="50" y="99" font-family="Barlow Condensed,sans-serif" font-weight="800" font-size="18" fill="${t}" text-anchor="middle">${G.num}</text>
  <rect x="43" y="56" width="14" height="14" fill="${L0.skin}"/><ellipse cx="50" cy="44" rx="19" ry="21" fill="${L0.skin}"/><ellipse cx="31" cy="46" rx="3.5" ry="6" fill="${L0.skin}"/><ellipse cx="69" cy="46" rx="3.5" ry="6" fill="${L0.skin}"/>
  <path d="M30 40c0-16 10-22 20-22s20 6 20 22c-4-6-10-9-20-9s-16 3-20 9z" fill="${L0.hair}"/>${L0.band?`<rect x="30" y="32" width="40" height="5" rx="2" fill="${L0.band}"/>`:''}
  <circle cx="43" cy="46" r="2.3" fill="#1a1414"/><circle cx="57" cy="46" r="2.3" fill="#1a1414"/><path d="M44 56q6 4 12 0" stroke="#5a2a1a" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`}
function seasonOver(){return G.week>=G.fx.length&&G.po&&G.po.champ!=null}
function hub(){stopLoop();closeSheet();document.body.classList.remove('wide');if(!G)return title();
  if(G.week>=G.fx.length&&G.po&&G.po.champ==null&&!myTie())simPlayoffs();if(seasonOver())return review();
  const tie=myTie(),o=ovr(),en=Math.round(G.energy);let hk,ak,kick,line;
  if(tie){const [h,a]=tie.pair;hk=clubs()[h];ak=clubs()[a];kick=`Playoffs · ${tie.stage}`;line=`${esc(hk.name)} v ${esc(ak.name)}`}
  else{const f=fixture(),op=clubs()[f.opp];hk=f.home?myClub():op;ak=f.home?op:myClub();kick=`Game ${G.week+1} of ${G.fx.length} · ${TIERS[G.tier].n}`;line=`${esc(hk.name)} v ${esc(ak.name)}`}
  const st=standings(),pos=st.findIndex(r=>r.i===G.club)+1,rec=G.table[G.club],lst=G.news[G.news.length-1];
  A.innerHTML=`<section class="top"><div class="avr">${avatar()}</div><div><div class="plate np"><span>${esc(G.name)}</span><b>${G.age}</b></div>
      <div class="bars"><div class="bar" style="--v:${(o/100).toFixed(3)}"><i></i><span>Overall ${o}</span></div><div class="bar en ${en<30?'lo':''}" style="--v:${(en/100).toFixed(3)}"><i></i><span>Energy ${en}</span></div></div></div></section>
    <div class="chips"><div class="chip acc">${POS[G.pos].n} · #${G.num}</div><div class="chip">${esc(myClub().name)}</div><div class="chip">${rec.w+rec.l?`${rec.w}–${rec.l} · ${pos}${['st','nd','rd'][pos-1]||'th'}`:'Season start'}</div>${G.sp?`<div class="chip ok">${G.sp} skill point${G.sp>1?'s':''}</div>`:''}${en<30?'<div class="chip warn">Exhausted</div>':en<60?'<div class="chip">Tired</div>':''}</div>
    <div class="plate fxp"><div class="k">${kick}</div><div class="vs"><b style="--k:${hk.kit}">${esc(hk.code)}</b><i>v</i><b style="--k:${ak.kit}">${esc(ak.code)}</b></div><div class="nm" style="padding-right:130px">${line}</div><button class="gb go" id="play">Play</button></div>
    <div class="acts"><button class="gb dk" data-go="train">${ICON.dumb}<span>Train · ${G.acts}</span></button><button class="gb dk" id="rest" ${G.acts?'':'disabled'}>${ICON.bed}<span>Rest</span></button></div>
    <nav class="nav">${[['league','League',ICON.table],['skills','Skills',ICON.up],['train','Training',ICON.dumb],['career','Career',ICON.cup]].map(([k,l,ic])=>`<button class="gb" data-go="${k}">${ic}<span>${l}</span></button>`).join('')}</nav>
    ${lst?`<div class="plate news"><div class="k">The Courtside · Season ${G.season}</div><h4>${esc(lst.h)}</h4><p>${esc(lst.t)}</p></div>`:''}`;
  $('#play').onclick=()=>{sfx('tap');if(G.energy<12&&!confirm('You are exhausted and will play badly. Play anyway?'))return;startGame()};
  $('#rest').onclick=()=>{if(!G.acts)return;G.acts--;G.energy=clamp(G.energy+30,0,100);save();sfx('good');toast('Feet up. Energy +30.');hub()};
  $$('[data-go]').forEach(b=>b.onclick=()=>{sfx('tap');({league,skills,train,career})[b.dataset.go]()})}
function back(){return`<button class="gb grey sm" id="bk" style="margin-top:10px">Back</button>`}
function bindBack(){$('#bk').onclick=()=>{sfx('tap');hub()}}
function tableHTML(){const st=standings();return`<table class="tb"><tr><th>#</th><th>Club</th><th>W</th><th>L</th><th>+/−</th></tr>${st.map((r,i)=>{const c=clubs()[r.i];return`<tr class="${r.i===G.club?'me':''}"><td>${i+1}</td><td><span class="sw" style="--k:${c.kit}"></span>${esc(c.name)}</td><td>${r.w}</td><td>${r.l}</td><td>${r.pf-r.pa>0?'+':''}${r.pf-r.pa}</td></tr>`}).join('')}</table>`}
function league(){const P=G.po,res=G.results.map((s,i)=>{const pr=G.fx[i].find(p=>p.includes(G.club)),home=pr[0]===G.club,op=clubs()[home?pr[1]:pr[0]],mine=home?s[0]:s[1],th=home?s[1]:s[0];return`<div class="res"><span>${home?'v':'at'} ${esc(op.name)}</span><span class="${mine>th?'w':'l'}">${mine>th?'W':'L'} ${mine}–${th}</span></div>`}).join('');
  const po=P?`<div class="k" style="margin-top:14px">Playoffs</div>${P.semis.map(([h,a],i)=>{const r=P.sres&&P.sres[i];return`<div class="res"><span>Semi-final: ${esc(clubs()[h].code)} v ${esc(clubs()[a].code)}</span><span>${r?`${r.s[0]}–${r.s[1]}`:'to play'}</span></div>`}).join('')}${P.final?`<div class="res"><span>Final: ${esc(clubs()[P.final[0]].code)} v ${esc(clubs()[P.final[1]].code)}</span><span>${P.fres?`${P.fres.s[0]}–${P.fres.s[1]}`:'to play'}</span></div>`:''}`:'<p class="mut" style="margin-top:10px">After seven games, the top four meet in the playoffs: semi-finals, then a final.</p>';
  A.innerHTML=`<div class="sheet"><h2 class="it">${TIERS[G.tier].n} · Season ${G.season}</h2><div class="plate pad">${tableHTML()}${po}</div><div class="plate pad" style="margin-top:10px"><div class="k">Your results</div>${res||'<p class="mut">No games yet.</p>'}</div>${back()}</div>`;bindBack()}
const cost=v=>v>=90?3:v>=75?2:1;
function skills(){const o=ovr(),avg=G.stat.gp?(G.stat.pts/G.stat.gp).toFixed(1):'–';
  A.innerHTML=`<div class="sheet"><h2 class="it">Skills · overall ${o}</h2><p class="mut">Skill points come from games (better ratings earn more). Training raises skills directly. Season so far: ${avg} points a game.</p>
    <div class="plate pad">${Object.keys(SKN).map(k=>{const v=Math.floor(G.sk[k]);return`<div class="sk"><b>${SKN[k]}</b><div class="bar" style="--v:${v/100}"><i></i></div><span class="n">${v}</span><button class="gb sm" data-k="${k}" ${G.sp>=cost(v)&&v<99?'':'disabled'} aria-label="Raise ${SKN[k]}">+</button></div><div class="mut" style="margin:-4px 0 6px">${SKD[k]}${cost(v)>1?` · costs ${cost(v)} points`:''}</div>`}).join('')}
      <p style="margin:8px 0 0"><b>${G.sp}</b> skill point${G.sp===1?'':'s'} to spend.</p></div>${back()}</div>`;
  $$('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k,v=Math.floor(G.sk[k]),c=cost(v);if(G.sp<c)return;G.sp-=c;G.sk[k]=Math.min(99,G.sk[k]+1);if(ovr()>=80)ach('ovr80');save();sfx('coin');skills()});bindBack()}
/* training: two drills you play, three sessions you just do */
const dim=v=>clamp((100-v)/45,.25,1);
const DRILLS=[{id:'shoot',n:'Shootaround',d:'Five shots from around the arc. Every make builds Shooting.',sk:'sht',en:10,play:1},{id:'handle',n:'Handles',d:'Twenty seconds against a defender who keeps reaching in. Cross him over to build Handling.',sk:'hnd',en:12,play:1},
  {id:'gym',n:'Gym session',d:'Squats, box jumps and sprints. Builds Athleticism.',sk:'ath',en:14},{id:'pass',n:'Passing clinic',d:'Reading the defence with the coaches. Builds Passing.',sk:'pas',en:8},{id:'cond',n:'Conditioning',d:'Hill runs. Builds Stamina.',sk:'sta',en:14}];
function train(){A.innerHTML=`<div class="sheet"><h2 class="it">Training</h2><p class="mut">${G.acts?`${G.acts} session${G.acts>1?'s':''} left before the next game. Each one costs energy.`:'You have used this week\'s sessions. Play your next game first.'}</p>
  ${DRILLS.map(d=>`<div class="plate drill"><div><b>${d.n}</b>${d.play?' <span class="chip acc" style="padding:1px 8px;font-size:11px">Play it</span>':''}<p>${d.d} Energy −${d.en}.</p></div><button class="gb sm" data-d="${d.id}" ${G.acts&&G.energy>=d.en?'':'disabled'}>Go</button></div>`).join('')}${back()}</div>`;
  $$('[data-d]').forEach(b=>b.onclick=()=>{const d=DRILLS.find(x=>x.id===b.dataset.d);sfx('tap');G.acts--;G.energy=clamp(G.energy-d.en*(1.2-G.sk.sta/200),0,100);
    if(!d.play){const gain=rnd(.7,1.1)*dim(G.sk[d.sk]);G.sk[d.sk]=Math.min(99,G.sk[d.sk]+gain);save();toast(`${d.n} done: ${SKN[d.sk]} up.`);sfx('good');return train()}
    save();startPoss({mode:d.id,title:d.n,sit:'Training ground',home:{kit:myClub().kit,code:myClub().code,name:myClub().name},us:{kit:myClub().kit,code:myClub().code},them:{kit:'#3a3f55'},oppStr:45+G.tier*12,hints:99,head:d.n,sub:d.id==='shoot'?'Hold Shoot and let go in the green. Five shots.':'Wait for the red !, then snap the stick the other way. Three lives, twenty seconds.'},res=>{
      if(res.kind==='quit'){train();return}const n=d.id==='shoot'?res.made:res.beats,gain=Math.min(2.2,n*.4)*dim(G.sk[d.sk])+.2;G.sk[d.sk]=Math.min(99,G.sk[d.sk]+gain);save();
      train();sheet(`<h2>${d.n}</h2><div class="big ${n>=3?'w':''}">${d.id==='shoot'?`${n} of 5`:`${n} crossover${n===1?'':'s'}`}</div><p style="text-align:center">${SKN[d.sk]} +${gain.toFixed(1)}</p><button class="gb full" data-x>Nice</button>`)})});bindBack()}
function career(){const C=G.car,ppg=C.gp?(C.pts/C.gp).toFixed(1):'–';
  A.innerHTML=`<div class="sheet"><h2 class="it">Career</h2><div class="statl"><div><b>${C.gp}</b>Games</div><div><b>${C.pts}</b>Points</div><div><b>${ppg}</b>Per game</div><div><b>${C.best}</b>Best game</div></div><div class="statl" style="margin-top:0"><div><b>${C.gp?((C.reb||0)/C.gp).toFixed(1):'–'}</b>Rebounds</div><div><b>${C.gp?((C.ast||0)/C.gp).toFixed(1):'–'}</b>Assists</div><div><b>${G.stat.gp?((G.stat.stl||0)/G.stat.gp).toFixed(1):'–'}</b>Steals (season)</div><div><b>${G.stat.fga?Math.round(G.stat.fgm/G.stat.fga*100)+'%':'–'}</b>FG (season)</div></div>
    <div class="k" style="margin-top:12px">Trophy cabinet</div><div class="plate pad">${G.trophies.length?`<div class="tro">${G.trophies.map(t=>`<div>${TROPHY(t.n.includes('MVP')?'#d9dde8':'#ffd23f',t.n.includes('MVP')?'#8a8f99':'#b8860b')}<b>${esc(t.n)}</b><br><span class="mut">Season ${t.s}</span></div>`).join('')}</div>`:'<p class="mut" style="margin:0">Empty for now. Win a final, or be the best player in the league.</p>'}</div>
    <div class="k" style="margin-top:12px">Seasons</div><div class="plate pad">${G.hist.length?G.hist.map(h=>`<div class="res"><span>Season ${h.s} · age ${h.age} · ${esc(h.club)} (${h.tier})</span><span>${h.ppg} ppg · ${h.fin}</span></div>`).join(''):'<p class="mut" style="margin:0">Your first season is under way.</p>'}</div>
    <button class="gb grey sm" id="newc" style="margin-top:10px">Start a new career</button>${back()}</div>`;
  $('#newc').onclick=()=>{if(confirm('Start again? This career will be lost.')){localStorage.removeItem(KEY);G=null;setup()}};bindBack()}
/* end of season: awards, then offers */
function review(){const P=G.po,st=standings(),pos=st.findIndex(r=>r.i===G.club)+1,S0=G.stat,ppg=S0.gp?S0.pts/S0.gp:0,art=S0.gp?S0.rt/S0.gp:0,champ=P.champ===G.club,top=P.league===G.club;
  if(!G.reviewed){G.reviewed=1;const aw=[];if(top){G.trophies.push({n:`${TIERS[G.tier].s} League winners`,s:G.season});aw.push('League winners');ach('title')}
    if(ppg>=14+G.tier*2&&art>=7.2){G.trophies.push({n:`${TIERS[G.tier].s} League MVP`,s:G.season});aw.push('Most Valuable Player');earn(20,'MVP')}
    G.awards=aw;const fin=champ?'Champions':P.final&&P.final.includes(G.club)?'Runners-up':P.semis.some(p=>p.includes(G.club))?'Semi-final':`${pos}${['st','nd','rd'][pos-1]||'th'}`;
    G.hist.push({s:G.season,age:G.age,club:myClub().name,tier:TIERS[G.tier].s,ppg:ppg.toFixed(1),fin});G.offers=makeOffers(ppg,art);save()}
  const offers=G.offers||[];
  A.innerHTML=`<div class="sheet"><h2 class="it">Season ${G.season} review</h2>
    <div class="plate pad"><div class="k">${TIERS[G.tier].n}</div><p style="margin:6px 0 0;font-size:17px">${esc(myClub().name)} finished <b>${pos}${['st','nd','rd'][pos-1]||'th'}</b>${champ?' and <b style="color:var(--gold)">won the playoffs</b>':''}. Champions: <b>${esc(clubs()[P.champ].name)}</b>.</p>
      <div class="statl"><div><b>${S0.gp}</b>Games</div><div><b>${ppg.toFixed(1)}</b>Points</div><div><b>${S0.gp?(S0.ast/S0.gp).toFixed(1):0}</b>Assists</div><div><b>${art.toFixed(1)}</b>Rating</div></div>
      ${(G.awards||[]).length?`<p style="margin:6px 0 0">🏆 ${G.awards.map(esc).join(' · ')}</p>`:''}</div>
    <div class="k" style="margin-top:14px">Next season</div>
    ${offers.map((o,i)=>{const c=G.world[o.t][o.i];return`<div class="plate offer"><div class="crest" style="--k:${c.kit}">${esc(c.code)}</div><div><b>${esc(c.name)}</b><div class="mut">${TIERS[o.t].n}${o.t>G.tier?' · a step up':''}</div></div><button class="gb sm" data-o="${i}">Sign</button></div>`}).join('')||`<p class="mut">No offers from higher leagues yet. Raise your overall rating (${G.tier<2?[50,64][G.tier]:'–'} gets you noticed) or have a big season.</p>`}
    <button class="gb ${offers.length?'grey':''} full" id="stay" style="margin-top:8px">Stay at ${esc(myClub().name)}</button></div>`;
  $$('[data-o]').forEach(b=>b.onclick=()=>{const o=offers[+b.dataset.o];sfx('fanfare');nextSeason(o)});$('#stay').onclick=()=>{sfx('tap');nextSeason(null)}}
function makeOffers(ppg,art){if(G.tier>=2)return[];const need=[50,64][G.tier],o=ovr();if(o<need&&!(art>=7.6&&o>=need-5&&ppg>=12))return[];
  const t=G.tier+1,ids=[...Array(8).keys()].sort(()=>Math.random()-.5).slice(0,o>=need+4?3:2);return ids.map(i=>({t,i}))}
function nextSeason(o){const from=myClub().name;G.season++;G.age++;G.reviewed=0;G.offers=null;G.awards=null;
  G.world.forEach((list,t)=>list.forEach(c=>c.str=Math.round(clamp(c.str+rnd(-4,4),...TIERS[t].str))));
  if(o){G.tier=o.t;G.club=o.i;news(`${surname()} signs for ${myClub().name}`,`${G.name} leaves ${from} for the ${TIERS[G.tier].n}.`);if(G.tier===1){ach('pro');earn(10,'turned pro')}if(G.tier===2){ach('elite');earn(30,'Elite League')}}
  else news(`${surname()} stays put`,`${G.name} commits to another season at ${from}.`);
  newSeason();G.energy=100;G.acts=2;save();hub()}
