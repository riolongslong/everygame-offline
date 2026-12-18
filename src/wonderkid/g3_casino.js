/* ---------- casino ---------- */
function lcasino(V,api){if(casG)return ({bj:gBJ,ru:gRU,sl:gSL,hr:gHR})[casG](V,api);
  V.innerHTML=`<p class="mut" style="margin:8px 2px">Play with your wages. Bet sensibly: what you lose is gone.</p><div class="cgames">${[['bj','Blackjack'],['ru','Roulette'],['sl','Slots'],['hr','Horse racing']].map(([k,l])=>`<button class="cg" data-g="${k}" aria-label="${l}">${CAS[k]}</button>`).join('')}</div>`;
  $$('[data-g]',V).forEach(b=>b.onclick=()=>{casG=b.dataset.g;bet=0;sfx('tap');lcasino(V,api)})}
function betBar(V,api,onChange){const opts=[10,50,100,500,1000,5000,25000].map(price);if(!bet||bet>G.money)bet=opts.find(o=>o<=G.money)||0;
  return `<div class="bets">${opts.map(o=>`<button class="chipb ${o===bet?'on':''}" data-bet="${o}" ${o>G.money?'disabled':''}>${money(o)}</button>`).join('')}</div>`}
function bindBets(V,rer){$$('[data-bet]',V).forEach(b=>b.onclick=()=>{bet=+b.dataset.bet;sfx('tap');rer()})}
const cback=(V,api)=>{const b=$('#cbk',V);if(b)b.onclick=()=>{casG=null;sfx('tap');lcasino(V,api)}};
const BACKB=`<button class="lnk" id="cbk" style="margin:8px 0">← All games</button>`;
function settle(win,api,stake){G.money+=win;api.m();save();if(win>stake){sfx('cheer')}else if(win===stake)sfx('tick');else sfx('miss')}
function gBJ(V,api){let deck=[],P=[],D=[],ph='bet',msg='Place your bet',stake=0;
  const nd=()=>{deck=[];for(const su of '♠♥♦♣')for(const r of ['A','2','3','4','5','6','7','8','9','10','J','Q','K'])deck.push({r,su});for(let i=deck.length-1;i>0;i--){const j=ri(0,i);[deck[i],deck[j]]=[deck[j],deck[i]]}};nd();
  const dr=()=>{if(deck.length<12)nd();return deck.pop()};
  const val=h=>{let t=0,a=0;h.forEach(c=>{t+=c.r==='A'?11:'KQJ'.includes(c.r)||c.r==='10'?10:+c.r;if(c.r==='A')a++});while(t>21&&a){t-=10;a--}return t};
  const cd=(c,h)=>h?`<div class="cd back"></div>`:`<div class="cd ${'♥♦'.includes(c.su)?'red':''}"><b>${c.r}</b><i>${c.su}</i></div>`;
  const fin=()=>{while(val(D)<17)D.push(dr());const pv=val(P),dv=val(D),bj=P.length===2&&pv===21;let w=0;
    if(pv>21){msg='Bust! You lose.'}else if(bj&&!(D.length===2&&dv===21)){w=Math.round(stake*2.5);msg=`Blackjack! You win ${money(w-stake)}.`}else if(dv>21||pv>dv){w=stake*2;msg=`You win ${money(stake)}!`}else if(pv===dv){w=stake;msg='Push. Stake returned.'}else msg='Dealer wins.';
    ph='done';settle(w,api,stake);R_()};
  const R_=()=>{V.innerHTML=`${BACKB}<div class="felt"><div class="k">Dealer${ph==='play'?'':' · '+val(D)}</div><div class="hand">${D.map((c,i)=>cd(c,ph==='play'&&i===1)).join('')||'<div class="cd ghost"></div><div class="cd ghost"></div>'}</div>
      <div class="k" style="margin-top:14px">You${P.length?' · '+val(P):''}</div><div class="hand">${P.map(c=>cd(c)).join('')||'<div class="cd ghost"></div><div class="cd ghost"></div>'}</div><p class="cmsg it">${msg}</p></div>
    ${ph==='play'?`<div class="row2"><button class="gb" id="hit">Hit</button><button class="gb" id="std">Stand</button>${P.length===2&&G.money>=stake?'<button class="gb grey" id="dbl">Double</button>':''}</div>`:`${betBar()}<button class="gb full" id="deal" ${bet?'':'disabled'}>Deal · ${money(bet)}</button>`}`;
    cback(V,api);bindBets(V,R_);
    const q=id=>$('#'+id,V);
    if(q('deal'))q('deal').onclick=()=>{if(!bet||G.money<bet)return;stake=bet;G.money-=stake;api.m();P=[dr(),dr()];D=[dr(),dr()];ph='play';msg='Hit or stand?';sfx('tap');if(val(P)===21)return fin();R_()};
    if(q('hit'))q('hit').onclick=()=>{P.push(dr());sfx('tap');if(val(P)>21)return fin();if(val(P)===21)return fin();R_()};
    if(q('std'))q('std').onclick=fin;
    if(q('dbl'))q('dbl').onclick=()=>{G.money-=stake;stake*=2;api.m();P.push(dr());fin()}};
  R_()}
