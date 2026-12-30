/* =================== THE PLAYERS: BODIES ===================
   A real human shape (body.js, made by body/make_body.py from a public domain mesh) with our own skin, hair, kit and shoes on it.
   17 bones kept flat: each is placed straight from the pose, so there is no chain to unwind. The figure stands on y=0 facing +Z;
   its left side is +X. Measured in feet for a 6'6" player. Three pieces: skin, kit, and "bits" (hair, shoes, bands). */
const B_={pel:0,spi:1,che:2,nec:3,hea:4,uaL:5,faL:6,haL:7,uaR:8,faR:9,haR:10,thL:11,shL:12,ftL:13,thR:14,shR:15,ftR:16};
const REST=[[0,3.5,0],[0,3.9,0],[0,4.45,0],[0,5.45,0],[0,5.72,.02],[.74,5.2,0],[.74,4.08,0],[.74,3.1,0],[-.74,5.2,0],[-.74,4.08,0],[-.74,3.1,0],[.36,3.45,0],[.36,1.95,0],[.36,.34,0],[-.36,3.45,0],[-.36,1.95,0],[-.36,.34,0]];
const UA=1.12,FA=.98,TH=1.5,SH=1.61,ANK=.34,HIP=3.45;
class Loft{constructor(){this.p=[];this.c=[];this.u=[];this.si=[];this.sw=[];this.ix=[]}
  vert(x,y,z,col,w,u,v){this.p.push(x,y,z);this.c.push(col.r,col.g,col.b);this.u.push(u,v);const W4=[0,0,0,0],I4=[0,0,0,0];w.forEach(([b,k],i)=>{I4[i]=b;W4[i]=k});this.si.push(...I4);this.sw.push(...W4);return this.p.length/3-1}
  /* rings: {x,y,z centre, a: half width, b: half depth, col, w:[[bone,weight]], pw: squareness, v} */
  tube(R,n,o){o=o||{};const st=this.p.length/3;R.forEach(r=>{const pw=r.pw||1;for(let i=0;i<=n;i++){const t=i/n*Math.PI*2,c=Math.cos(t),s=Math.sin(t),sg=v=>Math.sign(v)*Math.pow(Math.abs(v),pw);
      let X=sg(c)*r.a,Z=sg(s)*r.b;if(r.fn){const q=r.fn(X,Z,t);X=q[0];Z=q[1]}this.vert((r.x||0)+X,r.y,(r.z||0)+Z,r.col,r.w,i/n,r.v||0)}});
    const m=n+1;for(let k=0;k<R.length-1;k++)for(let i=0;i<n;i++){const a=st+k*m+i,b=a+1,c=a+m,d=c+1;this.ix.push(a,b,c,b,d,c)}
    const cap=(k,flip)=>{const r=R[k],c=this.vert(r.x||0,r.y,r.z||0,r.col,r.w,.5,r.v||0);for(let i=0;i<n;i++){const a=st+k*m+i;flip?this.ix.push(c,a+1,a):this.ix.push(c,a,a+1)}};if(o.top)cap(0,true);if(o.bot)cap(R.length-1,false);(this.seams=this.seams||[]).push([st,R.length,m])}
  blob(x,y,z,a,b,c,col,w,n,m,fn){const R=[];n=n||10;m=m||7;for(let i=0;i<=m;i++){const t=i/m*Math.PI,s=Math.max(.001,Math.sin(t));R.push({x,y:y+Math.cos(t)*b,z,a:a*s,b:c*s,col:typeof col==='function'?col(Math.cos(t)):col,w,fn:fn&&((X,Z)=>fn(X,Z,Math.cos(t)))})}this.tube(R,n)}
  build(){const g=new T3.BufferGeometry(),F=(a,n)=>new T3.Float32BufferAttribute(a,n);g.setAttribute('position',F(this.p,3));g.setAttribute('color',F(this.c,3));g.setAttribute('uv',F(this.u,2));g.setAttribute('skinIndex',new T3.Uint16BufferAttribute(this.si,4));g.setAttribute('skinWeight',F(this.sw,4));g.setIndex(this.ix);g.computeVertexNormals();
    const N=g.attributes.normal;for(const [st,k,m] of this.seams)for(let r=0;r<k;r++){const a=st+r*m,b=a+m-1,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=hyp(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l)}return g}}
const mix2=(a,b,k)=>k<=0?[[a,1]]:k>=1?[[b,1]]:[[a,1-k],[b,k]];

/* ---------- the shape, unpacked once ---------- */
let BD=null;const SKZ=512;
function bodyData(){if(BD)return BD;const Q=window.PBODY,un=(b,T)=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new T(u.buffer)};
  const n=Q.n,p16=un(Q.p,Uint16Array),p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=p16[i]*Q.s+Q.c0[i%3];
  const m={};for(const k in Q.m){const[s,i,d]=Q.m[k];m[k]={s,i:un(i,Uint16Array),d:un(d,Int8Array)}}
  const A=(T,d,k,nm)=>new T3.BufferAttribute(d,k,nm),v=Q.vest,vn=v.n,f8=b=>Float32Array.from(un(b,Int16Array),x=>x/5000);
  const uv0=un(Q.uv,Uint16Array);for(let i=1;i<uv0.length;i+=2)uv0[i]=65535-uv0[i];BD={n,p,m,hf:Float32Array.from(un(Q.hf,Int8Array),x=>x/250),nr:un(Q.nr,Int8Array),uv:uv0,si:un(Q.si,Uint8Array),sw:un(Q.sw,Uint8Array),ix:un(Q.ix,Uint16Array),head:Q.head,
    inv:Q.inv.map(a=>new T3.Matrix4().fromArray(a)),vest:{n:vn,p:f8(v.p),b:f8(v.b),nr:un(v.nr,Int8Array),si:un(v.si,Uint8Array),sw:un(v.sw,Uint8Array),ix:un(v.ix,Uint16Array)},pic:null};
  BD.aN=A(Int8Array,BD.nr,3,true);BD.aU=A(Uint16Array,BD.uv,2,true);BD.aI=new T3.BufferAttribute(BD.si,4);BD.aW=new T3.BufferAttribute(BD.sw,4,true);BD.aX=new T3.BufferAttribute(BD.ix,1);BD.aN=new T3.BufferAttribute(BD.nr,3,true);BD.aU=new T3.BufferAttribute(BD.uv,2,true);
  // the two pictures of where things are on the skin; players dressed before they arrive are painted again when they do
  const rd=(b,k)=>new Promise(r=>{const im=new Image;im.onload=()=>{const c=mkCanvas(SKZ,SKZ,g=>g.drawImage(im,0,0));r([k,c.getContext('2d').getImageData(0,0,SKZ,SKZ).data])};im.onerror=()=>r([k,null]);im.src='data:image/webp;base64,'+b});
  BD.ready=Promise.all([rd(Q.A,'A'),rd(Q.B,'B')]).then(r=>{if(r.some(x=>!x[1]))return;BD.pic=Object.fromEntries(r);POOL.forEach(f=>f.look&&f.paint());for(const k in FACE)delete FACE[k]});return BD}
