/* EveryGame Daily covers: drawn in code so they stay sharp at any size and are entirely original.
   EGDCOV.draw(ctx, kind, w, h, t) paints one frame; EGDCOV.mount(canvas, kind, hoverEl) animates on hover. */
(function(){
const ease=x=>x<0?0:x>1?1:1-Math.pow(1-x,3);
const seg=(p,a,b)=>p<=a?0:p>=b?1:(p-a)/(b-a);
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}

/* ---------------- THE TELL: evidence on a desk under a lamp ---------------- */
function tell(g,W,H,t){
  const s=Math.min(W/320,H/200);g.save();g.scale(s,s);W/=s;H/=s;
  let gr=g.createRadialGradient(W*.58,-20,10,W*.55,H*.2,W*.95);gr.addColorStop(0,'#5a4636');gr.addColorStop(.35,'#241c1b');gr.addColorStop(1,'#0a0808');g.fillStyle=gr;g.fillRect(0,0,W,H);
  g.globalAlpha=.06;for(let i=0;i<40;i++){g.fillStyle=i%2?'#fff':'#000';g.fillRect(0,i*5+((i*37)%5),W,1)}g.globalAlpha=1;
  const C=[[70,62,104,64,-.09],[200,52,98,62,.07],[92,138,100,62,.05],[214,136,106,66,-.06]];
  const pins=C.map(([x,y,w,h,r])=>[x+Math.sin(r)*-h/2*0,y-h/2+6]);
  const p=(t%7)/7;
  C.forEach(([x,y,w,h,r],i)=>{g.save();g.translate(x,y);g.rotate(r);
    g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=12;g.shadowOffsetY=5;g.fillStyle='#e6dece';g.fillRect(-w/2,-h/2,w,h);g.shadowColor='transparent';
    g.fillStyle='#a3121c';g.font='600 6.5px "IBM Plex Mono",monospace';g.fillText('EXHIBIT '+'ABCD'[i],-w/2+7,-h/2+12);
    g.fillStyle='rgba(30,24,24,.55)';for(let l=0;l<3;l++){const lw=[w-18,w-30,w-44][l]-((i*13+l*7)%14);g.fillRect(-w/2+7,-h/2+20+l*10,lw,3)}
    if(i===3){g.save();g.beginPath();g.rect(-w/2,-h/2,w,h);g.clip();const slide=ease(seg(p,.25,.42))-ease(seg(p,.86,.98)),bx=-w/2+5+slide*(w+20);
      if(slide>.55){g.save();g.rotate(-.2);g.strokeStyle='#c1121f';g.lineWidth=2.2;g.globalAlpha=Math.min(1,(slide-.55)*4);rr(g,-30,-11,60,22,3);g.stroke();g.fillStyle='#c1121f';g.font='900 15px Fraunces,Georgia,serif';g.textAlign='center';g.fillText('FALSE',0,5);g.restore()}
      g.fillStyle='#0b0909';g.fillRect(bx,-h/2+17,w-10,24);g.restore()}
    g.restore()});
  // red string between three pins
  const P=C.slice(0,3).map(([x,y,w,h,r])=>[x+Math.sin(r)*(h/2-6),y-Math.cos(r)*(h/2-6)]);
  g.strokeStyle='#c1121f';g.lineWidth=1.4;g.beginPath();g.moveTo(...P[0]);
  [[1,0],[2,1],[0,2]].forEach(([a,b])=>{const mx=(P[a][0]+P[b][0])/2,my=(P[a][1]+P[b][1])/2+10+Math.sin(t*1.3+a)*1.5;g.quadraticCurveTo(mx,my,...P[a])});g.stroke();
  C.forEach(([x,y,w,h,r])=>{const px=x+Math.sin(r)*(h/2-6),py=y-Math.cos(r)*(h/2-6);const pg=g.createRadialGradient(px-1,py-1,.5,px,py,4);pg.addColorStop(0,'#ff7a7a');pg.addColorStop(1,'#7d0b13');g.fillStyle=pg;g.beginPath();g.arc(px,py,3.4,0,7);g.fill()});
  // lamp glow flicker
  g.globalCompositeOperation='overlay';g.fillStyle=`rgba(255,200,140,${.05+.02*Math.sin(t*9)})`;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';
  gr=g.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,W*.75);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.6)');g.fillStyle=gr;g.fillRect(0,0,W,H);
  g.restore()}

