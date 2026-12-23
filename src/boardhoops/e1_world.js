/* ===================== BOARDROOM HOOPS: the league, its people and their contracts =====================
   No page code in the e*.js files: src/boardhoops/season.js runs them in Node.
   Z is the save. Money is in millions of dollars; salaries are a year's pay. A season is 30 league games plus the Winter Cup and the playoffs.
   A player: id, f/l names, a age, p position, k ratings, pot, per personality, t team (-1 free agent, -2 draft prospect), sal, yrs, rookie flag, fit, mor, inj, s season line. */
const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),r1=v=>Math.round(v*10)/10;
const gauss=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)},shuf=a=>{for(let i=a.length-1;i>0;i--){const j=ri(0,i);[a[i],a[j]]=[a[j],a[i]]}return a},sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);
let Z=null;
const CAP=110,TAX=134,MINS=.9,MAXS=38,MLE=8,GAMES=30,LEVELS={easy:{n:'Easy',cash:42,limit:32,edge:-.014,hints:6,conf:8},normal:{n:'Normal',cash:26,limit:22,edge:0,hints:3,conf:0},hard:{n:'Hard',cash:14,limit:14,edge:.013,hints:1,conf:-8}};
const CONF=['Harbour Conference','Summit Conference'],CONFS=['Harbour','Summit'];
/* city, nickname, short code, colours, conference, market size, five-word character used in the team picker */
const TEAMS=[
['Port Halloway','Herons','PHH','#1f4e79','#f2c14e',0,1.3],['Carrow City','Foundry','CAR','#8c2f1b','#f1e3c8',0,1.05],['Eastmoor','Night Owls','EAS','#2b2140','#b79cf2',0,.95],['Belhaven','Lanterns','BEL','#f2a516','#2a1a10',0,1.0],
['St Clement','Voyagers','STC','#0f6b6b','#f4efe2',0,.85],['Dunmere','Ironclads','DUN','#3c4a57','#ff8a4c',0,.8],['Kingsmere','Monarchs','KIN','#5b1e6e','#f4d35e',0,1.25],['Fairwater','Riptide','FAI','#0a7fb5','#ffffff',0,1.1],
['Northgate','Gales','NOR','#dfe7ee','#1b3a63',0,.9],['Ashbourne','Foxes','ASH','#d1541f','#ffffff',0,.8],['Larkfield','Kestrels','LAR','#2f7d4f','#f4e7b8',0,.75],['Wexcombe','Engineers','WEX','#22262c','#ffd23f',0,.95],
['Redrock','Cobras','RED','#b3122a','#1a1a1a',1,1.1],['Silver Mesa','Marshals','SIL','#9aa7b1','#7a1f2b',1,1.0],['Tallgrass','Bison','TAL','#5a3a1e','#f0d9a8',1,.75],['Highpoint','Climbers','HIP','#17456b','#9fe0d0',1,.9],
['Canyon Falls','Drifters','CAN','#c8743a','#1f2f46',1,.85],['Sunridge','Meteors','SUN','#ef4d23','#ffd98a',1,1.25],['Fort Hadley','Sentinels','FOR','#2c4a2e','#e4c766',1,.8],['Pinecrest','Badgers','PIN','#1c1c1c','#e9ecef',1,.8],
['Oro Valley','Stags','ORO','#b58a1b','#13233a',1,.95],['Bluewater','Tremors','BLU','#2356c7','#ff6b6b',1,1.15],['Cedar Plains','Pathfinders','CED','#7b3f2a','#bfe3c0',1,.75],['Mount Vesper','Wildfire','VES','#a61e4d','#ffb36b',1,1.0]];
const FN='Andre Marcus Darius Malik Isaiah Jalen Trey Devon Caleb Elijah Xavier Tyrese Jordan Cameron Miles Nolan Grant Cole Wyatt Owen Desmond Terrance Quincy Rashad Jamal Kobi Amari Zion Luca Mateo Nikola Goran Stefan Milos Jonas Arvydas Rokas Pascal Bruno Theo Emeka Chidi Kofi Ade Omar Yusuf Hassan Rui Kenji Wei Dante Silas Ezra Roman Gavin Reid Bryce Tanner Julius Victor Leon Otis Percy Ruben Diego Santi Marek Anton Vasily Emil Oskar Finn Lars Mikkel Idris Bilal Samir Tobias Felix Jude Asher Micah Khalil Lamar Dwight Corey Shane Brandt Vaughn Harlan'.split(' ');
const LN='Whitlock Okonkwo Barrow Castellano Dufresne Vukovic Petrauskas Mbeki Sandoval Holloway Prentiss Achebe Lindqvist Moreau Tate Rourke Kowalczyk Delacroix Osei Bannister Cartwright Fontaine Ibarra Jankovic Kessler Lombardi Maddox Novak Oyelaran Pruitt Quarles Ransome Sorensen Thibodeaux Ulmer Vance Wexler Yarborough Zielinski Abernathy Boateng Crowder Dillard Esposito Farrow Gaines Hargrove Iverley Jessup Kincaid Langley Mercer Nwosu Ogden Pellegrino Radford Salazar Trask Underhill Valdez Winslow Ardito Brandvold Coates Drummond Eastman Faraday Gillespie Hennessy Ingram Joubert Kaplan Lazar Mahoney Nyberg Okafor Pascoe Redmond Stanfield Tolliver Varga Westbrooke Yates Zeller Blackwood Calloway Dempsey Everhart Fairchild Garnier Hollis Jurek Kamara Laurent Mensah Northcott Pemberton Rhodes Stroud Toure Vasquez Wainwright'.split(' ');
const POS=['PG','SG','SF','PF','C'],POSN={PG:'Point guard',SG:'Shooting guard',SF:'Small forward',PF:'Power forward',C:'Centre'};
const KEYS=['fin','post','mid','thr','pas','hnd','reb','per','rim','ath','sta'],KN={fin:'Finishing',post:'Post moves',mid:'Mid-range',thr:'Three-point',pas:'Passing',hnd:'Handling',reb:'Rebounding',per:'Perimeter defence',rim:'Rim protection',ath:'Athleticism',sta:'Stamina'};
const WT={PG:{pas:.25,hnd:.2,thr:.17,fin:.1,mid:.07,per:.14,ath:.07},SG:{thr:.26,mid:.11,hnd:.12,fin:.14,per:.18,pas:.09,ath:.1},SF:{thr:.18,fin:.18,mid:.1,per:.2,reb:.1,ath:.13,hnd:.06,pas:.05},PF:{fin:.2,post:.13,reb:.2,rim:.14,thr:.12,per:.1,ath:.11},C:{reb:.24,rim:.26,fin:.2,post:.17,ath:.07,pas:.06}};
const OFFK={PG:{post:-22,rim:-30,reb:-20},SG:{post:-16,rim:-24,reb:-14},SF:{post:-8,rim:-13},PF:{pas:-11,hnd:-12,mid:-6},C:{thr:-24,hnd:-26,per:-14,mid:-12}},HT={PG:187,SG:195,SF:202,PF:207,C:213};
const PERS={Pro:'Works hard, keeps quiet. Develops steadily.',Star:'Wants the ball, the minutes and the money.',Glue:'Lifts the dressing room. The team plays a little better around him.',Loyal:'Signs for less where he is happy.',Winner:'Will take less to play for a contender. Hates losing.',Raw:'Huge swings: grows fast or not at all.',Ice:'Better when the game is close late on.'};
const raw=p=>{const w=WT[p.p];let s=0;for(const q in w)s+=w[q]*p.k[q];return s},ovr=p=>Math.round(raw(p));
/* playing out of position costs a little for a neighbour, a lot further away */
const slotOf=(p,j)=>{const d=Math.abs(POS.indexOf(p.p)-j);return d===0?1:d===1?.965:d===2?.88:.78};
const byId=id=>Z.pm.get(id),team=i=>Z.T[i],me=()=>Z.T[Z.my],squad=t=>Z.P.filter(p=>p.t===t),full=p=>p.f+' '+p.l,sn=p=>p.f[0]+'. '+p.l,tn=i=>Z.T[i].c+' '+Z.T[i].n;
/* the map from id to player is rebuilt, never saved */
function reindex(){Object.defineProperty(Z,'pm',{value:new Map(Z.P.map(p=>[p.id,p])),enumerable:false,configurable:true,writable:true})}
const addP=p=>{Z.P.push(p);Z.pm.set(p.id,p);return p};
function mkPlayer(pos,target,age,t){const k={};for(const q of KEYS)k[q]=clamp(Math.round(target-9+(OFFK[pos][q]||0)+gauss()*7),18,97);for(const q in WT[pos])k[q]=clamp(Math.round(target+gauss()*6),28,98);k.sta=clamp(Math.round(74+gauss()*9),50,97);
  const p={id:Z.nid++,f:pick(FN),l:pick(LN),a:age,p:pos,k,pot:0,per:pick(Object.keys(PERS)),t,sal:MINS,yrs:1,fit:100,mor:70,inj:0,ex:Math.max(0,age-20),ht:Math.round(HT[pos]+gauss()*4),no:ri(0,55),h:[],aw:[]};
  for(let i=0;i<8;i++){const d=target-raw(p);if(Math.abs(d)<.5)break;for(const q in WT[pos])k[q]=clamp(Math.round(k[q]+d),25,99)}
  const o=ovr(p);p.pot=clamp(Math.round(o+(age<=20?ri(6,20):age<=22?ri(3,14):age<=24?ri(1,9):age<=26?ri(0,4):0)*clamp((96-o)/24,.12,1)),o,96);line0(p);return p}