if(T3&&window.PBODY)bodyData();
/* how each part of the shape is pushed for this player: build, then a face of his own that stays the same */
function shapeOf(o){const r=k=>hsh(o.sd||1,k)*2-1,t=SKINS.indexOf(o.skin),f=k=>r(k)*.75+r(k+20)*.45;
  return{bulk:clamp((o.bulk-1)*3.4+.1,-.75,1.15),af:t<0?0:[-.62,-.55,-.2,.12,.32,.42][t]+r(60)*.12,fat:f(61)*.4+(o.bulk-1)*1.2,long:f(62)*.55,square:f(63)*.42,jaw:f(64)*.7,chin:f(65)*.6,nw:f(66)*.55,nl:f(67)*.5,hump:t<2?f(68)*.7:f(68)*.25,mw:f(69)*.5,lip:f(70)*.5,old:r(71)*.25+(o.beard>3?.15:0)}}
function skinGeo(o){const D=bodyData(),w=shapeOf(o),p=Float32Array.from(D.p);for(const k in D.m){const a=w[k]||0,q=D.m[k];if(!a)continue;const s=a*q.s,I=q.i,d=q.d;for(let j=0;j<I.length;j++){const i=I[j]*3;p[i]+=d[j*3]*s;p[i+1]+=d[j*3+1]*s;p[i+2]+=d[j*3+2]*s}}
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(p,3));g.setAttribute('normal',D.aN);g.setAttribute('uv',D.aU);g.setAttribute('skinIndex',D.aI);g.setAttribute('skinWeight',D.aW);g.setIndex(D.aX);g._w=w;return g}
/* ---------- skin: colour, muscle, lips, brows, eyes, hair cut close, beard, sleeves, socks, ink ---------- */
const rgbOf3=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]},sst=(v,a,b)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const HCUT={/* how the hair is cut: how far the sides are faded (feet inside the hairline), how thick the colour is, how far back it starts */0:[.13,.9,0],1:[.2,1,0],2:[.17,1,0],3:[.05,1,0],4:[.07,1,0],5:[0,0,0],6:[.19,1,0],7:[.05,.93,0],8:[.17,1,0],9:[.05,1,0],10:[.08,1,0],11:[.05,1,0],12:[.12,.9,.11]};
function paintSkin(c,o){const D=bodyData(),P=D.pic,Z=SKZ,g=c.getContext('2d',{willReadFrequently:true}),sk=rgbOf3(o.skin),lum=(sk[0]+sk[1]+sk[2])/765;const base='#'+sk.map((v,i)=>Math.round(v*(lum>.6?[.8,.7,.62]:lum>.5?[.8,.79,.78]:[.88,.88,.9])[i]).toString(16).padStart(2,'0')).join('');g.fillStyle=base;g.fillRect(0,0,Z,Z);if(!P)return;sk.splice(0,3,...rgbOf3(base));
  // ink first, so the light and shade fall over it
  if(o.ink){const col=lum>.5?'rgba(38,46,60,.72)':'rgba(16,14,16,.6)';for(const s of[0,1]){if(!(o.ink&(1<<s)))continue;const x0=(s?.53:.37)*Z,w=.155*Z,y0=.5*Z,rs=k=>hsh(o.sd,k+s*40);g.save();g.beginPath();g.rect(x0,y0+18,w,150);g.clip();g.strokeStyle=g.fillStyle=col;g.lineCap='round';
      for(let i=0;i<15;i++){const x=x0+rs(i)*w,y=y0+26+i*9.4,k=Math.floor(rs(i+90)*5),r=6+rs(i+70)*9;g.lineWidth=1.3+rs(i+50)*1.4;g.beginPath();if(k===0){for(let a=0;a<14;a++){const q=a*.55,R=r*a/14;g.lineTo(x+Math.cos(q)*R,y+Math.sin(q)*R)}g.stroke()}else if(k===1){for(let a=0;a<11;a++){const q=a/10*Math.PI*2-Math.PI/2,R=a%2?r*.42:r;g.lineTo(x+Math.cos(q)*R,y+Math.sin(q)*R)}g.stroke()}else if(k===2){g.moveTo(x-r,y);g.quadraticCurveTo(x,y-r*1.5,x+r,y);g.quadraticCurveTo(x,y+r*.4,x-r,y);g.fill()}else if(k===3){for(let a=-2;a<3;a++){g.moveTo(x-r,y+a*3.4);g.lineTo(x+r*(1-Math.abs(a)*.18),y+a*3.4)}g.stroke()}else{g.ellipse(x,y,r*.7,r,rs(i+30)*3,0,7);g.moveTo(x-r,y+r);g.lineTo(x+r,y-r);g.stroke()}}g.restore()}}
  const im=g.getImageData(0,0,Z,Z),d=im.data,A=P.A,B=P.B,hr=rgbOf3(o.hair),bd=o.beard|0,[fd,hk,back]=HCUT[o.style|0]||HCUT[1],sd=o.sd||1,shine=lum<.45?1.12:1.02;
  const lp=lum>.6?[196,112,104]:lum>.42?[150,84,72]:[sk[0]*.86+22,sk[1]*.68+8,sk[2]*.72+10],lk=lum>.6?.62:.6,brw=lum>.5&&hr[0]>140?hr.map(v=>v*.7):hr.map(v=>v*Math.min(1,62/Math.max(...hr)));let rn=sd*7919|1;
  for(let y=0;y<Z;y++)for(let x=0;x<Z;x++){const i=(y*Z+x)*4;rn=(rn*16807)%2147483647;const nz=(rn&1023)/1023;let s=A[i]/200;s=s<1?1-(1-s)*1.12:1+(s-1)*1.15*shine;if(s<.8)s=.8-(.8-s)*.42;let r=d[i],G2=d[i+1],b=d[i+2];
    // the hollows go warm, not grey
    const w=1-s;r*=s+(w>0?w*.1:0);G2*=s;b*=s-(w>0?w*.05:0);
    if(y<Z/2){const l=A[i+1]/255;if(l>.02){const k=l*lk;r+=(lp[0]*Math.min(1,s+.1)-r)*k;G2+=(lp[1]*s-G2)*k;b+=(lp[2]*s-b)*k}
      const mx=(k,q)=>{const v=.72+nz*.5;r+=(q[0]*v-r)*k;G2+=(q[1]*v-G2)*k;b+=(q[2]*v-b)*k};
      if(hk){const h=(A[i+2]-128)/300-back*(Math.abs(x/Z-.5)<.24?1:.12);let k=h<=0?0:sst(h,-.002,.012);if(k){/* a fade: thin at the edge, full further in */k*=.5+.5*sst(h,0,.16);mx(k*hk*(.86+nz*.14),hr)}}
      const br=B[i+1]/255;if(br>.03)mx(br*.88,brw);
      if(bd){const f=(B[i]-128)/900,gt=(B[i+2]-128)/900,ms=Math.min(1,gt/.006);let k=0;if(bd===1)k=sst(f,0,.03)*(.26+nz*.2);else if(bd===2)k=sst(gt,0,.016)*(.8+nz*.2);else if(bd===3)k=y<136?sst(gt,0,.014)*.92:0;else k=sst(f,-.001,bd===4?.014:.008)*(bd===4?.9:1);if(k>0)mx(Math.min(1,k),hr.map(v=>v*.9))}}
    d[i]=r;d[i+1]=G2;d[i+2]=b}
  g.putImageData(im,0,0);
  // eyes
  {const X=0,Y=.76*Z,R=.06*Z,cx=X+R,cy=Y+R;g.fillStyle='#e9e4dd';g.fillRect(X,Y,R*2+1,R*2+1);const gr=g.createLinearGradient(0,cy-R*.62,0,cy);gr.addColorStop(0,'rgba(40,20,14,.75)');gr.addColorStop(1,'rgba(40,20,14,0)');g.fillStyle=gr;g.fillRect(X,Y,R*2+1,R);g.fillStyle=lum>.62?['#4d6a80','#5a4630','#5c6b4c'][sd%3]:'#2c190f';g.beginPath();g.arc(cx,cy,R*.4,0,7);g.fill();g.fillStyle='#070505';g.beginPath();g.arc(cx,cy,R*.2,0,7);g.fill();g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.arc(cx+R*.13,cy-R*.15,R*.075,0,7);g.fill()}
  if(o.suit){g.fillStyle=o.suit;g.fillRect(0,Z*.5,Z,Z*.26);g.fillRect(.2*Z,Z*.5,Z,Z*.5)}
  // sleeves, socks and knee pads, cut to height: y in feet on the standing figure
  const band=(rx,rw,y0,y1,t0,tl,col)=>{const a=(t0-y1)/tl,b2=(t0-y0)/tl,X=rx*Z,W2=rw*Z,Y=(.5+.5*a)*Z,H2=.5*(b2-a)*Z;g.save();g.globalAlpha=1;g.fillStyle=col;g.fillRect(X,Y,W2,H2);g.globalAlpha=.55;g.globalCompositeOperation='multiply';const sh=mkCanvas(SKZ,1,q=>{});g.globalCompositeOperation='source-over';g.globalAlpha=.16;for(let k=0;k<3;k++){g.fillStyle='#000';g.fillRect(X+W2*(.12+k*.33),Y,W2*.07,H2)}g.globalAlpha=.4;g.fillRect(X,Y,W2,1.5);g.fillRect(X,Y+H2-1.5,W2,1.5);g.restore()};
  if(o.sleeveL)band(.37,.155,3.22,4.86,5.5,3.1,o.sleeveL);if(o.sleeveR)band(.53,.155,3.22,4.86,5.5,3.1,o.sleeveR);
  for(const[x,s]of[[.69,0],[.845,1]]){if(o.tights&&(o.tights&(1<<s)))band(x,.15,.9,3,3,2.8,'#17181d');if(o.knee&&!s)band(x,.15,1.66,2.24,3,2.8,o.knee);band(x,.15,.2,o.sockH||1,3,2.8,o.sock||'#f2f2f4')}}
