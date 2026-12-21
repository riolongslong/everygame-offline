/* =================== THE PITCH =================== */
/* World units: pitch 110 wide, goal line y=0, halfway y=86. Posts x 49–61. Crossbar height 4. */
let VW=50;const BAR=4.7,GRAV=26,GL=47.6,GR=62.4;
let cv,ctx,W=0,H=0,s=1,dpr=1,bgc=null,bgK=0,cam={x:55,y:50},raf=0,S=null,M=null;
function stopLoop(){cancelAnimationFrame(raf);raf=0}
function fit(){cv=$('#cv');if(!cv)return;const st=$('#stage');W=st.clientWidth;VW=S&&S.vw||50;const top=st.getBoundingClientRect().top,foot=S&&S.mode==='match'?92:20;
  H=Math.round(clamp(innerHeight-top-foot,Math.min(W*.95,520),W*1.75));dpr=Math.min(2,devicePixelRatio||1);s=W/VW;if(H/s<VW*1.15){s=H/(VW*1.15);VW=W/s}cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.height=H+'px';ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
  const k=s*Math.min(dpr,1.5);if(Math.abs(k-bgK)>.01)buildBG(k)}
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
  // stand with a crowd
  g.fillStyle='#22262a';g.fillRect(-20,-40,150,32.6);
  const SH=['#d7263d','#1b4fbf','#f5c400','#1f9d55','#f4f4f4','#7b2cbf','#ff7a00','#111','#e6e6e6','#3a86ff','#8b1e3f','#00a6a6'],SK=['#f1c9a5','#e0ac83','#c68a5e','#8d5a3b','#5e3a26'],HR=['#1c120c','#3b2416','#8a5a2b','#d8b15a','#111'];
  for(let r=21;r>=0;r--){const y=-9.2-r*1.45,dk=.55+.45*(1-r/24);g.fillStyle=`rgba(0,0,0,${.45*(1-dk)+.1})`;g.fillRect(-20,y+1.05,150,.4);
    for(let x=-20;x<130;x+=1.05){const m=((x+20)%34+34)%34;if(m<2.6)continue;if(Rn()<.08)continue;const jx=x+Rn()*.3,sh=SH[Math.floor(Rn()*SH.length)];
      g.fillStyle=sh;g.fillRect(jx+.1,y+.45,.82,.7);g.fillStyle=SK[Math.floor(Rn()*SK.length)];g.beginPath();g.arc(jx+.5,y+.3,.3,0,7);g.fill();g.fillStyle=HR[Math.floor(Rn()*HR.length)];g.beginPath();g.arc(jx+.5,y+.18,.3,Math.PI,0);g.fill();
      if(Rn()<.05){g.fillStyle=SK[0];g.fillRect(jx+.1,y-.25,.16,.5)}}
    g.fillStyle=`rgba(0,0,0,${(1-dk)*.5})`;g.fillRect(-20,y-.1,150,1.5)}
  for(let x=-20;x<130;x+=34){g.fillStyle='#9aa1a6';g.fillRect(x+.2,-40,2.2,32.6);g.fillStyle='rgba(0,0,0,.25)';for(let r=0;r<22;r++)g.fillRect(x+.2,-9.2-r*1.45+.9,2.2,.25)}
  bgc=c}
