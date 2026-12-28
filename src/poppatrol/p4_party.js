/* =================== TOGETHER, IN A PARTY ===================
   One map for everybody. The first player's phone (host) runs the game; every other phone runs the same rules from what it was last told, so it looks smooth, and is put
   right three times a second. What people do goes to the host as orders. If the host goes, the next in line carries on from what it knows. */
const CO={on:false,host:false,A:null,g:0,last:0,seen:0,cols:['#ffe14a','#7fe0ff','#ff8ac0','#8af07a','#ffa04a','#c9a2ff','#ffffff','#ff6a5a'],
  col:i=>CO.cols[(i||0)%8],name:i=>S&&S.who&&S.who[i]?S.who[i].n:'Somebody',
  /* begin a new one: only the host decides the map and the level */
  begin(){const A=CO.A,h=A.here();if(h.length<2)return;if(h[0].id!==A.me){CO.want=Date.now();return}const who=h.map(m=>({id:m.id,n:m.name}));fair=true;const mp=open_(K.map)?K.map:0;S=makeGame({d:diff,map:mp,seed:Math.floor(Math.random()*2147483647),kinds:KINDS});S.who=who;S.me=0;const c=Math.round(S.cash*share(S)/5)*5;S.pu=who.map(()=>c);S.cash=c;S.auto=0;S.sp=1;CO.g=Date.now()%1e9;CO.ep=1;CO.open(true);CO.tell(true)},
  open(host){CO.on=true;CO.host=host;fair=true;S.cl=host?0:1;speed=S.sp||1;begin();CO.A.joined();purses();note(`<span><b>${MAPS[S.map].n}, ${S.d}.</b> Your own money, your own defenders. Hold the line together.</span>`)},
  /* everything a phone needs to carry on */
  pack(){return{g:CO.g,ep:CO.ep,m:S.map,d:S.d,s:S.seed,rs:S.rs,w:S.who,pu:S.pu,l:S.lives,lo:S.lost,r:S.round,t:S.t,rt:S.rt,ru:S.running?1:0,ov:S.over?1:0,wn:S.won?1:0,pp:S.popped,id:S.id,cd:S.cd,au:S.auto,sp:S.sp,ln:S.lane||0,q:S.queue.map(q=>[Math.round(q[0]*100)/100,q[1],q[2]]),it:S.items,
    tw:S.tw.map(t=>[t.id,t.o,t.k,t.x,t.y,t.a,t.b,t.mode,t.spent,t.pops,Math.round(t.cd*100)/100,Math.round(t.roll*10)/10]),
    b:S.bals.filter(b=>!b.dead).map(b=>[b.id,b.k,b.w,Math.round(b.d*10)/10,b.hp,b.max,Math.round(b.fz*100)/100,Math.round(b.st*100)/100,b.sl,Math.round(b.slT*10)/10,b.g,b.o,b.fi>0?Math.round(b.fi*10)/10:0,b.dot||0,Math.round((b.dotT||0)*10)/10,Math.round((b.dotN||0)*100)/100,b.dotp||0,b.br||0])}},
  tell(){CO.last=performance.now();CO.A.send({k:'s',s:CO.pack()})},
  /* what the host said, put into this phone's game */
  take(p,from){if(CO.on&&CO.g===p.g&&p.ep<CO.ep)return;if(CO.host&&CO.g===p.g){if(p.ep===CO.ep&&CO.A.me<from)return;CO.host=false;S.cl=1}CO.ep=p.ep;CO.boss=from;CO.seen=performance.now();const fresh=!S||!CO.on||CO.g!==p.g;if(fresh){if(p.ov)return;CO.g=p.g;S=makeGame({d:p.d,map:p.m,seed:p.s,kinds:KINDS})}const me=p.w.findIndex(w=>w.id===CO.A.me);if(me<0){if(fresh)S=null;CO.A.send({k:'hi'});return}
    const was={ru:S.running,r:S.round,cash:S.cash,n:S.tw.length},old=new Map(S.bals.map(b=>[b.id,b]));Object.assign(S,{who:p.w,pu:p.pu,me,cash:p.pu[me],lives:p.l,lost:p.lo,round:p.r,rt:p.rt,running:!!p.ru,popped:p.pp,id:p.id,cd:p.cd,auto:p.au,sp:p.sp,lane:p.ln,rs:p.rs,queue:p.q,items:p.it});
    const tw=new Map(S.tw.map(t=>[t.id,t]));let ch=p.tw.length!==S.tw.length;S.tw=p.tw.map(a=>{const t=tw.get(a[0])||(ch=true,{id:a[0],aim:-Math.PI/2,kick:0,cd:a[10],roll:a[11]});if(t.a!==a[5]||t.b!==a[6])ch=true;Object.assign(t,{o:a[1],k:a[2],x:a[3],y:a[4],a:a[5],b:a[6],mode:a[7],spent:a[8],pops:a[9]});return t});if(ch)tune(S);const m=M(S);
    S.bals=p.b.map(a=>{const o=old.get(a[0]);let d=a[3];if(o&&Math.abs(o.d-d)<60)d=o.d+(d-o.d)*.35;const q=at(m.way[a[2]],d);return{id:a[0],k:a[1],w:a[2],d,x:q[0],y:q[1],hp:a[4],max:a[5],fz:a[6],st:a[7],sl:a[8],slT:a[9],g:a[10],o:a[11],fi:a[12],dot:a[13],dotT:a[14],dotN:a[15],dotp:a[16],br:a[17]}});
    if(fresh){CO.open(false)}speed=S.sp||1;if(ch&&!fresh){for(const t of S.tw)if(!tw.has(t.id))FX.push({k:'land',x:t.x,y:t.y,t:0,l:.35});panel()}
    if(!fresh&&was.ru&&!S.running&&!p.ov){FX=FX.filter(f=>f.k!=='ray');sfx('coin');roundOver(S.round,0)}if(!was.ru&&S.running&&!fresh){sfx('whistle');banner('Round '+S.round,'',750);note('');tip=null}purses();
    if(p.ov&&!S.over){S.over=true;S.won=!!p.wn;hud();S.won?won():lost()}},
  order(o){if(CO.host)CO.obey(o,0);else(EGParty.sure||((c,m)=>EGParty.send(c,m)))('pp:'+EGParty.game,o)},
  obey(o,i){if(!S||!CO.host||S.pu[i]==null)return;S.cash=S.pu[i];S.act=i;const t=o.t&&S.tw.find(t=>t.id===o.t&&t.o===i);if(o.a==='put')put(S,o.k,o.x,o.y);else if(o.a==='up'&&t)upgrade(S,t,o.w);else if(o.a==='sell'&&t)sell(S,t);else if(o.a==='mode'&&t)t.mode=o.m|0;S.pu[i]=S.cash;S.act=0;
    if(o.a==='gift'&&o.to!==i&&S.pu[o.to]!=null&&S.pu[i]>=100){S.pu[i]-=100;S.pu[o.to]+=100;const s=CO.name(i)+' gave '+CO.name(o.to)+' 100';CO.A.send({k:'say',s});toast(s)}
    else if(o.a==='start'){if(S.running)S.auto=S.auto?0:1;else CO.go()}else if(o.a==='speed')S.sp=speed=S.sp%3+1;else if(o.a==='pow')power(S,o.k);S.cash=S.pu[S.me];purses();panel();hud();CO.tell()},
  go(){if(S.over||S.running||!S.tw.length)return;if(startRound(S)){sfx('whistle');banner('Round '+S.round,'',750);note('');tip=null}},
  tick(now){if(CO.host){if(S.auto&&!S.running&&!S.over&&S.round){CO.wait=(CO.wait||now);if(now-CO.wait>900){CO.wait=0;CO.go();CO.tell()}}else CO.wait=0;if(now-CO.last>(S.running?330:1500))CO.tell();S.cash=S.pu[S.me];if(HU.pu!==S.pu.join()){HU.pu=S.pu.join();purses()}}else S.cash=S.pu[S.me]},
  menu(){openOv(`<h2>Together</h2><div class="bd"><p>The game carries on while this is open.</p><button class="go" id="res2">Back to it</button><div class="row"><button class="b2" id="gd">Guide</button><button class="b2" id="lv">Leave the game</button></div></div>`);TAP('#res2',()=>{$('#ov').hidden=true});TAP('#gd',()=>guide(null,()=>{scr='play';$('#ov').hidden=true}));TAP('#lv',()=>home())},
  leave(){const w=CO.on;CO.on=false;if(w&&CO.A)CO.A.send({k:'bye'});CO.host=false;S=null;const p=$('#purses');if(p)p.remove()},
  done(win){if(CO.host)CO.tell();CO.end={g:CO.g,host:CO.host,win,p:S.who.map((w,i)=>[w.id,S.tw.filter(t=>t.o===i).reduce((a,t)=>a+t.pops,0)])};const p=$('#purses');if(p)p.remove()},
  /* nothing heard for a few seconds from the phone that runs it: the next in line carries on (each waits a little longer than the one before) */
  watch(){if(!CO.on||CO.host||!S||S.over||document.hidden||!EGParty.connected())return;const L=CO.A.here().filter(m=>m.id!==CO.boss&&S.who.some(w=>w.id===m.id)),i=L.findIndex(m=>m.id===CO.A.me);if(i>=0&&performance.now()-CO.seen>4500+i*2500){CO.host=true;CO.ep++;CO.boss=CO.A.me;S.cl=0;toast('This phone runs the game now.');CO.tell()}},
  /* people come and go */
  roster(){const A=CO.A,h=A.here();if(!CO.on){if(h.length>1&&scr==='home')A.send({k:'hi'});return}if(S.over)return;if(!h.length)return;
    if(CO.host){for(const m of h)if(!S.who.some(w=>w.id===m.id)&&S.who.length<8){const c=Math.round(LV[S.d].cash*share(S)/5)*5+S.round*40;S.who.push({id:m.id,n:m.name});S.pu.push(c);toast(m.name+' has joined in.')}CO.tell()}},
  init(){if(CO.A||!window.EGParty||!EGParty.arena||!EGParty.active)return;const A=CO.A=EGParty.arena('One map, everybody\'s defenders. Hold the line together.');A.on((m,from)=>{if(!m)return;if(m.k==='s'){if(from!==A.me)CO.take(m.s,from)}else if(m.k==='hi'){if(CO.host&&S&&!S.over)CO.roster()}else if(m.k==='say')toast(m.s)});
    const hear=(o,from)=>{if(!CO.host||!S)return;const i=S.who.findIndex(w=>w.id===from);if(i>=0)CO.obey(o,i)};if(EGParty.onSure)EGParty.onSure('pp:'+EGParty.game,hear);else EGParty.on('pp:'+EGParty.game,hear);
    A.onRoster(()=>CO.roster());A.onStart(()=>{if(CO.on){CO.on=false;const p=$('#purses');if(p)p.remove()}CO.begin()});setTimeout(()=>CO.roster(),900);setInterval(()=>CO.watch(),500)}};
/* everybody's money, along the top of the map */
function purses(){let p=$('#purses');if(!CO.on||!S||!S.who)return;if(!p){p=document.createElement('div');p.id='purses';$('#wrap').append(p)}p.innerHTML=S.who.map((w,i)=>`<span style="--c:${CO.col(i)}"><i></i>${i===S.me?'You':w.n.replace(/[&<>"]/g,'')} <b>${num(S.pu[i])}</b></span>`).join('')}
/* the button on the last screen */
const coAgain=()=>CO.on?'<button class="go" id="coB">Play again together</button>':'';
(function wait(n){if(window.EGParty&&EGParty.active)CO.init();if(n<240)setTimeout(()=>wait(n+1),n<40?250:1500)})(0);
