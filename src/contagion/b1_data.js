/* Contagion: the diseases, the three trees and the levels, as plain data. Everything here is made up for the game: abstract numbers, no real medicine. No page code.
   What an upgrade can change (fx): inf spread, sev how much people notice, let deaths; air sea land how well it travels; hot cold dry climates; med rich countries' medicine; hide keeps it quiet;
   need makes the cure harder, slow makes research slower, back knocks the cure back once. */
const FXN={inf:'Spread',sev:'Severity',let:'Lethality',air:'By air',sea:'By sea',land:'Over land',hot:'Heat',cold:'Cold',dry:'Dry air',med:'Medicine',hide:'Stealth',need:'Cure difficulty',slow:'Research delay',back:'Cure set back'};
/* id: [tree, name, column, row, price, needs (any one of them; '+' first: all of them), fx, words] */
const UP={
 breath1:['t','Shared Air',1,0,7,[],{inf:3,air:.35},'Travels on a breath. Busy planes become your best friend.'],
 breath2:['t','Lingering Air',1,1,12,['breath1'],{inf:4,air:.6},'Hangs about in a room long after everyone has left it.'],
 water1:['t','Water I',3,0,7,[],{inf:3,sea:.35},'Survives in taps, pools and puddles. Harbours start to matter.'],
 water2:['t','Water II',3,1,12,['water1'],{inf:4,sea:.6},'Thrives in the ballast of every cargo ship.'],
 haul:['t','Long Haul',2,2,20,['+','breath2','water2'],{inf:4,air:.8,sea:.8},'Built for travel. Slips past checks at airports and docks.'],
 touch1:['t','Door Handles',2,3,9,['haul','insect1','bird1'],{inf:4},'Waits on anything people touch.'],
 touch2:['t','Crowded Rooms',2,4,15,['touch1'],{inf:7},'Offices, trains and concerts do the work for you.'],
 insect1:['t','Insects I',0,3,8,['breath1','touch1'],{inf:3,hot:.3},'Hitches a ride on midges. Best where it is hot.'],
 insect2:['t','Insects II',0,4,14,['insect1'],{inf:4,hot:.35,land:.4},'Whole clouds of them, over any fence.'],
 bird1:['t','Birds I',4,3,9,['water1','touch1'],{inf:2,land:.6},'Birds do not stop at borders.'],
 bird2:['t','Birds II',4,4,15,['bird1'],{inf:3,land:1,sea:.25},'Follows the great migrations, even over closed frontiers and narrow seas.'],
 rodent1:['t','Rodents I',1,5,8,['insect1','touch2'],{inf:4,land:.2},'City cellars are full of helpers.'],
 rodent2:['t','Rodents II',1,6,14,['rodent1'],{inf:6,sea:.25},'Every ship has a stowaway or two.'],
 herd1:['t','Livestock I',3,5,8,['bird1','touch2'],{inf:3,dry:.3},'Follows the herds. Good in dry farming country.'],
 herd2:['t','Livestock II',3,6,14,['herd1'],{inf:4,dry:.35,land:.3},'From market to market, village to village.'],
 swarm:['t','Great Swarm',2,6,24,['+','insect2','bird2'],{inf:7,land:1.2,sea:.4},'Wings of every kind. Closed borders hardly slow it.'],

 cough:['s','Cough',1,0,4,[],{inf:3,sev:1},'A small tickle. Spreads well and worries nobody.'],
 sneeze:['s','Sneezing',2,0,5,['cough','rash'],{inf:4,sev:1},'Bless you. And everyone within three metres.'],
 rash:['s','Rash',3,0,4,[],{inf:2,sev:1},'Itchy, blotchy and easy to pass on.'],
 queasy:['s','Queasiness',0,1,4,['cough'],{inf:2,sev:1},'A funny tummy after lunch.'],
 tummy:['s','Upset Stomach',0,2,8,['queasy'],{inf:5,sev:3},'A run on toilet roll. Spreads fast where water is poor.'],
 parch:['s','Dehydration',0,3,14,['tummy'],{inf:2,sev:6,let:2.5},'Nobody can drink enough.'],
 fever:['s','Fever',2,1,9,['sneeze'],{inf:4,sev:4,let:.4},'Hot to the touch. Thermometers sell out.'],
 chest:['s','Bad Chest',1,2,10,['cough','fever'],{inf:5,sev:4,let:.8},'A cough that has settled in.'],
 lungs:['s','Breathlessness',1,3,18,['chest'],{inf:3,sev:8,let:4},'Stairs become mountains. Doctors take notice.'],
 sweat:['s','Night Sweats',3,1,5,['rash'],{inf:3,sev:1},'Damp pillows, damp handshakes.'],
 sores:['s','Sores',3,2,10,['sweat','fever'],{inf:6,sev:5,let:.3},'Hard to hide, easy to catch.'],
 bleed:['s','Bruising',3,3,17,['sores'],{inf:3,sev:7,let:3.5},'The body starts to give up its secrets.'],
 awake:['s','Sleeplessness',4,1,5,['rash'],{sev:2,slow:.1},'Tired scientists make slow progress.'],
 muddle:['s','Muddle',4,2,11,['awake'],{sev:4,slow:.22},'Where did I leave that cure?'],
 daze:['s','Waking Dreams',4,3,18,['muddle'],{inf:2,sev:7,let:1,slow:.35},'Whole laboratories stare out of the window.'],
 weak:['s','Weakness',2,3,9,['fever','chest','sores'],{sev:4,let:1,slow:.08},'Too tired to get up, too tired to fight it.'],
 seize:['s','Tremors',4,4,20,['daze','bleed'],{sev:9,let:5,slow:.15},'Hands that cannot hold a test tube.'],
 organ:['s','Shutdown',1,4,26,['lungs','parch'],{sev:12,let:9},'One system after another goes dark.'],
 crisis:['s','Total Collapse',2,5,34,['+','organ','weak'],{sev:16,let:15,slow:.2},'Nothing works any more. Quick, terrible, impossible to miss.'],

 cold1:['r','Cold I',0,0,7,[],{cold:.35},'Shrugs off a frost.'],
 cold2:['r','Cold II',0,1,13,['cold1'],{cold:.4},'At home on the ice.'],
 heat1:['r','Heat I',2,0,7,[],{hot:.35},'Stands the midday sun.'],
 heat2:['r','Heat II',2,1,13,['heat1'],{hot:.4,dry:.1},'Tropical summers only make it stronger.'],
 dry1:['r','Dry Air I',4,0,7,[],{dry:.35},'Sleeps in the dust until somebody comes along.'],
 dry2:['r','Dry Air II',4,1,13,['dry1'],{dry:.4},'Rides sandstorms for a thousand miles.'],
 shell:['r','Tough Shell',1,2,16,['cold2','heat1','cold1'],{cold:.15,hot:.15,dry:.15,air:.4,sea:.4},'Survives a long trip in the hold.'],
 med1:['r','Medicine I',3,2,10,['heat1','dry1'],{med:.18},'Ordinary pills stop working. Opens up rich countries.'],
 med2:['r','Medicine II',3,3,17,['med1'],{med:.22,need:.06},'The strong stuff does not work either.'],
 med3:['r','Medicine III',3,4,26,['med2'],{med:.25,need:.12},'Hospitals run out of ideas.'],
 guise1:['r','Disguise I',1,3,9,['shell','med1'],{hide:.3},'Looks like a common cold. Takes longer to be found out.'],
 guise2:['r','Disguise II',1,4,16,['guise1'],{hide:.35,need:.08},'Fools the tests as well.'],
 shuffle1:['r','Reshuffle I',2,4,16,['guise1','med2'],{back:9,need:.05},'Swaps its parts about. Researchers go back a few steps.'],
 shuffle2:['r','Reshuffle II',2,5,22,['shuffle1'],{back:13,need:.07},'A new shape every week.'],
 shuffle3:['r','Reshuffle III',2,6,30,['shuffle2'],{back:18,need:.1},'Nobody can keep up with it.'],
 stubborn:['r','Stubborn Core',4,5,24,['med3','shuffle1','med2'],{need:.25},'Something in the middle that no cure can reach.']};
