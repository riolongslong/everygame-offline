/* ---------- input ---------- */
addEventListener('keydown',e=>{keys[e.key.length===1?e.key.toLowerCase():e.key]=1;if(e.key==='e'||e.key==='E')$('#useB').click();if(e.key==='r'||e.key==='R')$('#repB').click();if(e.key==='q'||e.key==='Q')$('#killB').click();if(e.key==='v'||e.key==='V')$('#ventB').click();if(e.key==='b'||e.key==='B')$('#sabB').click()});
addEventListener('keyup',e=>keys[e.key.length===1?e.key.toLowerCase():e.key]=0);
pointer(cv,{down(x,y){joy={on:true,x,y,dx:0,dy:0};const j=$('#joy');j.style.display='block';j.style.left=x+'px';j.style.top=y+'px'},
  move(x,y){if(!joy||!joy.on)return;let dx=x-joy.x,dy=y-joy.y;const l=Math.hypot(dx,dy);if(l>45){dx*=45/l;dy*=45/l}joy.dx=dx/45;joy.dy=dy/45;$('#joy b').style.transform=`translate(${dx}px,${dy}px)`},
  up(){if(joy)joy.on=false;$('#joy').style.display='none';$('#joy b').style.transform=''}});
/* ---------- loop ---------- */
let last=performance.now(),paused=false;function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(G&&!paused&&!G.over&&!G.meeting&&!G.cine&&($('#ov').hidden||working))step(dt);draw();requestAnimationFrame(loop)}
requestAnimationFrame(loop);
function menu(){paused=true;TITLE=!G||G.over;$('#app').classList.toggle('title',TITLE);openOv(`<h2 class="mh">Stow<b>away</b></h2><p>Eight aboard. One of them shouldn't be. Do your jobs, listen hard and vote them off, or be the one they're looking for.</p>
  <div class="lab">You are</div>${seg('rS',[['crew','Crew'],['imp','Stowaway'],['random','Surprise me']],roleChoice)}<div class="lab">Level</div>${seg('dS',DIFF,diff)}<p class="sm" id="dN"></p>
  <button class="go" id="play">${G&&!G.over?'New game':'Come aboard'}</button>${G&&!G.over?'<button class="go2" id="res">Carry on</button>':''}<button class="go2" id="how">How to play</button>`);const N={easy:'One clumsy stowaway. They lie badly.',normal:'One stowaway with a decent story.',hard:'Two stowaways, less light, better lies.'},NI={easy:'You have a partner, and the crew are slow to blame.',normal:'You are on your own. The crew listen well.',hard:'On your own, with a crew who miss very little.'},n=()=>$('#dN').textContent=(roleChoice==='imp'?NI:N)[diff];n();
  bindSeg('rS',v=>{roleChoice=v;SAVE.set('role',v);n()});bindSeg('dS',v=>{diff=v;SAVE.set('diff',v);n()});$('#play').onclick=()=>{sfx('tap');newGame()};if($('#res'))$('#res').onclick=()=>{paused=false;closeOv()};$('#how').onclick=()=>{sfx('tap');help()}}
function help(){openOv(`<h2>How to play</h2><ul><li><b>Move</b>: drag anywhere, or use WASD or the arrow keys.</li><li><b>Crew</b>: follow the arrow to your jobs and press <b>Use</b>. Find a body? Press <b>Report</b>. The red button in the Galley calls a meeting.</li>
  <li><b>In a meeting</b> people say where they were and who they saw. Honest crew remember. The stowaway makes it up, so listen for stories that don't fit.</li><li><b>You can talk too</b>: accuse, say who you saw, vouch for someone, ask where they were, or give your alibi. They weigh up what you say, and catch you if it isn't true.</li><li>Everyone votes. Tap a name, then <b>Vote</b>. Afterwards you see who voted for whom.</li>
  <li><b>Stowaway</b>: <b>Kill</b> when nobody is looking, slip through a <b>Duct</b>, or <b>Break</b> the lights or the core to split people up. If you're seen, they'll say so.</li><li>If the <b>core</b> fails, somebody has to steady it in time or the stowaway wins.</li><li>Crew win by finishing every job or getting every stowaway off. Every trip has its own twist.</li><li><b>With your party</b>, friends share the ship and the computer fills the rest.</li></ul><button class="go" id="bk">Got it</button>`);$('#bk').onclick=()=>{sfx('tap');G&&!G.over?(paused=false,closeOv()):menu()}}
