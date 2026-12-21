/* ---------- the world: three fictional leagues of eight clubs ---------- */
const TIERS=[{n:'Academy League',s:'Academy',str:[32,50],pts:62,wage:0},{n:'Challenger League',s:'Challenger',str:[47,66],pts:78,wage:900},{n:'Elite League',s:'Elite',str:[62,84],pts:96,wage:6500}];
const CLUBS=[
  [['Ashby Academy','ASH','#2f6fd6'],['Brightwater Juniors','BRW','#16a3a3'],['Coldharbour Prep','CHP','#7b3fd1'],['Dunmore Youth','DUN','#d93838'],['Eastfield College','EFC','#e0961a'],['Fenwick Academy','FEN','#2e9e4f'],['Greystone High','GRY','#6c7a86'],['Holloway Prep','HOL','#d9487a']],
  [['Kingsport Kestrels','KNG','#1f5fbf'],['Larkhill Lanterns','LRK','#e8a920'],['Millbrook Otters','MIL','#8a5530'],['Northgate Wolves','NGW','#525c6a'],['Oakridge Comets','OAK','#cf3a3a'],['Port Sable Pilots','PSP','#1b9aaa'],['Ravensmoor Ironclads','RVM','#4a4fa8'],['Stonebridge Stags','STB','#2f8f4f']],
  [['Harbour City Herons','HCH','#e85d1a'],['Ironvale Forge','IRV','#b23a2a'],['Jadeport Monarchs','JDP','#14a37a'],['Lowmarsh Vipers','LOW','#5fae24'],['Meridian Skyhawks','MER','#2a7ad6'],['Northshore Tide','NST','#1d4e89'],['Silverlake Squall','SLV','#7d8594'],['Westbury Crowns','WST','#7b2cbf']]];
const POS={PG:{n:'Point guard',d:'Quick hands, sees the pass',sk:{sht:40,hnd:46,ath:40,pas:46,sta:42}},SG:{n:'Shooting guard',d:'A pure shooter',sk:{sht:48,hnd:42,ath:40,pas:38,sta:42}},SF:{n:'Forward',d:'Big, bouncy, finishes at the rim',sk:{sht:38,hnd:38,ath:50,pas:40,sta:46}}};
const SKN={sht:'Shooting',hnd:'Handling',ath:'Athleticism',pas:'Passing',sta:'Stamina'};
const SKD={sht:'Make more shots, and a steadier meter',hnd:'Win more crossovers, lose the ball less',ath:'Move quicker, jump higher, dunk',pas:'Passes beat the defence, team-mates score',sta:'Tire less in games and training'};
const ovr=()=>{const k=G.sk;return Math.round(k.sht*.27+k.hnd*.22+k.ath*.22+k.pas*.15+k.sta*.14)};
const FIRST=['Jordan','Kai','Rio','Theo','Malik','Ezra','Leon','Aaron','Dami','Callum','Isaac','Jaden','Luca','Marcus','Noah','Owen','Reece','Tobi','Zane','Femi','Kofi','Mason','Ollie','Darnell'];
const LAST=['Okafor','Bennett','Hale','Mensah','Clarke','Doyle','Ferreira','Grant','Hughes','Iwobi','Jones','Kerr','Lowe','Moss','Nash','Osei','Price','Quinn','Reid','Shaw','Turner','Vance','Walsh','Young'];
const surname=()=>G.name.split(' ').slice(-1)[0];
function newCareer(d){G={v:1,name:d.name,pos:d.pos,lvl:d.lvl,age:16,season:1,tier:0,club:ri(0,7),sk:{...POS[d.pos].sk},sp:0,energy:100,acts:2,money:0,
  world:CLUBS.map((list,t)=>list.map(([name,code,kit])=>({name,code,kit,str:Math.round(rnd(...TIERS[t].str))}))),
  trophies:[],hist:[],news:[],stat:{gp:0,pts:0,ast:0,fgm:0,fga:0,tpm:0,to:0,rt:0},car:{gp:0,pts:0,best:0},ach:{},tips:{}};
  G.world[0][G.club].str=Math.round(rnd(38,44));
  newSeason();news(`${G.name} joins ${myClub().name}`,`The 16-year-old ${POS[G.pos].n.toLowerCase()} signs academy forms. Coaches say the youngster has "a real feel for the game".`);save()}
