/* ---------- world ---------- */
const LG={
 England:{cur:'£',m:1,a:['Ash','Brack','Cold','Dun','Elm','Fen','Grey','Hal','Ivy','Kel','Lark','Mar','Nether','Oak','Pen','Rook','Stan','Thorn','Wel','Yar','Hart','Brad'],b:['ford','bury','wick','ton','mere','field','ley','by','stead','combe','well','borough','bridge','worth'],suf:['Town','City','United','Rovers','Athletic','Albion','Wanderers','County','Borough','Harriers']},
 Scotland:{cur:'£',m:.8,a:['Auch','Bal','Craig','Dal','Drum','Glen','Inver','Kil','Kin','Loch','Strath','Tull','Ard','Bran'],b:['ie','muir','burn','ross','more','lea','brae','hill','haven','bank','wood'],suf:['FC','Thistle','Athletic','United','Rovers','Academicals','Albion','Star','City']},
 Spain:{cur:'€',m:1.1,pre:['CD','Real','UD','CF','SD','Racing','Atlético','CE'],a:['Villa','Torre','Puerto','Monte','Val','Sierra','Río','Alta','Campo','Mira','Costa','Fuente'],b:['rubia','mar','blanca','verde','alta','nueva','luz','sol','dorada','clara','flores']},
 Italy:{cur:'€',m:1.05,pre:['AC','US','SS','FC','AS','Calcio'],a:['Monte','Borgo','Castel','Porto','Villa','Fonte','Rocca','Valle','Ponte','Torre','Lago'],b:['ricco','nero','bello','fiore','lungo','rosso','vecchio','alto','chiaro','verde','sereno']},
 Germany:{cur:'€',m:1.1,pre:['FC','SV','VfB','TSV','SC','SpVgg','VfL','FSV'],a:['Alt','Berg','Dorn','Eich','Falk','Grün','Hohen','Kirch','Linden','Ross','Stein','Wald','Ober'],b:['heim','dorf','burg','hausen','feld','bach','stadt','au','hof','tal']},
 France:{cur:'€',m:1.05,pre:['AS','FC','Stade','Olympique','US','SC','RC','AC'],a:['Beau','Mont','Clair','Bel','Font','Roche','Val','Ville','Pont','Mar','Bois'],b:['mont','ville','fort','lieu','bourg','court','vert','champ','pré','mer']},
 USA:{cur:'$',m:1.3,a:['Silver','Red','Iron','Cedar','Pine','Lake','Bay','Rock','Stone','Clear','Summit','Prairie','Fox','Eagle'],b:['ville',' Falls',' Springs','port',' City',' Valley',' Harbor','field',' Ridge','ton'],suf:['FC','SC','United','City','Athletic','Breakers','Surge','Rovers']},
 Netherlands:{cur:'€',m:1,pre:['FC','SC','VV','SV','RKC'],a:['Water','Duin','Zand','Molen','Hof','Oost','West','Noord','Linde','Berg','Veen','Dam'],b:['dam','veen','wijk','dorp','hoven','burg','kerk','stad','loo','berg']},
 Portugal:{cur:'€',m:.95,pre:['CD','SC','FC','GD','União','AD'],a:['Vila','Monte','Porta','Ribeira','Serra','Campo','Ponte','Fonte','Costa','Lagoa'],b:['nova','verde','mar','alta','branca','velha','real','bela','longa','dourada']},
 Turkey:{cur:'€',m:.9,a:['Ak','Kara','Gök','Yeşil','Deniz','Güney','Doğu','Kızıl','Altın','Taş'],b:['köy','dağ','su','pınar','kale','ova','tepe','bağ','göl','şehir'],suf:['spor','SK','FK','Belediye','Gücü']},
 Brazil:{cur:'$',m:.9,pre:['EC','SC','Atlético','Esporte','AA','União'],a:['Santa','Monte','Porto','Campo','Rio','Serra','Vila','Nova','Bela','Pedra'],b:[' Verde',' Alegre',' Branco',' Claro',' Azul',' Grande',' Bonito',' Dourado',' Real',' Alto']},
 Argentina:{cur:'$',m:.85,pre:['CA','Club','Deportivo','Atlético','Defensores de'],a:['San','Villa','Cerro','Puerto','Laguna','Arroyo','Loma','Campo'],b:[' Martín',' Nueva',' Blanca',' Norte',' Seco',' Dorada',' del Sur',' Sereno',' Alta',' Verde']},
 'Saudi Arabia':{cur:'$',m:1.5,pre:['Al'],a:['Naj','Had','Sah','Wad','Jab','Qam','Bah','Rim','Zah','Mar'],b:['ma','rin','la','iya','wan','rah','san','ili','oud','een']}};
