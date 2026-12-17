/* ===================== GRAINFALL: the simulation ===================== */
const K_S=0,K_P=1,K_L=2,K_G=3,K_F=4;
/* key, label, kind, density, colour, shade spread, flammability, wind mobility */
const ELS=[
['empty','Empty',K_G,0,[0,0,0],0,0,0],
['wall','Block',K_S,99,[128,128,128],6,0,0],
['sand','Powder',K_P,3,[226,190,128],24,.02,.35],
['water','Water',K_L,2,[50,90,255],12,0,.3],
['fire','Fire',K_F,.1,[255,110,30],0,0,1],
['seed','Seed',K_P,2.5,[150,230,90],26,.3,.55],
['gpow','G-Powder',K_P,2.8,[160,120,80],18,1,.4],
['fan','Fan',K_S,99,[120,130,255],6,0,0],
['ice','Ice',K_S,99,[180,230,255],16,0,0],
['sball','S-Ball',K_P,3,[255,120,200],20,0,.2],
['clone','Clone',K_S,99,[190,150,60],10,0,0],
['fworks','F-Works',K_P,2.8,[255,170,120],30,1,.4],
['oil','Oil',K_L,1.5,[120,70,40],10,.5,.3],
['c4','C-4',K_S,99,[236,228,190],8,1,0],
['stone','Stone',K_P,5,[140,136,130],26,0,.1],
['magma','Magma',K_L,4,[255,90,20],40,0,.1],
['virus','Virus',K_S,99,[190,70,220],40,.5,0],
['nitro','Nitro',K_L,1.8,[60,170,60],14,1,.3],
['ant','Ant',K_P,2,[170,80,50],20,.4,0],
['torch','Torch',K_S,99,[200,110,50],14,0,0],
['gas','Gas',K_G,.3,[160,150,110],16,1,1],
['soapy','Soapy',K_L,1.9,[230,230,245],10,0,.3],
['thunder','Thunder',K_F,.1,[255,255,120],0,0,0],
['metal','Metal',K_S,99,[150,150,170],12,0,0],
['bomb','Bomb',K_P,3,[110,110,120],14,1,.2],
['laser','Laser',K_F,.1,[120,255,255],0,0,0],
['acid','Acid',K_L,2.2,[150,255,60],22,0,.3],
['vine','Vine',K_S,99,[40,170,40],34,.12,0],
['salt','Salt',K_P,2.6,[245,245,240],12,0,.4],
['glass','Glass',K_S,99,[170,215,225],12,0,0],
['bird','Bird',K_P,1,[225,225,205],20,.5,0],
['mercury','Mercury',K_L,13,[190,195,205],18,0,.05],
['zap','Spark',K_F,.1,[255,255,190],0,0,0],
['fuse','Fuse',K_S,99,[150,110,90],14,1,0],
['cloud','Cloud',K_G,.15,[210,215,225],16,0,1],
['pump','Pump',K_S,99,[90,110,200],10,0,0],
/* made by reactions or set pieces */
['steam','Steam',K_G,.2,[196,206,224],20,0,1],
['smoke','Smoke',K_G,.25,[84,84,92],18,0,1],
['plant','Plant',K_S,99,[58,168,70],34,.08,0],
['ember','Ember',K_S,99,[210,72,20],40,0,0],
['ash','Ash',K_P,1.2,[172,168,162],24,0,1],
['brine','Salt water',K_L,2.3,[80,130,240],12,0,.3],
['wood','Wood',K_S,99,[134,84,44],24,.14,0],
['lamp','Lamp',K_S,99,[96,92,64],6,0,0],
['battery','Battery',K_S,99,[222,72,60],8,0,0],
['bubble','Bubble',K_G,.05,[220,240,255],0,0,1],
['rocket','Rocket',K_F,.1,[255,230,160],0,0,0],
['fspark','Firework',K_F,.1,[255,255,255],0,0,0],
['wheel','Wheel',K_S,99,[200,200,210],0,0,0]];
const E={},KEY=[],NAME=[],NE=ELS.length,K=new Uint8Array(NE),D=new Float32Array(NE),FLAM=new Float32Array(NE),MOB=new Float32Array(NE),CR=new Float32Array(NE),CG=new Float32Array(NE),CB=new Float32Array(NE),CV=new Float32Array(NE);
ELS.forEach((e,i)=>{E[e[0]]=i;KEY[i]=e[0];NAME[i]=e[1];K[i]=e[2];D[i]=e[3];CR[i]=e[4][0];CG[i]=e[4][1];CB[i]=e[4][2];CV[i]=e[5];FLAM[i]=e[6];MOB[i]=e[7]});
const SLIDE=new Float32Array(NE);for(const[k,v]of[['sand',1],['seed',.8],['gpow',1],['stone',.25],['ash',.9],['fworks',.9],['salt',1],['bomb',.4]])SLIDE[E[k]]=v;
const SPREAD=new Uint8Array(NE);for(const[k,v]of[['water',5],['oil',3],['magma',2],['acid',4],['nitro',3],['soapy',4],['mercury',3],['brine',5]])SPREAD[E[k]]=v;
const COND=new Uint8Array(NE);COND[E.metal]=1;COND[E.lamp]=1;COND[E.mercury]=1;
const EXPL=new Uint8Array(NE);EXPL[E.gpow]=4;EXPL[E.c4]=9;EXPL[E.nitro]=7;EXPL[E.bomb]=6;
const DIRD=new Uint8Array(NE);for(const k of['fan','sball','laser','ant','bird'])DIRD[E[k]]=1;
const FWC=[[255,80,80],[255,200,60],[90,255,120],[80,180,255],[220,110,255],[255,255,255],[255,140,40],[120,255,255]];
const DX8=[1,1,0,-1,-1,-1,0,1],DY8=[0,1,1,1,0,-1,-1,-1];
const dirOf=(dx,dy)=>{if(!dx&&!dy)return 0;const a=Math.atan2(dy,dx);return((Math.round(a/(Math.PI/4))%8)+8)%8};
const rnd=Math.random;
let W=0,H=0,N=0,T,Lf,Sh,Dr,Up,AX,AY,NX,NY,AW=0,AH=0,FR=1,BOOMN=0,DISC_ON=false,SIDE=0;const DSEEN={},EVQ=[],EXQ=[],BLASTS=[];
function disc(id){if(!DISC_ON||DSEEN[id])return;DSEEN[id]=1;EVQ.push(id)}
function initGrid(w,h){W=w;H=h;N=w*h;T=new Uint8Array(N);Lf=new Int16Array(N);Sh=new Uint8Array(N);Dr=new Uint8Array(N);Up=new Uint8Array(N);AW=Math.ceil(w/4);AH=Math.ceil(h/4);AX=new Float32Array(AW*AH);AY=new Float32Array(AW*AH);NX=new Float32Array(AW*AH);NY=new Float32Array(AW*AH);EXQ.length=0}
function lifeOf(t){switch(t){case E.fire:return 16+rnd()*26|0;case E.steam:return 480+rnd()*520|0;case E.smoke:return 60+rnd()*90|0;case E.ember:return 150+rnd()*170|0;case E.zap:return 4+rnd()*4|0;
  case E.laser:return 160;case E.virus:return 500+rnd()*500|0;case E.bubble:return 120+rnd()*200|0;case E.rocket:return 18+rnd()*22|0;case E.fspark:return 18+rnd()*26|0;case E.vine:return 40;case E.thunder:return 60;default:return 0}}
