/* =================== TRAINING =================== */
let D=null;
function startDrill(id){G.train--;G.energy=Math.max(0,G.energy-TRAIN_EN);save();const dr=DRILLS.find(x=>x.id===id);ticker(false);
  if(id==='sprint')return sprint(dr);
  D={id,dr,lives:3,score:0,lvl:0};
  A.innerHTML=`<div class="minr" style="margin-top:4px"><span class="it" style="font-size:24px;color:#fff">${dr.n}</span>${id==='cones'?'<span class="it" id="dtm" style="font-size:24px;color:#fff"></span>':''}<button class="gb grey sm" id="quit">Finish</button></div>
    <div class="stage" id="stage"><canvas id="cv"></canvas><div class="tip" id="tip"></div><div class="lives" id="lives"></div><div class="score" id="dsc"></div></div>`;
  $('#quit').onclick=()=>drillOver();scrollTo(0,0);drillRound(true)}
function drillHUD(){if(D.id==='cones'){$('#lives').innerHTML=`<div>${[0,1,2].map(i=>LIVE.replace('<svg',`<svg class="${i<D.lives?'':'gone'}"`)).join('')}</div><b>Lives</b>`;$('#dsc').innerHTML=`<small>Gates</small>${D.score}/${D.n||8}`;return}$('#lives').innerHTML=`<div>${[0,1,2].map(i=>LIVE.replace('<svg',`<svg class="${i<D.lives?'':'gone'}"`)).join('')}</div><b>Lives</b>`;$('#dsc').innerHTML=`<small>Score</small>${D.score}`}
function drillRound(first){const id=D.id,g=L().gap;if(id==='cones')return coneCourse();
  S={mySec:'#f4f4f4',oppSec:'#f4f4f4',mode:'drill',t:0,ph:'aim',ball:{x:55,y:70,z:0,vx:0,vy:0,vz:0},me:null,mates:[],defs:[],kpr:null,myKit:G.table[myIdx()].kit,oppKit:'#1b4fbf',kprKit:'#a6f03a',label:'',kickT:-9,last:'me'};
  if(id==='poles'){const by=78,dist=12+D.lvl*3.2,gap=Math.max(2.6,8.5*g*Math.pow(.88,D.lvl));const cx=clamp(55+(D.lvl?rnd(-10,10):0),30,80);
    S.ball={...S.ball,x:55,y:by};S.me=person(55,by+1.5);S.poles={c:cx,g:gap,y:by-dist};S.camFix={x:55,y:by-dist/2-2}}
  else{const by=26+Math.min(D.lvl,6)*2.2,bx=clamp(55+(D.lvl?rnd(-12,12):0),34,76);S.ball={...S.ball,x:bx,y:by};S.me=person(bx,by+1.5);
    const a=Math.atan2(-by,55-bx),wx=bx+Math.cos(a)*11,wy=by+Math.sin(a)*11,px=-Math.sin(a),py=Math.cos(a);
    for(let i=0;i<4;i++){const o=(i-1.5)*1.7;S.defs.push(person(wx+px*o,wy+py*o,{wall:1}))}S.camFix={x:55,y:by/2-4}}
  fit();bindInput();camTo(0,1);if(!raf)loop();drillHUD();
  setTip(first?(id==='poles'?'Kick the ball between the poles! Pull back, let go, then strike the ball.':'Chip the wall and score! Strike underneath the ball to lift it.'):'');S.keepTip=first}