const NATS={Europe:['England','Scotland','Wales','Northern Ireland','Ireland','France','Spain','Portugal','Italy','Germany','Netherlands','Belgium','Poland','Norway','Sweden','Denmark','Croatia','Greece','Turkey'],Africa:['Nigeria','Ghana','Senegal','Egypt','Morocco','Ivory Coast','Cameroon','South Africa','Algeria'],'South America':['Brazil','Argentina','Uruguay','Colombia','Chile','Ecuador','Peru'],'North America':['USA','Canada','Mexico','Jamaica','Costa Rica'],Asia:['Japan','South Korea','China','Saudi Arabia','Iran','India','Vietnam'],Oceania:['Australia','New Zealand','Fiji']};
const DIVN=['Premier Division','Division One','Division Two','Division Three'],DLVL=[76,67,58,49],DWAGE=[5200,1800,650,220];
const KITS=['#d7263d','#1b4fbf','#f5c400','#1f9d55','#7b2cbf','#ff7a00','#111111','#00a6a6','#e6e6e6','#8b1e3f','#3a86ff','#6a994e','#e754a0','#5b3a1e'];
const SKINS=['#f1c9a5','#e0ac83','#c68a5e','#8d5a3b','#5e3a26'],HAIR=['#1c120c','#3b2416','#8a5a2b','#d8b15a','#111','#6b3b1a'];
const LEVEL={easy:{def:8.8,kpr:5,react:.26,reach:2.3,kz:2.6,guide:1,hints:5,pg:.2,gap:1.3,wind:.44,label:'Easy'},normal:{def:11.6,kpr:6.5,react:.19,reach:2.5,kz:2.9,guide:.5,hints:2,pg:.3,gap:1,wind:.34,label:'Normal'},hard:{def:12.9,kpr:8,react:.13,reach:3,kz:3.2,guide:0,hints:1,pg:.4,gap:.82,wind:.29,label:'Hard'}};
function club(lg){const L=LG[lg],t=pick(L.a)+pick(L.b);return {name:L.pre?pick(L.pre)+' '+t:(x=>t+(/^[a-z]/.test(x)?'':' ')+x)(pick(L.suf)),code:t.replace(/[^A-Za-zÀ-ÿ]/g,'').slice(0,4).toUpperCase()}}
function makeDiv(d,keep){const used=new Set(),codes=new Set(),teams=[];if(keep){teams.push(keep);used.add(keep.name);codes.add(keep.code)}
  let guard=0;while(teams.length<12&&guard++<800){const c=club(G.lg);if(used.has(c.name))continue;if(codes.has(c.code)){const n=c.name.normalize('NFD').replace(/[^A-Za-z]/g,'').toUpperCase(),alt=[n.slice(0,3)+n.slice(-1),n[0]+n.slice(-3),n.slice(0,2)+n.slice(-2)].find(x=>!codes.has(x));if(!alt)continue;c.code=alt}used.add(c.name);codes.add(c.code);teams.push({...c,str:DLVL[d]+rnd(-6,6),kit:pick(KITS)})}
  return teams.map(t=>({...t,p:0,w:0,dr:0,l:0,gf:0,ga:0,pts:0}))}
function fixtures(n){const ids=[...Array(n).keys()],rounds=[];
  for(let r=0;r<n-1;r++){const pr=[];for(let i=0;i<n/2;i++){const a=ids[i],b=ids[n-1-i];pr.push(r%2?[b,a]:[a,b])}rounds.push(pr);ids.splice(1,0,ids.pop())}
  return rounds.concat(rounds.map(pr=>pr.map(([a,b])=>[b,a])))}

