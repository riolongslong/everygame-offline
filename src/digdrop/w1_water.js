/* Dig Drop: the rules. No page code here, so node src/digdrop/check.js can finish every level by itself.
   The board is 360 x 640 units. The ground is two smooth fields on a grid of 4-unit cells: dirt (can be dug) and stone (can't).
   Water and goo are drops that push each other about (a small particle fluid). */
const BW=360,BH=640,CS=4,GW=BW/CS+1,GH=BH/CS+1,HR=11.5,DT=1/120,GRAV=820,VMAX=520,BRUSH=13;
const NEED={easy:.35,normal:.5,hard:.65},cl=(v,a,b)=>v<a?a:v>b?b:v;
const seeded=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* how far a point is outside a shape: r x y w h, e cx cy rx ry, p x y x y ... */
function away(sh,x,y){const[k,...a]=sh;if(k==='r'){const[X,Y,w,h]=a,q=Math.min(9,w/2,h/2),dx=Math.abs(x-X-w/2)-w/2+q,dy=Math.abs(y-Y-h/2)-h/2+q;return Math.hypot(Math.max(dx,0),Math.max(dy,0))+Math.min(Math.max(dx,dy),0)-q}
  if(k==='e'){const[X,Y,rx,ry]=a,l=Math.hypot((x-X)/rx,(y-Y)/ry);return(l-1)*Math.min(rx,ry)}
  let d=1e9,inn=false;const n=a.length/2;for(let i=0,j=n-1;i<n;j=i++){const x1=a[i*2],y1=a[i*2+1],x2=a[j*2],y2=a[j*2+1],ex=x2-x1,ey=y2-y1,t=cl(((x-x1)*ex+(y-y1)*ey)/(ex*ex+ey*ey||1),0,1);d=Math.min(d,Math.hypot(x-x1-ex*t,y-y1-ey*t));if((y1>y)!==(y2>y)&&x<(x2-x1)*(y-y1)/(y2-y1)+x1)inn=!inn}return inn?-d:d}
