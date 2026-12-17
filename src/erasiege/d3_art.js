setStyle({ol:.6,olc:'#111111',shade:'flat',head:1.7,limb:1.28,torso:1.15});
/* ===================== ERA SIEGE: drawing ===================== */
const SIDEC=[{main:'#2f5fa8',trim:'#e0c060',flag:'#2f5fa8'},{main:'#a8322a',trim:'#e8e0c8',flag:'#a8322a'}];
function rngA(s){let x=s>>>0||3;return()=>{x=(x*1664525+1013904223)>>>0;return x/4294967296}}
/* ---------- the land, one wide canvas per era ---------- */
function paintLand(era,S,H,d){const E=ERAS[era],W=Math.round((WORLD+200)*S),c=mkC(W*d,H*d),g=c.getContext('2d');g.scale(d,d);const R=rngA(era*97+5),gy=GROUND_Y(H);
  const sky=g.createLinearGradient(0,0,0,gy);sky.addColorStop(0,E.sky[0]);sky.addColorStop(1,E.sky[1]);g.fillStyle=sky;g.fillRect(0,0,W,H);
  g.fillStyle='rgba(255,250,230,.9)';g.beginPath();g.arc(W*.62,H*.16,H*.05,0,TAU);g.fill();
  for(let i=0;i<9;i++){const cx=R()*W,cy=H*(.08+R()*.2);g.fillStyle=era===4?'rgba(200,205,215,.7)':'rgba(255,255,255,.75)';g.beginPath();g.ellipse(cx,cy,H*.11,H*.03,0,0,TAU);g.ellipse(cx+H*.05,cy-H*.02,H*.07,H*.03,0,0,TAU);g.fill()}
  // far range
  g.fillStyle=E.far;g.beginPath();g.moveTo(0,gy);for(let x=0;x<=W;x+=12)g.lineTo(x,gy-H*(.3+.1*Math.sin(x/W*9+era)+.05*Math.sin(x/W*31)));g.lineTo(W,gy);g.fill();
  if(era===0){g.fillStyle='#8a7a70';g.beginPath();g.moveTo(W*.42,gy-H*.06);g.lineTo(W*.52,gy-H*.5);g.lineTo(W*.56,gy-H*.5);g.lineTo(W*.66,gy-H*.06);g.fill();g.fillStyle='#e05a2a';g.beginPath();g.ellipse(W*.54,gy-H*.5,W*.02,H*.012,0,0,TAU);g.fill();g.fillStyle='rgba(120,110,110,.5)';for(let i=0;i<5;i++){g.beginPath();g.arc(W*.54+i*12,gy-H*(.56+i*.05),H*(.03+i*.01),0,TAU);g.fill()}}
  if(era===1){g.fillStyle=shade(E.far,.85);for(let k=0;k<2;k++){const x=W*(.3+k*.42),b=gy-H*.2;for(let i=0;i<4;i++){g.fillRect(x-H*(.12-i*.025),b-H*(i+1)*.045,H*(.24-i*.05),H*.045)}}}
  if(era===2){g.fillStyle=shade(E.far,.8);for(const x of[W*.28,W*.7]){const b=gy-H*.22;g.fillRect(x-H*.08,b-H*.12,H*.16,H*.12);for(let i=0;i<4;i++)g.fillRect(x-H*.08+i*H*.045,b-H*.14,H*.025,H*.02);g.fillRect(x-H*.11,b-H*.2,H*.04,H*.2);g.fillRect(x+H*.07,b-H*.2,H*.04,H*.2)}}
  if(era===3){for(const x of[W*.25,W*.55,W*.82]){const b=gy-H*.18;g.fillStyle=shade(E.far,.8);g.beginPath();g.moveTo(x-H*.03,b);g.lineTo(x-H*.02,b-H*.12);g.lineTo(x+H*.02,b-H*.12);g.lineTo(x+H*.03,b);g.fill();g.strokeStyle=shade(E.far,.7);g.lineWidth=3;for(let a=0;a<4;a++){const an=a*Math.PI/2+.4;g.beginPath();g.moveTo(x,b-H*.12);g.lineTo(x+Math.cos(an)*H*.07,b-H*.12+Math.sin(an)*H*.07);g.stroke()}}}
  if(era===4){g.fillStyle=shade(E.far,.75);for(const x of[W*.2,W*.5,W*.78]){const b=gy-H*.2;g.fillRect(x,b-H*.1,H*.16,H*.1);g.fillRect(x+H*.02,b-H*.22,H*.025,H*.12);g.fillRect(x+H*.08,b-H*.18,H*.025,H*.08);g.fillStyle='rgba(140,140,150,.5)';g.beginPath();g.arc(x+H*.035,b-H*.25,H*.03,0,TAU);g.arc(x+H*.06,b-H*.3,H*.04,0,TAU);g.fill();g.fillStyle=shade(E.far,.75)}}
  // hills
  for(let L=0;L<2;L++){g.fillStyle=E.hills[L];g.beginPath();g.moveTo(0,gy);for(let x=0;x<=W;x+=10)g.lineTo(x,gy-H*(.12-L*.05)-H*.05*Math.sin(x/W*(6+L*5)+L*2+era));g.lineTo(W,gy);g.fill()}
  // trees by era
  for(let i=0;i<26;i++){const x=R()*W,y=gy-H*.04-R()*H*.05,h=H*(.06+R()*.05);if(era===0){g.strokeStyle='#5a4028';g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+3,y-h*.6,x+1,y-h);g.stroke();g.fillStyle='#4a7a3a';for(let k=0;k<5;k++){g.beginPath();g.ellipse(x+1+Math.cos(k*1.3)*h*.25,y-h+Math.sin(k*1.3)*h*.08,h*.28,h*.06,k*1.3,0,TAU);g.fill()}}
    else if(era===1){g.fillStyle='#6a5a3a';g.fillRect(x-1,y-h*.5,2,h*.5);g.fillStyle='#7a8a5a';g.beginPath();g.ellipse(x,y-h*.62,h*.3,h*.2,0,0,TAU);g.fill()}
    else if(era===4&&R()<.5){g.fillStyle='#6a6a62';g.fillRect(x,y-h*.4,h*.6,h*.4)}
    else{g.fillStyle='#5a4028';g.fillRect(x-1.5,y-h*.45,3,h*.45);g.fillStyle=era===3?'#6a8a4a':'#4a7a3a';g.beginPath();g.arc(x,y-h*.6,h*.28,0,TAU);g.arc(x-h*.15,y-h*.5,h*.2,0,TAU);g.arc(x+h*.15,y-h*.5,h*.2,0,TAU);g.fill()}}
  // ground
  const gg=g.createLinearGradient(0,gy-4,0,H);gg.addColorStop(0,E.ground[0]);gg.addColorStop(1,E.ground[1]);g.fillStyle=gg;g.fillRect(0,gy-4,W,H-gy+4);
  g.fillStyle=shade(E.ground[0],.82);g.fillRect(0,gy-2,W,H*.035);g.fillStyle=shade(E.ground[0],1.1);for(let i=0;i<W/6;i++)g.fillRect(R()*W,gy+R()*(H-gy),2+R()*3,1.5);
  g.strokeStyle=shade(E.ground[0],.75);g.lineWidth=1;for(let i=0;i<W/14;i++){const x=R()*W;g.beginPath();g.moveTo(x,gy-3);g.lineTo(x+(R()-.5)*3,gy-7-R()*5);g.stroke()}
  if(era===4){g.fillStyle='rgba(60,60,60,.35)';g.fillRect(0,gy+H*.01,W,H*.015)}
  return{c,W}}
