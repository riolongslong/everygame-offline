/* What each big-head star is good at (shared by Noggin League and Head Basketball, Tennis, Hockey, Volleyball, Boxing).
   Six ratings out of 99 for every player (seven for boxers), taken from what the real person is known for. Every one of them does something in the match
   (each page's mkPlayer turns them into speed, reach, accuracy and so on through HK.k). Playing earns skill points, which raise
   a player for good: what he has gained is kept per player in heads.grow.<sport>. Load after heads.js and headstage.js. */
(function(){
/* [key, short name, full name, what it does, icon] */
HK.SIX={
 football:[['pace','PAC','Pace','Quicker across the pitch','👟'],['jump','JMP','Jump','Gets up higher for headers','🦘'],['head','HEA','Heading','Headers fly off harder','🗣️'],['shot','SHO','Shooting','Harder shots and lobs','💥'],['touch','TOU','Touch','The boot reaches the ball from further away','🎯'],['str','STR','Strength','Knocks rivals off balance and wins loose balls','💪']],
 basketball:[['pace','SPD','Speed','Quicker across the court','👟'],['jump','JMP','Jump','Higher for blocks and dunks','🦘'],['shot','SHO','Shooting','Shots go where they are meant to','🎯'],['def','DEF','Defence','Longer reach for blocks and loose balls','🧤'],['flair','FLA','Flair','Fills the fireball meter faster','🔥'],['str','STR','Strength','Knocks rivals off balance and wins loose balls','💪']],
 tennis:[['pace','SPD','Speed','Quicker along the baseline','👟'],['jump','JMP','Jump','Higher for the smash','🦘'],['serve','SRV','Serve','Faster serves that land in','🚀'],['power','POW','Power','Shots come through quicker','💥'],['ctl','CTL','Control','Shots land where you aim','🎯'],['reach','RCH','Reach','Gets a racket on wider balls','🧤']],
 hockey:[['pace','SKA','Skating','Faster, and quicker to turn','⛸️'],['jump','BLK','Blocking','Stops more pucks, on the ice and in the air','🧤'],['shot','SHO','Shot power','The puck gets there sooner','💥'],['acc','ACC','Accuracy','Fewer wild shots, even at full speed','🎯'],['stick','STK','Stickwork','A longer reach with the stick','🏒'],['str','STR','Strength','Knocks rivals off balance and wins loose balls','💪']],
 volleyball:[['pace','SPD','Speed','Covers more sand','👟'],['jump','JMP','Jump','Higher at the net','🦘'],['spike','SPK','Spike','Spikes come down harder','💥'],['serve','SRV','Serve','Lower, quicker serves','🚀'],['ctl','CTL','Control','Balls land where you aim','🎯'],['reach','RCH','Reach','Gets a hand to more','🧤']],
 boxing:[['pow','POW','Power','Punches hurt more','💥'],['fast','SPD','Hand speed','Punches get there sooner','⚡'],['chin','CHN','Chin','Can take more punishment','🗿'],['puff','STA','Stamina','Gets puffed out less, and recovers quicker','🫁'],['foot','FTW','Footwork','Quicker round the ring','👟'],['reach','RCH','Reach','Punches land from further away. Taller boxers start with more','🧤'],['rec','REC','Recovery','Gets more health back between rounds, and gets up off the canvas sooner','🩹']]};
/* in the same order as the casts in heads.js */
const R={
 football:['82 76 80 90 85 90','70 78 88 93 84 84','76 68 62 91 93 68','97 80 72 89 92 77','94 78 70 90 91 79','74 80 86 88 97 82','90 66 60 84 95 58','94 76 74 94 94 83','88 72 64 88 98 76','88 62 58 92 99 64','89 64 62 88 98 80','90 97 95 94 88 84','76 60 52 74 97 60','80 76 84 86 80 72','56 60 60 84 97 62','82 84 80 91 80 91','80 94 93 68 76 96','84 92 93 88 87 92','92 90 92 95 76 95','75 66 62 93 92 76','78 62 54 80 96 62','93 72 64 89 88 74','72 90 88 94 91 95','90 70 64 91 86 68','86 84 80 86 88 82'],
 basketball:['90 93 80 88 90 96','56 58 88 68 93 94','86 66 99 66 95 58','62 82 45 86 84 99','92 97 86 95 97 82','70 64 88 60 94 84','90 94 58 92 84 96','76 88 78 98 82 66','97 84 78 78 95 56','62 60 96 76 90 78','80 74 88 58 90 84','84 92 42 97 70 92','86 84 87 82 88 80'],
 tennis:['93 80 80 95 88 84','88 82 93 90 96 88','94 80 87 84 97 97','82 80 99 98 84 80','91 76 84 78 90 92','97 92 85 95 86 90','89 80 90 96 92 88','84 74 76 78 80 76','98 84 86 82 74 92','82 78 88 70 95 80','86 84 84 84 86 84'],
 hockey:['86 66 78 95 99 54','84 72 78 84 93 93','96 74 86 94 88 66','82 74 93 96 87 80','80 72 88 88 95 94','84 74 99 90 82 97','90 72 85 90 96 86','99 76 84 86 97 68','62 96 48 52 88 84','66 98 46 50 92 70','86 82 85 86 86 82'],
 volleyball:['88 88 88 84 97 82','86 88 94 88 88 80','88 93 90 95 90 84','82 92 88 78 88 97','80 98 97 97 80 94','82 88 94 97 78 88','97 78 80 86 98 72','92 88 88 86 92 80','84 78 68 84 96 80','82 97 98 88 76 94','86 85 84 84 87 84'],
 boxing:['82 95 93 92 98 86','99 99 93 86 94 68','84 82 95 88 84 98','95 86 74 78 80 94','82 92 90 98 97 86','74 97 92 94 96 82','88 98 86 97 94 74','99 68 94 70 62 90','78 96 90 97 95 72','92 88 97 80 78 72','85 88 85 86 88 84','90 90 78 70 90 80','85 79 86 80 78 80','83 85 82 78 87 80','80 74 90 73 76 80','99 85 87 84 80 80','92 99 78 82 88 80']};
/* Boxers' heights and arm spans in cm, in cast order, from the people they are based on (Rio's are his own: 5ft 8in, with a 5ft 11in reach).
   The arm span sets the starting reach; the height is how big they are drawn in the ring */
const TALL=[[191,198],[178,180],[206,216],[198,208],[191,198],[173,183],[166,170],[192,199],[165,168],[173,179],[173,180],[175,188],[185,193],[183,193],[188,193],[196,198],[178,178]];
R.boxing=R.boxing.map((r,i)=>r.replace(/\d+$/,Math.min(99,Math.round(80+(TALL[i][1]-188)*.7))));
/* boxers have a seventh (owner's request): how much of themselves they get back on the stool, in cast order */
[88,86,98,76,90,84,89,72,94,82,85,70,83,79,82,78,77].forEach((v,i)=>R.boxing[i]+=' '+v);
/* basketball players' heights, in cast order */
const HOOPS=[206,211,188,216,198,201,211,224,183,206,196,201,173];
HK.tall=(n,cm,sp)=>sp==='basketball'?[n==='You'||n==='Me'?cm||180:HOOPS[Math.max(0,HK.CAST.basketball.findIndex(c=>c.name===n))]]:n==='You'||n==='Me'?[cm||180,(cm||180)+3]:TALL[Math.max(0,HK.CAST.boxing.findIndex(c=>c.name===n))];
HK.feet=cm=>{const i=Math.round(cm/2.54);return Math.floor(i/12)+'ft '+i%12+'in'};
const B={};for(const sp in R){B[sp]={};HK.CAST[sp].forEach((c,i)=>{const v=R[sp][i].split(' ').map(Number);B[sp][c.name]=Object.fromEntries(HK.SIX[sp].map((s,j)=>[s[0],v[j]]))})}
/* you, as your own character: 'You' in quick matches, two player and parties; 'Me' in your own career, which starts low and can go all the way to 99 */
const YOU=82,ME=72;for(const sp in B){B[sp].You=Object.fromEntries(HK.SIX[sp].map(s=>[s[0],YOU]));B[sp].Me=Object.fromEntries(HK.SIX[sp].map(s=>[s[0],ME]))}
const lsKey=sp=>'heads.grow.'+sp,CAP=15,cap=n=>n==='Me'?99:CAP;/* a stat can rise 15 above where the player started, and never past 99 */
let mem={};const load=sp=>mem[sp]||(mem[sp]=(()=>{try{return JSON.parse(localStorage.getItem(lsKey(sp)))||{}}catch(e){return{}}})()),save=sp=>{try{localStorage.setItem(lsKey(sp),JSON.stringify(load(sp)))}catch(e){}};
const mine=(sp,n)=>{const g=load(sp);return g[n]||(g[n]={up:{},pts:0,sea:0})};
const top=(sp,n,k)=>Math.min(99,B[sp][n][k]+cap(n));
/* taller boxers reach further and are a little slower on their feet; cm is the height set in the shop */
HK.build=cm=>{const d=Math.max(-10,Math.min(10,Math.round(((cm||180)-180)*.3)));for(const n of['You','Me']){const b=B.boxing[n],a=n==='Me'?ME:YOU;b.reach=a+d;b.foot=a-d}};
/* start your own career again from nothing */
HK.forget=sp=>{delete load(sp).Me;save(sp)};
/* the ratings to play with. grown: with what you have earned; extra: how much sharper a rival is in the higher leagues */
HK.rate=(sp,n,grown,extra)=>{const b=B[sp][n]||Object.values(B[sp])[0],u=grown&&load(sp)[n]?load(sp)[n].up:{},o={};if(n==='You'&&grown){/* never worse than a decent pro, and as good as your career has made you */const m=HK.rate(sp,'Me',1);for(const k in b)o[k]=Math.max(b[k],m[k]);return o}for(const k in b)o[k]=Math.min(99,b[k]+(u[k]||0)+(extra||0));return o};
HK.overall=r=>{const v=Object.values(r).sort((a,b)=>b-a);return Math.round((v[0]*1.5+v[1]*1.3+v[2]*1.2+v[3]+v[4]+v[5]*.8+(v[6]||0)*.6)/(v.length>6?7.4:6.8))};
/* turn a rating into a multiplier around 1 (78 is an average star) */
HK.k=(r,c)=>1+((r??78)-78)*c;
HK.points=(sp,n)=>load(sp)[n]?load(sp)[n].pts:0;
HK.givePoints=(sp,n,p,season)=>{const g=mine(sp,n);g.pts+=p;if(season)g.sea++;save(sp)};
HK.giveUp=(sp,n,k,v)=>{const g=mine(sp,n);g.up[k]=Math.max(0,Math.min(top(sp,n,k)-B[sp][n][k],(g.up[k]||0)+v));save(sp)};
/* Getting better takes time (owner: 99 in everything while still in Silver was far too quick). Stats are raised only with skill points earned by playing, never chips;
   the better you are the more points a step costs; and the highest league reached sets how far you can go. Your own career: up to 80 in Bronze, 86 in Silver, 93 in Gold,
   99 in Legends. A star: 4, 8, 12, then 15 above where he started. Each page says which league with HK.league(name). */
const ROOM={me:[8,14,21,27],star:[4,8,12,15]};HK.league=()=>3;
const room=n=>ROOM[n==='Me'?'me':'star'][Math.max(0,Math.min(3,HK.league(n)||0))],lim=(sp,n,k)=>Math.min(99,B[sp][n][k]+room(n));
HK.trainCost=(sp,n,k)=>{const v=B[sp][n][k]+(mine(sp,n).up[k]||0);return v<80?1:v<90?2:v<95?3:4};
HK.held=(sp,n,k)=>!HK.maxed(sp,n,k)&&B[sp][n][k]+(mine(sp,n).up[k]||0)>=lim(sp,n,k);
/* saves from when stats could be bought: whatever is above the league's limit comes off, and the chips it cost go back. Returns the chips */
HK.settle=sp=>{const g=load(sp);let back=0;for(const n in g){if(!B[sp][n]||!g[n].up)continue;for(const k in g[n].up){if(!(k in B[sp][n]))continue;const m=Math.max(0,lim(sp,n,k)-B[sp][n][k]);while(g[n].up[k]>m){g[n].up[k]--;back+=n==='Me'?80+14*g[n].up[k]:120+30*g[n].up[k]}}}
  if(back){try{localStorage.setItem(lsKey(sp)+'.old',localStorage.getItem(lsKey(sp)))}catch(e){}g._back=back;save(sp);if(window.EGS)EGS.adjust(back)}return back};
HK.maxed=(sp,n,k)=>B[sp][n][k]+(mine(sp,n).up[k]||0)>=top(sp,n,k);
/* raise a stat by one with skill points. Returns 0 (no chips), or -1 if it can't be done */
HK.train=(sp,n,k)=>{const g=mine(sp,n),c=HK.trainCost(sp,n,k);if(HK.maxed(sp,n,k)||HK.held(sp,n,k)||g.pts<c)return-1;g.pts-=c;g.up[k]=(g.up[k]||0)+1;delete load(sp)._back;save(sp);return 0};
/* ---------- pictures of the numbers ---------- */
/* you as a player: your character from the shop (or a friend's, from its code), with your party name. id 0, and number -1 wherever players are kept by number */
HK.you=code=>{const E=window.EGS,mineToo=code===undefined;let nm='';if(mineToo){try{nm=localStorage.getItem('eg.name')||'';try{nm=JSON.parse(nm)}catch(e){}}catch(e){}code=E&&E.look?E.look():'rookie'}code=String(code).split('~')[0];/* what they play with comes after a ~ (shared/gear.js) */if(!(window.EGPEOPLE&&EGPEOPLE.has(code)))code='rookie';
  nm=String(nm||'You').replace(/[<>&"'`]/g,'').trim().slice(0,14).replace(/ /g,'\u00a0')||'You';const cm=window.EGPEOPLE&&EGPEOPLE.tall?EGPEOPLE.tall(code):0;return{id:0,_key:'you:'+code,name:nm,rn:'You',nat:'',nation:'Your own character',nick:'That\'s you',kit:'#2f74e0',trim:'#ffffff',face:{id:code},px:null,cm:cm||180}};
const hue=v=>v>=90?'#14893c':v>=80?'#5c8a12':v>=70?'#a67a00':v>=60?'#c8641a':'#c8321e';
HK.mini=(sp,r)=>`<span class="hs-m">${HK.SIX[sp].map(([k,s])=>`<u>${s}<b style="color:${hue(r[k])}">${r[k]}</b></u>`).join('')}</span>`;
HK.vs=(sp,a,b)=>`<div class="hs-v">${HK.SIX[sp].map(([k,,n])=>`<b class="${a[k]>b[k]?'w':''}">${a[k]}</b><i><em style="width:${a[k]}%;margin-left:${100-a[k]}%"></em></i><span>${n}</span><i><em style="width:${b[k]}%"></em></i><b class="${b[k]>a[k]?'w':''}">${b[k]}</b>`).join('')}</div>`;
/* the training rows: press data-train to raise a stat */
HK.LEAGUES=['Bronze','Silver','Gold','Legends'];
HK.trainHTML=(sp,n)=>{const b=B[sp][n],r=HK.rate(sp,n,1),p=HK.points(sp,n),t=Math.max(0,Math.min(3,HK.league(n)||0)),back=load(sp)._back;return`<div class="hs-o"><b>${HK.overall(r)}</b><span>overall${HK.overall(r)>HK.overall(b)?` · started at ${HK.overall(b)}`:''}</span><strong>${p} skill point${p===1?'':'s'}</strong></div>${back?`<p class="note"><b>Stats now grow with your league.</b> Anything above the ${HK.LEAGUES[t]} limit came off, and the ${window.EGS&&EGS.fmt?EGS.fmt(back):back} chips it cost are back in your wallet.</p>`:''}
  ${HK.SIX[sp].map(([k,,nm,d,ic])=>{const mx=HK.maxed(sp,n,k),h=HK.held(sp,n,k),c=HK.trainCost(sp,n,k),ok=!mx&&!h&&p>=c;return`<div class="up hs-r"><span class="ic">${ic}</span><div><b>${nm} <em style="color:${hue(r[k])}">${r[k]}</em>${r[k]>b[k]?`<small>+${r[k]-b[k]}</small>`:''}</b><div class="note">${d}</div><div class="hs-b"><i style="width:${b[k]}%"></i><i class="g" style="width:${r[k]-b[k]}%"></i><s style="left:${lim(sp,n,k)}%"></s></div></div>
  <button class="btn${ok?'':' alt'}" data-train="${k}" ${ok?'':'disabled'}>${mx?'Max':h?HK.LEAGUES[t]+' limit':`+1 · ${c} pt${c>1?'s':''}`}</button></div>`}).join('')}<p class="note">${n==='Me'?'You earn 2 skill points for a win, 1 for a loss, and more at the end of a season.':'Every league win earns a skill point, and there are more at the end of a season.'} The higher a stat is, the more points the next step takes. ${t<3?`The mark on each bar is as far as it goes in the ${HK.LEAGUES[t]} League: reach ${HK.LEAGUES[t+1]} to go further.`:'You are in the Legends League, so nothing holds you back.'} ${n==='Me'?'In quick matches you are at least an 82 in everything, or better if your career is.':"Upgrades belong to the player and count in seasons and quick matches; two-player and party games use everyone's own starting ability, so it stays fair."}</p>`};
/* ---------- a season for the four sports without one of their own: eight players, seven matches, up and down ---------- */
HK.Season={
  make(o,sp,names,tier){const me=names[o.me],up=names.map((n,i)=>i).filter(i=>i!==o.me).map(i=>[i,HK.overall(HK.rate(sp,names[i]))+Math.random()*(14-tier*2)-tier]);up.sort((a,b)=>tier>1?b[1]-a[1]:a[1]-b[1]);const riv=up.slice(0,7).map(x=>x[0]).sort(()=>Math.random()-.5);
    o.tier=tier;o.season=(o.season||0)+1;o.round=0;o.over=0;o.pos=0;o.last=null;o.order=riv;o.tb={};for(const i of[o.me,...riv])o.tb[i]=[0,0,0,0];return o},
  sort:o=>Object.keys(o.tb).map(Number).sort((a,b)=>o.tb[b][1]-o.tb[a][1]||o.tb[b][3]-o.tb[a][3]||a-b),
  add(o,a,b,sa,sb){const A=o.tb[a],C=o.tb[b];A[0]++;C[0]++;A[3]+=sa-sb;C[3]+=sb-sa;if(sa>sb){A[1]++;C[2]++}else{C[1]++;A[2]++}},
  /* your result, then everyone else's. mk(): a believable [winner, loser] score for the sport */
  play(o,sp,names,sc,mk){const op=o.order[o.round];this.add(o,o.me,op,sc[0],sc[1]);const rest=Object.keys(o.tb).map(Number).filter(i=>i!==o.me&&i!==op).sort(()=>Math.random()-.5),out=[];for(let i=0;i<rest.length;i+=2){const[a,b]=[rest[i],rest[i+1]],d=HK.overall(HK.rate(sp,names[a]))-HK.overall(HK.rate(sp,names[b])),s=mk(),aw=Math.random()<1/(1+Math.exp(-d*.13));this.add(o,a,b,aw?s[0]:s[1],aw?s[1]:s[0]);out.push([a,b,aw?s[0]:s[1],aw?s[1]:s[0]])}
    o.last=out;o.round++;if(o.round>=7){o.over=1;o.pos=this.sort(o).indexOf(o.me)+1;o.next=o.pos<=2?Math.min(3,o.tier+1):o.pos>=7?Math.max(0,o.tier-1):o.tier;o.gain=[5,4,3,3,2,2,2,2][o.pos-1];HK.givePoints(sp,names[o.me],o.gain,1)}return out}};
})();
