/* ===================== INK LEGION: ink and paper ===================== */
const TAU=Math.PI*2,lerp=(a,b,k)=>a+(b-a)*k,INK='#1c1712';
function mkC(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c}
function rngI(s){let x=s>>>0||3;return()=>{x=(x*1664525+1013904223)>>>0;return x/4294967296}}
const GROUND=H=>H*(innerWidth<700?.88:.8);
/* ---------- the land: paper, ink-wash hills, brush grass ---------- */
function paintLand(S,H,d,night){const W=Math.round((WORLD+240)*S),c=mkC(W*d,H*d),g=c.getContext('2d');g.scale(d,d);const R=rngI(77),gy=GROUND(H);
  const sky=g.createLinearGradient(0,0,0,gy);sky.addColorStop(0,night?'#2a2c44':'#f3ead6');sky.addColorStop(1,night?'#4a4660':'#e9dcbc');g.fillStyle=sky;g.fillRect(0,0,W,H);
  // paper grain
  g.fillStyle=night?'rgba(255,255,255,.03)':'rgba(120,90,50,.05)';for(let i=0;i<W*H/900;i++)g.fillRect(R()*W,R()*H,1.4,1.4);
  // a big brush sun or moon
  g.fillStyle=night?'rgba(240,236,220,.9)':'rgba(200,70,50,.85)';g.beginPath();g.arc(W*.55,H*.2,H*.07,0,TAU);g.fill();
  // far mountains in ink wash
  const wash=(base,amp,col,f,ph)=>{g.fillStyle=col;g.beginPath();g.moveTo(0,gy);for(let x=0;x<=W;x+=8){const y=base-amp*(.55+.45*Math.sin(x/W*f+ph))*(.6+.4*Math.abs(Math.sin(x/W*f*2.3+ph*2)));g.lineTo(x,y)}g.lineTo(W,gy);g.fill()};
  wash(gy-H*.18,H*.32,night?'rgba(20,20,40,.35)':'rgba(60,60,70,.16)',9,1.2);wash(gy-H*.1,H*.2,night?'rgba(20,20,40,.45)':'rgba(60,70,60,.22)',15,2.6);
  // ink trees on the middle hills
  for(let i=0;i<70;i++){const x=R()*W,y=gy-H*.06-R()*H*.06,h=H*(.04+R()*.06);g.strokeStyle=night?'rgba(10,10,20,.7)':'rgba(28,23,18,.6)';g.lineWidth=1.4;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(x,y-h);g.stroke();
    g.fillStyle=night?'rgba(10,10,20,.55)':'rgba(40,50,35,.45)';for(let k=0;k<3;k++){g.beginPath();g.ellipse(x+(R()-.5)*h*.4,y-h*(.7+k*.12),h*(.3-k*.07),h*.12,0,0,TAU);g.fill()}}
  // the ground
  const gg=g.createLinearGradient(0,gy-6,0,H);gg.addColorStop(0,night?'#4a4a3a':'#cdbb8a');gg.addColorStop(1,night?'#2e2e24':'#b8a170');g.fillStyle=gg;g.fillRect(0,gy-6,W,H-gy+6);
  g.strokeStyle=INK;g.lineWidth=2.2;g.beginPath();g.moveTo(0,gy-4);for(let x=0;x<=W;x+=16)g.lineTo(x,gy-4+Math.sin(x*.05)*1.2);g.stroke();
  g.strokeStyle=night?'rgba(10,10,10,.5)':'rgba(28,23,18,.45)';g.lineWidth=1.1;for(let i=0;i<W/5;i++){const x=R()*W,y=gy-4;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+2,y-4,x+(R()-.5)*5,y-5-R()*6);g.stroke()}
  for(let i=0;i<W/18;i++){g.fillStyle='rgba(28,23,18,.2)';g.fillRect(R()*W,gy+R()*(H-gy),3+R()*6,1.2)}
  return{c,W}}
