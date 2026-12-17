/* ===================== SAND & STEEL: the town of Valtrea ===================== */
const TOD=[{n:'Morning',sky:['#7fb4e6','#f2dcb0'],sun:[.18,.32],lit:0,dim:0},{n:'Afternoon',sky:['#5f9ee0','#cfe2ee'],sun:[.55,.16],lit:0,dim:0},{n:'Evening',sky:['#5a4a8a','#f0a060'],sun:[.86,.42],lit:.6,dim:.18},{n:'Night',sky:['#0e1430','#2a2a52'],sun:null,lit:1,dim:.5}];
/* the places you can go. x,w in fractions of the town width; y is the base line as a fraction of height */
const PLACES=[
 {id:'arena',n:'The Arena',x:.02,w:.2,icon:'⚔️',sub:'Tournaments and exhibition bouts'},
 {id:'smith',n:'Weaponsmith',x:.225,w:.12,icon:'🗡️',sub:'Blades, axes, spears and maces'},
 {id:'armoury',n:'Armoury',x:.35,w:.12,icon:'🛡️',sub:'Helmets, mail, greaves and shields'},
 {id:'temple',n:'Temple',x:.485,w:.14,icon:'🕯️',sub:'Healing and blessings'},
 {id:'apoth',n:'Apothecary',x:.64,w:.1,icon:'🧪',sub:'Draughts and tonics'},
 {id:'tavern',n:'The Bent Nail',x:.755,w:.13,icon:'🍺',sub:'Rest, gossip and advice'},
 {id:'ludus',n:'Training Yard',x:.9,w:.095,icon:'🏋️',sub:'Spend your points, check your form'},
 {id:'hall',n:'Hall of Fame',x:.43,w:.06,icon:'🏛️',sub:'Trophies and titles',statue:1}];
const TOWN_AR=2.15;
function rngT(s){let x=s>>>0;return()=>{x=(x*1664525+1013904223)>>>0;return x/4294967296}}
/* ---------- buildings ---------- */
function roofTiles(g,x0,y0,x1,y1,peakX,peakY,c){g.fillStyle=c;g.beginPath();g.moveTo(x0,y0);g.lineTo(peakX,peakY);g.lineTo(x1,y1);g.closePath();g.fill();
  g.save();g.clip();g.strokeStyle=shade(c,.8);g.lineWidth=1;for(let y=peakY;y<Math.max(y0,y1);y+=6){g.beginPath();g.moveTo(x0-20,y);g.lineTo(x1+20,y);g.stroke()}g.restore();g.strokeStyle=shade(c,.6);g.lineWidth=2;g.beginPath();g.moveTo(x0,y0);g.lineTo(peakX,peakY);g.lineTo(x1,y1);g.stroke()}
function windowAt(g,x,y,w,h,lit){g.fillStyle='#3a2616';g.fillRect(x-2,y-2,w+4,h+4);const gr=g.createLinearGradient(x,y,x,y+h);if(lit){gr.addColorStop(0,'#ffd27a');gr.addColorStop(1,'#ff9a3a')}else{gr.addColorStop(0,'#9ab8d0');gr.addColorStop(1,'#4a6a88')}g.fillStyle=gr;g.fillRect(x,y,w,h);
  g.fillStyle='#3a2616';g.fillRect(x+w/2-1,y,2,h);g.fillRect(x,y+h/2-1,w,2);if(lit){g.save();g.globalCompositeOperation='lighter';const gl=g.createRadialGradient(x+w/2,y+h/2,0,x+w/2,y+h/2,w*2);gl.addColorStop(0,'rgba(255,180,80,.35)');gl.addColorStop(1,'rgba(255,140,40,0)');g.fillStyle=gl;g.fillRect(x-w*2,y-w*2,w*5,w*5);g.restore()}}