function set(p,t,d){T[p]=t;Lf[p]=lifeOf(t);Sh[p]=t===E.lamp?0:t===E.plant||t===E.vine?rnd()*240|0:rnd()*256|0;Dr[p]=d==null?(t===E.ant?(rnd()<.5?0:4):t===E.bird||t===E.sball?rnd()*8|0:0):d;Up[p]=FR}
function swap(p,q){let a=T[p];T[p]=T[q];T[q]=a;a=Lf[p];Lf[p]=Lf[q];Lf[q]=a;a=Sh[p];Sh[p]=Sh[q];Sh[q]=a;a=Dr[p];Dr[p]=Dr[q];Dr[q]=a;Up[p]=FR;Up[q]=FR}
const DX=[-1,0,1,-1,1,-1,0,1],DY=[-1,-1,-1,0,0,1,1,1];
function nbr(x,y){const k=rnd()*8|0,nx=x+DX[k],ny=y+DY[k];if(nx<0||ny<0||nx>=W||ny>=H)return -1;return ny*W+nx}
const inb=(x,y)=>x>=0&&y>=0&&x<W&&y<H;
/* ---------- air ---------- */
function airStep(){for(let j=0;j<AH;j++)for(let i=0;i<AW;i++){const a=j*AW+i,l=i>0?a-1:a,r=i<AW-1?a+1:a,u=j>0?a-AW:a,d=j<AH-1?a+AW:a;NX[a]=(AX[a]*4+AX[l]+AX[r]+AX[u]+AX[d])*.1215;NY[a]=(AY[a]*4+AY[l]+AY[r]+AY[u]+AY[d])*.1215}let t=AX;AX=NX;NX=t;t=AY;AY=NY;NY=t}
function airPush(x,y,vx,vy,r){const R=r/4+.8,cx=x/4,cy=y/4;for(let j=Math.max(0,cy-R|0);j<=Math.min(AH-1,cy+R);j++)for(let i=Math.max(0,cx-R|0);i<=Math.min(AW-1,cx+R);i++){const d=Math.hypot(i-cx,j-cy);if(d>R)continue;const f=1-d/R*.6,a=j*AW+i;AX[a]=Math.max(-6,Math.min(6,AX[a]+vx*f));AY[a]=Math.max(-6,Math.min(6,AY[a]+vy*f))}}
function airBurst(x,y,r,s){const R=r/4+2,cx=x/4,cy=y/4;for(let j=Math.max(0,cy-R|0);j<=Math.min(AH-1,cy+R);j++)for(let i=Math.max(0,cx-R|0);i<=Math.min(AW-1,cx+R);i++){const dx=i-cx,dy=j-cy,d=Math.hypot(dx,dy);if(d>R||d<.01)continue;const f=s*(1-d/R),a=j*AW+i;AX[a]=Math.max(-8,Math.min(8,AX[a]+dx/d*f));AY[a]=Math.max(-8,Math.min(8,AY[a]+dy/d*f))}}
function airAt(x,y){const i=Math.max(0,Math.min(AW-1,x>>2)),j=Math.max(0,Math.min(AH-1,y>>2)),a=j*AW+i;return[AX[a],AY[a]]}
function blow(p,x,y,t){const m=MOB[t];if(!m)return false;const a=(y>>2)*AW+(x>>2),vx=AX[a],vy=AY[a],ax=vx<0?-vx:vx,ay=vy<0?-vy:vy,s=ax+ay;if(s<.3||rnd()>s*m*.5)return false;
  let dx=0,dy=0;if(rnd()*s<ax)dx=vx>0?1:-1;else dy=vy>0?1:-1;const nx=x+dx,ny=y+dy;if(!inb(nx,ny))return false;const q=ny*W+nx,b=T[q];
  if(b===0||(b!==t&&K[b]===K_G&&K[t]!==K_S)){swap(p,q);return true}return false}