/* ---------- hair that stands off the head, shoes and bands: each with its own flat colour ---------- */
function bitsGeo(o,G0){const L0=new Loft(),C=h=>new T3.Color(h),D=bodyData(),hr=C(o.hair),hr2=C(shade(o.hair,.14)),hd=C(shade(o.hair,-.25)),bk=o.bulk||1,hw=[[B_.hea,1]],st=o.style|0,rd=k=>hsh(o.sd||1,k);
  // points of this player's own head, in the standing pose
  const M=new T3.Matrix4().makeTranslation(...REST[4]).multiply(D.inv[4]),pp=G0.attributes.position,HP=[],nm=new T3.Matrix3().getNormalMatrix(M),v=new T3.Vector3(),map=new Map;
  const hp=i=>{if(map.has(i))return map.get(i);v.fromBufferAttribute(pp,i).applyMatrix4(M);const q=[v.x,v.y,v.z];v.set(D.nr[i*3],D.nr[i*3+1],D.nr[i*3+2]).applyMatrix3(nm).normalize();const r={i,x:q[0],y:q[1],z:q[2],nx:v.x,ny:v.y,nz:v.z,h:D.hf[i]};map.set(i,r);return r};
  const back=HCUT[st]?HCUT[st][2]:0,topY=D.head[6];
  /* a layer over the scalp: f(point, how far in from the hairline) gives how far out it stands, as [x,y,z] */
  const cap=(f,col)=>{const id=new Map,I=D.ix,at=i=>{if(id.has(i))return id.get(i);const q=hp(i),h=q.h-back*(q.z>0?1:.1),dn=.022*(1-sst(h,-.01,.05)),e=f(q,Math.max(0,h));e[0]-=q.nx*dn;e[1]-=q.ny*dn;e[2]-=q.nz*dn;const k=L0.vert(q.x+e[0],q.y+e[1],q.z+e[2],typeof col==='function'?col(q,h):col||hr,hw,0,0);id.set(i,k);return k};
    for(let t=0;t<I.length;t+=3){const a=I[t],b=I[t+1],c=I[t+2];if(D.si[a*4]!==4||Math.max(D.hf[a],D.hf[b],D.hf[c])-back<.012||Math.min(D.hf[a],D.hf[b],D.hf[c])<-.12)continue;L0.ix.push(at(a),at(b),at(c))}};
  const out=(q,t)=>{t+=q.sk||0;return[q.nx*t,q.ny*t,q.nz*t]},bump=q=>Math.sin(q.x*61+q.y*37)*Math.sin(q.y*53+q.z*47)*Math.sin(q.z*41-q.x*29);
  const scalp=(n,min)=>{const S=[];for(let i=0;i<D.n;i++)if(D.hf[i]-back>(min??.05)&&D.si[i*4]===4)S.push(i);const R=[];let g=0;const taken=[];for(let k=0;k<S.length*3&&R.length<n;k++){const q=hp(S[Math.floor(rd(k+200)*S.length)]);if(taken.some(o2=>(o2.x-q.x)**2+(o2.y-q.y)**2+(o2.z-q.z)**2<(st===6?.0021:.0024)))continue;taken.push(q);R.push(q)}return R};
  if(st===1&&SKINS.indexOf(o.skin)<2)cap((q,h)=>out(q,.03*sst(h,.05,.24)+bump(q)*.006*sst(h,.05,.2)),q=>bump(q)>.2?hr2:hr);
  if(st===10||st===11)cap((q,h)=>{const u=sst(q.y,topY-.34,topY-.02),t=(.03+.085*u)*sst(h,0,.1)+bump(q)*.012*u;return[q.nx*t,q.ny*t+.02*u,q.nz*t-(q.z>.1?.03*u:0)]},(q)=>bump(q)>.12?hr2:hr);
  if(st===12)cap((q,h)=>out(q,.016*sst(h,.04,.2)));
  if(st===4||st===7||st===9)cap((q,h)=>out(q,(st===9?.03:.02)*sst(h,0,.07)),q=>st===4?hr:Math.sin(Math.atan2(q.x,q.y-5.9)*24)>.55?hd:hr);
  if(st===3)cap((q,h)=>{const u=sst(h,0,.16),t=(.1+.2*sst(q.y,5.95,topY))*u+bump(q)*.02*u;return[q.nx*t*1.05,q.ny*t,q.nz*t]},q=>bump(q)>.1?hr2:hr);
  if(st===2)cap((q,h)=>{const u=sst(h,.12,.3),y=topY+.3-q.y;return[q.nx*.055*u+q.x*.1*u,Math.max(0,y)*u*sst(q.y,topY-.36,topY-.1),q.nz*.055*u]},q=>bump(q)>.15?hr2:hr);
  if(st===6){cap((q,h)=>out(q,.045*sst(h,.08,.25)));scalp(120,.08).forEach((q,i)=>{const r=.036+rd(i+500)*.017;L0.blob(q.x+q.nx*.04,q.y+q.ny*.04,q.z+q.nz*.04,r,r,r,i%3?hr:hr2,hw,6,4)})}
  if(st===8)cap((q,h)=>out(q,.02*sst(h,.06,.2)));if(st===8)scalp(110,.08).forEach((q,i)=>{const l=.06+rd(i+400)*.045,a=(rd(i+600)-.5)*.1,b=(rd(i+700)-.5)*.1,y=q.ny*.8+.05;L0.tube([[l,.024,1],[l*.6,.032,.6],[-.02,.032,0]].map(([k,r,w])=>({x:q.x+q.nx*k+a*w,y:q.y+y*k,z:q.z+q.nz*k+b*w,a:r,b:r,col:w>.9?hr2:hr,w:hw})),5,{top:1})});
  if(st===4){const y=topY-.07;L0.blob(0,y,-.2,.12,.115,.12,hr,hw,10,7);L0.tube([[.02,.09],[-.02,.09]].map(([d,r])=>({x:0,y:y-.03+d,z:-.13+d,a:r,b:r,col:hd,w:hw})),8)}
  if(st===7)for(let i=-3;i<=3;i++)L0.tube([[.06,.028],[-.1,.027],[-.26,.022],[-.34,.012]].map(([y,a])=>({x:i*.062,y:5.98+y,z:-.225-.02*(y<0?1:0)+Math.abs(i)*.012,a,b:a,col:i%2?hr:hr2,w:y<-.2?mix2(B_.hea,B_.nec,.4):hw})),5,{bot:1});
  if(st===9)for(let i=0;i<24;i++){const a=Math.PI*(.96+i/23*1.08),k=i%2,x=Math.cos(a),z=Math.sin(a),ln=.5+rd(i)*.2+(k?.1:0),r=.031;L0.tube([[.3,r*.8,.62],[.16,r,.93],[0,r,1.04+k*.08],[-ln*.55,r*.92,1.12+k*.1],[-ln,r*.5,1.14+k*.1]].map(([y,q,m])=>({x:x*.262*m,y:6.08+y,z:z*.27*m+.05,a:q,b:q,col:i%3?hr:hr2,w:y<-.25?mix2(B_.hea,B_.nec,.4):hw})),5,{bot:1,top:1})}
  if(st===11)L0.tube([[.02,.19,.08],[-.16,.2,.075],[-.34,.17,.055],[-.46,.1,.03]].map(([y,a,b])=>({y:5.98+y,z:-.225,a,b,col:hr,w:y<-.2?mix2(B_.hea,B_.nec,.4):hw})),12,{bot:1});
  if((o.beard|0)>=5){const chin=D.head[5];L0.blob(0,chin+.0,.27,.17,.12,.13,hr,hw,12,7,(X,Z,t)=>[X*(t<0?1-.25*-t:1),Z]);}
  if(o.band){const bc=C(o.band),y0=D.head[0]+.15,ring=[];/* the widest the head is at that height, all the way round */const N0=20,R=new Array(N0).fill(0);for(let i=0;i<D.n;i++){if(D.si[i*4]!==4)continue;const q=hp(i);if(Math.abs(q.y-y0-.05)>.1)continue;const a=(Math.atan2(q.z-.08,q.x)/Math.PI/2+1)%1*N0,r=hyp(q.x,q.z-.08);for(const k of[Math.floor(a),Math.ceil(a)])R[k%N0]=Math.max(R[k%N0],r)}
    for(let k=0;k<N0;k++)if(!R[k])R[k]=(R[(k+N0-1)%N0]+R[(k+1)%N0])/2||.3;const e=st===3?.05:.018;L0.tube([[.125,.0],[.12,e],[.0,e],[-.005,.0]].map(([y,k])=>({y:y0+y,z:.08,a:1,b:1,col:bc,w:hw,fn:(X,Z,t)=>{const q=R[Math.round(t/Math.PI/2*N0)%N0]+k;return[Math.cos(t)*q,Math.sin(t)*q]}})),N0)}
  // wristbands
  for(const s of[1,-1]){if(o.wrist&&(s>0||o.wrist2)){const wb=C(o.wrist),r=.112*(.6+.4*bk);L0.tube([[3.42,.95],[3.4,1.1],[3.24,1.1],[3.22,.95]].map(([y,k])=>({x:.74*s,y,z:0,a:r*k,b:r*k*1.12,col:wb,w:[[s>0?B_.faL:B_.faR,1]]})),12)}
    // the shoe: a curved sole that lifts at the toe, a shaped upper, a padded collar and laces
    const ft=s>0?B_.ftL:B_.ftR,sh=s>0?B_.shL:B_.shR,lx=.36*s,sc=C(o.shoe||'#16181f'),s2=C(shade(o.shoe||'#16181f',light(o.shoe||'#16181f')?-.14:.12)),acc=C(o.accent||'#ff8a2a'),wh=C('#f1f1ee'),W1=[[ft,1]];
    // rings run from heel to toe: [z, half width, bottom, top]
    const Z0=[[-.33,.05,.1,.36],[-.31,.105,.03,.5],[-.24,.14,.015,.6],[-.12,.152,.01,.62],[0,.155,.012,.56],[.12,.162,.012,.47],[.26,.178,.01,.385],[.4,.188,.012,.315],[.53,.178,.022,.262],[.64,.14,.042,.215],[.71,.075,.066,.165],[.735,.02,.09,.13]],n=14,st0=L0.p.length/3;
    Z0.forEach(([z,hw2,b0,t0],k)=>{for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,c=Math.cos(a),q=Math.sin(a);const y=(b0+t0)/2+q*(t0-b0)/2,up=clamp((y-b0)/(t0-b0),0,1),sl=y<b0+.085,in_=1-.52*Math.pow(up,2.2),tr=k>6&&k<11?1:0;const curve=s*(-.035)*Math.pow(Math.max(0,z),1.4)*1.6;
        const x=lx+curve+Math.sign(c)*Math.pow(Math.abs(c),.55)*hw2*(sl?1.05:1)*in_*(.7+.3*bk);const col=sl?(y<b0+.022?s2:wh):up>.8&&k>3&&k<9?s2:(k>3&&k<8&&up>.24&&up<.62&&Math.abs(c)>.5)?acc:k<3&&up>.45?s2:sc;L0.vert(x,y,z,col,y>.42?mix2(ft,sh,.18):W1,0,0)}});
    for(let k=0;k<Z0.length-1;k++)for(let i=0;i<n;i++){const a=st0+k*(n+1)+i,b=a+1,c=a+n+1,d=c+1;L0.ix.push(a,b,c,b,d,c)}(L0.seams=L0.seams||[]).push([st0,Z0.length,n+1]);
    for(let k=0;k<4;k++){const z=.1+k*.075,y=.5-k*.047;L0.blob(lx-s*.004,y,z,.07-.004*k,.013,.017,wh,W1,6,4)}
    L0.tube([[.64,.112,.128],[.655,.13,.148],[.6,.142,.17],[.52,.146,.18]].map(([y,a,b])=>({x:lx,y,z:-.1,a:a*(.65+.35*bk),b,col:y>.62?s2:sc,w:mix2(ft,sh,.3)})),12)}
  return L0.build()}
