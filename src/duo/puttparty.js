/* o outline, b blocks, m sliding blocks [x,y,w,h,travel,speed], k bumpers, w windmills [x,y,arm,speed], s sand, q water, h slopes [x,y,w,h,ax,ay] */
const R4=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
const HOLES=[
 {n:'Warm Up',par:2,t:[180,470],c:[180,105],o:R4(110,60,140,450),b:[[158,270,44,18]]},
 {n:'The Dogleg',par:3,t:[115,470],c:[262,112],o:[[55,60],[305,60],[305,165],[175,165],[175,510],[55,510]],b:[]},
 {n:'Windmill',par:3,t:[180,475],c:[180,100],o:R4(85,55,190,460),b:[[85,278,62,22],[213,278,62,22]],w:[[180,289,38,1.5]]},
 {n:'Pinball',par:3,t:[180,475],c:[180,95],o:R4(60,55,240,460),b:[],k:[[120,210,20],[240,210,20],[180,290,24],[105,350,18],[255,350,18],[180,165,14]]},
 {n:'The Bridge',par:3,t:[110,475],c:[250,100],o:R4(55,55,250,460),b:[],q:[[55,240,95,85],[205,240,100,85]]},
 {n:'Bank Shot',par:3,t:[250,475],c:[95,112],o:[[50,60],[255,60],[310,115],[310,515],[190,515],[190,172],[50,172]],b:[],s:[[135,62,36,108]]},
 {n:'Rush Hour',par:3,t:[180,480],c:[180,95],o:R4(70,55,220,465),b:[],m:[[70,350,80,18,140,1.3],[210,250,80,18,-140,1.7],[70,165,64,16,156,2.1]]},
 {n:'The Hill',par:3,t:[180,480],c:[180,105],o:R4(85,55,190,465),b:[[85,175,50,14],[225,175,50,14]],h:[[85,215,190,130,0,190]]},
 {n:'Grand Finale',par:4,t:[95,480],c:[265,470],o:R4(50,55,260,465),b:[[160,190,40,330]],w:[[180,122,60,1.1]],q:[[215,300,42,60]],k:[[100,270,16],[118,360,14]],s:[[240,220,70,36]]}];
