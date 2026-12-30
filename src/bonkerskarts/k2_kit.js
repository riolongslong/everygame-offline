/* =================== MODELLING KIT ===================
   Everything is made in code: shapes are gathered into one mesh with painted corners (B; the same idea as Rail Rush's kit, without its bending world). Each corner says how much it shines by itself (glow). Forward is -Z. */
const T3=window.THREE,V3=T3.Vector3,HEX=new T3.Color(),HX={};
const col=h=>HX[h]||(HX[h]=(HEX.set(h),[HEX.r,HEX.g,HEX.b]));
const RIM={value:new T3.Color('#ffffff')};
const glowy=(m,rim)=>{m.onBeforeCompile=s=>{s.uniforms.uRim=RIM;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float glow;varying float vGlow;varying vec3 vN2;varying vec3 vP2;').replace('#include <project_vertex>','#include <project_vertex>\nvGlow=glow;vP2=mvPosition.xyz;vN2=normalize(transformedNormal);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uRim;varying float vGlow;varying vec3 vN2;varying vec3 vP2;').replace('#include <opaque_fragment>','outgoingLight=mix(outgoingLight,diffuseColor.rgb*1.3,vGlow);'+(rim?'float rm=pow(1.-max(0.,dot(normalize(vN2),normalize(-vP2))),2.6);outgoingLight+=uRim*rm*'+rim.toFixed(2)+'*(1.-vGlow);':'')+'\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>'k'+(rim||0);return m};
const MAT={w:glowy(new T3.MeshLambertMaterial({vertexColors:true})),p:glowy(new T3.MeshLambertMaterial({vertexColors:true}),.4),two:glowy(new T3.MeshLambertMaterial({vertexColors:true,side:T3.DoubleSide}))};
/* a box with rounded edges */
const RBX={};function rbox(w,h,d,r,s=2){const n=2*s+1,k=[w,h,d,r,s].join();if(RBX[k])return RBX[k];const g=new T3.BoxGeometry(2,2,2,n,n,n),P=g.attributes.position,N=g.attributes.normal,H=[w/2-r,h/2-r,d/2-r],v=[0,0,0],c=[0,0,0];
  for(let i=0;i<P.count;i++){v[0]=P.getX(i);v[1]=P.getY(i);v[2]=P.getZ(i);for(let a=0;a<3;a++){const q=Math.round((v[a]+1)/2*n);c[a]=(q<=s?-1:1)*H[a];v[a]=q<=s?-(1-q/s):(q-s-1)/s}const l=Math.hypot(...v)||1;P.setXYZ(i,c[0]+v[0]/l*r,c[1]+v[1]/l*r,c[2]+v[2]/l*r);N.setXYZ(i,v[0]/l,v[1]/l,v[2]/l)}return RBX[k]=g}
/* scenery uses rounder things made of far fewer pieces: a phone has to draw it all */let LOWP=false;const GEO={sb:new T3.SphereGeometry(1,9,6),st:new T3.CylinderGeometry(1,1,1,8),box:new T3.BoxGeometry(1,1,1),ball:new T3.SphereGeometry(1,16,12),lowball:new T3.IcosahedronGeometry(1,1),peb:new T3.IcosahedronGeometry(1,0),cyl:new T3.CylinderGeometry(1,1,1,16),hex:new T3.CylinderGeometry(1,1,1,7),cone:new T3.ConeGeometry(1,1,16),cone6:new T3.ConeGeometry(1,1,7),half:new T3.SphereGeometry(1,16,8,0,Math.PI*2,0,Math.PI/2),pyr:new T3.ConeGeometry(Math.SQRT1_2,1,4,1,false,Math.PI/4),plane:new T3.PlaneGeometry(1,1),
  prism:(()=>{const s=new T3.Shape();s.moveTo(-.5,0);s.lineTo(.5,0);s.lineTo(0,1);const g=new T3.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});g.translate(0,0,-.5);return g})()};
