/* Trick shots. w: the white; b: balls [colour, x, y]; pot: which of them must go in (or many: how many of any); rail: cushions the white must touch first;
   home: [x, y, radius] where the white must stop; still: balls that must not be potted. The answers in tricks_a.js come from src/pool/solve.js, which must be run after any change here. */
const TRICKS=[
 {n:'Straight and true',d:'Pot the red in the top corner.',lv:0,w:[25,50],b:[['red',14.5,28]],pot:[0]},
 {n:'Thin slice',d:'Just brush the red to send it into the middle.',lv:0,w:[34,84],b:[['red',14,52]],pot:[0]},
 {n:'Stop right there',d:'Pot the red and stop the white in the ring.',lv:0,w:[35,50.8],b:[['red',20,50.3]],pot:[0],home:[23,50.4,4.5]},
 {n:'Two for one',d:'Pot both reds with one shot.',lv:0,w:[21.6,69.5],b:[['red',48.4,49.4],['red',46.9,3.8]],pot:[0,1]},
 {n:'The handshake',d:'Hit the yellow so that it knocks the red in.',lv:1,w:[28,66],b:[['yel',17.5,38],['red',9.4,20.5]],pot:[1]},
 {n:'Round the houses',d:'Off a cushion first, then pot the red.',lv:1,w:[25,80],b:[['red',3.6,50],['black',14,65],['black',16.6,66],['black',11.4,64],['black',19.2,67],['black',8.8,63]],pot:[0],rail:1,still:[1,2,3,4,5]},
 {n:'Come back here',d:'Pot the red, then spin the white back into the ring.',lv:1,w:[25,38],b:[['red',12.8,19.5]],pot:[0],home:[29,45,8]},
 {n:'The night train',d:'Four in a line. Pot the last one.',lv:1,w:[34,70],b:[['yel',18.2,33.6],['yel',16.95,31.1],['yel',15.7,28.65],['red',14.45,26.2]],pot:[3],still:[0,1,2]},
 {n:'After you',d:'Pot the yellow, then follow it with the white and pot the red.',lv:2,w:[25,64],b:[['yel',9,50],['red',4,4]],pot:[0,1]},
 {n:'Off the wall',d:'Bounce the black off a cushion and in.',lv:2,w:[17.4,70.6],b:[['black',25.2,70.7],['red',23.2,60.7],['red',20.3,61.8],['red',17.4,62.9],['red',14.5,64]],pot:[0],still:[1,2,3,4],bank:1},
 {n:'Hat-trick',d:'Three reds, three pockets, one shot.',lv:2,w:[15.2,60.4],b:[['red',22,42.4],['red',24.8,42.4],['red',3.3,97.1]],pot:[0,1,2]},
 {n:'Firework',d:'Pot at least three of these six at once.',lv:2,w:[22,56.1],b:[['red',23.6,43.2],['yel',26.4,43.2],['yel',3.2,3.1],['red',45.8,3],['red',2.2,49.8],['yel',48,50]],pot:[],many:3}];
const trickBalls=t=>{const B=[{id:0,x:t.w[0],y:t.w[1],c:'white'}];t.b.forEach((q,i)=>B.push({id:i+1,x:q[1],y:q[2],c:q[0]}));return B.map(b=>({...b,vx:0,vy:0,rx:0,ry:0,s:0,in:false}))};
/* did it come off? o: what happened, as imagine() says it. Returns '' for yes, or what went wrong */
function trickMiss(t,o){const w=o.balls[0];if(o.cueIn)return 'The white went in.';if(!o.first)return 'You missed everything.';
  if(t.still&&t.still.some(i=>o.potted.some(b=>b.id===i+1)))return 'The wrong ball went in.';if(t.rail&&o.before<t.rail)return 'You need a cushion first.';
  const n=t.pot.filter(i=>!o.potted.some(b=>b.id===i+1)).length;if(n)return n===t.pot.length?'It stayed out.':n===1?'So close. One stayed up.':`${n} stayed up.`;
  if(t.many&&o.potted.length<t.many)return `${o.potted.length} in. You need ${t.many}.`;
  if(t.bank&&!o.banked)return 'It has to come off a cushion.';
  if(t.home&&Math.hypot(w.x-t.home[0],w.y-t.home[1])>t.home[2])return 'The white has to stop in the ring.';return ''}
if(typeof module!=='undefined')module.exports={TRICKS,trickBalls,trickMiss};
