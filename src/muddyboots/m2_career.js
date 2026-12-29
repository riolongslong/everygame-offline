/* =================== THE CAREER ===================
   One player, one week at a time. G is the whole save as plain data. No page code: src/muddyboots/season.js plays careers through these functions.
   sk: the twelve skills, 0-100. mgr, media, mates, ag (agent), love.r: how each of them feels about you, 0-100. en: energy. mood: morale.
   club: [country, number]. div[country][tier]: the club numbers in it. tab: the same shape, [played, won, drawn, lost, for, against, points]. */
let G=null;const SAVE='eg.muddyboots.save';
const LV={easy:{n:'Easy',win:1.4,kp:.78,def:.8,gain:1.15,hints:6,note:'Wider timing, slower keepers and defenders, six hints a match, and people forgive you sooner.'},normal:{n:'Normal',win:1,kp:1,def:1,gain:1,hints:3,note:'Fair timing, sharp keepers, three hints a match.'},hard:{n:'Hard',win:.76,kp:1.2,def:1.18,gain:.9,hints:1,note:'Tight timing, keepers who guess right, one hint a match, and a manager with a short memory.'}};
const L=()=>LV[G.lvl]||LV.normal;
const cur=()=>LAND[G.club?G.club[0]:G.home].cur;
const money=(n,c)=>{const a=Math.abs(Math.round(n));return(n<0?'−':'')+(c||cur())+(a>=1e6?(a/1e6).toFixed(a>=1e7?1:2).replace(/\.?0+$/,'')+'m':a.toLocaleString('en-GB'))};
const tierOf=c=>G.div[c[0]].findIndex(d=>d.includes(c[1]));
/* how big a club is, 1 to 10: its country, its division, and a little of its own */
const presAt=(k,t,i)=>clamp(LAND[k].top-t*(k==='England'?2.35:2.5)+(CLUBS[k][i].q-.5)*1.5,1,10);
const pres=c=>presAt(c[0],tierOf(c),c[1]);
const wageFor=(p,k)=>200*Math.pow(1.93,p)*LAND[k].m;
const round=n=>{const s=n<1000?10:n<10000?50:n<100000?500:5000;return Math.max(s,Math.round(n/s)*s)};
const top6=()=>avg(SK.map(k=>G.sk[k]).sort((a,b)=>b-a).slice(0,6)),ability=()=>avg(SK.map(k=>G.sk[k]))*.45+top6()*.55;
const agent=()=>AGENTS.find(a=>a.id===G.agent),lover=()=>G.love&&LOVES.find(a=>a.id===G.love.id);
const form=()=>G.last.length?avg(G.last.slice(-5)):6;
const boots=()=>BOOTS.find(b=>b.id===G.boots.id)||BOOTS[0];
const eff=k=>clamp(G.sk[k]+(G.boots.wk>0?boots().b:0)+(G.mood-50)*.05,0,100);
const homeOf=()=>HOMES.find(h=>h.id===G.live)||HOMES[0],upOf=id=>G.up[id]||0;
const prestige=()=>{const v=a=>a.sort((x,y)=>y-x).reduce((t,x,i)=>t+x*(i?.25:1),0),c=G.cars.map(id=>CARS.find(q=>q.id===id).pr+sum(CARUP.slice(0,upOf(id)).map(u=>u[2]))),h=G.homes.map(id=>HOMES.find(q=>q.id===id).pr+sum(HOMEUP.slice(0,upOf(id)).map(u=>u[2])));return Math.round(v(c)+v(h))};
const homeHas=w=>HOMEUP.slice(0,upOf(G.live)).some(u=>u[3]===w);
/* how famous your life really makes you. Fame drifts to it, and showing your face lifts you only so far above it */
const fameT=()=>{const lv=lover();return clamp((G.club?pres(G.club)*3.4:0)+prestige()*.42+clamp(form()-6,-1,2)*9+G.st.g*.35+(lv?lv.buzz*3:0)+(G.nst.a?6:0)+(G.wcw?10:0)+(agent()?agent().pull*2.5:0),0,99)};
const up=(k,v)=>{if(k==='media'&&v>0)v*=clamp((fameT()+26-G.media)/34,.04,1);return G[k]=clamp(G[k]+v,0,100)};
const worth=()=>G.cash+sum(G.cars.map(id=>{const q=CARS.find(x=>x.id===id);return q.p*(.5+sum(CARUP.slice(0,upOf(id)).map(u=>u[1]))*.5)}))+sum(G.homes.map(id=>{const q=HOMES.find(x=>x.id===id);return q.p*(.9+sum(HOMEUP.slice(0,upOf(id)).map(u=>u[1]))*.7)}));
const note=(t,k)=>G.mail.push({t,k:k||''});
const ST0=()=>({a:0,g:0,as:0,r:0,mom:0,sh:0,hat:0,pg:0});

