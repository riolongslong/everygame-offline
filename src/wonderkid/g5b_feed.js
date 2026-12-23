/* =================== THE LIVE COMMENTARY ===================
   Between your chances the match goes on: both teams build moves told over two to four lines, with real names from both squads, plus fouls, cards,
   changes, the weather, the crowd and how the game is going. Lines wait in M.q and are read out one at a time ([row, pause, what happens]).
   A goal stops everything for a moment and its bar flashes. Nothing here decides how many goals there are: g5_match.js does. */
const Cap=t=>t[0].toUpperCase()+t.slice(1);
/* a line this match hasn't used yet, while there are any left */
function fresh(list){M.used=M.used||{};let l=list.filter(x=>!M.used[x]);if(!l.length){list.forEach(x=>delete M.used[x]);l=list}const t=pick(l);M.used[t]=1;return t}
function cast(side){const us=side==='us',A=us?M.me:M.opp,B=us?M.opp:M.me,by=(t,ps,not)=>{const l=(t.sq||[]).filter(q=>ps.includes(q[1])&&lastN(q[0])!==not);return l.length?lastN(pick(l)[0]):pick(FN[G.lg]||FN.England)};
  const c=by(A,['MF','FW']),n=by(A,['FW','MF'],c);return{A:A.name,B:B.name,c,n,d:by(B,['DF']),m:by(B,['MF']),k:by(B,['GK']),b:by(A,['DF']),s:pick(['left','right'])}}
const fill=(t,x)=>Cap(t.replace(/\{(\w)\}/g,(_,k)=>x[k]));
const FEED={
 start:['{A} win it back in midfield and look forward.','{b} brings it out from the back, in no hurry at all.','{c} picks up a loose ball in the centre circle.','{A} are moving it nicely from side to side.','Long throw from the {s}, flicked on by {n}.','{c} drops deep, turns and has room to run.','{A} pour forward after a poor clearance from {d}.','{b} steps in front of his man and strides over halfway.','Quick free kick from {A}, and {B} are not set.','{c} wins a crunching tackle and the crowd roars.','{A} go long, and {n} does well to bring it down.','Twelve passes in a row now for {A}.'],
 build:['{c} slides it down the {s} for the full-back on the overlap.','{c} plays a one-two and bursts past {m}.','{n} holds off {d} with his back to goal and lays it off.','A clever little ball from {c} splits the defence.','It is worked out to the {s}, and there is space for a cross.','{c} drops a shoulder and leaves {m} on the grass.','{n} peels off to the back post, waving for it.','{c} looks up on the edge of the area…','They switch the play and {d} has to scramble across.','{n} nutmegs {d}! Lovely feet.'],
 shot:['{n} shoots from twenty yards…','{n} gets across his man and heads it…','{c} curls one towards the far corner…','{n} hits it on the half-volley…','{c} lets fly from distance…','The cross is whipped in, and {n} slides to meet it…','{n} wriggles through and pokes it goalwards…','{c} whips a free kick over the wall…'],
 miss:['Over the bar! He should have done better.','{k} gets down brilliantly and tips it round the post.','Off the post! {B} breathe again.','{d} throws himself in front of it. What a block!','Straight at {k}, who holds on.','Inches wide. {k} was beaten.','It clips the top of the bar and goes behind.','{k} spreads himself and saves with his legs.','Well wide. The away end enjoys that one.','{k} punches it clear under pressure.'],
 fizz:['{d} reads it and steps in.','The flag goes up. {n} strayed offside.','Overhit, and it runs out for a goal kick.','{d} heads it away at the near post.','{m} tracks back and nicks it off his toe.','{B} get everyone behind the ball and the move breaks down.','{k} comes off his line to claim it.'],
 goal:['GOAL! {n} finishes it off for {A}!','GOAL! {n} heads it in at the far post!','GOAL! {n} smashes it into the roof of the net!','GOAL! {n} rolls it into the bottom corner!','GOAL! {n} taps in from a yard out!','GOAL! {n} from the edge of the box. What a strike!','GOAL! {n} chips {k} and wheels away!'],
 after:['{c} gets the assist, and deserves plenty of the credit.','{k} had no chance with that.','{d} has his head in his hands.','{B} want offside, but the goal stands.','That had been coming.','The bench empties to join the celebrations.'],
 foul:['{m} catches {c} late. Free kick to {A}.','Shirt pull by {d} on {n}. The referee has a word.','{c} goes down under a heavy challenge, but he is fine to carry on.'],
 card:['Yellow card! {m} chops down {c} on the break.','{d} goes into the book for a lunge on {n}.','Yellow for {m}, who has been asking for it.'],
 corner:['Corner to {A}. {b} jogs up from the back.','{c} swings the corner in, but {k} claims it.','The corner is headed clear by {d}.','Short corner from {A}. It comes to nothing.'],
 mid:['It is scrappy in midfield. Neither side can keep hold of it.','{m} and {c} are having quite a battle in there.','The game has gone a little quiet.','Both managers are up and shouting.','{b} and {d} trade headers. This is a proper contest.','End to end stuff now!'],
 sub:['{A} make a change. Fresh legs up front.','A substitution for {A}: {n} comes on to a warm hand.','{A} change shape. They look to be going with two up top.'],
 crowd:['The home fans are in full voice.','A flare of singing from the away end.','You can hear the drums from here.','Groans around the ground as a pass goes astray.'],
 rain:['The ball skids off the wet turf.','The rain is getting heavier. It is slippery out there.'],snow:['The orange ball is out as the snow settles.','White breath, red ears. It is bitter out there.'],night:['Under the lights, this ground is something special.'],eve:['Long shadows across the pitch now.'],sun:['Lovely afternoon for it. A drinks break would not go amiss.'],
 lead:['{A} are happy to keep the ball and let the clock run.','{A} look comfortable with their lead.'],trail:['{A} are throwing men forward now. They need a goal.','Time is against {A}, and they know it.'],level:['All square, and it could go either way.','Next goal wins it, you feel.'],
 have:['{n} finds {w} in space.','{w} calls for it, and gets it.','It breaks to {w}!','{c} looks up and picks out {w}.','{w} steals in and wins it back.','Here is {w}, with room to run.','{b} fires it into the feet of {w}.','The crowd rises as {w} gets on the ball.']};
