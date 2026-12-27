/* =================== THE MATCH =================== */
function startMatch(intl){const tie=intl==='tie'?pendingTie():null;if(tie)intl=false;const fx=tie?{home:!tie.c.opp.home,me:tie.k==='tour'?natTeam():G.table[myIdx()],opp:tie.c.opp}:intl?{home:true,me:natTeam(),opp:G.callup}:fixture(),{home,me,opp}=fx;
  M={comp:tie?tie.k:null,intl:!!intl,me,opp,home,us:0,them:0,n:0,i:0,min:0,rating:6,goals:0,assists:0,passes:0,lost:0,shots:0,sot:0,kp:0,drb:0,wx:'sun',pads:G.gear&&G.gear.includes('pads')?1:0,touches:0,onetwo:0,hints:L().hints+(geared('video')?2:0),sc:[],sc2:[],log:[],feed:[],q:[],kit:'home',luck:rnd(.72,1.3)*(geared('charm')?1.07:1)*(G.luck>G.wk?1.18:1),lastCh:-9};
  if(nearK(M.opp.kit,M.me.kit)){const k=lightK(M.me.kit)?'#222222':'#f4f4f4';M.opp={...M.opp,kit:k,sec:lightK(k)?'#1a1a1a':'#f4f4f4',pat:'plain'}}
  M.wx=pickWx();ticker(false);matchday()}
const WR=()=>G.wr||2,FO=()=>G.focus||'both';
const formScore=()=>{const f=(G.form||[]).slice(-5);return f.length?f.reduce((a,r)=>a+(r==='W'?3:r==='D'?1:0),0)/(f.length*3):.5};
/* how often you get the ball: about four times a match (owner's request: the rest is commentary) */
/* work rate decides how often the ball finds you: [odds each minute, a chance guaranteed every n minutes, fewest minutes between chances].
   Low averages about 2 chances, normal about 3, high about 4.6 (five or six in half of matches). Normal is what season targets assume. */
const WRP=[null,[.5,36,11],[1,25,9],[1.65,18,7]];
function chanceRate(){return .034*WRP[WR()][0]*{att:1.18,def:.82,both:1}[FO()]*clamp(1+(M.me.str-M.opp.str)/55,.6,1.45)*(1+(formScore()-.5)*.35)*(.85+eff('pace')/330)*M.luck}
const rgbK=k=>[1,3,5].map(i=>parseInt(k.slice(i,i+2),16)),lightK=k=>{const [r,g,b]=rgbK(k);return r*.3+g*.59+b*.11>150},nearK=(a,b)=>{const p=rgbK(a),q=rgbK(b);return hyp(hyp(p[0]-q[0],p[1]-q[1]),p[2]-q[2])<95};
const altKit=t=>{const k=KITS.filter(x=>x!==t.kit);return k[hash(t.name+'a')%k.length]};
const myKitNow=()=>M.kit==='away'?altKit(M.me):M.kit==='third'?(lightK(M.me.kit)?'#111111':'#e6e6e6'):M.me.kit;
function crest(t){const k=t.kit,h=hash(t.name),pat=['halves','stripes','hoops','sash'].includes(t.pat)?t.pat:['cross','quarters','chevron','plain'][h%4],c2=t.sec&&!nearK(t.sec,k)?t.sec:lightK(k)?'#1a1a1a':(h>>3)%2?'#ffffff':'#111111',id='cr'+(h%99991);let g='';
  if(pat==='cross')g=`<rect x="50" width="20" height="120" fill="${c2}"/><rect y="50" width="120" height="20" fill="${c2}"/>`;
  if(pat==='halves')g=`<rect x="60" width="60" height="120" fill="${c2}"/>`;
  if(pat==='stripes')g=[18,46,74,102].map(x=>`<rect x="${x}" width="14" height="120" fill="${c2}"/>`).join('');
  if(pat==='hoops')g=[18,46,74,102].map(y=>`<rect y="${y}" width="120" height="14" fill="${c2}"/>`).join('');
  if(pat==='sash')g=`<path d="M0 30L30 0H50L0 50zM10 120L120 10V40L40 120z" fill="${c2}"/>`;
  if(pat==='quarters')g=`<rect x="60" width="60" height="60" fill="${c2}"/><rect y="60" width="60" height="60" fill="${c2}"/>`;
  if(pat==='chevron')g=`<path d="M0 40L60 80 120 40V62L60 102 0 62z" fill="${c2}"/>`;
  if(pat==='plain')g=`<circle cx="60" cy="60" r="26" fill="none" stroke="${c2}" stroke-width="7"/>`;
  return `<svg viewBox="0 0 120 120"><defs><clipPath id="${id}"><circle cx="60" cy="60" r="48"/></clipPath><radialGradient id="${id}g" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient><linearGradient id="${id}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f7f8"/><stop offset=".45" stop-color="#8c969b"/><stop offset=".6" stop-color="#e2e7ea"/><stop offset="1" stop-color="#6b757b"/></linearGradient></defs><circle cx="60" cy="60" r="58" fill="url(#${id}r)"/><g clip-path="url(#${id})"><rect width="120" height="120" fill="${k}"/>${g}</g><circle cx="60" cy="60" r="48" fill="url(#${id}g)"/><circle cx="60" cy="60" r="48" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="2"/></svg>`}