const LINE=['gp','gs','min','pts','reb','orb','ast','stl','blk','to','pf','fgm','fga','tpm','tpa','ftm','fta','pm'],line0=p=>{p.s=Object.fromEntries(LINE.map(q=>[q,0]))};
/* what a player is worth a year on the open market */
const fairAt=(o,a)=>clamp(1.3*Math.exp((o-58)*.118)*(a>=34?.62:a>=32?.8:1),MINS,MAXS),fair=p=>r1(fairAt(p.a<=23?ovr(p)+Math.max(0,p.pot-ovr(p))*.3:ovr(p),p.a));
const payroll=t=>sum(squad(t),p=>p.sal),teamOvr=t=>{const o=squad(t).map(ovr).sort((a,b)=>b-a),w=[1.35,1.3,1.2,1.1,1,.75,.6,.45,.3,.2];let s=0,q=0;w.forEach((x,i)=>{s+=x*(o[i]??50);q+=x});return s/q};
const nameOf=()=>{};
/* ---------- a new league ---------- */
function newGame(o){Z={v:1,y:1,yr:2026,phase:'pre',day:0,my:o.team,lvl:o.lvl,nid:1,P:[],T:[],picks:[],inbox:[],news:[],hist:[],trophies:[],rec:{},mid:1,gm:{n:o.name,rep:40,w:0,l:0,sea:0,tr:0},fin:{cash:LEVELS[o.lvl].cash,led:[],hist:[],sea:{inc:{},exp:{}},price:95},owner:null,build:[],focus:[],train:'balanced',board:[],ach:{}};reindex();
  TEAMS.forEach((d,i)=>{Z.T.push({i,c:d[0],n:d[1],ab:d[2],k:[d[3],d[4]],cf:d[5],mk:d[6],rep:50,fans:62,cap:Math.round((14+d[6]*4)*10)*100,fac:{tr:ri(1,3),me:ri(1,3),sc:ri(1,3),co:ri(1,3)},mode:'mid',tac:null})});
  if(o.custom){const t=me();Object.assign(t,o.custom)}
  const lv=shuf([5,4,3.4,2.8,2.2,1.7,1.2,.8,.4,0,0,-.4,-.8,-1.2,-1.6,-2,-2.4,-2.8,-3.2,-3.6,-4.1,-4.6,-5,-5.4]);
  if(o.start!=null){/* where your side begins: 0 rebuilding, 1 middling, 2 contender */const want=[-4.4,0,4][o.start],j=lv.indexOf(lv.slice().sort((a,b)=>Math.abs(a-want)-Math.abs(b-want))[0]);[lv[j],lv[o.team]]=[lv[o.team],lv[j]]}
  Z.T.forEach((t,i)=>{const L=lv[i],tier=[13,9.5,7,5,3,0,-1.5,-3,-4.5,-6,-7.5,-9,-10,-11],ps=shuf(POS.slice()).concat(shuf(POS.slice()),shuf(POS.slice()));
    tier.forEach((x,j)=>{const young=L<-2?.5:.25,a=Math.random()<young?ri(20,23):ri(24,L>2?34:32),p=addP(mkPlayer(ps[j],clamp(70+x+L*.75+gauss()*2,54,93),a,i));p.yrs=ri(1,4);p.sal=r1(clamp(fair(p)*rnd(.8,1.2),MINS,MAXS));if(p.a<=22){p.rk=1;p.sal=r1(clamp(fair(p)*.5,MINS,10))}});
    t.rep=clamp(Math.round(50+L*5+(t.mk-1)*20),15,92);t.mode=L>2?'win':L<-2?'build':'mid'});
  /* nobody starts over the tax line by accident */
  for(const t of Z.T){let g=0;while(payroll(t.i)>TAX-4&&g++<60){const p=pick(squad(t.i));p.sal=r1(Math.max(MINS,p.sal*.92))}}
  for(let i=0;i<26;i++){const p=addP(mkPlayer(pick(POS),rnd(55,65),ri(23,34),-1));p.yrs=0}
  for(const t of Z.T)for(let y=1;y<=3;y++)for(const r of[1,2])Z.picks.push({o:t.i,y,r,t:t.i});
  newSeason(true);
  inbox('🏀','Welcome to the front office',`You are the new general manager of the <b>${esc(tn(Z.my))}</b>. Read the owner's targets, choose a sponsor and check your rotation. When you are ready, start the season.`);return Z}
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function inbox(ic,h,t,x){Z.inbox.unshift({id:Z.mid++,ic,h,t,y:Z.y,d:Z.day,...x});if(Z.inbox.length>40)Z.inbox.length=40}
function news(t){Z.news.unshift({t,y:Z.y});if(Z.news.length>40)Z.news.length=40}
/* ---------- a season's fixtures: twice against your own conference, eight across, and the cup in between ---------- */
const CUPAT=[4,8,12,16,20],CUPN=['First round','Last 16','Quarter-final','Semi-final','Final'],DEADLINE=21;
function newSeason(first){Z.day=0;Z.phase='pre';Z.cal=[];const c=[0,1].map(q=>shuf(Z.T.filter(t=>t.cf===q).map(t=>t.i))),rs=[];
  const rr=ids=>{const n=ids.length,out=[];let a=ids.slice();for(let r=0;r<n-1;r++){const g=[];for(let i=0;i<n/2;i++)g.push((r+i)%2?[a[i],a[n-1-i]]:[a[n-1-i],a[i]]);out.push(g);a=[a[0],a[n-1],...a.slice(1,n-1)]}return out},A=rr(c[0]),B=rr(c[1]);
  for(let r=0;r<11;r++)rs.push(A[r].concat(B[r]));for(let r=0;r<11;r++)rs.push(A[r].concat(B[r]).map(([h,a])=>[a,h]));const X=[];for(let r=0;r<8;r++)X.push(c[0].map((t,i)=>{const u=c[1][(i+r)%12];return(i+r)%2?[t,u]:[u,t]}));
  const one=shuf(rs.slice(0,11)),two=shuf(rs.slice(11)),x=shuf(X);Z.fx=[];for(let i=0;i<11;i++){Z.fx.push(one[i]);if(i%3===1&&x.length>4)Z.fx.push(x.pop())}for(let i=0;i<11;i++){Z.fx.push(two[i]);if(i%3===1&&x.length)Z.fx.push(x.pop())}while(x.length)Z.fx.push(x.pop());
  Z.res=[];Z.my_res=[];for(let r=0;r<GAMES;r++){Z.cal.push({k:'L',r});const q=CUPAT.indexOf(r);if(q>=0)Z.cal.push({k:'C',r:q})}
  Z.T.forEach(t=>{Object.assign(t,{w:0,l:0,cw:0,cl:0,pf:0,pa:0,sk:0,form:''});t.tac=t.i===Z.my&&t.tac?t.tac:aiTac(t.i)});
  const o=order(null,1),bye=o.slice(0,8),r1_=shuf(o.slice(8));Z.cup={r:0,bye,ties:[],log:[],out:false,win:null};for(let i=0;i<16;i+=2)Z.cup.ties.push([r1_[i],r1_[i+1]]);
  Z.po=null;Z.awards=null;Z.P.forEach(p=>{line0(p);p.inj=Math.max(0,p.inj-20);p.fit=100});mkClass();Z.scout=2+me().fac.sc;Z.hints=LEVELS[Z.lvl].hints;Z.nLast=null;setRot(true);goals();sponsors();Z.fin.sea={inc:{},exp:{}};Z.fin.led=[];Z.fin.start=Z.fin.cash;Z.fin.tr=[Z.fin.cash];Z.stat={att:[],yng:0};void first}
