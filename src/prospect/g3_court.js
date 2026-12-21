/* =================== THE COURT ===================
   World units are feet. x runs -25..25 across, y from the far baseline (0) towards half-way (47), z is height.
   The hoop sits at (0, 5.25) with the rim 10 ft up. A real perspective camera looks from beyond the top of the key. */
const HOOP={x:0,y:5.25,z:10},RIM=.75,BOARD_Y=4,ARC=23.75,CORNER_X=22,CORNER_Y=14;
const CAM={x:0,y:60,z:23},LOOK={x:0,y:13.5,z:0};let XW=25;
let cv=null,ctx=null,W=0,H=0,dpr=1,F=1,OX=0,OY=0,bgc=null,bgKey='';
let fy_,fz_,uy_,uz_;function setCam(cy,cz,ly,xw,lz,cx){CAM.y=cy;CAM.z=cz;LOOK.y=ly;LOOK.z=lz||0;CAM.x=cx||0;XW=xw;const dy=LOOK.y-CAM.y,dz=LOOK.z-CAM.z,l=hyp(dy,dz);fy_=dy/l;fz_=dz/l;uy_=fz_;uz_=-fy_}setCam(60,23,13.5,25);
function proj(x,y,z){const dx=x-CAM.x,dy=y-CAM.y,dz=z-CAM.z,dep=dy*fy_+dz*fz_,up=dy*uy_+dz*uz_;return[OX+F*dx/dep,OY-F*up/dep,F/dep]}
/* size the canvas so the near corners of the floor just fill the width, and the arena shows above the backboard */
function fitCourt(){cv=$('#cv');if(!cv)return;const st=$('#stage'),par=st.parentElement;F=1;OX=0;OY=0;
  const avail=Math.max(300,innerHeight-(st.getBoundingClientRect().top+scrollY)-118),pw=Math.min(par.clientWidth,920),tall=avail/pw>1.05;
  if(tall)setCam(40,52,17.5,16.2);else setCam(50,25,12.5,23);
  const xs=[[23.2,0],[23.2,9],[19.5,22],[XW,36]].flatMap(([x,y])=>[proj(-x,y,0)[0],proj(x,y,0)[0]]),sx0=Math.min(...xs),sx1=Math.max(...xs),sy0=proj(0,-1.5,15.5)[1],sy1=proj(0,tall?36.5:37.5,0)[1],asp=(sy1-sy0)/(sx1-sx0);
  let w=pw;if(w*asp>avail)w=Math.max(280,avail/asp);
  W=Math.round(w);H=Math.round(w*asp);st.style.width=W+'px';F=W/(sx1-sx0);OX=-sx0*F;OY=-sy0*F;
  dpr=Math.min(2,devicePixelRatio||1);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.height=H+'px';ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
  const key=W+'x'+H+':'+(S&&S.home||'');if(key!==bgKey){bgKey=key;buildCourt()}}
