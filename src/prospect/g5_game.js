/* =================== GAME DAY ===================
   The feed sims the game minute by minute; at the big moments the ball is yours. */
let M=null;
const TWO=['driving layup','pull-up jumper','dunk in transition','floater in the lane','putback at the rim','turnaround in the post','alley-oop!','baseline jumper','reverse layup'],THREE=['three from the corner','step-back three','three off a screen','deep three!','three on the break'];
const clk=m=>{const ot=m>48,qm=ot?(m-49)%5:(m-1)%12,s=((ot?4:11)-qm)*60+(m*37)%60;return`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
function startGame(){const tie=myTie();let opp,home,kind;
  if(tie){const [h,a]=tie.pair;home=h===G.club;opp=home?a:h;kind=tie.stage}else{const f=fixture();home=f.home;opp=f.opp;kind='League'}
  const n=ri(5,7)+(kind==='League'?0:1),mins=[];let guard=0;while(mins.length<n&&guard++<500){const m=ri(2,47);if(mins.every(x=>Math.abs(x-m)>=4))mins.push(m)}mins.sort((a,c)=>a-c);
  M={opp,home,kind,me:{...myClub(),i:G.club},op:{...clubs()[opp],i:opp},us:0,them:0,min:0,rows:[],poss:mins,pi:0,st:{pts:0,fga:0,fgm:0,tpa:0,tpm:0,ast:0,to:0,dunk:0,cross:0},hints:L().hints,ff:false,simPts:0,end:48};
  const T=TIERS[G.tier];M.eUs=T.pts+(teamStr(G.club)-teamStr(opp))*.55+(home?2:-1);M.eThem=T.pts+(teamStr(opp)-teamStr(G.club))*.55+(home?-1:2);
  feedScreen();row({q:`${kind==='League'?'Tip-off':kind+' · tip-off'} · ${home?'at home':'away'}`});sfx('whistle');M.tick=setTimeout(run,700)}
const sbHTML=()=>`<div class="t"><i style="--k:${M.me.kit}"></i>${esc(M.me.code)}</div><div class="sc">${M.us}–${M.them}<small>${M.min>=48?(M.min>48?'Overtime':'Final'):M.min?`Q${Math.min(4,Math.floor((M.min-1)/12)+1)} · ${clk(M.min)}`:'Tip-off'}</small></div><div class="t">${esc(M.op.code)}<i style="--k:${M.op.kit}"></i></div>`;
function feedScreen(){A.innerHTML=`<div class="plate sb" id="sb">${sbHTML()}</div><div class="plate feed" id="fl">${M.rows.map(rowHTML).join('')}</div>
  <div class="mfoot"><button class="gb grey sm" id="ffB">Skip ahead</button><button class="gb grey sm" id="simB">Sim to the buzzer</button></div>`;
  $('#ffB').onclick=()=>{M.skip=1;sfx('tap')};$('#simB').onclick=()=>{if(M.pi<M.poss.length&&!confirm('Sim the rest of the game without playing your possessions?'))return;M.ff=true;M.pi=M.poss.length;sfx('tap')};const fl=$('#fl');fl.scrollTop=fl.scrollHeight}
const rowHTML=r=>r.q?`<div class="q">${esc(r.q)}</div>`:`<div class="fr ${r.me?'me':''}"><span class="m">${r.m}</span><span>${r.html}</span><span class="s">${r.s||''}</span></div>`;
function row(r){M.rows.push(r);const fl=$('#fl');if(fl){fl.insertAdjacentHTML('beforeend',rowHTML(r));fl.scrollTop=fl.scrollHeight}const sb=$('#sb');if(sb)sb.innerHTML=sbHTML()}
const pois=l=>{let L0=Math.exp(-Math.max(.02,l)),k=0,p=1;do{k++;p*=Math.random()}while(p>L0);return k-1};
function simMinute(){const m=M.min,q=Math.floor((m-1)/12)+1,tag=m>48?'OT':`Q${q}`;
  for(const [side,e] of [['us',M.eUs],['them',M.eThem]]){const plays=pois(e/48/2.15);for(let i=0;i<plays;i++){const r=Math.random(),pts=r<.3?3:r<.92?2:2,ft=r>=.92;
      const credit=side==='us'&&Math.random()<.035+ovr()/1500;M[side]+=pts;
      if(credit){M.simPts+=pts;M.st.pts+=pts;M.st.fga++;M.st.fgm++;if(pts===3){M.st.tpa++;M.st.tpm++}}
      const who=side==='us'?(credit?`<b>${esc(surname())}</b>`:esc(M.me.code)):esc(M.op.code),what=ft?'two free throws':pts===3?pick(THREE):pick(TWO);
      row({m:`${tag} ${clk(m)}`,html:`${who} · ${what}`,s:`${M.us}–${M.them}`,me:credit})}}}
function run(){if(!M||!$('#fl'))return;clearTimeout(M.tick);
  if(M.min>=M.end){if(M.us!==M.them)return finalWhistle();M.end+=5;row({q:'All square: overtime!'});sfx('whistle')}
  M.min++;simMinute();
  if(M.min%12===0&&M.min<48){const q=M.min/12;row({q:q===2?`Half-time · ${M.us}–${M.them}`:`End of Q${q} · ${M.us}–${M.them}`});sfx('whistle')}
  if(M.min===M.end){row({q:`${M.min>48?'End of overtime':'Full time'} · ${M.us}–${M.them}`});sfx('buzzer')}
  if(!M.ff&&M.pi<M.poss.length&&M.min>=M.poss[M.pi]){M.pi++;M.skip=0;row({m:`Q${Math.min(4,Math.floor((M.min-1)/12)+1)} ${clk(M.min)}`,html:`<b>${esc(surname())}</b> has the ball…`,me:1});M.tick=setTimeout(playPoss,900);return}
  const fast=M.ff||M.skip;M.tick=setTimeout(run,fast?16:M.min>48?140:120)}
function playPoss(){if(!M)return;const q=Math.min(4,Math.floor((M.min-1)/12)+1),diff=M.us-M.them,late=M.min>=44;
  const head=late?(diff<0?`Down ${-diff}, late in the game`:diff>0?`Up ${diff}, close it out`:'All square, late on'):diff<-6?`Down ${-diff}: get one back`:diff>6?`Up ${diff}: keep it rolling`:`Q${q} · ${diff===0?'all square':diff>0?'up '+diff:'down '+(-diff)}`;
  const head2=M.kind==='League'?head:`${M.kind} · ${head}`;
  const homeC=M.home?M.me:M.op;
  startPoss({mode:'game',title:`Q${q} · ${clk(M.min)}`,sit:`${M.me.code} ${M.us}–${M.them} ${M.op.code}`,home:homeC,us:{kit:M.me.kit},them:{kit:M.op.kit},oppStr:M.op.str,hints:M.hints,head:head2,sub:`Possession ${M.pi} of ${M.poss.length}. 14 on the shot clock.`},res=>afterPoss(res))}
function afterPoss(res){if(!M)return;if(res.hintsLeft!=null)M.hints=res.hintsLeft;feedScreen();
  if(res.sim){M.ff=true;M.pi=M.poss.length;M.tick=setTimeout(run,200);return}
  const st=res.st||{};for(const k in M.st)M.st[k]+=st[k]||0;M.us+=res.pts||0;const tag=`Q${Math.min(4,Math.floor((M.min-1)/12)+1)} ${clk(M.min)}`,n=`<b>${esc(surname())}</b>`;
  const txt={make:st.dunk?`${n} throws it down!`:st.tpm?`${n} drains a three!`:`${n} scores`,assist:`${n} finds a team-mate · assist`,matemake:`${n}'s team score off the rebound`,miss:`${n} misses, they rebound`,matemiss:`Team-mate misses`,block:`${n} is blocked`,steal:`${n} loses the ball`,clock:'Shot clock violation'}[res.kind]||`${n}'s possession`;
  row({m:tag,html:txt+(res.and1?' · and one':''),s:`${M.us}–${M.them}`,me:1});sfx(res.pts?'good':'bad');M.tick=setTimeout(run,700)}
function finalWhistle(){clearTimeout(M.tick);const win=M.us>M.them,st=M.st,score=M.home?[M.us,M.them]:[M.them,M.us];
  let r=5.4+st.pts*.2+st.ast*.5-st.to*.7-(st.fga-st.fgm)*.22+(win?.6:-.2)+st.cross*.15;r=Math.round(clamp(r,3,10)*10)/10;
  const sp=r>=8.5?3:r>=7?2:1;G.sp+=sp;G.energy=clamp(G.energy-(16+rnd(0,8))*(1.2-G.sk.sta/200),0,100);G.acts=2;G.energy=clamp(G.energy+10,0,100);G.money+=TIERS[G.tier].wage;
  const S0=G.stat;S0.gp++;S0.pts+=st.pts;S0.ast+=st.ast;S0.fgm+=st.fgm;S0.fga+=st.fga;S0.tpm+=st.tpm;S0.to+=st.to;S0.rt+=r;G.car.gp++;G.car.pts+=st.pts;G.car.best=Math.max(G.car.best,st.pts);
  ach('debut');if(st.pts>=20)ach('twenty');if(win)earn(M.kind==='Final'?25:5,M.kind==='Final'?'playoff final won':'game won');
  const kind=M.kind,oppName=M.op.name;if(kind==='League')finishRound(score);else advancePlayoffs(score);
  if(kind==='Final'&&win){G.trophies.push({n:`${TIERS[G.tier].s} League champions`,s:G.season,c:myClub().name});ach('title');news(`${myClub().name} are champions!`,`${G.name} scored ${st.pts} as ${myClub().name} won the ${TIERS[G.tier].n} final.`)}
  else if(st.pts>=20)news(`${surname()} drops ${st.pts}`,`${G.name} scored ${st.pts} points against ${oppName}.`);
  else news(win?`${myClub().code} beat ${M.op.code}`:`${myClub().code} lose to ${M.op.code}`,`${M.me.name} ${M.us}–${M.them} ${oppName}. ${G.name}: ${st.pts} points, ${st.ast} assists, rated ${r}.`);
  save();const m=M;M=null;
  A.innerHTML=`<div class="plate pad" style="margin-top:8px"><div class="k" style="text-align:center">${kind==='League'?'Final score':esc(kind)}</div><div class="big ${win?'w':'l'}">${win?'WIN':'LOSS'}</div>
    <div class="plate sb" style="margin:6px 0">${`<div class="t"><i style="--k:${m.me.kit}"></i>${esc(m.me.code)}</div><div class="sc">${m.us}–${m.them}<small>${m.min>48?'After overtime':'Final'}</small></div><div class="t">${esc(m.op.code)}<i style="--k:${m.op.kit}"></i></div>`}</div>
    <div class="k" style="margin-top:12px">Your game</div>
    <div class="statl"><div><b>${st.pts}</b>Points</div><div><b>${st.fgm}/${st.fga}</b>Shots</div><div><b>${st.tpm}</b>Threes</div><div><b>${st.ast}</b>Assists</div></div>
    <div class="statl"><div><b>${st.to}</b>Turnovers</div><div><b>${st.cross}</b>Crossovers</div><div><b style="color:${r>=7?'var(--green)':r<5?'#ff8f8f':'#fff'}">${r}</b>Rating</div><div><b style="color:var(--acc)">+${sp}</b>Skill pts</div></div>
    <button class="gb full" id="cont" style="margin-top:8px">Continue</button></div>`;
  sfx(win?'win':'lose');$('#cont').onclick=()=>{sfx('tap');hub()}}
