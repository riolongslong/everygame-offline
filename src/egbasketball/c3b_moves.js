/* =================== THE PLAYERS: RECORDED MOVEMENT ===================
   Real basketball, recorded (moves.js; made by moment/build_moves.py). Ten times a second each player looks through the whole library for the
   moment that best fits how he is moving now and where his feet are, and flows into it ("motion matching"). The game still decides where he is and
   what he does; the recordings only decide how it looks. Jump shots, free throws and layups are whole recorded tracks (MV.T).
   posePlayer (c3_anim.js) works out the older, drawn pose first: it is still used in the air, for dunks, screens and celebrations, and for any hand that must be somewhere. */
const MV=(()=>{const D=window.EBMOVE;if(!D||!T3)return null;const s=atob(D.d),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const n=D.n,dv=new DataView(u.buffer),ST=u.length/n,Q=new Float32Array(n*68),A=new Float32Array(n*6),con=new Uint8Array(n);
  for(let i=0;i<n;i++){let o=i*ST;for(let b=0;b<17;b++){const w=dv.getUint32(o,true);o+=4;const big=w>>>30,v=[(w>>>20)&1023,(w>>>10)&1023,w&1023].map(x=>(x/1023-.5)*2*.70711);let l=0,k=0;for(let j=0;j<4;j++)if(j!==big){Q[i*68+b*4+j]=v[k];l+=v[k]*v[k];k++}Q[i*68+b*4+big]=Math.sqrt(Math.max(0,1-l))}
    const a=i*6;A[a]=dv.getInt16(o,true)/1000;A[a+1]=dv.getInt8(o+2)/100;A[a+2]=dv.getInt8(o+3)/100;A[a+3]=dv.getInt16(o+4,true)/500;A[a+4]=dv.getInt16(o+6,true)/500;A[a+5]=dv.getInt8(o+8)/12;con[i]=u[o+9]}
  /* what is compared: speed now and shortly, where both feet are and how they move, how low he is, how he turns, and where his hands are (without that the arms snapped at every change) */
  const NF=24,F=[new Float32Array(n*NF),new Float32Array(n*NF)],rv=(q,x,y,z)=>{const[a,b,c,w]=q,tx=2*(b*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-b*x);return[x+w*tx+b*tz-c*ty,y+w*ty+c*tx-a*tz,z+w*tz+a*ty-b*tx]},foot=(i,s)=>{const g=b=>Array.from(Q.subarray(i*68+b*4,i*68+b*4+4)),h=rv(g(0),s?-.36:.36,-.05,0),t=rv(g(s?14:11),0,-TH,0),k=rv(g(s?15:12),0,-SH,0),a=i*6;return[A[a+1]+h[0]+t[0]+k[0],A[a]+h[1]+t[1]+k[1],A[a+2]+h[2]+t[2]+k[2]]};
  const hand=(i,s)=>{const g=b=>Array.from(Q.subarray(i*68+b*4,i*68+b*4+4)),u=s?8:5,v=[rv(g(0),0,.4,0),rv(g(1),0,.55,0),rv(g(2),s?-.74:.74,.75,0),rv(g(u),0,-UA,0),rv(g(u+1),0,-FA,0)];return[0,1,2].map(k=>v.reduce((a,x)=>a+x[k],0))},WH=.34;
  const end=new Int32Array(n),tag=new Uint8Array(n);for(const[s0,l,t]of D.c)for(let i=s0;i<s0+l;i++){end[i]=s0+l-1;tag[i]=t}for(const k in D.t)for(let i=D.t[k].s;i<D.t[k].s+D.t[k].n;i++)end[i]=D.t[k].s+D.t[k].n-1;
  const WV=.17,WF=.75,WD=.05;for(let i=0;i<n;i++){const at=(j)=>{/* the speed j frames on, seen from the way he faces now */const e=Math.min(end[i],i+j);let a=0;for(let k=i;k<e;k++)a+=A[k*6+5]/D.fps;const x=A[e*6+3],z=A[e*6+4],c=Math.cos(a),s=Math.sin(a);return[x*c+z*s,-x*s+z*c]},v0=at(0),v1=at(4),v2=at(8),p=[foot(i,0),foot(i,1)],hd=[hand(i,0),hand(i,1)],e=Math.min(end[i],i+1),b=e-1<0?0:e-1,p1=[foot(e,0),foot(e,1)],p0=[foot(b,0),foot(b,1)],fv=s=>[(p1[s][0]-p0[s][0])*D.fps,(p1[s][2]-p0[s][2])*D.fps];
    for(const m of[0,1]){const g=m?-1:1,L=m?1:0,R=m?0:1,lv=fv(L),rv2=fv(R);F[m].set([v0[0]*g*WV,v0[1]*WV,v1[0]*g*WV,v1[1]*WV,v2[0]*g*WV*.8,v2[1]*WV*.8,p[L][0]*g*WF,p[L][1]*WF,p[L][2]*WF,p[R][0]*g*WF,p[R][1]*WF,p[R][2]*WF,lv[0]*g*WD,lv[1]*WD,rv2[0]*g*WD,rv2[1]*WD,A[i*6]*.8,A[i*6+5]*g*.12,hd[L][0]*g*WH,hd[L][1]*WH,hd[L][2]*WH,hd[R][0]*g*WH,hd[R][1]*WH,hd[R][2]*WH],i*NF)}}
  return{n,fps:D.fps,Q,A,con,F,NF,end,tag,T:D.t}})();
