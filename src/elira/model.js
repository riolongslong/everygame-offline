/* Elira's head as a solid shape, turned to any angle and drawn as pixels in the big-head style.
   Units are the game's own pixels. x runs to HER left (your right when she faces you), y down, z out of her face.
   turn(yaw) gives a 76x78 grid of colours: 0 faces you, 90 faces right, 180 is the back of her head. */
const GW=76,GH=78,CX=38,CY=39;
const V=(x,y,z)=>[x,y,z],len=(x,y,z)=>Math.sqrt(x*x+y*y+z*z),cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t;
const smin=(a,b,k)=>{const h=cl(.5+.5*(b-a)/k,0,1);return mix(b,a,h)-k*h*(1-h)};
const ell=(x,y,z,cx,cy,cz,rx,ry,rz)=>{const a=(x-cx)/rx,b=(y-cy)/ry,c=(z-cz)/rz,k=Math.sqrt(a*a+b*b+c*c),m=len(a/rx,b/ry,c/rz)||1e-6;return k*(k-1)/m};
const cap=(x,y,z,a,b,ra,rb)=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2],t=cl((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz),0,1);return len(px-bx*t,py-by*t,pz-bz*t)-mix(ra,rb,t)};
/* ---- the face: a soft oval, full cheeks, small rounded chin, straight nose with a round tip, full lips ---- */
function skin(x,y,z){const X=Math.abs(x);
  let d=ell(x,y,z,0,-7,-3,20.2,22.5,22);
  d=smin(d,ell(x,y,z,0,8,3,16.9,18.3,15.6),7);
  d=smin(d,ell(X,y,z,9.2,6.5,9,8,9,7.4),5);
  d=smin(d,ell(x,y,z,0,23.2,11.6,5.6,4.4,5.4),5);
  d=smin(d,cap(x,y,z,V(0,-4,17.6),V(0,5.2,21.2),1.7,2.3),2.6);
  d=smin(d,len(x,y-6.3,z-21.4)-2.75,1.8);
  d=smin(d,len(X-2.5,y-7.1,z-19)-1.8,1.3);
  d=smin(d,ell(x,y,z,0,13.3,16.9,5.8,2.2,3.9),1.5);
  d=smin(d,ell(x,y,z,0,17.6,16.4,5.2,2.6,3.9),1.3);
  return d}
const ear=(x,y,z)=>ell(Math.abs(x),y,z,18.4,2,-3,2.2,5,3.4);
/* ---- the hair: parted a little off centre, lots of body, long loose waves ---- */
const LOCK=[[[4,-25,5],[13.5,-22,7],[19.3,-13,6],[21.2,-3,3],[21,8,1],[22.8,19,2.5],[20.8,30,4]],[5,5.6,4.6,4.2,5,5.6,4.2]];
const LOCK2=[[[8,-25,-4],[17,-18,-5],[21.5,-6,-7],[21.8,7,-8],[23.4,18,-7],[22,29,-5]],[6,6.4,5.8,6,6.4,5]];
function hair(x,y,z){const X=Math.abs(x+1.6*cl((-y-8)/20,0,1)),wob=Math.sin(y*.3+(x>0?0:1.7))*1.1;
  let d=ell(x,y,z,0,-8.5,-3.8,22.8,22.6,22.6);
  /* open at the face */
  d=Math.max(d,-(Math.max(ell(x,y,z,-.5,8,23,18.8,28.6,26.5)))); 
  for(const[P,R]of[LOCK,LOCK2])for(let i=1;i<P.length;i++)d=smin(d,cap(X+(y>4?wob*.8:0),y,z+(y>4?wob:0),P[i-1],P[i],R[i-1],R[i]),3.4);
  d=smin(d,ell(x+wob,y,z,0,12,-14,23.5,25,9.5),4);
  d=Math.max(d,-ell(x,y,z,-.8,-3,25,16.2,17.2,23));
  /* waves cut into the lengths */
  const a=Math.atan2(x,z+4);d+=Math.sin(a*13+Math.sin(y*.24)*2.1)*.42*cl((y+26)/20,.25,1);
  d=Math.max(d,y-(35+Math.sin(a*9)*2.6));return d}
