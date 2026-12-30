/* =================== MUDDY BOOTS: THE WORLD ===================
   Everything here is invented: clubs, players, agents, partners, makers of cars. Countries are real. No page code. */
const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),hyp=Math.hypot,lerp=(a,b,k)=>a+(b-a)*k;
const ez=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},sum=a=>a.reduce((x,y)=>x+y,0),avg=a=>a.length?sum(a)/a.length:0;
/* the same dice for the same seed */
const dice=s=>{s=(s>>>0)||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}};
const hash=t=>[...String(t)].reduce((a,c)=>(Math.imul(a,31)+c.charCodeAt(0))>>>0,7);
const pois=m=>{let l=Math.exp(-m),k=0,p=1;do{k++;p*=Math.random()}while(p>l&&k<12);return k-1};

/* ---------- the twelve things a striker works on ----------
   Each is its own little game (m6_play.js) and they are the chances you get in a match. */
const SKILL={
 shoot:{n:'Driven shots',s:'Shooting',how:'The ball rolls across in front of you. Slide to move, and press Shoot as it gets to you.',tip:'Where it is when your boot arrives is where it goes: on your right it goes right, on your left it goes left. Straight in front of you goes straight at the keeper, and at full stretch goes wide.'},
 volley:{n:'Volleys',s:'Volleys',how:'It comes across bouncing. Slide to move, and press Shoot when it drops beside you.',tip:'Same as a rolling ball, but hit it low, just before or after it bounces. Up at your waist it flies over the bar.'},
 head:{n:'Heading',s:'Heading',how:'Slide to get under the cross, then press Jump.',tip:'You have to be on the way up when it arrives. Let it come to one side of your forehead to steer it into that corner.'},
 over:{n:'Overhead kicks',s:'Overheads',how:'You have your back to goal. Slide to get under the ball, then press Jump and throw yourself at it.',tip:'Go when it is a little above your head. Hit it off to one side, or it goes straight at the keeper.'},
 turn:{n:'Turn and shoot',s:'Turning',how:'A defender is on your back. Tap the side he is not leaning to, then hit the ball as it rolls clear.',tip:'Watch his shoulders: he leans before he lunges. Then it is a shot like any other: hit it while it is beside you.'},
 pen:{n:'Penalties',s:'Penalties',how:'Slide along the bar to pick your side, then hold Kick for the height and let go.',tip:'The longer you hold, the higher it goes. Right in the corner is best, but your nerve moves the mark, so don’t aim at the paint.'},
 fk:{n:'Free kicks',s:'Free kicks',how:'Draw the way you want it to go from the ball, with a bend if you like. Then hold Kick for the power and let go.',tip:'Bend it round the end of the wall or lift it over the top. More power means higher.'},
 pass:{n:'Short passing',s:'Passing',how:'Tap in front of a team-mate to thread it to him. Keep it away from their shirts.',tip:'Pass to where he is going, not where he is.'},
 long:{n:'Long passing',s:'Long passing',how:'Point ahead of the runner and hold: the pass gets longer. Let go when the marker is in front of him.',tip:'He keeps running while you wait, so drop it a few yards ahead.'},
 cross:{n:'Crossing',s:'Crosses',how:'Point at a team-mate and hold: the cross gets longer. Let go when the marker reaches him.',tip:'Too short and the first man clears it, too long and it is a goal kick. Keep away from their shirts.'},
 drib:{n:'Dribbling',s:'Dribbling',how:'Slide left and right to take the ball past every man.',tip:'Commit him one way, then go the other. Keep off the touchlines.'},
 one:{n:'One on ones',s:'One on ones',how:'Slide to steer your run. Tap the goal to shoot before the keeper smothers it.',tip:'Too early and he sees it, too late and he is on you. Go when he spreads himself. Tap high to chip him.'}};
const SK=Object.keys(SKILL);