const MSW=[0,1,2,3,4,8,9,10,5,6,7,14,15,16,11,12,13],mQ=T3&&Array.from({length:17},()=>new T3.Quaternion()),mP=T3&&Array.from({length:17},()=>V()),mb_=T3&&new T3.Bone(),mq=T3&&new T3.Quaternion(),mr=T3&&new T3.Quaternion(),mI=T3&&new T3.Quaternion(),mA=T3&&V(),mB=T3&&V(),mC=T3&&V(),mD=T3&&V();
const mvSpd=i=>hyp(MV.A[i*6+3],MV.A[i*6+4]);
/* the best moment for him now. want: 1 without the ball, 2 defending, 4 with it */
function mvFind(M,q,want){const F=MV.F,N=MV.NF,n=MV.n,tg2=MV.tag,end=MV.end;let bc=1e9,bi=0,bm=0;for(let m=0;m<2;m++){const f=F[m];for(let i=0;i<n;i++){const t=tg2[i];if(!t||end[i]-i<6)continue;let c=(t&want?0:1.1)+(((i>>4)*7+M.sd*13+m*5)%11)*.012;const o=i*N;for(let k=0;k<6;k++){const d=f[o+k]-q[k];c+=d*d}if(c>=bc)continue;for(let k=6;k<N;k++){const d=f[o+k]-q[k];c+=d*d}if(c<bc){bc=c;bi=i;bm=m}}}return[bi,bm,bc]}
/* go to another moment: what is left of the old pose melts away over a fifth of a second */
function mvJump(M,i,m){M.i=i;M.m=m;M.jt=0;M.keep=true}
function mvSample(M){const i0=Math.floor(M.i),e=MV.end[Math.min(MV.n-1,i0)],i1=Math.min(e,i0+1),k=M.i-i0,Q=MV.Q,A=MV.A,m=M.m,g=m?-1:1;for(let b=0;b<17;b++){const s=(m?MSW[b]:b)*4,a=i0*68+s,c=i1*68+s;let x=Q[a],y=Q[a+1],z=Q[a+2],w=Q[a+3],X=Q[c],Y=Q[c+1],Z=Q[c+2],W2=Q[c+3];if(x*X+y*Y+z*Z+w*W2<0){X=-X;Y=-Y;Z=-Z;W2=-W2}x+=(X-x)*k;y+=(Y-y)*k;z+=(Z-z)*k;w+=(W2-w)*k;mQ[b].set(x,m?-y:y,m?-z:z,w).normalize()}
  const a=i0*6,c=i1*6;M.y=A[a]+(A[c]-A[a])*k;M.x=(A[a+1]+(A[c+1]-A[a+1])*k)*g;M.z=A[a+2]+(A[c+2]-A[a+2])*k;const cn=MV.con[i0];M.con=m?(cn>>1&1)|(cn&1)<<1:cn}
