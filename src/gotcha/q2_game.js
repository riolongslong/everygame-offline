/* ===================== GOTCHA!: the game ===================== */
const $=s=>document.querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const sfx=n=>{try{RG.sfx(n)}catch(e){}};const rnd=Math.random;
const METAK='eg.gotcha.meta';let META={best:{},wins:{},diff:'normal',played:0};try{Object.assign(META,JSON.parse(localStorage.getItem(METAK)||'{}'))}catch(e){}
const saveMeta=()=>{try{localStorage.setItem(METAK,JSON.stringify(META))}catch(e){}};
const G={diff:'normal',i:0,lives:0,skips:0,hints:0,usedSkip:false,usedHint:false,busy:false,T:[],off:[],hinted:-1,hitNum:false};
let achDef=false;function ach(id){try{if(!window.EGA)return;if(!achDef){EGA.define('gotcha','Gotcha!',ACH.map(a=>({id:a[0],n:a[1],d:a[2],c:a[3]})));achDef=true}if(!EGA.has('gotcha',id))EGA.unlock('gotcha',id)}catch(e){}}
function toast(t,ms){const el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),ms||2600)}
function modal(h){const o=$('#ov');o.innerHTML=`<div class="sh" role="dialog" aria-modal="true">${h}</div>`;o.hidden=false;return o.firstChild}
function closeModal(){$('#ov').hidden=true;$('#ov').innerHTML=''}
/* ---------- the mascot: a question mark with a face ---------- */
function mascot(mood){const m=mood||'grin',mouth=m==='laugh'?'<path d="M48 70 Q60 86 72 70 Z" fill="#1a0a2a"/>':m==='oh'?'<ellipse cx="60" cy="72" rx="6" ry="8" fill="#1a0a2a"/>':'<path d="M47 70 Q60 80 73 70" stroke="#1a0a2a" stroke-width="5" fill="none" stroke-linecap="round"/>';
  return `<svg class="masc ${m}" viewBox="0 0 120 150" aria-hidden="true"><path d="M28 48 C28 12 92 12 92 48 C92 72 60 70 60 100" stroke="#120818" stroke-width="34" fill="none" stroke-linecap="round"/><path d="M28 48 C28 12 92 12 92 48 C92 72 60 70 60 100" stroke="#8b4dff" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M34 40 C38 22 70 18 80 34" stroke="#c4a3ff" stroke-width="6" fill="none" stroke-linecap="round"/>
  <circle cx="60" cy="128" r="15" fill="#120818"/><circle cx="60" cy="128" r="10" fill="#8b4dff"/><circle cx="46" cy="44" r="10" fill="#fff" stroke="#120818" stroke-width="3"/><circle cx="74" cy="44" r="10" fill="#fff" stroke="#120818" stroke-width="3"/><circle class="pup" cx="${m==='laugh'?46:49}" cy="${m==='laugh'?42:46}" r="4.5" fill="#120818"/><circle class="pup" cx="${m==='laugh'?74:77}" cy="${m==='laugh'?42:46}" r="4.5" fill="#120818"/>${m==='laugh'?'':''}${mouth}</svg>`}
