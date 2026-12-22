/* =================== GAME DAY ===================
   The feed sims the game possession by possession with named players and a full box score.
   At the big moments the ball is yours: attacking possessions, and defensive ones where you guard their scorer. */
let M=null;
const TWO=['driving layup','pull-up jumper','dunk in transition','floater in the lane','putback at the rim','turnaround in the post','alley-oop!','baseline jumper','reverse layup'],THREE=['three from the corner','step-back three','three off a screen','deep three!','three on the break'];
const clk=m=>{const ot=m>48,qm=ot?(m-49)%5:(m-1)%12,s=((ot?4:11)-qm)*60+(m*37)%60;return`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
/* ---------- rosters: eight named players a club, kept in the save ---------- */
const POS5=['PG','SG','SF','PF','C'];
function roster(t,i){G.rost=G.rost||{};const k=t+'-'+i;if(G.rost[k])return G.rost[k];const c=G.world[t][i];let sd=7;for(const ch of c.code+c.name)sd=(sd*31+ch.charCodeAt(0))>>>0;
  const r=()=>(sd=(Math.imul(sd,1103515245)+12345)>>>0)/4294967296,used=new Set(),nums=new Set(),L=[];
  for(let j=0;j<8;j++){let n,u;do{n=FIRST[Math.floor(r()*FIRST.length)][0]+'. '+LAST[Math.floor(r()*LAST.length)]}while(used.has(n));used.add(n);do{u=Math.floor(r()*45)}while(nums.has(u));nums.add(u);
    L.push({n,num:u,pos:POS5[j%5],r:Math.round(c.str+(j<5?4:-5)+(r()-.5)*12)})}
  return G.rost[k]=L}
const BX0=()=>({min:0,pts:0,reb:0,ast:0,stl:0,blk:0,fgm:0,fga:0,tpm:0,tpa:0,ftm:0,fta:0,to:0,pf:0});
function boxLines(t,i,mine){const R=roster(t,i).map((p,j)=>({...p,...BX0(),start:j<5,id:j}));
  if(mine){const slot={PG:0,SG:1,SF:2}[G.pos]||0,o=R[slot];R[slot]={...o,n:G.name.split(' ').map((w,j,a)=>j<a.length-1?w[0]+'.':w).join(' '),num:G.num,r:ovr(),me:true}}
  // minutes: starters about 30, the bench shares the rest of 240
  let left=240;R.forEach((p,j)=>{if(p.start){p.min=p.me?ri(30,35):ri(30,36);left-=p.min}});const bench=R.filter(p=>!p.start),tot=left;bench.forEach((p,j)=>{p.min=j<bench.length-1?Math.round(tot*[.4,.33][j]):left;left-=p.min});return R}
/* the make rate that gives a club its expected points */
function makeRates(ppp){let lo=.2,hi=.85;for(let k=0;k<30;k++){const p2=(lo+hi)/2,p3=p2*.71,s=.36*3*p3+.64*2*p2,mp=.36*(1-p3)+.64*(1-p2),E=.09*1.44+.785*s/(1-.25*mp);if(E<ppp)lo=p2;else hi=p2}return{p2:lo,p3:lo*.71}}
function startGame(){const tie=myTie();let opp,home,kind;
  if(tie){const [h,a]=tie.pair;home=h===G.club;opp=home?a:h;kind=tie.stage}else{const f=fixture();home=f.home;opp=f.opp;kind='League'}
  const nO=ri(5,6)+(kind==='League'?0:1),nD=ri(3,4),slots=[];let guard=0;while(slots.length<nO+nD&&guard++<800){const m=ri(2,47);if(slots.every(x=>Math.abs(x-m)>=3))slots.push(m)}slots.sort((a,c)=>a-c);
  const sides=[...Array(nO).fill('o'),...Array(nD).fill('d')].sort(()=>Math.random()-.5);
  const T=TIERS[G.tier],pace=64+G.tier*8;
  M={opp,home,kind,me:{...myClub(),i:G.club},op:{...clubs()[opp],i:opp},us:0,them:0,min:0,rows:[],poss:slots.map((m,i)=>({m,side:sides[i]})),pi:0,
    st:{dunk:0,cross:0,stops:0,dposs:0},hints:L().hints,ff:false,end:48,pace,
    box:{us:boxLines(G.tier,G.club,true),them:boxLines(G.tier,opp,false)},acc:{us:Math.random(),them:Math.random()}};
  M.eUs=T.pts+(teamStr(G.club)-teamStr(opp))*.55+(home?2:-1);M.eThem=T.pts+(teamStr(opp)-teamStr(G.club))*.55+(home?-1:2);
  // the sim plays the possessions you don't
  M.rate={us:(pace-nO)/48,them:(pace-nD)/48};M.mk={us:makeRates(M.eUs/pace),them:makeRates(M.eThem/pace)};
  feedScreen();row({q:`${kind==='League'?'Tip-off':kind+' · tip-off'} · ${home?'at home':'away'}`});sfx('whistle');M.tick=setTimeout(run,700)}
const sbHTML=()=>`<div class="t"><i style="--k:${M.me.kit}"></i>${esc(M.me.code)}</div><div class="sc">${M.us}–${M.them}<small>${M.min>=48?(M.min>48?'Overtime':'Final'):M.min?`Q${Math.min(4,Math.floor((M.min-1)/12)+1)} · ${clk(M.min)}`:'Tip-off'}</small></div><div class="t">${esc(M.op.code)}<i style="--k:${M.op.kit}"></i></div>`;
function feedScreen(){A.innerHTML=`<div class="plate sb" id="sb">${sbHTML()}</div><div class="plate feed" id="fl">${M.rows.map(rowHTML).join('')}</div>
  <div class="mfoot three"><button class="gb grey sm" id="bxB">Box score</button><button class="gb grey sm" id="ffB">Skip ahead</button><button class="gb grey sm" id="simB">Sim to the buzzer</button></div>`;
  $('#ffB').onclick=()=>{M.skip=1;sfx('tap')};$('#simB').onclick=()=>{if(M.pi<M.poss.length&&!confirm('Sim the rest of the game without playing your possessions?'))return;simRest();sfx('tap')};
  $('#bxB').onclick=()=>{sfx('tap');sheet(`<h2>Box score</h2>${boxHTML(M)}<button class="gb full" data-x style="margin-top:10px">Back to the game</button>`);bindBox()};const fl=$('#fl');fl.scrollTop=fl.scrollHeight}
const rowHTML=r=>r.q?`<div class="q">${esc(r.q)}</div>`:`<div class="fr ${r.me?'me':''}"><span class="m">${r.m}</span><span>${r.html}</span><span class="s">${r.s||''}</span></div>`;
function row(r){M.rows.push(r);const fl=$('#fl');if(fl){fl.insertAdjacentHTML('beforeend',rowHTML(r));fl.scrollTop=fl.scrollHeight}const sb=$('#sb');if(sb)sb.innerHTML=sbHTML()}
/* ---------- the sim, one possession at a time ---------- */
const wpick=(arr,w)=>{const ws=arr.map(w),t=ws.reduce((a,c)=>a+c,0);let x=Math.random()*t;for(let i=0;i<arr.length;i++){x-=ws[i];if(x<=0)return arr[i]}return arr[arr.length-1]};
const useW=p=>Math.pow(Math.max(20,p.r),2.2)*(p.min/30)*(p.me?.6:1),rebW=p=>p.min*(p.pos==='C'?2.4:p.pos==='PF'?2:p.pos==='SF'?1.2:.8),astW=p=>p.min*(p.pos==='PG'?3:p.pos==='SG'?1.4:1);
function simPoss(side){const B=M.box[side];if(B.avg==null)B.avg=B.reduce((a,c)=>a+c.r*c.min,0)/240;const O=M.box[side==='us'?'them':'us'],mk=M.mk[side],code=side==='us'?M.me.code:M.op.code;let pts=0,who=null,what='';
  const nm=p=>p.me?`<b>${esc(p.n)}</b>`:esc(p.n),r=Math.random();
  if(r<.125){const p=wpick(B,useW);p.to++;if(Math.random()<.6){const s=wpick(O,p=>p.min*(p.pos==='PG'||p.pos==='SG'?1.6:1));s.stl++;if(s.me||p.me)row({m:tag(),html:`${nm(s)} steals from ${nm(p)}`,s:`${M.us}–${M.them}`,me:1})}return 0}
  if(r<.215){const p=wpick(B,useW),ft=(Math.random()<.72)+(Math.random()<.72);p.fta+=2;p.ftm+=ft;O[ri(0,4)].pf++;pts=ft;who=p;what=`${ft} of 2 free throws`}
  else for(let tries=0;tries<3;tries++){const p=wpick(B,useW),g3=p.pos==='PG'||p.pos==='SG'?.44:p.pos==='SF'?.36:.14,three=Math.random()<g3,adj=(p.r-B.avg)*.003,make=Math.random()<clamp((three?mk.p3:mk.p2)+adj,.08,.9);
    p.fga++;if(three)p.tpa++;
    if(make){p.fgm++;if(three)p.tpm++;pts=three?3:2;p.pts+=pts;who=p;what=three?pick(THREE):pick(TWO);if(Math.random()<.58){const a=wpick(B.filter(x=>x!==p),astW);a.ast++;if(a.me)what+=` · assist ${nm(a)}`}break}
    if(Math.random()<.065)wpick(O,rebW).blk++;
    if(Math.random()<.25){wpick(B,rebW).reb++;continue}wpick(O,rebW).reb++;break}
  if(who){if(what.includes('free throws'))who.pts+=pts;M[side]+=pts;if(pts)row({m:tag(),html:`${esc(code)} · ${nm(who)} · ${what}`,s:`${M.us}–${M.them}`,me:who.me})}return pts}
const tag=()=>`${M.min>48?'OT':`Q${Math.min(4,Math.floor((M.min-1)/12)+1)}`} ${clk(M.min)}`;
function simRest(){const left=M.poss.slice(M.pi),o=left.filter(p=>p.side==='o').length,d=left.length-o,rm=Math.max(1,M.end-M.min);M.rate.us+=o/rm;M.rate.them+=d/rm;M.ff=true;M.pi=M.poss.length}
function simMinute(){for(const side of['us','them']){M.acc[side]+=M.rate[side];while(M.acc[side]>=1){M.acc[side]--;simPoss(side)}}}
function run(){if(!M||!$('#fl'))return;clearTimeout(M.tick);
  if(M.min>=M.end){if(M.us!==M.them)return finalWhistle();M.end+=5;row({q:'All square: overtime!'});sfx('whistle')}
  M.min++;simMinute();
  if(M.min%12===0&&M.min<48){const q=M.min/12;row({q:q===2?`Half-time · ${M.us}–${M.them}`:`End of Q${q} · ${M.us}–${M.them}`});sfx('whistle')}
  if(M.min===M.end){row({q:`${M.min>48?'End of overtime':'Full time'} · ${M.us}–${M.them}`});sfx('buzzer')}
  if(!M.ff&&M.pi<M.poss.length&&M.min>=M.poss[M.pi].m){const P=M.poss[M.pi++];M.skip=0;row({m:tag(),html:P.side==='d'?`<b>${esc(surname())}</b> picks up his man on defence…`:`<b>${esc(surname())}</b> has the ball…`,me:1});M.tick=setTimeout(()=>playPoss(P),900);return}
  const fast=M.ff||M.skip;M.tick=setTimeout(run,fast?16:M.min>48?140:120)}
/* who is on court with you: two team-mates and three of theirs, by their minutes */
function onCourt(){const us=M.box.us,them=M.box.them,meI=us.findIndex(p=>p.me),mates=[];
  while(mates.length<4){const p=wpick(us.filter((x,j)=>!x.me&&!mates.includes(j)),x=>x.min);mates.push(us.indexOf(p))}
  const slot={PG:0,SG:1,SF:2}[G.pos]||0,opp=[slot];while(opp.length<5){const p=wpick(them.filter((x,j)=>!opp.includes(j)),x=>x.min);opp.push(them.indexOf(p))}
  return{uL:mates.map(j=>us[j]),tL:opp.map(j=>them[j]),us:mates,unums:mates.map(j=>us[j].num),them:opp,nums:opp.map(j=>them[j].num)}}
function playPoss(P){if(!M)return;const q=Math.min(4,Math.floor((M.min-1)/12)+1),diff=M.us-M.them,late=M.min>=44,R=onCourt(),def=P.side==='d',man=M.box.them[R.them[0]];
  const head=def?`Defence: stop ${man.n}`:late?(diff<0?`Down ${-diff}, late in the game`:diff>0?`Up ${diff}, close it out`:'All square, late on'):diff<-6?`Down ${-diff}: get one back`:diff>6?`Up ${diff}: keep it rolling`:`Q${q} · ${diff===0?'all square':diff>0?'up '+diff:'down '+(-diff)}`;
  const head2=M.kind==='League'?head:`${M.kind} · ${head}`,homeC=M.home?M.me:M.op;
  startPoss({mode:def?'def':'game',title:`${def?'Defence':'Q'+q} · ${clk(M.min)}`,sit:`${M.me.code} ${M.us}–${M.them} ${M.op.code}`,home:homeC,us:{kit:M.me.kit,code:M.me.code},them:{kit:M.op.kit,code:M.op.code},bug:{us:{code:M.me.code,kit:M.me.kit,pts:M.us},them:{code:M.op.code,kit:M.op.kit,pts:M.them},clock:tag()},oppStr:M.op.str,hints:M.hints,roster:R,
    head:head2,sub:def?`You are guarding #${man.num}, their ${({PG:'point guard',SG:'shooting guard',SF:'forward',PF:'power forward',C:'centre'})[man.pos]}. Stay in front, Steal or Contest.`:`Possession ${M.pi} of ${M.poss.length}. 14 on the shot clock. Move button for dribble moves.`},res=>afterPoss(res,P))}
function afterPoss(res,P){if(!M)return;if(res.hintsLeft!=null)M.hints=res.hintsLeft;feedScreen();
  if(res.sim){simRest();M.tick=setTimeout(run,200);return}
  const st=res.st||{},ds=res.dst||{},me=M.box.us.find(p=>p.me);
  ['pts','fgm','fga','tpm','tpa','ftm','fta','ast','to','reb'].forEach(k=>me[k]+=st[k]||0);['stl','blk','reb','pf'].forEach(k=>me[k]+=ds[k]||0);
  M.st.dunk+=st.dunk||0;M.st.cross+=st.cross||0;
  for(const [side,rid,f,n] of res.ev||[])if(rid!=null&&rid>=0){const p=M.box[side][rid];if(p&&f in p)p[f]+=n}
  M.us+=res.pts||0;M.them+=res.them||0;const n=`<b>${esc(surname())}</b>`;
  let txt;if(P.side==='d'){M.st.dposs++;const good=['stop','dclock'].includes(res.kind)||res.fast;if(good)M.st.stops++;
    txt={stop:`${n} and the defence get the stop`,dclock:`${n} forces a shot-clock violation`,dscore:`${esc(M.op.code)} score over ${n}`,dfoul:`${n} fouls · ${res.them} of 2 free throws`}[res.kind];
    if(res.fast)txt=`${n} steals it!`+(res.pts?` · ${res.pts} on the break`:' · the break comes to nothing');if(ds.blk)txt=`${n} blocks the shot!`+(res.kind==='stop'?' · stop':'')}
  else txt={make:st.dunk?`${n} throws it down!`:st.tpm?`${n} drains a three!`:`${n} scores`,assist:`${n} finds a team-mate · assist`,matemake:`${n}'s team score off the rebound`,miss:`${n} misses, they rebound`,matemiss:`Team-mate misses`,block:`${n} is blocked`,steal:`${n} loses the ball`,clock:'Shot clock violation'}[res.kind];
  row({m:tag(),html:(txt||`${n}'s possession`)+(res.and1?' · and one':''),s:`${M.us}–${M.them}`,me:1});sfx(res.pts||P.side==='d'&&!res.them?'good':'bad');M.tick=setTimeout(run,700)}
/* ---------- the box score ---------- */
const COLS=[['MIN','min'],['PTS','pts'],['REB','reb'],['AST','ast'],['STL','stl'],['BLK','blk'],['FG',p=>`${p.fgm}-${p.fga}`],['3P',p=>`${p.tpm}-${p.tpa}`],['FT',p=>`${p.ftm}-${p.fta}`],['TO','to'],['PF','pf']];
function boxTable(L0){const tot=BX0();L0.forEach(p=>{for(const k in tot)tot[k]+=p[k]});const cell=(p,c)=>typeof c[1]==='function'?c[1](p):p[c[1]];
  return`<div class="bxw"><table class="bx"><tr><th>Player</th>${COLS.map(c=>`<th>${c[0]}</th>`).join('')}</tr>${L0.map(p=>`<tr class="${p.me?'me':''} ${p.start?'':'bench'}"><td>${esc(p.n)}<span class="ps">${p.pos}</span></td>${COLS.map(c=>`<td>${cell(p,c)}</td>`).join('')}</tr>`).join('')}
    <tr class="tot"><td>Team</td>${COLS.map(c=>`<td>${c[0]==='MIN'?240:cell(tot,c)}</td>`).join('')}</tr></table></div>
    <p class="mut" style="margin:4px 0 0;font-size:12px">FG ${tot.fga?Math.round(tot.fgm/tot.fga*100):0}% · 3P ${tot.tpa?Math.round(tot.tpm/tot.tpa*100):0}% · FT ${tot.fta?Math.round(tot.ftm/tot.fta*100):0}%</p>`}
function boxHTML(m){return`<div class="bxt" role="tablist"><button class="gb sm" data-bx="us" aria-pressed="true">${esc(m.me.name)}</button><button class="gb sm grey" data-bx="them" aria-pressed="false">${esc(m.op.name)}</button></div>
  <div id="bxp" data-us="${encodeURIComponent(boxTable(m.box.us))}" data-them="${encodeURIComponent(boxTable(m.box.them))}">${boxTable(m.box.us)}</div>`}
function bindBox(){$$('[data-bx]').forEach(b=>b.onclick=()=>{sfx('tap');$$('[data-bx]').forEach(x=>{const on=x===b;x.setAttribute('aria-pressed',on);x.classList.toggle('grey',!on)});const P=$('#bxp');P.innerHTML=decodeURIComponent(P.dataset[b.dataset.bx])})}
/* ---------- full time ---------- */
function finalWhistle(){clearTimeout(M.tick);const win=M.us>M.them,me=M.box.us.find(p=>p.me),xs=M.st,score=M.home?[M.us,M.them]:[M.them,M.us];
  if(M.min>48)M.box.us.concat(M.box.them).forEach(p=>p.min+=Math.round((M.min-48)*p.min/48));
  let r=4.7+me.pts*.18+me.ast*.3+me.reb*.18+me.stl*.5+me.blk*.5-me.to*.55-(me.fga-me.fgm)*.25-me.pf*.15+(win?.5:-.3)+xs.cross*.08+xs.stops*.18;r=Math.round(clamp(r,3,10)*10)/10;
  const sp=r>=8.5?3:r>=7?2:1;G.sp+=sp;G.energy=clamp(G.energy-(16+rnd(0,8))*(1.2-G.sk.sta/200),0,100);G.acts=2;G.energy=clamp(G.energy+10,0,100);G.money+=TIERS[G.tier].wage;
  const S0=G.stat;S0.gp++;S0.rt+=r;for(const k of['pts','ast','fgm','fga','tpm','to','reb','stl','blk'])S0[k]=(S0[k]||0)+me[k];G.car.gp++;G.car.pts+=me.pts;G.car.reb=(G.car.reb||0)+me.reb;G.car.ast=(G.car.ast||0)+me.ast;G.car.best=Math.max(G.car.best,me.pts);
  ach('debut');if(me.pts>=20)ach('twenty');if(me.pts>=10&&(me.reb>=10||me.ast>=10))ach('dbl');if(win)earn(M.kind==='Final'?25:5,M.kind==='Final'?'playoff final won':'game won');
  const kind=M.kind,oppName=M.op.name;if(kind==='League')finishRound(score);else advancePlayoffs(score);
  if(kind==='Final'&&win){G.trophies.push({n:`${TIERS[G.tier].s} League champions`,s:G.season,c:myClub().name});ach('title');news(`${myClub().name} are champions!`,`${G.name} scored ${me.pts} as ${myClub().name} won the ${TIERS[G.tier].n} final.`)}
  else if(me.pts>=20)news(`${surname()} drops ${me.pts}`,`${G.name} scored ${me.pts} points against ${oppName}.`);
  else news(win?`${myClub().code} beat ${M.op.code}`:`${myClub().code} lose to ${M.op.code}`,`${M.me.name} ${M.us}–${M.them} ${oppName}. ${G.name}: ${me.pts} points, ${me.reb} rebounds, ${me.ast} assists, rated ${r}.`);
  // the top scorer on each side, for the report
  const top=L0=>L0.slice().sort((a,c)=>c.pts-a.pts)[0],tu=top(M.box.us),tt=top(M.box.them);
  save();const m=M;M=null;
  A.innerHTML=`<div class="plate pad" style="margin-top:8px"><div class="k" style="text-align:center">${kind==='League'?'Final score':esc(kind)}</div><div class="big ${win?'w':'l'}">${win?'WIN':'LOSS'}</div>
    <div class="plate sb" style="margin:6px 0">${`<div class="t"><i style="--k:${m.me.kit}"></i>${esc(m.me.code)}</div><div class="sc">${m.us}–${m.them}<small>${m.min>48?'After overtime':'Final'}</small></div><div class="t">${esc(m.op.code)}<i style="--k:${m.op.kit}"></i></div>`}</div>
    <p class="mut" style="margin:2px 0 0;text-align:center;font-size:13px">Top scorers: ${esc(tu.n)} ${tu.pts} · ${esc(tt.n)} ${tt.pts}</p>
    <div class="k" style="margin-top:12px">Your game</div>
    <div class="statl"><div><b>${me.pts}</b>Points</div><div><b>${me.reb}</b>Rebounds</div><div><b>${me.ast}</b>Assists</div><div><b>${me.fgm}/${me.fga}</b>Shots</div></div>
    <div class="statl"><div><b>${me.stl}</b>Steals</div><div><b>${me.blk}</b>Blocks</div><div><b>${xs.stops}/${xs.dposs}</b>Stops</div><div><b>${me.to}</b>Turnovers</div></div>
    <div class="statl"><div><b>${me.tpm}</b>Threes</div><div><b>${xs.cross}</b>Moves won</div><div><b style="color:${r>=7?'var(--green)':r<5?'#ff8f8f':'#fff'}">${r}</b>Rating</div><div><b style="color:var(--acc)">+${sp}</b>Skill pts</div></div>
    <div class="k" style="margin-top:12px">Box score</div>${boxHTML(m)}
    <button class="gb full" id="cont" style="margin-top:10px">Continue</button></div>`;
  bindBox();sfx(win?'win':'lose');$('#cont').onclick=()=>{sfx('tap');hub()}}
