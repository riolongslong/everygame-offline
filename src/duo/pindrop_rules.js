/* Ten-pin bowling with solid pins: no page code, metres and seconds. x across, y up, z down the lane from the foul line; the head pin stands at z = 18.29.
   bowl(up, throw, rec) rolls one ball at the pins that are up (bits) and says which are left. Only + - * / and square roots in here, so every phone works out the very same shot. */
const LZ=18.29,LW=.525,BR=.108,PIN_H=.381,PCOM=.147,DECK=19.42,SPOT=[];for(let r=0;r<4;r++)for(let i=0;i<=r;i++)SPOT.push([(i-r/2)*.3048,LZ+r*.264]);
/* a pin is a stack of balls [height, radius]; standing up it rests on the rim of its base */
const PROF=[[.030,.0285],[.062,.047],[.098,.0585],[.125,.0600],[.158,.0545],[.192,.043],[.226,.031],[.262,.0245],[.300,.0275],[.336,.0325],[.349,.0322]].map(p=>[p[0]-PCOM,p[1]]),RIM=[[1,0],[.7071,.7071],[0,1],[-.7071,.7071],[-1,0],[-.7071,-.7071],[0,-1],[.7071,-.7071]].map(([a,b])=>[a*.0258,-PCOM,b*.0258]);
const PM=1.5,PIT=.0165,PIA=.0026,BM=6.4,BI=.4*BM*BR*BR;
function mkBody(pin,x,y,z){return{pin,x,y,z,vx:0,vy:0,vz:0,wx:0,wy:0,wz:0,a:0,b:0,c:0,d:1,im:1/(pin?PM:BM),on:!pin,ax:0,ay:1,az:0,q:0}}
/* where a pin's own up points */
function axis(o){o.ax=2*(o.a*o.b-o.d*o.c);o.ay=1-2*(o.a*o.a+o.c*o.c);o.az=2*(o.b*o.c+o.d*o.a)}
function turn3(o,x,y,z){const tx=2*(o.b*z-o.c*y),ty=2*(o.c*x-o.a*z),tz=2*(o.a*y-o.b*x);return[x+o.d*tx+o.b*tz-o.c*ty,y+o.d*ty+o.c*tx-o.a*tz,z+o.d*tz+o.a*ty-o.b*tx]}
/* how it spins when pushed: I^-1 times a twist */
function iInv(o,x,y,z){if(!o.pin)return[x/BI,y/BI,z/BI];const k=(x*o.ax+y*o.ay+z*o.az)*(1/PIA-1/PIT);return[x/PIT+o.ax*k,y/PIT+o.ay*k,z/PIT+o.az*k]}
const cr=(a,b,c,x,y,z)=>[b*z-c*y,c*x-a*z,a*y-b*x];
function effM(A,B,ra,rb,n){let k=A.im+(B?B.im:0),c=cr(...ra,...n),i=iInv(A,...c),d=cr(...i,...ra);k+=d[0]*n[0]+d[1]*n[1]+d[2]*n[2];if(B){c=cr(...rb,...n);i=iInv(B,...c);d=cr(...i,...rb);k+=d[0]*n[0]+d[1]*n[1]+d[2]*n[2]}return 1/k}
function push3(A,B,ra,rb,n,j){A.vx+=n[0]*j*A.im;A.vy+=n[1]*j*A.im;A.vz+=n[2]*j*A.im;let c=cr(...ra,n[0]*j,n[1]*j,n[2]*j),i=iInv(A,...c);A.wx+=i[0];A.wy+=i[1];A.wz+=i[2];if(B){B.vx-=n[0]*j*B.im;B.vy-=n[1]*j*B.im;B.vz-=n[2]*j*B.im;c=cr(...rb,n[0]*j,n[1]*j,n[2]*j);i=iInv(B,...c);B.wx-=i[0];B.wy-=i[1];B.wz-=i[2]}}
function relV(A,B,ra,rb){let x=A.vx+A.wy*ra[2]-A.wz*ra[1],y=A.vy+A.wz*ra[0]-A.wx*ra[2],z=A.vz+A.wx*ra[1]-A.wy*ra[0];if(B){x-=B.vx+B.wy*rb[2]-B.wz*rb[1];y-=B.vy+B.wz*rb[0]-B.wx*rb[2];z-=B.vz+B.wx*rb[1]-B.wy*rb[0]}return[x,y,z]}
/* the throw: x where the ball starts, v speed, d sideways for each metre forward, s side spin (how hard it hooks, left is minus) */
function bowl(up,m,rec){const h=1/360,P=SPOT.map((s,i)=>up>>i&1?mkBody(1,s[0],PCOM,s[1]):null),b=mkBody(0,m.x,BR,.05),n0=Math.sqrt(1+m.d*m.d);b.vz=m.v/n0;b.vx=m.v*m.d/n0;b.wx=b.vz/BR*.55;b.wz=-m.s;let gut=0,t=0,still=0,first=0;const fr=[],hits=[];const all=[b,...P.filter(Boolean)];
 for(let n=0;n<3400;n++){t=n*h;/* nothing near the pins yet: only the ball needs working out */
  for(const o of all){if(!o.on)continue;o.vy-=9.81*h}
  /* oil for the first two thirds, then dry boards that let the spin bite */
  const C=[],deckY=(x,z)=>z>DECK||x>LW+.02||x<-LW-.02?-.45:0;
  if(!gut&&b.z<LZ+.9&&(b.x>LW||b.x<-LW)){gut=b.x>0?1:-1;b.wx=b.wy=b.wz=0;if(b.z<LZ-.3)hits.push([n,3,.6])}
  if(gut&&b.z<LZ+1.1){b.x+=(gut*.655-b.x)*.05;b.y+=(.03-b.y)*.08;b.vy=0;b.vx*=.9}
  else{const fy=deckY(b.x,b.z);if(b.y-BR<fy+.0005)C.push([b,null,[0,-BR,0],0,[0,1,0],fy+BR-b.y,fy<0?.5:b.z<11.5?.035:.19,fy<0?.2:0])}
  for(let i=0;i<all.length;i++){const A=all[i];if(A.pin&&A.on){const fy=deckY(A.x,A.z);axis(A);if(A.y<fy+.27){if(A.ay>.86)for(const r of RIM){const w=turn3(A,...r),dy=fy-(A.y+w[1]);if(dy>-.0004)C.push([A,null,w,0,[0,1,0],dy,.32,.3])}
      if(A.ay<.995)for(const[k,r]of PROF){const dy=fy+r-(A.y+A.ay*k);if(dy>-.0004)C.push([A,null,[A.ax*k,A.ay*k-r,A.az*k],0,[0,1,0],dy,.32,.38])}}
     /* side walls and the cushion at the back */
     for(const[k,r]of[PROF[3],PROF[9]]){const x=A.x+A.ax*k,z=A.z+A.az*k;if(x>.77-r)C.push([A,null,[A.ax*k+r,A.ay*k,A.az*k],0,[-1,0,0],x+r-.77,.2,.5]);else if(x<-.77+r)C.push([A,null,[A.ax*k-r,A.ay*k,A.az*k],0,[1,0,0],-.77+r-x,.2,.5]);if(z>20.15-r)C.push([A,null,[A.ax*k,A.ay*k,A.az*k+r],0,[0,0,-1],z+r-20.15,.4,.12])}}
   for(let j=i+1;j<all.length;j++){const B=all[j];if(!A.on&&!B.on)continue;if(!A.pin&&gut&&b.z<DECK)continue;const dx=A.x-B.x,dy=A.y-B.y,dz=A.z-B.z,far=A.pin?.4:.34;if(dx*dx+dy*dy+dz*dz>far*far)continue;if(A.pin)axis(A);axis(B);let bd=-1e-4,best=null;
     if(!A.pin){for(const[k,r]of PROF){const x=dx-B.ax*k,y=dy-B.ay*k,z=dz-B.az*k,q=Math.sqrt(x*x+y*y+z*z)||1e-6,d=BR+r-q;if(d>bd){bd=d;const N=[x/q,y/q,z/q];best=[A,B,N.map(c=>-c*BR),[B.ax*k+N[0]*r,B.ay*k+N[1]*r,B.az*k+N[2]*r],N,d,.12,.55]}}if(best)C.push(best)}
     else{let bk=0,bq=0,bd2=0,bx=0,by=0,bz=0;for(let p=0;p<11;p++){const k=PROF[p][0],r=PROF[p][1],ex=dx+A.ax*k,ey=dy+A.ay*k,ez=dz+A.az*k,al=ex*B.ax+ey*B.ay+ez*B.az,o2=ex*ex+ey*ey+ez*ez-al*al;if(o2>(r+.061)*(r+.061))continue;for(let q=0;q<11;q++){const k2=PROF[q][0],s=r+PROF[q][1],q2=o2+(al-k2)*(al-k2);if(q2>=s*s)continue;const w=s-Math.sqrt(q2);if(w>bd2){bd2=w;bk=p;bq=q;bx=ex-B.ax*k2;by=ey-B.ay*k2;bz=ez-B.az*k2}}}
      if(bd2>0){const k=PROF[bk][0],r=PROF[bk][1],k2=PROF[bq][0],r2=PROF[bq][1],q=Math.sqrt(bx*bx+by*by+bz*bz)||1e-6,N=[bx/q,by/q,bz/q];C.push([A,B,[A.ax*k-N[0]*r,A.ay*k-N[1]*r,A.az*k-N[2]*r],[B.ax*k2+N[0]*r2,B.ay*k2+N[1]*r2,B.az*k2+N[2]*r2],N,bd2,.18,.62])}}}}
  for(const c of C){const[A,B,ra,rb,N]=c;if(A&&!A.on){A.on=true}if(B&&!B.on)B.on=true;const v=relV(A,B,ra,rb),vn=v[0]*N[0]+v[1]*N[1]+v[2]*N[2];c.m=effM(A,B,ra,rb,N);c.j=0;c.f=0;c.t=Math.max(vn<-.35?-vn*c[7]:0,Math.min(.8,Math.max(0,c[5]-.0008)*70));if(B&&vn<-.5){if(!first)first=n;hits.push([n,A.pin?2:1,Math.min(1,-vn/6)])}}
  for(let it=0;it<9;it++)for(const c of C){const[A,B,ra,rb,N]=c;let v=relV(A,B,ra,rb),vn=v[0]*N[0]+v[1]*N[1]+v[2]*N[2],j=(c.t-vn)*c.m,o=c.j;c.j=Math.max(0,o+j);j=c.j-o;if(j)push3(A,B,ra,rb,N,j);
    v=relV(A,B,ra,rb);vn=v[0]*N[0]+v[1]*N[1]+v[2]*N[2];const tx=v[0]-vn*N[0],ty=v[1]-vn*N[1],tz=v[2]-vn*N[2],tl=Math.sqrt(tx*tx+ty*ty+tz*tz);if(tl>1e-5){const T=[-tx/tl,-ty/tl,-tz/tl];if(!c.g)c.g=effM(A,B,ra,rb,T);let f=tl*c.g;const mx=c.j*c[6];if(c.f+f>mx)f=mx-c.f;if(f>0){c.f+=f;push3(A,B,ra,rb,T,f)}}}
  let mv=0;for(const o of all){if(!o.on)continue;o.x+=o.vx*h;o.y+=o.vy*h;o.z+=o.vz*h;if(o.pin){o.wx*=.9992;o.wy*=.9985;o.wz*=.9992}const a=o.wx*h/2,B=o.wy*h/2,c=o.wz*h/2,qa=o.a,qb=o.b,qc=o.c,qd=o.d;o.a=qa+a*qd+B*qc-c*qb;o.b=qb+B*qd+c*qa-a*qc;o.c=qc+c*qd+a*qb-B*qa;o.d=qd-a*qa-B*qb-c*qc;const l=1/Math.sqrt(o.a*o.a+o.b*o.b+o.c*o.c+o.d*o.d);o.a*=l;o.b*=l;o.c*=l;o.d*=l;
    if(o.pin){const e=o.vx*o.vx+o.vy*o.vy+o.vz*o.vz+.004*(o.wx*o.wx+o.wy*o.wy+o.wz*o.wz);if(e<.0012){if(++o.q>70){o.on=false;o.vx=o.vy=o.vz=o.wx=o.wy=o.wz=0;o.q=0}}else o.q=0;if(o.y>-.2)mv+=o.on?1:0}}
  if(b.z>19.9){b.vz*=.8;b.vx*=.95;if(b.z>20.04)b.z=20.04}
  if(rec&&n%6===0)fr.push([[q3(b.x),q3(b.y),q3(b.z),q3(b.a),q3(b.b),q3(b.c),q3(b.d)],P.map(o=>o&&[q3(o.x),q3(o.y),q3(o.z),q3(o.a),q3(o.b),q3(o.c),q3(o.d)])]);
  if(b.z>LZ+1.3&&!mv||n>1500&&b.vz<.05&&!mv){if(++still>60)break}else still=0}
 let left=0;P.forEach((o,i)=>{if(!o)return;axis(o);if(o.ay>.94&&o.y>.12)left|=1<<i});return{left,fr,hits,gut,t}}
