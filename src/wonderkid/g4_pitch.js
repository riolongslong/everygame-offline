/* =================== THE PITCH =================== */
/* World units: pitch 110 wide, goal line y=0, halfway y=86. Posts x 49–61. Crossbar height 4. */
let VW=50;const BAR=4.7,GRAV=26,GL=47.6,GR=62.4;
let cv,ctx,W=0,H=0,s=1,dpr=1,bgc=null,bgCr=null,bgKit='',bgK=0,cam={x:55,y:50},raf=0,S=null,M=null;
function stopLoop(){cancelAnimationFrame(raf);raf=0}
function fit(){cv=$('#cv');if(!cv)return;const st=$('#stage');W=st.clientWidth;VW=S&&S.vw||56;const top=st.getBoundingClientRect().top,foot=S&&S.mode==='match'?92:20;
  H=Math.round(clamp(innerHeight-top-foot,Math.min(W*.95,520),W*1.75));dpr=Math.min(2,devicePixelRatio||1);s=W/VW;if(H/s<VW*1.15){s=H/(VW*1.15);VW=W/s}cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.height=H+'px';ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
  const k=s*Math.min(dpr,1.5);if(Math.abs(k-bgK)>.01||S&&S.myKit!==bgKit){bgKit=S&&S.myKit;buildBG(k)}}
function buildBG(k){bgK=k;const c=document.createElement('canvas');c.width=Math.ceil(150*k);c.height=Math.ceil(240*k);const g=c.getContext('2d');g.scale(k,k);g.translate(20,40);
  for(let y=-8,i=0;y<200;y+=8,i++){g.fillStyle=i%2?'#3b982e':'#45a639';g.fillRect(-20,y,150,8)}
  let seed=11;const Rn=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(let i=0;i<2200;i++){const x=-20+Rn()*150,y=-6+Rn()*206,r=.8+Rn()*4;g.fillStyle=Rn()<.5?'rgba(0,0,0,.045)':'rgba(255,255,255,.035)';g.beginPath();g.ellipse(x,y,r*1.7,r,0,0,7);g.fill()}
  for(let i=0;i<9000;i++){g.fillStyle=Rn()<.5?'rgba(20,60,10,.2)':'rgba(180,240,130,.13)';g.fillRect(-20+Rn()*150,-6+Rn()*206,.16,.45)}
  g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=.38;g.lineCap='round';const ln=(a,b,c2,d)=>{g.beginPath();g.moveTo(a,b);g.lineTo(c2,d);g.stroke()};
  g.strokeRect(0,0,110,172);ln(0,86,110,86);g.strokeRect(22,0,66,27);g.strokeRect(40,0,30,9);g.beginPath();g.arc(55,86,15,0,7);g.stroke();
  g.save();g.beginPath();g.rect(0,27.2,110,30);g.clip();g.beginPath();g.arc(55,18,15,0,7);g.stroke();g.restore();
  g.fillStyle='#fff';[[55,18],[55,86]].forEach(([x,y])=>{g.beginPath();g.arc(x,y,.55,0,7);g.fill()});
  g.beginPath();g.arc(0,0,1.8,0,Math.PI/2);g.stroke();g.beginPath();g.arc(110,0,1.8,Math.PI/2,Math.PI);g.stroke();
  g.fillStyle='rgba(0,0,0,.18)';g.fillRect(GL,-3.8,GR-GL,3.8);
  // boards
  const ads=[['EVERYGAME','#f3e23a','#d8261b'],['FIZZ ENERGY','#1d3fbf','#fff'],['WONDERKID','#0f3b1a','#ffd23f'],['STRIDER BOOTS','#e7e9ea','#1b1b1b'],['THE WIRE','#0b1420','#b8f03c']];
  for(let x=-20,i=0;x<130;x+=18,i++){const [t,b2,fc]=ads[i%5];g.fillStyle=b2;g.fillRect(x,-7.4,18,2.6);g.fillStyle=fc;g.font='italic 700 1.9px "Barlow Condensed",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,x+9,-6.05);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x+17.8,-7.4,.2,2.6)}
  g.fillStyle='rgba(0,0,0,.3)';g.fillRect(-20,-4.8,150,.6);
  // the stand: two pictures, sitting and cheering
  const mkC=up=>{const q=document.createElement('canvas');q.width=c.width;q.height=Math.ceil(32.8*k);const h=q.getContext('2d');h.scale(k,k);h.translate(20,40);crowdStrip(h,up);return q};bgCr=[mkC(0),mkC(1)];g.drawImage(bgCr[0],-20,-40,150,32.8);
  bgc=c}
const P=(x,y)=>[(x-cam.x)*s+W/2,(y-cam.y)*s+H/2];
const person=(x,y,o={})=>({x,y,skin:pick(SKINS),hair:pick(HAIR),...o});
function drawBall(){const b=S.ball,[gx,gy]=P(b.x,b.y),st=G.ball||'classic';
  if(S.ph==='aim'||S.ph==='drib'){const pr=s*1.15+Math.sin(S.t*4)*s*.1;ctx.fillStyle='rgba(70,230,100,.22)';ctx.beginPath();ctx.ellipse(gx,gy,pr,pr*.85,0,0,7);ctx.fill();ctx.strokeStyle='rgba(120,255,140,.55)';ctx.lineWidth=Math.max(1,s*.12);ctx.stroke()}
  ctx.fillStyle=`rgba(0,0,0,${clamp(.32-b.z*.02,.1,.32)})`;ctx.beginPath();ctx.ellipse(gx+b.z*s*.3+s*.15,gy+s*.1-b.z*s*.12,s*.45,s*.24,0,0,7);ctx.fill();
  const by=gy-b.z*s*.62-s*.35,br=Math.max(3,s*.46*(1+b.z*.04)),base=st==='hivis'?['#fff7b0','#ffe14a','#c9a400']:st==='retro'?['#e0a066','#a0622d','#5b3416']:['#ffffff','#eef1f3','#9aa3a8'],pc=st==='hivis'?'#1b2a6b':st==='retro'?'#4a2a10':'#1a1a1a';
  ctx.save();ctx.beginPath();ctx.arc(gx,by,br,0,7);ctx.clip();
  const rg=ctx.createRadialGradient(gx-br*.35,by-br*.4,br*.1,gx,by,br*1.05);rg.addColorStop(0,base[0]);rg.addColorStop(.55,base[1]);rg.addColorStop(1,base[2]);ctx.fillStyle=rg;ctx.fillRect(gx-br,by-br,br*2,br*2);
  if(st==='retro'){ctx.strokeStyle=pc;ctx.lineWidth=Math.max(1,br*.12);const o=((b.spin||0)*.25)%1;for(let k=-1;k<2;k++){ctx.beginPath();ctx.ellipse(gx+(k+o)*br*.9,by,br*.35,br*1.1,0,0,7);ctx.stroke()}}
  else{const a=(b.spin||0)*.4,pent=(cx,cy,r,rot)=>{ctx.beginPath();for(let k=0;k<5;k++){const q=rot+k*1.2566;ctx.lineTo(cx+Math.cos(q)*r,cy+Math.sin(q)*r)}ctx.closePath();ctx.fill()};ctx.fillStyle=pc;
    const ox=Math.cos(a)*br*.55,oy=Math.sin(a*.8)*br*.45;pent(gx+ox,by+oy,br*.36,a);for(let k=0;k<5;k++){const q=a+k*1.2566+.63;pent(gx+ox+Math.cos(q)*br*1.05,by+oy+Math.sin(q)*br*1.05,br*.32,q)}
    ctx.strokeStyle=pc;ctx.lineWidth=Math.max(.6,br*.08);for(let k=0;k<5;k++){const q=a+k*1.2566;ctx.beginPath();ctx.moveTo(gx+ox+Math.cos(q)*br*.36,by+oy+Math.sin(q)*br*.36);ctx.lineTo(gx+ox+Math.cos(q)*br*.75,by+oy+Math.sin(q)*br*.75);ctx.stroke()}}
  const sh=ctx.createRadialGradient(gx+br*.4,by+br*.45,br*.2,gx,by,br*1.1);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.28)');ctx.fillStyle=sh;ctx.fillRect(gx-br,by-br,br*2,br*2);
  ctx.fillStyle='rgba(255,255,255,.75)';ctx.beginPath();ctx.ellipse(gx-br*.38,by-br*.42,br*.22,br*.14,-.6,0,7);ctx.fill();ctx.restore();
  ctx.strokeStyle='rgba(0,0,0,.6)';ctx.lineWidth=Math.max(.8,s*.06);ctx.beginPath();ctx.arc(gx,by,br,0,7);ctx.stroke()}
function bubbles(){if(S.mode!=='match'||S.ph!=='aim'||S.pen||S.type==='fk')return;const b=S.ball;
  S.mates.forEach(m=>{const d=hyp(m.x-b.x,m.y-b.y);if(d<5)return;const ln=Math.min(99,...S.defs.filter(x=>!x.wall).map(q=>{const t=clamp(((q.x-b.x)*(m.x-b.x)+(q.y-b.y)*(m.y-b.y))/(d*d),0,1);return hyp(b.x+(m.x-b.x)*t-q.x,b.y+(m.y-b.y)*t-q.y)}));
    if(ln<2.6||offside(m,b.y))return;const [x,y]=P(m.x,m.y),w=Math.max(22,s*2.4),h=w*.86,bx=x+s*.9,byy=y-s*4.6-h;
    ctx.fillStyle='rgba(60,70,76,.92)';ctx.strokeStyle='#e8eef0';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(bx,byy,w,h,5);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(bx+w*.25,byy+h);ctx.lineTo(bx+w*.2,byy+h+h*.35);ctx.lineTo(bx+w*.45,byy+h);ctx.fillStyle='rgba(60,70,76,.92)';ctx.fill();
    const cx=bx+w/2,cy=byy+h/2,rr=h*.34;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(cx,cy,rr,0,7);ctx.fill();ctx.fillStyle='#1d1d1d';ctx.beginPath();for(let i=0;i<5;i++){const a=-Math.PI/2+i*1.2566;ctx.lineTo(cx+Math.cos(a)*rr*.42,cy+Math.sin(a)*rr*.42)}ctx.fill()})}
function arrow(ux,uy,p,col,ghost){const [bx,by]=P(S.ball.x,S.ball.y),len=(3.2+p*maxV()*.16)*s,w=s*1.35;
  ctx.save();ctx.translate(bx,by);ctx.rotate(Math.atan2(uy,ux)+Math.PI/2);ctx.fillStyle=col;if(ghost){ctx.strokeStyle=col;ctx.lineWidth=2;ctx.setLineDash([6,5])}
  const head=-len+s*2.6;for(let y=-s*1.6;y-s*1.1>head;y-=s*1.65){if(ghost)ctx.strokeRect(-w/2,y-s*1.1,w,s*1.1);else ctx.fillRect(-w/2,y-s*1.1,w,s*1.1)}
  ctx.beginPath();ctx.moveTo(0,-len-s*.8);ctx.lineTo(s*2.3,head);ctx.lineTo(-s*2.3,head);ctx.closePath();ghost?ctx.stroke():ctx.fill();ctx.restore()}