function poly(g,pts){g.beginPath();pts.forEach((p,i)=>{const q=proj(p[0],p[1],p[2]||0);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.closePath()}
function line3(g,pts){g.beginPath();pts.forEach((p,i)=>{const q=proj(p[0],p[1],p[2]||0);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])})}
function arcPts(cx,cy,r,a0,a1,n=40){const o=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;o.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}return o}
let seed=7;const sr=()=>(seed=(seed*16807)%2147483647)/2147483647;
function buildCourt(){const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);seed=7;
  const YN=Math.min(50,CAM.y-2.5),YH=Math.min(47,YN);const home=S&&S.home||{kit:'#ff8a2a',code:'PRO',name:'Prospect'},hk=home.kit;
  /* arena: dark bowl, light rigs, crowd */
  const hz=proj(0,-9,0)[1];const sky=g.createLinearGradient(0,0,0,hz);sky.addColorStop(0,'#07070d');sky.addColorStop(1,'#1a1b2b');g.fillStyle=sky;g.fillRect(0,0,W,hz+2);
  for(let i=0;i<5;i++){const lx=W*(.1+i*.2),beam=g.createRadialGradient(lx,0,2,lx,0,H*.5);beam.addColorStop(0,'rgba(255,240,210,.22)');beam.addColorStop(1,'rgba(255,240,210,0)');g.fillStyle=beam;g.fillRect(lx-H*.5,0,H,H*.5);g.fillStyle='#fff6dd';g.beginPath();g.arc(lx,3,2.2,0,7);g.fill()}
  const SH=['#d7263d','#1b4fbf','#f5c400','#1f9d55','#f4f4f4','#7b2cbf','#ff7a00','#222','#3a86ff',hk,hk,hk],SK=['#f1c9a5','#e0ac83','#c68a5e','#8d5a3b','#5e3a26'];
  const rows=18,top=hz*.16;for(let r=0;r<rows;r++){const y=top+(hz*.82-top)*r/rows,sz=1.6+r*.16,dk=.45+r/rows*.55;
    g.fillStyle=`rgba(0,0,0,${.5-dk*.35})`;g.fillRect(0,y+sz*2.2,W,sz*.7);
    for(let x=-2;x<W+4;x+=sz*2.2){if(sr()<.06)continue;const jx=x+sr()*sz;g.globalAlpha=dk;g.fillStyle=SH[Math.floor(sr()*SH.length)];g.fillRect(jx,y+sz*1.1,sz*1.8,sz*1.4);g.fillStyle=SK[Math.floor(sr()*SK.length)];g.beginPath();g.arc(jx+sz*.9,y+sz*.6,sz*.62,0,7);g.fill();g.globalAlpha=1}}
  /* LED ribbon board above the floor */
  const rb0=proj(-40,-8.5,3.2),rb1=proj(40,-8.5,0);g.fillStyle='#0b0c14';g.fillRect(0,rb0[1],W,rb1[1]-rb0[1]);
  const rh=rb1[1]-rb0[1];g.save();g.beginPath();g.rect(0,rb0[1]+rh*.12,W,rh*.76);g.clip();const lg=g.createLinearGradient(0,0,W,0);lg.addColorStop(0,hk);lg.addColorStop(.5,'#ff8a2a');lg.addColorStop(1,hk);g.fillStyle=lg;g.globalAlpha=.85;g.fillRect(0,rb0[1],W,rh);g.globalAlpha=1;
  g.font=`italic 800 ${Math.round(rh*.62)}px "Barlow Condensed",sans-serif`;g.textBaseline='middle';g.textAlign='center';g.fillStyle='#fff';const words=[home.name.toUpperCase(),'PROSPECT','EVERYGAME'];for(let x=0,i=0;x<W+200;i++){const t=words[i%3];g.fillText(t,x+g.measureText(t).width/2,rb0[1]+rh/2);x+=g.measureText(t).width+rh*1.6}
  g.fillStyle='rgba(0,0,0,.18)';for(let y=rb0[1];y<rb1[1];y+=2)g.fillRect(0,y,W,1);g.restore();
  /* the floor: maple planks running towards the hoop */
  g.fillStyle='#3a2a1c';poly(g,[[-60,-8.5],[60,-8.5],[60,YN],[-60,YN]]);g.fill();
  for(let x=-40;x<40;x+=.55){const t=sr(),base=[214+t*18,160+t*16,104+t*12];g.fillStyle=`rgb(${base[0]|0},${base[1]|0},${base[2]|0})`;poly(g,[[x,-8.5],[x+.56,-8.5],[x+.56,YN],[x,YN]]);g.fill()}
  g.strokeStyle='rgba(90,50,20,.22)';g.lineWidth=.6;for(let x=-40;x<40;x+=.55){line3(g,[[x,-8.5],[x,YN]]);g.stroke()}
  g.strokeStyle='rgba(90,50,20,.28)';for(let i=0;i<520;i++){const x=-40+Math.floor(sr()*145)*.55,y=-8+sr()*(YN+8);line3(g,[[x,y],[x+.55,y]]);g.stroke()}
  for(let i=0;i<900;i++){const x=-30+sr()*60,y=-8+sr()*(YN+6),p=proj(x,y,0);g.fillStyle=`rgba(120,70,30,${.05+sr()*.08})`;g.fillRect(p[0],p[1],p[2]*(.6+sr()*1.4),.7)}
  /* out-of-bounds apron in the home colour */
  g.globalAlpha=.9;g.fillStyle=hk;poly(g,[[-30,-8.5],[30,-8.5],[30,0],[-30,0]]);g.fill();poly(g,[[-30,0],[-25,0],[-25,YN],[-30,YN]]);g.fill();poly(g,[[25,0],[30,0],[30,YN],[25,YN]]);g.fill();g.globalAlpha=1;
  g.fillStyle='rgba(0,0,0,.18)';poly(g,[[-30,-8.5],[30,-8.5],[30,0],[-30,0]]);g.fill();
  /* lettering on the baseline apron */
  {const p=proj(0,-3.6,0),p2=proj(0,-2.6,0),fs=(p2[1]-p[1])*1.6;g.save();g.translate(p[0],(p[1]+p2[1])/2);g.scale(1,.55);g.font=`italic 900 ${Math.round(fs*2.4)}px "Barlow Condensed",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(255,255,255,.85)';g.fillText(home.name.toUpperCase(),0,0);g.restore()}
  /* the painted key */
  g.fillStyle=hk;g.globalAlpha=.82;poly(g,[[-8,0],[8,0],[8,19],[-8,19]]);g.fill();g.globalAlpha=1;
  g.fillStyle='rgba(255,255,255,.06)';poly(g,[[-8,0],[8,0],[8,19],[-8,19]]);g.fill();
  /* centre logo peeking in at half-way */
  g.save();if(CAM.y>53){line3(g,arcPts(0,47,6,Math.PI,2*Math.PI));g.closePath();}else g.beginPath();g.fillStyle=hk;g.globalAlpha=.55;g.fill();g.restore();g.globalAlpha=1;
  /* lines */
  const lw=k=>Math.max(1.2,k*.17);const mid=proj(0,20,0)[2];g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=lw(mid);g.lineJoin='round';
  line3(g,[[-25,YH],[-25,0],[25,0],[25,YH]]);g.stroke();line3(g,[[-25,YH],[25,YH]]);g.stroke();
  line3(g,[[-8,0],[-8,19],[8,19],[8,0]]);g.stroke();
  line3(g,[[-6,0],[-6,19]]);g.stroke();line3(g,[[6,0],[6,19]]);g.stroke();
  line3(g,arcPts(0,19,6,0,Math.PI));g.stroke();
  g.setLineDash([4,5]);line3(g,arcPts(0,19,6,Math.PI,2*Math.PI));g.stroke();g.setLineDash([]);
  line3(g,arcPts(0,5.25,4,0,Math.PI));g.stroke();
  const a0=Math.acos(CORNER_X/ARC),cy=HOOP.y+Math.sin(a0)*ARC;line3(g,[[-CORNER_X,0],[-CORNER_X,cy],...arcPts(0,HOOP.y,ARC,Math.PI-a0,a0,60),[CORNER_X,cy],[CORNER_X,0]]);g.stroke();
  if(CAM.y>53)line3(g,arcPts(0,47,6,Math.PI,2*Math.PI)),g.stroke();
  [7,8,11,14].forEach(y=>{line3(g,[[-8,y],[-8.7,y]]);g.stroke();line3(g,[[8,y],[8.7,y]]);g.stroke()});
  /* gloss: arena lights reflected in the varnish */
  [[0,9,1],[-14,26,.6],[14,26,.6],[0,34,.5]].filter(q=>q[1]<CAM.y-6).forEach(([x,y,a])=>{const p=proj(x,y,0),r=p[2]*9,gr=g.createRadialGradient(p[0],p[1],0,p[0],p[1],r);gr.addColorStop(0,`rgba(255,250,235,${.22*a})`);gr.addColorStop(1,'rgba(255,250,235,0)');g.fillStyle=gr;g.save();g.translate(p[0],p[1]);g.scale(1,.42);g.translate(-p[0],-p[1]);g.beginPath();g.arc(p[0],p[1],r,0,7);g.fill();g.restore()});
  const vg=g.createRadialGradient(W/2,H*.55,H*.3,W/2,H*.55,H*.9);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.35)');g.fillStyle=vg;g.fillRect(0,hz,W,H-hz);
  /* the basket stanchion behind the baseline */
  const pb=proj(0,-5.2,0),pk=pb[2];g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(pb[0],pb[1]+pk*.4,pk*4.2,pk*1.3,0,0,7);g.fill();
  g.fillStyle='#14151d';poly(g,[[-1.8,-7.6,2.4],[1.8,-7.6,2.4],[1.8,-5,2.4],[-1.8,-5,2.4]]);g.fill();
  g.fillStyle='#22242f';poly(g,[[-1.8,-5,0],[1.8,-5,0],[1.8,-5,2.4],[-1.8,-5,2.4]]);g.fill();g.fillStyle=hk;poly(g,[[-1.8,-5,1.9],[1.8,-5,1.9],[1.8,-5,2.15],[-1.8,-5,2.15]]);g.fill();
  g.strokeStyle='#2a2d3c';g.lineWidth=pk*.55;line3(g,[[0,-6,3.4],[0,-6,11],[0,BOARD_Y-.2,11.2]]);g.stroke();
  g.strokeStyle='#3c4052';g.lineWidth=pk*.3;line3(g,[[0,-6,7],[0,BOARD_Y-.2,10]]);g.stroke();
  /* glass backboard */
  g.fillStyle='rgba(200,225,255,.16)';poly(g,[[-3,BOARD_Y,8.9],[3,BOARD_Y,8.9],[3,BOARD_Y,12.4],[-3,BOARD_Y,12.4]]);g.fill();
  g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=Math.max(1.5,pk*.12);poly(g,[[-3,BOARD_Y,8.9],[3,BOARD_Y,8.9],[3,BOARD_Y,12.4],[-3,BOARD_Y,12.4]]);g.stroke();
  g.lineWidth=Math.max(1.2,pk*.09);poly(g,[[-1,BOARD_Y,10],[1,BOARD_Y,10],[1,BOARD_Y,11.5],[-1,BOARD_Y,11.5]]);g.stroke();
  g.fillStyle='rgba(255,255,255,.08)';poly(g,[[-3,BOARD_Y,12.4],[-1.2,BOARD_Y,12.4],[-2.4,BOARD_Y,8.9],[-3,BOARD_Y,8.9]]);g.fill();
  bgc=c}
/* rim and net are drawn live: the net swings when the ball drops through */
function rimPts(z,r,n){const o=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;o.push([HOOP.x+Math.cos(a)*r,HOOP.y+Math.sin(a)*r,z])}return o}
function drawShotClock(g,v){const p0=proj(-.9,BOARD_Y-.1,13.4),p1=proj(.9,BOARD_Y-.1,12.5);g.fillStyle='#08080c';g.fillRect(p0[0],p0[1],p1[0]-p0[0],p1[1]-p0[1]);g.strokeStyle='#3a3a44';g.lineWidth=1;g.strokeRect(p0[0],p0[1],p1[0]-p0[0],p1[1]-p0[1]);
  g.fillStyle=v<=5?'#ff3b30':'#ffb020';g.font=`800 ${Math.round((p1[1]-p0[1])*.86)}px "Barlow Condensed",monospace`;g.textAlign='center';g.textBaseline='middle';g.shadowColor=g.fillStyle;g.shadowBlur=6;g.fillText(String(Math.max(0,Math.ceil(v))),(p0[0]+p1[0])/2,(p0[1]+p1[1])/2+1);g.shadowBlur=0}
function drawRim(g,part,net){const n=20,top=rimPts(HOOP.z,RIM,n),sw=net?Math.max(0,1-net):0,len=1.5+sw*.55*Math.sin(sw*14),bot=rimPts(HOOP.z-len,.42+sw*.12,n);
  const P=a=>proj(...a),k=proj(HOOP.x,HOOP.y,HOOP.z)[2],front=i=>Math.sin(i/n*Math.PI*2)>0;
  if(part==='back'){/* the bracket and the back of the rim */g.strokeStyle='#c4c8d4';g.lineWidth=k*.14;line3(g,[[0,BOARD_Y,9.9],[0,HOOP.y-RIM,9.9]]);g.stroke()}
  g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=Math.max(.8,k*.035);
  for(let i=0;i<n;i++){if(front(i)!==(part==='front'))continue;const j=(i+1)%n,a=P(top[i]),b=P(bot[j]),c=P(top[j]),d=P(bot[i]);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.moveTo(c[0],c[1]);g.lineTo(d[0],d[1]);g.stroke()}
  if(part==='front'){g.beginPath();bot.forEach((q,i)=>{const p=P(q);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.closePath();g.stroke()}
  g.strokeStyle='#ff5a14';g.lineWidth=Math.max(2,k*.11);g.beginPath();for(let i=0;i<=n/2;i++){const a=(part==='front'?0:Math.PI)+i/(n/2)*Math.PI,p=proj(HOOP.x+Math.cos(a)*RIM,HOOP.y+Math.sin(a)*RIM,HOOP.z);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}g.stroke()}
/* players: legs, shorts, vest with a number, arms and a head. Attackers are seen from behind, defenders face us */
const SKINS=['#f1c9a5','#e0ac83','#c68a5e','#9a6440','#6e4429','#4b2e1c'],HAIRS=['#1a120c','#2e1d12','#5a3a1f','#c99a52','#0d0d0d','#7a3d1c'];
function shade(hex,f){const n=parseInt(hex.slice(1),16),r=n>>16,g2=n>>8&255,b=n&255,m=v=>clamp(Math.round(f<0?v*(1+f):v+(255-v)*f),0,255);return`rgb(${m(r)},${m(g2)},${m(b)})`}
const u0=k=>k*.6;
function drawPlayer(g,p,now){const [sx,sy,k]=proj(p.x,p.y,0),z=(p.z||0)*k,fr=p.face!=null?p.face:p.team==='them',kit=p.kit,trim=p.trim||'#fff',sh=p.stumble>now?Math.sin(now*30)*k*.12:0;
  // shadow
  g.fillStyle='rgba(0,0,0,.32)';g.beginPath();g.ellipse(sx,sy,k*(.95-(p.z||0)*.05),k*.36,0,0,7);g.fill();
  g.save();g.translate(sx+sh,sy-z);if(p.fall!=null&&now-p.fall<1.8){const e=now-p.fall,r=Math.min(1,e*6)*(1-clamp((e-1.3)*2,0,1));g.rotate(r*1.15*(p.x<0?-1:1));g.translate(0,r*u0(k))}const u=k,ph=p.ph||0,mv=Math.min(1,(p.spd||0)/6),crouch=p.def?.35:p.hold?.15:0;
  // legs
  const hipY=-(3.1-crouch)*u,legW=Math.max(2,u*.36),wide=p.def?.75:.32;
  for(const s of[-1,1]){const sw=Math.sin(ph+(s>0?Math.PI:0))*mv,fx=s*wide*u+sw*u*.15,fy=-(Math.max(0,sw)*.45)*u*(p.z?0:1),kx=s*(wide*.8)*u;
    g.strokeStyle=p.skin;g.lineWidth=legW;g.lineCap='round';g.beginPath();g.moveTo(s*.28*u,hipY);g.lineTo(kx+sw*u*.1,hipY*.5-(p.def?u*.2:0));g.lineTo(fx,fy-u*.35);g.stroke();
    g.fillStyle=p.sock||'#f4f4f4';g.fillRect(fx-legW*.5,fy-u*.75,legW,u*.4);
    g.fillStyle=p.shoe||'#111';g.beginPath();g.ellipse(fx,fy-u*.18,u*.3,u*.2,0,0,7);g.fill();g.fillStyle='rgba(255,255,255,.85)';g.fillRect(fx-u*.28,fy-u*.08,u*.56,u*.08)}
  // shorts
  g.fillStyle=kit;g.beginPath();g.moveTo(-.68*u,hipY-.55*u);g.lineTo(.68*u,hipY-.55*u);g.lineTo(.78*u,hipY+.85*u);g.lineTo(.05*u,hipY+.85*u);g.lineTo(0,hipY+.4*u);g.lineTo(-.05*u,hipY+.85*u);g.lineTo(-.78*u,hipY+.85*u);g.closePath();g.fill();
  g.fillStyle=trim;g.fillRect(-.78*u,hipY+.62*u,.73*u,.12*u);g.fillRect(.05*u,hipY+.62*u,.73*u,.12*u);
  // torso (vest)
  const sY=hipY-2.05*u,lean=p.def?.25*u:0;g.fillStyle=shade(kit,-.12);g.beginPath();g.moveTo(-.66*u,hipY-.45*u);g.lineTo(.66*u,hipY-.45*u);g.lineTo(.72*u+lean*.2,sY+.25*u);g.lineTo(-.72*u+lean*.2,sY+.25*u);g.closePath();g.fill();
  g.fillStyle=kit;g.beginPath();g.moveTo(-.6*u,hipY-.5*u);g.lineTo(.6*u,hipY-.5*u);g.lineTo(.55*u,sY+.35*u);g.lineTo(.22*u,sY+.15*u);g.lineTo(-.22*u,sY+.15*u);g.lineTo(-.55*u,sY+.35*u);g.closePath();g.fill();
  g.strokeStyle=trim;g.lineWidth=Math.max(1,u*.09);g.beginPath();g.moveTo(-.55*u,sY+.35*u);g.lineTo(-.22*u,sY+.15*u);g.quadraticCurveTo(0,sY+(fr?.65:.25)*u,.22*u,sY+.15*u);g.lineTo(.55*u,sY+.35*u);g.stroke();
  if(u>5){g.fillStyle=trim;g.font=`800 ${Math.round(u*.95)}px "Barlow Condensed",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(p.num,0,hipY-1.15*u)}
  // arms
  const shL=[-.62*u,sY+.4*u],shR=[.62*u,sY+.4*u];g.strokeStyle=p.skin;g.lineWidth=Math.max(2,u*.28);g.lineCap='round';
  const arm=(s,hx,hy)=>{const o=s<0?shL:shR,ex=(o[0]+hx)/2+s*u*.25,ey=(o[1]+hy)/2+u*.15;g.beginPath();g.moveTo(o[0],o[1]);g.quadraticCurveTo(ex,ey,hx,hy);g.stroke();g.fillStyle=p.skin;g.beginPath();g.arc(hx,hy,u*.17,0,7);g.fill()};
  if(p.shoot){const r=p.shoot;arm(-1,-.25*u,sY-(1.3+r*.6)*u);arm(1,.2*u,sY-(1.45+r*.7)*u)}
  else if(p.reach){const s=p.reach.s,rx=clamp(p.reach.x,-2.2,2.2)*u,ry=-1.6*u;arm(s,rx,ry);arm(-s,-s*1.1*u,sY+1.6*u)}
  else if(p.def){arm(-1,-1.45*u,sY+.9*u+Math.sin(now*6+p.num)*u*.1);arm(1,1.45*u,sY+(p.contest?-1.7:.9)*u)}
  else if(p.hold&&p.ballHand!=null){const bh=p.ballHand,bz=p.bz||0;arm(bh,bh*.95*u,-(Math.max(1.2,bz)+.05)*u+(p.z?0:0));arm(-bh,-bh*.85*u,sY+1.7*u)}
  else{const sw=Math.sin(ph)*mv*.35*u;arm(-1,-.8*u+sw,sY+2.05*u);arm(1,.8*u-sw,sY+2.05*u)}
  // head
  const hy=sY-.55*u;g.fillStyle=p.skin;g.fillRect(-.16*u,sY-.2*u,.32*u,.4*u);g.beginPath();g.arc(0,hy,.44*u,0,7);g.fill();
  g.fillStyle=p.hair;if(fr){g.beginPath();g.arc(0,hy-.05*u,.46*u,Math.PI*1.05,Math.PI*1.95);g.fill();g.fillStyle='#1a1414';g.fillRect(-.2*u,hy-.02*u,.1*u,.1*u);g.fillRect(.1*u,hy-.02*u,.1*u,.1*u)}
  else{g.beginPath();g.arc(0,hy-.02*u,.46*u,Math.PI*.92,Math.PI*2.08);g.fill();g.fillStyle=p.skin;g.beginPath();g.ellipse(-.45*u,hy+.05*u,.08*u,.14*u,0,0,7);g.ellipse(.45*u,hy+.05*u,.08*u,.14*u,0,0,7);g.fill()}
  if(p.band){g.fillStyle=p.band;g.fillRect(-.45*u,hy-.22*u,.9*u,.13*u)}
  g.restore();
  // markers: you, open team-mates, steal warnings
  const headY=sy-z-(6.6-crouch)*k;
  if(p.isMe){g.fillStyle='#ff8a2a';g.beginPath();g.moveTo(sx,headY-k*.15);g.lineTo(sx-k*.45,headY-k*.85);g.lineTo(sx+k*.45,headY-k*.85);g.closePath();g.fill();g.strokeStyle='rgba(255,138,42,.8)';g.lineWidth=2;g.beginPath();g.ellipse(sx,sy,k*1.15,k*.45,0,0,7);g.stroke()}
  if(p.open&&p.team==='us'&&!p.isMe){g.strokeStyle='rgba(63,212,122,.95)';g.lineWidth=2.5;g.beginPath();g.ellipse(sx,sy,k*1.25,k*.5,0,0,7);g.stroke();g.fillStyle='#3fd47a';g.font=`800 ${Math.max(11,Math.round(k*.75))}px "Barlow Condensed",sans-serif`;g.textAlign='center';g.fillText('OPEN',sx,headY-k*.4)}
  if(p.warn){g.fillStyle='#ff3b30';g.font=`900 ${Math.max(16,Math.round(k*1.4))}px "Barlow Condensed",sans-serif`;g.textAlign='center';g.textBaseline='bottom';g.lineWidth=3;g.strokeStyle='#000';g.strokeText('!',sx,headY);g.fillText('!',sx,headY)}}
