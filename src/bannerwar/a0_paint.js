/* ================= BANNER WAR: the battlefield painter ================= */
/* Six lanes in gentle perspective: far lanes (top) are a little smaller. Static scenery is painted once and cached. */
const LAY={W:0,H:0,ly:[],lhs:[],lt:0,lh:0,sc:1,sky:0,v:0};
const DS=l=>.8+.2*l/(NL-1);
function layout(W,H){if(LAY.W===W&&LAY.H===H)return LAY;LAY.W=W;LAY.H=H;LAY.sky=Math.round(clamp(H*.13,44,104));LAY.lt=LAY.sky;
  const tot=H-LAY.sky-4;let sum=0;for(let l=0;l<NL;l++)sum+=DS(l);let y=LAY.sky;for(let l=0;l<NL;l++){LAY.lhs[l]=tot*DS(l)/sum;LAY.ly[l]=y;y+=LAY.lhs[l]}
  LAY.lh=tot/NL;LAY.sc=clamp(Math.min(LAY.lh/66,W/310),.4,1.6);LAY.v++;return LAY}
const PF=y=>.94+.06*clamp((y-LAY.sky)/Math.max(1,LAY.H-LAY.sky),0,1);
const XS=(x,y)=>{const b=(x+60)/1120*LAY.W;return LAY.W/2+(b-LAY.W/2)*PF(y)};
const LY=(l,y)=>LAY.ly[l]+LAY.lhs[l]*(.6+(y||0)*.3);
const WX=(x,l)=>XS(x,LY(l,0));
const SCL=l=>LAY.sc*DS(l);
function laneOfY(y){if(y<LAY.sky-12)return null;for(let l=NL-1;l>=0;l--)if(y>=LAY.ly[l])return l;return 0}
function RNG(s){s=Math.abs(Math.floor(s))%2147483646+1;return()=>(s=s*16807%2147483647)/2147483647}
function mkC(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c}
const DPR=()=>typeof BV!=='undefined'&&BV?BV.dpr:Math.min(2,window.devicePixelRatio||1);
function mix(a,b,t){const p=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)],A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(lerp(v,B[i],t)).toString(16).padStart(2,'0')).join('')}
const rgba=(h,a)=>`rgba(${parseInt(h.slice(1,3),16)},${parseInt(h.slice(3,5),16)},${parseInt(h.slice(5,7),16)},${a})`;
const roadTop=l=>LY(l,0)-LAY.lhs[l]*.25,roadBot=l=>LY(l,0)+LAY.lhs[l]*.25;

/* ---------- terrain palettes ---------- */
const TP={
 meadow:{sky:['#4f8fd6','#a9d3f0','#f1ead2'],sun:'sun',sunc:'255,244,205',cloud:['#ffffff','#c9d8e8'],mt:['#9fb6d0','#7f99b8'],snow:1,hill:['#6f9c55','#55823f'],deco:'trees',
   g:['#6aa246','#5b913c','#7cb655'],gd:'#46742f',road:['#c9a46e','#a9854f','#dfc08c'],rut:'#8c6a3e',bits:['#fff6e0','#ffd84a','#ec6a8e','#a8ccff'],verge:'flowers'},
 forest:{sky:['#33616c','#8fbcb2','#d9e6cc'],sun:'haze',sunc:'255,250,215',cloud:['#e8f0ea','#a8c0b8'],mt:['#5d8784','#46706a'],snow:0,hill:['#2e5a3d','#22462f'],deco:'pines',
   g:['#4a7c38','#3f6e30','#5a8e45'],gd:'#2c5024',road:['#8f7552','#755d40','#a98d66'],rut:'#5e4a32',bits:['#cfe07a','#f0ead0','#c2483a'],verge:'ferns'},
 badlands:{sky:['#b84a34','#ee9a62','#f8d8a2'],sun:'bigsun',sunc:'255,214,150',cloud:['#ffe2c0','#d98a66'],mt:['#c27352','#a2563c'],snow:0,hill:['#8f4a30','#733a25'],deco:'mesas',
   g:['#bb8458','#a8734a','#cc966a'],gd:'#86552f',road:['#dcb47e','#c09466','#ecca96'],rut:'#a07448',bits:['#7a4a2a','#d8c8a0','#6a7a3e'],verge:'rocks'},
 blight:{sky:['#211d2e','#4e4762','#948ba4'],sun:'moon',sunc:'205,255,225',cloud:['#5a5470','#2e2a3c'],mt:['#4a4460','#38334c'],snow:0,hill:['#2c2838','#211e2b'],deco:'deadtrees',
   g:['#5b5c50','#4f5046','#6a6b5c'],gd:'#3b3c34',road:['#7a7466','#625d52','#8c8676'],rut:'#4e4a42',bits:['#ebe5d2','#7dffb0','#5a5060'],verge:'bones'},
 ruins:{sky:['#58789a','#afc4d8','#e8e3d2'],sun:'sun',sunc:'255,250,232',cloud:['#ffffff','#c2ccd8'],mt:['#8799ac','#6c8096'],snow:1,hill:['#6c7a66','#566452'],deco:'columns',
   g:['#7d8e66','#71825c','#8b9c72'],gd:'#56664a',road:['#aba596','#918c7c','#c0baa8'],rut:'#7a7566','bits':['#cbc5b2','#9a9484','#e8d878'],verge:'stones'}};

