setStyle({ol:.5,olc:'#1a0c04',shade:'cel',head:1.06,limb:1.38,torso:1.32});
/* ===================== SAND & STEEL: the arena and the fighters ===================== */
const PAL={
 pit:{sky:['#d8b48a','#f0dcb4'],wall:'#7a5a3a',wall2:'#5a4028',sand:['#c9a46a','#a8844e'],ban:['#8a3a22','#c9a46a'],fence:1},
 harbour:{sky:['#6aa8d0','#cfe6ee'],wall:'#a89070',wall2:'#7a6448',sand:['#d8c08a','#b89c64'],ban:['#2a5a8a','#e8e0c8'],sea:1},
 bronze:{sky:['#e0905a','#f6d6a0'],wall:'#b0784a',wall2:'#7a4a2a',sand:['#d8b070','#b08848'],ban:['#a8522a','#f0c060']},
 imperial:{sky:['#7aa0d8','#e8eef4'],wall:'#e8e0d0',wall2:'#b8ac98',sand:['#e0c890','#c0a468'],ban:['#5a2a7a','#e0b850']},
 crown:{sky:['#3a3a6a','#c89070'],wall:'#a8a0a0',wall2:'#6a6060',sand:['#cfae74','#a88a52'],ban:['#a01a2a','#e8e0c8']},
 emperor:{sky:['#1a1a3a','#5a3a5a'],wall:'#c8b080',wall2:'#7a6040',sand:['#d0a868','#a8824a'],ban:['#b8862b','#2a1a3a'],night:1}};