function timberHouse(g,x,y,w,h,o){const R=o.R,wall=o.wall||'#e8d8b4',beam=o.beam||'#5a3a22';// ground floor stone, upper timber
  g.fillStyle=shade('#a89c88',.95);g.fillRect(x,y-h*.42,w,h*.42);g.strokeStyle='rgba(60,50,40,.35)';g.lineWidth=1;for(let yy=y-h*.42;yy<y;yy+=h*.07){for(let xx=x+((yy/h*14)%2?0:h*.06);xx<x+w;xx+=h*.12)g.strokeRect(xx,yy,h*.12,h*.07)}
  const uy=y-h*.42,uh=h*.36;g.fillStyle=wall;g.fillRect(x-4,uy-uh,w+8,uh);g.fillStyle=beam;g.fillRect(x-6,uy-3,w+12,5);g.fillRect(x-4,uy-uh,w+8,4);
  for(let i=0;i<=4;i++){const bx=x-4+i*(w+8)/4;g.fillRect(bx-2,uy-uh,4,uh)}g.lineWidth=3;g.strokeStyle=beam;for(let i=0;i<4;i++){const bx=x-4+i*(w+8)/4,bw=(w+8)/4;if(i%2){g.beginPath();g.moveTo(bx,uy);g.lineTo(bx+bw,uy-uh);g.stroke()}else{g.beginPath();g.moveTo(bx,uy-uh);g.lineTo(bx+bw,uy);g.stroke()}}
  windowAt(g,x+w*.14,uy-uh*.72,w*.16,uh*.45,o.lit);windowAt(g,x+w*.7,uy-uh*.72,w*.16,uh*.45,o.lit);
  roofTiles(g,x-w*.12,uy-uh+2,x+w*1.12,uy-uh+2,x+w/2,uy-uh-h*.36,o.roof||'#9a4a2a');
  if(o.chimney){g.fillStyle='#8a7a6a';g.fillRect(x+w*.72,uy-uh-h*.3,w*.09,h*.18)}
  // door and shop front
  const dw=w*.24,dh=h*.3;g.fillStyle='#3a2414';rr(g,x+w/2-dw/2,y-dh,dw,dh,dw*.45);g.fill();g.fillStyle=o.lit?'#ffb05a':'#5a3a22';rr(g,x+w/2-dw/2+3,y-dh+3,dw-6,dh-3,dw*.4);g.fill();
  if(o.lit){g.save();g.globalCompositeOperation='lighter';const gl=g.createRadialGradient(x+w/2,y-dh/2,0,x+w/2,y-dh/2,dw*2);gl.addColorStop(0,'rgba(255,170,70,.4)');gl.addColorStop(1,'rgba(255,140,40,0)');g.fillStyle=gl;g.fillRect(x-dw,y-dh*2,w+dw*2,dh*2.5);g.restore()}
  windowAt(g,x+w*.08,y-h*.3,w*.2,h*.16,o.lit);windowAt(g,x+w*.72,y-h*.3,w*.2,h*.16,o.lit);
  // awning
  if(o.awning){g.save();const ay=y-h*.36,aw=w*1.04;for(let i=0;i<8;i++){g.fillStyle=i%2?o.awning:'#f0e6d0';g.beginPath();g.moveTo(x-w*.02+i*aw/8,ay);g.lineTo(x-w*.02+(i+1)*aw/8,ay);g.lineTo(x-w*.02+(i+1)*aw/8,ay+h*.06);g.lineTo(x-w*.02+i*aw/8,ay+h*.07);g.fill()}g.restore()}
  // hanging sign
  if(o.sign){const sx=x+w*.96,sy=uy-uh*.15;g.strokeStyle='#2a1a10';g.lineWidth=3;g.beginPath();g.moveTo(sx-6,sy);g.lineTo(sx+h*.16,sy);g.stroke();g.lineWidth=1.4;g.beginPath();g.moveTo(sx+h*.02,sy);g.lineTo(sx+h*.02,sy+h*.04);g.moveTo(sx+h*.13,sy);g.lineTo(sx+h*.13,sy+h*.04);g.stroke();
    g.fillStyle='#7a4a24';rr(g,sx,sy+h*.04,h*.15,h*.12,4);g.fill();g.strokeStyle='#e0b04a';g.lineWidth=1.5;g.stroke();g.save();g.translate(sx+h*.075,sy+h*.1);o.sign(g,h*.05);g.restore()}}
const SIGNS={
 smith:(g,k)=>{g.rotate(-.8);g.fillStyle='#d8dde4';g.fillRect(-k*1.6,-k*.18,k*2.8,k*.36);g.fillStyle='#c8a650';g.fillRect(-k*1.2,-k*.5,k*.18,k);g.rotate(1.6);g.fillStyle='#d8dde4';g.fillRect(-k*1.6,-k*.18,k*2.8,k*.36);g.fillStyle='#c8a650';g.fillRect(-k*1.2,-k*.5,k*.18,k)},
 armoury:(g,k)=>{g.fillStyle='#c0392b';g.beginPath();g.moveTo(-k,-k);g.lineTo(k,-k);g.lineTo(k,0);g.quadraticCurveTo(k,k*.9,0,k*1.2);g.quadraticCurveTo(-k,k*.9,-k,0);g.fill();g.fillStyle='#e0b850';g.fillRect(-k*.15,-k*.9,k*.3,k*1.9);g.fillRect(-k*.85,-k*.3,k*1.7,k*.3)},
 apoth:(g,k)=>{g.fillStyle='#e8e0c8';g.fillRect(-k*.25,-k*1.1,k*.5,k*.5);g.fillStyle='#7a3aa0';g.beginPath();g.arc(0,k*.2,k*.75,0,TAU);g.fill();g.fillStyle='#c070f0';g.beginPath();g.arc(-k*.2,0,k*.25,0,TAU);g.fill()},
 tavern:(g,k)=>{g.fillStyle='#c8a050';rr(g,-k*.7,-k*.8,k*1.2,k*1.7,k*.15);g.fill();g.fillStyle='#fff6dc';g.beginPath();g.ellipse(-k*.1,-k*.8,k*.75,k*.3,0,0,TAU);g.fill();g.strokeStyle='#c8a050';g.lineWidth=k*.2;g.beginPath();g.arc(k*.55,0,k*.4,-1.2,1.2);g.stroke()}};
