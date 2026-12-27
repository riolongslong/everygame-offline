/* Everything Pool's shop sells and how each thing is drawn. Looks only: nothing here changes how a ball rolls.
   A look is one item from each part: cue, cloth, rail (the table), ball, white, trail, pot, floor. PV holds what the shop is trying on.
   c: price in chips. q: 0 common, 1 rare, 2 epic, 3 legendary. need: earned, not bought. */
const PARTS={cue:['Cues'],cloth:['Cloths'],rail:['Tables'],ball:['Balls'],white:['Whites'],trail:['Trails'],pot:['Pots'],floor:['Floors']};
const RARE=['Common','Rare','Epic','Legendary'],RCOL=['#c9bfae','#6fc3ff','#d08bff','#ffcf4a'];
/* s: shaft, light to dark. b: butt. i: inlay colour. r: rings. f: forearm pattern, e: butt pattern, p: shaft pattern, w: grip, g: glow */
const CUES={
 ash:{n:'House cue',c:0,q:0,d:'A bit bent. Aren\'t we all.',s:['#f0d8a8','#d8b47a','#9a7240'],b:'#1a0e06',i:'#d8b47a',r:'#c8a23a',f:'points'},
 maple:{n:'Maple',c:250,q:0,d:'Pale, straight and quietly smug.',s:['#fbeed2','#ecd2a0','#b48d58'],b:'#7a4a24',i:'#f4e2bc',r:'#e9e3d5',f:'points',w:'#3a2414'},
 plank:{n:'Bit of fence',c:300,q:0,d:'There is a gap in next door\'s garden.',s:['#c9b08a','#a88c62','#6e5636'],b:'#6e5636',i:'#3e2e1a',r:'#8a8f98',f:'grain',e:'grain',p:'grain'},
 rose:{n:'Rosewood',c:500,q:0,d:'Smells faintly of Sunday best.',s:['#f0d0a0','#d5a870','#92683a'],b:'#5c1620',i:'#e8b44c',r:'#e8b44c',f:'points',e:'rings',w:'#2a0a10'},
 bamboo:{n:'Bamboo',c:650,q:0,d:'Grown, not made. Pandas keep asking about it.',s:['#eef0b0','#c9d070','#7f8c34'],b:'#8a9a3a',i:'#5e6c20',r:'#5e6c20',f:'nodes',e:'nodes',p:'nodes'},
 navy:{n:'Midnight',c:800,q:1,d:'Dark blue with a silver ring.',s:['#cfd6e4','#98a5bf','#5a657e'],b:'#0e1a3c',i:'#8fb4ff',r:'#dfe6f2',f:'diamonds',e:'stars',w:'#070d20'},
 pearl:{n:'Mother of pearl',c:1000,q:1,d:'Handle with clean hands, please.',s:['#fdf6ff','#e6d9ee','#a898b8'],b:'#3a3048',i:'#f4e8ff',r:'#fff',f:'diamonds',e:'diamonds',w:'#241c30'},
 candy:{n:'Seaside rock',c:1200,q:1,d:'The word goes all the way through.',s:['#fff4f6','#ffd9e0','#d89aa6'],b:'#f04a78',i:'#fff',r:'#fff',p:'spiral',pc:'#f04a78',f:'spiral',e:'spiral'},
 check:{n:'Two-tone',c:1300,q:1,d:'Goes with your trainers.',s:['#fff','#dcdcdc','#8f8f8f'],b:'#141414',i:'#fff',r:'#e2453c',f:'check',e:'check',w:'#141414'},
 camo:{n:'Hide and seek',c:1400,q:1,d:'Put it down for one second and it is gone.',s:['#c8c09a','#9a9468','#5c5838'],b:'#4a5230',i:'#8a8a54',r:'#2c3018',f:'camo',e:'camo',p:'camo',w:'#22260f'},
 snake:{n:'Snakeskin',c:1600,q:1,d:'Not a real one. He just shed it.',s:['#e6ecc0','#b7c47c','#6d7c3a'],b:'#3c5a22',i:'#a8d060',r:'#e8d27a',f:'scales',e:'scales',w:'#1c2c10'},
 fire:{n:'Hot stuff',c:1800,q:2,d:'Leaves scorch marks on the chalk.',s:['#ffd27a','#ff8a2a','#a83408'],b:'#2a0a04',i:'#ff5a1c',r:'#ffcf4a',p:'spiral',pc:'#ff4a14',f:'flames',e:'flames',g:'#ff6a1a'},
 love:{n:'Sweetheart',c:1800,q:1,d:'For people who whisper to the ball.',s:['#ffe9f0','#ffc2d4','#c97a94'],b:'#8a1440',i:'#ff7aa8',r:'#ffd6e4',f:'hearts',e:'hearts',w:'#4a0820'},
 marble:{n:'Marble column',c:2200,q:2,d:'Fell off a temple. Officer.',s:['#ffffff','#e4e4ea','#9a9aa8'],b:'#d8d8e0',i:'#8a8a9c',r:'#d8b24a',f:'veins',e:'veins',p:'veins'},
 bolt:{n:'Thunderstick',c:2400,q:2,d:'Do not use in the bath.',s:['#fff7b0','#ffe04a','#b08a08'],b:'#141a34',i:'#ffe04a',r:'#7ad0ff',f:'bolts',e:'bolts',w:'#0a0e20',g:'#7ad0ff'},
 neon:{n:'Neon',c:2600,q:2,d:'Hums a little when nobody is talking.',s:['#c8fff4','#3affd0','#0c9a80'],b:'#12081e',i:'#ff3ad0',r:'#ff3ad0',f:'rings',e:'circuit',g:'#3affd0'},
 sea:{n:'Deep sea',c:2800,q:2,d:'Hold it to your ear.',s:['#d8fbff','#7fd8e8','#2a7f9a'],b:'#06304a',i:'#5cf0e0',r:'#f0e2b0',f:'waves',e:'waves',w:'#031c2e',g:'#2ac0d0'},
 pixel:{n:'8-bit',c:3000,q:2,d:'Insert coin to continue potting.',s:['#d8ffb0','#8ae040','#3a8010'],b:'#201040',i:'#ff5fa2',r:'#ffe04a',f:'pixels',e:'pixels',p:'pixels',pc:'#4aa018'},
 space:{n:'Starfall',c:3800,q:3,d:'Has its own small moon.',s:['#e8dcff','#a98aff','#4a2a9a'],b:'#0a0624',i:'#ffffff',r:'#8adfff',f:'galaxy',e:'galaxy',w:'#04020e',g:'#a98aff'},
 dragon:{n:'Dragon spine',c:4500,q:3,d:'It was asleep when they took it.',s:['#ffe0a0','#e08a30','#7a2c08'],b:'#5a0a10',i:'#ff9a3a',r:'#ffd860',f:'scales',e:'flames',p:'scales',w:'#2a0406',g:'#ff3a1a'},
 gold:{n:'The Golden Arm',c:5000,q:3,d:'Far too heavy. Worth it.',s:['#fff2b8','#f0c040','#9a6c10'],b:'#3b2503',i:'#fff2b8',r:'#fff',f:'diamonds',e:'points',g:'#ffd860'},
 rain:{n:'Every colour',c:6500,q:3,d:'They could not decide. Good.',s:['#fff','#f4f4f4','#a0a0b0'],b:'#1a1a24',i:'#fff',r:'#fff',f:'rainbow',e:'rainbow',p:'rainbow',g:'#ffffff'},
 champ:{n:'Champion\'s cue',c:0,q:3,d:'Only the winner gets one.',s:['#eaf4ff','#a8c4e0','#5a7898'],b:'#0c2a5a',i:'#ffd860',r:'#ffd860',f:'stars',e:'points',w:'#061428',g:'#ffd860',need:'cup'},
 show:{n:'The Showman',c:0,q:3,d:'Applause not included.',s:['#ffe6e6','#f0a0a0','#a04848'],b:'#7a0c1c',i:'#ffe04a',r:'#ffe04a',f:'check',e:'stars',p:'spiral',pc:'#c81c34',w:'#3a040c',need:'tricks'}};