/* gold hoops: drawn as rings over the hair, each hanging at a slant so they stay open from the front and the side */
const HOOP={r:5,x:19.8,y:14,z:7};
/* ---- colours ---- */
const SK=['#ffe3c6','#f6c9a4','#e3a37b','#c17a58','#7a4030'],HR=['#22160f','#38261b','#553c29','#7c5b3c','#a98254','#cfa873','#e6c892'],INK='#120c0c';
const hash=(a,b)=>{const s=Math.sin(a*12.99+b*78.23)*43758.55;return s-Math.floor(s)};
function hairCol(x,y,z,l,N){const g=cl((z+7)/9,0,1)*cl(1.5-1.7*Math.abs(N[1]),0,1),a=Math.atan2(x+9*g*N[0],Math.min(z,2)+4+11*g*N[2]),flow=a*8.8+Math.sin(y*.24+1.4*cl(.5-x/14,0,1))*1.9,st=Math.sin(flow*1.7)*.5+Math.sin(flow*3.9+1)*.35+(hash(Math.floor(flow*2.2),3)-.5)*.7;
  /* dark at the roots, honey blonde by the ends; brighter round the face, darker behind */
  let t=1+cl((y+27)/46,0,1)*3.2+st*(.55+cl((y+25)/30,0,1)*.9)+cl(z*.06,-.4,.5);t+=(l-.55)*2.3;return HR[cl(Math.round(t),0,6)]}
