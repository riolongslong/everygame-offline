/* =================== THE PLAYERS: BODIES ===================
   A smooth skinned body lofted from rings, 17 bones kept flat (each bone is placed straight from the pose, so
   there is no chain to unwind). The figure stands on y=0 facing +Z; its left side is +X. Measured in feet for a 6'6" player. */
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
/* skin, hair, shoes: everything with its own flat colour */
function bodyGeo(o){const L0=new Loft(),C=h=>new T3.Color(h),sk=C(o.skin),sk2=C(shade(o.skin,-.14)),hr=C(o.hair),wh=C('#f4f4f6'),sock=C(o.sock||'#f2f2f4'),shoe=C(o.shoe||'#16181f'),sole=C('#f5f5f5'),acc=C(o.accent||'#ff8a2a'),bk=o.bulk||1,lip=C(shade(o.skin,-.32)),dk=C('#120d0b');
  // neck and upper chest
  L0.tube([[5.66,.2,.215,.02],[5.5,.215,.23,0],[5.42,.3,.25,-.02],[5.33,.47,.27,-.03],[5.22,.66,.25,-.02],[5.1,.7,.22,-.01]].map(([y,a,b,z])=>({y,a:a*(.5+bk*.5),b,z,col:sk,w:y>5.6?mix2(B_.nec,B_.hea,.5):y>5.45?[[B_.nec,1]]:mix2(B_.che,B_.nec,y>5.3?.4:0)})),14);
  for(const s of[1,-1]){const L=s>0,ua=L?B_.uaL:B_.uaR,fa=L?B_.faL:B_.faR,ha=L?B_.haL:B_.haR,x=.74*s,r=(y,a,b,w,col,z)=>({x,y,z:z||0,a:a*bk,b:b*bk,w,col:col||sk});
    // arm: deltoid, biceps, elbow, forearm, wrist
    const slv=L?o.sleeveL:o.sleeveR,ac=slv?C(slv):sk,wb=(o.wrist&&(L||o.wrist2))?C(o.wrist):null;
    L0.tube([{...r(5.4,.09,.1,[[ua,.35],[B_.che,.65]]),x:.55*s},{...r(5.35,.17,.17,[[ua,.55],[B_.che,.45]]),x:.62*s},{...r(5.24,.215,.215,[[ua,.8],[B_.che,.2]]),x:.695*s},r(5.05,.215,.23,[[ua,1]]),r(4.86,.19,.205,[[ua,1]]),r(4.8,.182,.2,[[ua,1]],ac),r(4.56,.165,.19,[[ua,1]],ac),r(4.3,.14,.155,[[ua,1]],ac),r(4.14,.13,.138,mix2(ua,fa,.3),ac),r(4.08,.128,.135,mix2(ua,fa,.5),ac),r(4.0,.132,.142,mix2(ua,fa,.72),ac),r(3.84,.135,.155,[[fa,1]],ac),r(3.62,.12,.135,[[fa,1]],ac),r(3.4,.092,.1,[[fa,1]],ac),
      ...(wb?[r(3.36,.094,.104,[[fa,1]],wb),r(3.2,.09,.1,[[fa,1]],wb)]:[]),r(3.19,.077,.088,[[fa,1]],slv?ac:sk),r(3.1,.068,.09,mix2(fa,ha,.5))],10,{top:1});
    // hand: palm, four fingers and a thumb, a little curled
    L0.tube([r(3.1,.066,.09,mix2(fa,ha,.5)),r(3.02,.062,.125,[[ha,1]]),r(2.86,.058,.15,[[ha,1]]),r(2.74,.05,.15,[[ha,1]])],8,{bot:1});
    for(let f=0;f<4;f++){const z=.112-f*.075,ln=[.27,.3,.285,.22][f],cu=-s*.05;L0.tube([{x,y:2.78,z,a:.036,b:.036,w:[[ha,1]],col:sk},{x:x+cu*.4,y:2.78-ln*.5,z,a:.034,b:.034,w:[[ha,1]],col:sk},{x:x+cu*1.6,y:2.78-ln,z,a:.024,b:.024,w:[[ha,1]],col:sk2}],6,{bot:1})}
    L0.tube([{x,y:2.99,z:.1,a:.045,b:.045,w:[[ha,1]],col:sk},{x:x-s*.02,y:2.87,z:.2,a:.04,b:.042,w:[[ha,1]],col:sk},{x:x-s*.04,y:2.74,z:.25,a:.027,b:.03,w:[[ha,1]],col:sk2}],6,{bot:1});
    // leg: thigh, knee, calf, sock
    const th=L?B_.thL:B_.thR,sh=L?B_.shL:B_.shR,ft=L?B_.ftL:B_.ftR,lx=.36*s,q=(y,a,b,z,w,col)=>({x:lx,y,z,a:a*bk,b:b*bk,w,col:col||sk}),so=o.sockH||1,pad=o.knee?C(o.knee):null;
    L0.tube([q(2.75,.28,.31,.01,[[th,1]]),q(2.35,.25,.275,.02,[[th,1]]),q(2.16,.215,.235,.03,[[th,1]]),...(pad?[q(2.15,.226,.25,.035,mix2(th,sh,.15),pad)]:[]),q(2.03,.205,.228,.04,mix2(th,sh,.32),pad),q(1.95,.2,.22,.04,mix2(th,sh,.5),pad),q(1.86,.196,.21,.025,mix2(th,sh,.7),pad),...(pad?[q(1.75,.2,.212,.0,[[sh,1]],pad)]:[]),q(1.74,.186,.196,.0,[[sh,1]]),q(1.5,.195,.225,-.045,[[sh,1]]),q(1.28,.18,.21,-.045,[[sh,1]]),q(so+.01,.148,.165,-.02,[[sh,1]]),q(so,.158,.175,-.02,[[sh,1]],sock),q(.7,.126,.138,0,[[sh,1]],sock),q(.46,.12,.135,0,mix2(sh,ft,.3),sock),q(.34,.13,.15,0,mix2(sh,ft,.7),sock)],12);
    // shoe: sole, upper, collar
    const k=(y,a,b,z,col)=>({x:lx,y,z,a,b,col,w:[[ft,1]],pw:.72,fn:(X,Z)=>[X*(Z>0?1-.12*(Z/b):1-.1*(-Z/b)),Z]});
    L0.tube([k(.56,.15,.17,-.02,shoe),k(.46,.16,.2,-.01,shoe),k(.36,.17,.32,.07,shoe),k(.26,.182,.46,.16,shoe),k(.17,.19,.5,.18,shoe),k(.165,.192,.505,.18,acc),k(.12,.195,.51,.18,acc),k(.118,.2,.52,.18,sole),k(.02,.2,.52,.18,sole),k(0,.185,.5,.18,sole)],14,{bot:1,top:1})}
  // head: skull and jaw, ears, nose, eyes, brows, mouth
  const hw=[[B_.hea,1]],hy=6.1;
  L0.blob(0,hy,.03,.285,.41,.34,sk,hw,18,14,(X,Z,t)=>{const jaw=t<-.1?1-.3*Math.pow(-(t+.1)/.9,1.4):1;let z=Z;if(t<0&&Z>0)z=Z*(1+.1*-t);if(t<-.2&&Z<0)z=Z*(1+.35*(t+.2));return[X*jaw,z]});
  for(const s of[1,-1]){L0.blob(.288*s,hy-.03,.0,.04,.1,.062,sk2,hw,7,5);L0.blob(.108*s,hy+.035,.315,.052,.032,.03,wh,hw,8,5);L0.blob(.106*s,hy+.035,.338,.022,.024,.014,dk,hw,7,4);L0.blob(.112*s,hy+.105,.325,.075,.016,.026,hr,hw,8,4)}
  L0.blob(0,hy-.05,.365,.048,.085,.05,sk,hw,8,6);L0.blob(0,hy-.09,.375,.066,.03,.036,sk2,hw,8,5);L0.blob(0,hy-.19,o.beard?.338:.318,.088,.02,.03,lip,hw,8,4);
  if(o.beard)L0.blob(0,hy-.265,.035,.232,.165,.312,hr,hw,16,8,(X,Z,t)=>[X*(t<0?1-.22*-t:1.02),Z>0?Z*1.02:Z*.5]);
  // hair: 0 buzz, 1 short, 2 high top, 3 afro, 4 bun, 5 bald
  const st=o.style|0,cap=(a,b,c,yy,zz,cut)=>{const R=[],m=9;for(let i=0;i<=m;i++){const t=i/m*cut,s=Math.max(.001,Math.sin(t));R.push({y:hy+yy+Math.cos(t)*b,z:zz-(i/m)*.02,a:a*s,b:c*s,col:hr,w:hw,fn:(X,Z)=>[X,Z>0&&i>m-3?Z*.9:Z]})}L0.tube(R,18)};
  if(st===0)cap(.292,.42,.345,.004,.02,1.3);if(st===1){cap(.305,.45,.36,.0,.01,1.32)}if(st===2){L0.tube([[.52,.17,.2],[.5,.25,.29],[.38,.29,.34],[.2,.302,.355],[.1,.298,.35]].map(([y,a,b])=>({y:hy+y,z:.005,a,b,pw:.85,col:hr,w:hw})),16,{top:1})}if(st===3)L0.blob(0,hy+.17,-.04,.43,.4,.44,hr,hw,16,10,(X,Z,t)=>[X,Z>0&&t<.1?Z*.66:Z]);if(st===4){cap(.298,.435,.35,.0,.01,1.3);L0.blob(0,hy+.33,-.27,.13,.13,.13,hr,hw,10,7)}
  if(o.band){const bc=C(o.band);L0.tube([[.245,.283,.337],[.24,.305,.36],[.13,.31,.366],[.125,.29,.345]].map(([y,a,b])=>({y:hy+y,z:.025,a,b,col:bc,w:hw})),18)}
  return L0.build()}