const P=(x,y)=>[(x-cam.x)*s+W/2,(y-cam.y)*s+H/2];
const person=(x,y,o={})=>({x,y,skin:pick(SKINS),hair:pick(HAIR),...o});
function man(o,t){const [x,y]=P(o.x,o.y),u=s*(t==='kpr'?1.2:1.25),kit=t==='kpr'?S.kprKit:t==='def'?S.oppKit:S.myKit,sec=t==='def'?S.oppSec:t==='kpr'?'#1a1a1a':S.mySec,b=S.ball,skin=o.skin||'#e2b48c',hair=o.hair||'#2a1a10',sock=t==='kpr'?'#1a1a1a':kit,shorts=t==='kpr'?'#1a1a1a':sec;
  const moving=o.mv&&(S.ph==='play'||S.ph==='drib'||S.ph==='mate');let ft=moving&&o.face!=null?o.face:Math.atan2(b.y-o.y,b.x-o.x);
  if(t==='kpr'){const d=angD(Math.atan2(b.y-o.y,b.x-o.x),Math.PI/2);ft=Math.PI/2+clamp(d,-.9,.9)}
  o.fs=o.fs==null?ft:o.fs+angD(ft,o.fs)*(t==='kpr'?.15:.3);const fx=Math.cos(o.fs),fy=Math.sin(o.fs),view=Math.abs(fy)>Math.abs(fx)*.85?(fy>0?'front':'back'):'side',fl=fx<0?-1:1,sideV=view==='side';
  const lyingS=t==='kpr'&&o.dive&&S.t-o.dive<.95;ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(x+u*.75+(lyingS?(o.diveS||1)*u*.8:0),y-u*.3,u*(lyingS?1.6:1.2),u*.32,-.45,0,7);ctx.fill();
  if(t==='me'){ctx.strokeStyle='rgba(255,214,60,.95)';ctx.lineWidth=Math.max(2,s*.22);ctx.beginPath();ctx.ellipse(x,y,u*.95,u*.42,0,0,7);ctx.stroke()}
  if(o===S.hintMate){ctx.strokeStyle=`rgba(255,255,255,${.5+.5*Math.sin(S.t*8)})`;ctx.lineWidth=Math.max(2,s*.22);ctx.beginPath();ctx.ellipse(x,y,u*1.25,u*.55,0,0,7);ctx.stroke()}
  const dT=o.dive?S.t-o.dive:9,dv=t==='kpr'&&dT<.95?(o.diveS||1):0,dp=!dv?0:dT<.16?dT/.16:dT<.72?1:Math.max(0,1-(dT-.72)/.22),dl=dv&&dT<.5?Math.sin(Math.PI*dT/.5)*.95:0;
  const ph=(o.run||0)*1.55,run=moving?1:0,crouch=t==='kpr'&&!dv?.24:0,bob=run?-Math.abs(Math.sin(ph))*.1:Math.sin(S.t*2.2+(o.x||0))*.012;
  const lean=run&&sideV?.14:0,HIP=-1.62+crouch+bob,SH=-2.5+crouch*.85+bob;
  const mx=v=>sideV?v*fl:v,X=px=>x+mx(px)*u,Y=py=>y+py*u;
  ctx.save();if(o.headAt!=null&&S.t-o.headAt<.55&&S.t>=o.headAt){ctx.translate(0,-Math.sin(Math.PI*(S.t-o.headAt)/.55)*u*1.3)}if(dv){ctx.translate(x,Y(HIP)-dl*u);ctx.rotate(dv*1.42*dp);ctx.translate(-x,-Y(HIP))}
  if(t==='def'&&o.down&&S.t-o.down<1.1&&S.t>=o.down){const e=S.t-o.down,f=e<.25?e/.25:e<.8?1:1-(e-.8)/.3;ctx.translate(x,y);ctx.rotate((o.fx2??(o.fx2=Math.random()<.5?-1:1))*1.25*f);ctx.translate(-x,-y)}
  ctx.lineCap='round';ctx.lineJoin='round';
  const line=(pts,w,col,dark)=>{const go=()=>{ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(X(q[0]),Y(q[1])):ctx.moveTo(X(q[0]),Y(q[1])))};
    ctx.strokeStyle='rgba(0,0,0,.5)';ctx.lineWidth=w*u+2;go();ctx.stroke();ctx.strokeStyle=col;ctx.lineWidth=w*u;go();ctx.stroke();if(dark){ctx.strokeStyle='rgba(0,0,0,.22)';ctx.lineWidth=w*u;go();ctx.stroke()}};
  const boot=(q,dir,dark)=>{ctx.fillStyle='#121212';ctx.beginPath();ctx.ellipse(X(q[0]+(sideV?dir*.1:0)),Y(q[1]-.04),u*(sideV?.22:.13),u*.1,0,0,7);ctx.fill();if(!dark){ctx.fillStyle='rgba(255,255,255,.55)';ctx.fillRect(X(q[0])-u*.05,Y(q[1]-.1),u*.1,u*.03)}};
  const leg=(L,dark)=>{line([L[0],L[1]],.27,skin,dark);line([L[1],L[2]],.25,sock,dark);ctx.strokeStyle='#fff';ctx.lineWidth=u*.07;ctx.beginPath();const a=L[1],c=L[2],kx=a[0]+(c[0]-a[0])*.15,ky=a[1]+(c[1]-a[1])*.15;ctx.moveTo(X(kx)-u*.1,Y(ky));ctx.lineTo(X(kx)+u*.1,Y(ky));ctx.stroke();boot(L[2],1,dark)};
  const arm=(A,dark)=>{line([A[0],A[1]],.22,kit,dark);line([A[1],A[2]],.17,t==='kpr'?kit:skin,dark);ctx.fillStyle=t==='kpr'?'#f2f2f2':skin;ctx.beginPath();ctx.arc(X(A[2][0]),Y(A[2][1]),u*(t==='kpr'?.17:.1),0,7);ctx.fill();if(t==='kpr'){ctx.strokeStyle='#222';ctx.lineWidth=1;ctx.stroke()}};
  let legs,arms;
  if(dv&&dp>.4){legs=[[[-.1,HIP],[-.12,HIP+.82],[-.14,HIP+1.6]],[[.1,HIP],[.12,HIP+.82],[.14,HIP+1.6]]];arms=[[[-.36,SH],[-.3,SH-.55],[-.22,SH-1.08]],[[.36,SH],[.3,SH-.55],[.22,SH-1.08]]]}
  else if(sideV){const lp=f=>{const th=run?.62*Math.sin(f):(t==='kpr'?.3:.06),fx2=run?.15+1.15*Math.max(0,-Math.sin(f+.9)):(t==='kpr'?.7:.12),sh=th-fx2,kx=Math.sin(th)*.82,ky=HIP+Math.cos(th)*.82;return [[0,HIP],[kx,ky],[kx+Math.sin(sh)*.8,Math.min(0,ky+Math.cos(sh)*.8)]]};
    const ap=f=>{const a=run?-.6*Math.sin(f):(t==='kpr'?-1.1:.06),e=a-(run?1.2:t==='kpr'?.5:.2),sx=lean,ex=sx+Math.sin(a)*.55,ey=SH+.08+Math.cos(a)*.55;return [[sx,SH+.08],[ex,ey],[ex+Math.sin(e)*.5,ey+Math.cos(e)*.5]]};
    legs=[lp(ph+Math.PI),lp(ph)];arms=[ap(ph+Math.PI),ap(ph)]}
  else{legs=[-1,1].map(sd=>{const f=ph+(sd>0?Math.PI:0),lf=run?Math.max(0,Math.sin(f))*.42:0,spread=t==='kpr'?.42:.2;return [[sd*.19,HIP],[sd*(spread*.9+.04),HIP+.82-lf*.95+crouch*.2],[sd*spread,-lf*.55]]});
    arms=[-1,1].map(sd=>{const sw=run?.2*Math.sin(ph+(sd>0?0:Math.PI)):0;if(t==='kpr')return [[sd*.42,SH+.08],[sd*.78,SH+.3],[sd*1.02,SH+.05]];return [[sd*.42,SH+.08],[sd*.5,SH+.6+sw],[sd*.46,SH+1.05-sw*.9]]})}
  if(o.cheer&&!dv){arms=[-1,1].map(sd=>[[sd*.42,SH+.08],[sd*.7,SH-.55],[sd*.85,SH-1.15]])}
  // a kick: back-swing, whip through the ball, follow through (the planted foot stays put)
  const kk=o.kickAt!=null&&!dv?(S.t-o.kickAt)/.32:9;
  if(kk>=0&&kk<1){const A=o.kickAmp||1;let th,fx;if(kk<.38){const q=kk/.38;th=-.95*q*A;fx=1.45*q}else if(kk<.62){const q=(kk-.38)/.24;th=(-.95+2.45*q)*A;fx=1.45*(1-q)+.08}else{const q=(kk-.62)/.38;th=1.5*A*(1-q);fx=.08+.25*q}
    if(sideV){const sh=th-fx,kx=Math.sin(th)*.82,ky=HIP+Math.cos(th)*.82;legs[1]=[[0,HIP],[kx,ky],[kx+Math.sin(sh)*.8,Math.min(0,ky+Math.cos(sh)*.8)]];legs[0]=[[0,HIP],[-.06,HIP+.82],[-.1,0]];
      arms[0]=[[lean,SH+.08],[lean+.45,SH+.3],[lean+.8,SH+.1]];arms[1]=[[lean,SH+.08],[lean-.4,SH+.35],[lean-.7,SH+.2]]}
    else{const lift=th<0?-th*.75:th*.35,kl=legs[1];kl[2]=[kl[0][0]*1.2,-lift-(th>0?.1:0)];kl[1]=[kl[0][0]*1.4,HIP+.82-lift*.55];legs[0]=[[legs[0][0][0],HIP],[legs[0][0][0]*1.2,HIP+.82],[legs[0][0][0]*1.3,0]];
      arms=[-1,1].map(sd=>[[sd*.42,SH+.08],[sd*.85,SH+.25],[sd*1.15,SH+.05]])}}
  // far side first
  if(sideV&&!(dv&&dp>.4)){leg(legs[0],1);arm(arms[0],1);leg(legs[1],0)}else{leg(legs[0],0);leg(legs[1],0)}
  // shorts
  ctx.fillStyle=shorts;ctx.beginPath();if(sideV)ctx.roundRect(X(-.24)-(fl<0?u*.52:0),Y(HIP-.3),u*.52,u*.55,u*.12);else ctx.roundRect(x-u*.4,Y(HIP-.3),u*.8,u*.52,u*.1);ctx.fill();ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=1;ctx.stroke();
  // shirt: shoulders wider than waist, leaning into the run
  const sw2=sideV?.27:.44,ww=sideV?.23:.34;ctx.beginPath();ctx.moveTo(X(-sw2+lean),Y(SH));ctx.lineTo(X(sw2+lean),Y(SH));ctx.lineTo(X(ww),Y(HIP-.18));ctx.lineTo(X(-ww),Y(HIP-.18));ctx.closePath();
  ctx.fillStyle=kit;ctx.fill();const g=ctx.createLinearGradient(x-u*.45,0,x+u*.45,0);g.addColorStop(0,'rgba(255,255,255,.28)');g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,.22)');ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='rgba(0,0,0,.4)';ctx.lineWidth=1;ctx.stroke();
  if(view==='front'){ctx.strokeStyle=sec;ctx.lineWidth=u*.08;ctx.beginPath();ctx.arc(x,Y(SH),u*.15,.25,Math.PI-.25);ctx.stroke()}
  if(view==='back'&&t!=='kpr'){ctx.fillStyle=sec;ctx.font=`italic 800 ${Math.round(u*.55)}px "Barlow Condensed",sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(o.num||(o.num=ri(2,23)),x,Y(SH+.42))}
  if(sideV&&!(dv&&dp>.4))arm(arms[1],0);else{arm(arms[0],0);arm(arms[1],0)}
  // head
  const hx=X(lean*1.3),hy=Y(SH-.42),hr=u*.29;ctx.fillStyle=skin;ctx.fillRect(hx-u*.08,hy+hr*.5,u*.16,u*.22);ctx.beginPath();ctx.arc(hx,hy,hr,0,7);ctx.fill();ctx.strokeStyle='rgba(0,0,0,.3)';ctx.lineWidth=1;ctx.stroke();
  ctx.fillStyle=hair;ctx.beginPath();if(view==='back')ctx.arc(hx,hy-hr*.05,hr*1.03,0,7);else if(view==='front')ctx.arc(hx,hy-hr*.2,hr*1.02,Math.PI*1.02,Math.PI*1.98);else ctx.arc(hx-fl*hr*.18,hy-hr*.12,hr*1.02,fl>0?Math.PI*.75:Math.PI*1.25,fl>0?Math.PI*1.95:Math.PI*.05,fl<0);ctx.fill();
  if(view==='back'){ctx.fillStyle=skin;ctx.beginPath();ctx.ellipse(hx,hy+hr*.78,hr*.5,hr*.22,0,0,7);ctx.fill()}
  if(view==='front'){ctx.fillStyle='#2a1a10';ctx.fillRect(hx-hr*.42,hy-hr*.02,hr*.17,hr*.17);ctx.fillRect(hx+hr*.25,hy-hr*.02,hr*.17,hr*.17)}
  if(sideV){ctx.fillStyle='#2a1a10';ctx.fillRect(hx+fl*hr*.5,hy-hr*.04,hr*.15,hr*.15);ctx.fillStyle=skin;ctx.beginPath();ctx.arc(hx-fl*hr*.1,hy+hr*.05,hr*.16,0,7);ctx.fill()}
  ctx.restore();
  if(t==='me'&&S.label){const f=Math.round(clamp(s*1.6,12,18));ctx.font=`italic 700 ${f}px "Barlow Condensed",sans-serif`;ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.65)';ctx.strokeText(S.label,x,y-u*3.4);ctx.fillStyle='#fff';ctx.fillText(S.label,x,y-u*3.4)}}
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
    if(ln<2.6||offside(m,b.y))return;const [x,y]=P(m.x,m.y),w=Math.max(22,s*2.4),h=w*.86,bx=x+s*.5,byy=y-s*3.4-h;
    ctx.fillStyle='rgba(60,70,76,.92)';ctx.strokeStyle='#e8eef0';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(bx,byy,w,h,5);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(bx+w*.25,byy+h);ctx.lineTo(bx+w*.2,byy+h+h*.35);ctx.lineTo(bx+w*.45,byy+h);ctx.fillStyle='rgba(60,70,76,.92)';ctx.fill();
    const cx=bx+w/2,cy=byy+h/2,rr=h*.34;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(cx,cy,rr,0,7);ctx.fill();ctx.fillStyle='#1d1d1d';ctx.beginPath();for(let i=0;i<5;i++){const a=-Math.PI/2+i*1.2566;ctx.lineTo(cx+Math.cos(a)*rr*.42,cy+Math.sin(a)*rr*.42)}ctx.fill()})}
function arrow(ux,uy,p,col,ghost){const [bx,by]=P(S.ball.x,S.ball.y),len=(3.2+p*maxV()*.16)*s,w=s*1.35;
  ctx.save();ctx.translate(bx,by);ctx.rotate(Math.atan2(uy,ux)+Math.PI/2);ctx.fillStyle=col;if(ghost){ctx.strokeStyle=col;ctx.lineWidth=2;ctx.setLineDash([6,5])}
  const head=-len+s*2.6;for(let y=-s*1.6;y-s*1.1>head;y-=s*1.65){if(ghost)ctx.strokeRect(-w/2,y-s*1.1,w,s*1.1);else ctx.fillRect(-w/2,y-s*1.1,w,s*1.1)}
  ctx.beginPath();ctx.moveTo(0,-len-s*.8);ctx.lineTo(s*2.3,head);ctx.lineTo(-s*2.3,head);ctx.closePath();ghost?ctx.stroke():ctx.fill();ctx.restore()}
function draw(){if(!ctx||!S||!bgc)return;const vh=H/s,left=cam.x-VW/2,top=cam.y-vh/2,k=bgK;
  ctx.save();if(S.shake){const e=S.t-S.shake.t,a=S.shake.a*Math.exp(-e*7);if(e<.8)ctx.translate(Math.sin(e*61)*a,Math.cos(e*47)*a);else S.shake=null}
  ctx.fillStyle='#3d9b30';ctx.fillRect(0,0,W,H);ctx.drawImage(bgc,(left+20)*k,(top+40)*k,VW*k,vh*k,0,0,W,H);
  {const [,ry]=P(0,-40);if(ry>0){const gr=ctx.createLinearGradient(0,0,0,ry);gr.addColorStop(0,'#0d1424');gr.addColorStop(1,'#2a3038');ctx.fillStyle=gr;ctx.fillRect(0,0,W,ry+1);ctx.fillStyle='#4c545c';ctx.fillRect(0,ry-3,W,3);for(let i=0;i<6;i++){const x=W*(i+.5)/6;ctx.fillStyle='rgba(255,250,215,.85)';ctx.beginPath();ctx.arc(x,ry*.35,Math.max(2,s*.35),0,7);ctx.fill()}}}
  if(S.poles){const pl=S.poles,[ax,ay]=P(pl.c-pl.g/2,pl.y),[bx]=P(pl.c+pl.g/2,pl.y),h=s*4.2;
    ctx.fillStyle='rgba(40,200,110,.42)';ctx.fillRect(ax,ay-h,bx-ax,h);ctx.strokeStyle='rgba(40,200,110,.7)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,ay);ctx.stroke();
    [ax,bx].forEach(x=>{ctx.fillStyle='#f2f2f2';ctx.beginPath();ctx.ellipse(x,ay,s*.95,s*.5,0,0,7);ctx.fill();ctx.fillStyle='#d9d9d9';ctx.beginPath();ctx.ellipse(x,ay+s*.15,s*.95,s*.4,0,0,Math.PI);ctx.fill();
      ctx.fillStyle='#e6c400';ctx.fillRect(x-s*.22,ay-h,s*.44,h);ctx.fillStyle='#fff36a';ctx.fillRect(x-s*.22,ay-h,s*.14,h)})}
  goalBack();
  if(S.cones)S.cones.forEach((q,i)=>{const [ax,ay]=P(q.x-q.w/2,q.y),[bx]=P(q.x+q.w/2,q.y),nx=i===S.gi;if(nx){ctx.fillStyle='rgba(255,216,74,.22)';ctx.fillRect(ax,ay-s*.6,bx-ax,s*1.2);ctx.strokeStyle='rgba(255,216,74,.9)';ctx.setLineDash([5,4]);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,ay);ctx.stroke();ctx.setLineDash([])}
    [ax,bx].forEach(x=>{const h=s*1.7,w=s*.7,c=i<S.gi?'#7a8a90':i%2?'#ffb21a':'#ff5a1a';ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(x+s*.3,ay,w*1.1,w*.45,0,0,7);ctx.fill();ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x-w,ay);ctx.lineTo(x,ay-h);ctx.lineTo(x+w,ay);ctx.closePath();ctx.fill();ctx.fillStyle='rgba(255,255,255,.85)';ctx.fillRect(x-w*.45,ay-h*.55,w*.9,h*.16)})});
  if(S.mode==='match'&&!S.pen&&S.type!=='corner'&&G.lvl!=='hard'&&(S.ph==='aim'||S.ph==='mate'||S.ph==='play')){const ln=offLine();if(ln>3&&ln<S.ball.y+2){const [,ly]=P(0,ln);ctx.strokeStyle='rgba(255,255,255,.28)';ctx.lineWidth=1.5;ctx.setLineDash([8,7]);ctx.beginPath();ctx.moveTo(0,ly);ctx.lineTo(W,ly);ctx.stroke();ctx.setLineDash([])}}
  const runArrow=(m,t,col)=>{const [a,b2]=P(m.x,m.y),[c,d]=P(t.x,t.y);ctx.strokeStyle=col;ctx.lineWidth=Math.max(2,s*.35);ctx.setLineDash([6,5]);ctx.beginPath();ctx.moveTo(a,b2);ctx.lineTo(c,d);ctx.stroke();ctx.setLineDash([]);const an=Math.atan2(d-b2,c-a);ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(c+Math.cos(an)*8,d+Math.sin(an)*8);ctx.lineTo(c+Math.cos(an+2.5)*9,d+Math.sin(an+2.5)*9);ctx.lineTo(c+Math.cos(an-2.5)*9,d+Math.sin(an-2.5)*9);ctx.fill()};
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
  if(!drawn)drawBall();if(S.mode==='match')dribBtn();goalFront();ctx.restore();bubbles();dangerMarks();goalPointer();if(S.rep){ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(0,0,W,22);ctx.fillRect(0,H-22,W,22);ctx.font='italic 800 15px "Barlow Condensed",sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle='#ffd84a';ctx.fillText('● REPLAY',10,11)}}
/* when the goal is out of shot, a marker at the top edge shows where it is and how far */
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
  if(S.celeb&&S.celeb.who&&!S.rep){const c=S.celeb.who;tx=c.x;ty=c.y-vh*.15}
  else if(S.camFix){tx=S.camFix.x;ty=S.camFix.y}
  else{const b=S.ball;tx=b.x*.75+55*.25;ty=S.ph==='aim'||S.ph==='drib'||S.ph==='strike'?b.y-vh*.26:b.y-vh*.12;if(b.y<30)ty=Math.min(ty,b.y*.5-vh*.08)}
  if((S.ph==='aim'||S.ph==='drib'||S.ph==='strike')&&!S.camFix&&VW>GR-GL+8){const by=S.ball.y;if(by<vh*.78)tx=clamp(tx,GR+3-VW/2,GL-3+VW/2)}
  tx=clamp(tx,VW/2-6,110-VW/2+6);ty=clamp(ty,(S.camFix?-62:-30)+vh/2,190-vh/2);
  if(snap){cam.x=tx;cam.y=ty}else{const f=1-Math.exp(-4*dt);cam.x+=(tx-cam.x)*f;cam.y+=(ty-cam.y)*f}}
function loop(){stopLoop();let last=performance.now();const step=now=>{const dt=Math.min(.04,(now-last)/1000);last=now;if(!S||!$('#cv')){raf=0;return}update(dt);draw();raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)}
const maxV=()=>(36+eff('power')*.5)*(.8+.2*G.energy/100);
function aim(){const d=S.drag,dx=(d.x0-d.x)/s,dy=(d.y0-d.y)/s,len=hyp(dx,dy);return{ux:len?dx/len:0,uy:len?dy/len:-1,p:clamp(len*s/(W*.3),0,1)}}
function flashTip(t,ms){setTip(t);S.keepTip=true;clearTimeout(S.tipT);S.tipT=setTimeout(()=>{if(S&&S.keepTip){S.keepTip=false;setTip('')}},ms||3000)}
function setTip(t){const e=$('#tip');if(e){e.textContent=t||'';e.style.display=t?'':'none'}}
function call(t,small){const st=$('#stage');if(!st)return;$$('.call',st).forEach(c=>c.remove());const d=document.createElement('div');d.className='call'+(small?' small':'');d.textContent=t;st.appendChild(d);setTimeout(()=>d.remove(),1400)}

/* input: drag in the direction you want to kick; flick straight after to chip (up) or bend (sideways) */
function bindInput(){const st=$('#stage');if(!st||st.dataset.b)return;st.dataset.b=1;
  const pos=e=>{const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
  const world=p=>({x:(p.x-W/2)/s+cam.x,y:(p.y-H/2)/s+cam.y});
  st.addEventListener('pointerdown',e=>{if(!S)return;if(S.repGo){S.rep=null;S.repStart=0;finishReplay();return}const p=pos(e);
    if(S.ph==='aim'&&S.mode==='match'&&!S.pen){const w=world(p),m=S.mates.find(m=>hyp(m.x-w.x,m.y-w.y)<3.2);
      if(m){if(canRuns()){S.cmdDrag={m,x:w.x,y:w.y};st.setPointerCapture(e.pointerId);return}if(!S.runHint){S.runHint=1;setTip('Wear boots or become captain to send team-mates on runs.');S.keepTip=true}}}
    if(S.ph==='aim'&&S.canKick!==false){S.drag={x0:p.x,y0:p.y,x:p.x,y:p.y};S.ghost=null;st.setPointerCapture(e.pointerId);if(!S.keepTip)setTip('');
      clearTimeout(S.holdT);if(canDrib()){if(S.dribArm){startDrib(world(p));return}S.holdT=setTimeout(()=>{if(S&&S.ph==='aim'&&S.drag&&hyp(S.drag.x-S.drag.x0,S.drag.y-S.drag.y0)<12)startDrib(world({x:S.drag.x,y:S.drag.y}))},230)}}});
  st.addEventListener('pointermove',e=>{if(!S)return;const p=pos(e);if(S.ph==='drib'&&S.drib){const w=world(p);S.drib.x=w.x;S.drib.y=w.y;return}if(S.drag&&hyp(p.x-S.drag.x0,p.y-S.drag.y0)>=12)clearTimeout(S.holdT);if(S.cmdDrag){const w=world(p);S.cmdDrag.x=w.x;S.cmdDrag.y=w.y;return}if(S.ph==='aim'&&S.drag){S.drag.x=p.x;S.drag.y=p.y}});
  const up=e=>{if(!S)return;clearTimeout(S.holdT);if(S.ph==='drib'){S.ph='settle';S.drib=null;S.sprint=false;S.defs.forEach(q=>q.wind=null);if(S.keepTip){S.keepTip=false;setTip('')}return}
    if(S.cmdDrag){const c=S.cmdDrag,m=c.m;S.cmdDrag=null;if(hyp(c.x-m.x,c.y-m.y)>2){m.cmd={x:clamp(c.x,4,106),y:clamp(c.y,3,170)};sfx('tap');setTip('Run set. Play the ball into his path.');S.keepTip=true}else m.cmd=null;return}
    if(S.ph==='aim'&&S.drag&&S.cones){S.drag=null;setTip('Hold your finger down to dribble through the gates.');S.keepTip=true;return}
    if(S.ph==='aim'&&S.drag){const a=aim();S.drag=null;if(a.p<.06){if(S.mode==='match')setTip('Pull back further to kick it.');return}
      if(a.p<.3&&!S.pen&&S.type!=='fk'&&S.type!=='corner'&&S.mode==='match')return kick(a.ux,a.uy,a.p,0,0);strikePick(a)}};
  st.addEventListener('pointerup',up);st.addEventListener('pointercancel',()=>{if(S){S.drag=null;clearTimeout(S.holdT);if(S.ph==='drib'){S.ph='settle';S.drib=null;S.defs.forEach(q=>q.wind=null)}}})}
const canDrib=()=>(S.mode==='match'||S.cones)&&!S.pen&&S.type!=='fk'&&S.type!=='corner';
function startDrib(w){S.drag=null;S.drib={x:w.x,y:w.y};S.ph='drib';S.last='me';S.kind='dribble';S.kickT=S.t;S.passTo=null;S.touchT=-9;S.dribArm=false;sfx('tap');
  if(!G.tips.drib||G.tips.drib<3){G.tips.drib=(G.tips.drib||0)+1;S.dribTold=1;setTip('Dribbling! Steer with your finger: he knocks the ball ahead and runs onto it. Let go to stop and look up.');S.keepTip=true;clearTimeout(S.tipT);S.tipT=setTimeout(()=>{if(S&&S.keepTip){S.keepTip=false;setTip('')}},3000)}}
/* the Dribble button: a clear way in, as well as holding a finger down */
function dribBtn(){const st=$('#stage');if(!st)return;let b=$('#dribb',st);const show=S&&canDrib()&&(S.ph==='aim'||S.ph==='drib'||S.ph==='settle')&&!S.cones;
  if(!b){b=document.createElement('button');b.id='dribb';b.className='dribb';b.innerHTML=`<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 30c5-2 7-8 12-9s8 4 13 1" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-dasharray="3 4"/><circle cx="31" cy="12" r="6" fill="#fff" stroke="#111" stroke-width="1.5"/><path d="M31 9l2.6 1.9-1 3h-3.2l-1-3z" fill="#111"/></svg><span>Dribble</span>`;
    b.addEventListener('pointerdown',e=>e.stopPropagation());b.addEventListener('click',e=>{e.stopPropagation();if(!S||S.ph!=='aim')return;S.dribArm=!S.dribArm;sfx('tap');if(S.dribArm)flashTip('Now put your finger on the pitch where you want to go, and keep it down to dribble.',3200)});st.appendChild(b)}
  b.hidden=!show;b.classList.toggle('on',!!(S&&(S.dribArm||S.ph==='drib')));b.querySelector('span').textContent=S&&S.ph==='drib'?(S.sprint?'Sprinting':'Dribbling'):S&&S.dribArm?'Touch pitch':'Dribble'}
