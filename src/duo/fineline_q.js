/* The scales. One a line: left end|right end|clue@where,...  0 is hard left, 100 hard right. The clues are what Pip says when you play alone, and the ideas a hint gives. Add new ones at the end. */
const SCALES=`Freezing|Boiling|An ice cube@3,A January sea swim@14,A fridge@24,A spring morning@42,Bath water@66,A cup of tea@84,Lava@99
Terrible smell|Lovely smell|A blocked drain@4,Wet dog@20,Petrol@46,A new book@66,Cut grass@78,Bread baking@96
Quiet|Loud|Snow falling@2,A library@12,A fridge humming@24,A chat over dinner@48,A vacuum cleaner@72,A rock concert@92,A rocket launch@99
Cheap|Expensive|A paper clip@2,A bus ride@15,A pair of jeans@36,A new phone@62,A family car@82,A private island@99
Easy to do|Hard to do|Boiling an egg@10,Parallel parking@44,Tying a bow tie@56,Running a marathon@84,Walking on the Moon@99,Clapping@2
Boring|Exciting|Watching paint dry@2,A tax form@7,A long queue@13,A game of bowls@38,A football match@68,A roller coaster@90,A skydive@98
Unhealthy|Healthy|A tub of frosting@3,Chips@18,Pizza@25,A cheese sandwich@44,Yoghurt@68,A bowl of lentils@86,Steamed broccoli@97
Rubbish pet|Brilliant pet|A wasp@2,A tarantula@17,A goldfish@42,A hamster@60,A cat@84,A golden retriever@97
Overrated|Underrated|New Year's Eve@9,Champagne@20,The beach@36,Pancakes@58,Toast@74,An early night@90
Useless|Useful|A chocolate teapot@2,A selfie stick@18,A tie@30,An umbrella@66,A penknife@80,A phone charger@93
Not scary|Scary|A kitten@2,A moth@20,The dentist@54,A dark cellar@70,A big spider@75,A shark beside you@97
Ugly|Beautiful|A car park@8,A naked mole rat@13,A pigeon@32,A bicycle@50,A tulip@76,A sunset over the sea@96
Bad first date|Great first date|The dentist's@2,A funeral@4,A supermarket shop@20,The cinema@50,A walk with ice cream@74,A picnic under the stars@92
Old-fashioned|Modern|A quill@2,A telegram@8,A landline@28,A laptop@66,A smart watch@84,A robot butler@98
Soft|Hard|A cloud@2,A marshmallow@8,A peach@28,A bar of soap@52,A wooden chair@74,A diamond@99
Small talk|Deep talk|The weather@3,Weekend plans@18,Favourite films@36,Work worries@58,Childhood@74,The meaning of life@97
Messy to eat|Tidy to eat|Spaghetti bolognese@5,A sticky rib@8,A kebab@16,A burger@30,Soup@48,A sandwich@66,A grape@96
Forgettable|Unforgettable|Last Tuesday's lunch@3,A dentist appointment@22,A nice dinner out@52,A first kiss@86,A wedding day@95
For children|For grown-ups|A ball pit@4,A cartoon@22,A board game@48,Olives@74,A mortgage@98
Rude|Polite|Queue jumping@4,Talking in the cinema@12,Yawning@36,Holding the door@84,A handwritten thank you@97
A waste of money|Money well spent|A gold-plated toilet@3,A lottery ticket@20,Fancy coffee@38,A good coat@76,A great mattress@94
Slow|Fast|A glacier@1,A snail@6,A stroll@22,A bicycle@44,A horse at full gallop@60,A racing car@88,Light@100
Bad present|Good present|Used socks@2,A bag of salt@8,A voucher@44,A box of chocolates@64,Concert tickets@84,Something handmade@90
Bad for a rainy day|Perfect for a rainy day|A water fight@14,A barbecue@6,Shopping@52,Baking@80,A film and a blanket@97
Normal|Weird|Brushing your teeth@2,Talking to plants@38,Pineapple on pizza@30,Collecting spoons@58,A pet snail@74,Bathing in beans@98
Short|Long|A blink@1,A pop song@20,A football match@46,A flight to Australia@72,A century@97
Light|Heavy|A feather@2,A phone@16,A bag of sugar@28,A sofa@66,An elephant@92,A blue whale@99
Dry|Wet|The Sahara@2,A cracker@9,A slightly damp towel@50,A muddy field@68,The bottom of the sea@100
Relaxing|Stressful|A hot bath@3,Fishing@14,Assembling furniture@66,A driving test@84,Moving house@92,Gardening@25
Simple food|Fancy food|Toast@3,Beans on toast@8,A roast dinner@46,Sushi@68,Lobster@88,A gold leaf dessert@98
Not a sport|A sport|A nap@1,Chess@32,Darts@50,Bowling@60,Golf@78,Football@99
Bad superpower|Great superpower|Always knowing the time@28,Talking to snails@8,Growing hair fast@14,Invisibility@78,Flying@92,Healing people@97
Safe|Dangerous|Knitting@4,Cycling to work@34,Skiing@56,Motorbike racing@86,Juggling chainsaws@98,A cup of tea@2
Winter|Summer|A snowman@2,A woolly hat@9,Soup@22,A light jacket@50,A paddling pool@93,An ice lolly@97,A picnic@84
Lazy|Active|Staying in bed all day@2,Watching a box set@9,A gentle walk@42,Housework@58,A gym session@84,A triathlon@99
Plain|Colourful|A white wall@2,A grey suit@8,A bowl of fruit@64,A peacock@92,A rainbow@99,A brick house@28
Unlucky|Lucky|Breaking a mirror@4,A flat tyre@15,Finding a coin@66,A four-leaf clover@84,Winning the lottery@99
Bad housemate|Great housemate|A drummer@16,A bear@3,Someone who never washes up@9,A quiet student@62,Somebody who bakes@92
Comes naturally|Takes practice|Blinking@1,Laughing@5,Riding a bike@44,Cooking a roast@58,Playing the violin@92,Speaking Mandarin@95
A small mistake|A huge mistake|A typo@5,Burning the toast@11,Missing the last train@44,Replying to everyone@52,Forgetting an anniversary@72,Texting your boss by accident@60
Better alone|Better together|Reading@8,A long bath@13,Running@40,Cooking@64,A road trip@84,A seesaw@99
Better in the morning|Better at night|Porridge@3,A swim@34,Reading@62,A film@84,Fireworks@98,Coffee@8
Needs no thought|Needs a lot of thought|Breathing@1,Choosing socks@14,What to cook tonight@38,Naming a child@88,Buying a house@96,Picking a film together@56
Tastes bad|Tastes great|Cough medicine@5,Cold coffee@24,Plain rice@44,Cheese on toast@80,Chocolate cake@94,Soap@1
Bad idea|Good idea|A tattoo of a new partner's name@5,A haircut from a friend@24,A midnight snack@60,Saving a bit each month@92,Wearing a seat belt@99,Eating something you found@3
Not romantic|Romantic|Cutting toenails@2,Taking out the bins@14,Doing the shopping together@42,Breakfast in bed@82,A love letter@96,Holding hands@78
Hard to lose|Easy to lose|A piano@2,A car@16,An umbrella@80,One sock@92,A hair grip@97,Your temper@66
Trivial|Important|Which spoon you use@3,Your team winning@34,A clean kitchen@50,A good night's sleep@80,Telling the truth@92
Guilty pleasure|Openly proud of it|Singing in the car@36,Eating icing from the bowl@14,Reality TV@18,A good book@82,Finishing a marathon@99
Awkward|Smooth|Waving at a stranger by mistake@4,A long silence in a lift@11,A first handshake@46,A perfect comeback@92,A dance you both know@88
Something you hide|Something you show off|A silly nickname@26,A bad school photo@10,An overdue library book@18,A new haircut@74,A trophy@95
Quick to forgive|Hard to forgive|Being five minutes late@4,Eating the last biscuit@16,A forgotten birthday@52,Spoiling the ending@44,A big lie@94
A treat|A chore|A massage@3,Ice cream@6,Walking the dog@42,Food shopping@64,Cleaning the oven@97
Makes you feel young|Makes you feel old|A swing@4,A water slide@8,A favourite old song@50,Hearing about pensions@92,A bad back@97,Going out dancing@20
You'd do it for free|You'd want a fortune|Stroking puppies@2,Helping a friend move@30,Cleaning a sewer@88,Sleeping in a haunted house@64,Eating a live worm@80
Fine to share|Never share|An umbrella@6,Chips@22,Dessert@48,A bed@44,A password@78,A toothbrush@97`.split('\n').map(l=>{const[a,b,c]=l.split('|');return{a,b,c:c.split(',').map(x=>{const i=x.lastIndexOf('@');return[x.slice(0,i),+x.slice(i+1)]})}});