/* ---------- countries, divisions, clubs ---------- */
const LAND={
 England:{adj:'English',cur:'£',m:1.25,flag:['h','#ffffff','cross','#cf142b'],div:['First Division','Second Division','Third Division','Fourth Division'],top:9.6,
  a:['Ash','Brack','Cold','Dun','Elm','Fen','Grey','Harl','Kel','Lark','Mar','Nether','Oak','Pen','Rook','Stan','Thorn','Wel','Yar','Hart','Brad','Whit','Hax','Skel','Thur','Wren'],b:['ford','bury','wick','ton','mere','field','ley','by','stead','combe','borough','bridge','worth','gate','thorpe'],suf:['Town','City','United','Rovers','Athletic','Albion','Wanderers','County','Vale','Harriers','Alexandra']},
 Scotland:{adj:'Scottish',cur:'£',m:.7,flag:['h','#0065bd','salt','#ffffff'],div:['Highland Premier','First League','Second League'],top:7,
  a:['Auch','Bal','Craig','Dal','Drum','Glen','Inver','Kil','Kin','Loch','Strath','Tull','Ard','Bran','Pit','Car'],b:['muir','burn','ross','more','lea','brae','hill','haven','bank','wood','garry','nairn'],suf:['Thistle','Athletic','United','Rovers','Academicals','Albion','Star','City','Rangers','Wanderers']},
 Spain:{adj:'Spanish',cur:'€',m:1.2,flag:['v3','#c60b1e','#ffc400','#c60b1e'],div:['Primera','Segunda','Tercera'],top:9.6,pre:['CD','Real','UD','CF','SD','Racing','Atlético','Deportivo'],
  a:['Villa','Torre','Puerto','Monte','Val','Sierra','Alta','Campo','Mira','Costa','Fuente','Peña'],b:['rubia','mar','blanca','verde','alta','nueva','luz','sol','dorada','clara','flores','serena']},
 Portugal:{adj:'Portuguese',cur:'€',m:.75,flag:['v2','#046a38','#da291c'],div:['Primeira','Segunda','Terceira'],top:8,pre:['CD','SC','FC','GD','União','AD','Vitória'],
  a:['Vila','Monte','Porta','Ribeira','Serra','Campo','Ponte','Fonte','Costa','Lagoa','Praia','Quinta'],b:[' Nova',' Verde',' do Mar',' Alta',' Branca',' Velha',' Real',' Bela',' Longa',' Dourada']},
 Italy:{adj:'Italian',cur:'€',m:1.1,flag:['h3','#009246','#ffffff','#ce2b37'],div:['Prima Serie','Seconda Serie','Terza Serie'],top:9.3,pre:['AC','US','SS','FC','AS','Calcio','Pro'],
  a:['Monte','Borgo','Castel','Porto','Villa','Fonte','Rocca','Valle','Ponte','Torre','Lago','Campo'],b:['ricco','nero','bello','fiore','lungo','rosso','vecchio','alto','chiaro','verde','sereno','franco']},
 France:{adj:'French',cur:'€',m:1.05,flag:['h3','#0055a4','#ffffff','#ef4135'],div:['Division Un','Division Deux','National'],top:9,pre:['AS','FC','Stade','Olympique','US','SC','RC','AC'],
  a:['Beau','Mont','Clair','Bel','Font','Roche','Val','Ville','Pont','Mar','Bois','Saint-'],b:['mont','ville','fort','lieu','bourg','court','vert','champ','pré','mer','rive','Aubry']},
 Netherlands:{adj:'Dutch',cur:'€',m:.85,flag:['v3','#ae1c28','#ffffff','#21468b'],div:['Hoofdklasse','Eerste Klasse','Tweede Klasse'],top:8,pre:['FC','SC','VV','SV','RKC','AVV'],
  a:['Water','Duin','Zand','Molen','Hof','Ooster','Wester','Noorder','Linde','Berg','Veen','Dijk'],b:['dam','veen','wijk','dorp','hoven','burg','kerk','stad','loo','berg','sluis','oord']}};
