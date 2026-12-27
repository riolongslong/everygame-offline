/* Pool's table and balls, with no page code, so node can play it (src/pool/*.js).
   Units: the cloth is 50 wide and 100 long between the cushion noses. A ball is {id,x,y,vx,vy,rx,ry,s,c,in}:
   v is how it moves, r how fast its underside rolls (r equal to v is a ball rolling cleanly; the difference is skid), s is side.
   Everything moves in ticks of 1/120 s, cut finer the faster the balls go, so a shot ends the same on a slow phone and a fast one. */
const TW=50,TL=100,R=1.35,TICK=1/120,MAXV=230,ROLL=10.5,SKID=80;
/* cushion noses stop this far from a corner, and this far each side of the middle */
const CJ=3.75,MJ=3.05,CD=1.15;
/* holes: x, y, how near a ball's middle comes before it drops. Corners sit just off the cloth; middles further out, so a ball running along the side goes past */
const POCKETS=[[-.7,-.7,2.55],[TW+.7,-.7,2.55],[-1.5,TL/2,2.2],[TW+1.5,TL/2,2.2],[-.7,TL+.7,2.55],[TW+.7,TL+.7,2.55]];
/* where to aim a ball so that it drops */
const MOUTH=[[.55,.55],[TW-.55,.55],[-.3,TL/2],[TW+.3,TL/2],[.55,TL-.55],[TW-.55,TL-.55]];
/* cushions as lines: nose, then a slanted jaw at each end */
const WALLS=(()=>{const w=[],add=(ax,ay,bx,by,ja,jb,nx,ny)=>{const L=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/L,uy=(by-ay)/L;w.push([ax,ay,bx,by],[ax,ay,ax-ux*ja+nx*2.4,ay-uy*ja+ny*2.4],[bx,by,bx+ux*jb+nx*2.4,by+uy*jb+ny*2.4])},h=TL/2,c=1.75,m=.8;
  add(CJ,0,TW-CJ,0,c,c,0,-1);add(CJ,TL,TW-CJ,TL,c,c,0,1);
  for(const[x,n]of[[0,-1],[TW,1]]){add(x,CJ,x,h-MJ,c,m,n,0);add(x,h+MJ,x,TL-CJ,m,c,n,0)}return w})();

function rackBalls(seed){let q=(seed||1)*48271%2147483647;const rnd=()=>(q=q*48271%2147483647)/2147483647;
  const b=[{id:0,x:TW/2,y:TL*.78,vx:0,vy:0,rx:0,ry:0,s:0,c:'white',in:false}],order=['red','yel','red','yel','black','red','red','yel','yel','red','yel','red','yel','yel','red'];
  /* a hair's gap between balls, never quite the same twice, as on a real table */
  let k=0,id=1;const d=2*R+.2,apex=TL*.27;
  for(let row=0;row<5;row++)for(let i=0;i<=row;i++)b.push({id:id++,x:TW/2+(i-row/2)*d+(rnd()-.5)*.2*1.2,y:apex-row*d*.8661+(rnd()-.5)*.2*1.2,vx:0,vy:0,rx:0,ry:0,s:0,c:order[k++],in:false});
  return b}

/* hit the white: angle, power 0 to 1, across -1 to 1 (left to right on the ball), up -1 to 1 (bottom to top). brk: the first shot of a game hits harder, or the pack hardly opens */
function strikeBall(c,a,p,sx,sy,brk){const v=Math.max(.03,Math.min(1,p))*MAXV*(brk?1.6:1),x=Math.cos(a),y=Math.sin(a),f=sy*1.65;c.vx=x*v;c.vy=y*v;c.rx=x*v*f;c.ry=y*v*f;c.s=(sx||0)*Math.min(v,130)*.8}

/* one tick. on: {hit(a,b,speed), rail(ball,speed), pot(ball,pocket)} */
function tick(B,on){let m=0;for(const b of B)if(!b.in){const v=b.vx*b.vx+b.vy*b.vy;if(v>m)m=v}
  const n=Math.max(1,Math.min(10,Math.ceil(Math.sqrt(m)*TICK/.22))),h=TICK/n;for(let i=0;i<n;i++)sub(B,h,on)}