const GROUND_Y=H=>H*(innerWidth<700?.86:.8);
/* ---------- bases ---------- */
function drawBase(g,era,side,hpf,t){const col=SIDEC[side];// drawn facing the enemy (to the right); flipped by the caller for side 1
  const st=['#8a7a68','#c8b48a','#a8a8a8','#a89a80','#8a8e8a'][era];
  if(era===0){// a rock outcrop with a cave and hide tents
    g.fillStyle='#7a6a5a';g.beginPath();g.moveTo(-70,0);g.quadraticCurveTo(-72,-70,-35,-100);g.quadraticCurveTo(0,-118,25,-88);g.quadraticCurveTo(45,-50,40,0);g.fill();g.fillStyle='#6a5a4a';g.beginPath();g.moveTo(-55,0);g.quadraticCurveTo(-40,-60,-10,-70);g.quadraticCurveTo(-30,-30,-30,0);g.fill();
    g.fillStyle='#2a1a10';g.beginPath();g.ellipse(-2,-2,18,26,0,Math.PI,TAU);g.fill();const f=Math.sin(t*10)*2;g.fillStyle='#ff9a2a';g.beginPath();g.moveTo(-6,0);g.quadraticCurveTo(-2+f,-14,2,0);g.fill();
    g.fillStyle='#b8946a';g.beginPath();g.moveTo(20,0);g.lineTo(32,-24);g.lineTo(46,0);g.fill();g.strokeStyle='#5a3a20';g.lineWidth=1.5;g.beginPath();g.moveTo(32,-24);g.lineTo(30,-30);g.moveTo(32,-24);g.lineTo(35,-30);g.stroke()}
  else if(era===1){// mud-brick fort with a gate tower
    g.fillStyle=st;g.fillRect(-60,-70,70,70);g.fillStyle=shade(st,.85);g.fillRect(10,-50,30,50);g.fillStyle=shade(st,1.08);for(let i=0;i<7;i++)g.fillRect(-60+i*10,-78,6,8);g.fillRect(10,-56,30,6);
    g.fillStyle='#4a3420';g.fillRect(16,-30,18,30);g.fillStyle=shade(st,.7);for(let i=0;i<3;i++)g.fillRect(-48+i*18,-50,6,10)}
  else if(era===2){// stone keep with towers
    g.fillStyle=st;g.fillRect(-64,-96,42,96);g.fillRect(-26,-66,56,66);g.fillStyle=shade(st,.85);g.fillRect(28,-84,20,84);for(let i=0;i<5;i++){g.fillStyle=shade(st,1.05);g.fillRect(-64+i*9,-104,6,8)}for(let i=0;i<3;i++)g.fillRect(28+i*7,-92,5,8);
    g.strokeStyle=shade(st,.75);g.lineWidth=.8;for(let y=-90;y<0;y+=8){g.beginPath();g.moveTo(-64,y);g.lineTo(-22,y);g.stroke()}g.fillStyle='#2a1a10';g.beginPath();g.moveTo(-6,0);g.lineTo(-6,-24);g.arc(6,-24,12,Math.PI,0);g.lineTo(18,0);g.fill();g.fillStyle='#1a1a1a';g.fillRect(-50,-70,5,10);g.fillRect(-36,-70,5,10)}
  else if(era===3){// earth-and-brick star fort
    g.fillStyle='#7a6a4a';g.beginPath();g.moveTo(-70,0);g.lineTo(-62,-58);g.lineTo(28,-58);g.lineTo(46,0);g.fill();g.fillStyle=st;g.fillRect(-60,-80,60,24);g.fillStyle=shade(st,.85);g.fillRect(-60,-80,60,4);g.fillStyle='#e8e0d0';g.fillRect(-44,-96,26,16);g.fillStyle='#8a3a2a';g.beginPath();g.moveTo(-48,-96);g.lineTo(-31,-108);g.lineTo(-14,-96);g.fill();
    g.fillStyle='#3a2a1a';g.fillRect(6,-24,22,24)}
  else{// concrete bunker
    g.fillStyle=st;g.beginPath();g.moveTo(-70,0);g.lineTo(-66,-64);g.quadraticCurveTo(-20,-84,30,-60);g.lineTo(44,0);g.fill();g.fillStyle=shade(st,.8);g.fillRect(-60,-46,90,6);g.fillStyle='#1a1a1a';g.fillRect(-20,-40,40,5);
    g.fillStyle='#5a5e5a';g.fillRect(-58,-100,8,40);g.strokeStyle='#3a3e3a';g.lineWidth=1.4;g.beginPath();g.moveTo(-54,-100);g.lineTo(-54,-114);g.stroke();g.fillStyle='#e04a3a';g.beginPath();g.arc(-54,-115,2.2+Math.sin(t*5)*.6,0,TAU);g.fill()}
  // flag
  const fx=era===0?-30:era===2?-44:era===4?-30:-24,fy=era===0?-112:era===2?-104:era===3?-108:era===4?-84:-78;g.strokeStyle='#3a2a1a';g.lineWidth=1.6;g.beginPath();g.moveTo(fx,fy);g.lineTo(fx,fy-30);g.stroke();
  const wv=Math.sin(t*4)*2;g.fillStyle=col.flag;g.beginPath();g.moveTo(fx,fy-30);g.quadraticCurveTo(fx+10,fy-28+wv,fx+20,fy-26);g.lineTo(fx+20,fy-16);g.quadraticCurveTo(fx+10,fy-18+wv,fx,fy-18);g.fill();g.fillStyle=col.trim;g.beginPath();g.arc(fx+9,fy-23,2.5,0,TAU);g.fill();
  // damage: smoke and cracks
  if(hpf<.6){g.strokeStyle='rgba(30,20,10,.6)';g.lineWidth=1.2;g.beginPath();g.moveTo(-40,-60);g.lineTo(-34,-46);g.lineTo(-38,-36);g.moveTo(-10,-40);g.lineTo(-4,-30);g.stroke()}
  if(hpf<.35){for(let i=0;i<3;i++){const k=(t*.4+i/3)%1;g.fillStyle=`rgba(60,55,50,${.5*(1-k)})`;g.beginPath();g.arc(-30+i*10+k*8,-90-k*40,6+k*10,0,TAU);g.fill()}}}
