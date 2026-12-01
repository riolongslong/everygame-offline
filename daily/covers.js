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

/* ---------------- THE BRIDGE: four words in panels around one blank tile ---------------- */
function bridge(g,W,H,t){
  const s=Math.min(W/320,H/200);g.save();g.scale(s,s);const ox=(W/s-320)/2,oy=(H/s-200)/2;W/=s;H/=s;
  g.fillStyle='#fbf8f1';g.fillRect(0,0,W,H);g.translate(ox,oy);
  const p=(t%6)/6,gut=7,cx=160,cy=100;
  const Q=[[0,0,cx-gut/2,cy-gut/2,'#ede5d6','#e4dac8'],[cx+gut/2,0,320,cy-gut/2,'#f0e9dc','#e2d7c3'],[0,cy+gut/2,cx-gut/2,200,'#e9e0cf','#ddd1bb'],[cx+gut/2,cy+gut/2,320,200,'#efe7d8','#e0d5c0']];
  Q.forEach(([x1,y1,x2,y2,c1,c2],i)=>{const gr=g.createLinearGradient(x1,y1,x2,y2);gr.addColorStop(0,c1);gr.addColorStop(1,c2);g.fillStyle=gr;g.fillRect(x1-ox-2,y1-oy*(i<2?1:0)-2,x2-x1+ox+4,y2-y1+oy+4);
    g.globalAlpha=.05;g.fillStyle='#5a4a32';for(let k=0;k<70;k++){const xx=x1+((k*71+i*19)%Math.max(1,(x2-x1))),yy=y1+((k*37+i*11)%Math.max(1,(y2-y1)));g.fillRect(xx,yy,1+(k%3),1)}g.globalAlpha=1});
  // ochre threads running in along the gutters
  const k=ease(seg(p,.05,.5));g.strokeStyle='#b5651d';g.lineWidth=1.6;g.beginPath();
  g.moveTo(cx-cx*k,cy);g.lineTo(cx,cy);g.moveTo(cx+cx*k,cy);g.lineTo(cx,cy);g.moveTo(cx,cy-cy*k);g.lineTo(cx,cy);g.moveTo(cx,cy+cy*k);g.lineTo(cx,cy);g.stroke();
  g.fillStyle='#3a3226';g.font='600 11px Figtree,sans-serif';
  const L=[['HOUSE',34,40,'left'],['CREDIT',286,40,'right'],['POKER',34,168,'left'],['BUSINESS',286,168,'right']];
  L.forEach(([w,x,y,al],i)=>{g.textAlign=al;const a=.55+.45*ease(seg(p,.02+i*.05,.2+i*.05));g.globalAlpha=a;
    const sp=w.split('').join(String.fromCharCode(8202));g.font='700 13px Fraunces,Georgia,serif';g.fillText(sp,x,y);g.globalAlpha=1});
  const T=50;g.shadowColor='rgba(60,40,20,.25)';g.shadowBlur=14;g.shadowOffsetY=4;g.fillStyle='#fbf8f1';g.fillRect(cx-T/2,cy-T/2,T,T);g.shadowColor='transparent';
  g.strokeStyle='#141414';g.lineWidth=1.2;g.strokeRect(cx-T/2+.5,cy-T/2+.5,T-1,T-1);
  const typed=Math.floor(seg(p,.55,.75)*4+1e-4),fade=1-seg(p,.93,1);g.textAlign='center';
  if(typed>0){g.globalAlpha=fade;g.fillStyle='#b5651d';g.font='800 13px Fraunces,Georgia,serif';g.fillText('CARD'.slice(0,typed),cx,cy+5);g.globalAlpha=1}
  else{g.fillStyle='#141414';g.font='600 24px Fraunces,Georgia,serif';g.fillText('?',cx,cy+8)}
  g.restore()}

/* ---------------- THE SWITCH: a 3×3 pattern with one square missing, and four options ---------------- */
function shp(g,k,x,y,r,fill){g.save();g.translate(x,y);g.lineWidth=1.8;g.strokeStyle='#fff';g.fillStyle='#fff';g.beginPath();
  if(k===0)g.arc(0,0,r,0,7);else if(k===1)g.rect(-r*.85,-r*.85,r*1.7,r*1.7);else{g.moveTo(0,-r);g.lineTo(r,r*.8);g.lineTo(-r,r*.8);g.closePath()}
  if(fill===2)g.fill();else if(fill===1){g.stroke();g.save();g.clip();g.fillRect(-r-2,0,2*r+4,r+2);g.restore()}else g.stroke();g.restore()}
function swtch(g,W,H,t){
  const s=Math.min(W/320,H/200);g.save();g.scale(s,s);const ox=(W/s-320)/2,oy=(H/s-200)/2;W/=s;H/=s;
  g.fillStyle='#000';g.fillRect(0,0,W,H);g.translate(ox,oy);
  const p=(t%6)/6,cs=46,x0=34,y0=31;
  for(let r=0;r<3;r++)for(let c=0;c<3;c++){const x=x0+c*cs,y=y0+r*cs;g.strokeStyle='#fff';g.lineWidth=1.6;g.strokeRect(x,y,cs,cs);
    const last=r===2&&c===2;
    if(!last)shp(g,r,x+cs/2,y+cs/2,11,c);
    else{const fill=ease(seg(p,.6,.75));if(fill>0){g.globalAlpha=fill;shp(g,2,x+cs/2,y+cs/2,11,2);g.globalAlpha=1;g.strokeStyle='#2d5bff';g.lineWidth=3;g.strokeRect(x+2,y+2,cs-4,cs-4)}
      else{g.fillStyle='#fff';g.font='700 26px "Space Grotesk",sans-serif';g.textAlign='center';g.fillText('?',x+cs/2,y+cs/2+9)}}}
  // the four options
  const O=[[1,2],[2,1],[2,2],[0,2]],bx=214,by=40,os=38;g.textAlign='center';
  O.forEach(([k,f],i)=>{const x=bx+(i%2)*(os+14),y=by+Math.floor(i/2)*(os+30),pick=i===2,lift=pick?ease(seg(p,.35,.55))*(1-seg(p,.6,.62)):0;
    g.globalAlpha=pick&&p>.6&&p<.95?.25:1;g.strokeStyle=pick&&lift>0?'#2d5bff':'#fff';g.lineWidth=pick&&lift>0?3:1.4;g.strokeRect(x,y-lift*6,os,os);shp(g,k,x+os/2,y+os/2-lift*6,9,f);g.globalAlpha=1;
    g.fillStyle='#8b8b8b';g.font='700 9px "Space Grotesk",sans-serif';g.fillText('ABCD'[i],x+os/2,y+os+13)});
  g.restore()}

const DRAW={tell,bridge,switch:swtch};
const POSTER={tell:1.0,bridge:3.1,switch:1.0};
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
