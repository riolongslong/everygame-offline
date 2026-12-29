/* Cup Toss: the table, the cups and the ball, with no page code (cuptoss.js is the look).
   Everything is in metres and seconds with real gravity, seen from whoever is throwing: x across, y up, z away from them. The owner's complaint was a ball
   that floated, so nothing here is a drawn curve: a throw is a speed and a direction, and the ball drops, thuds, clips rims and falls in by itself.
   A throw m is where it is aimed to come down (x, z) and where the hand was (h). m.e is the cup it ended in on the thrower's phone, so two phones can't disagree. */
const TL=1.86,TW=.35,RIM=.047,BOT=.032,HT=.118,WL=.07,BR=.0215,GR=9.81,ST=1/480,Z0=.4,Y0=.27,GAP=.1,ZR=1.40,ROW=.0866,
 E_T=.66,E_R=.4,E_W=.3;/* how much bounce is left after the table, a rim and a cup's side: a solid ball, not a ping-pong one */
/* ten cups, front one first; the rack closes up at six, three and one */
const RACK={10:[[0,0],[-.5,1],[.5,1],[-1,2],[0,2],[1,2],[-1.5,3],[-.5,3],[.5,3],[1.5,3]],6:[[0,1],[-.5,2],[.5,2],[-1,3],[0,3],[1,3]],3:[[0,1.5],[-.5,2.5],[.5,2.5]],1:[[0,2]]};
const cupAt=(k,i)=>[RACK[k][i][0]*GAP,ZR+RACK[k][i][1]*ROW];
/* how far from a cup's middle, 1 being its rim */
const off=(x,z,c)=>hyp(x-c[0],z-c[1])/RIM;
const nearest=(G,s,x,z)=>{let b=null;for(const i of G.c[s]){const d=off(x,z,cupAt(G.k[s],i));if(!b||d<b[1])b=[i,d]}return b};
/* short of the cups it is meant for the table, and will bounce on */
const LOW=ZR-RIM-.012,soft=z=>z<LOW;
/* the speed that brings the ball down at (x, z), from a hand at hx */
function launch(x,z,hx){const el=soft(z)?.94:.9,dx=x-hx,dz=z-Z0,D=hyp(dx,dz),dy=(soft(z)?BR:HT)-Y0,v=Math.sqrt(GR*D*D/(2*Math.cos(el)**2*(D*Math.tan(el)-dy))),h=v*Math.cos(el)/D;return[dx*h,v*Math.sin(el),dz*h]}
/* let go and see. C: the cups standing, as [x, z, number]. Gives 60 pictures a second, what it touched and when, and the cup it fell in (-1: none) */
function roll(p,v,C){let[x,y,z]=p,[a,b,c]=v,t=0,got=-1,n=0,tb=0,rest=0;const F=[[x,y,z]],E=[],last={};const hit=(k,i,s)=>{if(s<.12||t-(last[k+i]??-1)<.05)return;last[k+i]=t;E.push([F.length,k,i,s])};
 for(;t<3;t+=ST,n++){b-=GR*ST;x+=a*ST;y+=b*ST;z+=c*ST;
  if(y<BR&&Math.abs(x)<TW&&z>-.1&&z<TL&&y>-.03){y=BR;if(b<0){if(-b>.12&&!last.t)tb=E.length?tb:1;hit('t',0,-b);last.t=1;b=-b*E_T;if(b<.22)b=0;a*=.94;c*=.94}if(!b){a*=.9975;c*=.9975;if(hyp(a,c)<.06&&++rest>60)break}}
  for(const q of C){const dx=x-q[0],dz=z-q[1],r=hyp(dx,dz);if(r>RIM+BR+.01||y>HT+BR+.01)continue;const ux=r?dx/r:1,uz=r?dz/r:0;
   /* the rolled rim, all the way round */const ex=r-RIM,ey=y-HT,d=hyp(ex,ey);if(d<BR+.0028){const m=ex/(d||1),k=ey/(d||1),nx=ux*m,nz=uz*m,w=a*nx+b*k+c*nz;x+=nx*(BR+.0028-d);y+=k*(BR+.0028-d);z+=nz*(BR+.0028-d);if(w<0){hit('r',q[2],-w);const j=-(1+E_R)*w;a+=nx*j;b+=k*j;c+=nz*j;a*=.985;c*=.985}continue}
   if(y>=HT||y<0)continue;const R=lerp(BOT,RIM,y/HT);if(r<RIM){/* inside: down the wall and into the water */if(r>R-BR){const s=r-(R-BR);x-=ux*s;z-=uz*s;const w=a*ux+c*uz;if(w>0){hit('w',q[2],w*.6);a-=(1+E_W)*w*ux;c-=(1+E_W)*w*uz}}if(y<WL){got=q[2];break}}
   else if(r<R+BR){const s=R+BR-r;x+=ux*s;z+=uz*s;const w=a*ux+c*uz;if(w<0){hit('s',q[2],-w);a-=(1+E_W+.1)*w*ux;c-=(1+E_W+.1)*w*uz}}}
  if(got>=0||y<-.6)break;if(n%8===7)F.push([x,y,z])}
 F.push([x,y,z]);return{F,E,got,off:got>=0&&E.length>0&&E[0][1]==='t',v:[a,b,c]}}