function colosseum(g,x,y,w,h,o){const st='#d8c8a4',dk2='#b8a47c';// three tiers of arches, a gate
  const tiers=3,th=h/tiers;for(let t=0;t<tiers;t++){const ty=y-th*(t+1),tw=w*(1-t*.06),tx=x+(w-tw)/2;g.fillStyle=t%2?st:shade(st,1.04);g.fillRect(tx,ty,tw,th);g.fillStyle=dk2;g.fillRect(tx,ty,tw,4);
    const n=Math.round(tw/(th*.75));for(let i=0;i<n;i++){const ax=tx+(i+.5)*tw/n,aw=tw/n*.6;g.fillStyle=o.lit&&t===0&&i%3===1?'#ffb05a':'#3a2c20';g.beginPath();g.moveTo(ax-aw/2,ty+th);g.lineTo(ax-aw/2,ty+th*.45);g.arc(ax,ty+th*.45,aw/2,Math.PI,0);g.lineTo(ax+aw/2,ty+th);g.fill();
      g.fillStyle=shade(st,.9);g.fillRect(ax+aw/2,ty+4,tw/n-aw,th-4)}}
  // banners on top
  for(let i=0;i<6;i++){const bx=x+w*(.1+i*.16),by=y-h-h*.02;g.strokeStyle='#4a3420';g.lineWidth=2;g.beginPath();g.moveTo(bx,by);g.lineTo(bx,by-h*.22);g.stroke();g.fillStyle=i%2?'#b8452e':'#e0b850';g.beginPath();g.moveTo(bx,by-h*.22);g.quadraticCurveTo(bx+h*.1,by-h*.2+Math.sin(i)*3,bx+h*.16,by-h*.17);g.lineTo(bx,by-h*.12);g.fill()}
  // great gate
  const gw=w*.32,gh=h*.58,gx=x+w*.5-gw/2;g.fillStyle='#8a7a5a';rr(g,gx-8,y-gh-8,gw+16,gh+8,gw*.5);g.fill();g.fillStyle='#1e140c';rr(g,gx,y-gh,gw,gh,gw*.45);g.fill();
  g.strokeStyle='#4a4038';g.lineWidth=2.5;for(let i=1;i<6;i++){g.beginPath();g.moveTo(gx+i*gw/6,y-gh+6);g.lineTo(gx+i*gw/6,y);g.stroke()}for(let i=1;i<5;i++){g.beginPath();g.moveTo(gx,y-gh+i*gh/5+gh*.1);g.lineTo(gx+gw,y-gh+i*gh/5+gh*.1);g.stroke()}
  // torches by the gate
  for(const tx of[gx-14,gx+gw+14]){g.fillStyle='#4a3420';g.fillRect(tx-2,y-gh*.55,4,gh*.25);o.torches.push([tx,y-gh*.58])}}
function temple(g,x,y,w,h,o){const m='#ece4d4',m2='#cfc4b0';g.fillStyle=m2;for(let i=0;i<3;i++)g.fillRect(x-i*6,y-(i+1)*h*.035,w+i*12,h*.035);const top=y-h*.105-h*.52;
  g.fillStyle=shade(m2,.85);g.fillRect(x+w*.05,top,w*.9,h*.52);const n=6;for(let i=0;i<n;i++){const cx=x+w*.08+i*(w*.84)/(n-1);g.fillStyle=m;g.fillRect(cx-w*.035,top,w*.07,h*.52);g.fillStyle=m2;for(let k=1;k<4;k++)g.fillRect(cx-w*.035+k*w*.0175,top+4,1.2,h*.5);g.fillStyle=m;g.fillRect(cx-w*.05,top,w*.1,h*.03);g.fillRect(cx-w*.05,top+h*.5,w*.1,h*.025)}
  g.fillStyle=o.lit?'#ffb05a':'#2a2018';g.fillRect(x+w*.4,top+h*.18,w*.2,h*.34);
  g.fillStyle=m;g.fillRect(x-4,top-h*.06,w+8,h*.06);g.beginPath();g.moveTo(x-8,top-h*.06);g.lineTo(x+w/2,top-h*.24);g.lineTo(x+w+8,top-h*.06);g.fill();g.fillStyle=m2;g.beginPath();g.moveTo(x+w*.1,top-h*.075);g.lineTo(x+w/2,top-h*.2);g.lineTo(x+w*.9,top-h*.075);g.fill();
  g.fillStyle='#e0b850';g.beginPath();g.arc(x+w/2,top-h*.12,h*.025,0,TAU);g.fill();for(const tx of[x+w*.02,x+w*.98]){g.fillStyle='#6a5a4a';g.fillRect(tx-3,y-h*.25,6,h*.15);o.torches.push([tx,y-h*.27])}}
function ludusYard(g,x,y,w,h,o){// a fenced yard with a straw dummy and weapon rack, under an awning
  g.fillStyle='#9a6a3a';g.fillRect(x,y-h*.62,w,h*.05);for(let i=0;i<=3;i++)g.fillRect(x+i*w/3-3,y-h*.62,6,h*.62);roofTiles(g,x-w*.08,y-h*.6,x+w*1.08,y-h*.6,x+w/2,y-h*.82,'#7a5a3a');
  g.fillStyle='#c8a050';g.fillRect(x+w*.55,y-h*.34,5,h*.34);g.fillStyle='#e0c070';g.beginPath();g.ellipse(x+w*.55+2,y-h*.3,w*.1,h*.08,0,0,TAU);g.fill();g.beginPath();g.arc(x+w*.55+2,y-h*.42,w*.06,0,TAU);g.fill();g.strokeStyle='#8a6a2a';g.lineWidth=2;g.beginPath();g.moveTo(x+w*.42,y-h*.3);g.lineTo(x+w*.68,y-h*.3);g.stroke();
  g.fillStyle='#6a4a2a';g.fillRect(x+w*.1,y-h*.28,w*.28,4);g.fillRect(x+w*.1,y-h*.12,w*.28,4);for(let i=0;i<4;i++){g.fillStyle='#c8ced6';g.fillRect(x+w*.13+i*w*.065,y-h*.34,2.5,h*.3)}
  g.strokeStyle='#7a5a3a';g.lineWidth=3;g.beginPath();g.moveTo(x-6,y-h*.14);g.lineTo(x+w+6,y-h*.14);g.moveTo(x-6,y-h*.06);g.lineTo(x+w+6,y-h*.06);g.stroke()}
