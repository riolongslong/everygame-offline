/* ===================== GRAINFALL: objects (player, fighters, boxes, balls, shapes, wheels) ===================== */
const ENT=[];
function solidAt(x,y){x=Math.floor(x);y=Math.floor(y);if(x<0||x>=W||y>=H)return true;if(y<0)return false;const b=T[y*W+x];return b!==0&&(K[b]===K_S||K[b]===K_P)}
function liquidAt(x,y){x=Math.floor(x);y=Math.floor(y);if(!inb(x,y))return false;const b=T[y*W+x];return b!==0&&K[b]===K_L}
function hazardAt(x,y){x=Math.floor(x);y=Math.floor(y);if(!inb(x,y))return 0;const b=T[y*W+x];return(b===E.fire||b===E.magma||b===E.acid||b===E.laser||b===E.thunder||b===E.zap||b===E.ember||b===E.virus||b===E.fspark)?b:0}
/* ---------- rigid bodies ---------- */
function bodyPts(o,x,y){const P=[];if(o.type==='ball'){const r=o.r;for(let k=0;k<16;k++){const a=k/16*Math.PI*2;P.push([x+Math.cos(a)*r,y+Math.sin(a)*r])}}
  else if(o.type==='box'){for(let i=0;i<=o.w;i++){P.push([x+i,y]);P.push([x+i,y+o.h])}for(let j=1;j<o.h;j++){P.push([x,y+j]);P.push([x+o.w,y+j])}}
  else for(const c of o.edge)P.push([x+c[0]+.5,y+c[1]+.5]);return P}
const hits=(o,x,y)=>bodyPts(o,x,y).some(p=>solidAt(p[0],p[1]));
function addBody(type,x,y,size,cells){if(ENT.length>=40)return null;let o;
  if(type==='ball')o={type,x,y,r:size,vx:0,vy:0};else if(type==='box')o={type,x:x-size/2,y:y-size/2,w:size,h:size,vx:0,vy:0};
  else{const S=new Set(cells.map(c=>c[0]+','+c[1]));o={type:'shape',x,y,cells,edge:cells.filter(c=>!S.has((c[0]-1)+','+c[1])||!S.has((c[0]+1)+','+c[1])||!S.has(c[0]+','+(c[1]-1))||!S.has(c[0]+','+(c[1]+1))),vx:0,vy:0,w:Math.max(...cells.map(c=>c[0]))+1,h:Math.max(...cells.map(c=>c[1]))+1}}
  if(hits(o,o.x,o.y)){for(let k=1;k<30&&hits(o,o.x,o.y);k++)o.y-=1}ENT.push(o);return o}
function bodyStep(o){const cx=o.type==='ball'?o.x:o.x+o.w/2,cy=o.type==='ball'?o.y:o.y+o.h/2,[ax,ay]=airAt(cx|0,cy|0);
  o.vx+=ax*.04;o.vy+=ay*.04+.12;if(liquidAt(cx,cy))o.vy-=.2,o.vx*=.94,o.vy*=.94;o.vx*=.995;o.vy=Math.max(-4,Math.min(4,o.vy));o.vx=Math.max(-4,Math.min(4,o.vx));
  const bounce=o.type==='ball'?.6:.15;let nx=o.x+o.vx;if(hits(o,nx,o.y)){o.vx*=-bounce}else o.x=nx;let ny=o.y+o.vy;if(hits(o,o.x,ny)){if(o.vy>0&&hits(o,o.x,o.y+1))o.vx*=o.type==='ball'?.985:.85;o.vy*=-bounce;if(Math.abs(o.vy)<.2)o.vy=0}else o.y=ny;
  if(o.y>H+20||o.x<-60||o.x>W+60)o.dead=1}
/* ---------- wheel ---------- */
function addWheel(x,y,r){if(ENT.length>=40)return;ENT.push({type:'wheel',cx:x,cy:y,r:Math.max(4,r),a:0,cells:[]})}
function wheelStep(o){for(const p of o.cells)if(T[p]===E.wheel)T[p]=0;o.cells.length=0;o.a+=.045;const tx=-Math.sin(o.a),ty=Math.cos(o.a);
  for(let s=0;s<4;s++){const a=o.a+s*Math.PI/2,ca=Math.cos(a),sa=Math.sin(a);for(let d=0;d<=o.r;d+=.6){const x=Math.round(o.cx+ca*d),y=Math.round(o.cy+sa*d);if(!inb(x,y))continue;const p=y*W+x,b=T[p];
      if(b&&b!==E.wheel){if(K[b]===K_S)continue;const tdx=Math.round(-sa*1.5),tdy=Math.round(ca*1.5),qx=x+tdx,qy=y+tdy;if(inb(qx,qy)&&T[qy*W+qx]===0)swap(p,qy*W+qx);else continue}
      if(T[p]===0){T[p]=E.wheel;Sh[p]=200;Up[p]=FR;o.cells.push(p)}}}
  airPush(o.cx,o.cy,0,0,0)}
