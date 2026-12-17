/* shared drawing helpers (from Banner War) */
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rand=(a,b)=>a+Math.random()*(b-a),irand=(a,b)=>Math.floor(rand(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
const TAU=Math.PI*2,dist=(a,b,c,d)=>Math.hypot(c-a,d-b);
function shade(hex,k){const n=parseInt(hex.slice(1),16);let r=n>>16,g2=n>>8&255,b=n&255;const f=v=>Math.round(clamp(k<1?v*k:v+(255-v)*(k-1),0,255));return'#'+((1<<24)+(f(r)<<16)+(f(g2)<<8)+f(b)).toString(16).slice(1)}
function circle(g,x,y,r,f,s,lw){g.beginPath();g.arc(x,y,Math.max(0,r),0,TAU);if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=lw||1;g.stroke()}}
function rr(g,x,y,w,h,r){g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h)}
const rgba=(h,a)=>`rgba(${parseInt(h.slice(1,3),16)},${parseInt(h.slice(3,5),16)},${parseInt(h.slice(5,7),16)},${a})`;
function mkC(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c}
/* ================= BANNER WAR: soldiers ================= */
/* Unit space: feet on y=0, facing right (+x). A man stands about 40 units tall.
   Every soldier is built from a jointed skeleton, so walking, striking and falling are real poses.
   Each pose is painted once with light and shade, then cached as an image. */
const HIPY=-19.5,THIGH=10.2,SHIN=9.8,TORSO=12.8,UARM=7.4,FARM=6.9;
const STY={on:0,ol:0,olc:'#140b05',shade:'soft',head:1,limb:1,torso:1};function setStyle(o){Object.assign(STY,o)}function styled(fn){return function(){STY.on++;try{return fn.apply(this,arguments)}finally{STY.on--}}}
const dk=(c,k=.72)=>typeof c==='string'&&c[0]==='#'?shade(c,k):c;
function ik(ax,ay,bx,by,l1,l2,dir){const dx=bx-ax,dy=by-ay;let d=Math.hypot(dx,dy);d=clamp(d,Math.abs(l1-l2)+.01,l1+l2-.01);
  const an=Math.atan2(dy,dx),of=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),t=an-dir*of;return[ax+Math.cos(t)*l1,ay+Math.sin(t)*l1]}
/* a tapered limb with cylinder shading: shadow side, body colour, highlight */
function seg(g,x1,y1,x2,y2,w1,w2,c){if(STY.on){w1*=STY.limb;w2*=STY.limb}const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||.001;let nx=-dy/L,ny=dx/L;if(nx+ny>0){nx=-nx;ny=-ny}// n points towards the light (upper left)
  const cap=(ox,oy,k)=>{g.beginPath();g.moveTo(x1+nx*w1/2*k+ox,y1+ny*w1/2*k+oy);g.lineTo(x2+nx*w2/2*k+ox,y2+ny*w2/2*k+oy);g.lineTo(x2-nx*w2/2*k+ox,y2-ny*w2/2*k+oy);g.lineTo(x1-nx*w1/2*k+ox,y1-ny*w1/2*k+oy);g.fill();
    g.beginPath();g.arc(x1+ox,y1+oy,w1/2*k,0,TAU);g.arc(x2+ox,y2+oy,w2/2*k,0,TAU);g.fill()};
  if(STY.on){if(STY.ol){g.fillStyle=STY.olc;cap(0,0,1+2*STY.ol/Math.max(.5,Math.min(w1,w2)))}if(STY.shade==='flat'){g.fillStyle=c;cap(0,0,1);return}if(STY.shade==='cel'){g.fillStyle=c;cap(0,0,1);g.fillStyle=dk(c,1.2);cap(nx*w1*.2,ny*w1*.2,.45);return}}
  g.fillStyle=dk(c,.7);cap(0,0,1);g.fillStyle=c;cap(nx*w1*.1,ny*w1*.1,.8);g.fillStyle=dk(c,1.28);cap(nx*w1*.27,ny*w1*.27,.3)}
function poly(g,pts,c){if(STY.on&&STY.ol&&pts.length>3){g.strokeStyle=STY.olc;g.lineWidth=STY.ol*2;g.lineJoin='round';g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.stroke()}g.fillStyle=c;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill()}
function grad(g,x0,y0,x1,y1,c,k1=1.22,k2=.72){if(STY.on&&STY.shade==='flat')return c;if(STY.on&&STY.shade==='cel'){const gr=g.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,dk(c,1.15));gr.addColorStop(.42,dk(c,1.15));gr.addColorStop(.42,c);gr.addColorStop(1,c);return gr}const gr=g.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,dk(c,k1));gr.addColorStop(.5,c);gr.addColorStop(1,dk(c,k2));return gr}
function ell(g,x,y,rx,ry,c,rot=0){if(STY.on&&STY.ol&&Math.min(rx,ry)>.85){g.fillStyle=STY.olc;g.beginPath();g.ellipse(x,y,rx+STY.ol,ry+STY.ol,rot,0,TAU);g.fill()}g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,rot,0,TAU);g.fill()}