const SHAPE={r:4,e:4};
/* a level is lines of text: see w2_levels.js for the words */
function newBoard(text,diff,seed=7){const W={dirt:new Float32Array(GW*GH).fill(1),rock:new Float32Array(GW*GH),moss:new Uint8Array(GW*GH),gate:new Float32Array(GW*GH),px:[],py:[],vx:[],vy:[],kind:[],n:0,oranges:[],valves:[],gates:[],vents:[],spouts:[],sol:[],rnd:seeded(seed),t:0,got:0,bad:0,total:0,need:0,over:'',ev:[],diff,still:0,mossN:0,tip:''};
  const each=(sh,f)=>{for(let j=0,i=0;j<GH;j++)for(let k=0;k<GW;k++,i++){const v=cl(.5-away(sh,k*CS,j*CS)/7,0,1);if(v>0)f(i,v)}};const fills=[];
  for(const raw of text.trim().split('\n')){const w=raw.trim().split(/\s+/),k=w[0],n=w.slice(1).map((v,i)=>i===0&&isNaN(v)?v:+v);
    if(k==='tip')W.tip=raw.trim().slice(4);else if(k==='air')each(n,(i,v)=>{W.dirt[i]=Math.min(W.dirt[i],1-v);W.rock[i]=Math.min(W.rock[i],1-v)});
    else if(k==='rock')each(n,(i,v)=>{W.rock[i]=Math.max(W.rock[i],v);W.dirt[i]=Math.min(W.dirt[i],1-v)});else if(k==='dirt')each(n,(i,v)=>{W.dirt[i]=Math.max(W.dirt[i],v);W.rock[i]=Math.min(W.rock[i],1-v)});
    else if(k==='moss')each(n,(i,v)=>{if(v>.5){W.moss[i]=1;W.dirt[i]=W.rock[i]=0}});
    else if(k==='water'||k==='goo')fills.push([k==='goo'?1:0,n]);
    else if(k==='orange')W.oranges.push({x:n[0],y:n[1],got:0});else if(k==='tub')W.tub={x:n[0],y:n[1]};else if(k==='pipe')W.pipe={x:n[0],y:n[1],a:n[2]==null?-90:n[2]};
    else if(k==='valve')W.valves.push({c:n[0],x:n[1],y:n[2],hit:0,on:0});else if(k==='gate')W.gates.push({c:n[0],x:n[1],y:n[2],w:n[3],h:n[4],open:0});
    else if(k==='vent')W.vents.push({x:n[0],y:n[1],w:n[2],h:n[3]});else if(k==='spout')W.spouts.push({x:n[0],y:n[1],a:n[2]*Math.PI/180,left:n[3],n:n[3],k:n[4]||0,v:n[5]||230});
    else if(k==='dig')W.sol.push({at:n[0],p:n.slice(1)});else throw Error('level word '+k)}
  /* the tub's room and the mouth of its pipe are cut out of stone */
  each(['e',W.tub.x,W.tub.y,68,62],(i,v)=>{W.rock[i]=Math.max(W.rock[i],v);W.dirt[i]=Math.min(W.dirt[i],1-v)});each(['e',W.pipe.x,W.pipe.y,15,15],(i,v)=>{W.rock[i]=Math.min(W.rock[i],1-v);W.dirt[i]=Math.min(W.dirt[i],1-v)});
  for(const o of W.oranges)each(['e',o.x,o.y,15,15],(i,v)=>{W.dirt[i]=Math.min(W.dirt[i],1-v);W.rock[i]=Math.min(W.rock[i],1-v)});
  for(const v of W.valves)each(['e',v.x,v.y,14,14],(i,q)=>{W.dirt[i]=Math.min(W.dirt[i],1-q);W.rock[i]=Math.min(W.rock[i],1-q)});
  for(const g of W.gates)each(['r',g.x,g.y,g.w,g.h],(i,v)=>{W.dirt[i]=Math.min(W.dirt[i],1-v);W.rock[i]=Math.min(W.rock[i],1-v)});gates(W);
  for(const[k,sh]of fills)for(let y=3;y<BH;y+=5.8)for(let x=3+(Math.round(y/5.8)%2)*2.9;x<BW;x+=6.2)if(away(sh,x,y)<-2&&solid(W,x,y)<.42)drop(W,x+W.rnd()*.6,y+W.rnd()*.6,k);
  W.total=W.kind.filter(k=>!k).length+W.spouts.reduce((a,s)=>a+(s.k?0:s.n),0);W.need=Math.round(W.total*NEED[diff]);for(const m of W.moss)W.mossN+=m;return W}