function statue(g,x,y,h){g.fillStyle='#b8ac98';g.fillRect(x-h*.12,y-h*.22,h*.24,h*.22);g.fillStyle='#a89c88';g.fillRect(x-h*.15,y-h*.25,h*.3,h*.04);g.fillRect(x-h*.15,y-h*.02,h*.3,h*.03);
  g.save();g.translate(x,y-h*.25);const s=h/80;g.scale(s,s);const P=pose(0,false,{lean:-.06});const L={skin:'#b8b0a0',hair:null,tunic:'#b8b0a0',arms:'#b8b0a0',legs:'#b8b0a0',boots:'#a8a090',belt:'#a8a090',skirt:'#a8a090',skirtLen:5,helm:'great',metal:'#b0a898',plume:'#a89c88',chest:'#b8b0a0'};
  figure(g,P,L,{nh:fromSh(P,-1.5,12),fh:[P.sh[0]+5,P.sh[1]+6],shield:(g)=>shield(g,P.sh[0]+4.6,P.sh[1]+6.4,'round','#b0a898','#a89c88',1),nearItem:(g)=>sword(g,fromSh(P,-1.5,12),-2.5,13,'#c0b8a8')});g.restore();g.fillStyle='#e0b850';g.fillRect(x-h*.08,y-h*.15,h*.16,h*.03)}
/* the whole square, painted once per size and time of day; returns {c, hot:[{id,x,y,w,h}], torches, lamps} */
function paintTown(H,d,tod){const W=Math.round(H*TOWN_AR),c=mkC(W*d,H*d),g=c.getContext('2d');g.scale(d,d);const T=TOD[tod],R=rngT(42),lit=T.lit>0,o={torches:[],R};
  const sky=g.createLinearGradient(0,0,0,H*.6);sky.addColorStop(0,T.sky[0]);sky.addColorStop(1,T.sky[1]);g.fillStyle=sky;g.fillRect(0,0,W,H);
  if(T.sun){g.fillStyle=tod===2?'rgba(255,190,120,.95)':'rgba(255,248,220,.95)';g.beginPath();g.arc(W*T.sun[0],H*T.sun[1],H*.05,0,TAU);g.fill()}
  else{g.fillStyle='#fff';for(let i=0;i<120;i++){g.globalAlpha=.3+R()*.7;g.fillRect(R()*W,R()*H*.45,1.4,1.4)}g.globalAlpha=1;g.fillStyle='#f4efd8';g.beginPath();g.arc(W*.8,H*.13,H*.04,0,TAU);g.fill()}
  if(tod<3){g.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<7;i++){const cx=R()*W,cy=H*(.06+R()*.16);g.beginPath();g.ellipse(cx,cy,H*.12,H*.03,0,0,TAU);g.ellipse(cx+H*.06,cy-H*.02,H*.07,H*.03,0,0,TAU);g.fill()}}
  // distant hills and rooftops
  g.fillStyle=shade(tod===3?'#2a3048':'#8aa0a8',1);g.beginPath();g.moveTo(0,H*.5);for(let x=0;x<=W;x+=20)g.lineTo(x,H*(.42-.04*Math.sin(x/W*7)-.02*Math.sin(x/W*23)));g.lineTo(W,H*.6);g.lineTo(0,H*.6);g.fill();
  for(let i=0;i<30;i++){const bx=R()*W,bw=H*(.06+R()*.06),bh=H*(.08+R()*.08),by=H*.56;g.fillStyle=shade(tod===3?'#3a3a52':'#b8a890',.85+R()*.2);g.fillRect(bx,by-bh,bw,bh);g.fillStyle=shade(tod===3?'#3a2a30':'#8a4a30',.8+R()*.3);g.beginPath();g.moveTo(bx-4,by-bh);g.lineTo(bx+bw/2,by-bh-bw*.5);g.lineTo(bx+bw+4,by-bh);g.fill()}
  const base=H*.7;
  // plaza
  const pg=g.createLinearGradient(0,base,0,H);pg.addColorStop(0,'#b8a07a');pg.addColorStop(1,'#d8c098');g.fillStyle=pg;g.fillRect(0,base-4,W,H-base+4);
  g.strokeStyle='rgba(90,70,40,.28)';g.lineWidth=1;for(let row=0,y=base;y<H;row++){const rh=6+row*1.6;for(let x=(row%2)*rh;x<W;x+=rh*1.6){g.strokeRect(x,y,rh*1.6,rh)}y+=rh}
  // buildings
  const B=(id)=>PLACES.find(p=>p.id===id),hot=[];const bx=p=>p.x*W,bw=p=>p.w*W;
  colosseum(g,bx(B('arena')),base,bw(B('arena')),H*.5,o);hot.push({id:'arena',x:bx(B('arena')),y:base-H*.52,w:bw(B('arena')),h:H*.52});
  timberHouse(g,bx(B('smith')),base,bw(B('smith')),H*.5,{R,lit,roof:'#6a4a3a',wall:'#e0d0ac',chimney:1,sign:SIGNS.smith,awning:'#8a2a1a'});hot.push({id:'smith',x:bx(B('smith')),y:base-H*.6,w:bw(B('smith')),h:H*.6});
  timberHouse(g,bx(B('armoury')),base,bw(B('armoury')),H*.52,{R,lit,roof:'#4a5a6a',wall:'#d8d0c0',sign:SIGNS.armoury,awning:'#2a4a7a'});hot.push({id:'armoury',x:bx(B('armoury')),y:base-H*.62,w:bw(B('armoury')),h:H*.62});
  temple(g,bx(B('temple')),base,bw(B('temple')),H*.6,o);hot.push({id:'temple',x:bx(B('temple')),y:base-H*.6,w:bw(B('temple')),h:H*.6});
  timberHouse(g,bx(B('apoth')),base,bw(B('apoth')),H*.46,{R,lit,roof:'#5a3a6a',wall:'#e8dcc4',sign:SIGNS.apoth,awning:'#5a2a7a'});hot.push({id:'apoth',x:bx(B('apoth')),y:base-H*.55,w:bw(B('apoth')),h:H*.55});
  timberHouse(g,bx(B('tavern')),base,bw(B('tavern')),H*.56,{R,lit:true,roof:'#9a4a2a',wall:'#e8d8b4',chimney:1,sign:SIGNS.tavern});hot.push({id:'tavern',x:bx(B('tavern')),y:base-H*.66,w:bw(B('tavern')),h:H*.66});
  ludusYard(g,bx(B('ludus')),base,bw(B('ludus')),H*.5,o);hot.push({id:'ludus',x:bx(B('ludus')),y:base-H*.45,w:bw(B('ludus')),h:H*.45});
  // barrels, crates and a cart for life
  for(const[x,k]of[[.205,'b'],[.212,'b'],[.47,'c'],[.745,'b'],[.885,'c'],[.6,'b']]){const X=x*W,Y=base+H*.01;if(k==='b'){g.fillStyle='#7a4a24';rr(g,X,Y-H*.05,H*.035,H*.05,4);g.fill();g.fillStyle='#3a2614';g.fillRect(X,Y-H*.04,H*.035,2);g.fillRect(X,Y-H*.015,H*.035,2)}else{g.fillStyle='#a8844e';g.fillRect(X,Y-H*.045,H*.05,H*.045);g.strokeStyle='#6a5030';g.strokeRect(X,Y-H*.045,H*.05,H*.045)}}
  // the statue (Hall of Fame) in front
  const sp=B('hall');statue(g,(sp.x+sp.w/2)*W,H*.86,H*.5);hot.push({id:'hall',x:sp.x*W,y:H*.45,w:sp.w*W,h:H*.42});
  // lamp posts
  const lamps=[];for(const x of[.2,.48,.74,.99]){const X=x*W;g.fillStyle='#2a2420';g.fillRect(X-2,base-H*.2,4,H*.2+H*.02);g.fillRect(X-8,base-H*.21,16,4);lamps.push([X,base-H*.23])}
  if(T.dim){g.fillStyle=`rgba(20,20,60,${T.dim})`;g.fillRect(0,0,W,H)}
  return{c,W,H,hot,torches:o.torches,lamps,base}}
