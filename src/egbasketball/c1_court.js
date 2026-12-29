/* =================== THE COURT, IN 3D ===================
   Game units are feet. x runs -25..25 across, y from the baseline we attack (0) to the far one (94), z is height.
   The hoop sits at (0, 5.25) with the rim 10 ft up. three.js uses X = x, Y = z (up), Z = y.
   Everything is modelled in code: no downloaded art. */
const T3=window.THREE;
const HOOP={x:0,y:5.25,z:10},RIM=.75,BOARD_Y=4,ARC=23.75,CORNER_X=22,CORNER_Y=14,BALL_R=.39;
const SKINS=['#f1c9a5','#e0ac83','#c68a5e','#9a6440','#6e4429','#4b2e1c'],HAIRS=['#1a120c','#2e1d12','#5a3a1f','#c99a52','#0d0d0d','#7a3d1c'];
let cv=null,ctx=null,W=0,H=0,dpr=1;
/* one renderer and one arena for the whole game; its canvas moves into whichever screen needs it */
let R3=null,scene=null,cam=null,AR=null,glFail=false;
/* graphics: 'auto' starts high and steps down if frames run slow */
const GFX={q:2,slow:0,n:0,mode:localStorage.getItem('egbb.gfx')||'auto'};
const QUAL=[{dpr:1,shadow:0,refl:0},{dpr:1.35,shadow:1024,refl:0},{dpr:2,shadow:2048,refl:1}];
const srgbTex=(c,an)=>{const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=an||4;return t};
const mkCanvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
let seed=7;const sr=()=>(seed=(seed*16807)%2147483647)/2147483647;
function shade(hex,f){const n=parseInt(hex.slice(1),16),r=n>>16,g2=n>>8&255,b=n&255,m=v=>clamp(Math.round(f<0?v*(1+f):v+(255-v)*f),0,255);return'#'+[m(r),m(g2),m(b)].map(v=>v.toString(16).padStart(2,'0')).join('')}

function init3D(){if(R3||glFail)return!!R3;
  try{if(!T3)throw 0;R3=new T3.WebGLRenderer({antialias:true,alpha:!!window.__photo,preserveDrawingBuffer:!!window.__photo,powerPreference:'high-performance'})}catch(e){glFail=true;return false}
  R3.toneMapping=T3.ACESFilmicToneMapping;R3.toneMappingExposure=1.12;R3.shadowMap.enabled=true;R3.shadowMap.type=T3.PCFSoftShadowMap;R3.domElement.className='gl';
  R3.domElement.addEventListener('webglcontextlost',e=>e.preventDefault());
  if(/[?&]eblite/.test(location.search))GFX.mode='low';
  scene=new T3.Scene();scene.background=new T3.Color('#07070c');scene.fog=new T3.Fog('#0a0a12',95,190);
  cam=new T3.PerspectiveCamera(30,1,1,320);buildEnv();buildArena();setGfx();return true}
function setGfx(){GFX.q={low:0,high:2,auto:2}[GFX.mode];applyGfx()}
function applyGfx(){if(!R3)return;const q=QUAL[GFX.q],L0=AR.key;AR.reflOn=!!q.refl;AR.floorU.uRefl.value=q.refl?1:0;L0.castShadow=!!q.shadow;
  if(q.shadow&&L0.shadow.mapSize.x!==q.shadow){L0.shadow.mapSize.set(q.shadow,q.shadow);if(L0.shadow.map){L0.shadow.map.dispose();L0.shadow.map=null}}
  AR.blobs.forEach(b=>b.material.opacity=q.shadow?.28:.5);if(W)sizeGL(W,H)}
function sizeGL(w,h){dpr=Math.min(QUAL[GFX.q].dpr,devicePixelRatio||1);R3.setPixelRatio(dpr);R3.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
  const s=.5*dpr;AR.rt.setSize(Math.max(8,w*s|0),Math.max(8,h*s|0));AR.floorU.uRes.value.set(w*dpr,h*dpr)}
/* watch the frame time and step quality down once if this device struggles */
function gfxWatch(ms){if(GFX.mode!=='auto'||GFX.q===0||document.hidden)return;GFX.n++;if(ms>27)GFX.slow++;if(GFX.n>=90){if(GFX.slow>45){GFX.q--;applyGfx()}GFX.n=0;GFX.slow=0}}