/* cone slalom: the same dribbling as in matches, through gates that get tighter on harder levels */
function coneCourse(){const g=L().gap,gw=clamp(6.2*g,4.6,8.4),n=8,lim=(G.lvl==='easy'?19:G.lvl==='hard'?14:16)*(1-eff('pace')/600);
  S={mySec:'#f4f4f4',oppSec:'#f4f4f4',mode:'drill',t:0,ph:'aim',ball:{x:55,y:156,z:0,vx:0,vy:0,vz:0},me:person(55,157.5),mates:[],defs:[],kpr:null,myKit:G.table[myIdx()].kit,oppKit:'#1b4fbf',kprKit:'#a6f03a',label:'',kickT:-9,last:'me',
    cones:[...Array(n)].map((_,i)=>({x:55+(i%2?1:-1)*rnd(5,8),y:146-i*13,w:gw})),gi:0,lim,t0:null};
  D.n=n;fit();bindInput();camTo(0,1);if(!raf)loop();drillHUD();coneClock();
  setTip('Use the stick (or hold your finger down) to dribble. Steer through every gate in order before the clock runs out.');S.keepTip=true}
function coneClock(){const e=$('#dtm');if(!e||!S||!S.cones)return;const left=S.t0==null?S.lim:Math.max(0,S.lim-(S.t-S.t0));e.textContent=left.toFixed(1)+'s';e.style.color=left<4?'#ff7a6a':'#fff'}
function coneTick(){const b=S.ball,c=S.cones[S.gi];if(S.t0==null)S.t0=S.t;coneClock();
  if(S.t-S.t0>S.lim){S.ph='done';call('Time!',1);sfx('miss');return setTimeout(drillOver,1100)}
  for(const q of c?[c]:[]){for(const sx of [-1,1]){if(hyp(b.x-(q.x+sx*q.w/2),b.y-q.y)<.65){S.ph='aim';S.drib=null;S.me.mv=0;D.lives--;drillHUD();call('Hit a cone!',1);sfx('miss');
    if(D.lives<=0){S.ph='done';return setTimeout(drillOver,1000)}const back=S.gi?S.cones[S.gi-1]:{x:55,y:160};S.me.x=back.x;S.me.y=back.y+3.5;b.x=back.x;b.y=back.y+2;return}}}
  if(c&&b.y<c.y){if(Math.abs(b.x-c.x)<c.w/2){S.gi++;D.score++;sfx('good');drillHUD();if(S.gi>=S.cones.length){S.ph='done';call('Course complete!',1);D.score+=Math.max(0,Math.floor((S.lim-(S.t-S.t0))/3));return setTimeout(drillOver,1200)}}
    else{S.ph='aim';S.drib=null;S.me.mv=0;D.lives--;drillHUD();call('Missed the gate!',1);sfx('miss');if(D.lives<=0){S.ph='done';return setTimeout(drillOver,1000)}S.me.x=c.x;S.me.y=c.y+5;b.x=c.x;b.y=c.y+3.5}}}
function drillResolve(spd,py){const b=S.ball,since=S.t-S.kickT;
  if(D.id==='poles'){const pl=S.poles;
    if(b.y<=pl.y&&py>pl.y){const off=Math.abs(b.x-pl.c);if(off>pl.g/2-.35&&off<pl.g/2+.6&&b.z<4)return drillEnd(false,'Hit the pole!');return drillEnd(off<pl.g/2,off<pl.g/2?'Great!':'Missed!')}
    if(spd<1.2&&b.z===0&&since>.3)return drillEnd(false,'Not enough on it')}
  else{for(const d of S.defs){if(hyp(b.x-d.x,b.y-d.y)<1.6&&b.z<2.8&&since>.05)return drillEnd(false,'Blocked!')}
    if(b.y<0&&py>=0){const ok=b.x>GL+.35&&b.x<GR-.35&&b.z<BAR;return drillEnd(ok,ok?'GOAL!':b.z>=BAR&&b.x>GL-1&&b.x<GR+1?'Over the bar!':'Missed!')}
    if(b.y<0||b.x<0||b.x>110)return drillEnd(false,'Missed!');
    if(spd<1.2&&b.z===0&&since>.3)return drillEnd(false,'Not enough on it')}}
function drillEnd(ok,t){S.ph='done';call(t,t.length>8);if(ok){D.score++;D.lvl++;sfx('good')}else{D.lives--;sfx('miss')}drillHUD();
  setTimeout(()=>{if(!D)return;if(D.lives<=0)drillOver();else drillRound(false)},1100)}