/* ---------- the score: rolls is what each ball knocked down ---------- */
function card(R,N){const F=[];let i=0,tot=0;for(let f=0;f<N;f++){const a=R[i],b=R[i+1],c=R[i+2],last=f===N-1,o={r:[],s:null,done:false};if(a==null){F.push(o);continue}if(last){o.r=R.slice(i,i+3);const three=a===10||a+b===10;o.done=three?c!=null:b!=null;if(o.done)o.s=tot+=o.r.reduce((x,y)=>x+y,0);F.push(o);i+=3}else if(a===10){o.r=[10];o.done=true;if(c!=null&&b!=null)o.s=tot+=10+b+c;else tot=NaN;F.push(o);i++}else{o.r=b==null?[a]:[a,b];o.done=b!=null;if(b!=null){if(a+b===10){if(c!=null)o.s=tot+=10+c;else tot=NaN}else if(tot===tot)o.s=tot+=a+b}F.push(o);i+=2}if(o.s!==o.s)o.s=null}return F}
const pinCount=m=>{let n=0;for(;m;m&=m-1)n++;return n};
const totalOf=(R,N)=>{let i=0,t=0;for(let f=0;f<N&&R[i]!=null;f++){const a=R[i],b=R[i+1]||0,c=R[i+2]||0;if(f===N-1){t+=a+b+c;break}if(a===10){t+=10+b+c;i++}else{t+=a+b+(a+b===10?c:0);i+=2}}return t};
