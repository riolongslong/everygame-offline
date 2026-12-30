/* =================== SKILL CHALLENGES AND CAMPAIGNS, AS DATA ===================
   A family has five tiers (Rookie to Legend). v fills in what changes from tier to tier. The words on screen come from t(). */
const TIER=['Rookie','Pro','All-Star','Superstar','Legend'],TIER_O=[62,71,79,87,94],TIER_L=['easy','normal','normal','hard','hard'];
const FAM=[
{k:'rack',n:'Around the Arc',ic:'three',t:e=>`Make ${e.g} threes from the marked spots. ${e.of} balls.`,how:'Hold Shoot and let go at the top of the jump.',e:{k:'spots',at:'three',only:'us',nd:0,noFoul:1},v:[[3,10],[5,12],[7,14],[9,15],[12,17]].map(([g,of])=>({g,of}))},
{k:'fast3',n:'Hot Hand',ic:'three',t:e=>`${e.g} points in ${e.t} seconds. Every fifth ball is worth two.`,how:'Shoot, move, shoot. No waiting about.',e:{k:'spots',at:'three',ball5:1,only:'us',nd:0,noFoul:1,of:60},v:[[5,40],[8,45],[11,50],[14,52],[17,55]].map(([g,t])=>({g,t}))},
{k:'mid',n:'Mid-Range Clinic',ic:'mid',t:e=>`Make ${e.g} of ${e.of} from the elbows and the wings.`,how:'Feet set, then a smooth hold and release.',e:{k:'spots',at:'mid',only:'us',nd:0,noFoul:1},v:[[4,9],[6,11],[8,12],[10,13],[12,14]].map(([g,of])=>({g,of}))},
{k:'ft',n:'At the Line',ic:'ft',t:e=>`Make ${e.g} of ${e.of} free throws.`,how:'Hold Shoot and let go when the bar is full.',e:{k:'ft',only:'us',nd:0},v:[[3,6],[5,8],[7,10],[9,11],[12,13]].map(([g,of])=>({g,of}))},
{k:'pts',n:'Bucket Rush',ic:'ball',t:e=>`Score ${e.g} points in ${e.t} seconds, one against one.`,how:'Beat him with a move, then Drive and Shoot. Make it and the ball is yours again.',e:{k:'pts',n:1,only:'us',half:true},v:[[4,45],[7,50],[9,50],[11,50],[13,50]].map(([g,t])=>({g,t}))},
{k:'lay',n:'Rim Run',ic:'lay',t:e=>`Go through the green gates, keep off the red, and finish. ${e.g} times in ${e.t} seconds.`,how:'Hold Drive to run. The red patches move, so time it.',e:{k:'course',only:'us',nd:0,lives:3,noFoul:1},v:[[1,40,2,2,.8],[1,34,3,3,.9],[2,56,3,3,1.05],[2,52,4,3,1.15],[3,66,4,4,1.25]].map(([g,t,gates,bad,sp])=>({g,t,gates,bad,sp}))},
{k:'dunk',n:'Rim Rocker',ic:'dunk',t:e=>`${e.g} baskets at the rim in ${e.t} seconds.`,how:'Hold Drive, then slide up to finish.',e:{k:'cnt',st:'rim',n:2,only:'us',half:true},v:[[2,50],[2,43],[3,52],[4,56],[5,58]].map(([g,t])=>({g,t}))},
{k:'stops',n:'Lockdown',ic:'def',t:e=>`Stop them ${e.g===2?'twice':e.g+' times'}. ${e.lives===1?'One basket':e.lives+' baskets'} against you and it is over.`,how:'Hold Guard to stay in front. Block when he goes up, not before.',e:{k:'stops',only:'them',half:true,n:2},v:[[2,3],[3,3],[4,3],[5,3],[6,2]].map(([g,lives])=>({g,lives}))},
{k:'steal',n:'Pickpocket',ic:'def',t:e=>`${e.g} steals or blocks in ${e.t} seconds.`,how:'Tap Guard when the ball is on your side. Tap Block as he shoots.',e:{k:'cnt',st:'sb',only:'them',half:true,n:3},v:[[1,60],[2,90],[3,95],[4,85],[5,85]].map(([g,t])=>({g,t}))},
{k:'zone',n:'Hot Zones',ic:'zone',t:e=>`Score from all ${e.g} marked zones in ${e.t} seconds.`,how:'Stand in the zone when you shoot.',e:{k:'zones',only:'us',half:true,n:3},v:[[3,75],[3,60],[4,75],[5,85],[5,72]].map(([g,t])=>({g,t,z:[{x:0,y:7,r:4.2},{x:-13,y:15,r:4},{x:13,y:15,r:4},{x:0,y:28.5,r:4.4},{x:-22.5,y:7,r:4}].slice(0,g)}))},
{k:'line',n:'Find the Man',ic:'pass',t:e=>`Hit the open man ${e.g} times in ${e.t} seconds.`,how:'Tap whoever lights up, or point the stick at him and press Pass.',e:{k:'line',only:'us',nd:0,lives:3,noFoul:1},v:[[6,28],[8,30],[10,32],[13,36],[16,38]].map(([g,t])=>({g,t}))},
{k:'two',n:'Two on Two',ic:'team',t:e=>`Be ahead after ${e.t} seconds of two on two.`,how:'Pass, then move. Your partner will find space.',e:{k:'win',n:2,half:true,g:1},v:[70,80,80,90,90].map(t=>({t}))},
{k:'threeon',n:'Three on Three',ic:'team',t:e=>`Be ahead after ${e.t} seconds of three on three.`,how:'Ask for a screen and use it.',e:{k:'win',n:3,half:true,g:1},v:[80,90,90,100,100].map(t=>({t}))},
{k:'back',n:'The Comeback',ic:'clock',t:e=>`You are ${e.sc[1]-e.sc[0]} down with ${e.t} seconds left. Win it.`,how:'Quick twos and quick stops. There is time.',e:{k:'win',n:5,q:4,g:1},v:[[2,80],[2,75],[4,95],[5,105],[6,115]].map(([d,t])=>({t,sc:[70-d,70]}))},
{k:'last',n:'Last Shot',ic:'clock',t:e=>`One down, ${e.t} seconds, your ball. Score.`,how:'Get your man free, and leave yourself time.',e:{k:'last',n:5,q:4,g:1,os:'us',half:true,sc:[88,89]},v:[18,15,12,10,8].map(t=>({t,clock:Math.min(24,t)}))},
{k:'hold',n:'Hold On',ic:'def',t:e=>`One up. Stop them ${e.g===1?'once':e.g===2?'twice':e.g+' times'} and the game is yours.`,how:'Do not reach. Stay down until he goes up.',e:{k:'stops',only:'them',os:'them',half:true,n:5,q:4,lives:1,sc:[90,89]},v:[1,1,2,2,3].map(g=>({g}))}];
const FAMK=Object.fromEntries(FAM.map(f=>[f.k,f]));
/* 16 families, five tiers: 80 challenges, called rack0 ... hold4 */
const CHAL=FAM.flatMap(f=>f.v.map((v,i)=>({id:f.k+i,f:f.k,tier:i,n:f.n,ev:{...f.e,...v,title:f.n,how:f.how},w:f.t({...f.e,...v})}))),CHALK=Object.fromEntries(CHAL.map(c=>[c.id,c]));
/* ---------- campaigns: a road of ten stops. A stop is a challenge, or a match (m: how strong they are, v: which club) ---------- */
const CAMP=[
['open','Opening Night','Every road starts with a tip-off.','rack0|m62|ft0|fast30|m65|line0|pts0|m68|zone0|M72'],
['rook','Rookie Rising','Nobody knows your name yet. Give it a week.','lay0|m64|dunk0|m67|mid0|steal0|m70|two0|pts1|M75'],
['spla','Splash Season','Rain, indoors.','rack1|m68|mid1|fast31|m71|zone1|rack2|m74|fast32|M78'],
['wall','Build the Wall','Win with your feet, not your hands.','stops0|m70|steal0|stops1|m73|hold0|steal1|m76|stops2|M80'],
['dunk','Above the Rim','Bring a ladder.','dunk0|m71|lay1|dunk1|m74|pts1|lay2|m77|dunk2|M82'],
['star','All-Star Weekend','Three nights, every camera in the country.','rack2|threeon1|m76|lay2|fast32|m79|zone2|dunk2|line2|M84'],
['bigs','Giants of the Paint','The hoop is ten feet up. They are nearly there already.','stops1|m76|dunk2|threeon2|m80|hold2|dunk3|m83|stops3|M86'],
['flas','Flashback','Short shorts, long nights.','mid2|m79|ft2|mid3|m82|two3|zone3|m85|back2|M88'],
['play','Playoff Push','Everything counts twice from here.','ft3|m82|hold2|back2|m85|last2|stops3|m88|back3|M91'],
['lege','Walk with Legends','They have been waiting for somebody like you.','rack3|m86|pts3|last3|m90|steal3|zone4|m93|back4|M96'],
['open','Coast to Coast','Ten cities, one suitcase.','m66|line1|m69|pts1|m72|ft1|m75|last0|m78|M81',1],
['play','The Long Road Back','You start every match on this road as the smaller club.','last1|m74|back1|m78|hold1|m82|back2|m86|last2|M90',1]
].map(([prog,n,w,s,alt],i)=>({i,id:'cp'+i,prog,n,w,alt,stops:s.split('|').map((x,j)=>{const m=/^([mM])(\d+)$/.exec(x);return m?{m:+m[2],boss:m[1]==='M',v:(i*7+j*3+4)%30}:{ch:x}})}));
/* what a stop pays */
const stopPay=(c,j)=>{const s=c.stops[j],base=s.m||TIER_O[CHALK[s.ch].tier];return{coins:nice(baseVal(base)*(s.boss?1.1:s.m?.5:.26)+(s.boss?900:s.m?420:240)),tok:s.boss?40:s.m?12:8,xp:s.boss?150:s.m?70:35,pack:s.boss?(c.i<3?'elite':'champ'):j===4?'reward':null}};
const campMaster=c=>CARDS.filter(x=>x.prog===c.prog).sort((a,b)=>a.ovr-b.ovr)[c.alt?8:10];
