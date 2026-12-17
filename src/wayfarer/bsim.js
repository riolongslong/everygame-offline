const fs=require('fs');global.window={};eval(['e1_world.js','e2_engine.js','e3_road.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+';global.API={newGame,newBattle,battleRound,powerOf,heroOf,ROADMAP,bandits}');
const A=API;
function trial(g,v,str,atk,def,yr){let W=0,old=0,hp=0;const N=3000;for(let i=0;i<N;i++){const S=A.newGame('normal');S.guards=g;S.vets=v;A.heroOf(S).sk.atk=atk;A.heroOf(S).sk.def=def;S.day=yr*120;
  const p=A.powerOf(S);old+=p/(p+str);const B=A.newBattle(S,{k:'bandits',str});let r=0;while(!B.over&&r<40){A.battleRound(S,B);r++}if(B.over==='won')W++;hp+=100-S.hp}
  console.log(`g${g} v${v} str${str} atk${atk} def${def} y${yr}: new ${(W/N*100).toFixed(0)}% old ${(old/N*100).toFixed(0)}% avgHurt ${(hp/N).toFixed(0)}`)}
trial(0,0,10,0,0,0);trial(0,0,10,2,2,0);trial(1,0,12,1,1,0);trial(2,0,16,1,1,0);trial(3,1,22,2,2,1);trial(4,2,28,3,2,2);trial(6,4,40,4,4,4);trial(2,0,25,1,1,2);