/* a, b: colour in the light and at the edges. p: pattern, k: its colour */
const CLOTHS={
 green:{n:'Pub green',c:0,q:0,d:'The one you grew up with.',a:'#1f6b45',b:'#185638'},
 blue:{n:'Match blue',c:300,q:0,d:'As seen on television.',a:'#1d6a9a',b:'#14506f'},
 wine:{n:'Burgundy',c:450,q:0,d:'Hides a spill.',a:'#7a2236',b:'#5a1626'},
 plum:{n:'Plum',c:600,q:0,d:'Rich, and knows it.',a:'#57307a',b:'#40225c'},
 slate:{n:'Slate',c:800,q:0,d:'Moody. Goes with everything.',a:'#46505e',b:'#333b47'},
 sand:{n:'Desert',c:1100,q:0,d:'Never get sand in the pockets.',a:'#a8834e',b:'#866638',p:'dunes',k:'#6e5028'},
 suit:{n:'Pinstripe',c:1200,q:1,d:'Your table has a meeting at four.',a:'#2c3a5c',b:'#1e2942',p:'pins',k:'#c8d4f0'},
 pink:{n:'Flamingo',c:1500,q:1,d:'You will not lose this table.',a:'#c2487c',b:'#98325e',p:'feather',k:'#ffb0d0'},
 tartan:{n:'Highland',c:1600,q:1,d:'Och aye the cue ball.',a:'#8a2430',b:'#641822',p:'tartan',k:'#12301e'},
 check:{n:'Picnic',c:1600,q:1,d:'Watch out for ants.',a:'#a83a3a',b:'#842a2a',p:'gingham',k:'#ffffff'},
 pitch:{n:'Sunday league',c:1900,q:1,d:'Jumpers for pockets.',a:'#3a8a34',b:'#2c6e28',p:'pitch',k:'#e8ffe0'},
 leopard:{n:'Big cat',c:2200,q:2,d:'Purrs when you pot one.',a:'#b98a48',b:'#946a32',p:'leopard',k:'#3a2410'},
 pond:{n:'Koi pond',c:2600,q:2,d:'Please do not feed the balls.',a:'#1c7c8a',b:'#125a68',p:'pond',k:'#d8fbff'},
 grid:{n:'Synthwave',c:3000,q:2,d:'It is always 1985 down here.',a:'#341a5c',b:'#1e0c3c',p:'grid',k:'#ff4ad0'},
 royal:{n:'Palace',c:3400,q:2,d:'Wipe your feet. Then wipe them again.',a:'#2a2f86',b:'#1c2060',p:'crowns',k:'#d8b24a'},
 galaxy:{n:'Milky way',c:4500,q:3,d:'Mind the gap between the stars.',a:'#2a1c5a',b:'#0c0824',p:'galaxy',k:'#ffffff'},
 cup:{n:'Final night',c:0,q:3,d:'The very cloth the cup was won on.',a:'#14406a',b:'#0c2a48',p:'crest',k:'#ffd860',need:'cup'}};
/* w: frame, dark, middle, light. m: what it is made of. t: trim. i, h: the markers' colour and shape. k: pocket collars */
const RAILS={
 mahog:{n:'Mahogany',c:0,q:0,d:'Polished by forty years of elbows.',w:['#3a1c0c','#5a2a12','#6a3418'],m:'wood',t:'#e8b44c',i:'#f2ead8',h:'dia',k:['#6a452a','#2a1a10']},
 oak:{n:'Oak',c:600,q:0,d:'Solid, honest and hard to carry upstairs.',w:['#8a6030','#a8783e','#bc8e50'],m:'wood',t:'#fff0c8',i:'#3a2410',h:'dot',k:['#4a3018','#1e1208']},
 ebony:{n:'Ebony',c:900,q:0,d:'So dark you can see your mistakes in it.',w:['#0c0a0c','#1c181c','#2c262c'],m:'wood',t:'#c8ccd8',i:'#e8ecf4',h:'dia',k:['#4a4a54','#101014']},
 white:{n:'Beach house',c:1200,q:1,d:'Painted white, sanded, painted again.',w:['#b8c4c8','#dce4e6','#f2f6f6'],m:'plank',t:'#5aa0b0',i:'#3a7a8a',h:'dot',k:['#7a9aa0','#2a4248']},
 steel:{n:'Brushed steel',c:1700,q:1,d:'From the kitchen of someone important.',w:['#6a727c','#98a2ae','#c2ccd6'],m:'metal',t:'#ffffff',i:'#20262e',h:'dot',k:['#4a525c','#14181e']},
 brick:{n:'Back alley',c:2000,q:1,d:'Bring your own torch.',w:['#5a241a','#8a3a2a','#a04c38'],m:'brick',t:'#d8c8b0',i:'#f0e4c8',h:'sq',k:['#3a3a3e','#101012']},
 marble:{n:'White marble',c:2800,q:2,d:'Cold on the hands, warm on the eye.',w:['#c8c8d2','#e6e6ec','#fafafc'],m:'marble',t:'#d8b24a',i:'#b8902c',h:'dia',k:['#d8b24a','#3a2c08']},
 retro:{n:'Jukebox',c:3000,q:2,d:'Press B7. Trust us.',w:['#8a1420','#c0283a','#e85a5a'],m:'chrome',t:'#fff4d0',i:'#ffe04a',h:'star',k:['#d8dce4','#3a3e48']},
 neon:{n:'After dark',c:3600,q:2,d:'Best with the lights off.',w:['#0a0616','#160c2a','#201040'],m:'neon',t:'#ff3ad0',i:'#3affd0',h:'dot',k:['#3affd0','#0a0616']},
 ice:{n:'Ice palace',c:4200,q:3,d:'Play faster, it is melting.',w:['#7ac0e0','#b0e0f4','#e8f8ff'],m:'ice',t:'#ffffff',i:'#2a7aa8',h:'star',k:['#c8f0ff','#1a4a6a']},
 gold:{n:'Solid gold',c:8000,q:3,d:'The floor has been reinforced.',w:['#a87814','#e0b030','#ffe890'],m:'metal',t:'#fff8d8',i:'#c81c34',h:'dia',k:['#fff0a8','#5a3c04']},
 hard:{n:'The Hustler\'s table',c:0,q:3,d:'You only sit here if you have earned it.',w:['#081c14','#0e3022','#164a34'],m:'wood',t:'#ffd860',i:'#ffd860',h:'star',k:['#ffd860','#1e1404'],need:'hard'}};
/* a, b: the two colours, k: the black. w: what to call them. m: finish */
const BALLS={
 pub:{n:'Reds and yellows',c:0,q:0,d:'Exactly what you expect.',a:'#d6332f',b:'#f2c419',k:'#151515',w:['reds','yellows'],m:'gloss'},
 sky:{n:'Blues and oranges',c:400,q:0,d:'Same game, fresher shirt.',a:'#2a78d8',b:'#ff8a1e',k:'#151515',w:['blues','oranges'],m:'gloss'},
 sweet:{n:'Boiled sweets',c:900,q:0,d:'Please stop licking them.',a:'#e83a6a',b:'#6ad83a',k:'#2a1430',w:['pinks','limes'],m:'candy'},
 pearl:{n:'Pearls',c:1200,q:1,d:'Found by a very lucky diver.',a:'#b8487c',b:'#f0e4b4',k:'#2a2630',w:['pinks','creams'],m:'pearl'},
 wood:{n:'Turned wood',c:1300,q:1,d:'Made by a man called Keith.',a:'#8a3a20',b:'#e0b878',k:'#241408',w:['darks','lights'],m:'wood'},
 metal:{n:'Ball bearings',c:1800,q:1,d:'Off a very big bicycle.',a:'#b85a3a',b:'#c8ccd4',k:'#20242a',w:['coppers','silvers'],m:'metal'},
 marble:{n:'Playground marbles',c:2200,q:2,d:'Won fair and square at break time.',a:'#3a5ad8',b:'#3ab86a',k:'#14141c',w:['blues','greens'],m:'swirl'},
 glit:{n:'Glitter',c:2600,q:2,d:'You will be finding it for years.',a:'#e0308a',b:'#40c8e8',k:'#1a1024',w:['pinks','blues'],m:'glitter'},
 neon:{n:'Glow sticks',c:3200,q:2,d:'Snap, shake, pot.',a:'#ff2a8a',b:'#b8ff2a',k:'#2a0a4a',w:['pinks','limes'],m:'neon'},
 planet:{n:'Planets',c:4800,q:3,d:'Reds are Mars. Yellows are Saturn. No rings, sorry.',a:'#b8301c',b:'#f0dc98',k:'#0a0a14',w:['Mars','Saturns'],m:'planet'}};
