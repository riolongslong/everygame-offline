/* ===================== WAYFARER: the parchment map and road scenes ===================== */
const MW=1000,MH=700;
function mkCv(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c}
function srng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return((s>>>0)%100000)/100000}}
const INK='#4a3520',INK2='rgba(74,53,32,.55)';
/* the land: coast on the west and the south-east, mountains in the north, the Elder Wood, the fens */
const COAST_W=[[0,0],[92,0],[70,60],[96,120],[84,190],[64,250],[88,320],[72,380],[96,440],[80,520],[104,600],[90,700],[0,700]];
const COAST_SE=[[1000,520],[960,540],[930,580],[952,630],[910,660],[860,700],[1000,700]];
const RIVER=[[560,96],[548,170],[520,240],[548,300],[566,380],[580,420],[612,480],[660,540],[720,600],[790,660],[840,700]];
function smoothPath(g,pts,close){g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length-1;i++){const mx=(pts[i][0]+pts[i+1][0])/2,my=(pts[i][1]+pts[i+1][1])/2;g.quadraticCurveTo(pts[i][0],pts[i][1],mx,my)}g.lineTo(...pts[pts.length-1]);if(close)g.closePath()}
function mountain(g,x,y,s,R){g.save();g.translate(x,y);const h=s*(1+R()*.5),w=s*1.1;
  g.fillStyle='rgba(120,92,58,.16)';g.beginPath();g.moveTo(-w,0);g.lineTo(-w*.1,-h);g.lineTo(w,0);g.closePath();g.fill();
  g.strokeStyle=INK;g.lineWidth=1.4;g.beginPath();g.moveTo(-w,0);g.lineTo(-w*.1,-h);g.lineTo(w,0);g.stroke();
  g.lineWidth=.8;g.strokeStyle=INK2;for(let i=1;i<6;i++){const t=i/6;g.beginPath();g.moveTo(-w*.1+(w*1.1)*t*.9,-h+h*t);g.lineTo(-w*.1+(w*1.1)*t*.9-s*.25,-h+h*t+s*.32);g.stroke()}
  g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.moveTo(-w*.1,-h);g.lineTo(-w*.32,-h*.72);g.lineTo(-w*.12,-h*.78);g.lineTo(w*.12,-h*.7);g.closePath();g.fill();g.restore()}
function treeGlyph(g,x,y,s,R,dark){g.fillStyle=dark?'rgba(60,82,40,.55)':'rgba(92,116,58,.45)';g.beginPath();g.arc(x,y-s*.9,s*.75,0,TAU2);g.fill();g.strokeStyle=INK;g.lineWidth=.9;g.beginPath();g.arc(x,y-s*.9,s*.75,Math.PI*.9,Math.PI*2.2);g.stroke();
  g.beginPath();g.moveTo(x,y-s*.2);g.lineTo(x,y+s*.2);g.stroke()}
