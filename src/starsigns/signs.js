/* ---------- the twelve signs ----------
   d: first and last day [month, day, month, day]. el element, pl ruling planet (alt: the older or other answer, never used as a wrong option), em emblem.
   v: loose clues (what they are like), s: stronger ones, r: riddles that give it away. All said by a guest, in their own words.
   st: the stars, simplified, on a 100 by 100 sky; ln: which to join. me: what the sign is known for. day: lines for its daily reading. */
const SIGNS=[
{id:'aries',n:'Aries',d:[3,21,4,19],el:'Fire',pl:'Mars',em:'Ram',me:'Bold, quick and first through the door.',
 v:["I said I'd wait in the queue. I did not wait in the queue.","I started three hobbies this month. Finished? Don't be silly.","I press the lift button more than once. It helps.","I'll apologise in a minute. I'm still winning this argument."],
 s:["I have to be first. First in line, first to the bar, first in the zodiac.","My planet is the red one, named after a god of war."],
 r:["My emblem has curly horns and headbutts things.","I turn up on the first day of the zodiac year, just as spring begins."],
 st:[[14,34],[50,40],[72,56],[78,70]],ln:[[0,1],[1,2],[2,3]],
 day:["Someone will tell you to slow down. Nod politely and be there before them.","A quick yes today beats a perfect plan next week.","Pick one battle. One. You know which."]},
{id:'taurus',n:'Taurus',d:[4,20,5,20],el:'Earth',pl:'Venus',em:'Bull',me:'Loyal, steady and very serious about lunch.',
 v:["I've had the same order at the same café for nine years.","Is there food at this thing? Nobody mentioned food.","I bought the expensive blanket and I'd do it again.","You can't rush me. People have tried."],
 s:["They call me stubborn. I call it being right, slowly.","I'm the comfy earth sign ruled by the planet of love."],
 r:["Don't wave anything red at me. Actually, do, I can't be bothered to get up.","My emblem has horns and hates china shops."],
 st:[[14,14],[10,44],[48,42],[44,60],[56,66],[64,58],[78,74],[92,86]],ln:[[0,2],[1,3],[2,5],[3,4],[4,5],[5,6],[6,7]],
 day:["Treat yourself, then stop at one. Fine, two.","Someone wants a quick answer. Let them wait for a good one.","A small comfort fixes most of today."]},
{id:'gemini',n:'Gemini',d:[5,21,6,20],el:'Air',pl:'Mercury',em:'Twins',me:'Chatty, curious and in two minds about everything.',
 v:["I have forty tabs open and I'm reading all of them.","I replied in my head. That counts, doesn't it?","I know a little about everything. Ask me. Go on, ask me.","I changed my outfit twice on the way here."],
 s:["I agree with me. Then again, I also disagree with me.","I'm the air sign ruled by Mercury, the messenger."],
 r:["There are two of us in my picture and we never stop talking.","My two brightest stars are called Castor and Pollux."],
 st:[[34,12],[18,24],[56,38],[78,44],[40,54],[54,66],[74,80]],ln:[[0,1],[0,2],[2,3],[1,4],[4,5],[5,6]],
 day:["Text back the person you replied to in your head.","Two good ideas turn up at once. Write both down.","Ask one more question than usual. The answer is worth it."]},
{id:'cancer',n:'Cancer',d:[6,21,7,22],el:'Water',pl:'Moon',em:'Crab',me:'Caring, homely and tougher than they look.',
 v:["I brought snacks for everyone. And a spare jumper.","I remember exactly what you said in 2016.","Lovely party. When can we go home?","I'm not crying, I just really like this advert."],
 s:["Hard on the outside, soft on the inside. Mind the edges.","My mood changes with the Moon, and the Moon is in charge of me."],
 r:["I walk sideways and I never travel without my shell.","I've got pincers and I live at the seaside."],
 st:[[48,12],[50,42],[52,56],[24,84],[82,86]],ln:[[0,1],[1,2],[2,3],[2,4]],
 day:["Home is the right answer tonight.","Somebody needs the kind of help only you notice.","Say it out loud. They can't read your shell."]},
{id:'leo',n:'Leo',d:[7,23,8,22],el:'Fire',pl:'Sun',em:'Lion',me:'Warm, generous and ready for their close-up.',
 v:["Is this my best side? Trick question, they all are.","I brought my own entrance music.","I planned your birthday. It's slightly about me.","Compliments? I'll take them now, thank you."],
 s:["Everything goes round my ruler. I mean that literally.","Big heart, big hair, bigger entrance."],
 r:["I'm the king of the jungle and I've got the mane to prove it.","My emblem roars and sleeps twenty hours a day."],
 st:[[80,72],[80,54],[68,42],[70,26],[84,16],[94,26],[32,38],[32,60],[10,56]],ln:[[0,1],[1,2],[2,3],[3,4],[4,5],[2,6],[6,7],[7,0],[6,8],[7,8]],
 day:["All eyes on you. Act surprised.","Give the compliment first today. It comes back bigger.","Your good mood is catching. Spread it about."]},
{id:'virgo',n:'Virgo',d:[8,23,9,22],el:'Earth',pl:'Mercury',em:'Maiden',me:'Thoughtful, precise and holding the only pen.',
 v:["I made a list of my lists. It's in the lists folder.","You've got a tiny thread on your sleeve. Sorry. Got it.","I read the instructions. All of them. For fun.","I arrived ten minutes early to be on time."],
 s:["I'm the tidy earth sign. Alphabetical, if you must know.","Mercury runs me, and I've colour-coded his diary."],
 r:["My picture is a young woman holding an ear of wheat.","My brightest star is Spica, and I'm the maiden of the sky."],
 st:[[46,88],[48,66],[62,52],[78,46],[94,36],[50,38],[46,16],[30,56],[12,52]],ln:[[0,1],[1,2],[2,3],[3,4],[2,5],[5,6],[1,7],[7,8]],
 day:["Leave one thing imperfect. Watch nothing happen.","The detail everyone missed is yours to find.","Tick off the small job first. The big one shrinks."]},
{id:'libra',n:'Libra',d:[9,23,10,22],el:'Air',pl:'Venus',em:'Scales',me:'Charming, fair and still choosing a starter.',
 v:["I can't decide. You choose. No, not that one.","I liked both your outfits equally. I'd like that noted.","Can we all just get along? I'll do the seating plan.","I've been looking at this menu since Tuesday."],
 s:["On one hand, yes. On the other hand, also yes.","I'm the air sign ruled by Venus, and I look it."],
 r:["I'm the only sign whose emblem isn't alive.","I weigh everything up. It's rather my job."],
 st:[[62,48],[40,22],[22,44],[68,86],[20,80]],ln:[[0,1],[1,2],[0,2],[0,3],[2,4]],
 day:["Both options are fine. Flip a coin and enjoy it.","Somebody needs a peacemaker. Charge them a coffee.","Beauty turns up somewhere ordinary today."]},
{id:'scorpio',n:'Scorpio',d:[10,23,11,21],el:'Water',pl:'Pluto',alt:'Mars',em:'Scorpion',me:'Intense, loyal and already knows your secret.',
 v:["I know what you did. I'm not cross. I just know.","I'll tell you a secret when you've earned one.","I don't hold grudges. I file them.","I stared at the kettle and it boiled."],
 s:["I'm a water sign, but nobody goes paddling near me.","Mysterious? I'd tell you, but then I wouldn't be."],
 r:["Mind my tail. There's a sting in it.","My red heart star is called Antares."],
 st:[[84,12],[92,26],[94,42],[74,34],[66,44],[56,62],[52,80],[40,90],[24,88],[14,76],[22,64]],ln:[[0,1],[1,2],[1,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10]],
 day:["You were right about that. Say nothing. Enjoy it.","Trust somebody with a small thing today.","Let one old grudge retire."]},
{id:'sagittarius',n:'Sagittarius',d:[11,22,12,21],el:'Fire',pl:'Jupiter',em:'Archer',me:'Cheerful, honest and halfway to the airport.',
 v:["I booked a flight. Where to? Not sure yet.","I say what I think, then I find out what I thought.","My bag's always packed. Mostly with odd socks.","I got lost on the way here and had a brilliant time."],
 s:["I'm a fire sign ruled by the biggest planet going.","Aim high, run fast, explain later."],
 r:["I'm half horse and I never go out without my bow.","My stars look like a teapot. My emblem has a bow and arrow."],
 st:[[88,58],[68,54],[64,80],[58,32],[42,44],[32,34],[18,48],[28,66]],ln:[[0,1],[0,2],[1,2],[1,3],[3,4],[1,4],[4,5],[5,6],[6,7],[7,4],[7,2]],
 day:["Take the long way. That's where the story is.","Your honesty is welcome today. Wrap it nicely.","Say yes to the plan with the fewest details."]},
{id:'capricorn',n:'Capricorn',d:[12,22,1,19],el:'Earth',pl:'Saturn',em:'Sea-goat',me:'Patient, driven and quietly very funny.',
 v:["I've got a five-year plan. This is on page three.","I'm relaxing at four o'clock. For twenty minutes.","I was forty when I was seven.","I'll celebrate when it's finished. And checked."],
 s:["I'm the earth sign that climbs, one sensible step at a time.","My planet is the one with the rings."],
 r:["Goat at the front, fish at the back. It works, don't question it.","I was born around New Year, and I was already organised."],
 st:[[90,22],[84,36],[68,72],[56,84],[30,66],[8,42],[34,46],[56,46]],ln:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,1]],
 day:["You're further up the hill than you think. Look down once.","Take the break. Put it in the diary if you must.","A dry joke of yours lands perfectly."]},
{id:'aquarius',n:'Aquarius',d:[1,20,2,18],el:'Air',pl:'Uranus',alt:'Saturn',em:'Water carrier',me:'Original, friendly and a bit ahead of the rest of us.',
 v:["I invented something. It does toast and also the weather.","Rules? Oh, I thought those were suggestions.","I care about everyone. I'll reply to none of them.","I liked that band before they existed."],
 s:["Everyone thinks I'm a water sign. I'm air. It's a whole thing.","I'm from the future and it's lovely there."],
 r:["I carry a big jug and I'm always pouring.","There's water in my name and in my jug, but not in my element."],
 st:[[94,42],[72,38],[50,24],[40,32],[30,24],[24,38],[18,58],[36,62],[46,86]],ln:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[3,7],[7,8]],
 day:["Your odd idea is the good one.","Do it differently, then write down how.","A friend needs your strange advice."]},
{id:'pisces',n:'Pisces',d:[2,19,3,20],el:'Water',pl:'Neptune',alt:'Jupiter',em:'Fish',me:'Dreamy, kind and somewhere else entirely.',
 v:["Sorry, I was daydreaming. Did we start?","I felt your bad day from across the street.","I left the house for milk and came back with a painting.","I had a dream about this. You were a lamp."],
 s:["I'm the last sign in the zodiac. I got distracted on the way.","My planet is Neptune. Deep, blue and a long way off."],
 r:["There are two of us, swimming in opposite directions.","I've got fins. Two sets."],
 st:[[12,86],[22,58],[30,32],[20,14],[40,14],[40,76],[62,70],[78,62],[92,68],[90,84],[76,84]],ln:[[0,1],[1,2],[2,3],[3,4],[4,2],[0,5],[5,6],[6,7],[7,8],[8,9],[9,10],[10,6]],
 day:["Follow the daydream for ten minutes. Set an alarm.","Your kindness gets noticed today.","Bring a list. You will still forget one thing."]}];
