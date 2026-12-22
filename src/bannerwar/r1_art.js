/* ===================== BANNER WAR: battlefield, castles and effects ===================== */
const FX0=XW[0]+12,FX1=XW[1]-12;
TP.tundra={sky:['#5f7fa6','#b8cde0','#eef2f4'],sun:'sun',sunc:'255,250,235',cloud:['#ffffff','#c8d2de'],mt:['#a9b8c9','#8a9cb2'],snow:1,hill:['#7d8f86','#64766e'],deco:'pines',
  g:['#9aa88e','#8a9a80','#b2bea4'],gd:'#6e7c66',road:['#b8ad98','#9a8f7a','#d0c6b0'],rut:'#7a705e',bits:['#ffffff','#e8eef4','#a8b8c8'],verge:'stones'};
/* sprite size: tall lanes on a phone, but never so big that a lane is one man wide */
layout=function(W,H){if(LAY.W===W&&LAY.H===H)return LAY;LAY.W=W;LAY.H=H;LAY.sky=Math.round(clamp(H*.155,46,124));LAY.lt=LAY.sky;
  const tot=H-LAY.sky-4;let sum=0;for(let l=0;l<NL;l++)sum+=DS(l);let y=LAY.sky;for(let l=0;l<NL;l++){LAY.lhs[l]=tot*DS(l)/sum;LAY.ly[l]=y;y+=LAY.lhs[l]}
  LAY.lh=tot/NL;LAY.sc=clamp(Math.min(LAY.lh/40,W/285),.6,2.8);LAY.v++;return LAY};
const SX=(x,l,y)=>XS(x,LY(l,y||0));
/* ---------- lane terrain painted on top of the plain ---------- */
function laneBand(g,l,x0,x1,top,bot,fill){g.beginPath();for(let x=x0;x<=x1;x+=8)g.lineTo(x,top(x));for(let x=x1;x>=x0;x-=8)g.lineTo(x,bot(x));g.closePath();g.fillStyle=fill;g.fill()}
function tree(g,x,y,s,c,kind){SK.tree(g,x,y,(kind==='pine'?30:kind==='dead'?24:27)*s,kind==='pine'?'pine':kind==='dead'?'dead':'oak',SK.rng(Math.round(x*13+y*7)),kind==='dead'?'#3a3440':c)}
function paintLanes(g,lanes,P,R,terr){const x0=XS(FX0+8,LAY.H/2),x1=XS(FX1-8,LAY.H/2),deadT=terr==='blight',tk=terr==='forest'||terr==='tundra'?'pine':deadT?'dead':'round';
  lanes.forEach((ln,l)=>{const s=SCL(l),top=LAY.ly[l],h=LAY.lhs[l],mid=LY(l,0),T=ln.terr||ln;
    if(T==='road'){laneBand(g,l,x0,x1,x=>roadEdge(l,x,-1,l*1.7),x=>roadEdge(l,x,1,l*1.7),P.road[1]);laneBand(g,l,x0,x1,x=>roadEdge(l,x,-1,l*1.7)+1.5*s,x=>roadEdge(l,x,1,l*1.7)-2*s,P.road[0]);
      g.strokeStyle=rgba(P.rut,.55);g.lineWidth=1.1*s;for(const k of[-.35,.35]){g.beginPath();for(let x=x0;x<=x1;x+=10)g.lineTo(x,mid+k*h*.25+Math.sin(x*.05+l)*.6);g.stroke()}
      for(let i=0;i<(x1-x0)/14;i++){const x=x0+R()*(x1-x0);g.fillStyle=rgba(P.road[2],.7);g.fillRect(x,mid+(R()-.5)*h*.4,1.6*s,1*s)}}
    else if(T==='forest'){const gr=g.createLinearGradient(0,top,0,top+h);gr.addColorStop(0,'rgba(20,40,15,.32)');gr.addColorStop(1,'rgba(20,40,15,.12)');g.fillStyle=gr;g.fillRect(x0,top,x1-x0,h);
      const c=terr==='tundra'?'#4d6b58':deadT?'#3a3440':'#2f5e2e';for(let x=x0+6;x<x1;x+=(9+R()*10)*s){if(R()<.15)continue;tree(g,x,top+h*.16+R()*h*.08,s*(.8+R()*.35),R()<.5?c:shade(c,1.15),R()<.6?tk:'round')}
      for(let x=x0;x<x1;x+=(14+R()*20)*s)VERGE.ferns(g,x,top+h*(.85+R()*.1),s,P,R)}
    else if(T==='mud'){g.fillStyle='rgba(70,48,28,.28)';g.fillRect(x0,mid-h*.32,x1-x0,h*.6);for(let i=0;i<(x1-x0)/18;i++){const x=x0+R()*(x1-x0),y=mid+(R()-.5)*h*.5,rx=(5+R()*12)*s;g.fillStyle=R()<.5?'rgba(84,58,34,.55)':'rgba(60,42,26,.5)';g.beginPath();g.ellipse(x,y,rx,rx*.28,0,0,TAU);g.fill();
      if(R()<.35){g.fillStyle='rgba(170,190,210,.35)';g.beginPath();g.ellipse(x+rx*.2,y,rx*.5,rx*.1,0,0,TAU);g.fill()}}}
    else if(T==='river'){const a=x=>mid-h*.34+Math.sin(x*.03+l)*2*s,b=x=>mid+h*.36+Math.sin(x*.025+l*2)*2*s;laneBand(g,l,x0-30,x1+30,x=>a(x)-3*s,x=>b(x)+3*s,'#8a7a5a');
      const gr=g.createLinearGradient(0,mid-h*.35,0,mid+h*.35);gr.addColorStop(0,'#3d6f96');gr.addColorStop(.5,'#4f8bb5');gr.addColorStop(1,'#2e5a7e');laneBand(g,l,x0-30,x1+30,a,b,gr);
      g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=.8*s;for(let i=0;i<(x1-x0)/22;i++){const x=x0+R()*(x1-x0),y=mid+(R()-.5)*h*.5;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+4*s,y-1.2*s,x+9*s,y);g.stroke()}
      for(let x=x0;x<x1;x+=(10+R()*16)*s)for(let i=0;i<4;i++)blade(g,x+i*1.4*s,a(x)+1,(4+R()*4)*s,'#4f6a32',.8*s);
      // the ruined bridge: nobody crosses here
      const bx=(x0+x1)/2;g.fillStyle='#6a5a48';g.fillRect(bx-24*s,a(bx)-2*s,10*s,4*s);g.fillRect(bx+14*s,b(bx)-3*s,10*s,4*s);g.fillStyle='#5a4a38';for(const k of[-20,-14,18,24])g.fillRect(bx+k*s,mid-h*.2+(k>0?h*.25:0),2*s,h*.2)}
    else if(T==='hill'){const gr=g.createRadialGradient((x0+x1)/2,mid+h*.2,0,(x0+x1)/2,mid+h*.2,(x1-x0)*.45);gr.addColorStop(0,rgba(P.g[2],.55));gr.addColorStop(1,rgba(P.g[2],0));g.fillStyle=gr;g.save();g.beginPath();g.rect(x0,top+2,x1-x0,h-2);g.clip();g.fillRect(x0,top,x1-x0,h);
      g.strokeStyle=rgba(P.gd,.35);g.lineWidth=1*s;for(let k=1;k<=3;k++){g.beginPath();g.ellipse((x0+x1)/2,mid+h*.25,(x1-x0)*.12*k,h*.12*k,0,Math.PI,TAU);g.stroke()}g.restore();for(let i=0;i<(x1-x0)/40;i++)VERGE.rocks(g,x0+R()*(x1-x0),top+h*(.2+R()*.7),s*.8,TP.badlands,R)}
  });}