const LANDS=Object.keys(LAND),NCLUB=14;
const KIT=['#d3202c','#1a4fa8','#f2c400','#1d8a4c','#6d2c9c','#f07a13','#15161b','#0c9a9a','#f4f4f4','#7d1730','#55a4e0','#5f8f2e','#e2649c','#5a3a20'],KIT2=['#ffffff','#15161b','#f2c400','#1a4fa8','#d3202c','#ffffff'];
const PAT=['plain','plain','stripes','hoops','halves','sash','sleeves','plain'];
const lum=h=>{const n=parseInt(h.slice(1),16);return(.3*(n>>16)+.59*(n>>8&255)+.11*(n&255))/255};
const shade=(h,k)=>{if(h.length===4)h='#'+[...h.slice(1)].map(c=>c+c).join('');const n=parseInt(h.slice(1),16),f=v=>Math.round(clamp(k<0?v*(1+k):v+(255-v)*k,0,255)).toString(16).padStart(2,'0');return'#'+f(n>>16)+f(n>>8&255)+f(n&255)};
/* every club, always the same ones: [country][club]. Which division a club is in is kept in the save */
const CLUBS=(()=>{const o={};for(const k of LANDS){const L=LAND[k],R=dice(hash(k)+11),p=a=>a[Math.floor(R()*a.length)],used=new Set(),list=[];let g=0;while(list.length<L.div.length*NCLUB&&g++<4000){const pl=(p(L.a)+p(L.b)).replace(/-(.)/,(q,c)=>'-'+c.toUpperCase());if(used.has(pl)||/(.)\1\1/.test(pl)||[...used].filter(x=>x.slice(0,4)===pl.slice(0,4)).length>4)continue;used.add(pl);
   const kit=p(KIT);let s2=p(KIT2);if(Math.abs(lum(s2)-lum(kit))<.25)s2=lum(kit)>.5?'#15161b':'#ffffff';list.push({n:L.pre?p(L.pre)+' '+pl:pl+' '+p(L.suf),t:pl,kit,s2,pat:p(PAT),b:Math.floor(R()*6),e:Math.floor(R()*12),q:R()})}o[k]=list}return o})();
const club=c=>CLUBS[c[0]][c[1]];/* a club is [country, number] */

/* ---------- people's names ---------- */
const NAMES={
 England:[['Jack','Harry','Callum','Lewis','Danny','Jordan','Kieran','Ryan','Marcus','Tyrone','Alfie','Declan'],['Hartley','Marsden','Okoro','Fielding','Pickles','Denby','Sharpe','Barlow','Quigley','Bamford','Osei','Tunstall','Croft','Whitlam','Bridger']],
 Scotland:[['Ewan','Callum','Fraser','Rory','Angus','Finlay','Craig','Stuart','Blair'],['McAllen','Drummie','Kerrigan','Lochhead','Baird','McFee','Strachan','Gilmour','Rennie','Tulloch']],
 Spain:[['Álvaro','Diego','Iker','Hugo','Mario','Rubén','Pablo','Sergi','Unai'],['Ibarra','Montoya','Cabrera','Salcedo','Robles','Vergara','Quintana','Arce','Pineda','Luengo']],
 Portugal:[['Tiago','Rui','Bruno','Nuno','Diogo','André','Gonçalo','Hélder'],['Faria','Moreira','Teles','Barbosa','Leitão','Couto','Pacheco','Sequeira','Valente']],
 Italy:[['Matteo','Luca','Andrea','Nicolò','Davide','Simone','Fabio','Enzo'],['Bellandi','Corsini','Ferrante','Grimaldi','Lombardo','Marchetti','Novelli','Rinaldi','Sartori','Vitale']],
 France:[['Théo','Hugo','Mathis','Karim','Yanis','Antoine','Rémi','Moussa'],['Berthier','Carnot','Delmas','Fournel','Girardin','Lacombe','Marchal','Ndiaye','Pelletan','Traoré']],
 Netherlands:[['Daan','Sem','Lars','Bram','Joost','Ruben','Thijs','Koen'],['van Dalen','de Wit','Hoekstra','Verbeek','ter Horst','Mulder','Kuipers','van Loon','Brandsma','Zijlstra']]};
