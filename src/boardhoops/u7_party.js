/* ===================== COACH AGAINST COACH (a party) =====================
   Two people pick a starting five each from the same pool (shared/clubduel.js), then coach live. The first player's phone plays the possessions
   and sends each one with the state of the game; both screens act it out. The clock only stops for a timeout, half-time and the last play.
   Your own club is never touched: nothing is saved while DU is set, and home() reads it back. */
const DUL=['id','e','on','pf','out','gs',...LINE.filter(k=>!['gp','gs','pf'].includes(k))];
const subFor=(S,id)=>{const o=S.on.findIndex(z=>z.id===id);return o<0?null:S.L.filter(z=>!z.on&&z.pf<5&&!z.out).sort((x,y)=>raw(y.p)*slotOf(y.p,o)*(.6+y.e/250)-raw(x.p)*slotOf(x.p,o)*(.6+x.e/250))[0]};
const duSnap=G=>({q:G.q,clk:G.clk,pos:G.pos,n:G.n,over:G.over?1:0,sc:G.sc,s:G.s.map(S=>({to:S.to,run:S.run,mom:S.mom,q:S.q,ot:S.ot||0,tac:S.tac,auto:S.auto,on:S.on.map(z=>z.id),L:S.L.map(z=>DUL.map(k=>Math.round((+z[k]||0)*10)/10))}))});
function duTake(G,m){for(const k of['q','clk','pos','n','sc'])G[k]=m[k];G.over=!!m.over;m.s.forEach((x,i)=>{const S=G.s[i];for(const k of['to','run','mom','q','ot','auto'])S[k]=x[k];Object.assign(S.tac,x.tac);x.L.forEach(a=>{const z=S.L.find(z=>z.id===a[0]);if(z)DUL.forEach((k,j)=>z[k]=a[j])});S.on=x.on.map(id=>S.L.find(z=>z.id===id))})}
function duSend(E){if(DU.D.host)EGClub.send({k:'e',E,g:duSnap(LV.G),h:DU.hold&&{...DU.hold,left:Math.max(0,DU.hold.end-Date.now())}})}
/* one phone runs it: what either coach asks for lands here */
function duOrder(s,o){if(!LV||!DU)return;const G=LV.G,S=G.s[s],H=DU.hold,k=o[0];if(G.over)return;
  if(k==='tac'&&o[1]in S.tac)S.tac[o[1]]=o[2];else if(k==='swap'){if(swap(G,s,o[1],o[2])){duFeed(`${full(byId(o[2]))} comes on for ${full(byId(o[1]))}.`);LV.T.sync()}}
  else if(k==='auto')S.auto=o[1]?1:0;else if(k==='foul')G.foulNow=s+1;
  else if(k==='to'){if(!H&&S.to>0&&!DU.wantTo)DU.wantTo=s+1}
  else if(k==='talk'&&H&&H.t==='ht'&&!H.ok[s]){H.ok[s]=1;const mg=G.sc[s]-G.sc[1-s];if(o[1]==='calm')S.L.forEach(z=>z.e=Math.min(100,z.e+6));else if(o[1]==='fire')S.mom=Math.random()<(mg<0?.78:.35)?.9:-.4;else{const m=G.mine;G.mine=s;for(const a of advice(G))if(a.a==='def'||a.a==='att')S.tac[a.a]=a.v;G.mine=m}}
  else if(k==='ok'&&H&&H.t==='to')H.ok[s]=1;
  else if(k==='call'&&H&&H.t==='call'&&H.s===s){G.call={k:o[1],id:o[2],shot:o[3]};H.ok=[1,1]}
  if(H&&H.ok[0]&&H.ok[1])duHold(null);else duSend(null);paneV();bugV()}
