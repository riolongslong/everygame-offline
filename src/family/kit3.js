/* The table in 3D, shared by the family board games: the modelling kit (painted shapes gathered into one mesh; a colour ending in ! shines by itself), the stage, the camera, and things that move.
   Drawn only when something changes (B3.need). x across, z down the board, y up. */
const T3=window.THREE,B3={ok:0,need:1,anim:[],live:null};
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c},dc=t=>{const n=parseInt(t.slice(1),16);return[(n>>16)/255,(n>>8&255)/255,(n&255)/255]},shd=(h,k)=>'#'+dc(h).map(v=>Math.round(255*Math.max(0,Math.min(1,k<0?v*(1+k):v+(1-v)*k))).toString(16).padStart(2,'0')).join('');
/* the modelling kit: painted shapes gathered into one mesh */
class Kit{constructor(){this.p=[];this.n=[];this.c=[];this.i=[]}
 add(g,m,col){if(col[7]==='!'){(this.shine=this.shine||new Kit()).add(g,m,col.slice(0,7));return this}const P=g.attributes.position,N=g.attributes.normal,v=new T3.Vector3(),s=this.p.length/3,nm=new T3.Matrix3().getNormalMatrix(m),c=dc(col);for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m);this.p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();this.n.push(v.x,v.y,v.z);this.c.push(...c)}const ix=g.index?g.index.array:[...Array(P.count).keys()];for(const k of ix)this.i.push(s+k);return this}
 m(x,y,z,rx,ry,rz,sx=1,sy=1,sz=1){return new T3.Matrix4().compose(new T3.Vector3(x,y,z),new T3.Quaternion().setFromEuler(new T3.Euler(rx||0,ry||0,rz||0,'YXZ')),new T3.Vector3(sx,sy,sz))}
 /* a box standing on y. o: {ry, rx, rz} */bx(x,y,z,w,h,d,col,o={}){return this.add(Kit.box,this.m(x,y+(o.mid?0:h/2),z,o.rx,o.ry,o.rz,w,h,d),col)}
 cy(x,y,z,r,h,col,r2=r,o={}){const g=new T3.CylinderGeometry(r2,r,h,o.n||14);return this.add(g,this.m(x,y+(o.mid?0:h/2),z,o.rx,o.ry,o.rz),col)}
 sp(x,y,z,r,col,sy=1,sx=1,sz=1){return this.add(Kit.ball,this.m(x,y,z,0,0,0,r*sx,r*sy,r*sz),col)}
 to(x,y,z,r,t,col,o={}){return this.add(new T3.TorusGeometry(r,t,8,o.n||20,o.arc||6.2832),this.m(x,y,z,o.rx,o.ry,o.rz),col)}
 mesh(mat){const g=new T3.BufferGeometry(),F=a=>new T3.Float32BufferAttribute(a,3);g.setAttribute('position',F(this.p));g.setAttribute('normal',F(this.n));g.setAttribute('color',F(this.c));g.setIndex(this.i);const o=new T3.Mesh(g,mat||B3.mat);o.castShadow=o.receiveShadow=true;return o}}
if(T3){Kit.box=new T3.BoxGeometry(1,1,1);Kit.ball=new T3.SphereGeometry(1,16,12)}