/* m: marks that roll round with it. [x, y, z, size, colour] */
const SIX=[[0,0,1],[1,0,0],[0,1,0],[0,0,-1],[-1,0,0],[0,-1,0]],TEN=[[0,0,1],[.89,0,.45],[.28,.85,.45],[-.72,.53,.45],[-.72,-.53,.45],[.28,-.85,.45],[0,0,-1],[-.89,0,-.45],[-.28,-.85,-.45],[.72,-.53,-.45],[.72,.53,-.45],[-.28,.85,-.45]];
const WHITES={
 dots:{n:'Red spots',c:0,q:0,d:'So you can see your spin working.',a:'#f7f3ea',m:SIX.map(v=>[...v,.17,'#c8323a'])},
 plain:{n:'One blue spot',c:150,q:0,d:'Quietly professional.',a:'#f7f3ea',m:[[0,0,1,.2,'#2a5ad0'],[0,0,-1,.2,'#2a5ad0']]},
 foot:{n:'Football',c:900,q:1,d:'He has only gone and nutmegged the black.',a:'#fbfbfb',m:TEN.map(v=>[...v,.27,'#17171c'])},
 smile:{n:'Smiler',c:1100,q:1,d:'Happy to be hit. Worrying, really.',a:'#fff3d6',m:[[-.62,.12,.78,.13,'#ffb0a0'],[.62,.12,.78,.13,'#ffb0a0'],[-.32,-.22,.92,.13,'#2a1a08'],[.32,-.22,.92,.13,'#2a1a08'],[-.42,.3,.86,.08,'#2a1a08'],[-.26,.43,.86,.08,'#2a1a08'],[-.09,.49,.87,.08,'#2a1a08'],[.09,.49,.87,.08,'#2a1a08'],[.26,.43,.86,.08,'#2a1a08'],[.42,.3,.86,.08,'#2a1a08']]},
 eye:{n:'The eyeball',c:1500,q:1,d:'It is watching where it goes. For once.',a:'#fbf6f2',m:[[0,0,1,.5,'#3a8a5a'],[0,0,1,.36,'#58b87c'],[0,0,1,.24,'#0a0a0a'],[.12,-.12,.98,.08,'#fff'],[.7,.5,-.5,.05,'#d85a5a'],[-.6,.6,-.5,.05,'#d85a5a'],[.5,-.7,-.5,.05,'#d85a5a']]},
 moon:{n:'The moon',c:1800,q:2,d:'One small tap for man.',a:'#d8d8dc',m:[[.2,.3,.93,.24,'#b2b2ba'],[-.5,-.2,.84,.17,'#bcbcc4'],[.4,-.6,.69,.12,'#b2b2ba'],[-.2,.7,-.68,.26,'#b2b2ba'],[.8,.1,-.59,.18,'#bcbcc4'],[-.8,.3,-.52,.14,'#b2b2ba'],[0,-.4,-.91,.22,'#bcbcc4']]},
 water:{n:'Watermelon',c:1800,q:2,d:'Summer, but round.',a:'#3a9a48',m:TEN.map((v,i)=>[...v,.16,i%2?'#1e6a2c':'#7ad080'])},
 dice:{n:'Lucky dice',c:2000,q:2,d:'Whatever you roll, it is a one.',a:'#fbfaf4',m:[[0,0,1,.2,'#c81c34'],[.8,.35,.48,.13,'#22222a'],[.8,-.35,-.48,.13,'#22222a'],[-.8,.4,.45,.13,'#22222a'],[-1,0,0,.13,'#22222a'],[-.8,-.4,-.45,.13,'#22222a'],[0,1,0,.15,'#22222a'],[.4,-.85,.35,.13,'#22222a'],[-.4,-.85,-.35,.13,'#22222a'],[0,0,-1,.17,'#22222a']]},
 earth:{n:'Small world',c:3400,q:3,d:'You are on it. Do not look too closely.',a:'#2a7ad8',m:[[.1,-.3,.95,.36,'#4aa84a'],[.3,.25,.92,.26,'#4aa84a'],[-.75,.1,.65,.3,'#5ab850'],[-.6,.55,-.58,.32,'#4aa84a'],[.7,-.3,-.65,.38,'#c8b45a'],[.2,.5,-.84,.24,'#4aa84a'],[0,-1,0,.3,'#fff'],[0,1,0,.3,'#fff']]},
 gold:{n:'The golden white',c:0,q:3,d:'Yes, we know. Five in a row, call it what you like.',a:'#fff6d8',m:SIX.map(v=>[...v,.24,'#e0a818']),need:'streak'}};
/* sparks: k colours, h shape, n how many, l how long they last, z size, g pull downwards, v speed, o grows, a adds light */
const TRAILS={
 none:{n:'No trail',c:0,q:0,d:'Just the ball, thank you.'},
 chalk:{n:'Chalk dust',c:350,q:0,d:'Somebody overdid it.',k:['#9ac4ff','#d8e8ff'],h:'dot',u:1,l:.7,z:.5,v:2,o:1.6},
 smoke:{n:'Smoke',c:700,q:0,d:'Hot shot. Literally.',k:['#d8d8d8','#a8a8a8'],h:'dot',u:1.2,l:.9,z:.8,v:2.5,o:2.2},
 bubble:{n:'Bubbles',c:1000,q:1,d:'Blub.',k:['#c8f4ff','#ffffff','#a8e0ff'],h:'ring',u:.8,l:1.1,z:.6,v:4,o:1.3},
 spark:{n:'Sparks',c:1400,q:1,d:'Someone left the grinder on.',k:['#fff2b0','#ffb02a','#ff6a1a'],h:'dot',u:2.4,l:.45,z:.3,v:14,a:1},
 love:{n:'Hearts',c:1500,q:1,d:'It has a crush on the pocket.',k:['#ff5a8a','#ff9ab8'],h:'heart',u:.8,l:1,z:.75,v:3},
 comet:{n:'Comet',c:2400,q:2,d:'Comes round every seventy-six shots.',k:['#ffffff','#8ad0ff','#4a7aff'],h:'dot',u:3,l:.6,z:.95,v:1.5,o:.2,a:1},
 music:{n:'Humming',c:1700,q:1,d:'It is stuck in its head too.',k:['#ffe04a','#ff7ad0','#7affd0'],h:'note',u:.6,l:1.1,z:1,v:5},
 fire:{n:'Fireball',c:3000,q:2,d:'Do not pot near curtains.',k:['#fff0a0','#ff9a1a','#ff3a0a'],h:'dot',u:3.4,l:.5,z:1.05,v:4,o:.3,a:1},
 rain:{n:'Rainbow',c:4200,q:3,d:'No gold at the end. We checked.',k:'rainbow',h:'dot',u:3.4,l:1,z:.8,v:0,o:.7},
 ghost:{n:'Ghosts',c:4600,q:3,d:'All the shots you have missed, following you.',k:['#e8f4ff'],h:'ghost',u:.5,l:1.3,z:1.5,v:2}};
