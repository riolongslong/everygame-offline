/* =================== GAME DAY ===================
   Your games run on the season engine (r1_engine.js), one possession at a time, with a live feed and box score.
   At the big moments the ball is yours: attacking possessions, and defensive ones where you guard their scorer. */
let M=null;
const TWO=['driving layup','pull-up jumper','dunk in transition','floater in the lane','putback at the rim','turnaround in the post','alley-oop!','baseline jumper','reverse layup'],THREE=['three from the corner','step-back three','three off a screen','deep three!','three on the break'];
/* clock time inside a period: quarters in the academy and the pros, halves in college */
const clk=m=>{const ot=m>M.len,qm=ot?(m-M.len-1)%5:(m-1)%M.ql,s=((ot?4:M.ql-1)-qm)*60+(m*37)%60;return`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
const per=()=>M.min>M.len?'OT':(M.qn===2?'H':'Q')+Math.min(M.qn,Math.floor((Math.max(1,M.min)-1)/M.ql)+1),tag=()=>`${per()} ${clk(M.min)}`;
const wpick=(arr,w)=>{const ws=arr.map(w),t=ws.reduce((a,c)=>a+c,0);let x=Math.random()*t;for(let i=0;i<arr.length;i++){x-=ws[i];if(x<=0)return arr[i]}return arr[arr.length-1]};
/* a is the hub's agenda (a real fixture), or {ex:'g'|'rs'} for the all-star games */
function startGame(a){const L=myL(),l=L.l,C=LGS[l],p=meP();let us,op,home,kind,big=false,lists=null;syncMe();
  if(a.ex){const S2=a.ex==='g'?starSides(l):rookSides(l),ids=a.ex==='g'?sides(l).map(s=>L.as.sq[s.k]):L.as.rs,m=ids[0].includes(p.i)?0:1;us=S2[m];op=S2[1-m];lists=[ids[m],ids[1-m]];home=m===0;kind=a.ex==='g'?'All-star game':'Rising stars';big=true}
  else{us=myT();op=L.T[a.opp];home=a.home;kind=a.label;big=a.big}
  /* your shifts: spells on court of four possessions (six in a long game), end to end, and the last minute if you are trusted with it */
  const role=a.ex?'Starter':myRole(),ln=G.len||'normal',nS=Math.max(1,{short:2,normal:3,long:5}[ln]-(role==='Bench'?1:0)),nP=ln==='long'?6:4,shifts=[];for(let i=0;i<nS;i++){const w=(C.len-3)/nS,m=Math.max(1,Math.round(w*i+rnd(.15,.7)*w)+1);shifts.push({m,N:nP,os:Math.random()<.5?'us':'them'})}if(role!=='Bench'){shifts[shifts.length-1]={m:C.len-1,final:1,N:4,os:Math.random()<.5?'us':'them'}}
  const nO=shifts.reduce((q,x)=>q+x.N/2,0),nD=nO,mk=(T,ids,o)=>{if(!ids)return mkSide(l,T,o);const X=starTeam([...ids.filter(i=>i===p.i),...ids.filter(i=>i!==p.i)]),s=X.reduce((q,c)=>q+c.m,0),k=C.len*5/s;return mkSide(l,T,{...o,list:X.map(c=>({...c,m:c.m*k}))})};
  const U=mk(us,lists&&lists[0],{meUse:.5}),O=mk(op,lists&&lists[1],{});if(a.ex){U.off=O.off;U.def=O.def=O.off;O.off=U.off=0;U.def=O.def=0}
  M={a,l,opp:a.opp,home,kind,big,ex:a.ex,me:clubV(us,p.t),op:{...clubV(op,a.opp),str:Math.round(O.L.reduce((q,z)=>q+z.r*z.min,0)/(C.len*5))},us:0,them:0,min:0,rows:[],poss:shifts,pi:0,cnt:{us:0,them:0},len:C.len,qn:C.q,ql:C.len/C.q,end:C.len,
    st:{dunk:0,cross:0,stops:0,dposs:0},hints:L_().hints,ff:false,box:{us:U.L,them:O.L},S:{us:U,them:O},acc:{us:Math.random(),them:Math.random()},cfg:a.ex?{...C,b2:C.b2+.07,fr:.03}:C};
  M.rate={us:(C.pace-nO)/C.len,them:(C.pace-nD)/C.len};
  G.en0=G.energy;feedScreen();row({q:`${kind} · tip-off${a.ex?'':home?' · at home':' · away'}`});sfx('whistle');M.tick=setTimeout(run,700)}
const L_=()=>LEVEL[G.lvl];
const sbHTML=()=>`<div class="t"><i style="--k:${M.me.kit}"></i>${esc(M.me.code)}</div><div class="sc">${M.us}–${M.them}<small>${M.min>=M.len?(M.min>M.len?'Overtime':'Final'):M.min?tag():'Tip-off'}</small></div><div class="t">${esc(M.op.code)}<i style="--k:${M.op.kit}"></i></div>`;
function feedScreen(){A.innerHTML=`<div class="plate sb" id="sb">${sbHTML()}</div><div class="plate feed" id="fl">${M.rows.map(rowHTML).join('')}</div>
  <div class="mfoot three"><button class="gb grey sm" id="bxB">Box score</button><button class="gb grey sm" id="ffB">Skip ahead</button><button class="gb grey sm" id="simB">Sim to the buzzer</button></div>`;
  $('#ffB').onclick=()=>{M.skip=1;sfx('tap')};$('#simB').onclick=()=>{if(M.pi<M.poss.length&&!confirm('Sim the rest of the game without playing your minutes?'))return;simRest();sfx('tap')};
  $('#bxB').onclick=()=>{sfx('tap');sheet(`<h2>Box score</h2>${boxHTML(M)}<button class="gb full" data-x style="margin-top:10px">Back to the game</button>`);bindBox()};const fl=$('#fl');fl.scrollTop=fl.scrollHeight}
const rowHTML=r=>r.q?`<div class="q">${esc(r.q)}</div>`:`<div class="fr ${r.me?'me':''}"><span class="m">${r.m}</span><span>${r.html}</span><span class="s">${r.s||''}</span></div>`;
function row(r){M.rows.push(r);const fl=$('#fl');if(fl){fl.insertAdjacentHTML('beforeend',rowHTML(r));fl.scrollTop=fl.scrollHeight}const sb=$('#sb');if(sb)sb.innerHTML=sbHTML()}
/* ---------- the possessions you do not play ---------- */
function simPoss(side){const A1=M.S[side],B1=M.S[side==='us'?'them':'us'],ev={},hm=M.ex?0:(side==='us')===M.home?.011:-.011,pts=possess(A1,B1,M.cfg,LG(M.l),hm,ev),code=side==='us'?M.me.code:M.op.code,nm=p=>p.me?`<b>${esc(p.n)}</b>`:esc(p.n);M[side]+=pts;
  if(ev.k==='stl'&&(ev.by.me||ev.p.me))row({m:tag(),html:`${nm(ev.by)} steals from ${nm(ev.p)}`,s:`${M.us}–${M.them}`,me:1});
  else if(ev.blk&&(ev.blk.me||ev.p.me))row({m:tag(),html:`${nm(ev.blk)} blocks ${nm(ev.p)}`,s:`${M.us}–${M.them}`,me:1});
  if(pts){const what=ev.k==='ft'?`${ev.m} of ${ev.n} free throws`:(ev.three?pick(THREE):pick(TWO))+(ev.and?' and the foul':'')+(ev.as?` · assist ${nm(ev.as)}`:'');row({m:tag(),html:`${esc(code)} · ${nm(ev.p)} · ${what}`,s:`${M.us}–${M.them}`,me:ev.p.me||ev.as&&ev.as.me})}return pts}
function simRest(){const o=M.poss.slice(M.pi).reduce((q,x)=>q+x.N/2,0),rm=Math.max(1,M.end-M.min);M.rate.us+=o/rm;M.rate.them+=o/rm;M.ff=true;M.pi=M.poss.length}
function simMinute(){for(const side of['us','them']){M.acc[side]+=M.rate[side];while(M.acc[side]>=1){M.acc[side]--;simPoss(side)}}}
function run(){if(!M||!$('#fl'))return;clearTimeout(M.tick);
  if(M.min>=M.end){if(M.us!==M.them)return finalWhistle();M.end+=5;if(!M.ff)M.poss.push({m:M.end-1,final:1,N:4,os:Math.random()<.5?'us':'them'});row({q:'All square: overtime!'});sfx('whistle')}
  const P=!M.ff&&M.poss[M.pi];if(P&&M.min>=P.m){M.pi++;M.skip=0;row({m:tag(),html:P.final?`<b>${esc(surname())}</b> is on the floor for the finish…`:`<b>${esc(surname())}</b> checks in…`,me:1});M.tick=setTimeout(()=>playShift(P),900);return}
  M.min++;simMinute();
  if(M.min%M.ql===0&&M.min<M.len){const q=M.min/M.ql;row({q:q===M.qn/2?`Half-time · ${M.us}–${M.them}`:`End of Q${q} · ${M.us}–${M.them}`});sfx('whistle')}
  if(M.min===M.end)fullTime();
  const fast=M.ff||M.skip;M.tick=setTimeout(run,fast?16:M.min>M.len?110:75)}
const fullTime=()=>{row({q:`${M.min>M.len?'End of overtime':'Full time'} · ${M.us}–${M.them}`});sfx('buzzer')};
/* who is on court with you: one for each of the other positions, by their minutes */
function onCourt(){const pickFor=(box,slots,skip)=>{const out=[];for(const s of slots){const c=box.filter(z=>!skip(z)&&!out.includes(z)),same=c.filter(z=>z.pos===s),near2=c.filter(z=>Math.abs(POSX.indexOf(z.pos)-POSX.indexOf(s))===1);out.push(wpick(same.length?same:near2.length?near2:c,z=>z.min*z.min))}return out.map(z=>({...z,rid:box.indexOf(z)}))};
  return{us:pickFor(M.box.us,POSX.filter(p=>p!==G.pos),z=>z.me),th:pickFor(M.box.them,POSX,()=>false),meRid:M.box.us.findIndex(z=>z.me),avg:LG(M.l).avg}}
const secLeft=()=>{const m=Math.max(1,M.min),ot=m>M.len;return Math.max(60,((ot?4:M.ql-1)-(ot?(m-M.len-1)%5:(m-1)%M.ql))*60+(m*37)%60)};
function playShift(P){if(!M)return;const d=M.us-M.them,homeC=M.home?M.me:M.op,off=P.os==='us',big=P.final,sc=d===0?'all square':d>0?`up ${d}`:`down ${-d}`;
  startPoss({mode:'live',os:P.os,N:P.N,final:!!big,gclk:big?Math.round(rnd(42,58)):secLeft(),lineup:onCourt(),home:homeC,us:{kit:M.me.kit,code:M.me.code},them:{kit:M.op.kit,code:M.op.code},bug:{us:{code:M.me.code,kit:M.me.kit,pts:M.us},them:{code:M.op.code,kit:M.op.kit,pts:M.them},per:per(),clock:tag()},hints:M.hints,
    head:big?`Final minute: ${sc}`:M.big&&M.pi===1?M.kind:`${per()} · ${sc}`,sub:big?'Play it out to the buzzer.':`${off?'Your side has the ball':'You start on defence'}. ${P.N} possessions, end to end.`},res=>afterShift(res,P))}
function afterShift(res,P){if(!M)return;if(res.hintsLeft!=null)M.hints=res.hintsLeft;const me=M.box.us.find(p=>p.me),b4={pts:me.pts,ast:me.ast,reb:me.reb,stl:me.stl,blk:me.blk};
  for(const[side,rid,f,n]of res.ev||[]){const p=rid!=null&&M.box[side][rid];if(p&&f in p)p[f]+=n}M.us+=res.us||0;M.them+=res.them||0;const st=res.st||{},c=res.cnt||{us:0,them:0};M.cnt.us+=c.us;M.cnt.them+=c.them;for(const k of['dunk','cross','stops','dposs'])M.st[k]+=st[k]||0;feedScreen();
  if(res.sim||!res.st){if(c.us+c.them<P.N){const o=(P.N-c.us-c.them)/2,rm=Math.max(1,M.end-M.min);M.rate.us+=o/rm;M.rate.them+=o/rm}simRest();M.tick=setTimeout(run,200);return}
  const g=k=>me[k]-b4[k],bits=[['pts','point'],['ast','assist'],['reb','rebound'],['stl','steal'],['blk','block']].filter(([k])=>g(k)>0).map(([k,w])=>plur(g(k),w)),w=res.us-res.them;row({m:tag(),html:`<b>${esc(surname())}</b> · ${bits.join(', ')||'quiet spell'} · ${w>0?`won it ${res.us}–${res.them}`:w<0?`lost it ${res.us}–${res.them}`:`even, ${res.us}–${res.them}`}`,s:`${M.us}–${M.them}`,me:1});sfx(w>=0?'good':'bad');
  if(P.final){M.min=M.end;fullTime()}else M.min=Math.min(M.end-1,M.min+1);M.tick=setTimeout(run,800)}
/* ---------- the box score ---------- */
const COLS=[['MIN','min'],['PTS','pts'],['REB','reb'],['AST','ast'],['STL','stl'],['BLK','blk'],['FG',p=>`${p.fgm}-${p.fga}`],['3P',p=>`${p.tpm}-${p.tpa}`],['FT',p=>`${p.ftm}-${p.fta}`],['TO','to'],['PF','pf'],['+/−','pm']];
const BX0=()=>Object.fromEntries(['min',...LINE].map(k=>[k,0]));
function boxTable(L0){const tot=BX0();L0.forEach(p=>{for(const k in tot)tot[k]+=p[k]});const cell=(p,c)=>typeof c[1]==='function'?c[1](p):p[c[1]];
  return`<div class="bxw"><table class="bx"><tr><th>Player</th>${COLS.map(c=>`<th>${c[0]}</th>`).join('')}</tr>${L0.map(p=>`<tr class="${p.me?'me':''} ${p.start?'':'bench'}"><td>${esc(sn(p.n))}<span class="ps">${p.pos}</span></td>${COLS.map(c=>`<td>${cell(p,c)}</td>`).join('')}</tr>`).join('')}
    <tr class="tot"><td>Team</td>${COLS.map(c=>`<td>${c[1]==='pm'?'':cell(tot,c)}</td>`).join('')}</tr></table></div>
    <p class="mut" style="margin:4px 0 0;font-size:12px">FG ${tot.fga?Math.round(tot.fgm/tot.fga*100):0}% · 3P ${tot.tpa?Math.round(tot.tpm/tot.tpa*100):0}% · FT ${tot.fta?Math.round(tot.ftm/tot.fta*100):0}%</p>`}
function boxHTML(m){return`<div class="bxt" role="tablist"><button class="gb sm" data-bx="us" aria-pressed="true">${esc(m.me.name)}</button><button class="gb sm grey" data-bx="them" aria-pressed="false">${esc(m.op.name)}</button></div>
  <div id="bxp" data-us="${encodeURIComponent(boxTable(m.box.us))}" data-them="${encodeURIComponent(boxTable(m.box.them))}">${boxTable(m.box.us)}</div>`}
function bindBox(){$$('[data-bx]').forEach(b=>b.onclick=()=>{sfx('tap');$$('[data-bx]').forEach(x=>{const on=x===b;x.setAttribute('aria-pressed',on);x.classList.toggle('grey',!on)});const P=$('#bxp');P.innerHTML=decodeURIComponent(P.dataset[b.dataset.bx])})}
/* ---------- full time ---------- */
function finalWhistle(){clearTimeout(M.tick);const m=M,win=m.us>m.them,me=m.box.us.find(p=>p.me),xs=m.st,L=LG(m.l);
  // team totals come from the box, so your own possessions count in the advanced numbers too
  for(const[k,S1]of Object.entries(m.S)){const t=S1.t;for(const f of TK)if(f!=='gp'&&f!=='poss')t[TI[f]]=S1.L.reduce((a,z)=>a+(z[f]||0),0);t[1]+=m.cnt[k];t[2]=m[k]}
  endGame(m.S.us,m.S.them,LGS[m.l],Math.max(0,Math.round((m.min-m.len)/5)));const H=m.home?m.S.us:m.S.them,A1=m.home?m.S.them:m.S.us,s=m.home?[m.us,m.them]:[m.them,m.us],G1={h:m.a.home?meP().t:m.a.opp,a:m.a.home?m.a.opp:meP().t,H,A:A1,s,ot:m.min>m.len?1:0};
  let B={r:0,sp:0};if(m.ex){const first=m.S.us.T.c===(m.ex==='g'?starSides(m.l):rookSides(m.l))[0].c;saveEx(L,m.ex==='g'?'g':'rg',{H:first?m.S.us:m.S.them,A:first?m.S.them:m.S.us,s:first?[m.us,m.them]:[m.them,m.us]},NAMES.award[m.ex==='g'?'asmvp':'rsmvp'][m.l]);earn(5,'all-star weekend')}
  else{playDay(L,G1);B=bank(me,win,m.big,xs.cross*.08+xs.stops*.18);catchUp(L.l);if(win)earn(m.big?10:5,'game won');
    if(m.big||me.pts>=20)news(me.pts>=20?`${surname()} drops ${me.pts}`:`${m.me.name} ${win?'beat':'lose to'} ${m.op.name}`,`${m.big?m.kind+'. ':''}${m.me.name} ${m.us}–${m.them} ${m.op.name}. ${G.name}: ${plur(me.pts,'point')}, ${plur(me.reb,'rebound')}, ${plur(me.ast,'assist')}.`)}
  const top=L0=>L0.slice().sort((a,c)=>c.pts-a.pts)[0],tu=top(m.box.us),tt=top(m.box.them);save();M=null;const r=B.r;
  A.innerHTML=`<div class="plate pad" style="margin-top:8px"><div class="k" style="text-align:center">${esc(m.kind)}</div><div class="big ${win?'w':'l'}">${win?'WIN':'LOSS'}</div>
    <div class="plate sb" style="margin:6px 0"><div class="t"><i style="--k:${m.me.kit}"></i>${esc(m.me.code)}</div><div class="sc">${m.us}–${m.them}<small>${m.min>m.len?'After overtime':'Final'}</small></div><div class="t">${esc(m.op.code)}<i style="--k:${m.op.kit}"></i></div></div>
    <p class="mut" style="margin:2px 0 0;text-align:center;font-size:13px">Top scorers: ${esc(tu.n)} ${tu.pts} · ${esc(tt.n)} ${tt.pts}</p>
    <div class="k" style="margin-top:12px">Your game</div>
    <div class="statl"><div><b>${me.pts}</b>Points</div><div><b>${me.reb}</b>Rebounds</div><div><b>${me.ast}</b>Assists</div><div><b>${me.fgm}/${me.fga}</b>Shots</div></div>
    <div class="statl"><div><b>${me.stl}</b>Steals</div><div><b>${me.blk}</b>Blocks</div><div><b>${xs.stops}/${xs.dposs}</b>Stops</div><div><b>${me.pm>0?'+':''}${me.pm}</b>Plus-minus</div></div>
    ${m.ex?'':`<div class="statl"><div><b>${me.tpm}</b>Threes</div><div><b>${me.to}</b>Turnovers</div><div><b style="color:${r>=7?'var(--green)':r<5?'#ff8f8f':'#fff'}">${r}</b>Rating</div><div><b style="color:var(--acc)">+${B.sp}</b>Skill pts</div></div>`}
    <div class="k" style="margin-top:12px">Box score</div>${boxHTML(m)}
    <button class="gb full" id="cont" style="margin-top:10px">Continue</button></div>`;
  bindBox();sfx(win?'win':'lose');$('#cont').onclick=()=>{sfx('tap');m.ex?weekend():hub()}}