/* ---------- poses ---------- */
function stepFeet(p,s,lift,hx){const f=q=>{q=((q%1)+1)%1;return q<.5?[hx+lerp(s,-s,q*2),0]:[hx+lerp(-s,s,(q-.5)*2),-Math.sin((q-.5)*2*Math.PI)*lift]};return[f(p+.5),f(p)]}
function pose(p,walk,o){const hx=0,st=o.stride||4.2,hy=HIPY*(o.h||1)+(walk?-Math.abs(Math.sin(p*TAU))*.7+.35:0)+(o.hunch||0);
  const F=walk?stepFeet(p,st,o.lift||2.4,hx):[[hx-3.2,0],[hx+3.6,0]];
  const lean=(o.lean||.05)+(walk?.05:0)+(o.hunch?.32:0),T=TORSO*(o.h||1);
  const nk=[hx+Math.sin(lean)*T,hy-Math.cos(lean)*T],hd=[nk[0]+.8+Math.sin(lean)*3,nk[1]-3.8];
  return{p,walk,hip:[hx,hy],nk,hd,sh:[nk[0]-.3,nk[1]+1.4],F,lean,sw:walk?Math.sin(p*TAU):0}}
const knee=(P,f)=>ik(P.hip[0],P.hip[1],f[0],f[1]-1,THIGH,SHIN,1);
const elbow=(P,h)=>ik(P.sh[0],P.sh[1],h[0],h[1],UARM,FARM,-1);
const fromSh=(P,ang,r)=>[P.sh[0]+Math.cos(ang)*r,P.sh[1]+Math.sin(ang)*r];

/* ---------- body parts ---------- */
function leg(g,P,f,L,far){const m=L.bones?.42:1,k=knee(P,f),c=far?dk(L.legs,.78):L.legs,b=far?dk(L.boots,.78):L.boots;const fy=f[1]-1;
  seg(g,P.hip[0],P.hip[1],k[0],k[1],4.4*m,3.3*m,c);seg(g,k[0],k[1],f[0],fy,3.3*m,2.4*m,L.greaves?(far?dk(L.greaves,.78):L.greaves):c);
  if(L.bones){seg(g,f[0],fy,f[0]+3.2,f[1]-.3,1.4,1.1,b);return}
  poly(g,[[f[0]-1.6,fy-2.2],[f[0]+1.4,fy-2.2],[f[0]+1.8,f[1]-1.5],[f[0]+4.4,f[1]-.9],[f[0]+4.6,f[1]],[f[0]-1.8,f[1]]],b);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(f[0]-1.4,fy-2,2.6,.6)}
function arm(g,P,h,L,far,sleeve){const m=L.bones?.45:1,e=elbow(P,h),c=far?dk(sleeve||L.arms,.78):(sleeve||L.arms),s=far?dk(L.skin,.8):L.skin;
  seg(g,P.sh[0],P.sh[1],e[0],e[1],3.2*m,2.6*m,c);seg(g,e[0],e[1],h[0],h[1],2.6*m,2*m,L.bracers?(far?dk(L.bracers,.78):L.bracers):s);
  if(!L.gloves)ell(g,h[0],h[1],1.35,1.35,s);else ell(g,h[0],h[1],1.45,1.45,far?dk(L.gloves,.78):L.gloves);return e}
function torso(g,P,L){const[hx,hy]=P.hip,[nx,ny]=P.nk,ln=P.lean,c=L.tunic;const cx=Math.sin(ln),cy=-Math.cos(ln);
  const tw=STY.on?STY.torso:1,pt=(t,o)=>[lerp(hx,nx,t)+cy*-o*tw,lerp(hy,ny,t)+cx*o*tw];// along the spine, o = offset forwards (+) or back (-)
  const pts=[pt(0,-2.9),pt(0,2.6),pt(.45,3),pt(.78,3.5),pt(.97,2.3),pt(1,.2),pt(.97,-2.6),pt(.6,-3),pt(.25,-2.8)];
  poly(g,pts,grad(g,hx-4,ny,hx+4,hy,c));if(L.chest){poly(g,[pt(.35,-2.4),pt(.35,2.8),pt(.8,3.3),pt(.96,2),pt(.96,-2.4),pt(.7,-2.8)],grad(g,hx-4,ny,hx+4,hy,L.chest,1.4,.6));g.fillStyle='rgba(255,255,255,.35)';g.fillRect(...pt(.8,1.2),1,2.6)}
  if(L.ribs){g.strokeStyle=L.ribs;g.lineWidth=.8;for(let i=0;i<4;i++){const a=pt(.45+i*.12,-2.2),b=pt(.45+i*.12,2.4);g.beginPath();g.moveTo(a[0],a[1]);g.quadraticCurveTo((a[0]+b[0])/2,a[1]+1.4,b[0],b[1]);g.stroke()}seg(g,...pt(0,-.6),...pt(1,-.6),1.2,1.2,L.ribs)}
  if(L.trim){g.strokeStyle=L.trim;g.lineWidth=.8;g.beginPath();g.moveTo(...pt(.95,-2.4));g.lineTo(...pt(.95,2.2));g.stroke()}
  if(L.emblem){const e=pt(.62,.5);ell(g,e[0],e[1],1.5,1.7,L.emblem)}
  if(L.sash){seg(g,...pt(.95,-2.4),...pt(.15,2.6),1.3,1.3,L.sash)}}