const POTS={
 none:{n:'Plain pot',c:0,q:0,d:'Plop.'},
 puff:{n:'Puff of dust',c:300,q:0,d:'When did anyone last clean in there?',k:['#d8c8a8','#b8a888'],h:'dot',u:16,l:.6,z:.6,v:12,o:2},
 confetti:{n:'Party popper',c:800,q:0,d:'You will be hoovering tomorrow.',k:['#ff5a8a','#ffe04a','#5ae0a0','#5ab0ff'],h:'sq',u:34,l:1.1,z:.5,v:26,g:22},
 splash:{n:'Splash',c:1000,q:1,d:'Someone filled the pockets again.',k:['#b8f0ff','#5ac8ff','#ffffff'],h:'dot',u:30,l:.7,z:.5,v:24,g:40,w:'#b8f0ff'},
 coins:{n:'Jackpot',c:1500,q:1,d:'Not real money. Sorry.',k:['#ffe890','#f0b830'],h:'coin',u:20,l:1,z:.8,v:26,g:34},
 stars:{n:'Seeing stars',c:1700,q:1,d:'It hit its head on the way down.',k:['#fff2a0','#ffffff','#ffd040'],h:'star',u:20,l:.9,z:.9,v:22,w:'#fff2a0'},
 music:{n:'Ta-da!',c:1800,q:1,d:'A tiny orchestra lives in there.',k:['#ff7ad0','#7affd0','#ffe04a'],h:'note',u:14,l:1.1,z:1.1,v:18},
 boom:{n:'Boom',c:2600,q:2,d:'The pocket is fine. The pocket is always fine.',k:['#fff0a0','#ff9a1a','#ff3a0a','#5a5a5a'],h:'dot',u:46,l:.7,z:1.2,v:32,o:1.4,a:1,w:'#ffb04a'},
 ice:{n:'Cold snap',c:2800,q:2,d:'Deep freeze, straight down.',k:['#ffffff','#b0e8ff','#7ac8f0'],h:'star',u:30,l:1.1,z:.7,v:18,w:'#d8f8ff'},
 firework:{n:'Fireworks',c:4000,q:3,d:'Keep pets indoors.',k:'rainbow',h:'dot',u:70,l:1.1,z:.5,v:38,g:10,a:1,w:'#ffffff'},
 hole:{n:'Black hole',c:5200,q:3,d:'Nothing escapes. Not even the yellow.',k:['#c8a0ff','#7a4aff','#ffffff'],h:'dot',u:54,l:.9,z:.5,v:-26,a:1,w:'#a07aff'}};
/* what is under the table: a, b colours and p how it is laid */
const FLOORS={
 back:{n:'The back room',c:0,q:0,d:'Sticky in places. Home.',p:'boards',k:['#1c120b','#19100a','#1f140c'],e:'#000'},
 parq:{n:'Ballroom',c:500,q:0,d:'Somebody waltzed here once.',p:'herring',k:['#6a4422','#5a381a','#7a5230'],e:'#2a1608'},
 diner:{n:'Diner',c:900,q:0,d:'Two sugars, please.',p:'tiles',k:['#c8c4b8','#1e1e22'],e:'#000'},
 carpet:{n:'Arcade carpet',c:1300,q:1,d:'You can hear this floor.',p:'arcade',k:['#140c30','#ff3ad0','#3affd0','#ffe04a'],e:'#04020c'},
 rug:{n:'Persian rug',c:1700,q:1,d:'Really ties the room together.',p:'rug',k:['#6a1420','#1c2a54','#d8b060'],e:'#1a0408'},
 grass:{n:'In the garden',c:1800,q:1,d:'Hope it does not rain.',p:'grass',k:['#3c7a2c','#4a8c36','#f8f8f0','#ffd84a'],e:'#143010'},
 beach:{n:'Beach',c:2200,q:2,d:'Six pockets, all full of sand.',p:'sand',k:['#dcc084','#c8a868','#f4e8d0','#e88a6a'],e:'#6a4c20'},
 snow:{n:'Fresh snow',c:2400,q:2,d:'Those are not our footprints.',p:'snow',k:['#dfe9f4','#c4d4e8','#ffffff'],e:'#4a6488'},
 lava:{n:'The floor is lava',c:3600,q:2,d:'You heard. Feet up.',p:'lava',k:['#1c0c08','#ff7a1a','#ffd04a'],e:'#080200'},
 space:{n:'Orbit',c:5000,q:3,d:'In space, no one can hear you miss.',p:'space',k:['#05040f','#ffffff','#5a3aa8','#1a6a9a'],e:'#000'}};
const CAT={cue:CUES,cloth:CLOTHS,rail:RAILS,ball:BALLS,white:WHITES,trail:TRAILS,pot:POTS,floor:FLOORS},FREE={cue:'ash',cloth:'green',rail:'mahog',ball:'pub',white:'dots',trail:'none',pot:'none',floor:'back'};
/* a whole look at once, a quarter off whatever you haven't got */
const SETS={
 gent:{n:'The Gentleman',d:'Shoes polished, sleeves rolled once.',l:{cue:'navy',cloth:'suit',rail:'ebony',ball:'pearl',white:'plain',trail:'chalk',pot:'puff',floor:'parq'}},
 pier:{n:'Seaside',d:'Chips, waves and a stiff breeze.',l:{cue:'candy',cloth:'pond',rail:'white',ball:'sweet',white:'foot',trail:'bubble',pot:'splash',floor:'beach'}},
 night:{n:'After hours',d:'The good arcade, just after closing.',l:{cue:'neon',cloth:'grid',rail:'neon',ball:'neon',white:'eye',trail:'spark',pot:'music',floor:'carpet'}},
 diner:{n:'Rock and roll',d:'A milkshake with two straws.',l:{cue:'check',cloth:'check',rail:'retro',ball:'sky',white:'dice',trail:'music',pot:'stars',floor:'diner'}},
 wild:{n:'Into the wild',d:'Everything here is looking at you.',l:{cue:'snake',cloth:'leopard',rail:'oak',ball:'wood',white:'water',trail:'smoke',pot:'confetti',floor:'grass'}},
 winter:{n:'Deep winter',d:'Gloves recommended.',l:{cue:'marble',cloth:'slate',rail:'ice',ball:'metal',white:'moon',trail:'comet',pot:'ice',floor:'snow'}},
 volcano:{n:'Volcano',d:'Mind the edge. And the middle.',l:{cue:'dragon',cloth:'wine',rail:'brick',ball:'marble',white:'smile',trail:'fire',pot:'boom',floor:'lava'}},
 cosmos:{n:'Outer space',d:'The biggest room in the shop.',l:{cue:'space',cloth:'galaxy',rail:'steel',ball:'planet',white:'earth',trail:'rain',pot:'hole',floor:'space'}},
 king:{n:'Money no object',d:'We will need to call the bank.',l:{cue:'gold',cloth:'royal',rail:'gold',ball:'glit',white:'plain',trail:'comet',pot:'coins',floor:'rug'}}};
let PV=null;
const lookOf=p=>{const L=CAT[p],id=PV&&PV[p]||BAG[p];return L[id]||L[FREE[p]]};

