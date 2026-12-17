/* ---------- particles ---------- */
let PARTS=[],DECALS=[],AMB=[],lastDraw=0;
function addP(o){if(PARTS.length<420)PARTS.push(Object.assign({vx:0,vy:0,gr:0,t:0,life:.8,r:2,c:'#fff',k:'dot',rot:0,vr:0},o))}
function stepParts(dt){for(const p of PARTS){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.gr*dt;p.rot+=p.vr*dt;if(p.k==='smoke'){p.vx*=.97;p.vy*=.97}if(p.floor&&p.y>p.floor){p.y=p.floor;p.vy*=-.3;p.vx*=.6}}PARTS=PARTS.filter(p=>p.t<p.life)}
function drawParts(g){for(const p of PARTS){const k=p.t/p.life,a=1-k;
  if(p.k==='smoke'){circle(g,p.x,p.y,p.r*(1+k*1.6),rgba(p.c,.42*a))}
  else if(p.k==='glow'){g.save();g.globalCompositeOperation='lighter';circle(g,p.x,p.y,p.r*2.4,rgba(p.c,.22*a));circle(g,p.x,p.y,p.r,rgba(p.c,.9*a));g.restore()}
  else if(p.k==='chip'||p.k==='leaf'||p.k==='conf'){g.save();g.translate(p.x,p.y);g.rotate(p.rot);g.fillStyle=rgba(p.c,Math.min(1,a*2));if(p.k==='leaf'){g.beginPath();g.ellipse(0,0,p.r,p.r*.45,0,0,TAU);g.fill()}else g.fillRect(-p.r,-p.r*.6,p.r*2,p.r*1.2);g.restore()}
  else if(p.k==='plus'){g.fillStyle=rgba(p.c,a);const r=p.r;g.fillRect(p.x-r*.3,p.y-r,r*.6,r*2);g.fillRect(p.x-r,p.y-r*.3,r*2,r*.6)}
  else circle(g,p.x,p.y,p.r*(1-k*.5),rgba(p.c,a))}}
function ambient(g,terr,dt,t){const W=LAY.W,H=LAY.H,s=LAY.sc;const want=Math.round(W*H/16000)+6;
  while(AMB.length<want)AMB.push({x:Math.random()*W,y:LAY.sky+Math.random()*(H-LAY.sky),p:Math.random()*9,v:.5+Math.random()});
  for(const a of AMB){a.p+=dt;if(terr==='tundra'){a.y+=26*a.v*dt;a.x+=(6+Math.sin(a.p)*10)*dt}else if(terr==='forest'){a.y+=12*a.v*dt;a.x+=Math.sin(a.p*1.3)*14*dt}else if(terr==='blight'){a.y-=5*a.v*dt;a.x+=Math.sin(a.p)*8*dt}else{a.x+=(terr==='badlands'?22:9)*a.v*dt;a.y+=Math.sin(a.p*1.7)*6*dt}
    if(a.x>W+10)a.x=-10;if(a.x<-10)a.x=W+10;if(a.y>H+10)a.y=LAY.sky;if(a.y<LAY.sky)a.y=H}
  for(const a of AMB){if(terr==='tundra'){circle(g,a.x,a.y,1.3*s*a.v,'rgba(255,255,255,.8)')}else if(terr==='forest'){g.save();g.translate(a.x,a.y);g.rotate(a.p*2);g.fillStyle=a.v>1?'#c8a040':'#8fb04a';g.beginPath();g.ellipse(0,0,2.6*s,1.1*s,0,0,TAU);g.fill();g.restore()}
    else if(terr==='blight'){const f=.5+.5*Math.sin(a.p*3);g.save();g.globalCompositeOperation='lighter';circle(g,a.x,a.y,4*s,`rgba(125,255,176,${.12*f})`);circle(g,a.x,a.y,1.1*s,`rgba(200,255,225,${.7*f})`);g.restore()}
    else if(terr==='meadow'&&a.v>1.2){const fl=Math.abs(Math.sin(a.p*14));g.fillStyle=a.v>1.35?'#ffe066':'#ffffff';g.beginPath();g.ellipse(a.x-1.6*s*fl,a.y,1.8*s*fl+.3,1.2*s,0,0,TAU);g.ellipse(a.x+1.6*s*fl,a.y,1.8*s*fl+.3,1.2*s,0,0,TAU);g.fill()}
    else circle(g,a.x,a.y,(terr==='badlands'?1.1:.9)*s,terr==='badlands'?'rgba(255,220,170,.45)':'rgba(255,255,240,.5)')}
  // cloud shadows drift across the field
  if(terr!=='blight'&&terr!=='forest'){for(let i=0;i<3;i++){const x=((t*9+i*W*.45)%(W*1.6))-W*.3,y=LAY.sky+(H-LAY.sky)*(.2+i*.3),r=W*.22;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(20,20,50,.10)');gr.addColorStop(1,'rgba(20,20,50,0)');g.fillStyle=gr;g.beginPath();g.ellipse(x,y,r,r*.4,0,0,TAU);g.fill()}}}