function skirt(g,P,L){if(!L.skirt)return;const[hx,hy]=P.hip,nk=knee(P,P.F[1]),fk=knee(P,P.F[0]),len=L.skirtLen||6.6,fr=Math.max(nk[0],fk[0]),bk=Math.min(nk[0],fk[0]);
  const bot=hy+len,pts=[[hx-2.9,hy-1.6],[hx+2.6,hy-1.6],[Math.max(hx+3.4,fr+1.6),bot],[Math.min(hx-3.6,bk-1.8),bot+.4]];poly(g,pts,grad(g,hx-4,hy,hx+4,bot,L.skirt,1.15,.7));
  g.strokeStyle=dk(L.skirt,.6);g.lineWidth=.5;for(let i=1;i<4;i++){const t=i/4;g.beginPath();g.moveTo(lerp(hx-2.9,hx+2.6,t),hy-1);g.lineTo(lerp(pts[3][0],pts[2][0],t),bot);g.stroke()}
  if(L.belt){g.fillStyle=L.belt;g.fillRect(hx-3.1,hy-2.6,5.9,1.6);ell(g,hx+1.4,hy-1.8,.8,.8,'#d8c070')}}
function headS(g,P,L){if(!STY.on||(STY.head===1&&!STY.ol))return headG(g,P,L);const[x,y]=P.hd,[nx,ny]=P.nk,k=STY.head;g.save();g.translate(nx,ny);g.scale(k,k);g.translate(-nx,-ny);if(STY.ol&&!L.bones){g.fillStyle=STY.olc;g.beginPath();g.ellipse(x,y,2.75+STY.ol/k,3.3+STY.ol/k,.1,0,TAU);g.fill()}headG(g,P,L);g.restore()}
function headG(g,P,L){const[x,y]=P.hd,[nx,ny]=P.nk;seg(g,nx,ny+.6,x-.3,y+2.2,2.2,2,L.bones?L.skin:dk(L.skin,.92));
  if(L.bones){ell(g,x,y-.2,2.9,3,L.skin);poly(g,[[x-1,y+1.5],[x+2.9,y+1],[x+2.6,y+3.2],[x-.6,y+3.2]],L.skin);ell(g,x+1.4,y-.1,.9,1.05,'#1a1410');ell(g,x+2.6,y+.6,.4,.6,'#1a1410');g.strokeStyle='#8a8270';g.lineWidth=.35;for(let i=0;i<4;i++){g.beginPath();g.moveTo(x+.2+i*.7,y+2.3);g.lineTo(x+.2+i*.7,y+3.1);g.stroke()}
    if(L.eyeGlow){ell(g,x+1.4,y-.1,.45,.5,L.eyeGlow)}return}
  const r=g.createRadialGradient(x-1,y-1.4,.2,x,y,3.6);r.addColorStop(0,dk(L.skin,1.15));r.addColorStop(.6,L.skin);r.addColorStop(1,dk(L.skin,.8));
  g.fillStyle=r;g.beginPath();g.ellipse(x,y,2.75,3.3,.1,0,TAU);g.fill();ell(g,x+1.2,y+1.9,1.7,1.4,L.skin);
  poly(g,[[x+2.5,y-.6],[x+3.5,y+.9],[x+2.4,y+1.2]],dk(L.skin,.9));ell(g,x+1.5,y-.3,.42,.5,L.eye||'#1d1410');
  g.strokeStyle=dk(L.hair||L.skin,.8);g.lineWidth=.45;g.beginPath();g.moveTo(x+.8,y-1.1);g.lineTo(x+2.2,y-1.2);g.stroke();ell(g,x-.5,y+.3,.7,1,dk(L.skin,.85));
  if(L.tusks){poly(g,[[x+2,y+2.3],[x+2.6,y+.9],[x+2.8,y+2.4]],'#f2ead2')}
  if(L.ears==='long'){poly(g,[[x-.8,y-.2],[x-3.6,y-2.6],[x-.2,y+.8]],L.skin)}
  if(L.beard)poly(g,[[x-.4,y+1],[x+2.8,y+1.4],[x+2,y+4.3],[x+.2,y+3.8]],L.beard);
  const H=L.helm;
  if(!H||H==='hair'||H==='long'||H==='mohawk'||H==='crown'){if(L.hair){g.fillStyle=L.hair;g.beginPath();g.moveTo(x+2.4,y-1.6);g.quadraticCurveTo(x+1,y-4.4,x-1.8,y-3);g.quadraticCurveTo(x-3.4,y-1.4,x-2.8,y+(H==='long'?5.4:1.6));g.lineTo(x-1.4,y+(H==='long'?5:1));g.quadraticCurveTo(x-1.2,y-1.6,x+.6,y-1.8);g.closePath();g.fill()}
    if(H==='mohawk'){g.fillStyle=L.hair;g.beginPath();g.moveTo(x+1.6,y-2.6);g.lineTo(x+.6,y-5.2);g.lineTo(x-.8,y-5.4);g.lineTo(x-2.4,y-3.8);g.lineTo(x-2,y-2.6);g.fill()}
    if(H==='crown'){g.strokeStyle='#6fb85e';g.lineWidth=.9;g.beginPath();g.ellipse(x-.2,y-2.4,3,1,-.1,0,TAU);g.stroke();for(let i=0;i<4;i++)ell(g,x-2.2+i*1.4,y-2.9,.8,.5,'#7fc86a',.4)}}
  if(H==='nasal'||H==='kettle'){const c=L.metal||'#a9b2bd';g.fillStyle=grad(g,x-3,y-4,x+3,y,c,1.5,.65);g.beginPath();g.ellipse(x,y-1.2,3.1,2.9,0,Math.PI,TAU);g.lineTo(x+3.1,y-.8);g.lineTo(x-3.1,y-.8);g.fill();
    if(H==='kettle')ell(g,x,y-1,4.2,.8,dk(c,.85));else{g.fillStyle=dk(c,.85);g.fillRect(x+1.9,y-1.2,.8,2.6);g.fillRect(x-3.2,y-1.5,6.4,.9)}}
  if(H==='great'){const c=L.metal||'#b8c0ca';g.fillStyle=grad(g,x-3,y-4,x+3,y+3,c,1.5,.6);rr(g,x-2.9,y-3.7,6.1,7,1.6);g.fill();g.fillStyle='#15161a';g.fillRect(x+.6,y-.8,2.6,.8);g.fillStyle=dk(c,.8);g.fillRect(x+2,y-3.4,.6,6.4);
    if(L.plume){g.fillStyle=L.plume;g.beginPath();g.moveTo(x-.6,y-3.6);g.quadraticCurveTo(x-2,y-7.6,x-6,y-5.6);g.quadraticCurveTo(x-3.4,y-5.4,x-2.2,y-3.4);g.fill()}
    if(L.horns){g.strokeStyle=L.horns;g.lineWidth=1.3;g.lineCap='round';g.beginPath();g.moveTo(x-1,y-3.2);g.quadraticCurveTo(x-3,y-6.8,x+.6,y-7.6);g.stroke()}}
  if(H==='horned'){const c=L.metal||'#6e6a66';g.fillStyle=grad(g,x-3,y-4,x+3,y,c,1.5,.6);g.beginPath();g.ellipse(x,y-1.2,3.2,3,0,Math.PI,TAU);g.lineTo(x+3.2,y-.6);g.lineTo(x-3.2,y-.6);g.fill();
    g.strokeStyle='#e8dcc0';g.lineWidth=1.2;g.lineCap='round';g.beginPath();g.moveTo(x-1.6,y-3.4);g.quadraticCurveTo(x-4.6,y-5.4,x-4,y-8);g.stroke()}
  if(H==='hood'){const c=L.hood;g.fillStyle=grad(g,x-3,y-4,x+3,y+4,c,1.25,.6);g.beginPath();g.moveTo(x+2.6,y-2.2);g.quadraticCurveTo(x+.4,y-5.6,x-3.2,y-2.6);g.quadraticCurveTo(x-4.4,y+1.6,x-2.6,y+4.6);g.lineTo(x-.2,y+3.4);g.quadraticCurveTo(x-1.6,y-.8,x+.4,y-2);g.lineTo(x+2.8,y-1.2);g.closePath();g.fill();
    if(L.faceShadow){g.fillStyle='rgba(0,0,0,.45)';g.beginPath();g.ellipse(x+1.4,y,1.6,2.6,0,0,TAU);g.fill();if(L.eyeGlow){ell(g,x+1.8,y-.4,.45,.35,L.eyeGlow)}}}}