const SHIELD=t=>`<svg viewBox="0 0 120 140"><defs><linearGradient id="shg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f7f8"/><stop offset=".5" stop-color="#8c969b"/><stop offset="1" stop-color="#d7dde0"/></linearGradient></defs><path d="M60 4l52 16v44c0 38-24 60-52 72C32 124 8 102 8 64V20z" fill="url(#shg)" stroke="#5b656b" stroke-width="3"/><path d="M60 16l40 12v36c0 30-18 48-40 58-22-10-40-28-40-58V28z" fill="rgba(0,0,0,.08)"/>${[[38,40],[60,32],[82,40]].map(([x,y])=>`<path d="M${x} ${y-8}l2.4 5 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4-3.9-3.8 5.4-.8z" fill="#5b656b"/>`).join('')}<circle cx="60" cy="72" r="16" fill="#fff" stroke="#5b656b" stroke-width="2"/><path d="M60 62l7 5-2.7 8h-8.6L53 67z" fill="#5b656b"/><text x="60" y="114" text-anchor="middle" font-family="Barlow Condensed" font-style="italic" font-weight="800" font-size="26" fill="#3a4246">${esc(t)}</text></svg>`;
function sbHTML(){const hk=M.home?M.me:M.opp,ak=M.home?M.opp:M.me,hkK=hk===M.me?myKitNow():hk.kit,akK=ak===M.me?myKitNow():ak.kit,a=M.home?M.us:M.them,b=M.home?M.them:M.us;
  const side=(t,k,sc,r)=>`<div class="t ${r?'r':''}" style="--k:${k};--tc:${lightK(k)?'#111':'#fff'}">${r?`<b>${sc}</b><span>${esc(t.code)}</span><i></i>`:`<i></i><span>${esc(t.code)}</span><b>${sc}</b>`}</div>`;
  return `<div class="sb">${side(hk,hkK,a)}<div class="mn">${M.min||0}'</div>${side(ak,akK,b,1)}</div>`}
function matchday(){const hk=M.home?M.me:M.opp,ak=M.home?M.opp:M.me,spons=Object.values(G.spon||{}),brand=spons.length?pick(spons).brand:pick(SPONS.flatMap(x=>x.brands));
  const divCode=M.intl?'INTL':M.comp?COMP[M.comp].code:(G.lg.slice(0,3).toUpperCase()+(G.div===0?'P':G.div));
  A.innerHTML=`<div class="md plate ${M.comp?"c-"+M.comp:""}"><div class="tvtag it">${M.comp?COMP[M.comp].n.toUpperCase():"WK TV"}</div><div class="crowdbg"></div>
      <div class="crests"><div class="cr">${crest(M.home?{...M.me,kit:myKitNow()}:hk)}</div><div class="cr">${crest(M.home?ak:{...M.me,kit:myKitNow()})}</div></div>
      <div class="mdbar"><div class="shield">${SHIELD(divCode)}</div><div class="nmp" style="--k:${hk===M.me?myKitNow():hk.kit};--tc:${lightK(hk===M.me?myKitNow():hk.kit)?'#111':'#fff'}">${esc(hk.code)}</div><b class="it">V</b><div class="nmp" style="--k:${ak===M.me?myKitNow():ak.kit};--tc:${lightK(ak===M.me?myKitNow():ak.kit)?'#111':'#fff'}">${esc(ak.code)}</div></div>
      <div class="spons"><small class="it">Today's match<br>sponsored by:</small><b class="it">${esc(brand)}</b></div></div>
    <p class="mut" style="text-align:center;margin:10px 0 0">${esc(hk.name)} v ${esc(ak.name)}${M.intl?' · International friendly':M.comp?` · ${COMP[M.comp].n}, ${G[M.comp].round!=null?COMP[M.comp].rounds[G[M.comp].round].toLowerCase():''}`:` · ${esc(divName(G.div))}`}</p>
    <div class="mdnav"><button class="gb" id="mdD">${canSVG('#4fcf22')}<span>Energy</span></button><button class="gb" id="mdB">${ballIcon()}<span>Ball</span></button><button class="gb" id="mdK"><span class="kits"><i style="background:${myKitNow()}"></i><i style="background:${M.opp.kit}"></i></span><span>Match kit</span></button>
      <button class="ballbtn" id="mdP" aria-label="Play">${BALLSVG('mdp')}<span class="arr">${ARROW}</span><small>Play</small></button></div>`;
  $('#mdD').onclick=()=>{const i=G.drinks.findIndex(Boolean);if(i<0){toast('No energy drinks. Buy some in the shop.');return}if(G.energy>=100){toast('You are already full of energy.');return}const D=DRINKS.find(x=>x.id===G.drinks[i]);G.drinks.splice(i,1);G.energy=Math.min(100,G.energy+D.e);save();sfx('good');toast(`${D.n}: +${D.e} energy (${Math.round(G.energy)})`)};
  $('#mdB').onclick=()=>picker('Match ball',['Classic','Hi-vis','Retro'],{classic:'Classic',hivis:'Hi-vis',retro:'Retro'}[G.ball||'classic'],v=>{G.ball={Classic:'classic','Hi-vis':'hivis',Retro:'retro'}[v];save();matchday()});
  $('#mdK').onclick=()=>picker('Match kit',['Home','Away','Third'],M.kit[0].toUpperCase()+M.kit.slice(1),v=>{M.kit=v.toLowerCase();matchday()});
  $('#mdP').onclick=()=>{sfx('whistle');M.feed.push({t:'Kick off',n:1});feedShow();setTimeout(feedRun,500)};scrollTo(0,0)}