/* ---------- shop & life ---------- */
const STAFF={
 agent:{n:'Agent',pic:'bag',tiers:[{t:'Amateur',v:.10,p:500,m:10},{t:'Expert',v:.20,p:6500,m:20,div:2},{t:'Pro',v:.35,p:38000,m:40,div:1}],d:x=>`Earnings +${Math.round(x.v*100)}%<br>Better transfer offers`},
 trainer:{n:'Trainer',pic:'brief',tiers:[{t:'Amateur',v:1.25,p:450,m:10},{t:'Expert',v:1.5,p:5500,m:20,div:2},{t:'Pro',v:2,p:32000,m:40,div:1}],d:x=>`Training gains ×${x.v}`},
 physio:{n:'Physio',pic:'medic',tiers:[{t:'Amateur',v:8,p:400,m:10},{t:'Expert',v:15,p:4500,m:20,div:2},{t:'Pro',v:25,p:26000,m:40,div:1}],d:x=>`+${x.v} energy back every week`}};
/* ctl: how well they settle a moving ball (0-20). trap: good enough to bring it to a dead stop first. st: the star rating a maker wants before it will supply you */
const BOOTS=[{id:'strider',n:'Strider Lite',pace:4,power:4,tech:3,ctl:2,m:10,p:220,st:1,c:['#e9f24a','#222']},{id:'swerve',n:'Volt Swerve',pace:6,power:6,tech:6,ctl:5,m:20,p:1100,st:2,c:['#ffd400','#1a1a1a'],tag:'Most popular!'},{id:'heritage',n:'Heritage 66',pace:2,power:5,tech:6,ctl:6,m:60,p:1600,st:2,c:['#3a2a1c','#f4f4f4'],tag:'Lasts for ages'},{id:'feather',n:'Feather Zero',pace:10,power:2,tech:7,ctl:7,m:12,p:2600,st:3,c:['#ff5fa2','#ffffff']},{id:'control',n:'Apex Control',pace:4,power:6,tech:11,ctl:14,trap:1,m:30,p:8500,st:4,c:['#e6e9ec','#c21f2e'],tag:'Stops the ball dead'},{id:'comet',n:'Comet Sprint',pace:12,power:4,tech:5,ctl:5,m:30,p:9500,st:4,c:['#29c4ff','#0b2a55']},{id:'titan',n:'Titan Strike',pace:5,power:12,tech:5,ctl:4,m:30,p:9500,st:4,c:['#ff6a00','#2a1300']},{id:'hammer',n:'Hammer 400',pace:1,power:16,tech:2,ctl:2,m:20,p:12000,st:5,c:['#1a1a1a','#d7263d']},{id:'maestro',n:'Maestro',pace:4,power:4,tech:16,ctl:17,trap:1,m:20,p:24000,st:6,c:['#f4f4f4','#c9a227'],tag:'Stops the ball dead'},{id:'galaxy',n:'Galaxy Elite',pace:12,power:12,tech:12,ctl:18,trap:1,m:50,p:65000,st:7,c:['#b26bff','#120a2a'],tag:'The very best',red:1}];
const bootCtl=()=>G.boots&&G.boots.left>0?(BOOTS.find(b=>b.id===G.boots.id)||{ctl:4}):{ctl:0};
const DRINKS=[{id:'s',n:'Fizz Mini',e:20,p:60,c:'#4fcf22'},{id:'l',n:'Fizz Max',e:45,p:170,c:'#2ab7ff'},{id:'x',n:'Fizz Ultra',e:100,p:480,c:'#ff4fa3'}];
const LIFE={items:[{id:'phone',n:'New phone',p:400,ls:2},{id:'phones',n:'Wireless headphones',p:350,ls:3},{id:'guitar',n:'Guitar',p:700,ls:3,hw:1},{id:'tattoo',n:'Tattoo sleeve',p:1200,ls:4,fans:2},{id:'dog',n:'Dog',p:1500,ls:4,hw:2},{id:'console',n:'Games console',p:500,ls:5},{id:'wardrobe',n:'Designer wardrobe',p:6000,ls:9},{id:'watch',n:'Luxury watch',p:28000,ls:14},{id:'art',n:'Modern painting',p:60000,ls:16},{id:'gymh',n:'Home gym',p:75000,ls:8,tr:1},{id:'cinema',n:'Home cinema',p:90000,ls:20},{id:'chef',n:'Private chef',p:140000,ls:12,ew:8},{id:'pool',n:'Swimming pool',p:220000,ls:18,hw:2,ew:4}],
 vehicles:[{id:'bike',n:'Bicycle',p:350,ls:2},{id:'moped',n:'Moped',p:2400,ls:4,fans:1},{id:'hatch',n:'Hatchback',p:16000,ls:8,fans:2},{id:'saloon',n:'Executive saloon',p:75000,ls:15,fans:4},{id:'classic',n:'Classic car',p:160000,ls:20,fans:3,hw:1},{id:'sports',n:'Sports car',p:240000,ls:24,fans:7},{id:'boat',n:'Speedboat',p:480000,ls:28,fans:4,hw:1},{id:'hyper',n:'Hypercar',p:1600000,ls:40,fans:12},{id:'jet',n:'Private jet',p:9000000,ls:60,fans:10,ew:10},{id:'yacht',n:'Superyacht',p:18000000,ls:80,fans:15,hw:3}],
 property:[{id:'studio',n:'Studio flat',p:60000,ls:6,en:4},{id:'apart',n:'City apartment',p:240000,ls:12,en:8},{id:'town',n:'Town house',p:750000,ls:20,en:12},{id:'country',n:'Country house',p:2200000,ls:30,en:16},{id:'villa',n:'Seaside villa',p:6000000,ls:45,en:20}]};
