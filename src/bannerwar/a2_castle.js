/* ---------- strongholds: painted for the left side, mirrored for the right ---------- */
function ashlar(g,x0,y0,x1,y1,rh,base,R,vr=.1){g.fillStyle=shade(base,.62);g.fillRect(x0,y0,x1-x0,y1-y0);for(let y=y0,row=0;y<y1;y+=rh,row++){let x=x0-(row%2)*rh*1.1;
  while(x<x1){const w=rh*(1.5+R()*1.3);g.fillStyle=shade(base,1+(R()-.5)*vr*2);g.fillRect(x+.55,y+.55,w-1.1,rh-1.1);g.fillStyle='rgba(255,255,255,.1)';g.fillRect(x+.55,y+.55,w-1.1,Math.min(1,rh*.18));x+=w}}}
function cylShade(g,x0,x1,y0,y1,dark=.55){const gr=g.createLinearGradient(x0,0,x1,0);gr.addColorStop(0,'rgba(255,248,230,.22)');gr.addColorStop(.32,'rgba(255,255,255,0)');gr.addColorStop(.7,`rgba(10,5,20,${dark*.45})`);gr.addColorStop(1,`rgba(10,5,20,${dark})`);g.fillStyle=gr;g.fillRect(x0,y0,x1-x0,y1-y0)}
function cone(g,cx,by,rx,ry,h,col){g.beginPath();g.moveTo(cx-rx,by);g.lineTo(cx,by-h);g.lineTo(cx+rx,by);g.ellipse(cx,by,rx,ry,0,0,Math.PI);g.closePath();const gr=g.createLinearGradient(cx-rx,0,cx+rx,0);gr.addColorStop(0,shade(col,1.3));gr.addColorStop(.4,col);gr.addColorStop(1,shade(col,.55));g.fillStyle=gr;g.fill();
  g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=.7;for(let i=1;i<5;i++){const t=i/5;g.beginPath();g.moveTo(cx,by-h);g.quadraticCurveTo(cx-rx+rx*2*t,by-h*.3,cx-rx+rx*2*t,by+ry*Math.sin(t*Math.PI)*.9);g.stroke()}}