const ballIcon=()=>{const st=G.ball||'classic';return st==='hivis'?`<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" fill="#ffe14a" stroke="#1b2a6b" stroke-width="2"/><path d="M24 15l8 6-3 9h-10l-3-9z" fill="#1b2a6b"/></svg>`:st==='retro'?`<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" fill="#a0622d" stroke="#5b3416" stroke-width="2"/><path d="M8 20q16-8 32 0M8 28q16 8 32 0M24 4v40" stroke="#5b3416" stroke-width="2" fill="none"/><path d="M21 22h6M21 25h6" stroke="#f3e1c0" stroke-width="1.5"/></svg>`:BALLSVG('mib')};
/* ---------- the live feed between your chances ---------- */
const WATCH=m=>`<svg class="sw" viewBox="0 0 40 44"><rect x="16" y="1" width="8" height="5" rx="1.5" fill="#9aa3a8"/><circle cx="20" cy="25" r="17" fill="#f4f6f7" stroke="#6b757b" stroke-width="3"/><text x="20" y="31" text-anchor="middle" font-family="Barlow Condensed" font-style="italic" font-weight="800" font-size="16" fill="#222">${m}'</text></svg>`;
const ICO={heart:'<svg viewBox="0 0 24 24"><path d="M12 21S3 15.5 3 9.3C3 6.4 5.2 4.5 7.6 4.5c1.8 0 3.3 1 4.4 2.5 1.1-1.5 2.6-2.5 4.4-2.5C18.8 4.5 21 6.4 21 9.3 21 15.5 12 21 12 21z"/></svg>',
  sword:'<svg viewBox="0 0 24 24"><path d="M20.5 2.5h1v1L11 14l-1-1z"/><path d="M6.5 12.5l5 5-1.4 1.4-1.6-1.6-3 3-1.8-1.8 3-3-1.6-1.6z"/></svg>',
  shield:'<svg viewBox="0 0 24 24"><path d="M12 2l8 3v6c0 5.2-3.4 9.2-8 11-4.6-1.8-8-5.8-8-11V5z"/><path d="M12 5v14.5c3.2-1.6 5.5-4.6 5.5-8.5V7.2z" fill="rgba(0,0,0,.2)"/></svg>'};
const FOTXT={att:'Attack',def:'Defence',both:'Attack and defence'};
const wrHTML=()=>`<span class="hearts">${[1,2,3].map(i=>`<i class="${i<=WR()?'on':''}">${ICO.heart}</i>`).join('')}</span>`;
const foHTML=()=>{const f=FO();return `<span class="foi">${f!=='def'?`<i>${ICO.sword}</i>`:''}${f!=='att'?`<i>${ICO.shield}</i>`:''}</span>`};
const tacticTxt=()=>`Work rate ${['','low: about two chances a match, saves energy','normal: about three chances','high: four to six chances, uses more energy'][WR()]}. Focus on ${FOTXT[FO()].toLowerCase()}${FO()==='att'?': chances higher up, but the team leaves gaps':FO()==='def'?': chances deeper, team tighter, bonus for a clean sheet':''}.`;
function feedRow(r){if(r.n)return `<li class="fk it">${esc(r.t)}</li>`;const t=r.side==='us'?M.me:r.side==='them'?M.opp:null,k=t?(t===M.me?myKitNow():t.kit):'#3a4246';
  return `<li class="fr it ${r.g?'goal':r.side?'':'neu'} ${r.g&&r===M.feed[M.feed.length-1]?'now':''}" style="--k:${k};--tc:${lightK(k)?'#111':'#fff'}"><span>${esc(r.t)}</span>${r.m?WATCH(r.m):''}</li>`}
function feedShow(){S=null;stopLoop();
  A.innerHTML=`<div class="mt" style="padding-left:14px;margin:6px 0 10px"><div class="meter en ${G.energy<30?'lo':''}" style="grid-column:1/3;--v:${(G.energy/100).toFixed(3)}">${HEART}<em></em><span>Energy</span></div></div>
    <div class="plate fdw"><div id="sbw">${sbHTML()}</div><ol class="fl" id="fl">${M.feed.map(feedRow).join('')}</ol></div>
    <div class="fbt"><button class="gb tac" id="wr" aria-label="Work rate"><span>Work rate</span>${wrHTML()}</button><button class="xb" id="ff" aria-label="Fast forward">»</button><button class="gb tac" id="fc" aria-label="Focus"><span>Focus</span>${foHTML()}</button></div>
    <p class="mut" style="text-align:center;margin:8px 0 0" id="fhint">${tacticTxt()}</p>`;
  const fl=$('#fl');fl.scrollTop=fl.scrollHeight;
  $('#ff').onclick=()=>{M.ff=1;sfx('tap')};
  $('#wr').onclick=()=>{G.wr=WR()%3+1;save();$('#wr').innerHTML=`<span>Work rate</span>${wrHTML()}`;$('#fhint').textContent=tacticTxt();sfx('tap')};
  $('#fc').onclick=()=>{G.focus={both:'att',att:'def',def:'both'}[FO()];save();$('#fc').innerHTML=`<span>Focus</span>${foHTML()}`;$('#fhint').textContent=tacticTxt();sfx('tap')}}
const scoreTxt=()=>{const hk=M.home?M.me:M.opp,ak=M.home?M.opp:M.me;return `${hk.code} ${M.home?M.us:M.them}–${M.home?M.them:M.us} ${ak.code}`};
function feedPush(r){M.feed.push(r);const fl=$('#fl');if(fl){fl.insertAdjacentHTML('beforeend',feedRow(r));fl.scrollTop=fl.scrollHeight}}
function feedPaint(hit){const w=$('#sbw');if(w){w.innerHTML=sbHTML();if(hit!=null){const i=(M.home?0:1)^(hit?0:1),t=w.querySelectorAll('.t')[i];if(t)t.classList.add('hit')}}}
function feedRun(){if(!M)return;clearTimeout(M.ft);
  const tick=()=>{if(!M||!$('#fl'))return;if(feedNext(tick))return;
    if(M.min>=90){feedPush({t:`Full time · ${scoreTxt()}`,n:1});sfx('whistle');M.ft=setTimeout(finishMatch,M.ffAll?300:1300);return}
    M.min++;if(M.min===46&&!M.ht){M.ht=1;feedPush({t:'Second half',n:1})}
    const fo=FO(),lu=Math.max(.08,(1+(M.me.str-M.opp.str)/22+(M.home?.15:0))*.85*{att:1.12,def:.88,both:1}[fo]),lt=Math.max(.08,(1.15+(M.opp.str-M.me.str)/22-(M.home?.1:0))*{att:1.15,def:.8,both:1}[fo]);
    if(Math.random()<lu/90)move('us','goal');else if(Math.random()<lt/90)move('them','goal');
    else{const r=Math.random();if(M.min-(M.lastEv||0)>3&&r<.17){M.lastEv=M.min;const us=Math.random()<clamp(.5+(M.me.str-M.opp.str)/60,.25,.75);r<.095?move(us?'us':'them',Math.random()<.68?'shot':'fizz'):colour()}}
    if(M.min===45)M.q.push([{t:()=>`Half time · ${scoreTxt()}`,n:1},900]);
    feedPaint();
    if(!M.noMore&&!M.q.length&&M.n<6&&M.min<89&&M.min-M.lastCh>=WRP[WR()][2]&&(Math.random()<chanceRate()||M.n<Math.floor((M.min-5)/WRP[WR()][1]))){M.lastCh=M.min;feedPush({t:youLine(),side:'us',m:M.min,my:1});M.ff=0;M.ft=setTimeout(playChance,900);return}
    M.ft=setTimeout(tick,M.ff||M.ffAll?12:95)};tick()}