/* vest and shorts: one texture, u runs round the body from the left hip across the chest, v from hem to collar */
function kitGeo(bulk){const L0=new Loft(),w1=new T3.Color('#fff'),bk=.5+.5*bulk,V=y=>.42+.58*clamp((y-3.25)/(5.42-3.25),0,1);
  const R=[[5.42,.3,.25,0],[5.36,.44,.285,0],[5.25,.6,.32,0],[5.08,.665,.375,.01],[4.85,.665,.425,.02],[4.6,.635,.425,.02],[4.35,.595,.4,.01],[4.1,.565,.38,0],[3.85,.57,.385,-.01],[3.6,.605,.41,-.02],[3.42,.635,.43,-.02],[3.3,.64,.435,-.02]];
  L0.tube(R.map(([y,a,b,z])=>({y,a:a*bk,b:b*(.6+.4*bulk),z,pw:.86,col:w1,v:V(y),w:y>4.7?[[B_.che,1]]:y>4.2?mix2(B_.spi,B_.che,(y-4.2)/.5):y>3.7?mix2(B_.pel,B_.spi,(y-3.7)/.5):[[B_.pel,1]]})),24);
  // shorts: a seat, then two loose legs
  const sv=y=>.4*clamp((y-2)/(3.75-2),0,1);
  L0.tube([[3.78,.6,.41],[3.6,.655,.455],[3.38,.655,.455],[3.22,.56,.39]].map(([y,a,b])=>({y,a:a*bk,b:b*bk,z:-.015,pw:.84,col:w1,v:sv(y),w:[[B_.pel,1]]})),24);
  for(const s of[1,-1]){const th=s>0?B_.thL:B_.thR,sh=s>0?B_.shL:B_.shR;L0.tube([[3.42,.3,.4,.3],[3.2,.345,.44,.45],[2.9,.375,.455,.8],[2.5,.39,.44,1],[2.2,.4,.44,1],[2.06,.405,.445,1],[2.07,.36,.4,1]].map(([y,a,b,k])=>({x:.35*s,y,a:a*bk,b:b*bk,z:.005,col:w1,v:sv(y),w:mix2(B_.pel,th,k)})),16)}
  return L0.build()}