/* soft light panels, baked into an environment map: gives skin, floor and glass something to reflect */
function buildEnv(){const s=new T3.Scene(),pm=new T3.PMREMGenerator(R3),box=(w,h,d,x,y,z,c,i)=>{const m=new T3.Mesh(new T3.BoxGeometry(w,h,d),new T3.MeshBasicMaterial({color:new T3.Color(c).multiplyScalar(i||1),side:T3.DoubleSide}));m.position.set(x,y,z);s.add(m)};
  box(60,30,60,0,10,0,'#15151f',1);box(60,.1,60,0,-4,0,'#6b4a2c',.7);for(const x of[-14,0,14])for(const z of[-16,0,16])box(7,.1,3,x,24,z,'#fff4e0',9);
  scene.environment=pm.fromScene(s,.03).texture;pm.dispose()}

/* ---------- textures ---------- */
const FX0=-34,FX1=34,FY0=-14,FY1=108;/* what the floor picture covers, in feet */
/* the club's badge as shapes, on a 48 grid */
function iconOn(g,ic,cx,cy,sz,rot,col){if(!ic)return;g.save();g.translate(cx,cy);g.rotate(rot);g.scale(sz/48,sz/48);g.translate(-24,-24);g.fillStyle=col;g.fill(new Path2D(ic),'evenodd');g.restore()}
function floorCanvas(kit,name,c2,ic){const S0=2048/(FY1-FY0),w=2048,h=Math.round((FX1-FX0)*S0);
  return mkCanvas(w,h,g=>{seed=11;const X=y=>(y-FY0)*S0,Y=x=>(x-FX0)*S0,dark=shade(kit,-.35);
    // maple boards, laid along the court
    g.fillStyle='#c98f55';g.fillRect(0,0,w,h);const bw=S0*.42;
    for(let y=0;y<h;y+=bw){let x=-sr()*120;while(x<w){const l=60+sr()*130,t=sr();g.fillStyle=`rgb(${200+t*24|0},${146+t*20|0},${90+t*18|0})`;g.fillRect(x,y,l,bw);g.fillStyle='rgba(80,40,10,.2)';g.fillRect(x+l-1,y,1,bw);x+=l}g.fillStyle='rgba(80,40,10,.13)';g.fillRect(0,y,w,1)}
    for(let i=0;i<2600;i++){g.fillStyle=`rgba(110,62,24,${.03+sr()*.06})`;g.fillRect(sr()*w,sr()*h,10+sr()*50,1)}
    // apron
    g.fillStyle=dark;g.fillRect(0,0,w,Y(-25));g.fillRect(0,Y(25),w,h);g.fillRect(0,0,X(0),h);g.fillRect(X(94),0,w,h);
    const lab=(t,cx,cy,rot,fs,col)=>{g.save();g.translate(cx,cy);g.rotate(rot);g.font=`italic 900 ${fs}px "Barlow Condensed",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(t,0,0);g.restore()};
    lab(name.toUpperCase(),X(-6),Y(0),-Math.PI/2,S0*3.6,'rgba(255,255,255,.92)');lab(name.toUpperCase(),X(100),Y(0),Math.PI/2,S0*3.6,'rgba(255,255,255,.92)');
    for(const y of[24,70])for(const x of[-28.8,28.8])lab('EVERYGAME',X(y),Y(x),Math.PI,S0*3,'rgba(255,255,255,.55)');
    const halfCourt=()=>{// drawn for the near end, then mirrored
      g.fillStyle=kit;g.globalAlpha=.9;g.fillRect(X(0),Y(-8),19*S0,16*S0);g.globalAlpha=1;
      g.strokeStyle='#fff';g.lineWidth=S0*.17;g.strokeRect(X(0),Y(-8),19*S0,16*S0);g.beginPath();g.moveTo(X(0),Y(-6));g.lineTo(X(19),Y(-6));g.moveTo(X(0),Y(6));g.lineTo(X(19),Y(6));g.stroke();
      g.beginPath();g.arc(X(19),Y(0),6*S0,-Math.PI/2,Math.PI/2);g.stroke();g.setLineDash([S0*.9,S0*.9]);g.beginPath();g.arc(X(19),Y(0),6*S0,Math.PI/2,Math.PI*1.5);g.stroke();g.setLineDash([]);
      g.beginPath();g.arc(X(5.25),Y(0),4*S0,-Math.PI/2,Math.PI/2);g.stroke();
      const a=Math.acos(CORNER_X/ARC),cy=HOOP.y+Math.sin(a)*ARC;g.beginPath();g.moveTo(X(0),Y(-22));g.lineTo(X(cy),Y(-22));g.arc(X(5.25),Y(0),ARC*S0,-(Math.PI/2-a),Math.PI/2-a);g.lineTo(X(0),Y(22));g.stroke();
      for(const y of[7,8,11,14])for(const s of[-1,1]){g.beginPath();g.moveTo(X(y),Y(s*8));g.lineTo(X(y),Y(s*8.7));g.stroke()}
      for(const s of[-1,1]){g.beginPath();g.moveTo(X(28),Y(s*25));g.lineTo(X(28),Y(s*22));g.stroke()}};
    halfCourt();g.save();g.translate(X(94)+X(0),0);g.scale(-1,1);halfCourt();g.restore();
    // half-way logo
    g.fillStyle=kit;g.beginPath();g.arc(X(47),Y(0),6*S0,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=S0*.17;g.stroke();g.strokeStyle=c2||'#fff';g.lineWidth=S0*.5;g.beginPath();g.arc(X(47),Y(0),5.4*S0,0,7);g.stroke();g.strokeStyle='#fff';g.lineWidth=S0*.17;g.beginPath();g.moveTo(X(47),Y(-25));g.lineTo(X(47),Y(25));g.stroke();
    
    iconOn(g,ic,X(47),Y(0),S0*8.4,Math.PI/2,c2||'#fff');g.strokeStyle='#fff';g.lineWidth=S0*.2;g.strokeRect(X(0),Y(-25),94*S0,50*S0)})}
/* sixteen little spectators: eight people, sitting and cheering */
function crowdCanvas(){return mkCanvas(2048,512,g=>{seed=5;g.scale(2,2);const SH=['#c8283a','#2b57b8','#d9aa1c','#2c8f5c','#d9dade','#6d3aa8','#d8702a','#363c4c'];
  for(let r=0;r<2;r++)for(let i=0;i<8;i++){const x=i*128+64,y=r*128,sk=SKINS[(i*5+2)%6],hr=HAIRS[(i*3)%6],sh=SH[i],lean=(i%3-1)*3;g.save();g.beginPath();g.rect(i*128,y,128,128);g.clip();
    const lg=(c,x0,x1)=>{const q=g.createLinearGradient(x0,0,x1,0);q.addColorStop(0,shade(c,-.32));q.addColorStop(.45,c);q.addColorStop(1,shade(c,-.18));return q};
    // knees, body, collar
    g.fillStyle='#232a3c';g.beginPath();g.ellipse(x-14,y+122,15,13,0,0,7);g.ellipse(x+14,y+122,15,13,0,0,7);g.fill();
    g.fillStyle=lg(sh,x-34,x+34);g.beginPath();g.moveTo(x-24,y+122);g.bezierCurveTo(x-31,y+100,x-37,y+72,x-15,y+65);g.quadraticCurveTo(x,y+60,x+15,y+65);g.bezierCurveTo(x+37,y+72,x+31,y+100,x+24,y+122);g.fill();
    g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=2;for(const k of[-12,3,14]){g.beginPath();g.moveTo(x+k,y+86);g.quadraticCurveTo(x+k+4,y+100,x+k-2,y+116);g.stroke()}
    // arms: up and shouting, or resting in the lap
    const arm=(s,a,b,c,d,e,f)=>{g.lineCap='round';g.lineJoin='round';g.strokeStyle=shade(sh,-.16);g.lineWidth=12;g.beginPath();g.moveTo(x+s*a,y+b);g.lineTo(x+s*c,y+d);g.stroke();g.strokeStyle=sk;g.lineWidth=8;g.beginPath();g.moveTo(x+s*c,y+d);g.lineTo(x+s*e,y+f);g.stroke();g.fillStyle=sk;g.beginPath();g.arc(x+s*e,y+f,5.5,0,7);g.fill()};
    for(const s of[-1,1])r?arm(s,25,78,37,54+(i%2)*6,33+i%4*3,20+(i*7)%13):arm(s,27,80,31,103,9,113);
    // neck, head, ears, hair, face
    g.fillStyle=shade(sk,-.25);g.fillRect(x-6+lean*.5,y+50,12,17);const hx=x+lean,hy=y+38;g.fillStyle=lg(sk,hx-15,hx+15);g.beginPath();g.moveTo(hx-14,hy-6);g.bezierCurveTo(hx-14,hy+14,hx-8,hy+20,hx,hy+20);g.bezierCurveTo(hx+8,hy+20,hx+14,hy+14,hx+14,hy-6);g.bezierCurveTo(hx+13,hy-22,hx-13,hy-22,hx-14,hy-6);g.fill();
    g.fillStyle=hr;g.beginPath();g.moveTo(hx-15.5,hy+2);g.bezierCurveTo(hx-19,hy-26,hx+19,hy-26,hx+15.5,hy+2);g.lineTo(hx+12,hy-6);g.quadraticCurveTo(hx,hy-13-(i%2)*3,hx-12,hy-6);g.fill();if(i%3===1){for(const s of[-1,1]){g.beginPath();g.ellipse(hx+s*14,hy+12,5,17,s*-.1,0,7);g.fill()}}
    if(i%4===2){g.fillStyle=sh;g.beginPath();g.moveTo(hx-15,hy-7);g.bezierCurveTo(hx-15,hy-25,hx+15,hy-25,hx+15,hy-7);g.fill();g.fillRect(hx-17,hy-9,34,4)}
    g.fillStyle='rgba(20,10,8,.85)';g.fillRect(hx-8,hy-1,4.5,2.6);g.fillRect(hx+3.5,hy-1,4.5,2.6);g.fillStyle='rgba(60,20,10,.35)';g.fillRect(hx-1.5,hy+2,3,5);if(r){g.fillStyle='#4a1512';g.beginPath();g.ellipse(hx,hy+12,5,4.4,0,0,7);g.fill();g.fillStyle='#eee';g.fillRect(hx-3.4,hy+8.4,6.8,1.8)}else{g.fillStyle='rgba(110,40,34,.7)';g.fillRect(hx-4.5,hy+11,9,1.8)}g.restore()}})}
function ballCanvas(){return mkCanvas(512,256,(g,w,h)=>{seed=3;g.fillStyle='#c8571a';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){g.fillStyle=sr()<.5?'rgba(90,30,0,.22)':'rgba(255,170,100,.16)';g.fillRect(sr()*w,sr()*h,1.6,1.6)}
  g.strokeStyle='#1c0e06';g.lineWidth=6;g.beginPath();g.moveTo(0,h/2);g.lineTo(w,h/2);for(const x of[0,w/2,w]){g.moveTo(x,0);g.lineTo(x,h)}g.stroke();
  for(const x of[w/4,w*3/4]){g.beginPath();g.ellipse(x,h/2,w*.115,h*.36,0,0,7);g.stroke()}})}

/* ---------- the arena ---------- */
const std=(c,r,m,o)=>new T3.MeshStandardMaterial(Object.assign({color:c,roughness:r??.7,metalness:m||0},o));
function buildArena(){AR={blobs:[],mir:new T3.Group(),kit:'',cheer:0,near:new T3.Group(),far:new T3.Group(),turn:new T3.Group(),stat:new T3.Group(),hoops:[]};scene.add(AR.mir,AR.turn);AR.turn.add(AR.near,AR.far);AR.mir.add(AR.stat);
  // lights: a warm key that casts the shadows, a cool fill, and sky/floor bounce
  const key=AR.key=new T3.DirectionalLight('#fff3e2',2.5);key.position.set(16,46,34);key.target.position.set(0,0,17);const sc=key.shadow.camera;sc.left=-34;sc.right=34;sc.top=34;sc.bottom=-30;sc.near=8;sc.far=100;key.shadow.bias=-.0006;key.shadow.normalBias=.03;key.shadow.radius=3;scene.add(key,key.target);
  const fill=AR.fill=new T3.DirectionalLight('#d5e0ff',1.0);fill.position.set(50,24,30);scene.add(fill);scene.add(new T3.HemisphereLight('#eef0ff','#b98a5c',1.25));
  // the floor, with a reflection of the players and hoops mixed in
  AR.rt=new T3.WebGLRenderTarget(64,64,{type:T3.HalfFloatType});AR.floorU={uR:{value:AR.rt.texture},uRes:{value:new T3.Vector2(1,1)},uRefl:{value:1}};
  const fm=AR.floorM=std('#ffffff',.5,0,{envMapIntensity:.3});fm.onBeforeCompile=s=>{Object.assign(s.uniforms,AR.floorU);
    s.fragmentShader='uniform sampler2D uR;uniform vec2 uRes;uniform float uRefl;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      if(uRefl>.5){vec2 q=gl_FragCoord.xy/uRes;vec3 c=vec3(0.);float w=0.;for(int i=0;i<7;i++){float f=float(i)-3.;float k=1.-abs(f)*.22;c+=texture2D(uR,q+vec2(f*.0011,f*.0042)).rgb*k;w+=k;}
        float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.5);outgoingLight+=min(c/w,vec3(1.4))*(.13+.5*fr);}
      #include <opaque_fragment>`)};
  const fg=new T3.PlaneGeometry(FY1-FY0,FX1-FX0);AR.floor=new T3.Mesh(fg,fm);AR.floor.rotation.set(-Math.PI/2,0,-Math.PI/2);AR.floor.position.set(0,0,(FY0+FY1)/2);AR.floor.receiveShadow=true;AR.turn.add(AR.floor);
  const con=new T3.Mesh(new T3.PlaneGeometry(260,300),std('#14141c',.95));con.rotation.x=-Math.PI/2;con.position.set(0,-.06,47);AR.turn.add(con);
  buildHoop(false);buildHoop(true);buildStands();buildRig();
  // ball
  AR.ball=new T3.Mesh(new T3.SphereGeometry(BALL_R,28,20),std('#ffffff',.72,0,{map:srgbTex(ballCanvas())}));AR.ball.castShadow=true;AR.mir.add(AR.ball);
  const bt=srgbTex(mkCanvas(64,64,g=>{const r=g.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(0,0,0,1)');r.addColorStop(.5,'rgba(0,0,0,.55)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64)}));
  for(let i=0;i<11;i++){const m=new T3.Mesh(new T3.PlaneGeometry(1,1),new T3.MeshBasicMaterial({map:bt,transparent:true,depthWrite:false,opacity:.3}));m.rotation.x=-Math.PI/2;m.position.y=.012+i*.0008;m.renderOrder=1;scene.add(m);AR.blobs.push(m)}
  AR.ring=new T3.Mesh(new T3.PlaneGeometry(4.2,4.2),new T3.MeshBasicMaterial({map:srgbTex(mkCanvas(256,256,g=>{g.translate(128,128);const a=(r,w,c)=>{g.lineWidth=w;g.strokeStyle=c;for(let i=0;i<4;i++){g.beginPath();g.arc(0,0,r,i*Math.PI/2+.22,(i+1)*Math.PI/2-.22);g.stroke()}};a(100,30,'rgba(10,12,18,.75)');a(100,19,'#fff');a(80,5,'#ff8a2a')})),transparent:true,opacity:.95,depthWrite:false,toneMapped:false}));AR.ring.rotation.x=-Math.PI/2;AR.ring.renderOrder=2;AR.ring.visible=false;scene.add(AR.ring)}
