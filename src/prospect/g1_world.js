/* ---------- you, inside the world: your skills, your line in the league, news and old saves ---------- */
const POS={PG:{n:'Point guard',d:'Quick hands, sees the pass',sk:{sht:40,hnd:46,ath:40,pas:46,sta:42}},SG:{n:'Shooting guard',d:'A pure shooter',sk:{sht:48,hnd:42,ath:40,pas:38,sta:42}},SF:{n:'Forward',d:'Big, bouncy, finishes at the rim',sk:{sht:38,hnd:38,ath:50,pas:40,sta:46}}};
const SKN={sht:'Shooting',hnd:'Handling',ath:'Athleticism',pas:'Passing',sta:'Stamina'};
const SKD={sht:'Make more shots, and a steadier meter',hnd:'Win more crossovers, lose the ball less',ath:'Move quicker, jump higher, dunk',pas:'Passes beat the defence, team-mates score',sta:'Tire less in games and training'};
const ovr=()=>{const k=G.sk;return Math.round(k.sht*.27+k.hnd*.22+k.ath*.22+k.pas*.15+k.sta*.14)};
const surname=()=>G.name.split(' ').slice(-1)[0],ord=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
const sn=n=>{const a=n.split(' ');return a.length<2?n:a[0][0]+'. '+a.slice(1).join(' ')};
const meP=()=>PL(WD.me),myL=()=>LG(meP().l),myT=()=>myL().T[meP().t];
const clubV=(T,i)=>({name:T.n,code:T.c,kit:T.k,i,s:T.s}),myClub=()=>clubV(myT(),meP().t);
/* your skills become the same tendencies every other player has, so the sim treats you like anyone else */
function syncMe(){const p=meP(),k=G.sk,L=LG(p.l),av=L.avg||LGS[p.l].r0;G.tier=p.l;p.n=G.name;p.p=G.pos;p.num=G.num;p.r=ovr();const x=p.r-av;p.u=clamp(Math.round(61*Math.exp(x*.034)),26,99);p.tt=clamp(Math.round({PG:42,SG:50,SF:38}[p.p]+(k.sht-k.ath)*.5),12,78);
  p.as=clamp(Math.round({PG:32,SG:18,SF:15}[p.p]*Math.exp((k.pas-av)*.022)),5,60);p.rb=clamp(Math.round({PG:21,SG:22,SF:33}[p.p]*Math.exp((k.ath-av)*.012)),12,60);p.st=clamp(Math.round(30+(k.hnd-av)*.6),12,60);p.bk=clamp(Math.round({PG:6,SG:9,SF:16}[p.p]+(k.ath-av)*.4),2,45);p.sh=clamp(Math.round((k.sht-av)/4),-9,9);p.d=Math.round(k.ath*.45+k.sta*.25+p.r*.3);p.ij=0;p.pt=Math.round(Math.min(97,p.r+Math.max(0,24-p.a)*2.6))}
function news(h,t){G.news.push({h,t,s:G.season});if(G.news.length>30)G.news.shift()}
const myRole=()=>{const p=meP(),r=rotation(p.l,myT()),j=r.findIndex(x=>x.p===p);return j===0?'Star':j<5?'Starter':j<7?'Sixth man':'Bench'};
function newCareer(d){buildWorld();G={v:2,name:d.name,pos:d.pos,lvl:d.lvl,season:1,tier:0,sk:{...POS[d.pos].sk},sp:0,spf:0,energy:100,acts:2,wk:0,money:0,sal:0,trophies:[],hist:[],news:[],stat:STAT0(),car:{gp:0,pts:0,best:0},ach:{},tips:{},num:d.num||ri(2,35),look:d.look,ht:d.ht};
  join(0,d.club??ri(0,15),16,0);news(`${G.name} joins ${myT().n}`,`The 16-year-old ${POS[G.pos].n.toLowerCase()} enrols for the ${seasonName()} season. Coaches say the youngster has "a real feel for the game".`);hookAwards();save()}
const STAT0=()=>({gp:0,rt:0,w:0});
/* put you on a team, in place of its last man */
function join(l,t,a,y){const T=LG(l).T[t],last=T.ps.map(PL).sort((x,z)=>x.r-z.r)[0];drop(last);const p=mkPlayer(l,t,{n:G.name,p:G.pos,a,y,r:ovr(),me:true,num:G.num,pt:99});WD.me=p.i;const L=LG(l);L.avg=L.avg||LGS[l].r0;syncMe();return p}
function hookAwards(){WD.onAward=a=>{G.trophies.push({n:a,s:G.season,y:WD.yr});if(/Champions|MVP|Most Valuable|of the Year|Contest/.test(a))earn(/Champions|Most Valuable/.test(a)?25:12,a);if(/NBA Champions/.test(a))ach('ring');if(/Most Valuable|Player of the Year$/.test(a)&&!/Defensive/.test(a))ach('mvp');if(/All-Star$/.test(a))ach('star');if(/NCAA Champions/.test(a))ach('madness');if(/Champions/.test(a))ach('title')}}
/* careers from before the leagues were rebuilt: same player, same skills, placed at the matching level */
function fromOld(o){buildWorld();G={v:2,name:o.name,pos:o.pos,lvl:o.lvl||'normal',season:o.season||1,tier:o.tier||0,sk:o.sk,sp:o.sp||0,spf:0,energy:100,acts:2,wk:0,money:o.money||0,sal:0,trophies:(o.trophies||[]).map(t=>({n:t.n,s:t.s})),hist:(o.hist||[]).map(h=>({s:h.s,yr:'',age:h.age,club:h.club,lg:h.tier,ppg:h.ppg,fin:h.fin})),news:[],stat:STAT0(),car:o.car||{gp:0,pts:0,best:0},ach:{},tips:o.tips||{},num:o.num||7,look:o.look||{skin:SKINS[2],hair:HAIRS[0],band:'',style:1,shoe:'#111'}};
  const l=G.tier,T=LG(l).T.map((t,i)=>[i,Math.abs(t.q-ovr())]).sort((a,b)=>a[1]-b[1])[ri(0,4)][0];join(l,l===2?ri(0,29):T,Math.max(l===0?16:l===1?18:19,Math.min(o.age||16,34)),0);news('A new era','The leagues have been rebuilt: full seasons, every player with a stat line, awards and all-star weekends. Your skills and trophies came with you.');hookAwards();save();return G}
function record5(T){return`${T.w}–${T.l}`}
