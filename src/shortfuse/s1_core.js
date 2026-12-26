/* =================== SHORT FUSE: THE WORLD ===================
   No page code in here: solve.js runs the same rules in Node to prove every level can be finished.
   A tile is 32 units; the ground is kept in cells of 8, so blasts leave round holes. Cells: 0 air, 1 earth, 2 steel (never breaks),
   3 concrete (only the Big One and the Borer break it). step(W, in, dt) moves everything on by one sixtieth of a second.
   in: l r (held), j (jump held), jp (jump just pressed), fire {p: 0 put down, up to 1 thrown hard, k: kind, dn: straight down} */
const T=32,C=8,K=4,TAU=Math.PI*2,DT=1/60;
const BOMBS={std:{n:'Popper',r:46,fuse:1.5,c:'#3b3f4a'},big:{n:'Big One',r:92,fuse:1.9,c:'#c33a2c',hard:1},gum:{n:'Gum Bomb',r:52,fuse:1.6,c:'#e064a8'},bore:{n:'Borer',r:26,fuse:9,c:'#e0a52e'},scat:{n:'Scatter',r:38,fuse:1.4,c:'#4a8fd0'}};
const KINDS=['std','big','gum','bore','scat'],PICK={1:'big',2:'gum',3:'bore',4:'scat'};
const LEVEL={easy:{hp:5,own:0,foe:.8},normal:{hp:3,own:1,foe:1},hard:{hp:2,own:1,foe:1.25}};
function load(L,diff){const R=L.map.trim().split('\n').map(r=>r.trim()),h=R.length,w=Math.max(...R.map(r=>r.length)),W={w,h,gw:w*K,gh:h*K,g:new Uint8Array(w*K*h*K),til:[],W:w*T,H:h*T,d:LEVEL[diff]||LEVEL.normal,diff,t:0,ev:[],bombs:[],foes:[],shots:[],items:[],spikes:[],ooze:[],beams:[],springs:[],gems:0,all:0,done:0,dead:0,n:0,cut:0};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=R[y][x]||'#',cx=x*T+T/2,by=y*T+T,v=c==='#'||c==='v'?2:c==='x'?1:c==='%'?3:0;W.til.push(c);if(v)for(let j=0;j<K;j++)W.g.fill(v,(y*K+j)*W.gw+x*K,(y*K+j)*W.gw+x*K+K);
    if(c==='S')W.p={x:cx,y:by,vx:0,vy:0,f:1,on:1,co:0,jb:0,wall:0,lock:0,inv:0,hp:W.d.hp,cd:0,sx:cx,sy:by,st:0,run:0,w:9,h:26};
    if(c==='E')W.exit={x:cx,y:by};if(c==='*'){W.items.push({k:'gem',x:cx,y:by-16});W.all++}if(c==='h')W.items.push({k:'hp',x:cx,y:by-16});if(PICK[c])W.items.push({k:PICK[c],x:cx,y:by-16,back:0});
    if(c==='~')W.ooze.push(x+y*w);if(c==='^')W.spikes.push({x:cx,y:by});if(c==='J')W.springs.push({x:cx,y:by,a:0});if(c==='v')W.beams.push({x:cx,y:by,o:(x%3)*.7});
    if(c==='b')W.foes.push({k:'bug',x:cx,y:by,vx:-46,vy:0,w:12,h:16,hp:1});if(c==='n')W.foes.push({k:'gnaw',x:cx,y:by,vx:-34,vy:0,w:14,h:22,hp:1});if(c==='t')W.foes.push({k:'gun',x:cx,y:by,vx:0,vy:0,w:14,h:24,hp:1,f:-1,cd:1.2});if(c==='m')W.foes.push({k:'moth',x:cx,y:by-8,hx:cx,hy:by-8,vx:0,vy:0,w:11,h:16,hp:1})}
  /* the start and the lift stand on steel, so nobody can blow them away */
  for(const q of[W.p,W.exit]){const gx=Math.floor((q.x-T/2)/C),gy=Math.floor(q.y/C);for(let j=0;j<2;j++)for(let i=0;i<K;i++)W.g[(gy+j)*W.gw+gx+i]=2}W.pads=[W.p,W.exit].map(q=>[q.x,q.y]);
  W.oz=new Set(W.ooze);W.bag={big:0,gum:0,bore:0,scat:0};return W}