function buildHoop(farEnd){const g=new T3.Group();if(farEnd){g.position.z=94;g.rotation.y=Math.PI}AR.stat.add(g);
  const add=(geo,mat,x,y,z,sh)=>{const m=new T3.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=!!sh;g.add(m);return m},B=(w,h,d)=>new T3.BoxGeometry(w,h,d),dk=std('#1a1c26',.5,.4),pad=AR.padM||(AR.padM=std('#ff8a2a',.6));
  add(B(3.4,2.4,4),dk,0,1.2,-7.4,1);add(B(3.5,4.6,.8),pad,0,2.6,-5.2,1);const arm=(x)=>{const a=add(B(.42,.42,8.6),dk,x,8.4,-3.1,1);a.rotation.x=-.62;return a};arm(-.45);arm(.45);const st=add(B(1.2,8,.7),dk,0,5,-6.6,1);st.rotation.x=.12;add(B(2.4,1.4,.5),dk,0,10.7,3.35);
  // glass board, painted lines, padded bottom edge
  const bt=srgbTex(mkCanvas(384,224,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='rgba(205,225,245,.13)';c.fillRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=9;c.strokeRect(5,5,w-10,h-10);c.lineWidth=8;c.strokeRect(w/2-64,h-34-96,128,96)}));
  const bd=add(new T3.PlaneGeometry(6,3.5),new T3.MeshStandardMaterial({map:bt,transparent:true,roughness:.08,metalness:.1,side:T3.DoubleSide,envMapIntensity:1.6}),0,11.15,BOARD_Y);bd.renderOrder=2;
  add(B(6.1,.22,.2),pad,0,9.36,BOARD_Y-.02);
  // shot clock on top
  const cc=document.createElement('canvas');cc.width=128;cc.height=96;const ct=srgbTex(cc);add(B(2.1,1.5,.5),dk,0,13.8,BOARD_Y-.3);add(new T3.PlaneGeometry(1.9,1.32),new T3.MeshBasicMaterial({map:ct,toneMapped:false}),0,13.8,BOARD_Y-.03);
  // rim, bracket and net
  const rg=new T3.Group();rg.position.set(0,10,5.25);g.add(rg);const org=std('#f2480f',.38,.35);const rim=new T3.Mesh(new T3.TorusGeometry(RIM,.06,10,36),org);rim.rotation.x=Math.PI/2;rim.castShadow=true;rg.add(rim);const br=new T3.Mesh(B(.5,.12,.55),org);br.position.set(0,-.04,-1);rg.add(br);
  const nt=mkCanvas(256,128,(c,w,h)=>{c.strokeStyle='#fff';c.lineWidth=5;for(let i=-4;i<12;i++){c.beginPath();c.moveTo(i*32,0);c.lineTo(i*32+128,h);c.moveTo(i*32,0);c.lineTo(i*32-128,h);c.stroke()}c.lineWidth=7;c.beginPath();c.moveTo(0,h-3);c.lineTo(w,h-3);c.stroke()});
  const ng=new T3.CylinderGeometry(RIM*.98,.44,1.55,20,6,true);ng.translate(0,-.78,0);const nm=new T3.MeshStandardMaterial({map:srgbTex(nt),transparent:true,alphaTest:.35,side:T3.DoubleSide,roughness:.9});const net=new T3.Mesh(ng,nm);net.castShadow=true;rg.add(net);
  AR.hoops[farEnd?1:0]={rim:rg,net};if(!farEnd){AR.rim=rg;AR.net=net;AR.netP=Float32Array.from(ng.attributes.position.array)}(AR.clocks=AR.clocks||[]).push({c:cc,t:ct,v:null})}