function paintField(terr,lanes){const src=paintBG(terr),c=mkC(src.width,src.height),g=c.getContext('2d'),d=DPR();g.drawImage(src,0,0);g.save();g.scale(d,d);paintLanes(g,lanes,TP[terr]||TP.meadow,RNG(lanes.map(x=>x.terr).join('').length*31+LAY.W),terr);
  // faint lane bands so the six lanes read at a glance
  for(let l=0;l<NL;l++){const x0=XS(FX0,LAY.ly[l]);if(l%2){g.fillStyle='rgba(0,0,0,.045)';g.fillRect(x0,LAY.ly[l],LAY.W-2*x0,LAY.lhs[l])}if(l){g.fillStyle='rgba(255,255,240,.07)';g.fillRect(x0,LAY.ly[l]-1,LAY.W-2*x0,1);g.fillStyle='rgba(0,0,0,.08)';g.fillRect(x0,LAY.ly[l],LAY.W-2*x0,1)}}
  // the no-man's-land marker in the middle of every lane
  for(let l=0;l<NL;l++){if(lanes[l].terr==='river')continue;const s=SCL(l);for(const x of[400,600]){const X=SX(x,l,-.9);g.fillStyle='rgba(60,40,20,.35)';g.fillRect(X-.8*s,LY(l,-.9)-6*s,1.6*s,6*s)}}
  g.restore();return c}
/* ---------- castles: three wall segments, towers and a keep ---------- */
const CASTK={iron:'humans',clans:'orcs',elves:'elves',legion:'undead',horde:'orcs'};
const segBand=gi=>[gi?LAY.ly[gi*2]:LAY.ly[0]-LAY.sky*.2,gi<2?LAY.ly[gi*2+2]:LAY.H];
function paintCastle2(fac){const H=LAY.H,sk=LAY.sky,d=DPR(),s=LAY.sc,edge=y=>XS(FX0-14,y),cw=Math.ceil(XS(FX0+34,sk)+12),C=CAST[CASTK[fac]],R=RNG(fac.length*131+Math.round(H));
  const mk=()=>{const c=mkC(cw*d,H*d),g=c.getContext('2d');g.scale(d,d);if(fac==='horde')g.filter='brightness(.78) sepia(.25) saturate(1.3)';if(fac==='clans')g.filter='hue-rotate(-12deg) saturate(.85) brightness(1.05)';return[c,g]};
  const[c,g]=mk();const I={c,cw,flames:[],towers:[],cracks:[[],[],[]],kc:[],keep:null,tc:[],rub:[]},wt=sk-sk*.16;I.wt=wt;
  const wallP=()=>{g.beginPath();g.moveTo(0,wt);g.lineTo(edge(wt),wt);for(let y=wt;y<=H;y+=6)g.lineTo(edge(y),y);g.lineTo(edge(H),H);g.lineTo(0,H);g.closePath()};
  g.save();g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=10*s;g.shadowOffsetX=4*s;wallP();g.fillStyle='#000';g.fill();g.restore();
  g.save();wallP();g.clip();C.wall(g,0,cw,wt-4,H,R,s);const gr=g.createLinearGradient(0,0,edge(H),0);gr.addColorStop(0,'rgba(0,0,0,.42)');gr.addColorStop(.55,'rgba(0,0,0,.06)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,cw,H);g.restore();
  C.front(g,edge,wt,H,R,s);
  // segment seams: buttresses between the three sections
  for(const b of[2,4]){const y=LAY.ly[b];g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,y-1.5*s,edge(y)+2,3*s);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(0,y-1.5*s,edge(y)+2,1*s)}
  const kc=mkC(cw*d,H*d),kg=kc.getContext('2d');kg.scale(d,d);if(g.filter)kg.filter=g.filter;C.keep(kg,edge(wt)*.46,wt,sk,s,R,I);I.kcv=kc;
  for(let gi=0;gi<3;gi++){const b=gi*2+1,y=LAY.ly[b]+LAY.lhs[b]*.06,Rr=clamp(edge(y)*.24,8,26)*DS(b),cx=edge(y)-Rr*.7,ht=Rr*2.5;const[tc,tg]=mk();C.tower(tg,cx,y,Rr,ht,true,SCL(b),R,I);I.tc[gi]=tc;I.towers.push({x:cx,y:y-ht-Rr*.6,b,gi,by:y,Rr});
    // cracks for this segment
    const[y0,y1]=segBand(gi);for(let i=0;i<7;i++){const yy=lerp(Math.max(y0,wt)+6,y1-6,R()),pts=[[edge(yy)-1,yy]];let x=edge(yy)-1,q=yy;for(let j=0;j<5;j++){x-=(3+R()*6)*s;q+=(R()-.5)*9*s;pts.push([x,q])}I.cracks[gi].push(pts)}
    // rubble left when the segment falls
    const[rc,rg]=mk();const ry0=Math.max(y0,wt),stones=[];for(let i=0;i<70;i++){const yy=lerp(ry0,y1,Math.pow(R(),.8)),ex=edge(yy);stones.push([ex*(.15+R()*.95),yy,(2+R()*5)*s])}stones.sort((a,b)=>a[1]-b[1]);
    const base=CASTK[fac]==='orcs'?'#6c4a2c':CASTK[fac]==='elves'?'#c8c0a8':CASTK[fac]==='undead'?'#4a4456':'#a59f93';
    for(const[x,yy,r]of stones){rg.fillStyle='rgba(0,0,0,.25)';rg.beginPath();rg.ellipse(x+r*.4,yy+r*.4,r*1.2,r*.45,0,0,TAU);rg.fill();rg.fillStyle=shade(base,.8+R()*.4);rg.beginPath();rg.moveTo(x-r,yy);rg.lineTo(x-r*.6,yy-r*.8);rg.lineTo(x+r*.5,yy-r);rg.lineTo(x+r,yy-r*.2);rg.lineTo(x+r*.6,yy+r*.3);rg.closePath();rg.fill();rg.fillStyle='rgba(255,255,255,.15)';rg.fillRect(x-r*.5,yy-r*.85,r*.8,r*.25)}
    // stumps of the broken wall
    rg.fillStyle=shade(base,.7);for(let i=0;i<4;i++){const yy=lerp(ry0,y1,(i+.5)/4),ex=edge(yy);rg.fillRect(ex*.1,yy-(6+R()*10)*s,ex*.35,(6+R()*10)*s)}I.rub[gi]=rc}
  for(let i=0;i<8;i++){const kx=I.keep?I.keep.x:cw*.3,pts=[[kx+(R()-.5)*20*s,sk*.4+R()*sk*.4]];for(let j=0;j<4;j++){const p=pts[pts.length-1];pts.push([p[0]+(R()-.5)*8*s,p[1]+(2+R()*5)*s])}I.kc.push(pts)}
  return I}
