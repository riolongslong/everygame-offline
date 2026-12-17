/* ===================== BANNER WAR: data ===================== */
const NL=6;
const XW=[90,910];            // wall faces: side 0 on the left, side 1 on the right
const SEGOF=l=>l>>1;          // lanes 0-1, 2-3 and 4-5 share a wall segment and its tower
/* the fifteen unit types. cls: inf, rng, cav, sp (specialist), sie (siege) */
const UT={
 swords:{n:'Swordsman',cls:'inf',cost:30,hp:120,dmg:12,rate:1,range:22,spd:34,arm:.15,train:1.6,role:'line',
   d:'The backbone of any army. Steady against everything, great against nothing.',good:'Archers that get caught, light troops',bad:'Heavy infantry, knights'},
 spear:{n:'Spearman',cls:'inf',cost:35,hp:110,dmg:10,rate:.9,range:34,spd:30,arm:.12,vs:{cav:2.6},brace:1,train:1.8,role:'anticav',
   d:'Long reach, set to receive a charge. Cavalry that rides into spears gets no charge and gets hurt.',good:'Cavalry and knights',bad:'Archers, heavy infantry'},
 shield:{n:'Shield Bearer',cls:'inf',cost:40,hp:175,dmg:6,rate:.8,range:22,spd:26,arm:.22,block:.75,cover:.45,train:2.2,role:'wall',
   d:'A wall of oak and iron. Shrugs off arrows and shelters the troops behind him.',good:'Archers and crossbows',bad:'Heavy infantry, catapults, berserkers'},
 heavy:{n:'Heavy Infantry',cls:'inf',cost:85,hp:380,dmg:22,rate:.7,range:24,spd:22,arm:.4,heavy:1,cleave:2,train:5,role:'tank',
   d:'Plate armour and a two-handed weapon. Slow, expensive and very hard to kill.',good:'Swordsmen, archers, spearmen',bad:'Crossbows, catapults, ballistae'},
 archer:{n:'Archer',cls:'rng',cost:40,hp:62,dmg:12,rate:1,range:240,spd:32,arm:0,shot:'arrow',train:2,role:'ranged',
   d:'Cheap arrows from behind the line. Deadly against unarmoured troops, helpless if caught.',good:'Berserkers, swordsmen, cavalry at range',bad:'Shields, heavy armour, cavalry up close'},
 xbow:{n:'Crossbowman',cls:'rng',cost:55,hp:76,dmg:27,rate:.5,range:210,spd:30,arm:.1,shot:'bolt',ap:.8,vs:{big:1.4},train:3,role:'ap',
   d:'Slow to reload, but a bolt goes straight through plate.',good:'Heavy infantry and knights',bad:'Cavalry, assassins, swarms'},
 longbow:{n:'Longbowman',cls:'rng',cost:60,hp:66,dmg:16,rate:.85,range:330,spd:32,arm:0,shot:'arrow',train:3.5,role:'snipe',
   d:'Outranges every other archer and can pick off siege crews from afar.',good:'Siege engines, other archers',bad:'Cavalry and assassins'},
 knight:{n:'Knight',cls:'cav',cost:130,hp:450,dmg:32,rate:.75,range:26,spd:44,arm:.4,heavy:1,charge:2,cleave:2,train:7,role:'tank',
   d:'Armoured horse and rider. A charge that breaks lines.',good:'Swordsmen, archers, siege',bad:'Spearmen and crossbows'},
 cav:{n:'Light Cavalry',cls:'cav',cost:70,hp:165,dmg:16,rate:.9,range:26,spd:74,arm:.1,charge:2.2,vs:{rng:1.8,sie:2},train:3.5,role:'raider',
   d:'Fast riders who sweep round the line to cut down archers and siege crews.',good:'Archers, crossbows, siege',bad:'Spearmen, shields'},
 assassin:{n:'Assassin',cls:'sp',cost:65,hp:88,dmg:30,rate:1.1,range:20,spd:62,arm:0,stealth:1,dodge:.3,vs:{rng:1.7,sie:2.2},train:4,role:'raider',
   d:'Unseen until he strikes. Slips past the front line to kill archers and engines.',good:'Archers, catapults, ballistae',bad:'Anything that fights back'},
 berserker:{n:'Berserker',cls:'inf',cost:60,hp:170,dmg:18,rate:1.1,range:24,spd:46,arm:0,rage:1.6,cleave:2,train:3,role:'shock',
   d:'No armour, no fear. Hits harder the more he bleeds and cleaves two at a time.',good:'Shields, swordsmen, crowds',bad:'Archers and crossbows'},
 catapult:{n:'Catapult',cls:'sie',cost:120,hp:150,dmg:40,rate:.24,range:380,minr:90,spd:14,arm:.1,shot:'stone',splash:60,wall:3,train:9,role:'siege',
   d:'Hurls stones over the battle. Crushes groups and walls, but can\'t hit anything close.',good:'Walls, crowds, heavy infantry',bad:'Cavalry, assassins'},
 ballista:{n:'Ballista',cls:'sie',cost:95,hp:130,dmg:52,rate:.32,range:330,spd:16,arm:.1,shot:'spear',pierce:3,wall:1.4,vs:{cav:1.8,big:1.8},train:7,role:'siege',
   d:'A giant crossbow. Each bolt can skewer three men in a row.',good:'Knights, heavy infantry, other siege',bad:'Cavalry, assassins'},
 ram:{n:'Battering Ram',cls:'sie',cost:100,hp:470,dmg:95,rate:.4,range:14,spd:19,arm:.4,roof:.25,wallOnly:1,wall:1,train:8,role:'breach',
   d:'A roofed log on wheels. Ignores the fighting and goes for the gate.',good:'Walls',bad:'Infantry hacking at it'},
 tower:{n:'Siege Tower',cls:'sie',cost:150,hp:640,dmg:0,rate:0,range:12,spd:14,arm:.3,roof:.3,wallOnly:1,docks:1,train:10,role:'breach',
   d:'Rolls up to the wall and drops a bridge. Four soldiers storm the battlements and silence that tower.',good:'Walls and towers',bad:'Infantry and catapults'}};