/* ---------- kit ---------- */
function sword(g,h,ang,len,c='#d6dde4',w=1){g.save();g.translate(h[0],h[1]);g.rotate(ang);g.fillStyle='#4a3420';g.fillRect(-2.6,-.55*w,2.6,1.1*w);g.fillStyle='#c8a650';g.fillRect(-.2,-2*w,1,4*w);
  g.fillStyle=grad(g,0,-w,0,w,c,1.35,.6);g.beginPath();g.moveTo(.8,-.75*w);g.lineTo(len-1.6,-.6*w);g.lineTo(len,0);g.lineTo(len-1.6,.6*w);g.lineTo(.8,.75*w);g.fill();g.restore()}
function axe(g,h,ang,len,big,c='#9aa2aa'){g.save();g.translate(h[0],h[1]);g.rotate(ang);seg(g,-3,0,len,0,1.1,1,'#6b4a2a');const bx=len-1.5,s=big?1.6:1;
  g.fillStyle=grad(g,bx,-4*s,bx,4*s,c,1.4,.6);g.beginPath();g.moveTo(bx-1.5*s,-.8);g.quadraticCurveTo(bx-2*s,-4.2*s,bx+.6*s,-5*s);g.quadraticCurveTo(bx+3.4*s,-1,bx+.6*s,3.2*s);g.quadraticCurveTo(bx-2*s,2.6*s,bx-1.5*s,.8);g.fill();
  if(big){g.beginPath();g.moveTo(bx-1.2,-.8);g.lineTo(bx-4.4,-3.2);g.lineTo(bx-4,.4);g.fill()}g.restore()}
