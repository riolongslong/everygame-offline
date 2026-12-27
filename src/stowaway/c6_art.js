/* ---------- drawing ---------- */
/* ================= STOWAWAY: art ================= */
const SKIN=['#f2c8a0','#d9a27a','#a8714c','#7a4e33','#f5d6b8','#c68f62','#8d5a3b','#e8b48c'];
const rgbA=(h,a)=>`rgba(${parseInt(h.slice(1,3),16)},${parseInt(h.slice(3,5),16)},${parseInt(h.slice(5,7),16)},${a})`;
function eli(g,x,y,rx,ry,c,rot=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,rot,0,TAU);g.fill()}
/* ---------- the crew: squat cargo hands in bubble helmets ---------- */
function crew(g,x,y,col,o={}){g.save();g.translate(x,y);const s=o.scale||1,f=o.face||1;g.scale(s,s);
  const sk=o.skin||SKIN[0];
  if(o.dead){g.scale(f,1);eli(g,2,2,26,6,'rgba(0,0,0,.3)');
    g.fillStyle=shade(col,.7);rr(g,8,-9,16,7,3);g.fill();rr(g,8,-3,16,7,3);g.fill();g.fillStyle='#2a2f3c';rr(g,22,-10,6,8,2);g.fill();rr(g,22,-4,6,8,2);g.fill();
    const gr=g.createLinearGradient(0,-16,0,4);gr.addColorStop(0,shade(col,1.2));gr.addColorStop(1,shade(col,.72));g.fillStyle=gr;rr(g,-12,-15,24,20,8);g.fill();
    g.fillStyle=shade(col,.6);rr(g,-9,-19,18,5,2);g.fill();
    eli(g,-14,-5,5,10,'#c9d1dc');const hg=g.createRadialGradient(-22,-9,2,-20,-5,13);hg.addColorStop(0,'#cfeaf6');hg.addColorStop(1,'#4d7f9c');g.fillStyle=hg;g.beginPath();g.arc(-21,-5,12,0,TAU);g.fill();
    circle(g,-21,-4,7.5,sk);g.strokeStyle='#2a1f1a';g.lineWidth=1.3;for(const ex of [-24,-19]){g.beginPath();g.moveTo(ex-1.4,-8);g.lineTo(ex+1.4,-5.4);g.moveTo(ex+1.4,-8);g.lineTo(ex-1.4,-5.4);g.stroke()}
    g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=1.2;g.beginPath();g.moveTo(-28,-12);g.lineTo(-23,-7);g.lineTo(-25,-2);g.moveTo(-23,-7);g.lineTo(-17,-9);g.stroke();
    g.strokeStyle='#1d2433';g.lineWidth=1.6;g.beginPath();g.arc(-21,-5,12,0,TAU);g.stroke();g.restore();return}
  const w=o.walk||0,moving=!!o.walk,st=Math.sin(w),bob=moving?Math.abs(Math.cos(w))*1.8:0,fl=o.ghost?Math.sin(performance.now()/300+x)*3:0;
  g.translate(0,fl);if(!o.ghost)eli(g,0,1,15,4.5,'rgba(0,0,0,.3)');g.scale(f,1);if(o.ghost)g.globalAlpha*=.45;
  const legC=shade(col,.72),boot='#262b38';
  if(!o.ghost){// legs
    const lA=moving?st*4.5:0;g.fillStyle=shade(legC,.8);rr(g,-7-lA,-13,8,12,3);g.fill();g.fillStyle=boot;rr(g,-8-lA,-4,10,5,2);g.fill();
    g.fillStyle=legC;rr(g,0+lA,-13,8,12,3);g.fill();g.fillStyle=boot;rr(g,0+lA,-4,10.5,5,2);g.fill()}
  else{g.fillStyle=col;g.beginPath();g.moveTo(-12,-14);for(let i=0;i<=6;i++)g.lineTo(-12+i*4,-6+(i%2?4:0)+Math.sin(performance.now()/200+i)*1.5);g.lineTo(12,-14);g.fill()}
  // back arm and pack
  g.fillStyle=shade(col,.62);g.save();g.translate(-7,-27-bob);g.rotate(moving?-st*.55:.15);rr(g,-3,0,6,12,3);g.fill();circle(g,0,12,3,'#3a4152');g.restore();
  g.fillStyle=shade(col,.6);rr(g,-19,-35-bob,9,19,3);g.fill();g.fillStyle=shade(col,.45);g.fillRect(-19,-24-bob,9,2);circle(g,-14.5,-30-bob,1.6,o.imp?'#ff4d5e':'#7dff9c');
  // body
  const gr=g.createLinearGradient(-12,-34,12,-10);gr.addColorStop(0,shade(col,1.28));gr.addColorStop(.55,col);gr.addColorStop(1,shade(col,.7));g.fillStyle=gr;rr(g,-12,-34-bob,24,23,9);g.fill();
  g.fillStyle=rgbA('#ffffff',.18);rr(g,-9,-31-bob,6,14,3);g.fill();
  g.fillStyle=shade(col,.82);rr(g,-2,-27-bob,11,8,2.5);g.fill();circle(g,1.5,-23-bob,1.4,'#ffcf2e');circle(g,5.5,-23-bob,1.4,'#7de0ff');
  g.fillStyle=shade(col,.55);g.fillRect(-12,-15.5-bob,24,2.6);
  // front arm
  g.fillStyle=shade(col,.92);g.save();g.translate(6,-28-bob);g.rotate(moving?st*.55:-.1);rr(g,-3,0,6.5,12,3);g.fill();circle(g,.3,12.5,3.2,'#3a4152');g.restore();
  // helmet: collar ring, glass dome, a face inside
  eli(g,0,-34.5-bob,13.5,3.6,'#c9d1dc');eli(g,0,-35.5-bob,13.5,2.4,'#e8edf3');
  const hy=-46-bob;circle(g,1,hy,13,'#2b4a63');circle(g,2.6,hy+1,8.6,sk);
  g.fillStyle='#2a1f1a';eli(g,5.4,hy-.4,1.3,1.7,'#2a1f1a');eli(g,9.4,hy-.4,1.2,1.6,'#2a1f1a');g.strokeStyle='#5a3a2a';g.lineWidth=1;g.beginPath();g.arc(7,hy+3,2.2,.2,Math.PI-.2);g.stroke();
  if(o.hair){g.fillStyle=o.hair;g.beginPath();g.arc(2.6,hy+1,8.6,Math.PI*1.05,Math.PI*1.95);g.lineTo(6,hy-4.5);g.lineTo(-4,hy-1.5);g.fill()}
  const glass=g.createRadialGradient(-3,hy-6,1,1,hy,14);glass.addColorStop(0,'rgba(230,250,255,.5)');glass.addColorStop(.5,'rgba(150,210,240,.12)');glass.addColorStop(1,'rgba(40,90,130,.4)');circle(g,1,hy,13,glass);
  g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=2;g.lineCap='round';g.beginPath();g.arc(1,hy,10,Math.PI*1.12,Math.PI*1.45);g.stroke();
  g.strokeStyle='#0c1122';g.lineWidth=2;g.beginPath();g.arc(1,hy,13,0,TAU);g.stroke();if(!o.ghost){g.lineWidth=1.7;rr(g,-12,-34-bob,24,23,9);g.stroke();g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=1.3;g.beginPath();g.arc(1,hy,14.4,-1.1,.3);g.stroke()}
  g.restore()}

