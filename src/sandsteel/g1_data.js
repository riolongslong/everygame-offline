/* ===================== SAND & STEEL: data ===================== */
const STATS=[['str','Strength','Harder hits'],['atk','Attack','Hit more often, more criticals'],['def','Defence','Dodge and block more'],['vit','Vitality','More health'],['end','Endurance','More stamina, faster recovery'],['agi','Agility','Move further, dodge more'],['cha','Charisma','Taunts land, crowds love you, shops give discounts']];
const SK=STATS.map(s=>s[0]);
const TIERS=[{n:'Rusty',m:'#8a6a52',c:'#6b5a4a',p:1},{n:'Bronze',m:'#c08a4a',c:'#8a5a2a',p:2.4},{n:'Iron',m:'#8e959e',c:'#5a5f66',p:5},{n:'Steel',m:'#c4ccd6',c:'#7a8794',p:10},{n:'Gilded',m:'#e0b850',c:'#a8822a',p:20},{n:'Champion\'s',m:'#e8eef4',c:'#b8452e',p:38}];
/* weapons: base damage at tier 0, accuracy, reach (×14 units), strength needed per tier, how it moves */
const WEAP={
 sword:{n:'Gladius',d:[6,10],acc:0,reach:1,req:1,anim:'swing',note:'Balanced in every way.'},
 axe:{n:'Axe',d:[8,14],acc:-.06,reach:.95,req:2,anim:'chop',note:'Big, slow, hungry for blood.'},
 spear:{n:'Spear',d:[6,11],acc:.03,reach:1.55,req:1,anim:'thrust',note:'Strikes from further away.'},
 mace:{n:'Mace',d:[7,12],acc:-.03,reach:.9,req:2,anim:'chop',stun:.13,note:'Can stun, costing them a turn.'},
 dagger:{n:'Twin daggers',d:[4,7],acc:.1,reach:.75,req:0,anim:'stab',quick:1,note:'Quick strikes cost almost nothing.'}};
const SHIELDS={none:{n:'No shield',block:0,st:0,price:0,kind:null},buckler:{n:'Buckler',block:.12,st:0,price:40,kind:'round',s:.75},round:{n:'Round shield',block:.2,st:1,price:120,kind:'round',s:1.05},
 scutum:{n:'Scutum',block:.3,st:2,price:320,kind:'tower',s:1.15}};
const ARMOUR={helm:{n:'Helmet',a:2,looks:['hair','kettle','nasal','great','horned','great']},chest:{n:'Cuirass',a:4},arms:{n:'Bracers',a:1},legs:{n:'Greaves',a:2}};
const AK=Object.keys(ARMOUR);
const POTIONS={heal:{n:'Healing draught',ic:'🧪',price:45,d:'Restores 40% of your health.'},stam:{n:'Stamina tonic',ic:'⚗️',price:30,d:'Restores 60 stamina.'}};
const itemPrice=(kind,tier)=>Math.round((kind==='weapon'?70:kind==='helm'?45:kind==='chest'?80:kind==='arms'?30:45)*TIERS[tier].p);
const wDmg=(w,t)=>[Math.round(WEAP[w].d[0]*(1+t*.55)),Math.round(WEAP[w].d[1]*(1+t*.55))];
const wReq=(w,t)=>t?WEAP[w].req*t*2+t*2:0;
const aVal=(slot,t)=>Math.round(ARMOUR[slot].a*(t+1)*.9);
/* the arenas: tournaments of four bouts and a champion */
const ARENAS=[
 {id:'pit',n:'The Dust Pit',lv:1,fee:0,prize:160,bouts:4,pal:'pit',d:'A ring of rotten fence posts behind the tannery. Everybody starts here.',boss:{n:'Brutus the Ox',style:'brute',sig:'charge',lv:3,w:'mace',t:0,s:'none',look:{skin:'#c98e66',helm:'hair',hair:'#2a1a10',beard:'#2a1a10'},bias:{str:3,vit:3}}},
 {id:'harbour',n:'The Harbour Ring',lv:4,fee:60,prize:380,bouts:4,pal:'harbour',d:'Sailors bet their wages on the fights by the docks.',boss:{n:'Nerissa the Tide',style:'skirm',sig:'sweep',lv:7,w:'spear',t:1,s:'buckler',look:{skin:'#8a5a3a',helm:'hair',hair:'#101010'},bias:{agi:3,atk:2}}},
 {id:'bronze',n:'The Bronze Colosseum',lv:8,fee:150,prize:900,bouts:4,pal:'bronze',d:'Proper stands, proper crowds and proper killers.',boss:{n:'Kharos the Burnt',style:'brute',sig:'rage',lv:11,w:'axe',t:2,s:'round',look:{skin:'#e0a880',helm:'horned'},bias:{str:3,end:2}}},
 {id:'imperial',n:'The Imperial Games',lv:12,fee:350,prize:1800,bouts:4,pal:'imperial',d:'Purple banners and senators who want blood with their wine.',boss:{n:'Severa the Untouched',style:'turtle',sig:'wall',lv:15,w:'sword',t:3,s:'scutum',look:{skin:'#eebf98',helm:'great',plume:'#6a2a8a'},bias:{def:3,atk:2}}},
 {id:'crown',n:'The Champion\'s Crown',lv:16,fee:700,prize:3600,bouts:4,pal:'crown',d:'Only the best twenty gladiators alive may enter.',boss:{n:'Lucan Ironhand',style:'duellist',sig:'iron',lv:19,w:'mace',t:4,s:'round',look:{skin:'#c98e66',helm:'great',plume:'#c0182c'},bias:{str:3,vit:2}}},
 {id:'emperor',n:'The Emperor\'s Arena',lv:20,fee:1200,prize:8000,bouts:4,pal:'emperor',d:'Fight before the Emperor himself. Win, and you are free.',boss:{n:'The Undefeated',style:'duellist',sig:'stand',lv:24,w:'sword',t:5,s:'scutum',look:{skin:'#8a5a3a',helm:'great',plume:'#e0b850',cape:'#6a1a10'},bias:{atk:2,def:2,str:2}}}];
const NAMES=['Marcus','Varro','Decimus','Tullia','Cassia','Brennus','Otho','Livia','Spurius','Hadrix','Corvina','Taurus','Vesta','Atticus','Flamma','Priscus','Zaria','Odran','Mela','Rufus','Sabina','Galen','Kestra','Draco','Iola','Brutha','Magnus','Petra'];
const EPITHETS=['the Bold','the Butcher','Quickfoot','the Wolf','Ironskin','the Fox','the Bear','the Viper','Two-Blades','the Stone','the Lucky','the Hammer','Redhand','the Unbowed','the Grinning'];
const SKINS=['#f2cfae','#eebf98','#d9a27a','#b57a52','#8a5a3a','#5e3c26'],HAIRS=['#1a1210','#4a3220','#8a5a2a','#c98a3a','#e0c070','#9a9a9a'],HSTYLES=['hair','mohawk','long','bald'];
const TAUNTS=['Is that all you have?','My grandmother hits harder!','The crowd is falling asleep!','Come on then!','You fight like a farmer!','I have seen better from a goat.'];