/* order by results, or by strength before a ball is bounced */
const pct=t=>t.w+t.l?t.w/(t.w+t.l):.5;
function order(cf,strength){const v=t=>strength?teamOvr(t.i)/100:pct(t)*100+(t.w+t.l?(t.pf-t.pa)/(t.w+t.l)*.02:0)+teamOvr(t.i)*1e-5;return Z.T.filter(t=>cf==null||t.cf===cf).sort((a,b)=>v(b)-v(a)).map(t=>t.i)}
const rankIn=t=>order(team(t).cf).indexOf(t)+1;
/* ---------- the draft class: seen through fog that scouting clears ---------- */
function mkClass(){Z.P=Z.P.filter(p=>p.t!==-2);const n=54;for(let i=0;i<n;i++){const x=i/n,age=ri(19,22),p=mkPlayer(pick(POS),clamp(67.5-x*13.5-(22-age)*1.1+gauss()*2.6,46,76),age,-2);p.pot=clamp(ovr(p)+Math.round(((23-age)*rnd(1.4,4.2)+gauss()*3+(x<.15?4:0))*clamp((98-ovr(p))/26,.3,1)),ovr(p)+1,96);p.sc=0;p.fg=[Math.round(gauss()*4),Math.round(gauss()*5)];p.yrs=0;p.sch=pick(COLL);Z.P.push(p)}reindex();
  const v=p=>ovr(p)*.45+p.pot*.55+p.fg[0]*.4+p.fg[1]*.4;Z.board=Z.P.filter(p=>p.t===-2).sort((a,b)=>v(b)-v(a)).map(p=>p.id)}