function drawCastle(g,S,si,B,CI){const W=LAY.W,H=LAY.H,t=B.t,d=DPR(),F=FAC[S.fac],s=LAY.sc,kh=S.keep.hp/S.keep.max;
  const fall=B.over&&((B.res==='win'&&si===1)||(B.res==='lose'&&si===0))?Math.min(1,B.endT/1.8):0;
  g.save();if(si){g.translate(W,0);g.scale(-1,1)}
  const blit=(c,y0,y1)=>{y0=Math.max(0,y0);g.drawImage(c,0,y0*d,CI.cw*d,(y1-y0)*d,0,y0,CI.cw,y1-y0)};
  // the keep sits behind the walls
  g.save();if(fall){g.translate((Math.random()-.5)*6*(1-fall),fall*fall*H*.12);g.globalAlpha=1-fall*.5}g.drawImage(CI.kcv,0,0,CI.cw,H);
  g.strokeStyle='rgba(20,12,8,.75)';g.lineWidth=1.2*s;for(let i=0;i<Math.min(CI.kc.length,Math.floor((1-kh)*10));i++){g.beginPath();CI.kc[i].forEach((p,j)=>j?g.lineTo(...p):g.moveTo(...p));g.stroke()}
  if(CI.keep){g.save();if(si){g.translate(CI.keep.x*2,0);g.scale(-1,1)}bannerCloth(g,CI.keep.x,CI.keep.y,CI.keep.h,S.ban||F.col,F.col2,t,s);g.restore()}
  g.restore();
  blit(CI.c,0,segBand(0)[0]);
  for(let gi=0;gi<3;gi++){const sg=S.segs[gi],[y0,y1]=segBand(gi),hp=sg.hp/sg.max,tw=CI.towers[gi];
    if(sg.dead){blit(CI.rub[gi],y0,y1);continue}
    blit(CI.c,y0,y1);g.strokeStyle='rgba(20,12,8,.78)';g.lineWidth=1.3*s;g.lineCap='round';for(let i=0;i<Math.min(7,Math.floor((1-hp)*9));i++){g.beginPath();CI.cracks[gi][i].forEach((p,j)=>j?g.lineTo(...p):g.moveTo(...p));g.stroke()}
    g.drawImage(CI.tc[gi],0,0,CI.cw,H);
    if(sg.sil){const bx=tw.x+tw.Rr*.2,by=tw.y+tw.Rr*.6,E=B.s[1-si];g.save();if(si){g.translate(bx*2,0);g.scale(-1,1)}bannerCloth(g,bx,by,16*s,E.ban||E.F.col,E.F.col2,t*1.3,s);g.restore()}
    if(hp<.5){for(let j=0;j<4;j++){const k=((t*.4+j/4+gi*.21)%1);circle(g,tw.x+Math.sin(j+t+gi)*4*s+k*10*s,tw.y-k*40*s,(3+k*10)*s,`rgba(${55+k*30},${50+k*30},${50+k*30},${.5*(1-k)})`)}}
    if(hp<.25)flame(g,tw.x,tw.y+tw.Rr,s*1.1,'fire',t+gi)}
  for(const f of CI.flames)flame(g,f.x,f.y,f.s,f.k,t+si*1.7);
  if(CI.orb){const p=.7+.3*Math.sin(t*3);circle(g,CI.orb.x,CI.orb.y+Math.sin(t*2)*1.5,2.6*s,'#d8ffe8');g.save();g.globalCompositeOperation='lighter';circle(g,CI.orb.x,CI.orb.y,9*s,`rgba(125,255,176,${.25*p})`);g.restore()}
  if(kh<.6&&CI.keep){for(let j=0;j<6;j++){const k=((t*.3+j/6)%1);circle(g,CI.keep.x+k*14*s,CI.keep.y+CI.keep.h-k*50*s,(4+k*12)*s,`rgba(${50+k*30},${45+k*30},${45+k*30},${.55*(1-k)})`)}if(kh<.3)flame(g,CI.keep.x-6*s,CI.keep.y+CI.keep.h*1.2,s*1.4,'fire',t)}
  g.restore();
  if(fall>0&&fall<1){const x0=si?W-CI.cw*.5:CI.cw*.5;for(let i=0;i<7;i++){const y=LAY.sky*.5+(H-LAY.sky*.5)*(i+.5)/7,k=fall;circle(g,x0+Math.sin(i*3)*CI.cw*.3,y-k*20,(14+k*30)*s,`rgba(150,135,115,${.45*(1-k)})`)}}}
