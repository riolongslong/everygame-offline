/* ===== the shared engine for the two-player games in src/duo =====
   A game is an object GAME: init(G,o) fills a plain JSON state; turn(G) is 0, 1 or 2 (both at once);
   move(G,m,s) checks and applies a move for seat s (false = not allowed; may return frames to animate);
   over(G) is null or {w:0|1|-1}; ai(G,l) picks the computer's move (always seat 1); hint(G,s); draw(el,G,s,can).
   Chance comes only from rnd(G), so both phones in a party work out exactly the same game from the same moves. */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const clamp=(v,a,b)=>v<a?a:v>b?b:v,wait=ms=>new Promise(r=>setTimeout(r,ms)),sfx=n=>{try{RG.sfx(n)}catch(e){}},buzz=n=>{try{RG.buzz(n)}catch(e){}};
const ld=(k,d)=>{try{return JSON.parse(localStorage.getItem('eg.'+GAME.id+'.'+k))??d}catch(e){return d}},sv=(k,v)=>{try{localStorage.setItem('eg.'+GAME.id+'.'+k,JSON.stringify(v))}catch(e){}};
function rnd(G){G.r=G.r+0x6D2B79F5|0;let t=Math.imul(G.r^G.r>>>15,1|G.r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const ri=(G,n)=>Math.floor(rnd(G)*n),mix=(G,a)=>{for(let i=a.length-1;i>0;i--){const j=ri(G,i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
let G=null,U={mode:'cpu',lvl:'normal',seat:0,busy:false,tok:0,hints:3,first:0,mark:null,pass:-1,names:['You','Computer']},D=null,Q=[];
let tt=0;function toast(t,ms){const e=$('#toast');e.textContent=t;e.classList.add('in');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('in'),ms||2600)}
function modal(h,c){const o=$('#ov');o.innerHTML=`<div class="sh ${c||''}" role="dialog" aria-modal="true">${h}</div>`;o.hidden=false}
function shut(){$('#ov').hidden=true;$('#ov').innerHTML=''}
const seg=(id,L,v)=>`<div class="seg" id="${id}">${L.map(([k,n])=>`<button data-v="${k}" aria-pressed="${k===v}">${n}</button>`).join('')}</div>`;
function bseg(id,fn){$$('#'+id+' button').forEach(b=>b.onclick=()=>{$$('#'+id+' button').forEach(x=>x.setAttribute('aria-pressed',x===b));sfx('tap');fn(b.dataset.v)})}
/* whose eyes are we looking through */
const me=()=>U.hold!=null?U.hold:U.mode==='net'?U.seat:U.mode==='cpu'?0:(t=>t===2?(GAME.first2?GAME.first2(G):0):t)(GAME.turn(G));
const nm=s=>s===me()&&U.mode!=='two'?'You':U.names[s],net=()=>U.mode==='net';
function canAct(s){if(!G||U.busy||GAME.over(G)||!$('#ov').hidden)return false;const t=GAME.turn(G);return (t===2||t===s)&&(net()?s===U.seat:U.mode==='cpu'?s===0:true)}
function begin(seed,o,first){U.tok++;U.busy=false;U.hold=null;$('#bd').style.visibility='';U.mark=null;U.hints=3;U.past=[];Q=[];U.pass=-1;U.said=false;G={r:seed|0,n:0,f:first,lvl:o.lvl};GAME.init(G,o);if(GAME.seen){const u=GAME.seen(G);sv('seen',ld('seen',[]).filter(x=>!u.includes(x)).concat(u).slice(-GAME.keep))}shut();$('#toast').classList.remove('in');sfx('shuffle');GAME.fresh&&GAME.fresh();paint();next()}
/* GAME.seen(G) lists the questions or words of a round: the last GAME.keep are remembered and reach init as o.seen, oldest first.
   In a party both phones use the first player's list, so they still agree */
/* a game may offer one extra choice in its menu: GAME.opt {name, list [[value, label]], def}. It reaches init as o.opt, with o.rd counting rounds.
   In a party the first player's choice counts */
const optO=o=>{if(GAME.opt){o.opt=U.opt||GAME.opt.def;o.rd=ld('rd',0);sv('rd',o.rd+1)}if(GAME.seen)o.seen=ld('seen',[]);return o};
/* GAME.prac: the game has a practice mode. It is a game against the computer (mode 'cpu') with U.prac on: the game's own draw explains the moves,
   there are no hints to run out of, moves can be taken back, and no chips are paid */
const mode=()=>U.prac?'prac':U.mode;
function takeBack(){if(!U.prac||U.busy||!U.past.length)return;const g=JSON.parse(U.past.pop());U.tok++;U.said=false;U.mark=null;G=g.G;GAME.back&&GAME.back(g.x);sfx('flip');paint();next()}
function local(){if(net())leaveNet();U.names=U.mode==='cpu'?['You',GAME.bot||'Computer']:['Player 1','Player 2'];U.first=1-U.first;begin(Math.random()*2**32,optO({lvl:U.lvl,mode:U.mode}),U.mode==='cpu'?(GAME.meFirst?0:U.first):0)}
function paint(){if(!G)return;const s=me(),over=GAME.over(G),t=GAME.turn(G),sc=GAME.score?GAME.score(G):null;
  $('#pls').innerHTML=[0,1].map(i=>`<div class="pl${!over&&(t===i||t===2)?' on':''}" style="--c:var(--p${i})"><i></i><span>${esc(nm(i))}</span>${sc?`<b>${sc[i]}</b>`:''}</div>`).join('');
  $('#hintB').hidden=!!GAME.noHint||!!U.prac;$('#hintB').innerHTML='<span class="hw">Hint </span>💡'+EGH.n(U.hints);$('#hintB').disabled=!canAct(s)||!EGH.has(U.hints);$('#msg').textContent=GAME.msg(G,s,over);GAME.draw($('#bd'),G,s,canAct(s))}
async function act(m,s,from){if(!G||GAME.over(G))return false;const old=U.prac&&!from?JSON.stringify({G,x:GAME.keepBack?GAME.keepBack():0}):'',tok=U.tok,was=me(),fr=GAME.move(G,m,s);if(old&&fr!==false)U.past.push(old);if(fr===false){if(!from){sfx('error')}return false}
  G.n++;U.mark=null;if(net()&&!from)D.send({k:'m',g:U.g,n:G.n,s,m});if(Array.isArray(fr)&&GAME.anim){U.busy=true;await GAME.anim(fr,s);if(tok!==U.tok)return;U.busy=false}
  /* one phone, secret screens: stay on this player's view for a moment, then ask them to pass it over */
  if(U.mode==='two'&&GAME.secret&&me()!==was&&!GAME.over(G)){U.hold=was;U.busy=true;paint();await wait(GAME.holdMs??1100);if(tok!==U.tok)return;U.hold=null;U.busy=false;$('#bd').style.visibility='hidden'}
  paint();next();return true}
/* my own move, from the screen */
function go(m){const s=me();if(!canAct(s))return;act(m,s)}
function next(){const tok=U.tok,o=GAME.over(G);if(o){if(U.said)return;U.said=true;setTimeout(()=>tok===U.tok&&result(o),GAME.endWait||900);return}
  const t=GAME.turn(G);if(U.mode==='cpu'&&(t===1||t===2&&GAME.aiBoth&&GAME.aiBoth(G))){setTimeout(()=>{if(tok!==U.tok||GAME.over(G)||U.busy)return;const m=GAME.ai(G,U.lvl);if(m!=null)act(m,1,1)},GAME.think||750)}
  else if(U.mode==='two'&&GAME.secret){const s=me();if(U.pass!==s&&GAME.secret(G)){const was=U.pass;U.pass=s;if(was>=0||GAME.passFirst){$('#bd').style.visibility='hidden';modal(`<h2>${esc(U.names[s])}</h2><p>Pass the phone over. No peeking, ${esc(U.names[1-s])}!</p><button class="btn" id="ps">I'm ready</button>`);$('#ps').onclick=()=>{shut();$('#bd').style.visibility='';sfx('tap');paint()}}}}}
function result(o){const s=me(),R=GAME.result?GAME.result(G,s,o):null,w=o.w===-1?'A draw':U.mode==='two'?U.names[o.w]+' wins!':o.w===(net()&&U.seat<0?0:s)?'You win!':U.names[o.w]+' wins';
  const won=R?R.good:U.mode!=='two'&&o.w===s;sfx(won||U.mode==='two'?'fanfare':'lose');if(won&&!U.prac){buzz([30,40,60]);const st=ld('wins',0)+1;sv('wins',st);try{window.EGS&&EGS.earn(net()?15:{easy:5,normal:10,hard:20}[U.lvl],GAME.title)}catch(e){}}
  modal(`<h2>${esc(R?R.h:w)}</h2><p>${esc(R?R.p:GAME.score?GAME.score(G).join(' – '):'')}</p>${GAME.review?'<button class="btn" id="rv">Go over the game</button>':''}<button class="btn${GAME.review?' alt':''}" id="ag">Play again</button><button class="btn alt" id="lk">Look at the ${GAME.word||'board'}</button><button class="btn alt" id="mn">Menu</button>`);
  $('#ag').onclick=()=>{sfx('tap');net()?again():local()};$('#lk').onclick=()=>{shut();paint()};if($('#rv'))$('#rv').onclick=()=>{sfx('open');shut();GAME.review()};$('#mn').onclick=()=>{sfx('tap');menu()}}
function menu(){const pal=D&&D.ready()&&D.seat()>=0?D.names()[1-D.seat()]:'';
  modal(`<h1>${GAME.logo||esc(GAME.title)}</h1><p>${GAME.tag}</p><div class="lab">Play</div>${seg('sM',[['cpu',GAME.solo||'Vs computer'],...(GAME.prac?[['prac','Practice']]:[]),['two',GAME.prac?'Two players':'Two on this phone']],U.mode==='net'?'cpu':mode())}<div class="lab">${GAME.lvlName||'Level'}</div>${seg('sL',[['easy','Easy'],['normal','Normal'],['hard','Hard']],U.lvl)}${GAME.prac?`<p class="pn" id="pn" ${mode()==='prac'?'':'hidden'}>${GAME.prac}</p>`:''}${GAME.opt?`<div class="lab">${GAME.opt.name}</div><div class="opts" id="sO">${GAME.opt.list.map(([k,n])=>`<button data-v="${k}" aria-pressed="${k===(U.opt||GAME.opt.def)}">${n}</button>`).join('')}</div>`:''}
   <button class="btn" id="pl">Play</button>${G&&!GAME.over(G)?'<button class="btn alt" id="rs">Back to the game</button>':''}<button class="btn alt" id="hw">How to play</button>${pal?`<p style="margin:12px 0 0">Playing ${esc(pal)}? Press <b>Start with party</b>.</p>`:''}`,'menu');
  if(U.mode==='net')U.pick='cpu';else U.pick=mode();bseg('sM',v=>{U.pick=v;const n=$('#pn');if(n)n.hidden=v!=='prac'});bseg('sL',v=>{U.lvl=v;sv('lvl',v)});if(GAME.opt)bseg('sO',v=>{U.opt=v;sv('opt',v)});
  $('#pl').onclick=()=>{sfx('tap');const m=U.pick;if(net())leaveNet();U.prac=m==='prac';U.mode=U.prac?'cpu':m;sv('mode',m);local()};if($('#rs'))$('#rs').onclick=()=>{shut();paint()};$('#hw').onclick=help}
function help(){modal(`<h2>How to play</h2><ul>${GAME.help.map(h=>`<li>${h}</li>`).join('')}<li><b>Party:</b> you each play on your own phone. Press Start with party.</li></ul><button class="btn" id="ok">Got it</button>`);$('#ok').onclick=()=>{sfx('tap');G&&!GAME.over(G)&&G.n?(shut(),paint()):menu()}}
function hint(){const s=me();if(!canAct(s)||!EGH.has(U.hints))return;const h=GAME.hint(G,s);if(!h){toast('No hint for this one.');return}if(!h.free)U.hints=EGH.take(U.hints);U.mark=h;sfx('hint');paint();toast(h.t,3600)}
/* ---------- party: the friend on their own phone ---------- */
function again(){if(EGParty.members().length<2||!D.ready()){toast('Waiting for your party…');return}EGParty.start()}
function host(){if(D.seat()!==0||!D.ready())return;U.first=1-U.first;const m={k:'go',g:Date.now()%1e9,seed:(Math.random()*2**32)|0,o:optO({lvl:U.lvl,mode:'net'}),f:U.first};D.send(m);join(m)}
function join(m){U.prac=false;U.mode='net';U.g=m.g;U.seat=D.seat();U.names=D.names();begin(m.seed,m.o,m.f);if(U.seat>=0)toast(`You're playing ${U.names[1-U.seat]}!`);else toast(U.names.join(' v ')+'. You are watching.')}
function leaveNet(){U.mode='cpu';G=null;Q=[];U.tok++}
function pump(){if(!net()||U.busy||!Q.length||!G)return;const x=Q.shift();if(!GAME.loose&&x.n!==G.n+1&&GAME.turn(G)!==2){if(x.n>G.n)D.send({k:'hi'});return}act(x.m,x.s,1)}
setInterval(pump,60);
(function hook(n){if(!window.EGParty){if(n<80)setTimeout(()=>hook(n+1),250);return}if(!EGParty.active)return;document.body.classList.add('pty');D=EGParty.duel({fast:['s','i']});let gone=0;
  D.on(m=>{if(!m)return;if(m.k==='go')join(m);else if(m.k==='m'&&net()&&m.g===U.g)Q.push(m);else if(m.k==='l'&&net()&&m.g===U.g)GAME.live&&GAME.live(m.d);else if((m.k==='s'||m.k==='i')&&net()&&m.g===U.g){if(GAME.rt)liveMsg(m)}
    else if(m.k==='hi'&&net()&&G&&U.seat>=0&&!U.busy)D.send({k:'sync',g:U.g,G,q:G.n});
    else if(m.k==='sync'&&(!net()||m.g!==U.g||m.q>G.n)){U.prac=false;U.mode='net';U.g=m.g;U.seat=D.seat();U.names=D.names();U.tok++;U.busy=false;Q=[];G=m.G;U.said=false;U.hints=3;shut();GAME.fresh&&GAME.fresh();paint();next();toast('Back in the game')}});
  D.onStart(host);D.onRoster(()=>{if(net())U.names=D.ready()?D.names():U.names;if($('#ov .menu'))menu()});/* back after a reload: keep asking for a while, as the connection may take a moment */
  let hn=0;const hi=setInterval(()=>{if(net()||++hn>15)return clearInterval(hi);if(D.ready())D.send({k:'hi'})},1500);
  setInterval(()=>{if(!net())return;if(D.ready())gone=0;else if(++gone===6){toast('Your friend has left the game.',4000);leaveNet();menu()}},1000)})(0);
function boot(){U.lvl=ld('lvl','normal');if(GAME.opt){U.opt=ld('opt',GAME.opt.def);if(!GAME.opt.list.some(x=>x[0]===U.opt))U.opt=GAME.opt.def}U.mode=ld('mode','cpu');document.title=GAME.title;$('#wm').textContent=GAME.title;$('#wm').classList.toggle('long',GAME.title.length>10);$('#wm').classList.toggle('xl',GAME.title.length>12);$('#snd').appendChild(RG.button());$('#hintB').onclick=hint;$('#helpB').onclick=()=>{sfx('tap');help()};$('#menuB').onclick=()=>{sfx('tap');menu()};
  addEventListener('resize',()=>G&&GAME.draw($('#bd'),G,me(),canAct(me())));const m=U.mode;U.mode='cpu';U.names=['You',GAME.bot||'Computer'];G={r:7,n:0,f:0,lvl:U.lvl};GAME.init(G,{lvl:U.lvl,mode:'cpu'});paint();U.demo=G;G=null;U.prac=m==='prac'&&!!GAME.prac;U.mode=m==='prac'?'cpu':m;menu()}