function cloudP(g,x,y,s,C){const P=[[0,0,1],[1.1,.15,.8],[-1.1,.2,.75],[.5,-.45,.8],[-.45,-.35,.7],[1.9,.32,.55],[-1.9,.36,.5]];
  for(const [dx,dy,r] of P)circle(g,x+dx*s,y+dy*s+s*.2,r*s,C[1]);for(const [dx,dy,r] of P)circle(g,x+dx*s-s*.06,y+dy*s-s*.04,r*s*.96,C[0])}
function mountains(g,W,sk,P,R){const base=sk+6,n=4+Math.floor(W/170);
  for(let layer=0;layer<2;layer++){const col=P.mt[layer];for(let i=-1;i<=n;i++){const px=(i+.2+R()*.6)*W/n,ph=sk*(layer?.32+R()*.22:.5+R()*.3),pw=W/n*(1+R()*.8);
    const pts=[[px-pw/2,base]];const k=7;for(let j=1;j<k;j++){const t=j/k,x=lerp(px-pw/2,px,t),y=lerp(base,base-ph,t)+(R()-.5)*ph*.12;pts.push([x,y])}pts.push([px,base-ph]);for(let j=1;j<k;j++){const t=j/k,x=lerp(px,px+pw/2,t),y=lerp(base-ph,base,t)+(R()-.5)*ph*.12;pts.push([x,y])}pts.push([px+pw/2,base]);
    g.fillStyle=col;g.beginPath();pts.forEach((p,j)=>j?g.lineTo(...p):g.moveTo(...p));g.fill();
    g.fillStyle=shade(col,1.14);g.beginPath();for(let j=0;j<=k;j++)g.lineTo(...pts[j]);g.lineTo(px+pw*.06,base);g.fill();
    if(P.snow&&!layer){g.fillStyle='rgba(246,249,252,.92)';g.beginPath();const sn=.3;g.moveTo(lerp(px,px-pw/2,sn),base-ph*(1-sn));g.lineTo(px,base-ph);g.lineTo(lerp(px,px+pw/2,sn),base-ph*(1-sn));for(let j=0;j<5;j++)g.lineTo(lerp(lerp(px,px+pw/2,sn),lerp(px,px-pw/2,sn),j/4),base-ph*(1-sn)+(j%2?ph*.07:0));g.fill()}}
    const hz=g.createLinearGradient(0,base-sk*.6,0,base);hz.addColorStop(0,rgba(P.sky[2],0));hz.addColorStop(1,rgba(P.sky[2],layer?.35:.6));g.fillStyle=hz;g.fillRect(0,base-sk*.8,W,sk*.8+2)}
  // rolling hills
  g.fillStyle=P.hill[0];g.beginPath();g.moveTo(0,base+4);const ph=R()*9;for(let x=0;x<=W;x+=6)g.lineTo(x,base-sk*(.13+.06*Math.sin(x*.011+ph)+.03*Math.sin(x*.037+ph*2)));g.lineTo(W,base+4);g.fill();
  const hz=g.createLinearGradient(0,base-sk*.25,0,base);hz.addColorStop(0,rgba(P.sky[2],.25));hz.addColorStop(1,rgba(P.sky[2],0));g.fillStyle=hz;g.fillRect(0,base-sk*.25,W,sk*.25+4)}
