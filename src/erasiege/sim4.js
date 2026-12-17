const fs=require('fs');eval(fs.readFileSync('d1_data.js','utf8')+fs.readFileSync('d2_sim.js','utf8')+';global.A={newBattle,step,think,ERAS,DIFF}');
for(const d of['easy','normal','hard']){let w=0,l=0,tt=0;const N=12,ts=[];for(let n=0;n<N;n++){const G=A.newBattle(d);
  while(!G.over&&G.t<2400){A.step(G,1/30);if(Math.floor(G.t*2)!==Math.floor((G.t-1/30)*2))A.think(G,0)}if(G.over){if(G.over.winner===0)w++;else l++}tt+=G.t;ts.push(Math.round(G.t/60)+''+(G.over?G.over.winner===0?'W':'L':'-')+G.sides[0].era+G.sides[1].era)}
 console.log(d,'win',w,'lose',l,'avg',(tt/N/60).toFixed(1),ts.join(' '))}