function duFeed(t){LV.feed.unshift({h:1,t});EGClub.send({k:'f',t})}
function duHold(h){DU.hold=h?{...h,end:Date.now()+h.sec*1000,id:LV.G.n+h.t}:null;duSend(null);duShow()}
const duCalls=(G,s)=>{const S=G.s[s],by=f=>S.on.slice().sort((a,b)=>f(b.p.k)-f(a.p.k))[0],top=S.on.slice().sort((a,b)=>raw(b.p)-raw(a.p))[0],w=v=>v>=82?'a great look':v>=74?'a good look':v>=66?'a fair chance':'a long shot',sh=by(k=>k.thr),bg=by(k=>k.post),ru=S.on.filter(z=>z!==top).sort((a,b)=>(b.p.k.fin+b.p.k.ath)-(a.p.k.fin+a.p.k.ath))[0];
  return[['iso',top,null,'Clear out for '+top.p.l,`One on one: ${w((top.p.k.fin+top.p.k.mid+top.p.k.hnd)/3)}.`],['spot',sh,'three','Three for '+sh.p.l,`Off a screen: ${w(sh.p.k.thr)}.`],['post',bg,'post','Inside to '+bg.p.l,`Back to the basket: ${w(bg.p.k.post)}.`],['cut',ru,'rim','Lob for '+ru.p.l,`A cut behind the defence: ${w((ru.p.k.fin+ru.p.k.ath)/2)}.`]]};
/* what a stoppage looks like: the coach pane for a timeout, a sheet for half-time and the last play. It always ends by itself */
function duShow(){const H=DU.hold,D=DU.D,G=LV.G,me=D.seat;if(DU.sheet&&(!H||DU.sheet!==H.id)){DU.sheet=null;shut(true)}const l=$('#lln',LV.d);if(!H){l.textContent=G.over?'Final':'Play on.';return}if(DU.shown===H.id)return;DU.shown=H.id;
  if(H.t==='to'){sfx('whistle');LV.pane='coach';$$('[data-pn]',LV.d).forEach(x=>x.setAttribute('aria-pressed',x.dataset.pn==='coach'));paneV();return}if(me<0||H.t==='call'&&H.s!==me)return;DU.sheet=H.id;
  if(H.t==='ht'){const d=ov(`Half-time: ${G.sc[0]}–${G.sc[1]}`,`<p>What do you tell them?</p><div class="clu"><button data-tk="calm"><b>Keep doing it</b><span>Everyone gets a little breath back.</span></button><button data-tk="fire"><b>Raise your voice</b><span>A lift if they are losing. Risky if they are doing well.</span></button><button data-tk="tape"><b>Show them the tape</b><span>Your assistant picks the best attack and defence for the second half.</span></button></div>`,{fixed:1});$$('[data-tk]',d).forEach(b=>b.onclick=()=>{sfx('good');DU.sheet=null;shut();EGClub.order(['talk',b.dataset.tk])})}
  else{const O=duCalls(G,me),mg=G.sc[me]-G.sc[1-me],d=ov(`${mg<0?`Down ${-mg}`:mg?`Up ${mg}`:'All square'}, ${Math.ceil(G.clk)} seconds left`,`<p>Draw it up, coach.</p><div class="clu">${O.map((o,i)=>`<button data-cl="${i}"><b>${esc(o[3])}</b><span>${esc(o[4])}</span></button>`).join('')}</div>`,{fixed:1});$$('[data-cl]',d).forEach(b=>b.onclick=()=>{const o=O[+b.dataset.cl];sfx('good');DU.sheet=null;shut();EGClub.order(['call',o[0],o[1].id,o[2]])})}}
