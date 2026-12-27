/* Does Rod know what people really write? node src/rodsbingo/check.js. Everyday answers that should be accepted, rubbish that should not, and every category able to fill a card. */
const {chromium}=require('playwright'),path=require('path');
const YES=`late: Bus was late|Car broke|Dog was sick|Forgot my keys|I overslept|Lost my phone|Traffic jam|Train|Rainy weather|Couldn't be bothered|Got up late|Wife was in labour|My alarm didnt go off
bed: Sock|Shoes|Dust bunnies|Old magazines|My cat|Monsters|Slippers|Toy cars|Hoover|Boxes of clothes
power: Fart loudly|Invisibility|Talking to cats|Sleeping|Super slow running|Jumping|Eating
dogname: Rex|Bella|Max|Rolo|Teddy|Dave|Oscar|Cooper
nevereat: Snails|Poo|Horse meat|Dog|Worms|Octopus|Liver|Tripe
annoy: Traffic|My brother|Loud eating|Slow drivers|Mosquitos|Snoring|Adverts|People
badgift: Socks|Toothbrush|Deodorant|Nothing|Used socks|Coal|Soap
holiday: Swim|Sunbathing|Eat out|Go to the beach|Relaxing|Snorkelling|Drinking|Party
smells: Feet|Cheese|Farts|Perfume|Fish|Bacon|Dog poo|Petrol|Bin
football: Goal|Referee|Offside|Shoot|Pass it|Come on you spurs|Penalty ref|Man on
handbag: Lipstick|Purse|Phone|Tissues|Gum|Keys|Mirror|Tampon|Makeup
loft: Boxes|Spiders|Christmas tree|Suitcase|Old toys|Insulation|Water tank
topping: Banana|Chocolate|Marmite|Jam|Ice cream|Custard|Toothpaste|Pineapple
boat: Titanic|Boaty McBoatface|Victory|Sea Queen|Black Pearl|Lucy|Mary Rose
scared: Spiders|Heights|Clowns|The dark|Snakes|Dentists|Ghosts|Flying|Mother in law
two: Tennis|Kiss|Dance|Talk|Chess|Argue|Hug|Tango|Marry
lovely: Gorgeous|Stunning|Pretty|Attractive|Hot|Fit|Cute|Radiant
phone: Hello|Bye|Who is this|Speak up|Hang on|Im on the train|Goodbye
nice: Kind|Beautiful|Nice hair|Clever|Funny|Lovely eyes|Smart
pirate: Landlubber|Scurvy dog|Peg leg|Scallywag|Fish face|Barnacle bum
lost: Keys|Remote|Socks|Glasses|Phone|TV remote|Pens|Wallet
slippery: Ice|Soap|Eel|Banana peel|Oil|Wet floor|Fish|Butter
laugh: Jokes|Cats|My mates|Comedians|Tickles|Farts|Peter Kay|Mr Bean
babyname: Satan|Bum|Toilet|Donkey|Potato|Shrek|Gary Bum
space: Mars|Stars|Alien|Rocket|Moon|Black holes|Satellites|Jupiter
homework: Dog ate it|Forgot|Lost it|Was ill|Computer broke|Left it at home|Sister spilt juice on it
desert: Knife|Boat|Water|Tent|Matches|Food|Phone|My dog|Sunscreen
romantic: Flowers|Roses|Candles|Kiss|Dinner|Chocolate|Valentines day|Paris|Wine
morning: Shower|Brush teeth|Coffee|Get up|Wake up|Have breakfast|Yawning|Feed the cat
childsmell: Play doh|Cut grass|Bubblegum|Crayons|Nans perfume|Baking bread
celeb: Beckham|Adele|David Beckham|Tom Hanks|Obama|Trump|Kim Kardashian|Rooney|Taylor Swift|Messi|Ed Sheeran|Ant and Dec|Einstien
band: Oasis|Coldplay|The Beatles|Queen|Rihana|Jackson|Mumford & Sons|Swift|Ed Sheeran|Kings of Leon|Linkin Park
boy: Adrian|Zach|Kian|Mohamed|Tyrone|Jaxon|Noah|Ethan|Xavier|Olly
girl: Chloe|Mia|Isla|Zoe|Aaliyah|Kayleigh|Yasmin|Poppy|Evie|Imogen
tv: Friends|Corrie|Eastenders|Love Island|Top Gear|Peaky Blinders|The Simpsons|Traitors|Bluey|Gladiators
film: Titanic|Jaws|Shrek|Avatar|Frozen|Toy Story|Batman|Up|Inception|Elf|Home Alone|Barbie|Oppenheimer
job: Teacher|Nurse|Plumber|Vet|Yoga teacher|Zoo keeper|Electrician|Quizmaster|Painter
animal: Dog|Aardvark|Zebra|Yak|Quokka|Vole|Elephant|Unicornfish|Newt|Iguana
song: Angels|Wonderwall|Hello|Bohemian Rhapsody|Yesterday|Thriller|Dancing Queen|Vogue|Umbrella
hobby: Fishing|Knitting|Gaming|Reading|Bird watching|Yoga|Painting|Metal detecting
person: Kind|Funny|Lazy|Tall|Grumpy|Vain|Quiet|Weird|Unlucky|Opinionated
nan: Biscuits|Teapot|Doilies|Slippers|Knitting|Werthers original|Old photos|Zimmer frame
xmas: Santa|Turkey|Tree|Presents|Elf|Baubles|Rudolf|Quality street|Vixen|Crackers
beach: Sand|Sea|Crab|Bucket and spade|Umbrella|Ice cream|Towels|Jelly fish|Deck chair
wedding: Bride|Cake|Rings|Vicar|Confetti|Dress|Drunk uncle|Flowers|Speech|Usher
surname: Smith|Jones|Patel|O'Brien|Khan|Zhang|Quinn|Clarke|Lineker
pubname: Red Lion|Kings Arms|The Crown|Royal Oak|White Hart|Fox and Hounds|Yew Tree
hot: Sun|Oven|Fire|Curry|Lava|Kettle|Vindaloo|Tea
cold: Ice|Snow|Fridge|Antartica|Penguins|Freezer|Winter
red: Tomato|Blood|Post box|Strawberries|Lipstick|Fire truck|Rudolphs nose
green: Grass|Frog|Shrek|Lettuce|Kermit|Limes|Peas|Yoda
round: Ball|Pizza|Moon|Orange|Coin|Wheel|Football|Globe
flies: Bird|Plane|Superman|Bee|Kite|Helicopter|Bats|Time
toy: Lego|Barbie|Monopoly|Teddy|Uno|Xbox|Yoyo|Jenga|Nerf gun|Kerplunk
school_: Pen|Desk|Teacher|Whiteboard|Ruler|Zip pencil case|Exercise book`;
const NO=`late: Bzzzz|Tgggh|Qwerty|Zxcvb
celeb: Bfgtr|Kjhgf|Zzzzz
animal: Bookcase|Carpet|Zoomobile
boy: Table|Xqz
country: London|Biscuit|Zebra
hot: Jkjkjk
song: Xzxzxz`;
(async()=>{const b=await chromium.launch(),p=await b.newPage();let bad=0;p.on('pageerror',e=>{bad++;console.log('ERR',e.message)});await p.goto('file://'+path.join(__dirname,'../../rodsbingo/index.html'));await p.waitForTimeout(600);
 const run=(T)=>p.evaluate(T=>T.split('\n').flatMap(l=>{const i=l.indexOf(': '),c=l.slice(0,i)==='school_'?'class':l.slice(0,i);return l.slice(i+2).split('|').map(t=>{const L=RODB.plain(t)[0].toUpperCase(),r=RODB.check({id:c},L,t);return[c,t,r.s,r.n]})}),T);
 const y=await run(YES),miss=y.filter(q=>q[2]!=='ok');console.log(`everyday answers known: ${y.length-miss.length} of ${y.length}`);console.log('  not known:',miss.map(q=>q[0]+': '+q[1]).join(', '));if(miss.length/y.length>.06){bad++;console.log('FAIL too many unknown')}
 const n=await run(NO),got=n.filter(q=>q[2]==='ok');console.log(`rubbish turned down: ${n.length-got.length} of ${n.length}`,got.join(' | '));if(got.length>1)bad++;
 const cov=await p.evaluate(()=>Object.values(RODB.BK).map(c=>{const k=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(L=>[L,RODB.words(c.id,L).l.filter(x=>x.r<2).length]);return[c.n,k.filter(x=>x[1]>=5).length,k.filter(x=>!x[1]).map(x=>x[0]).join('')]}));const poor=cov.filter(c=>c[1]<17);console.log(cov.length+' categories; letters with five common answers each: at least',Math.min(...cov.map(c=>c[1])),'of 26');if(poor.length)console.log('  fewest:',poor.map(c=>c[0]+' '+c[1]).join(', '));
 /* cards: every letter spun has something in every category */const t=await p.evaluate(()=>{let worst=99,n=0,t0=performance.now();for(const l of['easy','normal','hard'])for(let i=0;i<150;i++){const c=RODB.surprise(null,6);RODB.set.lvl=l;for(const L of RODB.letters(c,l)){for(const q of c){n++;worst=Math.min(worst,RODB.words(q.id,L).l.length)}}}return[worst,n,performance.now()-t0]});console.log(`450 random six-category cards: the thinnest box had ${t[0]} answers`);if(t[0]<3){bad++;console.log('FAIL an empty box')}
 console.log(bad+' failed');await b.close()})()
