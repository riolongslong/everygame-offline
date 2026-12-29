/* =================== PACKS, SETS AND THE AUCTION HOUSE ===================
   No page code. A pack's price is worked out from what is really inside it, always a little more than its contents would fetch, so nobody can
   open packs, sell the cards and go round for ever. The chances shown to the player come from the same function that opens the pack. */
const wsum=a=>a.reduce((x,y)=>x+y,0);
/* o: chances by rarity (bronze to icon). g: the last g[1] cards are at least rarity g[0]. f: what the buyer chooses (pos, team, prog) */
const PACKS=[
{id:'starter',n:'Starter Pack',k:5,o:[45,45,10,0,0,0,0],g:[2,1],c:['#1c5fd0','#7fc4ff','#0b2a66'],once:1,free:1,w:'On the house. One a career.'},
{id:'bronze',n:'Bronze Pack',k:4,o:[88,12,0,0,0,0,0],g:[1,1],c:['#8a4b22','#ffc08a','#4a2208'],w:'Cheap bodies for the bench, and something to put into sets.'},
{id:'silver',n:'Silver Pack',k:4,o:[42,54,4,0,0,0,0],g:[1,2],c:['#7a8593','#f2f6fb','#3a424d'],w:'Solid role players.'},
{id:'gold',n:'Gold Pack',k:4,o:[14,62,22,2,0,0,0],g:[2,1],c:['#b07c14','#ffe58a','#5e3d05'],w:'At least one gold player.'},
{id:'prem',n:'Premium Pack',k:6,o:[6,58,31,4.4,.6,0,0],g:[2,2],c:['#0e6b7a','#7ff0ff','#04323a'],w:'Six cards, two of them gold or better.'},
{id:'elite',n:'Elite Pack',k:5,o:[0,38,52,8,1.8,.2,0],g:[3,1],c:['#a3121f','#ff8a8d','#4a0610'],w:'An elite player, guaranteed.'},
{id:'super',n:'Superstar Pack',k:5,o:[0,10,68,17,4.4,.6,0],g:[4,1],c:['#1746c9','#8fe0ff','#071a55'],w:'Somebody rated 90 or more, guaranteed.'},
{id:'legend',n:'Legendary Pack',k:4,o:[0,0,50,34,14,1.9,.1],g:[5,1],c:['#5c18ad','#eab3ff','#260850'],w:'A legendary player, guaranteed.'},
{id:'prog',n:'Program Pack',k:3,o:[0,0,62,28,9,1,0],g:[2,3],f:'prog',c:['#0d7d5c','#7dffd6','#04382a'],w:'Special editions only, from the program you choose.'},
{id:'pos',n:'Position Pack',k:4,o:[8,58,29,4.4,.6,0,0],g:[2,1],f:'pos',c:['#3f4a8c','#b5c0ff','#1a2050'],w:'Every card plays the position you choose.'},
{id:'team',n:'Team Pack',k:4,o:[22,54,20,3.4,.6,0,0],g:[1,3],f:'team',c:['#20242e','#ff9a4d','#0a0c12'],w:'Every card comes from the club you choose.'},
{id:'shoot',n:'Marksman Pack',k:4,o:[8,58,29,4.4,.6,0,0],g:[2,1],q:c=>['snipp','snips','wing','str4','str5','three'].includes(c.ar),c:['#00729c','#9ff0ff','#023549'],w:'Shooters, nothing but shooters.'},
{id:'def',n:'Stopper Pack',k:4,o:[8,58,29,4.4,.6,0,0],g:[2,1],q:c=>['lockg','twog','twow','anch4','rim'].includes(c.ar),c:['#3a4048','#ffcf6a','#14171c'],w:'Everybody in here can guard.'},
{id:'fly',n:'High Flyer Pack',k:4,o:[8,58,29,4.4,.6,0,0],g:[2,1],q:c=>['slash','ath','rim','insd'].includes(c.ar),c:['#c04a00','#ffd08a','#5b1c00'],w:'Slashers and finishers who play above the rim.'},
{id:'young',n:'Prospect Pack',k:5,o:[30,54,14,1.8,.2,0,0],g:[1,3],q:c=>PEOPLE[c.p].age<=23&&!PEOPLE[c.p].leg,c:['#1c8a3c','#d6ff7a','#083d18'],w:'Nobody over 23.'},
{id:'reward',n:'Reward Pack',k:3,o:[18,60,18,3.4,.6,0,0],g:[1,3],c:['#d25a00','#ffe0a8','#5c2300'],earn:1,w:'Never sold. You win these.'},
{id:'champ',n:'Champion Pack',k:4,o:[0,24,56,15,4.4,.6,0],g:[3,1],c:['#141418','#ffd23f','#3a2c00'],earn:1,w:'Never sold. For winning titles and climbing divisions.'}];
const PACK=Object.fromEntries(PACKS.map(p=>[p.id,p])),poolC={};
function poolOf(P,arg){const k=P.id+(arg??'');return poolC[k]||(poolC[k]=RAR.map((_,r)=>CARDS.filter(c=>c.rar===r&&(P.f==='prog'?c.prog===arg:P.f==='pos'?c.pos===arg||c.p2===arg&&r>4:P.f==='team'?c.t===arg:1)&&(!P.q||P.q(c)))))}
/* chances for one card of the pack; sure: it is one of the guaranteed ones */
function chances(P,arg,sure){const L=poolOf(P,arg);let o=P.o.map((v,r)=>L[r].length&&(!sure||r>=P.g[0])?v:0);if(!wsum(o)){const r=L.findIndex((l,i)=>l.length&&(!sure||i>=P.g[0])),b=r>=0?r:L.map(l=>l.length>0).lastIndexOf(true);o=o.map((_,i)=>+(i===b))}const s=wsum(o);return o.map(v=>v/s)}
/* what the shop shows: the chance of getting at least one of each rarity */
function packOdds(P,arg){const a=chances(P,arg),b=chances(P,arg,1);return RAR.map((_,r)=>1-Math.pow(1-a[r],P.k-P.g[1])*Math.pow(1-b[r],P.g[1]))}
const avgV=(P,arg,r)=>{const L=poolOf(P,arg)[r];return L.length?wsum(L.map(c=>baseVal(c.ovr)*wOf(c)))/wsum(L.map(wOf)):0},wOf=c=>c.prog==='core'?3:c.prog==='lege'?.5:1;
function packWorth(P,arg){const a=chances(P,arg),b=chances(P,arg,1);return wsum(RAR.map((_,r)=>avgV(P,arg,r)*(a[r]*(P.k-P.g[1])+b[r]*P.g[1])))}
const packPrice=(P,arg)=>P.free||P.earn?0:nice(packWorth(P,arg)*1.14);
function openPack(P,arg,r){r=r||Math.random;const out=[];for(let i=0;i<P.k;i++){const o=chances(P,arg,i>=P.k-P.g[1]),L=poolOf(P,arg);let x=r(),q=0;while(q<6&&(x-=o[q])>0)q++;while(!L[q].length)q--;const l=L[q].filter(c=>!out.includes(c.id)),U=l.length?l:L[q];let t=r()*wsum(U.map(wOf)),j=0;while(j<U.length-1&&(t-=wOf(U[j]))>0)j++;out.push(U[j].id)}return out.sort((a,b)=>CARD[a].ovr-CARD[b].ovr)}
/* ---------- sets: hand cards in, get something better back ---------- */
const SETS=(()=>{const L=[],ex=(id,n,r,k,to)=>L.push({id,n,cat:'Exchanges',rep:1,w:`Swap ${k} ${RAR[r].n.toLowerCase()} cards for ${/^[E]/.test(RAR[to].n)?'an':'a'} ${RAR[to].n.toLowerCase()} one.`,req:[{k,r,ex:1}],give:{rar:to}});
 ex('ex0','Bronze to Silver',0,14,1);ex('ex1','Silver to Gold',1,9,2);ex('ex2','Gold to Elite',2,6,3);ex('ex3','Elite to Superstar',3,4,4);ex('ex4','Superstar to Legendary',4,5,5);
 for(const p of POSX)L.push({id:'ps'+p,n:POSN[p]+'s',cat:'Positions',rep:1,w:`Three ${POSN[p].toLowerCase()}s, one of them gold.`,req:[{k:2,r:1,min:1,pos:p},{k:1,r:2,min:1,pos:p}],give:{pack:'pos',arg:p}});
 for(const T of TEAMS){const best=CARDS.filter(c=>c.t===T.i&&c.prog!=='core'&&c.ovr>=85&&c.ovr<=91).sort((a,b)=>b.ovr-a.ovr)[0];L.push({id:'tm'+T.i,n:T.name,cat:'Clubs',t:T.i,w:`Six of the ${T.nick}' eight men.`,req:[{k:6,team:T.i,own:'c',diff:1}],give:best?{card:best.id}:{pack:'elite'}})}
 for(const[k,n]of[['E','Eastern Conference'],['W','Western Conference']])L.push({id:'cf'+k,n,cat:'League',w:'Ten golds from ten different clubs.',req:[{k:10,r:2,min:1,conf:k,clubs:1}],give:{pack:'super'}});
 for(const d of[...new Set(TEAMS.map(t=>t.div))])L.push({id:'dv'+d,n:d+' Division',cat:'League',w:'One silver or better from each of its five clubs.',req:[{k:5,r:1,min:1,div:d,clubs:1}],give:{pack:'gold'}});
 for(const g of PROGS){const C=CARDS.filter(c=>c.prog===g).sort((a,b)=>a.ovr-b.ovr),M=C[C.length-1];L.push({id:'pg'+g,n:PROG[g].n+' Recruit',cat:'Programs',prog:g,rep:1,w:`Tokens for a card from ${PROG[g].n}.`,tok:[g,60],req:[],give:{prog:g}});L.push({id:'pm'+g,n:PROG[g].n+' Master',cat:'Programs',prog:g,w:`Four from the program and a pile of tokens bring you ${WHO_(M)}, ${M.ovr}.`,tok:[g,150],req:[{k:4,prog:g,diff:1}],give:{card:M.id}})}
 L.push({id:'icon',n:'The Icon',cat:'Programs',w:'Three legendary cards for one of the greatest there has ever been.',req:[{k:3,r:5,min:1}],give:{card:CARDS.find(c=>c.ovr===99).id}});return L})();