/* after pulling back: the ball cam. A close-up of just the ball against the stadium: it may sit still, roll across, skid past fast or bounce.
   Tap the ball where you want to strike it before the clock runs out: underneath lifts it, the sides curl it, the top keeps it low. Miss it and you scuff the shot. */
let BC=null;
function strikePick(a){S.ph='strike';S.pend=a;S.cpt={x:0,y:0};const st=$('#stage');$$('.bcam',st).forEach(x=>x.remove());
  const lv=G.lvl,setP=S.pen||S.type==='fk'||S.type==='corner',near=Math.min(99,...S.defs.filter(d=>!d.wall).map(d=>hyp(d.x-S.ball.x,d.y-S.ball.y))),oneTwo=S.last==='me'&&S.recvMate;
  let mode='still';if(!setP){const r=Math.random(),still={easy:.6,normal:.38,hard:.22}[lv];
    if(oneTwo)mode=r<.55?'bounce':'roll';else if(S.type==='counter')mode=r<.4?'bounce':r<.7?'roll':'still';else if(near<4.5)mode=r<.45?'roll':r<.7&&lv!=='easy'?'fast':'still';else mode=r<still?'still':r<still+(1-still)*.4?'roll':r<still+(1-still)*.75?'bounce':lv==='easy'?'roll':'fast'}
  const time=({easy:3.8,normal:2.9,hard:2.3})[lv]*(mode==='still'?1.15:1);
  const d=document.createElement('div');d.className='bcam';d.innerHTML=`<canvas></canvas><div class="bc-t it">${mode==='still'?'Strike the ball':mode==='fast'?'Quick! Hit it!':mode==='bounce'?'Time it on the bounce':'Hit it as it rolls'}</div>
    <div class="bc-h it"><span>Under: lift</span><span>Side: curl</span><span>Top: low</span></div><div class="bc-tm"><i>${WATCHI}</i><b><em></em></b></div><button class="gb grey sm bc-r" id="skc">Re-aim</button>`;
  st.appendChild(d);const cv2=$('canvas',d),g=cv2.getContext('2d'),dp=Math.min(2,devicePixelRatio||1);let w=0,h=0;
  const size=()=>{w=d.clientWidth;h=d.clientHeight;cv2.width=Math.round(w*dp);cv2.height=Math.round(h*dp);g.setTransform(dp,0,0,dp,0,0);BC&&(BC.bg=bcBG(w,h))};
  BC={mode,t0:performance.now(),time,done:false,d,a,side:Math.random()<.5?-1:1,flash:[],x:0,y:0,r:0,rot:0};size();
  const loop2=now=>{if(!BC||BC.d!==d)return;if(!S||S.ph!=='strike'||!d.isConnected){BC=null;d.remove();return}const t=(now-BC.t0)/1000;drawBC(g,w,h,t);if(!BC.done){const left=1-t/BC.time;$('.bc-tm em',d).style.transform=`scaleX(${Math.max(0,left)})`;$('.bc-tm',d).classList.toggle('lo',left<.3);
      if(left<=0||BC.gone)return hitBC(null);}requestAnimationFrame(loop2)};requestAnimationFrame(loop2);
  d.addEventListener('pointerdown',e=>{e.stopPropagation();if(e.target.closest('button')||!BC||BC.done)return;const r=cv2.getBoundingClientRect();hitBC({x:e.clientX-r.left,y:e.clientY-r.top})});
  $('#skc',d).onclick=e=>{e.stopPropagation();BC=null;d.remove();S.ph='aim';sfx('tap')};
  if(S.keepTip)setTip('');sfx('tap')}