function duLine(){const H=DU&&DU.hold;if(!LV||!H)return;const s=Math.max(0,Math.ceil((H.end-Date.now())/1000)),n=DU.D.names,me=DU.D.seat,l=$('#lln',LV.d);l.textContent=(H.t==='to'?`Timeout, ${H.s===me?'you':n[H.s]}.`:H.t==='ht'?'Half-time.':H.s===me?'Your ball. Draw it up.':`${n[H.s]} is drawing one up.`)+' '+s}
/* called when a possession has been played out on the screen */
function duNext(L){const G=L.G,D=DU.D;if(DU.hold){duLine();if(D.host&&Date.now()>DU.hold.end)duHold(null);return}
  if(D.host){if(G.over){L.fin=1;setTimeout(duEnd,1200);return}const E=L.E;
    if(E&&E.end==='q2'&&!L.ht){L.ht=1;duHold({t:'ht',sec:20,ok:[0,0]});return}
    if(DU.wantTo){const s=DU.wantTo-1;DU.wantTo=0;if(timeout(G,s)){duFeed(`${D.names[s]} calls a timeout.`);duHold({t:'to',s,sec:15,ok:[0,0]});return}}
    const s=G.pos,mg=G.sc[s]-G.sc[1-s],key=G.q+':'+G.n;if(G.q>=4&&G.clk<=46&&G.clk>1&&mg<=2&&mg>=-4&&L.asked!==key){L.asked=key;duHold({t:'call',s,sec:12,ok:[0,0]});return}
    L.E=step(G);DU.dur=close5(G)?2.2:1.05;duSend(L.E)}
  else{const m=DU.Q.shift();if(!m){if(G.over&&L.E){L.fin=1;setTimeout(duEnd,900)}else if(performance.now()-DU.heard>6000)$('#lln',L.d).textContent=`Waiting for ${D.names[0]}…`;return}duTake(G,m.g);if(!m.E){duHeld(m.h);bugV();if(L.pane==='coach')paneV();return}L.E=m.E;DU.dur=(close5(G)?2.2:1.05)*(DU.Q.length>4?.3:DU.Q.length>1?.75:1)}
  L.t=0;L.dur=DU.dur*(L.E.end?1.2:1);note(L.E);L.T.scene(L.E,L.dur)}
function duHeld(h){DU.hold=h?{...h,end:Date.now()+h.left}:null;duShow()}
function duMsg(m){if(!DU||!LV)return;DU.heard=performance.now();if(m.k==='f'){LV.feed.unshift({h:1,t:m.t});return}if(m.k!=='e')return;
  /* a stoppage or a change of plan with nothing left to play first is shown at once */if(!m.E&&!DU.Q.length&&(DU.hold||LV.t>=1)){duTake(LV.G,m.g);duHeld(m.h);bugV();if(LV.pane==='coach')paneV()}else DU.Q.push(m)}
function duPlay(D){Z.my=Math.max(0,D.seat);for(const i of[0,1])Object.assign(team(i).tac,D.cfg[i]);Z.rot={...autoRot(Z.my),auto:1};const G=mkGame(0,1,{neutral:1});G.duel=1;G.mine=Z.my;G.edge=0;G.hints=3;DU={D,Q:[],hold:null,heard:performance.now(),dur:1};
  /* both benches start as their assistant would have them, so the two phones agree who is who */live(G);LV.d.classList.add('du');LV.t=1;if(D.seat<0)$('.ctl',LV.d).hidden=true;if(D.host)duSend(null)}
function duEnd(){if(!LV||!DU)return;const D=DU.D,G=LV.G,me=D.seat,s=Math.max(0,me),w=G.sc[0]>G.sc[1]?0:1,a=starOf(G.s[w]);cancelAnimationFrame(LV.raf);LV.d.remove();LV=null;shut(true);EGClub.end(G.sc,w);sfx(w===me?'fanfare':'lose');
  const d=ov(me<0?`${esc(D.names[w])} wins`:w===me?'You win':`${esc(D.names[w])} wins`,`<div class="fix"><div class="side">${badge(team(0),50)}<b>${esc(D.names[0])}</b></div><div class="mid"><b style="font-size:46px">${G.sc[0]}–${G.sc[1]}</b>${G.q>4?'OT':'Final'}</div><div class="side">${badge(team(1),50)}<b>${esc(D.names[1])}</b></div></div><p style="text-align:center;margin:10px 0">Player of the game: <b>${esc(full(a.p))}</b>, ${a.pts} points, ${a.reb} rebounds, ${a.ast} assists.</p>${boxT(G.s[s])}<br>${boxT(G.s[1-s])}<div class="row" style="margin-top:14px"><button class="btn p f" id="dua">Play again</button><button class="btn f" id="dub">${DU.had?'Back to my club':'Close'}</button></div>`,{fixed:1,wide:1});
  $('#dua',d).onclick=()=>{EGParty.start()};$('#dub',d).onclick=()=>EGClub.quit()}