function pitchHTML(){return `<div id="sbw" style="margin-top:4px">${sbHTML()}</div>
    <div class="minr"><span id="mn">${M.home?'Home':'Away'} · ${FOTXT[FO()]}</span><span id="mc">Chance ${M.n}</span></div>
    <div class="stage" id="stage"><canvas id="cv"></canvas><div class="tip" id="tip" style="display:none"></div></div>
    <div class="minr" style="min-height:22px"><span id="com" style="color:#fff"></span></div>
    <div class="mfoot"><button class="gb grey" id="hint">Hint · ${EGH.n(M.hints)}</button><button class="gb grey" id="skip">Sim to full time</button></div>`}
function playChance(){if(!M)return;M.n++;A.innerHTML=pitchHTML();
  $('#hint').onclick=hint;$('#skip').onclick=()=>{if(confirm('Skip the rest of your chances and go to full time?')){stopLoop();S=null;M.noMore=1;M.ffAll=1;feedShow();feedRun()}};
  scrollTo(0,0);const r=Math.random(),type=M.n===1?'open':r<.06?'pen':r<.15?'fk':r<.24?'corner':r<.33?'counter':r<.48?'cross':r<.58?'oneon':'open';M.cur={min:M.min,type,r0:M.rating};scene(type)}
function com(t){const c=$('#com');if(c)c.textContent=t}
function paint(){feedPaint()}
function scene(type){const myKit=myKitNow(),clash=nearK(M.opp.kit,myKit),oppKit=clash?(lightK(myKit)?'#222222':'#f4f4f4'):M.opp.kit;
  const sc2=(k,t,own)=>own&&t.sec&&!nearK(t.sec,k)?t.sec:lightK(k)?'#1a1a1a':'#f4f4f4';S={mySec:sc2(myKit,M.me,M.kit==='home'),oppSec:sc2(oppKit,M.opp,!clash),mode:'match',type,t:0,ph:'aim',ball:{x:0,y:0,z:0,vx:0,vy:0,vz:0},me:null,mates:[],defs:[],kpr:person(55,1.6),myKit,oppKit,myPat:M.kit==='home'?M.me.pat||'plain':'plain',oppPat:clash?'plain':M.opp.pat||'plain',kprKit:['#1f9d55','#6a994e','#00a6a6'].includes(oppKit)?'#ff8c1a':'#a6f03a',label:surname(),kickT:-9,moves:0,last:'me'};
  const Lv=L(),hard=G.lvl==='hard'?1:G.lvl==='easy'?-1:0,str=M.opp.str>M.me.str+3?1:0;
  if(type==='pen'){S.pen=true;S.me=person(55,21.5);S.ball={...S.ball,x:55,y:18}}
  else if(type==='fk'){const x=rnd(32,78),y=rnd(28,35);S.me=person(x,y+1.5);S.ball={...S.ball,x,y};
    const a=Math.atan2(0-y,(x<55?52:58)-x),wx=x+Math.cos(a)*15,wy=y+Math.sin(a)*15,px=-Math.sin(a),py=Math.cos(a);
    for(let i=0;i<4;i++){const o=(i-1.5)*1.7;S.defs.push(person(wx+px*o,wy+py*o,{wall:1}))}
    S.defs.push(person(rnd(42,68),rnd(6,12)));S.defs.push(person(rnd(42,68),rnd(8,14)));S.mates.push({...person(rnd(44,66),rnd(8,15)),lane:55,off:-4});S.kpr.x=x<55?57:53}
  else if(type==='corner'){const sd=pick([-1,1]),cx=sd<0?.9:109.1;S.vw=66;S.ball={...S.ball,x:cx,y:.9};S.me=person(cx-sd*1.2,2.2);S.camFix={x:sd<0?31:79,y:'top'};
    const spots=[[rnd(42,47),rnd(5,9)],[rnd(52,58),rnd(12,16)],[rnd(63,68),rnd(6,11)]];spots.forEach(([x,y])=>{S.mates.push({...person(x,y),lane:x,off:-2});S.defs.push(person(x+rnd(-1.5,1.5),y-rnd(1,2)))});
    S.defs.push(person(sd<0?50:60,2.5));S.kpr.x=sd<0?53:57}
  else if(type==='cross'){const sd=pick([-1,1]);S.me=person(55-sd*rnd(1,6),rnd(17,21));const w=person(55+sd*rnd(33,42),rnd(17,23));S.mates.push({...w,lane:w.x,off:0,role:'wing'});S.mates.push({...person(55+sd*rnd(3,8),rnd(9,13)),lane:55,off:-3,role:'nine'});
    S.defs.push(person(w.x-sd*rnd(4,6),w.y-rnd(4,6)),person(S.me.x+rnd(-3,3),S.me.y-rnd(3.6,5)),person(55-sd*rnd(5,9),rnd(6,9)));if(hard>=0)S.defs.push(person(55+sd*rnd(6,10),rnd(7,10)));S.ball={...S.ball,x:w.x-sd*.7,y:w.y-1};S.ph='mate';S.holder=S.mates[0];S.dribT=0;S.wait=9;S.last='mate'}
  else if(type==='oneon'){const x=rnd(42,68),y=rnd(33,42);S.me=person(x-.75,y+1);S.ball={...S.ball,x,y};S.kpr.y=rnd(3,6);S.defs.push(person(x+pick([-1,1])*rnd(4,6),y+rnd(3.5,5)),person(x+pick([-1,1])*rnd(9,14),y+rnd(1,4)));if(hard>0)S.defs.push(person(55+rnd(-14,14),y-9));const w=clamp(x+pick([-1,1])*rnd(14,20),10,100);S.mates.push({...person(w,y+2),lane:w,off:4,role:'wing'});S.pressM='mid'}
  else{const counter=type==='counter',y=counter?rnd(74,88):({att:rnd(28,50),def:rnd(50,74),both:rnd(36,64)})[FO()],x=rnd(24,86),side=x<55?1:-1;S.me=person(x-.75,y+1);S.ball={...S.ball,x,y};
    const wx=clamp(x+side*rnd(20,30),8,102);S.mates.push({...person(wx,y-rnd(4,12)),lane:wx,off:rnd(-2,4),role:'wing'});
    const cx=clamp(55+rnd(-12,12),20,90);S.mates.push({...person(cx,Math.max(14,y-rnd(16,26))),lane:cx,off:rnd(-6,0),role:'nine'});
    if(!counter||Math.random()<.5)S.mates.push({...person(clamp(x-side*rnd(7,10),6,104),Math.min(170,y+rnd(4,8))),lane:x,off:0,role:'support',side:-side});
    const rp=Math.random();S.pressM=counter?(rp<.5?'mid':'low'):rp<.35?'high':rp<.75?'mid':'low';
    const nd=clamp((counter?3:4)+str+hard,3,6),pd=S.pressM==='high'?rnd(5,7):S.pressM==='mid'?rnd(9,13):rnd(15,19);S.defs.push(person(clamp(x+pick([-1,1])*rnd(2,6),8,102),y-pd));
    for(let i=1;i<nd;i++)S.defs.push(person(clamp(28+(i-1)*(54/Math.max(1,nd-2))+rnd(-5,5),12,98),clamp(rnd(10,y*.55),8,y-9)))}
  if(!S.pressM)S.pressM='mid';S.mates.forEach(m=>{m.rn=null;m.cmd=null});
  castScene();
  const surn=surname();com(type==='cross'?`${M.min}' ${S.mates[0].nm} gets away down the ${S.mates[0].x<55?'left':'right'}. ${surn} is in the box…`:type==='oneon'?`${M.min}' ${surn} is through on goal!`:type==='pen'?`${M.min}' Penalty! ${surn} steps up…`:type==='corner'?`${M.min}' Corner. ${surn} to take it.`:type==='fk'?`${M.min}' Free kick in a dangerous spot.`:type==='counter'?`${M.min}' ${surn} breaks from halfway…`:`${M.min}' ${surn} picks it up ${S.ball.y>55?'in midfield':'thirty yards out'}${S.pressM==='high'?'. They press straight away!':S.pressM==='low'?' with time to look up.':'.'}`);
  fit();bindInput();camTo(0,1);loop();
  const first=!G.stat.apps&&M.i===0;
  setTip(type==='pen'?'Pull back away from your target, then strike the middle of the ball.':type==='fk'?'Pull back to aim, then strike under the ball to lift it over the wall. Hit the side to bend it.':type==='corner'?'Pull back to aim at a team-mate, then strike under the ball to float it in for a header.':type==='cross'?'A cross is coming. Tap the goal as the ring closes to hit it first time.':type==='oneon'?'One on one! Dribble round the keeper, chip him, or pick your corner.':first?'Pull back like a catapult to kick. Or hold your finger down to dribble.':'');S.keepTip=type!=='open'||first;
  if(type!=='open'&&type!=='counter')call({pen:'Penalty!',fk:'Free kick',corner:'Corner',cross:'Cross!',oneon:'One on one!'}[type],true)}
