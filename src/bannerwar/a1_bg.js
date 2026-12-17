function paintBG(terr){const W=LAY.W,H=LAY.H,d=DPR(),c=mkC(W*d,H*d),g=c.getContext('2d');g.scale(d,d);const P=TP[terr]||TP.meadow,R=RNG(terr.length*977+Math.round(W*3+H)),sk=LAY.sky;
  // sky
  let gr=g.createLinearGradient(0,0,0,sk+10);gr.addColorStop(0,P.sky[0]);gr.addColorStop(.62,P.sky[1]);gr.addColorStop(1,P.sky[2]);g.fillStyle=gr;g.fillRect(0,0,W,sk+14);
  const sx=W*.66,sy=sk*(P.sun==='bigsun'?.66:.34),gl=sk*(P.sun==='bigsun'?1.4:1);
  gr=g.createRadialGradient(sx,sy,0,sx,sy,gl);gr.addColorStop(0,`rgba(${P.sunc},.8)`);gr.addColorStop(.22,`rgba(${P.sunc},.3)`);gr.addColorStop(1,`rgba(${P.sunc},0)`);g.fillStyle=gr;g.fillRect(0,0,W,sk+14);
  if(P.sun==='haze'){g.save();g.globalAlpha=.13;g.fillStyle='#fffbe0';for(let i=0;i<6;i++){const x0=W*.62+i*16;g.beginPath();g.moveTo(x0,0);g.lineTo(x0-W*.3-i*10,sk+10);g.lineTo(x0-W*.3-i*10+16+i*3,sk+10);g.lineTo(x0+7,0);g.fill()}g.restore()}
  else{const r=P.sun==='bigsun'?sk*.3:sk*.12;circle(g,sx,sy,r,`rgb(${P.sunc})`);if(P.sun==='moon'){circle(g,sx-r*.3,sy-r*.2,r*.24,'rgba(140,175,160,.4)');circle(g,sx+r*.38,sy+r*.25,r*.16,'rgba(140,175,160,.35)');circle(g,sx+r*.1,sy+r*.5,r*.1,'rgba(140,175,160,.3)')}}
  if(P.sun==='moon'){for(let i=0;i<40;i++)circle(g,R()*W,R()*sk*.6,R()*.9+.2,`rgba(255,255,255,${.3+R()*.5})`)}
  for(let i=0;i<4+Math.floor(W/260);i++){const cx=R()*W,cy=sk*(.12+R()*.28),s=sk*(.06+R()*.06);g.globalAlpha=P.sun==='moon'?.55:.95;cloudP(g,cx,cy,s,P.cloud);g.globalAlpha=1}
  mountains(g,W,sk,P,R);HORIZ[P.deco](g,W,sk,P,R);
  // the field: one open plain, softly mottled, paler towards the horizon
  gr=g.createLinearGradient(0,sk,0,H);gr.addColorStop(0,mix(P.g[0],P.sky[2],.38));gr.addColorStop(.22,mix(P.g[0],P.g[2],.5));gr.addColorStop(1,shade(P.g[0],.84));g.fillStyle=gr;g.fillRect(0,sk,W,H-sk);
  for(let i=0;i<Math.round(W*H/2600);i++){const y=sk+R()*(H-sk),x=R()*W,rx=(30+R()*110)*PF(y)*LAY.sc*.8,cc=[P.g[1],P.g[2],P.gd,P.road[1]][Math.floor(R()*(R()<.12?4:3))];const rg=g.createRadialGradient(x,y,0,x,y,rx);rg.addColorStop(0,rgba(cc,.16));rg.addColorStop(1,rgba(cc,0));g.fillStyle=rg;g.save();g.translate(x,y);g.scale(1,.32);g.translate(-x,-y);g.fillRect(x-rx,y-rx,rx*2,rx*2);g.restore()}
  // where the armies march the grass is a little worn
  for(let l=0;l<NL;l++){const yc=LY(l,0),hh=LAY.lhs[l]*.3;const rg=g.createLinearGradient(0,yc-hh,0,yc+hh);rg.addColorStop(0,rgba(P.road[1],0));rg.addColorStop(.5,rgba(P.road[1],terr==='badlands'?.1:.13));rg.addColorStop(1,rgba(P.road[1],0));g.fillStyle=rg;g.fillRect(0,yc-hh,W,hh*2)}
  // fine grain
  for(let i=0;i<Math.round(W*(H-sk)/9);i++){const x=R()*W,y=sk+R()*(H-sk),s=PF(y)*LAY.sc;g.fillStyle=R()<.5?rgba(P.gd,.16):rgba(P.g[2],.18);g.fillRect(x,y,(1+R()*2.4)*s,.7*s)}
  for(let i=0;i<Math.round(W*(H-sk)/2200);i++){const x=R()*W,y=sk+6+R()*(H-sk-6),s=PF(y)*LAY.sc*.8;g.globalAlpha=.55;if(R()<.7){for(let j=0;j<4;j++)blade(g,x+(j-1.5)*1.3*s,y,(2.4+R()*2.4)*s,R()<.5?P.g[2]:P.gd,.7*s)}else{ell2(g,x,y,1.8*s,1.1*s,P.verge==='bones'?'#bdb6a4':'#8f8a7e')}g.globalAlpha=1}
  // light from the upper left, a little gloom bottom right
  gr=g.createRadialGradient(W*.2,-H*.15,0,W*.2,-H*.15,Math.hypot(W,H)*1.1);gr.addColorStop(0,'rgba(255,240,205,.16)');gr.addColorStop(.55,'rgba(255,240,205,0)');gr.addColorStop(1,'rgba(15,5,25,.22)');g.fillStyle=gr;g.fillRect(0,0,W,H);
  return c}
function paintFG(){const W=LAY.W,H=LAY.H,d=DPR(),c=mkC(W*d,H*d),g=c.getContext('2d');g.scale(d,d);const r=g.createRadialGradient(W/2,H*.52,Math.min(W,H)*.38,W/2,H*.52,Math.hypot(W,H)*.62);
  r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,'rgba(8,4,0,.42)');g.fillStyle=r;g.fillRect(0,0,W,H);return c}