/* turrets on the wall */
function drawTurret(g,era,idx,ang,fire,t){g.save();// origin at the mount, facing right
  g.fillStyle='#4a3a2a';g.fillRect(-7,-2,14,5);const metal=['#8a7a68','#c08a4a','#9aa2aa','#4a4a4a','#5a6058'][era];g.rotate(-Math.max(-.6,Math.min(.9,ang||0)));
  if(era===0){if(idx===2){g.strokeStyle='#6a4a2a';g.lineWidth=2.4;g.beginPath();g.moveTo(-6,0);g.lineTo(10,-10);g.stroke();g.fillStyle='#8a8478';g.beginPath();g.arc(11,-11,3.4,0,TAU);g.fill()}else{g.fillStyle='#7a5a3a';g.fillRect(-4,-4,14,4);g.fillStyle=idx?'#c8c0b0':'#8a8478';g.beginPath();g.arc(11,-2,idx?2:2.4,0,TAU);g.fill()}}
  else if(era===1||era===2){if(idx===0){bow(g,[4,-2],0,14,.5,'#6a4024');g.strokeStyle='#5a3c20';g.lineWidth=.8;g.beginPath();g.moveTo(-4,-2);g.lineTo(12,-2);g.stroke()}else if(idx===1){g.fillStyle='#6a4a2a';g.fillRect(-6,-4,20,4);g.strokeStyle='#4a2a14';g.lineWidth=1.8;g.beginPath();g.moveTo(10,-12);g.quadraticCurveTo(4,-2,10,8);g.stroke()}else{g.fillStyle='#6a4a2a';g.fillRect(-6,-3,10,6);g.strokeStyle='#5a3a20';g.lineWidth=2;g.beginPath();g.moveTo(0,0);g.lineTo(14,-14);g.stroke();g.fillStyle='#3a2a1a';g.beginPath();g.arc(15,-15,3.4,0,TAU);g.fill();if(era===1){g.fillStyle='#ff8a2a';g.beginPath();g.arc(15,-17,1.6,0,TAU);g.fill()}}}
  else{const L=[16,20,12][idx],Wd=[2.6,4.4,7][idx];g.fillStyle=metal;rr(g,-4,-Wd/2-2,L+4,Wd,Wd/2);g.fill();g.fillStyle=shade(metal,.7);g.fillRect(-6,-6,8,8);if(era===4&&idx===2){for(let i=0;i<3;i++){g.fillStyle='#6a6e66';g.fillRect(-2,-8+i*3.4,16,2.6)}}}
  if(fire>0){g.fillStyle=`rgba(255,220,120,${fire*5})`;g.beginPath();g.arc(era>=3?20:14,-2,5,0,TAU);g.fill()}
  g.restore()}