/* ---------- drawing them ---------- */
const mixH=(h,f)=>`rgb(${[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(h.length===4?h[(i+1)/2]+h[(i+1)/2]:h.substr(i,2),16)*f))))})`,seedy=n=>()=>(n=n*16807%2147483647)/2147483647,hue=t=>`hsl(${Math.round(t*360)%360} 95% 62%)`;
const starAt=(g,x,y,r,n=5,k=.45)=>{g.beginPath();for(let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n,q=i%2?r*k:r;g[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath()},heartAt=(g,x,y,r)=>{g.beginPath();g.moveTo(x,y+r);g.bezierCurveTo(x-r*1.6,y-r*.1,x-r*.8,y-r*1.2,x,y-r*.35);g.bezierCurveTo(x+r*.8,y-r*1.2,x+r*1.6,y-r*.1,x,y+r);g.closePath()};
/* a pattern along a cue, from x0 back to x1, h half as thick */
const CUEP={
 points(g,x0,x1,h,c){g.fillStyle=c;const w=x0-x1;for(const s of[-1,1]){g.beginPath();g.moveTo(x0,s*h);g.lineTo(x0-w*.8,s*h*.25);g.lineTo(x0-w*.8,s*h);g.fill()}g.globalAlpha=.45;g.beginPath();g.moveTo(x0,-h*.5);g.lineTo(x0-w*.6,0);g.lineTo(x0,h*.5);g.fill();g.globalAlpha=1},
 rings(g,x0,x1,h,c){g.fillStyle=c;for(let x=x0-h*.6;x>x1;x-=h*1.5)g.fillRect(x-h*.35,-h,h*.35,h*2)},
 diamonds(g,x0,x1,h,c){g.fillStyle=c;for(let x=x0-h*1.4;x>x1+h*.6;x-=h*2.5){g.beginPath();g.moveTo(x-h*1.1,0);g.lineTo(x,-h*.62);g.lineTo(x+h*1.1,0);g.lineTo(x,h*.62);g.fill()}},
 spiral(g,x0,x1,h,c){g.fillStyle=c;for(let x=x0+h;x>x1-h*2;x-=h*2.6){g.beginPath();g.moveTo(x,-h);g.lineTo(x-h*1.1,-h);g.lineTo(x-h*2.1,h);g.lineTo(x-h,h);g.fill()}},
 check(g,x0,x1,h,c){g.fillStyle=c;const w=h*.67;for(let i=0,x=x0;x>x1;x-=w,i++)for(let j=0;j<3;j++)if((i+j)%2)g.fillRect(x-w,-h+j*w,w,w)},
 nodes(g,x0,x1,h,c){for(let x=x0-h*1.5;x>x1;x-=h*5.4){g.fillStyle=c;g.fillRect(x-h*.28,-h,h*.28,h*2);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x,-h,h*.2,h*2)}},
 grain(g,x0,x1,h,c){const r=seedy(7);g.strokeStyle=c;g.globalAlpha=.5;g.lineWidth=Math.max(.5,h*.08);for(let i=0;i<7;i++){const y=-h+r()*h*2;g.beginPath();g.moveTo(x0,y);g.quadraticCurveTo((x0+x1)/2,y+(r()-.5)*h,x1,y);g.stroke()}g.globalAlpha=1},
 scales(g,x0,x1,h,c){g.strokeStyle=c;g.lineWidth=Math.max(.6,h*.14);const w=h*.7;for(let i=0,x=x0;x>x1-w;x-=w,i++)for(let j=-2;j<3;j++){g.beginPath();g.arc(x,(j+(i%2?.5:0))*w,w*.62,Math.PI*.5,Math.PI*1.5);g.stroke()}},
 stars(g,x0,x1,h,c){g.fillStyle=c;for(let x=x0-h*1.3;x>x1+h*.5;x-=h*2.3){starAt(g,x,0,h*.75);g.fill()}},
 hearts(g,x0,x1,h,c){g.fillStyle=c;for(let x=x0-h*1.3;x>x1+h*.5;x-=h*2.3){g.save();g.translate(x,0);g.rotate(Math.PI/2);heartAt(g,0,0,h*.58);g.fill();g.restore()}},
 bolts(g,x0,x1,h,c){g.strokeStyle=c;g.lineWidth=Math.max(.8,h*.3);g.lineJoin='miter';g.beginPath();g.moveTo(x0,0);for(let i=1,x=x0-h*1.2;x>x1;x-=h*1.2,i++)g.lineTo(x,(i%2?-1:1)*h*.6);g.stroke()},
 flames(g,x0,x1,h,c){for(const[k,s]of[[c,1],['#ffd04a',.55]]){g.fillStyle=k;g.beginPath();g.moveTo(x1,-h);const w=(x0-x1)/4;for(let i=0;i<4;i++){const y=-h+i*h*.66;g.lineTo(x1,y);g.quadraticCurveTo(x1+w*2*s,y,x1+w*(3.6-(i%2)*1.2)*s,y+h*.33);g.quadraticCurveTo(x1+w*1.4*s,y+h*.4,x1,y+h*.66)}g.fill()}},
 waves(g,x0,x1,h,c){g.strokeStyle=c;g.lineWidth=Math.max(.6,h*.18);for(const o of[-.55,0,.55]){g.beginPath();for(let x=x0;x>x1;x-=h*.25)g[x===x0?'moveTo':'lineTo'](x,o*h+Math.sin(x/h*1.6+o*4)*h*.22);g.stroke()}},
 circuit(g,x0,x1,h,c){g.strokeStyle=g.fillStyle=c;g.lineWidth=Math.max(.6,h*.13);for(const s of[-1,1]){g.beginPath();g.moveTo(x0,s*h*.2);for(let x=x0,i=0;x>x1;x-=h*1.3,i++){g.lineTo(x,s*h*(i%2?.65:.2));g.lineTo(x-h*.8,s*h*(i%2?.65:.2))}g.stroke();for(let x=x0-h;x>x1;x-=h*2.6){g.beginPath();g.arc(x,s*h*.62,h*.2,0,7);g.fill()}}},
 veins(g,x0,x1,h,c){const r=seedy(31);g.strokeStyle=c;g.globalAlpha=.6;g.lineWidth=Math.max(.5,h*.1);for(let x=x0;x>x1;x-=h*3){g.beginPath();g.moveTo(x,-h);g.bezierCurveTo(x-h*r()*3,-h*.3,x-h*r()*3,h*.4,x-h*(1+r()*3),h);g.stroke()}g.globalAlpha=1},
 camo(g,x0,x1,h,c){const r=seedy(5);for(let i=0,x=x0;x>x1;x-=h*.9,i++){g.fillStyle=i%3?c:'#2a2e18';g.globalAlpha=.8;g.beginPath();g.ellipse(x,-h+r()*h*2,h*(.7+r()*.7),h*(.3+r()*.4),r()*3,0,7);g.fill()}g.globalAlpha=1},
 pixels(g,x0,x1,h,c){const r=seedy(9),w=h*.5;g.fillStyle=c;for(let x=x0;x>x1;x-=w)for(let j=0;j<4;j++)if(r()<.36)g.fillRect(x-w,-h+j*w,w,w)},
 galaxy(g,x0,x1,h,c){const r=seedy(17);for(let i=0;i<5;i++){const x=x0+(x1-x0)*r();const q=g.createRadialGradient(x,0,0,x,0,h*2.4);q.addColorStop(0,i%2?'rgba(140,80,255,.7)':'rgba(60,170,255,.6)');q.addColorStop(1,'transparent');g.fillStyle=q;g.fillRect(x-h*2.4,-h,h*4.8,h*2)}g.fillStyle=c;for(let i=0;i<34;i++){g.beginPath();g.arc(x0+(x1-x0)*r(),-h+r()*2*h,h*(.05+r()*.11),0,7);g.fill()}},
 rainbow(g,x0,x1,h){const n=Math.ceil((x0-x1)/(h*.5));for(let i=0;i<n;i++){g.fillStyle=hue(i/14);g.fillRect(x0-(i+1)*h*.5,-h,h*.5+.6,h*2)}}};
/* a cue lying along the x axis with its tip at 0, u pixels to a table unit, L units long */
function drawCue(g,q,u,L){const tip=.32*u,butt=.72*u,E=-L*u,at=x=>tip+(butt-tip)*Math.min(1,x/E),seg=(a,b,fill)=>{g.beginPath();g.moveTo(a,-at(a));g.lineTo(b,-at(b));g.lineTo(b,at(b));g.lineTo(a,at(a));g.closePath();if(fill){g.fillStyle=fill;g.fill()}},pat=(a,b,p,c)=>{if(!p||!CUEP[p])return;g.save();seg(a,b);g.clip();CUEP[p](g,a,b,at(b),c);g.restore()};
  const J=E*.55,W=E*.71,V=E*.86;if(q.g){g.shadowColor=q.g;g.shadowBlur=u*2.4;seg(0,E,q.b);g.shadowBlur=0}
  const cs=g.createLinearGradient(0,-butt,0,butt);cs.addColorStop(.1,q.s[0]);cs.addColorStop(.5,q.s[1]);cs.addColorStop(.95,q.s[2]);seg(0,J,cs);pat(-u*1.2,J,q.p,q.pc||q.i);
  seg(J,E,q.b);pat(J,W,q.f,q.i);if(q.w){seg(W,V,q.w);g.save();seg(W,V);g.clip();g.strokeStyle='rgba(255,255,255,.16)';g.lineWidth=Math.max(.5,u*.07);for(let x=W;x>V;x-=u*.34){g.beginPath();g.moveTo(x,-butt);g.lineTo(x-u*.3,butt);g.stroke()}g.restore()}pat(q.w?V:W,E,q.e||q.f,q.i);
  const ring=(x,w)=>seg(x,x-w*u,q.r);ring(J+.15*u,.5);ring(J-.7*u,.18);ring(W+.1*u,.3);if(q.w)ring(V+.1*u,.3);ring(E+1.1*u,.3);
  g.fillStyle='#1a1a1c';g.beginPath();g.moveTo(E,-butt);g.quadraticCurveTo(E-u*1.1,0,E,butt);g.fill();seg(-.2*u,-.95*u,'#f4f0e6');g.fillStyle='#3a6ad8';g.beginPath();g.moveTo(-.22*u,-tip);g.quadraticCurveTo(u*.12,0,-.22*u,tip);g.fill();
  /* light along the top, shade underneath */const sh=g.createLinearGradient(0,-butt,0,butt);sh.addColorStop(0,'rgba(255,255,255,.05)');sh.addColorStop(.27,'rgba(255,255,255,.42)');sh.addColorStop(.45,'rgba(255,255,255,0)');sh.addColorStop(1,'rgba(0,0,0,.42)');seg(0,E,sh)}
/* patterns woven into the cloth, faint enough to see the balls. X, Y place it on the table */
function weave(c,q,x0,y0,w,h,S){if(!q.p)return;const r=seedy(77);c.save();c.beginPath();c.rect(x0,y0,w,h);c.clip();c.strokeStyle=c.fillStyle=q.k;const p=q.p;
  if(p==='pins'){c.globalAlpha=.17;for(let x=x0+S*1.5;x<x0+w;x+=S*3)c.fillRect(x,y0,Math.max(1,S*.14),h)}
  if(p==='tartan'||p==='gingham'){const t=p==='tartan',st=S*(t?12:6);c.globalAlpha=t?.42:.13;for(let x=x0;x<x0+w;x+=st)c.fillRect(x,y0,st*(t?.42:.5),h);for(let y=y0;y<y0+h;y+=st)c.fillRect(x0,y,w,st*(t?.42:.5));if(t){c.fillStyle='#e8d27a';c.globalAlpha=.32;for(let x=x0+st*.7;x<x0+w;x+=st)c.fillRect(x,y0,S*.35,h);for(let y=y0+st*.7;y<y0+h;y+=st)c.fillRect(x0,y,w,S*.35)}}
  if(p==='pitch'){c.globalAlpha=.07;for(let i=0;i<10;i+=2)c.fillRect(x0,y0+h/10*i,w,h/10);c.globalAlpha=.3;c.lineWidth=S*.4;const m=S*4;c.strokeRect(x0+m,y0+m,w-m*2,h-m*2);c.beginPath();c.moveTo(x0+m,y0+h/2);c.lineTo(x0+w-m,y0+h/2);c.stroke();c.beginPath();c.arc(x0+w/2,y0+h/2,S*8,0,7);c.stroke();for(const s of[0,1]){const y=s?y0+h-m-S*13:y0+m;c.strokeRect(x0+w/2-S*12,y,S*24,S*13)}}
  if(p==='grid'){c.globalAlpha=.38;c.lineWidth=Math.max(1,S*.16);for(let x=x0;x<=x0+w+1;x+=w/12){c.beginPath();c.moveTo(x,y0);c.lineTo(x,y0+h);c.stroke()}for(let y=y0;y<=y0+h+1;y+=w/12){c.beginPath();c.moveTo(x0,y);c.lineTo(x0+w,y);c.stroke()}const g=c.createRadialGradient(x0+w/2,y0+h/2,S*3,x0+w/2,y0+h/2,S*30);g.addColorStop(0,'rgba(255,120,60,.4)');g.addColorStop(1,'transparent');c.globalAlpha=1;c.fillStyle=g;c.fillRect(x0,y0,w,h)}
  if(p==='leopard'){c.globalAlpha=.4;for(let i=0;i<190;i++){const x=x0+r()*w,y=y0+r()*h,z=S*(.8+r()*.9),a=r()*6;c.lineWidth=S*.55;for(const o of[0,2.2,4.2]){c.beginPath();c.arc(x,y,z,a+o,a+o+1.3);c.stroke()}}}
  if(p==='dunes'||p==='pond'){const d=p==='dunes';c.globalAlpha=d?.2:.14;c.lineWidth=S*.3;for(let y=y0;y<y0+h+S*6;y+=S*(d?2.6:4)){c.beginPath();for(let x=x0;x<=x0+w;x+=S)c[x===x0?'moveTo':'lineTo'](x,y+Math.sin(x/S/(d?5:3)+y/S*.4)*S*(d?1.3:.7));c.stroke()}
    if(!d)for(let i=0;i<7;i++){const x=x0+w*(.14+r()*.72),y=y0+h*(.08+i*.135),a=r()*6;c.save();c.translate(x,y);c.rotate(a);c.scale(.72,.72);c.globalAlpha=.32;c.fillStyle=i%2?'#ff8a3a':'#fff';c.beginPath();c.ellipse(0,0,S*3,S*1,0,0,7);c.fill();c.beginPath();c.moveTo(-S*2.6,0);c.lineTo(-S*4.6,-S*1.3);c.lineTo(-S*4.2,S*1.2);c.fill();c.fillStyle=i%2?'#fff':'#ff5a2a';c.beginPath();c.ellipse(S*.4,0,S*1,S*.7,0,0,7);c.fill();c.restore()}}
  if(p==='feather'){c.globalAlpha=.16;for(let j=0,y=y0;y<y0+h+S*4;y+=S*3.2,j++)for(let x=x0+(j%2?S*2.6:0);x<x0+w+S*3;x+=S*5.2){c.beginPath();c.arc(x,y,S*2.6,0,Math.PI);c.lineWidth=S*.3;c.stroke();c.beginPath();c.arc(x,y,S*1.3,0,Math.PI);c.stroke()}}
  if(p==='crowns'){c.globalAlpha=.24;for(let j=0,y=y0+S*6;y<y0+h;y+=S*8.5,j++)for(let x=x0+(j%2?S*12.5:S*6.2);x<x0+w+S*2;x+=S*12.5){const z=S*2.1;c.beginPath();c.moveTo(x-z,y+z*.6);c.lineTo(x-z*1.15,y-z*.5);c.lineTo(x-z*.5,y);c.lineTo(x,y-z*.95);c.lineTo(x+z*.5,y);c.lineTo(x+z*1.15,y-z*.5);c.lineTo(x+z,y+z*.6);c.closePath();c.fill();c.fillRect(x-z,y+z*.75,z*2,z*.22);for(const[a,b]of[[-1.15,-.62],[0,-1.08],[1.15,-.62]]){c.beginPath();c.arc(x+a*z,y+b*z,z*.15,0,7);c.fill()}}}
  if(p==='galaxy'){for(let i=0;i<11;i++){const x=x0+r()*w,y=y0+r()*h,z=S*(10+r()*16),g=c.createRadialGradient(x,y,0,x,y,z);g.addColorStop(0,['rgba(150,70,255,.42)','rgba(40,140,255,.36)','rgba(255,80,170,.28)'][i%3]);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x0,y0,w,h)}c.fillStyle=q.k;for(let i=0;i<340;i++){c.globalAlpha=.2+r()*.6;c.beginPath();c.arc(x0+r()*w,y0+r()*h,S*(.05+r()*r()*.2),0,7);c.fill()}}
  if(p==='crest'){const x=x0+w/2,y=y0+h/2;c.globalAlpha=.36;c.lineWidth=S*.5;c.beginPath();c.arc(x,y,S*11,0,7);c.stroke();c.lineWidth=S*.2;c.beginPath();c.arc(x,y,S*12,0,7);c.stroke();starAt(c,x,y,S*8);c.fill();c.globalAlpha=.2;for(let i=0;i<24;i++){const a=i*Math.PI/12;c.beginPath();c.moveTo(x+Math.cos(a)*S*14,y+Math.sin(a)*S*14);c.lineTo(x+Math.cos(a)*S*60,y+Math.sin(a)*S*60);c.stroke()}}
  c.restore()}
