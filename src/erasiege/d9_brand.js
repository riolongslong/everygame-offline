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
    BK.text(g,'FIVE AGES · TWO BASES · ONE WINNER',0,y+52,{font:'400 22px "Archivo Black",Impact,sans-serif',sp:3,fill:'#ffe9b0',strokes:[['#0d0804',7]]})}
  g.restore()}
function esTitle(host){BK.overlay(host,'logoC',(g,w,h)=>{const vg=g.createLinearGradient(0,0,0,h);vg.addColorStop(0,'rgba(10,6,2,.6)');vg.addColorStop(.55,'rgba(10,6,2,0)');g.fillStyle=vg;g.fillRect(0,0,w,h);
  const mob=w<560;esLogo(g,w/2,mob?h*.3:h*.34,Math.min(w*(mob?.82:.58),640))},ES_FONTS,'art/title.png')}