/* ---------- the ship, painted once ---------- */
const STY={Galley:['check','#a7b1c1','#959fb1','#7e8aa3'],'Gun Deck':['tread','#4f5468','#454a5c','#5f647a'],Bridge:['panel','#30466a','#283a5c','#4c6185'],'Air Garden':['tile','#4f7a6e','#45695f','#5f8579'],
 'Shield Room':['hex','#465575','#3c4a67','#5d6c8e'],Office:['carpet','#5b5572','#514b67','#716b88'],'Cargo Hold':['concrete','#7f7668','#71685b','#857b6d'],'Fuse Room':['grate','#4c5345','#3f4639','#62695a'],
 'Port Engine':['grate','#5c4e4e','#4c4141','#716060'],'Star Engine':['grate','#5c4e4e','#4c4141','#716060'],Core:['dark','#3b3453','#312b46','#514a6b'],'Sick Bay':['tile','#d3e5ec','#bfd5de','#8fb2c0'],hall:['walk','#5c637a','#525870','#6c7390']};
const FH=46;// height of a visible wall face
let SHIP=null,SHK=0,MASK=null;
const WX0=-140,WY0=-160,WW=2620,WH=1660;
function shipRes(){return clamp(Math.round(clamp(Math.min(V.W,V.H)/470,.78,1.3)*Math.min(2,devicePixelRatio||1)*20)/20,1,1.5)}
function paintFloor(g,x,y,w,h,s){const[k,a,b]=s;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle=a;g.fillRect(x,y,w,h);
  if(k==='check'){for(let i=0;i*40<w;i++)for(let j=0;j*40<h;j++){g.fillStyle=(i+j)%2?b:a;g.fillRect(x+i*40,y+j*40,40,40);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x+i*40,y+j*40,40,2);g.fillStyle='rgba(0,0,0,.1)';g.fillRect(x+i*40,y+j*40+38,40,2)}}
  else if(k==='tile'){g.strokeStyle=b;g.lineWidth=2;for(let i=x;i<x+w;i+=32){g.beginPath();g.moveTo(i,y);g.lineTo(i,y+h);g.stroke()}for(let j=y;j<y+h;j+=32){g.beginPath();g.moveTo(x,j);g.lineTo(x+w,j);g.stroke()}}
  else if(k==='tread'){g.strokeStyle=b;g.lineWidth=3;for(let i=x;i<x+w;i+=64)for(let j=y;j<y+h;j+=64){g.strokeRect(i,j,64,64);g.save();g.strokeStyle='rgba(255,255,255,.07)';g.lineWidth=2;for(let a2=0;a2<4;a2++)for(let c=0;c<4;c++){const px=i+8+a2*14,py=j+8+c*14;g.beginPath();if((a2+c)%2){g.moveTo(px,py);g.lineTo(px+8,py+8)}else{g.moveTo(px+8,py);g.lineTo(px,py+8)}g.stroke()}g.restore()}}
  else if(k==='grate'){g.fillStyle=b;g.fillRect(x,y,w,h);for(let i=x;i<x+w;i+=48)for(let j=y;j<y+h;j+=48){g.fillStyle=a;g.fillRect(i+2,j+2,44,44);g.fillStyle=b;for(let q=0;q<5;q++)g.fillRect(i+7,j+7+q*8,34,4)}}
  else if(k==='panel'){g.strokeStyle=b;g.lineWidth=3;for(let i=x;i<x+w;i+=90)for(let j=y;j<y+h;j+=60){g.strokeRect(i,j,90,60);circle(g,i+8,j+8,2,'rgba(255,255,255,.18)');circle(g,i+82,j+52,2,'rgba(255,255,255,.18)')}}
  else if(k==='hex'){g.strokeStyle=b;g.lineWidth=3;const r=22;for(let j=0;j*r*1.5<h+r;j++)for(let i=0;i*r*1.73<w+r;i++){const cx=x+i*r*1.73+(j%2?r*.86:0),cy=y+j*r*1.5;g.beginPath();for(let q=0;q<6;q++){const an=Math.PI/6+q*Math.PI/3;g.lineTo(cx+Math.cos(an)*r,cy+Math.sin(an)*r)}g.closePath();g.stroke()}}
  else if(k==='carpet'){for(let i=0;i<w*h/60;i++){g.fillStyle=Math.random()<.5?b:shade(a,1.06);g.fillRect(x+Math.random()*w,y+Math.random()*h,2,2)}g.strokeStyle=shade(a,1.25);g.lineWidth=3;g.strokeRect(x+18,y+18,w-36,h-36)}
  else if(k==='concrete'){for(let i=0;i<w*h/40;i++){g.fillStyle=Math.random()<.5?b:shade(a,1.08);g.fillRect(x+Math.random()*w,y+Math.random()*h,2,2)}
    g.save();g.beginPath();g.rect(x+10,y+10,w-20,h-20);g.rect(x+26,y+26,w-52,h-52);g.clip('evenodd');for(let i=-h;i<w+h;i+=24){g.fillStyle='#e8b422';g.beginPath();g.moveTo(x+i,y);g.lineTo(x+i+12,y);g.lineTo(x+i+12-h,y+h);g.lineTo(x+i-h,y+h);g.fill()}g.restore();g.strokeStyle='#2a2620';g.lineWidth=2;g.strokeRect(x+10,y+10,w-20,h-20);g.strokeRect(x+26,y+26,w-52,h-52)}
  else if(k==='dark'){g.strokeStyle=b;g.lineWidth=3;for(let i=x;i<x+w;i+=56)for(let j=y;j<y+h;j+=56)g.strokeRect(i,j,56,56)}
  else if(k==='walk'){g.fillStyle=b;g.fillRect(x,y,w,h);g.fillStyle=a;if(w>h)g.fillRect(x,y+10,w,h-20);else g.fillRect(x+10,y,w-20,h);g.strokeStyle='rgba(255,255,255,.08)';g.lineWidth=2;if(w>h){for(let i=x;i<x+w;i+=40){g.beginPath();g.moveTo(i,y+10);g.lineTo(i,y+h-10);g.stroke()}}else{for(let j=y;j<y+h;j+=40){g.beginPath();g.moveTo(x+10,j);g.lineTo(x+w-10,j);g.stroke()}}
    g.fillStyle='rgba(255,200,60,.55)';if(w>h){g.fillRect(x,y+6,w,2);g.fillRect(x,y+h-8,w,2)}else{g.fillRect(x+6,y,2,h);g.fillRect(x+w-8,y,2,h)}}
  // soft shadow where floor meets wall
  for(const[ex,ey,ew,eh,dx,dy] of [[x,y,w,16,0,1],[x,y,14,h,1,0],[x+w-14,y,14,h,-1,0]]){const gr=g.createLinearGradient(dx>0?ex:dx<0?ex+ew:0,dy>0?ey:0,dx>0?ex+ew:dx<0?ex:0,dy>0?ey+eh:0);gr.addColorStop(0,'rgba(0,0,0,.28)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(ex,ey,ew,eh)}
  g.restore()}
function runs(x0,x1,test){const out=[];let s=null;for(let x=x0;x<=x1;x+=4){const t=test(x);if(t&&s==null)s=x;if((!t||x+4>x1)&&s!=null){out.push([s,t?x+4:x]);s=null}}return out}
function wallFace(g,x0,x1,y,c,room){const top=y-FH,gr=g.createLinearGradient(0,top,0,y);gr.addColorStop(0,shade(c,.78));gr.addColorStop(.75,c);gr.addColorStop(1,shade(c,.62));g.fillStyle=gr;g.fillRect(x0,top,x1-x0,FH);
  g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x0,top+8,x1-x0,2);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x0,y-10,x1-x0,3);
  for(let x=x0+30;x<x1-10;x+=70){g.fillStyle='rgba(0,0,0,.22)';g.fillRect(x,top+10,2,FH-20)}
  for(let x=x0+60;x<x1-60;x+=180+((x*7)%60)){const r=Math.abs(Math.sin(x*1.3+y));
    if(r<.33){g.fillStyle='#141a28';rr(g,x,top+12,44,20,3);g.fill();g.strokeStyle='#5ad1ff';g.lineWidth=1.4;g.beginPath();for(let i=0;i<=8;i++)g.lineTo(x+4+i*4.5,top+22+Math.sin(i*1.7+x)*5);g.stroke()}
    else if(r<.66){g.fillStyle=shade(c,.55);rr(g,x,top+14,36,18,2);g.fill();g.fillStyle=shade(c,.4);for(let i=0;i<4;i++)g.fillRect(x+4,top+17+i*4,28,2)}
    else{g.fillStyle=shade(c,.5);g.fillRect(x-20,top+16,90,8);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x-20,top+16,90,2);circle(g,x+70,top+20,5,'#ffb02e')}}
  g.fillStyle='#161b28';g.fillRect(x0,top-12,x1-x0,12);g.fillStyle='rgba(255,255,255,.14)';g.fillRect(x0,top-12,x1-x0,2)}