/* what things cost before December 2026: anything already owned then is worth, and costs to run, what was paid */
const OLDP={phone:150,phones:300,guitar:600,tattoo:900,dog:1400,console:450,wardrobe:2500,watch:9000,art:15000,gymh:18000,cinema:25000,chef:36000,pool:60000,bike:200,moped:1200,hatch:7000,saloon:32000,classic:58000,sports:85000,boat:160000,hyper:400000,jet:3500000,yacht:6000000,studio:20000,apart:75000,town:240000,country:800000,villa:2500000,van:2500,wash:9000,barb:22000,gym:60000,label:150000,rest:320000,hotel:1200000};
const LIFE_BY=Object.fromEntries(Object.values(LIFE).flat().map(x=>[x.id,x]));
const SOCIAL=[{id:'boss',n:'Chat with the boss',d:'Boss +3 to +8',pic:'chat'},{id:'team',n:'Night out with the lads',d:'Team-mates up, −10 energy',pic:'people',cost:60},{id:'fans',n:'Fan meet and greet',d:'Fans up, −6 energy',pic:'cup'},{id:'charity',n:'Charity visit',d:'Fans, boss and happiness up',pic:'gift',cost:150},{id:'family',n:'Day with family',d:'Happiness +10, energy +8',pic:'house'},{id:'press',n:'Big interview',d:'Risky: could go either way',pic:'chat'}];
const DRILLS=[{id:'poles',n:'Between the poles',d:'Pass it between the poles. They get narrower.',k:'tech',sk:'Technique',ic:'poles'},{id:'chip',n:'Over the wall',d:'Flick up after you kick to chip the wall.',k:'power',sk:'Power',ic:'wall'},{id:'cones',n:'Cone slalom',d:'Dribble through every gate before the clock runs out.',k:'tech',sk:'Technique',ic:'cones'},{id:'sprint',n:'Sprint',d:'Tap left, right, left… beat the clock.',k:'pace',sk:'Pace',ic:'sprint'}];
const TRAIN_EN=12;
const SPONS=[{id:'boots',n:'Boots',brands:['Strider','Apex','Comet'],fans:15,pay:40},{id:'drink',n:'Sports drink',brands:['Fizz','Surge','Hydra'],fans:25,pay:60},{id:'sport',n:'Sportswear',brands:['Kinetic','Pace Lab','Northpeak'],fans:35,pay:90},{id:'casual',n:'Casual clothing',brands:['Harbour & Co','Oakline','Westbrook'],fans:45,pay:120},{id:'food',n:'Food',brands:['Golden Crumb','Fresh Fold','Big Bite'],fans:55,pay:160},{id:'cosm',n:'Grooming',brands:['Lustre','Clearwave','Nordic Skin'],fans:65,pay:220},{id:'watch',n:'Watches',brands:['Meridian','Tempo','Calder & Rhys'],fans:75,pay:320},{id:'car',n:'Cars',brands:['Halden Motors','Volta EV','Ridge Auto'],fans:85,pay:480}];
const SPON_BY=Object.fromEntries(SPONS.map(x=>[x.id,x]));
const NAMES={w:['Ellie','Maya','Sofia','Grace','Amelia','Zara','Chloe','Isla','Leah','Nina','Priya','Ruby'],m:['Jamie','Leo','Noah','Ethan','Kai','Theo','Adam','Luca','Sam','Rory','Omar','Felix']};
const ALLNATS=Object.values(NATS).flat();

