/* ===================== SAND & STEEL: title art and logo ===================== */
const BR={ready:false,art:undefined};function brArt(){if(BR.art!==undefined)return Promise.resolve(BR.art);return new Promise(r=>{const im=new Image();im.onload=()=>{BR.art=im;r(im)};im.onerror=()=>{BR.art=null;r(null)};im.src='art/title.png'})}
function brandFonts(){if(BR.ready)return Promise.resolve();try{return Promise.all(['900 80px "Cinzel Decorative"','800 30px "Cinzel"','600 20px "Cinzel"'].map(f=>document.fonts.load(f))).then(()=>{BR.ready=true}).catch(()=>{})}catch(e){return Promise.resolve()}}
function spaced(g,t,x,y,sp,mode){const w=[...t].reduce((a,c)=>a+g.measureText(c).width,0)+sp*(t.length-1);let cx=x-w/2;for(const c of t){if(mode==='s')g.strokeText(c,cx,y);else g.fillText(c,cx,y);cx+=g.measureText(c).width+sp}return w}
function logoSword(g,x,y,a,L){g.save();g.translate(x,y);g.rotate(a);const bl=g.createLinearGradient(-9,0,9,0);bl.addColorStop(0,'#5d6675');bl.addColorStop(.45,'#f4f6fb');bl.addColorStop(.55,'#c3cad6');bl.addColorStop(1,'#4a5160');
  g.fillStyle=bl;g.strokeStyle='#1d1206';g.lineWidth=4;g.beginPath();g.moveTo(-9,0);g.lineTo(-11,-L*.62);g.quadraticCurveTo(-8,-L*.9,0,-L);g.quadraticCurveTo(8,-L*.9,11,-L*.62);g.lineTo(9,0);g.closePath();g.stroke();g.fill();
  g.strokeStyle='rgba(60,70,90,.55)';g.lineWidth=2;g.beginPath();g.moveTo(0,-8);g.lineTo(0,-L*.92);g.stroke();
  const gd=g.createLinearGradient(0,-10,0,14);gd.addColorStop(0,'#ffe9a8');gd.addColorStop(1,'#a8661a');g.fillStyle=gd;g.strokeStyle='#1d1206';g.lineWidth=4;
  g.beginPath();g.roundRect?g.roundRect(-30,-3,60,12,6):g.rect(-30,-3,60,12);g.stroke();g.fill();g.fillStyle='#5a2a10';g.fillRect(-6,9,12,40);g.strokeRect(-6,9,12,40);g.fillStyle=gd;g.beginPath();g.arc(0,56,9,0,Math.PI*2);g.stroke();g.fill();g.restore()}
function laurel(g,x,y,side,s){g.save();g.translate(x,y);g.scale(side*s,s);g.strokeStyle='#2a1206';g.lineWidth=3;g.fillStyle='#c99a2e';g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-60,-10,-96,-80);g.stroke();
  for(let i=0;i<8;i++){const t=i/7,px=-t*96+Math.sin(t*3)*6,py=-t*80+(1-t)*4-t*t*4,a=-.4-t*1.1;for(const k of[-1,1]){g.save();g.translate(px,py);g.rotate(a+k*.75);g.beginPath();g.ellipse(0,-11,6,13,0,0,Math.PI*2);const lg=g.createLinearGradient(0,-24,0,2);lg.addColorStop(0,'#ffe9a0');lg.addColorStop(1,'#a8701e');g.fillStyle=lg;g.fill();g.stroke();g.restore()}}g.restore()}
