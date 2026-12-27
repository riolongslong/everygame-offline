/* What chips can buy in Pool (looks only, never an advantage), the people in the cup, and the records. */
const CUES={
 ash:{n:'House cue',c:0,d:'A bit bent. Aren\'t we all.',s:['#f0d8a8','#d8b47a','#9a7240'],b:'#1a0e06',i:'#d8b47a',r:'#c8a23a'},
 maple:{n:'Maple',c:250,d:'Pale, straight and quietly smug.',s:['#fbeed2','#ecd2a0','#b48d58'],b:'#7a4a24',i:'#f4e2bc',r:'#e9e3d5'},
 rose:{n:'Rosewood',c:500,d:'Smells faintly of Sunday best.',s:['#f0d0a0','#d5a870','#92683a'],b:'#5c1620',i:'#e8b44c',r:'#e8b44c'},
 navy:{n:'Midnight',c:800,d:'Dark blue with a silver ring.',s:['#cfd6e4','#98a5bf','#5a657e'],b:'#0e1a3c',i:'#8fb4ff',r:'#dfe6f2'},
 candy:{n:'Seaside rock',c:1200,d:'The word goes all the way through.',s:['#fff4f6','#ffd9e0','#d89aa6'],b:'#f04a78',i:'#fff',r:'#fff',w:'#f04a78'},
 fire:{n:'Hot stuff',c:1800,d:'Leaves scorch marks on the chalk.',s:['#ffd27a','#ff8a2a','#a83408'],b:'#2a0a04',i:'#ff5a1c',r:'#ffcf4a',w:'#ff4a14'},
 neon:{n:'Neon',c:2600,d:'Hums a little when nobody is talking.',s:['#c8fff4','#3affd0','#0c9a80'],b:'#12081e',i:'#ff3ad0',r:'#ff3ad0',g:'#3affd0'},
 gold:{n:'The Golden Arm',c:5000,d:'Far too heavy. Worth it.',s:['#fff2b8','#f0c040','#9a6c10'],b:'#3b2503',i:'#fff2b8',r:'#fff',g:'#ffd860'}};
const CLOTHS={
 green:{n:'Pub green',c:0,d:'The one you grew up with.',a:'#1f6b45',b:'#185638'},
 blue:{n:'Match blue',c:300,d:'As seen on television.',a:'#1d6a9a',b:'#14506f'},
 wine:{n:'Burgundy',c:450,d:'Hides a spill.',a:'#7a2236',b:'#5a1626'},
 plum:{n:'Plum',c:600,d:'Rich, and knows it.',a:'#57307a',b:'#40225c'},
 slate:{n:'Slate',c:800,d:'Moody. Goes with everything.',a:'#46505e',b:'#333b47'},
 sand:{n:'Desert',c:1100,d:'Never get sand in the pockets.',a:'#a8834e',b:'#866638'},
 pink:{n:'Flamingo',c:1500,d:'You will not lose this table.',a:'#c2487c',b:'#98325e'}};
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
const ACH=[['first','Chalked up','Win a game against the computer.',25],['hard','Hustler','Beat the computer on Hard.',75],['cup','Cup night','Win the Back Room Cup.',75],['run5','On a roll','Pot five in a row in one turn.',50],['clear','Clean sweep','Pot all seven of yours and the black in one turn.',150],['tricks','Show-off','Do all twelve trick shots.',100],['streak','Table\'s yours','Win five in a row against the computer.',75]];