/* a cheap copy for the solver: the ground is shared until somebody blows a hole in it */
function clone(W){const c=Object.assign({},W);c.p=Object.assign({},W.p);c.bag=Object.assign({},W.bag);c.ev=[];for(const k of['bombs','foes','shots','items','spikes','springs'])c[k]=W[k].map(o=>Object.assign({},o));c.own=false;W.own=false;return c}
const cell=(W,gx,gy)=>gx<0||gx>=W.gw?2:gy<0?2:gy>=W.gh?0:W.g[gy*W.gw+gx];
function box(W,x,y,w,h){const x0=Math.floor((x-w)/C),x1=Math.floor((x+w-.01)/C),y0=Math.floor((y-h)/C),y1=Math.floor((y-.01)/C);for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++)if(cell(W,i,j))return true;return false}
const hitTile=(W,x,y)=>W.oz.has(Math.floor(x/T)+Math.floor(y/T)*W.w);
/* move a body a few units at a time. Somebody on the ground walks up and down small ledges, so the edge of a crater is no obstacle */
function slide(W,b,dx,dy,step){let n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/4)),hx=0,hy=0;dx/=n;dy/=n;
  for(let i=0;i<n;i++){if(dx){if(!box(W,b.x+dx,b.y,b.w,b.h))b.x+=dx;else{let up=0;if(step&&b.on)for(let u=2;u<=step;u+=2)if(!box(W,b.x+dx,b.y-u,b.w,b.h)){up=u;break}if(up){b.x+=dx;b.y-=up}else{hx=Math.sign(dx);dx=0}}}
    if(dy){if(!box(W,b.x,b.y+dy,b.w,b.h))b.y+=dy;else{hy=Math.sign(dy);if(dy>0){b.y=Math.floor((b.y+dy)/C)*C;if(box(W,b.x,b.y,b.w,b.h))b.y-=C;}dy=0}}}
  return[hx,hy]}
function carve(W,x,y,r,hard,floor){if(floor==null)floor=1e9;if(!W.own){W.g=W.g.slice();W.own=true}let n=0;const x0=Math.max(0,Math.floor((x-r)/C)),x1=Math.min(W.gw-1,Math.floor((x+r)/C)),y0=Math.max(0,Math.floor((y-r)/C)),y1=Math.min(W.gh-1,Math.floor((y+r)/C));
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const v=W.g[j*W.gw+i];if((v===1||v===3&&hard)&&j*C+4<floor&&(i*C+4-x)**2+(j*C+4-y)**2<=r*r){W.g[j*W.gw+i]=0;n++}}
  if(n){W.cut+=n;W.ev.push(['dig',x,y,r])}return n}
function hurt(W,kx,why){const p=W.p;if(p.inv>0||W.done||W.dead)return;p.hp--;p.inv=1.3;p.vx=kx*170;p.vy=-190;p.lock=.18;p.on=0;W.ev.push(['hurt',p.x,p.y,why]);if(p.hp<=0){W.dead=1;W.ev.push(['dead',p.x,p.y,why])}}
/* ooze and falls: one heart, and back to the last firm ground */
function sink(W,why){const p=W.p;if(W.done||W.dead)return;W.ev.push(['splash',p.x,p.y,why]);p.hp--;if(p.hp<=0){W.dead=1;W.ev.push(['dead',p.x,p.y,why]);return}let s=[p.sx,p.sy];if(box(W,s[0],s[1],p.w,p.h)||!box(W,s[0],s[1]+6,p.w,p.h)){s=W.start}p.x=s[0];p.y=s[1];p.vx=p.vy=0;p.inv=1.6;p.on=0}
function kill(W,f){if(f.hp<=0)return;f.hp=0;W.n++;W.ev.push(['pop',f.x,f.y-f.h/2,f.k])}
function blast(W,x,y,r,o){o=o||{};W.ev.push(['boom',x,y,r]);carve(W,x,y,r,o.hard,o.floor);
  for(const f of W.foes)if(f.hp>0&&Math.hypot(f.x-x,f.y-f.h/2-y)<r+f.w*.8)kill(W,f);
  W.spikes=W.spikes.filter(s=>Math.hypot(s.x-x,s.y-8-y)>r+6);
  for(const b of W.bombs)if(!b.x0&&b.k!=='bore'&&Math.hypot(b.x-x,b.y-y)<r+8)b.fuse=Math.min(b.fuse,.09);
  const p=W.p,dx=p.x-x,dy=p.y-13-y,d=Math.hypot(dx,dy);if(d<r*.82+8){const s=Math.sign(dx)||-p.f;if(W.d.own)hurt(W,s,'own');else{p.vx=s*150;p.vy=-300;p.on=0;p.lock=.12}}}