function draw(){if(!ctx||!S||!bgc)return;const vh=H/s,left=cam.x-VW/2,top=cam.y-vh/2,k=bgK;
  ctx.fillStyle='#3d9b30';ctx.fillRect(0,0,W,H);ctx.drawImage(bgc,(left+20)*k,(top+40)*k,VW*k,vh*k,0,0,W,H);
  if(S.cheerT!=null&&S.t-S.cheerT<4&&S.t>=S.cheerT&&bgCr&&Math.floor(S.t*5)%2){const [ax,ay]=P(-20,-40);ctx.drawImage(bgCr[1],ax,ay,150*s,32.8*s)}
  if(S.poles){const pl=S.poles,[ax,ay]=P(pl.c-pl.g/2,pl.y),[bx]=P(pl.c+pl.g/2,pl.y),h=s*4.2;
    ctx.fillStyle='rgba(40,200,110,.42)';ctx.fillRect(ax,ay-h,bx-ax,h);ctx.strokeStyle='rgba(40,200,110,.7)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,ay);ctx.stroke();
    [ax,bx].forEach(x=>{ctx.fillStyle='#f2f2f2';ctx.beginPath();ctx.ellipse(x,ay,s*.95,s*.5,0,0,7);ctx.fill();ctx.fillStyle='#d9d9d9';ctx.beginPath();ctx.ellipse(x,ay+s*.15,s*.95,s*.4,0,0,Math.PI);ctx.fill();
      ctx.fillStyle='#e6c400';ctx.fillRect(x-s*.22,ay-h,s*.44,h);ctx.fillStyle='#fff36a';ctx.fillRect(x-s*.22,ay-h,s*.14,h)})}
  goalBack();
  if(S.cones)S.cones.forEach((q,i)=>{const [ax,ay]=P(q.x-q.w/2,q.y),[bx]=P(q.x+q.w/2,q.y),nx=i===S.gi;if(nx){ctx.fillStyle='rgba(255,216,74,.22)';ctx.fillRect(ax,ay-s*.6,bx-ax,s*1.2);ctx.strokeStyle='rgba(255,216,74,.9)';ctx.setLineDash([5,4]);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,ay);ctx.stroke();ctx.setLineDash([])}
    [ax,bx].forEach(x=>{const h=s*1.7,w=s*.7,c=i<S.gi?'#7a8a90':i%2?'#ffb21a':'#ff5a1a';ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(x+s*.3,ay,w*1.1,w*.45,0,0,7);ctx.fill();ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x-w,ay);ctx.lineTo(x,ay-h);ctx.lineTo(x+w,ay);ctx.closePath();ctx.fill();ctx.fillStyle='rgba(255,255,255,.85)';ctx.fillRect(x-w*.45,ay-h*.55,w*.9,h*.16)})});
  if(S.mode==='match'&&!S.pen&&S.type!=='corner'&&G.lvl!=='hard'&&(S.ph==='aim'||S.ph==='mate'||S.ph==='play')){const ln=offLine();if(ln>3&&ln<S.ball.y+2){const [,ly]=P(0,ln);ctx.strokeStyle='rgba(255,255,255,.28)';ctx.lineWidth=1.5;ctx.setLineDash([8,7]);ctx.beginPath();ctx.moveTo(0,ly);ctx.lineTo(W,ly);ctx.stroke();ctx.setLineDash([])}}
  const runArrow=(m,t,col)=>{const [a,b2]=P(m.x,m.y),[c,d]=P(t.x,t.y);ctx.strokeStyle=col;ctx.lineWidth=Math.max(2,s*.35);ctx.setLineDash([6,5]);ctx.beginPath();ctx.moveTo(a,b2);ctx.lineTo(c,d);ctx.stroke();ctx.setLineDash([]);const an=Math.atan2(d-b2,c-a);ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(c+Math.cos(an)*8,d+Math.sin(an)*8);ctx.lineTo(c+Math.cos(an+2.5)*9,d+Math.sin(an+2.5)*9);ctx.lineTo(c+Math.cos(an-2.5)*9,d+Math.sin(an-2.5)*9);ctx.fill()};
  if(S.ph==='drib'&&S.sprint&&S.me&&S.dAng!=null){const [mx,my]=P(S.me.x,S.me.y);ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=2;for(let i=0;i<5;i++){const o=(i-2)*s*.55,ph2=(S.t*9+i*.37)%1,bx2=mx-Math.cos(S.dAng)*s*(2+ph2*3)-Math.sin(S.dAng)*o,by2=my-s*1.4-Math.sin(S.dAng)*s*(2+ph2*3)+Math.cos(S.dAng)*o;ctx.beginPath();ctx.moveTo(bx2,by2);ctx.lineTo(bx2-Math.cos(S.dAng)*s*1.6,by2-Math.sin(S.dAng)*s*1.6);ctx.stroke()}}
  if(S.ph==='drib'&&S.drib){const [tx,ty]=P(S.drib.x,S.drib.y);ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(tx,ty,8+Math.sin(S.t*8)*2,0,7);ctx.stroke()}
  if(S.cmdDrag)runArrow(S.cmdDrag.m,S.cmdDrag,'rgba(255,214,60,.95)');S.mates.forEach(m=>{if(m.cmd)runArrow(m,m.cmd,'rgba(255,214,60,.85)')});
  if(S.ph==='aim'){if(S.ghost)arrow(S.ghost.ux,S.ghost.uy,S.ghost.p,'rgba(255,255,255,.9)',1);
    if(S.drag){const a=aim(),[bx,by]=P(S.ball.x,S.ball.y);if(a.p>.02){const dx=S.drag.x-S.drag.x0,dy=S.drag.y-S.drag.y0;
      ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=2;ctx.setLineDash([4,4]);ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(bx+dx,by+dy);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='rgba(255,255,255,.85)';ctx.beginPath();ctx.arc(bx+dx,by+dy,5,0,7);ctx.fill();
      arrow(a.ux,a.uy,a.p,`rgba(${Math.round(225-a.p*30)},${Math.round(110-a.p*80)},20,.88)`)}}}
  if(S.ph==='strike'){const a=S.pend;arrow(a.ux,a.uy,a.p,'rgba(214,52,22,.88)');const pts=flight(a,S.cpt),g=S.mode!=='match'?1:L().guide||.35,n=Math.max(4,Math.round(pts.length*g));
    for(let i=0;i<n&&i<pts.length;i++){const q=pts[i],[gx,gy]=P(q.x,q.y);ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.arc(gx,gy,Math.max(1.2,s*.2),0,7);ctx.fill();ctx.fillStyle=`rgba(255,255,255,${.9-i/n*.6})`;ctx.beginPath();ctx.arc(gx,gy-q.z*s*.62,Math.max(1.6,s*.3),0,7);ctx.fill()}}
  const all=[...S.defs.map(d=>[d,'def']),...S.mates.map(m=>[m,'mate'])];if(S.kpr)all.push([S.kpr,'kpr']);if(S.me)all.push([S.me,'me']);
  all.sort((a,b)=>a[0].y-b[0].y);const bY=S.ball.y;let drawn=false;
  const atFeet=S.me&&(S.ph==='aim'||S.ph==='drib'||S.ph==='strike')&&hyp(S.ball.x-S.me.x,S.ball.y-S.me.y)<2.2;
  for(const [o,t] of all){if(!drawn&&o.y>bY+.4&&S.ball.z<1&&!(atFeet&&t==='me')){drawBall();drawn=true}man(o,t);if(atFeet&&t==='me'&&!drawn){drawBall();drawn=true}}
  if(!drawn)drawBall();goalFront();drawNames();drawWeather();firstRing();bubbles();dangerMarks();drawShouts();goalPointer();if(S.rep){ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(0,0,W,22);ctx.fillRect(0,H-22,W,22);ctx.font='italic 800 15px "Barlow Condensed",sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle='#ffd84a';ctx.fillText('● REPLAY',10,11)}}
/* when the goal is out of shot, a marker at the top edge shows where it is and how far */
function shout(m,t){S.shouts=(S.shouts||[]).filter(x=>x.m!==m);S.shouts.push({m,t,at:S.t})}
function drawShouts(){if(!S.shouts)return;S.shouts=S.shouts.filter(x=>S.t-x.at<1.4&&S.t>=x.at);for(const x of S.shouts){const [px,py]=P(x.m.x,x.m.y),a=1-Math.max(0,(S.t-x.at-1)/.4);ctx.save();ctx.globalAlpha=a;ctx.font='italic 800 13px "Barlow Condensed",sans-serif';const w=ctx.measureText(x.t).width+12,yy=py-s*4.3-18;ctx.fillStyle='rgba(255,255,255,.92)';ctx.beginPath();ctx.roundRect(px-w/2,yy,w,18,9);ctx.fill();ctx.fillStyle='#0b1420';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(x.t,px,yy+9.5);ctx.restore()}}
function goalPointer(){if(S.mode!=='match'||!(S.ph==='aim'||S.ph==='drib')||S.camFix)return;const [gx,gy]=P(55,0);if(gy>8)return;
  const tp=$('#tip'),tb=tp&&tp.style.display!=='none'?tp.offsetTop+tp.offsetHeight+18:16,b=S.ball,yd=Math.round(hyp(b.x-55,b.y)*.68),x=clamp(gx,48,W-48),y=tb,a=Math.atan2(gy-y,gx-x);
  ctx.save();ctx.globalAlpha=.92;ctx.fillStyle='rgba(16,20,22,.78)';ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(x-42,y-12,84,26,13);ctx.fill();ctx.stroke();
  ctx.translate(x-26,y+1);ctx.rotate(a+Math.PI/2);ctx.fillStyle='#ffd84a';ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(6,4);ctx.lineTo(-6,4);ctx.closePath();ctx.fill();ctx.restore();
  ctx.save();ctx.font='italic 800 13px "Barlow Condensed",sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.fillText(`GOAL ${yd} YDS`,x-16,y+1.5);ctx.restore()}
/* a defender about to tackle gets a warning mark, so a dribbler can react */
function dangerMarks(){if(S.mode!=='match'||S.ph!=='drib')return;for(const d of S.defs){if(d.wind==null)continue;const [x,y]=P(d.x,d.y),f=clamp((S.t-d.wind)/d.windT,0,1),u=s*1.25;
  ctx.strokeStyle=`rgba(255,${Math.round(200-f*170)},40,${.55+f*.45})`;ctx.lineWidth=Math.max(2,s*.25);ctx.beginPath();ctx.ellipse(x,y,u*(1.4-f*.4),u*(.62-f*.15),0,0,7);ctx.stroke();
  const hy=y-u*3.9;ctx.fillStyle=`rgba(230,40,30,${.75+f*.25})`;ctx.beginPath();ctx.arc(x,hy,Math.max(7,s*.75),0,7);ctx.fill();ctx.fillStyle='#fff';ctx.font=`900 ${Math.round(Math.max(11,s*1.1))}px "Barlow Condensed",sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('!',x,hy+1)}}
/* the goal in 3D: height draws upwards on screen, same as the ball */
const ZK=.62,GD=3.8,GHB=BAR*.62;
const Q=(x,y,z)=>{const [a,c]=P(x,y);return [a,c-z*ZK*s]};
/* the net billows where the ball hits it, then settles */
function netDisp(x,v){const N=S.net;if(!N)return 0;const t=S.t-N.t;if(t>2.4)return 0;const g=Math.exp(-((x-N.x)**2)/(2*2.3*2.3)-((v-N.v)**2)/(2*1.5*1.5));return N.a*Math.exp(-t*2.4)*Math.cos(t*12)*g}
function goalBack(){const [lx,ly]=P(GL,0);if(ly<-BAR*ZK*s*3||ly-BAR*s>H+40)return;const [a0,b0]=Q(GL,0,0),[a1]=Q(GR,0,0),hh=BAR*ZK*s,w=Math.max(3,s*.36);
  ctx.strokeStyle='rgba(0,0,0,.18)';ctx.lineWidth=w;ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(a0,b0);ctx.lineTo(a0+hh*.6,b0-hh*.28);ctx.lineTo(a1+hh*.6,b0-hh*.28);ctx.lineTo(a1,b0);ctx.stroke();
  const NX=20,NZ=7,ND=6,zt=GHB,bk=S.net&&S.net.f==='back',rf=S.net&&S.net.f==='roof';
  const back=(x,z)=>{const d=bk?netDisp(x,z):0;return Q(x,-GD-d,z+d*.1)};
  const roof=(x,f)=>{const y=-GD*f,z=BAR+(zt-BAR)*f,d=rf?netDisp(x,-y):0,db=bk?netDisp(x,zt)*f:0;return Q(x,y-db,z+d)};
  ctx.fillStyle='rgba(255,255,255,.07)';ctx.beginPath();ctx.moveTo(...back(GL,0));[[GR,0],[GR,zt],[GL,zt]].forEach(([x,z])=>ctx.lineTo(...back(x,z)));ctx.closePath();ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.06)';ctx.beginPath();ctx.moveTo(...roof(GL,0));ctx.lineTo(...roof(GR,0));ctx.lineTo(...roof(GR,1));ctx.lineTo(...roof(GL,1));ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=Math.max(1,s*.06);ctx.lineCap='butt';
  const xs=i=>GL+(GR-GL)*i/NX;
  for(let i=0;i<=NX;i++){ctx.beginPath();for(let j=0;j<=NZ;j++){const p=back(xs(i),zt*j/NZ);j?ctx.lineTo(...p):ctx.moveTo(...p)}ctx.stroke()}
  for(let j=0;j<=NZ;j++){ctx.beginPath();for(let i=0;i<=NX;i++){const p=back(xs(i),zt*j/NZ);i?ctx.lineTo(...p):ctx.moveTo(...p)}ctx.stroke()}
  for(let i=0;i<=NX;i++){ctx.beginPath();for(let k=0;k<=ND;k++){const p=roof(xs(i),k/ND);k?ctx.lineTo(...p):ctx.moveTo(...p)}ctx.stroke()}
  for(let k=0;k<=ND;k++){ctx.beginPath();for(let i=0;i<=NX;i++){const p=roof(xs(i),k/ND);i?ctx.lineTo(...p):ctx.moveTo(...p)}ctx.stroke()}
  [GL,GR].forEach(x=>{for(let k=0;k<=ND;k++){const f=k/ND,top=BAR+(zt-BAR)*f;ctx.beginPath();ctx.moveTo(...Q(x,-GD*f,0));ctx.lineTo(...Q(x,-GD*f,top));ctx.stroke()}
    for(let j=1;j<=4;j++){ctx.beginPath();for(let k=0;k<=ND;k++){const f=k/ND,top=BAR+(zt-BAR)*f,p=Q(x,-GD*f,top*j/4);k?ctx.lineTo(...p):ctx.moveTo(...p)}ctx.stroke()}});
  ctx.strokeStyle='#3d4348';ctx.lineWidth=Math.max(2,s*.2);ctx.lineCap='round';
  [GL,GR].forEach(x=>{ctx.beginPath();ctx.moveTo(...Q(x,0,BAR));ctx.lineTo(...Q(x,-GD,zt));ctx.lineTo(...Q(x,-GD,0));ctx.stroke()});
  ctx.beginPath();ctx.moveTo(...Q(GL,-GD,0));ctx.lineTo(...Q(GR,-GD,0));ctx.stroke()}
function goalFront(){const [lx,ly]=P(GL,0);if(ly<-BAR*ZK*s*3||ly-BAR*s>H+40)return;const w=Math.max(3,s*.36);
  const grad=(x0,y0,x1,y1)=>{const g=ctx.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'#ffffff');g.addColorStop(.55,'#eef1f2');g.addColorStop(1,'#9aa3a8');return g};
  const [a0,b0]=Q(GL,0,0),[a1]=Q(GR,0,0),[,c]=Q(GL,0,BAR);
  [a0,a1].forEach(a=>{ctx.fillStyle=grad(a-w/2,0,a+w/2,0);ctx.fillRect(a-w/2,c,w,b0-c)});
  ctx.fillStyle=grad(0,c-w/2,0,c+w/2);ctx.beginPath();ctx.roundRect(a0-w/2,c-w/2,a1-a0+w,w,w/2);ctx.fill()}

function camTo(dt,snap){let tx,ty;const vh=H/s;
  if(S.camFix){tx=S.camFix.x;ty=S.camFix.y==='top'?vh/2-36:S.camFix.y;if(S.ph==='play'||S.ph==='done'){tx=lerpN(tx,S.ball.x,.35)}}
  else if(S.cel&&S.ph==='done'){tx=S.cel.o.x*.8+55*.2;ty=S.cel.o.y-vh*.02}
  else{const b=S.ball;tx=S.type==='cross'&&S.last==='mate'&&S.me?(b.x+S.me.x)/2:b.x*.75+55*.25;ty=S.ph==='aim'||S.ph==='drib'||S.ph==='strike'?b.y-vh*.26:b.y-vh*.12;if(b.y<30)ty=Math.min(ty,b.y*.5-vh*.08)}
  if((S.ph==='aim'||S.ph==='drib'||S.ph==='strike')&&!S.camFix&&VW>GR-GL+8){const by=S.ball.y;if(by<vh*.78)tx=clamp(tx,GR+3-VW/2,GL-3+VW/2)}
  tx=clamp(tx,VW/2-6,110-VW/2+6);ty=clamp(ty,(S.camFix?-39:-30)+vh/2,190-vh/2);
  if(snap){cam.x=tx;cam.y=ty}else{const f=1-Math.exp(-4*dt);cam.x+=(tx-cam.x)*f;cam.y+=(ty-cam.y)*f}}
function loop(){stopLoop();let last=performance.now();const step=now=>{const dt=Math.min(.04,(now-last)/1000);last=now;if(!S||!$('#cv')){raf=0;return}update(dt);draw();raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)}
const maxV=()=>(36+eff('power')*.5)*(.8+.2*G.energy/100);
function aim(){const d=S.drag,dx=(d.x0-d.x)/s,dy=(d.y0-d.y)/s,len=hyp(dx,dy);return{ux:len?dx/len:0,uy:len?dy/len:-1,p:clamp(len*s/(W*.3),0,1)}}
function flashTip(t,ms){setTip(t);S.keepTip=true;clearTimeout(S.tipT);S.tipT=setTimeout(()=>{if(S&&S.keepTip){S.keepTip=false;setTip('')}},ms||3000)}
function setTip(t){const e=$('#tip');if(e){e.classList.toggle('low',!!(S&&S.mode==='match'&&['corner','fk','pen','cross'].includes(S.type)));e.textContent=t||'';e.style.display=t?'':'none'}}
function call(t,small){const st=$('#stage');if(!st)return;$$('.call',st).forEach(c=>c.remove());const d=document.createElement('div');d.className='call'+(small?' small':'');d.textContent=t;st.appendChild(d);setTimeout(()=>d.remove(),1400)}

function stopDrib(){if(!S||S.ph!=='drib')return;S.ph='aim';S.dl=null;S.dlv='drib';S.drib=null;S.stk=null;if(S.me)S.me.mv=0;S.sprint=false;S.defs.forEach(q=>{q.wind=null;const dx=q.x-S.me.x,dy=q.y-S.me.y,dd=hyp(dx,dy)||1;if(!q.wall&&dd<2.6){q.x=S.me.x+dx/dd*2.6;q.y=S.me.y+dy/dd*2.6}});if(S.keepTip){S.keepTip=false;setTip('')}}
function startDrib(){if(!S||S.ph!=='aim'||!S.me)return false;S.drag=null;clearTimeout(S.holdT);S.drib={x:S.me.x,y:S.me.y};S.ph='drib';S.last='me';S.kind='dribble';S.kickT=S.t;S.passTo=null;sfx('tap');return true}
/* the dribble stick: open play and cone drills only (not penalties, free kicks or corners) */
const stickOK=()=>!!(S&&(S.mode==='match'||S.cones)&&!S.pen&&S.type!=='fk'&&S.type!=='corner'&&(S.ph==='aim'||S.ph==='drib')&&S.canKick!==false);
function stickSync(){const k=$('#stick');if(!k)return;const on=stickOK();if(k._on!==on){k._on=on;k.classList.toggle('on',on)}if(!S||!S.stk){if(k._kx!==0){k._kx=0;k.firstElementChild.style.transform='';k.classList.remove('hot','fast')}}}
/* input: drag in the direction you want to kick; flick straight after to chip (up) or bend (sideways) */
function bindInput(){const st=$('#stage');if(!st||st.dataset.b)return;st.dataset.b=1;
  if(!$('#stick',st)){st.insertAdjacentHTML('beforeend','<div class="stick" id="stick" aria-label="Dribble stick: drag to run with the ball"><i></i><b>Dribble</b></div>')}
  const stk=$('#stick',st);
  const stkSet=e=>{const r=stk.getBoundingClientRect(),R0=r.width/2;let x=(e.clientX-r.left-R0)/R0,y=(e.clientY-r.top-R0)/R0;const l=hyp(x,y);if(l>1){x/=l;y/=l}S.stk={x,y};stk._kx=1;stk.firstElementChild.style.transform=`translate(${x*R0*.62}px,${y*R0*.62}px)`;stk.classList.toggle('fast',hyp(x,y)>.8)};
  stk.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();if(!stickOK())return;if(S.ph==='aim'&&!startDrib())return;stk.setPointerCapture(e.pointerId);stk._pid=e.pointerId;stk.classList.add('hot');stkSet(e);
    if(!G.tips.stick){G.tips.stick=1;flashTip('Push the stick to run with the ball; push it all the way to sprint. Let go to stop, or drag on the pitch with your other thumb to pass or shoot.',4200)}});
  stk.addEventListener('pointermove',e=>{e.stopPropagation();if(S&&S.ph==='drib'&&S.stk&&e.pointerId===stk._pid)stkSet(e)});
  const stkUp=e=>{e.stopPropagation();if(e.pointerId!==stk._pid)return;stk._pid=null;if(S&&S.stk){S.stk=null;stopDrib()}stickSync()};
  stk.addEventListener('pointerup',stkUp);stk.addEventListener('pointercancel',stkUp);
  // keyboard: arrows or WASD dribble, Shift sprints
  const keys=new Set(),KD={ArrowUp:[0,-1],w:[0,-1],W:[0,-1],ArrowDown:[0,1],s:[0,1],S:[0,1],ArrowLeft:[-1,0],a:[-1,0],A:[-1,0],ArrowRight:[1,0],d:[1,0],D:[1,0]};
  const keyStk=sh=>{let x=0,y=0;keys.forEach(k=>{x+=KD[k][0];y+=KD[k][1]});const l=hyp(x,y);if(!l){if(S&&S.stk&&S.stk.key){S.stk=null;stopDrib()}return}const m=sh?1:.62;S.stk={x:x/l*m,y:y/l*m,key:1}};
  const onKey=e=>{if(!$('#stick'))return;if(!(e.key in KD)&&e.key!=='Shift')return;if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
    if(e.type==='keydown'){if(e.key in KD){if(!stickOK())return;e.preventDefault();keys.add(e.key);if(S.ph==='aim')startDrib()}}else keys.delete(e.key);
    if(S&&(S.ph==='drib'||!keys.size))keyStk(e.shiftKey)};
  if(!window.__wkKeys){window.__wkKeys=1;addEventListener('keydown',onKey);addEventListener('keyup',onKey);addEventListener('blur',()=>{keys.clear();if(S&&S.stk&&S.stk.key){S.stk=null;stopDrib()}})}
  const pos=e=>{const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
  const world=p=>({x:(p.x-W/2)/s+cam.x,y:(p.y-H/2)/s+cam.y});
  st.addEventListener('pointerdown',e=>{if(!S)return;if(S.repGo){S.rep=null;S.repStart=0;finishReplay();return}const p=pos(e);if(S.first&&S.ph==='play'){S.first.tap=world(p);return}
    if(S.ph==='drib'&&S.stk){S.stk=null;stopDrib();stickSync()}
    if(S.ph==='aim'&&S.mode==='match'&&!S.pen){const w=world(p),m=S.mates.find(m=>hyp(m.x-w.x,m.y-w.y)<3.2);
      if(m){if(canRuns()){S.cmdDrag={m,x:w.x,y:w.y};st.setPointerCapture(e.pointerId);return}if(!S.runHint){S.runHint=1;setTip('Wear boots or become captain to send team-mates on runs.');S.keepTip=true}}}
    if(S.ph==='aim'&&S.canKick!==false){S.drag={x0:p.x,y0:p.y,x:p.x,y:p.y};S.ghost=null;st.setPointerCapture(e.pointerId);if(!S.keepTip)setTip('');
      clearTimeout(S.holdT);if((S.mode==='match'||S.cones)&&!S.pen&&S.type!=='fk'&&S.type!=='corner')S.holdT=setTimeout(()=>{if(S&&S.ph==='aim'&&S.drag&&hyp(S.drag.x-S.drag.x0,S.drag.y-S.drag.y0)<12){const w=world({x:S.drag.x,y:S.drag.y});S.drag=null;S.drib={x:w.x,y:w.y};S.ph='drib';S.last='me';S.kind='dribble';S.kickT=S.t;S.passTo=null;sfx('tap');if(!G.tips.drib||G.tips.drib<3){G.tips.drib=(G.tips.drib||0)+1;S.dribTold=1;setTip('Dribbling! Steer with your finger. Let go to stop and look up.');S.keepTip=true;clearTimeout(S.tipT);S.tipT=setTimeout(()=>{if(S&&S.keepTip){S.keepTip=false;setTip('')}},2600)}}},230)}});
  st.addEventListener('pointermove',e=>{if(!S)return;const p=pos(e);if(S.ph==='drib'&&S.drib){const w=world(p);S.drib.x=w.x;S.drib.y=w.y;return}if(S.drag&&hyp(p.x-S.drag.x0,p.y-S.drag.y0)>=12)clearTimeout(S.holdT);if(S.cmdDrag){const w=world(p);S.cmdDrag.x=w.x;S.cmdDrag.y=w.y;return}if(S.ph==='aim'&&S.drag){S.drag.x=p.x;S.drag.y=p.y}});
  const up=e=>{if(!S)return;clearTimeout(S.holdT);if(S.ph==='drib'){if(S.stk)return;stopDrib();return}
    if(S.cmdDrag){const c=S.cmdDrag,m=c.m;S.cmdDrag=null;if(hyp(c.x-m.x,c.y-m.y)>2){m.cmd={x:clamp(c.x,4,106),y:clamp(c.y,3,170)};sfx('tap');setTip('Run set. Play the ball into his path.');S.keepTip=true}else m.cmd=null;return}
    if(S.ph==='aim'&&S.drag&&S.cones){S.drag=null;setTip('Use the stick, or hold your finger down, to dribble through the gates.');S.keepTip=true;return}
    if(S.ph==='aim'&&S.drag){const a=aim();S.drag=null;if(a.p<.06){if(S.mode==='match')setTip('Pull back further to kick it.');return}
      if(a.p<.3&&!S.pen&&S.type!=='fk'&&S.type!=='corner'&&S.mode==='match')return kick(a.ux,a.uy,a.p,0,0);strikePick(a)}};
  st.addEventListener('pointerup',up);st.addEventListener('pointercancel',()=>{if(S){S.drag=null;clearTimeout(S.holdT);if(S.ph==='drib'){S.ph='aim';S.drib=null;S.defs.forEach(q=>q.wind=null)}}})}
/* ---------- hitting a moving ball ----------
   In open play the ball does not wait for you. It rolls across, bounces across or drops in for a header, and you strike it as it
   crosses the ring. How it comes depends on how you got it: gentle off your own dribble, quicker from a team-mate's pass. Technique and
   the Control of your boots slow it down; the best boots can also stop it dead (the Control button). Penalties, free kicks, corners and
   drills keep a still ball. S.dl is this ball's movement, kept if you re-aim, so aiming again cannot fetch an easier one. */
const HIT=.34;/* within this many ball-widths of the ring's middle is a clean strike */
const calm=()=>clamp(eff('tech')/100*.32+bootCtl().ctl/20*.5,0,.78);
function delivery(){if(S.dl)return S.dl;if(S.mode!=='match'||S.pen||S.type==='fk'||S.type==='corner')return S.dl={k:'still'};
  const from=S.dlv||(S.type==='oneon'?'drib':'start'),r=Math.random(),k=from==='drib'?(r<.3?'still':r<.88?'roll':'bounce'):from==='pass'?(r<.4?'roll':r<.7?'bounce':S.ball.y<48?'high':'roll'):(r<.2?'still':r<.72?'roll':'bounce'),
    v=(from==='drib'?1.35:from==='pass'?2.5:2)*{easy:.72,normal:1,hard:1.25}[G.lvl]*(1-calm()*.7)*rnd(.86,1.14)*((G.tips.hit||0)<3?.75:1);
  return S.dl={k,v,dir:pick([-1,1]),ph:rnd(.05,.85),bh:rnd(1.1,1.8)}}
/* what a strike d ball-widths off the ring does. side: -1 too early, 1 too late */
function struck(a,d,side,k){const m=clamp((d-HIT)/1.05,0,1),t=side*(k==='high'?-1:1)*m*.24,c=Math.cos(t),n=Math.sin(t);return{ux:a.ux*c-a.uy*n,uy:a.ux*n+a.uy*c,p:clamp(a.p*(d<=HIT?1.13:1-.45*m)*(k==='high'?.74:1),.05,1.1),m,say:d<=HIT?'Clean!':d<.8?(side<0?'A bit early':'A bit late'):side<0?'Too early!':'Too late!'}}
/* after pulling back: a full-screen close-up of the ball. Touch where to strike it; the ball turns to show the spin, then your boot hits it */
const PHI=(1+Math.sqrt(5))/2,IC20=(()=>{const v=[];for(const a of [-1,1])for(const b of [-1,1]){v.push([0,a,b*PHI],[a,b*PHI,0],[b*PHI,0,a])}return v.map(q=>{const l=Math.hypot(...q);return q.map(x=>x/l)})})();
const ICON_N=IC20.map((c,i)=>IC20.map((n,j)=>[j,c[0]*n[0]+c[1]*n[1]+c[2]*n[2]]).filter(([j,d])=>j!==i).sort((x,y)=>y[1]-x[1]).slice(0,5).map(([j])=>j));
const nrm=q=>{const l=Math.hypot(...q)||1;return q.map(x=>x/l)},lerp3=(a,b,t)=>nrm([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]);
const PENT=IC20.map((c,i)=>{const nb=ICON_N[i].map(j=>lerp3(c,IC20[j],1/3)),u=nrm(Math.abs(c[0])<.9?[0,-c[2],c[1]]:[-c[2],0,c[0]]),w=[c[1]*u[2]-c[2]*u[1],c[2]*u[0]-c[0]*u[2],c[0]*u[1]-c[1]*u[0]];
  return {c,v:nb.sort((p,q)=>Math.atan2(p[0]*w[0]+p[1]*w[1]+p[2]*w[2],p[0]*u[0]+p[1]*u[1]+p[2]*u[2])-Math.atan2(q[0]*w[0]+q[1]*w[1]+q[2]*w[2],q[0]*u[0]+q[1]*u[1]+q[2]*u[2]))}});
const SEAMS=[];IC20.forEach((c,i)=>ICON_N[i].forEach(j=>{if(j>i)SEAMS.push([lerp3(c,IC20[j],1/3),lerp3(c,IC20[j],2/3)])}));
function rotM(m,ax,ang){const [x,y,z]=nrm(ax),c=Math.cos(ang),s1=Math.sin(ang),t=1-c,r=[[t*x*x+c,t*x*y-s1*z,t*x*z+s1*y],[t*x*y+s1*z,t*y*y+c,t*y*z-s1*x],[t*x*z-s1*y,t*y*z+s1*x,t*z*z+c]];return r.map(row=>[0,1,2].map(j=>row[0]*m[0][j]+row[1]*m[1][j]+row[2]*m[2][j]))}
const app3=(m,v)=>[m[0][0]*v[0]+m[0][1]*v[1]+m[0][2]*v[2],m[1][0]*v[0]+m[1][1]*v[1]+m[1][2]*v[2],m[2][0]*v[0]+m[2][1]*v[1]+m[2][2]*v[2]];
function drawBigBall(g,cx,cy,R,m,sq){const st=G.ball||'classic',base=st==='hivis'?['#fff7b0','#ffe14a','#b89300']:st==='retro'?['#e7aa6e','#a0622d','#4a2a10']:['#ffffff','#eceff1','#8e979d'],pc=st==='hivis'?'#1b2a6b':st==='retro'?'#4a2a10':'#16181a';
  g.save();g.translate(cx,cy);if(sq){g.rotate(sq.a);g.scale(1+sq.k,1-sq.k*.8);g.rotate(-sq.a)}
  g.beginPath();g.arc(0,0,R,0,7);g.save();g.clip();const rg=g.createRadialGradient(-R*.35,-R*.4,R*.1,0,0,R*1.05);rg.addColorStop(0,base[0]);rg.addColorStop(.55,base[1]);rg.addColorStop(1,base[2]);g.fillStyle=rg;g.fillRect(-R,-R,2*R,2*R);
  const P3=v=>{const q=app3(m,v);return[q[0]*R,-q[1]*R,q[2]]};
  g.strokeStyle='rgba(30,34,38,.35)';g.lineWidth=Math.max(1,R*.012);for(const [a,b] of SEAMS){const p=P3(a),q=P3(b);if(p[2]<0&&q[2]<0)continue;g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke()}
  if(st==='retro'){g.strokeStyle=pc;g.lineWidth=R*.05;for(const P0 of PENT){const p=P3(P0.c);if(p[2]<0)continue;g.beginPath();P0.v.forEach((v,k)=>{const q=P3(v);k?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.closePath();g.stroke()}}
  else{g.fillStyle=pc;for(const P0 of PENT){const p=P3(P0.c);if(p[2]<-.15)continue;g.beginPath();P0.v.forEach((v,k)=>{const q=P3(v);k?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.closePath();g.fill()}}
  const sh=g.createRadialGradient(R*.35,R*.45,R*.2,0,0,R*1.08);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(.7,'rgba(0,0,0,.08)');sh.addColorStop(1,'rgba(0,0,0,.42)');g.fillStyle=sh;g.fillRect(-R,-R,2*R,2*R);
  g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.ellipse(-R*.36,-R*.42,R*.2,R*.12,-.6,0,7);g.fill();g.restore();
  g.strokeStyle='rgba(0,0,0,.55)';g.lineWidth=Math.max(1.5,R*.02);g.beginPath();g.arc(0,0,R,0,7);g.stroke();g.restore()}
function drawBoot(g,x,y,sc,ang,col){g.save();g.translate(x,y);g.rotate(ang);g.scale(-sc,sc);
  g.fillStyle=S&&S.myKit||'#d7263d';g.beginPath();g.moveTo(-66,-30);g.lineTo(-36,-34);g.lineTo(-20,-200);g.lineTo(-64,-200);g.closePath();g.fill();g.fillStyle='rgba(255,255,255,.85)';g.fillRect(-60,-120,34,8);
  g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(6,40,60,12,0,0,7);g.fill();
  g.fillStyle='#1b1d20';g.beginPath();g.moveTo(-70,-8);g.quadraticCurveTo(-72,-40,-40,-44);g.lineTo(-10,-40);g.quadraticCurveTo(20,-34,48,-14);g.quadraticCurveTo(64,-4,60,10);g.lineTo(-66,14);g.closePath();g.fill();
  g.fillStyle=col||'#b8f03c';g.beginPath();g.moveTo(-68,-6);g.quadraticCurveTo(-70,-36,-40,-40);g.lineTo(-10,-36);g.quadraticCurveTo(18,-30,44,-12);g.quadraticCurveTo(58,-3,55,6);g.lineTo(-64,10);g.closePath();g.fill();
  g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=2;for(let i=0;i<4;i++){g.beginPath();g.moveTo(-30+i*12,-36+i*3);g.lineTo(-22+i*12,-18+i*2);g.stroke()}
  g.fillStyle='#111';g.fillRect(-66,10,122,8);g.fillStyle='#d9dde0';[-54,-30,10,34].forEach(sx=>{g.beginPath();g.moveTo(sx,18);g.lineTo(sx+5,27);g.lineTo(sx+10,18);g.fill()});
  g.restore()}
function strikePick(a){S.ph='strike';S.pend=a;const dl=delivery(),mv=dl.k!=='still',hd=dl.k==='high',trap=mv&&!!bootCtl().trap&&!S.trapd;S.cpt={x:0,y:0};const st=$('#stage');$$('.strike,.sv',st).forEach(x=>x.remove());
  const b=S.ball,gx=a.uy<-.2?b.x+a.ux/(-a.uy)*b.y:-99,isShot=S.mode==='match'&&b.y<44&&gx>38&&gx<72&&a.p>.3,what=S.pen?'Penalty':S.type==='corner'&&S.mode==='match'?'Corner':S.type==='fk'&&S.mode==='match'?'Free kick':isShot?'Shot':S.mode==='match'?'Pass':'Kick';
  const d=document.createElement('div');d.className='sv';
  d.innerHTML=`<canvas class="svc"></canvas><div class="sv-top"><b class="it">${hd?'Header':what}</b><span>Power ${Math.round(a.p*100)}%${mv?` · ${{roll:'rolling',bounce:'bouncing',high:'in the air'}[dl.k]}`:''}</span></div><div class="sv-t" id="svt"></div><div class="sv-h it" id="svh">Touch the ball where you want to strike it</div><div class="sv-r ${trap?'three':''}"><button class="gb grey" id="skc">Re-aim</button>${trap?'<button class="gb grey" id="skt">Control</button>':''}<button class="gb" id="skg">${hd?'Head it':'Strike'}</button></div>`;
  st.appendChild(d);const c=$('.svc',d),r0=st.getBoundingClientRect(),dp=Math.min(2,devicePixelRatio||1),Wv=r0.width,Hv=r0.height;c.width=Wv*dp;c.height=Hv*dp;const g=c.getContext('2d');g.scale(dp,dp);
  const R=Math.min(Wv*.34,Hv*.25)*(mv?.74:1),zx=Wv/2,zy=Hv*(hd?.4:.56);let bx=zx,by=zy,mt=-.3,still=!mv,res=null,settle=0;const span=zx+R*1.1,tc=mv?span/(dl.v*R*1.36):0,bootC=G.boots&&G.boots.left>0&&G.boots.c?G.boots.c[0]:'#b8f03c';let m=[[1,0,0],[0,1,0],[0,0,1]];m=rotM(m,[1,.4,.2],.7);
  let down=false,live=true,kickT=null,last=performance.now(),idleA=0;const trail=[];
  /* where the moving ball is, t seconds after it appears; it is level with the ring at tc */
  const place=t=>{const q=t/tc,x=zx+dl.dir*(q-1)*span;let y=zy;if(dl.k==='bounce'){const P=.72/Math.sqrt(dl.v/2),f=((t-tc)/P+dl.ph+20)%1;y=zy+R*.32-Math.sin(f*Math.PI)*R*dl.bh}if(hd)y=zy-R*1.9*(1-q*q);return[x,y]},
    off=()=>{const x=(bx-zx)*dl.dir/R,y=(by-zy)/R;return{d:hyp(x,y*(dl.k==='bounce'?.62:.8)),side:x<0?-1:1}};
  if(mv)[bx,by]=place(0);let arm=false;
  if(mv){S.sv={d:()=>still?0:off().d,side:()=>off().side}}else S.sv=null;
  const label=()=>{if(mv&&!still&&kickT==null){$('#svh',d).textContent=(G.tips.hit||0)<4?'Touch the ball as it crosses the ring':'';return}const {x,y}=S.cpt,t=[];if(y>.25)t.push(y>.6?'Big lift':'Lift');else if(y<-.25)t.push('Low and driven');if(Math.abs(x)>.25)t.push(`curls ${x>0?'left':'right'}`);$('#svh',d).textContent=t.length?t.join(', ').replace(/^./,ch=>ch.toUpperCase()):'Through the middle: straight and true'};
  const setP=e=>{const r=c.getBoundingClientRect();let x=(e.clientX-r.left-bx)/R,y=(e.clientY-r.top-by)/R;const l=hyp(x,y);if(l>.9){x*=.9/l;y*=.9/l}S.cpt={x,y};label()};
  const onBall=e=>{const r=c.getBoundingClientRect();return hyp(e.clientX-r.left-bx,e.clientY-r.top-by)<R*(mv&&!still?1.7:1.15)};
  const frame=now=>{if(!live)return;if(!S||!d.isConnected){live=false;d.remove();return}const dt=Math.min(.05,(now-last)/1000);last=now;g.clearRect(0,0,Wv,Hv);
    // the ball on the move
    if(mv&&!still&&kickT==null){mt+=dt;[bx,by]=place(Math.max(0,mt));const o=off();if(arm&&(o.d<.6||o.side>0))settle_();else if(mt>tc&&o.side>0&&(bx-zx)*dl.dir>R*1.75){live=false;S.sv=null;d.remove();missed(a);return}}
    if(settle>0){settle=Math.max(0,settle-dt);bx+=(zx-bx)*Math.min(1,dt*14);by+=(zy-by)*Math.min(1,dt*14)}
    // close-up grass
    const gr=g.createLinearGradient(0,0,0,Hv);gr.addColorStop(0,'#2d7a24');gr.addColorStop(1,'#1d5517');g.fillStyle=gr;g.fillRect(0,0,Wv,Hv);
    for(let i=0;i<8;i++){g.fillStyle=i%2?'rgba(255,255,255,.035)':'rgba(0,0,0,.05)';g.fillRect(0,Hv*.3+i*Hv*.1,Wv,Hv*.1)}
    g.strokeStyle='rgba(160,230,120,.16)';g.lineWidth=1;for(let i=0;i<220;i++){const x=(i*73.13%1)*Wv,y=Hv*.3+(i*37.7%1)*Hv*.7;g.beginPath();g.moveTo(x,y);g.lineTo(x+1.5,y-6);g.stroke()}
    if(hd&&bgCr){g.save();g.beginPath();g.rect(0,0,Wv,Hv*.62);g.clip();const im=bgCr[0],ih=Hv*.62,iw=ih*im.width/im.height;g.drawImage(im,(Wv-iw)/2,0,iw,ih);g.fillStyle='rgba(10,20,40,.45)';g.fillRect(0,0,Wv,ih);g.restore()}
    const sky=g.createLinearGradient(0,0,0,Hv*.3);sky.addColorStop(0,'rgba(8,16,28,.85)');sky.addColorStop(1,'rgba(8,16,28,0)');g.fillStyle=sky;g.fillRect(0,0,Wv,Hv*.3);
    // live mini view of the pitch with the flight path
    if(cv){const iw=Math.min(Wv*.36,150),ih=iw*cv.height/cv.width*.62,ix=Wv-iw-10,iy=46;g.save();g.beginPath();g.roundRect(ix,iy,iw,ih,10);g.clip();const sy=Math.max(0,cv.height*.08);g.drawImage(cv,0,sy,cv.width,cv.height*.62,ix,iy,iw,ih);g.restore();g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=1.5;g.beginPath();g.roundRect(ix,iy,iw,ih,10);g.stroke()}
    // spin from the contact point; idle wobble otherwise
    const {x,y}=S.cpt;let spin=0,ax=[1,.3,0];
    if(kickT!=null){const kt=(now-kickT)/1000;spin=26;ax=[-y||.001,x,0];if(kt>.95){live=false;S.sv=null;d.remove();const A2=res||S.pend;if(mv)G.tips.hit=(G.tips.hit||0)+1;kick(A2.ux,A2.uy,A2.p,S.cpt.x,S.cpt.y,{hd,k:dl.k});return}}
    else if(hyp(x,y)>.08){spin=hyp(x,y)*4;ax=[-y,x,0]}else if(mv&&!still){spin=dl.v*1.5;ax=[.15,dl.dir*(hd?-.6:1),hd?.6:.1]}else{idleA+=dt;spin=.5;ax=[Math.sin(idleA*.7),1,.3]}
    m=rotM(m,ax,spin*dt);
    // shadow, power ring, ball and boot
    let cx=bx,cy=by,RR=R,sq=null;
    // after contact the ball whips away across your body and off the screen, bending with the spin
    const hS=S.pend.ux>.25?1:-1;
    if(kickT!=null){const kt=(now-kickT)/1000;if(kt>.16&&kt<.24)sq={a:Math.atan2(-y,-x)||-Math.PI/2,k:.14};if(kt>=.2){const f=Math.min(1,(kt-.2)/.7),e=1-Math.pow(1-f,1.35);
      cx=bx+hS*e*(Wv*.5+R*.75);cy=by-e*Hv*(.16+S.pend.p*.1)-Math.sin(f*Math.PI)*Hv*(.05+Math.max(0,y)*.24)+(-x*hS)*f*f*Hv*.16+(y<-.25?f*Hv*.05:0);RR=R*(1-e*.42);
      trail.push([cx,cy,RR]);if(trail.length>14)trail.shift()}}
    for(let i=0;i<trail.length;i++){const [tx2,ty2,tr]=trail[i],k=(i+1)/trail.length;g.fillStyle=`rgba(255,255,255,${k*.22})`;g.beginPath();g.arc(tx2,ty2,tr*(.55+k*.4),0,7);g.fill()}
    if(trail.length>2){const [ax2,ay2]=trail[0],[bx2,by2]=trail[trail.length-1];g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2;for(const o of [-.5,0,.5]){g.beginPath();g.moveTo(ax2,ay2+o*RR);g.lineTo(bx2-hS*RR*1.2,by2+o*RR);g.stroke()}}
    g.fillStyle='rgba(0,0,0,.3)';g.beginPath();{const gy=(mv?zy:by)+R*1.02,hi=mv?clamp((zy-by)/(R*2),0,1):0;if(!hd)g.ellipse((kickT!=null?cx:bx)+R*.1,gy,RR*(kickT!=null?.6:1-hi*.45),R*.16*(1-hi*.4),0,0,7)}g.fill();
    if(mv&&!still&&kickT==null){const o=off(),near=o.d<HIT,ok=o.d<.8;g.lineWidth=near?9:5;g.setLineDash(near?[]:[12,9]);g.strokeStyle=near?'#7dff5a':ok?'#ffd84a':'rgba(255,255,255,.75)';g.beginPath();g.arc(zx,zy,R*1.16,0,7);g.stroke();g.setLineDash([]);if(near){g.fillStyle='rgba(125,255,90,.14)';g.fill()}}
    if(kickT==null&&still){g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=7;g.beginPath();g.arc(bx,by,R*1.12,-Math.PI/2,Math.PI*1.5);g.stroke();g.strokeStyle=a.p>.85?'#ff8a3c':'#b8f03c';g.beginPath();g.arc(bx,by,R*1.12,-Math.PI/2,-Math.PI/2+Math.PI*2*a.p);g.stroke()}
    drawBigBall(g,cx,cy,RR,m,sq);
    if(hd)headIt(g,zx,zy,R,kickT==null?null:(now-kickT)/1000,bx,by,Hv);
    else if(kickT==null||(now-kickT)/1000<.5){const kt=kickT==null?0:(now-kickT)/1000,sw=kickT==null?0:Math.min(1,kt/.18),ft=kickT==null?0:clamp((kt-.18)/.3,0,1),tx=bx+x*R*.9,ty=by+y*R*.9,rx=(mv?zx:bx)+R*1.05,ry=(mv?zy:by)+R*.95;
      // the swing, then a follow-through that carries on across the body
      const px=rx+(tx+R*.78-rx)*sw+hS*ft*R*1.5,py=ry+(ty+R*.12-ry)*sw-ft*R*.55;g.globalAlpha=1-ft*.7;drawBoot(g,px,py,R/150,.3-sw*.2-hS*ft*.35,bootC);g.globalAlpha=1}
    if(kickT==null&&still){const tx=bx+x*R,ty=by+y*R;g.strokeStyle='rgba(255,60,50,.9)';g.lineWidth=2;g.beginPath();g.moveTo(bx-R*.9,by);g.lineTo(bx+R*.9,by);g.moveTo(bx,by-R*.9);g.lineTo(bx,by+R*.9);g.globalAlpha=.35;g.stroke();g.globalAlpha=1;
      g.fillStyle='rgba(255,60,50,.35)';g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(tx,ty,Math.max(12,R*.11),0,7);g.fill();g.stroke();g.fillStyle='#ff3c32';g.beginPath();g.arc(tx,ty,4,0,7);g.fill()}
    requestAnimationFrame(frame)};
  const go=()=>{if(kickT!=null)return;if(mv&&!still){const o=off();if(o.d>1.75){$('#svh',d).textContent=o.side<0?'Not yet: let it come to you':'';return}res=struck(S.pend,o.d,o.side,dl.k);if(dl.k==='bounce')S.cpt.y=clamp(S.cpt.y+clamp((zy-by)/R,-.3,1)*.3,-.9,.9);S.res=res;const e=$('#svt',d);e.textContent=res.say;e.style.color=o.d<=HIT?'#9dff7a':o.d<.8?'#ffd84a':'#ff8a7a';if(M){M.st=(M.st||0)+1;if(o.d<=HIT)M.cs=(M.cs||0)+1}if(o.d<=HIT)buzzK(18)}
    kickT=performance.now();sfx('tap');$('.sv-r',d).style.visibility='hidden';$('#svh',d).textContent='';setTimeout(()=>sfx('kick'),160)};
  d.addEventListener('pointerdown',e=>{e.stopPropagation();if(e.target.closest('button'))return;if(mv&&!still){e.preventDefault();if(onBall(e)){setP(e);go()}else $('#svh',d).textContent='Touch the ball itself';return}if(onBall(e)){down=true;c.setPointerCapture(e.pointerId);setP(e)}});
  c.addEventListener('pointermove',e=>{if(down)setP(e)});c.addEventListener('pointerup',e=>{if(!down)return;down=false;setP(e);go()});
  $('#skg',d).onclick=go;$('#skc',d).onclick=()=>{if(kickT!=null)return;live=false;S.sv=null;d.remove();S.ph='aim';sfx('tap')};
  /* the best boots: stop the ball dead. It takes a moment, so the defenders come a step closer */
  if(trap)$('#skt',d).onclick=e=>{if(kickT!=null||still)return;arm=true;e.target.disabled=true;e.target.textContent='Ready';sfx('tap')};
  const settle_=()=>{arm=false;still=true;settle=.5;S.trapd=1;S.dl={k:'still'};S.sv.d=()=>0;sfx('tap');buzzK(12);$('#skt',d)?.remove();$('.sv-r',d).classList.remove('three');for(const q of S.defs){if(q.wall)continue;const x=S.me.x-q.x,y=S.me.y-q.y,l=hyp(x,y)||1;if(l>4.2){q.x+=x/l*1.3;q.y+=y/l*1.3}}const t2=$('#svt',d);t2.textContent='Under control';t2.style.color='#d9b3ff';setTimeout(()=>{if(kickT==null)t2.textContent=''},900);label()};
  if(mv&&(G.tips.hit||0)<1)$('#svt',d).textContent='Hit it in time!';
  label();requestAnimationFrame(frame);if(S.keepTip)setTip('');sfx('tap')}
const buzzK=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
addEventListener('keydown',e=>{const b=$('#skg');if(b&&(e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();b.click()}});
/* the ball ran past: you only get a toe on it and have to chase */
function missed(a){S.dl=null;S.ph='aim';if(M){M.st=(M.st||0)+1;M.rating-=.03}G.tips.hit=(G.tips.hit||0)+1;kick(a.ux,a.uy,rnd(.08,.14));call('Missed it!',1);com(`${surname()} lets it run and has to chase…`);sfx('miss')}
/* a header: the back of your head and shoulders rise to meet the ball. t: seconds since the button, or null while waiting */
function headIt(g,zx,zy,R,t,bx,by,Hv){const j=t==null?0:t<.16?t/.16:Math.max(0,1-(t-.16)/.55),x=zx+(bx-zx)*.75*j,y=Hv*.86-j*(Hv*.86-(by+R*1.75)),k=S.myKit||'#d7263d',f=myFace(),im=HK.back(f),w=R*2,h=w*HK.GH/HK.GW;g.save();g.translate(x,y);g.lineJoin='round';g.strokeStyle='#140f12';g.lineWidth=R*.1;g.beginPath();g.moveTo(-R*1.7,R*2.6);g.quadraticCurveTo(-R*1.65,R*.75,-R*.55,R*.62);g.lineTo(R*.55,R*.62);g.quadraticCurveTo(R*1.65,R*.75,R*1.7,R*2.6);g.closePath();g.stroke();g.save();g.clip();kitFill(g,-R*1.8,R*.5,R*3.6,R*2.2,k,S.mySec||'#fff',S.myPat);g.restore();g.imageSmoothingEnabled=false;g.rotate(j*.12*(bx<zx?1:-1));g.drawImage(im,-w/2,-h*.62,w,h);g.restore()}
/* shared ball physics, used by the game and by the flight preview */
function ballStep(b,st,dt){const sp0=hyp(b.vx,b.vy);
  if(st.curl&&sp0>8){st.ct=(st.ct||0)+dt;const k=clamp((st.ct-.14)/.42,0,1)*(b.z>0?1:.55),nx=-b.vy/sp0,ny=b.vx/sp0;b.vx+=nx*st.curl*k*dt;b.vy+=ny*st.curl*k*dt;st.curl*=Math.exp(-.35*dt)}
  b.x+=b.vx*dt;b.y+=b.vy*dt;b.spin=(b.spin||0)+sp0*dt*.35;
  if(b.z>0||b.vz>0){b.z+=b.vz*dt;b.vz-=GRAV*dt;const f=Math.exp(-.42*dt);b.vx*=f;b.vy*=f;if(b.z<=0){b.z=0;if(b.vz<-4){b.vz=-b.vz*.56;b.vx*=.74;b.vy*=.74}else b.vz=0}}
  else{const f=Math.exp(-(sp0>25?.6:1.1)*dt);b.vx*=f;b.vy*=f}}
function launch(ux,uy,p,cx,cy){const lift=Math.max(0,cy),top=Math.max(0,-cy),v=p*maxV()*(1-lift*.3)*(1+top*.04);
  return{vx:ux*v,vy:uy*v,vz:lift*(8+p*15)*(.85+eff('power')/300)+p*p*6.5*(1-top),curl:-cx*(26+eff('tech')*.26)*Math.min(1,p*1.4)}}
function flight(a,c){const L0=launch(a.ux,a.uy,a.p,c.x,c.y),b={x:S.ball.x,y:S.ball.y,z:0,vx:L0.vx,vy:L0.vy,vz:L0.vz},st={curl:L0.curl},pts=[];
  for(let i=0;i<150;i++){ballStep(b,st,1/60);if(i%4===0)pts.push({x:b.x,y:b.y,z:b.z});if(b.y<-4||hyp(b.vx,b.vy)<1.5&&b.z===0)break}return pts}
function kick(ux,uy,p,cx=0,cy=0,o){S.dl=null;S.dlv=null;S.trapd=0;const b=S.ball,tech=eff('tech'),err=(1-tech/100)*.075*(.35+p)*rnd(-1,1),c=Math.cos(err),sn=Math.sin(err),vx0=ux*c-uy*sn,vy0=ux*sn+uy*c,L0=launch(vx0,vy0,p,cx,cy);
  b.vx=L0.vx;b.vy=L0.vy;b.vz=L0.vz;S.curl=L0.curl;S.ct=0;S.hdr=0;if(o&&o.hd){b.z=1.9;b.vz=clamp(L0.vz*.45-1.5+cy*5,-5,8);S.curl*=.3;S.hdr=1}const vx=vx0,vy=vy0;S.kickT=S.t;S.last='me';S.ph='play';S.ghost=null;S.hintMate=null;S.mateShot=false;S.fromMyPass=false;S.over=0;
  S.cornerKick=S.type==='corner'&&!S.kicked;S.kicked=1;S.offSet=S.mates.filter(m=>offside(m,b.y));S.myAssist=false;
  S.mates.forEach(m=>{if(m.cmd){m.rn={...m.cmd};m.cmd=null}});
  S.passTo=null;let best=.3;const an=Math.atan2(vy,vx);for(const m of S.mates){const tx=m.rn?m.x+(m.rn.x-m.x)*.5:m.x,ty=m.rn?m.y+(m.rn.y-m.y)*.5:m.y,d=angD(an,Math.atan2(ty-b.y,tx-b.x));if(Math.abs(d)<best&&hyp(m.x-b.x,m.y-b.y)>4){best=Math.abs(d);S.passTo=m}}
  const gx=vy<-.2?b.x+vx/(-vy)*b.y:-99;S.kind=S.type==='corner'?'pass':S.passTo?'pass':(b.y<44&&gx>38&&gx<72&&p>.3?'shot':'dribble');
  if(S.mode==='match'){M.touches++;if(S.kind==='shot')M.shots++}
  if(S.pen)penDive();
  if(S.me){if(S.hdr)S.me.hop=S.t-.2;else S.me.kt=S.t}sfx('kick');G.energy=Math.max(0,G.energy-.4*(1.2-G.sk.stam/200));if(S.keepTip){S.keepTip=false;setTip('')}}
function offLine(){const ys=[...S.defs.filter(d=>!d.wall).map(d=>d.y),...(S.kpr?[S.kpr.y]:[])].sort((a,c)=>a-c);return ys.length>1?ys[1]:ys.length?ys[0]:0}
function offside(o,by){if(!o||S.type==='corner'&&S.cornerKick)return false;const ln=offLine();return o.y<ln-.6&&o.y<by-.3&&o.y<86}
const canRuns=()=>!!(G.boots&&G.boots.left>0||G.captain);
function kickFrom(o,tx,ty,v,lift){S.over=0;o.kt=S.t;S.shooter=o;const b=S.ball,dx=tx-b.x,dy=ty-b.y,d=hyp(dx,dy)||1;b.vx=dx/d*v;b.vy=dy/d*v;b.vz=lift||0;S.kickT=S.t;S.ph='play';S.curl=0;sfx('kick')}

function pred(){const b=S.ball;let x=b.x,y=b.y,vx=b.vx,vy=b.vy;if(b.z>0||b.vz>0){const tl=(b.vz+Math.sqrt(b.vz*b.vz+2*GRAV*b.z))/GRAV;x+=vx*tl*.9;y+=vy*tl*.9;vx*=.6;vy*=.6}const v=hyp(vx,vy),r=v>25?(v-25)/.6+25/1.1:v/1.1;return{x:x+(v?vx/v*r:0),y:y+(v?vy/v*r:0)}}
function stepTo(o,tx,ty,sp,dt){const dx=tx-o.x,dy=ty-o.y,d=hyp(dx,dy);if(d<.05||sp<=0){o.mv=0;return}const m=Math.min(d,sp*dt);o.x+=dx/d*m;o.y+=dy/d*m;o.run=(o.run||0)+m*1.5;o.mv=1;o.face=Math.atan2(dy,dx)}
function intercept(o,sp){/* where can o meet the ball soonest */const b=S.ball;let bx=b.x,by=b.y,vx=b.vx,vy=b.vy;for(let t=0;t<2.5;t+=.08){if(hyp(bx-o.x,by-o.y)<=sp*t+1)return{x:bx,y:by,t};const f=Math.exp(-(hyp(vx,vy)>25?.6:1.1)*.08);bx+=vx*.08;by+=vy*.08;vx*=f;vy*=f}return pred()}

const RECK=['x','y','fs','run','mv','face','dive','diveS','dx','wind','windT','down','kt','hop','slide'];
function recFrame(){if(S.mode!=='match'||S.rep)return;const all=[S.me,S.kpr,...S.mates,...S.defs].filter(Boolean);S.rec=S.rec||[];
  S.rec.push({t:S.t,b:{...S.ball},inNet:S.inNet,net:S.net&&{...S.net},o:all.map(o=>[o,RECK.map(k=>o[k])])});if(S.rec.length>420)S.rec.shift()}
function applyFrame(f){Object.assign(S.ball,f.b);S.inNet=f.inNet;S.net=f.net;f.o.forEach(([o,v])=>RECK.forEach((k,i)=>o[k]=v[i]))}
function startReplay(){const R0=S.rec||[],t1=S.goalT+.7,t0=Math.max(R0.length?R0[0].t:0,S.goalT-2.4);S.rep={t0,t1,clock:0,fr:R0.filter(f=>f.t>=t0&&f.t<=t1)};if(S.rep.fr.length<10){S.rep=null;return finishReplay()}com('Replay · tap to skip')}
function finishReplay(){const go=S&&S.repGo;if(!go)return;S.repGo=null;S.rep=null;setTimeout(go,250)}
function update(dt){
  if(S.rep){const R1=S.rep;R1.clock+=dt;const rt=R1.t0+R1.clock*.5;let f=R1.fr[0];for(const q of R1.fr){if(q.t<=rt)f=q;else break}applyFrame(f);S.t=f.t;camTo(dt*1.4);if(rt>=R1.t1)finishReplay();return}
  if(S.repGo&&S.repStart&&S.t>=S.repStart&&!S.rep){S.repStart=0;startReplay();return}
  stickSync();S.t+=dt;recFrame();const b=S.ball;
  if(S.inNet){b.x=clamp(b.x+b.vx*dt,GL+.5,GR-.5);b.y+=b.vy*dt;b.z+=b.vz*dt;b.vz-=GRAV*dt;b.vx*=Math.exp(-.6*dt);b.spin=(b.spin||0)+hyp(b.vx,b.vy)*dt*.35;
    if(b.y<-GD+.45&&b.vy<0){if(!S.net){S.net={x:b.x,v:Math.max(.4,b.z),t:S.t,f:'back',a:clamp(-b.vy*.05,.5,1.7)};sfx('tap')}b.y=-GD+.45;b.vy=-b.vy*.12;b.vx*=.4}
    const top=BAR+(GHB-BAR)*clamp(-b.y/GD,0,1)-.35;if(b.z>top){b.z=top;if(b.vz>0){if(!S.net)S.net={x:b.x,v:-b.y,t:S.t,f:'roof',a:.9};b.vz=-b.vz*.25}}
    if(b.z<=0){b.z=0;b.vz=b.vz<-3?-b.vz*.35:0;b.vx*=.85;b.vy*=.85}b.y=Math.min(b.y,-.3)}
  if(S.ph==='drib'){dribTick(dt);if(S.cones){if(S.ph==='drib')coneTick()}else if(S.ph==='drib')ai(dt,0);camTo(dt);return}
  if(S.ph==='mate'){mateTick(dt);if(S.ph==='mate'||S.ph==='play')ai(dt,0);camTo(dt);return}
  if(S.ph==='done'&&S.cel)celTick(dt);
  if(S.ph!=='play'){camTo(dt);return}
  firstTick();if(S.first&&!S.first.tap)dt*=.34;
  const py=b.y;ballStep(b,S,dt);const spd=hyp(b.vx,b.vy);
  if(S.mode==='match')ai(dt,spd);else if(S.me)stepTo(S.me,S.me.x,S.me.y,0,dt);
  if(S.mode==='match')resolve(spd,py);else drillResolve(spd,py);
  camTo(dt)}

/* the owner found the pace far too quick on a phone: you run at RUN_ME, everyone else at RUN */
const RUN_ME=.9,RUN=.55,mySpeed=()=>(9.6+eff('pace')*.065)*RUN_ME*(.75+.25*G.energy/100);
function ai(dt,spd){const b=S.ball,Lv=L(),meSp=mySpeed(),since=S.t-S.kickT,db=3-G.div,mSp=(10.6+db*.7)*RUN,line=offLine(),H0=S.ph==='mate'?S.holder:null;
  // you
  // (while you dribble, dribTick alone moves you: chasing the ball here as well used to double your speed)
  if(S.me&&S.ph!=='drib'){if(H0){const ty=Math.max(line+.8,6,Math.min(S.me.y,H0.y-5));stepTo(S.me,clamp(S.me.x+(55-S.me.x)*.25,6,104),ty,meSp*.8,dt)}
    else if(S.passTo)stepTo(S.me,clamp(S.me.x+(55-S.me.x)*.35,6,104),Math.max(6,line+.8,S.me.y-14),meSp*.85,dt);
    else{const t=intercept(S.me,meSp);stepTo(S.me,t.x,t.y,meSp,dt)}}
  // the team reacts to where the ball actually goes: the quickest team-mate attacks it
  if(S.ph==='play'&&S.kind!=='shot'&&!(S.last==='mate'&&S.mateShot)&&(!S.reT||S.t>S.reT)){S.reT=S.t+.2;const myT=S.last==='me'&&S.kind==='dribble'?(intercept(S.me,meSp).t??9)-.25:(S.last==='mate'?(intercept(S.me,meSp).t??9):9);
    let bm=null,bt=9;S.mates.forEach(m=>{const t=intercept(m,mSp).t??9;if(t<bt){bt=t;bm=m}});if(bm&&bt<myT-.05&&bt<2.4)S.passTo=bm;else if(S.last==='mate'&&myT<bt)S.passTo=null}
  // team-mates: each has a job. Wingers hold the width and overlap, the striker drops short when you are pressed then spins in behind, the support player offers a safe ball
  const nearD=Math.min(99,...S.defs.filter(q=>!q.wall).map(q=>hyp(q.x-b.x,q.y-b.y))),open=S.mode==='match'&&!S.pen&&S.type!=='fk'&&S.type!=='corner';
  S.mates.forEach(m=>{if(m===H0)return;const sf=m.sf||(m.sf=rnd(.92,1.1)),role=m.role||'wing';
    if(m===S.passTo&&S.ph==='play'){const t=intercept(m,mSp*sf);stepTo(m,t.x,t.y,mSp*sf,dt);return}
    if(m.rn){const w=m.rn.w&&!m.rn.wd?m.rn.w:m.rn;stepTo(m,w.x,w.y,mSp*1.12*sf,dt);if(w!==m.rn&&hyp(m.x-w.x,m.y-w.y)<1.2)m.rn.wd=1;if(hyp(m.x-m.rn.x,m.y-m.rn.y)<1)m.rn=null;return}
    let tx,ty;
    if(role==='support'){const sd=m.side||(m.side=m.x<b.x?-1:1);const ox=m.ox??(m.ox=rnd(7,9.5)),oy=m.oy??(m.oy=rnd(4.5,7.5));tx=clamp(b.x+sd*ox,6,104);ty=Math.min(170,b.y+oy)}
    else if(role==='nine'){tx=clamp(55+(b.x-55)*.35+(m.off2??(m.off2=rnd(-6,6))),18,92);ty=nearD<5&&b.y>line+6?Math.max(line+.8,b.y-9):Math.max(line+.8,7)}
    else{tx=clamp(m.lane,6,104);ty=Math.max(9,line+.8,b.y-11+m.off)}
    stepTo(m,tx,ty,mSp*.82*sf,dt);
    if(open&&S.ph!=='play'&&line>8&&(m.nextRun??(m.nextRun=S.t+rnd(.4,1.6)))<S.t){m.nextRun=S.t+rnd(1.4,3);
      if(role==='wing'&&m.y<b.y+14){m.rn={w:{x:clamp(m.lane+(m.lane<55?-2:2),5,105),y:m.y-3},x:clamp(m.lane+(55-m.lane)*.35,6,104),y:Math.max(4,line-rnd(5,11))};shout(m,b.y-m.y<4?'Overlap!':'Down the line!')}
      else if(role==='nine'&&Math.random()<.65){const sd=m.x<55?1:-1;m.rn={w:{x:clamp(m.x-sd*5,8,102),y:m.y+1.5},x:clamp(m.x+sd*6,14,96),y:Math.max(4,line-rnd(7,13))};shout(m,'Through!')}
      else if(role==='support'&&nearD<4.5){m.rn={x:clamp(b.x+(m.side||1)*6,6,104),y:b.y+2};shout(m,'Here! Back!')}
      if(!S.runTold&&S.mode==='match'&&m.rn&&role!=='support'){S.runTold=1;com('Team-mates make runs: play the ball into their path.')}}});
  // defenders: how hard they press changes from chance to chance; quicker in higher leagues
  if(S.react>S.t)return keeper(dt,spd,since);
  const free=S.defs.filter(d=>!d.wall),byD=[...free].sort((a,c)=>hyp(a.x-b.x,a.y-b.y)-hyp(c.x-b.x,c.y-b.y)),dSp=Lv.def*RUN*(1+db*.08)*(S.pressM==='high'?1.12:1),nP=S.pressM==='low'?1:2;
  const dr=S.ph==='drib'&&S.drib&&S.me;let lx=0,ly=0;if(dr){const ex=S.drib.x-S.me.x,ey=S.drib.y-S.me.y,el=hyp(ex,ey)||1;lx=ex/el;ly=ey/el}
  byD.forEach((d,i)=>{const dist=hyp(d.x-b.x,d.y-b.y);if(dr&&d.wind!=null){d.mv=0;return}const slow=d.cool>S.t&&d.down&&S.t-d.down<1.1?.35:1;if(dr&&(i<2||dist<9)){const lead=Math.min(3,dist*.25);stepTo(d,b.x+lx*lead,b.y+ly*lead,dSp*(i?.92:1.05)*slow,dt)}
    else if(i<nP&&(S.pressM!=='low'||dist<10)){const t=intercept(d,dSp);stepTo(d,t.x,t.y,dSp*(i?.85:1),dt)}
    else{const tg=[S.me,...S.mates].filter(Boolean).sort((a,c)=>hyp(a.x-d.x,a.y-d.y)-hyp(c.x-d.x,c.y-d.y))[0];if(tg)stepTo(d,tg.x+(55-tg.x)*.3,Math.max(2,tg.y-tg.y*.22),dSp*.75,dt)}});
  keeper(dt,spd,since)}
function keeper(dt,spd,since){const b=S.ball,Lv=L();
  const k=S.kpr;if(k){let tx=55+(b.x-55)*.32,ty=1.6,ks=Lv.kpr;
    if(b.vy<-8&&b.y<40&&since>(S.pen?0:Lv.react+(S.firstHit?FTK[G.lvl][1]:0))){const t=b.y/(-b.vy);tx=b.x+b.vx*t;ks=Lv.kpr*(S.pen?1.7:1.25)}
    if(S.pen&&S.dive!=null){tx=S.dive}
    else if(spd<16&&b.y<11&&b.z<1&&Math.abs(b.x-55)<16){tx=b.x;ty=Math.max(1,b.y)}
    else if(!S.pen&&S.type!=='fk'&&S.type!=='corner'&&b.y<24&&b.z<1&&spd<30&&Math.abs(b.x-55)<20&&S.me&&hyp(S.me.x-b.x,S.me.y-b.y)<4){tx=55+(b.x-55)*.6;ty=clamp(b.y*.33,1.6,7.5)}
    if((!k.dive||S.t-k.dive>1.1)&&b.vy<-15&&b.y<7&&Math.abs(b.x-k.x)>.8){k.dive=S.t;k.diveS=b.x>k.x?1:-1;const t=b.y/Math.max(1,-b.vy);k.dx=clamp(b.x+b.vx*t,GL-1.5,GR+1.5)}
    if(k.dive&&S.t-k.dive<.42){stepTo(k,k.dx,k.y,ks*2.3,dt);return}
    if(k.dive&&S.t-k.dive<.95)return;
    stepTo(k,clamp(tx,GL-2.5,GR+2.5),ty,ks,dt)}}
function penDive(){const b=S.ball,t=b.y/Math.max(1,-b.vy),px=b.x+b.vx*t,Lv=L();S.dive=Math.random()<Lv.pg?px:Math.random()<.3?55:(px>55?GL+1.5:GR-1.5)}

function resolve(spd,py){const b=S.ball,since=S.t-S.kickT,low=b.z<1.7,Lv=L();
  if(b.y<0&&py>=0){const inG=b.x>GL+.35&&b.x<GR-.35,post=(Math.abs(b.x-GL)<.6||Math.abs(b.x-GR)<.6)&&b.z<BAR+.3,bar=b.x>GL-.4&&b.x<GR+.4&&b.z>=BAR-.2&&b.z<BAR+.55;
    if(post||bar){sfx('tap');if(S.last==='me')M.rating+=.12;
      if(post&&Math.random()<.35&&b.z<BAR){call('In off the post!',1);return end('goal')}
      if(bar&&b.z<BAR+.1&&Math.random()<.3){b.z=BAR-.6;b.vz=-8;call('Off the bar… in!',1);return end('goal')}
      b.y=.1;b.vy=Math.abs(b.vy)*(bar?.3:.45);b.vx=post?(b.x<55?1:-1)*Math.abs(b.vx)*.4+rnd(-5,5):b.vx*.6;if(bar){b.vz=-Math.abs(b.vz)*.4-3}
      call(bar?'Off the bar!':'Off the post!',1);com(bar?'Crashes off the crossbar!':'Rattles the post!');S.kickT=S.t-.35;return}
    if(inG&&b.z<BAR)return end('goal');return end(inG||Math.abs(b.x-55)<9&&b.z>=BAR?'over':'wide')}
  if(b.y<0)return end('wide');
  if(b.x<-1||b.x>111||b.y>185)return end('out');
  // keeper: can only reach so high, lower still when diving
  const k=S.kpr;if(k&&b.y<20&&since>.05&&!(k.cool>S.t)){const diving=b.y<5,kz=Lv.kz*(diving&&Math.abs(b.x-k.x)>1.5?.8:1)*(k.y>3?1.08:1);
    if(b.z<kz){const reach=diving?Lv.reach*(spd>58?.8:1)*(S.pen?.8:1)*(S.firstHit?FTK[G.lvl][0]:1):1.7,d=hyp(b.x-k.x,(b.y-k.y)*1.3);if(d<reach){k.x=b.x;if(spd>34&&!S.reb&&!S.pen&&Math.random()<.42){S.reb=1;k.dive=k.dive||S.t;k.cool=S.t+1.1;const sd=b.x<55?-1:1;b.y=Math.max(b.y,1.6);b.vx=sd*rnd(4,15)+rnd(-4,4);b.vy=rnd(11,21);b.vz=rnd(2,6);S.curl=0;S.kind='dribble';S.kickT=S.t;S.passTo=null;S.offSet=null;call('Spilled!');com('The keeper spills it. Follow it in!');sfx('miss');if(S.last==='me')M.rating+=.05;return}return end(spd>34?'parry':'catch')}}
    else if(b.y<3&&Math.abs(b.x-k.x)<2&&!S.overK){S.overK=1;call('Over the keeper!',1)}}
  // team-mates attack crosses in the air
  for(const m of S.mates){if(since>.25&&b.z>=1.3&&b.z<3.6&&hyp(b.x-m.x,b.y-m.y)<1.8&&m.y<24){if(S.offSet&&S.offSet.includes(m))return end('offside');S.fromMyPass=S.last==='me';const tx=k&&k.x>55?rnd(GL+1,GL+3.5):rnd(GR-3.5,GR-1),q=clamp((M.me.str-M.opp.str)/40+(G.rel.team-50)/200,-.5,.6);
      S.last='mate';S.mateShot=true;S.kind='shot';const z=b.z;kickFrom(m,tx+rnd(-2,2)*(1-q),0,rnd(26,34),rnd(-1,3));b.z=Math.min(z,2.6);if(S.fromMyPass){M.passes++;M.rating+=.15}m.hop=S.t-.2;call('Header!',1);return}}
  for(const d of S.defs){if(!d.wall&&since>.25&&b.z>=1.3&&b.z<3.4&&hyp(b.x-d.x,b.y-d.y)<1.5)return end(S.last==='me'?'cleared':'lost')}
  // defenders
  for(const d of S.defs){if(d.cool>S.t)continue;const dd=hyp(b.x-d.x,b.y-d.y);
    if(d.wall){if(dd<1.6&&b.z<2.8&&since>.05)return end('blocked');continue}
    if(S.last==='mate'&&!S.mateShot&&(since<.45||dd>1.05))continue;
    if(low&&dd<(spd>34?1.1:1.55)&&since>.1){if(spd>44&&Math.random()<.5){d.cool=S.t+.5;b.vx*=rnd(-.4,.4);b.vy=Math.abs(b.vy)*.3;b.vz=3;sfx('tap');continue}
      if(S.last==='me'&&S.me&&spd<26&&hyp(S.me.x-b.x,S.me.y-b.y)<2.8&&Math.random()<.3+eff('tech')/220-(Lv.def-8)/30){d.cool=S.t+.9;d.x+=(d.x-S.me.x)*.5;d.y+=1.5;call('Skill!',1);M&&M.drb++;sfx('good');continue}
      if(S.last==='me'&&S.kind!=='pass'){d.slide=S.t-.1;if(M.pads){M.pads=0;d.cool=S.t+1.2;d.down=S.t+.2;call('Shin pads!',1);com('A crunching tackle, but the shin pads take it. Play on!');continue}}return end(S.last==='me'?(S.kind==='pass'?'intercept':'tackle'):'lost')}}
  // you
  if(S.first&&S.first.tap){return volley()}
  if(S.me&&since>.3&&b.z<1.5&&spd<36+eff('tech')*.15&&hyp(b.x-S.me.x,b.y-S.me.y)<2.2){S.first=null;
    if(S.offSet&&S.offSet.includes(S.me))return end('offside');
    if(S.last==='mate'&&!S.mateShot){M.onetwo++;M.rating+=.08}
    S.dl=null;S.dlv=S.last==='mate'&&!S.mateShot?'pass':'drib';S.ph='aim';S.offSet=null;b.vx=b.vy=b.vz=0;b.z=0;const bub=S.pressM==='high'?3:4.5;S.defs.forEach(d=>{if(d.wall)return;const dx=d.x-S.me.x,dy=d.y-S.me.y,dd=hyp(dx,dy)||1;if(dd<bub){d.x=S.me.x+dx/dd*bub;d.y=S.me.y+dy/dd*bub}});const dir=Math.atan2(-S.me.y,55-S.me.x);b.x=S.me.x+Math.cos(dir)*1.1-Math.sin(dir)*.7;b.y=S.me.y+Math.sin(dir)*1.1+Math.cos(dir)*.7;S.me.run=0;S.passTo=null;S.last='me';sfx('tap');
    if(S.moves++>=6)setTip('');return}
  // team-mates
  for(const m of S.mates){if(since>.12&&b.z<1.7&&spd<52&&hyp(b.x-m.x,b.y-m.y)<1.9){if(S.offSet&&S.offSet.includes(m))return end('offside');S.myAssist=S.last==='me';if(S.myAssist){M.passes++;M.rating+=.12}
      S.ph='mate';S.holder=m;m.rn=null;S.offSet=null;b.vx=b.vy=b.vz=0;b.z=0;b.x=m.x;b.y=m.y-1.2;S.wait=rnd(.35,.7);S.dribT=0;S.passTo=null;sfx('tap');return}}
  if(since>9)return end('lost')}
function dribTick(dt){const m=S.me,b=S.ball,d=S.drib;if(!m||!d)return;const base=mySpeed()*.86,Lv=L();
  if(S.stk){const l=hyp(S.stk.x,S.stk.y),k=l<.18?0:(l-.18)/.82*14;d.x=m.x+(l?S.stk.x/l:0)*k;d.y=m.y+(l?S.stk.y/l:0)*k;if(k&&k<1.2){d.x=m.x+S.stk.x/l*1.2;d.y=m.y+S.stk.y/l*1.2}}
  const tx=clamp(d.x,2,108),ty=clamp(d.y,1,175),dx=tx-m.x,dy=ty-m.y,dd=hyp(dx,dy);
  const sprint=dd>11&&G.energy>8;if(sprint&&!S.sprint&&!G.tips.sprint){G.tips.sprint=1;flashTip('Sprinting! Pushing your finger far ahead knocks the ball further: quicker, but easier to tackle.',3600)}S.sprint=sprint;
  if(dd>.8){const sp=base*(sprint?1.3:1);stepTo(m,tx,ty,sp,dt);const ux=dx/dd,uy=dy/dd,ang=Math.atan2(uy,ux);
    if(S.dAng!=null)S.turnAcc=(S.turnAcc||0)*Math.exp(-dt*7)+Math.abs(angD(ang,S.dAng));S.dAng=ang;
    const touch=(sprint?1.8:.95)+.25*Math.abs(Math.sin((m.run||0)*.8)),side=uy<-.4?.65:.25;b.x=m.x+ux*touch-uy*side;b.y=m.y+uy*touch+ux*side;b.spin=(b.spin||0)+sp*dt*.35;
    G.energy=Math.max(0,G.energy-dt*(sprint?1.5:.5)*(1.2-G.sk.stam/200))}else{m.mv=0;S.sprint=false;S.turnAcc=(S.turnAcc||0)*Math.exp(-dt*7)}
  b.z=0;b.vx=b.vy=b.vz=0;S.kickT=S.t;
  // a sudden change of direction is a skill move: it beats any tackle that lands in the next moment
  if((S.turnAcc||0)>1.2&&(!S.skillT||S.t-S.skillT>.6)){S.skillT=S.t;S.turnAcc=0;G.energy=Math.max(0,G.energy-.5)}
  for(const q of S.defs){if(q.wall)continue;const dq=hyp(q.x-b.x,q.y-b.y);
    if(q.wind==null){if(!(q.cool>S.t)&&dq<3){q.wind=S.t;q.lunge=0;q.wa=S.dAng??0;q.windT=Lv.wind*(1-(3-G.div)*.05)*(sprint?.85:1);
        if(!G.tips.wind){G.tips.wind=1;flashTip('A red ! means a tackle is coming. Cut away sharply, or let go and pass.',3600)}}continue}
    const e=S.t-q.wind;if(e<q.windT)continue;
    // the defender commits to where you were heading when he set himself
    if(!q.lunge){q.lunge=1;const turned=dd<=.8?false:Math.abs(angD(S.dAng??q.wa,q.wa))>.6||(S.skillT&&S.skillT>q.wind);const beat=turned&&Math.random()<clamp(.42+eff('tech')/150,.42,.95);q.hit=!beat&&hyp(q.x-b.x,q.y-b.y)<5;q.dodged=beat;if(turned&&!beat)q.tx=b.x;
      q.tx=q.hit?b.x:b.x+Math.cos(q.wa)*2.4;q.ty=q.hit?b.y:b.y+Math.sin(q.wa)*2.4}
    if(e<q.windT+.18){if(q.hit){q.tx=b.x;q.ty=b.y}stepTo(q,q.tx,q.ty,22,dt);continue}
    q.wind=null;q.lunge=0;
    if(q.hit){if(Math.random()<.1+eff('tech')/500){q.cool=S.t+1;call('Shielded!',1);sfx('tap');continue}S.last='me';S.kind='dribble';return end('tackle')}
    q.cool=S.t+1.3;q.down=S.t;if(q.dodged){call(pick(['Step-over!','Cut back!','Drag-back!','Shimmy!','Nutmeg!']),1);sfx('good');M.rating+=.08;M.skills=(M.skills||0)+1}}
  S.pbx=b.x;S.pby=b.y;
  const k=S.kpr;if(k&&!(k.cool>S.t)&&hyp(k.x-b.x,k.y-b.y)<1.5){k.cool=S.t+1;if(Math.random()<(S.skillT&&S.t-S.skillT<.5?.35:.7)-eff('tech')/400){S.last='me';return end('catch')}call('Round the keeper!',1)}
  if(b.y<0){return end(b.x>GL+.35&&b.x<GR-.35?'goal':'out')}if(b.x<0||b.x>110)return end('out')}
function mateTick(dt){const m=S.holder,b=S.ball;if(!m)return;S.dribT+=dt;S.wait-=dt;if(S.type==='cross'&&!S.crossed)return crossTick(dt,m,b);
  let nd=null,ndd=99;for(const d of S.defs){if(d.wall)continue;const dd=hyp(d.x-m.x,d.y-m.y);if(dd<ndd){ndd=dd;nd=d}}
  let gx=55-m.x,gy=(m.y<20?6:0)-m.y;const gl=hyp(gx,gy)||1;gx/=gl;gy/=gl;
  if(nd&&ndd<8){const w=(8-ndd)/8;gx+=(m.x-nd.x)/ndd*w*1.3;gy+=(m.y-nd.y)/ndd*w*.5;const l=hyp(gx,gy)||1;gx/=l;gy/=l}
  const sp=(9.5+(3-G.div)*.6)*.76;stepTo(m,clamp(m.x+gx*3,4,106),Math.max(3,m.y+gy*3),sp,dt);b.x=m.x+gx*1.15;b.y=m.y+gy*1.15;b.z=0;b.vx=b.vy=b.vz=0;b.spin=(b.spin||0)+sp*dt*.35;
  if(nd&&ndd<3.2&&S.wait>.22&&S.dribT>.3)S.wait=.22;
  if(nd&&ndd<1.5&&!(nd.cool>S.t)){nd.cool=S.t+.9;const keep=.46+(M.me.str-M.opp.str)/60+(G.rel.team-50)/300;if(Math.random()<keep){call('Nice turn!',1);nd.x-=gx*2.5;nd.y-=gy*2.5}else{S.last='mate';return end('lost')}}
  if(S.wait<=0||S.dribT>3.4)mateDecide()}
function mateDecide(){const m=S.holder,b=S.ball,k=S.kpr;
  const lane=(bx,by)=>Math.min(99,...S.defs.filter(d=>!d.wall).map(d=>{const t=clamp(((d.x-m.x)*(bx-m.x)+(d.y-m.y)*(by-m.y))/((bx-m.x)**2+(by-m.y)**2||1),0,1);return hyp(m.x+(bx-m.x)*t-d.x,m.y+(by-m.y)*t-d.y)}));
  const opts=[];
  if(m.y<27&&Math.abs(m.x-55)<22)opts.push({t:'shoot',sc:(28-m.y)/7+Math.min(lane(55,0),5)*.3+(m.y<14?1.6:0)});
  for(const r of [S.me,...S.mates.filter(x=>x!==m)]){if(!r)continue;const tx=r.rn?r.x+(r.rn.x-r.x)*.35:r.x,ty=r.rn?r.y+(r.rn.y-r.y)*.35:r.y-1.5,d=hyp(tx-m.x,ty-m.y);
    if(d<4||d>42)continue;if(offside(r,m.y)&&Math.random()<.88)continue;
    opts.push({t:'pass',r,tx,ty,sc:Math.min(lane(tx,ty),6)*.55+(m.y-ty)*.09+(r===S.me?.45:0)+(r.rn?.7:0)-(d>28?.6:0)})}
  const ahead=S.defs.filter(d=>!d.wall&&d.y<m.y+2).map(d=>hyp(d.x-m.x,d.y-m.y));
  if(S.dribT<2.6)opts.push({t:'drib',sc:Math.min(20,...ahead)/5-S.dribT*.45});
  opts.forEach(o=>o.sc+=rnd(0,.7));opts.sort((a,c)=>c.sc-a.sc);const o=opts[0]||{t:'shoot'};
  if(o.t==='drib'){S.wait=rnd(.45,.8);return}
  S.holder=null;S.last='mate';S.react=S.t+.3;S.kickT=S.t;
  if(o.t==='shoot'){const tx=k.x>55?rnd(GL+.8,GL+2.5):rnd(GR-2.5,GR-.8),q=clamp((M.me.str-M.opp.str)/40+(G.rel.team-50)/200,-.5,.6);
    kickFrom(m,tx+rnd(-1.6,1.6)*(1-q),0,rnd(48,60),Math.random()<.3?rnd(2,5):0);S.mateShot=true;S.kind='shot';S.fromMyPass=!!S.myAssist;S.offSet=[];com(`${m.nm||'Team-mate'} shoots!`)}
  else{const d=hyp(o.tx-m.x,o.ty-m.y);S.offSet=[S.me,...S.mates].filter(x=>x&&x!==m&&offside(x,m.y));kickFrom(m,o.tx,o.ty,clamp(22+d*.62,24,46));S.mateShot=false;S.kind='pass';S.passTo=o.r===S.me?null:o.r;if(o.r!==S.me)S.myAssist=false;com(o.r===S.me?`${m.nm||'Team-mate'} looks for ${surname()}…`:o.r.rn?'Through ball for the runner!':`${m.nm||'Team-mate'} moves it on.`)}
  S.ph='play'}

/* ---------- hitting it first time ----------
   When a team-mate's ball is about to reach you near goal, time slows and a ring closes in on you: tap where you want it to go.
   The nearer the ball is when you tap, the cleaner the strike. Leave it and you simply take a touch. */
function firstTick(){const b=S.ball,m=S.me;if(S.mode!=='match'||S.first||!m||S.last!=='mate'||S.mateShot||S.noFirst||b.y>32||m.y>32||S.t-S.kickT<.15)return;let q={x:b.x,y:b.y,z:b.z,vx:b.vx,vy:b.vy,vz:b.vz},st={curl:0};for(let i=0;i<34;i++){ballStep(q,st,1/60);if(hyp(q.x-m.x,q.y-m.y)<2.4&&q.z<3.2){if(i<6)return;S.first={t0:S.t,T:i/60,z:q.z};S.noFirst=1;sfx('swish');if(!G.tips.first||G.tips.first<3){G.tips.first=(G.tips.first||0)+1;flashTip('First time! Tap the part of the goal you want as the ring closes. Or wait and take a touch.',2600)}return}}}
function firstRing(){const F=S.first;if(!F||F.tap||S.ph!=='play'||!S.me)return;const [x,y]=P(S.me.x,S.me.y),k=clamp(1-(S.t-F.t0)/F.T,0,1),r=s*(2.2+k*5);ctx.strokeStyle='#ffd84a';ctx.lineWidth=Math.max(2.5,s*.4);ctx.beginPath();ctx.arc(x,y-s*1.8,r,0,7);ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y-s*1.8,s*2.2,0,7);ctx.stroke();
  const [gx,gy]=P(55,0);if(gy>-20){ctx.strokeStyle=`rgba(255,216,74,${.55+.45*Math.sin(S.t*30)})`;ctx.lineWidth=3;ctx.setLineDash([7,5]);ctx.strokeRect(gx-(GR-GL)/2*s,gy-BAR*ZK*s,(GR-GL)*s,BAR*ZK*s);ctx.setLineDash([])}
  ctx.font=`italic 800 ${Math.round(clamp(s*2.4,18,30))}px "Barlow Condensed",sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=5;ctx.strokeStyle='rgba(0,0,0,.7)';ctx.strokeText('FIRST TIME!',x,y+s*5.6);ctx.fillStyle='#ffd84a';ctx.fillText('FIRST TIME!',x,y+s*5.6)}
/* how much of the goal the keeper covers against a first-time finish, and how much slower he sees it */
const FTK={easy:[1.25,0],normal:[1.12,.02],hard:[.74,.15]};
function volley(){const b=S.ball,m=S.me,F=S.first,d=hyp(b.x-m.x,b.y-m.y);if(d>3&&S.t-F.t0<F.T+.25&&!F.go){if(F.q==null)F.q=clamp(1-(d-2.4)/(geared('goggles')?16:11),0,1);return}
  S.first=null;const q=F.q??1,hd=b.z>1.7,tech=eff('tech'),tx=clamp(F.tap.x,38,72),ty=F.tap.y>8?F.tap.y:0,err=(1-q)*3.6+(1-tech/100)*4.4,ex=tx+rnd(-1,1)*err,v=(hd?34:44)+eff('power')*(hd?.14:.24)*(.7+q*.3),dx=ex-b.x,dy=ty-b.y,l=hyp(dx,dy)||1;
  m.x+=(b.x-m.x)*.5;m.y+=(b.y-m.y)*.5+.4;m.kt=hd?-9:S.t;if(hd)m.hop=S.t-.22;b.vx=dx/l*v;b.vy=dy/l*v;b.vz=(hd?rnd(-3,1):rnd(-2,4))+(1-q)*rnd(0,5);S.last='me';S.kind='shot';S.mateShot=false;S.kickT=S.t;S.curl=rnd(-6,6);S.passTo=null;S.offSet=null;S.firstHit=1;M.shots++;M.touches++;S.fromMyPass=false;sfx('kick');call(hd?'Header!':q>.72?'Sweet strike!':'Volley!',1);com(hd?`${surname()} gets up to head it…`:`${surname()} hits it first time…`)}
/* a cross from the wing: the winger drives to the byline, looks up and whips it towards you */
function crossTick(dt,m,b){const sd=m.x<55?-1:1;S.me.mv=0;if(S.dribT<.95){stepTo(m,m.x,Math.max(8,m.y-6),11*RUN,dt);b.x=m.x-sd*.7;b.y=m.y-1;b.spin=(b.spin||0)+dt*5;stepTo(S.me,S.me.x+(55-S.me.x)*.2,Math.max(9.5,S.me.y-2),mySpeed()*.55,dt);return}
  S.crossed=1;const T=rnd(1.02,1.2),tx=S.me.x+rnd(-1.4,1.4),ty=S.me.y-rnd(1,2.4),z=pick([.6,1.1,2.3]),D0=(1-Math.exp(-.42*T))/.42;S.holder=null;S.last='mate';S.ph='play';S.kickT=S.t;S.mateShot=false;S.kind='pass';S.passTo=null;S.offSet=[];S.myAssist=false;S.shooter=m;m.kt=S.t;S.react=S.t+.35;S.curl=0;b.vx=(tx-b.x)/D0;b.vy=(ty-b.y)/D0;b.z=.1;b.vz=(z+.5*GRAV*T*T)/T;sfx('kick');com(`${m.nm||'The winger'} swings it in…`)}

const TXT={offside:'Offside!',cleared:'Headed clear',goal:'GOAL!',post:'Off the post!',bar:'Off the bar!',wide:'Wide!',over:'Over the bar!',out:'Out of play',parry:'Saved!',catch:'Saved!',blocked:'Blocked!',intercept:'Intercepted',tackle:'Tackled!',lost:'Lost it'};
function end(kind){if(S.ph==='done')return;S.ph='done';if(S.mode==='match'&&M){if(S.last==='me'&&S.kind==='shot'&&['goal','parry','catch'].includes(kind))M.sot++;if(S.last==='me'&&kind==='goal'&&S.kind!=='shot'&&!S.firstHit){M.shots++;M.sot++}if(S.last==='me'&&S.hdr&&kind==='goal')S.hg=1;if(S.fromMyPass&&S.mateShot)M.kp++;if(kind==='goal'&&S.last!=='me'&&S.shooter&&S.shooter.sqp)M.sc.push(S.shooter.sqp)}if(kind==='goal'){S.inNet=true;S.net=null;S.ball.vy=Math.min(S.ball.vy,-9)}const mine=S.last==='me';if(M)M.log.push([S.type,kind,S.last]);
  if(S.mode!=='match')return;
  if(kind==='goal'){startCel(mine?S.me:S.shooter,true);M.us++;if(mine){M.goals++;M.rating+=1.3}else if(S.fromMyPass){M.assists++;M.rating+=.8}else M.rating+=.1;sfx('cheer');paint()}
  else if(kind==='offside'){M.rating-=S.last==='me'?.1:.03;sfx('whistle')}
  else if(mine){if(['parry','catch'].includes(kind))M.rating+=.06;else if(['wide','over'].includes(kind))M.rating-=.12;else if(kind==='blocked'||kind==='cleared')M.rating-=.05;else{M.lost++;M.rating-=kind==='tackle'?.22:.3}sfx(kind==='parry'||kind==='catch'?'miss':'bad')}
  else sfx('miss');
  if(M.cur){M.ch=M.ch||[];M.ch.push({min:M.cur.min,type:M.cur.type,kind,mine,fromPass:!!S.fromMyPass,d:M.rating-M.cur.r0});M.cur=null}
  let t=TXT[kind];if(!mine&&kind==='goal')t=S.fromMyPass?'Assist!':'GOAL!';if(!mine&&['parry','catch'].includes(kind))t='Saved!';
  call(t,t.length>8);com(commentary(kind,mine));
  const res=commentary(kind,mine),go=()=>{if(M&&S&&S.mode==='match'){M.focusNow=false;M.i++;feedPush({t:res,side:'us',m:M.min});feedShow();setTimeout(feedRun,600)}};
  if(kind==='goal'&&S.rec&&S.rec.length>20&&!(G.opt&&G.opt.noRep)){S.goalT=S.t;S.repStart=S.t+3.1;S.repGo=go}else setTimeout(go,kind==='goal'?2800:1300)}