function sub(B,h,on){
  for(const b of B){if(b.in)continue;let v=Math.hypot(b.vx,b.vy);
    if(!v&&!b.rx&&!b.ry)continue;
    /* skidding: the cloth drags the ball and its spin towards each other, two parts to five */
    const ux=b.vx-b.rx,uy=b.vy-b.ry,u=Math.hypot(ux,uy);
    if(u>.01){const d=Math.min(SKID*h,u*2/7),kx=ux/u*d,ky=uy/u*d;b.vx-=kx;b.vy-=ky;b.rx+=kx*2.5;b.ry+=ky*2.5}
    v=Math.hypot(b.vx,b.vy);const w=Math.max(0,v-ROLL*h);if(v>0){const f=w/v;b.vx*=f;b.vy*=f;if(u<=.02){b.rx=b.vx;b.ry=b.vy}else{b.rx*=f;b.ry*=f}}
    if(w<.05&&Math.hypot(b.rx,b.ry)<.6){b.vx=b.vy=b.rx=b.ry=b.s=0}
    if(b.s)b.s=Math.abs(b.s)<.2?0:b.s*(1-.35*h);
    b.x+=b.vx*h;b.y+=b.vy*h;
    if(b.x>R+.1&&b.x<TW-R-.1&&b.y>R+.1&&b.y<TL-R-.1)continue;
    let gone=-1;for(let i=0;i<6;i++){const q=POCKETS[i];if((b.x-q[0])**2+(b.y-q[1])**2<q[2]*q[2]){gone=i;break}}
    if(gone<0&&(b.x<-2.2||b.x>TW+2.2||b.y<-2.2||b.y>TL+2.2||b.x!==b.x)){let bd=1e9;POCKETS.forEach((q,i)=>{const d=(b.x-q[0])**2+(b.y-q[1])**2;if(d<bd){bd=d;gone=i}});if(gone<0)gone=0}
    if(gone>=0){b.in=true;b.fx=b.vx;b.fy=b.vy;b.vx=b.vy=b.rx=b.ry=b.s=0;on.pot(b,gone);continue}
    for(const q of WALLS){const ex=q[2]-q[0],ey=q[3]-q[1],t=Math.max(0,Math.min(1,((b.x-q[0])*ex+(b.y-q[1])*ey)/(ex*ex+ey*ey))),nx0=b.x-q[0]-ex*t,ny0=b.y-q[1]-ey*t,d=Math.hypot(nx0,ny0);if(d>=R||!d)continue;
      const nx=nx0/d,ny=ny0/d,vn=b.vx*nx+b.vy*ny;b.x+=nx*(R-d);b.y+=ny*(R-d);if(vn>=0)continue;
      /* off the cushion: most of the speed back, side turns into a kick along the rail, and the forward roll is mostly rubbed off */
      const tx=-ny,ty=nx,vt=b.vx*tx+b.vy*ty,sp=-vn,e=.86-.1*Math.min(1,sp/150),kick=Math.max(-sp*.8,Math.min(sp*.8,b.s*.55)),nt=vt*.95+kick;b.vx=nx*sp*e+tx*nt;b.vy=ny*sp*e+ty*nt;b.s*=.45;b.rx=b.vx*.75;b.ry=b.vy*.75;on.rail(b,sp)}
  }
  for(let i=0;i<B.length;i++){const a=B[i];if(a.in)continue;const am=a.vx||a.vy;for(let j=i+1;j<B.length;j++){const c=B[j];if(c.in||!am&&!c.vx&&!c.vy)continue;
    let dx=c.x-a.x,dy=c.y-a.y,d2=dx*dx+dy*dy;if(d2>=4*R*R||!d2)continue;
    /* step back to the moment they touched, so the ball goes where the aiming line says */
    const wx=a.vx-c.vx,wy=a.vy-c.vy,ww=wx*wx+wy*wy,dot=dx*wx+dy*wy;let back=0;
    if(dot>0&&ww>1){const q=dot*dot-ww*(d2-4*R*R);if(q>0)back=Math.min(h,Math.max(0,(-dot+Math.sqrt(q))/ww))}
    a.x-=a.vx*back;a.y-=a.vy*back;c.x-=c.vx*back;c.y-=c.vy*back;dx=c.x-a.x;dy=c.y-a.y;const d=Math.hypot(dx,dy)||1,nx=dx/d,ny=dy/d,rel=wx*nx+wy*ny;
    if(rel>0){const k=rel*.975;a.vx-=k*nx;a.vy-=k*ny;c.vx+=k*nx;c.vy+=k*ny;
      /* a struck ball picks its roll up at once, which keeps the table lively */const g=k*.55;a.rx-=g*nx;a.ry-=g*ny;c.rx+=g*nx;c.ry+=g*ny;on.hit(a,c,rel)}
    a.x+=a.vx*back;a.y+=a.vy*back;c.x+=c.vx*back;c.y+=c.vy*back;
    const ox=c.x-a.x,oy=c.y-a.y,o=Math.hypot(ox,oy);if(o<2*R&&o){const g=(2*R-o)/2/o;a.x-=ox*g;a.y-=oy*g;c.x+=ox*g;c.y+=oy*g}}}
}
const still=B=>{for(const b of B)if(!b.in&&(b.vx||b.vy||b.rx||b.ry))return false;return true};
const copyBalls=B=>B.map(b=>({id:b.id,x:b.x,y:b.y,vx:0,vy:0,rx:0,ry:0,s:0,c:b.c,in:b.in}));

/* play a shot out on a copy. Returns the balls and what happened, in the same words the rules use */
function imagine(B,sh,limit){const Q=copyBalls(B),o={balls:Q,first:null,potted:[],cueIn:false,rails:0,before:0};strikeBall(Q[0],sh.a,sh.p,sh.sx||0,sh.sy||0,sh.brk);
  const on={hit(a,b){if(!o.first&&(a.id===0||b.id===0))o.first=a.id===0?b:a},rail(b){if(b.id)(b.rl=1);if(o.first)o.rails++;else o.before++},pot(b,i){if(b.id===0)o.cueIn=true;else{o.potted.push(b);if(b.rl)o.banked=true}b.at=i}};
  let n=0;const L=limit||2400;while(n++<L&&!still(Q))tick(Q,on);o.t=n*TICK;return o}
if(typeof module!=='undefined')module.exports={TW,TL,R,TICK,MAXV,ROLL,POCKETS,MOUTH,WALLS,CJ,MJ,CD,rackBalls,strikeBall,tick,still,copyBalls,imagine};