/* p's recorded pose for this moment goes over the drawn one in the bones. o: {w how much of it to use, want, track, frame, mir, arm:[left,right] hands that must be where the drawn pose has them, look} */
function mvPose(p,f,C,dt,vx,vz,o){const M=f.M||(f.M={i:0,m:0,jt:9,w:0,aw:[0,0],off:mQ.map(()=>new T3.Quaternion()),out:mQ.map(()=>new T3.Quaternion()),oy:0,y0:0,ox:[0,0],oz:[0,0],fy:[0,0],lk:[null,null],q:new Float32Array(MV.NF),ts:Math.random()*.1,lv:[0,0],av:[0,0],sd:(p.num|0)+(p.team==='them'?7:0),new:true,tr:null});
  if(dt>0){M.jt+=dt;const kA=1-Math.exp(-dt*9);M.av[0]+=(clamp((vx-M.lv[0])/dt,-45,45)-M.av[0])*kA;M.av[1]+=(clamp((vz-M.lv[1])/dt,-45,45)-M.av[1])*kA;M.lv[0]=vx;M.lv[1]=vz}
  const sp=hyp(vx,vz);
  if(o.track){const T=MV.T[o.track],fr=clamp(T.s+o.frame,T.s,T.s+T.n-1.01),mi=o.mir?1:0;if(M.tr!==o.track||M.m!==mi){M.tr=o.track;mvJump(M,fr,mi)}else M.i=fr}
  else if(dt>0||M.new){const was=M.tr;M.tr=null;const i=Math.floor(M.i),cs=mvSpd(i);M.i+=dt*MV.fps*(sp>1.5&&cs>1.5?clamp(sp/cs,.72,1.4):sp<1.2&&cs<1.6?.75:1);const over=was||M.new||MV.end[i]-M.i<3;M.ts-=dt;
    if(over||M.ts<=0){M.ts=.09+Math.random()*.03;const N=MV.NF,fq=MV.F[M.m],j=Math.min(MV.end[i],Math.floor(M.i))*N,q=M.q;for(let k=0;k<N;k++)q[k]=fq[j+k];const f1=.2,f2=.36,cl=(a,b)=>{const l=hyp(a,b);return l>18.5?18.5/l:1};let x1=vx+M.av[0]*f1,z1=vz+M.av[1]*f1,x2=vx+M.av[0]*f2,z2=vz+M.av[1]*f2,c1=cl(x1,z1),c2=cl(x2,z2);q[0]=vx*.17;q[1]=vz*.17;q[2]=x1*c1*.17;q[3]=z1*c1*.17;q[4]=x2*c2*.136;q[5]=z2*c2*.136;q[16]=(o.low||3.05)*.8;q[17]=0;
      const[bi,bm,bc]=mvFind(M,q,o.want);let cur=1e9;if(!over&&MV.tag[i]){cur=MV.tag[i]&o.want?0:1.1;for(let k=0;k<N;k++){const d=fq[j+k]-q[k];cur+=d*d}}if(over||bc<cur*(M.jt<.28?.4:.62)-.05&&(Math.abs(bi-M.i)>4||bm!==M.m))mvJump(M,bi,bm)}M.new=false}
  mvSample(M);
  // melt out of the old pose
  if(M.keep){M.keep=false;if(M.has)for(let b=0;b<17;b++)M.off[b].copy(M.out[b]).multiply(mq.copy(mQ[b]).invert());else M.off.forEach(q=>q.identity());M.oy=M.has?M.y0-M.y:0}
  const kd=(o.track?21:15)*M.jt,dk=kd<9?(1+kd)*Math.exp(-kd):0;const ka=(o.track?21:10)*M.jt,da=ka<9?(1+ka)*Math.exp(-ka):0;/* the arms take longer over it */if(da>.01)for(let b=0;b<17;b++){mr.copy(mI).slerp(M.off[b],b>4&&b<11?da:dk);mQ[b].premultiply(mr)}M.y+=M.oy*dk;for(let b=0;b<17;b++)M.out[b].copy(mQ[b]);M.y0=M.y;M.has=true;
  // how much is recorded, how much drawn
  const go=(a,b,r)=>a+clamp(b-a,-dt*r,dt*r);M.w=dt>0?go(M.w,o.w,o.w<M.w?8:5):M.w;for(const s of[0,1])M.aw[s]=dt>0?go(M.aw[s],o.arm[s],o.arm[s]>M.aw[s]?7:4.5):M.aw[s];const w=ez(M.w);if(w<=0){M.lk[0]=M.lk[1]=null;return}
  M.sw=(M.sw||0)+clamp((o.sw||0)-(M.sw||0),-dt*4,dt*4);M.st=(M.st||0)+((o.stoop||0)-(M.st||0))*(1-Math.exp(-dt*7));
  if(M.st>.01){/* with the ball he is down over it: hips back, chest forward, eyes still up */mq.setFromAxisAngle(mA.set(1,0,0),M.st*.56);for(const b of[1,2,5,6,7,8,9,10])mQ[b].premultiply(mq)}
  const B=f.bones;if(w<1)for(let b=0;b<17;b++)if(b<5||b>10){mq.copy(mQ[b]);mQ[b].copy(B[b].quaternion).slerp(mq,w)}
  // eyes where they should be
  mQ[4].slerp(B[4].quaternion,.62);mQ[3].slerp(B[3].quaternion,.3);
  const at=(j,x,y,z,out)=>out.set(x,y,z).applyQuaternion(mQ[j]).add(mP[j]);mP[0].set(lerp(C[0],M.x,w),lerp(C[1],M.y-M.st*.42,w),lerp(C[2],M.z-M.st*.18,w));at(0,0,.4,0,mP[1]);at(1,0,.55,0,mP[2]);at(2,0,1,0,mP[3]);at(3,0,.27,.02,mP[4]);
  /* running arms: elbows bent, each hand going with the opposite foot. They are worked out from the feet, not taken from the recordings, most of which are of people with a ball */
  let sw=0;if(M.sw>.01){const fz=s=>{const i=s?14:11;mA.set(0,-TH,0).applyQuaternion(mQ[i]);mB.set(0,-SH,0).applyQuaternion(mQ[i+1]);return mA.z+mB.z},v=clamp((fz(0)-fz(1))/2.5,-1,1);M.sv=M.sv==null?v:M.sv+(v-M.sv)*(1-Math.exp(-dt*22));sw=M.sv}else M.sv=null;
  for(const s of[0,1]){const sg=s?-1:1,i=s?8:5,ai=s?PZ.rx:PZ.lx,aw=1-(1-ez(M.aw[s]))*w;let hy=0;{mA.set(0,-UA,0).applyQuaternion(mQ[i]);mB.set(0,-FA,0).applyQuaternion(mQ[i+1]);hy=mP[2].y+.75+mA.y+mB.y}const up=clamp((lerp(hy,C[ai+1],aw)-5)/2.2,0,1);at(2,sg*(.74-up*.1),.75+up*.2+C[37]*aw,up*.04,mP[i]);
    if(M.sw>.01&&aw<1){const v=sw*(s?1:-1),fw=Math.max(0,v),bk=Math.max(0,-v),k=M.sw;at(2,sg*(.82-fw*.4+bk*.06),lerp(-.32,.42,(v+1)/2)-Math.abs(v)*.05,.42+fw*.72-bk*.98,mD);mC.copy(mP[i]).add(mA).add(mB).lerp(mD,k);mD.set(0,0,-1).applyQuaternion(mQ[i]);pl.set(sg*.22,-.45,-1).applyQuaternion(mQ[2]);mD.lerp(pl.normalize(),k);
      ik(mP[i],mC,UA,FA,mD,mA,mB);_e.copy(_p);aim(mb_,mP[i],mA,-_e.x,-_e.y,-_e.z);mQ[i].copy(mb_.quaternion);aim(mb_,mA,mB,-_e.x,-_e.y,-_e.z);mQ[i+1].copy(mb_.quaternion);mQ[i+2].slerp(mQ[i+1],k);mA.sub(mP[i]);mB.set(0,-FA,0).applyQuaternion(mQ[i+1])}
    if(aw>0){/* the hand travels in a straight line between where the recording and the drawn pose have it; the elbow is worked out from that (turning the arms themselves can flip them the long way round) */
      const el=C[s?36:35];pl.set(sg*lerp(.75,.12,el),lerp(-.55,-.45,el)-up*.1,lerp(-.75,up>.4?.65:-.35,el));if(up>.5&&el<.5)pl.set(sg*.9,-.1,.35);mC.copy(mP[i]).add(mA).add(mB);mC.x=lerp(mC.x,C[ai],aw);mC.y=lerp(mC.y,C[ai+1],aw);mC.z=lerp(mC.z,C[ai+2],aw);mD.set(0,0,-1).applyQuaternion(mQ[i]).lerp(pl.normalize(),aw);
      ik(mP[i],mC,UA,FA,mD,mA,mB);_e.copy(_p);aim(mb_,mP[i],mA,-_e.x,-_e.y,-_e.z);mQ[i].copy(mb_.quaternion);aim(mb_,mA,mB,-_e.x,-_e.y,-_e.z);mQ[i+1].copy(mb_.quaternion);mQ[i+2].slerp(B[i+2].quaternion,aw)}
    /* whatever asked for it, no hand ever jumps: it can only travel as fast as a quick hand does */
    at(i,0,-UA,0,mP[i+1]);at(i+1,0,-FA,0,mP[i+2]);const H=M.hp||(M.hp=[null,null]),L=H[s],e=mP[i+2];if(L&&dt>0){const l=Math.hypot(e.x-L[0],e.y-L[1],e.z-L[2]),mx=(p.shoot>0||o.air||p.reach?46:30)*dt;if(l>mx&&l<9){const k=mx/l;mC.set(L[0]+(e.x-L[0])*k,L[1]+(e.y-L[1])*k,L[2]+(e.z-L[2])*k);mD.set(0,0,-1).applyQuaternion(mQ[i]);ik(mP[i],mC,UA,FA,mD,mA,mB);_e.copy(_p);aim(mb_,mP[i],mA,-_e.x,-_e.y,-_e.z);mQ[i].copy(mb_.quaternion);aim(mb_,mA,mB,-_e.x,-_e.y,-_e.z);mQ[i+1].copy(mb_.quaternion);at(i,0,-UA,0,mP[i+1]);at(i+1,0,-FA,0,mP[i+2])}}
    if(dt>0||!L)H[s]=[mP[i+2].x,mP[i+2].y,mP[i+2].z]}
  // feet: a planted foot stays exactly where it is on the floor
  const c=Math.cos(p.yaw),sn=Math.sin(p.yaw),sc=f.size,air=o.air;for(const s of[0,1]){const sg=s?-1:1,i=s?14:11;at(0,sg*.36,-.05,0,mP[i]);at(i,0,-TH,0,mP[i+1]);at(i+1,0,-SH,0,mP[i+2]);const F0=mP[i+2];F0.y+=M.st*.42*w;
    let wx=p.x+(F0.x*c+F0.z*sn)*sc,wz=p.y+(-F0.x*sn+F0.z*c)*sc;const on=(M.con>>s&1)&&!air&&w>.6;let L=M.lk[s];if(on){if(!L)L=M.lk[s]=[wx+M.ox[s],wz+M.oz[s]];let dx=L[0]-wx,dz=L[1]-wz;const l=hyp(dx,dz);if(l>.5){/* too far behind: let it slip the rest of the way */const k=Math.max(.5/l,Math.min(1,hyp(M.ox[s],M.oz[s])/l*(1-dt*9)));dx*=k;dz*=k;L[0]=wx+dx;L[1]=wz+dz}M.ox[s]=dx;M.oz[s]=dz}else{M.lk[s]=null;const k=Math.exp(-dt*13);M.ox[s]*=k;M.oz[s]*=k}
    const ox=M.ox[s]/sc,oz=M.oz[s]/sc;mC.set(F0.x+(ox*c-oz*sn),F0.y,F0.z+(ox*sn+oz*c));if(!air){let lo=9;for(const z of[-.31,.68]){mA.set(0,-.33,z).applyQuaternion(mQ[i+2]);lo=Math.min(lo,mC.y+mA.y)}M.fy[s]+=((lo<0?lo:on&&lo<.3?lo*.8:0)-M.fy[s])*(1-Math.exp(-dt*22));mC.y-=lo<0?Math.min(lo,M.fy[s]):M.fy[s]}else M.fy[s]=0
    pl.set(0,0,1).applyQuaternion(mQ[i]);ik(mP[i],mC,TH,SH,pl,mA,mB);mD.set(0,0,1).applyQuaternion(mQ[i]);aim(mb_,mP[i],mA,mD.x,mD.y,mD.z);mQ[i].copy(mb_.quaternion);mD.set(0,0,1).applyQuaternion(mQ[i+1]);aim(mb_,mA,mB,mD.x,mD.y,mD.z);mQ[i+1].copy(mb_.quaternion);mP[i+1].copy(mA);mP[i+2].copy(mB)}
  for(let b=0;b<17;b++){B[b].position.copy(mP[b]);B[b].quaternion.copy(mQ[b])}}