/* ---------- fixtures and tables ---------- */
const ROUNDS=(()=>{const n=NCLUB,ids=[...Array(n).keys()],o=[];for(let r=0;r<n-1;r++){const pr=[];for(let i=0;i<n/2;i++){const a=ids[i],b=ids[n-1-i];pr.push((r+i)%2?[b,a]:[a,b])}o.push(pr);ids.splice(1,0,ids.pop())}return o.concat(o.map(pr=>pr.map(([a,b])=>[b,a])))})();
const weeks=()=>G.fmt==='half'?13:26;
const row=()=>[0,0,0,0,0,0,0];
function blankTabs(){G.tab={};for(const k of LANDS)G.tab[k]=G.div[k].map(d=>d.map(row));G.sco={}}
const sorted=(k,t)=>G.div[k][t].map((c,i)=>({c,i,r:G.tab[k][t][i]})).sort((a,b)=>b.r[6]-a.r[6]||(b.r[4]-b.r[5])-(a.r[4]-a.r[5])||b.r[4]-a.r[4]||a.i-b.i);
const myPos=()=>{const t=tierOf(G.club);return sorted(G.club[0],t).findIndex(x=>x.c===G.club[1])+1};
function addRes(a,b,x,y){a[0]++;b[0]++;a[4]+=x;a[5]+=y;b[4]+=y;b[5]+=x;if(x>y){a[1]++;a[6]+=3;b[3]++}else if(x<y){b[1]++;b[6]+=3;a[3]++}else{a[2]++;b[2]++;a[6]++;b[6]++}}
const rate=(a,b,h)=>clamp(1.28+(a-b)*.3+(h?.16:-.08),.25,4.2);
function fixture(w){const[k,i]=G.club,t=tierOf(G.club),me=G.div[k][t].indexOf(i),p=ROUNDS[w??G.wk].find(q=>q.includes(me)),h=p[0]===me;return{home:h,opp:[k,G.div[k][t][h?p[1]:p[0]]],me,o:h?p[1]:p[0],t}}
/* a division's games this week. Yours is left out: it is added by finishMatch */
function playRound(k,t,skip){const out=[];for(const[a,b]of ROUNDS[G.wk]){if(skip&&(a===skip[0]||b===skip[0]))continue;const A=G.div[k][t][a],B=G.div[k][t][b],x=pois(rate(presAt(k,t,A),presAt(k,t,B),1)),y=pois(rate(presAt(k,t,B),presAt(k,t,A),0));out.push([a,b,x,y])}return out}
/* who else is scoring in your division */
function credit(ci,n,only){const key=ci;const s=G.sco[key]=G.sco[key]||[0,0];for(let i=0;i<n;i++){const r=Math.random();if(only||r<.42)s[r<.26?0:1]++}}
const scorers=()=>{const k=G.club[0],t=tierOf(G.club),o=[];for(const ci of G.div[k][t]){const q=squad([k,ci],G.season).fw,s=G.sco[ci]||[0,0];q.forEach((n,i)=>o.push({n,c:[k,ci],g:s[i]||0}))}if(G.club)o.push({n:G.name,c:G.club,g:G.st.g-(G.st.g0||0),me:1});return o.sort((a,b)=>b.g-a.g||(b.me?1:0)-(a.me?1:0))};

/* ---------- beginning ---------- */
const TRIAL=10,TRIALCAP=34;
function newCareer(o){G={v:1,name:o.name,nat:o.nat,home:o.land,lvl:o.lvl||'normal',fmt:o.fmt||'full',meet:o.meet||'any',look:o.look||{sk:1,hair:'short',hc:'#2a1a12'},num:o.num||9,age:18,season:1,wk:0,tot:0,trial:TRIAL,club:null,
  sk:Object.fromEntries(SK.map(k=>[k,ri(8,15)])),fr:Object.fromEntries(SK.map(k=>[k,0])),mgr:50,media:3,mates:45,ag:55,mood:62,en:100,cash:120,con:null,agent:null,love:null,met:[],ex:[],cars:[],homes:['bedsit'],live:'bedsit',up:{},boots:{id:'old',wk:0},
  st:ST0(),ca:ST0(),nst:ST0(),last:[],mail:[],offers:[],hist:[],hon:[],tr:0,out:0,late:0,asked:0,saw:0,q:null,cup:null,tips:{},bad:0,spent:0};
 G.div=Object.fromEntries(LANDS.map(k=>[k,LAND[k].div.map((_,t)=>[...Array(NCLUB).keys()].map(i=>t*NCLUB+i))]));blankTabs();newCycle();return G}
/* the trial is over: three clubs at the foot of the league you chose, better ones the better you did */
function trialOffers(){const k=G.home,t=LAND[k].div.length-1,a=top6(),ids=G.div[k][t].map(i=>[k,i]).sort((x,y)=>pres(y)-pres(x)),s=clamp(Math.round((36-a)/3),0,9);G.offers=[0,2,4].map(j=>mkOffer(ids[clamp(s+j,0,NCLUB-1)],1)).filter((o,i,l)=>l.findIndex(q=>q.c[1]===o.c[1])===i);return G.offers}
function mkOffer(c,q){const p=pres(c),ag=agent(),w=wageFor(p,c[0])*(ag?ag.deal:.95)*(1+G.media/300)*(1+clamp((ability()-p*8.5)/120,-.15,.35))*rnd(.92,1.1);return{c,w:round(w),fee:round(w*rnd(2,5)),yrs:p>6?ri(2,4):ri(1,3),left:3}}
function sign(o){const old=G.club,ag=agent();G.club=o.c;G.con={w:o.w,wks:o.yrs*weeks(),b:round(o.w*.35)};G.offers=[];const cut=ag?ag.cut:0;G.cash+=Math.round(o.fee*(1-cut));if(old){G.moves=(G.moves||0)+1;G.mates=clamp(38+G.media*.12,0,60);G.st.g0=0;note(`${G.name} signs for ${club(o.c).n}.`,'club')}G.trial=0;G.mgr=clamp(old?56:52,0,100);G.last=[];G.bad=0;up('mood',12);if(ag)up('ag',14);if(old)G.hist.push({s:G.season,from:old,to:o.c,w:G.wk,mid:1,st:{...G.st}});return G}

/* ---------- training ---------- */
const TRMAX=3,trCost=()=>9-(homeHas('gym')?3:0);
const canTrain=()=>G.trial>0||G.club&&G.tr<TRMAX&&G.en>=trCost();
/* score: how many of the five came off */
function train(k,score){const tr=G.trial>0,s=G.sk[k],g=(.35+score*.62)*Math.pow(Math.max(.03,1-s/108),.85)*(tr?1.7:1)*(.72+.28*Math.min(1,G.en/60))*(.94+G.mood*.0012)*L().gain*(G.age>30?.75:1),was=s;
  G.sk[k]=clamp(s+g,0,tr?Math.max(s,TRIALCAP):100);G.fr[k]=clamp(G.fr[k]*.6+(score-2.6)*.22,-1,1);if(tr)G.trial--;else{G.tr++;G.en=Math.max(0,G.en-trCost());up('mgr',.5+(score-2)*.55*(1-G.mgr/130))}
  return{gain:G.sk[k]-was,capped:tr&&G.sk[k]>=TRIALCAP}}