for(const k in UT)UT[k].id=k;
/* factions: each fields its own roster with its own names, looks and strengths */
const FAC={
 iron:{n:'The Iron Kingdom',short:'Iron Kingdom',col:'#2f6fd1',col2:'#e9edf3',dark:'#18396b',race:'human',terr:'meadow',
   blurb:'River kingdoms of stone keeps and steel. Disciplined, armoured and patient.',style:'Defensive. The toughest walls and infantry in the realm, and crossbows to stop anything heavy.',
   trait:{arm:.12,hp:.05,wall:1.35,tower:1.35},power:{id:'wall',n:'Shield Wall',d:'Every soldier in one lane takes half damage for 8 seconds.',cd:42},
   roster:[['swords','Footman'],['spear','Pikeman'],['archer','Bowman'],['shield','Shieldguard'],['xbow','Arbalester'],['cav','Lancer'],['heavy','Man-at-Arms'],['ram','Battering Ram'],['ballista','Ballista'],['knight','Knight'],['catapult','Trebuchet'],['tower','Siege Tower']]},
 clans:{n:'The Northern Clans',short:'Northern Clans',col:'#c23b2e',col2:'#f2ead8',dark:'#6e1f18',race:'norse',terr:'tundra',
   blurb:'Fjord-born raiders of the frozen north. They win before the other side has finished forming up.',style:'Aggressive. Fast, hard-hitting melee and berserkers, light on armour and archery.',
   trait:{spd:.1,dmg:.08,arm:-.04,cost:-.1},power:{id:'horn',n:'Warhorn',d:'Every soldier on the field moves and strikes 30% faster for 7 seconds.',cd:45},
   roster:[['swords','Raider'],['spear','Spear Thane'],['archer','Hunter'],['berserker','Berserker'],['shield','Shield Maiden'],['cav','Horse Raider'],['heavy','Huscarl'],['ram','Ram'],['assassin','Wolfskin'],['catapult','Rock Thrower'],['knight','Jarl\'s Rider'],['tower','Siege Tower']]},
 elves:{n:'The Elven Dominion',short:'Elven Dominion',col:'#2f9a6a',col2:'#e8c75a',dark:'#185038',race:'elf',terr:'forest',
   blurb:'Wardens of the old forest. Few in number, deadly at range and never where you expect them.',style:'Ranged. The best archers, longbows and assassins, but fragile up close.',
   trait:{rng:.25,range:.15,hp:0,dodge:.08},power:{id:'roots',n:'Entangle',d:'Roots hold every enemy in one lane for 4 seconds.',cd:40},
   roster:[['swords','Blade Dancer'],['archer','Archer'],['spear','Glaive Warden'],['longbow','Longbow'],['shield','Grove Guard'],['cav','Stag Rider'],['assassin','Shadowblade'],['heavy','Treant'],['ballista','Bolt Thrower'],['xbow','Repeater'],['knight','Silver Knight']]},
 legion:{n:'The Black Legion',short:'Black Legion',col:'#7d5bc4',col2:'#9fe8c8',dark:'#2a1d46',race:'dead',terr:'blight',
   blurb:'An army that does not sleep, led by knights who long ago stopped being men.',style:'Elite and siege. Expensive, tough troops, the best siege train, and the dead keep getting up.',
   trait:{hp:.06,dmg:.04,cost:.1,revive:.2,siege:.2},power:{id:'raise',n:'Raise the Dead',d:'Four skeletons claw out of the ground at the front of a lane.',cd:44},
   roster:[['swords','Skeleton'],['archer','Bone Archer'],['spear','Bone Spear'],['shield','Grave Guard'],['xbow','Dread Crossbow'],['heavy','Death Guard'],['cav','Nightmare Rider'],['catapult','Plague Catapult'],['assassin','Wraith'],['knight','Death Knight'],['ballista','Ballista'],['ram','Bone Ram'],['tower','Siege Tower']]},
 horde:{n:'The Ironjaw Horde',short:'Ironjaw Horde',col:'#6f9a2a',col2:'#c8402a',dark:'#33480f',race:'orc',terr:'badlands',ai:1,
   blurb:'Clans of the red badlands who settle every argument with an axe.',style:'Brutal. Tough, cheap melee and rock-throwing siege, little archery.',
   trait:{hp:.06,dmg:.04,rng:-.1},power:{id:'lust',n:'Bloodlust',d:'Orcs in one lane heal a third of their wounds and attack 60% faster for 6 seconds.',cd:40},
   roster:[['swords','Grunt'],['berserker','Berserker'],['archer','Spear Thrower'],['spear','Boar Spear'],['shield','Shield Brute'],['heavy','Ironhide'],['cav','Wolf Rider'],['catapult','Rock Hurler'],['ram','War Ram'],['knight','Warboss Rider']]}};