/* the finish on a ball's surface, inside a circle of r round the middle */
function skinBall(g,m,r,x,y){const q=seedy(41);g.save();g.beginPath();g.arc(x,y,r,0,7);g.clip();
  if(m==='wood'){g.strokeStyle='rgba(40,18,6,.4)';g.lineWidth=r*.07;for(let i=1;i<8;i++){g.beginPath();g.ellipse(x-r*.5,y+r*.3,r*.24*i,r*.17*i,.5,0,7);g.stroke()}}
  if(m==='swirl'){g.lineWidth=r*.3;for(const[k,a]of[['rgba(255,255,255,.55)',0],['rgba(255,220,90,.5)',2.1],['rgba(255,255,255,.3)',4.1]]){g.strokeStyle=k;g.beginPath();for(let t=0;t<2.6;t+=.2)g[t?'lineTo':'moveTo'](x+Math.cos(a+t*1.4)*r*t*.42,y+Math.sin(a+t*1.4)*r*t*.42);g.stroke()}}
  if(m==='glitter')for(let i=0;i<70;i++){g.fillStyle=['rgba(255,255,255,.95)','rgba(255,240,150,.8)','rgba(190,220,255,.8)'][i%3];const z=r*(.03+q()*.07);g.fillRect(x-r+q()*r*2,y-r+q()*r*2,z,z)}
  if(m==='planet'){for(let i=0;i<7;i++){g.fillStyle=i%2?'rgba(255,235,200,.28)':'rgba(70,25,8,.25)';g.beginPath();g.ellipse(x,y-r+i*r*.33,r*1.1,r*.12,.2,0,7);g.fill()}}
  if(m==='pearl'){const a=g.createLinearGradient(x-r,y-r,x+r,y+r);a.addColorStop(0,'rgba(255,255,255,.75)');a.addColorStop(.4,'rgba(255,190,230,.3)');a.addColorStop(.7,'rgba(170,220,255,.4)');a.addColorStop(1,'rgba(255,255,255,.12)');g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2)}
  if(m==='metal'){const a=g.createLinearGradient(x,y-r,x,y+r);a.addColorStop(0,'rgba(255,255,255,.65)');a.addColorStop(.45,'rgba(255,255,255,.08)');a.addColorStop(.52,'rgba(0,0,0,.5)');a.addColorStop(.62,'rgba(255,255,255,.28)');a.addColorStop(1,'rgba(0,0,0,.2)');g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2)}
  if(m==='candy'||m==='neon'){const a=g.createRadialGradient(x+r*.3,y+r*.4,0,x+r*.3,y+r*.4,r*1.1);a.addColorStop(0,m==='neon'?'rgba(255,255,255,.8)':'rgba(255,255,255,.55)');a.addColorStop(1,'transparent');g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2)}
  g.restore()}