function gRU(V,api){const ORD=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26],RED=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
  let sel='red',num=17,spin=false,rot=0,msg='Choose a bet and spin',last=null;const seg=360/37;
  const col=n=>n===0?'#1f9d55':RED.has(n)?'#c21f2e':'#151515';
  const wheel=`<svg viewBox="-110 -110 220 220">${ORD.map((n,i)=>{const a0=(i*seg-90-seg/2)*Math.PI/180,a1=((i+1)*seg-90-seg/2)*Math.PI/180,r=100,tm=((i+.5)*seg-90-seg/2);return `<path d="M0 0L${(Math.cos(a0)*r).toFixed(2)} ${(Math.sin(a0)*r).toFixed(2)}A100 100 0 0 1 ${(Math.cos(a1)*r).toFixed(2)} ${(Math.sin(a1)*r).toFixed(2)}z" fill="${col(n)}" stroke="#d9b45a" stroke-width=".6"/><text transform="rotate(${tm+90}) translate(0 -86)" text-anchor="middle" font-size="9" font-weight="700" fill="#fff" font-family="Barlow">${n}</text>`}).join('')}<circle r="72" fill="#6b3f1c" stroke="#d9b45a" stroke-width="2"/><circle r="58" fill="#c9cfd3"/><circle r="12" fill="#eef2f3"/><path d="M0-56V56M-56 0H56" stroke="#eef2f3" stroke-width="5"/></svg>`;
  V.innerHTML=`${BACKB}<div class="rwrap"><div class="rw" id="rw">${wheel}</div><div class="rptr"></div><div class="rres it" id="rres"></div></div><p class="cmsg it" id="rmsg">${msg}</p><div class="rbets" id="rb"></div><div id="bb"></div><button class="gb full" id="spin">Spin</button>`;
  cback(V,api);
  const RB=()=>{$('#rb',V).innerHTML=[['red','Red'],['black','Black'],['odd','Odd'],['even','Even'],['low','1–18'],['high','19–36'],['num','Number']].map(([k,l])=>`<button class="gb sm ${sel===k?'':'dk'}" data-s="${k}">${l}${k==='num'?' '+num:''}</button>`).join('')+(sel==='num'?`<div class="ngrid">${[...Array(37).keys()].map(n=>`<button class="nb ${n===num?'on':''}" style="--c:${col(n)}" data-n="${n}">${n}</button>`).join('')}</div>`:'');
    $$('[data-s]',V).forEach(b=>b.onclick=()=>{if(spin)return;sel=b.dataset.s;sfx('tap');RB()});$$('[data-n]',V).forEach(b=>b.onclick=()=>{num=+b.dataset.n;sfx('tap');RB()});
    $('#bb',V).innerHTML=betBar();bindBets(V,RB);$('#spin',V).disabled=!bet||spin;$('#spin',V).textContent=`Spin · ${money(bet)}`};
  RB();
  $('#spin',V).onclick=()=>{if(spin||!bet||G.money<bet)return;const stake=bet;G.money-=stake;api.m();spin=true;RB();const n=ri(0,36),i=ORD.indexOf(n);
    rot=rot-((rot%360)+360)%360+360*6-i*seg;const w=$('#rw',V);w.style.transition='transform 4.2s cubic-bezier(.15,.75,.2,1)';w.style.transform=`rotate(${rot}deg)`;sfx('tick');$('#rres',V).textContent='';
    setTimeout(()=>{spin=false;const win=n!==0&&(sel==='red'&&RED.has(n)||sel==='black'&&!RED.has(n)||sel==='odd'&&n%2===1||sel==='even'&&n%2===0||sel==='low'&&n<=18||sel==='high'&&n>=19);
      const w2=sel==='num'?(n===num?stake*36:0):win?stake*2:0;const r=$('#rres',V);r.textContent=n;r.style.background=col(n);
      $('#rmsg',V).textContent=w2?`${n}! You win ${money(w2-stake)}.`:`${n}. No luck this time.`;settle(w2,api,stake);RB()},4300)};}