const TOR={};const torus=(r,t,arc=Math.PI*2,s=22)=>TOR[[r,t,arc,s]]||(TOR[[r,t,arc,s]]=new T3.TorusGeometry(r,t,8,s,arc));
const _m=new T3.Matrix4(),_q=new T3.Quaternion(),_e=new T3.Euler(),_v=new V3(),_n=new V3(),_nm=new T3.Matrix3();
class B{constructor(){this.p=[];this.n=[];this.c=[];this.g=[];this.i=[];this.off=[0,0,0]}
  /* o: rx ry rz turns; to: the colour at the top (from c at the bottom); glow 0-1; ao: how dark it gets at its foot */
  add(geo,x,y,z,sx,sy,sz,c,o={}){_e.set(o.rx||0,o.ry||0,o.rz||0,o.ord||'XYZ');_m.compose(_v.set(x+this.off[0],y+this.off[1],z+this.off[2]),_q.setFromEuler(_e),_n.set(sx,sy,sz));if(o.in)_m.premultiply(o.in);_nm.getNormalMatrix(_m);
    const P=geo.attributes.position,N=geo.attributes.normal,b=this.p.length/3,A=col(c),Z=o.to?col(o.to):A,gl=o.glow||0,ys=[];let lo=1e9,hi=-1e9;const flip=sx*sy*sz<0;
    for(let i=0;i<P.count;i++){_v.fromBufferAttribute(P,i).applyMatrix4(_m);this.p.push(_v.x,_v.y,_v.z);ys.push(_v.y);lo=Math.min(lo,_v.y);hi=Math.max(hi,_v.y);_n.fromBufferAttribute(N,i).applyMatrix3(_nm).normalize();this.n.push(_n.x,_n.y,_n.z);this.g.push(gl)}
    for(const y of ys){const t=hi>lo?(y-lo)/(hi-lo):0,k=o.ao?1-o.ao*Math.max(0,1-(y-lo)/2.2)**2:1;this.c.push((A[0]+(Z[0]-A[0])*t)*k,(A[1]+(Z[1]-A[1])*t)*k,(A[2]+(Z[2]-A[2])*t)*k)}
    const I=geo.index;if(I)for(let i=0;i<I.count;i+=3)flip?this.i.push(b+I.getX(i),b+I.getX(i+2),b+I.getX(i+1)):this.i.push(b+I.getX(i),b+I.getX(i+1),b+I.getX(i+2));else for(let i=0;i<P.count;i+=3)flip?this.i.push(b+i,b+i+2,b+i+1):this.i.push(b+i,b+i+1,b+i+2);return this}
  box(w,h,d,x,y,z,c,o){return this.add(GEO.box,x,y+h/2,z,w,h,d,c,o)}/* y is its foot */
  rb(w,h,d,r,x,y,z,c,o){return this.add(rbox(w,h,d,r,LOWP?1:(o||{}).s||2),x,y+h/2,z,1,1,1,c,o)}
  ball(r,x,y,z,c,o={}){return this.add(o.low===2?GEO.peb:o.low?GEO.lowball:LOWP?GEO.sb:GEO.ball,x,y,z,r*(o.sx||1),r*(o.sy||1),r*(o.sz||1),c,o)}
  cyl(r,h,x,y,z,c,o={}){return this.add(o.low?GEO.hex:LOWP?GEO.st:GEO.cyl,x,y+h/2,z,r,h,r,c,o)}
  cone(r,h,x,y,z,c,o={}){return this.add(o.low?GEO.cone6:GEO.cone,x,y+h/2,z,r,h,r,c,o)}
  tor(r,t,x,y,z,c,o={}){return this.add(torus(r,t,o.arc),x,y,z,1,1,1,c,o)}
  roof(w,h,d,x,y,z,c,o){return this.add(GEO.prism,x,y,z,w,h,d,c,o)}
  beam(a,b,r,c,o={}){const A=new V3(...a),D=new V3(...b).sub(A),l=D.length(),q=new T3.Quaternion().setFromUnitVectors(new V3(0,1,0),D.clone().normalize()),e=new T3.Euler().setFromQuaternion(q);return this.add(o.sq?GEO.box:GEO.hex,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r*(o.sq?2:1),l,r*(o.sq?2:1),c,Object.assign({},o,{rx:e.x,ry:e.y,rz:e.z}))}
  /* thin pictures on a surface: a flat shape a hair in front of a wall */
  geo(){const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T3.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T3.Float32BufferAttribute(this.c,3));g.setAttribute('glow',new T3.Float32BufferAttribute(this.g,1));g.setIndex(this.i);g.computeBoundingSphere();return g}
  mesh(m,sh){const q=new T3.Mesh(this.geo(),m||MAT.w);if(sh!==0){q.castShadow=true}return q}}
const lite=(h,k)=>{const n=parseInt(h.slice(1),16),f=v=>Math.round(Math.max(0,Math.min(255,k<1?v*k:v+(255-v)*(k-1))));return'#'+((1<<24)+(f(n>>16)<<16)+(f(n>>8&255)<<8)+f(n&255)).toString(16).slice(1)};
