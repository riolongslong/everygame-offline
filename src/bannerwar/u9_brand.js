/* ===================== BANNER WAR: heraldic logo ===================== */
const BW_FONTS=['400 100px "UnifrakturMaguntia"','800 26px "Grenze Gotisch"'];
function bwFlag(g,px,py,len,ang,col,charge,side){g.save();g.translate(px,py);g.rotate(ang);g.strokeStyle='#1a0f06';g.lineWidth=6;g.lineCap='round';const pg=BK.grad(g,0,-len,['#6a4220','#c08a4a','#6a4220']);g.strokeStyle='#1a0f06';g.lineWidth=11;g.beginPath();g.moveTo(0,0);g.lineTo(0,-len);g.stroke();g.strokeStyle=pg;g.lineWidth=6;g.stroke();
  g.fillStyle='#f0c14a';g.beginPath();g.arc(0,-len-8,9,0,Math.PI*2);g.fill();g.lineWidth=3;g.strokeStyle='#1a0f06';g.stroke();
  const fw=150*side,fh=110,y0=-len+6;g.beginPath();g.moveTo(0,y0);g.bezierCurveTo(fw*.35,y0-18,fw*.65,y0+14,fw,y0-2);g.lineTo(fw*.82,y0+fh*.5);g.lineTo(fw,y0+fh);g.bezierCurveTo(fw*.65,y0+fh+16,fw*.35,y0+fh-16,0,y0+fh);g.closePath();
  g.fillStyle=BK.grad(g,y0,y0+fh,col);g.fill();g.lineWidth=5;g.strokeStyle='#1a0f06';g.stroke();g.save();g.clip();g.fillStyle='rgba(0,0,0,.18)';for(let i=0;i<4;i++){g.beginPath();g.ellipse(fw*(.2+i*.22),y0+fh/2,10,fh,0,0,Math.PI*2);g.fill()}g.restore();
  g.translate(fw*.45,y0+fh*.5);g.fillStyle='#f3c24a';g.strokeStyle='#1a0f06';g.lineWidth=3;
  if(charge==='tower'){g.beginPath();g.rect(-16,-18,32,40);for(let i=0;i<3;i++)g.rect(-16+i*12,-28,8,10);g.fill();g.stroke();g.fillStyle='#1a0f06';g.fillRect(-5,6,10,16)}
  else{g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?11:26;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fill();g.stroke()}g.restore()}
function bwShield(g,x,y,s){g.save();g.translate(x,y);g.scale(s,s);const P=()=>{g.beginPath();g.moveTo(-60,-70);g.lineTo(60,-70);g.lineTo(60,0);g.quadraticCurveTo(60,55,0,85);g.quadraticCurveTo(-60,55,-60,0);g.closePath()};
  P();g.fillStyle='#1a0f06';g.lineWidth=16;g.strokeStyle='#1a0f06';g.stroke();P();g.save();g.clip();g.fillStyle='#2a55b8';g.fillRect(-70,-80,70,180);g.fillStyle='#b8241c';g.fillRect(0,-80,70,180);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(-70,-80,140,40);g.restore();
  P();g.lineWidth=7;g.strokeStyle='#f0c14a';g.stroke();for(const a of[-.75,.75]){g.save();g.rotate(a);g.fillStyle='#e6ebf3';g.strokeStyle='#1a0f06';g.lineWidth=3;g.beginPath();g.moveTo(-5,40);g.lineTo(-5,-58);g.lineTo(0,-68);g.lineTo(5,-58);g.lineTo(5,40);g.closePath();g.fill();g.stroke();g.fillStyle='#f0c14a';g.fillRect(-16,38,32,7);g.strokeRect(-16,38,32,7);g.fillStyle='#6a4220';g.fillRect(-3,45,6,18);g.restore()}g.restore()}
function bwLogo(g,cx,cy,w,opt){opt=opt||{};const s=w/640;g.save();g.translate(cx,cy);g.scale(s,s);
  bwFlag(g,-150,150,250,-.42,['#3a6ad8','#1d3c8e'],'star',-1);bwFlag(g,150,150,250,.42,['#e0402e','#8a1610'],'tower',1);bwShield(g,0,-34,.95);
  const f='400 128px "UnifrakturMaguntia",serif',tw=BK.width(g,'Banner War',f),k=Math.min(1,600/tw);g.save();g.scale(k,k);
  BK.text(g,'Banner War',0,62,{font:f,fill:['#ffffff','#e8ecf3','#a8b2c4','#6a7488'],strokes:[['#0d0703',26],['#f0c14a',12],['#0d0703',5]],shadow:[6,10,'rgba(0,0,0,.6)',14],shine:.35});g.restore();
  if(opt.sub!==false)BK.ribbon(g,0,118,330,46,'#c8302a','#7e140e','#0d0703','Six Lanes · One Banner','800 27px "Grenze Gotisch",serif','#fff0cf',2);g.restore()}
function bwTitle(host){BK.overlay(host,'logoC',(g,w,h)=>{const vg=g.createLinearGradient(0,0,0,h);vg.addColorStop(0,'rgba(8,5,2,.55)');vg.addColorStop(.6,'rgba(8,5,2,.05)');vg.addColorStop(1,'rgba(8,5,2,.55)');g.fillStyle=vg;g.fillRect(0,0,w,h);
  const mob=w<560;bwLogo(g,w/2,mob?h*.36:h*.38,Math.min(w*(mob?.76:.6),640))},BW_FONTS,'art/title.png')}