function pine(g,x,y,s){g.fillStyle='rgba(50,72,44,.55)';g.beginPath();g.moveTo(x,y-s*1.8);g.lineTo(x+s*.6,y);g.lineTo(x-s*.6,y);g.closePath();g.fill();g.strokeStyle=INK;g.lineWidth=.8;g.stroke()}
const TAU2=Math.PI*2;
function paintMap(W,H,d){const c=mkCv(W*d,H*d),g=c.getContext('2d'),k=W/MW;g.scale(d*k,d*k);const R=srng(1312);
  // parchment
  const pg=g.createRadialGradient(MW/2,MH/2,80,MW/2,MH/2,MW*.7);pg.addColorStop(0,'#f3e4bf');pg.addColorStop(.7,'#e6cf9c');pg.addColorStop(1,'#c9a86c');g.fillStyle=pg;g.fillRect(0,0,MW,MH);
  for(let i=0;i<2400;i++){g.fillStyle=`rgba(${R()<.5?'110,80,40':'255,250,235'},${R()*.06})`;g.fillRect(R()*MW,R()*MH,R()*3+.5,R()*2+.5)}
  for(let i=0;i<9;i++){const x=R()*MW,y=R()*MH,r=30+R()*90,st=g.createRadialGradient(x,y,0,x,y,r);st.addColorStop(0,'rgba(150,110,60,.10)');st.addColorStop(1,'rgba(150,110,60,0)');g.fillStyle=st;g.fillRect(x-r,y-r,r*2,r*2)}
  // sea
  for(const C of[COAST_W,COAST_SE]){g.save();smoothPath(g,C,1);g.fillStyle='rgba(116,150,160,.42)';g.fill();g.clip();g.strokeStyle='rgba(60,90,100,.35)';g.lineWidth=1;
    for(let y=10;y<MH;y+=16)for(let x=0;x<MW;x+=44){const o=(y/16%2)*22;g.beginPath();g.moveTo(x+o,y);g.quadraticCurveTo(x+o+6,y-4,x+o+12,y);g.stroke()}g.restore();
    g.strokeStyle=INK;g.lineWidth=2;smoothPath(g,C.slice(1,-1),0);g.stroke();g.strokeStyle='rgba(74,53,32,.25)';g.lineWidth=7;smoothPath(g,C.slice(1,-1),0);g.stroke()}
  // fens around Blackfen
  for(let i=0;i<70;i++){const x=180+R()*170,y=560+R()*110;g.strokeStyle='rgba(60,80,60,.6)';g.lineWidth=1;g.beginPath();for(let j=-1;j<=1;j++){g.moveTo(x+j*2,y);g.lineTo(x+j*3.5,y-5-R()*3)}g.stroke();if(R()<.3){g.fillStyle='rgba(90,120,120,.25)';g.beginPath();g.ellipse(x+6,y+2,8,2.5,0,0,TAU2);g.fill()}}
  // river
  g.strokeStyle='rgba(80,120,140,.7)';g.lineWidth=3.2;smoothPath(g,RIVER,0);g.stroke();g.strokeStyle='rgba(200,225,230,.5)';g.lineWidth=1;smoothPath(g,RIVER,0);g.stroke();
  // the Elder Wood and other trees
  for(let i=0;i<170;i++){const a=R()*TAU2,rr=Math.sqrt(R());const x=700+Math.cos(a)*rr*140,y=270+Math.sin(a)*rr*80;if(Math.hypot(x-690,y-270)<26)continue;treeGlyph(g,x,y,7+R()*3,R,R()<.5)}
  for(let i=0;i<40;i++){const x=320+R()*200,y=150+R()*70;if(R()<.5)treeGlyph(g,x,y,6,R)}
  for(let i=0;i<30;i++){const x=750+R()*200,y=420+R()*90;treeGlyph(g,x,y,6,R)}
  // the Greyspine mountains
  const mts=[];for(let i=0;i<46;i++){const x=400+R()*560,y=45+R()*120+(x>780?40:0);if(Math.hypot(x-520,y-140)<40||Math.hypot(x-700,y-70)<34)continue;mts.push([x,y,14+R()*14])}
  mts.sort((a,b)=>a[1]-b[1]).forEach(m=>mountain(g,m[0],m[1],m[2],R));
  for(let i=0;i<10;i++){const x=200+R()*160,y=200+R()*70;mountain(g,x,y,8+R()*5,R)}
  for(let i=0;i<14;i++){pine(g,640+R()*120,80+R()*80,6)}
  // labels for places
  const lab=(t,x,y,sz,rot,col)=>{g.save();g.translate(x,y);g.rotate(rot||0);g.font=`italic 600 ${sz}px Fraunces, Georgia, serif`;g.textAlign='center';g.fillStyle=col||'rgba(74,53,32,.62)';g.fillText(t,0,0);g.restore()};
  lab('The Greyspine',700,175,20,-.05);lab('The Elder Wood',705,345,18,0);lab('Blackfen Mire',255,690,15,0);lab('The Grey Sea',40,470,18,-Math.PI/2,'rgba(40,70,80,.6)');lab('The Sunward Sea',940,680,15,-.5,'rgba(40,70,80,.6)');lab('The Golden Downs',330,530,15,0);
  // cartouche
  g.save();g.translate(150,40);g.fillStyle='rgba(243,228,191,.92)';g.strokeStyle=INK;g.lineWidth=1.5;g.beginPath();g.moveTo(-95,-24);g.lineTo(95,-24);g.quadraticCurveTo(108,0,95,24);g.lineTo(-95,24);g.quadraticCurveTo(-108,0,-95,-24);g.closePath();g.fill();g.stroke();
  g.font='700 21px Fraunces, Georgia, serif';g.textAlign='center';g.fillStyle=INK;g.fillText('The Amber Reach',0,7);g.restore();
  // compass rose
  g.save();g.translate(940,420);g.strokeStyle=INK;g.fillStyle=INK;g.lineWidth=1;g.beginPath();g.arc(0,0,22,0,TAU2);g.stroke();
  for(let i=0;i<8;i++){g.rotate(Math.PI/4);g.beginPath();g.moveTo(0,i%2?-14:-30);g.lineTo(4,0);g.lineTo(-4,0);g.closePath();i%2?g.stroke():g.fill()}g.font='700 12px Fraunces, serif';g.textAlign='center';g.fillText('N',0,-34);g.restore();
  // a border
  g.strokeStyle=INK;g.lineWidth=3;g.strokeRect(6,6,MW-12,MH-12);g.lineWidth=1;g.strokeRect(12,12,MW-24,MH-24);
  return c}