/* ---------- the armies ---------- */
const LOOKS_U={
 club:(c)=>({skin:'#c98e66',hair:'#3a2414',beard:'#3a2414',tunic:'#8a6a40',arms:'#c98e66',legs:'#c98e66',boots:'#6a4a2a',belt:'#4a3220',skirt:c.main,skirtLen:6,trim:c.trim,helm:'long'}),
 sling:(c)=>({skin:'#b57a52',hair:'#2a1a10',tunic:'#a08050',arms:'#b57a52',legs:'#b57a52',boots:'#6a4a2a',belt:'#4a3220',skirt:c.main,skirtLen:5,trim:c.trim,helm:'mohawk'}),
 mammoth:(c)=>({skin:'#c98e66',hair:'#3a2414',beard:'#3a2414',tunic:'#8a6a40',arms:'#c98e66',legs:'#8a6a40',boots:'#6a4a2a',belt:'#4a3220',skirt:c.main,skirtLen:5,trim:c.trim,helm:'long'}),
 hoplite:(c)=>({skin:'#d09a72',hair:'#2a1a10',tunic:c.main,arms:'#d09a72',legs:'#d09a72',boots:'#6a4a2a',belt:'#6a4024',skirt:c.main,skirtLen:6,trim:c.trim,helm:'great',metal:'#c08a4a',plume:c.main,chest:'#c08a4a',greaves:'#c08a4a'}),
 archer:(c)=>({skin:'#d09a72',hair:'#2a1a10',tunic:c.main,arms:'#d09a72',legs:'#d09a72',boots:'#6a4a2a',belt:'#6a4024',skirt:shade(c.main,.8),skirtLen:7,trim:c.trim,helm:'hood',hood:shade(c.main,.7)}),
 chariot:(c)=>({skin:'#d09a72',hair:'#2a1a10',tunic:c.main,arms:'#d09a72',legs:'#d09a72',boots:'#6a4a2a',belt:'#6a4024',skirt:c.main,skirtLen:6,trim:c.trim,helm:'kettle',metal:'#c08a4a'}),
 sword:(c)=>({skin:'#e6b58e',hair:'#4a3220',tunic:c.main,arms:'#9aa2aa',legs:'#5a5a5a',boots:'#3a3a3a',belt:'#3a2414',skirt:c.main,skirtLen:7,trim:c.trim,helm:'nasal',metal:'#9aa2aa',chest:'#9aa2aa',greaves:'#9aa2aa'}),
 xbow:(c)=>({skin:'#e6b58e',hair:'#4a3220',tunic:c.main,arms:shade(c.main,.8),legs:'#5a4a3a',boots:'#3a2a1a',belt:'#3a2414',skirt:c.main,skirtLen:7,trim:c.trim,helm:'kettle',metal:'#9aa2aa'}),
 knight:(c)=>({skin:'#e6b58e',hair:'#4a3220',tunic:c.main,arms:'#b8c0c8',legs:'#b8c0c8',boots:'#6a6e72',belt:'#3a2414',skirt:c.main,skirtLen:6,trim:c.trim,helm:'great',metal:'#b8c0c8',plume:c.trim,chest:'#b8c0c8',greaves:'#b8c0c8',bracers:'#b8c0c8'}),
 grenadier:(c)=>({skin:'#e6b58e',hair:'#4a3220',tunic:c.main,arms:c.main,legs:'#e8e0d0',boots:'#1a1a1a',belt:'#e8e0d0',skirt:null,trim:c.trim,helm:'hair',hat:'mitre'}),
 rifle:(c)=>({skin:'#e6b58e',hair:'#4a3220',tunic:c.main,arms:c.main,legs:'#e8e0d0',boots:'#1a1a1a',belt:'#e8e0d0',skirt:null,trim:c.trim,helm:'hair',hat:'tricorn'}),
 cannon:(c)=>({skin:'#e6b58e',hair:'#4a3220',tunic:c.main,arms:c.main,legs:'#e8e0d0',boots:'#1a1a1a',belt:'#e8e0d0',skirt:null,trim:c.trim,helm:'hair',hat:'tricorn'}),
 trooper:(c)=>({skin:'#d09a72',hair:'#2a1a10',tunic:shade(c.main,.6),arms:shade(c.main,.6),legs:shade(c.main,.5),boots:'#1a1a1a',belt:'#2a2a2a',skirt:null,trim:c.trim,helm:'kettle',metal:'#5a6a4a',chest:'#4a5a3a'}),
 rocket:(c)=>({skin:'#b57a52',hair:'#2a1a10',tunic:shade(c.main,.6),arms:shade(c.main,.6),legs:shade(c.main,.5),boots:'#1a1a1a',belt:'#2a2a2a',skirt:null,trim:c.trim,helm:'kettle',metal:'#5a6a4a'}),
 tank:(c)=>({})};
