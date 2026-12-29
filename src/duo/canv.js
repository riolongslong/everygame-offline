/* ===== canvas helpers for the physics games =====
   A turn-based physics game works out the whole shot at once in move() and returns frames; playback shows them.
   The shooter's device adds where everything ended (m.e) to the move, and the other device ends there too, so tiny
   differences between two phones' arithmetic can never add up. V is what is on screen; view(G) resets it from the state. */
let CV=null,cx=null,VW=360,VH=560,VS=1,V={},SPD=1,CLK=0,FX=[];
const TAU=Math.PI*2,hyp=Math.hypot,q3=v=>Math.round(v*1000)/1000,lerp=(a,b,t)=>a+(b-a)*t;
const AIM={on:false,a:0,p:0,key:false};
function stage(W,H){VW=W;VH=H;const el=$('#bd');if(!$('#cv')){el.innerHTML='<div class="cvw"><canvas id="cv" tabindex="0" aria-label="The playing area"></canvas></div><div id="ex" class="row"></div>';CV=$('#cv');cx=CV.getContext('2d');bindAim()}
  const w=Math.min(el.clientWidth||360,(innerHeight-(GAME.pad||190))*W/H),d=Math.min(2.5,devicePixelRatio||1);if(CV._w!==w||CV._d!==d||CV._h!==H/W){CV._w=w;CV._d=d;CV._h=H/W;CV.style.width=w+'px';CV.style.height=w*H/W+'px';CV.width=Math.round(w*d);CV.height=Math.round(w*H/W*d)}VS=CV.width/W}
const wpos=e=>{const r=CV.getBoundingClientRect();return[(e.clientX-r.left)/r.width*VW,(e.clientY-r.top)/r.height*VH]};
/* pull back like a catapult anywhere on the screen, or use the arrow keys and Space */
function bindAim(){let s=null;const pull=GAME.pull||130;
  CV.addEventListener('pointerdown',e=>{if(GAME.down&&GAME.down(...wpos(e),e))return;if(GAME.noPull||!canAct(me()))return;e.preventDefault();try{CV.setPointerCapture(e.pointerId)}catch(_){}s=wpos(e);AIM.on=true;AIM.key=false;AIM.p=0});
  CV.addEventListener('pointermove',e=>{if(GAME.over_&&GAME.over_(...wpos(e),e))return;if(!s)return;const p=wpos(e),dx=s[0]-p[0],dy=s[1]-p[1],l=hyp(dx,dy);if(l>4)AIM.a=Math.atan2(dy,dx);AIM.p=clamp((l-8)/pull,0,1)});
  const up=e=>{if(GAME.up)GAME.up(...wpos(e),e);if(!s)return;s=null;AIM.on=false;if(AIM.p>.04&&canAct(me()))GAME.fire(q3(AIM.a),q3(AIM.p));AIM.p=0};CV.addEventListener('pointerup',up);CV.addEventListener('pointercancel',e=>{if(GAME.up&&GAME.noPull)GAME.up(...wpos(e),e);s=null;AIM.on=false;AIM.p=0});
  addEventListener('keydown',e=>{if(!G||GAME.noPull||!canAct(me())||e.target.tagName==='INPUT')return;const k=e.key;if(!/^Arrow| /.test(k))return;e.preventDefault();if(!AIM.key){AIM.key=true;AIM.p=.5;if(GAME.aim0)AIM.a=GAME.aim0(G)}
    if(k==='ArrowLeft')AIM.a-=.03;if(k==='ArrowRight')AIM.a+=.03;if(k==='ArrowUp')AIM.p=Math.min(1,AIM.p+.03);if(k==='ArrowDown')AIM.p=Math.max(.06,AIM.p-.03);if(k===' '){AIM.key=false;const p=AIM.p;AIM.p=0;GAME.fire(q3(AIM.a),q3(p))}})}