/* townsfolk */
const FOLK_L=[{skin:'#e6b58e',hair:'#4a3220',tunic:'#7a8a4a',arms:'#7a8a4a',legs:'#5a4a3a',boots:'#3a2a1a',belt:'#4a3220',skirt:'#6a7a3a',skirtLen:8,helm:'hair'},
 {skin:'#d09a72',hair:'#1a1210',tunic:'#a84a3a',arms:'#a84a3a',legs:'#5a4a3a',boots:'#3a2a1a',belt:'#4a3220',skirt:'#8a3a2a',skirtLen:11,helm:'long'},
 {skin:'#b57a52',hair:'#2a1a10',tunic:'#4a5a8a',arms:'#4a5a8a',legs:'#3a3a4a',boots:'#2a2018',belt:'#2a1a10',skirt:null,helm:'hood',hood:'#6a5a4a',beard:'#2a1a10'},
 {skin:'#f2cfae',hair:'#d8b860',tunic:'#e8dcc0',arms:'#e8dcc0',legs:'#8a6a4a',boots:'#4a3020',belt:'#8a3a22',skirt:'#c8b890',skirtLen:12,helm:'long'},
 {skin:'#8a5a3a',hair:'#1a1210',tunic:'#6a3a6a',arms:'#6a3a6a',legs:'#4a3a2a',boots:'#2a2018',belt:'#e0b04a',skirt:'#5a2a5a',skirtLen:6,helm:'hair',beard:'#1a1210'}];