function console_(g,x,y,lit){g.fillStyle='rgba(0,0,0,.3)';eli(g,x,y+16,20,5,'rgba(0,0,0,.3)');g.fillStyle='#3a4258';rr(g,x-17,y-6,34,22,4);g.fill();g.fillStyle='#525b76';rr(g,x-17,y-6,34,6,3);g.fill();
  g.fillStyle='#0e1420';rr(g,x-13,y-22,26,17,3);g.fill();g.strokeStyle='#59627e';g.lineWidth=2;g.stroke();g.fillStyle=lit||'#3ad8a8';g.fillRect(x-9,y-17,10,2);g.fillRect(x-9,y-13,16,2);g.fillRect(x-9,y-9,7,2)}
function props(g){// cafeteria
  for(const[cx,cy] of [[1080,230],[1320,230],[1080,400],[1320,400]]){eli(g,cx+4,cy+8,52,18,'rgba(0,0,0,.25)');g.fillStyle='#4a5470';g.beginPath();g.ellipse(cx,cy+14,40,13,0,0,TAU);g.fill();
    for(const a of [0,1.6,3.2,4.8]){const bx=cx+Math.cos(a)*58,by=cy+Math.sin(a)*28;g.fillStyle='#6b7896';rr(g,bx-14,by-6,28,12,4);g.fill()}
    const tg=g.createRadialGradient(cx-12,cy-6,4,cx,cy,44);tg.addColorStop(0,'#e9eef6');tg.addColorStop(1,'#b5bfcf');g.fillStyle=tg;g.beginPath();g.ellipse(cx,cy,44,22,0,0,TAU);g.fill();g.strokeStyle='#7d889e';g.lineWidth=2;g.stroke()}
  eli(g,1204,300,46,16,'rgba(0,0,0,.25)');g.fillStyle='#5a657f';g.beginPath();g.ellipse(1200,296,40,15,0,0,TAU);g.fill();const tg=g.createRadialGradient(1188,278,4,1200,288,42);tg.addColorStop(0,'#eef2f8');tg.addColorStop(1,'#aeb8c9');g.fillStyle=tg;g.beginPath();g.ellipse(1200,284,40,20,0,0,TAU);g.fill();
  // medbay beds and scanner
  for(let i=0;i<3;i++){const x=585+i*72,y=400;g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x+4,y+6,56,80);g.fillStyle='#8a98ad';rr(g,x,y,56,80,6);g.fill();g.fillStyle='#f4f8fb';rr(g,x+4,y+4,48,72,5);g.fill();g.fillStyle='#cfe3ff';rr(g,x+8,y+8,40,16,6);g.fill();g.fillStyle='#7fb0e8';g.fillRect(x+4,y+40,48,30)}
  g.strokeStyle='#4fe0a0';g.lineWidth=4;g.beginPath();g.ellipse(700,575,34,13,0,0,TAU);g.stroke();g.lineWidth=2;g.beginPath();g.ellipse(700,575,24,9,0,0,TAU);g.stroke();
  // engines
  for(const[x,y] of [[140,160],[140,950]]){eli(g,x+90,y+120,95,16,'rgba(0,0,0,.3)');const eg=g.createLinearGradient(0,y,0,y+110);eg.addColorStop(0,'#9aa3b8');eg.addColorStop(.5,'#6c7690');eg.addColorStop(1,'#3f4659');g.fillStyle=eg;rr(g,x,y,170,110,40);g.fill();
    g.strokeStyle='#2c3243';g.lineWidth=3;for(let i=1;i<5;i++){g.beginPath();g.moveTo(x+i*30,y+6);g.lineTo(x+i*30,y+104);g.stroke()}g.fillStyle='#2c3243';g.beginPath();g.ellipse(x+170,y+55,16,46,0,0,TAU);g.fill();
    const fg=g.createRadialGradient(x+176,y+55,2,x+176,y+55,40);fg.addColorStop(0,'#fff2c0');fg.addColorStop(.4,'#ffb02e');fg.addColorStop(1,'rgba(255,90,20,0)');g.fillStyle=fg;g.beginPath();g.ellipse(x+178,y+55,30,44,0,0,TAU);g.fill()}
  // reactor core
  for(let r=70;r>40;r-=10){g.strokeStyle=`rgba(90,230,255,${.08+(70-r)/150})`;g.lineWidth=4;g.beginPath();g.arc(190,640,r,0,TAU);g.stroke()}
  g.fillStyle='#252036';g.beginPath();g.arc(190,640,46,0,TAU);g.fill();const rg=g.createRadialGradient(190,640,4,190,640,38);rg.addColorStop(0,'#e8ffff');rg.addColorStop(.5,'#3ad8d8');rg.addColorStop(1,'#0e5a6a');g.fillStyle=rg;g.beginPath();g.arc(190,640,38,0,TAU);g.fill();
  // storage crates and barrels
  for(const[x,y,w,h] of [[940,990,70,60],[1010,990,60,60],[940,1050,60,50],[1180,1210,80,70],[1220,1150,50,60]]){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x+6,y+8,w,h);g.fillStyle='#9a7448';g.fillRect(x,y,w,h);g.strokeStyle='#6b4e2e';g.lineWidth=4;g.strokeRect(x+2,y+2,w-4,h-4);g.beginPath();g.moveTo(x+4,y+4);g.lineTo(x+w-4,y+h-4);g.stroke();g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x,y,w,5)}
  for(const[x,y] of [[1240,1040],[1265,1065],[960,1240]]){eli(g,x+3,y+16,18,6,'rgba(0,0,0,.3)');g.fillStyle='#3a7ab0';rr(g,x-15,y-14,30,30,6);g.fill();eli(g,x,y-14,15,6,'#5a9ad0');g.strokeStyle='#244e75';g.lineWidth=2;g.beginPath();g.moveTo(x-15,y);g.lineTo(x+15,y);g.stroke()}
  // admin map table
  eli(g,1324,752,96,30,'rgba(0,0,0,.3)');g.fillStyle='#3a3f55';rr(g,1230,700,180,90,16);g.fill();g.fillStyle='#14203a';rr(g,1240,708,160,74,12);g.fill();
  g.strokeStyle='rgba(90,220,255,.75)';g.lineWidth=2;g.save();g.translate(1240,708);g.scale(160/2400,74/1400);for(const[n,x,y,w,h] of ROOMS)g.strokeRect(x,y,w,h);g.restore();
  // navigation: windows to space and the helm
  g.fillStyle='#04060e';g.fillRect(2270,470,40,260);for(let i=0;i<30;i++)circle(g,2272+Math.random()*36,472+Math.random()*256,Math.random()*1.4+.3,'#fff');g.strokeStyle='#8aa0c8';g.lineWidth=5;g.strokeRect(2270,470,40,260);
  console_(g,2200,560,'#5ad1ff');console_(g,2200,640,'#5ad1ff');
  // Air Garden planters
  for(const[x,y] of [[1530,560],[1530,640],[1600,690]]){g.fillStyle='#6b5a46';rr(g,x-16,y,32,22,4);g.fill();for(let i=0;i<6;i++)circle(g,x-12+i*5,y-6-Math.sin(i)*6,8,i%2?'#3f9a4a':'#5ab85a')}
  // weapons seat and shields emitter
  g.fillStyle='#2a3044';g.beginPath();g.arc(1880,170,40,0,TAU);g.fill();g.fillStyle='#04060e';g.beginPath();g.arc(1880,170,30,0,TAU);g.fill();for(let i=0;i<10;i++)circle(g,1860+Math.random()*40,150+Math.random()*40,1,'#fff');
  g.strokeStyle='#9ec2ff';g.lineWidth=4;g.beginPath();g.arc(1800,1030,52,0,TAU);g.stroke();for(let q=0;q<6;q++){const an=q*Math.PI/3;g.fillStyle='#5a7ab0';g.beginPath();g.arc(1800+Math.cos(an)*32,1030+Math.sin(an)*32,12,0,TAU);g.fill()}
  // electrical: cables across the floor
  g.lineCap='round';for(const[c,o] of [['#e5383b',0],['#3b6fe5',10],['#f3d23a',20]]){g.strokeStyle=c;g.lineWidth=4;g.beginPath();g.moveTo(530,900+o);g.bezierCurveTo(600,960+o,680,890+o,790,940+o);g.stroke()}
  // vents
  for(const v of VENTS){g.fillStyle='#10141f';rr(g,v[0]-26,v[1]-15,52,30,5);g.fill();g.fillStyle='#5f6884';rr(g,v[0]-24,v[1]-13,48,26,4);g.fill();g.fillStyle='#1a1f2d';for(let i=-18;i<=14;i+=8)g.fillRect(v[0]+i,v[1]-10,4,20)}
  // stations
  STATIONS.forEach(s=>console_(g,s[2],s[3]-4))}