function commentary(kind,mine){const n=surname();
  const mt=S.shooter&&S.shooter.nm||'Team-mate',T={goal:mine?S.hg?[`GOAL! ${n} rises highest and powers the header in!`,`GOAL! A towering header from ${n}!`,`GOAL! ${n} hangs in the air and nods it home!`]:S.firstHit?[`GOAL! ${n} hits it first time, and it flies in!`,`GOAL! What a finish! ${n} on the volley!`,`GOAL! No touch needed. ${n} sweeps it in!`]:S.pen?[`GOAL! ${n} sends the penalty home!`,`GOAL! Nerves of steel from ${n} at the spot!`]:[`GOAL! ${n} buries it, and the crowd is on its feet!`,`GOAL! ${n} picks out the corner. What a finish!`,`GOAL! ${n} beats the keeper all ends up!`,`GOAL! Cool as you like from ${n}!`]:S.fromMyPass?[`GOAL! Lovely ball from ${n}, and ${mt} tucks it away!`,`GOAL! ${mt} scores, but what a pass from ${n}!`,`GOAL! ${n} sets it up on a plate for ${mt}!`]:[`GOAL! ${mt} finishes it off.`,`GOAL! ${mt} is in the right place to turn it in!`],
    post:[`${n} hits the post! The whole ground gasps.`,`Off the woodwork! ${n} can't believe it.`],bar:[`It crashes off the crossbar! So close from ${n}.`,`The bar is still shaking from that one!`],wide:[`${mine?n:mt} drags it wide of the far post.`,`Wide. ${mine?n:mt} looks to the sky.`,`${mine?n:mt} opens his body, but it slides past the post.`],over:[`${mine?n:mt} leans back and sends it over the bar.`,`Blazed over! Someone in row Z has a souvenir.`],out:[`It runs out of play before anyone can reach it.`,`Too heavy, and it goes behind.`],
    parry:[`The keeper flings himself across to push it away!`,`What a save! ${mine?n:mt} was already celebrating.`,`A strong hand from the keeper keeps it out.`],catch:[`Straight into the keeper's arms.`,`The keeper gathers it comfortably.`],blocked:[`Charged down by the wall.`,`The wall does its job and blocks it.`],intercept:[`The pass from ${n} is read and cut out.`,`A defender steps in to steal it. Good try from ${n}.`],offside:[`The flag is up. Offside, by half a yard.`,`Offside. The run went a moment too soon.`],cleared:[`Headed away by the defence.`,`A big defender gets there first and heads it clear.`],tackle:[`Strong tackle! ${n} is left on the ground.`,`${n} tries to go past his man, but he wins it cleanly.`],lost:[`${n} is crowded out and loses it.`,`Too many defenders around ${n}, and the chance has gone.`]};
  return pick(T[kind]||['…'])}