/* ---------- the logo ---------- */
const GQ_FONTS=['400 120px "Bangers"'];
function gqBurst(g,x,y,r1,r2,n,c,line){g.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n-Math.PI/2,r=i%2?r1:r2;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.closePath();g.fillStyle=c;g.fill();if(line){g.lineWidth=line;g.strokeStyle='#120818';g.lineJoin='round';g.stroke()}}
function gqLogo(g,cx,cy,w,opt){opt=opt||{};const s=w/640;g.save();g.translate(cx,cy);g.scale(s,s);
  gqBurst(g,0,-10,150,250,16,'#ff3d5a',10);gqBurst(g,0,-10,120,205,16,'#ffd23f',0);
  const f='400 168px "Bangers",Impact,sans-serif',tw=BK.width(g,'GOTCHA!',f,6),k=Math.min(1,600/tw);g.save();g.rotate(-.06);g.scale(k,k);
  for(let i=12;i>=1;i--)BK.text(g,'GOTCHA!',i*.8,50+i,{font:f,sp:6,fill:i===12?'#120818':'#5a1a9a'});
  BK.text(g,'GOTCHA!',0,50,{font:f,sp:6,fill:['#ffffff','#fff5a8','#ffd23f','#ff9d2e'],strokes:[['#120818',20]],shine:.3});g.restore();
  if(opt.sub!==false){g.save();g.rotate(.03);g.fillStyle='#120818';g.fillRect(-176,84,352,50);g.fillStyle='#2ad4c4';g.fillRect(-170,78,340,48);g.strokeStyle='#120818';g.lineWidth=5;g.strokeRect(-170,78,340,48);
    BK.text(g,'THE TRICK QUIZ',0,116,{font:'400 40px "Bangers",Impact,sans-serif',sp:5,fill:'#120818'});g.restore()}
  g.restore()}
/* ---------- screens ---------- */
function show(h){const V=$('#view');V.innerHTML=h;scrollTo(0,0)}
function titleV(){document.body.classList.remove('ingame');$('#game').hidden=true;const d=META.diff||'normal';
  show(`<div class="hero"><div class="logo" role="img" aria-label="Gotcha! The trick quiz"></div><div class="mwrap">${mascot('grin')}</div></div>
  <p class="lede">Forty questions. Most of them are tricks. Some of them are not, which is the biggest trick of all. Lose all your lives and you start again.</p>
  <div class="menu"><div class="seg" role="group" aria-label="Difficulty">${Object.keys(DIFF).map(k=>`<button data-d="${k}" aria-pressed="${k===d}">${DIFF[k].n}<small>${DIFF[k].lives} lives · ${DIFF[k].skips} skip${DIFF[k].skips>1?'s':''}</small></button>`).join('')}</div>
  <button class="big" id="tPlay">Start the quiz</button><div class="two"><button class="alt" id="tHow">How to play</button><button class="alt" id="tRec">Records</button></div></div>`);
  requestAnimationFrame(()=>{const h=$('.logo');if(h)BK.overlay(h,'logoC',(g,w,hh)=>gqLogo(g,w/2,hh*.5,Math.min(w*.92,620)),GQ_FONTS)});
  $$('.seg button').forEach(b=>b.onclick=()=>{META.diff=b.dataset.d;saveMeta();sfx('tap');$$('.seg button').forEach(x=>x.setAttribute('aria-pressed',x===b))});
  $('#tPlay').onclick=()=>{sfx('open');start(META.diff||'normal',0)};$('#tHow').onclick=howV;$('#tRec').onclick=recV}
function howV(){modal(`<h2>How to play</h2><ul class="tips"><li>Answer each question to move on. Read every word: most questions are trying to catch you out.</li><li>Sometimes the answer is not one of the buttons. It could be a word in the question, the question number, or something tiny.</li><li>Some questions have a bomb timer, and some want you to tap fast, wait, drag or remember.</li><li>A wrong answer costs a life. Lose them all and you start again (Easy and Normal have checkpoints).</li><li><b>Skip</b> jumps a question. <b>Hint</b> gives you a clue.</li><li><b>Easy:</b> 5 lives, 5 skips, 5 hints, slower bombs, a checkpoint every 10. <b>Normal:</b> 3 lives, 3 skips, 3 hints, a checkpoint at 20. <b>Hard:</b> 3 lives, 1 skip, 1 hint, faster bombs, no checkpoints.</li></ul><button class="big" id="oK">Got it</button>`);$('#oK').onclick=closeModal}
function recV(){modal(`<h2>Records</h2><div class="kv">${Object.keys(DIFF).map(k=>`<span>${DIFF[k].n}</span><b>${META.wins[k]?'Finished '+META.wins[k]+'×':'Best: Q'+(META.best[k]||0)}</b>`).join('')}<span>Games played</span><b>${META.played||0}</b></div><button class="big" id="oK">Back</button>`);$('#oK').onclick=closeModal}
/* ---------- play ---------- */
function start(diff,from){const D=DIFF[diff];Object.assign(G,{diff,i:from||0,lives:D.lives,skips:D.skips,hints:D.hints,usedSkip:false,usedHint:false,busy:false,hinted:-1});if(!from){META.played=(META.played||0)+1;saveMeta()}
  document.body.classList.add('ingame');$('#game').hidden=false;showQ()}