const WATCHI='<svg viewBox="0 0 40 44"><rect x="16" y="1" width="8" height="5" rx="1.5" fill="#cfd6da"/><circle cx="20" cy="25" r="16" fill="#f4f6f7" stroke="#6b757b" stroke-width="3"/><path d="M20 25 L20 14" stroke="#222" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="25" r="2.5" fill="#222"/></svg>';
/* where the ball is on the ball cam at time t */
function bcPos(t,w,h){const r=Math.min(w*.26,h*.2),gy=h*.9-r,B=BC;let x=w/2,y=gy,rot=0;
  if(B.mode==='still'){x=w/2;y=gy;rot=Math.sin(t*1.3)*.03}
  else if(B.mode==='roll'){const x0=B.side<0?-r:w+r,stop=w*(.5+B.side*-.12),k=.9,f=1-Math.exp(-k*t);x=x0+(stop-x0)*f*1.06;rot=(x-x0)/r}
  else if(B.mode==='fast'){const x0=B.side<0?-r:w+r,v=w*.62;x=x0-B.side*v*t;rot=(x-x0)/r;if((B.side<0&&x>w+r)||(B.side>0&&x<-r))B.gone=1}
  else{const T=t+.2,amp=h*.33*Math.exp(-.55*T),ph=Math.abs(Math.sin(T*3.3));x=w/2+B.side*-1*(w*.18)*(1-Math.exp(-.6*t))+B.side*w*.09;y=gy-amp*ph;rot=t*2}
  return{x,y,r,rot,gy}}