/* ---------- nights out, dates, the people you meet ---------- */
const OUTMAX=2,canOut=id=>{const p=PLACE[id];if(G.out>=OUTMAX)return'You’ve been out enough this week.';if(G.cash<p.cost)return'You can’t afford it.';if(G.en+p.en<4)return'You’re too tired.';if(p.need&&G.media<p.need)return'Nobody has put you on the list yet.';return''};
const suits=q=>G.meet==='any'||q.g===G.meet;
function goOut(id,date){const p=PLACE[id],r={id,date:!!date,lines:[],meet:null},lv=lover();G.out++;G.cash-=p.cost*(date?1.6:1);G.en=clamp(G.en+p.en+(id==='rest'&&homeHas('tub')?8:0)+(id==='rest'?homeOf().rest*.5:0),0,100);
  up('media',p.media*(1-G.media/115)*(date&&lv?1+lv.buzz*.5:1)*(p.media>0?1+prestige()/160:1));if(p.mates&&!date)up('mates',p.mates);if(p.mgr)up('mgr',p.mgr*(L().n==='Hard'?1.25:L().n==='Easy'?.7:1));up('mood',p.mood);G.risk=(G.risk||0)+p.late*(G.cars.length?.6:1);
  if(p.media>2.5&&Math.random()<.3)r.lines.push(pick(['You’re in tomorrow’s papers. Page five, by the crossword.','Somebody filmed you dancing. It has a lot of views.','A queue for selfies. You signed somebody’s kebab.']));
  if(date&&lv){const q=lv.likes.includes(id)||id==='rest'&&lv.likes.includes('cinema')&&homeHas('screen'),v=q?ri(13,19):id==='rest'?ri(5,8):ri(3,7);G.love.r=clamp(G.love.r+v,0,100);G.love.ig=0;G.love.seen=(G.love.seen||0)+1;up('mood',q?5:2);r.lines.push(q?pick([`${lv.n.split(' ')[0]} loved it.`,`“You remembered!” ${lv.n.split(' ')[0]} is delighted.`]):pick([`${lv.n.split(' ')[0]} was polite about it.`,`Not really ${lv.n.split(' ')[0]}’s thing, but it was good to see you.`]))}
  else if(!date&&Math.random()<p.meet&&!G.love){const c=LOVES.filter(q=>suits(q)&&!G.met.includes(q.id)&&!G.ex.includes(q.id)&&G.media>=q.need-4&&(q.likes.includes(id)||Math.random()<.4));if(c.length){const q=c.sort((a,b)=>b.need-a.need)[Math.random()<.65?0:Math.floor(Math.random()*c.length)];r.meet=q.id;G.met.push(q.id)}}
  else if(!date&&G.love&&p.meet>.4&&Math.random()<.22){G.love.r=clamp(G.love.r-8,0,100);r.lines.push(`${lv.n.split(' ')[0]} saw the photos. There were questions.`)}
  return r}
/* asking somebody out: media, what you own and how you talk to them */
function askOut(id,good){const q=LOVES.find(x=>x.id===id),pr=prestige(),imp=q.wants==='car'?Math.max(0,...G.cars.map(c=>CARS.find(x=>x.id===c).pr)):homeOf().pr,c=clamp(.42+(G.media-q.need)*.012+imp*.008+(good?.24:-.16)+pr*.001,.08,.95);if(Math.random()<c){G.love={id,r:46+(good?8:0),ig:0,seen:0,wk:G.tot};up('mood',10);up('media',q.buzz*2.4);return true}return false}
function split(mine){const q=lover();if(!q)return;G.ex.push(q.id);G.met=G.met.filter(x=>x!==q.id);G.love=null;up('mood',mine?-6:-18);up('media',q.buzz*1.6);if(G.ex.length>4)G.ex.shift()}
function gift(id){const g=GIFTS.find(x=>x.id===id);if(!G.love||G.cash<g.p||G.gave===G.tot)return false;G.cash-=g.p;G.spent+=g.p;G.gave=G.tot;G.love.r=clamp(G.love.r+g.v*(1-G.love.r/180),0,100);G.love.ig=0;if(g.en)G.en=clamp(G.en+g.en,0,100);return true}

/* ---------- agents ---------- */
const canHire=a=>G.media+ability()*.25+(G.club?pres(G.club)*1.5:0)>=a.need;
function hire(id){const a=AGENTS.find(x=>x.id===id);if(!canHire(a))return false;G.agent=id;G.ag=52;return true}
/* what you ask of the agent, once a week: clubs, a rise, or publicity */
function askAgent(w){const a=agent();if(!a||G.asked===G.tot+1)return null;G.asked=G.tot+1;if(w==='clubs'){up('ag',-4);const n=G.offers.length;for(let i=0;i<2;i++)if(Math.random()<.5+a.pull*.1+(G.ag-50)*.004)findOffer(1);const k=G.offers.length-n;return k?{ok:1,t:`${k===1?'One club is':k+' clubs are'} interested. The papers are on the table.`}:{ok:0,t:pick(['I rang round. Nobody’s biting this week.','They’re watching you. Score on Saturday and I’ll ring them back.'])}}
  if(w==='rise'){const p=pres(G.club),fair=wageFor(p,G.club[0])*a.deal*(1+G.media/400)*(.8+G.mgr/400),c=clamp((G.mgr-42)/60+(form()-6.4)*.22+(fair/G.con.w-1)*.5,0,.92);if(G.con.w>=fair*.97)return{ok:0,t:'You’re on good money already, and there are years left on it. Let it breathe.'};if(Math.random()<c){const nw=round(clamp(fair,G.con.w*1.04,G.con.w*1.5));G.con={w:nw,wks:Math.max(G.con.wks,weeks()*2),b:round(nw*.35)};up('ag',5);up('mood',6);return{ok:1,t:`Done. ${money(nw)} a week, and two more seasons at the least.`}}up('mgr',-2.5);up('ag',-3);return{ok:0,t:'They laughed. Not a lot, but they laughed. Give me more goals to wave at them.'}}
  const pay=round((60+G.media*G.media*3.2)*(1+a.pull*.25));G.cash+=Math.round(pay*(1-a.cut));G.en=clamp(G.en-8,0,100);up('media',3.2*(1-G.media/120)+a.pull*.4);up('ag',2);if(Math.random()<.35)up('mgr',-1.5);return{ok:1,t:pick(['You opened a carpet shop. There was a very big pair of scissors.','Photo shoot for a crisp company. You ate forty bags.','You did the morning telly sofa and only swore once.','Half an hour of signing footballs. One bloke brought a ham.'])+` ${money(pay*(1-a.cut))} after commission.`}}

