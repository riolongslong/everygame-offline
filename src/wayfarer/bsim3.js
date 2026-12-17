const fs=require('fs');eval(['e1_world.js','e2_engine.js','e3_road.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+';global.API={newGame,newBattle,battleRound,powerOf,heroOf,BAL}');
const A=API;const cases=[[0,0,0,0,0],[0,0,2,2,0],[1,0,1,1,0],[2,0,1,1,1],[3,1,2,2,1],[4,2,3,2,2],[6,4,4,4,4],[2,0,1,1,3],[0,0,3,3,2]];
for(const dg of[1,2,3]){let line=`danger${dg}: `;for(const[g,v,atk,def,yr]of cases){let W=0,old=0,hurt=0;const N=1500;for(let i=0;i<N;i++){const S=A.newGame('normal');S.guards=g;S.vets=v;A.heroOf(S).sk.atk=atk;A.heroOf(S).sk.def=def;S.day=yr*120;
  const str=Math.round((5+dg*5+(yr)*2)*(0.8+Math.random()*.4)*(1+g*.1));const p=A.powerOf(S);old+=p/(p+str);const B=A.newBattle(S,{k:'bandits',str});let r=0;while(!B.over&&r<60){A.battleRound(S,B);r++}if(B.over==='won')W++;hurt+=100-S.hp}
  line+=`${(W/N*100).toFixed(0)}/${(old/N*100).toFixed(0)}(${(hurt/N).toFixed(0)}) `}console.log(line)}
