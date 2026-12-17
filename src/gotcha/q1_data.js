/* ===================== GOTCHA!: the questions ===================== */
/* t: mc (pick one), clickq (tap something in the question), type, wait, mash, react, maze, order, memory, multi, dodge, dot, drag, evens
   a: answers, c: index of the right one, bomb: seconds on the clock, h: the hint */
const QS=[
{t:'mc',q:'How many legs does a spider have?',a:['6','8','10','Too many'],c:1,h:'Not every question is a trick. This one is just a question.'},
{t:'mc',q:'Which is heavier: a kilo of feathers or a kilo of bricks?',a:['The feathers','The bricks','They weigh the same','The kilo'],c:2,h:'A kilo is a kilo.'},
{t:'clickq',q:'Tap the word <b data-hit>cheese</b>.',a:['Cheddar','Brie','Stilton','Gouda'],h:'None of the answers says the word you were asked for. Look up.'},
{t:'mc',q:'Quick! Tap the green button.',a:['RED','GREEN','BLUE','YELLOW'],c:0,col:['#2fbf4a','#e23b3b','#f2c230','#3b7be2'],h:'Read the colours, not the words.'},
{t:'mc',q:'How many sides does a circle have?',a:['None','One','Two: inside and outside','Circles are shy'],c:2,h:'Think about the inside.'},
{t:'type',q:'Spell <b>QUICK</b> backwards. Quickly.',acc:['kciuq'],bomb:9,h:'K first.'},
{t:'wait',q:'Do not touch anything.',sec:5,decoy:'PRESS ME',h:'Hands off. Wait for it.'},
{t:'mc',q:'What is the capital of France?',a:['Paris','London','F','Lyon'],c:2,h:'Capital as in capital letter.'},
{t:'dot',q:'Tap the smallest thing on the screen.',a:['A','b','c','i'],h:'Smaller than a letter. Look at the corners of the card.'},
{t:'mash',q:'Tap the button 25 times before the time runs out!',n:25,sec:5,h:'Use two fingers.'},
{t:'mc',q:'Which month has 28 days?',a:['February','All of them','None of them','Only in leap years'],c:1,h:'Every month has at least 28.'},
{t:'clickq',q:'Find the answer.',a:['Not here','Nope','Try again','Cold'],hit:'num',h:'The answer is the question number.'},
{t:'mc',q:'A red house is made of red bricks. A blue house is made of blue bricks. What is a greenhouse made of?',a:['Green bricks','Glass','Plants','Grass'],c:1,h:'A greenhouse is not a green house.'},
{t:'maze',q:'Drag the ball to the flag without touching the walls.',lv:0,h:'Slow and steady. Lift your finger and the ball stays put.'},
{t:'type',q:'Type the colour of this word: <b style="color:#f08a1c">BLUE</b>',acc:['orange'],h:'The colour, not the word.'},
{t:'order',q:'Tap the numbers from biggest to smallest.',a:['12','7','30','0.5'],ord:[2,0,1,3],h:'Thirty is the biggest.'},
{t:'mc',q:'Which of these is not a fruit?',a:['Tomato','Banana','Carrot','Apple'],c:2,h:'Tomatoes have seeds inside. Carrots are roots.'},
{t:'mc',q:'What is 9 + 10?',a:['19','21','910','1'],c:0,h:'Sometimes the obvious answer is the right one.'},
{t:'mc',q:'Which is bigger: 0.5 or 0.25?',a:['0.25','0.5','The same','Neither'],c:1,bomb:4,h:'Half is more than a quarter.'},
{t:'mc',q:'Tap the answer that is moving.',a:['Me','No, me','Over here','Pick me'],c:3,wiggle:3,h:'Watch closely. One of them is shuffling its feet.'},
{t:'mc',q:'How many letters are in "the alphabet"?',a:['26','11','8','A lot'],c:1,h:'Count the letters in the words "the alphabet".'},
{t:'react',q:'Tap the light the moment it turns green.',h:'Wait for green. Tapping on red counts as a mistake.'},
{t:'mc',q:'What goes up but never comes down?',a:['A balloon','Your age','Rain','A rocket'],c:1,h:'It goes up every birthday.'},
{t:'multi',q:'Tap the odd one out.',grid:['🐟','🐟','🐟','🐟','🐠','🐟','🐟','🐟','🐟'],ok:[4],h:'One fish is fancier than the rest.'},
{t:'type',q:'What has keys but cannot open a single lock?',acc:['piano','a piano','keyboard','a keyboard'],h:'It makes music.'},
{t:'dodge',q:'Tap YES to carry on.',a:['No','Nope','YES','Nah'],c:2,h:'It runs away. Corner it, or try tapping where it is going.'},
{t:'mc',q:'How many times can you take 5 away from 25?',a:['5','Once','For ever','Zero'],c:1,h:'After the first time, it is not 25 any more.'},
{t:'memory',q:'Remember these numbers.',seq:'7 3 9 1',ask:'What was the third number?',a:['7','3','9','1'],c:2,h:'Seven, three, then…'},
{t:'mc',q:'Which button is the biggest?',a:['BIG','BIGGER','BIGGEST','tiny'],c:3,sizes:[.8,.9,1,1.7],h:'Look at the buttons, not the words.'},
{t:'multi',q:'Tap all the circles, then tap DONE.',grid:['●','■','▲','●','◆','●','■','●','▲'],ok:[0,3,5,7],done:1,h:'There are four.'},
{t:'mc',q:'In a race, you overtake the person in second place. What place are you in now?',a:['First','Second','Third','Last'],c:1,h:'You took their place.'},
{t:'evens',q:'Tap an even number!',bomb:5,h:'Even numbers end in 0, 2, 4, 6 or 8.'},
{t:'mc',q:'What is in the middle of "water"?',a:['T','A','Ice','E'],c:0,h:'W-A-T-E-R.'},
{t:'drag',q:'Feed the mouse.',h:'Drag the cheese onto the mouse.'},
{t:'mc',q:'How many of these answers say "three"?',a:['three','three','two','one'],c:2,h:'Count them.'},
{t:'mc',q:'What is wrong with this sentence?<br><i>"Paris in the<br>the spring"</i>',a:['Nothing','It has "the" twice','Paris is spelt wrong','It should be summer'],c:1,h:'Read every word on its own.'},
{t:'maze',q:'Same again, but the walls have moved.',lv:1,h:'Go round the long way.'},
{t:'mc',q:'What can you catch but not throw?',a:['A ball','A cold','A fish','A bus'],c:1,h:'Achoo.'},
{t:'mc',q:'Which of these is upside down?',a:['?','?','¿','?'],c:2,h:'One of them has its dot on top.'},
{t:'mc',q:'Last one. What is the name of this game?',a:['Quiz Time','Brain Buster','Gotcha!','Pop Quiz'],c:2,bomb:6,h:'It is written at the top.'}];
const DIFF={easy:{n:'Easy',lives:5,skips:5,hints:5,check:10,time:1.5},normal:{n:'Normal',lives:3,skips:3,hints:3,check:20,time:1},hard:{n:'Hard',lives:3,skips:1,hints:1,check:0,time:.8}};
const ACH=[['ten','Warming up','Reach question 10',10],['half','Halfway','Reach question 20',15],['easy','Gotcha (easy)','Finish on Easy',20],['normal','Gotcha (normal)','Finish on Normal',40],['hard','Gotcha (hard)','Finish on Hard',80],['noskip','No shortcuts','Finish without skipping',40],['nohint','On my own','Finish without a hint',40],['fast','Quick draw','React in under 0.3 seconds',15],['mash','Button masher','Finish the tapping question with time to spare',10]];
const WRONG=['GOTCHA!','NOPE!','OOF!','NOT QUITE!','HA!','WRONG!','TRY AGAIN!'];
const QUIPS=['That was a trick. Probably.','The mascot is laughing at you.','So close. Not really.','Have another go.','Read it again. Slowly.','Even the question is embarrassed.'];