const mkName=(k,R=Math.random)=>{const N=NAMES[k]||NAMES.England,p=a=>a[Math.floor(R()*a.length)];return p(N[0])+' '+p(N[1])};
/* seven names the commentary uses for a club: the same ones all season */
const squad=(c,season)=>{const R=dice(hash(club(c).n)+season*97),o=[];let g=0;while(o.length<8&&g++<60){const n=mkName(R()<.72?c[0]:LANDS[Math.floor(R()*7)],R).split(' ').slice(1).join(' ');if(!o.includes(n))o.push(n)}return{gk:o[0],df:o.slice(1,3),mf:o.slice(3,6),fw:o.slice(6)}};

/* ---------- nations: strength, colours ---------- */
const NATION=`England|86|#f4f4f4|#1b2a5a
Scotland|72|#1b2a5a|#ffffff
Wales|72|#c8202a|#ffffff
Northern Ireland|66|#1d8a4c|#ffffff
Ireland|70|#1f9d55|#f07a13
Spain|89|#c60b1e|#ffc400
Portugal|86|#a5121f|#0a6b37
Italy|86|#1a5cc8|#ffffff
France|91|#1f3f8f|#ffffff
Netherlands|86|#f07a13|#15161b
Germany|87|#f4f4f4|#15161b
Belgium|83|#c8202a|#15161b
Croatia|82|#e8323c|#ffffff
Denmark|79|#c8202a|#ffffff
Switzerland|79|#d52b1e|#ffffff
Poland|77|#f4f4f4|#dc143c
Sweden|77|#f2c400|#005b99
Norway|77|#c8202a|#1b2a5a
Austria|77|#d52b1e|#ffffff
Serbia|78|#c6363c|#ffffff
Turkey|78|#d3202c|#ffffff
Greece|73|#0d5eaf|#ffffff
Czechia|75|#d7141a|#11457e
Ukraine|76|#f2c400|#1a4fa8
Brazil|91|#f5d400|#1d8a4c
Argentina|91|#8cc6f0|#ffffff
Uruguay|82|#66b4e8|#15161b
Colombia|80|#f2c400|#1a4fa8
Chile|74|#d3202c|#1b2a5a
Peru|71|#f4f4f4|#d3202c
Mexico|77|#1d8a4c|#ffffff
USA|77|#f4f4f4|#1c3f94
Canada|73|#d3202c|#ffffff
Jamaica|65|#f2c400|#15161b
Costa Rica|69|#d3202c|#1a4fa8
Nigeria|78|#1d8a4c|#ffffff
Ghana|74|#f4f4f4|#15161b
Senegal|80|#f4f4f4|#1d8a4c
Ivory Coast|77|#f07a13|#ffffff
Cameroon|74|#1d8a4c|#d3202c
Egypt|75|#d3202c|#ffffff
Morocco|82|#b5202c|#1d8a4c
Algeria|76|#f4f4f4|#1d8a4c
South Africa|68|#f2c400|#1d8a4c
Japan|79|#1b2a7a|#ffffff
South Korea|78|#d3202c|#1b2a5a
Australia|74|#f2c400|#1d8a4c
Iran|74|#f4f4f4|#d3202c
Saudi Arabia|69|#1d8a4c|#ffffff
New Zealand|62|#f4f4f4|#15161b
India|55|#1a5cc8|#f07a13
China|64|#d3202c|#f2c400`.split('\n').map(l=>{const[n,s,k,k2]=l.split('|');return{n,s:+s,kit:k,s2:k2}});
const nation=n=>NATION.find(x=>x.n===n)||NATION[0];
const DEMONYM={England:'English',Scotland:'Scottish',Wales:'Welsh','Northern Ireland':'Northern Irish',Ireland:'Irish',Spain:'Spanish',Portugal:'Portuguese',Italy:'Italian',France:'French',Netherlands:'Dutch',Germany:'German',Belgium:'Belgian',Croatia:'Croatian',Denmark:'Danish',Switzerland:'Swiss',Poland:'Polish',Sweden:'Swedish',Norway:'Norwegian',Austria:'Austrian',Serbia:'Serbian',Turkey:'Turkish',Greece:'Greek',Czechia:'Czech',Ukraine:'Ukrainian',Brazil:'Brazilian',Argentina:'Argentine',Uruguay:'Uruguayan',Colombia:'Colombian',Chile:'Chilean',Peru:'Peruvian',Mexico:'Mexican',USA:'American',Canada:'Canadian',Jamaica:'Jamaican','Costa Rica':'Costa Rican',Nigeria:'Nigerian',Ghana:'Ghanaian',Senegal:'Senegalese','Ivory Coast':'Ivorian',Cameroon:'Cameroonian',Egypt:'Egyptian',Morocco:'Moroccan',Algeria:'Algerian','South Africa':'South African',Japan:'Japanese','South Korea':'South Korean',Australia:'Australian',Iran:'Iranian','Saudi Arabia':'Saudi','New Zealand':'New Zealand',India:'Indian',China:'Chinese'};