const HORIZ={
 trees(g,W,sk,P,R){for(let row=0;row<2;row++){const y=sk+2+row*3,c=row?P.hill[1]:mix(P.hill[0],P.sky[2],.25);for(let x=-10;x<W+10;x+=7+R()*12){if(R()<.25)continue;const r=(row?5:3.6)+R()*3;
   g.fillStyle=shade(c,.6);g.fillRect(x-.8,y-r*.6,1.6,r*.7);circle(g,x,y-r*1.3,r,c);circle(g,x-r*.35,y-r*1.6,r*.62,shade(c,1.18));circle(g,x+r*.5,y-r*1.1,r*.6,shade(c,.86))}}},
 pines(g,W,sk,P,R){for(let row=0;row<3;row++){const y=sk+3+row*2.5,c=row===2?P.hill[1]:mix(P.hill[0],P.sky[2],.35-row*.15),hm=(row+1)*.07;for(let x=-6;x<W+8;x+=3+R()*6){const h=sk*(hm+R()*.08),w=h*.32;
   for(let j=0;j<3;j++){const ty=y-h+j*h*.25,bw=w*(.55+j*.25);g.fillStyle=j===1?shade(c,1.08):c;g.beginPath();g.moveTo(x,ty);g.lineTo(x+bw,ty+h*.4);g.lineTo(x-bw,ty+h*.4);g.fill();g.fillStyle=shade(c,1.25);g.beginPath();g.moveTo(x,ty);g.lineTo(x-bw*.2,ty+h*.38);g.lineTo(x-bw,ty+h*.4);g.fill()}}}},
 mesas(g,W,sk,P,R){for(let i=0;i<5;i++){const x=R()*W,w=W*(.08+R()*.12),h=sk*(.2+R()*.25),y=sk+4,c=i<2?mix(P.hill[0],P.sky[2],.3):P.hill[0];
   g.fillStyle=c;g.beginPath();g.moveTo(x-w*.7,y);g.lineTo(x-w*.45,y-h);g.lineTo(x+w*.45,y-h);g.lineTo(x+w*.7,y);g.fill();g.fillStyle=shade(c,1.15);g.beginPath();g.moveTo(x-w*.7,y);g.lineTo(x-w*.45,y-h);g.lineTo(x-w*.2,y-h);g.lineTo(x-w*.35,y);g.fill();
   g.strokeStyle=shade(c,.8);g.lineWidth=1;for(let j=1;j<4;j++){const yy=y-h+h*j/4;g.beginPath();g.moveTo(x-w*.45-(w*.25)*j/4,yy);g.lineTo(x+w*.45+(w*.25)*j/4,yy);g.stroke()}}},
 deadtrees(g,W,sk,P,R){const c=P.hill[1];g.strokeStyle=c;g.lineCap='round';for(let x=6;x<W;x+=18+R()*30){const h=sk*(.18+R()*.2),y=sk+4,lean=(R()-.5)*.3;g.lineWidth=2.4;g.beginPath();g.moveTo(x,y);g.lineTo(x+lean*h,y-h);g.stroke();g.lineWidth=1.2;
   for(let j=0;j<3;j++){const t=.45+j*.18,bx=x+lean*h*t,by=y-h*t,d=j%2?1:-1;g.beginPath();g.moveTo(bx,by);g.lineTo(bx+d*h*.25,by-h*.18);g.lineTo(bx+d*h*.32,by-h*.12);g.stroke()}}
   for(let x=0;x<W;x+=9){g.fillStyle=c;g.fillRect(x,sk-sk*.05,1.4,sk*.06+4)}g.fillRect(0,sk-sk*.03,W,1.2);
   const m=g.createLinearGradient(0,sk-sk*.3,0,sk+6);m.addColorStop(0,'rgba(190,200,215,0)');m.addColorStop(1,'rgba(190,200,215,.35)');g.fillStyle=m;g.fillRect(0,sk-sk*.3,W,sk*.3+6)},
 columns(g,W,sk,P,R){const c=mix(P.hill[0],'#d8d2c0',.45);for(let x=10;x<W;x+=26+R()*44){const h=sk*(.12+R()*.3),w=4+R()*3,y=sk+4;g.fillStyle=c;g.beginPath();g.moveTo(x-w,y);g.lineTo(x-w,y-h);g.lineTo(x-w*.2,y-h-3);g.lineTo(x+w*.4,y-h+2);g.lineTo(x+w,y-h-1);g.lineTo(x+w,y);g.fill();
   g.fillStyle=shade(c,1.15);g.fillRect(x-w,y-h,w*.6,h);g.strokeStyle=shade(c,.8);g.lineWidth=.8;g.beginPath();g.moveTo(x,y);g.lineTo(x,y-h);g.stroke();
   if(R()<.3){g.strokeStyle=c;g.lineWidth=4;g.beginPath();g.arc(x+18,y-h*.6,16,Math.PI,Math.PI*1.7);g.stroke()}}}};