const aiming=()=>AIM.on||AIM.key;
/* show frames at 60 a second */
function playback(fr,show){return new Promise(res=>{const tok=U.tok,t0=performance.now();let n=-1;(function f(t){if(tok!==U.tok)return res();const i=Math.min(fr.length-1,Math.floor(Math.max(0,t-t0)/1000*60*SPD));while(n<i)show(fr[++n],n);if(i>=fr.length-1)return res();requestAnimationFrame(f)})(t0)})}
function burst(x,y,c,n,s){for(let i=0;i<n;i++){const a=Math.random()*TAU,v=(.3+Math.random())*(s||90);FX.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.5+Math.random()*.5,t:0,c:Array.isArray(c)?c[i%c.length]:c,r:2+Math.random()*3})}}
const say=(x,y,t,c)=>FX.push({x,y,vx:0,vy:-34,l:1.3,t:0,txt:t,c:c||'#fff'});
function fxDraw(g,dt,gr){FX=FX.filter(f=>(f.t+=dt)<f.l);for(const f of FX){f.x+=f.vx*dt;f.y+=f.vy*dt;if(!f.txt)f.vy+=(gr||0)*dt;g.globalAlpha=Math.min(1,(1-f.t/f.l)*2);if(f.txt)text(g,f.txt,f.x,f.y,20,f.c,'rgba(0,0,0,.65)');else disc(g,f.x,f.y,f.r,f.c)}g.globalAlpha=1}
function disc(g,x,y,r,c,s,w){g.beginPath();g.arc(x,y,Math.max(0,r),0,TAU);if(c){g.fillStyle=c;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=w||2;g.stroke()}}
function box(g,x,y,w,h,r,c){g.beginPath();g.roundRect(x,y,w,h,r);if(c){g.fillStyle=c;g.fill()}}
function poly(g,P,c){g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();if(c){g.fillStyle=c;g.fill()}}
function text(g,t,x,y,s,c,o,al){g.font=`400 ${s}px "Lilita One",sans-serif`;g.textAlign=al||'center';g.textBaseline='middle';if(o){g.lineJoin='round';g.lineWidth=s*.24;g.strokeStyle=o;g.strokeText(t,x,y)}g.fillStyle=c;g.fillText(t,x,y)}
function shade(h,k){const n=parseInt(h.slice(1),16),f=v=>Math.round(clamp(k<1?v*k:v+(255-v)*(k-1),0,255));return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`}
/* the pull-back arrow, coloured by power */
function arrow(g,x,y,a,p,len){const l=16+p*(len||70),c=`hsl(${120-p*120} 90% 52%)`;g.save();g.translate(x,y);g.rotate(a);g.lineCap='round';g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=9;g.beginPath();g.moveTo(12,0);g.lineTo(l,0);g.stroke();g.strokeStyle=c;g.lineWidth=5.5;g.stroke();g.fillStyle=c;g.beginPath();g.moveTo(l+13,0);g.lineTo(l-2,-8);g.lineTo(l-2,8);g.closePath();g.fill();g.restore()}
function windTag(g,w,x,y){box(g,x-44,y-13,88,26,13,'rgba(10,20,30,.55)');text(g,w?`${w<0?'◀ ':''}${Math.abs(w)}${w>0?' ▶':''}`:'No wind',x,y+1,14,'#fff')}
const PC2=()=>['#46a6ff','#ff5b6e'];let lastT=0;
(function frame(t){const dt=Math.min(.05,(t-lastT)/1000||0);lastT=t;CLK+=dt;const g0=G;if(!G)G=U.demo||null;if(G&&CV&&CV.isConnected){cx.setTransform(VS,0,0,VS,0,0);try{GAME.paint(cx,dt)}catch(e){if(!frame.e){frame.e=1;console.error(e)}}}G=g0;requestAnimationFrame(frame)})(0);
/* bounce a ball off a line; returns true when it touched */
function hitSeg(b,r,x1,y1,x2,y2,e){const dx=x2-x1,dy=y2-y1,l=dx*dx+dy*dy||1,u=clamp(((b.x-x1)*dx+(b.y-y1)*dy)/l,0,1),px=x1+dx*u,py=y1+dy*u;let nx=b.x-px,ny=b.y-py,d=hyp(nx,ny);if(d>=r)return false;if(!d){nx=-dy;ny=dx;d=hyp(nx,ny)}nx/=d;ny/=d;b.x=px+nx*r;b.y=py+ny*r;const v=b.vx*nx+b.vy*ny;if(v<0){b.vx-=(1+e)*v*nx;b.vy-=(1+e)*v*ny}return -v}