/* the logo, centred on cx,cy and w wide */
function drawLogo(g,cx,cy,w){const s=w/640;g.save();g.translate(cx,cy);g.scale(s,s);g.lineJoin='round';g.textBaseline='alphabetic';g.textAlign='left';
  logoSword(g,-40,120,-.62,300);logoSword(g,40,120,.62,300);laurel(g,-160,128,1,1.05);laurel(g,160,128,-1,1.05);
  g.font='600 22px "Cinzel",Georgia,serif';g.fillStyle='#fff3d6';g.strokeStyle='rgba(40,14,4,.85)';g.lineWidth=5;spaced(g,'THE ARENA OF VALTREA',0,-74,7,'s');spaced(g,'THE ARENA OF VALTREA',0,-74,7);
  const parts=[['SAND','gold'],[' & ','amp'],['STEEL','steel']];g.font='900 104px "Cinzel Decorative",Georgia,serif';const ws=parts.map(p=>g.measureText(p[0]).width),tot=ws.reduce((a,b)=>a+b,0),k=Math.min(1,600/tot);
  g.save();g.scale(k,k);let x=-tot/2;const y=24;
  for(let pass=0;pass<4;pass++){x=-tot/2;parts.forEach((p,i)=>{const t=p[0];
    if(pass===0){g.fillStyle='rgba(30,8,2,.55)';g.fillText(t,x+7,y+10)}
    else if(pass===1){g.strokeStyle='#1d0c04';g.lineWidth=18;g.strokeText(t,x,y)}
    else if(pass===2){g.strokeStyle=p[1]==='steel'?'#e8eef8':'#fff1c8';g.lineWidth=7;g.strokeText(t,x,y)}
    else{let gr=g.createLinearGradient(0,y-80,0,y+6);if(p[1]==='gold'){gr.addColorStop(0,'#fff6c9');gr.addColorStop(.42,'#f7c24a');gr.addColorStop(.5,'#d98a1c');gr.addColorStop(1,'#8a4a0e')}else if(p[1]==='steel'){gr.addColorStop(0,'#ffffff');gr.addColorStop(.42,'#b9c4d6');gr.addColorStop(.5,'#6f7c92');gr.addColorStop(1,'#2e3646')}else{gr.addColorStop(0,'#ff8a5a');gr.addColorStop(1,'#a3160c')}
      g.fillStyle=gr;g.fillText(t,x,y);g.fillStyle='rgba(255,255,255,.35)';g.save();g.beginPath();g.rect(x,y-80,ws[i],22);g.clip();g.fillText(t,x,y);g.restore()}
    x+=ws[i]})}
  g.restore();
  /* ribbon */
  const rw=330,ry=52;g.fillStyle='#5a0d06';g.strokeStyle='#1d0c04';g.lineWidth=4;for(const sd of[-1,1]){g.beginPath();g.moveTo(sd*(rw/2-10),ry+8);g.lineTo(sd*(rw/2+46),ry+8);g.lineTo(sd*(rw/2+28),ry+29);g.lineTo(sd*(rw/2+46),ry+50);g.lineTo(sd*(rw/2-10),ry+50);g.closePath();g.fill();g.stroke()}
  const rg=g.createLinearGradient(0,ry,0,ry+44);rg.addColorStop(0,'#e0442a');rg.addColorStop(1,'#8e1a0e');g.fillStyle=rg;g.beginPath();g.moveTo(-rw/2,ry);g.quadraticCurveTo(0,ry-10,rw/2,ry);g.lineTo(rw/2,ry+42);g.quadraticCurveTo(0,ry+32,-rw/2,ry+42);g.closePath();g.fill();g.stroke();
  g.font='800 30px "Cinzel",Georgia,serif';g.fillStyle='#fff1d0';g.strokeStyle='rgba(60,8,2,.9)';g.lineWidth=4;spaced(g,'GLADIATOR',0,ry+31,12,'s');spaced(g,'GLADIATOR',0,ry+31,12);
  g.restore()}
