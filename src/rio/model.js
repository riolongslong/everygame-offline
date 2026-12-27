/* Rio's head as a solid shape, turned to any angle and drawn as pixels in the big-head style. Worked out from photos he sent (not in the repo; they were mirrored, so his hair really sweeps to HIS left).
   Units are the game's own pixels. x runs to his left (your right when he faces you), y down, z out of his face.
   turn(yaw, mood) gives a 76x78 grid of colours: 0 faces you, 90 faces right, 180 is the back of his head. The same workings as Elira's (src/elira/model.js). */
const GW=76,GH=78,CX=38,CY=38;
const len=(x,y,z)=>Math.sqrt(x*x+y*y+z*z),cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t;
const smin=(a,b,k)=>{const h=cl(.5+.5*(b-a)/k,0,1);return mix(b,a,h)-k*h*(1-h)};
const ell=(x,y,z,cx,cy,cz,rx,ry,rz)=>{const a=(x-cx)/rx,b=(y-cy)/ry,c=(z-cz)/rz,k=Math.sqrt(a*a+b*b+c*c),m=len(a/rx,b/ry,c/rz)||1e-6;return k*(k-1)/m};
const cap=(x,y,z,a,b,ra,rb)=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2],t=cl((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz),0,1);return len(px-bx*t,py-by*t,pz-bz*t)-mix(ra,rb,t)};
/* ---- the face: long and fairly straight-sided, full cheeks, a soft jaw that curves down to a rounded chin (he said an early version had too much jawline), a strong straight nose with a round tip, full lips ---- */
function skin(x,y,z){const X=Math.abs(x);
  let d=ell(x,y,z,0,-8,-3.5,18.9,21.8,22.5);
  d=smin(d,ell(x,y,z,0,6,2,17,19.4,16.6),7);
  /* jaw: from below the ear, round the corner, to the chin */
  d=smin(d,cap(X,y,z,[12.4,5,-5],[9.6,13.4,.4],3,4.6),9);
  d=smin(d,cap(X,y,z,[9.6,13.4,.4],[3.8,21.8,10.4],4.6,4.6),9);
  d=smin(d,ell(x,y,z,0,22.6,12.2,6.4,5,5.2),6);
  /* cheekbones and brow */
  d=smin(d,ell(X,y,z,8.6,7,8.6,7,7.4,6.6),8);
  d=smin(d,cap(X,y,z,[3.4,-5.6,16.6],[12,-6,12.6],2.6,2.6),3.5);
  /* nose */
  d=smin(d,cap(x,y,z,[0,-4.5,17.6],[0,5.6,22.2],1.9,2.7),2.6);
  d=smin(d,len(x,(y-7)*1.06,z-22.6)-3.35,1.8);
  d=smin(d,len(X-3.3,y-8.2,z-19.4)-2.1,1.4);
  /* lips */
  d=smin(d,ell(x,y,z,0,15.6,16.2,5.6,1.5,3.1),1.8);
  d=smin(d,ell(x,y,z,0,18.3,15.9,5,1.8,3.2),1.8);
  return d}
const ear=(x,y,z)=>{const X=Math.abs(x);const o=ell(X+.3*(z+4),y+.12*(z+3),z,18.8,2.2,-4,1.7,6.4,4.2),inn=ell(X+.3*(z+4),y,z,20.6,1.8,-3.4,1.5,4,2.4);return Math.max(o,-inn)};
/* ---- the hair: short and faded at the sides and back, long on top, pushed forward and over to his left in loose clumps, bare at his right temple ---- */
/* how far down the long hair comes, going round the head: a is 0 at the front, + to his left */
function hairline(a){const f=Math.abs(a);if(f<1.05)return -18.5+(a>0?2.2*Math.sin(a*1.7):-1.2*Math.sin(f*2.2));if(f<1.5)return mix(-17,-11,(f-1.05)/.45);return mix(-11,-3.5,cl((f-1.5)/1.2,0,1))}
const LK=[];(()=>{let r=11;const R=()=>(r=r*16807%2147483647)/2147483647;
  /* [root across, root back, tip x, tip y, tip z, thickness] */
  for(let row=0;row<4;row++)for(let i=0;i<8;i++){const u=(i+.5)/8*2-1.12,back=row/3,x0=u*15.5-3+R()*2,z0=mix(9,-16,back),y0=-27.4+Math.abs(u)**2*7.5+back*2;const lx=x0+mix(10.5,4.5,back)+R()*3.5,lz=z0+mix(8.6,10,back)+R()*2,ly=row?-27.8+Math.abs(lx/17)**2*8+(R()-.5)*2.4:mix(-20,-11.5,cl((u+.8)/1.25,0,1))+(i%2?1.7:-1.7)+(R()-.5)*1.6;const sk=(a,b)=>-3.5+22.5*Math.sqrt(Math.max(.02,1-(a/19.6)**2-((b+8)/22)**2)),tz=row?Math.min(lz,sk(lx,ly)+3):sk(lx,ly)+.6+(i*3%8)*.33,mx=(x0+lx)/2+.4,my=Math.min(y0,ly)-(row?2:1)-R()*1.8;LK.push([[x0,y0,z0],[mx,my,row?(z0+tz)/2+1:Math.min((z0+tz)/2+3,12.6+(i*5%8)*.75)],[lx,ly,tz],3.1+R()*.8,.45+R()*.4])}
  /* a few strays that stick up and out to his left */
  for(const[a,b,c,d,e,f]of[[13,-24,2,23,-22.5,4],[14,-20,8,23.5,-15.5,9],[8,-28,-4,15,-32,-2],[-6,-28,2,-1,-32.5,6],[15,-19,-3,23,-19,-2],[2,-27,10,10,-29.5,15]])LK.push([[a,b,c],[(a+d)/2,(b+e)/2-1.2,(c+f)/2],[d,e,f],3,.6])})();