function paintShip(){const k=shipRes(),c=document.createElement('canvas');c.width=Math.ceil(WW*k);c.height=Math.ceil(WH*k);const g=c.getContext('2d');g.scale(k,k);g.translate(-WX0,-WY0);
  // hull
  for(const[x,y,w,h] of RECTS){g.fillStyle='#262c3d';rr(g,x-60,y-80,w+120,h+130,30);g.fill()}
  for(const[x,y,w,h] of RECTS){g.fillStyle='#343b50';rr(g,x-44,y-64,w+88,h+100,20);g.fill()}
  g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=2;for(const[x,y,w,h] of RECTS){for(let i=x-30;i<x+w+30;i+=80){g.beginPath();g.moveTo(i,y-60);g.lineTo(i,y-54);g.stroke()}}
  // wall caps
  for(const[x,y,w,h] of RECTS){g.fillStyle='#161b28';g.fillRect(x-12,y-12,w+24,h+24)}
  // wall faces above every top edge that isn't a doorway
  const rooms=ROOMS.map(r=>[r[1],r[2],r[3],r[4],r[0]]),halls=HALLS.map(r=>[...r,'hall']);
  for(const[x,y,w,h,n] of [...rooms,...halls]){const c=STY[n][3];for(const[a,b] of runs(x,x+w,xx=>!in0(xx,y-8)))wallFace(g,a,b,y,c,n)}
  for(const[x,y,w,h,n] of [...halls,...rooms])paintFloor(g,x,y,w,h,STY[n]);
  props(g);mood(g);return c}