/* ---------- movement ---------- */
function sinkOK(t,b){if(b===0)return true;const kb=K[b];if(kb===K_S||kb===K_P)return false;if(D[b]>=D[t])return false;return kb!==K_L||rnd()<.45}
function fall(x,y,p,t){if(blow(p,x,y,t))return;if(y>=H-1)return;const q=p+W;if(sinkOK(t,T[q])){swap(p,q);return}
  if(SLIDE[t]&&rnd()<SLIDE[t]){const s=rnd()<.5?1:-1;for(let k=0;k<2;k++){const dx=k?-s:s,nx=x+dx;if(nx<0||nx>=W)continue;if(K[T[p+dx]]===K_S&&T[p+dx])continue;if(sinkOK(t,T[q+dx])){swap(p,q+dx);return}}}}
function flow(x,y,p,t){if(blow(p,x,y,t))return;if(t===E.magma&&rnd()<.45)return;if(t===E.mercury&&rnd()<.25)return;
  if(y<H-1){const q=p+W;if(sinkOK(t,T[q])){swap(p,q);return}const s=rnd()<.5?1:-1;for(let k=0;k<2;k++){const dx=k?-s:s,nx=x+dx;if(nx<0||nx>=W)continue;if(sinkOK(t,T[q+dx])&&T[p+dx]===0){swap(p,q+dx);return}}}
  const s=rnd()<.5?1:-1,sp=SPREAD[t];let best=-1;for(let k=1;k<=sp;k++){const nx=x+s*k;if(nx<0||nx>=W)break;const q=p+s*k,b=T[q];if(b===0){best=q;if(y<H-1&&T[q+W]===0)break}else if(K[b]!==K_S&&K[b]!==K_P&&D[b]<D[t]){best=q;break}else break}
  if(best>=0)swap(p,best)}
function riseOK(t,b){return b===0||(K[b]===K_G&&D[b]>D[t]&&b!==E.cloud)||(K[b]===K_L&&rnd()<.3)}
function rise(x,y,p,t){
  if(t===E.steam||t===E.smoke||t===E.bubble){if(--Lf[p]<=0){if(t===E.steam&&rnd()<.42){T[p]=E.water;Lf[p]=0;disc('rain')}else T[p]=0;return}
    if(t===E.steam&&rnd()<.25){const q=nbr(x,y);if(q>=0&&T[q]===E.ice&&rnd()<.3){T[p]=E.water;Lf[p]=0;disc('rain');return}}
    if(t===E.bubble&&y>0&&y<H-1&&T[p-W]===0&&K[T[p+W]]!==K_L&&rnd()<.03){T[p]=0;return}}
  if(t===E.cloud){if(blow(p,x,y,t))return;if(rnd()<.08){const s=rnd()<.5?1:-1;if(inb(x+s,y)&&T[p+s]===0)swap(p,p+s)}
    if(y<H-1&&T[p+W]===0){if(rnd()<.0015){T[p+W]=E.water;Lf[p+W]=0;Sh[p+W]=rnd()*256|0;Up[p+W]=FR;disc('rain')}else if(rnd()<.00004)set(p+W,E.thunder)}return}
  if(blow(p,x,y,t))return;if(t===E.gas&&rnd()<.5)return;
  const s=rnd()<.5?1:-1;if(y>0&&rnd()<.85){const q=p-W;if(riseOK(t,T[q])){swap(p,q);return}const nx=x+s;if(nx>=0&&nx<W&&riseOK(t,T[q+s])){swap(p,q+s);return}}
  const nx=x+s;if(nx>=0&&nx<W&&T[p+s]===0)swap(p,p+s)}
/* ---------- reactions ---------- */
function burnOut(q){T[q]=E.fire;Lf[q]=lifeOf(E.fire);Up[q]=FR}
function ignite(q,b){const x=q%W,y=q/W|0;
  if(EXPL[b]){T[q]=0;EXQ.push(x,y,EXPL[b]);return}
  switch(b){case E.wood:T[q]=E.ember;Lf[q]=lifeOf(E.ember);Up[q]=FR;break;
    case E.gas:T[q]=E.fire;Lf[q]=6+rnd()*8|0;Up[q]=FR;disc('whoosh');if(rnd()<.08)airBurst(x,y,6,.5);break;
    case E.oil:T[q]=E.fire;Lf[q]=26+rnd()*30|0;Up[q]=FR;break;
    case E.fworks:T[q]=E.rocket;Lf[q]=lifeOf(E.rocket);Sh[q]=rnd()*8|0;Up[q]=FR;break;
    case E.fuse:if(!Lf[q]){Lf[q]=30;Up[q]=FR}break;
    default:burnOut(q)}}