/* the arena at sunset */
function drawArena(g,w,h,seed){let R=seed||7;const rn=()=>(R=(R*16807)%2147483647)/2147483647;
  const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#1f1640');sky.addColorStop(.38,'#7a2f4a');sky.addColorStop(.62,'#e47a3a');sky.addColorStop(.78,'#f7c873');sky.addColorStop(1,'#e8a65a');g.fillStyle=sky;g.fillRect(0,0,w,h);
  const sx=w*.5,sy=h*.6,sr=Math.min(w,h)*.26,sg=g.createRadialGradient(sx,sy,0,sx,sy,sr*2.4);sg.addColorStop(0,'rgba(255,240,190,1)');sg.addColorStop(.3,'rgba(255,200,110,.75)');sg.addColorStop(1,'rgba(255,160,80,0)');g.fillStyle=sg;g.fillRect(0,0,w,h);
  for(let i=0;i<50;i++){g.fillStyle=`rgba(255,240,220,${.2+rn()*.5})`;g.fillRect(rn()*w,rn()*h*.3,1.5,1.5)}
  /* colosseum: three tiers of arches on a gentle curve */
  const base=h*.74,tiers=[[.30,'#8a3c2c',.95],[.22,'#a34c32',.9],[.15,'#bd6238',.85]];let top=base;
  for(let t=0;t<3;t++){const[th,c]=tiers[t],hh=h*th*.55;top-=hh;const n=Math.round(w/(h*.075))+2,aw=w/n;g.fillStyle=c;g.fillRect(0,top,w,hh+1);g.fillStyle='rgba(40,10,20,.55)';
    for(let i=0;i<n;i++){const ax=i*aw+aw*.2,awi=aw*.6,ay=top+hh*.22,ah=hh*.72;g.beginPath();g.moveTo(ax,ay+ah);g.lineTo(ax,ay+awi/2);g.arc(ax+awi/2,ay+awi/2,awi/2,Math.PI,0);g.lineTo(ax+awi,ay+ah);g.fill()}
    g.fillStyle='rgba(255,220,170,.25)';g.fillRect(0,top,w,2)}
  for(let i=0;i<9;i++){const px=w*(.04+i*.115),ph=h*.09;g.strokeStyle='#3a1a1a';g.lineWidth=2;g.beginPath();g.moveTo(px,top);g.lineTo(px,top-ph);g.stroke();g.fillStyle=i%2?'#c8241a':'#f0b030';g.beginPath();g.moveTo(px,top-ph);g.quadraticCurveTo(px+ph*.35,top-ph*.92,px+ph*.6,top-ph*.8);g.lineTo(px,top-ph*.62);g.fill()}
  for(let i=0;i<600;i++){const y=top+rn()*(base-top),x=rn()*w;g.fillStyle=`hsla(${20+rn()*30},60%,${25+rn()*25}%,.55)`;g.fillRect(x,y,2,2)}
  const hz=g.createLinearGradient(0,base-h*.25,0,base);hz.addColorStop(0,'rgba(247,200,115,0)');hz.addColorStop(1,'rgba(247,200,115,.55)');g.fillStyle=hz;g.fillRect(0,base-h*.25,w,h*.25);
  const sand=g.createLinearGradient(0,base,0,h);sand.addColorStop(0,'#e7b06a');sand.addColorStop(1,'#9a5a2a');g.fillStyle=sand;g.fillRect(0,base,w,h-base);
  for(let i=0;i<220;i++){g.fillStyle=`rgba(${rn()<.5?'90,40,10':'255,230,180'},${.15+rn()*.2})`;g.fillRect(rn()*w,base+rn()*(h-base),2+rn()*3,1)}
  return base}
/* a figure lit from behind: dark silhouette with a warm rim */
function rimGlad(g,d,x,y,s,face,gl,mode,t,body,rim,dark){const W=g.canvas.width,H=g.canvas.height,o=mkC(W,H),q=o.getContext('2d');q.setTransform(d*s*face,0,0,d*s,d*x,d*y);drawGlad(q,gl,0,{mode,t});q.setTransform(1,0,0,1,0,0);
  const rimC=mkC(W,H),r=rimC.getContext('2d');r.drawImage(o,0,0);r.globalCompositeOperation='source-in';r.fillStyle=rim;r.fillRect(0,0,W,H);
  q.globalCompositeOperation='source-atop';q.globalAlpha=dark??.34;q.fillStyle=body;q.fillRect(0,0,W,H);q.globalAlpha=1;g.save();g.setTransform(1,0,0,1,0,0);
  g.fillStyle='rgba(40,10,4,.45)';g.beginPath();g.ellipse(d*x,d*y+d*2,d*s*14,d*s*2.5,0,0,Math.PI*2);g.fill();
  for(const[dx,dy]of[[-2,-1],[2,-1],[0,-2]])g.drawImage(rimC,dx*d*.9,dy*d*.9);g.drawImage(o,0,0);g.restore()}