function rngS(seed){let s=seed>>>0||7;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function paintArena(W,H,d,pal){const c=mkC(W*d,H*d),g=c.getContext('2d');g.scale(d,d);const P=PAL[pal]||PAL.pit,R=rngS(pal.length*91+3),gy=H*.78;
  const sky=g.createLinearGradient(0,0,0,gy);sky.addColorStop(0,P.sky[0]);sky.addColorStop(1,P.sky[1]);g.fillStyle=sky;g.fillRect(0,0,W,gy);
  if(P.night){for(let i=0;i<80;i++){g.fillStyle=`rgba(255,255,230,${R()*.8})`;g.fillRect(R()*W,R()*gy*.4,1.4,1.4)}g.fillStyle='#f6ecd0';g.beginPath();g.arc(W*.82,H*.12,H*.05,0,TAU);g.fill()}
  else{g.fillStyle='rgba(255,250,230,.75)';g.beginPath();g.arc(W*.8,H*.13,H*.06,0,TAU);g.fill()}
  if(P.sea){g.fillStyle='#4a86a8';g.fillRect(0,gy*.42,W,gy*.12);for(let i=0;i<4;i++){const x=R()*W;g.fillStyle='#e8e0c8';g.beginPath();g.moveTo(x,gy*.42);g.lineTo(x+8,gy*.3);g.lineTo(x+14,gy*.42);g.fill()}}
  // the stands: tiers of arches full of people
  const top=gy*(P.fence?.48:.24);
  if(P.fence){// rough timber bleachers packed with spectators, a stake fence in front
    const bt=gy*.3,rows=4,rh=(gy-bt)/rows*.8;
    for(let r=0;r<rows;r++){const y=bt+r*rh,sc=.7+r*.12;g.fillStyle=shade(P.wall2,.75+r*.06);g.fillRect(0,y,W,rh);
      for(let i=0;i<W/(H*.014*sc);i++)crowdHead(g,R()*W,y+rh*.15+R()*rh*.1,H*.017*sc,R);
      g.fillStyle=shade(P.wall,.9+r*.05);g.fillRect(0,y+rh*.62,W,rh*.38);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,y+rh*.62,W,2)}
    for(let x=W*.06;x<W;x+=W*.3){g.fillStyle='#4a3220';g.fillRect(x,bt-H*.08,4,H*.1);g.fillStyle=P.ban[0];g.beginPath();g.moveTo(x+4,bt-H*.08);g.lineTo(x+4+H*.07,bt-H*.07);g.lineTo(x+4,bt-H*.05);g.fill()}
    for(let x=-6;x<W+10;x+=H*.028){const h=gy*.17+R()*H*.025;g.fillStyle=shade(P.wall,.75+R()*.35);g.beginPath();g.moveTo(x,gy);g.lineTo(x,gy-h);g.lineTo(x+H*.011,gy-h-H*.012);g.lineTo(x+H*.022,gy-h);g.lineTo(x+H*.022,gy);g.fill()}
    g.fillStyle=P.wall2;g.fillRect(0,gy-gy*.13,W,H*.016);g.fillRect(0,gy-gy*.05,W,H*.016)}
  else{const tiers=3,th=(gy-top)/tiers*.95;
    for(let t=0;t<tiers;t++){const y0=top+t*th,sc=.6+t*.2;g.fillStyle=shade(P.wall,1-t*.08);g.fillRect(0,y0,W,th);
      for(let i=0;i<W/(H*.012*sc);i++)crowdHead(g,R()*W,y0+th*.35+R()*th*.15,H*.016*sc,R);
      g.fillStyle=shade(P.wall,.92-t*.05);g.fillRect(0,y0+th*.55,W,th*.45);const aw=H*.07*sc;for(let x=aw*.3;x<W;x+=aw*1.5){g.fillStyle=shade(P.wall2,.7);g.beginPath();g.moveTo(x,y0+th);g.lineTo(x,y0+th*.75);g.arc(x+aw/2,y0+th*.75,aw/2,Math.PI,0);g.lineTo(x+aw,y0+th);g.fill()}
      g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,y0+th*.53,W,2)}
    // banners
    for(let x=W*.08;x<W;x+=W*.21){g.fillStyle=P.ban[0];g.beginPath();g.moveTo(x,top-4);g.lineTo(x+H*.05,top-4);g.lineTo(x+H*.05,top+H*.13);g.lineTo(x+H*.025,top+H*.1);g.lineTo(x,top+H*.13);g.closePath();g.fill();
      g.fillStyle=P.ban[1];g.beginPath();g.arc(x+H*.025,top+H*.04,H*.012,0,TAU);g.fill();g.fillStyle='#5a4028';g.fillRect(x-2,top-10,H*.05+4,3)}
    g.fillStyle=shade(P.wall2,.9);g.fillRect(0,gy-H*.04,W,H*.04);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,gy-H*.04,W,3)}
  if(P.night){for(const x of[W*.12,W*.88]){g.fillStyle='#3a2a1a';g.fillRect(x-3,gy-H*.2,6,H*.2);const fl=g.createRadialGradient(x,gy-H*.21,0,x,gy-H*.21,H*.12);fl.addColorStop(0,'rgba(255,200,100,.75)');fl.addColorStop(1,'rgba(255,140,40,0)');g.fillStyle=fl;g.fillRect(x-H*.12,gy-H*.33,H*.24,H*.24)}}
  // the sand
  const sd=g.createLinearGradient(0,gy,0,H);sd.addColorStop(0,P.sand[0]);sd.addColorStop(1,P.sand[1]);g.fillStyle=sd;g.fillRect(0,gy,W,H-gy);
  for(let i=0;i<W*H/600;i++){g.fillStyle=R()<.5?'rgba(255,240,200,.25)':'rgba(90,60,30,.18)';g.fillRect(R()*W,gy+R()*(H-gy),2,1.2)}
  g.strokeStyle='rgba(90,60,30,.12)';g.lineWidth=1;for(let i=0;i<8;i++){const y=gy+(H-gy)*(i+1)/9;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(W*.3,y+3,W*.7,y-3,W,y);g.stroke()}
  const vg=g.createRadialGradient(W/2,H*.6,H*.3,W/2,H*.6,W*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(20,10,0,.35)');g.fillStyle=vg;g.fillRect(0,0,W,H);
  return c}
function crowdHead(g,x,y,r,R){const cols=['#c0392b','#2a6aa8','#e0b850','#3e7a3a','#8a4a8a','#e8e0c8','#d06a2a'],sk=['#f2cfae','#d9a27a','#b57a52','#8a5a3a'];
  g.fillStyle=cols[Math.floor(R()*cols.length)];g.beginPath();g.ellipse(x,y+r*1.6,r*1.2,r*1.2,0,Math.PI,TAU);g.fill();g.fillStyle=sk[Math.floor(R()*sk.length)];g.beginPath();g.arc(x,y,r*.8,0,TAU);g.fill()}