function towerScr(CI,si,gi){const t=CI.towers[gi];return{x:si?LAY.W-t.x:t.x,y:t.y}}
function keepScr(CI,si){const k=CI.keep||{x:CI.cw*.3,y:LAY.sky*.4,h:0};return{x:si?LAY.W-k.x:k.x,y:k.y+k.h}}
function wallFace(si,gi){const l=gi*2+(gi===2?0:1),y=LY(l,0);return{x:XS(si?FX1+14:FX0-14,y),y}}
/* ---------- the frame cache, now one entry per faction and unit ---------- */
const BOX2={},FR2={};let FRK2='';
/* which part of the sprite list a frame belongs to: [mode, how far through, variant, box] */
const FMODE=i=>i<OI?['w',i/NWF,0,0]:i<OA?['i',(i-OI)/NIF,0,0]:i<OB?['a',AK[i-OA],0,1]:i<OD?['a',AK[i-OB],1,1]:i<OE?['d',(i-OD+1)/NDF,0,2]:['d',(i-OE+1)/NDF,1,3];
function drawFrame2(g,k,i){const[m,q,v]=FMODE(i);const on=STY.now;STY.now=m==='i'?q*2.856+.2:1.6;g.save();try{SPRF[k](g,m,q,v)}finally{g.restore();STY.now=on}}
function boxOf(k,fr){const S=1,cw=300,ch=190,ox=140,oy=150,c=boxOf.c||(boxOf.c=mkC(cw,ch)),g=boxOf.g||(boxOf.g=c.getContext('2d',{willReadFrequently:true}));let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cw,ch);
  for(const i of fr){g.setTransform(S,0,0,S,ox,oy);drawFrame2(g,k,i)}const D=g.getImageData(0,0,cw,ch).data;for(let y=0;y<ch;y++){const r=y*cw*4;for(let x=0;x<cw;x++)if(D[r+x*4+3]>8){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
  return{x0:x0-ox-2,y0:y0-oy-2,x1:x1-ox+3,y1:y1-oy+3}}
function sprBox2(k,b){const id=k+(b||0);if(BOX2[id])return BOX2[id];const R=n=>[...Array(n).keys()],st=boxOf(k,!b?R(OA):b===1?R(16).map(i=>i+OA):b===2?R(6).map(i=>i+OD):R(6).map(i=>i+OE));if(!b)st.top=boxOf(k,[OI]).y0+2;return BOX2[id]=st}
function paintFrame2(k,i,SP){const b=sprBox2(k,FMODE(i)[3]),o=Math.max(.8,SP*.42),pad=Math.ceil(o)+2,cw=Math.ceil((b.x1-b.x0)*SP)+pad*2,ch=Math.ceil((b.y1-b.y0)*SP)+pad*2,ox=pad-b.x0*SP,oy=pad-b.y0*SP;
  const A=paintFrame2.c||(paintFrame2.c=mkC(8,8));if(A.width<cw)A.width=cw;if(A.height<ch)A.height=ch;const g=A.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,A.width,A.height);g.setTransform(SP,0,0,SP,ox,oy);g.lineJoin='round';const late=STY.late=[];drawFrame2(g,k,i);STY.late=null;
  g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';const gr=g.createLinearGradient(0,0,0,ch);gr.addColorStop(0,'rgba(255,246,222,.1)');gr.addColorStop(.6,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(20,12,30,.2)');g.fillStyle=gr;g.fillRect(0,0,cw,ch);
  const C=mkC(cw,ch),h=C.getContext('2d');for(const[dx,dy]of OUT8)h.drawImage(A,0,0,cw,ch,dx*o,dy*o,cw,ch);h.globalCompositeOperation='source-in';h.fillStyle='rgba(22,14,10,.88)';h.fillRect(0,0,cw,ch);h.globalCompositeOperation='source-over';h.drawImage(A,0,0,cw,ch,0,0,cw,ch);for(const f of late){h.save();f(h);h.restore()}
  return{c:C,ox,oy,SP}}
/* frames are painted the first time they are needed; warmStep paints the rest a few at a time */
function frames2(k,sc){const SP=(sc||LAY.sc)*DPR()*1.06,key=SP.toFixed(3);if(FRK2!==key&&!sc){for(const x in FR2)delete FR2[x];FRK2=key;WARM=[]}
  const id=k+(sc?'@'+sc:'');return FR2[id]||(FR2[id]={k,SP,a:[],get(i){return this.a[i]||(this.a[i]=paintFrame2(k,i,SP))}})}
