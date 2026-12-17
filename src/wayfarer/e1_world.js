/* ===================== WAYFARER: the world ===================== */
const DAYS_IN_SEASON=30,SEASONS=['Spring','Summer','Autumn','Winter'],YEAR_LEN=120,LAST_YEAR=6;
/* goods: base price (crowns), weight per unit */
const GOODS={
 grain:{n:'Grain',ic:'🌾',p:6,w:2},fish:{n:'Salt fish',ic:'🐟',p:8,w:2},salt:{n:'Salt',ic:'🧂',p:10,w:2},wool:{n:'Wool',ic:'🐑',p:11,w:2},
 timber:{n:'Timber',ic:'🪵',p:9,w:4},iron:{n:'Iron',ic:'⛓️',p:20,w:3},tools:{n:'Tools',ic:'⚒️',p:34,w:2},cloth:{n:'Cloth',ic:'🧵',p:30,w:1},
 wine:{n:'Wine',ic:'🍷',p:26,w:2},herbs:{n:'Herbs',ic:'🌿',p:22,w:1},furs:{n:'Furs',ic:'🦊',p:52,w:1},gems:{n:'Gems',ic:'💎',p:110,w:1},
 spices:{n:'Spices',ic:'🌶️',p:80,w:1},silk:{n:'Silk',ic:'🎐',p:95,w:1},prov:{n:'Provisions',ic:'🍞',p:3,w:1,food:1}};
const GK=Object.keys(GOODS);
/* towns: x,y on a 1000×700 map. pro: goods made here (cheap, plentiful). dem: goods wanted here (dear, scarce). */
const TOWNS={
 saltmere:{n:'Saltmere',x:120,y:380,size:2,port:1,pro:['fish','salt'],dem:['grain','timber','tools'],d:'A grey harbour town of smokehouses and salt pans.',svc:['inn','stable','board']},
 gullhaven:{n:'Gullhaven',x:150,y:150,size:1,port:1,pro:['fish'],dem:['wool','tools','wine'],d:'A fishing village clinging to the northern cliffs.',svc:['inn','board']},
 aldermoor:{n:'Aldermoor',x:440,y:330,size:3,pro:['cloth','tools'],dem:['wine','spices','silk','gems','furs'],d:'The crown city. Every road leads here, and every purse empties here.',svc:['inn','stable','wright','board','guild:merchant','bank','property'],cap:1},
 wheatley:{n:'Wheatley',x:300,y:460,size:1,pro:['grain','prov'],dem:['salt','tools','cloth'],d:'Golden fields as far as you can see, and a mill that never stops.',svc:['inn','stable','board','homestead']},
 shepcombe:{n:'Shepcombe',x:290,y:230,size:1,pro:['wool'],dem:['grain','salt'],d:'A hill town where the sheep outnumber the people fifty to one.',svc:['inn','board']},
 ironvale:{n:'Ironvale',x:520,y:140,size:2,pro:['iron'],dem:['grain','wine','cloth','prov'],d:'Forges glow day and night in the shadow of the Greyspine.',svc:['inn','stable','wright','board']},
 highcrag:{n:'Highcrag',x:700,y:70,size:1,pro:['gems','furs'],dem:['grain','tools','salt','prov'],d:'The last town before the snow. Miners and trappers trade in the square.',svc:['inn','board']},
 elmshade:{n:'Elmshade',x:690,y:270,size:1,pro:['timber','herbs'],dem:['tools','salt','cloth'],d:'A town of woodcutters and herb-wives deep in the Elder Wood.',svc:['inn','stable','board']},
 mossbridge:{n:'Mossbridge',x:580,y:420,size:2,pro:['herbs'],dem:['iron','cloth','gems'],d:'The old bridge town, home of the Lantern College.',svc:['inn','stable','board','guild:college','property']},
 redvine:{n:'Redvine',x:430,y:600,size:1,pro:['wine','grain'],dem:['tools','timber','salt'],d:'Terraced vineyards on the warm southern slopes.',svc:['inn','stable','board','homestead']},
 sunreach:{n:'Sunreach',x:880,y:610,size:2,port:1,pro:['spices','silk'],dem:['furs','iron','wool','timber'],d:'Ships from far shores unload spices and silk on its white quays.',svc:['inn','stable','wright','board','property']},
 blackfen:{n:'Blackfen',x:250,y:600,size:1,pro:[],dem:[],black:1,d:'Stilt houses over black water. Nobody asks where anything came from.',svc:['inn','board','guild:shadow','bank']},
 stonewatch:{n:'Stonewatch',x:870,y:330,size:2,pro:['iron','furs'],dem:['grain','tools','prov','wine'],d:'A border fortress. The Wardens of the Road ride out from here.',svc:['inn','stable','board','guild:warden','property']},
 tamsfield:{n:'Tamsfield',x:680,y:540,size:1,pro:['wool','grain'],dem:['fish','herbs','wine'],d:'A drovers\' market town where the southern roads meet.',svc:['inn','stable','board']}};