const norm=(f,x,y,z)=>{const e=.35,a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),c=f(x,y,z+e)-f(x,y,z-e),l=len(a,b,c)||1;return[a/l,b/l,c/l]};
const LIGHT=(()=>{const v=[.42,-.55,.72],l=len(...v);return v.map(a=>a/l)})();
function march(ox,oy,c,s){/* camera at +z', looking in; model point from screen point */let zc=34;for(let i=0;i<90;i++){const x=ox*c-zc*s,z=ox*s+zc*c;const a=skin(x,oy,z),b=hair(x,oy,z),e=ear(x,oy,z),d=Math.min(a,b,e);if(d<.04)return{x,y:oy,z,zc,m:d===b?2:d===e?4:1};zc-=Math.max(.05,d*.72);if(zc<-36)return null}return null}
/* where the front of the face is, for painting on it */
const front={};function on(x,y){const k=x.toFixed(2)+','+y.toFixed(2);if(front[k])return front[k];let z=32;for(let i=0;i<80;i++){const d=skin(x,y,z);if(d<.03)break;z-=d*.8}return front[k]=[x,y,z]}
const inside=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if(P[i][1]>y!==P[j][1]>y&&x<(P[j][0]-P[i][0])*(y-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c};
/* mouths, first match wins: [shape, colour, colour in shade]. The same moods as every head: n neutral, h happy, e effort, s sad, b blink, a and o talking */
const U='#bf6a70',UD='#a5545e',D='#d38489',DD='#bd6c73',TE='#fffaf2',IN='#5a1a22',oval=(cx,cy,a,b)=>Array.from({length:18},(_,i)=>[cx+a*Math.cos(i/9*Math.PI),cy+b*Math.sin(i/9*Math.PI)]);
const REST=[[[[-7,15.3],[-4.1,12.5],[-1.6,11.2],[0,11.9],[1.6,11.2],[4.1,12.5],[7,15.3]],U,UD],[[[-6.6,15.3],[6.6,15.3],[4.8,18.8],[2,20.3],[-2,20.3],[-4.9,18.8]],D,DD]];
const MOUTH={n:REST,b:REST,
  h:[[[[-7.4,13.6],[7.4,13.6],[5,17],[-5,17]],TE,TE],[[[-9,12.6],[-4.4,11.6],[-1.6,10.8],[0,11.4],[1.6,10.8],[4.4,11.6],[9,12.6],[7.4,13.8],[-7.4,13.8]],U,UD],[[[-8.4,13.4],[8.4,13.4],[5.6,18.2],[2.2,19.7],[-2.2,19.7],[-5.6,18.2]],D,DD]],
  e:[[[[-6.6,13.4],[6.6,13.4],[6,17.4],[-6,17.4]],TE,TE],[[[-7.8,14.6],[-4.4,11.6],[0,11.2],[4.4,11.6],[7.8,14.6]],U,UD],[[[-7.8,14],[7.8,14],[5.4,18.8],[-5.4,18.8]],D,DD]],
  s:[[[[-6.8,17],[-4,13.2],[-1.6,11.8],[0,12.4],[1.6,11.8],[4,13.2],[6.8,17],[3,15.2],[-3,15.2]],U,UD],[[[-5.6,16],[0,14.8],[5.6,16],[4,18.8],[1.8,19.8],[-1.8,19.8],[-4,18.8]],D,DD]],
  a:[[[[-4.8,12.8],[4.8,12.8],[4.4,14.4],[-4.4,14.4]],TE,TE],[oval(0,16,5,4),IN,IN],[[[-7,15.5],[-4.2,12],[-1.6,10.6],[0,11.3],[1.6,10.6],[4.2,12],[7,15.5]],U,UD],[oval(0,16.6,6.6,5.4),D,DD]],
  o:[[oval(0,15.8,2.4,2.5),IN,IN],[[[-5,15.8],[-3,12],[-1.3,11],[0,11.6],[1.3,11],[3,12],[5,15.8]],U,UD],[oval(0,16,4.6,4.7),D,DD]]};
function turn(deg,mood='n'){const LIP=MOUTH[mood]||REST;const r=deg*Math.PI/180,c=Math.cos(r),s=Math.sin(r),A=new Array(GW*GH).fill(null),M=new Uint8Array(GW*GH),Z=new Float32Array(GW*GH).fill(-99),SS=3;
  for(let py=0;py<GH;py++)for(let px=0;px<GW;px++){const votes={};let n=0,zz=0,mm={};const lip=k=>{votes[k]=(votes[k]||0)+1.3;mm[1]=(mm[1]||0)+1};
    for(let j=0;j<SS;j++)for(let i=0;i<SS;i++){const h=march(px-CX+(i+.5)/SS,py-CY+(j+.5)/SS,c,s);if(!h)continue;n++;zz+=h.zc;const f=h.m===1?skin:h.m===2?hair:ear,N=norm(f,h.x,h.y,h.z),nx=N[0]*c+N[2]*s,nz=-N[0]*s+N[2]*c,l=nx*LIGHT[0]+N[1]*LIGHT[1]+nz*LIGHT[2];let col;
      if(h.m===1||h.m===4){/* shade where hair hangs over it */const occ=hair(h.x+N[0]*2,h.y+N[1]*2-1.5,h.z+N[2]*2)<1.6;let k=l>.9?0:l>.36?1:l>.02?2:3;if(occ&&k<3)k++;col=SK[k];if(h.z>7&&h.y>10&&h.y<23&&Math.abs(h.x)<9.5){const q=LIP.find(q=>inside(q[0],h.x,h.y));if(q){lip(k<2?q[1]:q[2]);continue}}const bx=Math.abs(h.x)-12.6,by=h.y-6.6,bl=bx*bx/22+(by+bx*.35)**2/11;if(k<3&&h.z>4&&bl<1)col=k<2?(bl<.45?'#eda08c':'#f2b398'):'#d68d74'}
      else col=hairCol(h.x,h.y,h.z,cl(l*.5+.5,0,1),N);
      votes[col]=(votes[col]||0)+1;mm[h.m]=(mm[h.m]||0)+1}
    if(n<5)continue;const q=py*GW+px;A[q]=Object.keys(votes).sort((a,b)=>votes[b]-votes[a])[0];M[q]=+Object.keys(mm).sort((a,b)=>mm[b]-mm[a])[0];Z[q]=zz/n}
  /* ---- painted on: brows, eyes, nostrils, lips ---- */
  const pr=(x,y)=>{const p=on(x,y);return[p[0]*c+p[2]*s+CX,p[1]+CY,-p[0]*s+p[2]*c]},see=(X,Y,z)=>{X=Math.floor(X);Y=Math.floor(Y);const q=Y*GW+X;return X>=0&&X<GW&&M[q]===1&&z>Z[q]-5.5?q:-1};
  const poly=(P,col)=>{const Q=P.map(p=>pr(p[0],p[1])),z=Q.reduce((a,b)=>a+b[2],0)/Q.length;const x0=Math.floor(Math.min(...Q.map(q=>q[0]))),x1=Math.ceil(Math.max(...Q.map(q=>q[0]))),y0=Math.floor(Math.min(...Q.map(q=>q[1]))),y1=Math.ceil(Math.max(...Q.map(q=>q[1])));for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(inside(Q,x+.5,y+.5)){const q=see(x,y,z);if(q>=0)A[q]=col}};
  const line=(P,col)=>{for(let i=1;i<P.length;i++){const n=26;for(let k=0;k<=n;k++){const t=k/n,p=pr(mix(P[i-1][0],P[i][0],t),mix(P[i-1][1],P[i][1],t)),q=see(p[0],p[1],p[2]);if(q>=0)A[q]=col}}},dot=(x,y,col)=>line([[x,y],[x,y]],col);
  if(Math.cos(r)>-.45)for(const k of[-1,1]){const F=P=>P.map(p=>[p[0]*k,p[1]]);
    /* lid colour, white, iris, liner with a little wing, lashes */
    poly(F([[3.8,-1.6],[6.5,-4.4],[10.5,-4.7],[13.6,-2.4],[13,-.5],[4,0]]),'#d99a8c');
    if(mood==='b'||mood==='h'){const u=mood==='h'?-1:1;line(F([[3.8,.9],[6.2,.9+u*1.3],[9.6,.9+u*1.5],[12.6,.6]]),'#1a0f0b');line(F([[12.2,.9],[14.8,-1.4]]),'#1a0f0b')}else{
    poly(F([[3.9,.6],[6,-1.7],[9.5,-2.1],[12.7,-.6],[11,1.7],[7,1.9]]),'#fffaf2');
    const lx=k*8.3+.3;poly([[lx-1.7,-2.2],[lx+1.7,-2.2],[lx+1.7,1.9],[lx-1.7,1.9]],'#4a2c1a');poly([[lx-.8,-1.7],[lx+.9,-1.7],[lx+.9,.9],[lx-.8,.9]],'#170d08');dot(lx+k*0+1.1,-1.2,'#ffffff');
    line(F([[3.6,.4],[5.8,-1.9],[9.3,-2.6],[12.4,-1.5],[14.6,-2.9]]),'#1a0f0b');line(F([[12.6,-1.2],[14.9,-3.8]]),'#1a0f0b');line(F([[5.2,2.4],[8.5,2.7],[12,1.5]]),'#9a5d49');}
    /* brows: thick, dark, straight in and arched at the end */
    const bi=mood==='e'?2:mood==='s'?-1.8:mood==='h'?-1:0,bo=mood==='s'?1:mood==='h'?-1:0;poly(F([[2.8,-6.2+bi],[3,-8.7+bi],[8.7,-10.3+bi*.4],[12.4,-9.4+bo],[15.8,-6+bo],[12,-7.5+bo],[8.5,-7.9+bi*.4]]),'#3a261b');
    line(F([[1.1,8.7],[3,8.5]]),'#8f4a38');dot(4.5*k,6.9,'#d08a68')}
  /* lips: a clear bow, fuller below, soft mauve pink */
  if(LIP===REST){line([[-6.8,15.2],[-2.5,15.6],[0,15.2],[2.5,15.6],[6.8,15.2]],'#6e2c36');line([[-2.4,17.6],[1.8,17.6]],'#eba6a6');}if(mood==='s')line([[-6.6,16.8],[-3,15.2],[0,14.9],[3,15.2],[6.6,16.8]],'#6e2c36');if(mood==='e'){line([[-6.4,15.3],[6.4,15.3]],'#8a4a50')}
  if(mood!=='a')line([[-2.6,21.6],[2.6,21.6]],SK[2]);
  for(const k of[-1,1]){if((k>0?s:-s)>.6)continue;const n=60;for(let i=0;i<n;i++){const t=i/n*Math.PI*2,w=Math.cos(t)*HOOP.r*.92,py=HOOP.y+Math.sin(t)*HOOP.r,px=k*HOOP.x+w*.78,pz=HOOP.z-w*.62*k,X=Math.floor(px*c+pz*s+CX),Y=Math.floor(py+CY),z=-px*s+pz*c,q=Y*GW+X;if(X<0||X>=GW||!M[q]&&0)continue;if(M[q]&&z<Z[q]-(M[q]===2?11:2))continue;A[q]=Math.sin(t)<-.5?'#fff0a8':Math.cos(t-.9)>.3?'#f2cb52':'#b98420';M[q]=3}}
  /* the little mark by her nose */
  dot(5.9,4.6,'#a9634c');
  /* no stray specks sticking out */
  for(let k=0;k<2;k++){const off=[];for(let y=1;y<GH-1;y++)for(let x=1;x<GW-1;x++){const q=y*GW+x;if(!M[q])continue;let n=0;for(const d of[-GW-1,-GW,-GW+1,-1,1,GW-1,GW,GW+1])if(M[q+d])n++;if(n<4)off.push(q)}for(const q of off){M[q]=0;A[q]=null}}
  /* the thick outline, as on every head */
  const out=[];for(let y=0;y<GH;y++)for(let x=0;x<GW;x++)if(!A[y*GW+x])for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1],[2,0],[-2,0],[0,2],[0,-2]]){const X=x+a,Y=y+b;if(X>=0&&Y>=0&&X<GW&&Y<GH&&M[Y*GW+X]){out.push(y*GW+x);break}}for(const q of out)A[q]=INK;
  /* and a thin dark edge where face meets hair */
  return A}
if(typeof module!=='undefined')module.exports={turn,GW,GH};