function ell2(g,x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill()}
function blade(g,x,y,h,c,lw){g.strokeStyle=c;g.lineWidth=lw;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+h*.15,y-h*.6,x+h*.3*(Math.sin(x*7.1)),y-h);g.stroke()}
const VERGE={
 flowers(g,x,y,s,P,R){if(R()<.5){for(let i=0;i<5;i++){const fx=x+(R()-.5)*10*s,fy=y+(R()-.5)*4*s;blade(g,fx,fy+2*s,4*s,P.g[2],.7*s);circle(g,fx,fy-2*s,1.2*s,P.bits[Math.floor(R()*P.bits.length)])}}
   else{const r=(3+R()*3)*s;circle(g,x,y+r*.3,r*1.1,'rgba(0,0,0,.14)');circle(g,x,y,r,P.gd);circle(g,x-r*.3,y-r*.35,r*.6,P.g[2]);for(let i=0;i<3;i++)circle(g,x+(R()-.5)*r*1.3,y-(R())*r*.8,.9*s,P.bits[i%P.bits.length])}},
 ferns(g,x,y,s,P,R){if(R()<.35){g.fillStyle=shade('#e8dcc0',.9);g.fillRect(x-.6*s,y-3*s,1.2*s,3*s);circle(g,x,y-3.4*s,2.4*s,'#c2483a');circle(g,x-.8*s,y-3.9*s,.6*s,'#fff2e0');circle(g,x+1*s,y-3.4*s,.5*s,'#fff2e0');return}
   g.strokeStyle=R()<.5?P.g[2]:P.gd;g.lineWidth=.8*s;for(let f=0;f<4;f++){const a=-Math.PI/2+(f-1.5)*.55,L=(6+R()*4)*s;g.beginPath();g.moveTo(x,y);const ex=x+Math.cos(a)*L,ey=y+Math.sin(a)*L*.8;g.quadraticCurveTo(x+Math.cos(a)*L*.5,y+Math.sin(a)*L*.6-2*s,ex,ey);g.stroke();
     for(let j=1;j<5;j++){const t=j/5,px=lerp(x,ex,t),py=lerp(y,ey,t)-Math.sin(t*Math.PI)*2*s;g.beginPath();g.moveTo(px,py);g.lineTo(px+1.6*s,py+1.2*s);g.moveTo(px,py);g.lineTo(px-1.6*s,py+1.2*s);g.stroke()}}},
 rocks(g,x,y,s,P,R){if(R()<.4){g.strokeStyle=shade(P.g[1],.78);g.lineWidth=.9*s;g.beginPath();g.moveTo(x-8*s,y);for(let i=0;i<4;i++)g.lineTo(x-8*s+i*5*s,y+(R()-.5)*4*s);g.stroke();return}
   const r=(2.5+R()*4)*s;g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.ellipse(x+r*.3,y+r*.5,r*1.2,r*.4,0,0,TAU);g.fill();const c=R()<.5?'#9a6a48':'#b88660';g.fillStyle=c;g.beginPath();g.moveTo(x-r,y+r*.4);g.lineTo(x-r*.7,y-r*.5);g.lineTo(x+r*.1,y-r*.8);g.lineTo(x+r,y-r*.1);g.lineTo(x+r*.8,y+r*.5);g.fill();g.fillStyle=shade(c,1.2);g.beginPath();g.moveTo(x-r,y+r*.4);g.lineTo(x-r*.7,y-r*.5);g.lineTo(x+r*.1,y-r*.8);g.lineTo(x-r*.1,y);g.fill();
   if(R()<.3){g.strokeStyle='#6a7a3e';g.lineWidth=.8*s;for(let i=0;i<5;i++){g.beginPath();g.moveTo(x+r*1.6,y+r*.3);g.lineTo(x+r*1.6+(i-2)*1.6*s,y+r*.3-(3+R()*2)*s);g.stroke()}}},
 bones(g,x,y,s,P,R){const q=R();if(q<.25){const w=4*s,h=6*s;g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x-w*.6,y,w*1.6,1.6*s);g.fillStyle='#6e6878';rr(g,x-w/2,y-h,w,h,w*.45);g.fill();g.fillStyle='#8a8494';g.fillRect(x-w/2,y-h+w*.45,w*.35,h-w*.45);g.fillStyle='#4a4554';g.fillRect(x-.5*s,y-h*.75,1*s,h*.4);g.fillRect(x-1.4*s,y-h*.62,2.8*s,.9*s);return}
   if(q<.55){g.strokeStyle='#e5dfcc';g.lineWidth=1.1*s;g.lineCap='round';const a=R()*3;g.beginPath();g.moveTo(x-Math.cos(a)*3*s,y-Math.sin(a)*1.4*s);g.lineTo(x+Math.cos(a)*3*s,y+Math.sin(a)*1.4*s);g.stroke();circle(g,x-Math.cos(a)*3*s,y-Math.sin(a)*1.4*s,1*s,'#e5dfcc');circle(g,x+Math.cos(a)*3*s,y+Math.sin(a)*1.4*s,1*s,'#e5dfcc');return}
   if(q<.7){circle(g,x,y-1.5*s,1.8*s,'#6a8a70');circle(g,x,y-1.5*s,3.5*s,'rgba(125,255,176,.18)');circle(g,x+2*s,y-.8*s,1.1*s,'#7dffb0');return}
   for(let i=0;i<4;i++)blade(g,x+(i-2)*1.4*s,y,(3+R()*3)*s,'#77735e',.7*s)},
 stones(g,x,y,s,P,R){if(R()<.5){const w=(5+R()*5)*s,h=(3+R()*2)*s;g.fillStyle='rgba(0,0,0,.16)';g.fillRect(x-w/2+1.5*s,y,w,1.6*s);g.fillStyle='#bdb7a6';g.fillRect(x-w/2,y-h,w,h);g.fillStyle='#d4cebe';g.fillRect(x-w/2,y-h,w,h*.35);g.strokeStyle='#8e8878';g.lineWidth=.6*s;g.strokeRect(x-w/2,y-h,w,h);return}
   if(R()<.5){const r=3*s;g.fillStyle='#c8c2b0';g.beginPath();g.ellipse(x,y-r*.4,r*1.3,r*.7,0,0,TAU);g.fill();g.fillStyle='#e0dacb';g.beginPath();g.ellipse(x,y-r*.7,r*1.3,r*.45,0,0,TAU);g.fill();g.strokeStyle='#a8a292';g.lineWidth=.5*s;g.stroke();return}
   for(let i=0;i<4;i++)blade(g,x+(i-2)*1.5*s,y,(3+R()*3)*s,P.g[2],.7*s);if(R()<.4)circle(g,x,y-4*s,1*s,P.bits[2])}};

function roadEdge(l,x,side,ph){const hh=LAY.lhs[l]*.25;return LY(l,0)+side*hh+(Math.sin(x*.045+ph)*.55+Math.sin(x*.13+ph*1.7)*.3+Math.sin(x*.37+ph*.3)*.15)*hh*.16}