function hint(){if(!S||S.mode!=='match'||S.ph!=='aim'||!EGH.has(M.hints))return;M.hints=EGH.take(M.hints);$('#hint').textContent='Hint · '+EGH.n(M.hints);const b=S.ball,k=S.kpr;
  const lane=(ax,ay,bx,by)=>Math.min(99,...S.defs.map(d=>{const t=clamp(((d.x-ax)*(bx-ax)+(d.y-ay)*(by-ay))/((bx-ax)**2+(by-ay)**2),0,1);return hyp(ax+(bx-ax)*t-d.x,ay+(by-ay)*t-d.y)-(d.wall?1.5:0)}));
  const sx=k.x>55?GL+1.3:GR-1.3,sc=lane(b.x,b.y,sx,0);
  const best=S.mates.map(m=>({m,c:lane(b.x,b.y,m.x,m.y)-(m.y>b.y?6:0)+(b.y-m.y)*.05})).sort((a,c)=>c.c-a.c)[0];
  const dir=(tx,ty)=>{const dx=tx-b.x,dy=ty-b.y,d=hyp(dx,dy);return{ux:dx/d,uy:dy/d,d}};
  const ahead=Math.min(99,...S.defs.filter(d=>!d.wall&&d.y<b.y+1).map(d=>hyp(d.x-b.x,d.y-b.y))),side=sx<55?'left':'right';
  if(S.type==='corner'){const t=S.mates.slice().sort((a,c)=>a.y-c.y)[0]||{x:55,y:8},v=dir(t.x,t.y);S.ghost={...v,p:clamp((v.d+10)/maxV(),.3,1)};S.hintMate=t;setTip('Float it to the flashing team-mate: pull back opposite the arrow, then strike under the ball for a header.')}
  else if(S.type==='fk'){const v=dir(sx,0);S.ghost={...v,p:.82};setTip(`Pull back opposite the white arrow, then strike under the ball to lift it over the wall into the ${side} corner.`)}
  else if(S.pen){const v=dir(sx,0);S.ghost={...v,p:.9};setTip(`Keepers guess. Go hard and low into the ${side} corner: strike the middle or top of the ball.`)}
  else if(b.y<30&&sc>2.4){const v=dir(sx,0);S.ghost={...v,p:b.y<14?.75:.95};setTip(`Shoot! The ${side} side of the goal is open. Pull back opposite the arrow and strike the top of the ball to keep it low.`)}
  else if(b.y<22&&k&&k.y>3.5){const v=dir(55,0);S.ghost={...v,p:.7};setTip('The keeper is off his line: strike under the ball to chip him.')}
  else if(best&&best.c>2.2&&(ahead<7||b.y>45)){const v=dir(best.m.x,best.m.y);S.ghost={...v,p:clamp((v.d+16)/maxV(),.2,1)};S.hintMate=best.m;setTip(ahead<7?'A defender is close. Pass to the flashing team-mate: his lane is open.':'Long way out. Pass forward to the flashing team-mate.')}
  else if(ahead>=7){const v=dir(clamp(b.x+(55-b.x)*.4,6,104),b.y-10);S.ghost={...v,p:.3};setTip('Space ahead: push the stick (or hold your finger down) and dribble at goal. If a red ! appears, cut away sharply.')}
  else{const v=dir(clamp(b.x+(55-b.x)*.3,6,104),b.y-12);S.ghost={...v,p:.35};setTip('Crowded here. Knock it into space with a short pull and run onto it.')}
  S.keepTip=true}
/* the numbers behind a match, for the season, the career and the record book */
function bookStats(r,league){for(const o of league?[G.stat,G.career]:M.intl||M.comp==='tour'?[]:[G.career]){o.shots=(o.shots||0)+M.shots;o.sot=(o.sot||0)+M.sot;o.sg=(o.sg||0)+M.goals;o.kp=(o.kp||0)+M.kp+M.assists;o.drb=(o.drb||0)+M.drb;o.cs=(o.cs||0)+(M.cs||0);o.st=(o.st||0)+(M.st||0)}
  const B=G.rec,n=M.opp.name;G.rl.push([r,n]);if(G.rl.length>40)G.rl.shift();if(!B.r||r>B.r[0])B.r=[r,n];if(M.goals&&(!B.g||M.goals>B.g[0]))B.g=[M.goals,n];const d=M.us-M.them;if(d>0&&(!B.w||d>B.w[0]))B.w=[d,`${M.us}–${M.them}`,n];B.cur=M.goals?(B.cur||0)+1:0;B.run=Math.max(B.run||0,B.cur)}