/* ---------- stick figures ---------- */
const STK_H=9;
function addStick(type,x,y){if(type==='player'){for(const o of ENT)if(o.type==='player')o.dead=1}if(ENT.length>=40)return null;const o={type,x,y,vx:0,vy:0,face:1,hp:type==='player'?12:6,t:0,punch:0,hurt:0,cool:rnd()*30|0,col:type==='player'?'#ffffff':['#ff6b6b','#ffd166','#7bdff2','#b39cff','#8ce99a'][ENT.length%5]};
  for(let k=0;k<20&&stickHits(o,o.x,o.y);k++)o.y-=1;ENT.push(o);return o}
function stickHits(o,x,y){for(let j=1;j<=STK_H;j++)for(const dx of[-1,0,1])if(solidAt(x+dx,y-j))return true;return false}
const onGround=o=>solidAt(o.x-1,o.y)||solidAt(o.x,o.y)||solidAt(o.x+1,o.y);
function stickStep(o,ctl){o.t++;if(o.cool>0)o.cool--;if(o.punch>0)o.punch--;if(o.hurt>0)o.hurt--;
  const wet=liquidAt(o.x,o.y-3),ground=onGround(o);let mv=0,jump=false;
  if(o.type==='player'){mv=(ctl.r?1:0)-(ctl.l?1:0);jump=ctl.u;if(ctl.act&&o.cool<=0){o.cool=4;throwEl(o)}}
  else{let best=null,bd=1e9;for(const q of ENT){if(q===o||q.dead||(q.type!=='player'&&q.type!=='fighter'))continue;const d=Math.abs(q.x-o.x)+Math.abs(q.y-o.y);if(d<bd){bd=d;best=q}}
    if(best&&bd<160){const dx=best.x-o.x;mv=Math.abs(dx)>3?Math.sign(dx):0;o.face=Math.sign(dx)||o.face;if(Math.abs(dx)<=4&&Math.abs(best.y-o.y)<7&&o.cool<=0){o.cool=18+rnd()*22|0;o.punch=8;if(rnd()<.75){best.hp--;best.hurt=10;best.vx+=o.face*1.6;best.vy-=1.3}sfx('hit');}
      if(mv&&stickHits(o,o.x+mv,o.y)&&ground)jump=true}else{if(o.t%120===0)o.wander=rnd()<.5?-1:1;mv=o.t%240<160?o.wander||1:0;if(mv&&stickHits(o,o.x+mv,o.y)&&ground)jump=true}}
  if(mv)o.face=mv;const sp=wet?.3:.55;o.vx+=(mv*sp-o.vx)*.35;
  if(jump&&ground&&o.vy>=0)o.vy=-2.3;if(jump&&wet)o.vy=Math.max(o.vy-.25,-1.2);
  const[ax,ay]=airAt(o.x|0,(o.y-4)|0);o.vx+=ax*.03;o.vy+=ay*.03+(wet?.05:.15);o.vy=Math.min(o.vy,wet?1:3.2);
  let nx=o.x+o.vx;if(stickHits(o,nx,o.y)){let up=0;for(;up<=2&&stickHits(o,nx,o.y-up);up++);if(up<=2&&ground){o.x=nx;o.y-=up}else o.vx=0}else o.x=nx;
  let ny=o.y+o.vy;if(o.vy>0){if(stickHits(o,o.x,ny)||(solidAt(o.x,ny)&&!solidAt(o.x,o.y))){while(!onGround(o)&&o.y<ny)o.y+=1;o.vy=0}else o.y=ny}else if(stickHits(o,o.x,ny)){o.vy=0}else o.y=ny;
  for(let j=1;j<=STK_H;j+=2){const h=hazardAt(o.x,o.y-j);if(h&&o.hurt<=0){o.hp-=h===E.magma||h===E.acid?3:h===E.thunder||h===E.zap?2:1;o.hurt=12;if(h===E.thunder||h===E.zap)o.vy-=1}}
  for(let i=0;i<BLASTS.length;i+=3){const dx=o.x-BLASTS[i],dy=o.y-4-BLASTS[i+1],d=Math.hypot(dx,dy)||1,r=BLASTS[i+2]*3;if(d<r){const f=(1-d/r)*3;o.vx+=dx/d*f;o.vy+=dy/d*f-1;o.hp-=d<BLASTS[i+2]*1.5?3:1;o.hurt=10}}
  if(o.hp<=0||o.y>H+30){o.dead=1;for(let j=0;j<STK_H;j++){const x=Math.round(o.x),y=Math.round(o.y-j);if(inb(x,y)&&T[y*W+x]===0)set(y*W+x,j<3?E.ash:E.sand)}}}
