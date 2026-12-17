const fs=require('fs');eval(fs.readFileSync('d1_data.js','utf8')+fs.readFileSync('d2_sim.js','utf8')+';global.A={newBattle,step,think,ERAS}');
for(const diff of['easy','normal','hard']){let res=[];for(let n=0;n<12;n++){const G=A.newBattle(diff);let eraT=[[],[]];let last=[0,0];
  while(!G.over&&G.t<2400){A.step(G,1/30);if(Math.floor(G.t*2)!==Math.floor((G.t-1/30)*2))A.think(G,0);for(const s of[0,1])if(G.sides[s].era!==last[s]){eraT[s].push(Math.round(G.t));last[s]=G.sides[s].era}}
  res.push({w:G.over?G.over.winner:'-',t:Math.round(G.t),era:G.sides.map(s=>s.era),e0:eraT[0].join('/'),e1:eraT[1].join('/'),units:G.sides.map(s=>s.stats.spawned)})}
 console.log(diff,'p0 wins',res.filter(r=>r.w===0).length,'/',res.length);for(const r of res.slice(0,5))console.log(JSON.stringify(r))}