function finishMatch(){stopLoop();S=null;const posB=M.intl||M.comp||!G.table.some(t=>t.p)?0:sortT(G.table).findIndex(t=>t.mine)+1;
  const r=clamp(Math.round((6+(M.rating-6)*1.25+(M.us>M.them?.3:M.us<M.them?-.3:0)-(G.energy<25?.4:0)+(FO()==='def'&&M.them===0?.3:0)+(WR()-2)*.1)*10)/10,3,10),score=M.home?[M.us,M.them]:[M.them,M.us],starman=r>=8.3;
  M.r=r;bookStats(r,!M.comp&&!M.intl);logMatch(r);let vowLine='';
  const ag=staffOn('agent'),hn=M.home?M.me.name:M.opp.name,an=M.home?M.opp.name:M.me.name;let bonus=0,spGain=r>=8?2:r>=6.8?1:0;
  let tieLine='';if(M.comp){const tr=M.comp==='tour',C0=tr?G.intl:G.career;C0.apps++;C0.goals+=M.goals;C0.assists+=M.assists;C0.passes+=M.passes;if(!tr){C0.rsum+=r;C0.rn++}else if(starman)C0.starman++;if(M.goals>=3)C0.hat++;
    bonus=Math.round((M.goals*G.gb+M.assists*G.ab)*(1+(ag?ag.v:0)));G.money+=bonus;R('boss',(r-6.2)*4);R('fans',M.goals*5+(r-6.5)*2+(M.comp==='cont'?3:1));
    if(G.boots&&G.boots.left>0){G.boots.left--;if(!G.boots.left){toast(`Your ${G.boots.n} have worn out.`);G.boots=null}}
    tieLine=tieResult(M.comp,M.us,M.them,true)}
  else if(M.intl){const I=G.intl;I.apps++;I.goals+=M.goals;I.assists+=M.assists;I.passes+=M.passes;if(M.goals>=3)I.hat++;if(starman)I.starman++;G.callup=null;R('fans',3+M.goals*3);R('boss',2);
    news(M.goals?`${surname()} scores for ${G.nat}`:`${G.nat} cap for ${surname()}`,`${hn} ${score[0]}–${score[1]} ${an}. ${G.name} won cap number ${I.apps}, rated ${r.toFixed(1)}.`)}
  else{playRound([M.us,M.them]);G.form=[...(G.form||[]),M.us>M.them?'W':M.us<M.them?'L':'D'].slice(-5);const S0=G.stat,C=G.career;S0.apps++;C.apps++;S0.goals+=M.goals;C.goals+=M.goals;S0.assists+=M.assists;C.assists+=M.assists;S0.passes+=M.passes;C.passes+=M.passes;S0.ratings.push(r);C.rsum+=r;C.rn++;
    if(M.goals>=3){S0.hat++;C.hat++}if(starman){S0.starman++;C.starman++}
    bonus=Math.round((M.goals*G.gb+M.assists*G.ab)*(1+(ag?ag.v:0)));G.money+=bonus;
    R('boss',(r-6.2)*5);R('fans',M.goals*4+(r-6.5)*2);R('team',M.passes*1.2+M.assists*3-M.lost);
    if(G.boots&&G.boots.left>0){G.boots.left--;if(!G.boots.left){toast(`Your ${G.boots.n} have worn out.`);G.boots=null}}
    if(S0.apps%2===0&&G.sk.stam<99)G.sk.stam++;
    news(M.goals>=3?`Hat-trick hero ${surname()}!`:M.goals?`${surname()} on target`:starman?`${surname()} the star man`:r<5.5?`Off day for ${surname()}`:`${hn} ${score[0]}–${score[1]} ${an}`,
      `${hn} ${score[0]}–${score[1]} ${an}. ${G.name} ${M.goals?`scored ${M.goals===1?'once':M.goals+' times'}${M.assists?` and set up ${M.assists}`:''}`:M.assists?`set up ${M.assists===1?'a goal':M.assists+' goals'}`:'played'}, rated ${r.toFixed(1)}.`);
    // sponsors watch your form
    R('spons',(r-6.5)*4+M.goals*2);const deals=Object.keys(G.spon);if(G.rel.spons<15&&deals.length){const k=pick(deals),d=G.spon[k];delete G.spon[k];G.rel.spons=40;news(`${d.brand} drop ${surname()}`,`${d.brand} have ended their deal with ${G.name} after a poor run of form.`)}
    // international call-up
    const w=G.week;if([7,14,20].includes(w)&&(star()>=4&&avg()>=6.6||star()>=6)){const n=pick(ALLNATS.filter(x=>x!==G.nat));G.callup={name:n,code:n.replace(/[^A-Za-z]/g,'').slice(0,3).toUpperCase(),kit:KITS[hash(n)%KITS.length],str:62+rnd(0,26)};news(`${surname()} called up!`,`${G.name} has been named in the ${G.nat} squad for the friendly against ${n}.`)}}
  G.energy=Math.max(0,G.energy-clamp(26-G.sk.stam*.14,10,26)*[0,.75,1,1.3][WR()]*(geared('tights')?.85:1));if(M.comp)G.energy=Math.min(100,G.energy+(M.comp==='tour'?45:12));R('boss',(WR()-2)*2);G.sp+=spGain;G.career.maxStar=Math.max(G.career.maxStar,star());
  const res=M.us>M.them?'won':M.us<M.them?'lost':'drew';if(!M.comp&&!M.intl)vowLine=checkVow(r,res);save();sfx(res==='won'?'fanfare':res==='lost'?'lose':'tick');
  const posA=M.intl||M.comp?0:sortT(G.table).findIndex(t=>t.mine)+1,mates=M.me.sq?M.me.sq.map(q=>shortN(q[0])):SURN.map(n=>pick(NAMES.m)[0]+'. '+n),mrate=+(rnd(6.2,7.4)+(M.us-M.them)*.25).toFixed(1),motm=r>=Math.max(7.6,mrate)?null:{n:pick(mates),r:Math.max(mrate,7.6)};
  A.innerHTML=`<div class="plate ft"><div class="k">${M.intl?'International · ':M.comp?esc(COMP[M.comp].n)+' · ':''}Full time</div>${tieLine?`<p class="motm it" style="margin:6px 0 0">${esc(tieLine)}</p>`:''}
    <div style="margin-top:10px">${sbHTML().replace(/>\d+'</,">FT<")}</div>
    <div class="big"><div><span class="k">Rating</span><b style="color:${r>=8?'#9be84a':r<5.5?'#ff6a6a':'#fff'}">${r.toFixed(1)}</b></div><div><span class="k">Goals</span><b>${M.goals}</b></div><div><span class="k">Assists</span><b>${M.assists}</b></div><div><span class="k">Passes</span><b>${M.passes}</b></div></div><p class="mut msts">Shots ${M.shots} (${M.sot} on target) · Key passes ${M.kp+M.assists} · Beat ${M.drb} player${M.drb===1?'':'s'}${M.st?` · Clean strikes ${M.cs||0} of ${M.st}`:''}</p>${vowLine?`<p class="vow it">${esc(vowLine)}</p>`:''}
    <p class="motm it">${motm?`Player of the match: ${esc(motm.n)} (${motm.r.toFixed(1)})`:`★ Player of the match: ${esc(G.name)}`}</p>
    ${M.ch&&M.ch.length?`<div class="k ftk">Your chances</div><ol class="chl">${M.ch.map(c=>`<li><b>${c.min}'</b><span>${CHT[c.type]||'Open play'}</span><em class="${c.kind==='goal'&&c.mine?'gd':c.d<-.05?'bd':''}">${chOut(c)}</em><i class="${c.d>=.05?'up':c.d<=-.05?'dn':''}">${Math.abs(c.d)<.05?'0.0':(c.d>0?'+':'−')+Math.abs(c.d).toFixed(1)}</i></li>`).join('')}</ol>`:''}
    ${M.intl||M.comp?'':`<div class="k ftk">League · ${esc(divName(G.div))}</div>${miniTable(posB,posA)}`}
    ${!M.intl&&!M.comp&&G.form&&G.form.length?`<div class="form">${G.form.map(x=>`<i class="${x}">${x}</i>`).join('')}</div>`:''}
    <p class="boss it">${esc(bossSays(r))}</p>
    ${r<7?`<p class="ctip">💡 ${esc(coachTip())}</p>`:''}
    <p class="mut" style="margin:12px 0 0">${bonus?`Bonuses ${money(bonus)}. `:''}${spGain?`+${spGain} skill point${spGain>1?'s':''}. `:''}${M.intl?'Fans love seeing you in national colours.':M.comp?'Cup nights make names.':`Wages ${money(G.wage)} paid.`}</p>
    <div class="nextrow"><button class="ballbtn" id="cont" aria-label="Continue">${BALLSVG('cb')}<span class="arr">${ARROW}</span></button></div></div>`;
  $('#cont').onclick=()=>{M=null;hub()};
  if(!M.intl&&M.us>M.them&&window.EGS)try{EGS.earn(25,'win bonus')}catch(e){}}