EGClub.init({need:{PG:1,SG:1,SF:1,PF:1,C:1},gn:{PG:'Point guard',SG:'Shooting guard',SF:'Small forward',PF:'Power forward',C:'Centre'},sfx,
  cfg:()=>({att:'balanced',def:'man'}),value:id=>ovr(byId(id)),short:id=>byId(id).l,
  card:id=>{const p=byId(id),k=KEYS.filter(x=>x!=='sta').sort((a,b)=>p.k[b]-p.k[a]).slice(0,2);return`${face(p)}<span><b>${esc(sn(p))}</b><small>${k.map(x=>KN[x]+' '+p.k[x]).join('<br>')}</small></span>${rt(ovr(p))}`},
  setup:(c)=>{const f=(k,D,t)=>`<h3>${t}</h3><div class="ch">${Object.keys(D).map(x=>`<button type="button" data-o="${k}:${x}" aria-pressed="${c[k]===x}">${D[x].n}</button>`).join('')}</div><p class="why">${D[c[k]].d}</p>`;return f('att',ATT,'Attack')+f('def',DEF,'Defence')+'<p class="why">You can change both at any time during the game.</p>'},
  /* the made-up league, four good players for each place, and an even bench */
  build(seed,D){return EGParty.seeded(seed,()=>{FACE.clear();for(const k in FURL)delete FURL[k];newGame({team:0,lvl:'normal',start:1,name:'Coach'});for(const p of Z.P){p.inj=0;p.fit=100;p.mor=60}const L=Z.P.slice().sort((a,b)=>ovr(b)-ovr(a)),pool=[];
      POS.forEach((g,j)=>{const G=L.filter(p=>p.p===g).slice(0,14);shuf(G.slice(1)).slice(0,3).concat(G[0]).sort((a,b)=>ovr(b)-ovr(a)).forEach(p=>pool.push({id:p.id,g}))});
      const col=[['#c8102e','#ffffff'],['#1d4fb3','#ffd23f']];[0,1].forEach(i=>{const t=team(i);t.c='';t.n=D.names[i];t.ab=(D.names[i].replace(/[^A-Za-z0-9]/g,'').slice(0,3)||'P'+(i+1)).toUpperCase();t.k=col[i];t.tac={att:'balanced',def:'man',tempo:'even',glass:'even'}});
      return{pool,col:['#ff5a6e','#6f9bff']}})},
  squads(P){const got=new Map(P.map(p=>[p[1],p[0]]));for(const p of Z.P)p.t=got.has(p.id)?got.get(p.id):2;for(const g of POS){const B=Z.P.filter(p=>p.p===g&&!got.has(p.id)).sort((a,b)=>Math.abs(ovr(a)-67)-Math.abs(ovr(b)-67)||a.id-b.id);B[0].t=0;B[1].t=1}},
  on(v){if(v){if(!DU){save(true);DU={had:!!Z}}shut(true);if(LV){cancelAnimationFrame(LV.raf);LV.d.remove();LV=null}}},play(D){const had=DU.had;duPlay(D);DU.had=had},order:duOrder,msg:duMsg,
  left(who){if(LV){cancelAnimationFrame(LV.raf);LV.d.remove();LV=null}shut(true);if(who!==null)ov(`${esc(who)} has left`,'<p>That is the end of this one.</p><button class="btn p f" id="dub">Close</button>',{fixed:1})&&($('#dub').onclick=()=>EGClub.quit())},
  home(){DU=null;Z=null;FACE.clear();for(const k in FURL)delete FURL[k];try{const s=JSON.parse(localStorage.getItem(SAVE));if(s&&s.v===1){Z=s;reindex()}}catch(e){}shut(true);UI={tab:'hq',sub:{},tr:null,sp:'smart',sort:'pts',cf:null};render();scrollTo(0,0)}});