function throwEl(o){if(!G.el||G.el===E.wall)return;const hx=Math.round(o.x+o.face*3),hy=Math.round(o.y-6);for(let k=0;k<3;k++){const x=hx+o.face*k,y=hy+((rnd()*3|0)-1);if(!inb(x,y)||T[y*W+x])continue;set(y*W+x,G.el,DIRD[G.el]?(o.face>0?0:4):null)}}
function entStep(ctl){for(const o of ENT){if(o.dead)continue;if(o.type==='wheel')wheelStep(o);else if(o.type==='player'||o.type==='fighter')stickStep(o,ctl);else bodyStep(o);
    if(o.type!=='wheel'&&o.type!=='player'&&o.type!=='fighter')for(let i=0;i<BLASTS.length;i+=3){const cx=o.type==='ball'?o.x:o.x+o.w/2,cy=o.type==='ball'?o.y:o.y+o.h/2,dx=cx-BLASTS[i],dy=cy-BLASTS[i+1],d=Math.hypot(dx,dy)||1,r=BLASTS[i+2]*3;if(d<r){const f=(1-d/r)*3;o.vx+=dx/d*f;o.vy+=dy/d*f}}}
  for(let i=ENT.length-1;i>=0;i--)if(ENT[i].dead){const o=ENT[i];if(o.type==='wheel')for(const p of o.cells)if(T[p]===E.wheel)T[p]=0;ENT.splice(i,1)}}
function removeEntAt(x,y,r){for(const o of ENT){let hit=false;if(o.type==='wheel')hit=Math.hypot(o.cx-x,o.cy-y)<=o.r+r;else if(o.type==='ball')hit=Math.hypot(o.x-x,o.y-y)<=o.r+r;else if(o.type==='player'||o.type==='fighter')hit=Math.abs(o.x-x)<=2+r&&y<=o.y+r&&y>=o.y-STK_H-r;else hit=x>=o.x-r&&x<=o.x+o.w+r&&y>=o.y-r&&y<=o.y+o.h+r;if(hit)o.dead=1}}
function clearEnts(){for(const o of ENT)o.dead=1;for(const o of ENT)if(o.type==='wheel')for(const p of o.cells)if(T[p]===E.wheel)T[p]=0;ENT.length=0}
function drawEnts(g,s){for(const o of ENT){if(o.dead)continue;
  if(o.type==='ball'){g.fillStyle='#d9dde8';g.beginPath();g.arc(o.x,o.y,o.r,0,Math.PI*2);g.fill();g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.arc(o.x-o.r*.35,o.y-o.r*.35,o.r*.3,0,Math.PI*2);g.fill()}
  else if(o.type==='box'){g.fillStyle='#b07a42';g.fillRect(o.x,o.y,o.w,o.h);g.strokeStyle='#6b4520';g.lineWidth=.8;g.strokeRect(o.x+.4,o.y+.4,o.w-.8,o.h-.8);g.beginPath();g.moveTo(o.x,o.y);g.lineTo(o.x+o.w,o.y+o.h);g.moveTo(o.x+o.w,o.y);g.lineTo(o.x,o.y+o.h);g.stroke()}
  else if(o.type==='shape'){for(const c of o.cells){g.fillStyle=c[2];g.fillRect(o.x+c[0],o.y+c[1],1.02,1.02)}}
  else if(o.type==='player'||o.type==='fighter'){const x=o.x+.5,y=o.y,w=Math.sin(o.t*.35)*(Math.abs(o.vx)>.1?1.6:0),hand=o.punch>0?3.2:1.6;g.strokeStyle=o.hurt>0&&(o.hurt&2)?'#ff4040':o.col;g.lineWidth=.9;g.lineCap='round';
    g.beginPath();g.arc(x,y-7.7,1.3,0,Math.PI*2);g.stroke();g.beginPath();g.moveTo(x,y-6.4);g.lineTo(x,y-3);g.moveTo(x,y-3);g.lineTo(x+w,y);g.moveTo(x,y-3);g.lineTo(x-w,y);g.moveTo(x,y-5.4);g.lineTo(x+o.face*hand,y-4.6+(o.punch>0?-.6:0));g.moveTo(x,y-5.4);g.lineTo(x-o.face*1.2,y-3.8);g.stroke();
    if(o.type==='player'){g.fillStyle=o.col;g.fillRect(x-.3,y-12,.6,1.4)}}}}