/* the floor, painted once for the whole screen */
function paintFloor(c,q,w,h,z){const r=seedy(23),k=q.k;c.fillStyle=k[0];c.fillRect(0,0,w,h);const p=q.p;z=z||1;
  if(p==='boards')for(let i=0,x=0;x<w;x+=70*z,i++){c.fillStyle=k[i%3];c.fillRect(x,0,70*z,h);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(x,0,2*z,h);c.fillRect(x,r()*h,70*z,2*z);c.fillStyle='rgba(255,210,150,.025)';for(let j=0;j<5;j++)c.fillRect(x+r()*70*z,0,1.5*z,h)}
  if(p==='herring'){const a=22*z,b=66*z;c.save();c.translate(w/2,h/2);c.rotate(Math.PI/4);const m=Math.hypot(w,h)/2+b;for(let y=-m,i=0;y<m;y+=a,i++)for(let x=-m+((i%6)*a);x<m;x+=b*2){c.fillStyle=k[(i+(x/b|0)+9)%3];c.fillRect(x,y,b-1,a-1);c.fillStyle=k[(i+1+(x/b|0)+9)%3];c.fillRect(x+b,y,a-1,b-1)}c.restore()}
  if(p==='tiles'){const s=46*z;for(let y=0,j=0;y<h;y+=s,j++)for(let x=0,i=0;x<w;x+=s,i++){c.fillStyle=k[(i+j)%2];c.fillRect(x,y,s,s);c.fillStyle='rgba(255,255,255,.07)';c.beginPath();c.moveTo(x,y);c.lineTo(x+s,y);c.lineTo(x,y+s);c.fill()}}
  if(p==='arcade')for(let i=0;i<w*h/2600/z/z;i++){const x=r()*w,y=r()*h,s=(6+r()*12)*z,a=r()*6;c.strokeStyle=c.fillStyle=k[1+i%3];c.globalAlpha=.75;c.lineWidth=2.6*z;c.save();c.translate(x,y);c.rotate(a);c.beginPath();if(i%4===0){c.arc(0,0,s*.6,0,7);c.stroke()}else if(i%4===1){for(let t=0;t<5;t++)c[t?'lineTo':'moveTo'](t*s*.5-s,(t%2)*s*.5);c.stroke()}else if(i%4===2){c.moveTo(0,-s*.6);c.lineTo(s*.6,s*.5);c.lineTo(-s*.6,s*.5);c.closePath();c.fill()}else{c.arc(0,0,s*.16,0,7);c.fill()}c.restore()}
  if(p==='rug'){const m=Math.min(w,h)*.035;c.fillStyle='#2a1a12';c.fillRect(0,0,w,h);const box=(i,f)=>{c.fillStyle=f;c.fillRect(i,i,w-i*2,h-i*2)};box(m*.4,k[2]);box(m*.8,k[1]);box(m*2.4,k[2]);box(m*2.7,k[0]);c.fillStyle=k[2];for(let x=m*1.6;x<w-m;x+=m*1.7)for(const y of[m*1.6,h-m*1.6]){c.beginPath();c.moveTo(x-m*.6,y);c.lineTo(x,y-m*.6);c.lineTo(x+m*.6,y);c.lineTo(x,y+m*.6);c.fill()}for(let y=m*3.3;y<h-m*2;y+=m*1.7)for(const x of[m*1.6,w-m*1.6]){c.beginPath();c.moveTo(x-m*.6,y);c.lineTo(x,y-m*.6);c.lineTo(x+m*.6,y);c.lineTo(x,y+m*.6);c.fill()}
    c.globalAlpha=.5;for(let y=m*5,j=0;y<h-m*3;y+=m*3.4,j++)for(let x=m*5+(j%2)*m*1.8;x<w-m*3;x+=m*3.6){c.fillStyle=j%2?k[2]:k[1];for(let a=0;a<4;a++){c.beginPath();c.ellipse(x+Math.cos(a*1.571)*m*.55,y+Math.sin(a*1.571)*m*.55,m*.42,m*.2,a*1.571,0,7);c.fill()}}}
  if(p==='grass'){for(let i=0;i<w*h/90/z;i++){c.strokeStyle=r()<.5?k[1]:'#2e6420';c.lineWidth=1.3*z;const x=r()*w,y=r()*h;c.beginPath();c.moveTo(x,y);c.lineTo(x+(r()-.5)*5*z,y-(4+r()*6)*z);c.stroke()}for(let i=0;i<w*h/6500/z/z;i++){const x=r()*w,y=r()*h,s=(2+r()*1.4)*z;c.fillStyle=k[2];for(let a=0;a<6;a++){c.beginPath();c.arc(x+Math.cos(a*1.047)*s*1.3,y+Math.sin(a*1.047)*s*1.3,s,0,7);c.fill()}c.fillStyle=k[3];c.beginPath();c.arc(x,y,s,0,7);c.fill()}}
  if(p==='sand'){for(let i=0;i<w*h/60;i++){c.fillStyle=r()<.5?k[1]:k[2];c.globalAlpha=.5;c.fillRect(r()*w,r()*h,1.4*z,1.4*z)}c.globalAlpha=1;for(let i=0;i<w*h/16000/z/z+3;i++){const x=r()*w,y=r()*h,s=(7+r()*5)*z;c.save();c.translate(x,y);c.rotate(r()*6);if(i%3){c.fillStyle=k[2];c.beginPath();c.arc(0,0,s,Math.PI,0);c.lineTo(0,s*.7);c.fill();c.strokeStyle='rgba(150,100,60,.5)';c.lineWidth=z;for(let a=-2;a<3;a++){c.beginPath();c.moveTo(0,s*.6);c.lineTo(a*s*.4,-s*.8);c.stroke()}}else{c.fillStyle=k[3];starAt(c,0,0,s*1.2,5,.42);c.fill()}c.restore()}}
  if(p==='snow'){for(let i=0;i<30;i++){const x=r()*w,y=r()*h,s=(60+r()*120)*z,g=c.createRadialGradient(x,y,0,x,y,s);g.addColorStop(0,i%2?'rgba(255,255,255,.7)':'rgba(140,170,210,.35)');g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(0,0,w,h)}c.fillStyle='rgba(90,120,165,.4)';for(let i=0;i<h/(58*z);i++){const y=h-i*58*z,x=w*.05+Math.sin(i*.4)*8*z+(i%2)*15*z;c.beginPath();c.ellipse(x,y,5*z,9*z,.15,0,7);c.fill();c.beginPath();c.ellipse(w-x,y-20*z,5*z,9*z,-.15,0,7);c.fill()}}
  if(p==='lava'){const s=52*z;c.fillStyle=k[1];c.fillRect(0,0,w,h);for(let i=0;i<40;i++){const x=r()*w,y=r()*h,g=c.createRadialGradient(x,y,0,x,y,70*z);g.addColorStop(0,k[2]);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(0,0,w,h)}for(let y=0,j=0;y<h+s;y+=s,j++)for(let x=(j%2)*s*.5;x<w+s;x+=s){c.fillStyle=r()<.5?k[0]:'#2a120a';c.beginPath();for(let a=0;a<7;a++){const q=a/7*6.283,z2=s*(.4+r()*.14);c[a?'lineTo':'moveTo'](x+Math.cos(q)*z2,y+Math.sin(q)*z2)}c.closePath();c.fill()}}
  if(p==='space'){for(let i=0;i<9;i++){const x=r()*w,y=r()*h,s=(120+r()*200)*z,g=c.createRadialGradient(x,y,0,x,y,s);g.addColorStop(0,i%2?k[2]:k[3]);g.addColorStop(1,'transparent');c.globalAlpha=.4;c.fillStyle=g;c.fillRect(0,0,w,h)}c.fillStyle=k[1];for(let i=0;i<w*h/900/z;i++){c.globalAlpha=.3+r()*.7;c.beginPath();c.arc(r()*w,r()*h,(.4+r()*r()*1.6)*z,0,7);c.fill()}c.globalAlpha=1;const x=w*.88,y=h*.1,s=34*z,g=c.createRadialGradient(x-s*.4,y-s*.4,2,x,y,s);g.addColorStop(0,'#ffd8a0');g.addColorStop(1,'#a0481c');c.fillStyle=g;c.beginPath();c.arc(x,y,s,0,7);c.fill();c.strokeStyle='rgba(255,220,170,.7)';c.lineWidth=5*z;c.beginPath();c.ellipse(x,y,s*1.8,s*.45,-.35,0,7);c.stroke()}
  c.globalAlpha=1;const v=c.createRadialGradient(w/2,h*.48,Math.min(w,h)*.3,w/2,h*.5,Math.hypot(w,h)*.55);v.addColorStop(0,'rgba(255,214,140,.09)');v.addColorStop(.5,'transparent');v.addColorStop(1,q.e);c.globalAlpha=.75;c.fillStyle=v;c.fillRect(0,0,w,h);c.globalAlpha=1}