/* ---------- gladiators ---------- */
const SIDE_COL=[['#9a2a1a','#e0b850'],['#2a4a7a','#d8d0b8']];
function lookOf(g,side){const G=g.gear,L=g.look,col=SIDE_COL[side];
  const o={skin:L.skin,hair:L.hstyle==='bald'?null:L.hair,beard:L.beard?L.hair:null,tunic:L.skin,arms:L.skin,legs:L.skin,boots:'#5a3a22',belt:'#4a3220',skirt:col[0],skirtLen:5,trim:col[1],eye:'#1d1410'};
  o.helm=G.helm>=0?ARMOUR.helm.looks[G.helm]:(L.hstyle==='bald'?'hair':L.hstyle);o.metal=G.helm>=0?TIERS[G.helm].m:null;if(L.plume&&G.helm>=0)o.plume=L.plume;if(o.helm==='great'&&!o.plume&&G.helm>=3)o.plume=col[0];
  if(G.chest>=0){o.chest=TIERS[G.chest].m;o.tunic=shade(TIERS[G.chest].c,1.1)}
  if(G.arms>=0){o.bracers=TIERS[G.arms].m;o.gloves=TIERS[G.arms].c;o.pauldron=G.arms>=2?TIERS[G.arms].m:null}
  if(G.legs>=0)o.greaves=TIERS[G.legs].m;if(L.cape)o.cape=L.cape,o.capeLen=15;return o}
function mace(g,h,ang,len,c){g.save();g.translate(h[0],h[1]);g.rotate(ang);seg(g,-2,0,len,0,1,1,'#5a3c20');const r=2.4;circle(g,len+1,0,r,c);g.fillStyle=shade(c,.7);for(let i=0;i<8;i++){const a=i*Math.PI/4;g.beginPath();g.moveTo(len+1+Math.cos(a)*r*.8,Math.sin(a)*r*.8);g.lineTo(len+1+Math.cos(a)*r*1.6,Math.sin(a)*r*1.6);g.lineTo(len+1+Math.cos(a+.3)*r*.8,Math.sin(a+.3)*r*.8);g.fill()}circle(g,len,-.8,.7,'rgba(255,255,255,.5)');g.restore()}
/* draw one fighter. st: {mode,t,p} */
function drawGlad(g,gl,side,st){const L=lookOf(gl,side),G=gl.gear,w=G.weapon.w,met=TIERS[G.weapon.t].m,sh=SHIELDS[G.shield],col=SIDE_COL[side];
  const m=st.mode,t=st.t||0;let P;
  if(m==='walk')P=pose(st.p||0,true,{stride:4.6});else P=pose(0,false,{lean:m==='hit'?-.18:m==='wind'?-.2:m==='block'?-.06:m==='taunt'?-.12:m==='rest'?.25:m==='win'?-.1:.06+Math.sin((st.idle||0)*2)*.02,hunch:m==='rest'?1.2:0});
  if(m==='walk'&&st.back){P.F.reverse()}
  let ang=-.9+(m==='walk'?P.sw*.12:0),reachR=9,fang=null,thr=0;
  const at=m==='atk';
  if(at){if(WEAP[w].anim==='thrust'||WEAP[w].anim==='stab'){thr=thrust(t);ang=-.08}else if(WEAP[w].anim==='chop'){ang=swingAng(t,-2.9,.55)}else ang=swingAng(t,-2.5,.35);reachR=13}
  if(m==='taunt'){ang=-2.3+Math.sin(t*20)*.2;reachR=11}if(m==='wind'){ang=-2.85+Math.sin((st.idle||0)*9)*.05;reachR=12}if(m==='block'&&!sh.kind){ang=w==='spear'?-.75:-1.45;reachR=11}if(m==='win'){ang=-2.6;reachR=12}if(m==='rest')ang=.9;
  let nh=fromSh(P,ang*.42+.95,reachR);if(WEAP[w].anim==='thrust'&&(at||m==='idle'||m==='walk'||m==='hit')){const base=fromSh(P,.9,8);nh=[base[0]+thr*1.6-2,base[1]+1]}
  let fh=sh.kind?[P.sh[0]+5.4,P.sh[1]+6.2]:fromSh(P,1.6-(P.sw||0)*.5,12);
  if(w==='dagger'&&at){const a2=swingAng((t+.3)%1,-2,.5);fh=fromSh(P,a2*.4+1.1,11)}
  if(m==='drink'){nh=[P.hd[0]+2,P.hd[1]+2]}
  const kit={nh,fh,
   shield:sh.kind?(g)=>shield(g,P.sh[0]+(m==='block'?6.4:4.6),P.sh[1]+6.4,sh.kind,G.shield==='scutum'?col[0]:shade(col[0],1.2),col[1],sh.s):null,
   farItem:w==='dagger'?(g)=>sword(g,fh,at?swingAng((t+.3)%1,-2,.5):-.6,6.5,met):null,
   nearItem:(g)=>{if(m==='drink'){g.fillStyle='#7ac0e0';g.fillRect(nh[0]-1,nh[1]-3,2,4);return}
     if(w==='sword')sword(g,nh,ang,13,met);else if(w==='axe')axe(g,[nh[0]-Math.cos(ang)*3,nh[1]-Math.sin(ang)*3],ang,15,1,met);else if(w==='mace')mace(g,[nh[0]-Math.cos(ang)*2,nh[1]-Math.sin(ang)*2],ang,11,met);
     else if(w==='spear'){const a2=(at||m==='idle'||m==='hit'||m==='walk'&&WEAP[w].anim==='thrust')?-.08:ang;shaft(g,nh,a2,10,24,4,'#7a5632')}else sword(g,nh,at?swingAng(t,-2.2,.6):-.4,7,met)}};
  figure(g,P,L,kit)}