function gSL(V,api){const SY=['cherry','bar','star','ball','seven'],WT=[30,22,18,12,6],PAY={cherry:5,bar:10,star:15,ball:25,seven:50};let spin=false,msg='Three of a kind wins. Two cherries pay 1.5×.';
  const sym=k=>({cherry:`<svg viewBox="0 0 40 40"><path d="M20 6c-4 6-9 10-12 18M20 6c2 8 6 12 10 16" stroke="#2f8a3c" stroke-width="2.5" fill="none"/><path d="M20 6c4-2 8-1 10 2-4 1-7 1-10-2z" fill="#3ddc84"/><circle cx="11" cy="28" r="7" fill="#d8261b"/><circle cx="29" cy="26" r="7" fill="#e2353b"/><circle cx="9" cy="26" r="2" fill="#fff" opacity=".6"/></svg>`,
    bar:`<svg viewBox="0 0 40 40"><rect x="3" y="13" width="34" height="14" rx="3" fill="#111"/><text x="20" y="24.5" font-size="11" font-weight="900" text-anchor="middle" fill="#ffd23f" font-family="Barlow">BAR</text></svg>`,
    star:`<svg viewBox="0 0 40 40"><path d="M20 3l5.3 11.2 12.2 1.6-9 8.5 2.3 12.1L20 30.5 9.2 36.4l2.3-12.1-9-8.5 12.2-1.6z" fill="#ffcf2e" stroke="#a66b00" stroke-width="1.5"/></svg>`,
    ball:BALLSVG('sb'+Math.random().toString(36).slice(2,6)),seven:`<svg viewBox="0 0 40 40"><text x="20" y="34" font-size="36" font-weight="900" text-anchor="middle" fill="#d8261b" stroke="#7a0a0f" stroke-width="1.2" font-family="Barlow">7</text></svg>`})[k];
  const roll=()=>{let r=Math.random()*88;for(let i=0;i<5;i++){if(r<WT[i])return SY[i];r-=WT[i]}return SY[0]};let cur=['seven','seven','seven'];
  V.innerHTML=`${BACKB}<div class="slot3"><div class="sltop it">JACKPOT ${money(Math.max(bet,price(10))*50)}</div><div class="reels">${[0,1,2].map(i=>`<div class="reel" id="re${i}">${sym(cur[i])}</div>`).join('')}</div></div><p class="cmsg it" id="smsg">${msg}</p><div id="bb"></div><button class="gb full" id="spin">Spin</button>
    <div class="paytab">${SY.slice().reverse().map(k=>`<div><span class="pi">${sym(k)}${sym(k)}${sym(k)}</span><b>×${PAY[k]}</b></div>`).join('')}</div>`;
  cback(V,api);
  const B=()=>{$('#bb',V).innerHTML=betBar();bindBets(V,B);$('#spin',V).disabled=!bet||spin;$('#spin',V).textContent=`Spin · ${money(bet)}`;$('.sltop',V).textContent=`JACKPOT ${money(Math.max(bet,price(10))*50)}`};B();
  $('#spin',V).onclick=()=>{if(spin||!bet||G.money<bet)return;const stake=bet;G.money-=stake;api.m();spin=true;B();const out=[roll(),roll(),roll()];
    [0,1,2].forEach(i=>{const el=$('#re'+i,V);el.classList.add('spin');const iv=setInterval(()=>{el.innerHTML=sym(pick(SY))},70);setTimeout(()=>{clearInterval(iv);el.classList.remove('spin');el.innerHTML=sym(out[i]);sfx('tap');
      if(i===2){spin=false;let w=0;if(out[0]===out[1]&&out[1]===out[2]){w=stake*PAY[out[0]];if(out[0]==='seven'){G.career.jackpot++;news(`${surname()} hits the jackpot`,`${G.name} has been celebrating a big win on the slots.`)}}else if(out.filter(x=>x==='cherry').length===2)w=Math.round(stake*1.5);
        $('#smsg',V).textContent=w?(out[0]==='seven'&&w>stake*2?`JACKPOT! You win ${money(w)}!`:`You win ${money(w)}!`):'No win. Spin again?';settle(w,api,stake);B()}},800+i*450)})};}