function heroGlads(){const A=genFoe(9,'pit',{w:'sword',t:3,s:'round'}),B=genFoe(9,'pit',{w:'axe',t:3,s:'scutum'});for(const k of AK){A.gear[k]=3;B.gear[k]=2}A.gear.helm=4;B.gear.helm=3;return[A,B]}
function drawTitleArt(c){const r=c.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);if(!r.width)return;c.width=r.width*d;c.height=r.height*d;const g=c.getContext('2d'),w=r.width,h=r.height,mob=w<700;
  g.setTransform(d,0,0,d,0,0);if(BR.art){const im=BR.art,k=Math.max(w/im.width,h/im.height);g.drawImage(im,(w-im.width*k)/2,(h-im.height*k)/2,im.width*k,im.height*k);g.setTransform(d,0,0,d,0,0);drawLogo(g,w/2,mob?h*.2:h*.3,mob?w*.86:Math.min(w*.6,720));return}const base=drawArena(g,w,h,11);const[A,B]=BR.glads||(BR.glads=heroGlads());
  const fs=mob?h/230:h/130;rimGlad(g,d,mob?w*.2:w*.15,mob?h*.97:h*.95,fs,1,A,'win',0,'#170d2e','#ffb35a');rimGlad(g,d,mob?w*.8:w*.85,mob?h*.97:h*.95,fs,-1,B,'atk',.3,'#170d2e','#ffb35a');
  g.setTransform(d,0,0,d,0,0);const lw=mob?w*.86:Math.min(w*.6,720);drawLogo(g,w/2,mob?h*.2:h*.3,lw)}