function drawBall(g,b,now){const [sx,sy,k]=proj(b.x,b.y,b.z),r=Math.max(2.5,k*.42);
  if(b.z>.05||b.shadow!==false){const s=proj(b.x,b.y,0),f=1/(1+b.z*.08);g.fillStyle=`rgba(0,0,0,${.3*f})`;g.beginPath();g.ellipse(s[0],s[1],r*f*1.1,r*f*.42,0,0,7);g.fill()}
  const gr=g.createRadialGradient(sx-r*.35,sy-r*.35,r*.1,sx,sy,r);gr.addColorStop(0,'#ffb36b');gr.addColorStop(.6,'#e8681a');gr.addColorStop(1,'#8c3606');g.fillStyle=gr;g.beginPath();g.arc(sx,sy,r,0,7);g.fill();
  const sp=(b.spin||0);g.save();g.beginPath();g.arc(sx,sy,r,0,7);g.clip();g.strokeStyle='rgba(30,12,4,.85)';g.lineWidth=Math.max(.8,r*.12);
  g.beginPath();g.moveTo(sx-r,sy+Math.sin(sp)*r*.3);g.quadraticCurveTo(sx,sy+Math.sin(sp)*r*.9,sx+r,sy+Math.sin(sp)*r*.3);g.stroke();
  g.beginPath();g.moveTo(sx+Math.cos(sp)*r*.3,sy-r);g.quadraticCurveTo(sx+Math.cos(sp)*r*.9,sy,sx+Math.cos(sp)*r*.3,sy+r);g.stroke();g.restore()}