/* ---------- statues ---------- */
function drawStatue(g,side,f,t){const C=SIDEC[side],stone='#c9c0ae',stone2='#a89e8a';g.lineJoin='round';g.lineCap='round';
  g.fillStyle=stone2;g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.rect(-28,-22,56,22);g.fill();g.stroke();g.beginPath();g.rect(-22,-34,44,12);g.fillStyle=stone;g.fill();g.stroke();
  // the stone warrior
  g.fillStyle=stone;g.beginPath();g.moveTo(-12,-34);g.lineTo(-9,-62);g.lineTo(-14,-86);g.lineTo(14,-86);g.lineTo(9,-62);g.lineTo(12,-34);g.closePath();g.fill();g.stroke();
  g.beginPath();g.arc(0,-96,9,0,TAU);g.fill();g.stroke();g.fillStyle=C.c;g.fillRect(-9,-100,18,3.5);g.strokeRect(-9,-100,18,3.5);
  g.strokeStyle=INK;g.lineWidth=5;g.beginPath();g.moveTo(12,-82);g.lineTo(22,-70);g.lineTo(24,-108);g.stroke();g.strokeStyle=stone;g.lineWidth=3;g.stroke();
  g.lineWidth=2;g.strokeStyle=INK;g.beginPath();g.moveTo(24,-108);g.lineTo(24,-40);g.stroke();g.fillStyle='#e8e0cc';g.beginPath();g.moveTo(24,-116);g.lineTo(27,-106);g.lineTo(21,-106);g.closePath();g.fill();g.stroke();
  g.fillStyle=C.c;g.beginPath();g.moveTo(-14,-82);g.quadraticCurveTo(-24,-60,-20,-40);g.lineTo(-12,-44);g.lineTo(-11,-80);g.fill();g.stroke();
  // banners
  for(const x of[-34,34]){g.strokeStyle=INK;g.lineWidth=1.6;g.beginPath();g.moveTo(x,0);g.lineTo(x,-70);g.stroke();const w=Math.sin(t*3+x)*2;g.fillStyle=C.c;g.beginPath();g.moveTo(x,-70);g.quadraticCurveTo(x+9,-68+w,x+16,-66);g.lineTo(x+16,-50);g.quadraticCurveTo(x+9,-52+w,x,-54);g.fill();g.stroke()}
  // cracks as it breaks
  g.strokeStyle=INK;g.lineWidth=1.2;if(f<.7){g.beginPath();g.moveTo(-6,-80);g.lineTo(-2,-70);g.lineTo(-6,-62);g.stroke()}if(f<.45){g.beginPath();g.moveTo(6,-56);g.lineTo(2,-46);g.lineTo(6,-38);g.moveTo(-18,-10);g.lineTo(-10,-16);g.stroke()}
  if(f<.25){for(let i=0;i<3;i++){const k=(t*.5+i/3)%1;g.fillStyle=`rgba(40,35,30,${.4*(1-k)})`;g.beginPath();g.arc(-4+i*5+k*6,-96-k*40,5+k*8,0,TAU);g.fill()}}}
function drawDeposit(g,D,t){const f=D.g/D.max;g.strokeStyle=INK;g.lineWidth=1.6;g.lineJoin='round';const rocks=[[-14,-5,9,6],[0,-8,12,9],[13,-5,8,6],[-5,-14,8,6]];
  for(const[x,y,w,h]of rocks){g.fillStyle='#8f8676';g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.fill();g.stroke()}
  const n=Math.ceil(f*9);for(let i=0;i<n;i++){const x=-14+((i*37)%28),y=-4-((i*23)%14);g.fillStyle='#f2c23a';g.beginPath();g.moveTo(x,y-3);g.lineTo(x+3,y);g.lineTo(x,y+2.4);g.lineTo(x-3,y);g.closePath();g.fill();g.lineWidth=.8;g.stroke()}
  if(n){const k=(t*1.3)%1,i=Math.floor(t*1.3)%n,x=-14+((i*37)%28),y=-4-((i*23)%14);g.strokeStyle=`rgba(255,250,200,${1-k})`;g.lineWidth=1;g.beginPath();g.moveTo(x-4*k,y-6*k);g.lineTo(x+4*k,y-6*k);g.moveTo(x,y-10*k);g.lineTo(x,y-2*k);g.stroke()}}
