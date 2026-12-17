const fs=require('fs');eval(fs.readFileSync('d1_data.js','utf8')+fs.readFileSync('d2_sim.js','utf8')+';global.A={newBattle,step,think,ERAS,DIFF}');
const mode=process.argv[2]||'normal';
for(const m of [.6,.8,1,1.2]){A.DIFF.normal.ai=m;A.DIFF.normal.scale=0;let w=0,tt=0,st=0,eras=[];const N=10;for(let n=0;n<N;n++){const G=A.newBattle('normal');
  while(!G.over&&G.t<1800){A.step(G,1/30);if(Math.floor(G.t*2)!==Math.floor((G.t-1/30)*2))A.think(G,0)}if(G.over&&G.over.winner===0)w++;if(!G.over)st++;tt+=G.t;eras.push(G.sides[0].era+''+G.sides[1].era)}
 console.log('ai',m,'p0 wins',w,'stale',st,'avg min',(tt/N/60).toFixed(1),eras.join(' '))}