function hot(x,y,p,t){const zap=t===E.zap;
  if(--Lf[p]<=0){T[p]=(!zap&&rnd()<.12)?E.smoke:0;if(T[p])Lf[p]=lifeOf(E.smoke);return}
  for(let k=0;k<(zap?8:3);k++){const kk=zap?k:rnd()*8|0,nx=x+DX[kk],ny=y+DY[kk];if(!inb(nx,ny))continue;const q=ny*W+nx,b=T[q];if(!b||b===t)continue;
    if(b===E.water||b===E.brine){if(zap){if(Lf[q]<10)Lf[q]=18}else{T[p]=rnd()<.3?E.steam:E.smoke;Lf[p]=lifeOf(T[p]);disc('steam');if(rnd()<.02){T[q]=E.steam;Lf[q]=lifeOf(E.steam)}return}}
    else if(b===E.ice){if(rnd()<.12){T[q]=E.water;Lf[q]=0;disc('melt')}}
    else if(COND[b]&&zap){if(!Lf[q])Lf[q]=12}
    else if(FLAM[b]&&rnd()<FLAM[b]*(zap?4:1))ignite(q,b)}
  if(zap)return;if(blow(p,x,y,t))return;
  if(y>0&&rnd()<.5){const r=rnd(),q=p-W+(r<.4?0:r<.7?(x>0?-1:0):(x<W-1?1:0));if(T[q]===0)swap(p,q)}}
function ember(x,y,p){if(--Lf[p]<=0){if(rnd()<.6){T[p]=E.ash;disc('ash')}else{T[p]=E.smoke;Lf[p]=lifeOf(E.smoke)}return}
  const q=nbr(x,y);if(q<0)return;const b=T[q];
  if(b===0){if(rnd()<.06)burnOut(q)}else if(b===E.water){if(rnd()<.3){T[p]=E.wood;Lf[p]=0;T[q]=E.steam;Lf[q]=lifeOf(E.steam);disc('steam')}}
  else if(b===E.ice){if(rnd()<.1){T[q]=E.water;Lf[q]=0;disc('melt')}}else if(FLAM[b]&&rnd()<FLAM[b]*.7)ignite(q,b)}
function magma(x,y,p,t){for(let k=0;k<2;k++){const q=nbr(x,y);if(q<0)continue;const b=T[q];
    if(b===E.water||b===E.brine){if(rnd()<.3){T[q]=E.steam;Lf[q]=lifeOf(E.steam);disc('steam');if(rnd()<.18){T[p]=E.stone;Lf[p]=0;disc('stone');return}}}
    else if(b===E.sand){if(rnd()<.05){T[q]=E.glass;Sh[q]=rnd()*256|0;disc('glass')}}
    else if(b===E.ice){if(rnd()<.2){T[q]=E.water;Lf[q]=0;disc('melt')}}
    else if(b===0){if(q<p-1&&rnd()<.004)burnOut(q)}
    else if(FLAM[b]&&rnd()<FLAM[b]*.8)ignite(q,b)}
  flow(x,y,p,t)}
function acid(x,y,p,t){const q=nbr(x,y);if(q>=0){const b=T[q];if(b&&b!==E.acid&&b!==E.wall&&b!==E.glass&&b!==E.water&&b!==E.brine&&b!==E.clone&&b!==E.wheel&&K[b]<K_G&&rnd()<.12){T[q]=rnd()<.25?E.smoke:0;if(T[q])Lf[q]=lifeOf(E.smoke);disc('dissolve');if(rnd()<.16){T[p]=0;return}}}flow(x,y,p,t)}
function water(x,y,p,t){if(Lf[p]>0){const l=Lf[p]--;if(l>3)for(const k of[1,3,4,6]){const nx=x+DX[k],ny=y+DY[k];if(!inb(nx,ny))continue;const q=ny*W+nx,b=T[q];if((b===E.water||b===E.brine)&&Lf[q]<l-3){Lf[q]=l-3;Up[q]=FR}else if(b===E.ant||b===E.bird){T[q]=E.ash;disc('shock')}else if(COND[b]&&!Lf[q])Lf[q]=12}}
  if(t===E.brine&&rnd()<.1){const q=nbr(x,y);if(q>=0&&T[q]===E.ice&&rnd()<.2){T[q]=E.water;Lf[q]=0;disc('melt')}}flow(x,y,p,t)}
function seed(x,y,p,t){const q=nbr(x,y);if(q>=0&&T[q]===E.water){T[p]=E.plant;Lf[p]=24+rnd()*30|0;Sh[p]=rnd()*240|0;disc('plant');return}fall(x,y,p,t)}
function plant(x,y,p){const q=nbr(x,y);if(q<0)return;const b=T[q];
  if(b===E.water&&rnd()<.06){T[q]=E.plant;Lf[q]=Math.max(Lf[p],5);Sh[q]=rnd()*240|0;Up[q]=FR;return}
  if(Lf[p]>0&&rnd()<.05&&y>0){const r=rnd(),dx=r<.5?0:r<.75?-1:1,nx=x+dx;if(nx<0||nx>=W)return;const q2=p-W+dx;if(T[q2]===0){const l=Lf[p]-1;T[q2]=E.plant;Lf[q2]=l;Sh[q2]=rnd()*240|0;Up[q2]=FR;Lf[p]=rnd()<.15?Lf[p]-1:0;if(l===0&&rnd()<.35){Sh[q2]=255;disc('flower')}}}}