/* ---------- agents ----------
   need: how well known you must be before they return your call. cut: share of wages and fees. pull: extra prestige of the clubs that hear about you. deal: wages they squeeze out. know: countries where they know everybody */
const AGENTS=[
 {id:'baz',n:'Baz Tuttle',need:0,cut:.05,pull:0,deal:1,know:[],d:'Your cousin’s mate. Sells conservatories in the week. Cheap, cheerful and never far from a bacon roll.',look:{sk:0,hair:'bald',hc:'#7a4a2a',age:46,beard:'stub',top:'jumper',tc:'#7a3a2a',build:1.12}},
 {id:'pru',n:'Prudence Vane',need:14,cut:.1,pull:.5,deal:1.08,know:['England','Scotland'],d:'Used to run a county ground single-handed. Knows every lower-league chairman by his first name.',look:{sk:0,hair:'bob',hc:'#8a8f98',age:55,fem:1,top:'suit',tc:'#2c4a66',glasses:1}},
 {id:'rafa',n:'Rafa Quintero',need:28,cut:.12,pull:1,deal:1.12,know:['Spain','Portugal'],d:'Two phones, both ringing. If there is a club with sunshine attached, Rafa has had lunch there.',look:{sk:2,hair:'slick',hc:'#1c1412',age:41,beard:'short',top:'open',tc:'#f1efe8',jk:'#2a3550'}},
 {id:'ines',n:'Inês Falcão',need:42,cut:.14,pull:1.5,deal:1.2,know:['Portugal','France','Italy'],d:'Trained as a lawyer and argues like one. Contracts come back with more noughts on them.',look:{sk:1,hair:'long',hc:'#2a1812',age:38,fem:1,top:'suit',tc:'#6a1f33'}},
 {id:'klaas',n:'Klaas Vermeulen',need:58,cut:.16,pull:2.1,deal:1.28,know:['Netherlands','England','France'],d:'Quiet man, enormous address book. When Klaas rings, chief executives stand up.',look:{sk:0,hair:'side',hc:'#c9b07a',age:52,top:'suit',tc:'#1f2630',glasses:1,build:1.05}},
 {id:'mo',n:'Monique Adeyemi',need:76,cut:.2,pull:3,deal:1.45,know:LANDS,d:'Represents four of the ten best players alive. Now considering a fifth.',look:{sk:4,hair:'crop',hc:'#151010',age:47,fem:1,top:'suit',tc:'#e9e4da',ear:1}}];

/* ---------- partners ----------
   All grown up, all with lives of their own. likes: what they enjoy doing with you. wants: what impresses them. need: how well known you must be to catch their eye. calm: how slowly they feel neglected (more is more patient). buzz: how interesting the papers find them */