/* each room has its own light: the floor goes dark towards the walls and a coloured pool lies in the middle */
const GLOW={Galley:'255,196,120','Gun Deck':'255,92,92',Bridge:'90,170,255','Air Garden':'120,255,160','Shield Room':'150,130,255',Office:'255,130,210','Cargo Hold':'255,170,90','Fuse Room':'225,255,120','Port Engine':'255,140,70','Star Engine':'255,140,70',Core:'90,235,255','Sick Bay':'160,255,240'};
function mood(g){g.save();for(const[n,x,y,w,h]of ROOMS){g.save();g.beginPath();g.rect(x,y-FH,w,h+FH);g.clip();g.globalCompositeOperation='multiply';const m=g.createRadialGradient(x+w/2,y+h*.45,Math.min(w,h)*.12,x+w/2,y+h/2,Math.max(w,h)*.72);m.addColorStop(0,'rgb(214,216,232)');m.addColorStop(.55,'rgb(138,142,176)');m.addColorStop(1,'rgb(52,54,88)');g.fillStyle=m;g.fillRect(x,y-FH,w,h+FH);g.globalCompositeOperation='lighter';const c=GLOW[n]||'160,190,255',q=g.createRadialGradient(x+w/2,y+h*.4,4,x+w/2,y+h*.45,Math.max(w,h)*.6);q.addColorStop(0,`rgba(${c},.34)`);q.addColorStop(.5,`rgba(${c},.12)`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(x,y-FH,w,h+FH);
    /* a strip light along the back wall */g.fillStyle=`rgba(${c},.9)`;for(const[a,b]of runs(x+16,x+w-16,xx=>!in0(xx,y-8)))if(b-a>30){g.shadowColor=`rgb(${c})`;g.shadowBlur=16;g.fillRect(a+8,y-10,b-a-16,3);g.shadowBlur=0}g.restore()}
  for(const[x,y,w,h]of HALLS){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.globalCompositeOperation='multiply';g.fillStyle='rgb(120,126,164)';g.fillRect(x,y,w,h);g.globalCompositeOperation='lighter';const L=Math.max(w,h);for(let i=60;i<L;i+=130){const a=w>h?x+i:x+w/2,b=w>h?y+h/2:y+i,q=g.createRadialGradient(a,b,2,a,b,64);q.addColorStop(0,'rgba(150,190,255,.26)');q.addColorStop(1,'rgba(150,190,255,0)');g.fillStyle=q;g.fillRect(a-64,b-64,128,128)}g.restore()}g.restore()}
function buildMask(){const cs=8,cw=Math.ceil(WW/cs),ch=Math.ceil(WH/cs),m=new Uint8Array(cw*ch);for(let j=0;j<ch;j++)for(let i=0;i<cw;i++)m[j*cw+i]=in0(WX0+i*cs+4,WY0+j*cs+4)?1:0;MASK={m,cs,cw,ch}}
const open_=(x,y)=>{const i=Math.floor((x-WX0)/MASK.cs),j=Math.floor((y-WY0)/MASK.cs);return i>=0&&j>=0&&i<MASK.cw&&j<MASK.ch&&MASK.m[j*MASK.cw+i]===1};
function visPoly(x,y,r){const N=300,pts=[];for(let i=0;i<N;i++){const a=i/N*TAU,dx=Math.cos(a),dy=Math.sin(a);let d=0;while(d<r&&open_(x+dx*d,y+dy*d))d+=8;if(d<r){let lo=Math.max(0,d-10),hi=d+2;for(let k=0;k<5;k++){const m=(lo+hi)/2;in0(x+dx*m,y+dy*m)?lo=m:hi=m}d=lo+12}d=Math.min(d,r);pts.push([x+dx*d,y+dy*d])}return pts}
let SHADE=null;
function stars(g,W,H,ox,oy,t){g.fillStyle='#03050c';g.fillRect(0,0,W,H);const n=g.createRadialGradient(W*.7,H*.3,0,W*.7,H*.3,Math.max(W,H));n.addColorStop(0,'rgba(70,40,120,.25)');n.addColorStop(.5,'rgba(20,40,90,.12)');n.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=n;g.fillRect(0,0,W,H);
  for(let l=0;l<3;l++){const sp=.05+l*.08;for(let i=0;i<70;i++){const sx=((i*397+l*131)%1000)/1000,sy=((i*211+l*577)%1000)/1000;const x=((sx*W-ox*sp-t*(6+l*8))%W+W)%W,y=((sy*H-oy*sp)%H+H)%H;g.fillStyle=`rgba(255,255,255,${.25+l*.25})`;g.fillRect(x,y,1+l*.6,1+l*.6)}}}
function label(g,txt,x,y,col){g.font='700 13px "Chakra Petch",sans-serif';g.textAlign='center';g.lineJoin='round';g.lineWidth=3.5;g.strokeStyle='rgba(0,0,0,.75)';g.strokeText(txt,x,y);g.fillStyle=col||'#fff';g.fillText(txt,x,y)}
let flash=0,DUST=null;
function draw(){const g=V.ctx,W=V.W,H=V.H,now=performance.now()/1000;
  if(!G||TITLE){if(TITLE)drawTitle(g,W,H,now);else stars(g,W,H,0,0,now);if(G&&G.cine)drawCine(g,W,H,now);return}
  if(!SHIP||SHK!==shipRes()){SHK=shipRes();SHIP=paintShip();buildMask()}
  const me=G.me;G.cam.x=lerp(G.cam.x,me.x,.2);G.cam.y=lerp(G.cam.y,me.y-14,.2);const z=clamp(Math.min(W,H)/430,.84,1.35),out=G.sab&&G.sab.k==='lights',core=G.sab&&G.sab.k==='core';
  /* space only shows to ghosts; for everyone else it is lost in the dark */if(me.alive){g.fillStyle='#03050c';g.fillRect(0,0,W,H)}else stars(g,W,H,G.cam.x*z,G.cam.y*z,now);g.save();g.translate(W/2-G.cam.x*z,H/2-G.cam.y*z);g.scale(z,z);{/* just the part on the screen */const k=SHIP.width/WW,x0=clamp(G.cam.x-W/2/z-10,WX0,WX0+WW-1),y0=clamp(G.cam.y-H/2/z-10,WY0,WY0+WH-1),w=Math.min(W/z+20,WX0+WW-x0),h=Math.min(H/z+20,WY0+WH-y0);if(w>0&&h>0)g.drawImage(SHIP,(x0-WX0)*k,(y0-WY0)*k,w*k,h*k,x0,y0,w,h)}
  /* live light: the core, the engines, and red lamps when something is wrong */
  g.save();g.globalCompositeOperation='lighter';const glow=(x,y,r,c,a)=>{if(Math.abs(x-G.cam.x)>W/2/z+r||Math.abs(y-G.cam.y)>H/2/z+r)return;const q=g.createRadialGradient(x,y,2,x,y,r);q.addColorStop(0,`rgba(${c},${a})`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)};const p=.6+.4*Math.sin(now*(core?11:2.4));glow(190,640,core?190:130,core?'255,60,60':'90,230,255',.5*p);for(const y of[215,1005])glow(330,y,80,'255,160,60',.32+.2*Math.sin(now*9+y));
  if(core)for(const r of ROOMS){if(Math.abs(r[1]+r[3]/2-me.x)<700&&Math.abs(r[2]+r[4]/2-me.y)<700)glow(r[1]+r[3]/2,r[2]+r[4]/2,Math.max(r[3],r[4])*.62,'255,40,40',.24*(.5+.5*Math.sin(now*6)))}
  g.restore();const em=G.emerg>0;eli(g,1200,287,16,8,'#5a0d18');if(em){g.save();g.globalCompositeOperation='lighter';glow(1200,282,46,'255,50,60',.35+.15*Math.sin(now*3));g.restore()}eli(g,1200,282,13.5,7.2,em?'#ff3347':'#5e3a42');eli(g,1196,279.5,5,2.4,'rgba(255,255,255,.6)');
  const mark=(x,y,c)=>{const b=Math.sin(now*4)*4;g.save();g.shadowColor=c;g.shadowBlur=14;g.strokeStyle=c;g.lineWidth=2.5;g.beginPath();g.ellipse(x,y+13,25+b*.5,10+b*.2,0,0,TAU);g.stroke();g.fillStyle=c;g.beginPath();g.moveTo(x-9,y-48+b);g.lineTo(x+9,y-48+b);g.lineTo(x,y-35+b);g.closePath();g.fill();g.restore()};
  if(!me.imp)for(const t of me.tasks)if(!t.done)mark(STATIONS[t.s][2],STATIONS[t.s][3],'#ffd62e');if(G.sab&&me.alive&&!(me.imp&&out))mark(FIX[G.sab.k][0],FIX[G.sab.k][1],'#ff5566');
  const vr=sight(me),seen=p=>!me.alive||p===me||(dist(p.x,p.y,me.x,me.y)<vr&&lineOK(me.x,me.y,p.x,p.y));
  for(const b of G.bodies)if(seen(b)){eli(g,b.x+2,b.y+3,32,10,'rgba(120,10,24,.55)');crew(g,b.x,b.y,b.c,{dead:true,skin:SKIN[b.i]})}
  for(const p of G.ppl.filter(p=>p.alive||p.me||!me.alive).sort((a,b)=>a.y-b.y)){if(!seen(p))continue;crew(g,p.x,p.y,p.c,{face:p.face,walk:p.walk,ghost:!p.alive,skin:SKIN[p.i],imp:p.imp&&(me.imp||!me.alive),hair:p.hair});label(g,p.n,p.x,p.y-65,p.imp&&(me.imp||!me.alive)?'#ff6b7a':p.me?'#ffe27a':'#fff')}
  /* dust in the light */
  if(!DUST)DUST=Array.from({length:46},()=>[Math.random(),Math.random(),.3+Math.random()]);g.fillStyle='#dfe9ff';for(const[a,b,k]of DUST){const x=G.cam.x+((a*700+now*7*k)%700)-350,y=G.cam.y+((b*700-now*5*k)%700+700)%700-350;g.globalAlpha=.22*k*(.6+.4*Math.sin(now*k*2+a*9));g.fillRect(x,y,1.8*k,1.8*k)}g.globalAlpha=1;g.restore();
  /* what you can't see */
  if(me.alive){const s=.4;if(!SHADE||SHADE.width!==Math.ceil(W*s)||SHADE.height!==Math.ceil(H*s)){SHADE=document.createElement('canvas');SHADE.width=Math.ceil(W*s);SHADE.height=Math.ceil(H*s)}
    const h=SHADE.getContext('2d');h.setTransform(1,0,0,1,0,0);h.globalCompositeOperation='source-over';h.shadowBlur=0;h.clearRect(0,0,SHADE.width,SHADE.height);h.fillStyle=core?`rgba(${14+10*Math.sin(now*6)|0},3,10,.93)`:out?'rgba(1,2,6,.975)':'rgba(4,6,18,.93)';h.fillRect(0,0,SHADE.width,SHADE.height);
    h.setTransform(s*z,0,0,s*z,s*(W/2-G.cam.x*z),s*(H/2-G.cam.y*z));h.globalCompositeOperation='destination-out';const P=visPoly(me.x,me.y-14,vr),gr=h.createRadialGradient(me.x,me.y-14,vr*.35,me.x,me.y-14,vr);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.6,'rgba(0,0,0,.86)');gr.addColorStop(1,'rgba(0,0,0,0)');h.fillStyle=gr;h.shadowColor='rgba(0,0,0,.8)';h.shadowBlur=9;h.beginPath();P.forEach((q,i)=>i?h.lineTo(q[0],q[1]):h.moveTo(q[0],q[1]));h.closePath();h.fill();h.shadowBlur=0;/* and darker towards the corners */h.setTransform(1,0,0,1,0,0);h.globalCompositeOperation='source-over';const w2=SHADE.width,h2=SHADE.height,vg=h.createRadialGradient(w2/2,h2/2,Math.min(w2,h2)*.42,w2/2,h2/2,Math.max(w2,h2)*.72);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,core?`rgba(150,0,20,${.34+.2*Math.sin(now*6)})`:'rgba(0,0,6,.55)');h.fillStyle=vg;h.fillRect(0,0,w2,h2);g.imageSmoothingEnabled=true;g.drawImage(SHADE,0,0,W,H)}
  else{g.fillStyle='rgba(40,70,130,.22)';g.fillRect(0,0,W,H)}
  if(flash>0){g.fillStyle=`rgba(255,20,40,${flash*.4})`;g.fillRect(0,0,W,H);flash=Math.max(0,flash-.04)}
  guide(g,W,H,z,now);if(G.cine)drawCine(g,W,H,now)}