function gHR(V,api){const HN=['Midnight Comet','Lucky Clover','Thunder Road','Silver Arrow','Copper Kettle','Bramble Lane','Northern Star','Velvet Storm','Paper Moon','Fen Runner','Rosy Dawn','Iron Duke'],SILK=['#1b4fbf','#e2353b','#ffd23f','#1f9d55','#7b2cbf','#ff7a00'],COAT=['#7a4a22','#5a3418','#2b1b10','#a0622d','#3d2a1e','#8b5a2b'];
  let H=[],sel=0,run=false,msg='Pick a horse and place your bet';
  const card=()=>{const names=[...HN].sort(()=>Math.random()-.5).slice(0,6),str=names.map(()=>rnd(1,4));const tot=str.reduce((a,b)=>a+b,0);H=names.map((n,i)=>{const p=str[i]/tot,o=Math.max(1,Math.round(1/p*.85-1));return{n,p,o,silk:SILK[i],coat:COAT[i]}});sel=0};card();
  const R_=()=>{V.innerHTML=`${BACKB}<div class="track2">${H.map((h,i)=>`<div class="lane"><span class="ln">${i+1}</span><div class="hz" id="hz${i}">${`<svg viewBox="0 0 72 48">${HORSE(h.coat,h.silk,'#fff',i+1)}</svg>`}</div></div>`).join('')}<div class="fin"></div></div>
    <p class="cmsg it" id="hmsg">${msg}</p><div class="runners">${H.map((h,i)=>`<button class="rn2 ${sel===i?'on':''}" data-h="${i}" ${run?'disabled':''}><i style="background:${h.silk}">${i+1}</i><span>${h.n}</span><b>${h.o}/1</b></button>`).join('')}</div><div id="bb">${betBar()}</div><button class="gb full" id="race" ${bet&&!run?'':'disabled'}>Race · ${money(bet)} on ${H[sel].n}</button>`;
    cback(V,api);bindBets(V,R_);$$('[data-h]',V).forEach(b=>b.onclick=()=>{sel=+b.dataset.h;sfx('tap');R_()});
    $('#race',V).onclick=()=>{if(run||!bet||G.money<bet)return;const stake=bet,pickI=sel;G.money-=stake;api.m();run=true;$('#race',V).disabled=true;$$('[data-h]',V).forEach(b=>b.disabled=true);
      let r=Math.random(),win=0;for(let i=0;i<6;i++){if(r<H[i].p){win=i;break}r-=H[i].p}
      const T=H.map((_,i)=>i===win?4.6:4.6+rnd(.15,1.1)),wob=H.map(()=>rnd(0,6.28)),t0=performance.now();sfx('whistle');
      const step=()=>{const t=(performance.now()-t0)/1000;let done=true;H.forEach((h,i)=>{const f=Math.min(1,Math.pow(t/T[i],1.05)+Math.sin(t*3+wob[i])*.012*(t<T[i]?1:0));if(f<1)done=false;const el=$('#hz'+i,V);if(el)el.style.left=`calc(${(f*100).toFixed(2)}% * .86)`});
        if(!done&&$('#hz0',V))requestAnimationFrame(step);else if($('#hz0',V)){run=false;const w=win===pickI?stake*(H[pickI].o+1):0;msg=w?`${H[win].n} wins! You collect ${money(w)}.`:`${H[win].n} wins. Better luck next race.`;settle(w,api,stake);card();R_()}};requestAnimationFrame(step)}};
  R_()}