const LOVES=[
 {id:'amy',n:'Amy Cookson',g:'f',age:23,job:'Vet’s assistant',need:0,buzz:.4,calm:1.25,likes:['park','cinema','pub'],wants:'home',d:'Always has dog hair on her coat. Would rather have a long walk than a loud room.',look:{sk:0,hair:'updo',hc:'#c8542a',age:23,fem:1,top:'crew',tc:'#5d8f7a',freck:1}},
 {id:'tasha',n:'Tasha Brightwell',g:'f',age:24,job:'Radio presenter',need:18,buzz:1.3,calm:.8,likes:['club','restaurant','shopping'],wants:'car',d:'Knows every doorman in town and most of the DJs. Hates a quiet weekend.',look:{sk:3,hair:'curls',hc:'#1d1210',age:24,fem:1,top:'strap',tc:'#c22a5a',ear:1}},
 {id:'elena',n:'Elena Marchetti',g:'f',age:27,job:'Architect',need:34,buzz:.8,calm:1,likes:['restaurant','cinema','gallery'],wants:'home',d:'Will judge your house, kindly and at length. Likes good food and better buildings.',look:{sk:1,hair:'long',hc:'#241510',age:27,fem:1,top:'vneck',tc:'#24405e'}},
 {id:'saskia',n:'Saskia de Groot',g:'f',age:26,job:'Model and actress',need:55,buzz:2.2,calm:.62,likes:['club','shopping','premiere'],wants:'car',d:'Photographed wherever she goes. Being ignored is not something that happens to her.',look:{sk:0,hair:'long',hc:'#e0c07a',age:26,fem:1,top:'strap',tc:'#15161b',ear:1}},
 {id:'joe',n:'Joe Penhaligon',g:'m',age:25,job:'Chef',need:0,buzz:.5,calm:1.15,likes:['restaurant','pub','park'],wants:'home',d:'Cooks for a living and still wants to go out to eat. Laughs at his own jokes first.',look:{sk:0,hair:'messy',hc:'#5a3a20',age:25,beard:'stub',top:'crew',tc:'#3b5a8a'}},
 {id:'kofi',n:'Kofi Mensah',g:'m',age:26,job:'Dancer',need:20,buzz:1.2,calm:.8,likes:['club','premiere','shopping'],wants:'car',d:'First on the floor, last off it. Has opinions about your shoes.',look:{sk:4,hair:'fade',hc:'#120d0c',age:26,top:'open',tc:'#e8a22a'}},
 {id:'luc',n:'Luc Berthier',g:'m',age:29,job:'Photographer',need:40,buzz:1,calm:1,likes:['gallery','cinema','restaurant'],wants:'home',d:'Notices everything, says about half of it. Prefers you out of the kit.',look:{sk:1,hair:'curt',hc:'#33201a',age:29,beard:'short',top:'roll',tc:'#2a2d33',glasses:1}}];
LOVES[6].d='Notices everything, says about half of it. Would like one photo where you are not pulling a face.';

/* ---------- a night (or day) out ----------
   en: energy. mgr, media, mates, mood: what it does. late: chance of turning up late for training. meet: chance of meeting somebody */
const PLACE={
 cinema:{n:'Cinema',cost:25,en:-3,media:.6,mood:5,late:0,meet:.3,d:'Two hours in the dark with popcorn. Nobody asks for a photo.'},
 restaurant:{n:'Restaurant',cost:140,en:-3,media:1.6,mood:6,late:.02,meet:.34,d:'White tablecloths. A quiet word with the right people never hurts.'},
 pub:{n:'Pub',cost:45,en:-9,media:1.2,mates:7,mgr:-1.6,mood:7,late:.1,meet:.36,d:'The lads are in. One turns into three, and then somebody starts singing.'},
 club:{n:'Nightclub',cost:320,en:-19,media:4.4,mates:4,mgr:-4.2,mood:8,late:.26,meet:.55,d:'Cameras outside, loud inside. Great for your name, dreadful for your legs.'},
 shopping:{n:'Shopping',cost:220,en:-5,media:2.4,mood:5,late:0,meet:.32,d:'New clobber and a few autographs on the escalator.'},
 park:{n:'Walk in the park',cost:0,en:3,media:.2,mood:6,late:0,meet:.2,d:'Fresh air and a flask of tea. Good for the legs and the head.'},
 gallery:{n:'Gallery',cost:60,en:-2,media:1.4,mgr:.4,mood:5,late:0,meet:.3,need:30,d:'You nod at the big blue one. Everybody else nods too.'},
 premiere:{n:'Film premiere',cost:600,en:-10,media:6.5,mgr:-1.4,mood:7,late:.06,meet:.45,need:45,d:'Red carpet, flashbulbs, a film nobody will remember.'},
 rest:{n:'Night in',cost:0,en:22,media:-.4,mgr:.6,mood:2,late:0,meet:0,d:'Feet up, phone off, early night. The gaffer would approve.'}};