function WHO_(c){return PEOPLE[c.p].n}
/* does a card count towards one line of a set, given what is already in it */
function counts(q,c,have){if(q.r!=null&&(q.min?c.rar<q.r:c.rar!==q.r))return false;if(q.pos&&c.pos!==q.pos)return false;if(q.team!=null&&c.t!==q.team)return false;if(q.own==='c'&&c.prog!=='core')return false;if(q.conf&&TEAMS[c.t].conf!==q.conf)return false;if(q.div&&TEAMS[c.t].div!==q.div)return false;if(q.prog&&c.prog!==q.prog)return false;if(q.diff&&have.some(h=>h.p===c.p))return false;if(q.clubs&&have.some(h=>h.t===c.t))return false;return true}
const reqWords=q=>`${q.k} ${q.diff?'different ':''}${q.r!=null?RAR[q.r].n.toLowerCase()+(q.min?' or better':''):''}${q.pos?' '+POSN[q.pos].toLowerCase()+(q.k>1?'s':''):' card'+(q.k>1?'s':'')}${q.team!=null?' of the '+TEAMS[q.team].nick:''}${q.prog?' from '+PROG[q.prog].n:''}${q.conf?` from the ${q.conf==='E'?'East':'West'}`:''}${q.div?` from the ${q.div}`:''}${q.clubs?', each from a different club':''}`.replace(/  +/g,' ');
/* ---------- the auction house. The other buyers and sellers are the computer's; the page says so ----------
   A={L:[lots],ix:{card: how hot, 1 is ordinary},t: when last looked,n: next number,hi:[what happened]}
   lot={i,c,s: seller,start,cur,buy,end,n: bids,v: what the others will go to,me: you lead,mx,mine,u}  */