function hair(x,y,z){const base=ell(x,y,z,0,-9,-4.4,21.9,21.7,23.3);if(base>9)return base-6;
  const a=Math.atan2(x,z+4);let d=Math.max(ell(x,y,z,0,-9,-4.2,21.6,20.8,23.2),y-hairline(a));
  for(const[p,q,s,r0,r1]of LK){const e=Math.min(cap(x,y,z,p,q,r0,r0*.82),cap(x,y,z,q,s,r0*.82,r1));d=smin(d,e,.7)}
  return d}
/* ---- colours ---- */
const SK=['#ffdcc4','#f5c3a3','#e29f7e','#c07860','#7c4034'],HR=['#2b1d14','#463120','#66492f','#876441','#a98456','#cba774','#e8cd98'],BD=['#a27a54','#85603c','#6a4a2c'],INK='#120c0c';
const hash=(a,b)=>{const s=Math.sin(a*12.99+b*78.23)*43758.55;return s-Math.floor(s)};
function hairCol(x,y,z,l,N){/* streaks run the way it is combed: forward and to his left */const w=cl((z-3)/9,0,1)*cl(N[2]*1.8,0,1),/* the left side mirrors the right, or the streaks go round in rings */sd=cl((x-5)/7,0,1)*cl(N[0]*2-.4,0,1),u=((x*(1-sd)-(x-22)*sd)*.82-z*.5)*(1-w)+(y*1.05-x*.5)*w,st=Math.sin(u*1.25+Math.sin(z*.3)*1.1)*.75+Math.sin(u*2.9+1.7)*.5+(hash(Math.floor(u*1.35),7)-.5)*1.1;
  let t=1.75+st*.95+(l-.5)*3.6+cl((-y-16)/14,0,1)*.55+cl(z/20,-.7,1)*.95;return HR[cl(Math.round(t),0,6)]}