const Ln=(k,x)=>fill(fresh(FEED[k]),x);
const say=(t,side,wait,o)=>M.q.push([Object.assign({t,side},o),(wait||760)*.8]);
/* a move by one side: it ends in a goal, a shot or nothing */
function move(side,how){const x=cast(side),us=side==='us';say(Ln('start',x),side,780,{m:M.min});if(how==='goal'||Math.random()<.45)say(Ln('build',x),side,780);
  if(how==='fizz'){say(Ln('fizz',x),us?'them':'us',820);return}
  if(how==='shot'){say(Ln('shot',x),side,900);say(Ln('miss',x),us?'them':'us',900);return}
  const t=us?M.me:M.opp,q=t.sq&&wpick(t.sq,SW);if(q)x.n=lastN(q[0]);if(x.c===x.n)x.c=x.b;if(Math.random()<.5)say(Ln('shot',{...x,c:x.n}),side,900);
  M.q.push([{t:Ln('goal',x),side,m:M.min,g:1},GOALWAIT,()=>{if(q)(us?M.sc:M.sc2).push(q);if(us)M.us++;else M.them++;feedPaint(us);sfx(us?'cheer':'bad')}]);
  say(Ln('after',x),side,900)}
const GOALWAIT=2300;
function colour(){const side=Math.random()<.5?'us':'them',x=cast(side),df=(side==='us'?1:-1)*(M.us-M.them),r=Math.random(),late=M.min>58;
  const k=late&&r<.25?(df>0?'lead':df<0?'trail':'level'):late&&r<.4?'sub':r<.52?'foul':r<.62?'card':r<.76?'corner':r<.88?'mid':r<.95?'crowd':M.wx;if((k==='sub'||k==='card')&&(M.cnt=M.cnt||{})[k+side]>=2)return;(M.cnt=M.cnt||{})[k+side]=(M.cnt[k+side]||0)+1;
  const own=['foul','card','corner','sub','lead','trail'].includes(k);say(Ln(k,x),own?side:null,820,{m:M.min})}
/* the line that brings you into it */
const youLine=()=>fill(fresh(FEED.have),{...cast('us'),w:surname()});
/* read the next waiting line; true while there is one */
function feedNext(next){const q=M.q||(M.q=[]);if(!q.length)return false;const[r,wait,fn]=q.shift();if(typeof r.t==='function')r.t=r.t();if(fn)fn();feedPush(r);M.ft=setTimeout(next,M.ffAll?(r.g?500:14):M.ff?(r.g?1300:60):wait);return true}