/* ---------- vest and shorts: one picture. Top: front and back of the vest side by side; below: the shorts, wrapped round each leg ---------- */
const KX=.98,KY0=3.3,KY1=5.72;/* what the vest's picture covers, in feet */
function kitGeo(o,G0){const D=bodyData(),V0=D.vest,L0=new Loft(),bk=.5+.5*o.bulk,w=G0._w.bulk,wh=new T3.Color('#fff');
  const I4=[],W4=[],P=[],N0=[],U=[],X=[],id=new Map;
  const vv=(i,back)=>{const key=i*2+back;if(id.has(key))return id.get(key);const x=V0.p[i*3]+V0.b[i*3]*w,y=V0.p[i*3+1]+V0.b[i*3+1]*w,z=V0.p[i*3+2]+V0.b[i*3+2]*w,k=P.length/3;P.push(x,y,z);N0.push(V0.nr[i*3]/127,V0.nr[i*3+1]/127,V0.nr[i*3+2]/127);U.push((back?.75:.25)+(back?-1:1)*V0.p[i*3]/KX*.25,1-.62*(KY1-V0.p[i*3+1])/(KY1-KY0));for(let q=0;q<4;q++){/* the vest hangs from the chest: it must not go up with the arms */const bn=V0.si[i*4+q];I4.push(bn>=B_.uaL&&bn<=B_.haR?B_.che:bn);W4.push(V0.sw[i*4+q]/255)}id.set(key,k);return k};
  for(let t=0;t<V0.ix.length;t+=3){const a=V0.ix[t],b=V0.ix[t+1],c=V0.ix[t+2],bz=V0.nr[a*3+2]+V0.nr[b*3+2]+V0.nr[c*3+2]<0?1:0;X.push(vv(a,bz),vv(b,bz),vv(c,bz))}
  // shorts: a seat, then two loose legs that flare and hang to the knee
  const sv=y=>.37*clamp((y-1.98)/(3.78-1.98),0,1),fold=(X1,Z,t,k)=>{const f=1+k*(Math.sin(t*5+1)*.022+Math.sin(t*9+2)*.014);return[X1*f,Z*f]};
  L0.tube([[3.76,.55,.395],[3.74,.585,.425],[3.66,.592,.43],[3.6,.61,.45],[3.4,.645,.47],[3.2,.56,.42],[3.06,.36,.3]].map(([y,a,b])=>({y,a:a*bk*(1+w*.03),b:b*bk*(1+w*.05),z:-.01,pw:.88,col:wh,v:sv(y),w:y>3.5?[[B_.pel,1]]:[[B_.pel,.76],[B_.thL,.12],[B_.thR,.12]]})),26);
  for(const s of[1,-1]){const th=s>0?B_.thL:B_.thR;L0.tube([[3.44,.26,.4,.35,0],[3.2,.335,.445,.55,0],[2.9,.37,.47,.85,.4],[2.55,.392,.475,1,.8],[2.25,.41,.48,1,1.1],[2.03,.425,.488,1,1.3],[1.995,.425,.488,1,1.3],[2.02,.385,.45,1,1.2]].map(([y,a,b,k,f])=>({x:(.335+.02*(3.44-y))*s,y,a:a*bk,b:b*bk,z:.0,col:wh,v:sv(y),fn:(X1,Z,t)=>fold(X1,Z,s>0?t:t+2,f),w:mix2(B_.pel,th,k)})),18)}
  const S0=L0.build(),n1=P.length/3,p2=S0.attributes.position.array,cat=(a,b)=>{const r=new Float32Array(a.length+b.length);r.set(a);r.set(b,a.length);return r},g=new T3.BufferGeometry(),F=(a,n)=>new T3.BufferAttribute(a,n);
  g.setAttribute('position',F(cat(P,p2),3));g.setAttribute('normal',F(cat(N0,S0.attributes.normal.array),3));g.setAttribute('uv',F(cat(U,S0.attributes.uv.array),2));g.setAttribute('skinWeight',F(cat(W4,S0.attributes.skinWeight.array),4));const si=new Uint16Array(I4.length+S0.attributes.skinIndex.array.length);si.set(I4);si.set(S0.attributes.skinIndex.array,I4.length);g.setAttribute('skinIndex',new T3.BufferAttribute(si,4));g.setIndex([...X,...Array.from(S0.index.array,i=>i+n1)]);S0.dispose();return loosen(g)}