/* ---------- offers ---------- */
/* the biggest club that would take you: what you can do, how you are playing, how famous you are, where you play now, and who is talking for you */
function reach(){const a=agent(),A=ability(),f=clamp((form()-6)/2.2,-1,1.2),g=G.st.a>2?clamp(G.st.g/G.st.a,0,1.3):.25;return clamp(-1.35+A*.083+G.media*.009+f*.5+g*.6+(G.club?pres(G.club)*.12:0)+(a?a.pull*.26+(G.ag-50)*.007:-.3)-(G.age>32?(G.age-32)*.5:0),1,10.4)}
function findOffer(keen){const R0=reach(),me=G.club?pres(G.club):0,a=agent(),pool=[];for(const k of LANDS)for(let t=0;t<G.div[k].length;t++)for(const i of G.div[k][t]){if(G.club&&k===G.club[0]&&i===G.club[1]||G.offers.some(o=>o.c[0]===k&&o.c[1]===i))continue;const p=presAt(k,t,i);if(p>R0||G.club&&p>me+1.8||p<Math.min(R0-2.6,me-.9))continue;pool.push([k,i,(1+Math.max(0,p-me)*1.6)*(G.club&&k===G.club[0]?3:1)*(a&&a.know.includes(k)?2.6:1)])}
  if(!pool.length)return null;let r=Math.random()*sum(pool.map(q=>q[2])),q=pool.find(x=>(r-=x[2])<0)||pool[0];const o=mkOffer([q[0],q[1]]);if(keen&&G.con&&pres(o.c)>=me&&o.w<G.con.w)o.w=round(G.con.w*rnd(1.02,1.2));G.offers.push(o);return o}
/* clubs may only buy in the windows: the first weeks, the middle and the end of a season */
const windowOpen=()=>{const n=weeks(),w=G.wk;return w<3||Math.abs(w-n/2)<2||w>=n-2};

/* ---------- the match, as the engine sees it ---------- */
/* are you picked? 2 starts, 1 bench, 0 not in the squad */
const picked=()=>G.mgr>=26&&!(G.late&&G.mgr<62)?2:G.mgr>=9?1:0;
/* how many chances a full game brings you */
const chanceN=(work,diff)=>clamp([1.7,2.9,4.1][work]*(.82+G.mgr*.0024)*(.8+G.mates*.004)+diff*.28,.8,6.4);
/* where each kind of chance comes from, before your own strengths */
const KIND={shoot:3,volley:1.4,head:2.1,over:.45,turn:1.7,pen:.32,fk:.85,pass:2,long:.9,cross:1.6,drib:1.3,one:2};
const FEED=['pass','long','cross'];
function drawKind(prev){const w=SK.map(k=>KIND[k]*(.55+G.sk[k]/90)*(k===prev?.15:1)*(k==='pen'||k==='fk'?.6+G.sk[k]/80:1));let r=Math.random()*sum(w);return SK.find((k,i)=>(r-=w[i])<0)||'shoot'}
/* a new match. intl: {n opponent, k kind} for your country */
function newMatch(intl){const f=intl?null:fixture(),me=intl?null:pres(G.club),op=intl?null:pres(f.opp),ns=s=>(s-50)/4.3,A=intl?ns(nation(G.nat).s)+ability()*.012:me,B=intl?ns(nation(intl.opp).s):op,home=intl?!intl.neutral&&intl.home:f.home;const sq=intl?natSquad(G.nat):squad(G.club,G.season),so=intl?natSquad(intl.opp):squad(f.opp,G.season);
  return{intl:intl||null,home,A,B,us:0,them:0,min:0,rating:6,g:0,as:0,sh:0,sot:0,work:1,pick:intl?2:picked(),on:0,ch:[],log:[],sq,so,q:clamp((intl?6.5+B*.28:op)/10,.1,1),shots:[0,0],ont:[0,0],cor:[0,0],pos:clamp(50+(A-B)*4+(home?2:-2),25,75),hints:L().hints,en0:G.en,played:0,sc:[],missed:0,seen:0,
    name:[intl?G.nat:club(G.club).n,intl?intl.opp:club(f.opp).n],kits:kitPair(intl?nation(G.nat):club(G.club),intl?nation(intl.opp):club(f.opp)),others:intl?[]:playRound(G.club[0],f.t,[f.me]),f}}