const SURN=['Hughes','Okafor','Bennett','Patel','Doyle','Mensah','Clarke','Reid','Silva','Novak','Byrne','Ward','Kowalski','Adeyemi'];
const CHT={open:'Open play',counter:'Counter',cross:'Cross',oneon:'One on one',fk:'Free kick',corner:'Corner',pen:'Penalty'};
function chOut(c){const k=c.kind;if(k==='goal')return c.mine?'Goal':c.fromPass?'Assist':'Team-mate scored';
  return ({parry:'Saved',catch:'Saved',wide:'Missed',over:'Over the bar',tackle:'Tackled',intercept:'Intercepted',blocked:'Blocked',offside:'Offside',cleared:'Cleared',out:'Out of play',lost:c.mine?'Lost it':'Team-mate lost it'})[k]||'Chance gone'}
function miniTable(b,a){const T=sortT(G.table),i=a-1,lo=clamp(i-2,0,Math.max(0,T.length-5)),rows=T.slice(lo,lo+5),mv=b&&a?b-a:0;
  return `<table class="mtab"><tbody>${rows.map((t,j)=>`<tr class="${t.mine?'me':''}"><td>${lo+j+1}</td><td>${esc(t.name)}${t.mine&&mv?` <i class="${mv>0?'up':'dn'}">${mv>0?'▲':'▼'}${Math.abs(mv)}</i>`:''}</td><td>${t.p}</td><td>${t.gf-t.ga>0?'+':''}${t.gf-t.ga}</td><td><b>${t.pts}</b></td></tr>`).join('')}</tbody></table>`}
function bossSays(r){const n=surname();return r>=8.5?`The boss: “That's what I signed you for, ${n}.”`:r>=7.3?'The boss: “Good shift. Keep it going.”':r>=6.3?'The boss: “Solid. I want more from you in the box.”':r>=5.3?'The boss: “Not your day. Back to work on Monday.”':`The boss: “That's not good enough. Another one like that and you're out of the side.”`}
function coachTip(){const C=M.ch||[],n=k=>C.filter(c=>c.mine&&(Array.isArray(k)?k.includes(c.kind):c.kind===k)).length;
  if(n('tackle')>=2)return 'You were tackled a lot. When a defender shows a red !, change direction sharply: that is a skill move and it beats the tackle.';
  if(n(['parry','catch'])>=2)return 'The keeper saved most of your shots. Aim for the corners, not the middle, and strike the top of the ball to keep it low.';
  if(n(['wide','over'])>=2)return 'Shots flew off target. Get closer before you shoot, and pull back a little less for more control.';
  if(n('intercept')>=2)return 'Passes were cut out. Pass to team-mates with a ball bubble above their head: those lanes are open.';
  if(n('offside')>=1)return 'Watch the dashed offside line. Pass before the runner crosses it.';
  if(C.length<4)return 'Few chances came your way. Raise your work rate in the match feed for more, at the cost of energy.';
  if(G.energy<35)return 'You are low on energy, and that slows you down. Take a rest day or have an energy drink before the next match.';
  return 'Use your hints: they show the best option for each chance, and why.'}