const TREES={t:['Transmission','How it gets about'],s:['Symptoms','What it does to people'],r:['Resistance','What it can stand up to']};

/* what each disease is good and bad at. m: numbers added at the start; x: price multiplier for each tree; back: share of the price you get back; bars: shown out of 5; ab: its own power [name, words, first price, days to recharge] */
const DZ={
 bacteria:{n:'Bacteria',col:'#ff3b46',tag:'The all-rounder',say:'Tough, common and easy to get to know. No real weakness, and its thick wall copes with any climate.',good:'Climate upgrades cost less',bad:'Nothing special until you build it',m:{hot:.12,cold:.12,dry:.12},x:{r:.75},back:.6,bars:[3,3,3],ab:['Harden','For 25 days the climate and medicine hardly touch it.',9,55],un:null},
 virus:{n:'Virus',col:'#3f9dff',tag:'Never sits still',say:'Changes by itself. Free symptoms turn up when you least expect them, which is a gift early on and a headache if you want to stay quiet.',good:'Free symptoms, spreads quickly',bad:'Giving one up pays nothing back',m:{inf:2,med:.05},x:{r:1.15},back:0,mut:.018,bars:[4,2,2],ab:['Mutation Surge','Two free symptoms at once.',10,50],un:['reach','bacteria',.5,'Infect half the world with Bacteria']},
 fungus:{n:'Fungus',col:'#46d868',tag:'Slow, but in for the long run',say:'Its spores are heavy, so it struggles to cross the sea. Burst them and it can turn up anywhere.',good:'Hard to cure, spore bursts',bad:'Weak by air and sea',m:{air:-.4,sea:-.3,need:.3},x:{s:.9},back:.5,bars:[2,4,3],ab:['Spore Burst','Starts it in three new countries, borders or not.',8,28],un:['win','bacteria',1,'Win a game with Bacteria']},
 parasite:{n:'Parasite',col:'#ff9a2e',tag:'The quiet guest',say:'Hides so well that people hardly notice it. You get fewer points, so every one has to count.',good:'Very hard to notice',bad:'Fewer evolution points',m:{hide:.45,hot:.15,need:.32},x:{s:.85},back:.5,pay:.95,bars:[3,5,2],ab:['Go to Ground','Governments stand down and take less notice for 30 days.',9,60],un:['win','virus',1,'Win a game with the Virus']},
 prion:{n:'Prion',col:'#b06bff',tag:'Folds one mind at a time',say:'Painfully slow to spread, and just as slow to understand. Clouds the minds that are looking for a cure.',good:'Research crawls',bad:'Spreads slowly',m:{inf:-1.6,slow:.35,need:.12},x:{t:.9},back:.6,bars:[1,4,4],ab:['Brain Fog','Research stops for 14 days.',11,60],un:['win','fungus',1,'Win a game with the Fungus']},
 rustmite:{n:'Rustmite',col:'#ff6a3d',tag:'Machines too small to see',say:'Somebody built these. That somebody has the plans, so the cure starts at once. Be quick.',good:'Very fast, ignores climate',bad:'The cure starts on day one',m:{inf:3.5,hot:.3,cold:.3,dry:.3,med:.1,need:.75},x:{s:1.1},back:.8,known:1,bars:[5,1,3],ab:['Overdrive','Spreads twice as fast for 12 days.',10,48],un:['win','prion',1,'Win a game with the Prion']},
 oldice:{n:'Old Ice',col:'#5fe0ff',tag:'Woken after ten thousand years',say:'It was asleep in a glacier. Loves the cold, hates the heat, and nobody alive has met it before.',good:'Strong in the cold, unknown to doctors',bad:'Weak in the heat',m:{cold:.6,hot:-.2,dry:-.1,med:.35,need:.12},x:{r:.9},back:.5,bars:[3,3,4],ab:['Cold Snap','A freak winter: every country counts as cold for 25 days.',10,55],un:['wins',null,3,'Win with three different diseases']},
 murmur:{n:'Murmur',col:'#ff5fb0',tag:'A tune you cannot stop humming',say:'It is not alive. It is a sound, and it spreads wherever people listen. Rich, connected places catch it first.',good:'Loves rich countries and travel',bad:'Poor over land, noticed early',m:{med:.45,air:.7,land:-.3,hide:-.2,need:.1},x:{t:1.1},back:.7,bars:[4,2,3],ab:['Broadcast','Jumps along every air route at once.',11,45],un:['wins',null,5,'Win with five different diseases']},
 starspore:{n:'Starspore',col:'#c8ff4a',tag:'It came down in the night',say:'Pieces of something fell in three countries. It obeys no rules that anybody knows.',good:'Starts in three countries',bad:'Everybody saw it land',m:{sev:2,need:1,med:.2,inf:1},x:{t:1.1,s:1.1,r:1.1},back:.6,known:.5,bars:[3,4,4],ab:['Meteor','A big one. Lands in the healthiest country and tears its borders open.',12,50],un:['hard',null,1,'Win any game on Hard']}};
const LV={easy:{n:'Easy',cure:.62,al:.7,pay:1.25,start:12,mul:1,say:'Slow research, generous points'},normal:{n:'Normal',cure:1,al:1,pay:1,start:8,mul:1.5,say:'A fair fight'},hard:{n:'Hard',cure:1.26,al:1.2,pay:.9,start:5,mul:2.2,say:'Quick to notice, quicker to act'}};
const CLIM={h:'Hot',c:'Cold',a:'Dry',t:'Mild'},RICH=['Poor','Developing','Well off','Rich'];