/* hub cover, 1280×780: a full house, the sun behind them, and two gladiators mid-blow under the name */
function drawCover(g,w,h){const base=drawArena(g,w,h,23);let R=91;const rn=()=>(R=(R*16807)%2147483647)/2147483647,cx=w*.5,cy=h*.665;
  /* the crowd, on every tier */
  for(let r=0;r<3;r++){const y=base-h*[.012,.18,.302][r],sz=h*[.0125,.0105,.009][r];for(let x=-6;x<w+6;x+=sz*1.75){if(rn()<.1)continue;const X=x+rn()*3,Y=y-rn()*sz*.9,c=['#5a2430','#7a3a2a','#3c2038','#8a5a34','#6a2a24'][Math.floor(rn()*5)];g.fillStyle=c;g.fillRect(X-sz*.72,Y,sz*1.44,sz*1.7);g.fillStyle=['#c98a5c','#a56a40','#7a4a2c'][Math.floor(rn()*3)];g.beginPath();g.arc(X,Y-sz*.3,sz*.62,0,7);g.fill();if(rn()<.16){g.strokeStyle='#a56a40';g.lineWidth=sz*.42;g.beginPath();g.moveTo(X-sz*.5,Y+sz*.3);g.lineTo(X-sz*.9,Y-sz*1.7);g.moveTo(X+sz*.5,Y+sz*.3);g.lineTo(X+sz*.9,Y-sz*1.7);g.stroke()}}
    g.fillStyle=['#5c2418','#74301f','#8a4028'][r];g.fillRect(0,y+sz*1.3,w,h*.012);g.fillStyle='rgba(255,214,150,.5)';g.fillRect(0,y+sz*1.3,w,2)}
  /* light fanning out from behind the fight */
  g.save();g.globalCompositeOperation='screen';for(let i=0;i<18;i++){const a=-Math.PI*(i+.5)/18+(rn()-.5)*.06,l=w*.8,b=.022+rn()*.035,q=g.createRadialGradient(cx,cy,h*.08,cx,cy,l);q.addColorStop(0,'rgba(255,214,130,.34)');q.addColorStop(1,'rgba(255,170,90,0)');g.fillStyle=q;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a-b)*l,cy+Math.sin(a-b)*l);g.lineTo(cx+Math.cos(a+b)*l,cy+Math.sin(a+b)*l);g.fill()}
  const sun=g.createRadialGradient(cx,cy,0,cx,cy,h*.5);sun.addColorStop(0,'rgba(255,236,180,.85)');sun.addColorStop(.3,'rgba(255,190,100,.42)');sun.addColorStop(1,'rgba(255,140,60,0)');g.fillStyle=sun;g.fillRect(0,0,w,h);g.restore();
  drawLogo(g,w*.5,h*.262,w*.66);
  /* the two of them */
  const A=genFoe(9,'pit',{w:'sword',t:4,s:'round'}),B=genFoe(9,'pit',{w:'axe',t:3,s:'scutum'});for(const k of AK){A.gear[k]=4;B.gear[k]=3}B.gear.helm=3;A.gear.helm=4;
  const s=h/94,y=h*.955;g.fillStyle='rgba(60,20,4,.5)';for(const x of[.355,.655]){g.beginPath();g.ellipse(w*x,y+3,s*19,s*2.9,0,0,7);g.fill()}
  rimGlad(g,1,w*.355,y,s,1,A,'atk',.42,'#2a1030','#ffd890',.1);rimGlad(g,1,w*.655,y,s,-1,B,'atk',.33,'#2a1030','#ffc070',.12);
  g.setTransform(1,0,0,1,0,0);
  /* sparks where the blades meet */
  const X=w*.578,Y=h*.785;g.save();g.globalCompositeOperation='lighter';const f=g.createRadialGradient(X,Y,0,X,Y,h*.13);f.addColorStop(0,'rgba(255,255,235,1)');f.addColorStop(.18,'rgba(255,226,140,.85)');f.addColorStop(1,'rgba(255,150,40,0)');g.fillStyle=f;g.fillRect(X-h*.15,Y-h*.15,h*.3,h*.3);g.lineCap='round';
  for(let i=0;i<46;i++){const a=rn()*6.283,r0=h*(.02+rn()*.05),l=h*(.02+rn()*.1),e=.4+rn()*.6;g.strokeStyle=`rgba(255,${190+rn()*60|0},${90+rn()*90|0},${e})`;g.lineWidth=1.4+rn()*3;g.beginPath();g.moveTo(X+Math.cos(a)*r0,Y+Math.sin(a)*r0);g.lineTo(X+Math.cos(a)*(r0+l),Y+Math.sin(a)*(r0+l)+l*l*.004);g.stroke()}g.restore();
  /* dust round their feet, and embers in the air */
  for(let i=0;i<34;i++){const x=w*(.12+rn()*.76),r=h*(.02+rn()*.05),yy=h*(.945+rn()*.045),q=g.createRadialGradient(x,yy,0,x,yy,r);q.addColorStop(0,'rgba(240,190,120,.32)');q.addColorStop(1,'rgba(240,190,120,0)');g.fillStyle=q;g.fillRect(x-r,yy-r,r*2,r*2)}
  for(let i=0;i<70;i++){g.fillStyle=`rgba(255,${180+rn()*60|0},110,${.25+rn()*.55})`;g.beginPath();g.arc(rn()*w,h*(.3+rn()*.66),.8+rn()*2,0,7);g.fill()}
  const v=g.createRadialGradient(cx,h*.52,h*.5,cx,h*.52,w*.66);v.addColorStop(0,'rgba(20,6,20,0)');v.addColorStop(1,'rgba(20,6,20,.62)');g.fillStyle=v;g.fillRect(0,0,w,h)}

