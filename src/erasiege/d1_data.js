/* ===================== ERA SIEGE: data ===================== */
const WORLD=1200,BASE_X=[70,1130],LANES=1;
const ERAS=[
 {n:'Stone Age',k:'stone',xp:0,base:1000,trickle:3,sky:['#8ec4e8','#f4e2b8'],ground:['#8a9a4a','#6a7a3a'],hills:['#9ab070','#7a9458'],far:'#a8b8a0',
  units:[{id:'club',n:'Club Warrior',kind:'melee',cost:15,hp:55,dmg:11,rate:1,range:14,spd:30,build:0.66,w:'club'},
   {id:'sling',n:'Slinger',kind:'ranged',cost:25,hp:40,dmg:9,rate:1.3,range:130,spd:28,build:0.84,w:'sling',proj:'stone'},
   {id:'mammoth',n:'Mammoth Rider',kind:'heavy',cost:110,hp:300,dmg:32,rate:1.5,range:24,spd:22,build:2.4,mount:'mammoth'}],
  turrets:[{id:'rock',n:'Rock Sling',cost:100,dmg:5,rate:.9,range:225,proj:'stone'},{id:'spike',n:'Spike Thrower',cost:220,dmg:13,rate:1.7,range:248,proj:'spear'},{id:'boulder',n:'Boulder Catapult',cost:450,dmg:28,rate:2.8,range:270,proj:'boulder',splash:34}],
  special:{n:'Meteor Shower',cd:45,hits:14,dmg:45,r:34,proj:'meteor'}},
 {n:'Bronze Age',k:'bronze',xp:1200,base:1500,trickle:6,sky:['#7ab4e0','#f2dcb0'],ground:['#b8a060','#9a8448'],hills:['#c0a870','#a08a58'],far:'#c8b890',
  units:[{id:'hoplite',n:'Hoplite',kind:'melee',cost:35,hp:130,dmg:24,rate:1,range:16,spd:30,build:0.78,w:'spear',shield:'round',helm:'great'},
   {id:'archer',n:'Archer',kind:'ranged',cost:55,hp:90,dmg:20,rate:1.3,range:160,spd:28,build:0.96,w:'bow',proj:'arrow'},
   {id:'chariot',n:'War Chariot',kind:'heavy',cost:250,hp:680,dmg:70,rate:1.5,range:28,spd:30,build:2.7,mount:'chariot'}],
  turrets:[{id:'bowtower',n:'Bow Tower',cost:230,dmg:12,rate:.8,range:240,proj:'arrow'},{id:'ballista',n:'Ballista',cost:480,dmg:30,rate:1.6,range:262,proj:'bolt'},{id:'firepot',n:'Fire Pot Thrower',cost:950,dmg:60,rate:2.6,range:278,proj:'firepot',splash:38}],
  special:{n:'Arrow Storm',cd:45,hits:24,dmg:70,r:26,proj:'arrowrain'}},
 {n:'Age of Castles',k:'castle',xp:4500,base:2200,trickle:12,sky:['#6aa4d8','#e8e0c8'],ground:['#6a8a4a','#4e6a38'],hills:['#7a9a5a','#5a7a44'],far:'#8a9aa8',
  units:[{id:'sword',n:'Swordsman',kind:'melee',cost:80,hp:300,dmg:55,rate:1,range:16,spd:30,build:0.9,w:'sword',shield:'kite',helm:'nasal'},
   {id:'xbow',n:'Crossbowman',kind:'ranged',cost:125,hp:210,dmg:48,rate:1.5,range:180,spd:27,build:1.08,w:'xbow',proj:'bolt'},
   {id:'knight',n:'Knight',kind:'heavy',cost:560,hp:1550,dmg:160,rate:1.4,range:30,spd:34,build:3.0,mount:'horse'}],
  turrets:[{id:'xnest',n:'Crossbow Nest',cost:520,dmg:28,rate:.8,range:255,proj:'bolt'},{id:'trebuchet',n:'Trebuchet',cost:1100,dmg:72,rate:2.2,range:285,proj:'boulder',splash:40},{id:'oil',n:'Fire Cauldron',cost:2100,dmg:126,rate:2.4,range:225,proj:'firepot',splash:52}],
  special:{n:'Fire from the Sky',cd:45,hits:20,dmg:160,r:36,proj:'fireball'}},
 {n:'Age of Powder',k:'powder',xp:13000,base:3200,trickle:24,sky:['#88a8c8','#e0d4c0'],ground:['#8a8a5a','#6a6a44'],hills:['#94946a','#787854'],far:'#a8a8a0',
  units:[{id:'grenadier',n:'Grenadier',kind:'melee',cost:180,hp:680,dmg:125,rate:1,range:18,spd:31,build:0.96,w:'bayonet',helm:'tricorn'},
   {id:'rifle',n:'Rifleman',kind:'ranged',cost:280,hp:470,dmg:110,rate:1.6,range:200,spd:28,build:1.2,w:'musket',proj:'bullet',helm:'tricorn'},
   {id:'cannon',n:'Field Cannon',kind:'heavy',cost:1250,hp:3400,dmg:360,rate:2,range:170,spd:20,build:3.6,mount:'cannon',proj:'cannonball',splash:30}],
  turrets:[{id:'musketpost',n:'Musket Post',cost:1150,dmg:63,rate:.8,range:270,proj:'bullet'},{id:'gun',n:'Fort Cannon',cost:2500,dmg:168,rate:2,range:300,proj:'cannonball',splash:42},{id:'mortar',n:'Mortar',cost:4800,dmg:312,rate:3,range:330,proj:'shell',splash:60}],
  special:{n:'Artillery Barrage',cd:45,hits:18,dmg:420,r:44,proj:'shell'}},
 {n:'Age of Steel',k:'steel',xp:40000,base:4600,trickle:48,sky:['#7a98b8','#d8dce0'],ground:['#7a7a6a','#5a5a4e'],hills:['#8a8e80','#6a6e62'],far:'#9aa0a8',
  units:[{id:'trooper',n:'Shock Trooper',kind:'melee',cost:400,hp:1500,dmg:280,rate:.9,range:40,spd:34,build:1.02,w:'smg',proj:'tracer',helm:'helmet'},
   {id:'rocket',n:'Rocket Trooper',kind:'ranged',cost:620,hp:1050,dmg:300,rate:2,range:230,spd:28,build:1.32,w:'tube',proj:'rocket',splash:22,helm:'helmet'},
   {id:'tank',n:'Battle Tank',kind:'heavy',cost:2800,hp:7600,dmg:780,rate:1.8,range:190,spd:24,build:4.2,mount:'tank',proj:'tankshell',splash:34}],
  turrets:[{id:'mg',n:'Machine Gun Nest',cost:2600,dmg:30,rate:.18,range:285,proj:'tracer'},{id:'at',n:'Anti-Tank Gun',cost:5600,dmg:384,rate:1.8,range:315,proj:'tankshell',splash:30},{id:'rockets',n:'Rocket Battery',cost:10500,dmg:312,rate:1.6,range:345,proj:'rocket',splash:50}],
  special:{n:'Air Strike',cd:50,hits:22,dmg:950,r:48,proj:'bomb'}}];
const SLOT_COST=[0,600,2400],SLOTS_Y=[.55,.78,.98];// fraction of base height where a turret sits
const DIFF={easy:{ai:.72,smart:.5,start:1,scale:.006,gold:1.15},normal:{ai:1,smart:.75,start:1,scale:.01,gold:1},hard:{ai:1.25,smart:1,start:1.2,scale:.016,gold:.9}};
const QMAX=5,START_GOLD=175,KILL_GOLD=.7,KILL_XP=2.2;
const ACH=[['first','First blood','Win your first battle',20],['bronze','Bronze and bold','Reach the Bronze Age',20],['castle','Stone walls','Reach the Age of Castles',30],['powder','Smoke and thunder','Reach the Age of Powder',40],['steel','Age of Steel','Reach the Age of Steel',60],
 ['special','From above','Use a special attack',15],['turret3','Bristling','Fill all three turret slots',30],['flawless','Untouched','Win without your base losing health',80],['hard','Siegebreaker','Win on Hard',120],['fast','Lightning war','Win in under 12 minutes',80],['army','Horde','Have 15 of your units on the field',40],['comeback','Back from the brink','Win with your base under 15% health',80]];