const norm=(f,x,y,z)=>{const e=.35,a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),c=f(x,y,z+e)-f(x,y,z-e),l=len(a,b,c)||1;return[a/l,b/l,c/l]};
const LIGHT=(()=>{const v=[.42,-.55,.72],l=len(...v);return v.map(a=>a/l)})();
function march(ox,oy,c,s){let zc=36;for(let i=0;i<90;i++){const x=ox*c-zc*s,z=ox*s+zc*c;const a=skin(x,oy,z),b=hair(x,oy,z),e=ear(x,oy,z),d=Math.min(a,b,e);if(d<.05)return{x,y:oy,z,zc,m:d===b?2:d===e?4:1};zc-=Math.max(.06,d*.7);if(zc<-36)return null}return null}
const front={};function on(x,y){const k=x.toFixed(2)+','+y.toFixed(2);if(front[k])return front[k];let z=32;for(let i=0;i<80;i++){const d=skin(x,y,z);if(d<.03)break;z-=d*.8}return front[k]=[x,y,z]}
const inside=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if(P[i][1]>y!==P[j][1]>y&&x<(P[j][0]-P[i][0])*(y-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c};
const U='#c07a70',UD='#a25f58',D='#dd958c',DD='#c07870',TE='#fffaf2',IN='#5a1a22',oval=(cx,cy,a,b)=>Array.from({length:18},(_,i)=>[cx+a*Math.cos(i/9*Math.PI),cy+b*Math.sin(i/9*Math.PI)]);
const REST=[[[[-6.4,17],[-4,15.7],[-1.6,14.9],[0,15.3],[1.6,14.9],[4,15.7],[6.4,17]],U,UD],[[[-5.8,17],[5.8,17],[4.2,19.1],[1.8,19.9],[-1.8,19.9],[-4.2,19.1]],D,DD]];
const MOUTH={n:REST,b:REST,
  h:[[[[-7.4,15.6],[7.4,15.6],[5,18.6],[-5,18.6]],TE,TE],[[[-9,14.6],[-4.4,14],[-1.6,13.2],[0,13.8],[1.6,13.2],[4.4,14],[9,14.6],[7.4,15.8],[-7.4,15.8]],U,UD],[[[-8.4,15.4],[8.4,15.4],[5.6,20],[2.2,21.4],[-2.2,21.4],[-5.6,20]],D,DD]],
  e:[[[[-6.6,15.6],[6.6,15.6],[6,19.4],[-6,19.4]],TE,TE],[[[-7.8,16.6],[-4.4,14],[0,13.6],[4.4,14],[7.8,16.6]],U,UD],[[[-7.8,16],[7.8,16],[5.4,20.8],[-5.4,20.8]],D,DD]],
  s:[[[[-6.8,18.8],[-4,15.2],[-1.6,14],[0,14.6],[1.6,14],[4,15.2],[6.8,18.8],[3,17],[-3,17]],U,UD],[[[-5.6,17.8],[0,16.6],[5.6,17.8],[4,20.5],[1.8,21.5],[-1.8,21.5],[-4,20.5]],D,DD]],
  a:[[[[-4.8,14.8],[4.8,14.8],[4.4,16.4],[-4.4,16.4]],TE,TE],[oval(0,18,5,4),IN,IN],[[[-7,17.4],[-4.2,14.4],[-1.6,13.2],[0,13.8],[1.6,13.2],[4.2,14.4],[7,17.4]],U,UD],[oval(0,18.4,6.6,5.2),D,DD]],
  o:[[oval(0,17.8,2.4,2.5),IN,IN],[[[-5,17.8],[-3,14.4],[-1.3,13.5],[0,14],[1.3,13.5],[3,14.4],[5,17.8]],U,UD],[oval(0,18,4.6,4.6),D,DD]]};
/* where hair grows on the skin itself: 0 none, up to 1 thick */
function stubble(x,y,z,N){const X=Math.abs(x);let v=0;
  /* the fade: thick under the long hair, gone by the top of the ear and the nape; a short sideburn */
  const a=Math.abs(Math.atan2(x,z+4)),top=hairline(Math.atan2(x,z+4));if(a>1.12){const low=a<1.62?mix(-6,1.5,(a-1.12)/.5):mix(1.5,13,cl((a-1.75)/.9,0,1));if(y<low)v=cl((low-y)/(low-top+1)*1.5,.12,1)}
  /* chin and jaw: a thin line of beard along the edge, thicker on the chin */
  if(z>-2&&y>13){const edge=N[1];if(z>8&&y>23.2&&X<9)v=Math.max(v,cl((y-22.4)/4.2,.3,.86)*cl(1.25-X/16,0,1));if(edge>.3&&y>15)v=Math.max(v,cl((edge-.3)*1.3,0,.46)*cl((z+3)/6,0,1)*cl((y-16.5-X*.12)/3.5,0,1))}
  /* under the lip */if(z>10&&X<2.7&&y>20.9&&y<23.2)v=Math.max(v,.95-X*.13);
  return v}
/* the moustache: a wispy chevron, thinner in the middle, past the corners of his mouth */
const TASH=[[[0,11.8],[1.4,10.9],[4.4,10.7],[7.6,12.1],[9.8,14.6],[10.1,17],[8.4,16.8],[7,15.5],[4.4,14.5],[1.8,13.6],[0,13.9]]];
function turn(deg,mood='n'){const LIP=MOUTH[mood]||REST;const r=deg*Math.PI/180,c=Math.cos(r),s=Math.sin(r),A=new Array(GW*GH).fill(null),M=new Uint8Array(GW*GH),Z=new Float32Array(GW*GH).fill(-99),SS=3;
  const mv=mood==='h'?-.9:mood==='a'||mood==='o'?-.4:0;
  for(let py=0;py<GH;py++)for(let px=0;px<GW;px++){const votes={};let n=0,zz=0,mm={};const add=(k,w)=>votes[k]=(votes[k]||0)+(w||1);
    for(let j=0;j<SS;j++)for(let i=0;i<SS;i++){const h=march(px-CX+(i+.5)/SS,py-CY+(j+.5)/SS,c,s);if(!h)continue;n++;zz+=h.zc;const f=h.m===1?skin:h.m===2?hair:ear,N=norm(f,h.x,h.y,h.z),nx=N[0]*c+N[2]*s,nz=-N[0]*s+N[2]*c,l=nx*LIGHT[0]+N[1]*LIGHT[1]+nz*LIGHT[2];let col;mm[h.m]=(mm[h.m]||0)+1;
      if(h.m===1||h.m===4){const occ=hair(h.x+N[0]*1.6,h.y+N[1]*1.6-1.6,h.z+N[2]*1.6)<1;let k=l>.9?0:l>.3?1:l>-.12?2:3;/* cheeks: even skin, no contouring (he said it looked like surgery); only the edge of the face goes darker */if(h.m===1&&h.z>0&&h.y>-3&&h.y<20){if(k===0&&Math.abs(h.x)>5)k=1;if(k===2&&l>-.04)k=1;if(k===3)k=2}if(occ&&k<3)k++;col=SK[k];const X=Math.abs(h.x);
        if(h.m===4){const inn=Math.abs(h.y-2.6)<3.6&&Math.abs(h.z+2.6)<1.7;col=inn?'#d98a76':k<2?'#f7bfa6':'#dc9580'}
        else{if(h.z>7&&h.y>12&&h.y<23&&X<9.5){const q=LIP.find(q=>inside(q[0],h.x,h.y));if(q){add(k<2?q[1]:q[2],1.35);continue}}
          if(h.z>8&&TASH.some(P=>inside(P,X,h.y-mv))){const w=hash(Math.floor(h.x*.9),Math.floor(h.y*.55));add(BD[k<2?(w>.62?0:1):2],X<1.6?.9:1.25);continue}
          const v=stubble(h.x,h.y,h.z,N);if(v>0){const low=h.y>10,dz=hash(px,py)*.5+hash(Math.floor(px/2),py)*.12;if(v>dz+.22){add(low?BD[k<2?(v>.7&&dz<.3?1:0):k<3?1:2]:v>.7?HR[k<2?2:1]:HR[k<2?3:2]);continue}if(v>.1&&k<3)col=low?(k<2?'#d9a683':'#bd8464'):(k<2?'#cfa27c':'#a97a58')}
          else{const bx=X-12.4,by=h.y-6.8,bl=bx*bx/20+(by+bx*.3)**2/10;if(k<3&&h.z>3&&bl<1)col=k<2?(bl<.4?'#f2b298':'#f4bb9f'):'#da9278';/* a pink tip to the nose */if(k<3&&h.z>21.4&&h.y>3.4&&h.y<10.6)col=k<1?'#ffd3c4':k<2?'#f1b097':'#d98c74'}}}
      else col=hairCol(h.x,h.y,h.z,cl(l*.5+.5,0,1),N);
      add(col)}
    if(n<5)continue;const q=py*GW+px;A[q]=Object.keys(votes).sort((a,b)=>votes[b]-votes[a])[0];M[q]=+Object.keys(mm).sort((a,b)=>mm[b]-mm[a])[0];Z[q]=zz/n}
  for(let y=1;y<GH-1;y++)for(let x=1;x<GW-1;x++){const q=y*GW+x;if(M[q]===1&&[q-1,q+1,q-GW,q+GW].some(j=>M[j]===4))A[q]='#b8705a'}
  /* ---- painted on: brows, eyes, nostrils, the line of the lips ---- */
  const pr=(x,y)=>{const p=on(x,y);return[p[0]*c+p[2]*s+CX,p[1]+CY,-p[0]*s+p[2]*c]},see=(X,Y,z)=>{X=Math.floor(X);Y=Math.floor(Y);const q=Y*GW+X;return X>=0&&X<GW&&M[q]===1&&z>Z[q]-5.5?q:-1};
  const poly=(P,col)=>{const Q=P.map(p=>pr(p[0],p[1])),z=Q.reduce((a,b)=>a+b[2],0)/Q.length;const x0=Math.floor(Math.min(...Q.map(q=>q[0]))),x1=Math.ceil(Math.max(...Q.map(q=>q[0]))),y0=Math.floor(Math.min(...Q.map(q=>q[1]))),y1=Math.ceil(Math.max(...Q.map(q=>q[1])));for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(inside(Q,x+.5,y+.5)){const q=see(x,y,z);if(q>=0)A[q]=col}};
  const line=(P,col)=>{for(let i=1;i<P.length;i++){const n=26;for(let k=0;k<=n;k++){const t=k/n,p=pr(mix(P[i-1][0],P[i][0],t),mix(P[i-1][1],P[i][1],t)),q=see(p[0],p[1],p[2]);if(q>=0)A[q]=col}}},dot=(x,y,col)=>line([[x,y],[x,y]],col);
  if(c>-.45)for(const k of[-1,1]){const F=P=>P.map(p=>[p[0]*k,p[1]]);
    /* relaxed, hooded eyes: a fold above, a heavy lid, grey-green */
    poly(F([[4.2,-.8],[7.5,-2.8],[11.5,-2.6],[13.6,-.4],[9.6,-1.2],[6,-.8]]),'#eab396');line(F([[4.2,-1.8],[7.5,-3.3],[11.5,-3],[13.6,-1.2]]),'#c98a72');
    if(mood==='b'||mood==='h'){const u=mood==='h'?-1:1;line(F([[4,1],[6.4,1+u*1.2],[9.8,1+u*1.4],[13,.8]]),'#2c1a12')}else{
    poly(F([[4.2,1.2],[6,-.4],[9.7,-.7],[12.7,.7],[11,2.5],[7,2.7]]),'#f3ece4');
    const lx=k*8.5+.3;poly([[lx-1.7,-.9],[lx+1.7,-.9],[lx+1.7,2.6],[lx-1.7,2.6]],'#76877f');poly([[lx-.9,-.9],[lx+.8,-.9],[lx+.8,1.5],[lx-.9,1.5]],'#1a2224');dot(lx+1.1,.2,'#e9f2f0');
    line(F([[4,.8],[6,-.8],[9.6,-1.3],[12.8,.3]]),'#4a2f22');line(F([[6.5,3.4],[9,3.6],[11.6,2.8]]),'#d9977f')}
    /* brows: thick and straight, rising to a corner two thirds of the way out */
    const bi=mood==='e'?2:mood==='s'?-1.8:mood==='h'?-1:0,bo=mood==='s'?1:mood==='h'?-1:0;poly(F([[2.7,-4.4+bi],[2.9,-7+bi],[7.6,-8.2+bi*.5],[11.4,-9+bo],[16,-5+bo],[12.4,-5.7+bo],[8,-5.2+bi*.5]]),'#5a4029');line(F([[3.2,-5.5+bi],[7.8,-6.6+bi*.5],[11.6,-7.2+bo]]),'#46301f');
    line(F([[1.5,9.8],[3.9,9.5]]),'#8f4a3c')}
  /* the shaded side of his nose */line([[-2.6,-3],[-2.7,2],[-4.6,7]],'#e2a083');line([[-4.9,7.2],[-4.8,9]],'#cf8468')
  if(LIP===REST){line([[-6,17.1],[6,17.1]],'#7d4038')}if(mood==='s')line([[-6.6,18.6],[-3,17],[0,16.7],[3,17],[6.6,18.6]],'#7c3a40');if(mood==='e')line([[-6.4,17.4],[6.4,17.4]],'#8a4a50');
  /* the little marks on his left cheek */
  dot(13.6,4.6,'#a5674f');dot(10.6,5.2,'#c08066');
  for(let k=0;k<2;k++){const off=[];for(let y=1;y<GH-1;y++)for(let x=1;x<GW-1;x++){const q=y*GW+x;if(!M[q])continue;let n=0;for(const d of[-GW-1,-GW,-GW+1,-1,1,GW-1,GW,GW+1])if(M[q+d])n++;if(n<3)off.push(q)}for(const q of off){M[q]=0;A[q]=null}}
  const out=[];for(let y=0;y<GH;y++)for(let x=0;x<GW;x++)if(!A[y*GW+x])for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1],[2,0],[-2,0],[0,2],[0,-2]]){const X=x+a,Y=y+b;if(X>=0&&Y>=0&&X<GW&&Y<GH&&M[Y*GW+X]){out.push(y*GW+x);break}}for(const q of out)A[q]=INK;
  return A}
if(typeof module!=='undefined')module.exports={turn,GW,GH};