function shaft(g,h,ang,back,fwd,tip,c='#7a5632'){g.save();g.translate(h[0],h[1]);g.rotate(ang);seg(g,-back,0,fwd,0,1,1,c);if(tip){g.fillStyle=grad(g,fwd,-1.5,fwd,1.5,'#c8ced6',1.4,.6);g.beginPath();g.moveTo(fwd-.4,-1.3);g.lineTo(fwd+tip,0);g.lineTo(fwd-.4,1.3);g.fill()}g.restore()}
function bow(g,h,ang,len,draw,c='#7a4a24'){g.save();g.translate(h[0],h[1]);g.rotate(ang);const bend=2.6+draw*.6;g.strokeStyle=c;g.lineWidth=1.3;g.lineCap='round';g.beginPath();g.moveTo(-1.2,-len/2);g.quadraticCurveTo(bend+1.4,-len*.18,.4,0);g.quadraticCurveTo(bend+1.4,len*.18,-1.2,len/2);g.stroke();
  g.strokeStyle='rgba(240,236,220,.9)';g.lineWidth=.35;g.beginPath();g.moveTo(-1.2,-len/2);g.lineTo(-1.2-draw*6,0);g.lineTo(-1.2,len/2);g.stroke();g.restore()}
function arrow(g,x,y,ang,len=11){g.save();g.translate(x,y);g.rotate(ang);g.strokeStyle='#5a3c20';g.lineWidth=.6;g.beginPath();g.moveTo(0,0);g.lineTo(len,0);g.stroke();poly(g,[[len,-.8],[len+2,0],[len,.8]],'#c8ced6');poly(g,[[0,0],[-1.6,-1.1],[1.2,0],[-1.6,1.1]],'#e8e4d8');g.restore()}
function shield(g,x,y,kind,c,c2,s=1){g.save();g.translate(x,y);g.scale(s,s);
  if(kind==='kite'){g.fillStyle=grad(g,-3,-5,3,7,c,1.3,.6);g.beginPath();g.moveTo(-2.9,-5.2);g.quadraticCurveTo(0,-6.6,2.9,-5.2);g.quadraticCurveTo(3.2,2,0,8);g.quadraticCurveTo(-3.2,2,-2.9,-5.2);g.fill();
    g.strokeStyle=dk(c,.55);g.lineWidth=.6;g.stroke();g.fillStyle=c2;g.fillRect(-.6,-5,1.2,11);g.fillRect(-2.7,-2.6,5.4,1.2);g.fillStyle='rgba(255,255,255,.3)';g.beginPath();g.ellipse(-1.4,-3,.8,2,.2,0,TAU);g.fill()}
  else if(kind==='round'){const r=g.createRadialGradient(-1.4,-1.6,.4,0,0,4.6);r.addColorStop(0,dk(c,1.35));r.addColorStop(.7,c);r.addColorStop(1,dk(c,.6));g.fillStyle=r;g.beginPath();g.ellipse(0,0,3.6,4.4,0,0,TAU);g.fill();g.strokeStyle=c2;g.lineWidth=.8;g.stroke();
    if(c2!=='#000'){g.strokeStyle=dk(c,.65);g.lineWidth=.4;for(let i=-1;i<=1;i++){g.beginPath();g.moveTo(i*1.4,-4.2);g.lineTo(i*1.4,4.2);g.stroke()}}ell(g,0,0,1.1,1.2,'#8a8a90')}
  else if(kind==='tower'){g.fillStyle=grad(g,-3,-7,3,7,c,1.3,.6);rr(g,-3,-7,6,14,1.2);g.fill();g.strokeStyle=c2;g.lineWidth=.7;g.stroke();g.fillStyle=c2;g.beginPath();g.moveTo(0,-4);g.lineTo(1.6,0);g.lineTo(0,4);g.lineTo(-1.6,0);g.fill()}
  g.restore()}