/* ---------- save ---------- */
const KEY='eg.wonderkid.save';
let G=(()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}})();
let oldSave=false;if(G&&G.v!==2){oldSave=true;G=null}
const save=()=>{if(PT)return;try{localStorage.setItem(KEY,JSON.stringify(G))}catch(e){}};
const L=()=>LEVEL[G.lvl];
const LGc=()=>LG[G.lg];
const money=n=>LGc().cur+Math.round(n).toLocaleString('en-GB');
const COIN=()=>`<span class="coin">${G?LGc().cur:'£'}</span>`;
const price=p=>Math.round(p*LGc().m/10)*10||p;
const myIdx=()=>G.table.findIndex(t=>t.mine);
const sortT=t=>[...t].sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf);
const SK=[['pace','Pace'],['power','Power'],['tech','Technique'],['stam','Stamina']];
const bootB=k=>G.boots&&G.boots.left>0?(G.boots[k]||0):0;
const geared=k=>!!(G.gear&&G.gear.includes(k));
const eff=k=>Math.min(99,G.sk[k]+bootB(k)+(k==='tech'&&S&&['fk','corner','pen'].includes(S.type)&&geared('wall')?10:0)+(M&&M.focusNow&&(k==='tech'||k==='power')?12:0));
/* getting better takes years, not months (owner's request). v is effort: the better you are, the less of it shows. What doesn't make a whole point is kept in G.skp */
const GROW=s=>.3*Math.pow(Math.max(.02,1-s/108),.95);
function growSk(k,v){G.skp=G.skp||{};let f=(G.skp[k]||0),n=0;for(let i=0;i<v*4;i++){f+=GROW(G.sk[k])/4;if(f>=1){f--;if(G.sk[k]<99){G.sk[k]++;n++}}}G.skp[k]=G.sk[k]>=99?0:f;return n}
const skPart=k=>G.sk[k]>=99?0:Math.floor(100*(G.skp&&G.skp[k]||0));
/* skill points for one step */
const skCost=s=>s<45?2:s<60?3:s<75?4:s<88?5:6;
const avgSk=()=>(G.sk.pace+G.sk.power+G.sk.tech+G.sk.stam)/4;
const starF=()=>clamp(1+(avgSk()-25)/7.4,1,10.999),star=()=>Math.floor(starF());
const surname=()=>G.name.trim().split(/\s+/).slice(-1)[0];
const staffOn=k=>G.staff[k]&&G.staff[k].left>0?STAFF[k].tiers[G.staff[k].tier]:null;
const lifestyle=()=>G.own.reduce((a,id)=>a+(LIFE_BY[id]?LIFE_BY[id].ls:0),0);
const lsTarget=()=>2+star()*4+(3-G.div)*5;
const bestProp=()=>Math.max(0,...G.own.map(i=>LIFE_BY[i]&&LIFE_BY[i].en||0));
const benched=()=>G.rel.boss<25;
function fixture(){const me=myIdx(),pair=G.fx[G.week].find(p=>p.includes(me)),home=pair[0]===me;return{home,me:G.table[me],opp:G.table[home?pair[1]:pair[0]]}}
function news(h,t){G.news.push({h,t,s:G.season,w:G.week});if(G.news.length>40)G.news.shift()}
const R=(k,v)=>G.rel[k]=clamp(G.rel[k]+v,0,100);
function migrate(){if(!G)return;G.gb??=Math.round(G.wage*.3);G.ab??=Math.round(G.wage*.15);G.cweeks??=44;G.lastRenew??=-99;G.wk??=0;G.spon??={};G.sponOffers??={};G.rel.spons??=40;G.partner??=null;G.pref??='any';
  G.intl??={apps:0,goals:0,assists:0,passes:0,hat:0,starman:0};G.callup??=null;G.cup??={alive:1,round:0};if(G.table&&G.table.length<12){const ex=makeDiv(G.div,null).filter(t=>!G.table.some(x=>x.code===t.code||x.name===t.name));G.table.push(...ex.slice(0,12-G.table.length))}G.cont??=null;G.tieDone??=-1;G.awards??=[];G.captain??=false;G.tips??={};if(!G.tg)setTargets();else if(!G.tg.v2){G.tg.goals=Math.max(3,Math.round(G.tg.goals*.78));G.tg.v2=1}if(G.social>2)G.social=2;
  const c=G.career;c.passes??=0;c.hat??=0;c.starman??=0;c.promos??=0;c.spons??=0;c.maxStar??=star();c.jackpot??=0;c.rsum??=0;c.rn??=0;c.wasCaptain??=0;c.partner??=0;migrateWorld()}