const PLAYABLE=['iron','clans','elves','legion'];
/* abilities you can bring into battle (choose two; three with the War Council) */
const ABIL={
 volley:{n:'Arrow Volley',ic:'🏹',cost:60,cd:24,d:'A storm of arrows over one lane: heavy damage to every enemy not under a shield.'},
 rally:{n:'Rally',ic:'🚩',cost:50,cd:28,d:'Soldiers in one lane fight 30% harder and march 25% faster for 8 seconds.'},
 reinforce:{n:'Reinforcements',ic:'⚔️',cost:0,cd:45,d:'Three swordsmen march out of your gate into one lane. Free.'},
 repair:{n:'Masons',ic:'🧱',cost:80,cd:40,d:'Repair every wall segment by a quarter, and rebuild one that has fallen.'},
 fire:{n:'Fire Pots',ic:'🔥',cost:70,cd:30,d:'Flaming pitch on the front of one lane. Burns everything standing in it.'},
 scouts:{n:'Scouts',ic:'🦅',cost:20,cd:20,d:'Reveal every assassin on the field and see what the enemy is training next.'}};
/* the tech tree: buy with gold between battles; some tiers are a choice of one */
const TECH=[
 {b:'Infantry',ic:'⚔️',nodes:[{id:'blades',n:'Tempered Blades',d:'Infantry deal 10% more damage per level.',lv:3,c:[120,260,480]},{id:'mail',n:'Mail Coats',d:'Infantry have 10% more health per level.',lv:3,c:[120,260,480]},
   {id:'inf_x',pick:[{id:'drill',n:'Shield Drill',d:'Hold stance is far stronger: troops holding a lane take 35% less damage instead of 20%.'},{id:'march',n:'Forced March',d:'Infantry march 15% faster and charge stance adds 20% damage instead of 10%.'}],c:[400]}]},
 {b:'Archery',ic:'🏹',nodes:[{id:'bodkin',n:'Bodkin Points',d:'Ranged troops deal 12% more damage per level.',lv:3,c:[140,300,520]},{id:'fletch',n:'Fletchers',d:'Ranged troops shoot 8% further per level.',lv:2,c:[180,380]},
   {id:'rng_x',pick:[{id:'twin',n:'Volley Fire',d:'Archers loose two arrows at once.'},{id:'marks',n:'Marksmen',d:'Crossbows pierce all armour and longbows strike for 50% more against siege.'}],c:[450]}]},
 {b:'Cavalry',ic:'🐎',nodes:[{id:'horses',n:'Destriers',d:'Cavalry have 12% more health and 6% more speed per level.',lv:3,c:[140,300,520]},{id:'lances',n:'Couched Lances',d:'Cavalry charges hit 25% harder per level.',lv:2,c:[200,420]},
   {id:'cav_x',pick:[{id:'barding',n:'Barding',d:'Horses wear armour: cavalry take a third less damage from spears and arrows.'},{id:'outriders',n:'Outriders',d:'Cavalry train in half the time and cost 15% less.'}],c:[450]}]},
 {b:'Siege',ic:'🪨',nodes:[{id:'engineers',n:'Engineers',d:'Siege engines deal 15% more damage per level.',lv:3,c:[160,340,560]},{id:'workshop',n:'Siege Workshop',d:'Siege engines train 20% faster per level.',lv:2,c:[200,420]},
   {id:'sie_x',pick:[{id:'greek',n:'Greek Fire',d:'Catapult stones burst into flames that burn for 4 seconds.'},{id:'ironram',n:'Iron Rams',d:'Rams and siege towers have 40% more health and rams hit 30% harder.'}],c:[500]}]},
 {b:'Fortress',ic:'🏰',nodes:[{id:'stone',n:'Stone Walls',d:'Walls and keep have 15% more health per level.',lv:3,c:[150,320,540]},{id:'towers',n:'Tower Archers',d:'Wall towers shoot 15% harder per level.',lv:3,c:[150,320,540]},
   {id:'for_x',pick:[{id:'oil',n:'Boiling Oil',d:'Every few seconds, oil pours from each standing wall onto anyone at the gate.'},{id:'battlements',n:'Battlements',d:'Archers line the walls: each tower looses three arrows instead of one.'}],c:[480]}]},
 {b:'Command',ic:'👑',nodes:[{id:'treasury',n:'Treasury',d:'Gold flows 10% faster in battle per level.',lv:3,c:[160,340,560]},{id:'quarter',n:'Quartermasters',d:'Start each battle with 40 more gold per level.',lv:2,c:[150,320]},
   {id:'cmd_x',pick:[{id:'council',n:'War Council',d:'Bring three abilities into battle instead of two.'},{id:'drillmasters',n:'Drillmasters',d:'Every unit trains 25% faster.'}],c:[520]}]}];
