const fs=require('fs');eval(['e1_world.js','e2_engine.js','e3_road.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+';global.API={newGame,startTrip,tripHour,resolve,battleRound,battleEnd,endNight,roadsFrom,other,heroOf,battleFlee}');
const A=API;let enc={},deaths=0,days=0,trips=0,fights=0,wins=0;
for(let run=0;run<60;run++){const S=A.newGame(['easy','normal','hard'][run%3]);S.coin=2000;S.ride=['foot','mule','cart','wagon','horse'][run%5];S.guards=run%4;S.cargo.prov=200;
 for(let t=0;t<25&&!S.ending;t++){const rs=A.roadsFrom(S.at);const to=A.other(rs[Math.floor(Math.random()*rs.length)],S.at);if(A.startTrip(S,to))break;trips++;
  let guard=0;while(S.trip&&guard++<500){const r=A.tripHour(S);if(r.phase==='end'||r.phase==='woke'){deaths++;break}
   let e=r.enc;while(e){enc[e.k]=(enc[e.k]||0)+1;const o=e.opts[Math.floor(Math.random()*e.opts.length)].id;let x=A.resolve(S,e,o);
     if(x.battle){fights++;const B=x.battle;let n=0;while(!B.over&&n++<80)A.battleRound(S,B);const y=A.battleEnd(S,B,B.over||'lost');if(B.over==='won')wins++;x=y}
     if(x.dead){deaths++;break}e=x.enc}
   if(!S.trip)break;if(r.phase==='camp'&&r.enc){A.endNight(S,[])}
   if(r.phase==='arrive'){S.at=S.trip.to;S.trip=null}}
  if(guard>=500)console.log('STUCK',JSON.stringify(S.trip));S.cargo.prov=200}days+=S.day}
console.log({trips,days,deaths,fights,wins,enc});