function buildStands(){const step=std('#565866',.95),geoS=[],ROWS=15;const seats=[];
  /* side: x or z runs, distance out d, height up h */
  const block=(grp,w,d,x,y,z)=>{const m=new T3.Mesh(new T3.BoxGeometry(w,1.5,d),step);m.position.set(x,y,z);grp.add(m)};
  const tiers=[];for(let r=0;r<ROWS;r++){const gap=r>7?6:0,d=40+r*2.7+gap,h=.6+r*1.45+(r>7?5:0);tiers.push([d,h])}
  for(const [d,h] of tiers){block(AR.far,2.7,150,-d,h-.75,47);block(AR.near,2.7,150,d,h-.75,47)}
  tiers.forEach(([d,h],i)=>{const o=d-40;block(AR.far,76+i*4,2.7,0,h-.75,-20-o);block(AR.far,76+i*4,2.7,0,h-.75,114+o)});
  // the crowd: one draw call of picture cards that bounce when the arena is loud
  const mk=(grp,side)=>{const P=[];seed=side>0?40:71;const put=(x,y,z,yaw)=>{if(sr()<.07)return;P.push(x+(sr()-.5)*.5,y,z+(sr()-.5)*.5,yaw)};
    for(const [d,h] of tiers){for(let z=-20;z<=114;z+=1.95)put(side*d,h,z,side>0?-Math.PI/2:Math.PI/2);if(side<0){const o=d-40;for(let x=-33-o*.6;x<=33+o*.6;x+=1.95){put(x,h,-20-o,0);put(x,h,114+o,Math.PI)}}}
    const n=P.length/4,g=new T3.InstancedBufferGeometry(),q=new T3.PlaneGeometry(2.3,2.7);q.translate(0,1.35,0);g.index=q.index;g.attributes.position=q.attributes.position;g.attributes.uv=q.attributes.uv;g.setAttribute('iP',new T3.InstancedBufferAttribute(new Float32Array(P),4));
    const s=new Float32Array(n*4);for(let i=0;i<n;i++){s[i*4]=Math.floor(sr()*8);s[i*4+1]=sr();s[i*4+2]=.6+sr()*.5;s[i*4+3]=sr()<.42?1:0}g.setAttribute('iS',new T3.InstancedBufferAttribute(s,4));g.instanceCount=n;
    const m=new T3.Mesh(g,AR.crowdM);m.frustumCulled=false;grp.add(m)};
  AR.crowdU={uM:{value:srgbTex(crowdCanvas(),2)},uT:{value:0},uC:{value:0},uK:{value:new T3.Color('#ff8a2a')}};
  AR.crowdM=new T3.ShaderMaterial({uniforms:AR.crowdU,alphaTest:.5,vertexShader:`attribute vec4 iP,iS;uniform float uT,uC;varying vec2 vU;varying vec3 vC;varying float vD;
    void main(){float up=step(iS.y,uC);float b=up*abs(sin(uT*(6.+iS.y*3.)+iS.y*40.))*.55+sin(uT*1.3+iS.y*50.)*.04;vec3 p=position;float c=cos(iP.w),s=sin(iP.w);vec3 q=vec3(p.x*c,p.y+b,-p.x*s)+iP.xyz;vU=vec2((iS.x+uv.x)/8.,uv.y*.5+(up>.5?0.:.5));vC=vec3(iS.z,iS.w,0.);vec4 v=modelViewMatrix*vec4(q,1.);vD=-v.z;gl_Position=projectionMatrix*v;}`,
    fragmentShader:`uniform sampler2D uM;uniform vec3 uK;varying vec2 vU;varying vec3 vC;varying float vD;void main(){vec4 t=texture2D(uM,vU);if(t.a<.5)discard;vec3 c=t.rgb;float sat=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));if(vC.y>.5&&fract(vU.y*2.)<.52&&sat>.05)c=mix(c,uK,.8);c*=vC.x*.68;c=mix(c,vec3(.012,.013,.022),clamp((vD-78.)/130.,0.,.7));gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`});mk(AR.far,-1);mk(AR.near,1);
  // LED boards round the court, scorers' table and benches
  AR.ledC=document.createElement('canvas');AR.ledC.width=2048;AR.ledC.height=64;AR.ledT=srgbTex(AR.ledC);AR.ledT.wrapS=T3.RepeatWrapping;AR.ledM=new T3.MeshBasicMaterial({map:AR.ledT,color:'#d8d8d8'});
  const led=(grp,w,x,z,ry,rep)=>{const g=new T3.PlaneGeometry(w,2.7),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,u.getX(i)*rep);const m=new T3.Mesh(g,AR.ledM);m.position.set(x,1.35,z);m.rotation.y=ry;grp.add(m)};
  led(AR.stat,60,-32.5,47,Math.PI/2,.7);led(AR.stat,22,-20,-13,0,.26);led(AR.stat,22,20,-13,0,.26);led(AR.stat,22,-20,107,Math.PI,.26);led(AR.stat,22,20,107,Math.PI,.26);led(AR.near,60,32.5,47,-Math.PI/2,.7);
  const rib=new T3.Mesh(new T3.PlaneGeometry(150,1.7),AR.ledM);rib.position.set(-61.2,13.5,47);rib.rotation.y=Math.PI/2;AR.far.add(rib);
  const chair=std('#2a2d3c',.7);for(const s of[-1,1])for(let i=0;i<6;i++){const c=new T3.Mesh(new T3.BoxGeometry(1.5,.3,1.5),AR.padM);c.position.set(-30.2,1.45,47+s*(9+i*2));AR.far.add(c);const k=new T3.Mesh(new T3.BoxGeometry(.22,1.7,1.5),AR.padM);k.position.set(-30.95,2.35,47+s*(9+i*2));AR.far.add(k);const l=new T3.Mesh(new T3.BoxGeometry(1.1,1.3,1.1),chair);l.position.set(-30.2,.65,47+s*(9+i*2));AR.far.add(l)}}
