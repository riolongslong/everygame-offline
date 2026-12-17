const fs=require('fs');eval(['e1_world.js','e2_engine.js','e3_road.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+';global.API={newGame,newBattle,battleRound,powerOf,heroOf,BAL}');
const A=API;const cases=[[0,0,10,0,0,0],[0,0,10,2,2,0],[1,0,12,1,1,0],[2,0,16,1,1,0],[3,1,22,2,2,1],[4,2,28,3,2,2],[6,4,40,4,4,4],[2,0,25,1,1,2],[0,0,20,3,3,1]];
for(const[H,D,Y]of [[5,.9,1],[5,.9,1.5],[6,.9,1.5],[5,.7,2],[4,.9,1.6]]){A.BAL.H=H;A.BAL.D=D;A.BAL.Y=Y;let line=`H${H} D${D} Y${Y}: `;
 for(const[g,v,str,atk,def,yr]of cases){let W=0,old=0;const N=1200;for(let i=0;i<N;i++){const S=A.newGame('normal');S.guards=g;S.vets=v;A.heroOf(S).sk.atk=atk;A.heroOf(S).sk.def=def;S.day=yr*120;
  const p=A.powerOf(S);old+=p/(p+str);const B=A.newBattle(S,{k:'bandits',str});let r=0;while(!B.over&&r<60){A.battleRound(S,B);r++}if(B.over==='won')W++}
  line+=`${(W/N*100).toFixed(0)}/${(old/N*100).toFixed(0)} `}console.log(line)}