function bcBG(w,h){const c=document.createElement('canvas'),k=Math.min(2,devicePixelRatio||1);c.width=Math.round(w*k);c.height=Math.round(h*k);const g=c.getContext('2d');g.scale(k,k);
  let seed=7;const Rn=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const hz=h*.34,ad=h*.66,gr=h*.71;
  // dusk sky
  const sky=g.createLinearGradient(0,0,0,hz);sky.addColorStop(0,'#0c1532');sky.addColorStop(.6,'#2a3f6e');sky.addColorStop(1,'#d9875a');g.fillStyle=sky;g.fillRect(0,0,w,hz);
  for(let i=0;i<40;i++){g.fillStyle=`rgba(255,255,255,${.2+Rn()*.5})`;g.fillRect(Rn()*w,Rn()*hz*.5,1.2,1.2)}
  g.fillStyle='rgba(20,28,52,.55)';for(let i=0;i<5;i++){const cx=Rn()*w,cy=hz*(.25+Rn()*.5),cw=w*(.2+Rn()*.25);g.beginPath();g.ellipse(cx,cy,cw,h*.018,0,0,7);g.fill()}
  // roof and stand
  g.fillStyle='#2b3036';g.fillRect(0,hz-h*.03,w,h*.035);g.fillStyle='#4c545c';g.fillRect(0,hz-h*.03,w,h*.006);
  for(let x=0;x<w;x+=w/7){g.fillStyle='#1b1f24';g.fillRect(x,hz-h*.028,2,h*.03)}
  g.fillStyle='#1a1e23';g.fillRect(0,hz,w,ad-hz);
  const SH=[S.myKit,S.myKit,S.myKit,S.oppKit,'#f4f4f4','#d7263d','#1b4fbf','#f5c400','#1f9d55','#111','#ff7a00'],SK=['#f1c9a5','#e0ac83','#c68a5e','#8d5a3b','#5e3a26'];
  const rows=Math.round((ad-hz)/7);for(let rI=0;rI<rows;rI++){const y=hz+rI*((ad-hz)/rows),sz=5+rI*.12,dk=.45+.55*rI/rows;
    for(let x=-4;x<w+4;x+=sz*1.05){if(((x/w*9)%1)<.05)continue;const sh=SH[Math.floor(Rn()*SH.length)];g.fillStyle=sh;g.fillRect(x,y+sz*.45,sz*.9,sz*.6);g.fillStyle=SK[Math.floor(Rn()*SK.length)];g.beginPath();g.arc(x+sz*.45,y+sz*.32,sz*.27,0,7);g.fill()}
    g.fillStyle=`rgba(0,0,0,${(1-dk)*.55})`;g.fillRect(0,y,w,(ad-hz)/rows)}
  // floodlight pylons
  [w*.06,w*.94].forEach((x,i)=>{g.fillStyle='#596169';g.fillRect(x-2,hz*.12,4,hz*.9);const lx=x-w*.05,ly=hz*.05;g.fillStyle='#2d3238';g.fillRect(lx,ly,w*.1,hz*.12);
    for(let r=0;r<3;r++)for(let q=0;q<4;q++){g.fillStyle='#fffbe0';g.beginPath();g.arc(lx+w*.0125+q*w*.025,ly+hz*.025+r*hz*.035,Math.max(1.5,w*.007),0,7);g.fill()}
    const gl=g.createRadialGradient(x,ly+hz*.06,2,x,ly+hz*.06,w*.32);gl.addColorStop(0,'rgba(255,250,215,.55)');gl.addColorStop(1,'rgba(255,250,215,0)');g.fillStyle=gl;g.fillRect(0,0,w,ad)});
  // advertising boards
  const ads=[['EVERYGAME','#f3e23a','#d8261b'],['FIZZ ENERGY','#1d3fbf','#fff'],['WONDERKID','#0f3b1a','#ffd23f'],['STRIDER BOOTS','#e7e9ea','#1b1b1b'],['THE WIRE','#0b1420','#b8f03c']];
  const bw=w*.46;for(let x=-bw*.3,i=0;x<w;x+=bw,i++){const [t,b2,fc]=ads[i%5];g.fillStyle=b2;g.fillRect(x,ad,bw,gr-ad);g.fillStyle=fc;g.font=`italic 800 ${Math.round((gr-ad)*.62)}px "Barlow Condensed",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x+bw/2,(ad+gr)/2+1);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x+bw-2,ad,2,gr-ad)}
  g.fillStyle='rgba(255,255,255,.18)';g.fillRect(0,ad,w,2);
  // grass in perspective
  const gg=g.createLinearGradient(0,gr,0,h);gg.addColorStop(0,'#2f7d24');gg.addColorStop(1,'#4fae3a');g.fillStyle=gg;g.fillRect(0,gr,w,h-gr);
  for(let i=0;i<9;i++){const y0=gr+(h-gr)*Math.pow(i/9,1.6),y1=gr+(h-gr)*Math.pow((i+1)/9,1.6);if(i%2){g.fillStyle='rgba(255,255,255,.05)';g.fillRect(0,y0,w,y1-y0)}}
  g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=2;g.beginPath();g.moveTo(0,gr+(h-gr)*.12);g.lineTo(w,gr+(h-gr)*.12);g.stroke();
  for(let i=0;i<2600;i++){const y=gr+Rn()*(h-gr),sc=(y-gr)/(h-gr);g.fillStyle=Rn()<.5?'rgba(20,70,10,.35)':'rgba(190,250,140,.22)';g.fillRect(Rn()*w,y,.8+sc,2+sc*5)}
  const vg=g.createRadialGradient(w/2,h*.6,h*.2,w/2,h*.6,h*.85);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=vg;g.fillRect(0,0,w,h);
  return c}
function bigBall(g,x,y,r,rot){const st=G.ball||'classic',base=st==='hivis'?['#fff7b0','#ffe14a','#a88800']:st==='retro'?['#e0a066','#a0622d','#4b2a10']:['#ffffff','#e9edf0','#8d969b'],pc=st==='hivis'?'#1b2a6b':st==='retro'?'#4a2a10':'#1a1a1a';
  g.save();g.beginPath();g.arc(x,y,r,0,7);g.clip();const rg=g.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r*1.05);rg.addColorStop(0,base[0]);rg.addColorStop(.55,base[1]);rg.addColorStop(1,base[2]);g.fillStyle=rg;g.fillRect(x-r,y-r,r*2,r*2);
  if(st==='retro'){g.strokeStyle=pc;g.lineWidth=r*.07;const o=(rot*.3)%1;for(let k=-2;k<3;k++){g.beginPath();g.ellipse(x+(k+o)*r*.8,y,r*.3,r*1.1,0,0,7);g.stroke()}}
  else{const pent=(cx,cy,rr,q)=>{g.beginPath();for(let k=0;k<5;k++){const a=q+k*1.2566;g.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}g.closePath();g.fill()};g.fillStyle=pc;
    const ox=((rot*r*.55)%(r*2.2)+r*3.3)%(r*2.2)-r*1.1;for(const sx of [ox-r*2.2,ox,ox+r*2.2]){pent(x+sx,y-r*.05,r*.34,rot*.2);for(let k=0;k<5;k++){const q=rot*.2+k*1.2566+.63;pent(x+sx+Math.cos(q)*r*1.02,y-r*.05+Math.sin(q)*r*1.02,r*.3,q)}
      g.strokeStyle=pc;g.lineWidth=r*.035;for(let k=0;k<5;k++){const q=rot*.2+k*1.2566;g.beginPath();g.moveTo(x+sx+Math.cos(q)*r*.34,y-r*.05+Math.sin(q)*r*.34);g.lineTo(x+sx+Math.cos(q)*r*.72,y-r*.05+Math.sin(q)*r*.72);g.stroke()}}}
  const sh=g.createRadialGradient(x+r*.45,y+r*.5,r*.15,x,y,r*1.08);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(.7,'rgba(0,0,0,.08)');sh.addColorStop(1,'rgba(0,0,0,.42)');g.fillStyle=sh;g.fillRect(x-r,y-r,r*2,r*2);
  g.fillStyle='rgba(255,255,255,.8)';g.beginPath();g.ellipse(x-r*.38,y-r*.45,r*.2,r*.12,-.6,0,7);g.fill();g.restore();g.strokeStyle='rgba(0,0,0,.55)';g.lineWidth=Math.max(1,r*.025);g.beginPath();g.arc(x,y,r,0,7);g.stroke()}
function drawBC(g,w,h,t){const B=BC;if(!B.bg)return;g.drawImage(B.bg,0,0,w,h);
  // camera flashes in the crowd
  if(Math.random()<.12)B.flash.push({x:Math.random()*w,y:h*(.36+Math.random()*.28),t});B.flash=B.flash.filter(f=>t-f.t<.18);B.flash.forEach(f=>{const a=1-(t-f.t)/.18,gl=g.createRadialGradient(f.x,f.y,0,f.x,f.y,10);gl.addColorStop(0,`rgba(255,255,255,${a})`);gl.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gl;g.fillRect(f.x-10,f.y-10,20,20)});
  let q=B.done&&B.hitAt!=null?B.hitPos:bcPos(t,w,h);if(!B.done){B.x=q.x;B.y=q.y;B.r=q.r}
  if(B.done&&B.hitAt!=null){const e=Math.min(1,(t-B.hitAt)/.38),f=e*e;q={x:B.hitPos.x+(B.fly.x)*f,y:B.hitPos.y+(B.fly.y)*f,r:B.hitPos.r*(1-f*.82),rot:B.hitPos.rot+e*9,gy:B.hitPos.gy};
    g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=q.r*1.2;g.lineCap='round';g.beginPath();g.moveTo(B.hitPos.x+B.fly.x*f*.4,B.hitPos.y+B.fly.y*f*.4);g.lineTo(q.x,q.y);g.stroke()}
  // shadow on the grass, tighter as the ball comes down
  const hgt=Math.max(0,q.gy-q.y),sa=clamp(.45-hgt/(h*.9),.12,.45);g.fillStyle=`rgba(0,0,0,${sa})`;g.beginPath();g.ellipse(q.x+q.r*.15,q.gy+q.r*.92,q.r*(1-hgt/(h*1.4))*.95,q.r*.2,0,0,7);g.fill();
  bigBall(g,q.x,q.y,q.r,q.rot);
  if(B.mark){const m=B.mark,a=clamp(1-(t-m.t)/.5,0,1);g.strokeStyle=`rgba(226,53,59,${a})`;g.lineWidth=3;g.beginPath();g.arc(m.x,m.y,10+(1-a)*14,0,7);g.stroke();g.fillStyle=`rgba(255,255,255,${a})`;g.beginPath();g.arc(m.x,m.y,4,0,7);g.fill()}}
function hitBC(tp){const B=BC;if(!B||B.done||!S)return;const t=(performance.now()-B.t0)/1000;let q=null,cpt={x:0,y:0},msg='';
  if(tp){const dx=(tp.x-B.x)/B.r,dy=(tp.y-B.y)/B.r,dl=hyp(dx,dy);if(dl>1.55){B.mark={x:tp.x,y:tp.y,t};sfx('miss');return}
    if(dl<=1){cpt={x:dx,y:dy};const l=hyp(dx,dy);if(l>.9){cpt.x*=.9/l;cpt.y*=.9/l}}else{cpt={x:dx/dl*.9,y:dy/dl*.9};q={err:rnd(-.16,.16),pw:.62};msg='Scuffed it!'}
    B.mark={x:tp.x,y:tp.y,t}}
  else{q={err:rnd(-.22,.22),pw:.5};msg=B.gone?'Missed it!':'Rushed it!'}
  B.done=true;B.hitAt=t;B.hitPos=bcPos(t,B.d.clientWidth,B.d.clientHeight);B.fly={x:-cpt.x*B.r*2.2,y:-B.r*(1.6+Math.max(0,cpt.y)*1.4)};S.cpt=cpt;sfx('kick');
  const a=B.a,d=B.d;setTimeout(()=>{if(BC===B)BC=null;d.classList.add('out');setTimeout(()=>d.remove(),180);if(!S||S.ph!=='strike')return;if(msg)call(msg,1);kick(a.ux,a.uy,a.p,cpt.x,cpt.y,q)},400)}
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
/* the kick: a short wind-up so you see the leg swing through the ball, then the ball goes */
function kick(ux,uy,p,cx=0,cy=0,q){if(S.me){S.me.kickAt=S.t;S.me.kickAmp=.55+p*.5;S.me.face=Math.atan2(uy,ux)}S.ph='windup';S.wu={a:[ux,uy,p,cx,cy,q],t:S.t+.13};S.ghost=null;S.hintMate=null;if(S.keepTip){S.keepTip=false;setTip('')}}
function launchKick(w){const [ux,uy,p0,cx=0,cy=0,q]=w.a;let p=p0;const b=S.ball,tech=eff('tech'),err=(1-tech/100)*.075*(.35+p)*rnd(-1,1)+(q&&q.err||0);if(q&&q.pw)p*=q.pw;const _=0,c=Math.cos(err),sn=Math.sin(err),vx0=ux*c-uy*sn,vy0=ux*sn+uy*c,L0=launch(vx0,vy0,p,cx,cy);
  b.vx=L0.vx;b.vy=L0.vy;b.vz=L0.vz;S.curl=L0.curl;S.ct=0;const vx=vx0,vy=vy0;S.kickT=S.t;S.last='me';S.ph='play';S.ghost=null;S.hintMate=null;S.mateShot=false;S.fromMyPass=false;S.over=0;
  S.air=null;S.airT=0;S.shotHow=null;S.duel=null;S.duelD=null;S.recvMate=false;S.shooter=null;S.shotFrom={x:b.x,y:b.y};S.myShotHow=cy>.35?'chip':Math.abs(cx)>.45?'curl':p>.85?'power':'placed';S.cornerKick=S.type==='corner'&&!S.kicked;S.kicked=1;S.offSet=S.mates.filter(m=>offside(m,b.y));S.myAssist=false;
  S.mates.forEach(m=>{if(m.cmd){m.rn={...m.cmd};m.cmd=null}});
  S.passTo=null;let best=.3;const an=Math.atan2(vy,vx);for(const m of S.mates){const tx=m.rn?m.x+(m.rn.x-m.x)*.5:m.x,ty=m.rn?m.y+(m.rn.y-m.y)*.5:m.y,d=angD(an,Math.atan2(ty-b.y,tx-b.x));if(Math.abs(d)<best&&hyp(m.x-b.x,m.y-b.y)>4){best=Math.abs(d);S.passTo=m}}
  const gx=vy<-.2?b.x+vx/(-vy)*b.y:-99;S.kind=S.type==='corner'?'pass':S.passTo?'pass':(b.y<44&&gx>38&&gx<72&&p>.3?'shot':'dribble');
  if(S.mode==='match'){M.touches++;if(S.kind==='shot')M.shots++}
  if(S.pen)penDive();
  sfx('kick');G.energy=Math.max(0,G.energy-.4*(1.2-G.sk.stam/200));if(S.keepTip){S.keepTip=false;setTip('')}}
function offLine(){const ys=[...S.defs.filter(d=>!d.wall).map(d=>d.y),...(S.kpr?[S.kpr.y]:[])].sort((a,c)=>a-c);return ys.length>1?ys[1]:ys.length?ys[0]:0}
function offside(o,by){if(!o||S.type==='corner'&&S.cornerKick)return false;const ln=offLine();return o.y<ln-.6&&o.y<by-.3&&o.y<86}
const canRuns=()=>!!(G.boots&&G.boots.left>0||G.captain);
function kickFrom(o,tx,ty,v,lift){S.over=0;S.shooter=o;S.shotFrom={x:S.ball.x,y:S.ball.y};if(o&&lift<6&&!(o.headAt!=null&&S.t-o.headAt<.4)){o.kickAt=S.t-.13;o.kickAmp=clamp(v/50,.45,1.05);o.face=Math.atan2(ty-o.y,tx-o.x)}const b=S.ball,dx=tx-b.x,dy=ty-b.y,d=hyp(dx,dy)||1;b.vx=dx/d*v;b.vy=dy/d*v;b.vz=lift||0;S.kickT=S.t;S.ph='play';S.curl=0;sfx('kick')}

function pred(){const b=S.ball;let x=b.x,y=b.y,vx=b.vx,vy=b.vy;if(b.z>0||b.vz>0){const tl=(b.vz+Math.sqrt(b.vz*b.vz+2*GRAV*b.z))/GRAV;x+=vx*tl*.9;y+=vy*tl*.9;vx*=.6;vy*=.6}const v=hyp(vx,vy),r=v>25?(v-25)/.6+25/1.1:v/1.1;return{x:x+(v?vx/v*r:0),y:y+(v?vy/v*r:0)}}
function stepTo(o,tx,ty,sp,dt){const dx=tx-o.x,dy=ty-o.y,d=hyp(dx,dy);if(d<.05||sp<=0){o.mv=0;return}const m=Math.min(d,sp*dt);o.x+=dx/d*m;o.y+=dy/d*m;o.run=(o.run||0)+m*1.5;o.mv=1;o.face=Math.atan2(dy,dx)}
function intercept(o,sp){/* where can o meet the ball soonest */const b=S.ball;let bx=b.x,by=b.y,vx=b.vx,vy=b.vy;for(let t=0;t<2.5;t+=.08){if(hyp(bx-o.x,by-o.y)<=sp*t+1)return{x:bx,y:by,t};const f=Math.exp(-(hyp(vx,vy)>25?.6:1.1)*.08);bx+=vx*.08;by+=vy*.08;vx*=f;vy*=f}return pred()}

/* where can a team-mate meet a ball in the air (or a low ball in the box) soonest: runs the real flight forward */
function airSpot(m,sp){const b={...S.ball},st={curl:S.curl,ct:S.ct};let best=null,bs=99;for(let i=1;i<80;i++){ballStep(b,st,1/30);const t=i/30;if(b.y<0||b.x<0||b.x>110)break;
    const zone=b.y<26&&Math.abs(b.x-55)<26,head=b.z>=.9&&b.z<=3.1,low=b.z<.9&&b.y<19&&hyp(b.vx,b.vy)>6;
    if(zone&&(head||low)&&hyp(b.x-m.x,b.y-m.y)<=sp*t+1.4){const sc=t+(Math.abs(b.x-55)>8?.45:0)+(b.y<3?.4:0);if(sc<bs){bs=sc;best={x:b.x,y:b.y,t,head}}}if(hyp(b.vx,b.vy)<2&&b.z===0)break}return best}
/* where a team-mate should put a shot or header: the corner the keeper is furthest from, seen from where the ball is */
function mateAim(){const b=S.ball,k=S.kpr;if(!k)return 55;const cands=[GL+.8,GL+2.2,55,GR-2.2,GR-.8].map(x=>{const dx=x-b.x,dy=-b.y,L2=dx*dx+dy*dy||1,t=clamp(((k.x-b.x)*dx+(k.y-b.y)*dy)/L2,0,1);return{x,d:hyp(b.x+dx*t-k.x,b.y+dy*t-k.y)}}).sort((a,c)=>c.d-a.d);return(Math.random()<.75?cands[0]:cands[1]).x}
const RECK=['x','y','fs','run','mv','face','dive','diveS','dx','wind','windT','down'];
function recFrame(){if(S.mode!=='match'||S.rep)return;const all=[S.me,S.kpr,...S.mates,...S.defs].filter(Boolean);S.rec=S.rec||[];
  S.rec.push({t:S.t,b:{...S.ball},inNet:S.inNet,net:S.net&&{...S.net},o:all.map(o=>[o,RECK.map(k=>o[k])])});if(S.rec.length>420)S.rec.shift()}
function applyFrame(f){Object.assign(S.ball,f.b);S.inNet=f.inNet;S.net=f.net;f.o.forEach(([o,v])=>RECK.forEach((k,i)=>o[k]=v[i]))}
function startReplay(){const R0=S.rec||[],t1=S.goalT+.7,t0=Math.max(R0.length?R0[0].t:0,S.goalT-2.4);S.rep={t0,t1,clock:0,fr:R0.filter(f=>f.t>=t0&&f.t<=t1)};if(S.rep.fr.length<10){S.rep=null;return finishReplay()}com('Replay · tap to skip')}
function finishReplay(){const go=S&&S.repGo;if(!go)return;S.repGo=null;S.rep=null;setTimeout(go,250)}
function update(dt){
  if(S.rep){const R1=S.rep;R1.clock+=dt;const rt=R1.t0+R1.clock*.5;let f=R1.fr[0];for(const q of R1.fr){if(q.t<=rt)f=q;else break}applyFrame(f);S.t=f.t;camTo(dt*1.4);if(rt>=R1.t1)finishReplay();return}
  if(S.repGo&&S.repStart&&S.t>=S.repStart&&!S.rep){S.repStart=0;startReplay();return}
  S.t+=dt;recFrame();const b=S.ball;
  if(S.inNet){b.x=clamp(b.x+b.vx*dt,GL+.5,GR-.5);b.y+=b.vy*dt;b.z+=b.vz*dt;b.vz-=GRAV*dt;b.vx*=Math.exp(-.6*dt);b.spin=(b.spin||0)+hyp(b.vx,b.vy)*dt*.35;
    if(b.y<-GD+.45&&b.vy<0){if(!S.net){S.net={x:b.x,v:Math.max(.4,b.z),t:S.t,f:'back',a:clamp(-b.vy*.05,.5,1.7)};sfx('tap')}b.y=-GD+.45;b.vy=-b.vy*.12;b.vx*=.4}
    const top=BAR+(GHB-BAR)*clamp(-b.y/GD,0,1)-.35;if(b.z>top){b.z=top;if(b.vz>0){if(!S.net)S.net={x:b.x,v:-b.y,t:S.t,f:'roof',a:.9};b.vz=-b.vz*.25}}
    if(b.z<=0){b.z=0;b.vz=b.vz<-3?-b.vz*.35:0;b.vx*=.85;b.vy*=.85}b.y=Math.min(b.y,-.3)}
  if(S.ph==='settle'){settleTick(dt);if(S.ph==='settle'&&!S.cones)ai(dt,0);camTo(dt);return}
  if(S.ph==='windup'){if(S.t>=S.wu.t){const w=S.wu;S.wu=null;launchKick(w)}camTo(dt);return}
  if(S.ph==='drib'){dribTick(dt);if(S.cones){if(S.ph==='drib')coneTick()}else if(S.ph==='drib')ai(dt,0);camTo(dt);return}
  if(S.ph==='mate'){mateTick(dt);if(S.ph==='mate'||S.ph==='play')ai(dt,0);camTo(dt);return}
  if(S.ph==='done'&&S.celeb)celebTick(dt);
  if(S.ph!=='play'){camTo(dt);return}
  const py=b.y;ballStep(b,S,dt);const spd=hyp(b.vx,b.vy);
  if(S.mode==='match')ai(dt,spd);else if(S.me)stepTo(S.me,S.me.x,S.me.y,0,dt);
  if(S.mode==='match')resolve(spd,py);else drillResolve(spd,py);
  camTo(dt)}

function ai(dt,spd){const b=S.ball,Lv=L(),ef=.75+.25*G.energy/100,meSp=(8+eff('pace')*.035)*ef,since=S.t-S.kickT,db=3-G.div,mSp=9.5+db*.6,line=offLine(),H0=S.ph==='mate'?S.holder:null;
  // you
  if(S.me){if(H0){const ty=Math.max(line+.8,6,Math.min(S.me.y,H0.y-5));stepTo(S.me,clamp(S.me.x+(55-S.me.x)*.25,6,104),ty,meSp*.8,dt)}
    else if(S.passTo)stepTo(S.me,clamp(S.me.x+(55-S.me.x)*.35,6,104),Math.max(6,line+.8,S.me.y-14),meSp*.85,dt);
    else{const t=intercept(S.me,meSp);stepTo(S.me,t.x,t.y,meSp,dt)}}
  // the team reacts to where the ball actually goes: the quickest team-mate attacks it
  if(S.ph==='play'&&S.kind!=='shot'&&!(S.last==='mate'&&S.mateShot)&&(!S.reT||S.t>S.reT)){S.reT=S.t+.2;const myT=S.last==='me'&&S.kind==='dribble'?(intercept(S.me,meSp).t??9)-.25:(S.last==='mate'?(intercept(S.me,meSp).t??9):9);
    let bm=null,bt=9;S.mates.forEach(m=>{const t=intercept(m,mSp).t??9;if(t<bt){bt=t;bm=m}});if(bm&&bt<myT-.05&&bt<2.4)S.passTo=bm;else if(S.last==='mate'&&myT<bt)S.passTo=null}
  // crosses and corners: the best-placed team-mate attacks the flight of the ball
  if(S.ph==='play'&&S.last==='me'&&S.kind==='pass'&&(b.z>.4||b.vz>2)&&(!S.airT||S.t>S.airT)){S.airT=S.t+.15;let best=null;
    for(const m of S.mates){if(S.offSet&&S.offSet.includes(m))continue;const q=airSpot(m,mSp*1.05);if(q&&(!best||q.t<best.q.t))best={m,q}}
    if(best){S.air=best.m;S.air.go=best.q;S.passTo=null}}
  // team-mates: hold their lanes, stay onside, sometimes run in behind
  S.mates.forEach(m=>{if(m===H0)return;
    if(m===S.air&&S.ph==='play'&&m.go){stepTo(m,m.go.x,m.go.y,mSp*1.05,dt);return}
    if(m===S.passTo&&S.ph==='play'){const t=intercept(m,mSp);stepTo(m,t.x,t.y,mSp,dt);return}
    if(m.rn){stepTo(m,m.rn.x,m.rn.y,mSp*1.08,dt);if(hyp(m.x-m.rn.x,m.y-m.rn.y)<1)m.rn=null;return}
    if(!S.pen&&S.type!=='fk'&&Math.random()<dt*(H0?.35:.18)&&m.y<b.y+6&&line>8){m.rn={x:clamp(m.lane+rnd(-7,7),8,102),y:Math.max(4,line-rnd(6,12))};if(!S.runTold&&S.mode==='match'){S.runTold=1;com('A team-mate makes a run in behind!')}}
    stepTo(m,clamp(m.lane,8,102),Math.max(9,line+.8,b.y-12+m.off),mSp*.8,dt)});
  // defenders: how hard they press changes from chance to chance; quicker in higher leagues
  if(S.react>S.t)return keeper(dt,spd,since);
  const free=S.defs.filter(d=>!d.wall),byD=[...free].sort((a,c)=>hyp(a.x-b.x,a.y-b.y)-hyp(c.x-b.x,c.y-b.y)),dSp=Lv.def*(1+db*.08)*(S.pressM==='high'?1.12:1),nP=S.pressM==='low'?1:2;
  const dr=S.ph==='drib'&&S.drib&&S.me;let lx=0,ly=0;if(dr){const ex=S.drib.x-S.me.x,ey=S.drib.y-S.me.y,el=hyp(ex,ey)||1;lx=ex/el;ly=ey/el}
  byD.forEach((d,i)=>{const dist=hyp(d.x-b.x,d.y-b.y);if(dr&&d.wind!=null){d.mv=0;return}const slow=d.cool>S.t&&d.down&&S.t-d.down<1.1?.35:1;if(dr&&(i<2||dist<9)){const lead=Math.min(3,dist*.25);stepTo(d,b.x+lx*lead,b.y+ly*lead,dSp*(i?.62:.7)*slow,dt)}
    else if(i<nP&&(S.pressM!=='low'||dist<10)){const t=intercept(d,dSp);stepTo(d,t.x,t.y,dSp*(i?.85:1),dt)}
    else{const tg=[S.me,...S.mates].filter(Boolean).sort((a,c)=>hyp(a.x-d.x,a.y-d.y)-hyp(c.x-d.x,c.y-d.y))[0];if(tg)stepTo(d,tg.x+(55-tg.x)*.3,Math.max(2,tg.y-tg.y*.22),dSp*.75,dt)}});
  keeper(dt,spd,since)}
/* the keeper: shuffles across his line at a believable speed, reads the shot after a short delay, then commits to a dive that covers a set distance */
function keeper(dt,spd,since){const b=S.ball,Lv=L(),k=S.kpr;if(!k)return;
  const DMAX=Lv.reach*.9+.3,ks=Lv.kpr*.55;
  if(k.dive!=null&&S.t-k.dive<1.15){const e=S.t-k.dive;if(e<.42){const f=1-Math.pow(1-e/.42,2.2);k.x=k.dx0+(k.dx-k.dx0)*f;k.y=Math.max(k.y,1.6)+dt*.6}k.mv=0;return}
  if(k.dive!=null&&S.t-k.dive>=1.15){k.dive=null}
  let tx=55+(b.x-55)*.3,ty=1.6;
  const shot=b.vy<-8&&b.y<42&&b.y>-.5;
  if(shot&&since>(S.pen?.05:Lv.react)&&S.shotRead!==S.kickT){
    // where will it cross the line, and when?
    const t=b.y/Math.max(1,-b.vy),px=b.x+b.vx*t,dist=px-k.x;
    if(S.pen&&S.dive!=null){S.shotRead=S.kickT;k.dive=S.t;k.dx0=k.x;k.dx=clamp(S.dive,k.x-DMAX,k.x+DMAX);k.diveS=k.dx>k.x?1:-1;return}
    if(px>GL-3&&px<GR+3){if(Math.abs(dist)<1.1){tx=px}else if(t<.5||Math.abs(dist)>ks*t){S.shotRead=S.kickT;k.dive=S.t;k.dx0=k.x;k.diveS=dist>0?1:-1;k.dx=k.x+clamp(dist,-DMAX,DMAX);sfx('swish');return}else tx=px}}
  if(S.pen&&!shot){tx=55}
  else if(spd<16&&b.y<11&&b.z<1&&Math.abs(b.x-55)<16&&!shot){tx=b.x;ty=Math.max(1,b.y)}
  else if(!S.pen&&S.type!=='fk'&&S.type!=='corner'&&b.y<24&&b.z<1&&spd<30&&Math.abs(b.x-55)<20&&S.me&&hyp(S.me.x-b.x,S.me.y-b.y)<4){tx=55+(b.x-55)*.6;ty=clamp(b.y*.33,1.6,7.5)}
  stepTo(k,clamp(tx,GL-2.5,GR+2.5),ty,shot?ks*1.6:ks,dt)}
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
  const k=S.kpr;if(k&&b.y<20&&since>.05){const diving=b.y<5,kz=Lv.kz*(diving&&Math.abs(b.x-k.x)>1.5?.8:1)*(k.y>3?1.08:1);
    if(b.z<kz){const reach=diving?Lv.reach*(spd>58?.8:1)*(S.pen?.8:1):1.7,d=hyp(b.x-k.x,(b.y-k.y)*1.3);if(d<reach){k.x=b.x;return end(spd>34?'parry':'catch')}}
    else if(b.y<3&&Math.abs(b.x-k.x)<2&&!S.overK){S.overK=1;call('Over the keeper!',1)}}
  // team-mates attack crosses in the air
  for(const m of S.mates){const mine=m===S.air,rr=mine?2.3:1.7;if(since>.22&&!S.mateShot&&b.z>=.9&&b.z<3.6&&hyp(b.x-m.x,b.y-m.y)<rr&&m.y<26){if(S.offSet&&S.offSet.includes(m))return end('offside');
      // a defender who is nearer the ball wins the header
      const dn=S.defs.find(d=>!d.wall&&hyp(b.x-d.x,b.y-d.y)<hyp(b.x-m.x,b.y-m.y)-.25&&hyp(b.x-d.x,b.y-d.y)<1.6);if(dn){if(S.duel==null)S.duel=Math.random()<{easy:.3,normal:.46,hard:.58}[G.lvl]-clamp((G.rel.team-50)/400,-.08,.08);if(S.duel)return end(S.last==='me'?'cleared':'lost')}
      S.fromMyPass=S.last==='me';const tx=mateAim(),q=clamp((M.me.str-M.opp.str)/40+(G.rel.team-50)/200,-.5,.6);
      m.headAt=S.t-.18;S.last='mate';S.mateShot=true;S.kind='shot';S.shotHow=b.z>1.8?'header':'volley';const z=b.z;kickFrom(m,tx+rnd(-1.7,1.7)*(1-q),0,b.z>1.8?rnd(31,40):rnd(40,50),b.z>1.8?rnd(-6,1.5):rnd(0,2));b.z=Math.min(z,2.6);if(b.z>1.8)m.kickAt=null;if(S.fromMyPass){M.passes++;M.rating+=.15}S.air=null;call(S.shotHow==='header'?'Header!':'Volley!',1);return}}
  for(const d of S.defs){if(!d.wall&&since>.25&&b.z>=1.3&&b.z<3.4&&hyp(b.x-d.x,b.y-d.y)<1.2&&!(S.air&&hyp(b.x-S.air.x,b.y-S.air.y)<hyp(b.x-d.x,b.y-d.y)+1.5)){if(S.duelD==null)S.duelD=Math.random()<(S.air?.5:.85);if(S.duelD)return end(S.last==='me'?'cleared':'lost')}}
  // defenders
  for(const d of S.defs){if(d.cool>S.t)continue;const dd=hyp(b.x-d.x,b.y-d.y);
    if(d.wall){if(dd<1.6&&b.z<2.8&&since>.05)return end('blocked');continue}
    if(S.last==='mate'&&!S.mateShot&&(since<.45||dd>1.05))continue;
    if(low&&dd<(spd>34?1.1:1.55)&&since>.1){if(spd>44&&Math.random()<.5){d.cool=S.t+.5;b.vx*=rnd(-.4,.4);b.vy=Math.abs(b.vy)*.3;b.vz=3;sfx('tap');continue}
      if(S.last==='me'&&S.me&&spd<26&&hyp(S.me.x-b.x,S.me.y-b.y)<2.8&&Math.random()<.3+eff('tech')/220-(Lv.def-8)/30){d.cool=S.t+.9;d.x+=(d.x-S.me.x)*.5;d.y+=1.5;call('Skill!',1);sfx('good');continue}
      return end(S.last==='me'?(S.kind==='pass'?'intercept':'tackle'):'lost')}}
  // you
  if(S.me&&since>.3&&b.z<1.5&&spd<36+eff('tech')*.15&&hyp(b.x-S.me.x,b.y-S.me.y)<2.2){
    if(S.offSet&&S.offSet.includes(S.me))return end('offside');
    S.recvMate=S.last==='mate'&&!S.mateShot;if(S.recvMate){M.onetwo++;M.rating+=.08}
    S.ph='aim';S.offSet=null;b.vx=b.vy=b.vz=0;b.z=0;const bub=S.pressM==='high'?3:4.5;S.defs.forEach(d=>{if(d.wall)return;const dx=d.x-S.me.x,dy=d.y-S.me.y,dd=hyp(dx,dy)||1;if(dd<bub){d.x=S.me.x+dx/dd*bub;d.y=S.me.y+dy/dd*bub}});const dir=Math.atan2(-S.me.y,55-S.me.x);b.x=S.me.x+Math.cos(dir)*1.1-Math.sin(dir)*.7;b.y=S.me.y+Math.sin(dir)*1.1+Math.cos(dir)*.7;S.me.run=0;S.passTo=null;S.last='me';sfx('tap');
    if(S.moves++>=6)setTip('');return}
  // team-mates
  for(const m of S.mates){if(since>.12&&b.z<1.7&&spd<52&&hyp(b.x-m.x,b.y-m.y)<1.9){if(S.offSet&&S.offSet.includes(m))return end('offside');S.myAssist=S.last==='me';if(S.myAssist){M.passes++;M.rating+=.12}
      // in the box with the ball moving: hit it first time
      if(!S.mateShot&&m.y<20&&Math.abs(m.x-55)<20&&spd>7&&Math.random()<.72){const tx=mateAim(),q=clamp((M.me.str-M.opp.str)/40+(G.rel.team-50)/200,-.5,.6);
        S.fromMyPass=S.myAssist;S.last='mate';S.mateShot=true;S.kind='shot';S.shotHow='first';S.air=null;kickFrom(m,tx+rnd(-1.8,1.8)*(1-q),0,rnd(40,52),b.z>.4?rnd(1,3):rnd(0,1.5));call('First time!',1);return}
      S.ph='mate';S.holder=m;m.rn=null;S.offSet=null;b.vx=b.vy=b.vz=0;b.z=0;b.x=m.x;b.y=m.y-1.2;S.wait=rnd(.35,.7);S.dribT=0;S.passTo=null;sfx('tap');return}}
  if(since>9)return end('lost')}
function dribTick(dt){const m=S.me,b=S.ball,d=S.drib;if(!m||!d)return;const ef=.75+.25*G.energy/100,base=(5.4+eff('pace')*.028)*ef,Lv=L();
  const tx=clamp(d.x,2,108),ty=clamp(d.y,1,175),dx=tx-m.x,dy=ty-m.y,dd=hyp(dx,dy);
  const sprint=dd>11&&G.energy>8;if(sprint&&!S.sprint&&!G.tips.sprint){G.tips.sprint=1;flashTip('Sprinting! Pushing your finger far ahead knocks the ball further: quicker, but easier to tackle.',3600)}S.sprint=sprint;
  // the ball rolls on its own between touches
  b.x+=b.vx*dt;b.y+=b.vy*dt;const fr=Math.exp(-2.8*dt);b.vx*=fr;b.vy*=fr;b.spin=(b.spin||0)+hyp(b.vx,b.vy)*dt*.35;
  if(dd>.8){const sp=base*(sprint?1.35:1),ux=dx/dd,uy=dy/dd,ang=Math.atan2(uy,ux);
    if(S.dAng!=null)S.turnAcc=(S.turnAcc||0)*Math.exp(-dt*7)+Math.abs(angD(ang,S.dAng));S.dAng=ang;
    // run to just behind the ball on the line you are steering, then knock it on again
    const bx=b.x-ux*.8,by=b.y-uy*.8;stepTo(m,bx,by,sp,dt);m.face=ang;
    const fx=m.x+ux*.55,fy=m.y+uy*.55;if(hyp(b.x-fx,b.y-fy)<1&&S.t-(S.touchT||-9)>.2){const v=sp*(sprint?2.1:1.45);b.x=m.x+ux*.75;b.y=m.y+uy*.75;b.vx=ux*v;b.vy=uy*v;S.touchT=S.t;m.kickAt=S.t-.12;m.kickAmp=sprint?.75:.45}
    G.energy=Math.max(0,G.energy-dt*(sprint?1.5:.5)*(1.2-G.sk.stam/200))}
  else{S.sprint=false;S.turnAcc=(S.turnAcc||0)*Math.exp(-dt*7);if(hyp(b.x-m.x,b.y-m.y)>1.2)stepTo(m,b.x,b.y,base*.8,dt);else{m.mv=0;b.vx*=Math.exp(-9*dt);b.vy*=Math.exp(-9*dt)}}
  b.z=0;b.vz=0;S.kickT=S.t;
  // a sudden change of direction is a skill move: it beats any tackle that lands in the next moment
  if((S.turnAcc||0)>1.2&&(!S.skillT||S.t-S.skillT>.6)){S.skillT=S.t;S.turnAcc=0;G.energy=Math.max(0,G.energy-.5)}
  for(const q of S.defs){if(q.wall)continue;const dq=hyp(q.x-b.x,q.y-b.y);
    if(q.wind==null){if(!(q.cool>S.t)&&dq<3){q.wind=S.t;q.lunge=0;q.wa=S.dAng??0;q.windT=Lv.wind*(1-(3-G.div)*.05)*(sprint?.85:1);
        if(!G.tips.wind){G.tips.wind=1;flashTip('A red ! means a tackle is coming. Cut away sharply, or let go and pass.',3600)}}continue}
    const e=S.t-q.wind;if(e<q.windT)continue;
    // the defender commits to where you were heading when he set himself
    if(!q.lunge){q.lunge=1;const turned=dd<=.8?false:Math.abs(angD(S.dAng??q.wa,q.wa))>.6||(S.skillT&&S.skillT>q.wind);const beat=turned&&Math.random()<clamp(.42+eff('tech')/150,.42,.95);const loose=hyp(b.x-S.me.x,b.y-S.me.y)>1.7;q.hit=!beat&&hyp(q.x-b.x,q.y-b.y)<5&&Math.random()<(loose?.85:.5)+(Lv.def-10.5)/25;q.dodged=beat;if(turned&&!beat)q.tx=b.x;
      q.tx=q.hit?b.x:b.x+Math.cos(q.wa)*2.4;q.ty=q.hit?b.y:b.y+Math.sin(q.wa)*2.4}
    if(e<q.windT+.18){if(q.hit){q.tx=b.x;q.ty=b.y}stepTo(q,q.tx,q.ty,22,dt);continue}
    q.wind=null;q.lunge=0;
    if(q.hit){if(Math.random()<.1+eff('tech')/500){q.cool=S.t+1;call('Shielded!',1);sfx('tap');continue}S.last='me';S.kind='dribble';return end('tackle')}
    q.cool=S.t+1.3;q.down=S.t;if(q.dodged){call(pick(['Step-over!','Cut back!','Drag-back!','Shimmy!','Nutmeg!']),1);sfx('good');M.rating+=.08;M.skills=(M.skills||0)+1}}
  S.pbx=b.x;S.pby=b.y;
  const k=S.kpr;if(k&&!(k.cool>S.t)&&hyp(k.x-b.x,k.y-b.y)<1.5){k.cool=S.t+1;k.dive=S.t;k.diveS=b.x>k.x?1:-1;k.dx0=k.x;k.dx=b.x;if(Math.random()<(S.skillT&&S.t-S.skillT<.5?.35:.7)-eff('tech')/400){S.last='me';return end('catch')}call('Round the keeper!',1)}
  if(b.y<0){return end(b.x>GL+.35&&b.x<GR-.35?'goal':'out')}if(b.x<0||b.x>110)return end('out')}
/* after letting go of a dribble: catch up with the ball and stop it, then you can look up and pick a pass or shot */
function settleTick(dt){const m=S.me,b=S.ball;b.x+=b.vx*dt;b.y+=b.vy*dt;const fr=Math.exp(-4*dt);b.vx*=fr;b.vy*=fr;
  const ef=.75+.25*G.energy/100,sp=(5.4+eff('pace')*.028)*ef,d=hyp(b.x-m.x,b.y-m.y);
  if(b.y<0)return end(b.x>GL+.35&&b.x<GR-.35?'goal':'out');if(b.x<0||b.x>110)return end('out');
  if(d>1.25){stepTo(m,b.x,b.y,sp,dt);return}
  m.mv=0;b.vx=b.vy=0;const dir=Math.atan2(-m.y,55-m.x);b.x=m.x+Math.cos(dir)*1.1;b.y=m.y+Math.sin(dir)*1.1;S.ph='aim';
  S.defs.forEach(q=>{const dx=q.x-m.x,dy=q.y-m.y,dd=hyp(dx,dy)||1;if(!q.wall&&dd<2.6){q.x=m.x+dx/dd*2.6;q.y=m.y+dy/dd*2.6}})}
/* after a goal: the scorer wheels away to the corner flag, team-mates chase him, the defence trudges */
function celebTick(dt){const C=S.celeb,w=C.who;if(!w)return;const e=S.t-C.t;
  stepTo(w,C.tx,C.ty,9,dt);w.cheer=e>.25;w.face=Math.atan2(C.ty-w.y,C.tx-w.x);
  [S.me,...S.mates].forEach(m=>{if(!m||m===w)return;if(e>.4){const d=hyp(m.x-w.x,m.y-w.y);if(d>2)stepTo(m,w.x,w.y+1,8.5,dt);else{m.mv=0;m.cheer=true}}});
  S.defs.forEach(d=>{if(!d.wall)d.mv=0});if(S.kpr)S.kpr.mv=0}
function mateTick(dt){const m=S.holder,b=S.ball;if(!m)return;S.dribT+=dt;S.wait-=dt;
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
  if(o.t==='shoot'){const tx=mateAim(),q=clamp((M.me.str-M.opp.str)/40+(G.rel.team-50)/200,-.5,.6);
    kickFrom(m,tx+rnd(-1.6,1.6)*(1-q),0,rnd(48,60),Math.random()<.3?rnd(2,5):0);S.mateShot=true;S.kind='shot';S.fromMyPass=!!S.myAssist;S.offSet=[];com('Team-mate shoots!')}
  else{const d=hyp(o.tx-m.x,o.ty-m.y);S.offSet=[S.me,...S.mates].filter(x=>x&&x!==m&&offside(x,m.y));kickFrom(m,o.tx,o.ty,clamp(22+d*.62,24,46));S.mateShot=false;S.kind='pass';S.passTo=o.r===S.me?null:o.r;if(o.r!==S.me)S.myAssist=false;com(o.r===S.me?`Team-mate looks for ${surname()}…`:o.r.rn?'Through ball for the runner!':'Team-mate moves it on.')}
  S.ph='play'}

const TXT={offside:'Offside!',cleared:'Headed clear',goal:'GOAL!',post:'Off the post!',bar:'Off the bar!',wide:'Wide!',over:'Over the bar!',out:'Out of play',parry:'Saved!',catch:'Saved!',blocked:'Blocked!',intercept:'Intercepted',tackle:'Tackled!',lost:'Lost it'};
function end(kind){if(S.ph==='done')return;S.ph='done';if(kind==='goal'){S.inNet=true;S.net=null;S.ball.vy=Math.min(S.ball.vy,-9)}const mine=S.last==='me';if(M)M.log.push([S.type,kind,S.last]);
  if(S.mode!=='match')return;
  if(kind==='goal'){M.us++;if(mine){M.goals++;M.rating+=1.3}else if(S.fromMyPass){M.assists++;M.rating+=.8}else M.rating+=.1;sfx('cheer');paint()}
  else if(kind==='offside'){M.rating-=S.last==='me'?.1:.03;sfx('whistle')}
  else if(mine){if(['parry','catch'].includes(kind))M.rating+=.06;else if(['wide','over'].includes(kind))M.rating-=.12;else if(kind==='blocked'||kind==='cleared')M.rating-=.05;else{M.lost++;M.rating-=kind==='tackle'?.22:.3}sfx(kind==='parry'||kind==='catch'?'miss':'bad')}
  else sfx('miss');
  if(M.cur){M.ch=M.ch||[];M.ch.push({min:M.cur.min,type:M.cur.type,kind,mine,fromPass:!!S.fromMyPass,d:M.rating-M.cur.r0});M.cur=null}
  let t=TXT[kind];if(!mine&&kind==='goal')t=S.fromMyPass?'Assist!':'GOAL!';if(!mine&&['parry','catch'].includes(kind))t='Saved!';if(kind==='parry'&&hyp(S.ball.vx,S.ball.vy)>30)t=pick(['What a save!','Tipped wide!','Saved!']);
  if(kind!=='goal')call(t,t.length>8);const res=commentary(kind,mine);com(res);
  const go=()=>{if(M&&S&&S.mode==='match'){M.focusNow=false;M.i++;feedPush({t:res,side:'us',m:M.min});feedShow();setTimeout(feedRun,600)}};
  if(kind==='goal'){const who=mine?S.me:S.shooter||S.mates[0];if(who){const cx=who.x<55?3:107;S.celeb={who,t:S.t,tx:cx,ty:3};}S.shake={t:S.t,a:7};goalBanner(mine?G.name:S.shooter&&S.shooter.nm?S.shooter.nm:'Team-mate',S.fromMyPass&&!mine)}
  else if(kind==='parry'||kind==='catch'){S.shake={t:S.t,a:kind==='parry'?4:2}}
  if(kind==='goal'&&S.rec&&S.rec.length>20&&!(G.opt&&G.opt.noRep)){S.goalT=S.t;S.repStart=S.t+2.1;S.repGo=go}else setTimeout(go,kind==='goal'?2300:1500)}
function goalBanner(nm,assist){const st=$('#stage');if(!st)return;$$('.call',st).forEach(c=>c.remove());const d=document.createElement('div');d.className='gban';d.innerHTML=`<b class="it">GOAL!</b><span class="it">${esc(nm)} ${M?M.min+"'":''}${assist?' · assist '+esc(surname()):''}</span>`;st.appendChild(d);setTimeout(()=>d.remove(),2000)}