function fire(W,q){const p=W.p;let k=q.k||'std';if(k!=='std'&&!(W.bag[k]>0))k='std';if(p.cd>0||k==='std'&&W.bombs.filter(b=>b.k==='std').length>=2)return false;
  if(k!=='std')W.bag[k]--;p.cd=.28;const v=q.p>0?150+330*q.p:0,b={k,x:p.x+(q.p>0?p.f*4:0),y:p.y-(q.p>0?18:9),vx:q.p>0?p.f*v*.76+p.vx*.25:0,vy:q.p>0?-v*.7:q.dn?120:0,fuse:BOMBS[k].fuse,r:7,w:6,h:12,st:0,dn:q.dn?1:0,f:p.f,a:0};
  b.y+=6;if(box(W,b.x,b.y,b.w,b.h)){b.x=p.x;if(box(W,b.x,b.y,b.w,b.h))b.y=p.y}
  if(k==='bore'&&!(q.p>0)){b.y=p.y-8;b.go=q.dn?[0,1]:[p.f,0];b.left=230}W.bombs.push(b);W.ev.push(['throw',b.x,b.y,k,q.p>0?1:0]);return true}
function bombs(W){for(const b of W.bombs.slice()){b.fuse-=DT;
    if(b.go){/* the borer digs a tunnel until it meets steel or runs out */const n=5;b.x+=b.go[0]*n;b.y+=b.go[1]*n;b.left-=n;b.a+=.6;const gx=Math.floor((b.x+b.go[0]*14)/C),gy=Math.floor((b.y-6+b.go[1]*14)/C);carve(W,b.x+b.go[0]*4,b.y-6,18,1);for(const f of W.foes)if(f.hp>0&&Math.hypot(f.x-b.x,f.y-f.h/2-b.y+6)<20)kill(W,f);if(cell(W,gx,gy)===2||b.left<=0||b.x<8||b.x>W.W-8||b.y>W.H)b.fuse=0}
    else if(!b.st){b.vy=Math.min(560,b.vy+820*DT);const vx=b.vx,vy=b.vy;b.on=0;const[hx,hy]=slide(W,b,b.vx*DT,b.vy*DT,0);b.a+=b.vx*DT*.12;
      if(b.k==='bore'&&(hx||hy)){b.go=hx?[hx,0]:[0,hy];b.left=230}
      else if(b.k==='gum'&&(hx||hy)){b.st=1;b.nx=-hx;b.ny=hx?0:-hy}
      else{if(hx)b.vx=-vx*.42;if(hy>0)b.g=1;if(hy){b.vy=Math.abs(vy)>90?-vy*.34:0;b.vx*=hy>0?.72:1;if(Math.abs(b.vx)<8)b.vx=0}}
      if(b.k==='gum')for(const f of W.foes)if(!b.st&&f.hp>0&&Math.abs(f.x-b.x)<f.w+7&&Math.abs(f.y-f.h/2-b.y+6)<f.h/2+7){b.st=1;b.on2=f;b.ox=b.x-f.x;b.oy=b.y-f.y}
      if(hitTile(W,b.x,b.y-3)&&b.fuse>.4){b.vx*=.9;b.vy*=.8}}
    else if(b.on2){b.x=b.on2.x+b.ox;b.y=b.on2.y+b.oy}
    if(b.y>W.H+60){W.bombs.splice(W.bombs.indexOf(b),1);continue}
    if(b.fuse<=0){W.bombs.splice(W.bombs.indexOf(b),1);const B=BOMBS[b.k]||{r:30};blast(W,b.x,b.y-6,b.mini?30:B.r,{hard:B.hard||b.k==='bore',/* a bomb lying on the ground leaves the floor alone; one put straight down digs */floor:b.g&&!b.dn&&!b.go?b.y+1:null});if(b.k==='scat'&&!b.mini)for(let i=0;i<5;i++)W.bombs.push({k:'scat',mini:1,x:b.x,y:b.y-4,vx:(i-2)*92,vy:-250-(i%2)*70,fuse:.75+i*.05,r:4,w:4,h:8,st:0,a:0})}}}