const natSquad=n=>{const R=dice(hash(n)+7),k=LAND[n]?n:LANDS[Math.floor(R()*7)],o=[];let g=0;while(o.length<8&&g++<60){const x=mkName(k,R).split(' ').slice(1).join(' ');if(!o.includes(x))o.push(x)}return{gk:o[0],df:o.slice(1,3),mf:o.slice(3,6),fw:o.slice(6)}};
/* the other side changes if the shirts are too alike */
function kitPair(a,b){const d=(x,y)=>{const p=parseInt(x.slice(1),16),q=parseInt(y.slice(1),16);return Math.abs((p>>16)-(q>>16))+Math.abs((p>>8&255)-(q>>8&255))+Math.abs((p&255)-(q&255))};const A={c:a.kit,s:a.s2,p:a.pat||'plain'};let B={c:b.kit,s:b.s2,p:b.pat||'plain'};if(d(A.c,B.c)<210)B=d(A.c,b.s2)>=210?{c:b.s2,s:b.kit,p:'plain'}:{c:lum(A.c)>.5?'#1b2a5a':'#f4f4f4',s:lum(A.c)>.5?'#f4f4f4':'#1b2a5a',p:'plain'};const K=['#5dd04a','#f07a13','#a7b0ba','#f2c400','#e2649c'].find(c=>d(c,A.c)>190&&d(c,B.c)>190)||'#5dd04a';return[A,B,K]}
/* one minute. Returns what happened: {t:'ours'|'theirs'|'you'|'talk'|'sub'...} */
function minute(M){M.min++;const ev=[],me=M.pick===2||M.pick===1&&M.min>=60;if(me&&!M.on&&!M.off){M.on=1;if(M.pick===1)ev.push({t:'on'})}if(M.on){M.played++;G.en=Math.max(0,G.en-[.13,.21,.31][M.work]*(1-eff('drib')*.001))}
  const a=rate(M.A,M.B,M.home)*(M.pick===0?1:.66),b=rate(M.B,M.A,!M.home),d=M.A-M.B;
  if(M.on&&M.min<=90){const p=chanceN(M.work,d)/90*(G.en<18?.55:1);if(Math.random()<p&&M.min-(M.lastCh||-9)>4){M.lastCh=M.min;const k=drawKind(M.lk);M.lk=k;ev.push({t:'you',k});return ev}}
  if(Math.random()<a/90){M.us++;M.shots[0]++;M.ont[0]++;const n=pick([...M.sq.fw,...M.sq.fw,...M.sq.mf]);M.sc.push([n,M.min,0]);ev.push({t:'goal',s:0,n})}
  else if(Math.random()<b/90){M.them++;M.shots[1]++;M.ont[1]++;const n=pick([...M.so.fw,...M.so.fw,...M.so.mf]);M.sc.push([n,M.min,1]);ev.push({t:'goal',s:1,n})}
  else if(Math.random()<.17){const s=Math.random()*100<M.pos?0:1,q=s?M.so:M.sq,o=s?M.sq:M.so,r=Math.random();if(r<.4){M.shots[s]++;const on=Math.random()<.45;if(on)M.ont[s]++;ev.push({t:on?'save':'wide',s,n:pick([...q.fw,...q.mf]),k:o.gk})}else if(r<.58){M.cor[s]++;ev.push({t:'corner',s,n:pick(q.mf)})}else ev.push({t:r<.8?'move':'tackle',s,n:pick(q.mf),m:pick(o.df)})}
  M.pos=clamp(M.pos+rnd(-.8,.8)+(50+d*4-M.pos)*.02,22,78);
  if(M.on&&M.min>=62&&M.min<85&&M.rating<4.7&&M.missed>=3&&Math.random()<.12){M.on=0;M.off=1;ev.push({t:'sub'})}
  return ev}
/* how a chance ended. res: goal, assist, saved, miss, post, block, lost, kept (a pass that arrived but came to nothing) */
function chanceDone(M,k,res){M.seen++;M.ch.push([k,res]);const good=res==='goal'||res==='assist',feed=FEED.includes(k),ok=good||res==='kept';G.fr[k]=clamp(G.fr[k]*.7+(good?.4:ok?.12:res==='post'||res==='saved'?-.05:-.2),-1,1);
  if(!feed){M.sh++;M.shots[0]++;if(res==='goal'||res==='saved'){M.sot++;M.ont[0]++}}
  if(res==='goal'){M.g++;M.us++;M.sc.push([G.name.split(' ').slice(-1)[0],M.min,0,1]);M.rating+=1.25;M.missed=0}else if(res==='assist'){M.as++;M.us++;const n=pick(M.sq.fw);M.lastN=n;M.sc.push([n,M.min,0]);M.rating+=.95;M.missed=0}
  else if(res==='kept')M.rating+=.22;else if(res==='saved')M.rating-=.02;else if(res==='post')M.rating+=.05;else{M.rating-=feed?.28:.38;M.missed++}
  M.rating=clamp(M.rating,2,10);if(good||ok)G.sk[k]=clamp(G.sk[k]+.35*Math.pow(1-G.sk[k]/110,.8),0,100)}