/* ---------- particles and floating text ---------- */
const FXL=[];
function fxText(x,y,t,c,big){FXL.push({k:'txt',x,y,t,c,big,a:0})}
function fxSpark(x,y,n,c){for(let i=0;i<n;i++)FXL.push({k:'p',x,y,vx:(Math.random()-.5)*260,vy:-Math.random()*220,c:c||'#fff3b0',a:0,life:.45+Math.random()*.3})}
function fxDust(x,y){for(let i=0;i<6;i++)FXL.push({k:'d',x:x+(Math.random()-.5)*20,y,vx:(Math.random()-.5)*40,vy:-Math.random()*30,a:0,life:.7})}
function fxConfetti(W){for(let i=0;i<70;i++)FXL.push({k:'c',x:Math.random()*W,y:-10-Math.random()*80,vx:(Math.random()-.5)*60,vy:60+Math.random()*80,c:['#c0392b','#e0b850','#2a6aa8','#e8e0c8','#3e7a3a'][i%5],a:0,life:3,r:Math.random()*6})}
function drawFX(g,dt,s){for(const f of FXL){f.a+=dt;if(f.k==='txt'){const k=f.a/1.1;g.globalAlpha=Math.max(0,1-k*k);g.font=`900 ${Math.round((f.big?30:20)*s)}px ${getComputedStyle(document.body).getPropertyValue('--disp')||'serif'}`;g.textAlign='center';g.lineWidth=4*s;g.strokeStyle='rgba(30,15,5,.85)';g.strokeText(f.t,f.x,f.y-k*50*s);g.fillStyle=f.c||'#fff';g.fillText(f.t,f.x,f.y-k*50*s);g.globalAlpha=1}
  else{f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=(f.k==='c'?20:500)*dt;const k=f.a/f.life;g.globalAlpha=Math.max(0,1-k);if(f.k==='d'){g.fillStyle='rgba(180,150,100,.5)';g.beginPath();g.arc(f.x,f.y,6*s*(1+k),0,TAU);g.fill()}else if(f.k==='c'){g.fillStyle=f.c;g.save();g.translate(f.x,f.y);g.rotate(f.r+f.a*6);g.fillRect(-3*s,-1.5*s,6*s,3*s);g.restore()}else{g.fillStyle=f.c;g.fillRect(f.x,f.y,3*s,3*s)}g.globalAlpha=1}}
  for(let i=FXL.length-1;i>=0;i--){const f=FXL[i];if(f.a>(f.k==='txt'?1.1:f.life))FXL.splice(i,1)}}