function clearQ(){for(const t of G.T){clearTimeout(t);clearInterval(t)}G.T=[];for(const f of G.off)f();G.off=[];G.hitNum=false;$('#bomb').hidden=true;cancelAnimationFrame(G.raf)}
const later=(fn,ms)=>{const t=setTimeout(fn,ms);G.T.push(t);return t},every=(fn,ms)=>{const t=setInterval(fn,ms);G.T.push(t);return t};
function on(el,ev,fn,o){el.addEventListener(ev,fn,o);G.off.push(()=>el.removeEventListener(ev,fn,o))}
function hud(){$('#qn').textContent='Q'+(G.i+1);$('#lives').innerHTML=Array.from({length:DIFF[G.diff].lives},(_,k)=>`<i class="${k<G.lives?'on':''}">♥</i>`).join('');$('#bSkip').textContent=`Skip ×${G.skips}`;$('#bSkip').disabled=G.skips<=0;$('#bHint').textContent=`Hint ×${EGH.n(G.hints)}`;$('#bHint').disabled=!EGH.has(G.hints)||G.hinted===G.i;
  $('#prog i').style.width=(G.i/QS.length*100)+'%';document.body.style.setProperty('--h',(G.i*37+200)%360)}
function showQ(){clearQ();G.busy=false;const q=QS[G.i];hud();const A=$('#ans');A.className='ans t-'+q.t;A.innerHTML='';$('#qt').innerHTML=q.q;$('#card').classList.remove('pop');void $('#card').offsetWidth;$('#card').classList.add('pop');
  if(G.i+1>(META.best[G.diff]||0)){META.best[G.diff]=G.i+1;saveMeta()}if(G.i+1>=10)ach('ten');if(G.i+1>=20)ach('half');
  (TYPES[q.t]||TYPES.mc)(q,A);if(q.bomb)bomb(q.bomb*DIFF[G.diff].time)}
function bomb(sec){const b=$('#bomb'),t0=performance.now();b.hidden=false;const tick=()=>{const left=sec-(performance.now()-t0)/1000;b.querySelector('i').style.width=Math.max(0,left/sec*100)+'%';b.querySelector('b').textContent=Math.max(0,left).toFixed(1);if(left<=0){wrong('Boom! Too slow.');return}G.raf=requestAnimationFrame(tick)};tick()}
function right(){if(G.busy)return;G.busy=true;clearQ();sfx('good');const c=$('#card');c.classList.add('ok');later(()=>{c.classList.remove('ok');next()},420)}
function next(){G.i++;if(G.i>=QS.length){win();return}showQ()}
function wrong(why){if(G.busy)return;G.busy=true;clearQ();sfx('buzzer');G.lives--;hud();const sp=$('#splash');sp.innerHTML=`<div class="burst"><b>${WRONG[rnd()*WRONG.length|0]}</b><p>${esc(why||QUIPS[rnd()*QUIPS.length|0])}</p></div><div class="mwrap">${mascot('laugh')}</div>`;sp.hidden=false;sp.classList.remove('in');void sp.offsetWidth;sp.classList.add('in');
  later(()=>{sp.hidden=true;if(G.lives<=0)over();else{G.busy=false;showQ()}},1500)}