/* the final whistle. pens: a shoot-out already settled, for the World Cup */
function finishMatch(M,pens){const win=M.us>M.them||M.us===M.them&&pens===1,loss=M.us<M.them||M.us===M.them&&pens===0,part=M.played/90;let r=M.rating;if(part>0){if(M.seen===0)r+=rnd(-.4,.5);r=clamp(r+(win?.35:loss?-.3:0),2,10)}M.rating=Math.round(r*10)/10;const X=M.intl?G.nst:G.st,all=[X,G.ca];
  if(M.played>0){for(const s of M.intl?[X]:all){s.a++;s.g+=M.g;s.as+=M.as;s.r+=M.rating;s.sh+=M.sh;if(M.g>=3)s.hat++;if(M.rating>=8.5)s.mom++}G.last.push(M.rating);if(G.last.length>8)G.last.shift();
    const k=(M.rating-6.1)*(M.intl?1.1:2.7)*Math.min(1,.45+part);up('mgr',k>0?k*(1.25-G.mgr/110):k*({Easy:.7,Normal:1,Hard:1.2}[L().n]));up('mates',M.as*2.6+(win?1.4:loss?-1:0)+(M.rating-6.2)*.5);up('media',(M.g*2.1+M.as*.9+(M.rating>=8.5?1.4:0)+(M.g>=3?4:0))*(1-G.media/112)*(M.intl?2:.5+(G.club?pres(G.club)*.09:.4)));up('mood',win?4:loss?-4:0);up('mood',M.g*3);if(agent())up('ag',M.g*1.6+(M.rating-6.3)*.9)}
  if(!M.intl){const k=G.club[0],t=M.f.t,T=G.tab[k][t],[a,b]=M.home?[M.f.me,M.f.o]:[M.f.o,M.f.me];addRes(T[a],T[b],M.home?M.us:M.them,M.home?M.them:M.us);credit(G.club[1],M.us-M.g);credit(M.f.opp[1],M.them);for(const[x,y,g,h]of M.others){addRes(T[x],T[y],g,h);credit(G.div[k][t][x],g);credit(G.div[k][t][y],h)}
    for(const q of LANDS)for(let u=0;u<G.div[q].length;u++){if(q===k&&u===t)continue;for(const[x,y,g,h]of playRound(q,u))addRes(G.tab[q][u][x],G.tab[q][u][y],g,h)}
    M.bonus=(M.g+M.as)*G.con.b;G.cash+=Math.round(M.bonus*(1-(agent()?agent().cut:0)))}
  return{win,loss}}

/* ---------- the end of a week ---------- */
function endWeek(){const ag=agent(),lv=lover();G.mail=[];const net=Math.round(G.con.w*(1-(ag?ag.cut:0)));G.cash+=net;note(`${money(net)} wages paid in${ag?`, after ${Math.round(ag.cut*100)}% to ${ag.n.split(' ')[0]}`:''}.`,'cash');
  if(!G.tr){up('mgr',-3);note('You didn’t train all week. It was noticed.','mgr')}else if(G.tr>=TRMAX)up('mgr',.8);
  G.en=clamp(G.en+27+homeOf().rest-(G.age>32?4:0),0,100);G.boots.wk=Math.max(0,G.boots.wk-1);if(G.boots.id!=='old'&&!G.boots.wk){G.boots={id:'old',wk:0};note('Your boots have had it. You’re back in the hand-me-downs.','buy')}
  // fame settles towards what you have really earned
  const tgt=fameT();G.media+=(tgt-G.media)*(tgt>G.media?.045:.07);G.media=clamp(G.media,0,100);G.mood+=(55-G.mood)*.1;G.mates+=(48-G.mates)*.03;G.mgr+=(48-G.mgr)*.025;if(ag){G.ag+=(48-G.ag)*.05;if(prestige()>8&&G.media>30)up('ag',.6)}
  if(lv){G.love.ig++;G.love.r=clamp(G.love.r-(1.6+G.love.ig*1.7)/lv.calm-(lv.wants==='car'&&!G.cars.length||lv.wants==='home'&&G.live==='bedsit'?.8:0),0,100);const n=lv.n.split(' ')[0];if(G.love.r<=4){split();note(`${n} has left you. “You’re never here, and when you are you’re asleep.”`,'love')}else if(G.love.r<24)note(`${n} isn’t happy. You haven’t made much time lately.`,'love')}
  // late for training: nights out catch up with you
  G.late=0;if(G.risk&&Math.random()<G.risk*(G.en<35?1.5:1)*({Easy:.7,Normal:1,Hard:1.25}[L().n])){G.late=1;up('mgr',-7);note('You overslept and turned up late for training. You’ll be running laps, and starting on the bench unless he really likes you.','mgr')}G.risk=0;
  for(const o of G.offers)o.left--;G.offers=G.offers.filter(o=>o.left>0);G.con.wks--;if(windowOpen()&&G.offers.length<4&&Math.random()<.3+(ag?.14+ag.pull*.05:0)+G.media*.002){const o=findOffer();if(o)note(`${club(o.c).n} want to sign you.`,'offer')}
  if(G.mgr<9){G.bad++;if(G.bad===2)note('The manager says one more week like that and you’re out.','mgr')}else G.bad=0;
  if(G.bad>=4){note(`${club(G.club).n} have torn up your contract.`,'club');release()}else if(G.con.wks<=0)expire();else if(G.con.wks===8)note('Eight weeks left on your contract. Have a word with your agent.','agent');
  G.tr=0;G.out=0;G.saw=0;G.wk++;G.tot++;if(G.wk>=weeks())G.over=1;return G.mail}
function release(){G.free=1;G.offers=[];const me=pres(G.club);for(let i=0;i<30&&G.offers.length<4;i++)findOffer();G.offers=G.offers.filter(o=>pres(o.c)<=me+1).slice(0,4);if(G.offers.length<2){const k=G.club[0],t=LAND[k].div.length-1,ids=G.div[k][t].filter(i=>i!==G.club[1]).sort(()=>Math.random()-.5);while(G.offers.length<3)G.offers.push(mkOffer([k,ids.pop()]))}G.bad=0}
/* the contract has run out: a new one if he wants you, else you are free */
function expire(){const p=pres(G.club);if(G.mgr>=30&&(ability()>p*5.2-8||G.mgr>62)){const a=agent(),w=round(Math.max(G.con.w*.9,wageFor(p,G.club[0])*(a?a.deal:.95)*(1+G.media/280)*(.85+G.mgr/330)));G.renew={c:G.club,w,fee:round(w*2),yrs:ri(1,3),left:1,stay:1};note(`${club(G.club).n} want you to sign a new contract.`,'club');G.free=1;const n=G.offers.length;for(let i=0;i<2;i++)findOffer(1);G.offers.unshift(G.renew);delete G.renew}else{note(`${club(G.club).n} are letting you go at the end of your contract.`,'club');release()}}
function reSign(o){G.con={w:o.w,wks:o.yrs*weeks(),b:round(o.w*.35)};G.cash+=Math.round(o.fee*(1-(agent()?agent().cut:0)));G.offers=[];G.free=0;up('mgr',5)}
function take(o){G.free=0;if(o.stay)return reSign(o);sign(o)}