/* ---------- things to buy ----------
   pr: prestige. Upgrades (up) are bought one step at a time: [name, share of the price, prestige, what it does] */
const CARS=[
 {id:'hatch',n:'Corley Pip',p:1900,pr:1,k:'hatch',c:'#c9433a',d:'Fifteen years old, one careful owner, one less careful one.'},
 {id:'saloon',n:'Marden 320',p:9500,pr:3,k:'saloon',c:'#51708f',d:'Sensible. Your mum will be thrilled.'},
 {id:'hot',n:'Corley Pip GTR',p:26000,pr:6,k:'hot',c:'#f2c400',d:'Same car, far too much engine.'},
 {id:'suv',n:'Tarn Ridgeback',p:62000,pr:9,k:'suv',c:'#2f3a34',d:'Goes anywhere. Mostly goes to training.'},
 {id:'coupe',n:'Halden Coupé',p:118000,pr:13,k:'coupe',c:'#8a97a5',d:'Quiet, quick and very well upholstered.'},
 {id:'conv',n:'Brisa Spider',p:215000,pr:18,k:'conv',c:'#d3202c',d:'Roof down, collar up, sunglasses on in January.'},
 {id:'super',n:'Vantari V12',p:480000,pr:26,k:'super',c:'#f07a13',d:'You will hear it before you see it. So will the neighbours.'},
 {id:'limo',n:'Ashdown Regent',p:760000,pr:32,k:'limo',c:'#15161b',d:'Somebody else drives. You wave.'},
 {id:'hyper',n:'Vantari Corsa Nera',p:1900000,pr:44,k:'hyper',c:'#20242c',d:'Twelve made. Eleven owned by people who own countries.'}];
const CARUP=[['New paint and polish',.05,1],['Bigger wheels',.08,2],['Sound system',.1,2],['Engine tune',.14,3]];
const HOMES=[
 {id:'bedsit',n:'Bedsit over the chippy',p:0,pr:0,rest:0,k:'bedsit',d:'Everything smells faintly of vinegar.'},
 {id:'flat',n:'One-bed flat',p:58000,pr:4,rest:3,k:'flat',d:'A door of your own and a boiler that mostly works.'},
 {id:'terrace',n:'Terraced house',p:145000,pr:8,rest:5,k:'terrace',d:'Good street, good neighbours, hopeless parking.'},
 {id:'semi',n:'Family semi',p:330000,pr:13,rest:7,k:'semi',d:'A garden long enough to take penalties in.'},
 {id:'pent',n:'City penthouse',p:890000,pr:22,rest:8,k:'pent',d:'Glass on every side. Wear trousers.'},
 {id:'barn',n:'Converted barn',p:1650000,pr:29,rest:11,k:'barn',d:'Beams, silence and a very large kitchen.'},
 {id:'villa',n:'Seaside villa',p:3600000,pr:40,rest:13,k:'villa',d:'The pool runs right up to the edge of the view.'},
 {id:'manor',n:'Hartswood Manor',p:9200000,pr:58,rest:16,k:'manor',d:'Forty rooms, two lodges and a ghost with excellent manners.'}];
