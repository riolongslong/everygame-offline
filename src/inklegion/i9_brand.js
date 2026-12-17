/* ===================== INK LEGION: brush logo ===================== */
const IL_FONTS=['400 120px "Yuji Boku"'];
function ilSplat(g,x,y,r,col,seed){let R=seed;const rn=()=>(R=(R*16807)%2147483647)/2147483647;g.fillStyle=col;g.beginPath();for(let i=0;i<=28;i++){const a=i/28*Math.PI*2,rr=r*(.94+rn()*.1)*(i%9===0?1.12:1);g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}g.fill();
  for(let i=0;i<14;i++){const a=rn()*Math.PI*2,d=r*(1.08+rn()*.5),s=r*(.03+rn()*.08);g.beginPath();g.arc(x+Math.cos(a)*d,y+Math.sin(a)*d,s,0,7);g.fill()}}
function ilStick(g,x,y,s,flip){g.save();g.translate(x,y);g.scale(s*flip,s);g.strokeStyle='#100c08';g.lineCap='round';g.lineWidth=5;g.beginPath();g.arc(0,-46,8,0,7);g.fillStyle='#100c08';g.fill();
  g.beginPath();g.moveTo(0,-38);g.lineTo(-2,-14);g.lineTo(-12,4);g.moveTo(-2,-14);g.lineTo(10,4);g.moveTo(0,-32);g.lineTo(14,-24);g.lineTo(24,-40);g.moveTo(0,-32);g.lineTo(-12,-22);g.stroke();g.lineWidth=3;g.beginPath();g.moveTo(18,-30);g.lineTo(40,-70);g.stroke();
  g.fillStyle='#c8322a';g.beginPath();g.moveTo(-6,-50);g.lineTo(-22,-54);g.lineTo(-8,-44);g.fill();g.restore()}
function ilLogo(g,cx,cy,w,opt){opt=opt||{};const s=w/640;g.save();g.translate(cx,cy);g.scale(s,s);
  /* the red sun and ink spatter */
  g.save();g.globalAlpha=.95;ilSplat(g,0,-6,150,'#c8322a',11);g.restore();ilSplat(g,-250,40,22,'#100c08',5);ilSplat(g,262,-70,16,'#100c08',9);ilSplat(g,200,95,12,'#c8322a',3);
  /* brush stroke under the name */
  g.fillStyle='#100c08';g.beginPath();g.moveTo(-300,82);g.quadraticCurveTo(-60,60,300,70);g.quadraticCurveTo(312,86,290,92);g.quadraticCurveTo(-40,92,-300,100);g.closePath();g.fill();
  const f='400 132px "Yuji Boku",serif',tw=BK.width(g,'INK LEGION',f,6),k=Math.min(1,620/tw);g.save();g.scale(k,k);
  BK.text(g,'INK LEGION',0,52,{font:f,sp:6,fill:'#100c08',strokes:[['#f3ead6',26],['#100c08',9]],shadow:[5,7,'rgba(16,12,8,.35)']});g.restore();
  ilStick(g,-230,-20,1.1,1);ilStick(g,236,-30,1,-1);
  /* the seal */
  g.save();g.translate(218,-110);g.rotate(.08);g.fillStyle='#c8322a';g.strokeStyle='#7a120c';g.lineWidth=3;g.beginPath();g.rect(-30,-30,60,60);g.fill();g.stroke();g.strokeStyle='#f3ead6';g.lineWidth=4;g.strokeRect(-23,-23,46,46);
  g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(-12,14);g.lineTo(12,-14);g.moveTo(-12,-14);g.lineTo(12,14);g.moveTo(0,-16);g.lineTo(0,16);g.stroke();g.restore();
  if(opt.sub!==false)BK.text(g,'GOLD · INK · GLORY',0,140,{font:'400 30px "Yuji Boku",serif',sp:8,fill:'#100c08',strokes:[['#f3ead6',10]]});
  g.restore()}
function ilTitle(host){BK.overlay(host,'logoC',(g,w,h)=>{const mob=w<560,lw=Math.min(w*(mob?.86:.6),660);const vg=g.createRadialGradient(w/2,h*.38,0,w/2,h*.38,lw*.75);vg.addColorStop(0,'rgba(243,234,214,.75)');vg.addColorStop(1,'rgba(243,234,214,0)');g.fillStyle=vg;g.fillRect(0,0,w,h);ilLogo(g,w/2,mob?h*.38:h*.4,lw)},IL_FONTS,'art/title.png')}