/* ---------- your country ----------
   Four seasons make a cycle with a World Cup at the end of the second, sixth, tenth. Six qualifiers come first, then friendlies. */
const isCupYear=()=>G.season%4===2;
const breaks=()=>G.fmt==='half'?[3,7,10]:[5,12,19];
function newCycle(){const me=nation(G.nat),R=NATION.filter(n=>n.n!==G.nat).sort((a,b)=>b.s-a.s),b=[R[ri(4,14)],R[ri(16,30)],R[ri(32,R.length-1)]].filter((x,i,l)=>l.indexOf(x)===i);G.q={t:[me.n,...b.map(x=>x.n)].map(n=>[n,...row()]),m:0}}
const QF=[[0,1],[2,0],[0,3],[1,0],[0,2],[3,0]];
const callNeed=()=>clamp((nation(G.nat).s-54)*1.72,2,70),capable=()=>ability()+(G.club?pres(G.club)*2.4:0)+(form()-6.3)*4;
/* is there an international this week? Also says whether you are in the squad */
function intlDue(){const i=breaks().indexOf(G.wk);if(i<0||G.intlDone===G.tot)return null;const in_=capable()>=callNeed(),q=G.q;if(q.m<6){const[a,b]=QF[q.m],h=a===0;return{in:in_,k:'q',home:h,opp:q.t[h?b:a][0]}}const o=NATION.filter(n=>n.n!==G.nat&&Math.abs(n.s-nation(G.nat).s)<14);return{in:in_,k:'f',home:Math.random()<.5,opp:pick(o).n}}
const nrate=(a,b,h)=>rate((nation(a).s-50)/4.3,(nation(b).s-50)/4.3,h);
function qRes(d,us,them){if(d.k==='q'){const q=G.q,o=q.t.findIndex(x=>x[0]===d.opp),A=q.t[0].slice(1),B=q.t[o].slice(1);addRes(A,B,us,them);q.t[0]=[G.nat,...A];q.t[o]=[d.opp,...B];const r=[1,2,3].filter(i=>i!==o&&q.t[i]);if(r.length===2){const X=q.t[r[0]],Y=q.t[r[1]],P=X.slice(1),Q=Y.slice(1);addRes(P,Q,pois(nrate(X[0],Y[0],1)),pois(nrate(Y[0],X[0],0)));q.t[r[0]]=[X[0],...P];q.t[r[1]]=[Y[0],...Q]}q.m++}G.intlDone=G.tot}
function intlSkip(d){const a=pois(nrate(G.nat,d.opp,d.home)),b=pois(nrate(d.opp,G.nat,!d.home));qRes(d,a,b);return[a,b]}
const qTable=()=>[...G.q.t].sort((a,b)=>b[7]-a[7]||(b[5]-b[6])-(a[5]-a[6])||b[5]-a[5]);
const qualified=()=>qTable().slice(0,2).some(x=>x[0]===G.nat);

/* ---------- the World Cup ---------- */
const KOR=['Round of 16','Quarter-finals','Semi-finals','Final'],GM=[[[0,1],[2,3]],[[0,2],[3,1]],[[3,0],[1,2]]];
function newCup(){const q=qualified(),rest=NATION.filter(n=>n.n!==G.nat).sort((a,b)=>b.s-a.s+rnd(-5,5)).slice(0,q?31:32).map(n=>n.n),all=(q?[G.nat]:[]).concat(rest).sort((a,b)=>nation(b).s-nation(a).s),gr=[...Array(8)].map(()=>[]);for(let p=0;p<4;p++){const pot=all.slice(p*8,p*8+8).sort(()=>Math.random()-.5);pot.forEach((n,i)=>gr[i].push([n,...row()]))}
  G.cup={y:G.season,q,in:q&&capable()>=callNeed()-4,gr,md:0,st:'group',ko:[],alive:q,won:null,res:[],st0:{...G.nst}};return G.cup}
const gSort=g=>[...g].sort((a,b)=>b[7]-a[7]||(b[5]-b[6])-(a[5]-a[6])||b[5]-a[5]);
const myGroup=()=>G.cup.gr.find(g=>g.some(t=>t[0]===G.nat));
/* your next game: {opp,k,round}, or null if you are out */
function cupGame(){const c=G.cup;if(!c||!c.alive||c.won)return null;if(c.st==='group'){const g=myGroup(),i=g.findIndex(t=>t[0]===G.nat),p=GM[c.md].find(q=>q.includes(i));return{k:'g',opp:g[p[0]===i?p[1]:p[0]][0],neutral:1,round:`Group game ${c.md+1}`}}const t=c.ko[c.ko.length-1].find(x=>x.includes(G.nat));return t?{k:'ko',opp:t[0]===G.nat?t[1]:t[0],neutral:1,round:KOR[c.ko.length-1].replace(/s$/,'')}:null}
const simKo=(a,b)=>{let x=pois(nrate(a,b)),y=pois(nrate(b,a)),p='';if(x===y)p=Math.random()<.5+(nation(a).s-nation(b).s)/90?a:b;return[a,b,x,y,p]};
const koWin=t=>t[4]||(t[2]>t[3]?t[0]:t[1]);
/* play the round. us, them, pens (1 won, 0 lost): your own result, if you had one */
function cupRound(us,them,pens){const c=G.cup;if(c.st==='group'){for(const g of c.gr)for(const[a,b]of GM[c.md]){const A=g[a].slice(1),B=g[b].slice(1),mine=us!=null&&(g[a][0]===G.nat||g[b][0]===G.nat),f=g[a][0]===G.nat,x=mine?f?us:them:pois(nrate(g[a][0],g[b][0])),y=mine?f?them:us:pois(nrate(g[b][0],g[a][0]));addRes(A,B,x,y);g[a]=[g[a][0],...A];g[b]=[g[b][0],...B]}c.md++;
    if(c.md===3){const w=c.gr.map(gSort);c.st='ko';c.alive=c.alive&&w.some(g=>g.slice(0,2).some(t=>t[0]===G.nat));const o=[];for(let i=0;i<8;i+=2)o.push([w[i][0][0],w[i+1][1][0]]);for(let i=0;i<8;i+=2)o.push([w[i+1][0][0],w[i][1][0]]);c.ko.push(o)}}
  else{const r=c.ko[c.ko.length-1].map(t=>us!=null&&t.includes(G.nat)?(t[0]===G.nat?[t[0],t[1],us,them,us===them?(pens?t[0]:t[1]):'']:[t[0],t[1],them,us,us===them?(pens?t[1]:t[0]):'']):simKo(t[0],t[1]));c.ko[c.ko.length-1]=r;const w=r.map(koWin);if(c.alive&&!w.includes(G.nat))c.alive=false;if(w.length===1){c.won=w[0];if(w[0]===G.nat&&c.in){G.hon.push(`World Cup winner, season ${G.season}`);up('media',30);up('mood',30);G.wcw=(G.wcw||0)+1}}else{const n=[];for(let i=0;i<w.length;i+=2)n.push([w[i],w[i+1]]);c.ko.push(n)}}return c}
