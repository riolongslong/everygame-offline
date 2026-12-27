/* The people in Pool's cup, and the achievements. What the shop sells is in looks.js and its screen in room.js. */
/* the cup. e: how much they miss compared with the level; h: how hard they hit; s: how much they like to play safe; q: their cue */
const FOLK=[
 {id:'party',n:'Party Animal',e:1.35,h:1.15,s:0,q:'candy',say:'Is it my go? It\'s always my go!'},
 {id:'punk',n:'The Punk',e:1.3,h:1.6,s:0,q:'fire',say:'I only know one speed.'},
 {id:'baller',n:'The Baller',e:1.2,h:1.1,s:.2,q:'ash',say:'Wrong ball, same confidence.'},
 {id:'chef',n:'The Chef',e:1.15,h:.9,s:.4,q:'maple',say:'Low and slow. That\'s the secret.'},
 {id:'tex',n:'Tex',e:1.05,h:1.1,s:.2,q:'rose',say:'Mighty fine table you got here.'},
 {id:'skipper',n:'The Skipper',e:1.05,h:.95,s:1,q:'navy',say:'I can wait all night.'},
 {id:'viking',n:'The Viking',e:1,h:1.35,s:0,q:'ash',say:'My ancestors broke bigger things.'},
 {id:'lady',n:'Lady Luck',e:.95,h:1,s:.5,q:'rose',say:'I meant to do that. All of it.'},
 {id:'ninja',n:'The Ninja',e:.9,h:.9,s:.8,q:'navy',say:'You didn\'t see that one, did you?'},
 {id:'wizard',n:'The Wizard',e:.85,h:1,s:.8,q:'neon',say:'Physics is just slow magic.'},
 {id:'roller',n:'High Roller',e:.8,h:1,s:1,q:'gold',say:'I own the table, actually.'}];
const ROUND=['Quarter-final','Semi-final','Final'],PRIZE=[20,40,120];
const newCup=lv=>{const f=FOLK.slice().sort(()=>Math.random()-.5).slice(0,7).sort((a,b)=>b.e-a.e).map(q=>FOLK.indexOf(q));
  /* people get harder as you go: the weakest first, the best on the other side of the draw */
  return{lv,at:0,r:[[-1,f[0],f[2],f[3],f[1],f[5],f[4],f[6]]],out:false,won:false}};
const cupFoe=c=>FOLK[c.r[c.at][c.r[c.at].indexOf(-1)^1]];
/* you won or lost your match: play the others and move on */
function cupNext(c,win){const now=c.r[c.at],nx=[];for(let i=0;i<now.length;i+=2){const a=now[i],b=now[i+1];if(a===-1||b===-1)nx.push(win?-1:a===-1?b:a);else{const x=FOLK[a].e,y=FOLK[b].e;nx.push(Math.random()<y*y/(x*x+y*y)?a:b)}}
  c.r.push(nx);if(!win)c.out=true;else if(nx.length===1)c.won=true;else c.at++}
const ACH=[['first','Chalked up','Win a game against the computer.',25],['hard','Hustler','Beat the computer on Hard.',75],['cup','Cup night','Win the Back Room Cup.',75],['run5','On a roll','Pot five in a row in one turn.',50],['clear','Clean sweep','Pot all seven of yours and the black in one turn.',150],['tricks','Show-off','Do all twelve trick shots.',100],['kit','Kitted out','Own twenty things from the Cue Room.',50],['streak','Table\'s yours','Win five in a row against the computer.',75]];
