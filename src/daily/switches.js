/* The Switch's rules and words, and a check that each puzzle has one answer.
   Every rule here takes real work: two steps, or a pattern that depends on where a letter stands.
   node src/daily/switches.js        prints the 60 puzzles and tests each against every rule (and every pair of simple rules)
   build.js uses make(n) to write them into the edition files. */
const A='ABCDEFGHIJKLMNOPQRSTUVWXYZ',V='AEIOU',isV=c=>V.includes(c),sh=(c,k)=>A[((A.indexOf(c)+k)%26+26)%26],L=w=>[...w],rev=w=>L(w).reverse().join(''),nv=c=>isV(c)?V[(V.indexOf(c)+1)%5]:c;
const half=w=>w.slice(Math.ceil(w.length/2))+w.slice(0,Math.ceil(w.length/2)),skip=w=>L(w).filter((_,i)=>i%2===0).join('')+L(w).filter((_,i)=>i%2).join('');
const onlyRev=(w,f)=>{const q=L(w).filter(f);return L(w).map(c=>f(c)?q.pop():c).join('')},ends=w=>w.length<2?w:w.at(-1)+w.slice(1,-1)+w[0],pairs=w=>w.replace(/(.)(.)/g,'$2$1');
const R={
 rev1:{f:w=>L(rev(w)).map(c=>sh(c,1)).join(''),fam:'Letters move, then change',r:'Read the word backwards, then move every letter one step forward in the alphabet.'},
 climb:{f:w=>L(w).map((c,i)=>sh(c,i+1)).join(''),fam:'Letters change by position',r:'Move the first letter one step forward in the alphabet, the second two steps, the third three, and so on.'},
 seesaw:{f:w=>L(w).map((c,i)=>sh(c,i%2?-1:1)).join(''),fam:'Letters change by position',r:'Move the 1st, 3rd, 5th letters one step forward in the alphabet and the 2nd, 4th, 6th one step back.'},
 mirror:{f:w=>L(w).map(c=>A[25-A.indexOf(c)]).join(''),fam:'Letters change',r:'Swap each letter for its mirror in the alphabet: A and Z change places, B and Y, C and X.'},
 consrev:{f:w=>onlyRev(w,c=>!isV(c)),fam:'Some letters move',r:'The vowels stay where they are. The consonants swap round into reverse order.'},
 vrot:{f:w=>L(half(w)).map(nv).join(''),fam:'Letters move, then change',r:'Swap the two halves of the word, then change each vowel to the next one (A→E→I→O→U→A).'},
 conup:{f:w=>L(w).map(c=>isV(c)?c:sh(c,1)).join(''),fam:'Some letters change',r:'Leave the vowels alone. Move every consonant one step forward in the alphabet.'},
 split:{f:w=>L(w).map(c=>isV(c)?sh(c,-1):sh(c,1)).join(''),fam:'Letters change',r:'Consonants move one step forward in the alphabet; vowels move one step back.'},
 inout:{f:w=>{let a=L(w),o='';while(a.length){o+=a.shift();if(a.length)o+=a.pop()}return o},fam:'Letters move',r:'Take the first letter, then the last, then the second, then the second-to-last, and keep working inwards.'},
 middle:{f:w=>{const h=Math.ceil(w.length/2);return rev(w.slice(0,h))+rev(w.slice(h))},fam:'Letters move',r:'Cut the word in half (a middle letter goes with the first half) and read each half backwards.'},
 novrev:{f:w=>rev(L(w).filter(c=>!isV(c)).join('')),fam:'Letters vanish, then move',r:'Take out the vowels, then read what is left backwards.'},
 vlast:{f:w=>L(w).filter(c=>!isV(c)).join('')+L(w).filter(isV).join(''),fam:'Letters move',r:'All the consonants go first, in order, followed by all the vowels, in order.'},
 skiprev:{f:w=>{const e=L(w).filter((_,i)=>i%2===0),o=L(w).filter((_,i)=>i%2);return e.join('')+o.reverse().join('')},fam:'Letters move',r:'Take every other letter starting with the first, then come back through the ones you skipped, last one first.'},
 pairup:{f:w=>L(pairs(w)).map(c=>sh(c,1)).join(''),fam:'Letters move, then change',r:'Swap each neighbouring pair of letters, then move every letter one step forward in the alphabet.'},
 endsv:{f:w=>L(ends(w)).map(nv).join(''),fam:'Letters move, then change',r:'Swap the first and last letters, then change each vowel to the next one (A→E→I→O→U→A).'},
 back2:{f:w=>L(w.at(-1)+w.slice(0,-1)).map(c=>sh(c,-1)).join(''),fam:'Letters move, then change',r:'Move the last letter to the front, then move every letter one step back in the alphabet.'},
 vrevin:{f:w=>L(onlyRev(w,isV)).map(c=>isV(c)?c:sh(c,1)).join(''),fam:'Letters move, then change',r:'The vowels swap round into reverse order, and every consonant moves one step forward in the alphabet.'},
 fold:{f:w=>L(w).map((c,i)=>A[(A.indexOf(c)+w.length)%26]).join(''),fam:'Letters change by length',r:'Count the letters in the word and move every letter that many steps forward in the alphabet.'},
 sortmid:{f:w=>w[0]+L(w.slice(1,-1)).sort().join('')+w.at(-1),fam:'Some letters move',r:'The first and last letters stay put. The letters between them go into alphabetical order.'},
 chain:{f:w=>L(w).map((c,i)=>i?sh(c,A.indexOf(w[i-1])+1):c).join(''),fam:'Letters change by their neighbour',r:'Keep the first letter. Then add each letter to the original one before it, counting A as 1, B as 2 and so on, starting again after Z.'}};