function over(){const D=DIFF[G.diff],cp=D.check?Math.floor(G.i/D.check)*D.check:0;clearQ();
  modal(`<p class="kick">Game over</p><h2>You reached question ${G.i+1}</h2><p>${cp?`Checkpoint saved: you can carry on from question ${cp+1}.`:'Back to question 1. The questions stay the same, so you will know a few now.'}</p><div class="row2"><button class="alt" id="oQ">Main menu</button><button class="big" id="oA">${cp?'Carry on from Q'+(cp+1):'Try again'}</button></div>`);
  $('#oQ').onclick=()=>{closeModal();titleV()};$('#oA').onclick=()=>{closeModal();start(G.diff,cp)}}
function win(){clearQ();const d=G.diff,first=!META.wins[d];META.wins[d]=(META.wins[d]||0)+1;saveMeta();ach(d);if(!G.usedSkip)ach('noskip');if(!G.usedHint)ach('nohint');sfx('fanfare');let chips=0;
  if(first){try{if(window.EGS&&EGS.earn)chips=EGS.earn({easy:15,normal:30,hard:60}[d],'Gotcha!')||0}catch(e){}}
  modal(`<div class="mwrap sm">${mascot('oh')}</div><p class="kick">${DIFF[d].n} · all ${QS.length} questions</p><h2>You beat the quiz!</h2><p>${G.lives} ${G.lives===1?'life':'lives'} left${G.usedSkip?'':', no skips'}${G.usedHint?'':', no hints'}. The question mark is speechless.</p>${chips?`<p class="gain">+${chips} chips</p>`:''}<div class="row2"><button class="alt" id="oQ">Main menu</button><button class="big" id="oA">Play again</button></div>`);
  $('#oQ').onclick=()=>{closeModal();titleV()};$('#oA').onclick=()=>{closeModal();start(G.diff,0)}}