const FEE=.1,NAMES_A=['CourtsideKev','bucketgetter','DimeTime','NoLookNora','GlassEater','TripleT','RimRocker88','SixthManSam','PaintBeast','LobCity_Lu','AnkleTaker','ZoneBuster','HookShotHal','FadeawayFi','DunkinDee','BoardsOnly','ClutchGene','PivotPete','SwishTish','BaselineBo'];
const MIN_=60000,DUR=[[10,'10 minutes'],[60,'1 hour'],[240,'4 hours'],[720,'12 hours']];
const mkt=(A,id)=>baseVal(CARD[id].ovr)*(A.ix[id]||1)*(CARD[id].prog==='core'?1:1.06);
function mkLot(A,now,r){let q=r()*wsum([26,34,24,9,5,1.7,.3]),k=0;for(const w of[26,34,24,9,5,1.7,.3]){if((q-=w)<=0)break;k++}const L=CARDS.filter(c=>c.rar===Math.min(6,k)),c=L[Math.floor(r()*L.length)],m=mkt(A,c.id),v=m*(.84+r()*.3),st=nice(m*(.35+r()*.35)),d=(2+Math.pow(r(),2)*170)*MIN_;return{i:A.n++,c:c.id,s:NAMES_A[Math.floor(r()*NAMES_A.length)],start:st,cur:0,buy:nice(m*(1.02+r()*.34)),end:now+d,len:d,n:0,v}}
const stepBid=x=>Math.max(10,nice(x*.05)),nextBid=l=>l.cur?l.cur+stepBid(l.cur):l.start;
/* bring the market up to now. Returns what happened to things you care about: {k:'won'|'lost'|'sold'|'back'|'out',c,p,u} */
function aucTick(A,now,r){r=r||Math.random;const ev=[];now=Math.max(now,A.t);const dt=now-A.t;for(const k in A.ix){A.ix[k]=1+(A.ix[k]-1)*Math.pow(.5,dt/(6*60*MIN_));if(Math.abs(A.ix[k]-1)<.004)delete A.ix[k]}
 for(const l of A.L){const to=Math.min(now,l.end),from=Math.min(A.t,to);if(l.mine&&l.buy&&l.buy<=l.v&&!l.done){/* somebody presses buy now */const p=1-Math.exp(-(to-from)/l.len*3.4);if(r()<p){l.cur=l.buy;l.done=1;l.end=Math.min(l.end,now);l.n++;l.who=NAMES_A[Math.floor(r()*NAMES_A.length)]}}
  if(!l.done){let k=(to-from)/l.len*(l.mine?7:5),n=Math.floor(k)+(r()<k%1?1:0);if(l.me&&to>=l.end-1&&dt>0)n=Math.max(n,1);while(n-->0){const nb=nextBid(l);if(nb>l.v)break;if(l.me){if(l.mx&&l.mx>=nb+stepBid(nb)){l.cur=nb+stepBid(nb);l.n+=2;(l.h=l.h||[]).unshift(['You',l.cur],[l.s==='CourtsideKev'?'TripleT':'CourtsideKev',nb]);l.h.length=Math.min(8,l.h.length);continue}ev.push({k:'out',c:l.c,p:nb,back:l.held,i:l.i});l.held=0}l.me=0;l.cur=nb;l.n++;l.who=NAMES_A[Math.floor(r()*NAMES_A.length)];(l.h=l.h||[]).unshift([l.who,nb]);l.h.length=Math.min(8,l.h.length)}}
  if(l.end<=now){l.over=1;if(l.mine){if(l.cur){ev.push({k:'sold',c:l.c,p:l.cur,got:Math.round(l.cur*(1-FEE)),u:l.u});A.ix[l.c]=Math.max(.55,(A.ix[l.c]||1)*.94)}else ev.push({k:'back',c:l.c,u:l.u})}else if(l.me)ev.push({k:'won',c:l.c,p:l.cur,back:(l.held||l.cur)-l.cur})}}
 A.L=A.L.filter(l=>!l.over);let g=0;while(A.L.filter(l=>!l.mine).length<48&&g++<60)A.L.push(mkLot(A,now,r));A.t=now;return ev}
function aucNew(now,r){const A={L:[],ix:{},t:now,n:1,hi:[]};aucTick(A,now,r);for(const l of A.L){l.end=now+l.len*(.1+.9*(r||Math.random)());const nb=nextBid(l);if((r||Math.random)()<.6&&nb<l.v){l.cur=nb;l.n=1}}return A}