const fr=s=>()=>{s=Math.imul(s^s>>>15,2246822519)+0x9E3779B9|0;return((s^s>>>13)>>>0)/4294967296};
const tex3=c=>{const t=new T3.CanvasTexture(c);t.colorSpace=T3.NoColorSpace;t.anisotropy=8;return t};
/* a painted picture lying flat */
function slab(x,z,w,d,c,y=0,o={}){const g=new T3.PlaneGeometry(w,d);g.rotateX(-Math.PI/2);const m=new T3.Mesh(g,new T3.MeshLambertMaterial(Object.assign({map:tex3(c)},o)));m.position.set(x+w/2,y,z+d/2);m.receiveShadow=true;B3.sc.add(m);return m}
/* o: w,d the board; tilt; bg [r,g,b]; sun [x,y,z]; sky, ground, sunc colours; head: room above for things that stand up */
function stage3(canvas,o){B3.o=Object.assign({tilt:.98,fov:26,head:1.2,edge:1.1,sun:[-6,24,-6],sky:0xdfe6ff,ground:0x5a4038,sunc:0xfff0d8,hemi:1.95,sunp:2.1},o);o=B3.o;const R=B3.r=new T3.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:true});R.outputColorSpace=T3.LinearSRGBColorSpace;R.shadowMap.enabled=true;R.shadowMap.type=T3.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;const S=B3.sc=new T3.Scene();S.background=new T3.Color(...o.bg);B3.cam=new T3.PerspectiveCamera(o.fov,1,1,300);B3.mat=new T3.MeshLambertMaterial({vertexColors:true});S.add(new T3.HemisphereLight(o.sky,o.ground,o.hemi));const L=new T3.DirectionalLight(o.sunc,o.sunp),m=Math.max(o.w,o.d)*.72;L.position.set(o.w/2+o.sun[0],o.sun[1],o.d/2+o.sun[2]);L.target.position.set(o.w/2,0,o.d/2);L.castShadow=true;L.shadow.mapSize.set(2048,2048);Object.assign(L.shadow.camera,{left:-m,right:m,top:m,bottom:-m,near:2,far:70});L.shadow.bias=-.0006;L.shadow.normalBias=.03;S.add(L,L.target);B3.v={x:o.w/2,z:o.d/2,k:1};B3.to={...B3.v};B3.ok=1}
/* put a Kit on the stage, shining bits and all */
function put3(k,p){const g=new T3.Group();if(k.p.length)g.add(k.mesh());if(k.shine){const m=k.shine.mesh(new T3.MeshBasicMaterial({vertexColors:true}));m.castShadow=false;g.add(m)}(p||B3.sc).add(g);B3.need=1;return g}
function fit3(w,h){B3.w=w;B3.h=h;B3.r.setPixelRatio(Math.min(2,window.devicePixelRatio||1));B3.r.setSize(w,h,false);B3.cam.aspect=w/h;B3.cam.updateProjectionMatrix();B3.need=1}
function look3(){const o=B3.o,v=B3.v,c=B3.cam,f=Math.tan(c.fov/2*Math.PI/180),dW=(o.w+o.edge)/2/(f*c.aspect),dH=((o.d+o.edge)*Math.sin(o.tilt)+o.head)/2/f,D=Math.max(dW+o.d/2*Math.cos(o.tilt),dH+o.d*.1)/v.k;c.position.set(v.x,D*Math.sin(o.tilt),v.z+D*Math.cos(o.tilt));c.lookAt(v.x,0,v.z);c.updateMatrixWorld()}
const scr=(x,y,z)=>{const v=new T3.Vector3(x,y,z).project(B3.cam);return[(v.x*.5+.5)*B3.w,(-v.y*.5+.5)*B3.h]},under=(px,py,h=0)=>{const v=new T3.Vector3(px/B3.w*2-1,-(py/B3.h*2-1),.5).unproject(B3.cam),o=B3.cam.position,d=v.sub(o),t=(h-o.y)/d.y;return[o.x+d.x*t,o.z+d.z*t]};
const wide3=()=>{B3.to.x=B3.o.w/2;B3.to.z=B3.o.d/2;B3.to.k=1},near3=(x,z,k)=>{B3.to.x=x;B3.to.z=z;B3.to.k=k};
const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;let t3=0,sk3=0;
function draw3(now){const dt=Math.min(.1,(now-t3)/1000);t3=now;if(!B3.ok)return;const v=B3.v,t=B3.to;let mv=0;for(const a of['x','z','k'])if(Math.abs(t[a]-v[a])>.002){v[a]+=(t[a]-v[a])*(1-Math.exp(-dt*4.5));mv=1}for(let i=B3.anim.length-1;i>=0;i--)if(B3.anim[i](dt))B3.anim.splice(i,1);else mv=1;const idle=!mv&&!B3.need&&B3.live&&!CALM&&!window.FAST;sk3++;if(window.FAST&&sk3%10){if(mv)B3.need=1;return}if(!mv&&!B3.need&&!(idle&&sk3%2))return;B3.live&&B3.live(now/1000);look3();if(mv||B3.need||B3.liveShadow)B3.r.shadowMap.needsUpdate=true;B3.need=0;B3.r.render(B3.sc,B3.cam);B3.after&&B3.after(mv)}
/* run f(0..1) over ms, and wait for it */
const tween=(ms,f)=>new Promise(ok=>{if(window.FAST){f(1);B3.need=1;return ok()}let u=0;B3.anim.push(dt=>{u=Math.min(1,u+dt*1000/ms);f(u);if(u>=1){ok();return true}return false})}),ease=u=>u*u*(3-2*u);
/* hop from where it is through places [x,z,(y)] */
async function hop3(g,P,ms,h,step){for(const q of P){const a=g.position.clone(),y=q[2]??a.y;await tween(ms,u=>g.position.set(a.x+(q[0]-a.x)*u,a.y+(y-a.y)*u+Math.sin(u*Math.PI)*h,a.z+(q[1]-a.z)*u));step&&step()}}