/* the boss's targets for the season: goals, games and average rating */
function setTargets(){const st=star(),d=G.div,gb={ST:[12,11,9,8],WING:[8,7,6,5],MID:[5,5,4,3]}[G.pos||'ST'][d],n=(G.fx||[]).length||22;
  G.tg={v2:1,goals:Math.max(3,Math.round(gb*(.75+st*.1))),apps:Math.min(n-3,12+Math.floor(st/2)),avg:+(6.4+(3-d)*.12+st*.04+({easy:0,normal:0,hard:-.4}[G.lvl]||0)).toFixed(1)}}
const tgProg=()=>{const t=G.tg,a=G.stat.ratings.length?G.stat.ratings.reduce((x,y)=>x+y,0)/G.stat.ratings.length:0;return[{k:'Goals',v:G.stat.goals,t:t.goals,ok:G.stat.goals>=t.goals},{k:'Appearances',v:G.stat.apps,t:t.apps,ok:G.stat.apps>=t.apps},{k:'Average rating',v:+a.toFixed(1),t:t.avg,ok:G.stat.apps>0&&a>=t.avg,dec:1}]};
const tgMet=()=>tgProg().filter(x=>x.ok).length;
const hash=t=>[...t].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
/* cups: a national knockout cup for every club, and the Continental Cup for the top four of each Premier Division */
const COMP={cup:{n:'National Cup',s:'National',code:'CUP',weeks:[3,8,13,17,20],rounds:['Third round','Fourth round','Quarter-final','Semi-final','Final']},
  cont:{n:'Continental Cup',s:'Continental',code:'CONT',weeks:[5,10,15,19],rounds:['Last 16','Quarter-final','Semi-final','Final']},
  shd:{n:'Continental Shield',s:'Shield',code:'SHLD',weeks:[5,10,15,19],rounds:['Last 16','Quarter-final','Semi-final','Final']},
  lcup:{n:'League Cup',s:'League Cup',code:'LC',weeks:[2,6,11,16],rounds:['First round','Quarter-final','Semi-final','Final']},
  tour:{n:'Nations Cup',s:'Nations',code:'NAT',rounds:['Quarter-final','Semi-final','Final']}};