/* ---------- stats ---------- */
function lstats(V,api){const pc=achPct(),cA=G.career.rn?G.career.rsum/G.career.rn:0;
  V.innerHTML=`<div class="meter ach" style="--v:${pc/100};margin:12px 0 10px 14px"><svg class="ic" viewBox="0 0 40 40"><path d="M14 4l3.2 6.6 7.3 1-5.3 5.1 1.3 7.2L14 20.5l-6.5 3.4 1.3-7.2-5.3-5.1 7.3-1z" fill="#ffcf2e" stroke="#a66b00"/><path d="M28 14l2.6 5.3 5.8.8-4.2 4.1 1 5.8L28 27.3 22.8 30l1-5.8-4.2-4.1 5.8-.8z" fill="#ffcf2e" stroke="#a66b00"/><path d="M18 26l2.2 4.4 4.8.7-3.5 3.4.8 4.8-4.3-2.3-4.3 2.3.8-4.8-3.5-3.4 4.8-.7z" fill="#ffcf2e" stroke="#a66b00"/></svg><em></em><span>Achievements ${pc}%</span></div>
    <div class="tabs3" style="--n:4">${[['career','Career'],['club','Club'],['trophies','Trophies'],['awards','Awards']].map(([k,l])=>`<button class="gb sm ${stTab===k?'':'dk'}" data-s="${k}">${l}</button>`).join('')}</div><div class="plate pad" style="margin-top:6px" id="sv"></div>`;
  const S2=$('#sv',V);
  if(stTab==='career')S2.innerHTML=`<table class="stt"><tr><th>Stats</th><th>Season</th><th>Career</th><th>Int.</th></tr>${[['Apps','apps'],['Goals','goals'],['Hat-tricks','hat'],['Passes','passes'],['Assists','assists'],['Star man','starman']].map(([l,k])=>`<tr><td>${l}</td><td>${G.stat[k]||0}</td><td>${G.career[k]||0}</td><td>${G.intl[k]||0}</td></tr>`).join('')}<tr><td>Avg rating</td><td>${avg()?avg().toFixed(1):'–'}</td><td>${cA?cA.toFixed(1):'–'}</td><td>–</td></tr></table>`;
  if(stTab==='club')S2.innerHTML=G.history.length?`<table class="stt"><tr><th>Season</th><th>Club</th><th>Pos</th><th>G</th><th>Avg</th></tr>${G.history.map(x=>`<tr><td>${x.season}</td><td style="text-align:left">${esc(x.club)}<br><small class="mut">${DIVN[x.div]}</small></td><td>${ord(x.pos)}</td><td>${x.goals}</td><td>${x.avg}</td></tr>`).join('')}</table>`:`<p class="mut">Your club history appears here at the end of each season. Currently at ${esc(G.table[myIdx()].name)}.</p>`;
  if(stTab==='trophies')S2.innerHTML=G.career.trophies.length?`<div class="troph">${G.career.trophies.map(t=>`<div>${ICON.cup}<span class="it">${esc(t)}</span></div>`).join('')}</div>`:`<p class="mut">No trophies yet. Win your league to lift one.</p>`;
  if(stTab==='awards')S2.innerHTML=`${G.awards.length?`<div class="troph">${G.awards.map(t=>`<div>${STAR('★')}<span class="it">${esc(t)}</span></div>`).join('')}</div>`:'<p class="mut" style="margin-top:0">Season awards appear here: Golden Boot, Player of the Season and Young Player of the Season.</p>'}
    <div class="k" style="margin:12px 0 6px">Achievements</div><div class="achl">${ACH.map(([n,f])=>{const ok=f();return `<div class="${ok?'ok':''}"><i>${ok?'✓':''}</i>${n}</div>`}).join('')}</div>`;
  $$('[data-s]',V).forEach(b=>b.onclick=()=>{stTab=b.dataset.s;sfx('tab');api.refresh()})}

let lgTab='table';
function league(){screen('League',api=>{const E=api.el,T=sortT(G.table),mi=myIdx();
  let h=`<div class="tabs3" style="--n:2">${[['table','Table'],['fixtures','Fixtures']].map(([k,l])=>`<button class="gb ${lgTab===k?'':'dk'}" data-t="${k}">${l}</button>`).join('')}</div><div class="plate pad" style="margin-top:6px">`;
  if(lgTab==='table')h+=`<div class="k">${esc(DIVN[G.div])} · Season ${G.season}</div><table style="margin-top:6px"><tr><th>#</th><th>Club</th><th>P</th><th>W</th><th>GD</th><th>Pts</th></tr>${T.map((t,i)=>`<tr class="${t.mine?'mine':''}"><td class="${G.div>0&&i<2?'zone-up':G.div<3&&i>9?'zone-dn':''}">${i+1}</td><td>${esc(t.name)}</td><td>${t.p}</td><td>${t.w}</td><td>${t.gf-t.ga}</td><td>${t.pts}</td></tr>`).join('')}</table><p class="mut" style="margin:8px 0 0">${G.div>0?'Top two go up. ':''}${G.div<3?'Bottom two go down.':''} Career stats are under Life › Stats.</p>`;
  if(lgTab==='fixtures')h+=`<table>${G.fx.map((r,w)=>{const p=r.find(x=>x.includes(mi)),home=p[0]===mi,o=G.table[home?p[1]:p[0]];return `<tr class="${w===G.week?'mine':''}"><td>${w+1}</td><td>${home?'v':'@'} ${esc(o.name)}</td><td>${home?'H':'A'}</td></tr>`}).join('')}</table>`;
  E.innerHTML=h+'</div>';$$('[data-t]',E).forEach(b=>b.onclick=()=>{lgTab=b.dataset.t;sfx('tab');api.refresh()})})}
const avg=()=>G.stat.ratings.length?G.stat.ratings.reduce((a,b)=>a+b,0)/G.stat.ratings.length:0;
const ord=n=>n+(['th','st','nd','rd'][(n%100-20)%10]||['th','st','nd','rd'][n%100]||'th');