const standing=(G,s)=>G.c[s].map(i=>[...cupAt(G.k[s],i),i]);
const throwAt=(G,s,x,z,h)=>roll([h||0,Y0,Z0],launch(x,z,h||0),standing(G,s));
/* where to land it on the table so that it comes down again in a cup: tried out, with no cups in the way */
const SOFT={};function offTable(c,h){const k=q3(c[0])+','+q3(c[1])+','+(h||0);if(SOFT[k])return SOFT[k];let lo=.8,hi=LOW-.001;const land=z=>{const r=roll([h||0,Y0,Z0],launch((h||0)+(c[0]-(h||0))*(z-Z0)/(c[1]-Z0),z,h||0),[]);for(let i=(r.E[0]||[0])[0]+3;i<r.F.length;i++)if(r.F[i][1]<HT&&r.F[i-1][1]>=HT)return r.F[i];return null};
 for(let i=0;i<22;i++){const m=(lo+hi)/2,q=land(m);if(!q||q[2]<c[1])lo=m;else hi=m}const q=land(hi);return SOFT[k]=q&&Math.abs(q[2]-c[1])<.02?[(h||0)+(c[0]-(h||0))*(hi-Z0)/(c[1]-Z0),hi]:null}
/* one throw: the ball, the cups that go, and whose turn it is */
function toss(G,m,s){if(s!==G.t||G.w!=null||typeof m.x!=='number'||typeof m.z!=='number'||!isFinite(m.x+m.z))return false;const x=clamp(m.x,-1.2,1.2),z=clamp(m.z,.62,2.6),h=clamp(+m.h||0,-.22,.22);let R=throwAt(G,s,x,z,h);
 if(m.e==null)m.e=R.got;else if(m.e!==R.got&&(m.e===-1||G.c[s].includes(m.e))){/* another phone's arithmetic was a hair different: find the same ending close by */let ok=null;for(let i=1;i<240&&!ok;i++){const a=i*2.4,d=.0012*Math.sqrt(i)*(i>120?3:1),q=throwAt(G,s,x+Math.cos(a)*d,z+Math.sin(a)*d,h);if(q.got===m.e)ok=q}if(!ok&&m.e>=0)ok=throwAt(G,s,...cupAt(G.k[s],m.e),0);R=ok?{...ok,got:m.e,off:m.o==null?ok.off:!!m.o}:{...R,got:m.e}}
 if(m.o==null)m.o=R.off?1:0;const off_=R.got>=0&&!!m.o,k0=G.k[s],c0=G.c[s].slice(),o={F:R.F,E:R.E,got:R.got,two:-1,off_,s,k0,c0,h,aim:[x,z],rr:0,back:0};G.lt=R.got>=0?1:0;
 if(R.got>=0){G.c[s]=G.c[s].filter(i=>i!==R.got);if(off_&&G.c[s].length){const c=cupAt(k0,R.got);o.two=G.c[s].slice().sort((i,j)=>off(...c,cupAt(k0,i))-off(...c,cupAt(k0,j)))[0];G.c[s]=G.c[s].filter(i=>i!==o.two)}G.hit++;G.st[s]++;const l=G.c[s].length;if(RACK[l]&&l<G.k[s]){G.k[s]=l;G.c[s]=RACK[l].map((_,i)=>i);o.rr=1}}else G.st[s]=0;o.st=G.st[s];
 if(!G.c[s].length){/* cleared. The other side throws until they miss; clear theirs too and it is three cups each */if(G.last){G.last=0;G.ot++;G.k=[3,3];G.c=[[0,1,2],[0,1,2]];G.t=1-s;G.b=2;G.hit=0;o.ot=1}else if(G.ot<2){G.last=1;G.t=1-s;G.b=1;G.hit=0;o.last=1}else G.w=s;return o}
 if(G.last){if(R.got<0)G.w=1-s;return o}
 if(--G.b<=0){if(G.hit>=2){o.back=1;G.b=2}else{G.t=1-s;G.b=2}G.hit=0}return o}
