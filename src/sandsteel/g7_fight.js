/* ===================== SAND & STEEL: the arena HUD ===================== */
function bottle(g,x,y,r,frac,col,txt,lab){// a round flask, filled to frac
  g.save();g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(x,y+r*1.02,r*.9,r*.18,0,0,TAU);g.fill();
  g.fillStyle='rgba(255,255,255,.22)';g.fillRect(x-r*.34,y-r*1.62,r*.68,r*.75);g.strokeStyle='rgba(40,20,10,.8)';g.lineWidth=Math.max(1.5,r*.07);g.strokeRect(x-r*.34,y-r*1.62,r*.68,r*.75);
  g.fillStyle='#8a5a32';rr(g,x-r*.42,y-r*1.86,r*.84,r*.3,r*.08);g.fill();
  g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle='rgba(255,255,255,.2)';g.fill();g.save();g.clip();const top=y+r-2*r*Math.max(0,Math.min(1,frac));
  const lg=g.createLinearGradient(x-r,0,x+r,0);lg.addColorStop(0,shade(col,1.25));lg.addColorStop(.5,col);lg.addColorStop(1,shade(col,.7));g.fillStyle=lg;g.fillRect(x-r,top,r*2,y+r-top);
  g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x-r,top,r*2,Math.max(1,r*.06));g.restore();
  g.lineWidth=Math.max(2,r*.09);g.strokeStyle='rgba(40,20,10,.85)';g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.ellipse(x-r*.42,y-r*.38,r*.14,r*.34,.5,0,TAU);g.fill();
  g.font=`800 ${Math.round(r*.48)}px ${getComputedStyle(document.body).getPropertyValue('--disp')||'serif'}`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=Math.max(2,r*.12);g.strokeStyle='rgba(30,12,4,.9)';g.strokeText(txt,x,y+r*.08);g.fillStyle='#fff6dc';g.fillText(txt,x,y+r*.08);
  g.font=`800 ${Math.round(r*.28)}px Karla, sans-serif`;g.lineWidth=3;g.strokeText(lab,x,y+r*.58);g.fillStyle='#ffe6a8';g.fillText(lab,x,y+r*.58);g.restore()}
function plank(g,x,y,w,h,txt,sub,right){g.save();const pg=g.createLinearGradient(0,y,0,y+h);pg.addColorStop(0,'#c8964e');pg.addColorStop(1,'#8a5a2a');g.fillStyle=pg;g.beginPath();g.moveTo(x,y+h*.15);g.lineTo(x+w,y);g.lineTo(x+w-(right?0:h*.2),y+h);g.lineTo(x+(right?h*.2:0),y+h*.95);g.closePath();g.fill();
  g.strokeStyle='#4a2c12';g.lineWidth=2;g.stroke();g.strokeStyle='rgba(74,44,18,.45)';g.lineWidth=1;g.beginPath();g.moveTo(x+6,y+h*.55);g.lineTo(x+w-6,y+h*.5);g.stroke();
  g.fillStyle='#2a1608';g.font=`800 ${Math.round(h*.46)}px ${getComputedStyle(document.body).getPropertyValue('--disp')||'serif'}`;g.textAlign=right?'right':'left';g.textBaseline='middle';g.fillText(txt,right?x+w-h*.35:x+h*.35,y+h*.46);
  if(sub){g.font=`700 ${Math.round(h*.3)}px Karla, sans-serif`;g.fillStyle='#4a2c12';g.textAlign=right?'left':'right';g.fillText(sub,right?x+h*.4:x+w-h*.4,y+h*.5)}g.restore()}
function drawHUD(g,W,H){if(!F)return;const nar=W<760,r=nar?Math.max(22,Math.min(30,W*.075)):Math.max(22,Math.min(46,H*.075,W*.06)),pad=8,ph=nar?22:Math.max(24,r*.8),pw=nar?Math.min(W*.47,r*4.6):Math.min(W*.44,r*6.2),by=nar?52+r*1.9:H-ph-pad-r*1.25,py=nar?by+r+8:H-ph-pad;HUDB=py+ph;
  for(const i of[0,1]){const f=F.f[i],right=i===1,x0=right?W-pad-pw:pad;plank(g,x0,py,pw,ph,f.g.name,`Lv ${f.g.lv}`,right);
    const sp=nar?2.3:2.5,bx1=right?W-pad-r*1.2:pad+r*1.2,bx2=right?bx1-r*sp:bx1+r*sp;bottle(g,bx1,by,r,f.hp/f.max,'#c0392b',`${Math.max(0,Math.round(f.hp))}`,'HEALTH');bottle(g,bx2,by,r,f.st/f.smax,'#2a6aa8',`${Math.round(f.st)}`,'STAMINA')}
  // the crowd's mood
  const cw=nar?Math.min(W*.5,220):Math.min(W*.34,260),cx=W/2-cw/2,cy=pad+2,ch=Math.max(12,r*.36);g.save();g.fillStyle='rgba(40,20,8,.55)';rr(g,cx-6,cy-4,cw+12,ch+20,8);g.fill();g.fillStyle='rgba(255,255,255,.15)';rr(g,cx,cy+14,cw,ch,ch/2);g.fill();
  const cg=g.createLinearGradient(cx,0,cx+cw,0);cg.addColorStop(0,'#e0b850');cg.addColorStop(1,'#ff5a2a');g.fillStyle=cg;rr(g,cx,cy+14,Math.max(ch,cw*F.crowd/100),ch,ch/2);g.fill();
  g.font='800 11px Karla, sans-serif';g.textAlign='center';g.fillStyle=F.crowd>=100?'#ffd977':'#f6ead2';g.fillText(F.crowd>=100?'THE CROWD DEMANDS FURY!':'THE CROWD',W/2,cy+9);g.restore()}
/* medallions: an arc around your fighter on wide screens, a tray on narrow ones */
let HUDB=0;
function placeMeds(){const box=$('#acts');if(!box||!F)return;const wide=innerWidth>=760&&innerHeight>=560;box.classList.toggle('arc',wide);if(!wide){$$('#acts button').forEach(b=>{b.style.left='';b.style.top=''});return}
  const c=$('#acv'),d=Math.min(2,devicePixelRatio||1),W=c.width/d,H=c.height/d,bs=$$('#acts button'),n=bs.length;if(!n)return;const cx=AX(FS[0].x),cy=H*.9-H*.24,R=CL(Math.max(H*.25,(n-1)*96/(Math.PI*.92)),150,250),span=Math.min(Math.PI*.92,(n-1)*96/R);
  bs.forEach((b,i)=>{const a=Math.PI*1.5+(n===1?0:(i/(n-1)-.5)*span);let x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R*.85;x=Math.max(36,Math.min(W-36,x));y=Math.max(70,y);b.style.left=x+'px';b.style.top=y+'px'})}