/* ---------------- THE BRIDGE: four words, lines drawing to a blank ---------------- */
function bridge(g,W,H,t){
  const s=Math.min(W/320,H/200);g.save();g.scale(s,s);const ox=(W/s-320)/2,oy=(H/s-200)/2;W/=s;H/=s;
  g.fillStyle='#f4efe4';g.fillRect(0,0,W,H);g.translate(ox,oy);
  g.fillStyle='rgba(20,20,20,.035)';for(let i=0;i<260;i++){g.fillRect((i*97)%320,(i*53)%200,1,1)}
  g.fillStyle='#141414';g.fillRect(16,16,288,2.4);g.fillRect(16,20,288,.8);g.fillRect(16,182,288,.8);
  const cx=160,cy=104,T=46,p=(t%6)/6;
  const Wd=[['HOUSE',58,56,'left'],['CREDIT',262,56,'right'],['POKER',58,158,'left'],['BUSINESS',262,158,'right']];
  Wd.forEach(([w,x,y,al],i)=>{g.textAlign=al==='left'?'left':'right';g.fillStyle='#141414';g.font=`${i%2?'italic 600':'700'} ${i===3?17:21}px Fraunces,Georgia,serif`;g.fillText(w,al==='left'?x-30:x+30,y);
    const k=ease(seg(p,.05+i*.08,.35+i*.08)),sx=al==='left'?x+40+(w.length*2):x-48-(w.length*2.4),sy=y-6,ex=cx+(al==='left'?-T/2:T/2),ey=cy+(y<cy?-T/2+8:T/2-8);
    g.strokeStyle='#b5651d';g.lineWidth=1.3;g.setLineDash([]);g.beginPath();g.moveTo(sx,sy);
    const steps=24;for(let j=1;j<=steps*k;j++){const u=j/steps,mx=(sx+ex)/2,my=(sy+ey)/2+(y<cy?-14:14);const qx=(1-u)*(1-u)*sx+2*(1-u)*u*mx+u*u*ex,qy=(1-u)*(1-u)*sy+2*(1-u)*u*my+u*u*ey;g.lineTo(qx,qy)}g.stroke();
    if(k>=1){g.fillStyle='#b5651d';g.beginPath();g.arc(ex,ey,2,0,7);g.fill()}});
  g.strokeStyle='#141414';g.lineWidth=2;g.strokeRect(cx-T/2,cy-T/2,T,T);
  const typed=Math.floor(seg(p,.62,.8)*4+.0001),fade=1-seg(p,.92,1);
  g.textAlign='center';g.font='800 15px Fraunces,Georgia,serif';
  if(typed>0){g.fillStyle=`rgba(181,101,29,${fade})`;g.fillRect(cx-T/2+3,cy-T/2+3,T-6,T-6);g.fillStyle=`rgba(244,239,228,${fade})`;g.fillText('CARD'.slice(0,typed),cx,cy+5)}
  else{g.fillStyle='#141414';g.font='700 22px Fraunces,Georgia,serif';g.fillText('?',cx,cy+8)}
  g.fillStyle='#6d675d';g.font='600 7px Figtree,sans-serif';g.textAlign='left';g.fillText('FOUR WORDS',16,30);g.textAlign='right';g.fillText('ONE CONNECTION',304,30);
  g.restore()}

/* ---------------- THE SWITCH: a grid applying its rule one step at a time ---------------- */
const SH=['circle','square','tri','arrow','cross'];
function shape(g,k,x,y,r,fill,rot){g.save();g.translate(x,y);g.rotate(rot);g.lineWidth=1.6;g.strokeStyle='#fff';g.fillStyle='#fff';g.beginPath();
  if(k==='circle')g.arc(0,0,r,0,7);else if(k==='square')g.rect(-r*.85,-r*.85,r*1.7,r*1.7);
  else if(k==='tri'){g.moveTo(0,-r);g.lineTo(r*.95,r*.75);g.lineTo(-r*.95,r*.75);g.closePath()}
  else if(k==='arrow'){g.moveTo(-r,0);g.lineTo(r*.6,0);g.moveTo(r*.05,-r*.6);g.lineTo(r*.7,0);g.lineTo(r*.05,r*.6);g.stroke();g.restore();return}
  else{g.moveTo(-r*.8,-r*.8);g.lineTo(r*.8,r*.8);g.moveTo(r*.8,-r*.8);g.lineTo(-r*.8,r*.8);g.stroke();g.restore();return}
  fill?g.fill():g.stroke();g.restore()}