const LCACHE={};function lookU(id,side){const k=id+side;return LCACHE[k]||(LCACHE[k]=LOOKS_U[id](SIDEC[side]))}
function hatExtra(g,P,L){if(!L.hat)return;const[x,y]=P.hd;if(L.hat==='tricorn'){g.fillStyle='#1a1a1a';g.beginPath();g.moveTo(x-6,y-2.6);g.quadraticCurveTo(x,y-9,x+6,y-2.6);g.quadraticCurveTo(x,y-4.4,x-6,y-2.6);g.fill();g.fillStyle=L.trim;g.fillRect(x-5.5,y-3.2,11,.8)}
  else if(L.hat==='mitre'){g.fillStyle=L.tunic;g.beginPath();g.moveTo(x-3.4,y-2.4);g.lineTo(x+1,y-12);g.lineTo(x+3.6,y-2.4);g.fill();g.fillStyle=L.trim;g.fillRect(x-3.4,y-3.2,7,1.2);g.beginPath();g.arc(x+1,y-12,1.2,0,TAU);g.fill()}}
function gun(g,h,ang,len,c,bay){g.save();g.translate(h[0],h[1]);g.rotate(ang);g.fillStyle='#6a4024';g.fillRect(-6,-1.1,8,2.4);g.fillStyle=c||'#3a3a3a';g.fillRect(1,-.9,len,1.5);if(bay){g.fillStyle='#c8ced6';g.beginPath();g.moveTo(len,-.5);g.lineTo(len+6,0);g.lineTo(len,.7);g.fill()}g.restore()}
function xbowD(g,h,ang){g.save();g.translate(h[0],h[1]);g.rotate(ang);g.fillStyle='#6a4024';g.fillRect(-5,-1,14,2);g.strokeStyle='#4a2a14';g.lineWidth=1.4;g.beginPath();g.moveTo(8,-6);g.quadraticCurveTo(5,0,8,6);g.stroke();g.strokeStyle='#e8e0d0';g.lineWidth=.4;g.beginPath();g.moveTo(8,-6);g.lineTo(2,0);g.lineTo(8,6);g.stroke();g.restore()}
function mammoth(g,p,walk){const ph=p*TAU,bob=walk?Math.sin(ph*2)*1:0;const legs=[[-14,0,1],[-10,.5,0],[12,.25,1],[16,.75,0]];
  const leg=(lx,off,far)=>{const q=((p+off)%1+1)%1,sw=walk?4:0,fx=lx+(walk?(q<.5?lerp(sw,-sw,q*2):lerp(-sw,sw,(q-.5)*2)):0),fy=walk&&q>=.5?-Math.sin((q-.5)*2*Math.PI)*2:0;g.fillStyle=far?'#5a3e2a':'#6e4a32';rr(g,fx-3.6,-24+bob,7.2,24+fy,3);g.fill()};
  for(const l of legs)if(l[2])leg(...l);g.fillStyle='#7a5238';g.beginPath();g.ellipse(0,-30+bob,26,16,0,0,TAU);g.fill();g.fillStyle='#8a6044';g.beginPath();g.ellipse(-4,-40+bob,18,8,0,0,TAU);g.fill();
  g.strokeStyle='#6a4630';g.lineWidth=.8;for(let i=0;i<10;i++){g.beginPath();g.moveTo(-20+i*4,-18+bob);g.lineTo(-21+i*4,-12+bob);g.stroke()}
  g.fillStyle='#7a5238';g.beginPath();g.ellipse(24,-34+bob,11,12,0,0,TAU);g.fill();g.strokeStyle='#7a5238';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(31,-30+bob);g.quadraticCurveTo(38,-14+bob,33,-4+bob);g.stroke();
  g.strokeStyle='#f0e8d8';g.lineWidth=2.4;g.beginPath();g.moveTo(28,-26+bob);g.quadraticCurveTo(40,-20+bob,38,-34+bob);g.stroke();g.fillStyle='#1a1210';g.beginPath();g.arc(27,-38+bob,1.2,0,TAU);g.fill();
  for(const l of legs)if(!l[2])leg(...l);g.strokeStyle='#5a3e2a';g.lineWidth=1.4;g.beginPath();g.moveTo(-25,-32+bob);g.quadraticCurveTo(-30,-26+bob,-29,-18+bob);g.stroke();return[-2,-46+bob]}