/* the lighting rig and the big screen over half-way */
function buildRig(){const g=new T3.Group();AR.turn.add(g);AR.rig=g;const tr=std('#15161f',.6,.5),lm=new T3.MeshBasicMaterial({color:new T3.Color('#fff6e4').multiplyScalar(3)});
  for(const x of[-22,-7,7,22]){const b=new T3.Mesh(new T3.BoxGeometry(1,1,120),tr);b.position.set(x,44,47);g.add(b);for(let z=-4;z<=98;z+=8.5){const l=new T3.Mesh(new T3.BoxGeometry(2.4,.4,1.5),lm);l.position.set(x,43.2,z);g.add(l)}}
  AR.scrC=document.createElement('canvas');AR.scrC.width=512;AR.scrC.height=256;AR.scrT=srgbTex(AR.scrC);const sm=new T3.MeshBasicMaterial({map:AR.scrT,toneMapped:false}),bx=new T3.Mesh(new T3.BoxGeometry(17,9.5,17),[sm,sm,tr,tr,sm,sm]);bx.position.set(0,31,47);g.add(bx)}
/* dress the arena for the home club */
function dressArena(home,them,score){const key=home.kit+home.name;if(AR.kit!==key){AR.kit=key;if(AR.floorM.map)AR.floorM.map.dispose();AR.floorM.map=srgbTex(floorCanvas(home.kit,home.name,home.c2,home.ic),R3.capabilities.getMaxAnisotropy());AR.floorM.needsUpdate=true;AR.padM.color.set(home.kit);AR.crowdU.uK.value.set(home.kit);
    const g=AR.ledC.getContext('2d'),w=2048;const words=[home.name.toUpperCase(),'EVERYGAME','DEFENCE!','BASKETBALL','MAKE SOME NOISE'];g.fillStyle='#07080f';g.fillRect(0,0,w,64);const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,shade(home.kit,-.35));gr.addColorStop(.5,'#14151f');gr.addColorStop(1,shade(home.kit,-.35));g.fillStyle=gr;g.fillRect(0,4,w,56);
    g.font='italic 900 46px "Barlow Condensed",sans-serif';g.textBaseline='middle';g.textAlign='center';words.forEach((t,i)=>{g.fillStyle=i%2?light(home.kit)?home.kit:'#ffb347':'#fff';g.fillText(t,w*(i+.5)/words.length,34)});AR.ledT.needsUpdate=true}
  const g=AR.scrC.getContext('2d');g.fillStyle='#0a0b14';g.fillRect(0,0,512,256);g.textAlign='center';g.textBaseline='middle';g.fillStyle=home.kit;g.fillRect(0,0,512,14);g.fillRect(0,242,512,14);
  g.fillStyle='#fff';g.font='italic 900 96px "Barlow Condensed",sans-serif';g.fillText(score||'EVERYGAME',256,140);g.font='700 30px Barlow,sans-serif';g.fillStyle='#ffb347';g.fillText(home.name.toUpperCase(),256,52);AR.scrT.needsUpdate=true}