/* ---------- the stick folk ---------- */
function limb(g,x1,y1,x2,y2){g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}
function leg2(g,hx,hy,fx,fy,bend){const mx=(hx+fx)/2+bend,my=(hy+fy)/2;g.beginPath();g.moveTo(hx,hy);g.lineTo(mx,my);g.lineTo(fx,fy);g.stroke()}
function arm2(g,sx,sy,hx,hy,bend){const mx=(sx+hx)/2+bend*.6,my=(sy+hy)/2+Math.abs(bend);g.beginPath();g.moveTo(sx,sy);g.lineTo(mx,my);g.lineTo(hx,hy);g.stroke()}
function drawStick(g,u,t){const T=TYPES[u.type],k=T.h/30,C=SIDEC[u.side],mode=u.mode,walk=mode==='walk',atk=mode==='atk',a=Math.min(1,(u.t||0)/.45),ph=(u.p||0)*TAU,big=u.type==='giant';
  g.save();g.scale(k,k);g.strokeStyle=INK;g.lineCap='round';g.lineJoin='round';g.lineWidth=big?3.4/k*1.4:2.1;
  const bob=walk?Math.abs(Math.sin(ph))*1.2:Math.sin((t+u.id)*2)*.3,lean=walk?.12:atk?.18*Math.sin(a*Math.PI):.02;
  const hip=[0,-12+bob],nk=[hip[0]+Math.sin(lean)*11,hip[1]-11],hd=[nk[0]+1,nk[1]-4.4],sh=[nk[0],nk[1]+1.4];
  // legs
  const sw=walk?Math.sin(ph):0,st=mode==='mine'?.3:0;
  leg2(g,hip[0],hip[1],-sw*5-st*2,0,1.2+sw*.6);leg2(g,hip[0],hip[1],sw*5+st*3,0,1.2-sw*.6);
  // body
  limb(g,hip[0],hip[1],nk[0],nk[1]);
  if(big){g.lineWidth=2;g.fillStyle='#e9dfca';g.beginPath();g.ellipse((hip[0]+nk[0])/2,(hip[1]+nk[1])/2,4.2,6.4,lean,0,TAU);g.fill();g.stroke();g.fillStyle=C.c;g.fillRect(hip[0]-4,hip[1]-2,8,2.4);g.lineWidth=3.4/k*1.4}
  // head
  g.fillStyle=u.hit>0?'#fff':'#f3ead6';g.beginPath();g.arc(hd[0],hd[1],3.6,0,TAU);g.fill();g.lineWidth=big?2:1.8;g.stroke();
  // team mark: headband, or a hat
  if(u.type==='mage'){g.fillStyle=C.c;g.beginPath();g.moveTo(hd[0]-5,hd[1]-2);g.lineTo(hd[0]+2,hd[1]-12);g.lineTo(hd[0]+5,hd[1]-2);g.closePath();g.fill();g.stroke()}
  else if(u.type==='miner'){g.fillStyle=C.c;g.beginPath();g.arc(hd[0],hd[1]-1,3.9,Math.PI,TAU);g.fill();g.stroke();g.fillStyle='#ffe08a';g.beginPath();g.arc(hd[0]+3.6,hd[1]-2,1,0,TAU);g.fill()}
  else if(u.type==='spear'){g.fillStyle=C.c;g.beginPath();g.moveTo(hd[0]-4,hd[1]-2);g.quadraticCurveTo(hd[0]-2,hd[1]-9,hd[0]+2,hd[1]-8);g.quadraticCurveTo(hd[0]-1,hd[1]-5,hd[0]+4,hd[1]-2);g.closePath();g.fill();g.stroke()}
  else{g.strokeStyle=C.c;g.lineWidth=1.6;g.beginPath();g.moveTo(hd[0]-3.5,hd[1]-1.4);g.lineTo(hd[0]+3.5,hd[1]-1.4);g.stroke();g.beginPath();g.moveTo(hd[0]-3.4,hd[1]-1.2);g.lineTo(hd[0]-6.5,hd[1]+1+Math.sin(t*6+u.id)*1);g.stroke()}
  g.strokeStyle=INK;g.lineWidth=big?3.4/k*1.4:2.1;
  // arms and weapons
  const S=sh[0],Y=sh[1];
  switch(u.type){
   case'miner':{const sw2=mode==='mine'?Math.sin((t+u.id)*7.2):atk?-Math.cos(a*Math.PI):-.5;const hx=S+6+sw2*4,hy=Y+2-sw2*6;arm2(g,S,Y,hx,hy,-1);arm2(g,S,Y,hx-1,hy+1,1);
     g.save();g.translate(hx,hy);g.rotate(-1.2-sw2*.9);g.strokeStyle='#6a4a2a';g.lineWidth=1.6;limb(g,0,0,10,0);g.strokeStyle=INK;g.lineWidth=1.6;g.beginPath();g.moveTo(10,-4);g.quadraticCurveTo(12.5,0,10,4);g.stroke();g.restore();
     if(u.carry>0){g.fillStyle='#d8b860';g.beginPath();g.ellipse(S-5,Y+3,4.2,5,.3,0,TAU);g.fill();g.lineWidth=1.4;g.stroke()}break}
   case'sword':{const an=atk?lerp(-2.4,.7,a<.35?0:Math.min(1,(a-.35)/.3)):walk?-.9+Math.sin(ph)*.2:-.9;const hx=S+Math.cos(an+.6)*8,hy=Y+Math.sin(an+.6)*8+4;arm2(g,S,Y,S-3-sw*3,Y+8,1);arm2(g,S,Y,hx,hy,-1);
     g.save();g.translate(hx,hy);g.rotate(an);g.strokeStyle='#d8dde4';g.lineWidth=2;limb(g,0,0,12,0);g.strokeStyle=INK;g.lineWidth=.8;limb(g,0,-1,12,0);g.lineWidth=1.8;limb(g,0,-2.2,0,2.2);g.restore();break}
   case'archer':{const dr=atk?Math.min(1,a*2.2):0;const bx=S+8,by=Y+1;arm2(g,S,Y,bx,by,-.5);arm2(g,S,Y,S+5-dr*5,Y+1,1);g.strokeStyle='#6a4a2a';g.lineWidth=1.8;g.beginPath();g.arc(bx-3,by,8,-1.2,1.2);g.stroke();
     g.strokeStyle=INK;g.lineWidth=.6;const ex=bx-3+Math.cos(1.2)*8;g.beginPath();g.moveTo(ex,by-Math.sin(1.2)*8);g.lineTo(S+5-dr*5,Y+1);g.lineTo(ex,by+Math.sin(1.2)*8);g.stroke();if(dr>0&&dr<1){g.lineWidth=1;limb(g,S+5-dr*5,Y+1,S+14,Y+1)}break}
   case'spear':{const th=atk?Math.sin(a*Math.PI)*8:0;arm2(g,S,Y,S+4+th,Y+3,-1);g.save();g.strokeStyle='#7a5632';g.lineWidth=1.8;limb(g,S-10+th,Y+4,S+18+th,Y+2);g.fillStyle='#dfe4ea';g.strokeStyle=INK;g.lineWidth=1;g.beginPath();g.moveTo(S+18+th,Y-.2);g.lineTo(S+24+th,Y+1.8);g.lineTo(S+18+th,Y+4);g.closePath();g.fill();g.stroke();g.restore();
     g.lineWidth=1.6;g.fillStyle=C.c;g.beginPath();g.ellipse(S+5,Y+6,4.4,7,0,0,TAU);g.fill();g.stroke();g.fillStyle=C.l;g.beginPath();g.arc(S+5,Y+6,1.4,0,TAU);g.fill();break}
   case'mage':{const up=atk?Math.sin(a*Math.PI):0;arm2(g,S,Y,S+6,Y+2-up*8,-1);arm2(g,S,Y,S-2,Y+8,1);g.strokeStyle='#6a4a2a';g.lineWidth=1.8;limb(g,S+6,Y-6-up*8,S+6,Y+12-up*8);g.fillStyle=C.c;g.beginPath();g.arc(S+6,Y-7-up*8,2.4+up*1.5,0,TAU);g.fill();g.strokeStyle=INK;g.lineWidth=1;g.stroke();
     if(up>.3){g.fillStyle=`rgba(255,255,255,${up*.6})`;g.beginPath();g.arc(S+6,Y-7-up*8,4+up*3,0,TAU);g.fill()}break}
   case'giant':{const an=atk?lerp(-2.6,.9,a<.4?0:Math.min(1,(a-.4)/.3)):-1.6+Math.sin(t*1.5)*.1;const hx=S+Math.cos(an+.4)*8,hy=Y+Math.sin(an+.4)*8+3;arm2(g,S,Y,hx,hy,-1);arm2(g,S,Y,S-3,Y+9,1);
     g.save();g.translate(hx,hy);g.rotate(an);g.fillStyle='#8a6440';g.lineWidth=1.4;g.beginPath();g.moveTo(0,-1.2);g.lineTo(14,-3.2);g.quadraticCurveTo(17,0,14,3.2);g.lineTo(0,1.2);g.closePath();g.fill();g.stroke();g.restore();break}}
  g.restore()}