$('#menuB').onclick=()=>{sfx('tap');menu()};
$('#hintB').onclick=()=>{if(!G||G.over)return;if(!EGH.has(G.hints))return toast('No hints left this game.');G.hints=EGH.take(G.hints);sfx('hint');
  if(G.me.imp){const lone=crewAlive().filter(q=>!alive().some(o=>o!==q&&!o.imp&&dist(o.x,o.y,q.x,q.y)<300));toast(lone.length?`${lone[0].n} is alone in ${roomAt(lone[0].x,lone[0].y)}.`:'Everyone is in pairs right now. Wait, or vent somewhere quiet.',3500)}
  else if(G.sab)toast(`Go to the ${FIX[G.sab.k][2]} and press Mend.`,3500);
  else{/* what your own eyes have told you, put together; never who it really is */const me=G.me,b=G.bodies.find(b=>!b.found);const K=me.know.find(k=>by(k.q).alive),f=Object.entries(me.tail).sort((a,b)=>b[1]-a[1])[0],t=me.tasks.find(t=>!t.done);toast(K?`You saw ${by(K.q).n} ${K.k==='kill'?'kill someone':'use a duct'}. Tell the others.`:b&&sees(me,b.x,b.y)?'There is a body right there. Report it!':f&&f[1]>9?`${by(+f[0]).n} has been close to you for a while. Stay near other people.`:t?`Next job: ${STATIONS[t.s][0].toLowerCase()}, in the ${STATIONS[t.s][1]}. Remember who you pass on the way.`:'Your jobs are done. Stay with someone, and remember who goes where.',4200)}};
/* ================= PARTY: friends aboard the same ship =================
   The first party player's device runs the ship: crew, stowaway, bodies, meetings and the count. Everyone moves their own
   character and sends where they are; kills, reports, tasks and votes go to the host. Empty places are filled by computer crew,
   and a friend who leaves is replaced by one. Messages: new, w (the ship), p (me), t (my tasks), kill, rep, meet, vote, say, res, end. */
const SP={on:false,host:false,PT:null,hid:null,last:0,sent:0,done:'',pr:0,g:0};
const spHere=()=>SP.PT?SP.PT.here():[],spP=id=>G.ppl.find(p=>p.rem===id);
function spFresh(){Object.assign(SP,{last:performance.now(),sent:0,done:'',pr:0});paused=false;$('#ov').classList.remove('tablet')}
function spHost(g){const h=spHere().slice(0,8);SP.on=SP.host=true;SP.g=g;SP.hid=SP.PT.me;spFresh();_new();
  G.ppl.forEach((p,i)=>{p.imp=false;if(h[i]){p.n=String(h[i].name).slice(0,12);if(h[i].id!==SP.PT.me)p.rem=h[i].id}});
  // most of the time a friend is the stowaway; otherwise one of the computer crew
  const n=LV[diff].imp,hum=h.map((_,i)=>i),bots=[0,1,2,3,4,5,6,7].filter(i=>i>=h.length);for(let k=0;k<n;k++){const from=(Math.random()<.75||!bots.length)&&hum.length>1?hum:bots.length?bots:hum;const i=from.splice(irand(0,from.length-1),1)[0];G.ppl[i].imp=true}
  G.ppl.forEach(p=>{p.kcd=Math.max(20,rest()*.6)});SP.PT.send({k:'new',g,d:diff,tr:G.trip,p:G.ppl.map(p=>({n:p.n,c:p.c,h:p.hair,m:p.imp?1:0,t:p.tasks.map(t=>t.s),id:p.me?SP.PT.me:p.rem||null}))});spReveal()}