function drillGain(k,score){const tr=staffOn('trainer');let g=k==='pace'?score:score>=1?Math.min(4,1+Math.floor(score/3)):0;g=Math.round(g*(tr?tr.v:1)*(geared('vest')?1.2:1));const before=G.sk[k];G.sk[k]=Math.min(99,G.sk[k]+g);return G.sk[k]-before}
function drillOver(){if(!D)return;stopLoop();S=null;const {dr,score}=D;D=null;const g=drillGain(dr.k,score);save();
  resultCard(dr,`${score} ${score===1?'success':'successes'}`,g)}
function resultCard(dr,line,g){sfx(g?'fanfare':'tick');
  A.innerHTML=`<div class="plate ft"><div class="k">Training</div><div class="ttl it" style="margin:8px 0 4px;font-size:40px">${dr.n}</div><p style="font:italic 700 24px var(--disp);margin:4px 0">${line}</p>
    <p style="font:italic 800 34px var(--disp);color:${g?'#9be84a':'var(--muted)'};margin:10px 0">${g?`${dr.sk} +${g}`:'No improvement this time'}</p>
    <p class="mut">${G.train} training session${G.train===1?'':'s'} left this week · Energy ${Math.round(G.energy)}</p>
    <div class="nextrow"><button class="ballbtn" id="cont" aria-label="Continue">${BALLSVG('db')}<span class="arr">${ARROW}</span></button></div></div>`;
  $('#cont').onclick=()=>{hub();skills()}}
function sprint(dr){const dist=40,ghostT=G.lvl==='easy'?7.2:G.lvl==='hard'?5.6:6.4;let x=0,t0=0,next='L',done=false,ti=0;
  A.innerHTML=`<div class="minr" style="margin-top:4px"><span class="it" style="font-size:24px;color:#fff">${dr.n}</span><span class="it" id="st" style="font-size:24px;color:#fff">0.00s</span></div>
    <div class="sprint"><div class="track"><svg class="rn" id="me" viewBox="0 0 34 34" style="left:3%"><circle cx="17" cy="17" r="15" fill="${G.table[myIdx()].kit}" stroke="#fff" stroke-width="3"/><text x="17" y="22" text-anchor="middle" font-size="13" font-weight="800" fill="#fff" font-family="Barlow">YOU</text></svg><svg class="rn g" id="gh" viewBox="0 0 34 34" style="left:3%"><circle cx="17" cy="17" r="15" fill="#fff"/><text x="17" y="22" text-anchor="middle" font-size="11" font-weight="800" fill="#222" font-family="Barlow">PACE</text></svg></div>
      <p class="mut" style="text-align:center;margin:10px 0 0">Tap left and right in turn. Beat the white pacer (${ghostT.toFixed(1)}s) for a big gain.</p></div>
    <div class="taps"><button class="gb" id="tl">Left</button><button class="gb" id="tr">Right</button></div>`;
  const stride=1.05*(1+eff('pace')/250),me=$('#me'),gh=$('#gh'),st=$('#st');
  const tick=()=>{if(done)return;const t=(performance.now()-t0)/1000;st.textContent=t.toFixed(2)+'s';gh.style.left=(3+91*Math.min(1,t/ghostT))+'%';ti=requestAnimationFrame(tick)};
  const tap=side=>{if(done)return;if(!t0){t0=performance.now();tick()}if(side!==next){x=Math.max(0,x-.3);navigator.vibrate&&navigator.vibrate(30);return}next=side==='L'?'R':'L';x+=stride;sfx('tap');me.style.left=(3+91*Math.min(1,x/dist))+'%';
    if(x>=dist){done=true;cancelAnimationFrame(ti);const t=(performance.now()-t0)/1000;const score=t<ghostT-.8?4:t<ghostT?3:t<ghostT+1?2:t<ghostT+2.5?1:0;const g=drillGain('pace',score);save();setTimeout(()=>resultCard(dr,`${t.toFixed(2)} seconds`,g),500)}};
  ['tl','tr'].forEach(id=>{const b=$('#'+id);b.addEventListener('pointerdown',e=>{e.preventDefault();tap(id==='tl'?'L':'R')})});
  addEventListener('keydown',function kd(e){if(done||!$('#tl')){removeEventListener('keydown',kd);return}if(e.key==='ArrowLeft')tap('L');if(e.key==='ArrowRight')tap('R')})}

