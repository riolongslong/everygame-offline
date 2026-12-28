/* ===================== ERA SIEGE: stone-cut logo ===================== */
const ES_FONTS=['400 120px "Rubik Dirt"','900 120px "Rubik"','400 20px "Archivo Black"'];
function esLogo(g,cx,cy,w,opt){opt=opt||{};const s=w/640;g.save();g.translate(cx,cy);g.scale(s,s);
  /* a club and a sword crossed behind */
  const club=()=>{g.save();g.rotate(-.55);g.fillStyle='#7a4a22';g.strokeStyle='#120a04';g.lineWidth=6;g.beginPath();g.moveTo(-10,150);g.lineTo(-16,-40);g.quadraticCurveTo(-30,-150,0,-170);g.quadraticCurveTo(32,-150,16,-40);g.lineTo(10,150);g.closePath();g.fill();g.stroke();g.fillStyle='#5a3216';for(const[x,y]of[[-8,-120],[8,-80],[-4,-40]]){g.beginPath();g.arc(x,y,6,0,7);g.fill()}g.restore()};
  const blade=()=>{g.save();g.rotate(.55);const bl=BK.grad(g,-180,40,['#ffffff','#b8c6d8','#5a6a80']);g.fillStyle=bl;g.strokeStyle='#120a04';g.lineWidth=6;g.beginPath();g.moveTo(-12,40);g.lineTo(-12,-150);g.lineTo(0,-180);g.lineTo(12,-150);g.lineTo(12,40);g.closePath();g.fill();g.stroke();g.fillStyle='#d8a040';g.fillRect(-42,40,84,16);g.strokeRect(-42,40,84,16);g.fillStyle='#4a2a14';g.fillRect(-8,56,16,60);g.strokeRect(-8,56,16,60);g.restore()};
  g.save();g.translate(0,-20);club();blade();g.restore();
  /* the name: the fill runs through the ages, stone to bronze to steel */
  const age=['#e2d6bc','#b8a888','#d89a44','#b86a22','#8aa6c8','#dfe8f4'];
  const f1='400 76px "Rubik Dirt",Impact,sans-serif',f2='400 150px "Rubik Dirt",Impact,sans-serif';
  const draw=(t,px,y)=>{const fb=`900 ${px}px "Rubik",Impact,sans-serif`,fd=`400 ${px}px "Rubik Dirt",Impact,sans-serif`,tw=BK.width(g,t,fb,4),k=Math.min(1,600/tw);g.save();g.scale(k,k);g.textAlign='center';g.lineJoin='round';g.font=fb;if('letterSpacing'in g)g.letterSpacing='4px';
    for(let i=10;i>=1;i--){g.fillStyle=i>8?'#0d0804':'#3a2210';g.fillText(t,i*.6,y+i)}g.strokeStyle='#0d0804';g.lineWidth=16;g.strokeText(t,0,y);
    const m=g.getTransform(),o=document.createElement('canvas');o.width=g.canvas.width;o.height=g.canvas.height;const q=o.getContext('2d');q.setTransform(m);q.font=fb;q.textAlign='center';if('letterSpacing'in q)q.letterSpacing='4px';
    const gr=q.createLinearGradient(-tw/2,0,tw/2,0);age.forEach((c,i)=>gr.addColorStop(i/(age.length-1),c));q.fillStyle=gr;q.fillText(t,0,y);q.globalCompositeOperation='source-atop';
    const sh=q.createLinearGradient(0,y-px*.8,0,y);sh.addColorStop(0,'rgba(255,255,255,.4)');sh.addColorStop(.45,'rgba(255,255,255,0)');sh.addColorStop(1,'rgba(0,0,0,.3)');q.fillStyle=sh;q.fillRect(-tw,y-px,tw*2,px*1.2);
    q.font=fd;q.fillStyle='rgba(40,24,10,.55)';q.fillText(t,2,y+1);g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(o,0,0);g.restore();g.restore()};
  draw('ERA',76,-50);draw('SIEGE',150,80);
  /* the five ages as a timeline */
  if(opt.sub!==false){const y=126,cols=['#9a8a6a','#c8822e','#8a8a92','#5a5a62','#7aa0d0'];g.strokeStyle='#0d0804';g.lineWidth=12;g.beginPath();g.moveTo(-200,y);g.lineTo(200,y);g.stroke();g.strokeStyle='#ffd977';g.lineWidth=5;g.stroke();
    cols.forEach((c,i)=>{const x=-200+i*100;g.fillStyle=c;g.strokeStyle='#0d0804';g.lineWidth=5;g.beginPath();g.arc(x,y,17,0,7);g.fill();g.stroke();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.arc(x-5,y-6,6,0,7);g.fill()});
    if(opt.tag!==false)BK.text(g,'FIVE AGES · TWO BASES · ONE WINNER',0,y+52,{font:'400 22px "Archivo Black",Impact,sans-serif',sp:3,fill:'#ffe9b0',strokes:[['#0d0804',7]]})}
  g.restore()}