function vine(x,y,p){if(Lf[p]<=0||rnd()>.035)return;const r=rnd(),dx=r<.45?0:r<.72?-1:1,dy=r<.45?-1:r<.9?(rnd()<.5?-1:0):1,nx=x+dx,ny=y+dy;if(!inb(nx,ny))return;const q=ny*W+nx;if(T[q]!==0)return;
  T[q]=E.vine;Lf[q]=Lf[p]-1;Sh[q]=rnd()*240|0;Up[q]=FR;if(rnd()<.8)Lf[p]=0;disc('vine')}
function ice(x,y,p){const q=nbr(x,y);if(q<0)return;const b=T[q];
  if(b===E.water){if(rnd()<.022){T[q]=E.ice;Sh[q]=rnd()*256|0;disc('ice')}}
  else if(b===E.fire||b===E.magma||b===E.ember||b===E.torch||b===E.salt){if(rnd()<.08){T[p]=E.water;Lf[p]=0;disc('melt')}}
  else if(b===E.steam&&rnd()<.2){T[q]=E.water;Lf[q]=0}}
function salt(x,y,p,t){const q=nbr(x,y);if(q>=0&&T[q]===E.water&&rnd()<.25){T[q]=E.brine;disc('brine');if(rnd()<.5){T[p]=0;return}}fall(x,y,p,t)}
function cond(x,y,p,t){if(t===E.lamp&&Sh[p]>0)Sh[p]--;const l=Lf[p];if(!l)return;
  if(l===12){Lf[p]=11;if(t===E.lamp){Sh[p]=50;disc('lamp')}
    for(let k=0;k<8;k++){const nx=x+DX[k],ny=y+DY[k];if(!inb(nx,ny))continue;const q=ny*W+nx,b=T[q];if(!b)continue;
      if(COND[b]){if(!Lf[q])Lf[q]=12}else if(EXPL[b])ignite(q,b);else if(b===E.water||b===E.brine){if(Lf[q]<10)Lf[q]=16}else if(FLAM[b]&&rnd()<FLAM[b]*.6)ignite(q,b)}}
  else Lf[p]=l-1}
function battery(x,y,p){if(++Lf[p]<26)return;Lf[p]=0;for(let k of[1,3,4,6]){const nx=x+DX[k],ny=y+DY[k];if(!inb(nx,ny))continue;const q=ny*W+nx;if(COND[T[q]]&&!Lf[q]){Lf[q]=12;disc('spark')}}}
function clone(x,y,p){if(!Lf[p]){const q=nbr(x,y);if(q>=0){const b=T[q];if(b&&b!==E.clone&&b!==E.wall&&b!==E.zap&&b!==E.wheel){Lf[p]=b;disc('clone')}}return}
  if(rnd()<.25){const q=nbr(x,y);if(q>=0&&T[q]===0&&Lf[p]<NE)set(q,Lf[p])}}
function torch(x,y,p){if(y>0&&rnd()<.55){const r=rnd(),q=p-W+(r<.5?0:r<.75&&x>0?-1:x<W-1?1:0);if(T[q]===0)burnOut(q);else if(FLAM[T[q]]&&rnd()<.2)ignite(q,T[q])}}
function fan(x,y,p){const a=(y>>2)*AW+(x>>2),d=Dr[p];AX[a]=Math.max(-5,Math.min(5,AX[a]+DX8[d]*.09));AY[a]=Math.max(-5,Math.min(5,AY[a]+DY8[d]*.09))}
function pump(x,y,p){if(rnd()<.3)return;for(const k of[3,4,6]){const nx=x+DX[k],ny=y+DY[k];if(!inb(nx,ny))continue;const q=ny*W+nx;if(T[q]&&K[T[q]]===K_L){let ty=y;while(ty>0&&T[(ty-1)*W+x]===E.pump)ty--;if(ty<1)return;const top=(ty-1)*W+x;if(T[top]===0){swap(q,top);disc('pump')}return}}}
function fuse(x,y,p){const l=Lf[p];if(!l)return;Lf[p]=l-1;
  if(l===26){for(let k=0;k<8;k++){const nx=x+DX[k],ny=y+DY[k];if(!inb(nx,ny))continue;const q=ny*W+nx,b=T[q];if(b===E.fuse){if(!Lf[q])Lf[q]=30}else if(FLAM[b])ignite(q,b)}}
  if(rnd()<.15&&y>0&&T[p-W]===0)set(p-W,E.zap);if(l===1){T[p]=rnd()<.3?E.smoke:0;if(T[p])Lf[p]=lifeOf(E.smoke)}}
function virus(x,y,p){if(--Lf[p]<=0){T[p]=0;return}const q=nbr(x,y);if(q<0)return;const b=T[q];
  if(b&&b!==E.virus&&b!==E.wall&&b!==E.clone&&b!==E.glass&&b!==E.metal&&b!==E.wheel&&K[b]!==K_F&&K[b]!==K_G&&rnd()<.08){T[q]=E.virus;Lf[q]=lifeOf(E.virus);Sh[q]=rnd()*256|0;Up[q]=FR;disc('virus')}}