/* ---------- end of season ---------- */
function review(){ticker(false);const T=sortT(G.table),pos=T.findIndex(t=>t.mine)+1,me=G.table[myIdx()],a=avg();
  if(!G.reviewed){const promo=G.div>0&&pos<=2,releg=G.div<3&&pos>=11,champ=pos===1;
    const tgp=G.tg?tgProg():[],met=tgp.filter(x=>x.ok).length;G.reviewed={pos,promo,releg,champ,tgp,met,offers:makeOffers(a,met),contQ:G.div===0&&pos<=4};
    if(met===3){const old=G.wage;G.wage=Math.round(G.wage*1.15/10)*10;G.gb=Math.round(G.wage*.3);G.ab=Math.round(G.wage*.15);R('boss',10);G.reviewed.rise=G.wage-old;news(`${surname()} rewarded`,`${G.name} hit every target this season and has been given a pay rise to ${money(G.wage)} a week.`)}
    else if(met===0&&G.tg){G.rel.boss=Math.min(G.rel.boss,30);G.reviewed.listed=1;news(`${surname()} transfer-listed`,`${G.name} missed every target the manager set and has been told to find a new club.`)}if(champ)G.career.trophies.push(`${DIVN[G.div]} ${G.season}`);if(promo)G.career.promos++;
    const aw=[];const LB=leaders(G.table,'g',1),LR=leaders(G.table,'r',1);if(LB[0]&&LB[0].me)aw.push(`Golden Boot ${G.season} (${G.stat.goals} goals)`);if(LR[0]&&LR[0].me&&G.stat.apps>=12)aw.push(`Player of the Season ${G.season}`);if(G.age<=21&&a>=7.1&&G.stat.apps>=12)aw.push(`Young Player of the Season ${G.season}`);
    G.reviewed.boot=LB.slice(0,3);G.reviewed.abr=Object.keys(G.abroad).map(k=>[k,sortT(G.abroad[k])[0].name]);G.reviewed.home=[0,1,2,3].map(d=>[divName(d),sortT(divTable(d))[0].name]);if(champ&&G.lg!==G.homeLg)G.career.abroadT=1;G.awards.push(...aw);G.reviewed.aw=aw;aw.forEach(x=>news(`${surname()} wins award`,`${G.name} has been named ${x.replace(/ \d.*$/,'')} for season ${G.season}.`));
    G.history.push({season:G.season,club:me.name,div:G.div,pos,apps:G.stat.apps,goals:G.stat.goals,assists:G.stat.assists,avg:+a.toFixed(1)});save()}
  const Rv=G.reviewed;
  A.innerHTML=`<div class="plate pad"><div class="k">Season ${G.season}</div><div class="ttl it" style="text-align:left;margin:4px 0 8px">Season review</div>
    <table>${[['Club',me.name],['League',DIVN[G.div]],['Finished',ord(pos)],['Appearances',G.stat.apps],['Goals',G.stat.goals],['Assists',G.stat.assists],['Hat-tricks',G.stat.hat],['Star man',G.stat.starman],['Average rating',a.toFixed(1)],['Star rating',star()]].map(([k,v])=>`<tr><td style="text-align:left;color:var(--muted)">${k}</td><td>${esc(v)}</td></tr>`).join('')}</table>
    ${Rv.champ?`<p style="color:var(--gold);font:italic 800 24px var(--disp)">🏆 Champions!</p>`:''}${Rv.promo?`<p style="color:#9be84a;font:italic 800 22px var(--disp)">${esc(me.name)} are promoted!</p>`:''}${Rv.releg?`<p style="color:#ff6a6a;font:italic 800 22px var(--disp)">${esc(me.name)} are relegated.</p>`:''}${Rv.contQ?`<p style="color:#8fc4ff;font:italic 800 20px var(--disp)">★ ${esc(me.name)} qualify for the Continental Cup</p>`:''}${(Rv.aw||[]).map(x=>`<p style="color:var(--gold);font:italic 800 20px var(--disp);margin:6px 0">★ ${esc(x)}</p>`).join('')}</div>
  ${Rv.tgp&&Rv.tgp.length?`<div class="plate pad" style="margin-top:12px"><div class="k">The boss's targets · ${Rv.met} of 3 met</div><div class="tgs">${Rv.tgp.map(x=>`<div class="tg ${x.ok?'ok':'no'}"><span>${x.ok?'✓':'✗'} ${x.k}</span><b>${x.dec?x.v.toFixed(1):x.v}<small> / ${x.dec?x.t.toFixed(1):x.t}</small></b><i style="--v:${clamp(x.v/x.t,0,1).toFixed(3)}"></i></div>`).join('')}</div><p class="it" style="margin:10px 0 0;font-size:17px">${Rv.met===3?`Every target met. Pay rise: +${money(Rv.rise||0)} a week.`:Rv.met===2?'Two out of three. The boss is pleased, and other clubs noticed.':Rv.met===1?'Only one target met. The boss expects much more next season.':'No targets met. You have been transfer-listed.'}</p></div>`:''}
  ${Rv.boot?`<div class="plate pad" style="margin-top:12px"><div class="k">Golden Boot race</div>${Rv.boot.map((x,i)=>plRow(x,i,x.g)).join('')}<div class="k" style="margin-top:12px">Champions</div>${[...Rv.home,...Rv.abr].map(([l,n])=>`<div class="cr"><span>${esc(l)}</span><b>${esc(n)}</b></div>`).join('')}${['cup','lcup','cont'].filter(k=>G[k]&&G[k].win).map(k=>`<div class="cr"><span>${COMP[k].n}</span><b>${esc(G[k].win)}</b></div>`).join('')}</div>`:''}
  <div class="grp it">Transfer offers</div>${Rv.offers.length?Rv.offers.map((o,i)=>`<div class="sc"><div class="pic">${ICON.brief}</div><div><h4>${esc(o.name)}</h4><p>${o.lg&&o.lg!==G.lg?esc(o.lg)+' · ':''}${esc(divName(o.div,o.lg))}${o.cont?' · Continental Cup':''}<br>${money(o.wage)} a week</p></div><button class="price" data-o="${i}">Sign</button></div>`).join(''):`<p class="mut">No offers this summer. Play well next season and clubs will come calling.</p>`}
  <button class="gb grey full" id="stay" style="margin-top:14px">Stay at ${esc(me.name)}</button>`;
  $$('[data-o]').forEach(b=>b.onclick=()=>newSeason(Rv.offers[+b.dataset.o]));$('#stay').onclick=()=>newSeason(null)}
/* offers come from real clubs, for the division they will be in next season */
const nextDiv=t=>{const d=divOf(t.name),p=sortT(divTable(d)).indexOf(t);return d>0&&p<2?d-1:d<3&&p>9?d+1:d};
function makeOffers(a,met){const o=[],up=Math.max(0,G.div-1),ag=staffOn('agent'),boost=1+(ag?ag.v:0),m=met??(a>=7.4?3:a>=6.6?2:0),n=Math.min(3,(m>=3?2:m>=2?1:m===0&&a>0?1:0)+(a>=7.4?1:0)+(ag&&a>=6.2?1:0)),had=n2=>o.some(x=>x.name===n2),mk=(t,lg,d,k)=>o.push({name:t.name,code:t.code,lg,div:d,cont:d===0&&sortT(lg===G.lg?divTable(divOf(t.name)):G.abroad[lg]).indexOf(t)<4&&(lg!==G.lg||divOf(t.name)===0),wage:Math.round(DWAGE[d]*(LG[lg].m||1)*(1+star()/(lg===G.lg?10:8))*boost*k/10)*10});
  if(G.div===0&&star()>=6&&a>=7){const lg=pick(Object.keys(G.abroad)),t=pick(sortT(G.abroad[lg]).slice(0,star()>=8?3:7));mk(t,lg,0,rnd(1.05,1.35))}
  if(G.st.want){const t=clubBy(G.st.want);G.st.want=null;if(t&&!t.mine&&clubLg(t.name)===G.lg)mk(t,G.lg,nextDiv(t),rnd(1.05,1.25))}
  for(let k=0;k<n;k++){const d=k===0&&(a>=7.4||m>=3)?up:m===0?Math.min(3,G.div+(G.div<3&&Math.random()<.5?1:0)):G.div,L1=allHome().filter(t=>!t.mine&&!had(t.name)&&nextDiv(t)===d);if(L1.length)mk(pick(L1),G.lg,d,rnd(.95,1.2))}return o}
function newSeason(offer){const Rv=G.reviewed,cur=G.table[myIdx()],nx=turnSeason();let div=nx.findIndex(T=>T.includes(cur));G.homeLg=G.homeLg||G.lg;
  if(offer){delete cur.mine;let t;if(offer.lg!==G.lg){const ab={...G.abroad,[G.lg]:nx[0]};G.lg=offer.lg;G.form=[];buildWorld(G.lg,ab);div=0;t=G.pyr[0].find(x=>x.name===offer.name)}else{G.pyr=Object.fromEntries(nx.map((T,d)=>[d,T]));div=nx.findIndex(T=>T.some(x=>x.name===offer.name));t=nx[div].find(x=>x.name===offer.name)}
    t.mine=true;G.div=div;G.wage=offer.wage;G.gb=Math.round(offer.wage*.3);G.ab=Math.round(offer.wage*.15);G.cweeks=44;G.captain=false;G.rel.boss=50;G.rel.team=42;news(`${surname()} completes move`,`${G.name} has signed for ${offer.name} on ${money(offer.wage)} a week.`)}
  else{G.pyr=Object.fromEntries(nx.map((T,d)=>[d,T]));G.div=div;G.wage=Math.max(G.wage,Math.round(DWAGE[div]*LGc().m*(1+star()/12)/10)*10);news(`New season at ${cur.name}`,`${G.name} starts season ${G.season+1} in ${divName(div)} on ${money(G.wage)} a week.`)}
  G.table=G.pyr[div];delete G.pyr[div];G.lastR=null;G.res=[];G.totw=null;G.tour=null;G.sumDone=0;G.st.vow=null;G.rl=G.rl||[];
  if(!offer&&G.cweeks<=0){const mk=Math.max(G.wage,market());G.wage=mk;G.gb=Math.round(mk*.3);G.ab=Math.round(mk*.15);G.cweeks=44}
  if(!G.captain&&G.age>=19&&G.rel.boss>=75&&G.rel.team>=75){G.captain=true;G.career.wasCaptain++;news(`${surname()} named captain`,`${G.name} will wear the armband this season.`)}
  G.cup=newCup('cup',0);G.lcup=newCup('lcup',0);G.cont=(offer?offer.cont:Rv.contQ&&div===0)?newCup('cont',0):null;G.tieDone=-1;if(G.cont)news('Continental Cup nights',`${G.table[myIdx()].name} are in the Continental Cup this season.`);
  G.callup=null;G.season++;G.age++;G.week=0;G.train=2;G.social=2;G.energy=100;G.fx=fixtures(12);G.reviewed=null;
  G.stat={apps:0,goals:0,assists:0,passes:0,ratings:[],starman:0,hat:0};setTargets();news('New season targets',`The manager wants ${G.tg.goals} goals, ${G.tg.apps} appearances and an average rating of ${G.tg.avg.toFixed(1)} from ${G.name}.`);save();sfx('fanfare');hub()}