const myClub=()=>G.world[G.tier][G.club];
const clubs=()=>G.world[G.tier];
function news(h,t){G.news.push({h,t,s:G.season});if(G.news.length>30)G.news.shift()}
/* each club plays the other seven once; then the top four have a semi-final and a final */
function newSeason(){const n=8,ids=[...Array(n).keys()],R=[];let a=ids.slice();
  for(let r=0;r<n-1;r++){const pr=[];for(let i=0;i<n/2;i++){const h=a[i],w=a[n-1-i];pr.push(r%2?[w,h]:[h,w])}R.push(pr);a=[a[0],a[n-1],...a.slice(1,n-1)]}
  G.fx=R.sort(()=>Math.random()-.5);G.week=0;G.table=clubs().map((c,i)=>({i,w:0,l:0,pf:0,pa:0}));G.results=[];G.po=null;G.stat={gp:0,pts:0,ast:0,fgm:0,fga:0,tpm:0,to:0,rt:0}}
function fixture(){const pr=G.fx[G.week].find(p=>p.includes(G.club)),home=pr[0]===G.club;return{home,opp:pr[home?1:0]}}
function teamStr(i){const c=clubs()[i];return c.str+(i===G.club?(ovr()-c.str)*.18:0)}
/* a simulated score between two clubs */
function simScore(h,a){const T=TIERS[G.tier],sh=teamStr(h),sa=teamStr(a);let x=Math.round(T.pts+(sh-sa)*.55+2+gauss()*9),y=Math.round(T.pts+(sa-sh)*.55+gauss()*9);while(x===y){x+=ri(0,9);y+=ri(0,9)}return[x,y]}
function record(h,a,sh,sa){const T=G.table;T[h].pf+=sh;T[h].pa+=sa;T[a].pf+=sa;T[a].pa+=sh;if(sh>sa){T[h].w++;T[a].l++}else{T[a].w++;T[h].l++}}
function standings(){return [...G.table].sort((p,q)=>q.w-p.w||(q.pf-q.pa)-(p.pf-p.pa)||q.pf-p.pf)}
/* plays the rest of the round once your own game has finished */
/* myScore is [home, away] */
function finishRound(myScore){G.fx[G.week].forEach(([h,a])=>{const s=(h===G.club||a===G.club)?myScore:simScore(h,a);record(h,a,s[0],s[1])});
  G.results.push(myScore);G.week++;if(G.week>=G.fx.length)startPlayoffs()}
function startPlayoffs(){const st=standings(),top=st.slice(0,4).map(r=>r.i);G.po={semis:[[top[0],top[3]],[top[1],top[2]]],final:null,champ:null,stage:'semi',league:st[0].i}}
/* the playoff tie you are in, or null */
function myTie(){const P=G.po;if(!P||P.champ!=null)return null;if(P.stage==='semi'){const t=P.semis.find(p=>p.includes(G.club));return t?{stage:'Semi-final',pair:t}:null}if(P.stage==='final'&&P.final.includes(G.club))return{stage:'Final',pair:P.final};return null}
function advancePlayoffs(myRes){const P=G.po;if(P.stage==='semi'){P.sres=P.semis.map(([h,a])=>{const s=(h===G.club||a===G.club)?myRes:simScore(h,a);return{h,a,s,w:s[0]>s[1]?h:a}});P.final=P.sres.map(r=>r.w);P.stage='final';
    if(!P.final.includes(G.club)){const [h,a]=P.final,s=simScore(h,a);P.fres={h,a,s,w:s[0]>s[1]?h:a};P.champ=P.fres.w}}
  else if(P.stage==='final'){const [h,a]=P.final,s=myRes;P.fres={h,a,s,w:s[0]>s[1]?h:a};P.champ=P.fres.w}}
/* sims the playoffs when you are not in them */
function simPlayoffs(){const P=G.po;while(P.champ==null){if(P.stage==='semi'){P.sres=P.semis.map(([h,a])=>{const s=simScore(h,a);return{h,a,s,w:s[0]>s[1]?h:a}});P.final=P.sres.map(r=>r.w);P.stage='final'}else{const [h,a]=P.final,s=simScore(h,a);P.fres={h,a,s,w:s[0]>s[1]?h:a};P.champ=P.fres.w}}}