const cupRest=()=>{let g=0;while(!G.cup.won&&g++<9)cupRound();return G.cup.won};

/* ---------- the end of a season ---------- */
function seasonEnd(){const k=G.club[0],t=tierOf(G.club),pos=myPos(),n=LAND[k].div.length,out={s:G.season,c:G.club,t,pos,st:{...G.st},age:G.age,aw:[]};const S0=scorers();if(pos===1)out.aw.push(`${LAND[k].div[t]} champions`);const up2=t>0&&pos<=2,dn=t<n-1&&pos>NCLUB-2;if(up2)out.aw.push('Promoted');out.down=dn;out.up=up2;if(S0[0].me&&S0[0].g>4)out.aw.push(`Top scorer, ${LAND[k].div[t]}`);const r=G.st.a?G.st.r/G.st.a:0;if(r>=7.4&&G.st.a>=weeks()*.6)out.aw.push('Player of the season');if(pos===1||up2){const b=G.con.w*(pos===1?6:4);G.cash+=b;out.bonus=b}
  for(const a of out.aw)G.hon.push(`${a}, season ${G.season}`);if(out.aw.length)up('media',out.aw.length*3);out.mgr=G.mgr;out.media=G.media;out.w=G.con.w;G.hist.push(out);
  // two up and two down everywhere
  for(const q of LANDS){const o=G.div[q].map((d,i)=>sorted(q,i).map(x=>x.c));for(let i=0;i<o.length-1;i++){const D=o[i].slice(-2),U=o[i+1].slice(0,2);G.div[q][i]=G.div[q][i].filter(c=>!D.includes(c)).concat(U);G.div[q][i+1]=G.div[q][i+1].filter(c=>!U.includes(c)).concat(D)}}
  return out}
function nextSeason(){const cy=isCupYear();G.season++;G.wk=0;G.over=0;G.age++;G.st=ST0();G.en=100;G.mood=clamp(G.mood+8,0,100);G.last=G.last.slice(-3);blankTabs();if(cy){G.cup=null;newCycle()}if(G.age>31)for(const k of SK)G.sk[k]=Math.max(5,G.sk[k]-(G.age-31)*rnd(.5,1.2)*(k==='pen'||k==='fk'||k==='pass'||k==='long'?.45:1));G.offers=[];G.con.wks=Math.max(G.con.wks,1)}
/* finish: 36 at the latest, or when you like after 30 */
const mustStop=()=>G.age>=37;
function legend(){const c=G.ca,n=G.nst,p=c.g*.6+c.as*.35+n.g*1.6+G.hon.length*9+(G.wcw||0)*70+Math.max(0,...G.hist.filter(h=>h.t!=null).map(h=>presAt(h.c[0],h.t,h.c[1])))*7;return{p:Math.round(p),r:p>420?'Immortal':p>300?'Legend':p>200?'Star':p>120?'Terrace favourite':p>60?'Solid pro':'Honest trier'}}

/* ---------- a word of advice ---------- */
function advice(){if(!G.club)return'';const w=SK.map(k=>[k,G.sk[k]]).sort((a,b)=>a[1]*(1/KIND[a[0]]+.6)-b[1]*(1/KIND[b[0]]+.6))[0][0],f=G.free;if(f)return'Your contract is up. Choose a club before you go on.';if(G.offers.some(o=>pres(o.c)>pres(G.club)+.4))return'A bigger club has made an offer. Have a look before it goes.';if(G.en<32&&G.out<OUTMAX)return'You’re worn out. A night in puts more back in your legs than anything else.';if(!G.agent&&G.wk>1)return'Get yourself an agent. Clubs only hear about players somebody is shouting about.';if(G.mgr<34&&G.tr<TRMAX)return'The manager is losing faith. Train three times this week and stay in at night.';if(G.love&&G.love.r<40&&G.out<OUTMAX)return`${lover().n.split(' ')[0]} is feeling left out. Arrange something.`;if(G.tr<2&&G.en>30)return`Train your ${SKILL[w].s.toLowerCase()}: it comes up a lot and it’s one of your weaker ones.`;if(G.boots.id==='old'&&G.cash>300)return'Get some proper boots. They make every touch better.';if(!G.cars.length&&G.cash>2400)return'Even an old car helps: people notice you, and you’re less likely to be late.';if(G.media<pres(G.club)*5&&G.out<OUTMAX&&G.en>45)return'Nobody knows your face. A night out in the right place helps, just not before every match.';return'You’re in good shape. Off you go.'}