function archPath(g,xm,yb,ow,oh,pointed){g.beginPath();g.moveTo(xm-ow/2,yb);g.lineTo(xm-ow/2,yb-oh+ow/2);if(pointed){g.quadraticCurveTo(xm-ow/2,yb-oh-ow*.1,xm,yb-oh-ow*.15);g.quadraticCurveTo(xm+ow/2,yb-oh-ow*.1,xm+ow/2,yb-oh+ow/2)}else g.arc(xm,yb-oh+ow/2,ow/2,Math.PI,0);g.lineTo(xm+ow/2,yb);g.closePath()}
function skull(g,x,y,r){circle(g,x,y,r,'#ece4cc');g.fillStyle='#ece4cc';g.fillRect(x-r*.55,y+r*.5,r*1.1,r*.6);circle(g,x-r*.38,y,r*.28,'#231a14');circle(g,x+r*.38,y,r*.28,'#231a14');g.fillStyle='#231a14';g.fillRect(x-r*.08,y+r*.35,r*.16,r*.25)}
const CAST={
 humans:{stone:'#a9a397',wall(g,x0,x1,y0,y1,R,s){ashlar(g,x0,y0,x1,y1,6.2*s,'#a59f93',R,.09)},
  front(g,edge,wt,H,R,s){const fw=6*s;g.beginPath();g.moveTo(edge(wt)-fw*2.6,wt);for(let y=wt;y<=H;y+=6)g.lineTo(edge(y)-fw*2.6,y);for(let y=H;y>=wt;y-=6)g.lineTo(edge(y)-fw,y);g.fillStyle='rgba(70,60,50,.32)';g.fill();
   g.beginPath();g.moveTo(edge(wt)-fw,wt);for(let y=wt;y<=H;y+=6)g.lineTo(edge(y)-fw,y);for(let y=H;y>=wt;y-=6)g.lineTo(edge(y),y);g.fillStyle='#cdc7bb';g.fill();
   for(let y=wt+2;y<H;y+=8.5*s){const x=edge(y);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x-fw*.3,y+4.6*s,fw*1.3,1.6*s);g.fillStyle='#ddd7cb';g.fillRect(x-fw*.3,y,fw*1.25,4.6*s);g.fillStyle='#f0ebe0';g.fillRect(x-fw*.3,y,fw*1.25,1.2*s)}},
  keep(g,kx,wt,sk,s,R,I){const kw=clamp(kx*1.375,26,240),ky=sk*.3;g.save();g.beginPath();g.rect(kx-kw/2,ky,kw,wt-ky+8);g.clip();ashlar(g,kx-kw/2,ky,kx+kw/2,wt+8,5.6*s,'#b3ada1',R,.08);cylShade(g,kx-kw/2,kx+kw/2,ky,wt+8,.45);g.restore();
   for(let i=0;i<5;i++){const mx=kx-kw/2+i*kw/4.5;g.fillStyle='#c2bcb0';g.fillRect(mx,ky-5*s,kw/9,5*s);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(mx+kw/9-1,ky-5*s,1,5*s)}g.fillStyle='rgba(0,0,0,.25)';g.fillRect(kx-kw/2,ky,kw,1.5);
   for(const wx of [-.22,.22]){archPath(g,kx+wx*kw,ky+(wt-ky)*.55,kw*.13,(wt-ky)*.3);const gl=g.createLinearGradient(0,ky,0,wt);gl.addColorStop(0,'#ffe9a8');gl.addColorStop(1,'#f0a040');g.fillStyle=gl;g.fill();g.strokeStyle='#5a5248';g.lineWidth=1.2;g.stroke()}
   for(const d of [-1,1]){const tx=kx+d*kw/2,r=kw*.17;g.fillStyle='#b9b3a7';g.fillRect(tx-r,ky-r*1.2,r*2,r*2.6);cylShade(g,tx-r,tx+r,ky-r*1.2,ky+r*1.4,.5);cone(g,tx,ky-r*1.2,r*1.25,r*.4,r*2.6,'#3e6fd0');circle(g,tx,ky-r*3.8,1.6*s,'#f2c230')}
   I.keep={x:kx,y:ky-6*s,h:24*s}},
  gate(g,xr,yb,gw,gh,s,R,I){const x0=xr-gw*1.4,top=yb-gh*1.18;g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(xr-gw*.6,yb+1,gw*.95,gh*.08,0,0,TAU);g.fill();g.save();g.beginPath();g.rect(x0,top,xr-x0,yb-top);g.clip();ashlar(g,x0,top,xr,yb,5*s,'#bdb7aa',R,.08);cylShade(g,x0,xr,top,yb,.35);g.restore();
   for(let i=0;i<4;i++){const mx=x0+i*(xr-x0)/3.4;g.fillStyle='#cfc9bd';g.fillRect(mx,top-4.2*s,(xr-x0)/7,4.2*s)}
   const xm=xr-gw*.68,ow=gw*.82,oh=gh*.8;archPath(g,xm,yb,ow+3.2*s,oh+1.6*s);g.fillStyle='#e0dace';g.fill();archPath(g,xm,yb,ow,oh);const gi=g.createLinearGradient(0,yb-oh,0,yb);gi.addColorStop(0,'#0e0906');gi.addColorStop(1,'#3a2818');g.fillStyle=gi;g.fill();
   g.save();archPath(g,xm,yb,ow,oh);g.clip();g.strokeStyle='#2b2520';g.lineWidth=1.1*s;for(let i=1;i<5;i++){const x=xm-ow/2+ow*i/5;g.beginPath();g.moveTo(x,yb-oh-ow);g.lineTo(x,yb-oh*.42);g.stroke()}for(let j=0;j<3;j++){const y=yb-oh+ow*.3+j*oh*.2;g.beginPath();g.moveTo(xm-ow/2,y);g.lineTo(xm+ow/2,y);g.stroke()}g.restore();
   const by=top+gh*.12;g.fillStyle='#2f5fb8';g.beginPath();g.moveTo(xm-ow*.32,by);g.lineTo(xm+ow*.32,by);g.lineTo(xm+ow*.32,by+gh*.32);g.lineTo(xm,by+gh*.24);g.lineTo(xm-ow*.32,by+gh*.32);g.fill();circle(g,xm,by+gh*.13,ow*.12,'#f2c230');
   I.flames.push({x:x0+1.5*s,y:yb-oh*.72,s,k:'fire'})},
  tower(g,cx,yb,Rr,ht,big,s,R,I){g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(cx+Rr*.3,yb+1,Rr*1.4,Rr*.35,0,0,TAU);g.fill();g.save();g.beginPath();g.rect(cx-Rr,yb-ht,Rr*2,ht);g.ellipse(cx,yb,Rr,Rr*.32,0,0,Math.PI);g.clip();ashlar(g,cx-Rr,yb-ht,cx+Rr,yb+Rr*.4,4.6*s,'#b7b1a5',R,.08);cylShade(g,cx-Rr,cx+Rr,yb-ht,yb+Rr,.6);g.restore();
   g.fillStyle='#231d18';rr(g,cx-Rr*.12,yb-ht*.62,Rr*.24,Rr*.7,Rr*.1);g.fill();
   const ty=yb-ht;g.fillStyle='#9d978b';g.beginPath();g.ellipse(cx,ty,Rr*1.14,Rr*.36,0,0,TAU);g.fill();for(let i=0;i<7;i++){const a=Math.PI*(i+.5)/7,x=cx-Math.cos(a)*Rr*1.08,y=ty+Math.sin(a)*Rr*.33;g.fillStyle=i<3?'#d6d0c4':'#aaa498';g.fillRect(x-Rr*.13,y-4*s,Rr*.26,4*s)}
   if(big){cone(g,cx,ty-3*s,Rr*1.25,Rr*.38,Rr*2.3,'#3e6fd0');circle(g,cx,ty-3*s-Rr*2.3,1.8*s,'#f2c230');g.strokeStyle='#4a3a2a';g.lineWidth=1;g.beginPath();g.moveTo(cx,ty-3*s-Rr*2.3);g.lineTo(cx,ty-3*s-Rr*2.3-8*s);g.stroke();g.fillStyle='#f2c230';g.beginPath();g.moveTo(cx,ty-3*s-Rr*2.3-8*s);g.lineTo(cx+7*s,ty-3*s-Rr*2.3-6*s);g.lineTo(cx,ty-3*s-Rr*2.3-4*s);g.fill()}
   else{cone(g,cx,ty-3*s,Rr*1.2,Rr*.36,Rr*1.7,'#3a64bc')}}},
 orcs:{wall(g,x0,x1,y0,y1,R,s){g.fillStyle='#5a3c24';g.fillRect(x0,y0,x1-x0,y1-y0);for(let y=y0,i=0;y<y1;y+=4.6*s,i++){g.fillStyle=i%2?'#7a5534':'#6c4a2c';g.fillRect(x0,y+.5,x1-x0,4.6*s-1);g.fillStyle='rgba(255,220,170,.08)';g.fillRect(x0,y+.5,x1-x0,1);for(let x=x0+R()*30;x<x1;x+=20+R()*30){g.fillStyle='#3a2716';g.fillRect(x,y+.5,1,4.6*s-1);circle(g,x+3,y+2.3*s,.7*s,'#2a2a2a')}}},
  front(g,edge,wt,H,R,s){const fw=6*s;g.beginPath();g.moveTo(edge(wt)-fw,wt);for(let y=wt;y<=H;y+=6)g.lineTo(edge(y)-fw,y);for(let y=H;y>=wt;y-=6)g.lineTo(edge(y)+1,y);g.fillStyle='#3e2a18';g.fill();
   for(let y=wt+3;y<H;y+=6.5*s){const x=edge(y),L=fw*(1.6+R()*.5);g.fillStyle='#4a301a';g.beginPath();g.moveTo(x-fw,y+2.2*s);g.lineTo(x+L,y-1.6*s);g.lineTo(x-fw,y+4.4*s);g.fill();g.fillStyle='#b88a56';g.beginPath();g.moveTo(x-fw,y);g.lineTo(x+L,y-1.6*s);g.lineTo(x-fw,y+2.2*s);g.fill();g.fillStyle='#e3cfa4';g.beginPath();g.moveTo(x+L*.7,y-1.2*s);g.lineTo(x+L,y-1.6*s);g.lineTo(x+L*.7,y+.2*s);g.fill();g.strokeStyle='#c8a870';g.lineWidth=.7*s;g.beginPath();g.moveTo(x-fw*.6,y-.3*s);g.lineTo(x-fw*.6,y+4*s);g.stroke()}
   for(let i=0;i<4;i++){const y=lerp(wt,H,(i+.5)/4)+R()*20,x=edge(y)-fw*1.8;g.strokeStyle='#4a301a';g.lineWidth=1.4*s;g.beginPath();g.moveTo(x,y);g.lineTo(x,y-14*s);g.stroke();skull(g,x,y-15*s,2.8*s)}},
  keep(g,kx,wt,sk,s,R,I){const kw=clamp(kx*1.500,26,240),ky=sk*.36;for(let x=kx-kw/2,i=0;x<kx+kw/2;x+=kw/8,i++){g.fillStyle=i%2?'#7a5232':'#8a6040';g.fillRect(x,ky,kw/8+.5,wt-ky+8);g.fillStyle='rgba(255,230,190,.14)';g.fillRect(x,ky,kw/32,wt-ky+8);g.fillStyle=i%2?'#7a5232':'#8a6040';g.beginPath();g.moveTo(x,ky);g.lineTo(x+kw/16,ky-5*s);g.lineTo(x+kw/8,ky);g.fill()}
   cylShade(g,kx-kw/2,kx+kw/2,ky,wt+8,.4);g.strokeStyle='#3a2716';g.lineWidth=1.6*s;for(const y of [ky+(wt-ky)*.3,ky+(wt-ky)*.7]){g.beginPath();g.moveTo(kx-kw/2,y);g.lineTo(kx+kw/2,y);g.stroke()}
   g.fillStyle='#8a3a22';g.beginPath();g.moveTo(kx-kw*.62,ky+2*s);g.lineTo(kx,ky-kw*.55);g.lineTo(kx+kw*.62,ky+2*s);g.fill();g.fillStyle='#a8502e';g.beginPath();g.moveTo(kx-kw*.62,ky+2*s);g.lineTo(kx,ky-kw*.55);g.lineTo(kx-kw*.1,ky+2*s);g.fill();
   g.strokeStyle='#5a2214';g.lineWidth=1;for(let i=1;i<6;i++){g.beginPath();g.moveTo(kx,ky-kw*.55);g.lineTo(kx-kw*.62+kw*1.24*i/6,ky+2*s);g.stroke()}
   for(const d of [-1,1]){g.strokeStyle='#ece4cc';g.lineWidth=2.2*s;g.lineCap='round';g.beginPath();g.moveTo(kx+d*kw*.1,ky-kw*.42);g.quadraticCurveTo(kx+d*kw*.35,ky-kw*.55,kx+d*kw*.32,ky-kw*.78);g.stroke()}
   skull(g,kx,ky+(wt-ky)*.5,kw*.16);I.keep={x:kx,y:ky-kw*.55,h:20*s}},
  gate(g,xr,yb,gw,gh,s,R,I){const x0=xr-gw*1.45,top=yb-gh*1.1,pw=gw*.3;g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(xr-gw*.7,yb+1,gw,gh*.08,0,0,TAU);g.fill();
   const dx0=x0+pw*.8,dx1=xr-pw*.8;for(let x=dx0,i=0;x<dx1;x+=(dx1-dx0)/5,i++){g.fillStyle=i%2?'#6e4a28':'#7c5530';g.fillRect(x,top+gh*.25,(dx1-dx0)/5+.5,yb-top-gh*.25);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x,top+gh*.25,.8,yb-top-gh*.25)}
   g.fillStyle='rgba(0,0,0,.5)';g.fillRect((dx0+dx1)/2-.6*s,top+gh*.25,1.2*s,yb-top-gh*.25);for(const y of [top+gh*.45,yb-gh*.25]){g.fillStyle='#3a3530';g.fillRect(dx0,y,dx1-dx0,2.2*s);for(let x=dx0+2;x<dx1;x+=5*s)circle(g,x,y+1.1*s,.8*s,'#8a8580')}
   for(const px of [x0,xr-pw]){g.fillStyle='#8a6040';rr(g,px,top,pw,yb-top,pw*.3);g.fill();g.fillStyle='#a87a50';g.fillRect(px,top,pw*.35,yb-top);g.fillStyle='#8a6040';g.beginPath();g.moveTo(px,top);g.lineTo(px+pw/2,top-pw*1.1);g.lineTo(px+pw,top);g.fill();g.fillStyle='#e3cfa4';g.beginPath();g.moveTo(px+pw*.25,top-pw*.55);g.lineTo(px+pw/2,top-pw*1.1);g.lineTo(px+pw*.75,top-pw*.55);g.fill()}
   g.fillStyle='#5a3c22';g.fillRect(x0,top+gh*.12,xr-x0,gh*.14);skull(g,(x0+xr)/2,top+gh*.12,gh*.12);g.strokeStyle='#ece4cc';g.lineWidth=1.6*s;g.lineCap='round';for(const d of [-1,1]){g.beginPath();g.moveTo((x0+xr)/2+d*gh*.08,top+gh*.05);g.quadraticCurveTo((x0+xr)/2+d*gh*.25,top,(x0+xr)/2+d*gh*.22,top-gh*.15);g.stroke()}
   g.fillStyle='#a8301e';const bx=x0+pw+2*s,bw=gw*.36;g.beginPath();g.moveTo(bx,top+gh*.26);g.lineTo(bx+bw,top+gh*.26);g.lineTo(bx+bw,top+gh*.62);g.lineTo(bx+bw*.5,top+gh*.54);g.lineTo(bx,top+gh*.62);g.fill();g.strokeStyle='#f0e0c0';g.lineWidth=.9*s;for(let i=0;i<3;i++){g.beginPath();g.moveTo(bx+bw*(.25+i*.2),top+gh*.32);g.lineTo(bx+bw*(.15+i*.2),top+gh*.5);g.stroke()}
   I.flames.push({x:x0+pw/2,y:top-pw*1.2,s,k:'fire'})},
  tower(g,cx,yb,Rr,ht,big,s,R,I){const pw=Rr*1.7,py=yb-ht*.7;g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(cx,yb+1,Rr*1.3,Rr*.3,0,0,TAU);g.fill();g.strokeStyle='#5a3c22';g.lineWidth=2.4*s;g.lineCap='round';
   for(const d of [-1,1]){g.beginPath();g.moveTo(cx+d*Rr,yb);g.lineTo(cx+d*Rr*.7,py);g.stroke()}g.lineWidth=1.3*s;g.beginPath();g.moveTo(cx-Rr*.95,yb-ht*.1);g.lineTo(cx+Rr*.75,py+2);g.moveTo(cx+Rr*.95,yb-ht*.1);g.lineTo(cx-Rr*.75,py+2);g.stroke();
   for(let i=0;i<4;i++){g.fillStyle=i%2?'#7a5534':'#8a6040';g.fillRect(cx-pw/2,py-Rr*.9+i*Rr*.225,pw,Rr*.23)}cylShade(g,cx-pw/2,cx+pw/2,py-Rr*.9,py,.45);
   const rh=big?Rr*1.6:Rr*1.1;g.fillStyle='#8a3a22';g.beginPath();g.moveTo(cx-pw*.62,py-Rr*.85);g.lineTo(cx,py-Rr*.9-rh);g.lineTo(cx+pw*.62,py-Rr*.85);g.fill();g.fillStyle='#a8502e';g.beginPath();g.moveTo(cx-pw*.62,py-Rr*.85);g.lineTo(cx,py-Rr*.9-rh);g.lineTo(cx-pw*.12,py-Rr*.85);g.fill();
   if(big){skull(g,cx,py-Rr*.9-rh-2*s,2.4*s);I.flames.push({x:cx+pw*.5,y:py-Rr*.5,s:s*.8,k:'fire'})}}},
 elves:{wall(g,x0,x1,y0,y1,R,s){g.fillStyle='#2b5532';g.fillRect(x0,y0,x1-x0,y1-y0);const n=(x1-x0)*(y1-y0)/(9*s*s);for(let i=0;i<n;i++){const x=x0+R()*(x1-x0),y=y0+R()*(y1-y0),q=R();g.fillStyle=q<.3?'#3f7a3e':q<.6?'#356a36':q<.85?'#4f8f48':'#7fbf6a';g.beginPath();g.ellipse(x,y,2.6*s,1.5*s,R()*3,0,TAU);g.fill()}
   for(let i=0;i<n/12;i++)circle(g,x0+R()*(x1-x0),y0+R()*(y1-y0),.9*s,R()<.5?'#f6f0ff':'#ffd0e8')},
  front(g,edge,wt,H,R,s){const fw=5*s;g.beginPath();g.moveTo(edge(wt)-fw,wt);for(let y=wt;y<=H;y+=6)g.lineTo(edge(y)-fw,y);for(let y=H;y>=wt;y-=6)g.lineTo(edge(y),y);g.fillStyle='#e8e0cc';g.fill();
   for(let y=wt;y<H;y+=4*s+R()*8*s){const x=edge(y);g.fillStyle='#5a5246';g.fillRect(x-fw*(.2+R()*.6),y,fw*.35,1*s)}
   g.strokeStyle='#4f8f48';g.lineWidth=1.3*s;g.beginPath();for(let y=wt;y<=H;y+=3)g.lineTo(edge(y)-fw*.5+Math.sin(y*.18)*fw*.7,y);g.stroke();for(let y=wt;y<H;y+=7*s){const x=edge(y)-fw*.5+Math.sin(y*.18)*fw*.7;g.fillStyle='#6fb85e';g.beginPath();g.ellipse(x+2*s,y,2.4*s,1.2*s,.6,0,TAU);g.fill()}},
  keep(g,kx,wt,sk,s,R,I){const kw=clamp(kx*1.250,26,240),ky=sk*.4;g.fillStyle='#6b4a2e';g.beginPath();g.moveTo(kx-kw*.55,wt+8);g.quadraticCurveTo(kx-kw*.2,wt-4,kx-kw*.22,ky);g.lineTo(kx+kw*.22,ky);g.quadraticCurveTo(kx+kw*.2,wt-4,kx+kw*.55,wt+8);g.fill();cylShade(g,kx-kw*.5,kx+kw*.5,ky,wt+8,.45);
   g.strokeStyle='#4a3220';g.lineWidth=1;for(let i=0;i<4;i++){g.beginPath();g.moveTo(kx-kw*.15+i*kw*.1,wt);g.quadraticCurveTo(kx-kw*.12+i*kw*.09,(ky+wt)/2,kx-kw*.13+i*kw*.08,ky+4);g.stroke()}
   g.fillStyle='#ece6d6';rr(g,kx-kw*.22,ky+(wt-ky)*.25,kw*.44,(wt-ky)*.4,kw*.08);g.fill();archPath(g,kx,ky+(wt-ky)*.6,kw*.16,(wt-ky)*.26,true);g.fillStyle='#9ff0d0';g.fill();
   for(const [x,y,r,c] of [[-.35,-.05,.42,'#2f6a34'],[.35,-.05,.42,'#2a5f30'],[0,-.3,.5,'#3a7a3a'],[-.2,-.45,.32,'#4f8f48'],[.25,-.38,.3,'#3f7f3e'],[-.15,-.55,.22,'#6fb85e']])circle(g,kx+x*kw*1.3,ky+y*kw,r*kw,c);
   for(let i=0;i<14;i++)circle(g,kx+(R()-.5)*kw*1.6,ky-R()*kw*.8,.9*s,'#c8f0a0');I.keep={x:kx+kw*.1,y:ky-kw*.75,h:16*s};I.flames.push({x:kx-kw*.4,y:ky+kw*.1,s,k:'lantern'},{x:kx+kw*.45,y:ky+kw*.15,s,k:'lantern'})},
  gate(g,xr,yb,gw,gh,s,R,I){const x0=xr-gw*1.3,top=yb-gh*1.15,pw=gw*.22;g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.ellipse(xr-gw*.6,yb+1,gw*.9,gh*.07,0,0,TAU);g.fill();
   const xm=(x0+xr)/2,ow=xr-x0-pw*2,oh=gh*.9;archPath(g,xm,yb,ow,oh,true);const gi=g.createLinearGradient(0,yb-oh,0,yb);gi.addColorStop(0,'#123a2c');gi.addColorStop(1,'#1d5a44');g.fillStyle=gi;g.fill();g.save();g.clip();const rg=g.createRadialGradient(xm,yb-oh*.4,0,xm,yb-oh*.4,oh*.6);rg.addColorStop(0,'rgba(160,255,215,.45)');rg.addColorStop(1,'rgba(160,255,215,0)');g.fillStyle=rg;g.fillRect(x0,top,xr-x0,yb-top);g.restore();
   archPath(g,xm,yb,ow+pw*2,oh+pw,true);archPath(g,xm,yb,ow+pw*2,oh+pw,true);g.strokeStyle='#ece6d6';g.lineWidth=pw*.9;g.stroke();g.strokeStyle='#fffaf0';g.lineWidth=pw*.25;g.stroke();
   for(const px of [x0+pw*.5,xr-pw*.5]){g.fillStyle='#ece6d6';g.fillRect(px-pw*.5,yb-oh*.6,pw,oh*.6);g.fillStyle='#fffaf0';g.fillRect(px-pw*.5,yb-oh*.6,pw*.35,oh*.6)}
   for(let i=0;i<12;i++){const t=i/11,a=Math.PI*(1+t),x=xm+Math.cos(a)*(ow/2+pw*.6),y=yb-oh+ow/2+Math.sin(a)*(ow/2+pw*.6)*1.1;circle(g,x,y,1.6*s,i%3?'#4f8f48':'#7fbf6a')}
   circle(g,xm,yb-oh-pw*.4,2*s,'#9ff0d0');I.flames.push({x:x0-1*s,y:yb-oh*.7,s,k:'lantern'})},
  tower(g,cx,yb,Rr,ht,big,s,R,I){const r=Rr*.75;g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.ellipse(cx+r*.3,yb+1,r*1.6,r*.4,0,0,TAU);g.fill();g.fillStyle='#e8e2d2';g.fillRect(cx-r,yb-ht,r*2,ht);cylShade(g,cx-r,cx+r,yb-ht,yb,.5);
   g.strokeStyle='#4f8f48';g.lineWidth=1.2*s;g.beginPath();for(let y=yb;y>yb-ht;y-=2)g.lineTo(cx+Math.sin(y*.25)*r*.9,y);g.stroke();for(let y=yb-4;y>yb-ht;y-=6*s)circle(g,cx+Math.sin(y*.25)*r*.9,y,1.3*s,'#6fb85e');
   archPath(g,cx,yb-ht*.5,r*.6,r*1,true);g.fillStyle='#9ff0d0';g.fill();g.fillStyle='#d6d0be';g.beginPath();g.ellipse(cx,yb-ht,r*1.3,r*.4,0,0,TAU);g.fill();
   cone(g,cx,yb-ht-1,r*1.35,r*.42,r*(big?3.4:2.4),'#3f9a7a');circle(g,cx,yb-ht-1-r*(big?3.4:2.4),1.5*s,'#e8fff4');if(big)I.flames.push({x:cx+r*1.3,y:yb-ht*.8,s:s*.8,k:'lantern'})}},
 undead:{wall(g,x0,x1,y0,y1,R,s){ashlar(g,x0,y0,x1,y1,7*s,'#45404f',R,.12);for(let i=0;i<(x1-x0)*(y1-y0)/900;i++){const x=x0+R()*(x1-x0),y=y0+R()*(y1-y0);const gr=g.createLinearGradient(0,y,0,y+18*s);gr.addColorStop(0,'rgba(90,140,100,.35)');gr.addColorStop(1,'rgba(90,140,100,0)');g.fillStyle=gr;g.fillRect(x,y,2.2*s,18*s)}},
  front(g,edge,wt,H,R,s){const fw=5*s;g.beginPath();g.moveTo(edge(wt)-fw,wt);for(let y=wt;y<=H;y+=6)g.lineTo(edge(y)-fw,y);for(let y=H;y>=wt;y-=6)g.lineTo(edge(y),y);g.fillStyle='#2a2630';g.fill();
   for(let y=wt+2;y<H;y+=5.5*s){const x=edge(y);g.fillStyle='#17151b';g.beginPath();g.moveTo(x-fw*.4,y);g.lineTo(x+fw*1.6,y+1.2*s);g.lineTo(x-fw*.4,y+2.4*s);g.fill();g.fillStyle='#5a5664';g.fillRect(x-fw*.4,y,fw*1.4,.6*s)}
   for(let i=0;i<5;i++){const y=lerp(wt,H,(i+.3)/5)+R()*14,x=edge(y)-fw*.4;g.fillStyle='#4a2f70';g.beginPath();g.moveTo(x,y);g.lineTo(x+4*s,y);g.lineTo(x+3.5*s,y+12*s);g.lineTo(x+2*s,y+9*s);g.lineTo(x,y+13*s);g.fill()}},
  keep(g,kx,wt,sk,s,R,I){const kw=clamp(kx*1.250,26,240),ky=sk*.42;g.save();g.beginPath();g.rect(kx-kw/2,ky,kw,wt-ky+8);g.clip();ashlar(g,kx-kw/2,ky,kx+kw/2,wt+8,5.5*s,'#4a4456',R,.1);cylShade(g,kx-kw/2,kx+kw/2,ky,wt+8,.5);g.restore();
   for(const wx of [-.22,.22]){archPath(g,kx+wx*kw,ky+(wt-ky)*.6,kw*.14,(wt-ky)*.32,true);g.fillStyle='#7dffb0';g.fill()}
   g.fillStyle='#2e2640';g.beginPath();g.moveTo(kx-kw*.62,ky+1);g.lineTo(kx,ky-kw*1.25);g.lineTo(kx+kw*.62,ky+1);g.fill();g.fillStyle='#463a5e';g.beginPath();g.moveTo(kx-kw*.62,ky+1);g.lineTo(kx,ky-kw*1.25);g.lineTo(kx-kw*.12,ky+1);g.fill();
   for(const d of [-1,1]){g.fillStyle='#2e2640';g.beginPath();g.moveTo(kx+d*kw*.5,ky+2);g.lineTo(kx+d*kw*.62,ky-kw*.5);g.lineTo(kx+d*kw*.74,ky+2);g.fill()}
   g.fillStyle='#7d5bc4';g.fillRect(kx-kw*.62,ky,kw*1.24,1.6*s);I.keep={x:kx,y:ky-kw*1.25,h:14*s};I.orb={x:kx,y:ky-kw*1.25-8*s}},
  gate(g,xr,yb,gw,gh,s,R,I){const x0=xr-gw*1.4,top=yb-gh*1.2;g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(xr-gw*.6,yb+1,gw*.95,gh*.08,0,0,TAU);g.fill();g.save();g.beginPath();g.rect(x0,top,xr-x0,yb-top);g.clip();ashlar(g,x0,top,xr,yb,5*s,'#524b5e',R,.1);cylShade(g,x0,xr,top,yb,.4);g.restore();
   for(let i=0;i<4;i++){const mx=x0+i*(xr-x0)/3.3;g.fillStyle='#5e5670';g.beginPath();g.moveTo(mx,top);g.lineTo(mx+(xr-x0)/14,top-6*s);g.lineTo(mx+(xr-x0)/7,top);g.fill()}
   const xm=xr-gw*.68,ow=gw*.8,oh=gh*.82;archPath(g,xm,yb,ow+3*s,oh+2*s,true);g.fillStyle='#6a6278';g.fill();archPath(g,xm,yb,ow,oh,true);const gi=g.createLinearGradient(0,yb-oh,0,yb);gi.addColorStop(0,'#0a0c0a');gi.addColorStop(1,'#1d4a32');g.fillStyle=gi;g.fill();
   g.save();archPath(g,xm,yb,ow,oh,true);g.clip();g.strokeStyle='#15131a';g.lineWidth=1.2*s;for(let i=1;i<5;i++){const x=xm-ow/2+ow*i/5;g.beginPath();g.moveTo(x,yb-oh-ow);g.lineTo(x,yb-oh*.35);g.stroke();g.fillStyle='#15131a';g.beginPath();g.moveTo(x-1.2*s,yb-oh*.35);g.lineTo(x,yb-oh*.25);g.lineTo(x+1.2*s,yb-oh*.35);g.fill()}g.restore();
   skull(g,xm,yb-oh-2.5*s,2.6*s);I.flames.push({x:x0+1.5*s,y:yb-oh*.65,s,k:'ghost'})},
  tower(g,cx,yb,Rr,ht,big,s,R,I){g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(cx+Rr*.3,yb+1,Rr*1.4,Rr*.35,0,0,TAU);g.fill();g.save();g.beginPath();g.rect(cx-Rr,yb-ht,Rr*2,ht);g.ellipse(cx,yb,Rr,Rr*.32,0,0,Math.PI);g.clip();ashlar(g,cx-Rr,yb-ht,cx+Rr,yb+Rr*.4,4.6*s,'#4c4658',R,.12);cylShade(g,cx-Rr,cx+Rr,yb-ht,yb+Rr,.6);g.restore();
   archPath(g,cx,yb-ht*.4,Rr*.36,Rr*.8,true);g.fillStyle='#7dffb0';g.fill();const ty=yb-ht;g.fillStyle='#3a3446';g.beginPath();g.ellipse(cx,ty,Rr*1.15,Rr*.36,0,0,TAU);g.fill();
   cone(g,cx,ty-1,Rr*1.2,Rr*.36,Rr*(big?3.2:2.2),'#3a2c52');g.fillStyle='#7d5bc4';g.fillRect(cx-Rr*1.2,ty-1.5*s,Rr*2.4,1.4*s);if(big)I.flames.push({x:cx+Rr*1.25,y:ty+Rr*.4,s:s*.8,k:'ghost'})}}};