function cartWheel(g,x,y,r,p){g.save();g.translate(x,y);g.strokeStyle='#3a2a1a';g.lineWidth=1.6;g.beginPath();g.arc(0,0,r,0,TAU);g.stroke();g.lineWidth=.9;g.rotate(p*TAU);for(let i=0;i<6;i++){g.rotate(Math.PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(r,0);g.stroke()}g.restore()}
function tank(g,c,p,ang,fire){g.fillStyle='#2a2a2a';rr(g,-30,-14,60,14,7);g.fill();for(let i=0;i<6;i++){g.fillStyle='#4a4a4a';g.beginPath();g.arc(-24+i*9.6,-7,4,0,TAU);g.fill();g.fillStyle='#1a1a1a';g.beginPath();g.arc(-24+i*9.6,-7,1.4,0,TAU);g.fill()}
  g.strokeStyle='#5a5a5a';g.lineWidth=1;for(let i=0;i<14;i++){const x=-30+((i*4.6+p*20)%60);g.beginPath();g.moveTo(x,-14);g.lineTo(x,-13);g.stroke()}
  g.fillStyle='#5a6a4a';g.beginPath();g.moveTo(-28,-14);g.lineTo(-24,-24);g.lineTo(26,-24);g.lineTo(32,-14);g.fill();g.fillStyle=c.main;g.fillRect(-18,-22,10,4);
  g.save();g.translate(0,-28);g.fillStyle='#4e5e40';rr(g,-12,-6,22,10,4);g.fill();g.rotate(-(ang||0));g.fillStyle='#3e4e32';g.fillRect(8,-2,26,3);if(fire>0){g.fillStyle=`rgba(255,210,120,${Math.min(1,fire*4)})`;g.beginPath();g.arc(36,-.5,6,0,TAU);g.fill()}g.restore()}
function fieldCannon(g,ang,fire,p){g.save();g.translate(4,-8);g.rotate(-(ang||0)*.4);g.fillStyle='#2a2a2a';rr(g,-6,-4,30,7,3.5);g.fill();g.fillStyle='#3a3a3a';g.fillRect(22,-4.5,3,8);if(fire>0){g.fillStyle=`rgba(255,210,120,${Math.min(1,fire*4)})`;g.beginPath();g.arc(28,-.5,6,0,TAU);g.fill()}g.restore();
  g.fillStyle='#6a4024';g.fillRect(-14,-6,18,4);cartWheel(g,0,-8,8,p)}
function seated(g,sad,L,kitFn){const P={p:0,walk:false,hip:[sad[0],sad[1]-1],lean:.08,sw:0};P.nk=[P.hip[0]+Math.sin(P.lean)*TORSO,P.hip[1]-Math.cos(P.lean)*TORSO];P.hd=[P.nk[0]+.9,P.nk[1]-3.8];P.sh=[P.nk[0]-.3,P.nk[1]+1.4];
  const f=[P.hip[0]+3.6,P.hip[1]+12.8];P.F=[f,f];const kit=kitFn(P);const k2=[P.hip[0]+6.4,P.hip[1]+4.2];arm(g,P,kit.fh,L,1);torso(g,P,L);seg(g,P.hip[0],P.hip[1],k2[0],k2[1],4.2,3.2,L.legs);seg(g,k2[0],k2[1],f[0],f[1],3.2,2.4,L.legs);headS(g,P,L);const e=arm(g,P,kit.nh,L,0);if(kit.nearItem)kit.nearItem(g,P,e)}
/* draw one unit at the origin, facing right */
function drawUnit0(g,u,t){const U=unitDef(u.era,u.idx),c=SIDEC[u.side],L=lookU(U.id,u.side),walk=u.mode==='walk',atk=u.mode==='atk',k=Math.min(1,u.t/.45),p=u.p||0;
  if(U.mount==='mammoth'){const top=mammoth(g,p,walk);seated(g,[top[0],top[1]+1],L,(P)=>{const a=atk?swingAng(k,-2.6,.5):-1.3,h=fromSh(P,a*.42+.95,10);return{nh:h,fh:[P.sh[0]+5,P.sh[1]+7],nearItem:(g)=>shaft(g,h,a,3,14,4,'#6a4a2a')}});return}
  if(U.mount==='chariot'){const M={len:24,body:10,leg:14,neck:10,head:4.2,stride:4.4,lift:3,coat:'#8a5a32',mane:'#2a1a10',tail:'#2a1a10',tl:10,hoof:'#2a2420',gallop:walk?1:0,cloth:c.main,trim:c.trim};g.save();g.translate(20,0);quad(g,p,0,M);g.restore();
    g.strokeStyle='#5a3a20';g.lineWidth=1.6;g.beginPath();g.moveTo(-6,-16);g.lineTo(12,-20);g.stroke();g.fillStyle=c.main;g.beginPath();g.moveTo(-20,-24);g.lineTo(-4,-24);g.lineTo(-2,-10);g.lineTo(-20,-10);g.fill();g.fillStyle=c.trim;g.fillRect(-20,-24,18,2);cartWheel(g,-12,-9,9,p);
    const P=pose(0,false,{});g.save();g.translate(-12,-12);g.scale(.85,.85);figure(g,P,L,{nh:fromSh(P,atk?swingAng(k,-2.4,.4)*.4+.9:.6,11),fh:[P.sh[0]+6,P.sh[1]+6],nearItem:(g)=>shaft(g,fromSh(P,atk?.2:.6,11),atk?-.15:-1,8,18,4,'#6a4a2a')});g.restore();return}
  if(U.mount==='horse'){const M={len:26,body:11,leg:15,neck:11,head:4.4,stride:4.6,lift:3,coat:'#6a5a4a',mane:'#2a1a10',tail:'#2a1a10',tl:11,hoof:'#2a2420',gallop:walk?1:0,cloth:c.main,trim:c.trim};
    rider(g,p,0,L,M,(P)=>{const th=atk?thrust(k):0;return{nh:[P.sh[0]+5+th,P.sh[1]+5],fh:[P.sh[0]+6,P.sh[1]+6],shield:(g)=>shield(g,P.sh[0]+3,P.sh[1]+6,'kite',c.main,c.trim,.9),nearItem:(g)=>shaft(g,[P.sh[0]+5+th*2,P.sh[1]+5],-.12,10,26,5,'#d8d0c0')}});return}
  if(U.mount==='cannon'){fieldCannon(g,0,atk?1-k:0,walk?p:0);const P=walk?pose(p,true,{stride:3.4}):pose(0,false,{lean:.12});g.save();g.translate(-18,0);g.scale(.9,.9);figure(g,P,L,{nh:[P.sh[0]+8,P.sh[1]+8],fh:[P.sh[0]+8,P.sh[1]+9]});hatExtra(g,P,L);g.restore();return}
  if(U.mount==='tank'){tank(g,c,walk?p:0,0,atk?1-k:0);return}
  const P=walk?pose(p,true,{stride:3.8}):pose(0,false,{lean:u.mode==='atk'?.06:.03+Math.sin(t*2+u.id)*.015});let kit;
  switch(U.w){
   case'club':{const a=atk?swingAng(k,-2.6,.5):-1.4;const h=fromSh(P,a*.42+.95,10);kit={nh:h,fh:fromSh(P,1.5,11),nearItem:(g)=>{g.save();g.translate(h[0],h[1]);g.rotate(a);seg(g,-1,0,12,0,1.2,2.6,'#6a4a2a');g.restore()}};break}
   case'sling':{const a=atk?-1.5-k*6:-.5;const h=fromSh(P,atk?-2.2+k*3:.8,10);kit={nh:h,fh:fromSh(P,1.3,11),nearItem:(g)=>{g.strokeStyle='#8a6a42';g.lineWidth=.6;g.beginPath();g.moveTo(h[0],h[1]);g.lineTo(h[0]+Math.cos(a)*6,h[1]+Math.sin(a)*6);g.stroke();g.fillStyle='#7a7468';g.beginPath();g.arc(h[0]+Math.cos(a)*6,h[1]+Math.sin(a)*6,1.1,0,TAU);g.fill()}};break}
   case'spear':{const th=atk?thrust(k):0,h=[P.sh[0]+3+th*1.6,P.sh[1]+6];kit={nh:h,fh:[P.sh[0]+5,P.sh[1]+6],shield:(g)=>shield(g,P.sh[0]+4,P.sh[1]+6.4,'round',c.main,c.trim,1),nearItem:(g)=>shaft(g,h,-.12,10,18,4,'#7a5632')};break}
   case'bow':{const dr=atk?Math.min(1,k*2.5):0,bh=fromSh(P,-.15,11);kit={fh:bh,nh:[P.sh[0]+5-dr*5,P.sh[1]-.5],farItem:(g)=>{bow(g,bh,0,16,dr);if(dr>0&&dr<1)arrow(g,P.sh[0]+5-dr*5,P.sh[1]-.5,0,11)}};break}
   case'sword':{const a=atk?swingAng(k,-2.5,.4):-.9,h=fromSh(P,a*.42+.95,9);kit={nh:h,fh:[P.sh[0]+5,P.sh[1]+6],shield:(g)=>shield(g,P.sh[0]+4.4,P.sh[1]+6.4,'kite',c.main,c.trim,1),nearItem:(g)=>sword(g,h,a,13,'#c8d0d8')};break}
   case'xbow':{const h=[P.sh[0]+7,P.sh[1]+1];kit={nh:h,fh:[P.sh[0]+12,P.sh[1]+1],nearItem:(g)=>xbowD(g,h,-.04+(atk&&k<.3?-.1:0))};break}
   case'bayonet':{const th=atk?thrust(k):0,h=[P.sh[0]+4+th*1.5,P.sh[1]+5];kit={nh:h,fh:[P.sh[0]+10+th*1.5,P.sh[1]+4],nearItem:(g)=>gun(g,h,-.1,18,'#3a3a3a',1)};break}
   case'musket':{const h=[P.sh[0]+5,P.sh[1]+2];kit={nh:h,fh:[P.sh[0]+12,P.sh[1]+1.5],nearItem:(g)=>{gun(g,h,-.05,20,'#3a3a3a');if(atk&&k<.25){g.fillStyle='rgba(255,220,130,.9)';g.beginPath();g.arc(h[0]+22,h[1]-1,3,0,TAU);g.fill()}}};break}
   case'smg':{const h=[P.sh[0]+6,P.sh[1]+3];kit={nh:h,fh:[P.sh[0]+10,P.sh[1]+3],nearItem:(g)=>{gun(g,h,0,9,'#2a2a2a');if(atk&&(u.t*14|0)%2===0&&u.t<.45){g.fillStyle='rgba(255,220,130,.9)';g.beginPath();g.arc(h[0]+11,h[1],2.4,0,TAU);g.fill()}}};break}
   case'tube':{const h=[P.sh[0]+2,P.sh[1]+1];kit={nh:[P.sh[0]+5,P.sh[1]+3],fh:[P.sh[0]+8,P.sh[1]+3],nearItem:(g)=>{g.save();g.translate(P.sh[0]-6,P.sh[1]-2);g.fillStyle='#4a5a3a';rr(g,0,-2,20,4,2);g.fill();g.fillStyle='#2a2a2a';g.fillRect(19,-2.2,2,4.4);g.restore()}};break}
   default:kit={nh:fromSh(P,.9,11),fh:fromSh(P,1.4,11)}}
  figure(g,P,L,kit);hatExtra(g,P,L)}
/* ---------- projectiles and falling specials ---------- */
function drawProj(g,p,toX,toY){const k=Math.min(1,p.t/p.T),x=lerp(p.x,p.tx,k),y=lerp(p.y,p.ty,k)-Math.sin(k*Math.PI)*Math.abs(p.tx-p.x)*p.arc,X=toX(x),Y=toY(y);const k2=Math.min(1,k+.02),ang=Math.atan2(toY(lerp(p.y,p.ty,k2)-Math.sin(k2*Math.PI)*Math.abs(p.tx-p.x)*p.arc)-Y,toX(lerp(p.x,p.tx,k2))-X);
  g.save();g.translate(X,Y);g.rotate(ang);const s=SC();g.scale(s,s);
  switch(p.kind){case'stone':g.fillStyle='#7a7468';g.beginPath();g.arc(0,0,1.8,0,TAU);g.fill();break;case'boulder':g.fillStyle='#8a8478';g.beginPath();g.arc(0,0,4,0,TAU);g.fill();g.fillStyle='#6a6458';g.beginPath();g.arc(1,1,1.6,0,TAU);g.fill();break;
   case'spear':shaft(g,[-8,0],0,0,14,3,'#7a5632');break;case'arrow':case'bolt':arrow(g,-6,0,0,p.kind==='bolt'?8:11);break;
   case'firepot':g.fillStyle='#5a3a20';g.beginPath();g.arc(0,0,3,0,TAU);g.fill();g.fillStyle='#ff8a2a';g.beginPath();g.arc(-2,-1,2.4+Math.random(),0,TAU);g.fill();break;
   case'bullet':case'tracer':g.fillStyle='rgba(255,230,150,.95)';g.fillRect(-6,-.5,8,1.1);break;case'cannonball':g.fillStyle='#1a1a1a';g.beginPath();g.arc(0,0,2.4,0,TAU);g.fill();break;
   case'shell':case'tankshell':g.fillStyle='#3a3a2a';rr(g,-3,-1.2,6,2.4,1.2);g.fill();break;
   case'rocket':g.fillStyle='#5a6a4a';rr(g,-5,-1.4,9,2.8,1.4);g.fill();g.fillStyle='#ff9a3a';g.beginPath();g.moveTo(-5,-1.4);g.lineTo(-10-Math.random()*3,0);g.lineTo(-5,1.4);g.fill();break}
  g.restore()}
function drawFall(g,f,toX,toY,H){const k=Math.max(0,Math.min(1,f.t/.7));if(f.t<0||f.done)return;const s=SC(),x=toX(f.x),y0=-30,y1=toY(0),y=lerp(y0,y1,k);g.save();g.translate(x-(1-k)*120*s,y);
  if(f.kind==='bomb'){g.rotate(.3);g.fillStyle='#3a3a2a';rr(g,-3*s,-7*s,6*s,14*s,3*s);g.fill()}
  else if(f.kind==='arrowrain'){g.rotate(1.2);g.scale(s,s);arrow(g,-6,0,0,12);arrow(g,-6,6,0,12);arrow(g,-6,-6,0,12)}
  else{const r=(f.kind==='meteor'?7:f.kind==='fireball'?6:3)*s;g.fillStyle=f.kind==='shell'?'#2a2a2a':'#ff8a2a';g.beginPath();g.arc(0,0,r,0,TAU);g.fill();if(f.kind!=='shell'){g.fillStyle='rgba(255,200,80,.5)';g.beginPath();g.moveTo(-r,-r*.4);g.lineTo(-r*5,-r*3);g.lineTo(r*.4,-r);g.fill();g.fillStyle=f.kind==='meteor'?'#5a4a3a':'#ffd060';g.beginPath();g.arc(0,0,r*.6,0,TAU);g.fill()}}
  g.restore()}
let SC=()=>3;

const drawUnit=styled(drawUnit0);