/* one line per puzzle: rule, three examples, the question, and a fourth example shown on Easy */
const P=`middle GARDEN MARKET CASTLE PLANET BRIDGE
conup PIANO LEMON TIGER CAMEL ROBIN
inout ORANGE SILVER WINDOW BASKET PENCIL
vlast TOMATO GUITAR CAMERA BANANA POTATO
seesaw CLOUD HOUSE BREAD MONEY PAINT
consrev PARTY CASTLE DRAGON SUMMER MODEL
rev1 COLD BEAD FACE CHALK LAMB
sortmid PLANET ROCKET JUNGLE STREAM FLOWER
skiprev MONKEY BUTTER FLIGHT WINTER GARDEN
mirror COLD WAVE VOLT GLOVE BOAT
novrev SPIDER PIRATE CANDLE MARBLE GOBLIN
climb CAT BEAD HOME BLAME SNOW
endsv STONE RIVER LATCH PLATE CRISP
split MANGO CHESS RADIO PIZZA TULIP
vrot CARPET MIRROR PILLOW TURNIP BUTTON
pairup CODE FISH LAMP BANK DESK
back2 STONE DREAM CLIMB PLUME TRIBE
fold CAT FROG HOUSE JELLY SPOON
vrevin PIRATE HOTEL RECORD VIOLET LEMON
chain BAD CAGE ACID BEACH FADE
inout GARLIC PLANET THRONE MAGNET SUNDAY
seesaw TRAIN MOUSE PLANT GRAPE DREAM
consrev LEMON BASKET WINTER PENCIL TIGER
middle PEPPER STATUE LAPTOP GRAVEL SANDAL
mirror LAMP BIRD ZERO SHARK MINT
vlast GARAGE BUTTON PARADE KOALA TUNNEL
rev1 BIKE DUCK MILK FLAME GOLD
climb DOG FARM HAND CLIFF ROSE
skiprev PLANET ROCKET SILVER COTTON BREEZE
sortmid MARKET WINDOW GUITAR THREAD CASTLE
split LEMON HOUSE BACON GHOST PIANO
novrev MONSTER BLANKET CHIMNEY TRUMPET WHISKER
endsv BREAD TIGER PIANO SHELF GRAPE
pairup MOON BIRD CAKE FROG LION
conup ROCKET SUGAR HOTEL JUNGLE BASIL
fold DOG LAMP CHAIR BEACH KITE
back2 BREAD CLOCK SHELF GRAPE FROST
vrot WINTER GARDEN BUTTER CANDLE POCKET
chain ACE FEED BADGE CABLE BIKE
vrevin GUITAR PENCIL ORANGE SALMON CARROT
seesaw BRICK FLOUR CHAIR SMILE GHOST
inout PICNIC HAMMER BOTTLE CASTLE DOLPHIN
mirror STAR MOTH VEIL CROWN FISH
consrev ROCKET MARBLE PARROT BUTLER WALNUT
rev1 PALM HOLE DISC BLACK COMB
middle JACKET ISLAND FALCON SPIRAL MUFFIN
climb BIG CAVE GOLF FLINT PARK
vlast SPINACH PELICAN CARAVAN LAVENDER COCONUT
skiprev ISLAND WIZARD CARPET FALCON HARBOUR
sortmid SPRING TURTLE PIRATE HARBOUR CUSTARD
split ROBIN OCEAN BADGE TRIBE LILAC
pairup SALT RING DUNE CORK PLUM
novrev PANTHER GRAVITY COMPASS LANTERN SPARROW
endsv SMILE CRANE BLIMP TRUCE FLUTE
fold ICE MOON BRICK CRANE PEAR
conup PEPPER ISLAND GOBLET SADDLE TIMBER
back2 GLOBE PRIZE STORM CHORD FLAKE
vrot PENCIL SUNDAY HAMMER TIMBER CACTUS
vrevin CAMERON BISCUIT TOWEL MAGNET RIBBON
chain DAB BEAD CHEF GLADE HIDE`.split('\n').map(l=>l.trim().split(' '));
const step=(id,w)=>`Take ${w}. ${R[id].r} That gives ${R[id].f(w)}.`;
exports.make=n=>{const [id,a,b,c,q,x]=P[(n-1)%P.length],g=w=>[w,R[id].f(w)],ans=R[id].f(q);return{type:'word',v:2,family:R[id].fam,rule:R[id].r,examples:[g(a),g(b),g(c)],extra:g(x),question:q,answer:ans,accept:[ans.toLowerCase()],step:step(id,a),fn:id}};
if(require.main===module){const S={same:w=>w,rev,half,skip,ends,pairs,f1:w=>w.slice(1)+w[0],l1:w=>w.at(-1)+w.slice(0,-1),up:w=>L(w).map(c=>sh(c,1)).join(''),dn:w=>L(w).map(c=>sh(c,-1)).join(''),nv:w=>L(w).map(nv).join(''),nov:w=>L(w).filter(c=>!isV(c)).join(''),sort:w=>L(w).sort().join(''),df:w=>w.slice(1),dl:w=>w.slice(0,-1),mir:R.mirror.f,cr:R.consrev.f,vr:w=>onlyRev(w,isV),cu:R.conup.f};
  const all=Object.entries(R).map(([k,v])=>[k,v.f]);for(const a in S)for(const b in S)all.push([a+'+'+b,w=>S[b](S[a](w))]);let bad=0;
  P.forEach((p,i)=>{const e=exports.make(i+1),alt=all.filter(([,f])=>{try{return e.examples.every(([a,b])=>f(a)===b)&&f(e.question)!==e.answer}catch(x){return false}});if(alt.length||e.answer===e.question||new Set(p).size!==6){bad++;console.log('CHECK',i+1,alt.map(a=>a[0]+' gives '+a[1](e.question)).join(', '))}
    console.log(String(i+1).padStart(2),e.fn.padEnd(8),e.examples.map(x=>x.join('>')).join(' '),'|',e.question,'>',e.answer)});console.log(P.length,'puzzles,',bad,'to check')}