function swtch(g,W,H,t){
  const s=Math.min(W/320,H/200);g.save();g.scale(s,s);const ox=(W/s-320)/2,oy=(H/s-200)/2;W/=s;H/=s;
  g.fillStyle='#000';g.fillRect(0,0,W,H);g.translate(ox,oy);
  const cols=9,rows=5,cs=30,x0=160-cs*(cols-1)/2,y0=100-cs*(rows-1)/2,step=1.1,k=Math.floor(t/step),f=ease(seg((t%step)/step,.15,.75));
  g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=1;for(let c=0;c<=cols;c++){g.beginPath();g.moveTo(x0-cs/2+c*cs,y0-cs/2);g.lineTo(x0-cs/2+c*cs,y0+cs*(rows-.5));g.stroke()}
  for(let r=0;r<=rows;r++){g.beginPath();g.moveTo(x0-cs/2,y0-cs/2+r*cs);g.lineTo(x0+cs*(cols-.5),y0-cs/2+r*cs);g.stroke()}
  g.save();g.beginPath();g.rect(x0-cs/2,y0-cs/2,cs*cols,cs*rows);g.clip();
  for(let r=0;r<rows;r++){const dir=r%2?1:-1;
    for(let c=-1;c<=cols;c++){const id=((r*3+c-k*dir)%5+5)%5,x=x0+(c+dir*f)*cs,y=y0+r*cs,fill=((r+c-k*dir)%3+3)%3===0;
      shape(g,SH[id],x,y,8.5,fill,SH[id]==='arrow'?(k+f)*Math.PI/2*dir:0)}}
  g.restore();
  const hc=6,hr=2,hx=x0+hc*cs,hy=y0+hr*cs,pulse=.6+.4*Math.sin(t*3);
  g.strokeStyle=`rgba(45,91,255,${pulse})`;g.lineWidth=3;g.strokeRect(hx-cs/2+1.5,hy-cs/2+1.5,cs-3,cs-3);
  g.fillStyle='#fff';g.font='700 8px "Space Grotesk",sans-serif';g.textAlign='left';g.fillText('A → B',16,16);g.textAlign='right';g.fillText('RULE ?',304,16);
  g.fillText(String(3+k%7)+' / 9',304,194);g.textAlign='left';g.fillText('STEP '+(k%9+1),16,194);
  g.restore()}

const DRAW={tell,bridge,switch:swtch};
const POSTER={tell:1.0,bridge:3.6,switch:2.2};
let runs=[];
function draw(g,kind,w,h,t){DRAW[kind](g,w,h,t==null?POSTER[kind]:t)}
function mount(cv,kind,hoverEl){
  const dpr=Math.min(2,devicePixelRatio||1),fit=()=>{const r=cv.getBoundingClientRect();if(!r.width)return false;cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr);return true};
  const g=cv.getContext('2d');let t=POSTER[kind],raf=0,last=0,hot=false;
  const paint=()=>{g.setTransform(dpr,0,0,dpr,0,0);draw(g,kind,cv.width/dpr,cv.height/dpr,t)};
  const mode=(()=>{try{return localStorage.getItem('eg.covers2')||'hover'}catch(e){return 'hover'}})(),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const loop=now=>{raf=0;if(!(hot||mode==='always')||reduce)return;const dt=Math.min(.05,(now-(last||now))/1000);last=now;t+=dt;paint();raf=requestAnimationFrame(loop)};
  const go=()=>{if(!raf){last=0;raf=requestAnimationFrame(loop)}};
  const el=hoverEl||cv;el.addEventListener('pointerenter',()=>{hot=true;go()});el.addEventListener('pointerleave',()=>{hot=false});
  el.addEventListener('touchstart',()=>{hot=true;go();setTimeout(()=>hot=false,2500)},{passive:true});
  const start=()=>{if(fit()){paint();if(mode==='always')go()}};
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(start);start();
  new ResizeObserver(()=>{if(fit())paint()}).observe(cv);
  runs.push(()=>{cancelAnimationFrame(raf);raf=0;hot=false})}
window.EGDCOV={draw,mount,stopAll(){runs.forEach(f=>f());runs=[]}};
})();