/* shorts that hang long and wide, their hems on two extra bones (17, 18) that lag behind the leg; a vest that bags a little at the waist */
function loosen(g){const P=g.attributes.position,I=g.attributes.skinIndex,Wt=g.attributes.skinWeight,U=g.attributes.uv;for(let i=0;i<P.count;i++){const y=P.getY(i),x=P.getX(i),z=P.getZ(i),L_=I.getX(i)===B_.thL||I.getY(i)===B_.thL,R_=I.getX(i)===B_.thR||I.getY(i)===B_.thR,seat=I.getY(i)===B_.thL&&I.getZ(i)===B_.thR||!L_&&!R_;
    if(U.getY(i)<.3701){if(seat)continue;const s=L_?1:-1,cx=.36*s,k=clamp((3.44-y)/1.44,0,1),a=Math.atan2(z,x-cx),inn=(x-cx)*s<0?1-.16*k:1,w=(1+.06*k)*(1+k*(.05*Math.sin(a*6+s)+.03*Math.sin(a*11+s*2)))*inn;
      P.setXYZ(i,cx+(x-cx)*w+.015*s*k,y-.16*k,z*w*(1+.03*k));if(k>.15){const h=k*.85,pw=Math.max(0,.5-k)*.7;I.setXYZW(i,s>0?B_.thL:B_.thR,s>0?17:18,B_.pel,0);Wt.setXYZW(i,(1-h)*(1-pw),h*(1-pw),pw,0)}}
    else{const k=sst(y,3.55,3.8)*(1-sst(y,4.1,4.75)),r=hyp(x,z)||1,a=Math.atan2(z,x),e=k*(.055+.022*Math.sin(a*7)+.014*Math.sin(a*13+y*5));P.setXYZ(i,x+x/r*e,y-.02*k,z+z/r*e)}}
  g.computeVertexNormals();return g}