let WARM=[];
function warm2(B){WARM=[];for(const S of B.s)S.roster.forEach((t,n)=>{const F=frames2(S.fac+':'+t);if(n<4)for(const i of[0,3,6,9,OI])F.get(i);for(let i=0;i<NF2;i++)WARM.push([F,i,n*60+(i<OA?0:i<OD?90:200)+i])});WARM.sort((a,b)=>b[2]-a[2])}
function warmStep(ms){const t0=performance.now();while(WARM.length&&performance.now()-t0<ms){const[F,i]=WARM.pop();F.get(i)}}
function portrait(fac,t,px){const k=fac+':'+t,b=sprBox2(k),big=UT[t].cls==='cav'||UT[t].cls==='sie',h=Math.min(-b.top+3,UT[t].cls==='sie'?80:f0(t,fac)?74:46),sc=big?Math.min(px*1.35/(b.x1-b.x0),px*.95/h):px*.95/h,c=mkC(px*DPR(),px*DPR()),g=c.getContext('2d'),SP=sc*DPR(),cx=big?(b.x0+b.x1)/2:-2;g.setTransform(SP,0,0,SP,(px/2-cx*sc)*DPR(),(px*.95)*DPR());g.lineJoin='round';drawFrame2(g,k,OI);return c}
const f0=(t,f)=>t==='heavy'&&f==='elves';
/* ---------- soldiers on the field ---------- */
/* the wind-up is shown while the unit's timer runs down, so the blow lands on the hit */
const WIND=t=>({archer:.5,longbow:.6,xbow:.4,catapult:.7,ballista:.5,ram:.7,heavy:.36,knight:.34}[t]||.26);
function unitFrame(u,f){const T=u.type;if(u.dead)return(u.id%2?OD:OE)+Math.min(NDF-1,Math.floor(u.dead/.095));if(u.rise>0)return OD+Math.min(NDF-1,Math.floor(u.rise/.13));
  if(u.atkT>(u._la||0)+.01)u._hit=(u._hit||0)+1;u._la=u.atkT;const O=((u._hit||0)+u.id)%2?OA:OB,TH=[0,.1,.18,.25,.36,.5,.65,.84],at=k=>{let i=0;while(i<7&&TH[i+1]<=k)i++;return i};
  const fight=u.atkT>0||(u._hit&&u.cd>0&&!(u._mv>0)),W=Math.min(WIND(T),.45/(u.st.rate||1));
  if(u.atkT>0)return((u._hit+u.id-1)%2?OA:OB)+at(.26+(1-u.atkT/.4)*.74);if(fight&&u.cd<W)return O+at(.24*(1-u.cd/W));
  if(u._mv>0){const px=(SX(700,u.lane)-SX(300,u.lane))/400,c=u.walk/.035*px/(CYCF(f,T)*SCL(u.lane)*.92)+u.id*.37;return Math.floor((c%1+1)%1*NWF)%NWF}
  const slow=T==='xbow'||T==='catapult'?1.5:1;return OI+Math.floor(((u.cd>0&&u._hit&&slow>1?1-Math.min(1,u.cd*u.st.rate):(performance.now()/1000/1.15+u.id*.29)%1))*NIF*.999)}
/* the fallen stay on the field for a while */
function drawBodies(g,B){const L=BV.bodies||(BV.bodies=[]);for(const u of B.u)if(u.dead>.6&&!u.reviveAt&&!u._body){u._body=1;L.push({x:u.x,l:u.lane,y:u.y,si:u.si,k:B.s[u.si].fac+':'+u.type,i:(u.id%2?OD:OE)+NDF-1,t:B.t,b:u.boss,sie:UT[u.type].cls==='sie'})}
  if(L.length>70)L.splice(0,L.length-70);BV.bodies=L.filter(q=>B.t-q.t<18);BV.bodies.sort((a,b)=>LY(a.l,a.y)-LY(b.l,b.y));
  for(const q of BV.bodies){const s=SCL(q.l),x=SX(q.x,q.l,q.y),y=LY(q.l,q.y),a=clamp((18-(B.t-q.t))/3,0,1),sc=s/LAY.sc*(q.b?1.35:1)/(DPR()*1.06),f=frames2(q.k).get(q.i);g.save();g.globalAlpha=a*.96;g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(x,y+1,(q.sie?24:15)*s,2.6*s,0,0,TAU);g.fill();g.translate(x,y);if(q.si)g.scale(-1,1);g.scale(sc,sc);g.drawImage(f.c,-f.ox,-f.oy);g.restore();if(q.sie&&B.t-q.t<9)SK.smoke(g,x,y-8*s,7*s,B.t+q.x,4,'#4a4440',.4*a)}
  for(const q of BV.stuck||[]){const s=SCL(q.l);g.globalAlpha=clamp((16-(B.t-q.t))/3,0,1);g.strokeStyle='#5a4028';g.lineWidth=1*s;g.beginPath();g.moveTo(q.X,q.Y);g.lineTo(q.X-q.d*3*s,q.Y-9*s);g.stroke();g.strokeStyle='#f0ece0';g.lineWidth=2*s;g.beginPath();g.moveTo(q.X-q.d*2.4*s,q.Y-7*s);g.lineTo(q.X-q.d*3*s,q.Y-9*s);g.stroke()}g.globalAlpha=1;if(BV.stuck)BV.stuck=BV.stuck.filter(q=>B.t-q.t<16)}
/* sentries walk the wall beside each tower and shoot when it does */
function drawSentries(g,B,si,CI){const S=B.s[si];for(let gi=0;gi<3;gi++){const sg=S.segs[gi];if(sg.dead||sg.sil)continue;const l=gi*2+(gi===2?0:0),s=SCL(l),fc=wallFace(si,gi),F=frames2(S.fac+':archer'),w=B.t*.32+gi*1.7+si,sh=B.shots.some(p=>p.tower&&!p.keep&&p.si===si&&p.seg===gi&&p.t<.3),wk=Math.sin(w),mv=Math.abs(Math.cos(w))>.35&&!sh,y=LY(l,-.35),x=XS(si?FX1+14:FX0-14,y)+(si?1:-1)*(30+wk*6)*s,f=F.get(sh?OA+3:mv?Math.floor(((B.t*.8+gi*.3)%1)*NWF):OI+Math.floor((B.t*.8%1)*NIF)),sc=s/LAY.sc*.9/(DPR()*1.06);let d=si?-1:1;if(mv&&!sh)d=Math.cos(w)*(si?1:-1)>0?1:-1;
    g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(x,y+1,7*s,2*s,0,0,TAU);g.fill();g.save();g.translate(x,y);g.scale(d*sc,sc);g.drawImage(f.c,-f.ox,-f.oy);g.restore()}}