const BR=7,CR=11,inR=(x,y,L)=>(L||[]).some(q=>x>q[0]&&x<q[0]+q[2]&&y>q[1]&&y<q[1]+q[3]);
const moverX=(m,t)=>m[0]+m[4]*(.5-.5*Math.cos(t*m[5]));
const segs={};HOLES.forEach((H,i)=>{const L=[],add=P=>P.forEach((p,j)=>{const n=P[(j+1)%P.length];L.push([p[0],p[1],n[0],n[1]])});add(H.o);H.b.forEach(b=>add(R4(...b)));segs[i]=L});
function inside(P,x,y){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if(P[i][1]>y!==P[j][1]>y&&x<(P[j][0]-P[i][0])*(y-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c}
/* distance to the cup round the corners, on a 10-unit grid */
const FLOW={};function flow(k){if(FLOW[k])return FLOW[k];const H=HOLES[k],D=new Float32Array(36*56).fill(1e6),Q=[[H.c[0]/10|0,H.c[1]/10|0,0]];while(Q.length){let bi=0;for(let i=1;i<Q.length;i++)if(Q[i][2]<Q[bi][2])bi=i;const[x,y,d]=Q.splice(bi,1)[0],i=y*36+x;if(d>=D[i])continue;D[i]=d;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const u=x+a,v=y+b,X=u*10+5,Y=v*10+5;if(u<0||v<0||u>35||v>55||!inside(H.o,X,Y)||inR(X,Y,H.b)||inR(X,Y,H.q))continue;const n=d+hyp(a,b)*10;if(n<D[v*36+u])Q.push([u,v,n])}}return FLOW[k]=D}
const far=(k,x,y)=>{const D=flow(k);let b=1e6;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)b=Math.min(b,(D[((y/10|0)+j)*36+(x/10|0)+i]??1e6)+hyp(i,j)*10);return b};
function roll(k,p,m,rec){const H=HOLES[k],b={x:p[0],y:p[1],vx:Math.cos(m.a)*m.p*560,vy:Math.sin(m.a)*m.p*560},fr=[],L=segs[k];let t=m.t||0,hit=0;for(let n=0;n<1500;n++){const h=1/120;t+=h;b.x+=b.vx*h;b.y+=b.vy*h;hit=0;
   for(const s of L){const v=hitSeg(b,BR,s[0],s[1],s[2],s[3],.72);if(v>20)hit=1}
   for(const q of H.m||[]){const x=moverX(q,t),P=R4(x,q[1],q[2],q[3]);for(let i=0;i<4;i++)if(hitSeg(b,BR,...P[i],...P[(i+1)%4],.8)>5)hit=1}
   for(const q of H.k||[]){const d=hyp(b.x-q[0],b.y-q[1]);if(d<q[2]+BR){const nx=(b.x-q[0])/d,ny=(b.y-q[1])/d,v=b.vx*nx+b.vy*ny;b.x=q[0]+nx*(q[2]+BR);b.y=q[1]+ny*(q[2]+BR);if(v<0){const o=Math.max(150,-v*1.05);b.vx+=(-v+o)*nx;b.vy+=(-v+o)*ny}hit=2}}
   for(const q of H.w||[])for(let i=0;i<2;i++){const a=t*q[3]+i*Math.PI/2,c=Math.cos(a)*q[2],s=Math.sin(a)*q[2];if(hitSeg(b,BR,q[0]-c,q[1]-s,q[0]+c,q[1]+s,.7)){const sg=Math.sign((b.x-q[0])*c+(b.y-q[1])*s)||1;b.vx+=-Math.sin(a)*q[3]*sg*12;b.vy+=Math.cos(a)*q[3]*sg*12;hit=1}}
   for(const q of H.h||[])if(b.x>q[0]&&b.x<q[0]+q[2]&&b.y>q[1]&&b.y<q[1]+q[3]){b.vx+=q[4]*h;b.vy+=q[5]*h}
   const v=hyp(b.vx,b.vy),f=(inR(b.x,b.y,H.s)?420:92)*h,d=hyp(b.x-H.c[0],b.y-H.c[1]);if(v>f){b.vx-=b.vx/v*f;b.vy-=b.vy/v*f}else b.vx=b.vy=0;
   if(d<CR&&v<300){if(rec)fr.push([H.c[0],H.c[1],t,3]);return{x:H.c[0],y:H.c[1],in:1,fr}}if(d<CR+3&&v<420){b.vx+=(H.c[0]-b.x)*9*h*10;b.vy+=(H.c[1]-b.y)*9*h*10}
   if(inR(b.x,b.y,H.q)){if(rec)fr.push([b.x,b.y,t,4]);return{x:p[0],y:p[1],wet:1,fr}}
   if(rec&&(n%2===0||hit))fr.push([q3(b.x),q3(b.y),t,hit]);if(!inside(H.o,b.x,b.y))return{x:p[0],y:p[1],fr};
   if(v<4&&!inR(b.x,b.y,H.h)&&n>10)break}
  return{x:q3(b.x),y:q3(b.y),fr}}