/* an arrow at the edge of the screen: the thing that is broken, or your nearest job */
function guide(g,W,H,z,now){const me=G.me;if(G.cine||G.meeting)return;let t=null,c='#ffd62e',n='';if(G.sab&&me.alive&&!(me.imp&&G.sab.k==='lights')){t=FIX[G.sab.k];n=t[2];c='#ff5566'}else if(!me.imp){const T=me.tasks.filter(t=>!t.done).map(t=>STATIONS[t.s]).sort((a,b)=>dist(a[2],a[3],me.x,me.y)-dist(b[2],b[3],me.x,me.y))[0];if(T){t=[T[2],T[3]];n=T[1]}}if(!t)return;
  const sx=W/2+(t[0]-G.cam.x)*z,sy=H/2+(t[1]-G.cam.y)*z,m=46,T=130,B=H-(W<600?190:120);if(sx>m&&sx<W-m&&sy>T&&sy<B)return;const a=Math.atan2(sy-H/2,sx-W/2),x=clamp(sx,m,W-m),y=clamp(sy,T,B),k=1+Math.sin(now*5)*.08;g.save();g.translate(x,y);g.save();g.rotate(a);g.scale(k,k);g.shadowColor=c;g.shadowBlur=14;g.fillStyle=c;g.beginPath();g.moveTo(17,0);g.lineTo(-7,-11);g.lineTo(-2,0);g.lineTo(-7,11);g.closePath();g.fill();g.restore();g.textAlign=x<90?'left':x>W-90?'right':'center';g.font='700 13px "Chakra Petch",sans-serif';g.lineWidth=4;g.strokeStyle='rgba(0,0,0,.8)';const lx=x<90?-14:x>W-90?14:0,txt=`${n} ${Math.round(dist(t[0],t[1],me.x,me.y)/10)}m`;g.strokeText(txt,lx,30);g.fillStyle='#fff';g.fillText(txt,lx,30);g.restore()}