function drawUnit(g,u,B,mine){if(u._body)return;const l=u.lane,s=SCL(l),k=B.s[u.si].fac+':'+u.type,FR=frames2(k),i=unitFrame(u,B.s[u.si].fac),f=FR.get(i);
  let x=SX(u.x,l,u.y),y=LY(l,u.y);if(u.onWall){const fc=wallFace(1-u.si,SEGOF(l));x=fc.x+(u.si?14:-14)*s;y=LY(l,-.6)-LAY.lhs[l]*.35}
  const cl=UT[u.type].cls;if(!u.dead&&u.hitT>0)x-=(u.si?-1:1)*Math.min(1,u.hitT*7)*(cl==='sie'?.6:2.2)*s;if(!u.dead&&u._mv>0&&(cl==='cav'?Math.random()<.16:cl!=='sp'&&Math.random()<.022))addP({x:x-(u.si?-1:1)*8*s,y:y-1,vx:(u.si?1:-1)*8*s,vy:-5*s,r:(cl==='cav'?3.4:2)*s,c:TERRK(B)==='tundra'?'#e8eef4':'#b8a482',k:'smoke',life:.7});const dc=s/LAY.sc*(u.boss?1.35:1);let a=1;if(u.stealth&&!(B.s[mine].scoutT>0))a*=u.si===mine?.5:.14+.06*Math.sin(B.t*6+u.id);
  // ground shadow
  g.fillStyle=`rgba(0,0,0,${.22*a})`;g.beginPath();g.ellipse(x,y+1,(UT[u.type].cls==='cav'||UT[u.type].cls==='sie'?16:8)*s*(u.boss?1.4:1),2.6*s,0,0,TAU);g.fill();
  if(u.boss&&!u.dead){g.save();g.globalCompositeOperation='lighter';const r=g.createRadialGradient(x,y-14*s,0,x,y-14*s,34*s);r.addColorStop(0,'rgba(255,90,40,.3)');r.addColorStop(1,'rgba(255,90,40,0)');g.fillStyle=r;g.fillRect(x-34*s,y-48*s,68*s,68*s);g.restore()}
  g.save();g.globalAlpha=a;g.translate(x,y);if(u.si)g.scale(-1,1);const sc=dc/(DPR()*1.06);g.scale(sc,sc);g.drawImage(f.c,-f.ox,-f.oy);g.restore();
  if(u.dead)return;
  if(u.b.burn)flame(g,x+(Math.random()-.5)*4*s,y-6*s,s*.8,'fire',B.t+u.id);
  if(u.b.root){g.strokeStyle='#4f7a2a';g.lineWidth=1.4*s;for(let i=0;i<4;i++){g.beginPath();g.moveTo(x+(i-1.5)*4*s,y+1);g.quadraticCurveTo(x+(i-1.5)*6*s,y-8*s,x+(i-1.5)*2*s,y-12*s);g.stroke()}}
  if(u.b.rally||u.b.horn||u.b.lust){g.save();g.globalCompositeOperation='lighter';circle(g,x,y-2*s,9*s,u.b.lust?'rgba(255,60,30,.16)':'rgba(255,220,120,.14)');g.restore()}
  if(u.hitT>0){g.save();g.globalCompositeOperation='lighter';circle(g,x,y-14*s*dc/s,6*s,'rgba(255,255,255,.18)');g.restore()}
  if(u.hp<u.max||u.boss){const bw=(u.boss?34:14)*s,bx=x-bw/2,by=y-(BOX2[k]?-BOX2[k].top:40)*s*dc/s-5*s,k2=u.hp/u.max;g.fillStyle='rgba(0,0,0,.55)';g.fillRect(bx-1,by-1,bw+2,(u.boss?4:2.6)*s+2);
    g.fillStyle=u.si===mine?(k2>.4?'#6fd36a':'#e8b040'):(k2>.4?'#e85a4a':'#e8b040');g.fillRect(bx,by,bw*k2,(u.boss?4:2.6)*s);
    if(u.boss){g.font=`700 ${Math.round(9*s+3)}px Georgia,serif`;g.textAlign='center';g.fillStyle='#ffe8c0';g.strokeStyle='rgba(0,0,0,.7)';g.lineWidth=3;g.strokeText(u.st.name||'',x,by-4*s);g.fillText(u.st.name||'',x,by-4*s)}}}
/* ---------- missiles ---------- */
function shotPos(p,B,CI){const k=Math.max(0,Math.min(1,p.t/p.dur));let x0,y0;
  if(p.tower){const o=p.keep?keepScr(CI[p.si],p.si):towerScr(CI[p.si],p.si,p.seg!=null?p.seg:SEGOF(p.lane));x0=o.x;y0=o.y}else{x0=SX(p.x,p.lane,p.y);y0=LY(p.lane,p.y)-(p.wall?10:14)*SCL(p.lane)}
  let x1,y1;if(p.wall){const f=wallFace(1-p.si,SEGOF(p.lane));x1=f.x;y1=f.y-LAY.lhs[p.lane]*.3}else{x1=SX(p.tx,p.lane,p.ty);y1=LY(p.lane,p.ty)-10*SCL(p.lane)}
  const dist=Math.abs(x1-x0),arc=p.k==='stone'?dist*.45+40*LAY.sc:p.k==='spear'?dist*.05:p.k==='bolt'?dist*.08:dist*.22;
  const x=lerp(x0,x1,k),y=lerp(y0,y1,k)-arc*4*k*(1-k),dx=x1-x0,dy=(y1-y0)-arc*4*(1-2*k);return{x,y,ang:Math.atan2(dy,dx),k}}
