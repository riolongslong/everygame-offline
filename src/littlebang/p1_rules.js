/* Little Bang: the rules, with no page code. Balls in a jar; two alike that touch become the next one up.
   A ball: x,y, px,py (where it was a step ago), l its size (0-10; -1 is a rock, which never merges but cracks when a merge happens beside it), a its turn, t its age, id.
   A game must come out the same from the same seed and drops, so nothing here uses Math.random or the clock. */
const R=[11,15.5,21,27,34,42,51,61,72,84,97],RK=19,JH=430,LINE=74,DROPY=34,LV={easy:{w:326,max:3,next:2,nudge:4,rock:0,line:1},normal:{w:304,max:4,next:1,nudge:3,rock:0,line:1},hard:{w:272,max:4,next:1,nudge:2,rock:13,line:0}};
const rad=b=>b.l<0?RK:R[b.l];
function rng(S){S.r=S.r+0x6D2B79F5|0;let t=Math.imul(S.r^S.r>>>15,1|S.r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
function newGame(seed,lvl){const S={r:seed|0,lvl,w:LV[lvl].w,b:[],q:[],n:0,score:0,best:0,id:1,t:0,hot:0,over:false,ev:[],nudge:LV[lvl].nudge,chain:0,chT:0,wait:0,made:{}};while(S.q.length<3)S.q.push(pick(S));return S}
/* small ones come up more often */
function pick(S){S.n++;const L=LV[S.lvl];if(L.rock&&S.n>8&&S.n%L.rock===0)return-1;const u=rng(S),m=Math.min(L.max,1+Math.floor(S.n/3));return Math.min(m,Math.floor(u*u*(m+1.6)))}
const clampX=(S,x,l)=>{const r=l<0?RK:R[l];return Math.max(r+1,Math.min(S.w-r-1,x))};
function drop(S,x){if(S.over||S.wait>0)return false;const l=S.q.shift();x=clampX(S,x,l);S.b.push({x,y:DROPY,px:x,py:DROPY-1.2,l,a:0,t:0,id:S.id++});S.q.push(pick(S));S.wait=.45;return true}
const H=1/120;
function step(S){S.t+=H;if(S.wait>0)S.wait-=H;if(S.chT>0&&(S.chT-=H)<=0)S.chain=0;const B=S.b,W=S.w;
  for(const b of B){const vx=(b.x-b.px)*.9985,vy=(b.y-b.py)*.9985;b.px=b.x;b.py=b.y;b.x+=vx;b.y+=vy+1500*H*H;b.t+=H;b.v=vx}
  for(let k=0;k<7;k++){for(let i=0;i<B.length;i++){const a=B[i],ra=rad(a);for(let j=i+1;j<B.length;j++){const b=B[j],d0=ra+rad(b),dx=b.x-a.x,dy=b.y-a.y;if(Math.abs(dx)>d0||Math.abs(dy)>d0)continue;const d=Math.sqrt(dx*dx+dy*dy)||.01;if(d>=d0+.35)continue;if(a.l===b.l&&a.l>=0&&!a.m&&!b.m){a.m=b.m=1;(S.pr||(S.pr=[])).push([a,b]);continue}if(d>=d0||a.m||b.m)continue;const ma=ra*ra,mb=rad(b)**2,p=(d0-d)/d/(ma+mb)*.9;a.x-=dx*p*mb;a.y-=dy*p*mb;b.x+=dx*p*ma;b.y+=dy*p*ma;
    /* a little grip between them, so piles settle */const tx=-dy/d,ty=dx/d,rv=((b.x-b.px)-(a.x-a.px))*tx+((b.y-b.py)-(a.y-a.py))*ty,f=rv*.035;a.px-=tx*f*mb/(ma+mb);a.py-=ty*f*mb/(ma+mb);b.px+=tx*f*ma/(ma+mb);b.py+=ty*f*ma/(ma+mb)}
    if(a.x<ra)a.x=ra;if(a.x>W-ra)a.x=W-ra;if(a.y>JH-ra){a.y=JH-ra;a.px+=(a.x-a.px)*.02}}}
  /* fast knocks lose most of their speed, so nothing rattles about for ever */
  for(const b of B){const vx=b.x-b.px,vy=b.y-b.py,s=Math.sqrt(vx*vx+vy*vy);if(s>9){b.px=b.x-vx*9/s;b.py=b.y-vy*9/s}if(s<.02){b.px=b.x-vx*.5;b.py=b.y-vy*.5}b.a+=vx/rad(b)}
  if(S.pr){for(const[a,b]of S.pr){const x=(a.x+b.x)/2,y=(a.y+b.y)/2,l=a.l;S.b=S.b.filter(q=>q!==a&&q!==b);S.chain++;S.chT=.9;const mult=1+Math.min(4,S.chain-1)*.25;let pts;
    if(l>=10){pts=400;S.ev.push(['bang',x,y,l]);S.made.bang=1;for(const q of S.b){const dx=q.x-x,dy=q.y-y,d=Math.sqrt(dx*dx+dy*dy)||1,f=Math.max(0,1-d/260)*5;q.px-=dx/d*f;q.py-=dy/d*f}}
    else{const n={x,y,px:x-(a.x-a.px+b.x-b.px)*.25,py:y-(a.y-a.py+b.y-b.py)*.25,l:l+1,a:(a.a+b.a)/2,t:Math.min(a.t,b.t,.2),id:S.id++,g:1};n.x=n.x<R[l+1]?R[l+1]:n.x>W-R[l+1]?W-R[l+1]:n.x;S.b.push(n);pts=(l+2)*(l+3)/2;if(l+1>S.best){S.best=l+1;S.ev.push(['new',x,y,l+1])}S.made[l+1]=(S.made[l+1]||0)+1}
    pts=Math.round(pts*mult);S.score+=pts;S.ev.push(['pop',x,y,l,pts,S.chain]);
    for(const q of S.b)if(q.l<0){const d=Math.hypot(q.x-x,q.y-y);if(d<RK+R[Math.min(10,l+1)]+12){q.dead=1;S.score+=10;S.ev.push(['crack',q.x,q.y])}}S.b=S.b.filter(q=>!q.dead)}S.pr=null}
  /* too full: something settled has stayed over the line */
  let hot=0;for(const b of S.b)if(b.t>1&&b.y-rad(b)<LINE){hot=1;break}S.hot=hot?S.hot+H:Math.max(0,S.hot-H*2);if(S.hot>2.2&&!S.over){S.over=true;S.ev.push(['over'])}}
/* give the jar a shove: everything hops, which can free a stuck pair */
function nudge(S,d){if(S.over||S.nudge<1)return false;S.nudge--;for(const b of S.b){b.px-=d*(1.6+(b.id*37%10)/10);b.py+=2.1+(b.id*53%10)/8}S.ev.push(['nudge']);return true}
const copy=S=>{const o={...S,b:S.b.map(b=>({...b})),q:S.q.slice(),ev:[],made:{...S.made},pr:null};return o};
/* how tidy a jar is: low, and big ones next to ones nearly as big */
function tidy(S){let v=0,top=JH;for(const b of S.b){const r=rad(b);top=Math.min(top,b.y-r);v-=1.2+(JH-b.y)*.012;if(b.l>=0)for(const c of S.b)if(c!==b&&c.l>=0&&Math.hypot(b.x-c.x,b.y-c.y)<r+rad(c)+7)v+=c.l===b.l?3+b.l*.6:Math.abs(c.l-b.l)===1?.9+b.l*.15:0;if(b.l>=5)v+=Math.abs(b.x-S.w/2)/S.w*b.l*.6}if(top<LINE+70)v-=(LINE+70-top)*.35;return v}
/* the best place to let go: try a row of them and watch what happens */
function think(S,n,look){const l=S.q[0];let bx=S.w/2,bv=-1e9;for(let i=0;i<n;i++){const x=clampX(S,(i+.5)/n*S.w,l),C=copy(S);C.wait=0;drop(C,x);for(let k=0;k<(look||170);k++)step(C);const v=(C.score-S.score)*1.1+tidy(C)-(C.over?999:0)-C.hot*30;if(v>bv){bv=v;bx=x}}return bx}
if(typeof module!=='undefined')module.exports={newGame,drop,step,think,nudge,rng,R,LV,JH};