const LOS=(W,x0,x1,y)=>{const a=Math.floor(Math.min(x0,x1)/C),b=Math.floor(Math.max(x0,x1)/C),j=Math.floor(y/C);for(let i=a;i<=b;i++)if(cell(W,i,j))return false;return true};
function foes(W){const p=W.p,q=W.d.foe;for(const f of W.foes){if(f.hp<=0)continue;
    if(f.k==='bug'||f.k==='gnaw'){f.vy=Math.min(500,f.vy+900*DT);
      if(f.k==='gnaw'){const nx=f.x+Math.sign(f.vx)*(f.w+5),gx=Math.floor(nx/C);let st=0;for(let y=f.y-f.h;y<f.y;y+=C){const v=cell(W,gx,Math.floor(y/C));if(v>=2)st=1}if(!st&&f.on)for(let y=f.y-f.h;y<f.y-1;y+=C){const gy=Math.floor(y/C);if(cell(W,gx,gy)===1){if(!W.own){W.g=W.g.slice();W.own=true}W.g[gy*W.gw+gx]=0;W.ev.push(['nib',gx*C+4,gy*C+4])}}}
      const s=Math.sign(f.vx),edge=f.on&&!box(W,f.x+s*(f.w+3),f.y+20,3,20);if(edge)f.vx=-f.vx;const[hx,hy]=slide(W,f,f.vx*q*DT,f.vy*DT,10);if(hy>0){f.vy=0;f.on=1}else f.on=0;if(hx)f.vx=-f.vx;if(f.y>W.H||hitTile(W,f.x,f.y-4))kill(W,f)}
    else if(f.k==='gun'){f.vy=Math.min(500,f.vy+900*DT);const[,hy]=slide(W,f,0,f.vy*DT,0);if(hy)f.vy=0;f.cd-=DT*q;const dx=p.x-f.x,near=Math.abs(dx)<330&&Math.abs(p.y-f.y)<44;if(near)f.f=Math.sign(dx)||1;if(f.cd<=0&&near&&LOS(W,f.x,p.x,f.y-14)){f.cd=2.3;f.kick=.2;W.shots.push({x:f.x+f.f*18,y:f.y-14,vx:f.f*165*q,l:3});W.ev.push(['shot',f.x+f.f*20,f.y-14])}if(f.kick>0)f.kick-=DT;if(f.y>W.H||hitTile(W,f.x,f.y-4))kill(W,f)}
    else{const dx=p.x-f.x,dy=p.y-16-f.y+8,d=Math.hypot(dx,dy),go=d<185&&d>1?[dx/d,dy/d]:[(f.hx-f.x)/60,(f.hy-f.y)/60+Math.sin(W.t*2+f.hx)*.25];const sp=44*q;const nx=f.x+go[0]*sp*DT,ny=f.y+go[1]*sp*DT;if(!box(W,nx,f.y,f.w-2,f.h-2))f.x=nx;if(!box(W,f.x,ny,f.w-2,f.h-2))f.y=ny}
    if(Math.abs(f.x-p.x)<f.w+p.w-3&&p.y>f.y-f.h+3&&p.y-p.h<f.y-2)hurt(W,Math.sign(p.x-f.x)||1,f.k)}
  for(const s of W.shots){s.x+=s.vx*DT;s.l-=DT;if(cell(W,Math.floor(s.x/C),Math.floor(s.y/C))){s.l=0;W.ev.push(['ping',s.x,s.y])}if(Math.abs(s.x-p.x)<p.w+4&&s.y>p.y-p.h&&s.y<p.y){s.l=0;hurt(W,Math.sign(s.vx),'gun')}}if(W.shots.length)W.shots=W.shots.filter(s=>s.l>0)}