function drawShot(g,p,B,CI){if(p.t<0)return;const P=shotPos(p,B,CI),s=SCL(p.lane);g.save();g.translate(P.x,P.y);g.rotate(P.ang);
  if(p.k==='stone'){g.restore();for(let i=1;i<4;i++){const q=shotPos({...p,t:p.t-i*.03},B,CI);circle(g,q.x,q.y,(3.4-i*.6)*s,`rgba(120,110,95,${.25-i*.06})`)}circle(g,P.x,P.y,3.6*s,B.s[p.si].fac==='legion'?'#6a8a60':'#7a7266');circle(g,P.x-1*s,P.y-1*s,1.4*s,'rgba(255,255,255,.3)');if(p.burn||B.s[p.si].tech&&B.s[p.si].tech.greek){g.save();g.globalCompositeOperation='lighter';circle(g,P.x,P.y,6*s,'rgba(255,140,40,.35)');g.restore()}return}
  if(p.k==='spear'){g.strokeStyle='#5a3c20';g.lineWidth=1.6*s;g.beginPath();g.moveTo(-16*s,0);g.lineTo(8*s,0);g.stroke();g.fillStyle='#c8ced6';g.beginPath();g.moveTo(8*s,-2*s);g.lineTo(13*s,0);g.lineTo(8*s,2*s);g.fill();g.fillStyle=B.s[p.si].F.col;g.fillRect(-16*s,-1.6*s,4*s,3.2*s)}
  else if(p.k==='arrow'&&!p.tower&&B.s[p.si].fac==='horde'){const T=g.getTransform();g.scale(s,s);shaft(g,[0,0],0,11,7,4,'#7a4a26');g.setTransform(T)}
  else{const L=p.k==='bolt'?7:B.s[p.si].fac==='elves'?12:10;if(B.s[p.si].fac==='legion'){g.save();g.globalCompositeOperation='lighter';g.strokeStyle='rgba(125,255,176,.35)';g.lineWidth=2.6*s;g.beginPath();g.moveTo(-L*2*s,0);g.lineTo(L*.6*s,0);g.stroke();g.restore()}g.strokeStyle='#4a3420';g.lineWidth=.9*s;g.beginPath();g.moveTo(-L*s,0);g.lineTo(L*.4*s,0);g.stroke();g.fillStyle='#d8dde2';g.beginPath();g.moveTo(L*.4*s,-1.2*s);g.lineTo(L*.75*s,0);g.lineTo(L*.4*s,1.2*s);g.fill();g.fillStyle=p.k==='bolt'?'#888':'#f0ece0';g.fillRect(-L*s,-1.2*s,2.6*s,2.4*s)}
  g.restore()}
/* ---------- effects: turn engine events into particles ---------- */
function fxSpawn(f,B,CI){const s=f.lane!=null?SCL(f.lane):LAY.sc;const at=()=>({x:SX(f.x,f.lane,f.y),y:LY(f.lane,f.y)});
  if(f.k==='spark'){const p=at();for(let i=0;i<(f.heavy?7:4);i++)addP({x:p.x+(f.si?-6:6)*s,y:p.y-12*s,vx:(Math.random()-.5)*90*s,vy:-Math.random()*70*s,gr:240*s,r:(f.heavy?1.4:1)*s,c:i%2?'#fff4c0':'#ffc060',life:.3});if(f.heavy)addP({x:p.x,y:p.y-4*s,vx:0,vy:-12*s,r:5*s,c:'#b0a080',k:'smoke',life:.6})}
  else if(f.k==='block'){const p=at();for(let i=0;i<5;i++)addP({x:p.x+(Math.random()-.5)*4*s,y:p.y-14*s,vx:(Math.random()-.5)*60*s,vy:-30*s-Math.random()*40*s,gr:200*s,r:1*s,c:'#d8ecff',life:.3});addP({x:p.x,y:p.y-14*s,r:5*s,c:'#c8e0ff',k:'glow',life:.18})}
  else if(f.k==='volley'){BV.stuck=BV.stuck||[];const S=f.si;for(let i=0;i<22;i++){const wx=lerp(S?150:300,S?700:850,(i*.383)%1),y=LY(f.lane,((i*.71)%1-.5));BV.stuck.push({X:SX(wx,f.lane),Y:y,l:f.lane,t:B.t+.8,d:S?-1:1})}}
  else if(f.k==='boom'){const p=at(),r=(f.r||40)/40;scar(p.x,p.y,s*r);for(let i=0;i<14;i++){const a=Math.random()*TAU,v=(30+Math.random()*70)*s*r;addP({x:p.x,y:p.y-3*s,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.5-50*s,gr:260*s,r:(1+Math.random()*2)*s,c:i%3?'#7a6a52':'#4a3a2a',k:'chip',vr:8,life:.7,floor:p.y+4*s})}
    for(let i=0;i<5;i++)addP({x:p.x+(Math.random()-.5)*20*s*r,y:p.y-4*s,vx:(Math.random()-.5)*20*s,vy:-14*s,r:(6+Math.random()*6)*s*r,c:'#a89878',k:'smoke',life:1.1});addP({x:p.x,y:p.y-6*s,r:10*s*r,c:'#ffb050',k:'glow',life:.22});B.shake=Math.max(B.shake,.12*r)}
  else if(f.k==='chip'){const fc=wallFace(f.si,SEGOF(f.lane)),y=LY(f.lane,0)-LAY.lhs[f.lane]*(.1+Math.random()*.4),c=CASTK[B.s[f.si].fac]==='orcs'?'#7a5534':'#b0a898';for(let i=0;i<(f.big?9:4);i++)addP({x:fc.x,y,vx:(f.si?-1:1)*(20+Math.random()*70)*s,vy:-Math.random()*80*s,gr:260*s,r:(1+Math.random()*1.6)*s,c,k:'chip',vr:10,life:.8,floor:LY(f.lane,.6)});if(f.big)addP({x:fc.x,y,vx:(f.si?-1:1)*10*s,vy:-10*s,r:9*s,c:'#b8a890',k:'smoke',life:1});if(f.keep){const k=keepScr(CI[f.si],f.si);for(let i=0;i<5;i++)addP({x:k.x+(Math.random()-.5)*20*s,y:k.y,vx:(Math.random()-.5)*50*s,vy:-Math.random()*50*s,gr:200*s,r:1.4*s,c:'#a8a090',k:'chip',vr:8,life:.8})}}
  else if(f.k==='collapse'){const[y0,y1]=segBand(f.seg);for(let i=0;i<26;i++){const y=lerp(Math.max(y0,LAY.sky),y1,Math.random()),fc=wallFace(f.si,f.seg),x=fc.x+(f.si?1:-1)*Math.random()*CI[f.si].cw*.5;addP({x,y,vx:(Math.random()-.5)*40*s,vy:-10*s-Math.random()*25*s,r:(8+Math.random()*12)*s,c:'#b0a08a',k:'smoke',life:1.8});if(i%2)addP({x,y,vx:(f.si?-1:1)*(20+Math.random()*90)*s,vy:-Math.random()*120*s,gr:300*s,r:(1.5+Math.random()*2.5)*s,c:'#8a8070',k:'chip',vr:6,life:1.1,floor:y+10*s})}B.shake=Math.max(B.shake,.6)}
  else if(f.k==='raise'){const p=at();for(let i=0;i<10;i++)addP({x:p.x+(Math.random()-.5)*14*s,y:p.y,vx:0,vy:-(20+Math.random()*30)*s,r:1.4*s,c:'#7dffb0',k:'glow',life:.9})}
  else if(f.k==='repair'){for(let gi=0;gi<3;gi++){const fc=wallFace(f.si,gi);for(let i=0;i<6;i++)addP({x:fc.x+(f.si?1:-1)*Math.random()*20*s,y:fc.y-Math.random()*40*s,vx:0,vy:-20*s,r:2*s,c:'#ffe8a0',k:'plus',life:.9})}}
  else if(f.k==='oil'){const fc=wallFace(f.si,f.seg);for(let i=0;i<14;i++)addP({x:fc.x+(f.si?-1:1)*Math.random()*10*s,y:fc.y-LAY.lhs[0]*.5,vx:(f.si?-1:1)*Math.random()*30*s,vy:20*s,gr:300*s,r:2*s,c:'#2a2014',life:.6,floor:fc.y+6*s});for(let i=0;i<5;i++)addP({x:fc.x+(f.si?-1:1)*(10+Math.random()*30)*s,y:fc.y,vx:0,vy:-25*s,r:7*s,c:'#c8c0b0',k:'smoke',life:1.2})}
  else if(f.k==='power'&&f.p==='raise')B.flash={c:'125,255,176',t:.6};else if(f.k==='power')B.flash={c:f.p==='lust'||f.p==='horn'?'255,90,40':f.p==='roots'?'120,200,80':'255,230,160',t:.45}}
