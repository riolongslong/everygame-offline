const fs=require('fs');eval(fs.readFileSync('d1_data.js','utf8')+fs.readFileSync('d2_sim.js','utf8')+';global.A={newBattle,step,think,ERAS,DIFF,unitDef}');
A.DIFF.normal.ai=1.2;const G=A.newBattle('normal');
while(G.t<1500){A.step(G,1/30);if(Math.floor(G.t*2)!==Math.floor((G.t-1/30)*2))A.think(G,0);
 if(Math.abs(G.t%300)<1/30){console.log('t',Math.round(G.t),G.sides.map(s=>({gold:Math.round(s.gold),era:s.era,hp:Math.round(s.base.hp),tur:s.turrets.map(t=>t.era+''+t.idx).join(','),q:s.queue.length,kills:s.stats.kills,spawn:s.stats.spawned})));
  console.log(' units',G.units.filter(u=>u.hp>0).map(u=>u.side+':'+A.unitDef(u.era,u.idx).id+'@'+Math.round(u.x)).join(' '))}}