function kitCanvas(p){return mkCanvas(512,512,(g,w,h)=>{const k=p.kit,t=p.trim||'#fff',dk=shade(k,-.28),Y=v=>h*(1-v);
  g.fillStyle=k;g.fillRect(0,0,w,h);// u: 0 left side, .25 front, .5 right side, .75 back
  // cloth folds
  for(let i=0;i<26;i++){const x=(i*53)%512;const gr=g.createLinearGradient(x-16,0,x+16,0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.5,i%2?'rgba(0,0,0,.09)':'rgba(255,255,255,.07)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-16,i%3*60,32,300+i%4*40)}
  // side panels
  for(const u of[0,.5,1]){g.fillStyle=dk;g.fillRect(u*w-22,0,44,h);g.fillStyle=t;g.fillRect(u*w-25,0,5,h);g.fillRect(u*w+20,0,5,h)}
  // skin at the armholes and neck
  const sk=p.skin,arm=u=>{g.fillStyle=sk;g.beginPath();g.ellipse(u*w,Y(1),50,96,0,0,7);g.fill();g.strokeStyle=t;g.lineWidth=9;g.stroke()};arm(0);arm(.5);arm(1);
  g.fillStyle=sk;g.beginPath();g.moveTo(w*.25-50,0);g.quadraticCurveTo(w*.25,104,w*.25+50,0);g.fill();g.strokeStyle=t;g.lineWidth=9;g.stroke();g.beginPath();g.moveTo(w*.75-52,0);g.quadraticCurveTo(w*.75,50,w*.75+52,0);g.fill();g.stroke();
  // numbers and club code. Seen from outside, u runs right to left, so draw mirrored
  const num=(u,y,s,txt)=>{g.save();g.translate(u*w,y);g.scale(-1,1.12);g.font=`900 ${s}px "Barlow Condensed",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=s*.12;g.strokeStyle=dk;g.strokeText(txt,0,0);g.fillStyle=t;g.fillText(txt,0,0);g.restore()};
  num(.25,186,92,String(p.num));num(.25,118,27,p.code||'');num(.75,168,118,String(p.num));if(p.nm)num(.75,84,26,p.nm.toUpperCase().slice(0,11));
  // shorts: waistband and hem
  g.fillStyle=t;g.fillRect(0,Y(.4),w,7);g.fillRect(0,Y(.04),w,9);g.fillStyle=dk;g.fillRect(0,Y(.4)+7,w,5)})}

const hsh=(n,k)=>{const x=Math.sin(n*12.9898+k*78.233)*43758.5453;return x-Math.floor(x)};
/* the look that goes with a shirt number: build, height, hair, extras */
function lookOf(p){const n=(p.num||0)+(p.team==='them'?100:0)+(p.rid||0)*7,me=p.isMe,big={C:1,PF:.7,SF:.35,SG:.1,PG:-.15}[p.pos]??hsh(n,1)*.7;
  return{skin:p.skin,hair:p.hair,style:me?((p.look||G.look).style??1):[0,1,1,2,3,4,5,0][Math.floor(hsh(n,2)*8)],band:p.band||(hsh(n,3)<.16?'#f4f4f4':''),shoe:p.shoe&&me?p.shoe:['#16181f','#f2f2f4',p.kit,'#c21f30','#2a5fd0'][Math.floor(hsh(n,4)*5)],accent:p.kit,sock:hsh(n,5)<.7?'#f2f2f4':'#1a1c24',sockH:hsh(n,6)<.4?1.3:.92,
    beard:!me&&hsh(n,7)<.3,sleeveL:hsh(n,8)<.14?p.trim==='#111'?'#15161c':p.trim:'',sleeveR:hsh(n,9)<.16?'#15161c':'',wrist:hsh(n,10)<.4?p.trim:'',wrist2:hsh(n,11)<.4,knee:hsh(n,12)<.15?'#15161c':'',bulk:.94+big*.2,size:me?.985:.95+big*.09+hsh(n,13)*.02}}

/* ---------- a figure on court ---------- */
const POOL=[];const V=(x,y,z)=>new T3.Vector3(x,y,z);
class Fig{constructor(){this.root=new T3.Group();this.bones=REST.map(()=>{const b=new T3.Bone();this.root.add(b);return b});
    const inv=REST.map(r=>new T3.Matrix4().makeTranslation(-r[0],-r[1],-r[2]));this.skel=new T3.Skeleton(this.bones,inv);
    this.mb=std('#ffffff',.62,0,{vertexColors:true,envMapIntensity:.55});this.mk=std('#ffffff',.86,0,{side:T3.DoubleSide,envMapIntensity:.3});AR.mir.add(this.root)}
  dress(p){const L0=lookOf(p),key=JSON.stringify(L0)+p.kit+p.trim+p.num+(p.nm||'')+(p.code||'');if(key===this.key)return;this.key=key;this.look=L0;[this.body,this.kit].forEach(m=>{if(m){this.root.remove(m);m.geometry.dispose()}});if(this.mk.map)this.mk.map.dispose();
    const mk=(g,m)=>{const s=new T3.SkinnedMesh(g,m);s.frustumCulled=false;s.castShadow=true;s.receiveShadow=true;this.root.add(s);s.updateMatrixWorld(true);s.bind(this.skel,new T3.Matrix4());return s};
    this.mk.map=srgbTex(kitCanvas(p),4);this.mk.needsUpdate=true;this.root.position.set(0,0,0);this.root.rotation.set(0,0,0);this.root.scale.setScalar(1);this.root.updateMatrixWorld(true);this.body=mk(bodyGeo(L0),this.mb);this.kit=mk(kitGeo(L0.bulk),this.mk);this.size=L0.size}
  show(v){this.root.visible=v}}
function figOf(p){if(p.fig&&p.fig.owner===p)return p.fig;let f=POOL.find(q=>!q.owner);if(!f){f=new Fig();POOL.push(f)}f.owner=p;p.fig=f;f.A=null;f.dress(p);f.show(true);return f}
function freeFigs(){POOL.forEach(f=>{if(f.owner)f.owner.fig=null;f.owner=null;f.show(false)});if(AR)AR.blobs.forEach(b=>b.scale.setScalar(.001))}