function gates(W){W.gate.fill(0);for(const g of W.gates){const h=g.h>=g.w?g.h*(1-g.open):g.h,w=g.w>g.h?g.w*(1-g.open):g.w;if(w<3||h<3)continue;for(let j=Math.max(0,Math.floor(g.y/CS)-1);j<=Math.min(GH-1,(g.y+h)/CS+1);j++)for(let k=Math.max(0,Math.floor(g.x/CS)-1);k<=Math.min(GW-1,(g.x+w)/CS+1);k++){const i=j*GW+k;W.gate[i]=Math.max(W.gate[i],cl(.5-away(['r',g.x,g.y,w,h],k*CS,j*CS)/6,0,1))}}}
function drop(W,x,y,k,vx=0,vy=0){W.px.push(x);W.py.push(y);W.vx.push(vx);W.vy.push(vy);W.kind.push(k);W.n++}
function lose(W,i){const l=W.n-1;for(const a of[W.px,W.py,W.vx,W.vy,W.kind]){a[i]=a[l];a.pop()}W.n--}
/* how solid the ground is at a point, 0 to 1, a half being the edge */
function solid(W,x,y){if(x<2||x>BW-2||y>BH-2)return 1;if(y<0)return 0;const u=x/CS,v=y/CS,i=u|0,j=v|0,a=u-i,b=v-j,o=j*GW+i,f=q=>Math.max(W.dirt[q],W.rock[q],W.gate[q],W.moss[q]*.95);return(f(o)*(1-a)+f(o+1)*a)*(1-b)+(f(o+GW)*(1-a)+f(o+GW+1)*a)*b}
/* take a round bite out of the dirt; returns how much went */
function dig(W,x,y,r=BRUSH){let n=0;for(let j=Math.max(0,Math.floor((y-r-8)/CS));j<=Math.min(GH-1,(y+r+8)/CS);j++)for(let k=Math.max(0,Math.floor((x-r-8)/CS));k<=Math.min(GW-1,(x+r+8)/CS);k++){const i=j*GW+k,v=1-cl(.5-(Math.hypot(k*CS-x,j*CS-y)-r)/7,0,1);if(W.dirt[i]>v){n+=W.dirt[i]-v;W.dirt[i]=v}}return n}
function digLine(W,x0,y0,x1,y1,r){const d=Math.hypot(x1-x0,y1-y0),m=Math.max(1,Math.ceil(d/5));let n=0;for(let i=0;i<=m;i++)n+=dig(W,x0+(x1-x0)*i/m,y0+(y1-y0)*i/m,r);return n}
const say=(W,k,o)=>W.ev.push([k,o]);
const HC=12,HW=Math.ceil(BW/HC)+2,HH=Math.ceil(BH/HC)+4;let head=new Int32Array(HW*HH),nxt=new Int32Array(1200);
function step(W){if(W.over==='goo')return;W.t+=DT;const{px,py,vx,vy,kind}=W;
  for(const s of W.spouts){s.c=(s.c||0)+DT*62;while(s.c>=1&&s.left>0){s.c--;s.left--;const q=(W.rnd()-.5)*7;drop(W,s.x-Math.sin(s.a)*q,s.y+Math.cos(s.a)*q,s.k,Math.cos(s.a)*s.v,Math.sin(s.a)*s.v)}}
  let n=W.n;const ox=new Float32Array(n),oy=new Float32Array(n);
  for(let i=0;i<n;i++){vy[i]+=GRAV*DT;for(const v of W.vents)if(Math.abs(px[i]-v.x)<v.w/2&&py[i]<v.y&&py[i]>v.y-v.h){vy[i]-=(GRAV*2.2+(vy[i]>0?900:0))*DT;vx[i]*=.985;v.hit=W.t}
    const dx=W.pipe.x-px[i],dy=W.pipe.y-py[i],d=Math.hypot(dx,dy);if(d<34){vx[i]+=dx/d*1500*DT;vy[i]+=dy/d*1500*DT}
    const s=Math.hypot(vx[i],vy[i]);if(s>VMAX){vx[i]*=VMAX/s;vy[i]*=VMAX/s}ox[i]=px[i];oy[i]=py[i];px[i]+=vx[i]*DT;py[i]+=vy[i]*DT}
  /* drops push apart when crowded and cling a little when not (double density relaxation) */
  head.fill(-1);if(nxt.length<n)nxt=new Int32Array(n*2);for(let i=0;i<n;i++){const c=(cl(py[i]/HC|0,-1,HH-3)+1)*HW+cl(px[i]/HC|0,0,HW-1);nxt[i]=head[c];head[c]=i;W.c0=c}
  const N=[],Q=[];for(let i=0;i<n;i++){const cx=cl(px[i]/HC|0,0,HW-1),cy=cl(py[i]/HC|0,-1,HH-3)+1;let den=0,near=0,odd=0,even=0;N.length=0;Q.length=0;for(let b=Math.max(0,cy-1);b<=Math.min(HH-1,cy+1);b++)for(let a=Math.max(0,cx-1);a<=Math.min(HW-1,cx+1);a++)for(let j=head[b*HW+a];j>=0;j=nxt[j]){if(j===i)continue;const dx=px[j]-px[i],dy=py[j]-py[i],d2=dx*dx+dy*dy;if(d2>=HR*HR)continue;const q=1-Math.sqrt(d2)/HR;den+=q*q;near+=q*q*q;N.push(j);Q.push(q);
        if(kind[i]!==kind[j])odd++;else even++}
    /* a drop goes the way of the drops around it: a lot of goo spoils water, a stray bit is rinsed away */if(odd>even&&odd>1&&W.rnd()<.12)kind[i]=1-kind[i];
    const P=(den-1.7)*.16,PN=near*.34;let mx=0,my=0;for(let e=0;e<N.length;e++){const j=N[e],q=Q[e],dx=px[j]-px[i],dy=py[j]-py[i],d=Math.sqrt(dx*dx+dy*dy)||.01,D=cl((P*q+PN*q*q)*.5,-.25,.9),ux=dx/d*D,uy=dy/d*D;px[j]+=ux;py[j]+=uy;mx-=ux;my-=uy}px[i]+=mx;py[i]+=my}
  /* the ground */
  let calm=true;for(let i=0;i<n;i++){let ddx=px[i]-ox[i],ddy=py[i]-oy[i],L=Math.hypot(ddx,ddy);if(L>4.6){px[i]=ox[i]+ddx*4.6/L;py[i]=oy[i]+ddy*4.6/L}
    for(let k=0;k<3;k++){const s=solid(W,px[i],py[i]);if(s<=.32)break;let gx=solid(W,px[i]+2,py[i])-solid(W,px[i]-2,py[i]),gy=solid(W,px[i],py[i]+2)-solid(W,px[i],py[i]-2),g=Math.hypot(gx,gy);if(g<.02){px[i]=ox[i];py[i]=oy[i];break}const m=Math.min(3.2,(s-.3)*6);px[i]-=gx/g*m;py[i]-=gy/g*m}
    if(solid(W,px[i],py[i])>.62){px[i]=ox[i];py[i]=oy[i]}px[i]=cl(px[i],3,BW-3);py[i]=Math.min(py[i],BH-3);
    vx[i]=(px[i]-ox[i])/DT*.996;vy[i]=(py[i]-oy[i])/DT*.998;if(L>.55)calm=false}
  W.still=calm?W.still+DT:0;
  /* what the drops touch */
  for(let i=W.n-1;i>=0;i--){const x=px[i],y=py[i];
    if(Math.hypot(x-W.pipe.x,y-W.pipe.y)<12){if(kind[i]){W.bad++;say(W,'yuck');if(W.bad>=5&&!W.over){W.over='goo';say(W,'goo')}}else{W.got++;say(W,'glug');if(W.got>=W.need&&!W.over){W.over='win';say(W,'win')}}lose(W,i);continue}
    for(const o of W.oranges)if(!o.got&&Math.abs(x-o.x)<15&&Math.hypot(x-o.x,y-o.y)<15){o.hit=(o.hit||0)+1;if(o.hit>=4){o.got=kind[i]?2:1;say(W,kind[i]?'rot':'orange',o)}}
    for(const v of W.valves)if(!v.on&&Math.hypot(x-v.x,y-v.y)<17&&++v.hit>14){v.on=1;say(W,'valve',v)}
    if(W.mossN){const cx=Math.round(x/CS),cy=Math.round(y/CS);let hit=-1;for(let b=-2;b<=2&&hit<0;b++)for(let a=-2;a<=2;a++){const q=(cy+b)*GW+cx+a;if(cx+a>=0&&cx+a<GW&&cy+b>=0&&cy+b<GH&&W.moss[q]){hit=q;break}}
      if(hit>=0){if(kind[i]){let k=0;for(let b=-3;b<=3;b++)for(let a=-3;a<=3;a++){const q=hit+b*GW+a;if(W.moss[q]){W.moss[q]=0;W.mossN--;k++}}say(W,'burn',{x,y});W.dirty=1;if(W.rnd()<.35)lose(W,i);continue}
        else if(W.rnd()<.018){/* moss drinks a drop and grows */let g=0;for(let k=0;k<14&&g<3;k++){const a=Math.floor(W.rnd()*5)-2,b=Math.floor(W.rnd()*5)-2,q=hit+b*GW+a,X=hit%GW+a;if(X<1||X>=GW-1||q<0||q>=GW*GH||W.moss[q]||Math.max(W.dirt[q],W.rock[q],W.gate[q])>.5)continue;if(Math.hypot((q%GW)*CS-W.pipe.x,(q/GW|0)*CS-W.pipe.y)<22)continue;W.moss[q]=1;W.mossN++;g++}W.dirty=1;say(W,'moss',{x,y});lose(W,i);continue}}}}
  for(const v of W.valves)if(v.on&&v.on<2){v.on=Math.min(2,v.on+DT*1.6);for(const g of W.gates)if(g.c===v.c)g.open=v.on-1;gates(W);W.dirty=1}
  /* not enough left to fill the tub */
  if(!W.over&&W.got+W.kind.reduce((a,k)=>a+(k?0:1),0)+W.spouts.reduce((a,s)=>a+(s.k?0:s.left),0)<W.need){W.over='dry';say(W,'dry')}}
const oranges=W=>W.oranges.filter(o=>o.got===1).length;