const LGN={England:'Premier Division',Scotland:'Premiership',Spain:'Primera Liga',Italy:'Serie Prima',Germany:'Erste Liga',France:'Ligue Élite',USA:'Major Soccer League',Netherlands:'Ere Division',Portugal:'Liga Primeira',Turkey:'Super Lig',Brazil:'Série Alpha',Argentina:'Liga Profesional','Saudi Arabia':'Pro League'};
const divName=(d,lg)=>d===0?(LGN[lg||G.lg]||DIVN[0]):DIVN[d];
const natTeam=()=>({name:G.nat,code:G.nat.replace(/[^A-Za-z]/g,'').slice(0,3).toUpperCase(),kit:KITS[hash(G.nat)%KITS.length],str:68+star()*1.6});
const tValue=()=>Math.round(DWAGE[G.div]*LGc().m*28*Math.pow(starF(),1.7)*(1+Math.max(0,avg()-6.5)*.3)/(1+Math.max(0,G.age-24)*.18)/1000)*1000;
const sponPay=sp=>Math.max(10,Math.round(sp.pay*LGc().m*(1+star()*.35)*[1.25,.5,.22,.12][G.div]/10)*10);
const market=()=>{const ag=staffOn('agent');return Math.round(DWAGE[G.div]*LGc().m*(1+star()/10)*(1+G.rel.boss/250)*(1+(ag?ag.v/2:0))/10)*10};
const ACH=[['Make your debut',()=>G.career.apps>=1],['Score your first goal',()=>G.career.goals>=1],['Score 10 career goals',()=>G.career.goals>=10],['Score 50 career goals',()=>G.career.goals>=50],['Score 100 career goals',()=>G.career.goals>=100],['Score a hat-trick',()=>G.career.hat>=1],['25 career assists',()=>G.career.assists>=25],['Star man five times',()=>G.career.starman>=5],['Win promotion',()=>G.career.promos>=1],['Win a league title',()=>G.career.trophies.length>=1],['Reach the Premier Division',()=>G.div===0],['Reach a 5-star rating',()=>G.career.maxStar>=5],['Reach a 10-star rating',()=>G.career.maxStar>=10],['Win an international cap',()=>G.intl.apps>=1],['Score for your country',()=>G.intl.goals>=1],['Sign a sponsor',()=>G.career.spons>=1],['Hold five sponsor deals',()=>Object.keys(G.spon).length>=5],['Become club captain',()=>G.career.wasCaptain>=1],['Find a partner',()=>G.career.partner>=1],['Buy a sports car',()=>G.own.includes('sports')||G.own.includes('hyper')],['Buy a house',()=>['town','country','villa'].some(x=>G.own.includes(x))],['Own a seaside villa',()=>G.own.includes('villa')],['Have a million in the bank',()=>G.money>=1e6],['Hit the slots jackpot',()=>G.career.jackpot>=1],['Win the League Cup',()=>G.career.trophies.some(t=>/^League Cup/.test(t))],['Win the Continental Cup',()=>G.career.trophies.some(t=>/^Continental/.test(t))],['Win the Nations Cup with your country',()=>G.career.trophies.some(t=>/^Nations/.test(t))],['Win the Golden Boot',()=>G.awards.some(t=>/^Golden Boot/.test(t))],['Make the team of the week',()=>(G.career.totw||0)>=1],['Beat your rival',()=>G.rival&&G.rival.us>=1],['Own a business',()=>Object.keys(G.biz||{}).length>=1],['Win a trophy abroad',()=>G.career.abroadT>=1]];
const achPct=()=>Math.round(ACH.filter(a=>a[1]()).length/ACH.length*100);

function newCareer(o){
  const base={ST:{pace:30,power:33,tech:30,stam:27},MID:{pace:28,power:28,tech:34,stam:30},WING:{pace:35,power:27,tech:30,stam:28}}[o.pos];
  G={v:2,lvl:o.lvl,name:o.name,pos:o.pos,nat:o.nat,lg:o.lg,age:16,div:3,season:1,week:0,sk:{...base},sp:0,energy:100,happy:60,rel:{boss:45,team:40,fans:8},
    money:150,wage:0,boots:null,drinks:['s'],staff:{},own:[],train:2,social:2,
    stat:{apps:0,goals:0,assists:0,passes:0,ratings:[],starman:0,hat:0},career:{apps:0,goals:0,assists:0,trophies:[]},news:[],history:[],reviewed:null};
  G.look=o.look||lookFor(o.name);buildWorld(G.lg);G.table=G.pyr[3];delete G.pyr[3];const c=pick(G.table);c.mine=true;c.str=DLVL[3]+2;G.fx=fixtures(12);G.tips={};setTargets();G.wage=Math.round(DWAGE[3]*LGc().m/10)*10;migrate();G.gb=Math.round(G.wage*.3);G.ab=Math.round(G.wage*.15);
  news(`${c.name} sign ${G.name}`,`${c.name} have handed a first professional contract to 16-year-old ${G.name}. The manager says the youngster “has a real future” and will get a chance to prove it.`);save()}