/* lasers: lit for a while, dark for a while, and only as long as the first thing in the way */
const beamOn=(W,b)=>((W.t+b.o)%3.2)<1.5;
function beamEnd(W,b){const gx=Math.floor(b.x/C);let y=Math.floor(b.y/C);while(y<W.gh&&!cell(W,gx,y)&&!cell(W,gx-1,y))y++;return y*C}
function step(W,q){const p=W.p;if(!W.start)W.start=[p.x,p.y];if(W.done||W.dead)return;W.t+=DT;q=q||{};
  p.cd-=DT;p.inv-=DT;p.lock-=DT;p.jb=q.jp?.12:p.jb-DT;p.co=p.on?.1:p.co-DT;
  const dir=(q.r?1:0)-(q.l?1:0),sp=158;if(p.lock<=0){if(dir){p.f=dir;p.vx+=(dir*sp-p.vx)*Math.min(1,DT*(p.on?16:9))}else p.vx*=1-Math.min(1,DT*(p.on?18:5))}
  if(q.fire)fire(W,q.fire);
  if(p.jb>0){if(p.co>0){p.vy=-352;p.jb=p.co=0;p.on=0;p.hold=1;W.ev.push(['jump',p.x,p.y])}else if(p.wall){p.vy=-335;p.vx=-p.wall*205;p.f=-p.wall;p.lock=.15;p.jb=0;p.hold=1;W.ev.push(['kick',p.x+p.wall*9,p.y-12]);p.wall=0}}
  if(!q.j&&p.hold&&p.vy<-120){p.vy*=.55;p.hold=0}if(p.vy>=0)p.hold=0;
  p.vy=Math.min(p.wall&&p.vy>0?85:520,p.vy+900*DT);const was=p.on,vy=p.vy,[hx,hy]=slide(W,p,p.vx*DT,p.vy*DT,11);
  if(hx)p.vx=0;if(hy<0)p.vy=0;if(hy>0){if(!was&&vy>150)W.ev.push(['land',p.x,p.y,vy]);p.vy=0;p.on=1}else{p.on=0;/* walking down a slope: stay on it */if(was&&p.vy>=0&&p.vy<40)for(let u=2;u<=11;u+=2)if(box(W,p.x,p.y+u,p.w,p.h)){p.y+=u-2;p.on=1;p.vy=0;break}}
  p.wall=0;if(!p.on&&dir&&box(W,p.x+dir*3,p.y-4,p.w,p.h-10))p.wall=dir;p.run+=Math.abs(p.vx)*DT;
  if(p.on&&p.inv<=0){p.st+=DT;if(p.st>.25&&!nearOoze(W,p)){p.sx=p.x;p.sy=p.y}}else p.st=0;
  bombs(W);foes(W);
  for(const s of W.springs){s.a=Math.max(0,s.a-DT*4);if(p.vy>=0&&Math.abs(p.x-s.x)<17&&p.y>s.y-14&&p.y<=s.y+2){p.vy=-545;p.on=0;p.hold=0;s.a=1;W.ev.push(['boing',s.x,s.y])}}
  for(const s of W.spikes)if(Math.abs(s.x-p.x)<20&&p.y>s.y-12&&p.y<=s.y+4)hurt(W,Math.sign(p.x-s.x)||1,'spikes');
  for(const b of W.beams)if(beamOn(W,b)&&Math.abs(b.x-p.x)<p.w+2&&p.y>b.y&&p.y-p.h<beamEnd(W,b))hurt(W,Math.sign(p.x-b.x)||1,'laser');
  if(hitTile(W,p.x,p.y-7))sink(W,'ooze');else if(p.y>W.H+30)sink(W,'fall');
  for(const i of W.items){if(i.back>0){/* a used bomb grows back once you have none left, so nobody is ever stuck */if(!W.bag[i.k]&&!W.bombs.some(b=>b.k===i.k)&&(i.back-=DT)<=0){i.back=0;i.got=0;W.ev.push(['back',i.x,i.y])}}
    if(i.got)continue;if(Math.abs(i.x-p.x)<19&&Math.abs(i.y-(p.y-13))<25){if(i.k==='hp'){if(p.hp>=W.d.hp)continue;p.hp++;i.got=1}else if(i.k==='gem'){W.gems++;i.got=1}else{W.bag[i.k]++;i.got=1;i.back=4}W.ev.push(['got',i.x,i.y,i.k])}}
  if(p.on&&Math.abs(p.x-W.exit.x)<13&&Math.abs(p.y-W.exit.y)<14){W.done=1;W.ev.push(['win',p.x,p.y])}}
const nearOoze=(W,p)=>hitTile(W,p.x-22,p.y+8)||hitTile(W,p.x+22,p.y+8);