/* boulders and pitch leave their mark on the ground for the rest of the battle */
function scar(x,y,s){if(!BV.bg)return;const g=BV.bg.getContext('2d'),d=DPR();g.save();g.setTransform(d,0,0,d,0,0);const q=g.createRadialGradient(x,y*1,0,x,y,16*s);q.addColorStop(0,'rgba(40,28,18,.5)');q.addColorStop(.6,'rgba(50,36,24,.28)');q.addColorStop(1,'rgba(50,36,24,0)');g.translate(x,y);g.scale(1,.34);g.translate(-x,-y);g.fillStyle=q;g.fillRect(x-16*s,y-16*s,32*s,32*s);g.restore();g.save();g.setTransform(d,0,0,d,0,0);for(let i=0;i<7;i++){const a=i*.9+x,r=(8+(i*5%6))*s;g.fillStyle=i%2?'rgba(110,88,64,.8)':'rgba(60,46,34,.8)';g.beginPath();g.ellipse(x+Math.cos(a)*r,y+Math.sin(a)*r*.34,1.6*s,1*s,a,0,TAU);g.fill()}g.restore()}
function drawFx(g,B,CI){for(const f of B.fx){if(!f._s){f._s=1;fxSpawn(f,B,CI)}const s=f.lane!=null?SCL(f.lane):LAY.sc;
  if(f.k==='txt'){const k=f.t/.8,x=SX(f.x,f.lane,f.y),y=LY(f.lane,f.y)-(32+k*18)*s;g.globalAlpha=1-k*k;g.font=`800 ${Math.round((f.ctr?12:10)*s+4)}px Georgia,serif`;g.textAlign='center';g.lineWidth=3;g.strokeStyle='rgba(0,0,0,.75)';g.strokeText(f.s,x,y);g.fillStyle=f.ctr>0?'#8affa0':f.ctr<0?'#ff8a7a':f.s==='braced!'?'#9ad8ff':f.s==='charge!'?'#ffd060':'#fff0d0';g.fillText(f.s,x,y);g.globalAlpha=1}
  else if(f.k==='volley'){const S=B.s[f.si],x0=SX(f.si?150:300,f.lane),x1=SX(f.si?700:850,f.lane),y=LY(f.lane,0);for(let i=0;i<26;i++){const k=(f.t*1.4-i*.025);if(k<0||k>1)continue;const ax=lerp(x0,x1,(i*.383)%1),ay=lerp(LAY.sky*.2,y+((i*.71)%1-.5)*LAY.lhs[f.lane]*.5,k);g.save();g.translate(ax,ay);g.rotate(Math.PI/2+(f.si?.25:-.25));g.strokeStyle='#3a2a1a';g.lineWidth=.9*s;g.beginPath();g.moveTo(-9*s,0);g.lineTo(3*s,0);g.stroke();g.fillStyle='#d8dde2';g.fillRect(3*s,-1*s,3*s,2*s);g.restore()}}
  else if(f.k==='fire'){const x=SX(f.x,f.lane),y=LY(f.lane,0),a=f.t<1.8?1:1-(f.t-1.8)/.4;g.globalAlpha=Math.max(0,a);for(let i=0;i<7;i++)flame(g,x+(i-3)*9*s,y+((i*37)%5-2)*s,s*(1.1+Math.sin(i*2+f.t*4)*.2),'fire',B.t+i);g.globalAlpha=1}}
  if(B.flash){B.flash.t-=1/60;if(B.flash.t<=0)B.flash=null}}