function cape(g,P,c,len=17){const[sx,sy]=P.sh,sw=P.walk?Math.sin(P.p*TAU*2)*1.2:0;g.fillStyle=grad(g,sx-6,sy,sx,sy+len,c,1.1,.6);g.beginPath();g.moveTo(sx+.8,sy-.6);g.quadraticCurveTo(sx-3,sy+len*.4,sx-6.5+sw,sy+len);g.lineTo(sx-2.2+sw*.5,sy+len+.6);g.quadraticCurveTo(sx-1,sy+len*.5,sx+.8,sy+2);g.fill()}

/* ---------- a standing soldier: draws itself in layers ---------- */
const figure=styled(function(g,P,L,kit){if(L.cape)cape(g,P,L.cape,L.capeLen);
  leg(g,P,P.F[0],L,1);if(kit.farBack)kit.farBack(g,P);arm(g,P,kit.fh,L,1);if(kit.farItem)kit.farItem(g,P);
  if(L.robe){const[hx,hy]=P.hip,fx=Math.max(P.F[0][0],P.F[1][0]),bx=Math.min(P.F[0][0],P.F[1][0]);poly(g,[[hx-3,hy-3],[hx+2.8,hy-3],[fx+2.6,-.4],[bx-3.6,0]],grad(g,hx-5,hy,hx+5,0,L.robe,1.15,.6));
    g.strokeStyle=dk(L.robe,.55);g.lineWidth=.5;for(let i=1;i<4;i++){g.beginPath();g.moveTo(hx-2+i*1.2,hy-1);g.lineTo(bx-3+i*(fx-bx+6)/4,-.6);g.stroke()}}
  torso(g,P,L);if(!L.robe)leg(g,P,P.F[1],L,0);skirt(g,P,L);if(L.robe){const f=P.F[1];poly(g,[[f[0]-1,-1.6],[f[0]+3.2,-.9],[f[0]+3.4,0],[f[0]-1.2,0]],L.boots)}
  if(L.pauldron){const[sx,sy]=P.sh;ell(g,sx+.2,sy+.6,2.7,2.1,grad(g,sx-3,sy-2,sx+3,sy+3,L.pauldron,1.4,.6),-.3)}
  headS(g,P,L);if(kit.shield)kit.shield(g,P);if(kit.nearBack)kit.nearBack(g,P);const e=arm(g,P,kit.nh,L,0);if(kit.nearItem)kit.nearItem(g,P,e)})

/* ---------- attack timing: t runs 0→1 over a swing; the blow lands early ---------- */
const swingAng=(t,up,down)=>t<.18?lerp(down*.4,up,t/.18):t<.42?lerp(up,down,(t-.18)/.24):lerp(down,down*.4+up*.1,(t-.42)/.58);
const thrust=t=>t<.15?-t/.15*2.5:t<.35?lerp(-2.5,4,(t-.15)/.2):lerp(4,0,(t-.35)/.65);

/* ---------- looks ---------- */
const LOOK={
 human:{skin:'#eebf98',hair:'#4a3220',tunic:'#2f5fb8',skirt:'#2a54a4',legs:'#8d939c',boots:'#3b2c20',arms:'#2f5fb8',belt:'#4a3220',metal:'#aab3be',trim:'#e8e2d0'},
 orc:{skin:'#6e9440',hair:'#1c1c1c',tunic:'#6b4a2e',skirt:'#8a3a22',legs:'#5a4a3a',boots:'#2e2418',arms:'#6e9440',belt:'#3a2716',metal:'#7a7f86',tusks:1,eye:'#a01010'},
 elf:{skin:'#f2d6bc',hair:'#e6cf7a',tunic:'#2f7a4e',skirt:'#276644',legs:'#6b5a3c',boots:'#4a3622',arms:'#2f7a4e',belt:'#8a6a3a',trim:'#d8c27a',ears:'long'},
 skel:{skin:'#e6dfca',legs:'#e6dfca',boots:'#d8d0b8',arms:'#e6dfca',tunic:'rgba(0,0,0,0)',bones:1,ribs:'#e6dfca',skirt:'#4a3a5a',skirtLen:4.6,belt:'#2a2230'},
 zombie:{skin:'#93a483',hair:'#3a3a2a',tunic:'#5a5244',skirt:'#4a4238',legs:'#5a5244',boots:'#2e2a24',arms:'#93a483',eye:'#e8f0a0'}};