/* projectiles */
function drawProj(g,p,X,Y,s){const k=Math.min(1,p.t/p.T),x=lerp(p.x,p.tx,k),y=lerp(p.y,p.ty,k)-Math.sin(k*Math.PI)*Math.abs(p.tx-p.x)*p.arc,k2=Math.min(1,k+.03),x2=lerp(p.x,p.tx,k2),y2=lerp(p.y,p.ty,k2)-Math.sin(k2*Math.PI)*Math.abs(p.tx-p.x)*p.arc;
  g.save();g.translate(X(x),Y(y));g.rotate(Math.atan2((y2-y),(x2-x)||1e-6));g.scale(s,s);
  if(p.kind==='arrow'){g.strokeStyle=INK;g.lineWidth=1;g.beginPath();g.moveTo(-8,0);g.lineTo(4,0);g.stroke();g.fillStyle=INK;g.beginPath();g.moveTo(5,0);g.lineTo(2,-1.6);g.lineTo(2,1.6);g.fill()}
  else{const C=SIDEC[p.side];g.fillStyle=C.c;g.beginPath();g.arc(0,0,3.4,0,TAU);g.fill();g.fillStyle='rgba(28,23,18,.6)';for(let i=1;i<4;i++){g.beginPath();g.arc(-i*3.4,Math.sin(i*2+p.t*20)*1.2,3-i*.7,0,TAU);g.fill()}}
  g.restore()}