const pgon2=(g,P,f)=>{g.beginPath();P.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fillStyle=f;g.fill()};
function kitCanvas(p){return mkCanvas(512,512,(g,w,h)=>{const k=p.kit,t=p.trim||'#fff',dk=shade(k,-.3),VH=h*.62,X=(b,x)=>w*((b?.75:.25)+(b?-1:1)*x/KX*.25),Y=y=>VH*(KY1-y)/(KY1-KY0),sX=w*.25/KX;
  g.fillStyle=k;g.fillRect(0,0,w,h);
  if(p.suit){const c=p.suit;g.fillStyle=c;g.fillRect(0,0,w,h);const cx=X(0,0);pgon2(g,[[cx-sX*.3,-20],[cx+sX*.3,-20],[cx+sX*.05,Y(4.55)],[cx-sX*.05,Y(4.55)]],'#f3f1ec');pgon2(g,[[cx-sX*.06,Y(5.12)],[cx+sX*.06,Y(5.12)],[cx+sX*.09,Y(4.66)],[cx,Y(4.5)],[cx-sX*.09,Y(4.66)]],p.tie||'#a3121f');for(const q of[-1,1]){pgon2(g,[[cx+q*sX*.3,-20],[cx+q*sX*.5,Y(5.05)],[cx+q*sX*.34,Y(5)],[cx+q*sX*.4,Y(4.92)],[cx,Y(4.42)]],shade(c,.12));g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=2;g.stroke()}return}
  if(p.ref){for(let x=0;x<w;x+=26){g.fillStyle='#e9e9e9';g.fillRect(x,0,13,VH)}g.fillStyle='#101116';g.fillRect(0,VH,w,h);g.globalCompositeOperation='destination-out';for(const b of[0,1]){const cx=X(b,0);g.beginPath();g.ellipse(cx,Y(5.5),sX*.2,sX*.16,0,0,7);g.fill()}return}
  for(const b of[0,1]){g.save();g.beginPath();g.rect(b*w/2,0,w/2,VH);g.clip();const cx=X(b,0);
    // folds in the cloth
    for(let i=0;i<13;i++){const r=q=>hsh(p.num+3+b*31,i*7+q),x=cx+(r(1)-.5)*w*.42,y=Y(4.7-r(2)*1.1),l=26+r(3)*46,a=(r(4)-.5)*1.2,L1=6+r(5)*7;g.save();g.translate(x,y);g.rotate(a);const q=g.createLinearGradient(-L1,0,L1,0);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(.42,'rgba(0,0,0,.2)');q.addColorStop(.6,'rgba(255,255,255,.13)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.beginPath();g.ellipse(0,0,L1,l,0,0,7);g.fill();g.restore()}
    const num=(y,s,txt)=>{g.save();g.translate(cx,Y(y));g.scale(1,1.06);g.font=`900 ${s}px "Barlow Condensed",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=s*.12;g.strokeStyle=dk;g.strokeText(txt,0,0);g.fillStyle=t;g.fillText(txt,0,0);g.restore()};
    if(b){num(4.42,100,String(p.num));if(p.nm)num(4.94,25,p.nm.toUpperCase().slice(0,11))}else{num(4.32,80,String(p.num));num(4.77,30,p.code||'')}
    // the neck and arm holes are cut right through, with a band of trim round them
    const holes=()=>{g.beginPath();const d=b?5.33:5.06;g.moveTo(cx-sX*.3,-20);g.lineTo(cx-sX*.3,Y(5.5));if(b)g.quadraticCurveTo(cx-sX*.2,Y(d),cx,Y(d));else g.quadraticCurveTo(cx-sX*.24,Y(d+.03),cx,Y(d));if(b)g.quadraticCurveTo(cx+sX*.2,Y(d),cx+sX*.3,Y(5.5));else g.quadraticCurveTo(cx+sX*.24,Y(d+.03),cx+sX*.3,Y(5.5));g.lineTo(cx+sX*.3,-20);
      for(const s of[1,-1]){g.moveTo(cx+s*sX*.575,-20);g.lineTo(cx+s*sX*.575,Y(5.42));g.bezierCurveTo(cx+s*sX*.5,Y(5.1),cx+s*sX*.55,Y(4.82),cx+s*sX*.86,Y(4.7));g.lineTo(cx+s*sX*1.2,Y(4.7));g.lineTo(cx+s*sX*1.2,-20)}};
    g.strokeStyle=t;g.lineWidth=11;holes();g.stroke();g.strokeStyle=dk;g.lineWidth=5;holes();g.stroke();g.globalCompositeOperation='destination-out';holes();g.fill();g.restore()}
  // shorts: folds, side stripe, waistband and hem
  g.save();g.beginPath();g.rect(0,VH,w,h-VH);g.clip();const y0=h*(1-.37);
  for(const u of[0,.5,1]){g.fillStyle=dk;g.fillRect(u*w-26,y0,52,h);g.fillStyle=t;g.fillRect(u*w-29,y0,4,h);g.fillRect(u*w+25,y0,4,h)}
  for(let i=0;i<24;i++){const x=(i*47+p.num*13)%512,L1=8+i%4*3,q=g.createLinearGradient(x-L1,0,x+L1,0);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(.45,'rgba(0,0,0,.2)');q.addColorStop(.62,'rgba(255,255,255,.12)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(x-L1,y0+24+i%5*12,L1*2,h)}
  g.fillStyle=dk;g.fillRect(0,y0,w,11);g.fillStyle=t;g.fillRect(0,y0+11,w,2.5);g.fillStyle=t;g.fillRect(0,h-12,w,6);g.restore()})}

const hsh=(n,k)=>{const x=Math.sin(n*12.9898+k*78.233)*43758.5453;return x-Math.floor(x)},st5=o=>(o.style|0)===5;
/* ---------- who looks like what: heights and weights from data/heights.txt, known faces from data/faces.txt (both by name) ---------- */
const HT0={PG:74.5,SG:77,SF:79,PF:81,C:83.5},nHash=n=>{let h=7;for(const c of n)h=(h*31+c.charCodeAt(0))>>>0;return h%99991},lastName=n=>{const w=n.split(' ');return/^(jr\.?|sr\.?|ii|iii|iv)$/i.test(w[w.length-1])&&w.length>2?w.slice(-2).join(' '):w[w.length-1]};
const lbFor=(ht,k)=>Math.round(ht*ht/6084*206+(k-.5)*26),ftin=i=>`${Math.floor(i/12)}'${Math.round(i%12)}"`;
function physOf(n,pos){const q=NAMES.phys&&NAMES.phys[n];if(q){const[a,b]=q.split('|');return{ht:+a,lb:+b||lbFor(+a,.5)}}const h=nHash(n),ht=Math.round((HT0[pos]||79)+(hsh(h,31)+hsh(h,32)-1)*3);return{ht,lb:lbFor(ht,hsh(h,33))}}
const FCACHE={},ST_='zshabocrdDwmt',BD_='-ugmfB';
function faceOf(n){if(FCACHE[n])return FCACHE[n];const h=nHash(n),r=k=>hsh(h,k),c=NAMES.faces&&NAMES.faces[n],F={sd:h%97,fs:{j:.88+r(41)*.28,l:.95+r(42)*.11,n:.85+r(43)*.55,b:.8+r(44)*.7,e:.85+r(45)*.3}};
  if(c){F.skin=SKINS[+c[0]];F.hair=HAIRS[+c[1]];F.style=Math.max(0,ST_.indexOf(c[2]));F.beard=Math.max(0,BD_.indexOf(c[3]));F.band=c.includes('H')?'#f4f4f4':c.includes('K')?'#16181f':'';F.sleeve=c.includes('S')}
  else{const s=[2,3,4,5,1,3,4,3,0,5][h%10],lt=s<2;F.skin=SKINS[s];F.hair=HAIRS[lt?[1,2,3,2,5,1][Math.floor(r(46)*6)]:[0,0,4,1,0][Math.floor(r(46)*5)]];F.style=lt?[1,10,1,10,11,12,1,0][Math.floor(r(47)*8)]:[0,1,2,8,7,6,1,3,0,8,9,5][Math.floor(r(47)*12)];F.beard=[0,0,0,1,1,2,2,4,3,0][Math.floor(r(48)*10)];F.band=r(49)<.1?'#f4f4f4':'';F.sleeve=r(50)<.1}
  return FCACHE[n]=F}
/* the look that goes with a player: his own face, height and build, then shoes and accessories that stay the same all season */
function lookOf(p){const n=p.nm&&!p.isMe?nHash(p.nm)%997:(p.num||0)+(p.team==='them'?100:0)+(p.rid||0)*7,me=p.isMe,f=me?null:p.face,ht=p.ht||Math.round(HT0[p.pos]||79),lb=p.lb||lbFor(ht,.5);
  return{suit:p.suit||'',skin:p.skin,hair:p.hair,sd:f?f.sd:n%97,fs:f?f.fs:null,style:me?(p.look?p.look.style??1:1):f?f.style:[0,1,1,2,3,8,5,0][Math.floor(hsh(n,2)*8)],band:p.band||(f?f.band:''),shoe:p.shoe&&me?p.shoe:['#16181f','#f2f2f4',p.kit,'#c21f30','#2a5fd0'][Math.floor(hsh(n,4)*5)],accent:p.kit,sock:hsh(n,5)<.7?'#f2f2f4':'#1a1c24',sockH:hsh(n,6)<.4?1.3:.92,
    beard:me?((p.look||{}).beard|0):f?f.beard:0,sleeveL:f&&f.sleeve?p.trim==='#111'?'#15161c':p.trim:'',sleeveR:!f&&hsh(n,9)<.1?'#15161c':'',wrist:hsh(n,10)<.4?p.trim:'',wrist2:hsh(n,11)<.4,knee:hsh(n,12)<.15?'#15161c':'',
    ink:me?0:f?(hsh(n,14)<.42?[1,2,3][Math.floor(hsh(n,15)*3)]:0):hsh(n,14)<.25?1:0,tights:p.ref?3:hsh(n,16)<.16?1+Math.floor(hsh(n,17)*3):0,bulk:clamp(Math.sqrt(lb*1.14/(ht*ht/6084*206)),.9,1.28),size:ht/78.6}}

/* light from the hall catching the edge of a body; left out of the floor's reflection */
const EDG={value:1};
function edge(mat,k){mat.onBeforeCompile=s=>{s.uniforms.uEdg=EDG;s.fragmentShader='uniform float uEdg;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`{float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.6),up=clamp((viewMatrix*vec4(0.,1.,0.,0.)).y*normal.y*.7+.45,0.,1.);outgoingLight+=uEdg*vec3(.8,.9,1.)*fr*up*${k.toFixed(2)}*(.35+diffuseColor.rgb);}
 #include <opaque_fragment>`)};mat.customProgramCacheKey=()=>'edge'+k;return mat}
/* ---------- a figure on court ---------- */
const POOL=[];const V=(x,y,z)=>new T3.Vector3(x,y,z);
class Fig{constructor(){this.root=new T3.Group();this.bones=REST.map(()=>{const b=new T3.Bone();this.root.add(b);return b});
    const inv=REST.map(r=>new T3.Matrix4().makeTranslation(-r[0],-r[1],-r[2]));this.skel=new T3.Skeleton(this.bones,inv);this.skB=new T3.Skeleton(this.bones,bodyData().inv);
    this.hem=[0,1].map(()=>{const b=new T3.Bone();this.root.add(b);return b});this.lp=[null,null];this.skK=new T3.Skeleton([...this.bones,...this.hem],[...inv,...[.36,-.36].map(x=>new T3.Matrix4().makeTranslation(-x,-2.4,0))]);
    this.sc=document.createElement('canvas');this.sc.width=this.sc.height=SKZ;this.ms=edge(std('#ffffff',.46,0,{map:srgbTex(this.sc,4),envMapIntensity:.8,alphaTest:.5}),1.25);
    this.mb=edge(std('#ffffff',.72,0,{vertexColors:true,envMapIntensity:.45}),.7);this.mk=edge(std('#ffffff',.84,0,{side:T3.DoubleSide,envMapIntensity:.3,alphaTest:.5}),.7);AR.mir.add(this.root)}
  /* no skin where the shorts always are, so it cannot show through them */paint(){paintSkin(this.sc,this.look);this.sc.getContext('2d').clearRect(.689*SKZ,.5*SKZ,.311*SKZ,.094*SKZ);this.ms.map.needsUpdate=true}
  dress(p){const L0=lookOf(p),key=figKey(p);if(key===this.key)return;this.key=key;this.look=L0;[this.skin,this.bits,this.kit].forEach(m=>{if(m){this.root.remove(m);m.geometry.dispose()}});if(this.mk.map)this.mk.map.dispose();
    const mk=(g,m,sk)=>{const s=new T3.SkinnedMesh(g,m);s.frustumCulled=false;s.castShadow=true;s.receiveShadow=true;s.onBeforeRender=rr=>{EDG.value=rr.getRenderTarget()?0:1};this.root.add(s);s.updateMatrixWorld(true);s.bind(sk,new T3.Matrix4());return s};
    this.mk.map=srgbTex(kitCanvas(p),4);this.mk.needsUpdate=true;this.root.position.set(0,0,0);this.root.rotation.set(0,0,0);this.root.scale.setScalar(1);this.root.updateMatrixWorld(true);const G0=skinGeo(L0);this.paint();this.skin=mk(G0,this.ms,this.skB);this.bits=mk(bitsGeo(L0,G0),this.mb,this.skel);this.kit=mk(kitGeo(L0,G0),this.mk,this.skK);this.size=L0.size}
  show(v){this.root.visible=v;this.lp[0]=this.lp[1]=null}
  /* where the hems are: a little behind the thigh, and falling away under a raised one */
  cloth(){const t=S?S.t:0,dt=clamp(t-(this.ct??t),0,.05);this.ct=t;const y=this.root.rotation.y,c=Math.cos(y),s=Math.sin(y),R=this.root.position;for(const q of[0,1]){const b=this.bones[q?B_.thR:B_.thL],h=this.hem[q];_c1.set(0,1,0).applyQuaternion(b.quaternion);_c2.copy(_c1).multiplyScalar(-1.05).add(b.position);
    const wx=_c2.x*c+_c2.z*s+R.x,wy=_c2.y+R.y,wz=-_c2.x*s+_c2.z*c+R.z;let l=this.lp[q];if(!l||hyp(l[0]-wx,l[1]-wy,l[2]-wz)>3)l=this.lp[q]=[wx,wy,wz];const k=1-Math.exp(-dt*12);l[0]+=(wx-l[0])*k;l[1]+=(wy-l[1])*k;l[2]+=(wz-l[2])*k;
    const dx=(l[0]-wx)*.22,dz=(l[2]-wz)*.22;_c3.set(dx*c-dz*s,(l[1]-wy)*.22-.05-.16*(1-Math.abs(_c1.y)),dx*s+dz*c);_c3.addScaledVector(_c1,-_c3.dot(_c1)*.6);if(_c3.length()>.15)_c3.setLength(.15);h.position.copy(_c2).add(_c3);h.quaternion.copy(b.quaternion)}}}
const _c1=T3&&V(),_c2=T3&&V(),_c3=T3&&V();
/* a figure already dressed as this player is used again, so nobody is painted twice */
const figKey=p=>JSON.stringify(lookOf(p))+p.kit+p.trim+p.num+(p.nm||'')+(p.code||'');
function figOf(p){if(p.fig&&p.fig.owner===p)return p.fig;const k0=figKey(p);let f=POOL.find(q=>!q.owner&&q.key===k0)||POOL.find(q=>!q.owner&&!q.key);if(!f&&POOL.length>=17)f=POOL.find(q=>!q.owner);if(!f){f=new Fig();POOL.push(f)}f.owner=p;p.fig=f;f.A=null;f.dress(p);f.show(true);return f}
function freeFigs(){POOL.forEach(f=>{if(f.owner)f.owner.fig=null;f.owner=null;f.show(false)});if(AR)AR.blobs.forEach(b=>b.scale.setScalar(.001))}