/* roads and towns, drawn on top every frame */
function roadPts(r){const A=TOWNS[r.a],B=TOWNS[r.b],mx=(A.x+B.x)/2,my=(A.y+B.y)/2,dx=B.x-A.x,dy=B.y-A.y,L=Math.hypot(dx,dy),h=((r.a.length*7+r.b.length*3)%5-2)*L*.06;
  return{A,B,cx:mx-dy/L*h,cy:my+dx/L*h}}
function roadAt(r,t,from){const P=roadPts(r),rev=from&&from!==r.a,u=rev?1-t:t;const x=(1-u)*(1-u)*P.A.x+2*(1-u)*u*P.cx+u*u*P.B.x,y=(1-u)*(1-u)*P.A.y+2*(1-u)*u*P.cy+u*u*P.B.y;return{x,y}}
function drawRoads(g,S,hi){for(const r of Object.values(ROADMAP)){const P=roadPts(r),on=hi&&(r.a===hi||r.b===hi),T=r.terr;
  g.save();g.lineCap='round';g.strokeStyle=on?'rgba(120,40,20,.9)':'rgba(96,64,32,.62)';g.lineWidth=T==='road'?(on?4:3):(on?3:2.2);
  g.setLineDash(T==='road'?[]:T==='pass'?[2,5]:T==='marsh'?[7,4,2,4]:[8,5]);g.beginPath();g.moveTo(P.A.x,P.A.y);g.quadraticCurveTo(P.cx,P.cy,P.B.x,P.B.y);g.stroke();g.restore();
  const showD=S&&(rank(S,'college')>=1||S.visited&&S.visited[r.a]&&S.visited[r.b]);
  if(on||showD){const m=roadAt(r,.5);g.fillStyle='rgba(243,228,191,.9)';g.strokeStyle='rgba(74,53,32,.6)';g.lineWidth=1;g.beginPath();g.roundRect(m.x-16,m.y-9,32,18,8);g.fill();g.stroke();
    g.fillStyle=INK;g.font='700 11px Karla, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText((S?travelDays(S,r):r.days)+'d'+(showD&&r.danger?' '+'☠'.repeat(Math.min(3,r.danger)):''),m.x,m.y+.5)}}}
function townGlyph(g,T,s){const x=T.x,y=T.y;g.save();g.translate(x,y);g.scale(s,s);g.strokeStyle=INK;g.lineWidth=1.4;g.fillStyle='#f6ead0';
  if(T.cap){for(const[dx,h]of[[-12,18],[12,18],[0,26]]){g.beginPath();g.rect(dx-5,-h,10,h);g.fill();g.stroke();g.beginPath();g.moveTo(dx-6,-h);g.lineTo(dx,-h-8);g.lineTo(dx+6,-h);g.closePath();g.fillStyle='#b8452e';g.fill();g.stroke();g.fillStyle='#f6ead0'}
    g.beginPath();g.rect(-16,-10,32,10);g.fill();g.stroke()}
  else if(T.size>=2){g.beginPath();g.rect(-10,-16,20,16);g.fill();g.stroke();g.beginPath();g.moveTo(-12,-16);g.lineTo(0,-26);g.lineTo(12,-16);g.closePath();g.fillStyle='#8a5a3a';g.fill();g.stroke();g.fillStyle='#f6ead0';g.beginPath();g.rect(10,-10,10,10);g.fill();g.stroke()}
  else{for(const dx of[-7,6]){g.beginPath();g.rect(dx-5,-9,10,9);g.fill();g.stroke();g.beginPath();g.moveTo(dx-6,-9);g.lineTo(dx,-15);g.lineTo(dx+6,-9);g.closePath();g.fillStyle='#9a6a3a';g.fill();g.stroke();g.fillStyle='#f6ead0'}}
  if(T.port){g.strokeStyle=INK;g.beginPath();g.moveTo(-26,2);g.lineTo(-14,2);g.stroke();g.beginPath();g.moveTo(-20,2);g.lineTo(-20,-12);g.stroke();g.fillStyle='#f6ead0';g.beginPath();g.moveTo(-20,-12);g.lineTo(-13,-3);g.lineTo(-20,-3);g.closePath();g.fill();g.stroke()}
  g.restore()}
function drawTowns(g,S,sel){for(const [id,T] of Object.entries(TOWNS)){const here=S&&S.at===id&&!S.trip,s=T.cap?1.15:1;
  if(here){g.fillStyle='rgba(214,140,40,.28)';g.beginPath();g.arc(T.x,T.y-8,30,0,TAU2);g.fill()}
  if(sel===id){g.strokeStyle='rgba(160,40,20,.85)';g.lineWidth=2.5;g.setLineDash([4,3]);g.beginPath();g.arc(T.x,T.y-8,28,0,TAU2);g.stroke();g.setLineDash([])}
  townGlyph(g,T,s);g.font=`${T.cap?'700 17px':'600 14px'} Fraunces, Georgia, serif`;g.textAlign='center';g.textBaseline='alphabetic';g.lineWidth=4;g.strokeStyle='rgba(243,228,191,.95)';g.strokeText(T.n,T.x,T.y+17);g.fillStyle=INK;g.fillText(T.n,T.x,T.y+17);
  const gs=Object.keys(GUILDS).find(k=>GUILDS[k].town===id);if(gs){g.font='13px serif';g.fillText(GUILDS[gs].ic,T.x+(T.cap?26:20),T.y-14)}
  if(S&&S.props&&S.props[id]){g.font='12px serif';g.fillText('🏠',T.x-(T.cap?26:20),T.y-14)}
  if(S&&S.quests&&S.quests.some(q=>q.to===id)){g.fillStyle='#b8452e';g.beginPath();g.arc(T.x+14,T.y+22,4.5,0,TAU2);g.fill()}}}
function drawCaravan(g,x,y,S,t){g.save();g.translate(x,y);const bob=Math.sin(t*8)*1.2,R=S.ride;g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(0,4,15,4,0,0,TAU2);g.fill();g.translate(0,bob);
  g.strokeStyle=INK;g.lineWidth=1.4;g.fillStyle='#6b4a2a';
  const wheel=(wx,r)=>{g.fillStyle='#3a2616';g.beginPath();g.arc(wx,-r,r,0,TAU2);g.fill();g.strokeStyle='#d8c090';g.lineWidth=.8;g.beginPath();g.moveTo(wx-r*.7,-r);g.lineTo(wx+r*.7,-r);g.moveTo(wx,-r*1.7);g.lineTo(wx,-r*.3);g.stroke();g.strokeStyle=INK;g.lineWidth=1.4};
  const beast=(bx,ox)=>{g.fillStyle=ox?'#7a5a3a':'#5a3a22';g.beginPath();g.ellipse(bx,-9,7,3.6,0,0,TAU2);g.fill();g.fillRect(bx-5,-7,1.6,7);g.fillRect(bx+3.5,-7,1.6,7);g.beginPath();g.moveTo(bx+5,-11);g.lineTo(bx+9,-15);g.lineTo(bx+11,-13);g.lineTo(bx+7,-8);g.fill()};
  if(R==='foot'){g.fillStyle='#3a2616';g.beginPath();g.arc(0,-17,3,0,TAU2);g.fill();g.fillRect(-2,-14,4,8);g.fillRect(-2.5,-6,1.6,6);g.fillRect(1,-6,1.6,6);g.fillStyle='#8a6a3a';g.fillRect(-6,-14,4,6);g.strokeStyle='#5a3a22';g.beginPath();g.moveTo(4,-14);g.lineTo(6,0);g.stroke()}
  else if(R==='mule'||R==='horse'){beast(-2,0);g.fillStyle='#8a6a3a';g.fillRect(-6,-15,7,4);if(R==='horse'){g.fillStyle='#3a2616';g.beginPath();g.arc(-2,-19,2.6,0,TAU2);g.fill()}}
  else{const big=R==='wagon';beast(big?12:10,big);g.fillStyle='#8a5a32';g.fillRect(-12,-15,big?20:16,7);if(big){g.fillStyle='#efe2c0';g.beginPath();g.moveTo(-12,-15);g.quadraticCurveTo(-2,-27,8,-15);g.closePath();g.fill();g.stroke()}wheel(-8,4.5);wheel(big?4:2,4.5)}
  g.fillStyle='#b8452e';g.strokeStyle=INK;g.lineWidth=1.3;g.beginPath();g.moveTo(-4,-34);g.lineTo(-4,-18);g.stroke();g.beginPath();g.moveTo(-4,-34);g.lineTo(8,-30);g.lineTo(-4,-26);g.closePath();g.fill();g.stroke();g.restore()}
/* little painted scenes for road encounters */
const SCN={};
function scene(k){if(SCN[k])return SCN[k];const W=480,H=200,c=mkCv(W,H),g=c.getContext('2d'),R=srng(k.length*977+7);
  const night=['wolves','bandits'].includes(k),storm=k==='storm';
  const sky=g.createLinearGradient(0,0,0,H);if(storm){sky.addColorStop(0,'#3d4652');sky.addColorStop(1,'#7c8a8e')}else if(night){sky.addColorStop(0,'#24284a');sky.addColorStop(.6,'#a05a4a');sky.addColorStop(1,'#e3a15c')}else{sky.addColorStop(0,'#9cc2d6');sky.addColorStop(1,'#f2dfb0')}
  g.fillStyle=sky;g.fillRect(0,0,W,H);
  if(!storm){g.fillStyle=night?'rgba(255,220,160,.85)':'rgba(255,250,220,.9)';g.beginPath();g.arc(W*.78,H*.32,night?14:22,0,TAU2);g.fill()}
  const hill=(y,col,amp)=>{g.fillStyle=col;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=20)g.lineTo(x,y+Math.sin(x*.013+y)*amp+Math.sin(x*.041)*amp*.4);g.lineTo(W,H);g.fill()};
  hill(H*.55,night?'#3b3550':'#8aa06a',14);hill(H*.7,night?'#2a2638':'#6f8a4e',10);
  const sil=night?'#141020':'#2c2418';g.fillStyle=sil;g.strokeStyle=sil;
  const tree=(x,y,s)=>{g.beginPath();g.moveTo(x,y-s*3);g.lineTo(x+s,y);g.lineTo(x-s,y);g.fill();g.fillRect(x-s*.12,y,s*.24,s*.5)};
  const man=(x,y,s,hood,wpn)=>{g.beginPath();g.arc(x,y-s*2.9,s*.42,0,TAU2);g.fill();if(hood){g.beginPath();g.moveTo(x-s*.55,y-s*2.6);g.lineTo(x,y-s*3.6);g.lineTo(x+s*.55,y-s*2.6);g.fill()}
    g.beginPath();g.moveTo(x-s*.6,y-s*2.4);g.lineTo(x+s*.6,y-s*2.4);g.lineTo(x+s*.5,y-s);g.lineTo(x-s*.5,y-s);g.fill();g.lineWidth=s*.32;g.beginPath();g.moveTo(x-s*.25,y-s);g.lineTo(x-s*.35,y);g.moveTo(x+s*.25,y-s);g.lineTo(x+s*.35,y);g.stroke();
    if(wpn){g.lineWidth=s*.14;g.beginPath();g.moveTo(x+s*.5,y-s*2.2);g.lineTo(x+s*1.4,y-s*3.6);g.stroke()}};
  const horse=(x,y,s)=>{g.beginPath();g.ellipse(x,y-s*1.5,s*1.2,s*.5,0,0,TAU2);g.fill();g.lineWidth=s*.22;for(const d of[-.8,-.5,.6,.9]){g.beginPath();g.moveTo(x+d*s,y-s*1.2);g.lineTo(x+d*s,y);g.stroke()}g.beginPath();g.moveTo(x+s*1,y-s*1.8);g.lineTo(x+s*1.5,y-s*2.5);g.lineTo(x+s*1.8,y-s*2.3);g.lineTo(x+s*1.2,y-s*1.4);g.fill();man(x,y-s*1.6,s*.55)};
  const ground=H*.86;
  for(let i=0;i<14;i++)tree(R()*W,H*.62+R()*30,6+R()*6);
  if(k==='bandits'){for(let i=0;i<5;i++)man(140+i*48,ground,12+R()*3,i%2,1);}
  if(k==='wolves'){for(let i=0;i<9;i++){const x=40+R()*400,y=H*.6+R()*50;g.fillStyle='#ffd36a';g.beginPath();g.arc(x,y,2.2,0,TAU2);g.arc(x+7,y,2.2,0,TAU2);g.fill()}g.fillStyle=sil;
    g.beginPath();g.moveTo(180,ground);g.lineTo(190,ground-22);g.lineTo(230,ground-26);g.lineTo(250,ground-38);g.lineTo(258,ground-30);g.lineTo(252,ground-18);g.lineTo(256,ground);g.lineTo(246,ground);g.lineTo(238,ground-14);g.lineTo(200,ground-14);g.lineTo(196,ground);g.fill()}
  if(k==='storm'){g.strokeStyle='rgba(220,230,240,.55)';g.lineWidth=1.2;for(let i=0;i<140;i++){const x=R()*W,y=R()*H;g.beginPath();g.moveTo(x,y);g.lineTo(x-6,y+16);g.stroke()}g.strokeStyle='#fff8c0';g.lineWidth=2.5;g.beginPath();g.moveTo(300,10);g.lineTo(286,60);g.lineTo(300,62);g.lineTo(280,120);g.stroke()}
  if(k==='wheel'||k==='peddler'){g.fillStyle=sil;g.fillRect(170,ground-40,110,24);g.lineWidth=4;g.strokeStyle=sil;g.beginPath();g.arc(190,ground-10,12,0,TAU2);g.stroke();
    if(k==='wheel'){g.save();g.translate(270,ground-6);g.rotate(.9);g.beginPath();g.arc(0,0,12,0,TAU2);g.stroke();g.restore()}else{g.beginPath();g.arc(265,ground-10,12,0,TAU2);g.stroke();man(320,ground,12,1)}}
  if(k==='traveller'){man(240,ground,13,1);g.strokeStyle=sil;g.lineWidth=2;g.beginPath();g.moveTo(258,ground);g.lineTo(254,ground-44);g.stroke();g.fillStyle='#8a8070';g.fillRect(210,ground-20,14,20)}
  if(k==='ruins'){g.fillStyle='#8a8070';for(const[x,h]of[[150,70],[200,40],[260,90],[320,30]]){g.fillRect(x,ground-h,24,h);g.fillStyle='#6e6658';g.fillRect(x,ground-h,24,5);g.fillStyle='#8a8070'}g.beginPath();g.arc(272,ground-90,10,Math.PI,0);g.fill()}
  if(k==='herbs'){for(let i=0;i<60;i++){const x=R()*W,y=ground-R()*30;g.fillStyle=['#f2e36a','#e8f0f0','#c878c8'][i%3];g.beginPath();g.arc(x,y,2.6,0,TAU2);g.fill()}}
  if(k==='patrol'){for(let i=0;i<3;i++)horse(150+i*90,ground,14);g.fillStyle='#3f6f8f';g.fillRect(280,ground-70,3,30);g.fillRect(283,ground-70,16,10)}
  if(k==='toll'){g.fillStyle=sil;g.fillRect(300,ground-50,60,50);g.beginPath();g.moveTo(294,ground-50);g.lineTo(330,ground-72);g.lineTo(366,ground-50);g.fill();g.fillRect(120,ground-30,180,6);g.fillStyle='#b8452e';for(let x=130;x<290;x+=30)g.fillRect(x,ground-30,14,6);man(380,ground,12)}
  g.fillStyle='rgba(30,20,10,.25)';g.fillRect(0,ground,W,H-ground);
  // a vignette and a paper edge
  const v=g.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,W*.65);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(40,25,10,.55)');g.fillStyle=v;g.fillRect(0,0,W,H);
  return SCN[k]=c.toDataURL('image/jpeg',.85)}