/* ---------- question types ---------- */
const btn=(t,cls)=>{const b=document.createElement('button');b.className='ab '+(cls||'');b.innerHTML=esc(t);return b};
function grid4(q,A,fn){q.a.forEach((t,k)=>{const b=btn(t);if(q.col){b.style.background=q.col[k];b.style.color='#fff';b.classList.add('colr')}if(q.sizes)b.style.fontSize=`calc(var(--af) * ${q.sizes[k]})`;if(q.wiggle===k)b.classList.add('wig');b.onclick=()=>fn(k,b);A.appendChild(b)})}
const TYPES={
 mc(q,A){grid4(q,A,k=>k===q.c?right():wrong())},
 clickq(q,A){grid4(q,A,()=>wrong());if(q.hit==='num')G.hitNum=true;$$('#qt [data-hit]').forEach(e=>{e.classList.add('hit');on(e,'click',()=>right())})},
 type(q,A){A.innerHTML=`<form class="tf"><input id="tx" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Your answer" placeholder="Type here"><button class="ab go">OK</button></form>`;const f=A.querySelector('form');f.onsubmit=e=>{e.preventDefault();const v=$('#tx').value.trim().toLowerCase().replace(/[.!]$/,'');if(!v)return;q.acc.includes(v)?right():wrong()};later(()=>{try{$('#tx').focus()}catch(e){}},60)},
 wait(q,A){const sec=q.sec*DIFF[G.diff].time;A.innerHTML=`<button class="ab decoy">${esc(q.decoy)}</button><p class="cd">…</p>`;const t0=performance.now();
   later(()=>{const fail=e=>{if(e.target.closest('#bSkip,#bHint,#bQuit,#ov'))return;wrong('You touched it.')};on(document,'pointerdown',fail,true);on(document,'keydown',fail,true)},120);
   every(()=>{const l=Math.ceil(sec-(performance.now()-t0)/1000);$('.cd')&&($('.cd').textContent=l>0?l:'')},200);later(right,sec*1000)},
 mash(q,A){const sec=q.sec*DIFF[G.diff].time;let n=0;A.innerHTML=`<button class="ab mash">TAP!<small>0 / ${q.n}</small></button>`;const b=A.firstChild,t0=performance.now();bomb(sec);
   b.onpointerdown=e=>{e.preventDefault();n++;b.querySelector('small').textContent=`${n} / ${q.n}`;b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump');sfx('tap');if(n>=q.n){if((performance.now()-t0)/1000<sec*.6)ach('mash');right()}}},
 react(q,A){A.innerHTML=`<button class="ab light red" aria-label="Light">WAIT…</button>`;const b=A.firstChild;let go=0;later(()=>{go=performance.now();b.classList.replace('red','green');b.textContent='NOW!';later(()=>wrong('Too slow.'),2500*DIFF[G.diff].time)},1500+rnd()*2500);
   b.onpointerdown=e=>{e.preventDefault();if(!go){wrong('Too early!');return}const rt=performance.now()-go;if(rt<300)ach('fast');toast(`${Math.round(rt)} ms`);right()}},
 maze(q,A){const P=q.lv?[[.08,.88],[.08,.12],[.5,.12],[.5,.66],[.92,.66],[.92,.12]]:[[.08,.14],[.92,.14],[.92,.5],[.08,.5],[.08,.86],[.92,.86]],R=q.lv?.07:.085;
   A.innerHTML=`<canvas class="maze" aria-label="Maze"></canvas>`;const c=A.firstChild;let ball=P[0].slice(),drag=false;const goal=P[P.length-1];
   const dseg=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dy*t)};
   const inside=p=>{for(let i=0;i<P.length-1;i++)if(dseg(p,P[i],P[i+1])<R)return true;return false};
   const draw=()=>{const r=c.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);if(c.width!==Math.round(r.width*d)){c.width=r.width*d;c.height=r.height*d}const g=c.getContext('2d'),W=c.width,H=c.height,S=Math.min(W,H);g.fillStyle='#120818';g.fillRect(0,0,W,H);
     g.lineCap='round';g.lineJoin='round';g.strokeStyle='#fff6d0';g.lineWidth=R*2*S;g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0]*W,p[1]*H):g.moveTo(p[0]*W,p[1]*H));g.stroke();
     g.font=`${S*.12}px serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('🏁',goal[0]*W,goal[1]*H);g.fillStyle='#ff3d5a';g.beginPath();g.arc(ball[0]*W,ball[1]*H,S*.04,0,7);g.fill();g.lineWidth=S*.008;g.strokeStyle='#120818';g.stroke()};
   const norm=e=>{const r=c.getBoundingClientRect(),W=r.width,H=r.height,S=Math.min(W,H);return[(e.clientX-r.left)/W,(e.clientY-r.top)/H,S/W,S/H]};
   on(c,'pointerdown',e=>{const p=norm(e);if(Math.hypot((p[0]-ball[0])/p[2],(p[1]-ball[1])/p[3])<.12){drag=true;try{c.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()}});
   on(c,'pointermove',e=>{if(!drag)return;const p=norm(e),n=Math.ceil(Math.hypot(p[0]-ball[0],p[1]-ball[1])/.01)||1;for(let k=1;k<=n;k++){const s=[ball[0]+(p[0]-ball[0])*k/n,ball[1]+(p[1]-ball[1])*k/n];if(!inside(s)){ball=s;draw();wrong('You touched the wall.');return}}ball=[p[0],p[1]];draw();
     if(Math.hypot(ball[0]-goal[0],ball[1]-goal[1])<.06)right()});on(c,'pointerup',()=>drag=false);later(draw,30);on(window,'resize',draw)},
 order(q,A){let k=0;grid4(q,A,(i,b)=>{if(b.classList.contains('done'))return;if(i===q.ord[k]){k++;b.classList.add('done');b.dataset.n=k;sfx('tap');if(k===q.ord.length)right()}else wrong()})},
 memory(q,A){A.innerHTML=`<div class="mem">${esc(q.seq)}</div>`;later(()=>{$('#qt').textContent=q.ask;A.innerHTML='';grid4(q,A,k=>k===q.c?right():wrong())},2600*DIFF[G.diff].time)},
 multi(q,A){A.classList.add('g3');const got=new Set();q.grid.forEach((t,k)=>{const b=btn(t,'cell');b.onclick=()=>{if(got.has(k))return;if(!q.ok.includes(k)){wrong();return}got.add(k);b.classList.add('done');sfx('tap');if(!q.done&&got.size===q.ok.length)right()};A.appendChild(b)});
   if(q.done){const d=btn('DONE','go wide');d.onclick=()=>got.size===q.ok.length?right():wrong('You missed some.');A.appendChild(d)}},
 dodge(q,A){A.classList.add('field');let hops=0;q.a.forEach((t,k)=>{const b=btn(t);if(k===q.c){b.classList.add('run');const hop=()=>{const r=A.getBoundingClientRect();b.style.left=(5+rnd()*60)+'%';b.style.top=(5+rnd()*65)+'%';hops++;sfx('pop')};
     b.onpointerenter=e=>{if(e.pointerType==='mouse'&&hops<5)hop()};b.onpointerdown=e=>{e.preventDefault();if(hops<2){hop();return}right()};b.style.left='60%';b.style.top='60%'}else b.onclick=()=>wrong();A.appendChild(b)})},
 dot(q,A){grid4(q,A,()=>wrong());const d=document.createElement('button');d.className='tinydot';d.setAttribute('aria-label','A tiny dot');d.onclick=()=>right();$('#card').appendChild(d);G.off.push(()=>d.remove())},
 drag(q,A){A.classList.add('field');A.innerHTML=`<span class="tgt" aria-hidden="true">🐭</span><button class="piece" aria-label="Cheese">🧀</button>`;const pc=A.querySelector('.piece'),tg=A.querySelector('.tgt');let dx=0,dy=0,dr=false;
   on(pc,'pointerdown',e=>{dr=true;const r=pc.getBoundingClientRect();dx=e.clientX-r.left;dy=e.clientY-r.top;try{pc.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
   on(pc,'pointermove',e=>{if(!dr)return;const a=A.getBoundingClientRect();pc.style.left=(e.clientX-a.left-dx)+'px';pc.style.top=(e.clientY-a.top-dy)+'px'});
   on(pc,'pointerup',()=>{dr=false;const a=pc.getBoundingClientRect(),b=tg.getBoundingClientRect();if(Math.hypot(a.left+a.width/2-b.left-b.width/2,a.top+a.height/2-b.top-b.height/2)<60)right();else{pc.style.left='';pc.style.top=''}})},
 evens(q,A){const roll=()=>{const ev=rnd()*4|0;A.innerHTML='';for(let k=0;k<4;k++){const n=k===ev?2*(1+rnd()*49|0):2*(rnd()*50|0)+1;const b=btn(String(n));b.onclick=()=>n%2===0?right():wrong();A.appendChild(b)}};roll();every(roll,950)}};
/* ---------- controls ---------- */
function bind(){$('#qn').onclick=()=>{if(G.hitNum&&!G.busy)right()};
  $('#bSkip').onclick=()=>{if(G.busy||G.skips<=0)return;G.skips--;G.usedSkip=true;sfx('pop');toast('Skipped.');clearQ();next()};
  $('#bHint').onclick=()=>{if(G.busy||!EGH.has(G.hints)||G.hinted===G.i)return;G.hints=EGH.take(G.hints);G.hinted=G.i;G.usedHint=true;sfx('hint');hud();toast('Hint: '+QS[G.i].h,5200)};
  $('#bQuit').onclick=()=>{modal(`<h2>Leave the quiz?</h2><p>You are on question ${G.i+1}. Leaving ends this run.</p><div class="row2"><button class="alt" id="oX">Keep going</button><button class="big" id="oL">Leave</button></div>`);$('#oX').onclick=closeModal;$('#oL').onclick=()=>{closeModal();clearQ();titleV()}};
  addEventListener('keydown',e=>{if($('#game').hidden||!$('#ov').hidden||e.target.closest('input'))return;const k='1234'.indexOf(e.key);if(k>=0){const b=$$('#ans .ab')[k];if(b)b.click()}})}
function boot(){bind();titleV()}