const lk=(b,o)=>Object.assign({},LOOK[b],o);
const L_={
 footman:lk('human',{helm:'nasal',chest:'#9aa4b0'}),bowman:lk('human',{helm:'hair',tunic:'#3c6a3a',skirt:'#355e33',arms:'#3c6a3a',bracers:'#6b4a2e'}),pikeman:lk('human',{helm:'kettle',chest:'#9aa4b0',beard:'#4a3220'}),
 rider:lk('human',{helm:'nasal',chest:'#9aa4b0',skirt:null}),knight:lk('human',{helm:'great',plume:'#2f5fb8',tunic:'#b9c2cc',chest:'#cfd6de',arms:'#b9c2cc',legs:'#b9c2cc',greaves:'#cfd6de',gloves:'#9aa4b0',pauldron:'#cfd6de',skirt:'#2a54a4',emblem:'#f2c230',cape:'#2a4f9a'}),
 grunt:lk('orc',{helm:'mohawk'}),warrior:lk('orc',{helm:'horned',chest:'#6b6f74',pauldron:'#6b6f74'}),thrower:lk('orc',{helm:'hair',tunic:'#7a5a34',sash:'#8a3a22'}),
 berserker:lk('orc',{helm:'mohawk',hair:'#b0301c',tunic:'#6e9440',skirt:'#5a3c22',sash:'#b0301c'}),hurler:lk('orc',{helm:'hair',tunic:'#5a3c22',skirt:'#6b4a2e',chest:null}),
 dancer:lk('elf',{helm:'long',tunic:'#e8e2cc',arms:'#f2d6bc',skirt:'#2f7a4e',sash:'#2f7a4e'}),longbow:lk('elf',{helm:'hood',hood:'#2f6a42',cape:'#2a5e3a',capeLen:15}),
 ranger:lk('elf',{helm:'hood',hood:'#5a6a3a',tunic:'#5a6a3a',arms:'#5a6a3a',skirt:null}),druid:lk('elf',{helm:'crown',hair:'#c86a3a',robe:'#e6dcc0',tunic:'#e6dcc0',arms:'#e6dcc0',sash:'#3f8a4a',skirt:null}),
 skeleton:lk('skel',{}),zombie:lk('zombie',{helm:'hair'}),bonearcher:lk('skel',{helm:'hood',hood:'#3a2e48'}),
 necro:lk('human',{skin:'#c8c2b8',helm:'hood',hood:'#2e2440',robe:'#3a2c52',tunic:'#3a2c52',arms:'#3a2c52',faceShadow:1,eyeGlow:'#7dffb0',sash:'#7d5bc4',skirt:null}),
 deathknight:lk('human',{helm:'great',horns:'#d8d0b8',metal:'#3a3a44',tunic:'#2a2a32',chest:'#45454f',arms:'#2a2a32',legs:'#2a2a32',greaves:'#45454f',gloves:'#2a2a32',pauldron:'#45454f',skirt:'#3a2c52',cape:'#3a2c52',emblem:'#7dffb0'})};

/* ---------- mounts ---------- */
function quad(g,p,a,M){// a horse or a stag, facing right; returns the saddle point
  const gal=M.gallop,ph=p*TAU,bob=gal?Math.sin(ph*2)*.8:0,by=-M.leg-M.body*.5+bob,bx=0;
  const legPos=[[-M.len*.36,.12,1],[-M.len*.3,0,0],[M.len*.34,.62,1],[M.len*.4,.5,0]];// [x on body, phase offset, far]
  const drawLeg=(lx,off,far,front)=>{const hx=bx+lx,hy=by+M.body*.32,q=((p+off)%1+1)%1,sw=M.stride;let fx,fy;
    if(!gal){fx=hx+(front?1.5:-1);fy=0}else if(q<.5){fx=hx+lerp(sw,-sw,q*2);fy=0}else{fx=hx+lerp(-sw,sw,(q-.5)*2);fy=-Math.sin((q-.5)*2*Math.PI)*M.lift}
    const c=far?dk(M.coat,.72):M.coat,k=ik(hx,hy,fx,fy-1.4,M.leg*.55,M.leg*.55,front?1:-1);
    seg(g,hx,hy-2,k[0],k[1],front?4.6:6,2.4,c);seg(g,k[0],k[1],fx,fy-1.4,2.2,1.6,c);poly(g,[[fx-1.2,fy-2],[fx+1.5,fy-2],[fx+1.9,fy],[fx-1.2,fy]],M.hoof)};
  for(const[lx,off,far]of legPos)if(far)drawLeg(lx,off,far,lx>0);
  // tail
  const tw=gal?Math.sin(ph*2)*1.5:0;g.fillStyle=M.tail;g.beginPath();g.moveTo(bx-M.len*.5,by-M.body*.3);g.quadraticCurveTo(bx-M.len*.5-6,by+2+tw,bx-M.len*.5-4+tw,by+M.tl);g.lineTo(bx-M.len*.5-1,by+M.tl*.8);g.quadraticCurveTo(bx-M.len*.5-2,by+1,bx-M.len*.5+1,by-M.body*.1);g.fill();
  // body
  g.fillStyle=grad(g,bx,by-M.body*.6,bx,by+M.body*.6,M.coat,1.25,.7);g.beginPath();g.ellipse(bx,by,M.len*.52,M.body*.5,0,0,TAU);g.fill();ell(g,bx+M.len*.38,by+M.body*.05,M.body*.5,M.body*.55,M.coat);ell(g,bx-M.len*.36,by-M.body*.05,M.body*.55,M.body*.52,dk(M.coat,1.05));
  if(M.rump)ell(g,bx-M.len*.5,by-M.body*.1,M.body*.3,M.body*.32,M.rump);
  // neck and head
  const nx=bx+M.len*.42,ny=by-M.body*.25,hdx=nx+M.neck*.55,hdy=ny-M.neck*.9+(gal?Math.sin(ph*2+1)*1:0);
  g.fillStyle=grad(g,nx,hdy,nx+6,ny,M.coat,1.2,.75);g.beginPath();g.moveTo(nx-3.6,ny+1);g.quadraticCurveTo(nx-1,hdy+2,hdx-1.8,hdy-1.4);g.lineTo(hdx+2.2,hdy+.6);g.quadraticCurveTo(nx+3.6,ny-1.6,nx+4,ny+4.4);g.closePath();g.fill();
  g.save();g.translate(hdx,hdy);g.rotate(.62);g.fillStyle=grad(g,-2,-2,6,3,M.coat,1.2,.7);g.beginPath();g.ellipse(2.6,0,M.head,2.3,0,0,TAU);g.fill();ell(g,2.6+M.head*.8,.4,1.8,1.9,dk(M.coat,.9));ell(g,1.2,-1,.55,.6,'#120c08');
  poly(g,[[-.8,-1.6],[-.2,-4.2],[.8,-1.8]],dk(M.coat,.85));if(M.antlers){g.restore();g.save();g.translate(hdx,hdy);g.strokeStyle='#e8dcc0';g.lineWidth=.9;g.lineCap='round';g.beginPath();g.moveTo(0,-1.5);g.lineTo(-2.8,-7.5);g.moveTo(-1.2,-4.2);g.lineTo(1.4,-6.2);g.moveTo(-2,-6);g.lineTo(-4.8,-7.6);g.moveTo(-2.8,-7.5);g.lineTo(-2,-10);g.stroke()}g.restore();
  if(M.mane){g.strokeStyle=M.mane;g.lineWidth=1.8;g.lineCap='round';g.beginPath();g.moveTo(nx-2.6,ny-1);g.quadraticCurveTo(nx-.4,hdy+3,hdx-1.2,hdy-1.6);g.stroke()}
  if(M.cloth){g.fillStyle=M.cloth;g.beginPath();g.moveTo(bx-M.len*.22,by-M.body*.48);g.lineTo(bx+M.len*.2,by-M.body*.48);g.lineTo(bx+M.len*.16,by+M.body*.42);g.lineTo(bx-M.len*.2,by+M.body*.42);g.fill();g.fillStyle=M.trim;g.fillRect(bx-M.len*.2,by+M.body*.34,M.len*.36,1)}
  for(const[lx,off,far]of legPos)if(!far)drawLeg(lx,off,far,lx>0);
  return[bx-1,by-M.body*.5]}