/* ---------- cinematic moments ---------- */
let TITLE=true;
function cine(k,d,dur,done){G.cine={k,d,t0:performance.now()/1000,dur,done};paused=true;$('#app').classList.add('cine')}
function cineEnd(){const c=G.cine;G.cine=null;$('#app').classList.remove('cine');if(c&&c.done)c.done()}
function bigText(g,txt,x,y,size,col,stroke='#000'){g.font=`400 ${size}px Bungee,"Lilita One",sans-serif`;g.textAlign='center';g.lineJoin='round';g.lineWidth=size*.16;g.strokeStyle=stroke;g.strokeText(txt,x,y);g.fillStyle=col;g.fillText(txt,x,y)}
function wrap(g,t,x,y,w,lh){let l='';for(const q of t.split(' ')){if(g.measureText(l+q).width>w&&l){g.fillText(l.trim(),x,y);l='';y+=lh}l+=q+' '}g.fillText(l.trim(),x,y)}
function fitSize(g,txt,max,size){g.font=`400 ${size}px Bungee,sans-serif`;const w=g.measureText(txt).width;return w>max?size*max/w:size}
function lineup(g,list,cx,by,sc,now,front){const n=list.length;list.forEach((p,i)=>{const k=n===1?0:(i/(n-1)-.5),x=cx+k*Math.min(sc*44*n,520),y=by-Math.abs(k)*sc*10;crew(g,x,y,p.c,{scale:sc*(p===front?1.25:1-Math.abs(k)*.15),skin:SKIN[p.i],face:k>0?-1:1,walk:0})})}
function drawCine(g,W,H,now){const c=G.cine,t=now-c.t0,k=t/c.dur;if(k>=1){cineEnd();return}const fade=Math.min(1,t*3,(c.dur-t)*3);
  g.save();g.globalAlpha=fade;g.fillStyle='#000';g.fillRect(0,0,W,H);
  if(c.k==='reveal'){const imp=G.me.imp,rgb=imp?'255,45,70':'90,200,255',col=imp?'#ff4a5e':'#8fe9ff',by_=H*.74;/* one lamp in a dark hold */const lamp=g.createLinearGradient(0,0,0,by_);lamp.addColorStop(0,`rgba(${rgb},.5)`);lamp.addColorStop(1,`rgba(${rgb},.06)`);g.fillStyle=lamp;g.beginPath();g.moveTo(W/2-26,-10);g.lineTo(W/2+26,-10);g.lineTo(W/2+Math.min(W*.62,430),by_+20);g.lineTo(W/2-Math.min(W*.62,430),by_+20);g.fill();const fl=g.createRadialGradient(W/2,by_,10,W/2,by_,Math.min(W*.7,460));fl.addColorStop(0,`rgba(${rgb},.5)`);fl.addColorStop(1,`rgba(${rgb},0)`);g.save();g.translate(0,by_);g.scale(1,.26);g.translate(0,-by_);g.fillStyle=fl;g.fillRect(0,by_-460,W,920);g.restore();
    const t_=imp?'STOWAWAY':'CREW',s=fitSize(g,t_,W*.86,Math.min(88,W*.17)),pop=1+Math.max(0,.25-t)*1.6;const team=imp?G.ppl.filter(p=>p.imp):G.ppl,ord=team.filter(p=>!p.me);ord.splice(Math.floor(ord.length/2),0,G.me);if(imp)for(const p of G.ppl.filter(p=>!p.imp))0;lineup(g,ord,W/2,by_,Math.min(2.1,W/255),now,G.me);
    g.save();g.translate(W/2,H*.24);g.scale(pop,pop);g.shadowColor=col;g.shadowBlur=30;bigText(g,t_,0,0,s,col);g.restore();g.textAlign='center';g.font='600 17px "Chakra Petch",sans-serif';g.fillStyle='#fff';g.fillText(c.d.sub,W/2,H*.24+s*.72);
    if(c.d.trip&&t>.9){g.globalAlpha=fade*Math.min(1,(t-.9)*2);g.font='700 13px "Chakra Petch",sans-serif';g.fillStyle='#ffd23f';g.fillText('THIS TRIP: '+c.d.trip.toUpperCase(),W/2,H*.86);g.font='500 15.5px "Chakra Petch",sans-serif';g.fillStyle='rgba(255,255,255,.88)';wrap(g,c.d.what||'',W/2,H*.86+23,Math.min(W*.84,460),20)}}
  if(c.k==='meeting'){g.fillStyle='#14040c';g.fillRect(0,0,W,H);/* a revolving alarm lamp */for(let i=0;i<2;i++){const a=t*3.2+i*Math.PI;const q=g.createRadialGradient(W/2,H*.52,10,W/2,H*.52,Math.max(W,H));q.addColorStop(0,'rgba(255,40,60,.75)');q.addColorStop(1,'rgba(255,40,60,0)');g.fillStyle=q;g.beginPath();g.moveTo(W/2,H*.52);g.arc(W/2,H*.52,Math.max(W,H),a-.36,a+.36);g.fill()}const sl=1-Math.pow(1-Math.min(1,t*2.6),3),b=c.d.body,s=fitSize(g,b?b.n.toUpperCase():'EMERGENCY',W*.84,Math.min(80,W*.16));
    g.fillStyle='rgba(0,0,0,.62)';g.fillRect(0,H*.52-s*1.5,W*sl,s*2.6);g.save();g.translate(W/2+(1-sl)*-W,H*.52);g.rotate(-.035);bigText(g,b?b.n.toUpperCase():'EMERGENCY',0,-s*.12,s,'#fff');bigText(g,b?'IS DEAD':'MEETING',0,s*.72,s*.7,'#ff4a5e');g.restore();crew(g,W/2-(b?Math.min(90,W*.18):0),H*.92,c.d.who.c,{scale:Math.min(2.6,W/170),skin:SKIN[c.d.who.i],hair:c.d.who.hair});if(b)crew(g,W/2+Math.min(110,W*.22),H*.92,b.c,{dead:true,scale:Math.min(2.2,W/190),skin:SKIN[b.i]});g.font='600 15px "Chakra Petch",sans-serif';g.textAlign='center';g.fillStyle='rgba(255,255,255,.85)';g.fillText(b?`${c.d.who.n} found them${c.d.room?' in the '+c.d.room:''}`:`${c.d.who.n} hit the alarm`,W/2,H*.52+s*1.42)}
  if(c.k==='caught'){const v=c.d.v,kk=c.d.k,q=g.createRadialGradient(W/2,H*.55,10,W/2,H*.55,Math.max(W,H)*.7);q.addColorStop(0,'rgba(190,10,35,.75)');q.addColorStop(1,'rgba(20,0,6,1)');g.fillStyle=q;g.fillRect(0,0,W,H);const sc=Math.min(3.2,W/130),d=Math.max(0,1-t*2.6);if(kk){g.save();g.globalAlpha=fade*.96;g.shadowColor='#ff2540';g.shadowBlur=34;crew(g,W*.5-Math.min(80,W*.17)-d*W*.5,H*.7,t>.55?kk.c:'#12060c',{scale:sc*1.12,skin:t>.55?SKIN[kk.i]:'#12060c',imp:1});g.restore()}t<.7?crew(g,W*.5+Math.min(75,W*.16),H*.7,v.c,{scale:sc,face:-1,skin:SKIN[v.i],hair:v.hair}):crew(g,W*.5+Math.min(95,W*.2),H*.72,v.c,{dead:true,scale:sc*.86,skin:SKIN[v.i]});const s=fitSize(g,'CAUGHT ALONE',W*.86,Math.min(64,W*.125));bigText(g,'CAUGHT ALONE',W/2,H*.22,s,'#fff','#3a0010');if(kk&&t>.55){g.font='700 18px "Chakra Petch",sans-serif';g.textAlign='center';g.fillStyle='#ffc2cb';g.fillText(`It was ${kk.n}. You can't tell anyone now.`,W/2,H*.22+s*.9)}}
  if(c.k==='eject'){stars(g,W,H,t*80,0,now);const p=c.d.p;if(p){const x=lerp(-60,W+60,k),y=H*.45+Math.sin(t*2)*20;g.save();g.translate(x,y);g.rotate(t*2.6);crew(g,0,24,p.c,{scale:Math.min(2.2,W/180),skin:SKIN[p.i]});g.restore()}
    const msg=c.d.msg,n=Math.floor(Math.min(1,t/(c.dur*.55))*msg.length);g.font=`700 ${Math.min(27,W/16)}px "Chakra Petch",sans-serif`;g.textAlign='center';g.fillStyle=c.d.p&&k>.55?(c.d.good?'#7dffb0':'#ff8a98'):'#fff';wrap(g,msg.slice(0,n),W/2,H*.7,W*.88,30);
    if(c.d.left&&t>c.dur*.6){g.font='500 15px "Chakra Petch",sans-serif';g.fillStyle='rgba(255,255,255,.7)';g.fillText(c.d.left,W/2,H*.7+66)}}
  if(c.k==='end'){const win=c.d.won,col=win?'#4fd8ff':'#ff3b4e';const sg=g.createRadialGradient(W/2,H*.8,10,W/2,H*.6,Math.max(W,H)*.7);sg.addColorStop(0,win?'rgba(80,200,255,.3)':'rgba(255,40,60,.3)');sg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=sg;g.fillRect(0,0,W,H);
    const s=fitSize(g,G.me.imp?(win?'GOT AWAY':'CAUGHT'):(win?'SAFE HOME':'LOST'),W*.8,Math.min(90,W*.17));bigText(g,G.me.imp?(win?'GOT AWAY':'CAUGHT'):(win?'SAFE HOME':'LOST'),W/2,H*.26,s,col);g.font='600 16px "Chakra Petch",sans-serif';g.fillStyle='#fff';g.textAlign='center';wrap(g,c.d.why,W/2,H*.26+s*.7,W*.86,20);
    lineup(g,c.d.team,W/2,H*.8,Math.min(2.2,W/260),now,c.d.team.includes(G.me)?G.me:null)}
  g.restore()}