const TECHLIST=TECH.flatMap(b=>b.nodes);
/* battlefield layouts: one terrain per lane, top to bottom */
const LAYOUTS={
 open:['field','field','road','road','field','field'],
 river:['field','road','river','river','field','field'],
 forest:['forest','field','road','road','forest','forest'],
 bog:['mud','field','road','mud','field','mud'],
 hills:['hill','field','road','road','field','hill'],
 pass:['river','field','road','road','field','river'],
 mixed:['forest','road','field','mud','hill','field']};
const TERRN={field:'Open field',road:'Road',forest:'Forest',mud:'Mud',river:'River',hill:'Hill'};
const TERRD={road:'Troops march 15% faster.',forest:'Horses slow to a walk and arrows lose a third of their bite. Assassins love it.',mud:'Everyone wades at 70% speed.',river:'Impassable. Nobody fights here.',hill:'Ranged troops on a hill shoot 15% further.'};
const DIFFS={easy:{inc:.8,think:1.6,smart:.5,lv:-1,hp:.85},normal:{inc:.9,think:1.1,smart:.72,lv:0,hp:.92},hard:{inc:1.12,think:.75,smart:.95,lv:1,hp:1.1}};
/* named commanders for boss battles */
const BOSS={iron:{n:'Lord Marshal Corvin',type:'knight',hp:2600,dmg:60},clans:{n:'Jarl Hrafna the Red',type:'berserker',hp:2200,dmg:70},elves:{n:'Archon Sylvaine',type:'longbow',hp:1500,dmg:55},
  legion:{n:'The Pale King',type:'knight',hp:3000,dmg:65},horde:{n:'Gorrak Ironjaw',type:'heavy',hp:3200,dmg:75}};