function sball(x,y,p){if(blow(p,x,y,E.sball))return;let d=Dr[p];const free=(a,b)=>{const nx=x+a,ny=y+b;return inb(nx,ny)&&T[ny*W+nx]===0};
  for(let s=0;s<2;s++){let dx=DX8[d],dy=DY8[d];if(!free(dx,dy)){if(dx&&free(-dx,dy))dx=-dx;else if(dy&&free(dx,-dy))dy=-dy;else{dx=-dx;dy=-dy;if(!free(dx,dy)){Dr[p]=dirOf(dx,dy);return}}d=dirOf(dx,dy)}
    const q=(y+dy)*W+x+dx;Dr[p]=d;swap(p,q);p=q;x+=dx;y+=dy}}
function laser(x,y,p){if(--Lf[p]<=0){T[p]=0;return}let d=Dr[p];for(let s=0;s<3;s++){const nx=x+DX8[d],ny=y+DY8[d];if(!inb(nx,ny)){T[p]=0;return}const q=ny*W+nx,b=T[q];
    if(b===0||K[b]===K_G){swap(p,q);p=q;x=nx;y=ny;continue}
    if(b===E.glass||b===E.metal||b===E.mercury){d=(d+4)%8;Dr[p]=d;continue}
    if(b===E.ice){T[q]=E.water;Lf[q]=0;disc('melt')}else if(b===E.water){if(rnd()<.3){T[q]=E.steam;Lf[q]=lifeOf(E.steam)}}else if(b===E.sand&&rnd()<.1){T[q]=E.glass;disc('glass')}else if(FLAM[b])ignite(q,b);
    T[p]=0;return}}
function thunder(x,y,p){for(let s=0;s<4;s++){const nx=x+((rnd()*3|0)-1),ny=y+1;if(!inb(nx,ny)){T[p]=E.zap;Lf[p]=4;return}const q=ny*W+nx,b=T[q];
    if(b===0||K[b]===K_G){T[p]=E.zap;Lf[p]=3+rnd()*3|0;T[q]=E.thunder;Lf[q]=60;Up[q]=FR;p=q;x=nx;y=ny;continue}
    if(COND[b]){Lf[q]=12;disc('spark')}else if(b===E.water||b===E.brine){Lf[q]=24;disc('shock')}else if(FLAM[b])ignite(q,b);else if(b===E.sand&&rnd()<.3){T[q]=E.glass;disc('glass')}
    T[p]=E.zap;Lf[p]=5;airBurst(x,y,4,.6);return}}
function burst(cx,cy,c){disc('firework');BOOMN++;for(let i=0;i<60;i++){const a=rnd()*Math.PI*2,d=rnd()*6,x=Math.round(cx+Math.cos(a)*d),y=Math.round(cy+Math.sin(a)*d);if(!inb(x,y))continue;const q=y*W+x;if(T[q]===0||(x===cx&&y===cy)){T[q]=E.fspark;Lf[q]=lifeOf(E.fspark);Sh[q]=(c+(rnd()<.25?1:0))&7;Dr[q]=dirOf(Math.round(Math.cos(a)*3),Math.round(Math.sin(a)*3));Up[q]=FR}}airBurst(cx,cy,10,.6)}
function rocket(x,y,p){if(--Lf[p]<=0||y<2){T[p]=0;burst(x,y,Sh[p]);return}const nx=x+(rnd()<.3?(rnd()*3|0)-1:0),ny=y-1;if(!inb(nx,ny)){T[p]=0;burst(x,y,Sh[p]);return}const q=ny*W+nx;
  if(T[q]===0||K[T[q]]===K_G){T[q]=E.rocket;Lf[q]=Lf[p];Sh[q]=Sh[p];Up[q]=FR;T[p]=E.fire;Lf[p]=4+rnd()*5|0}else{T[p]=0;burst(x,y,Sh[p])}}
function fspark(x,y,p){if(--Lf[p]<=0){T[p]=0;return}if(rnd()<.35)return;let d=Dr[p];if(rnd()<.15)d=2;const nx=x+DX8[d],ny=y+DY8[d];if(!inb(nx,ny)){T[p]=0;return}const q=ny*W+nx;if(T[q]===0)swap(p,q);else if(FLAM[T[q]]&&rnd()<.3)ignite(q,T[q])}
function ant(x,y,p){if(rnd()<.4)return;const d=Dr[p]===4?-1:1,solid=(xx,yy)=>{if(!inb(xx,yy))return true;const b=T[yy*W+xx];return b!==0&&K[b]<=K_P&&b!==E.ant};
  const below=solid(x,y+1),cling=solid(x-1,y)||solid(x+1,y);
  if(!below&&!cling){if(y<H-1&&(T[p+W]===0||K[T[p+W]]>=K_L))swap(p,p+W);return}
  const fx=x+d;if(inb(fx,y)&&T[y*W+fx]===0&&(solid(fx,y+1)||solid(fx+d,y)||solid(fx,y-1))){swap(p,y*W+fx);return}
  if(inb(x,y-1)&&T[p-W]===0&&solid(fx,y)){swap(p,p-W);return}
  if(inb(fx,y)){const b=T[y*W+fx];if(K[b]===K_P&&b!==E.ant&&b!==E.bird&&rnd()<.08){T[y*W+fx]=0;disc('ant');return}}
  if(rnd()<.3)Dr[p]=Dr[p]===4?0:4}
function bird(x,y,p){if(rnd()<.35)return;let d=Dr[p];if(rnd()<.06)d=(d+(rnd()<.5?1:7))%8;if(DY8[d]>0&&rnd()<.5)d=(d+4)%8;
  for(let s=0;s<3;s++){const nx=x+DX8[d],ny=y+DY8[d];if(inb(nx,ny)&&T[ny*W+nx]===0){Dr[p]=d;swap(p,ny*W+nx);return}d=(d+(rnd()<.5?2:6))%8}Dr[p]=d}