const COLL=['Halden State','Northmoor','Calloway College','Redfield Tech','St Brannock','Lakeshore','Pine Ridge','Westering','Old Dominion Point','Marlowe','Kingsbridge','Overseas: Kaunas side','Overseas: Lyon side','Overseas: Lagos side','Overseas: Belgrade side','Overseas: Osaka side'];
/* the range your scouts would give: [low, high] for now and for later */
function seen(p){const w=[9,6,3,1][p.sc||0],s=(3-(p.sc||0))/3,c=(v,f)=>{const m=Math.round(v+f*s);return[clamp(m-Math.floor(w/2),25,98),clamp(m+Math.ceil(w/2),26,99)]};return{now:c(ovr(p),p.fg?p.fg[0]:0),pot:c(p.pot,p.fg?p.fg[1]:0)}}
function scoutP(id){const p=byId(id);if(!p||p.t!==-2||p.sc>=3||Z.scout<1)return false;Z.scout--;p.sc++;return true}
/* ---------- rotations and tactics ---------- */
const ATT={balanced:{n:'Balanced',d:'A bit of everything. No weakness, no edge.',w:{iso:.16,pnr:.3,post:.13,spot:.25,cut:.16}},space:{n:'Pace and space',d:'Five out, plenty of threes. Needs shooters. Beats drop coverage and a zone.',w:{iso:.1,pnr:.28,post:.03,spot:.46,cut:.13}},pnr:{n:'Pick and roll',d:'Your best passer and your best finisher, over and over. Struggles against switching.',w:{iso:.08,pnr:.56,post:.05,spot:.21,cut:.1}},post:{n:'Inside out',d:'Feed the big men. Punishes switching. A zone clogs it up.',w:{iso:.07,pnr:.17,post:.42,spot:.22,cut:.12}},star:{n:'Through the star',d:'Clear out and let your best player go to work. Only as good as he is, and it tires him.',w:{iso:.44,pnr:.24,post:.09,spot:.15,cut:.08}},motion:{n:'Motion',d:'Cuts and passes. Shares the scoring. Needs passers, and pressing upsets it.',w:{iso:.05,pnr:.14,post:.07,spot:.34,cut:.4}}};
const DEF={man:{n:'Man to man',d:'Everyone takes his own. Sound against everything.'},drop:{n:'Drop',d:'The big man guards the rim. Fewer lay-ups, more open threes.'},switch:{n:'Switch everything',d:'Swap on every screen. Kills the pick and roll, leaves mismatches in the post.'},zone:{n:'Zone',d:'Guard areas. Packs the paint and hides weak defenders. Shooters love it, and you give up rebounds.'},press:{n:'Full-court press',d:'Hunt steals the whole way. Forces mistakes, tires legs, gives up easy ones.'}};
const TEMPO={slow:'Slow',even:'Even',fast:'Fast'},GLASS={back:'Get back',even:'Even',crash:'Crash the glass'};
function aiTac(t){const q=squad(t).sort((a,b)=>ovr(b)-ovr(a)).slice(0,8),A=(k,n)=>{const v=q.map(p=>p.k[k]).sort((a,b)=>b-a).slice(0,n);return sum(v,x=>x)/n},top=q.length>1?ovr(q[0])-ovr(q[1]):0,s={balanced:73,space:A('thr',5)+1,pnr:(A('pas',1)+A('fin',2))/2-5,post:A('post',2)-3,star:68+top*1.6,motion:A('pas',4)+3},att=Object.keys(s).sort((a,b)=>s[b]+rnd(0,3)-s[a]-rnd(0,3))[0],d={man:73,drop:A('rim',1)-6,switch:A('per',5)+1,zone:81-A('per',5)*.12,press:A('ath',6)-3},def=Object.keys(d).sort((a,b)=>d[b]+rnd(0,4)-d[a]-rnd(0,4))[0];return{att,def:Math.random()<.35?'man':def,tempo:A('ath',5)>78?'fast':A('sta',5)<70?'slow':'even',glass:A('reb',2)>84?'crash':'even'}}
/* a sensible rotation: a starter for each place, then the best of the rest. {id: minutes}, summing to 240 */
const MINP=[35,34,32,31,29,23,19,16,12,9];
function autoRot(t){const av=squad(t).filter(p=>!(p.inj>0)).sort((a,b)=>ovr(b)-ovr(a)),st=[];const left=av.slice(0,8);
  const slots=[0,1,2,3,4],mx=left.map(p=>slots.map(j=>raw(p)*slotOf(p,j)));let best=null,bv=-1;const go=(j,used,s)=>{if(j===5){if(s>bv){bv=s;best=used.slice()}return}for(let i=0;i<left.length;i++)if(!used.includes(i)){const v=mx[i][j];used.push(i);go(j+1,used,s+v);used.pop()}};if(left.length>=5)go(0,[],0);else best=left.map((_,i)=>i);
  for(const j of slots)if(best&&best[j]!=null)st.push(left[best[j]]);const rest=av.filter(p=>!st.includes(p)),min={},rank=st.slice().sort((a,b)=>ovr(b)-ovr(a));rank.forEach((p,i)=>min[p.id]=MINP[i]);rest.slice(0,5).forEach((p,i)=>min[p.id]=MINP[5+i]);
  let tot=sum(Object.values(min),x=>x);const ks=Object.keys(min);let g=0;while(tot!==240&&ks.length>4&&g++<900){const k=ks[g%ks.length];if(tot<240&&min[k]<44){min[k]++;tot++}else if(tot>240&&min[k]>4){min[k]--;tot--}}return{st:st.map(p=>p.id),min}}
