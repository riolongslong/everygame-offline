/* ===================== INK LEGION: data ===================== */
const WORLD=1600,STATUE_X=[90,1510],SIDEC=[{c:'#2f6fd0',d:'#1d4a8f',l:'#9cc2ff'},{c:'#c8322a',d:'#8a1d16',l:'#ffa89c'}];
const TYPES={
 miner:{n:'Miner',cost:100,pop:1,build:2.6,hp:60,dmg:4,rate:1.1,range:14,spd:34,h:28,desc:'Digs gold and carries it home.'},
 sword:{n:'Swordsman',cost:125,pop:1,build:3,hp:95,dmg:14,rate:.85,range:16,spd:42,h:30,desc:'Fast and cheap. Fights up close.'},
 archer:{n:'Archer',cost:220,pop:1,build:3.6,hp:70,dmg:13,rate:1.35,range:230,spd:34,h:30,proj:'arrow',desc:'Shoots from behind the line.'},
 spear:{n:'Spearman',cost:340,pop:2,build:4.6,hp:320,dmg:20,rate:1.25,range:24,spd:28,h:32,block:.35,desc:'Shield and spear. Holds the front.'},
 mage:{n:'Mage',cost:650,pop:3,build:6.5,hp:110,dmg:42,rate:2.6,range:190,spd:30,h:34,proj:'orb',splash:42,desc:'Blasts groups with ink fire.'},
 giant:{n:'Giant',cost:1100,pop:4,build:9,hp:1350,dmg:72,rate:2.2,range:34,spd:22,h:72,splash:30,desc:'Slow, huge and terrifying.'}};
const ORDER=['miner','sword','archer','spear','mage','giant'];
const POWER={miner:0,sword:1,archer:1.4,spear:2.6,mage:4.2,giant:7.5};
const DEPOSITS=[{x:230,g:1800},{x:350,g:1800},{x:740,g:2600},{x:860,g:2600},{x:1250,g:1800},{x:1370,g:1800}];
const STATUE_HP=2000,START_GOLD=500,POP_CAP=40,CARRY=18,MINE_T=2.8;
/* upgrades bought with stars between missions */
const UPGRADES=[
 {id:'mine',n:'Bigger sacks',d:'Miners carry 25% more gold per trip.',max:3,cost:[1,2,2]},
 {id:'statue',n:'Stone heart',d:'Your statue has 25% more health.',max:3,cost:[1,1,2]},
 {id:'tower',n:'Statue archers',d:'Archers on your statue shoot anything that comes close.',max:3,cost:[2,2,3]},
 {id:'sword',n:'Sharper swords',d:'Swordsmen deal and take 15% better.',max:3,cost:[1,2,2]},
 {id:'archer',n:'Longbows',d:'Archers shoot further and hit harder.',max:3,cost:[1,2,2]},
 {id:'spear',n:'Bronze shields',d:'Spearmen block more of every blow.',max:3,cost:[1,2,2]},
 {id:'mage',n:'Deeper ink',d:'Mage blasts are wider and stronger.',max:2,cost:[2,3]},
 {id:'giant',n:'Giant\'s diet',d:'Giants have 20% more health.',max:2,cost:[2,3]},
 {id:'pop',n:'Barracks',d:'Room for five more in your army.',max:3,cost:[1,2,2]},
 {id:'gold',n:'War chest',d:'Start each battle with 150 more gold.',max:2,cost:[1,2]}];