function explode(cx,cy,r){disc('boom');BOOMN++;BLASTS.push(cx,cy,r);const r2=r*r;
  for(let dy=-r;dy<=r;dy++){const y=cy+dy;if(y<0||y>=H)continue;for(let dx=-r;dx<=r;dx++){const x=cx+dx;if(x<0||x>=W)continue;const d2=dx*dx+dy*dy;if(d2>r2)continue;const q=y*W+x,b=T[q];
    if(COND[b]&&K[b]===K_S){if(!Lf[q]&&d2<r2*.8)Lf[q]=12;continue}if(b===E.wall||b===E.battery||b===E.clone||b===E.torch||b===E.wheel||b===E.fan||b===E.pump)continue;
    if(EXPL[b]){if(b!==E.gpow||rnd()<.22){T[q]=0;EXQ.push(x,y,EXPL[b]);continue}}
    if(b===E.water||b===E.brine){if(rnd()<.5){T[q]=E.steam;Lf[q]=lifeOf(E.steam)}continue}
    if(b===E.fworks){ignite(q,b);continue}
    const core=d2<r2*.45;if(core||!b||FLAM[b]||b===E.glass||K[b]===K_G){if(rnd()<.8){T[q]=E.fire;Lf[q]=5+rnd()*16|0;Sh[q]=0;Up[q]=FR}else T[q]=0}}}
  airBurst(cx,cy,r*2.4,1.2+r*.25)}
function step(){FR=FR===255?1:FR+1;airStep();BLASTS.length=0;
  for(let y=H-1;y>=0;y--){const lr=rnd()<.5,row=y*W;for(let i=0;i<W;i++){const x=lr?i:W-1-i,p=row+x,t=T[p];if(t===0||Up[p]===FR)continue;Up[p]=FR;
    switch(t){case E.sand:case E.gpow:case E.stone:case E.ash:case E.fworks:fall(x,y,p,t);break;
      case E.bomb:if(y>=H-1||(T[p+W]&&T[p+W]!==E.bomb&&K[T[p+W]]!==K_G)){T[p]=0;EXQ.push(x,y,6)}else fall(x,y,p,t);break;
      case E.water:case E.brine:water(x,y,p,t);break;
      case E.soapy:if(y>0&&T[p-W]===0&&rnd()<.06){const a=(y>>2)*AW+(x>>2);if(Math.abs(AX[a])+Math.abs(AY[a])>.3){set(p-W,E.bubble);disc('bubble')}}flow(x,y,p,t);break;
      case E.oil:case E.nitro:flow(x,y,p,t);break;
      case E.magma:magma(x,y,p,t);break;case E.acid:acid(x,y,p,t);break;case E.mercury:cond(x,y,p,t);flow(x,y,p,t);break;
      case E.seed:seed(x,y,p,t);break;case E.salt:salt(x,y,p,t);break;case E.steam:case E.smoke:case E.gas:case E.bubble:case E.cloud:rise(x,y,p,t);break;
      case E.fire:case E.zap:hot(x,y,p,t);break;case E.ember:ember(x,y,p);break;case E.plant:plant(x,y,p);break;case E.vine:vine(x,y,p);break;case E.ice:ice(x,y,p);break;
      case E.metal:case E.lamp:cond(x,y,p,t);break;case E.battery:battery(x,y,p);break;case E.clone:clone(x,y,p);break;case E.torch:torch(x,y,p);break;
      case E.fan:fan(x,y,p);break;case E.pump:pump(x,y,p);break;case E.fuse:fuse(x,y,p);break;case E.virus:virus(x,y,p);break;case E.sball:sball(x,y,p);break;
      case E.laser:laser(x,y,p);break;case E.thunder:thunder(x,y,p);break;case E.rocket:rocket(x,y,p);break;case E.fspark:fspark(x,y,p);break;case E.ant:ant(x,y,p);break;case E.bird:bird(x,y,p);break}}}
  let guard=0;while(EXQ.length&&guard++<400){const r=EXQ.pop(),y=EXQ.pop(),x=EXQ.pop();explode(x,y,r)}EXQ.length=0;
  if(SIDE===1){for(let x=0;x<W;x++){T[x]=0;T[(H-1)*W+x]=0}for(let y=0;y<H;y++){T[y*W]=0;T[y*W+W-1]=0}}}