/* my own rotation: kept while it still works, repaired when somebody is hurt or gone */
function setRot(force){const c=Z.rot;if(!c||force||c.auto){Z.rot={...autoRot(Z.my),auto:c&&!force?c.auto:1};return}const ok=id=>{const p=byId(id);return p&&p.t===Z.my&&!(p.inj>0)};if(c.st.every(ok)&&Object.keys(c.min).every(k=>ok(+k)))return;
  const a=autoRot(Z.my),old=c.st.slice();c.st=c.st.map(id=>ok(id)?id:null);for(let j=0;j<5;j++)if(c.st[j]==null)c.st[j]=a.st.concat(squad(Z.my).filter(p=>ok(p.id)).sort((x,y)=>raw(y)*slotOf(y,j)-raw(x)*slotOf(x,j)).map(p=>p.id)).find(id=>!c.st.includes(id)&&ok(id));let lost=0;for(const k in c.min)if(!ok(+k)){lost+=c.min[k];delete c.min[k]}c.st.forEach((id,j)=>{if(id!=null&&c.min[id]==null){c.min[id]=old[j]!==id?Math.min(26,Math.max(12,lost)):20;lost-=c.min[id]}});fixMin(c)}
function fixMin(c){const ks=()=>Object.keys(c.min).filter(k=>c.min[k]>0);let tot=sum(Object.values(c.min),x=>x),g=0;if(ks().length<8)squad(Z.my).filter(p=>!(p.inj>0)&&!c.min[p.id]).sort((a,b)=>ovr(b)-ovr(a)).slice(0,8-ks().length).forEach(p=>{c.min[p.id]=8;tot+=8});while(tot!==240&&g++<2000){const a=ks(),k=a[g%a.length];if(!k)break;if(tot<240){if(c.min[k]<42){c.min[k]++;tot++}}else if(c.min[k]>4){c.min[k]--;tot--}}}