function folkPerson(g,L,p,walk){const P=walk?pose(p,true,{stride:3}):pose(0,false,{lean:.03});figure(g,P,L,{nh:fromSh(P,1.3-(P.sw||0)*.4,11),fh:fromSh(P,1.6+(P.sw||0)*.4,11)})}
/* ---------- shop interiors ---------- */
const INTERIOR={smith:{wall:'#5a3a24',floor:'#6a5040',fire:1},armoury:{wall:'#4a4a52',floor:'#5a5048'},apoth:{wall:'#4a3a52',floor:'#5a4a42'},temple:{wall:'#d8ccb4',floor:'#b8ac98',marble:1},tavern:{wall:'#6a4426',floor:'#5a3a22',fire:1},ludus:{out:1},arena:{out:2}};
function paintInterior(id,W,H,d,tod){const c=mkC(W*d,H*d),g=c.getContext('2d');g.scale(d,d);const I=INTERIOR[id]||INTERIOR.smith,R=rngT(id.length*31);
  if(I.out){const bg=paintArena(W,H,1,I.out===2?'bronze':'pit');g.drawImage(bg,0,0,W,H);if(id==='ludus'){g.fillStyle='rgba(60,40,20,.25)';g.fillRect(0,0,W,H)}return c}
  // back wall
  if(I.marble){g.fillStyle=I.wall;g.fillRect(0,0,W,H);for(let i=0;i<5;i++){const x=W*(.1+i*.2);g.fillStyle='#ece4d4';g.fillRect(x-W*.025,0,W*.05,H*.75);g.fillStyle='#cfc4b0';g.fillRect(x-W*.03,H*.72,W*.06,H*.04)}}
  else{g.fillStyle=I.wall;g.fillRect(0,0,W,H);g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=2;for(let x=0;x<W;x+=W*.06){g.beginPath();g.moveTo(x+R()*4,0);g.lineTo(x,H*.75);g.stroke()}g.fillStyle='rgba(255,255,255,.04)';for(let x=0;x<W;x+=W*.12)g.fillRect(x,0,W*.03,H*.75)}
  // beams
  g.fillStyle='#2e1c10';g.fillRect(0,0,W,H*.05);g.fillRect(0,H*.05,W,H*.015);
  // window with the light of the hour
  const T=TOD[tod],wx=W*.6,wy=H*.12,ww=W*.14,wh=H*.3;g.fillStyle='#2a1a10';g.fillRect(wx-6,wy-6,ww+12,wh+12);const wg=g.createLinearGradient(0,wy,0,wy+wh);wg.addColorStop(0,T.sky[0]);wg.addColorStop(1,T.sky[1]);g.fillStyle=wg;g.fillRect(wx,wy,ww,wh);
  g.fillStyle='#2a1a10';g.fillRect(wx+ww/2-2,wy,4,wh);g.fillRect(wx,wy+wh*.45,ww,4);g.fillStyle='rgba(255,240,200,.08)';g.beginPath();g.moveTo(wx,wy);g.lineTo(wx+ww,wy);g.lineTo(wx+ww+W*.15,H*.8);g.lineTo(wx+W*.05,H*.8);g.fill();
  // shelves and stock
  if(id==='smith'){for(let i=0;i<7;i++){const x=W*(.3+i*.035),h=H*(.26+R()*.1);g.save();g.translate(x,H*.12);sword(g,[0,0],Math.PI/2,h/1.2*0+30,'#c8d0d8');g.restore()}
    g.fillStyle='#4a3020';g.fillRect(W*.28,H*.1,W*.27,H*.02);g.fillRect(W*.28,H*.5,W*.27,H*.02);
    g.fillStyle='#3a3a3a';g.fillRect(W*.82,H*.48,W*.14,H*.2);g.fillStyle='#2a2a2a';g.fillRect(W*.84,H*.42,W*.1,H*.07);// anvil and forge glow
    const fg=g.createRadialGradient(W*.92,H*.6,0,W*.92,H*.6,H*.3);fg.addColorStop(0,'rgba(255,140,40,.7)');fg.addColorStop(1,'rgba(255,100,20,0)');g.fillStyle=fg;g.fillRect(W*.7,H*.3,W*.3,H*.5)}
  if(id==='armoury'){for(let i=0;i<3;i++){const x=W*(.32+i*.1);g.save();g.translate(x,H*.66);const s=H/90;g.scale(s,s);const P=pose(0,false,{});figure(g,P,{skin:'#7a5a3a',hair:null,tunic:'#5a5e66',arms:'#5a5e66',legs:'#4a4a4a',boots:'#3a3a3a',belt:'#2a2a2a',helm:['kettle','nasal','great'][i],metal:['#9aa2aa','#c08a4a','#b8b8c4'][i],chest:['#9aa2aa','#c08a4a','#b8b8c4'][i],greaves:'#9aa2aa',bracers:'#9aa2aa',skirt:'#2a4a7a',skirtLen:5},{nh:[P.sh[0]+2,P.sh[1]+11],fh:[P.sh[0]+3,P.sh[1]+11]});g.restore();g.fillStyle='#3a2a1a';g.fillRect(x-4,H*.66,8,H*.04)}
    for(let i=0;i<4;i++)shield(g,W*(.84+(i%2)*.07),H*(.2+Math.floor(i/2)*.2),['round','buckler','scutum','round'][i],['#9a2a1a','#2a4a7a','#c08a4a','#3e7a3a'][i],'#e0b850',H/60)}
  if(id==='apoth'){for(let r=0;r<3;r++){g.fillStyle='#3a2414';g.fillRect(W*.28,H*(.2+r*.16),W*.28,H*.015);for(let i=0;i<8;i++){const x=W*(.29+i*.034),y=H*(.2+r*.16),c=['#c0392b','#2a6aa8','#3e9a5a','#8a4ac0','#e0b850'][Math.floor(R()*5)];g.fillStyle=c;g.beginPath();g.arc(x,y-H*.03,H*.02,0,TAU);g.fill();g.fillRect(x-2,y-H*.07,4,H*.03);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(x-H*.012,y-H*.04,3,6)}}
    for(let i=0;i<5;i++){g.strokeStyle='#5a7a3a';g.lineWidth=2;const x=W*(.82+i*.03);g.beginPath();g.moveTo(x,H*.06);g.lineTo(x,H*.2);g.stroke();g.fillStyle='#7a9a4a';g.beginPath();g.ellipse(x,H*.2,6,10,0,0,TAU);g.fill()}}
  if(id==='temple'){g.fillStyle='#c8bca4';g.fillRect(W*.62,H*.45,W*.22,H*.2);g.fillStyle='#e8dcc4';g.fillRect(W*.6,H*.43,W*.26,H*.03);for(let i=0;i<7;i++){const x=W*(.64+i*.03);g.fillStyle='#f4ecd8';g.fillRect(x,H*.36,5,H*.07);g.fillStyle='#ffd070';g.beginPath();g.ellipse(x+2.5,H*.35,2.5,5,0,0,TAU);g.fill();
    const cg=g.createRadialGradient(x+2,H*.35,0,x+2,H*.35,30);cg.addColorStop(0,'rgba(255,210,120,.35)');cg.addColorStop(1,'rgba(255,200,100,0)');g.fillStyle=cg;g.fillRect(x-30,H*.3-30,60,60)}
    g.fillStyle='#b8452e';g.fillRect(W*.35,H*.05,W*.05,H*.5);g.fillRect(W*.9,H*.05,W*.05,H*.5);g.fillStyle='#e0b850';g.beginPath();g.arc(W*.375,H*.25,W*.015,0,TAU);g.arc(W*.925,H*.25,W*.015,0,TAU);g.fill()}
  if(id==='tavern'){for(let i=0;i<4;i++){const x=W*(.3+i*.07);g.fillStyle='#7a4a24';g.beginPath();g.ellipse(x,H*.55,W*.03,H*.09,0,0,TAU);g.fill();g.fillStyle='#3a2614';g.fillRect(x-W*.03,H*.5,W*.06,3);g.fillRect(x-W*.03,H*.6,W*.06,3);g.fillStyle='#c8a050';g.beginPath();g.arc(x,H*.55,4,0,TAU);g.fill()}
    g.fillStyle='#3a2414';g.fillRect(W*.28,H*.28,W*.3,H*.015);for(let i=0;i<9;i++){g.fillStyle=['#5a8a4a','#8a3a2a','#c8a050'][i%3];g.fillRect(W*(.29+i*.03),H*.2,W*.012,H*.08)}
    g.fillStyle='#4a4038';g.fillRect(W*.84,H*.4,W*.14,H*.3);const fg=g.createRadialGradient(W*.91,H*.62,0,W*.91,H*.62,H*.25);fg.addColorStop(0,'rgba(255,150,60,.75)');fg.addColorStop(1,'rgba(255,100,20,0)');g.fillStyle=fg;g.fillRect(W*.7,H*.35,W*.3,H*.45)}
  // floor
  const fl=g.createLinearGradient(0,H*.75,0,H);fl.addColorStop(0,shade(I.floor,1.1));fl.addColorStop(1,shade(I.floor,.8));g.fillStyle=fl;g.fillRect(0,H*.75,W,H*.25);
  g.strokeStyle='rgba(0,0,0,.2)';g.lineWidth=1;for(let y=H*.75;y<H;y+=H*.05){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
  // counter in front of the keeper
  if(!I.marble){g.fillStyle='#4a2c18';g.fillRect(0,H*.7,W*.34,H*.3);g.fillStyle='#6a4024';g.fillRect(0,H*.68,W*.35,H*.04);g.fillStyle='rgba(255,255,255,.08)';g.fillRect(0,H*.68,W*.35,3)}
  if(T.dim){g.fillStyle=`rgba(20,15,40,${T.dim*.6})`;g.fillRect(0,0,W,H)}
  return c}
/* shopkeepers: a look, a name and what they say */
const KEEPERS={
 smith:{n:'Brann Ironhand',L:{skin:'#d09a72',hair:null,beard:'#8a8a8a',tunic:'#d09a72',arms:'#d09a72',legs:'#4a3a2a',boots:'#2a2018',belt:'#4a3220',skirt:'#5a3a22',skirtLen:14,helm:'hair',chest:null},patch:1,
  hi:['Steel speaks louder than words, gladiator.','Looking for something sharp? You came to the right forge.','Every blade here was beaten on that anvil.'],poor:'Come back with more gold. I do not haggle.',buy:'A fine choice. Try not to break it on the first skull.',weak:'You could not lift that yet. Train your strength.'},
 armoury:{n:'Dame Odela',L:{skin:'#e6b58e',hair:'#3a2a1a',tunic:'#5a5e66',arms:'#5a5e66',legs:'#3a3a3a',boots:'#2a2a2a',belt:'#2a1a10',skirt:'#2a4a7a',skirtLen:7,helm:'long',chest:'#9aa2aa',pauldron:'#9aa2aa'},
  hi:['A good shield is a second life.','Iron or bronze? Both stop a blade, one stops it better.','Every dent in my stock was paid for in blood.'],poor:'Armour is not cheap. Neither is a funeral.',buy:'It fits you well. Wear it with pride.'},
 apoth:{n:'Mother Quill',L:{skin:'#e6b58e',hair:'#c8c8c8',tunic:'#4a2a5a',arms:'#4a2a5a',legs:'#3a2a3a',boots:'#2a1a20',belt:'#c8a050',skirt:'#3a1a4a',skirtLen:16,helm:'hood',hood:'#5a2a6a'},
  hi:['Bitter on the tongue, sweet in the arena.','My draughts have pulled many a fool back from the sand.','Drink one when the crowd stops cheering.'],poor:'Herbs cost coin, dearie.',buy:'One sip when it matters. Not before.'},
 temple:{n:'Brother Anselm',L:{skin:'#b57a52',hair:'#1a1210',tunic:'#f0ead8',arms:'#f0ead8',legs:'#e0d8c4',boots:'#8a6a4a',belt:'#e0b850',skirt:'#e8e0cc',skirtLen:18,helm:'hair'},
  hi:['The Lantern Mother watches over the brave.','Sit, rest. Even champions bleed.','A blessing before battle costs little and gives much.'],poor:'The temple asks only a small offering. Small, but not nothing.'},
 tavern:{n:'Big Tull',L:{skin:'#e6b58e',hair:'#6a3a1a',beard:'#6a3a1a',tunic:'#8a6a4a',arms:'#e6b58e',legs:'#4a3a2a',boots:'#2a2018',belt:'#2a1a10',skirt:'#e8dcc0',skirtLen:12,helm:'mohawk'},
  hi:['Sit down, champion. Ale is on the house if you win tomorrow.','Everybody talks in here. Want to hear what they say?','You look like you need a bed.']},
 ludus:{n:'Magister Varga',L:{skin:'#8a5a3a',hair:'#d0d0d0',beard:'#d0d0d0',tunic:'#7a2a1a',arms:'#8a5a3a',legs:'#4a3a2a',boots:'#2a2018',belt:'#c8a050',skirt:'#5a1a10',skirtLen:6,helm:'hair',cape:'#9a2a1a',capeLen:16},
  hi:['Again! Strength wins fights, stamina wins wars.','Show me what you learned out there.','Talent is nothing. Practice is everything.']},
 arena:{n:'Dominus Calvo',L:{skin:'#f2cfae',hair:null,tunic:'#f0ead8',arms:'#f0ead8',legs:'#e0d8c4',boots:'#8a3a22',belt:'#6a2a8a',skirt:'#f0ead8',skirtLen:16,helm:'crown',crown:'#5a8a3a',cape:'#6a2a8a',capeLen:18},
  hi:['The crowd is hungry. Will you feed them?','Glory, gold and maybe a little blood. Sign here.','Six arenas. Six champions. One Emperor.']}};
function drawKeeper(g,id,W,H,t,talk){const K=KEEPERS[id];if(!K)return;const mob=W<760,s=mob?H*.0095:H/62,x=W*(mob?.2:.16),y=mob?H*.53:H*.98;g.save();g.translate(x,y);g.scale(s,s);
  const P=pose(0,false,{lean:Math.sin(t*1.4)*.02});const wave=talk?Math.sin(t*9)*.35:0;const L=Object.assign({},K.L);if(L.crown){L.helm='hair'}
  const arm=id==='smith'?-.5+wave:talk?.35+Math.sin(t*7)*.3:1.05+Math.sin(t*1.3)*.05;figure(g,P,L,{nh:fromSh(P,arm,11),fh:fromSh(P,1.5,11.5),nearItem:id==='smith'?(g)=>{g.save();const h=fromSh(P,arm,11);g.translate(h[0],h[1]);g.rotate(-.4);g.fillStyle='#5a3a20';g.fillRect(-1,0,2,9);g.fillStyle='#4a4a4a';g.fillRect(-3,-2,6,3.5);g.restore()}:null});
  const[hx,hy]=P.hd;if(K.patch){g.fillStyle='#1a1210';g.beginPath();g.ellipse(hx+1.6,hy-.4,1.3,1.1,0,0,TAU);g.fill();g.strokeStyle='#1a1210';g.lineWidth=.4;g.beginPath();g.moveTo(hx-2.5,hy-2.2);g.lineTo(hx+3.4,hy+.4);g.stroke()}
  if(L.crown||K.L.crown){g.strokeStyle='#5a8a3a';g.lineWidth=.9;for(let i=0;i<7;i++){const a=Math.PI*(1.05+i*.13);g.fillStyle='#6a9a4a';g.beginPath();g.ellipse(hx+Math.cos(a)*3.6,hy-1+Math.sin(a)*3.4,1,.5,a,0,TAU);g.fill()}}
  g.restore()}
/* ---------- item art for the shop shelves ---------- */
function itemArt(cv,kind,a,b){const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);cv.width=r.width*d;cv.height=r.height*d;const g=cv.getContext('2d'),W=r.width,H=r.height;g.setTransform(d,0,0,d,0,0);
  if(kind==='weapon'){const w=a,t=b,met=TIERS[t].m,s=Math.min(W,H)/34;g.translate(W*.5,H*.86);g.scale(s,s);
    if(w==='sword')sword(g,[0,0],-Math.PI/2,24,met,1.4);else if(w==='axe')axe(g,[0,4],-Math.PI/2,24,1,met);else if(w==='mace')mace(g,[0,4],-Math.PI/2,20,met);else if(w==='spear')shaft(g,[0,6],-Math.PI/2,0,24,6,'#7a5632');else{sword(g,[-3,0],-Math.PI/2-.25,13,met);sword(g,[3,0],-Math.PI/2+.25,13,met)}
    if(t>=4){g.globalCompositeOperation='lighter';const gl=g.createRadialGradient(0,-12,0,0,-12,16);gl.addColorStop(0,t===5?'rgba(255,200,80,.35)':'rgba(255,230,150,.22)');gl.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gl;g.fillRect(-20,-32,40,40);g.globalCompositeOperation='source-over'}}
  else if(kind==='shield'){if(!SHIELDS[a].kind){g.font=`${H*.4}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('✋',W/2,H/2);return}shield(g,W/2,H/2,SHIELDS[a].kind,a==='scutum'?'#9a2a1a':'#b8452e','#e0b850',Math.min(W,H)/24)}
  else if(kind==='potion'){const c=a==='heal'?'#c0392b':'#2a6aa8';const x=W/2,y=H*.58,r=Math.min(W,H)*.26;g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.fillStyle=c;g.beginPath();g.arc(x,y,r*.88,.2,Math.PI-.2);g.closePath();g.fill();g.beginPath();g.arc(x,y,r*.88,0,TAU);g.globalAlpha=.4;g.fill();g.globalAlpha=1;
    g.fillStyle='rgba(255,255,255,.55)';g.fillRect(x-r*.38,y-r*1.55,r*.76,r*.7);g.fillStyle='#8a5a32';g.fillRect(x-r*.3,y-r*1.75,r*.6,r*.3);g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.ellipse(x-r*.4,y-r*.3,r*.12,r*.3,.4,0,TAU);g.fill()}
  else if(kind==='armour'){// the player wearing it, cropped to the slot
    const gl=JSON.parse(JSON.stringify(a));gl.gear[b.slot]=b.t;const S={helm:[16,-37],chest:[26,-26],arms:[24,-24],legs:[24,-9]}[b.slot],s=H/S[0],fy=H*.55-S[1]*s;g.translate(W/2,fy);g.scale(s,s);drawGlad(g,gl,0,{mode:'idle',t:0,idle:0})}}
/* the medallion icons for the town bar and fight */