const HOMEUP=[['Garden and gates',.05,2,'garden'],['Home gym',.08,2,'gym'],['Hot tub',.07,2,'tub'],['Cinema room',.09,3,'screen']];
const GIFTS=[{id:'flowers',n:'Flowers',p:35,v:7,d:'Never wrong.'},{id:'scent',n:'Scent',p:180,v:12,d:'The good stuff, not the airport stuff.'},{id:'watch',n:'Watch',p:4200,v:24,d:'Engraved on the back.'},{id:'ring',n:'Jewellery',p:16000,v:34,d:'In the small blue box.'},{id:'trip',n:'Weekend away',p:28000,v:42,en:14,d:'Two nights, one phone between you.'}];
const BOOTS=[{id:'old',n:'Hand-me-downs',p:0,b:0,wk:0,c:['#2a211c','#8a7a68'],d:'They were your brother’s. The left one leaks.'},{id:'stud',n:'Strider Stud',p:240,b:3,wk:14,c:['#17181d','#f4f4f4'],d:'Proper boots. Last about fourteen weeks.'},{id:'swift',n:'Strider Swift',p:1900,b:6,wk:16,c:['#f2c400','#15161b'],d:'Light as a crisp packet.'},{id:'apex',n:'Apex Control',p:9800,b:9,wk:18,c:['#d3202c','#ffffff'],d:'The ball does what it is told.'},{id:'sig',n:'Your own signature boot',p:60000,b:12,wk:26,need:60,c:['#e9edf2','#c49a2c'],d:'Your name on the tongue.'}];

/* ---------- what people say ---------- */
const SAY={
 mgr:[[82,['I’d put you in goal if I thought you’d enjoy it. First name on the sheet.','Best thing in this building, you. Don’t tell the others.','Keep this up and they’ll name a stand after you.']],[60,['Good lad. Working hard, and it shows.','I like what I’m seeing. Keep your feet on the floor.','You’re doing the right things. More of the same.']],[38,['You’re all right. I need better than all right.','Do your work and your place is safe. For now.','There’s more in there. I want to see it.']],[20,['You’re walking a thin line, son.','I’ve got two lads who would run through walls for that shirt.','Training. Remember it?']],[0,['I’m lost for words, and I’ve known some words.','You’re not in my plans. Change my mind.','Your peg might have somebody else’s coat on it by Friday.']]],
 magic:['You’ve got the magic touch with your {s} right now. Keep it up!','Whatever you’re doing with your {s}, bottle it.'],
 mates:[[80,['We’d follow you anywhere. Within reason.','Next round’s on us. All of them.']],[55,['You’re one of us, no question.','Good to have you in the side.']],[32,['Pass it now and then, eh?','You’re quiet lately. Coming out Friday?']],[0,['Some of the lads reckon you think you’re above us.','Nobody saved you a seat on the coach.']]],
 weak:['The lads really aren’t happy with your {s}. You have to improve!','Your {s} is letting us down. Put some hours in.'],
 agent:[[78,['Phone’s melting. Everybody wants to know about you.','Give me one more month like this and we’ll both retire.']],[50,['You’re having a decent season. Keep the goals coming and I’ll get you a cracking deal.','Things are ticking along nicely. Get your face about a bit.']],[25,['I can’t sell what people haven’t heard of.','A few goals and a few photos wouldn’t hurt.']],[0,['I’ve other clients, you know. Some of them score.','Remind me what it is you do again?']]],
 love:[[80,['I must be the luckiest person in the world.','Somebody at work asked if it was really you. I said it was.']],[55,['That was lovely the other night. Do it again?','You were on the telly! I shouted at the telly!']],[32,['I hardly see you these days.','You remember what I look like, don’t you?']],[0,['Was that a text or a pocket call?','I’m starting to wonder if you’re worth the bother.']]]};
const say=(k,v)=>{const r=SAY[k].find(q=>v>=q[0])||SAY[k][SAY[k].length-1];return r[1][(hash(k)+Math.floor(v)+(typeof G!=='undefined'&&G?G.tot:0))%r[1].length]};