/* the campaign: each mission sets the enemy, the rules and what you can train */
const MISSIONS=[
 {n:'The Ink Is Dry',st:'A rival tribe has crossed the river. Train swordsmen, mine gold, and knock down their statue.',unlock:['miner','sword'],ai:{units:['miner','sword'],gold:300,miners:3,mult:.7,attackAt:150,mix:{sword:1}}},
 {n:'Arrows at Dawn',st:'They have learned to shoot. So have you. Archers stay back and pick off the front line.',unlock:['miner','sword','archer'],ai:{units:['miner','sword','archer'],gold:500,miners:4,mult:.8,attackAt:130,mix:{sword:2,archer:1}}},
 {n:'Hold the Ford',st:'Survive four minutes. Waves will come. Defend your statue.',unlock:['miner','sword','archer'],waves:[[35,{sword:3}],[85,{sword:3,archer:2}],[140,{sword:5,archer:2}],[195,{sword:6,archer:3}]],survive:240,ai:{units:[],gold:0,miners:0,mult:1}},
 {n:'Shields Up',st:'Spearmen join your ranks. Their shields soak up blows while your archers shoot.',unlock:['miner','sword','archer','spear'],ai:{units:['miner','sword','archer','spear'],gold:600,miners:5,mult:.95,attackAt:120,mix:{sword:2,archer:2,spear:1}}},
 {n:'The Middle Mines',st:'The rich mines in the middle are the prize. Whoever holds them wins.',unlock:['miner','sword','archer','spear'],ai:{units:['miner','sword','archer','spear'],gold:800,miners:7,mult:1,attackAt:150,mix:{sword:2,archer:2,spear:1},grabMid:1}},
 {n:'Rush',st:'The enemy is already marching. You start with almost nothing. Survive the rush, then strike back.',unlock:['miner','sword','archer','spear'],start:{gold:400},ai:{units:['miner','sword','archer','spear'],gold:150,miners:4,mult:.85,attackAt:25,mix:{sword:3,archer:1},start:{sword:3}}},
 {n:'Ink Fire',st:'Mages can wipe out a crowd with one blast. Keep your army spread out, and get some of your own.',unlock:['miner','sword','archer','spear','mage'],ai:{units:['miner','sword','archer','spear','mage'],gold:800,miners:6,mult:1.05,attackAt:140,mix:{sword:2,archer:2,spear:1,mage:1}}},
 {n:'Siege of Stone',st:'Their statue is guarded by archers. Bring spearmen to soak the arrows.',unlock:['miner','sword','archer','spear','mage'],ai:{units:['miner','sword','archer','spear','mage'],gold:900,miners:7,mult:1.1,attackAt:200,mix:{archer:3,spear:2,mage:1},tower:2}},
 {n:'Night March',st:'Survive five minutes against the night raids.',unlock:['miner','sword','archer','spear','mage'],night:1,waves:[[30,{sword:4}],[80,{sword:4,archer:3}],[135,{spear:2,archer:3}],[195,{sword:6,spear:2,mage:1}],[250,{sword:7,archer:4,mage:1}]],survive:300,ai:{units:[],gold:0,miners:0,mult:1}},
 {n:'The Giant Wakes',st:'Giants walk the land. One club swing can scatter a regiment. Now you can raise one too.',unlock:['miner','sword','archer','spear','mage','giant'],ai:{units:['miner','sword','archer','spear','mage','giant'],gold:1100,miners:8,mult:1.15,attackAt:170,mix:{sword:2,archer:2,spear:2,mage:1,giant:1}}},
 {n:'Two Fronts',st:'They are rich and they are many. Mine hard, defend well, and strike when they over-reach.',unlock:['miner','sword','archer','spear','mage','giant'],ai:{units:['miner','sword','archer','spear','mage','giant'],gold:1500,miners:9,mult:1.22,attackAt:150,mix:{sword:3,archer:3,spear:2,mage:1,giant:1},start:{spear:2,archer:2}}},
 {n:'The Ink King',st:'The last statue. The Ink King\'s army is the finest in the land. Win, and the land is yours.',unlock:['miner','sword','archer','spear','mage','giant'],ai:{units:['miner','sword','archer','spear','mage','giant'],gold:2000,miners:10,mult:1.25,attackAt:160,mix:{sword:2,archer:3,spear:2,mage:2,giant:2},tower:3,statue:1.5,start:{giant:1,spear:2}}}];
const SKIRMISH={easy:{mult:.75,miners:5,attackAt:220,mix:{sword:2,archer:2,spear:1,mage:1,giant:1}},normal:{mult:1,miners:7,attackAt:170,mix:{sword:2,archer:2,spear:2,mage:1,giant:1}},hard:{mult:1.25,miners:9,attackAt:140,mix:{sword:2,archer:3,spear:2,mage:2,giant:1},tower:2}};
const ACH=[['first','First statue','Win your first battle',20],['m3','The ford held','Survive the waves at the ford',30],['m6','Rush stopped','Survive the rush and win',40],['m10','Giant killer','Beat The Giant Wakes',50],['king','King of Ink','Defeat the Ink King',150],
 ['stars','Perfectionist','Earn 3 stars on any mission',30],['allstars','Inked in gold','Earn 30 stars',120],['lead','Hands on','Lead a unit into battle yourself',15],['leadkill','Personal touch','Defeat 10 enemies while leading a unit',40],['giant','Big friend','Train a Giant',20],['miners','Gold rush','Have 12 miners at once',30],['hard','No mercy','Win a skirmish on Hard',100]];