let arr=null;
const GAME={id:'puttparty',title:'Putt Party',tag:'Nine holes of crazy golf. Fewest shots wins.',pad:170,
 help:['<b>Pull back</b> anywhere on the screen like a catapult and let go to putt. Further back means harder.','You take turns, one shot each, until you have both finished the hole.','Bounce off walls and bumpers, time the <b>windmills</b> and sliding gates, and stay out of the water: it costs a shot and puts you back.','Six shots is the most a hole can cost. After nine holes, the <b>lowest</b> total wins.','On a computer you can also aim with the arrow keys and press Space.'],
 init(G){G.k=0;this.tee(G);G.sc=[[],[]];G.t=G.f},tee(G){const H=HOLES[G.k];G.b=[[H.t[0]-12,H.t[1]],[H.t[0]+12,H.t[1]]];G.n0=[0,0];G.dn=[0,0]},
 turn:G=>G.t,score:G=>[0,1].map(i=>G.sc[i].reduce((a,v)=>a+v,0)+(G.k<9?G.n0[i]:0)),fresh(){arr=null;V={}},endWait:1300,think:700,
 move(G,m,s){if(s!==G.t||!(m.p>0)||G.k>8)return false;const r=roll(G.k,G.b[s],m,1),e=m.e||(m.e=[r.x,r.y,r.in?1:0,r.wet?1:0]);G.n0[s]+=e[3]?2:1;G.b[s]=[e[0],e[1]];if(e[2])G.dn[s]=1;else if(G.n0[s]>5){G.dn[s]=1;G.n0[s]=6}
  r.fr.k=G.k;r.fr.end=e;r.fr.n=G.n0[s];if(G.dn[0]&&G.dn[1]){for(const i of[0,1])G.sc[i].push(G.n0[i]);r.fr.done=G.n0.slice();G.k++;if(G.k<9){this.tee(G);const[a,b]=this.score(G);G.t=a>b?1:b>a?0:1-G.t}}else G.t=G.dn[1-s]?s:1-s;return r.fr},
 over(G){if(G.k<9)return null;const[a,b]=this.score(G);return{w:a<b?0:b<a?1:-1}},
 async anim(fr,s){sfx('tap');V.k=fr.k;await playback(fr,f=>{V.b[s]=[f[0],f[1]];V.t=f[2];if(f[3]===2){sfx('pop');burst(f[0],f[1],'#fff',6)}else if(f[3]===1)sfx('clack')});CLK=V.t||CLK;V.t=null;V.b[s]=fr.end.slice(0,2);const H=HOLES[fr.k];
  if(fr.end[2]){V.gone[s]=1;sfx('good');buzz(25);burst(H.c[0],H.c[1],['#ffd93b','#ff6f91','#5ef0c8','#fff'],26);say(H.c[0],H.c[1]-26,fr.n===1?'HOLE IN ONE!':fr.n<H.par?'Under par!':fr.n===H.par?'Par':`${fr.n} shots`,'#ffe45c')}else if(fr.end[3]){sfx('drop');say(V.b[s][0],V.b[s][1]-22,'Splash! +1','#bfe8ff')}else if(fr.n>5){V.gone[s]=1;say(V.b[s][0],V.b[s][1]-20,'Picked up')}
  if(fr.done){await wait(1100/SPD);toast(`${H.n}: ${nm(0)} ${fr.done[0]}, ${nm(1)} ${fr.done[1]}`);V.b=null}else await wait(260/SPD)},
 best(G,s,l){const k=G.k,t=q3(CLK%600),p=G.b[s];let bv=1e9,bm=null;for(let i=0;i<54;i++)for(const pw of[.22,.36,.52,.7,.92]){const m={a:q3(i/54*TAU),p:pw,t},r=roll(k,p,m),v=r.in?-1000+pw*50:r.wet?2000:far(k,r.x,r.y);if(v<bv){bv=v;bm=m}}
  const near=bm;for(let i=0;i<40;i++){const m={a:q3(near.a+(Math.random()-.5)*.16),p:q3(clamp(near.p+(Math.random()-.5)*.16,.06,1)),t},r=roll(k,p,m),v=r.in?-1000+m.p*50:r.wet?2000:far(k,r.x,r.y);if(v<bv){bv=v;bm=m}}
  const e={easy:.13,normal:.045,hard:.012}[l]??0;return{a:q3(bm.a+(Math.random()-.5)*2*e),p:q3(clamp(bm.p*(1+(Math.random()-.5)*2*e),.05,1)),t}},
 ai(G,l){return this.best(G,1,l)},hint(G,s){const m=this.best(G,s,'x');arr={a:m.a,p:m.p,n:G.n};return{t:HOLES[G.k].w||HOLES[G.k].m?'Match this arrow, and watch the timing.':'Match this arrow: direction and length.'}},
 fire(a,p){arr=null;go({a,p,t:q3(CLK%600)})},aim0:G=>-Math.PI/2,
 msg:(G,s,o)=>o?'Round over':`${HOLES[G.k].n} · hole ${G.k+1} of 9, par ${HOLES[G.k].par}${U.busy?'':' · '+(U.mode==='two'?nm(G.t)+' to putt':G.t===s?'your putt':nm(G.t)+' to putt')}`,
 draw(el,G,s,can){stage(360,560);if(!U.busy){V.k=Math.min(8,G.k);V.b=G.k<9?G.b.map(b=>b.slice()):[[0,-50],[0,-50]];V.gone=G.k<9?G.dn.slice():[1,1]}else if(!V.b){V.b=G.b.map(b=>b.slice());V.gone=[0,0];V.k=G.k}},
 paint(g,dt){if(!V.b){V.b=[[0,-60],[0,-60]];V.gone=[1,1]}const k=V.k||0,H=HOLES[k],t=V.t??CLK%600;const C=[['#7ed957','#57b83a'],['#5fd6c0','#35a893'],['#ffb84d','#e0912a'],['#c79bff','#9b6be0'],['#7cc6ff','#4a98dc'],['#ff9fb8','#e06d8c'],['#ffd84d','#ddb022'],['#8ee07a','#5eb549'],['#ff8a6b','#db5c3c']][k];
  g.fillStyle='#fdf0d5';g.fillRect(0,0,VW,VH);g.fillStyle='#f6e2b8';for(let y=0;y<14;y++)for(let x=0;x<9;x++)if(x+y&1)g.fillRect(x*40,y*40,40,40);
  g.save();g.translate(0,7);poly(g,H.o,'rgba(90,50,10,.35)');g.lineJoin='round';g.lineWidth=20;g.strokeStyle='rgba(90,50,10,.3)';g.stroke();g.restore();poly(g,H.o);g.lineWidth=18;g.strokeStyle='#fff';g.stroke();g.lineWidth=12;g.strokeStyle='#e85d4a';g.stroke();g.setLineDash([14,14]);g.strokeStyle='#fff';g.stroke();g.setLineDash([]);
  g.save();poly(g,H.o,C[0]);g.clip();g.fillStyle=C[1];g.globalAlpha=.28;for(let i=0;i<20;i+=2)g.fillRect(0,i*30,VW,30);g.globalAlpha=1;
  for(const q of H.s||[]){box(g,...q,14,'#f3d9a0');g.fillStyle='#ddb970';for(let i=0;i<24;i++)g.fillRect(q[0]+(i*37)%q[2],q[1]+(i*23)%q[3],2.4,2.4)}
  for(const q of H.q||[]){box(g,...q,12,'#2f9be0');g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=2.5;for(let i=0;i<3;i++){const y=q[1]+16+i*24;if(y>q[1]+q[3]-6)break;g.beginPath();for(let x=q[0]+8;x<q[0]+q[2]-6;x+=4)g.lineTo(x,y+Math.sin(x*.16+CLK*2.4+i)*2.6);g.stroke()}}
  for(const q of H.h||[]){const gr=g.createLinearGradient(0,q[1],0,q[1]+q[3]);gr.addColorStop(0,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(0,60,0,.3)');g.fillStyle=gr;g.fillRect(...q);g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=4;for(let i=0;i<3;i++){const y=q[1]+22+(i*42+CLK*26)%(q[3]-34);for(const x of[.25,.5,.75]){g.beginPath();g.moveTo(q[0]+q[2]*x-9,y-5);g.lineTo(q[0]+q[2]*x,y+4);g.lineTo(q[0]+q[2]*x+9,y-5);g.stroke()}}}
  g.restore();disc(g,H.c[0],H.c[1],CR,'#1c2b20','rgba(255,255,255,.5)',1.5);
  const blk=(x,y,w,h,c)=>{box(g,x,y+6,w,h,6,'rgba(0,0,0,.25)');box(g,x,y,w,h,6,c);box(g,x+2,y+2,w-4,Math.min(7,h/2),4,'rgba(255,255,255,.35)')};
  for(const b of H.b)blk(...b,'#6a5acd');for(const m of H.m||[])blk(moverX(m,t),m[1],m[2],m[3],'#ff5d8f');
  for(const q of H.k||[]){disc(g,q[0],q[1]+5,q[2],'rgba(0,0,0,.25)');disc(g,q[0],q[1],q[2],'#ff4d6d','#fff',4);disc(g,q[0]-q[2]*.25,q[1]-q[2]*.3,q[2]*.28,'rgba(255,255,255,.65)')}
  const see=G&&canAct(me())&&V.b&&!U.busy;if(see){const b=V.b[me()],m=aiming()&&AIM.p>.04?{a:AIM.a,p:AIM.p}:arr&&arr.n===G.n?arr:null;if(m){if(G.lvl!=='hard'){const r=roll(k,b,{...m,t},1).fr,n=G.lvl==='easy'?70:30;for(let i=4;i<Math.min(n,r.length);i+=5)disc(g,r[i][0],r[i][1],2.6,'rgba(255,255,255,.9)')}arrow(g,b[0],b[1],m.a,m.p)}else{g.globalAlpha=.6+.4*Math.sin(CLK*5);disc(g,b[0],b[1],BR+6,null,'#fff',2.5);g.globalAlpha=1}}
  V.b.forEach((b,i)=>{if(V.gone[i])return;disc(g,b[0]+2,b[1]+4,BR,'rgba(0,0,0,.28)');disc(g,b[0],b[1],BR,PC2()[i],'#fff',2);disc(g,b[0]-2.4,b[1]-2.6,2.2,'rgba(255,255,255,.85)')});
  g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.moveTo(H.c[0],H.c[1]);g.lineTo(H.c[0],H.c[1]-46);g.stroke();g.fillStyle='#ff3b52';g.beginPath();g.moveTo(H.c[0],H.c[1]-47);g.quadraticCurveTo(H.c[0]+14,H.c[1]-46+Math.sin(CLK*4)*3,H.c[0]+26,H.c[1]-38);g.lineTo(H.c[0],H.c[1]-29);g.fill();
  for(const q of H.w||[]){disc(g,q[0],q[1]+5,14,'rgba(0,0,0,.25)');for(let i=0;i<4;i++){g.save();g.translate(q[0],q[1]);g.rotate(t*q[3]+i*Math.PI/2);box(g,0,-4,q[2],8,4,i&1?'#fff':'#ff5b4a');g.restore()}disc(g,q[0],q[1],11,'#ffd93b','#fff',3)}
  fxDraw(g,dt,120)}};