/* hub cover, 1280×780: the same field with a siege going on: fire in the sky, smoke, dust and things left lying about */
function esCover(c){const w=1280,h=780;paintEsHero(c,{width:w,height:h},1);const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);let R=37;const rn=()=>(R=(R*16807)%2147483647)/2147483647,gy=GROUND_Y(h);
  const rad=(x,y,r,a,col,o)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${col},${a})`);q.addColorStop(1,`rgba(${col},0)`);g.save();if(o)g.globalCompositeOperation=o;g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2);g.restore()};
  /* late sun on everything */
  g.save();g.globalCompositeOperation='multiply';const wm=g.createLinearGradient(0,0,0,h);wm.addColorStop(0,'#5a4a92');wm.addColorStop(.28,'#b07a9a');wm.addColorStop(.55,'#ffcf9a');wm.addColorStop(.8,'#ffe2b4');wm.addColorStop(1,'#c09a78');g.fillStyle=wm;g.fillRect(0,0,w,h);g.restore();
  g.save();g.globalCompositeOperation='soft-light';g.fillStyle='rgba(255,170,80,.3)';g.fillRect(0,0,w,h);g.restore();rad(640,300,380,.13,'255,190,110','screen');
  /* smoke off the losing side */
  for(let i=0;i<26;i++){const k=i/26,x=1190-k*90+(rn()-.5)*50,y=430-k*430;rad(x,y,34+k*78,.3*(1-k*.5),'44,32,42')}for(let i=0;i<7;i++)rad(1190+(rn()-.5)*50,400-rn()*50,20+rn()*20,.4,'255,130,30');
  /* fire on its way over */
  const ball=(x0,y0,x1,y1,x2,y2,r)=>{const at=q=>[(1-q)**2*x0+2*q*(1-q)*x1+q*q*x2,(1-q)**2*y0+2*q*(1-q)*y1+q*q*y2];for(let i=0;i<46;i++){const q=i/46,[x,y]=at(q);rad(x+(rn()-.5)*7,y+(rn()-.5)*7,r*(.5+q*1.25),.12+q*.36,q>.86?'255,214,90':q>.55?'255,128,30':'96,62,66')}const[x,y]=at(1);rad(x,y,r*3,.8,'255,120,24');g.fillStyle='#3a2a22';g.strokeStyle='#150c06';g.lineWidth=4;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke();for(let i=0;i<9;i++){const a=rn()*6.28,d=rn()*r*.8;g.fillStyle=i%2?'#ffd45a':'#ff8a2a';g.beginPath();g.arc(x+Math.cos(a)*d,y+Math.sin(a)*d,r*(.14+rn()*.16),0,7);g.fill()}};
  ball(330,60,640,20,925,262,20);ball(985,40,700,150,372,300,14);
  const arrow=(x,y,a,f)=>{g.save();g.translate(x,y);g.rotate(a);g.lineCap='round';g.strokeStyle='#150c06';g.lineWidth=6;g.beginPath();g.moveTo(-36,0);g.lineTo(8,0);g.stroke();g.strokeStyle='#c89a5a';g.lineWidth=2.6;g.stroke();g.fillStyle='#dfe6ee';g.strokeStyle='#150c06';g.lineWidth=2;g.beginPath();g.moveTo(20,0);g.lineTo(6,-6);g.lineTo(6,6);g.closePath();g.fill();g.stroke();g.fillStyle=f;g.beginPath();g.moveTo(-40,0);g.lineTo(-46,-7);g.lineTo(-30,-1);g.lineTo(-30,1);g.lineTo(-46,7);g.closePath();g.fill();g.stroke();g.restore()};
  for(const[x,y,a]of[[452,322,.34],[410,372,.42]])arrow(x,y,a,'#3f7ad8');for(const[x,y,a]of[[904,318,2.84],[858,350,2.76]])arrow(x,y,a,'#d8402c');
  /* dust where they meet, and what has been dropped in the grass */
  for(let i=0;i<30;i++)rad(330+rn()*620,gy+rn()*22-6,26+rn()*44,.26,'226,196,146');
  for(const[x,y,a]of[[250,gy+66,-.5],[1010,gy+58,.42],[690,gy+92,.2]]){g.save();g.translate(x,y);g.rotate(a);g.strokeStyle='#150c06';g.lineWidth=9;g.lineCap='round';g.beginPath();g.moveTo(0,10);g.lineTo(0,-92);g.stroke();g.strokeStyle='#9a6a3a';g.lineWidth=4.5;g.stroke();g.fillStyle='#cfd8e2';g.strokeStyle='#150c06';g.lineWidth=3;g.beginPath();g.moveTo(0,-122);g.lineTo(9,-98);g.lineTo(0,-88);g.lineTo(-9,-98);g.closePath();g.fill();g.stroke();g.restore();rad(x,y+8,34,.4,'20,24,8')}
  for(const[x,y,a,cA,cB]of[[455,gy+86,-.25,'#2f6fd0','#f2c84a'],[868,gy+90,.2,'#c8402c','#f2e2b0']]){g.save();g.translate(x,y);g.rotate(a);g.scale(1,.46);g.fillStyle='rgba(10,14,4,.4)';g.beginPath();g.arc(5,18,46,0,7);g.fill();g.fillStyle=cB;g.strokeStyle='#150c06';g.lineWidth=5;g.beginPath();g.arc(0,0,44,0,7);g.fill();g.stroke();g.fillStyle=cA;g.beginPath();g.arc(0,0,34,0,7);g.fill();g.stroke();g.fillStyle='#d8dee6';g.beginPath();g.arc(0,0,12,0,7);g.fill();g.stroke();g.restore()}
  for(let i=0;i<60;i++){g.fillStyle=`rgba(255,${160+rn()*70|0},80,${.3+rn()*.6})`;g.beginPath();g.arc(300+rn()*980,60+rn()*560,1+rn()*2.3,0,7);g.fill()}
  const v=g.createRadialGradient(640,380,360,640,380,860);v.addColorStop(0,'rgba(20,8,4,0)');v.addColorStop(1,'rgba(20,8,4,.66)');g.fillStyle=v;g.fillRect(0,0,w,h);rad(640,150,330,.34,'255,214,150','screen');esLogo(g,640,150,520,{tag:false})}
function esTitle(host){BK.overlay(host,'logoC',(g,w,h)=>{const vg=g.createLinearGradient(0,0,0,h);vg.addColorStop(0,'rgba(10,6,2,.6)');vg.addColorStop(.55,'rgba(10,6,2,0)');g.fillStyle=vg;g.fillRect(0,0,w,h);
  const mob=w<560;esLogo(g,w/2,mob?h*.3:h*.34,Math.min(w*(mob?.82:.58),640))},ES_FONTS,'art/title.png')}