/* ---------- drawing ---------- */
function render(u,bg){const fr=FR,air=bg===2;for(let p=0;p<N;p++){const t=T[p];let r,g,b;
  if(t===0){r=0;g=0;b=0;if(air){const y=p/W|0,x=p-y*W,a=(y>>2)*AW+(x>>2),v=Math.abs(AX[a])+Math.abs(AY[a]);if(v>.05){const k=Math.min(90,v*30);r=k*.2;g=k*.45;b=k}}}
  else{const s=(Sh[p]-128)/128*CV[t];r=CR[t]+s;g=CG[t]+s;b=CB[t]+s;
    switch(t){case E.fire:{const l=Math.min(1,Lf[p]/26);r=255;g=70+l*170;b=l*l*70;break}
      case E.zap:case E.thunder:r=255;g=255;b=200;break;
      case E.ember:{const f=(Sh[p]+fr*7)&63;r=190+f;g=50+f*.8;b=14;break}
      case E.magma:{const f=(Sh[p]+fr*2)&127;r=235+f*.15;g=70+f*.6;b=18;break}
      case E.lamp:if(Sh[p]>0){const k=Sh[p]/50;r=120+135*k;g=110+130*k;b=60+90*k}break;
      case E.metal:case E.mercury:if(Lf[p]>=10){r=255;g=250;b=170}else if(Lf[p]>0){r=210;g=206;b=160}break;
      case E.water:case E.brine:if(Lf[p]>0){const k=Math.min(1,Lf[p]/20);r+=(255-r)*k;g+=(255-g)*k;b+=(200-b)*k}else{const f=((Sh[p]>>3)+fr)&31;if(f<2){r+=30;g+=30;b+=20}}break;
      case E.plant:case E.vine:if(Sh[p]===255){r=244;g=116;b=178}break;
      case E.clone:if(Lf[p]&&Lf[p]<NE){r=(r+CR[Lf[p]])*.5;g=(g+CG[Lf[p]])*.5;b=(b+CB[Lf[p]])*.5}break;
      case E.fuse:if(Lf[p]){const f=(fr*9+Sh[p])&63;r=255;g=120+f*2;b=40}break;
      case E.virus:{const f=(Sh[p]+fr*3)&63;r=150+f;g=50;b=180+f;break}
      case E.fspark:{const c=FWC[Sh[p]&7],l=Math.min(1,Lf[p]/20);r=c[0]*l;g=c[1]*l;b=c[2]*l;break}
      case E.rocket:r=255;g=240;b=200;break;
      case E.steam:{const l=Math.min(1,Lf[p]/300);r*=.45+.55*l;g*=.45+.55*l;b*=.45+.55*l;break}
      case E.smoke:{const l=Math.min(1,Lf[p]/80);r*=l;g*=l;b*=l;break}
      case E.bubble:r=170;g=200;b=230;break}}
  u[p]=0xff000000|((b<0?0:b>255?255:b)<<16)|((g<0?0:g>255?255:g)<<8)|(r<0?0:r>255?255:r)}}
/* ---------- counting, saving ---------- */
function count(t,x0,y0,x1,y1){let n=0;x0=x0==null?0:Math.max(0,x0);y0=y0==null?0:Math.max(0,y0);x1=x1==null?W-1:Math.min(W-1,x1);y1=y1==null?H-1:Math.min(H-1,y1);for(let y=y0;y<=y1;y++)for(let x=x0,p=y*W+x0;x<=x1;x++,p++)if(T[p]===t)n++;return n}
function dots(){let n=0;for(let p=0;p<N;p++)if(T[p])n++;return n}
const OLDIDS=['empty','wall','sand','water','oil','fire','wood','seed','plant','gpow','c4','gas','steam','smoke','ice','magma','stone','glass','acid','metal','battery','lamp','clone','torch','ember','ash','zap'];
function encode(){const out=[];let i=0;while(i<N){const t=T[i];let n=1;while(i+n<N&&T[i+n]===t&&Dr[i+n]===Dr[i]&&n<1e6&&!(t===E.clone&&Lf[i+n]!==Lf[i]))n++;out.push(t);let v=n;while(v>=128){out.push(128|(v&127));v>>=7}out.push(v);if(t===E.clone)out.push(Lf[i]&255);if(DIRD[t])out.push(Dr[i]);i+=n}
  let s='';const b=new Uint8Array(out);for(let k=0;k<b.length;k+=8192)s+=String.fromCharCode.apply(null,b.subarray(k,k+8192));return 'GF2.'+W+'x'+H+'.'+btoa(s)}
function decode(code){const m=/^GF([12])\.(\d+)x(\d+)\.([A-Za-z0-9+/=]+)$/.exec(String(code).trim());if(!m)return null;const v2=m[1]==='2',w=+m[2],h=+m[3];if(!w||!h||w*h>4e6)return null;
  const old=v=>E[OLDIDS[v]]||0;const s=atob(m[4]),t=new Uint8Array(w*h),cl=new Uint8Array(w*h),dr=new Uint8Array(w*h);let i=0,k=0;
  while(k<s.length&&i<w*h){let ty=s.charCodeAt(k++),v=0,sh=0,c;do{c=s.charCodeAt(k++);v|=(c&127)<<sh;sh+=7}while(c&128&&k<s.length);let cv=0,dv=0;
    if(!v2){if(ty===22)cv=old(s.charCodeAt(k++));ty=old(ty)}else{if(ty===E.clone)cv=s.charCodeAt(k++);if(DIRD[ty])dv=s.charCodeAt(k++)}
    if(ty>=NE)return null;for(let j=0;j<v&&i<w*h;j++){t[i]=ty;cl[i]=cv;dr[i]=dv;i++}}
  return{w,h,t,cl,dr}}
function loadInto(g){for(let y=0;y<H;y++){const sy=Math.min(g.h-1,(y+.5)*g.h/H|0);for(let x=0;x<W;x++){const sx=Math.min(g.w-1,(x+.5)*g.w/W|0),i=sy*g.w+sx,p=y*W+x,t=g.t[i];if(t){set(p,t,g.dr[i]);if(t===E.clone)Lf[p]=g.cl[i]}else{T[p]=0;Lf[p]=0}}}AX.fill(0);AY.fill(0)}