const TC=[['#3b6fe5',0],['#62d84e',2],['#f59b23',3],['#f46fb8',5],['#3ad8d8',1],['#f3d23a',4],['#e5383b',6]];
function drawTitle(g,W,H,now){/* the crew at the airlock, a red lamp turning, and somebody behind them who isn't on the list */
  g.fillStyle='#05060f';g.fillRect(0,0,W,H);const sc=Math.min(W/255,2),s=fitSize(g,'STOWAWAY',W*.9,Math.min(100,W*.18,H*.13)),ly=(W<700&&H>500?62:34)+s*.8,fy=Math.max(H*(W<700?.42:.36),ly+s*.55+(W<700?62:72)*sc),cx=W/2,R=Math.min(W*.42,230),a=now*1.1,on_=.5+.5*Math.sin(a*2);
  for(let i=-7;i<8;i++){const x=cx+i*Math.min(W*.16,150);g.fillStyle=i&1?'#0d1224':'#10172c';g.fillRect(x-80,0,Math.min(W*.16,150),fy);g.fillStyle='rgba(120,150,230,.09)';g.fillRect(x-80,0,2,fy)}for(const y of[.18,.62]){g.fillStyle='#1a2342';g.fillRect(0,fy*y,W,7);g.fillStyle='rgba(255,255,255,.06)';g.fillRect(0,fy*y,W,1.5)}
  /* the round window */g.save();g.beginPath();g.arc(cx,fy-R*.62,R*.72,0,TAU);g.fillStyle='#02030a';g.fill();g.save();g.clip();stars(g,W,H,now*30,0,now);const pl=g.createRadialGradient(cx+R*.2,fy-R*.1,4,cx+R*.3,fy,R*.75);pl.addColorStop(0,'#ffb27a');pl.addColorStop(.6,'#b0466e');pl.addColorStop(1,'#3a1a4e');g.fillStyle=pl;g.beginPath();g.arc(cx+R*.42,fy-R*.02,R*.55,0,TAU);g.fill();g.restore();g.lineWidth=13;g.strokeStyle='#2a3560';g.stroke();g.lineWidth=3;g.strokeStyle='#5668a8';g.stroke();for(let i=0;i<12;i++)circle(g,cx+Math.cos(i*TAU/12)*R*.72,fy-R*.62+Math.sin(i*TAU/12)*R*.72,3,'#7f92d6');g.restore();
  const fl=g.createLinearGradient(0,fy,0,H);fl.addColorStop(0,'#1d2748');fl.addColorStop(1,'#04050c');g.fillStyle=fl;g.fillRect(0,fy,W,H-fy);g.strokeStyle='rgba(130,160,255,.13)';g.lineWidth=1.5;for(let i=-9;i<10;i++){g.beginPath();g.moveTo(cx+i*46,fy);g.lineTo(cx+i*190,H);g.stroke()}
  /* the one at the back */g.save();g.globalAlpha=.92;crew(g,cx+Math.sin(now*.35)*W*.13,fy+6,'#080a14',{scale:sc*1.18,skin:'#080a14',walk:0});g.restore();const ex=cx+Math.sin(now*.35)*W*.13;g.save();g.shadowColor='#ff2038';g.shadowBlur=16;if(Math.sin(now*1.7)>-.93)for(const d of[5,9.5])eli(g,ex+d*sc*1.18,fy+6-46.5*sc*1.18,1.9*sc,2.3*sc,'#ff4258');g.restore();
  TC.forEach(([c,k],i)=>{const q=i/6-.5,x=cx+q*Math.min(W*.96,620),y=fy+34+(.25-q*q)*70+Math.sin(now*1.6+i)*1.2;crew(g,x,y,c,{scale:sc*(1.02-Math.abs(q)*.16),face:q>.05?-1:1,skin:SKIN[k],hair:[null,'#2a1a10','#d8a840',null,'#b0401c','#141414','#6b3a1a'][i]})});
  g.save();g.globalCompositeOperation='lighter';for(let i=0;i<2;i++){const b=a+i*Math.PI,q=g.createRadialGradient(cx,-6,4,cx,-6,H*.9);q.addColorStop(0,'rgba(255,40,64,.42)');q.addColorStop(1,'rgba(255,40,64,0)');g.fillStyle=q;const o=Math.sin(b);if(Math.cos(b)<-.2)continue;g.beginPath();g.moveTo(cx-10,-6);g.lineTo(cx+o*W*.95-W*.24,H*.85);g.lineTo(cx+o*W*.95+W*.24,H*.85);g.lineTo(cx+10,-6);g.fill()}g.restore();
  g.save();g.translate(cx,ly);g.shadowColor='rgba(255,40,64,.9)';g.shadowBlur=26*on_+6;bigText(g,'STOWAWAY',0,0,s,'#fff','#12040c');g.shadowBlur=0;g.save();g.beginPath();g.rect(-W,-s*.4,W*2,s);g.clip();g.font=`400 ${s}px Bungee,sans-serif`;g.textAlign='center';const lg=g.createLinearGradient(0,-s*.4,0,s*.1);lg.addColorStop(0,'rgba(255,60,84,0)');lg.addColorStop(1,'#ff3b56');g.fillStyle=lg;g.fillText('STOWAWAY',0,0);g.restore();g.restore();g.font='600 14px "Chakra Petch",sans-serif';g.textAlign='center';g.fillStyle='rgba(255,255,255,.86)';g.fillText('Someone aboard isn\'t on the list',cx,ly+s*.42)}
function portrait(p,dead){const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');g.translate(50,132);g.scale(1.9,1.9);if(dead)crew(g,8,-22,p.c,{dead:true,skin:SKIN[p.i]});else crew(g,0,0,p.c,{skin:SKIN[p.i],hair:p.hair});return c}

function drawMap(){const c=document.createElement('canvas');c.width=1000;c.height=620;const g=c.getContext('2d');g.fillStyle='#070b16';g.fillRect(0,0,1000,620);
  if(!SHIP)SHIP=paintShip();const k=1000/WW;g.save();g.scale(k,k*1.0);g.translate(-WX0,-WY0);g.globalAlpha=.85;g.drawImage(SHIP,WX0,WY0,WW,WH);g.globalAlpha=1;g.fillStyle='rgba(10,30,60,.45)';g.fillRect(WX0,WY0,WW,WH);
  g.font='700 44px "Chakra Petch",sans-serif';g.textAlign='center';g.lineWidth=8;g.strokeStyle='rgba(0,0,0,.7)';g.fillStyle='#e8f4ff';for(const[n,x,y,w,h] of ROOMS){g.strokeText(n.toUpperCase(),x+w/2,y+h/2+14);g.fillText(n.toUpperCase(),x+w/2,y+h/2+14)}
  if(!G.me.imp)G.me.tasks.forEach(t=>{if(t.done)return;const s=STATIONS[t.s];circle(g,s[2],s[3],24,'#ffd62e','#000',5)});else VENTS.forEach(v=>circle(g,v[0],v[1],20,'#ff4f6d','#000',5));
  circle(g,G.me.x,G.me.y-20,30,G.me.c,'#fff',7);g.restore();g.strokeStyle='rgba(90,220,255,.4)';g.lineWidth=2;for(let y=0;y<620;y+=4){g.globalAlpha=.06;g.beginPath();g.moveTo(0,y);g.lineTo(1000,y);g.stroke()}g.globalAlpha=1;return c.toDataURL()}
$('#mapB').onclick=()=>{if(!G)return;sfx('open');paused=true;openOv(`<h2>Ship map</h2><p>${G.me.imp?'Red dots are ducts.':'Yellow dots are your jobs.'} You're the ringed dot.</p><img alt="Map of the ship" style="width:100%;border-radius:12px" src="${drawMap()}"><button class="go" id="mx">Close</button>`);$('#mx').onclick=()=>{paused=false;closeOv()}};