const HORSE={len:26,body:10.5,leg:15,neck:11,head:4.4,stride:6.5,lift:4,coat:'#7a4a28',mane:'#2a1a10',tail:'#2a1a10',tl:11,hoof:'#2a2420',cloth:'#2f5fb8',trim:'#f2c230'};
const STAG={len:22,body:8.6,leg:16,neck:10,head:3.8,stride:6.5,lift:4.5,coat:'#9a6a3e',tail:'#f0e8d8',tl:4,hoof:'#2a2420',antlers:1,rump:'#efe4d0',cloth:'#2f7a4e',trim:'#d8c27a'};
function rider(g,p,a,L,M,kitFn){const walk=true,sad=quad(g,p,a,M),P={p,walk:false,hip:[sad[0],sad[1]-1],lean:.08,sw:0};
  P.nk=[P.hip[0]+Math.sin(P.lean)*TORSO,P.hip[1]-Math.cos(P.lean)*TORSO];P.hd=[P.nk[0]+.9,P.nk[1]-3.8];P.sh=[P.nk[0]-.3,P.nk[1]+1.4];
  const footF=[P.hip[0]+3.2,P.hip[1]+12.5],footN=[P.hip[0]+3.6,P.hip[1]+12.8];P.F=[footF,footN];
  const kit=kitFn(P,a);// rider legs bend at the knee over the horse's side
  const ridLeg=(f,far)=>{const k=[P.hip[0]+6.4,P.hip[1]+4.2],c=far?dk(L.legs,.78):L.legs;seg(g,P.hip[0],P.hip[1],k[0],k[1],4.2,3.2,c);seg(g,k[0],k[1],f[0],f[1],3.2,2.4,c);poly(g,[[f[0]-1.4,f[1]-1.6],[f[0]+3.6,f[1]-.6],[f[0]+3.6,f[1]+.6],[f[0]-1.4,f[1]+.6]],far?dk(L.boots,.78):L.boots)};
  if(L.cape)cape(g,P,L.cape,12);arm(g,P,kit.fh,L,1);if(kit.farItem)kit.farItem(g,P);torso(g,P,L);ridLeg(footN,0);headG(g,P,L);if(kit.shield)kit.shield(g,P);const e=arm(g,P,kit.nh,L,0);if(kit.nearItem)kit.nearItem(g,P,e)}