function setClock3D(v){const s=String(Math.max(0,Math.ceil(v)));for(const k of AR.clocks){if(k.v===s)continue;k.v=s;const g=k.c.getContext('2d');g.fillStyle='#050508';g.fillRect(0,0,128,96);g.fillStyle=v<=5?'#ff3b30':'#ffb020';g.font='800 86px "Barlow Condensed",monospace';g.textAlign='center';g.textBaseline='middle';g.fillText(s,64,53);k.t.needsUpdate=true}}
/* the net snaps up and swings as the ball drops through; the rim shivers when it is hit */
function tickHoop(now,netT,rimT){const p=AR.net.geometry.attributes.position,b=AR.netP,e=now-netT,on=e>=0&&e<.9,k=on?Math.exp(-e*4.5):0;if(on||AR.netOn){for(let i=0;i<p.count;i++){const y=b[i*3+1],d=-y/1.55,w=on?1+Math.sin(e*22-d*3)*.34*k*d:1,sw=on?Math.sin(e*17)*.16*k*d:0;p.setXYZ(i,b[i*3]*w+sw,y*(1-(on?.42*k*Math.max(0,Math.sin(e*13)):0)),b[i*3+2]*w)}p.needsUpdate=true}AR.netOn=on;
  const r=now-rimT;AR.rim.rotation.x=r>=0&&r<.6?Math.sin(r*55)*.05*(1-r/.6):0}