/* line drawings of the glyphs, on a 40 by 40 square */
const GLYPH={aries:'M20 35V17C20 8 7 4 6 13c0 4 3 6 5 5M20 17c0-9 13-13 14-4 0 4-3 6-5 5',taurus:'M7 5c3 9 8 11 13 11s10-2 13-11M20 16a9.5 9.5 0 1 0 .1 0z',gemini:'M8 6c8 4 16 4 24 0M8 34c8-4 16-4 24 0M15 9v22M25 9v22',cancer:'M34 13C27 6 13 6 7 14M12 12a5 5 0 1 0 .1 0zM6 27c7 7 21 7 27-1M28 28a5 5 0 1 0-.1 0z',leo:'M12 19a5 5 0 1 0 .1 0zM16 21C12 12 14 5 21 5s10 6 7 13-5 13 0 15c3 1 5-1 6-3',virgo:'M5 8c4 0 4 3 4 6v17M9 14c1-7 8-7 8 0v17M17 14c1-7 8-7 8 0v14c0 5 3 7 7 8M25 17c3-5 9-3 8 3-1 7-7 12-12 14',libra:'M6 34h28M6 27h9c-9-7-5-19 5-19s14 12 5 19h9',scorpio:'M4 8c4 0 4 3 4 6v17M8 14c1-7 8-7 8 0v17M16 14c1-7 8-7 8 0v14c0 5 4 6 11 4M31 27l5 5-6 5',sagittarius:'M7 34L33 7M19 7h14v14M11 17l12 12',capricorn:'M5 8c5 0 6 5 6 10v10M11 17c1-10 10-10 10-1v11c0 6-3 9-7 9M21 25c2-6 12-6 12 1s-9 8-12 2',aquarius:'M4 17l6-6 5 6 6-6 5 6 5-6 5 6M4 28l6-6 5 6 6-6 5 6 5-6 5 6',pisces:'M10 5c7 9 7 21 0 30M30 5c-7 9-7 21 0 30M7 20h26'};
const EL={Fire:'#ff7a45',Earth:'#8fc26a',Air:'#ffd97a',Water:'#6fc3f2'},ELW={Fire:'the fire signs',Earth:'the earth signs',Air:'the air signs',Water:'the water signs'};
const BY={};SIGNS.forEach((s,i)=>{s.i=i;BY[s.id]=s});
const MON=['January','February','March','April','May','June','July','August','September','October','November','December'],ML=[31,29,31,30,31,30,31,31,30,31,30,31];
const signOn=(m,d)=>SIGNS.find(s=>{const[a,b,c,e]=s.d;return m===a&&d>=b||m===c&&d<=e});
const dates=s=>`${s.d[1]} ${MON[s.d[0]-1].slice(0,3)} – ${s.d[3]} ${MON[s.d[2]-1].slice(0,3)}`;
/* what Elira says of the day, the same for everybody */
const DAYS=["The sky is in a good mood and frankly so am I.","Bit of a slow start up there today. Have a biscuit.","Everything lines up nicely after lunch.","The stars are being cryptic. I'm not: wear the good shoes.","A day for finishing things. Or starting them. One of those.","There's a nice surprise about. Try to look surprised.","Keep your phone charged and your opinions ready.","Today rewards the brave and the mildly nosy.","Tidy one corner and the rest of the day behaves itself.","Somebody is thinking of you. Fondly, I checked.","Good light today. Take the photo.","Not a day for big speeches. A day for snacks."];
const LOVE=["Say the nice thing instead of just thinking it.","A message from an old friend is worth answering.","Listen a bit longer than usual. There's more.","Make the plan. They're waiting for you to.","Laugh first today. Everyone else will follow.","Don't read into the full stop. It's just a full stop.","Give somebody your whole attention for ten minutes.","The answer is yes, if you ask nicely."];
const WORK=["Do the dull job first and feel smug by noon.","Ask for help. It's quicker and people like it.","Your idea is better than you're making it sound.","Put it down for an hour. It'll look easier.","A small bargain is out there. Not the big one.","Check it twice, send it once.","Somebody finally notices the work you put in.","Leave on time. The stars insist."];
const HUES=['coral','sky blue','gold','forest green','cream','plum','tomato red','sea green','silver','peach','navy','lilac'];