/* what he is doing decides how much of the recording is used, which hands are spoken for, and whether it is one of the shots */
function mvFor(p,f,C,dt,now,z){const k=p.shotK,ak=z.ak,ft=now-(p.relT??-9),pt=now-(p.passT??-9),cel=p.cele&&now>p.cele.t&&now<(p.cele.until??1e9),o={w:1,arm:[0,0],want:p.def?2:z.has?4:1,air:z.air,low:z.guard?2.72:z.drib?2.95:3.12};
  const shot=p.shoot>0?k:ft<.62&&p.relK&&!z.has?p.relK:'';
  if(shot==='jump'){const T=S.ph==='ft'||S.shot&&S.shot.ft&&S.shot.p===p?'ft':'jump',R=MV.T[T].r;o.track=T;o.frame=p.shoot>0?p.shoot*R:R+ft*MV.fps;return mvPose(p,f,C,dt,z.vx,z.vz,o)}
  if(shot==='lay'){const h=(p.shoot>0?p.sHand:p.relH)||1,R=MV.T.lay.r;o.track='lay';o.mir=h<0;o.frame=p.shoot>0?p.shoot*R:R+ft*MV.fps;const a=p.shoot>0?1:clamp(1-ft/.3,0,1);o.arm=p.shoot>0&&p.shoot<.42?[1,1]:h>0?[0,a]:[a,0];return mvPose(p,f,C,dt,z.vx,z.vz,o)}
  /* up for a rebound, at a shot, or to the rim: a recorded leap, spread over however long he is really in the air. The hands go where the ball is */
  const leapT=(T,h,arm,w)=>{const Q=MV.T[T],u=clamp(.5-(p.vz||0)/(p.v0||10)/2,0,1);o.track=T;o.mir=h<0;o.frame=z.air?lerp(Q.a[0],Q.a[1],u):z.ac&&z.ac.k==='shot'?Q.a[0]-3+3*clamp((p.shoot||0)/.34,0,1):Q.a[0]-1;o.arm=arm;o.w=w;return mvPose(p,f,C,dt,z.vx,z.vz,o)};
  if(p.shoot>0&&k==='dunk'&&p.dunkTy!==4&&!(p.hang>now)){const h=p.sHand||1;return leapT('lay',1,p.dunkTy===0?[1,1]:[.35,1],p.dunkTy>1?.7:1)}
  if(ak==='contest'&&(z.air||p.def)&&p.z>0){const l=z.ac.hand?z.ac.hand<0:(p.num&1)===1;return leapT('lay',l?-1:1,z.ac.two?[1,1]:l?[1,0]:[0,1],1)}
  if(ak==='board'&&z.air)return leapT('jump',1,[1,1],1);
  if(z.air&&!shot&&!ak&&!z.has&&!(p.hang>now)&&!(p.shoot>0))return leapT('jump',1,[0,0],1);
  if(shot||z.air||p.hang>now||z.screen||z.boxing||p.back>now||p.seal>now||cel||p.fall!=null&&now-p.fall<1.9||p.stumble>now||ak==='board')o.w=0;
  else if(z.mvA)o.w=.55;
  if(z.drib){const h=p.hsw?(now-p.hsw.t)/HSW[p.hsw.k]:9,left=p.hsw?(h<.4?p.hsw.h<0:p.hand<0):z.mvA?z.bl>.05:(p.hand||1)<0,g=!z.mvA&&p.dNear<5&&p.spd<8;/* the other arm keeps his man off when he is close */o.arm=left?[1,g?1:0]:[g?1:0,1];if(!z.mvA)o.stoop=clamp(1-(p.spd-2)/10,.12,1)}else if(z.has||pt<.34||S.ball.ps&&S.ball.ps.to===p||p.contest||ak==='contest'||p.hu||p.reach||p===S.me&&S.callT&&now-S.callT<.9)o.arm=[1,1];
  if(o.w&&!z.air)o.sw=clamp((z.vz-6)/4.5,0,1)*(z.mvA?0:1);if(p.hsw&&p.hsw.k==='legs')o.w=Math.min(o.w,.5);
  mvPose(p,f,C,dt,z.vx,z.vz,o)}