/* when the ball changes sides the players' world is turned half a circle; the building turns with it so the picture does not move */
function setFlip(f){if(!AR||AR.flip===f)return;AR.flip=f;for(const g of[AR.turn,AR.stat]){g.rotation.y=f?Math.PI:0;g.position.set(0,0,f?94:0)}const o=AR.net.geometry.attributes.position;o.array.set(AR.netP);o.needsUpdate=true;AR.rim.rotation.x=0;AR.netOn=false;const h=AR.hoops[f?1:0];AR.rim=h.rim;AR.net=h.net;AR.fill.position.set(f?-50:50,24,f?64:30)}
/* the main light and its shadows follow the play up and down the floor */
function lightAt(y){const s=AR.flip?-1:1,q=AR.ly=AR.ly==null?y:AR.ly+(y-AR.ly)*.12;AR.key.position.set(16*s,46,q+17*s);AR.key.target.position.set(0,0,q);AR.key.target.updateMatrixWorld()}

/* ---------- drawing a frame ---------- */
const _v=T3?new T3.Vector3():null;
/* a court point to screen pixels, plus pixels per foot there: the 2D overlay (meter, arrows, labels) uses this */
function proj(x,y,z){_v.set(x,z,y).applyMatrix4(cam.matrixWorldInverse);const dep=Math.max(.5,-_v.z),k=H/2/Math.tan(cam.fov*Math.PI/360)/dep;return[W/2+_v.x*k,H/2-_v.y*k,k]}
function render3D(){const fresh=()=>POOL.forEach(f=>{f.skel.frame=-1;f.skB.frame=-1});fresh();const side=AR.flip?-1:1;AR.near.visible=cam.position.x*side<27;AR.far.visible=cam.position.x*side>-38;AR.rig.visible=cam.position.y<25;
  if(AR.reflOn){const f=AR.far.visible,n=AR.near.visible,r=AR.rig.visible,bg=scene.background;AR.far.visible=AR.near.visible=AR.rig.visible=AR.floor.visible=false;AR.blobs.forEach(b=>b.visible=false);scene.background=null;R3.shadowMap.autoUpdate=false;AR.mir.scale.y=-1;
    R3.setRenderTarget(AR.rt);R3.setClearColor(0,0);R3.clear();R3.render(scene,cam);R3.setRenderTarget(null);fresh();
    AR.mir.scale.y=1;R3.shadowMap.autoUpdate=true;AR.far.visible=f;AR.near.visible=n;AR.rig.visible=r;AR.floor.visible=true;AR.blobs.forEach(b=>b.visible=true);scene.background=bg}
  R3.render(scene,cam)}
/* the play screen: the 3D canvas underneath, a 2D one on top for the meter, arrows and labels */
function fitCourt(){turnPage();cv=$('#cv');if(!cv||!init3D())return;const st=$('#stage');if(R3.domElement.parentElement!==st)st.insertBefore(R3.domElement,st.firstChild);
  W=st.clientWidth;H=st.clientHeight;sizeGL(W,H);const d=Math.min(2,devicePixelRatio||1);cv.width=Math.round(W*d);cv.height=Math.round(H*d);ctx=cv.getContext('2d');ctx.setTransform(d,0,0,d,0,0)}