function paintCastle(fac){const H=LAY.H,sk=LAY.sky,d=DPR(),s=LAY.sc,edge=y=>XS(FX0-14,y),cw=Math.ceil(XS(FX0+34,sk)+10),C=CAST[fac],R=RNG(fac.length*131+Math.round(H));
  const c=mkC(cw*d,H*d),g=c.getContext('2d');g.scale(d,d);const I={c,cw,flames:[],towers:[],cracks:[],keep:null},wt=sk-sk*.16;
  const wallP=()=>{g.beginPath();g.moveTo(0,wt);g.lineTo(edge(wt),wt);for(let y=wt;y<=H;y+=6)g.lineTo(edge(y),y);g.lineTo(edge(H),H);g.lineTo(0,H);g.closePath()};
  g.save();g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=10*s;g.shadowOffsetX=4*s;wallP();g.fillStyle='#000';g.fill();g.restore();
  g.save();wallP();g.clip();C.wall(g,0,cw,wt-4,H,R,s);const gr=g.createLinearGradient(0,0,edge(H),0);gr.addColorStop(0,'rgba(0,0,0,.42)');gr.addColorStop(.55,'rgba(0,0,0,.06)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,cw,H);g.restore();
  C.front(g,edge,wt,H,R,s);C.keep(g,edge(wt)*.46,wt,sk,s,R,I);
  const items=[];for(let b=1;b<NL;b+=2)items.push({k:'t',b,y:LAY.ly[b]+LAY.lhs[b]*.06});items.sort((a,b)=>(a.k===b.k?a.y-b.y:a.k==='t'?-1:1));
  for(const it of items){if(it.k==='g'){const gh=LAY.lhs[it.l]*.6,gw=clamp(gh*.62,9,edge(it.y)*.55);C.gate(g,edge(it.y)+gw*.3,it.y,gw,gh,SCL(it.l)*.95,R,I)}
    else{const big=it.b%2===1,Rr=clamp(edge(it.y)*.24,8,26)*DS(it.b)*(big?1:.72),cx=edge(it.y)-Rr*.7,ht=Rr*(big?2.5:1.8);C.tower(g,cx,it.y,Rr,ht,big,SCL(it.b),R,I);if(big)I.towers.push({x:cx,y:it.y-ht-Rr*.6,b:it.b})}}
  for(let i=0;i<10;i++){const y=lerp(wt+10,H-10,R()),pts=[[edge(y)-1,y]];let x=edge(y)-1,yy=y;for(let j=0;j<5;j++){x-=(3+R()*6)*s;yy+=(R()-.5)*9*s;pts.push([x,yy])}I.cracks.push(pts)}
  return I}

/* ---------- live bits: flames, banners, damage ---------- */
function flame(g,x,y,s,k,t){const f=Math.sin(t*13+x)*.5+Math.sin(t*21+y)*.5;
  if(k==='lantern'){const p=.75+.25*Math.sin(t*2.4+x);g.save();g.globalCompositeOperation='lighter';const r=g.createRadialGradient(x,y,0,x,y,10*s);r.addColorStop(0,`rgba(170,255,220,${.55*p})`);r.addColorStop(1,'rgba(170,255,220,0)');g.fillStyle=r;g.fillRect(x-10*s,y-10*s,20*s,20*s);g.restore();circle(g,x,y,1.8*s,'#e8fff4');return}
  const c=k==='ghost'?['125,255,176','200,255,225','60,200,120']:['255,150,40','255,236,150','220,70,20'];
  g.save();g.globalCompositeOperation='lighter';const r=g.createRadialGradient(x,y-3*s,0,x,y-3*s,13*s);r.addColorStop(0,`rgba(${c[0]},.42)`);r.addColorStop(1,`rgba(${c[0]},0)`);g.fillStyle=r;g.fillRect(x-13*s,y-16*s,26*s,26*s);g.restore();
  g.fillStyle='#2a2420';g.fillRect(x-.8*s,y,1.6*s,4*s);
  g.fillStyle=`rgb(${c[2]})`;g.beginPath();g.moveTo(x-2.6*s,y);g.quadraticCurveTo(x-3*s,y-4*s,x+f*1.2*s,y-(8+f*1.6)*s);g.quadraticCurveTo(x+3*s,y-4*s,x+2.6*s,y);g.fill();
  g.fillStyle=`rgb(${c[1]})`;g.beginPath();g.moveTo(x-1.3*s,y);g.quadraticCurveTo(x-1.4*s,y-2.5*s,x+f*.6*s,y-(4.6+f)*s);g.quadraticCurveTo(x+1.5*s,y-2.5*s,x+1.3*s,y);g.fill()}
function bannerCloth(g,x,y,len,col,col2,t,s){const wv=k=>Math.sin(t*5-k*3)*2.4*s*k;g.strokeStyle='#4a3a2a';g.lineWidth=1.6*s;g.beginPath();g.moveTo(x,y+len*.1);g.lineTo(x,y-len);g.stroke();circle(g,x,y-len,1.6*s,'#f2c230');
  const L=len*.95,Hh=len*.5;g.beginPath();g.moveTo(x,y-len+2*s);for(let i=0;i<=8;i++){const k=i/8;g.lineTo(x+L*k,y-len+2*s+wv(k))}for(let i=8;i>=0;i--){const k=i/8;g.lineTo(x+L*k-(i===8?L*.18:0),y-len+2*s+Hh+wv(k)*.9-(i===8?Hh*.5:0))}g.closePath();
  const gr=g.createLinearGradient(x,0,x+L,0);gr.addColorStop(0,shade(col,1.15));gr.addColorStop(1,shade(col,.7));g.fillStyle=gr;g.fill();circle(g,x+L*.4,y-len+2*s+Hh*.5+wv(.4),Hh*.22,col2)}
function drawHold(g,S,si,B,CI){const W=LAY.W,hp=S.hp/S.max,t=B.t,F=FACTIONS[S.fac],sk=LAY.sky;
  const fall=B.over&&((B.res==='win'&&si===1)||(B.res==='lose'&&si===0))?Math.min(1,B.endT/1.8):0;
  g.save();if(si){g.translate(W,0);g.scale(-1,1)}
  if(fall){g.translate((Math.random()-.5)*6*(1-fall),fall*fall*LAY.H*.12);g.globalAlpha=1-fall*.35}
  g.drawImage(CI.c,0,0,CI.cw,LAY.H);
  // cracks as the walls take damage
  const nc=Math.floor((1-hp)*12);g.strokeStyle='rgba(20,12,8,.75)';g.lineWidth=1.3*LAY.sc;g.lineCap='round';for(let i=0;i<Math.min(nc,CI.cracks.length);i++){g.beginPath();CI.cracks[i].forEach((p,j)=>j?g.lineTo(...p):g.moveTo(...p));g.stroke()}
  for(const f of CI.flames)flame(g,f.x,f.y,f.s,f.k,t+si*1.7);
  if(CI.orb){const p=.7+.3*Math.sin(t*3);g.save();g.globalCompositeOperation='lighter';const r=g.createRadialGradient(CI.orb.x,CI.orb.y,0,CI.orb.x,CI.orb.y,12*LAY.sc);r.addColorStop(0,`rgba(125,255,176,${.7*p})`);r.addColorStop(1,'rgba(125,255,176,0)');g.fillStyle=r;g.fillRect(CI.orb.x-12*LAY.sc,CI.orb.y-12*LAY.sc,24*LAY.sc,24*LAY.sc);g.restore();circle(g,CI.orb.x,CI.orb.y+Math.sin(t*2)*1.5,2.6*LAY.sc,'#d8ffe8')}
  if(CI.keep){const gold=si===0&&typeof PROG!=='undefined'&&PROG.f[S.fac]&&PROG.f[S.fac].done;
    g.save();if(si){g.translate(CI.keep.x*2,0);g.scale(-1,1)}bannerCloth(g,CI.keep.x,CI.keep.y,CI.keep.h,gold?'#f2c230':F.col,F.col2,t,LAY.sc);g.restore()}
  // smoke and fire when the walls are failing
  const spots=[...CI.towers,...(CI.keep?[{x:CI.keep.x,y:CI.keep.y+CI.keep.h*.6}]:[])];
  if(hp<.55)spots.forEach((p,i)=>{if(i>Math.floor((.55-hp)*8))return;for(let j=0;j<5;j++){const k=((t*.35+j/5+i*.13)%1);circle(g,p.x+Math.sin(j+t+i)*4*LAY.sc+k*10*LAY.sc,p.y-k*46*LAY.sc,(3+k*11)*LAY.sc,`rgba(${50+k*30},${45+k*30},${45+k*30},${.5*(1-k)})`)}});
  if(hp<.3)spots.forEach((p,i)=>{if(i%2)return;flame(g,p.x-3*LAY.sc,p.y+4*LAY.sc,LAY.sc*1.3,'fire',t+i);flame(g,p.x+3*LAY.sc,p.y+6*LAY.sc,LAY.sc,'fire',t+i*2)});
  g.restore();g.globalAlpha=1;
  if(fall>0&&fall<1){const x0=si?W-CI.cw*.5:CI.cw*.5;for(let i=0;i<6;i++){const y=LAY.sky+(LAY.H-LAY.sky)*(i+.5)/6,k=fall;circle(g,x0+Math.sin(i*3)*CI.cw*.3,y-k*20,(14+k*30)*LAY.sc,`rgba(150,135,115,${.45*(1-k)})`)}}}
function towerPos(CI,si,b){const t=CI.towers.find(t=>t.b===b)||CI.towers[0];return t?{x:si?LAY.W-t.x:t.x,y:t.y}:{x:si?LAY.W-20:20,y:LAY.sky}}