const TK=Object.keys(TOWNS);
/* roads: [a,b,days on foot,terrain,danger 0-3, extra bend for drawing] */
const ROADS=[
 ['saltmere','gullhaven',3,'track',1],['saltmere','wheatley',3,'road',0],['saltmere','shepcombe',3,'track',1],['saltmere','blackfen',3,'marsh',2],
 ['gullhaven','shepcombe',2,'track',1],['shepcombe','aldermoor',2,'road',0],['shepcombe','ironvale',3,'hills',1],
 ['wheatley','aldermoor',2,'road',0],['wheatley','redvine',2,'road',0],['wheatley','blackfen',2,'marsh',2],['blackfen','redvine',3,'marsh',2],
 ['aldermoor','ironvale',3,'road',1],['aldermoor','mossbridge',2,'road',0],['aldermoor','elmshade',4,'forest',2],
 ['ironvale','highcrag',3,'pass',3],['ironvale','elmshade',3,'forest',2],['highcrag','stonewatch',4,'pass',3],
 ['elmshade','stonewatch',3,'forest',2],['elmshade','mossbridge',3,'forest',1],['mossbridge','tamsfield',2,'road',1],['mossbridge','redvine',3,'road',1],
 ['tamsfield','sunreach',3,'road',1],['tamsfield','redvine',3,'track',1],['stonewatch','sunreach',4,'hills',2],['mossbridge','stonewatch',4,'road',1]];
const TERR={road:{n:'King\'s road',cart:1,wagon:1},track:{n:'Track',cart:1.2,wagon:1.3},hills:{n:'Hill road',cart:1.3,wagon:1.5},forest:{n:'Forest road',cart:1.25,wagon:1.4},
 marsh:{n:'Causeway',cart:1.5,wagon:1.9},pass:{n:'Mountain pass',cart:1.5,wagon:1.8,winter:1}};
/* how you travel */
const RIDES={foot:{n:'On foot',ic:'🥾',cap:24,spd:1,price:0,up:0,d:'Your own two legs and a pack.'},
 mule:{n:'Pack mule',ic:'🐴',cap:70,spd:1,price:140,up:1,d:'Slow, stubborn and strong. Goes anywhere.'},
 horse:{n:'Riding horse',ic:'🐎',cap:40,spd:1.6,price:280,up:2,d:'Fast on any road and the best way to outrun trouble.'},
 cart:{n:'Horse and cart',ic:'🛞',cap:180,spd:1.25,price:520,up:3,d:'Room for real cargo. Slower on rough ground.',wheels:1},
 wagon:{n:'Ox wagon',ic:'🐂',cap:420,spd:.85,price:1300,up:5,d:'A rolling warehouse. Crawls through marsh and passes, which close to it in winter.',wheels:1,big:1}};
const RK=Object.keys(RIDES);
/* guilds */
const GUILDS={
 merchant:{n:'Merchants\' Guild',town:'aldermoor',ic:'⚖️',col:'#b8862b',d:'The merchants of Aldermoor set the price of everything.',
   ranks:['Outsider','Member','Factor','Burgess','Alderman','Master of the Guild'],perks:['','Buy trading posts in guild towns','Smaller margins: buy and sell 3% better','Guild couriers: see today\'s prices in every town you have visited','Final task: the Grand Charter','']},
 warden:{n:'Wardens of the Road',town:'stonewatch',ic:'🛡️',col:'#3f6f8f',d:'Sworn riders who keep the King\'s roads open.',
   ranks:['Stranger','Friend','Ally','Shield-sworn','Captain','Warden-General'],perks:['','Hire Warden veterans as guards','Bandits think twice: fewer ambushes on your caravan','Guards cost half','Final task: the Red Hand','']},
 college:{n:'Lantern College',town:'mossbridge',ic:'🏮',col:'#6b4f9a',d:'Scholars, healers and mapmakers of Mossbridge.',
   ranks:['Visitor','Reader','Fellow','Lecturer','Master','Chancellor'],perks:['','Road maps: see the danger of every road','Healing draughts: rest heals twice as fast','Old routes: travel 15% faster','Final task: the Lost Atlas','']},
 shadow:{n:'The Shadow Court',town:'blackfen',ic:'🗝️',col:'#3a3a3a',d:'Smugglers and fences who meet where the lantern light ends.',
   ranks:['Mark','Runner','Fence','Shade','Hand','Crownless King'],perks:['','Black market contracts','The road knows your token: half the bandits let you pass','No duty to pay at toll gates','Final task: the Crownless Night','']}};
const RANK_AT=[0,20,55,110,190,300];
const DIFFS={easy:{coin:260,bandit:.6,spread:.04,death:'wake',hp:1.3},normal:{coin:160,bandit:1,spread:.06,death:'wake2',hp:1},hard:{coin:90,bandit:1.4,spread:.085,death:'end',hp:.85}};
/* endings */
const ENDINGS={
 prince:{n:'Merchant Prince',ic:'👑',d:'Your trading houses span the realm and kings borrow from your coffers.'},
 warden:{n:'Warden of the Roads',ic:'🛡️',d:'The Red Hand is broken. Children walk the King\'s roads at night because of you.'},
 atlas:{n:'Cartographer Royal',ic:'🗺️',d:'The Lost Atlas hangs in the College, and your name is written in its margin.'},
 shadow:{n:'The Crownless King',ic:'🗝️',d:'Nothing moves in the Reach without your say. Nobody knows your face.'},
 quiet:{n:'A Quiet Life',ic:'🏡',d:'You hang up your boots on a little farm. The road can carry on without you.'},
 long:{n:'The Long Road',ic:'🧭',d:'Six years on the road. You did not change the world, but you saw all of it.'},
 lost:{n:'Lost on the Road',ic:'🪦',d:'The road took you, as it takes so many. Somebody else will find your cart.'},
 debt:{n:'Debtor\'s Gaol',ic:'⛓️',d:'The moneylenders came for what you owed. Your road ends behind bars.'}};