/* ---------- sparks: trails behind the white, and what a pocket does when a ball drops ---------- */
let FX=[],trailN=0,rainN=0;
const quiet=()=>RG.reduced();
function spark(q,x,y,vx,vy){if(FX.length>220)return;const c=q.k==='rainbow'?hue((rainN++)/26):q.k[Math.random()*q.k.length|0];FX.push({x,y,vx,vy,t:0,l:q.l*(.7+Math.random()*.6),z:q.z*(.7+Math.random()*.6),c,h:q.h,g:q.g||0,o:q.o==null?.4:q.o,a:q.a,r:Math.random()*6,s:(Math.random()-.5)*7})}
function trailStep(b,dt){const q=lookOf('trail');if(!q.k||quiet())return;const v=Math.hypot(b.vx,b.vy);if(v<9)return;trailN+=q.u*Math.min(1.4,v/45)*dt*60;while(trailN>1){trailN--;const a=Math.random()*6.28,f=Math.random()*dt;spark(q,b.x-b.vx*f+(Math.random()-.5)*R*.7,b.y-b.vy*f+(Math.random()-.5)*R*.7,Math.cos(a)*q.v*.5+b.vx*.05,Math.sin(a)*q.v*.5+b.vy*.05)}}
function potBurst(i){const q=lookOf('pot');if(!q.k||quiet())return;const p=POCKETS[i],mx=p[0]+(TW/2-p[0])*.04,my=p[1]+(TL/2-p[1])*.02;for(let k=0;k<q.u;k++){const a=Math.random()*6.28,v=Math.abs(q.v)*(.3+Math.random()*.7);if(q.v<0){const d=6+Math.random()*7;spark(q,mx+Math.cos(a)*d,my+Math.sin(a)*d,-Math.cos(a)*d*1.5-Math.sin(a)*9,-Math.sin(a)*d*1.5+Math.cos(a)*9)}else spark(q,mx,my,Math.cos(a)*v,Math.sin(a)*v)}if(q.w)FX.push({x:mx,y:my,vx:0,vy:0,t:0,l:.5,z:2,c:q.w,h:'wave',g:0,o:q.v<0?-1:1,r:0,s:0})}
/* down is down the screen, whichever way the table lies */
function fxStep(dt){if(!FX.length)return;for(const p of FX){p.t+=dt;if(p.g){if(LS)p.vx+=p.g*dt;else p.vy+=p.g*dt}const f=1-dt*1.6;p.vx*=f;p.vy*=f;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.s*dt}FX=FX.filter(p=>p.t<p.l)}
function fxPaint(g){for(const p of FX){const u=p.t/p.l,x=PX(p.x,p.y),y=PY(p.x,p.y);if(p.h==='wave'){g.globalAlpha=(1-u)*.8;g.strokeStyle=p.c;g.lineWidth=S*.5*(1-u)+.5;g.beginPath();g.arc(x,y,S*(p.o<0?9*(1-u):2+u*8),0,7);g.stroke();continue}
    const z=p.z*S*(1+(p.o-1)*u);g.globalAlpha=Math.min(1,(1-u)*1.5)*(p.h==='dot'&&!p.a?.6:.95);if(p.a)g.globalCompositeOperation='lighter';g.fillStyle=g.strokeStyle=p.c;
    if(p.h==='dot'){g.beginPath();g.arc(x,y,z*.6,0,7);g.fill()}else if(p.h==='ring'){g.lineWidth=Math.max(.7,z*.16);g.beginPath();g.arc(x,y,z*.7,0,7);g.stroke();g.globalAlpha*=.8;g.beginPath();g.arc(x-z*.25,y-z*.25,z*.14,0,7);g.fill()}
    else if(p.h==='star'){g.save();g.translate(x,y);g.rotate(p.r);starAt(g,0,0,z);g.fill();g.restore()}else if(p.h==='heart'){heartAt(g,x,y,z*.7);g.fill()}
    else if(p.h==='sq'){g.save();g.translate(x,y);g.rotate(p.r);g.scale(1,Math.cos(p.r*2));g.fillRect(-z/2,-z*.35,z,z*.7);g.restore()}
    else if(p.h==='coin'){const k=Math.abs(Math.cos(p.r*2))*.9+.1;g.beginPath();g.ellipse(x,y,z*.62*k,z*.62,0,0,7);g.fill();g.strokeStyle='#a87814';g.lineWidth=Math.max(.6,z*.12);g.stroke()}
    else if(p.h==='note'){g.lineWidth=Math.max(1,z*.16);g.beginPath();g.ellipse(x-z*.2,y+z*.4,z*.3,z*.22,-.4,0,7);g.fill();g.beginPath();g.moveTo(x+z*.06,y+z*.35);g.lineTo(x+z*.06,y-z*.6);g.quadraticCurveTo(x+z*.5,y-z*.5,x+z*.4,y-z*.1);g.stroke()}
    else if(p.h==='ghost'){g.globalAlpha*=.6;g.beginPath();g.arc(x,y-z*.2,z*.5,Math.PI,0);g.lineTo(x+z*.5,y+z*.6);for(let i=1;i<=4;i++)g.lineTo(x+z*.5-i*z*.25,y+z*(i%2?.4:.6));g.closePath();g.fill();g.fillStyle='#22304a';for(const s of[-1,1]){g.beginPath();g.arc(x+s*z*.17,y-z*.18,z*.09,0,7);g.fill()}}
    g.globalCompositeOperation='source-over'}g.globalAlpha=1}
