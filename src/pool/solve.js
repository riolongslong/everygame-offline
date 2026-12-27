/* Finds the steadiest answer to every trick shot and writes pool/tricks_a.js. node src/pool/solve.js [numbers] [seconds each] [dry] */
const P=require('../../pool/physics.js'),T=require('../../pool/tricks.js'),fs=require('fs'),path=require('path');const F=path.join(__dirname,'../../pool/tricks_a.js');
const pick=process.argv[2]&&process.argv[2]!=='all'?process.argv[2].split(',').map(Number):T.TRICKS.map((_,i)=>i),SEC=+process.argv[3]||4;let A={};try{A=require(F).ANSWERS||{}}catch(e){}
for(const i of pick){const t=T.TRICKS[i],B=T.trickBalls(t),win=s=>!T.trickMiss(t,P.imagine(B,s,1500));let best=null,tries=0,hits=0;const end=Date.now()+SEC*1000,R=Math.random;
  const steady=s=>{let n=0;for(let k=0;k<40;k++)if(win({a:s.a+(R()-.5)*.02,p:s.p*(1+(R()-.5)*.1),sx:s.sx,sy:s.sy}))n++;return n/40};
  /* start from the answer we have, and keep it unless something steadier turns up */const o=A[i]&&{a:A[i][0],p:A[i][1],sx:A[i][2],sy:A[i][3]};if(o&&win(o))best={...o,q:steady(o)};
  while(Date.now()<end){tries++;let s;if(best&&R()<.45)s={a:best.a+(R()-.5)*.03,p:Math.min(1,Math.max(.05,best.p*(1+(R()-.5)*.3))),sx:best.sx&&Math.max(-1,Math.min(1,best.sx+(R()-.5)*.3)),sy:Math.max(-1,Math.min(1,best.sy+(R()-.5)*.4))};
    else{let a=R()*6.283;if(!t.rail){const b=B[1+Math.floor(R()*t.b.length)],d=Math.hypot(b.x-B[0].x,b.y-B[0].y);a=Math.atan2(b.y-B[0].y,b.x-B[0].x)+(R()-.5)*5.4/d}s={a,p:.1+R()*.9,sx:R()<.6?0:(R()-.5)*2,sy:R()<.4?0:(R()-.5)*2}}
    for(const k in s)s[k]=+s[k].toFixed(4);if(!win(s))continue;hits++;const q=steady(s);if(!best||q>best.q)best={...s,q}}
  console.log(`${i} ${t.n}: ${best?`steady ${Math.round(best.q*100)}%, power ${best.p.toFixed(2)}, side ${best.sx.toFixed(2)}, up ${best.sy.toFixed(2)}`:'NO ANSWER'}   ${hits} of ${tries}`);
  if(best)A[i]=[best.a,best.p,best.sx,best.sy].map(v=>+v.toFixed(4))}
if(process.argv[4]!=='dry')fs.writeFileSync(F,'/* written by src/pool/solve.js: one answer to each trick shot (angle, power, across, up) */\nconst ANSWERS='+JSON.stringify(A)+';\nif(typeof module!==\'undefined\')module.exports={ANSWERS};\n');