function spGuest(m,from){const k=m.p.findIndex(p=>p.id===SP.PT.me);if(k<0){toast('The ship is full. You are in the next one.',4000);return}
  SP.on=true;SP.host=false;SP.g=m.g;SP.hid=from;spFresh();if(LV[m.d])diff=m.d;_new();if(TRIPS.some(t=>t.k===m.tr))G.trip=m.tr;G.M=null;
  G.ppl=m.p.map((q,i)=>Object.assign(G.ppl[i],{n:String(q.n).slice(0,12),c:/^#[0-9a-f]{6}$/i.test(q.c)?q.c:'#888888',hair:q.h,imp:!!q.m,me:i===k,rem:i===k?null:q.id||null,tasks:q.t.map(s=>({s:clamp(s|0,0,STATIONS.length-1),done:false})),kcd:20}));G.me=G.ppl[k];spReveal()}
function spReveal(){const imps=G.ppl.filter(p=>p.imp),fr=G.ppl.filter(p=>p.rem).map(p=>p.n);G.cine=null;boarded();reveal(G.me.imp?(imps.length>1?'Your partner is '+imps.filter(p=>!p.me).map(p=>p.n).join(', ')+'.':'Pick them off. Don\'t get caught.'):`Aboard with you: ${fr.join(', ')}`)}
const _new=newGame,_kill=kill,_meet=meeting,_tally=tally,_end=end,_check=checkEnd,_prog=taskProgress,_loop=loop,_show=showMeeting,_menu=menu,_sab=sabotage,_mend=mend,_vent=useVent;
newGame=function(){if(SP.on){if(SP.PT.can())SP.PT.start();else toast('Waiting for your party to reconnect…');return}_new()};
kill=function(k,v){if(!SP.on||SP.host)return _kill(k,v);SP.PT.send({k:'kill',v:v.i});k.kcd=rest()};
sabotage=function(k,p){if(!SP.on||SP.host)return _sab(k,p);SP.PT.send({k:'sab',w:k})};mend=function(p){if(!SP.on||SP.host)return _mend(p);if(G.sab)SP.PT.send({k:'fix',w:G.sab.k})};useVent=function(p,i){if(!SP.on||SP.host)return _vent(p,i);const j=VENTS[i][3][0];p.x=VENTS[j][0];p.y=VENTS[j][1]+20;SP.PT.send({k:'duct',i})};
meeting=function(who,body){if(!SP.on)return _meet(who,body);if(!SP.host){SP.PT.send({k:'rep',b:body?body.i:null});return}if(G.meeting||G.over)return;
  G.ppl.forEach(p=>p.vote=null);_meet(who,body);SP.PT.send({k:'meet',w:who.i,b:body?body.i:null,r:body?body.room:null,l:G.M.lines.map(([p,t])=>[p.i,t])});clearTimeout(SP.force);const g=G,t=G.t;SP.force=setTimeout(()=>{if(G===g&&G.meeting&&!G.votes&&G.t===t){if(G.vote==null)G.vote=-1;_tally()}},110000)};
/* a vote: friends send theirs to the host, who counts when everyone alive has voted */
tally=function(){if(!SP.on)return _tally();if(!SP.host){if(SP.voted!==G.lines&&G.vote!=null){SP.voted=G.lines;if(G.me.alive)SP.PT.send({k:'vote',v:G.vote});spWait()}return}if(G.vote==null)G.vote=-1;spWait();spCount()};
function spWait(){const b=$('#skipV'),v=$('#voteV');if(v)v.disabled=true;if(b){b.textContent='Waiting for the others…';b.disabled=true}}
function spCount(){if(!G.meeting||G.votes||G.cine)return;if(G.me.alive&&G.vote==null)return;if(G.ppl.some(p=>p.rem&&p.alive&&p.vote==null))return;_tally()}
showMeeting=function(){_show();if(!SP.on)return;if(G.me.alive){const f=document.createElement('form');f.className='say';f.innerHTML='<input maxlength="90" placeholder="Say something to the crew" aria-label="Say something to the crew" autocomplete="off"><button class="go2">Say</button>';$('#talk').after(f);
    f.onsubmit=e=>{e.preventDefault();const i=f.querySelector('input'),t=i.value.trim();if(!t)return;i.value='';SP.PT.send({k:'say',t});spSay(G.me,t)}}if(SP.host)spCount()};
function spSay(p,t){if(G.meeting)put([p,t])}
checkEnd=function(){if(!SP.on||SP.host)_check()};taskProgress=function(){return SP.on&&!SP.host?SP.pr:_prog()};
end=function(won,why){if(SP.on&&SP.host&&!G.over)SP.PT.send({k:'end',i:won===G.me.imp?1:0,why,st:G.story.slice(0,40)});_end(won,why)};
menu=function(){if(!SP.on||!G||G.over&&!SP.on)return _menu();openOv(`<h2>Party game</h2><p>You are aboard with ${esc(G.ppl.filter(p=>p.rem).map(p=>p.n).join(', ')||'the crew')}. The ship carries on while this is open.</p><button class="go" id="spB">${G.over?'Play again together':'Back to the ship'}</button><button class="go2" id="spL">Leave the game</button>`);
  $('#spB').onclick=()=>{sfx('tap');if(G.over)newGame();else{closeOv();if(G.meeting&&!G.cine)showMeeting()}};$('#spL').onclick=()=>{sfx('tap');spLeave('')}};
function spLeave(t){if(SP.on)SP.PT.send({k:'bye'});SP.on=SP.host=false;clearInterval(G.mtI);clearTimeout(SP.force);G.over=true;G.cine=null;G.meeting=false;$('#app').classList.remove('cine');$('#ov').classList.remove('tablet');_menu();if(t)toast(t,4000)}
function spGone(p){toast(p.n+' has left. The computer takes over.',3000);p.rem=null;p.path=[];p.task=p.fix=p.duct=null;p.wait=0;p.alarm=0;if(G.meeting)spCount()}
/* friends' devices: move yourself, glide the others, keep the buttons right */
function spFollow(dt){G.t+=dt;const me=G.me;let mx=0,my=0;if($('#ov').hidden)[mx,my]=on.input();G.sabCd=Math.max(0,G.sabCd-dt);if(G.sab&&G.sab.k==='core')G.sab.t=Math.max(0,G.sab.t-dt);if(G.trip!=null&&Math.floor(G.t*2)!==Math.floor((G.t-dt)*2)&&me.alive){visit(me.track,roomAt(me.x,me.y),G.t)}
  move(me,mx*230,my*230,dt,!me.alive);me.kcd=Math.max(0,me.kcd-dt);const k=1-Math.exp(-12*dt);for(const p of G.ppl){if(p.me||p.tx==null)continue;const far=dist(p.x,p.y,p.tx,p.ty);if(far>220){p.x=p.tx;p.y=p.ty}else{p.x+=(p.tx-p.x)*k;p.y+=(p.ty-p.y)*k}p.moving=p.mv;if(p.mv)p.walk+=dt*10;else p.walk=0}updateHUD()}
function spTick(dt){const now=performance.now();
  if(SP.host){const ids=spHere().map(m=>m.id);for(const p of G.ppl)if(p.rem){if(ids.includes(p.rem))p.off=0;else if((p.off=(p.off||0)+dt)>4)spGone(p)}
    if(now-SP.sent>75){SP.sent=now;SP.PT.send({k:'w',g:SP.g,p:G.ppl.map(p=>[Math.round(p.x),Math.round(p.y),p.face<0?-1:1,p.walk>0?1:0,p.alive?1:0,Math.round(p.kcd*10)/10]),b:G.bodies.map(b=>[Math.round(b.x),Math.round(b.y),b.i,b.found?1:0]),r:Math.round(_prog()*1000)/1000,s:G.sab?[G.sab.k,Math.round(G.sab.t*10)/10]:0,cd:Math.round(G.sabCd)})}return}
  if(now-SP.sent>75){SP.sent=now;const m=G.me;SP.PT.send({k:'p',x:Math.round(m.x),y:Math.round(m.y),f:m.face<0?-1:1,w:m.walk>0?1:0});const d=m.tasks.map(t=>t.done?1:0).join('');if(d!==SP.done&&/1/.test(d)){SP.done=d;SP.PT.sure({k:'t',d})}}
  if(now-SP.last>9000&&!G.over&&!spHere().some(m=>m.id===SP.hid))spLeave('The player running the ship has left, so the game ended.')}
loop=function(now){if(!SP.on)return _loop(now);const dt=Math.min(.05,(now-last)/1000);last=now;if(G&&!G.over){if(!G.meeting&&(!G.cine||G.cine.k==='caught')){if(SP.host)step(dt);else spFollow(dt)}spTick(dt)}draw();requestAnimationFrame(loop)};
function spMsg(m,from){if(!m||from===SP.PT.me)return;
  if(m.k==='new'){if(m.g===SP.g&&SP.on)return;spGuest(m,from);return}
  if(!SP.on||!G)return;
  if(SP.host){const p=spP(from);if(!p)return;
    if(m.k==='p'){if(!G.meeting&&!G.cine){const x=clamp(+m.x||0,60,2380),y=clamp(+m.y||0,60,1400);p.walk=m.w?p.walk+.8:0;p.moving=!!m.w;p.face=m.f<0?-1:1;p.x=x;p.y=y}}
    else if(m.k==='t')p.tasks.forEach((t,i)=>{if(String(m.d)[i]==='1')t.done=true});
    else if(m.k==='kill'){const v=G.ppl[m.v|0];if(v&&p.imp&&p.alive&&v.alive&&!v.imp&&p.kcd<=1&&dist(p.x,p.y,v.x,v.y)<150)_kill(p,v)}
    else if(m.k==='rep'){if(p.alive&&!G.meeting&&!G.cine&&!G.over){const b=m.b==null?null:G.bodies.find(b=>b.i===m.b&&!b.found);if(m.b==null||b)meeting(p,b)}}
    else if(m.k==='sab'){if(p.imp&&p.alive&&FIX[m.w])_sab(m.w,p)}
    else if(m.k==='fix'){if(G.sab&&G.sab.k===m.w&&p.alive&&dist(p.x,p.y,...FIX[m.w])<160)_mend(p)}
    else if(m.k==='duct'){const i=clamp(m.i|0,0,VENTS.length-1);if(p.imp&&p.alive&&dist(p.x,p.y,VENTS[i][0],VENTS[i][1])<120)_vent(p,i)}
    else if(m.k==='rk'){if(G.meeting&&p.alive&&!G.votes&&TALK.some(t=>t[0]===m.kind)&&!(p.talk&&p.talk.m===G.M.n&&p.talk.n>=5)){const q=m.q==null?null:clamp(m.q|0,0,7);if(q==null||by(q).alive&&q!==p.i)heardOut(p,m.kind,q)}}
    else if(m.k==='vote'){if(G.meeting&&p.alive){p.vote=m.v|0;spCount()}}
    else if(m.k==='say'){if(p.alive)spSay(p,String(m.t).slice(0,90))}
    else if(m.k==='bye')spGone(p);return}
  if(m.k==='say'){const p=spP(from);if(p&&p.alive)spSay(p,String(m.t).slice(0,90));return}
  if(from!==SP.hid)return;SP.last=performance.now();
  if(m.k==='w'&&m.g===SP.g){m.p.forEach((q,i)=>{const p=G.ppl[i];if(!p)return;if(!p.me){p.tx=q[0];p.ty=q[1];p.face=q[2];p.mv=!!q[3]}else if(G.meeting||G.cine)G.snap=1;
        if(p.alive&&!q[4]&&!G.meeting){p.alive=false;if(p.me){sfx('boom');buzz(80);on.kill(null,p)}else if(dist(G.me.x,G.me.y,p.x,p.y)<LV[diff].vis&&G.me.alive)sfx('bad')}if(p.me&&Math.abs(p.kcd-q[5])>1.5)p.kcd=q[5]});
      G.bodies=m.b.map(b=>({x:b[0],y:b[1],i:b[2],c:G.ppl[b[2]].c,found:!!b[3],room:roomAt(b[0],b[1])}));SP.pr=m.r;const s=m.s&&FIX[m.s[0]]?m.s:null;if(s&&!G.sab){G.sab={k:s[0],t:+s[1]||0};on.sab(s[0])}else if(!s&&G.sab){const k=G.sab.k;G.sab=null;if(!G.meeting)on.fixed(k,null)}else if(s)G.sab.t=+s[1]||0;G.sabCd=+m.cd||0}
  else if(m.k==='clank'){on.clank(String(m.r),null)}
  else if(m.k==='bs'){if(G.meeting&&G.lines){G.lines.splice(said,0,...m.l.map(([i,t])=>[G.ppl[i],String(t)]));G.mt=Math.max(G.mt||0,m.mt|0)}}
  else if(m.k==='meet'){const who=G.ppl[m.w|0],b=m.b==null?null:G.ppl[m.b];G.meeting=true;G.vote=null;G.votes=null;G.sab=null;G.lines=m.l.map(([i,t])=>[G.ppl[i],String(t)]);G.M={v:b?b.i:null,room:m.r?String(m.r):null,n:G.meets=(G.meets||0)+1,claims:[],lines:G.lines,a:G.t-30,t:G.t};on.meet(who,b?{i:b.i,room:G.M.room}:null)}
  else if(m.k==='res'){if(G.cine)cineEnd();showVotes(m.votes,m.out|0)}
  else if(m.k==='end'){if(Array.isArray(m.st))G.story=m.st;_end((G.me.imp?1:0)===m.i,String(m.why))}
  else if(m.k==='bye')spLeave('The player running the ship has left, so the game ended.')}
setInterval(()=>{if(SP.PT||!window.EGParty||!EGParty.arena||!EGParty.active)return;const A=EGParty.arena('Everyone aboard the same ship. One of you may be the stowaway.');
  // the ship and positions may be lost now and then; everything else must arrive
  SP.PT={me:A.me,here:A.here,can:A.can,start:A.start,sure:m=>EGParty.sure('ship',m),send:m=>m.k==='w'||m.k==='p'?A.send(m):EGParty.sure('ship',m)};
  A.on(spMsg);EGParty.onSure('ship',spMsg);A.onStart(m=>{const h=spHere();if(h[0]&&h[0].id===A.me)spHost(m.seed||1)})},300);
build('crew','Rookie');G.cine=null;$('#app').classList.remove('cine');paused=true;G.over=true;menu();
