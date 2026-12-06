/* EveryGame Offline: animated hub covers.
   Every cover draws into a virtual box 230 units tall (width varies with the tile) and loops forever.
   Only covers on screen animate; with reduced motion they draw a single still frame. */
(()=>{
const COV={};window.EG_COVERS=COV;
const TAU=Math.PI*2;
/* ---------- toolkit ---------- */
const K={
  TAU,
  rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296}},
  lerp:(a,b,t)=>a+(b-a)*t,clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),
  ease:t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,out:t=>1-Math.pow(1-t,3),back:t=>{const c=1.7;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)},
  bounce(t){const n=7.5625,d=2.75;if(t<1/d)return n*t*t;if(t<2/d)return n*(t-=1.5/d)*t+.75;if(t<2.5/d)return n*(t-=2.25/d)*t+.9375;return n*(t-=2.625/d)*t+.984375},
  seg:(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a))),
  rr(g,x,y,w,h,r){g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else{g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}},
  lin(g,x0,y0,x1,y1,stops){const gr=g.createLinearGradient(x0,y0,x1,y1);stops.forEach((c,i)=>gr.addColorStop(Array.isArray(c)?c[0]:i/(stops.length-1),Array.isArray(c)?c[1]:c));return gr},
  rad(g,x,y,r0,r1,stops){const gr=g.createRadialGradient(x,y,r0,x,y,r1);stops.forEach((c,i)=>gr.addColorStop(Array.isArray(c)?c[0]:i/(stops.length-1),Array.isArray(c)?c[1]:c));return gr},
  fill(g,W,H,f){g.fillStyle=f;g.fillRect(0,0,W,H)},
  glow(g,c,b){g.shadowColor=c;g.shadowBlur=b},noGlow(g){g.shadowColor='transparent';g.shadowBlur=0},
  circle(g,x,y,r,f,s,lw){g.beginPath();g.arc(x,y,Math.max(0,r),0,TAU);if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=lw||1;g.stroke()}},
  /* scrim keeps the title readable */
  scrim(g,W,H,where='bottom',a=.55,c='0,0,0'){const top=where==='top';const gr=g.createLinearGradient(0,top?0:H,0,top?H*.55:H*.45);gr.addColorStop(0,`rgba(${c},${a})`);gr.addColorStop(1,`rgba(${c},0)`);g.fillStyle=gr;g.fillRect(0,0,W,H)},
  vignette(g,W,H,a=.45){const v=g.createRadialGradient(W/2,H*.45,H*.2,W/2,H*.5,Math.max(W,H)*.8);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,`rgba(0,0,0,${a})`);g.fillStyle=v;g.fillRect(0,0,W,H)},
  /* soft light beam */
  beam(g,x,y,ang,len,wid,col){g.save();g.translate(x,y);g.rotate(ang);const gr=g.createLinearGradient(0,0,0,len);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.moveTo(-wid*.12,0);g.lineTo(wid*.12,0);g.lineTo(wid,len);g.lineTo(-wid,len);g.closePath();g.fill();g.restore()},
  /* playing card */
  card(g,x,y,w,rot,o={}){const h=w*1.4;g.save();g.translate(x,y);g.rotate(rot||0);if(o.sx!==undefined)g.scale(o.sx,1);
    g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=w*.18;g.shadowOffsetY=w*.06;K.rr(g,-w/2,-h/2,w,h,w*.09);
    if(o.back){g.fillStyle=o.back;g.fill();K.noGlow(g);g.shadowOffsetY=0;g.lineWidth=w*.05;g.strokeStyle='#f6f1e4';K.rr(g,-w/2+w*.05,-h/2+w*.05,w*.9,h-w*.1,w*.06);g.stroke();
      g.save();K.rr(g,-w/2+w*.08,-h/2+w*.08,w*.84,h-w*.16,w*.05);g.clip();g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=w*.025;for(let i=-h;i<h;i+=w*.12){g.beginPath();g.moveTo(-w,i);g.lineTo(w,i+w*1.6);g.stroke();g.beginPath();g.moveTo(w,i);g.lineTo(-w,i+w*1.6);g.stroke()}g.restore();
      K.circle(g,0,0,w*.16,null,o.emb||'rgba(240,200,110,.8)',w*.03);g.restore();return}
    g.fillStyle=K.lin(g,-w/2,-h/2,w/2,h/2,['#fffefa','#f1ebdd']);g.fill();K.noGlow(g);g.shadowOffsetY=0;g.strokeStyle='rgba(0,0,0,.12)';g.lineWidth=1;g.stroke();
    const red=o.s===1||o.s===2;g.fillStyle=red?'#c8283c':'#1d1f2b';g.textBaseline='alphabetic';g.textAlign='left';
    g.font=`700 ${w*.3}px Georgia,serif`;g.fillText(o.r||'A',-w/2+w*.08,-h/2+w*.32);g.font=`${w*.24}px serif`;g.fillText('♠♥♦♣'[o.s||0],-w/2+w*.08,-h/2+w*.56);
    g.textAlign='center';g.font=`${w*(o.big||.62)}px serif`;g.fillText('♠♥♦♣'[o.s||0],w*.06,h*.2);g.restore()},
  /* cartoon big head */
  head(g,x,y,r,o={}){g.save();g.translate(x,y);if(o.flip)g.scale(-1,1);if(o.rot)g.rotate(o.rot);
    const sk=o.skin||'#f1c7a0',hair=o.hair||'#3a2315';
    K.circle(g,-r*.92,r*.12,r*.2,K.shade(sk,.85));K.circle(g,r*.92,r*.12,r*.2,K.shade(sk,.85));
    g.fillStyle=K.rad(g,-r*.3,-r*.4,r*.1,r*1.1,[K.shade(sk,1.08),sk,K.shade(sk,.88)]);g.beginPath();g.ellipse(0,0,r,r*1.03,0,0,TAU);g.fill();
    if(o.style!=='bald'){g.fillStyle=hair;g.beginPath();if(o.style==='afro'){for(let i=0;i<11;i++){const a=Math.PI*(1.05+i*.09);g.moveTo(Math.cos(a)*r*.95,Math.sin(a)*r*.95);g.arc(Math.cos(a)*r*.95,Math.sin(a)*r*.95,r*.3,0,TAU)}g.fill();g.beginPath();g.ellipse(0,-r*.7,r*.75,r*.38,0,0,TAU)}
      else{g.moveTo(-r*.98,-r*.05);g.bezierCurveTo(-r,-r*1.25,r,-r*1.25,r*.98,-r*.05);g.bezierCurveTo(r*.7,-r*.62,r*.1,-r*.72,-r*.98,-r*.05)}g.fill()}
    if(o.band){g.fillStyle=o.band;g.fillRect(-r*.95,-r*.55,r*1.9,r*.2);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(-r*.95,-r*.5,r*1.9,r*.05)}
    if(o.helmet){g.fillStyle=o.helmet;g.beginPath();g.moveTo(-r*1.02,-r*.1);g.bezierCurveTo(-r*1.05,-r*1.3,r*1.05,-r*1.3,r*1.02,-r*.1);g.quadraticCurveTo(0,-r*.35,-r*1.02,-r*.1);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(-r*.35,-r*.75,r*.25,r*.08,-.3,0,TAU);g.fill()}
    // eyes
    const lx=o.look||.15;for(const ex of [-.33,.33]){g.fillStyle='#fff';g.beginPath();g.ellipse(r*ex,-r*.05,r*.19,r*.23,0,0,TAU);g.fill();K.circle(g,r*(ex+lx*.4),-r*.02,r*.1,'#1b1b1b');K.circle(g,r*(ex+lx*.4+.03),-r*.06,r*.035,'#fff')}
    g.strokeStyle=K.shade(hair,1);g.lineWidth=r*.08;g.lineCap='round';for(const ex of [-.33,.33]){g.beginPath();g.moveTo(r*(ex-.15),-r*.36+(o.brow||0)*r);g.quadraticCurveTo(r*ex,-r*.44,r*(ex+.15),-r*.36-(o.brow||0)*r*ex*3);g.stroke()}
    g.strokeStyle=K.shade(sk,.7);g.lineWidth=r*.06;g.beginPath();g.moveTo(r*.02,r*.08);g.quadraticCurveTo(-r*.06,r*.3,r*.06,r*.3);g.stroke();
    if(o.mouth==='o'){K.circle(g,0,r*.55,r*.13,'#5a1a14')}else{g.fillStyle='#5a1a14';g.beginPath();g.moveTo(-r*.32,r*.45);g.quadraticCurveTo(0,r*.82,r*.32,r*.45);g.closePath();g.fill();g.fillStyle='#fff';g.fillRect(-r*.24,r*.46,r*.48,r*.08)}
    if(o.shades){g.fillStyle='#111';K.rr(g,-r*.62,-r*.2,r*.55,r*.3,r*.1);g.fill();K.rr(g,r*.07,-r*.2,r*.55,r*.3,r*.1);g.fill();g.fillRect(-r*.1,-r*.12,r*.2,r*.05);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(-r*.5,-r*.15,r*.15,r*.05)}
    g.restore()},
  shade(hex,k){if(hex[0]!=='#')return hex;const n=parseInt(hex.slice(1),16);return'#'+[16,8,0].map(s=>Math.min(255,Math.round(((n>>s)&255)*k)).toString(16).padStart(2,'0')).join('')},
  football(g,x,y,r,rot){g.save();g.translate(x,y);g.rotate(rot||0);K.circle(g,0,0,r,K.rad(g,-r*.3,-r*.3,r*.1,r,['#ffffff','#dfe3ea']));g.fillStyle='#1d1f2b';
    const pent=(cx,cy,s)=>{g.beginPath();for(let i=0;i<5;i++){const a=-Math.PI/2+i*TAU/5;g.lineTo(cx+Math.cos(a)*s,cy+Math.sin(a)*s)}g.closePath();g.fill()};pent(0,0,r*.38);for(let i=0;i<5;i++){const a=-Math.PI/2+i*TAU/5;g.save();g.beginPath();g.arc(0,0,r,0,TAU);g.clip();pent(Math.cos(a)*r*.95,Math.sin(a)*r*.95,r*.3);g.restore()}
    K.circle(g,0,0,r,null,'rgba(0,0,0,.25)',1);g.restore()},
  basketball(g,x,y,r,rot){g.save();g.translate(x,y);g.rotate(rot||0);K.circle(g,0,0,r,K.rad(g,-r*.35,-r*.35,r*.1,r,['#ffab5e','#e8661c','#b9470e']));g.strokeStyle='#2a1406';g.lineWidth=r*.09;
    g.beginPath();g.moveTo(-r,0);g.lineTo(r,0);g.moveTo(0,-r);g.lineTo(0,r);g.stroke();g.beginPath();g.arc(-r*1.3,0,r*.95,-.72,.72);g.stroke();g.beginPath();g.arc(r*1.3,0,r*.95,Math.PI-.72,Math.PI+.72);g.stroke();g.restore()},
  text(g,s,x,y,o={}){g.save();g.font=o.font||'400 30px "Lilita One",sans-serif';g.textAlign=o.align||'left';g.textBaseline=o.base||'alphabetic';if(o.stroke){g.lineJoin='round';g.lineWidth=o.lw||6;g.strokeStyle=o.stroke;g.strokeText(s,x,y)}if(o.glow){g.shadowColor=o.glow;g.shadowBlur=o.gb||14}g.fillStyle=o.fill||'#fff';g.fillText(s,x,y);g.restore()},
  stars(g,W,H,S,n=40,col='255,255,255',t=0){if(!S.st){const r=K.rng(9);S.st=Array.from({length:n},()=>({x:r(),y:r(),s:.4+r()*1.4,p:r()*TAU}))}for(const s of S.st){g.fillStyle=`rgba(${col},${.35+.35*Math.sin(t*2+s.p)})`;g.fillRect(s.x*W,s.y*H,s.s,s.s)}},
  confetti(g,W,H,t,n,seed,cols){const r=K.rng(seed);for(let i=0;i<n;i++){const x=(r()*W+t*20*(r()-.5))%W,sp=30+r()*50,y=((r()*H+t*sp)%(H+20))-10,a=t*3+r()*TAU;g.save();g.translate(x,y);g.rotate(a);g.fillStyle=cols[i%cols.length];g.fillRect(-3,-1.5,6,3);g.restore()}}
};
window.EG_K=K;
/* ---------- detailed heads: the same big-head and shop-face art the games use ---------- */
const HIMG={};K._dirty=0;
function svgImg(key,svg){if(HIMG[key])return HIMG[key];const im=new Image();im.onload=()=>{K._dirty++};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);return HIMG[key]=im}
const flatHead=K.head;
K.head=function(g,x,y,r,o={}){const E=window.EGS;if(!E||!E.bigHead)return flatHead(g,x,y,r,o);
  const look=Math.round((o.look||0)*8)/2,key='h'+[o.skin,o.hair,o.style,o.band,o.helmet,look].join('|');
  const style=o.style==='afro'?3:o.style==='bald'?4:o.style==='short'?0:o.style==='long'?5:((key.length%2)?0:1);let over='';
  if(o.band)over=`<path d="M15.5 33 Q50 22 84.5 33 L85 38.5 Q50 27.5 15 38.5Z" fill="${o.band}"/><path d="M17 34 Q50 24 83 34" stroke="#fff" stroke-width="1.1" opacity=".4" fill="none"/>`;
  if(o.helmet)over=`<path d="M12 40 C8 2 92 2 88 40 C74 32 26 32 12 40Z" fill="${o.helmet}" stroke="rgba(0,0,0,.3)" stroke-width="1.5"/><path d="M20 34 C30 28 70 28 80 34" stroke="#fff" stroke-width="3" fill="none"/><rect x="8" y="34" width="12" height="18" rx="5" fill="${o.helmet}"/><rect x="80" y="34" width="12" height="18" rx="5" fill="${o.helmet}"/><ellipse cx="38" cy="14" rx="10" ry="4" fill="#fff" opacity=".3"/>`;
  let h=0;for(const ch of key)h=(h*31+ch.charCodeAt(0))%997;
  const im=svgImg(key,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="6 -4 88 88">${E.bigHead({id:h+1,skin:o.skin||'#f1c7a1',hair:o.hair||'#3a2315',style,grin:o.mouth!=='flat',look,over,hideHair:!!o.helmet})}</svg>`);
  if(!im.complete||!im.naturalWidth)return flatHead(g,x,y,r,o);
  const s=r*88/35;g.save();g.translate(x,y);if(o.flip)g.scale(-1,1);if(o.rot)g.rotate(o.rot);g.drawImage(im,-s/2,-s/2-s*2/88,s,s);g.restore()};
K.face=function(g,x,y,r,id){const E=window.EGS;if(!E)return;const it=E.CAT.av.items.find(a=>a.id===id);if(!it)return;
  const im=svgImg('f'+id,E.avatarSVG(it,{bare:1}).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '));if(!im.complete||!im.naturalWidth)return;
  const w=r*100/21.5,h=w*1.1;g.drawImage(im,x-w/2,y-h*(54/110),w,h)};

/* ---------- runner ---------- */
function keyOf(a){const h=a.getAttribute('href')||'';if(h.startsWith('shop/'))return 'casino-shop';if(h.startsWith('casino/'))return 'casino-'+(h.split('#')[1]||'lobby');return h.split('/')[0]}
const MODE_KEY='eg.covers2';
const coverMode=()=>{try{return localStorage.getItem(MODE_KEY)||'hover'}catch(e){return 'hover'}};
function boot(){const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,items=[];let mode=coverMode();
  document.querySelectorAll('a.tile').forEach(a=>{const k=keyOf(a),c=COV[k];if(!c)return;const sc=a.querySelector('.scene');if(!sc)return;
    const cv=document.createElement('canvas');cv.className='cov';cv.setAttribute('aria-hidden','true');sc.prepend(cv);a.classList.add('cv-on','cv-'+k);
    if(c.title&&!sc.querySelector('.lg')){const d=document.createElement('div');d.className='lg cv-lg';d.innerHTML=c.title;sc.appendChild(d)}
    if(c.lg)sc.querySelector('.lg')&&(sc.querySelector('.lg').innerHTML=c.lg);
    const it={a,cv,k,c,S:{},vis:false,hot:false,w:0,h:0,dpr:1,t:c.poster||2.4,drawn:false};items.push(it);
    const on=()=>{it.hot=true},off=()=>{it.hot=false};
    a.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')on()});a.addEventListener('pointerleave',off);
    a.addEventListener('focus',on);a.addEventListener('blur',off);a.addEventListener('touchstart',on,{passive:true});a.addEventListener('touchend',()=>setTimeout(off,1200),{passive:true})});
  const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{const it=items.find(i=>i.cv===e.target);if(it)it.vis=e.isIntersecting}),{rootMargin:'80px'}):null;
  items.forEach(it=>io?io.observe(it.cv):it.vis=true);
  window.EG_setCoverMode=m=>{mode=m;try{localStorage.setItem(MODE_KEY,m)}catch(e){}};
  addEventListener('storage',e=>{if(e.key===MODE_KEY)mode=coverMode()});
  let last=0,seenDirty=0;
  function frame(now){requestAnimationFrame(frame);if(document.hidden||now-last<30)return;if(K._dirty!==seenDirty){seenDirty=K._dirty;items.forEach(i=>i.drawn=false)}const dt=Math.min(.1,(now-(last||now))/1000);last=now;
    for(const it of items){if(!it.vis)continue;const cw=it.cv.clientWidth,ch=it.cv.clientHeight;if(!cw||!ch)continue;
      const dpr=Math.min(2,devicePixelRatio||1);let resized=false;if(cw!==it.w||ch!==it.h||dpr!==it.dpr){it.w=cw;it.h=ch;it.dpr=dpr;it.cv.width=Math.round(cw*dpr);it.cv.height=Math.round(ch*dpr);resized=true}
      const live=!reduce&&mode!=='still'&&(mode==='always'||it.hot);
      if(!live&&it.drawn&&!resized)continue;
      if(live)it.t+=dt;
      const g=it.cv.getContext('2d'),k=ch/230,W=cw/k;g.setTransform(dpr*k,0,0,dpr*k,0,0);g.clearRect(0,0,W,230);
      try{it.c.draw(g,W,230,reduce?2.4:it.t,it.S,K);it.drawn=true}catch(e){console.warn('cover',it.k,e);it.vis=false;it.a.classList.remove('cv-on');it.cv.remove()}}}
  requestAnimationFrame(frame)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(boot,0));else setTimeout(boot,0);
/* covers register here */
/* ---------- shared bits for card covers ---------- */
const CARDC={};
K.cardImg=function(w,r,s,back){const key=w+'|'+r+'|'+s+'|'+back;if(CARDC[key])return CARDC[key];const pad=Math.ceil(w*.3),h=w*1.4,c=document.createElement('canvas'),d=2;
  c.width=Math.ceil((w+pad*2)*d);c.height=Math.ceil((h+pad*2)*d);const g=c.getContext('2d');g.scale(d,d);K.card(g,w/2+pad,h/2+pad,w,0,back?{back}:{r,s});c._pad=pad;c._w=w;c._h=h;return CARDC[key]=c};
K.drawCard=function(g,x,y,w,rot,r,s,back,sx){const im=K.cardImg(Math.round(w),r,s,back);g.save();g.translate(x,y);g.rotate(rot||0);if(sx!==undefined)g.scale(sx,1);g.drawImage(im,-im._w/2-im._pad,-im._h/2-im._pad,im.width/2,im.height/2);g.restore()};
K.felt=function(g,W,H,c0,c1,c2){K.fill(g,W,H,K.rad(g,W*.55,H*.35,10,W*.9,[c0,c1,c2]));if(!K._noise){const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d'),r=K.rng(4);for(let i=0;i<1400;i++){x.fillStyle=`rgba(${r()<.5?'255,255,255':'0,0,0'},${r()*.06})`;x.fillRect(r()*96,r()*96,1,1)}K._noise=c}
  g.save();g.fillStyle=g.createPattern(K._noise,'repeat');g.fillRect(0,0,W,H);g.restore()};

/* ================= FRESH TODAY ================= */
COV.fiver={draw(g,W,H,t,S){
  K.fill(g,W,H,K.lin(g,0,0,0,H,['#1b1f3b','#11142a']));
  g.globalAlpha=.07;g.strokeStyle='#8fa2ff';for(let x=0;x<W;x+=22){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}for(let y=0;y<H;y+=22){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}g.globalAlpha=1;
  const L='FIVER',sz=46,gap=7,x0=W/2-(5*sz+4*gap)/2,y0=H/2-sz/2-6,cyc=5.5,p=t%cyc;
  const ghosts=[['CRANE','xyxgx'],['TRICK','xxxxx']];
  ghosts.forEach((row,ri)=>{const y=ri===0?y0-sz*.62-14:y0+sz+16,s=sz*.6,xx=W/2-(5*s+4*5)/2;g.globalAlpha=.28;
    for(let i=0;i<5;i++){const c=row[1][i];K.rr(g,xx+i*(s+5),y,s,s,6);g.fillStyle=c==='g'?'#20b96a':c==='y'?'#e8b92e':'#3a3f63';g.fill();K.text(g,row[0][i],xx+i*(s+5)+s/2,y+s*.72,{font:'800 17px Inter,system-ui,sans-serif',align:'center'})}g.globalAlpha=1});
  for(let i=0;i<5;i++){const st=.3+i*.28,f=K.seg(p,st,st+.45),win=p>3.2,bob=win?Math.sin((p-3.2)*9-i*.7)*Math.max(0,1-(p-3.2)*.8)*8:0;
    const sy=Math.abs(Math.cos(f*Math.PI)),revealed=f>.5,x=x0+i*(sz+gap),y=y0-(win?Math.abs(bob):0);
    g.save();g.translate(x+sz/2,y+sz/2);g.scale(1,Math.max(.02,sy));
    K.rr(g,-sz/2,-sz/2,sz,sz,8);if(revealed){g.fillStyle=win||i!==2?'#20b96a':'#e8b92e';g.shadowColor=g.fillStyle;g.shadowBlur=18}else{g.fillStyle='#262b52'}g.fill();K.noGlow(g);
    if(!revealed){g.strokeStyle='#4b5290';g.lineWidth=2;g.stroke()}
    K.text(g,L[i],0,sz*.2,{font:'900 27px Inter,system-ui,sans-serif',align:'center',fill:revealed?'#fff':'#c9cdf6'});g.restore()}
  if(p>3.3&&p<5){K.confetti(g,W,H,p*3,26,5,['#20b96a','#e8b92e','#ffffff','#8fa2ff'])}
  K.vignette(g,W,H,.4)}};

COV.perfectseason={draw(g,W,H,t,S){
  K.fill(g,W,H,K.lin(g,0,0,W,H,['#2a0f4a','#160a2a','#3a1206']));
  for(const [x,a,c] of [[W*.2,.5+Math.sin(t*.7)*.25,'rgba(255,170,80,.22)'],[W*.8,-.5-Math.sin(t*.8)*.25,'rgba(160,120,255,.2)']])K.beam(g,x,-10,a,H*1.6,90,c);
  // LED scoreboard
  const bx=W-178,by=26,cyc=6,p=t%cyc,wins=Math.min(82,Math.floor(K.out(K.seg(p,.4,3.6))*82));
  g.fillStyle='#09070f';K.rr(g,bx,by,158,92,12);g.fill();g.strokeStyle='#ff8a2a';g.lineWidth=3;g.stroke();
  K.text(g,'W',bx+22,by+28,{font:'800 13px Inter,sans-serif',fill:'#ffb067',align:'center'});K.text(g,'L',bx+122,by+28,{font:'800 13px Inter,sans-serif',fill:'#ffb067',align:'center'});
  K.text(g,String(wins).padStart(2,'0'),bx+52,by+76,{font:'400 54px "Lilita One",sans-serif',fill:'#ffd166',glow:'#ff8a2a',gb:18,align:'center'});
  K.text(g,'0',bx+122,by+76,{font:'400 54px "Lilita One",sans-serif',fill:'#ffd166',glow:'#ff8a2a',gb:18,align:'center'});
  g.fillStyle='#ff8a2a';g.fillRect(bx+98,by+40,3,40);
  // ball bouncing
  const bp=(t*1.4)%1,by2=H-40-Math.abs(Math.sin(bp*Math.PI))*70,sq=1-.18*Math.max(0,1-Math.abs(Math.sin(bp*Math.PI))*6);
  g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(W-70,H-18,22*(1-(H-40-by2)/140),5,0,0,K.TAU);g.fill();
  g.save();g.translate(W-70,by2+20);g.scale(1/sq,sq);K.basketball(g,0,-20,22,t*3);g.restore();
  if(wins>=82)K.confetti(g,W,H,p*4,30,3,['#ffd166','#ff8a2a','#a78bfa','#fff']);
  K.scrim(g,W,H,'bottom',.45)}};

COV.spinxi={draw(g,W,H,t,S){
  for(let i=0;i<12;i++){g.fillStyle=i%2?'#2f9e44':'#37b24d';g.fillRect(i*W/12+((t*12)%(W/6))-W/6,0,W/12+1,H)}
  g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=3;g.beginPath();g.arc(-20,H/2,70,-1.2,1.2);g.stroke();g.strokeRect(-3,H/2-60,50,120);
  K.vignette(g,W,H,.45);
  // the wheel
  const cx=W-92,cy=H/2+6,R=76,cyc=4.2,p=t%cyc,spin=K.out(K.seg(p,0,2.6)),ang=(Math.floor(t/cyc)*2.15+spin*7.5)*K.TAU/1;
  const cols=['#ffd43b','#1c7ed6','#f03e3e','#ffffff','#7048e8','#f76707','#12b886','#212529'];
  g.save();g.translate(cx,cy);g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=18;K.circle(g,0,0,R+8,'#111');K.noGlow(g);g.rotate(ang);
  for(let i=0;i<8;i++){g.beginPath();g.moveTo(0,0);g.arc(0,0,R,i*K.TAU/8,(i+1)*K.TAU/8);g.closePath();g.fillStyle=cols[i];g.fill();g.strokeStyle='#111';g.lineWidth=2;g.stroke()}
  for(let i=0;i<8;i++){const a=(i+.5)*K.TAU/8;K.football(g,Math.cos(a)*R*.66,Math.sin(a)*R*.66,8,a)}
  g.restore();K.circle(g,cx,cy,14,K.rad(g,cx-4,cy-4,1,14,['#fff','#c9ccd6']),'#111',2);
  g.fillStyle='#fff';g.strokeStyle='#111';g.lineWidth=2;g.beginPath();g.moveTo(cx-10,cy-R-14);g.lineTo(cx+10,cy-R-14);g.lineTo(cx,cy-R+6);g.closePath();g.fill();g.stroke();
  if(p>2.6&&p<3.6){g.globalAlpha=1-(p-2.6);K.circle(g,cx,cy,R+10+(p-2.6)*30,null,'#ffd43b',4);g.globalAlpha=1}
  const bx=((t*90)%(W+80))-40;K.football(g,bx,H-22,11,t*6);
  K.scrim(g,W,H,'top',.4)}};

COV.crossbar={draw(g,W,H,t,S){
  K.fill(g,W,H,K.lin(g,0,0,0,H,['#0b1630','#132a4f','#1d3d2a']));
  for(const x of [W*.15,W*.85]){K.circle(g,x,8,10,'rgba(255,255,230,.95)');K.circle(g,x,8,40,K.rad(g,x,8,4,60,['rgba(255,255,220,.5)','rgba(255,255,220,0)']))}
  g.fillStyle='#2b8a3e';g.fillRect(0,H-38,W,38);for(let i=0;i<10;i++){g.fillStyle=i%2?'rgba(255,255,255,.04)':'rgba(0,0,0,.05)';g.fillRect(i*W/10,H-38,W/10,38)}
  const gx=W*.42,gy=34,gw=W-gx-18,gh=H-38-gy;
  // net
  g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=1;for(let x=gx;x<=gx+gw;x+=10){g.beginPath();g.moveTo(x,gy);g.lineTo(x+6,gy+gh);g.stroke()}for(let y=gy;y<=gy+gh;y+=10){g.beginPath();g.moveTo(gx,y);g.lineTo(gx+gw,y);g.stroke()}
  // grid and marks
  const cyc=7,p=t%cyc,cw=gw/3,ch=gh/3,hit=K.seg(p,4.3,4.6),shake=hit>0&&hit<1?Math.sin(p*90)*3*(1-hit):0;
  g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=2;g.setLineDash([6,5]);for(let i=1;i<3;i++){g.beginPath();g.moveTo(gx+cw*i,gy+4);g.lineTo(gx+cw*i,gy+gh-4);g.stroke();g.beginPath();g.moveTo(gx+4,gy+ch*i);g.lineTo(gx+gw-4,gy+ch*i);g.stroke()}g.setLineDash([]);
  const marks=[[0,0,'X'],[1,1,'O'],[2,0,'X'],[0,2,'O'],[1,0,'X']];
  marks.forEach(([c,r,m],i)=>{const f=K.seg(p,.3+i*.55,.75+i*.55);if(!f)return;const x=gx+cw*(c+.5),y=gy+ch*(r+.5),s=Math.min(cw,ch)*.28;g.lineWidth=5;g.lineCap='round';
    if(m==='X'){g.strokeStyle='#ffd43b';K.glow(g,'#ffd43b',10);g.beginPath();g.moveTo(x-s,y-s);g.lineTo(x-s+2*s*Math.min(1,f*2),y-s+2*s*Math.min(1,f*2));if(f>.5){g.moveTo(x+s,y-s);g.lineTo(x+s-2*s*(f-.5)*2,y-s+2*s*(f-.5)*2)}g.stroke()}
    else{g.strokeStyle='#74c0fc';K.glow(g,'#74c0fc',10);g.beginPath();g.arc(x,y,s,-Math.PI/2,-Math.PI/2+K.TAU*f);g.stroke()}K.noGlow(g)});
  // posts
  g.save();g.translate(shake,0);g.fillStyle='#f8f9fa';K.glow(g,'rgba(255,255,255,.6)',8);g.fillRect(gx-5,gy-5,gw+10,7);g.fillRect(gx-5,gy-5,7,gh+5);g.fillRect(gx+gw-2,gy-5,7,gh+5);K.noGlow(g);g.restore();
  // ball rattles the bar
  const fly=K.seg(p,3.6,4.3),out=K.seg(p,4.3,5.6);let bx,by;if(fly<1){bx=K.lerp(30,gx+gw*.55,fly);by=K.lerp(H-30,gy-2,fly)-Math.sin(fly*Math.PI)*40}else{bx=gx+gw*.55-out*120;by=gy-2-Math.sin(out*Math.PI)*50+out*out*120}
  if(p>3.6&&p<5.6){K.football(g,bx,by,10,p*12);if(hit>0&&hit<1){g.globalAlpha=1-hit;K.circle(g,gx+gw*.55,gy-2,10+hit*30,null,'#fff',3);g.globalAlpha=1}}
  K.scrim(g,W,H,'bottom',.6)}};

COV.threepeat={draw(g,W,H,t,S){
  K.fill(g,W,H,K.lin(g,0,0,0,H,['#14111c','#251a2e']));K.beam(g,W*.7,-10,0.15,H*1.4,110,'rgba(255,200,140,.16)');
  for(let i=0;i<22;i++){const x0=i*W/22;g.fillStyle=['#c98a4b','#d39553','#c1824a'][i%3];g.beginPath();g.moveTo(x0+(x0-W/2)*-.15,H-56);g.lineTo(x0+W/22+(x0+W/22-W/2)*-.15,H-56);g.lineTo(x0+W/22,H);g.lineTo(x0,H);g.fill()}
  g.fillStyle=K.lin(g,0,H-56,0,H,['rgba(255,255,255,.18)','rgba(255,255,255,0)']);g.fillRect(0,H-56,W,56);
  // glass backboard with the grid
  const bx=W-196,by=16,bw=170,bh=118;g.fillStyle='rgba(220,235,255,.12)';K.rr(g,bx,by,bw,bh,6);g.fill();g.strokeStyle='#e9ecef';g.lineWidth=3;g.stroke();
  g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1.5;for(let i=1;i<3;i++){g.beginPath();g.moveTo(bx+bw*i/3,by+6);g.lineTo(bx+bw*i/3,by+bh-6);g.stroke();g.beginPath();g.moveTo(bx+6,by+bh*i/3);g.lineTo(bx+bw-6,by+bh*i/3);g.stroke()}
  const cyc=6,p=t%cyc,marks=[[1,1,'X'],[0,0,'O'],[2,2,'X'],[2,0,'O'],[0,2,'X']];
  marks.forEach(([c,r,m],i)=>{const f=K.seg(p,.2+i*.6,.6+i*.6);if(!f)return;const x=bx+bw*(c+.5)/3,y=by+bh*(r+.5)/3,s=13;g.lineWidth=4.5;g.lineCap='round';
    const col=m==='X'?'#ff8a2a':'#4dabf7';g.strokeStyle=col;K.glow(g,col,12);g.beginPath();if(m==='X'){const a=Math.min(1,f*2),b=Math.max(0,f*2-1);g.moveTo(x-s,y-s);g.lineTo(x-s+2*s*a,y-s+2*s*a);if(b){g.moveTo(x+s,y-s);g.lineTo(x+s-2*s*b,y-s+2*s*b)}}else g.arc(x,y,s,0,K.TAU*f);g.stroke();K.noGlow(g)});
  if(p>3.2&&p<4.6){const f=K.seg(p,3.4,4.2);g.strokeStyle=`rgba(255,215,90,${1-K.seg(p,4.2,4.6)})`;g.lineWidth=5;K.glow(g,'#ffd43b',16);g.beginPath();g.moveTo(bx+bw/6,by+bh/6);g.lineTo(bx+bw/6+(bw*2/3)*f,by+bh/6+(bh*2/3)*f);g.stroke();K.noGlow(g)}
  // hoop and a swish
  const rx=bx+bw/2,ry=by+bh+8;
  const sh=(t*.8)%1,bx2=K.lerp(40,rx,sh),by2=K.lerp(H-80,ry-8,sh)-Math.sin(sh*Math.PI)*110;
  g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=1.2;for(let i=0;i<=6;i++){g.beginPath();g.moveTo(rx-26+i*52/6,ry);g.lineTo(rx-14+i*28/6+(sh>.95?Math.sin(t*40)*2:0),ry+30);g.stroke()}
  if(sh<.97)K.basketball(g,bx2,by2,13,t*5);
  g.strokeStyle='#ff6a1a';g.lineWidth=4;g.beginPath();g.ellipse(rx,ry,27,5,0,0,K.TAU);g.stroke();
  K.scrim(g,W,H,'bottom',.55)}};

COV.hotspot={draw(g,W,H,t,S){
  K.fill(g,W,H,K.rad(g,W*.7,H*.5,10,W,['#10204a','#070c1f','#03050d']));K.stars(g,W,H,S,60,'200,220,255',t);
  const cx=W-110,cy=H/2+4,R=86,SP=.12,rot=t*SP,tilt=.32;
  // one projection for land, grid and pins, so everything turns together
  const P=(lo,la)=>{const l=lo+rot,x=Math.cos(la)*Math.sin(l),y0=Math.sin(la),z0=Math.cos(la)*Math.cos(l),y=y0*Math.cos(tilt)-z0*Math.sin(tilt),z=y0*Math.sin(tilt)+z0*Math.cos(tilt);return[cx+x*R,cy-y*R,z]};
  g.save();K.glow(g,'rgba(80,160,255,.6)',40);K.circle(g,cx,cy,R,K.rad(g,cx-30,cy-30,10,R,['#2f6fd6','#123a8a','#081c4a']));K.noGlow(g);
  g.beginPath();g.arc(cx,cy,R,0,K.TAU);g.clip();
  if(!S.land){const r=K.rng(31);S.land=[];const blobs=[[-.2,.6,.7],[.4,.3,.6],[1.2,.5,.8],[2.2,-.2,.9],[2.9,.4,.5],[3.8,.1,.7],[4.6,-.5,.6],[5.3,.7,.5]];
    for(const [lo,la,sz] of blobs)for(let i=0;i<70*sz;i++){const a=r()*K.TAU,d=Math.sqrt(r())*sz*.55;S.land.push([lo+Math.cos(a)*d,la+Math.sin(a)*d*.7])}}
  // grid: 12 meridians and 5 parallels, drawn only on the near side
  g.strokeStyle='rgba(255,255,255,.1)';g.lineWidth=1;
  const line=pts=>{g.beginPath();let on=false;for(const [x,y,z] of pts){if(z<0){on=false;continue}on?g.lineTo(x,y):g.moveTo(x,y);on=true}g.stroke()};
  for(let m=0;m<12;m++){const lo=m*Math.PI/6,pts=[];for(let k=0;k<=24;k++)pts.push(P(lo,-Math.PI/2+k*Math.PI/24));line(pts)}
  for(let la=-60;la<=60;la+=30){const pts=[];for(let k=0;k<=48;k++)pts.push(P(k*K.TAU/48,la*Math.PI/180));line(pts)}
  for(const [lo,la] of S.land){const [x,y,z]=P(lo,la);if(z<0)continue;g.fillStyle=`rgba(120,230,160,${.35+z*.6})`;g.beginPath();g.arc(x,y,1.6+z*1.2,0,K.TAU);g.fill()}
  g.fillStyle=K.rad(g,cx-R*.4,cy-R*.5,5,R*1.2,['rgba(255,255,255,.18)','rgba(255,255,255,0)','rgba(0,0,0,.45)']);g.fillRect(cx-R,cy-R,R*2,R*2);g.restore();
  // guesses getting warmer: pins are planted on the globe and turn with it
  const cyc=5,p=t%cyc,lo0=-(Math.floor(t/cyc)*cyc+cyc*.6)*SP,pins=[[-.6,-.4,'#4dabf7'],[.55,.45,'#ffd43b'],[.18,-.05,'#ff922b'],[.03,.12,'#ff3b3b']];
  pins.forEach(([ox,la,c],i)=>{const f=K.seg(p,.3+i*.8,.7+i*.8);if(!f)return;const [x,y,z]=P(lo0+ox,la);if(z<.05)return;const dy=(1-K.bounce(f))*-40;
    g.globalAlpha=Math.min(1,f*2)*Math.min(1,z*3);K.circle(g,x,y,4+((p*1.5+i)%1)*16,null,c,2);g.fillStyle=c;K.glow(g,c,12);g.beginPath();g.arc(x,y-10+dy,6,Math.PI,0);g.lineTo(x,y+dy);g.closePath();g.fill();K.noGlow(g);K.circle(g,x,y-10+dy,2.2,'#fff');g.globalAlpha=1});
  if(p>3.4){const [x,y]=P(lo0+.03,.12),f=K.seg(p,3.4,4.4);g.globalAlpha=1-f;K.circle(g,x,y,10+f*60,null,'#ff3b3b',4);g.globalAlpha=1}
  K.scrim(g,W,H,'bottom',.5)}};

const FLAGS=[[['#002395','#fff','#ed2939'],'v'],[['#000','#dd0000','#ffce00'],'h'],[['#009246','#fff','#ce2b37'],'v'],[['#ae1c28','#fff','#21468b'],'h'],[['#fff','#bc002d'],'jp'],[['#c60b1e','#ffc400','#c60b1e'],'h3'],[['#009c3b','#ffdf00'],'br'],[['#74acdf','#fff','#74acdf'],'h'],[['#fff','#c8102e','#012169'],'uk']];
function drawFlag(g,x,y,w,h,f){const [c,k]=f;g.save();K.rr(g,x,y,w,h,4);g.clip();
  if(k==='v')c.forEach((cc,i)=>{g.fillStyle=cc;g.fillRect(x+i*w/3,y,w/3+1,h)});else if(k==='h')c.forEach((cc,i)=>{g.fillStyle=cc;g.fillRect(x,y+i*h/3,w,h/3+1)});
  else if(k==='h3'){g.fillStyle=c[0];g.fillRect(x,y,w,h);g.fillStyle=c[1];g.fillRect(x,y+h/4,w,h/2)}
  else if(k==='jp'){g.fillStyle=c[0];g.fillRect(x,y,w,h);K.circle(g,x+w/2,y+h/2,h*.28,c[1])}
  else if(k==='br'){g.fillStyle=c[0];g.fillRect(x,y,w,h);g.fillStyle=c[1];g.beginPath();g.moveTo(x+w/2,y+3);g.lineTo(x+w-4,y+h/2);g.lineTo(x+w/2,y+h-3);g.lineTo(x+4,y+h/2);g.fill();K.circle(g,x+w/2,y+h/2,h*.22,'#002776')}
  else{g.fillStyle=c[2];g.fillRect(x,y,w,h);g.strokeStyle=c[0];g.lineWidth=h*.22;g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y+h);g.moveTo(x+w,y);g.lineTo(x,y+h);g.stroke();g.strokeStyle=c[1];g.lineWidth=h*.08;g.stroke();g.fillStyle=c[0];g.fillRect(x+w*.4,y,w*.2,h);g.fillRect(x,y+h*.36,w,h*.28);g.fillStyle=c[1];g.fillRect(x+w*.45,y,w*.1,h);g.fillRect(x,y+h*.42,w,h*.16)}
  g.restore()}
COV.geogrid={draw(g,W,H,t,S){
  K.fill(g,W,H,K.lin(g,0,0,W,H,['#0e1a33','#162a4f','#0b1426']));
  if(!S.dots){const r=K.rng(7);S.dots=Array.from({length:240},()=>[r(),r(),r()])}g.fillStyle='rgba(120,170,255,.16)';for(const [x,y,z] of S.dots){if(Math.sin(x*9)+Math.cos(y*7)>.3)g.fillRect(x*W,y*H,2,2)}
  const cyc=6.5,p=t%cyc,s=48,gap=8,x0=W-3*s-2*gap-26,y0=H/2-(3*s+2*gap)/2-4;
  for(let r=0;r<3;r++)for(let c=0;c<3;c++){const i=r*3+c,ord=[4,0,8,2,6,1,5,3,7].indexOf(i),f=K.seg(p,.2+ord*.32,.55+ord*.32),x=x0+c*(s+gap),y=y0+r*(s+gap),sx=Math.abs(Math.cos(f*Math.PI)),shown=f>.5;
    g.save();g.translate(x+s/2,y+s/2);g.scale(Math.max(.03,sx),1);
    if(shown){g.shadowColor='rgba(255,210,90,.6)';g.shadowBlur=p>3.6&&p<5&&[0,4,8].includes(i)?22:0;K.rr(g,-s/2,-s/2,s,s,9);g.fillStyle='#fff';g.fill();K.noGlow(g);drawFlag(g,-s/2+5,-s/2+9,s-10,s-18,FLAGS[i])}
    else{K.rr(g,-s/2,-s/2,s,s,9);g.fillStyle='#1d3260';g.fill();g.strokeStyle='#33508c';g.lineWidth=2;g.stroke();K.text(g,'?',0,8,{font:'400 22px "Lilita One",sans-serif',align:'center',fill:'#5b7bc2'})}
    g.restore()}
  if(p>3.6&&p<5.2){const f=K.seg(p,3.6,4.2);g.strokeStyle='#ffd43b';g.lineWidth=5;g.lineCap='round';K.glow(g,'#ffd43b',14);g.beginPath();g.moveTo(x0+s/2,y0+s/2);g.lineTo(x0+s/2+(2*(s+gap))*f,y0+s/2+(2*(s+gap))*f);g.stroke();K.noGlow(g)}
  K.scrim(g,W,H,'bottom',.5)}};

/* ================= CARD TABLE ================= */
COV.shed={title:'Shed',draw(g,W,H,t,S){
  K.fill(g,W,H,K.lin(g,0,0,0,H,['#4a2814','#2e170a']));
  g.globalAlpha=.18;for(let y=0;y<H;y+=6){g.strokeStyle=y%12?'#1a0b03':'#7a4a28';g.beginPath();g.moveTo(0,y+Math.sin(y)*2);for(let x=0;x<=W;x+=20)g.lineTo(x,y+Math.sin(x*.03+y)*2);g.stroke()}g.globalAlpha=1;
  K.circle(g,70,H-46,40,'#c62828');K.circle(g,70,H-46,32,null,'#f8f0e0',3);K.text(g,'SHED',70,H-40,{font:'400 15px "Lilita One",sans-serif',align:'center',fill:'#f8f0e0'});
  const cyc=5.6,p=t%cyc,cx=W-120,cy=H/2+4,seq=[['7',0],['8',1],['9',3],['10',2]];
  seq.forEach(([r,s],i)=>{const f=K.out(K.seg(p,.2+i*.8,.65+i*.8)),burn=K.seg(p,3.4,4.3);if(!f)return;
    const x=K.lerp(cx-10,cx+(i-1.5)*6,f),y=K.lerp(H+60,cy+(i%2)*3,f),rot=K.lerp(-1,(i-1.5)*.18,f);
    const fly=burn>0?burn:0;g.globalAlpha=1-fly;K.drawCard(g,x+fly*160,y-fly*90,58,rot+fly*2,r,s);g.globalAlpha=1});
  if(p>3.2&&p<4.6){const f=K.seg(p,3.2,4.6);for(let i=0;i<22;i++){const a=i/22*K.TAU,d=f*90*(.6+.4*Math.sin(i*7));g.fillStyle=['#ffd43b','#ff922b','#f03e3e'][i%3];g.globalAlpha=1-f;g.beginPath();g.arc(cx+Math.cos(a)*d,cy+Math.sin(a)*d*.7,5*(1-f)+2,0,K.TAU);g.fill()}g.globalAlpha=1;
    K.text(g,'BURN!',cx,cy+12,{font:`400 ${34+f*10}px "Lilita One",sans-serif`,align:'center',fill:'#ffd43b',stroke:'#7a1d00',lw:6})}
  K.drawCard(g,cx-110,cy+12,46,-.3,'','',  '#8e2636');K.drawCard(g,cx-96,cy+8,46,-.2,'','','#8e2636');
  K.scrim(g,W,H,'top',.45)}};

COV.cheat={title:'Cheat',poster:3.5,draw(g,W,H,t,S){
  K.felt(g,W,H,'#2a4b3c','#183327','#0d1f17');
  const cyc=5.2,p=t%cyc,cx=W-120,cy=H/2+10;
  for(let i=0;i<4;i++){const f=K.out(K.seg(p,i*.45,.35+i*.45));if(!f)continue;const x=K.lerp(i%2?W+40:cx-200,cx+(i-1.5)*4,f),y=K.lerp(-60,cy+(i%2?2:-2),f);
    const flip=i===3?K.seg(p,2.2,2.6):0,sx=Math.cos(flip*Math.PI);K.drawCard(g,x,y,58,(i-1.5)*.15,flip>.5?'K':'',flip>.5?1:0,flip>.5?undefined:'#1b3f75',Math.abs(sx)<.05?.05:Math.abs(sx))}
  for(let i=0;i<5;i++)K.drawCard(g,70+i*20,H-34+Math.abs(i-2)*4,46,(i-2)*.16,['7','7','Q','3','A'][i],[0,2,1,3,0][i]);
  K.text(g,'"Three sevens…"',cx,30,{font:'italic 700 15px Georgia,serif',align:'center',fill:'rgba(255,255,255,.75)'});
  const st=K.seg(p,2.7,3.0);if(st>0&&p<4.8){const s=K.lerp(2.4,1,K.out(st)),a=Math.min(1,st*2)*(1-K.seg(p,4.3,4.8));g.save();g.globalAlpha=a;g.translate(cx,cy+6);g.rotate(-.18);g.scale(s,s);
    g.strokeStyle='#e03131';g.lineWidth=5;K.rr(g,-74,-26,148,52,10);g.stroke();K.text(g,'CHEAT!',0,14,{font:'400 38px "Lilita One",sans-serif',align:'center',fill:'#e03131'});g.restore();
    if(st<1){g.globalAlpha=.22*(1-st);K.fill(g,W,H,'#e03131');g.globalAlpha=1}}
  K.scrim(g,W,H,'bottom',.5)}};

COV.cambio={poster:1.6,draw(g,W,H,t,S){
  K.felt(g,W,H,'#3b2d6b','#2a1f52','#170f33');
  const cyc=6,p=t%cyc,cw=60,pos=[[W-180,H/2-44],[W-100,H/2-44],[W-180,H/2+46],[W-100,H/2+46]];
  const sw=K.ease(K.seg(p,3.4,4.4)),peek=K.seg(p,.6,1.1),unpeek=K.seg(p,2.2,2.7);
  pos.forEach(([x,y],i)=>{let px=x,py=y;if(i===1||i===2){const a=i===1?pos[2]:pos[1];px=K.lerp(x,a[0],sw);py=K.lerp(y,a[1],sw)-Math.sin(sw*Math.PI)*30*(i===1?1:-1)}
    let sx=1,face=false;if(i===0){const f=peek<1?peek:1-unpeek;sx=Math.abs(Math.cos(f*Math.PI));face=f>.5}
    if(face){K.glow(g,'#ffd43b',24);K.drawCard(g,px,py,cw,0,'K',1,undefined,Math.max(.04,sx));K.noGlow(g)}else K.drawCard(g,px,py,cw,0,'','','#d6336c',Math.max(.04,sx))});
  if(peek>.5&&unpeek<.5){const x=pos[0][0]-54,y=pos[0][1]-30;g.fillStyle='#fff';g.beginPath();g.ellipse(x,y,14,9,0,0,K.TAU);g.fill();K.circle(g,x,y,5,'#1b1b2e')}
  K.scrim(g,W,H,'bottom',.5)}};

COV.rummy={draw(g,W,H,t,S){
  K.felt(g,W,H,'#2a5ca3','#183a6b','#0e2346');
  const hand=[['3',3],['5',1],['6',1],['7',1],['Q',0],['9',2],['K',3]],n=hand.length,cx=W-150,cy=H+40,cyc=5,p=t%cyc,lift=K.ease(K.seg(p,1,1.6))*(1-K.ease(K.seg(p,3.8,4.6)));
  hand.forEach(([r,s],i)=>{const a=(i-(n-1)/2)*.17+Math.sin(t*.8)*.02,meld=i>=1&&i<=3,R=150,x=cx+Math.sin(a)*R,y=cy-Math.cos(a)*R-(meld?lift*26:0);
    if(meld&&lift>.1){K.glow(g,'#f0c96a',20*lift)}K.drawCard(g,x,y,54,a,r,s);K.noGlow(g)});
  if(lift>.5){const a1=(1-(n-1)/2)*.17,a3=(3-(n-1)/2)*.17;g.strokeStyle=`rgba(240,201,106,${(lift-.5)*2})`;g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(cx+Math.sin(a1)*150-10,cy-Math.cos(a1)*150-lift*26+48);g.lineTo(cx+Math.sin(a3)*150+10,cy-Math.cos(a3)*150-lift*26+48);g.stroke()}
  if(p>1.6&&p<3.8){const f=K.seg(p,1.6,2.1);K.text(g,'GIN!',cx+10,48,{font:`400 ${30+f*6}px "Lilita One",sans-serif`,align:'center',fill:'#f0c96a',stroke:'#3a2400',lw:6});for(let i=0;i<8;i++){const a=t*2+i*.8;g.fillStyle='#fff8d0';g.globalAlpha=.6+.4*Math.sin(t*6+i);g.fillRect(cx+10+Math.cos(a)*50,40+Math.sin(a)*20,2.5,2.5)}g.globalAlpha=1}
  K.scrim(g,W,H,'bottom',.5)}};

COV.solitaire={draw(g,W,H,t,S){
  K.felt(g,W,H,'#178357','#0f5c3e','#0a3f2a');
  const cw=40,cyc=6,p=t%cyc,cyN=Math.floor(t/cyc),fx=i=>W-196+i*(cw+8);
  for(let i=0;i<4;i++){g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=2;K.rr(g,fx(i)-cw/2,36-cw*.7,cw,cw*1.4,5);g.stroke()}
  if(S.cyc!==cyN){S.cyc=cyN;S.b=[];const r=K.rng(cyN*7+3);for(let i=0;i<4;i++)S.b.push({i,x0:fx(3-i),vx:-(70+r()*70),vy:-(20+r()*90),r:'K',s:(3-i)})}
  const fade=1-K.seg(p,5.2,6);g.globalAlpha=fade;
  for(const b of S.b){const tt=p-.3-b.i*1.1;K.drawCard(g,b.x0,36,cw,0,tt<0?'K':'Q',b.s);if(tt<0)continue;
    if(!b.path){b.path=[];let x=b.x0,y=36,vx=b.vx,vy=b.vy;const fl=H-cw*.7-4;for(let k=0;k<60&&x>-cw;k++){b.path.push([x,y]);const d=1/14;vy+=660*d;x+=vx*d;y+=vy*d;if(y>fl){y=fl;vy*=-.72}}}
    const n=Math.min(b.path.length-1,Math.floor(tt*14));for(let k=0;k<=n;k++)K.drawCard(g,b.path[k][0],b.path[k][1],cw,0,'K',b.s)}
  g.globalAlpha=1;K.scrim(g,W,H,'bottom',.5)}};

COV.startingxi={draw(g,W,H,t,S){
  for(let i=0;i<10;i++){g.fillStyle=i%2?'#1e7a34':'#239140';g.beginPath();g.moveTo(i*W/10-40,H);g.lineTo((i+1)*W/10-40,H);g.lineTo((i+1)*W/10+40,0);g.lineTo(i*W/10+40,0);g.fill()}
  K.vignette(g,W,H,.55);
  const cx=W-110,cy=H/2+4,rot=Math.sin(t*1.1)*.9,sx=Math.cos(rot);
  // back cards
  for(const [dx,a,c] of [[-58,-.22,'#c0c7d1'],[56,.2,'#cd7f32']]){g.save();g.translate(cx+dx,cy+10);g.rotate(a);const w=78,h=110;K.glow(g,'rgba(0,0,0,.45)',14);g.fillStyle=K.lin(g,-w/2,-h/2,w/2,h/2,[K.shade(c,1.2),c,K.shade(c,.7)]);g.beginPath();g.moveTo(-w/2,-h/2+10);g.lineTo(0,-h/2);g.lineTo(w/2,-h/2+10);g.lineTo(w/2,h/2-14);g.lineTo(0,h/2);g.lineTo(-w/2,h/2-14);g.closePath();g.fill();K.noGlow(g);g.restore()}
  g.save();g.translate(cx,cy);g.scale(Math.abs(sx)<.06?.06:Math.abs(sx),1);const w=96,h=134,front=sx>0;
  K.glow(g,'rgba(0,0,0,.5)',20);g.fillStyle=K.lin(g,-w/2,-h/2,w/2,h/2,front?['#fff3b0','#f4c542','#b8860b']:['#e9b949','#a8740a']);g.beginPath();g.moveTo(-w/2,-h/2+12);g.lineTo(0,-h/2);g.lineTo(w/2,-h/2+12);g.lineTo(w/2,h/2-16);g.lineTo(0,h/2);g.lineTo(-w/2,h/2-16);g.closePath();g.fill();K.noGlow(g);
  if(front){K.text(g,'93',-w/2+12,-h/2+36,{font:'400 26px "Lilita One",sans-serif',fill:'#3b2a00'});K.text(g,'ST',-w/2+14,-h/2+52,{font:'800 12px Inter,sans-serif',fill:'#3b2a00'});
    K.head(g,10,-8,26,{skin:'#d9a37a',hair:'#1b130e',style:'short',look:-.1});g.fillStyle='rgba(59,42,0,.85)';g.fillRect(-w/2+10,22,w-20,2);
    K.text(g,'PACE 95  SHO 91',0,40,{font:'800 8.5px Inter,sans-serif',align:'center',fill:'#3b2a00'});K.text(g,'PAS 84  DRI 92',0,52,{font:'800 8.5px Inter,sans-serif',align:'center',fill:'#3b2a00'});
    g.save();g.beginPath();g.rect(-w/2,-h/2,w,h);g.clip();const sh=((t*.6)%1.6-.3)*w*2-w;g.fillStyle='rgba(255,255,255,.45)';g.beginPath();g.moveTo(sh,-h/2);g.lineTo(sh+22,-h/2);g.lineTo(sh-18,h/2);g.lineTo(sh-40,h/2);g.fill();g.restore()}
  else{K.text(g,'XI',0,14,{font:'400 44px "Lilita One",sans-serif',align:'center',fill:'#5a3d00'})}
  g.restore();K.scrim(g,W,H,'bottom',.4)}};

COV.findmatch={draw(g,W,H,t,S){
  g.save();g.translate(W/2,H/2);g.rotate(t*.15);for(let i=0;i<24;i++){g.fillStyle=i%2?'#ff7a2f':'#ff9e3d';g.beginPath();g.moveTo(0,0);g.arc(0,0,W,i*K.TAU/24,(i+1)*K.TAU/24);g.fill()}g.restore();
  const A=['🍕','🚀','🐙','🦄','🌵','🎸','⭐'],B=['⚽','🦄','🍩','🐢','🎈','🔑','🍉'],R=58,c1=[W/2-70,H/2-8],c2=[W/2+70,H/2-8];
  const pulse=1+Math.max(0,Math.sin(t*3))*.25;
  for(const [[cx,cy],set,dir] of [[c1,A,1],[c2,B,-1]]){g.save();K.glow(g,'rgba(43,19,0,.5)',0);g.fillStyle='rgba(43,19,0,.35)';K.circle(g,cx,cy+6,R+4,'rgba(43,19,0,.35)');K.circle(g,cx,cy,R+4,'#2b1300');K.circle(g,cx,cy,R,'#fffaf0');
    g.textAlign='center';g.textBaseline='middle';set.forEach((e,i)=>{const a=t*.4*dir+i*K.TAU/7,r=i===6?0:R*.62,x=cx+(i===6?0:Math.cos(a)*r),y=cy+(i===6?0:Math.sin(a)*r),m=e==='🦄';
      g.save();g.translate(x,y);g.rotate(Math.sin(t+i)*.3);const sc=m?pulse:1;g.scale(sc,sc);g.font=`${i===6?28:22}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;g.fillText(e,0,1);g.restore();
      if(m){(dir>0?S:S).m=(S.m||{});S.m[dir]=[x,y]}});g.restore()}
  if(S.m&&S.m[1]&&S.m[-1]){g.setLineDash([5,5]);g.lineDashOffset=-t*20;g.strokeStyle='#14b86b';g.lineWidth=3;g.beginPath();g.moveTo(...S.m[1]);g.lineTo(...S.m[-1]);g.stroke();g.setLineDash([]);
    for(const k of [1,-1]){K.circle(g,S.m[k][0],S.m[k][1],17*pulse,null,'#14b86b',3)}}
  K.scrim(g,W,H,'bottom',.35,'43,19,0')}};

/* ================= SPORT & ARCADE ================= */
K.side=function(g,W,H,a,c){const gr=g.createLinearGradient(0,0,W*.62,0);gr.addColorStop(0,`rgba(${c||'0,0,0'},${a})`);gr.addColorStop(1,`rgba(${c||'0,0,0'},0)`);g.fillStyle=gr;g.fillRect(0,0,W,H)};
K.shadow=function(g,x,y,rx,a){g.fillStyle=`rgba(0,0,0,${a||.3})`;g.beginPath();g.ellipse(x,y,Math.max(1,rx),Math.max(1,rx*.25),0,0,K.TAU);g.fill()};
K.arc3=function(p,x0,y0,x1,y1,h){return [K.lerp(x0,x1,p),K.lerp(y0,y1,p)-Math.sin(p*Math.PI)*h]};
K.puckTrail=function(g,pts,col,w){for(let i=1;i<pts.length;i++){g.strokeStyle=col;g.globalAlpha=i/pts.length*.6;g.lineWidth=w*i/pts.length;g.lineCap='round';g.beginPath();g.moveTo(...pts[i-1]);g.lineTo(...pts[i]);g.stroke()}g.globalAlpha=1};

COV.noggin={draw(g,W,H,t,S){
  K.fill(g,W,H,K.lin(g,0,0,0,H,['#081a3a','#0f2f5c','#1c5c2e']));
  for(const x of [W*.12,W*.88]){K.beam(g,x,0,x<W/2?-.35:.35,H*1.3,70,'rgba(255,255,230,.14)');K.circle(g,x,6,7,'#fffbe0')}
  g.fillStyle='rgba(255,255,255,.07)';for(let i=0;i<40;i++)g.fillRect((i*37)%W,30+(i*13)%30,3,3);
  g.fillStyle='#24873b';g.fillRect(0,H-46,W,46);for(let i=0;i<8;i++){g.fillStyle=i%2?'rgba(255,255,255,.05)':'rgba(0,0,0,.06)';g.fillRect(i*W/8,H-46,W/8,46)}
  g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=2;g.beginPath();g.moveTo(0,H-46);g.lineTo(W,H-46);g.stroke();
  const per=1.6,ph=(t%(per*2))/per,leg=ph<1?ph:2-ph,ax=W*.42,bx=W-48,hy=H-78;
  const bump=d=>Math.max(0,1-Math.abs(d)*6)*10;
  K.shadow(g,ax,H-30,26,.35);K.shadow(g,bx,H-30,26,.35);
  K.head(g,ax,hy-bump(leg)-(1-Math.min(1,leg*4))*0,32,{skin:'#e0ac82',hair:'#2b1a10',band:'#e03131',look:.3,rot:-.1+(leg<.1?-.15:0)});
  K.head(g,bx,hy-bump(1-leg),32,{skin:'#8d5a3b',hair:'#111',style:'afro',band:'#1c7ed6',flip:true,look:.3,rot:.1});
  const [x,y]=K.arc3(K.ease(leg),ax+30,hy-34,bx-30,hy-34,90);K.shadow(g,x,H-30,10*(1-(hy-34-y)/200),.3);K.football(g,x,y,12,t*7);
  K.scrim(g,W,H,'top',.35);K.side(g,W,H,.35)}};

function arena(g,W,H,top,floor,spot){K.fill(g,W,H,K.lin(g,0,0,0,H,top));K.beam(g,W*.68,-10,0,H*1.3,130,spot);
  g.fillStyle='rgba(255,255,255,.05)';for(let r=0;r<3;r++)for(let i=0;i<30;i++){g.beginPath();g.arc(i*W/30+r*5,40+r*14,5,0,K.TAU);g.fill()}
  g.fillStyle=floor;g.fillRect(0,H-44,W,44);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(0,H-44,W,2)}

COV.basketball={draw(g,W,H,t,S){
  arena(g,W,H,['#1a0d06','#2b1306'],K.lin(g,0,H-44,0,H,['#d08a46','#a8642e']),'rgba(255,170,90,.2)');
  for(let i=0;i<W;i+=18){g.fillStyle='rgba(0,0,0,.07)';g.fillRect(i,H-44,1,44)}
  const rx=W-58,ry=70;g.fillStyle='rgba(255,255,255,.9)';g.fillRect(W-22,40,6,H-84);g.fillStyle='rgba(230,240,255,.25)';g.strokeStyle='#fff';g.lineWidth=2.5;K.rr(g,W-36,28,14,64,3);g.fill();g.stroke();
  const cyc=2.6,p=(t%cyc)/cyc,jump=Math.sin(Math.min(1,p*2.2)*Math.PI)*36,hx=W*.48,hy=H-74-jump;
  K.shadow(g,hx,H-28,30-jump*.3,.35);
  // little body
  g.fillStyle='#ff6a1a';K.rr(g,hx-18,hy+24,36,30,10);g.fill();K.text(g,'23',hx,hy+46,{font:'400 14px Anton,sans-serif',align:'center',fill:'#fff'});
  K.head(g,hx,hy,30,{skin:'#7a4a2e',hair:'#111',style:'short',band:'#fff',look:.35,rot:-.08});
  const sp=K.seg(p,.25,.85);let bx,by;if(sp<=0){bx=hx+26;by=hy-30}else{[bx,by]=K.arc3(sp,hx+26,hy-30,rx,ry,80)}if(p>.85){bx=rx+Math.sin(p*30)*1;by=ry+(p-.85)*400}
  g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=1.3;const sw=p>.83&&p<.95?Math.sin(p*80)*3:0;for(let i=0;i<=6;i++){g.beginPath();g.moveTo(rx-22+i*44/6,ry+4);g.lineTo(rx-12+i*24/6+sw,ry+34);g.stroke()}
  if(by<ry+80)K.basketball(g,bx,by,12,t*6);
  g.strokeStyle='#ff4f0f';g.lineWidth=4;g.beginPath();g.ellipse(rx,ry+4,23,4.5,0,0,K.TAU);g.stroke();
  if(p>.86){const f=K.seg(p,.86,1);K.text(g,'+2',rx-6,ry-20-f*20,{font:'400 24px Anton,sans-serif',align:'center',fill:`rgba(255,209,102,${1-f})`})}
  K.side(g,W,H,.45)}};

COV.tennis={draw(g,W,H,t,S){
  K.fill(g,W,H,K.lin(g,0,0,0,H,['#2a1846','#4b2a72','#6b3f8f']));
  for(let r=0;r<3;r++){g.fillStyle=`rgba(255,255,255,${.04+r*.02})`;for(let i=0;i<34;i++){g.beginPath();g.arc(i*W/34+(r%2)*6,60+r*16,6,0,K.TAU);g.fill()}}
  g.fillStyle='#1e5128';g.fillRect(0,H-96,W,8);
  g.fillStyle=K.lin(g,0,H-88,0,H,['#5a9e3a','#3f7e2a']);g.beginPath();g.moveTo(0,H-88);g.lineTo(W,H-88);g.lineTo(W,H);g.lineTo(0,H);g.fill();
  for(let i=0;i<10;i++){g.fillStyle=i%2?'rgba(255,255,255,.05)':'rgba(0,0,0,.04)';g.fillRect(i*W/10,H-88,W/10,88)}
  g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=3;g.beginPath();g.moveTo(W*.2,H-30);g.lineTo(W-6,H-30);g.stroke();g.lineWidth=2;g.beginPath();g.moveTo(W*.26,H-74);g.lineTo(W-14,H-74);g.stroke();
  const nx=W*.63;g.fillStyle='#ddd';g.fillRect(nx-2,H-120,4,94);g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1;for(let y=H-118;y<H-28;y+=5){g.beginPath();g.moveTo(nx-6,y);g.lineTo(nx+6,y);g.stroke()}g.fillStyle='#f3efe0';g.fillRect(nx-7,H-122,14,5);
  const per=1.25,ph=(t%(per*2))/per,leg=ph<1?ph:2-ph,ax=W*.42,bx=W-50,hy=H-74;
  K.shadow(g,ax,H-36,22,.3);K.shadow(g,bx,H-36,22,.3);
  K.head(g,ax,hy-Math.max(0,1-leg*5)*12,34,{skin:'#f1c7a1',hair:'#c98a3a',band:'#7b2cbf',look:.3});
  K.head(g,bx,hy-Math.max(0,1-(1-leg)*5)*12,34,{skin:'#c68f65',hair:'#2a1a10',band:'#2b9348',flip:true,look:.3});
  const [x,y]=K.arc3(leg,ax+30,hy-16,bx-30,hy-16,78);K.shadow(g,x,H-36,6,.3);
  S.tr=S.tr||[];S.tr.push([x,y]);if(S.tr.length>7)S.tr.shift();K.puckTrail(g,S.tr,'#e8ff6a',8);
  K.circle(g,x,y,7.5,K.rad(g,x-2,y-2,1,8,['#f6ff8a','#c9e22a']));g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=1.2;g.beginPath();g.arc(x-3.5,y,5.5,-1,1);g.stroke();
  K.side(g,W,H,.45,'30,10,50')}};

COV.hockey={draw(g,W,H,t,S){
  K.fill(g,W,H,K.lin(g,0,0,0,H,['#eaf4ff','#cfe3f6']));
  g.globalAlpha=.25;g.strokeStyle='#a9c7e6';for(let i=0;i<12;i++){g.beginPath();g.moveTo(i*40-20,H);g.quadraticCurveTo(i*40+30,H/2,i*40+10,0);g.stroke()}g.globalAlpha=1;
  g.fillStyle='#d62839';g.fillRect(W*.44,0,6,H);g.fillStyle='#1d4e89';g.fillRect(W*.22,0,4,H);K.circle(g,W*.44+3,H*.6,28,null,'#1d4e89',2);
  g.fillStyle='#fff';g.fillRect(0,0,W,16);g.fillStyle='#ffd23f';g.fillRect(0,14,W,4);
  // goal
  const gx=W-46,gy=H*.38;g.strokeStyle='#d62839';g.lineWidth=4;g.beginPath();g.moveTo(gx,gy+70);g.lineTo(gx,gy);g.lineTo(gx+34,gy+10);g.lineTo(gx+34,gy+80);g.stroke();
  g.strokeStyle='rgba(120,120,140,.5)';g.lineWidth=1;for(let i=0;i<8;i++){g.beginPath();g.moveTo(gx+i*4.5,gy+i*1.3);g.lineTo(gx+i*4.5,gy+70+i*1.3);g.stroke()}
  const cyc=2.8,p=(t%cyc)/cyc,hx=W*.5,hy=H-66;
  K.head(g,hx,hy,28,{skin:'#f0c29b',hair:'#5a3a22',helmet:'#1d4e89',look:.4});
  const wind=K.seg(p,0,.25),hit=K.seg(p,.25,.32),ang=-1.1+wind*.6-hit*1.6;g.save();g.translate(hx+18,hy+10);g.rotate(ang);g.fillStyle='#3b2416';g.fillRect(-3,0,6,52);g.fillStyle='#111';K.rr(g,-3,46,24,8,3);g.fill();g.restore();
  const sh=K.seg(p,.3,.62),px=K.lerp(hx+30,gx+16,sh),py=K.lerp(hy+46,gy+48,sh);S.tr=S.tr||[];if(sh>0&&sh<1){S.tr.push([px,py]);if(S.tr.length>10)S.tr.shift()}else S.tr=[];
  K.puckTrail(g,S.tr,'#6aa9e0',8);g.fillStyle='#111';g.beginPath();g.ellipse(sh>=1?gx+16:px,sh>=1?gy+48:py,9,4,0,0,K.TAU);g.fill();
  if(p>.62&&p<.95){const f=K.seg(p,.62,.95);K.text(g,'GOAL!',gx-50,gy-6-f*10,{font:'800 22px Inter,sans-serif',align:'center',fill:`rgba(214,40,57,${1-f*.6})`});for(let i=0;i<10;i++){g.fillStyle=`rgba(255,255,255,${1-f})`;K.circle(g,gx+10+Math.cos(i)*f*40,gy+48+Math.sin(i*2)*f*30,2.5)}}
  K.scrim(g,W,H,'top',.75,'12,36,70');K.side(g,W,H,.35,'12,36,70')}};

COV.volleyball={draw(g,W,H,t,S){
  K.fill(g,W,H,K.lin(g,0,0,0,H*.6,['#2d1b69','#c2417a','#ff9e57']));K.circle(g,W*.72,H*.56,40,K.rad(g,W*.72,H*.56,4,44,['#fff3c4','#ffcf5a','rgba(255,160,80,.6)']));
  g.fillStyle='#1b4d7a';g.fillRect(0,H*.56,W,H*.12);for(let i=0;i<8;i++){g.fillStyle='rgba(255,220,170,.3)';g.fillRect(W*.62+Math.sin(t+i)*8,H*.58+i*3,W*.2-i*4,1.5)}
  g.fillStyle=K.lin(g,0,H*.66,0,H,['#f2c98a','#d9a464']);g.fillRect(0,H*.66,W,H*.34);
  for(const [x,s] of [[W*.08,1],[W*.95,-1]]){g.strokeStyle='#2a1a2e';g.lineWidth=5;g.beginPath();g.moveTo(x,H*.7);g.quadraticCurveTo(x+8*s,H*.35,x+18*s,H*.12);g.stroke();g.fillStyle='#2a1a2e';for(let i=0;i<5;i++){g.save();g.translate(x+18*s,H*.12);g.rotate(i*1.2+Math.sin(t+i)*.08);g.beginPath();g.ellipse(18,0,22,5,0,0,K.TAU);g.fill();g.restore()}}
  const nx=W*.6;g.fillStyle='#eee';g.fillRect(nx-2,H*.38,4,H*.42);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(nx-2,H*.38,4,32);g.strokeStyle='rgba(255,255,255,.7)';for(let y=H*.38;y<H*.38+30;y+=6){g.beginPath();g.moveTo(nx-2,y);g.lineTo(nx+2,y);g.stroke()}
  const per=1.5,ph=(t%(per*2))/per,leg=ph<1?ph:2-ph,ax=W*.38,bx=W-50,hy=H-56;
  K.head(g,ax,hy-Math.max(0,1-leg*5)*14,24,{skin:'#c98b5b',hair:'#111',band:'#ff5d8f',look:.3});K.head(g,bx,hy-Math.max(0,1-(1-leg)*5)*14,24,{skin:'#f0c29b',hair:'#e0b04a',band:'#3ec1d3',flip:true,look:.3});
  const [x,y]=K.arc3(leg,ax+12,hy-30,bx-12,hy-30,110);K.shadow(g,x,H-20,10,.25);
  g.save();g.translate(x,y);g.rotate(t*4);K.circle(g,0,0,12,'#fff');g.strokeStyle='#ffb703';g.lineWidth=2.4;for(let i=0;i<3;i++){g.rotate(K.TAU/3);g.beginPath();g.arc(0,-8,10,.3,2.4);g.stroke()}g.restore();
  K.side(g,W,H,.35,'45,20,70')}};

COV.soccer={draw(g,W,H,t,S){
  for(let i=0;i<10;i++){g.fillStyle=i%2?'#2f9e44':'#2b8a3e';g.fillRect(0,i*H/10,W,H/10+1)}
  g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=2.5;g.strokeRect(W*.28,8,W,H-16);g.strokeRect(W-70,H/2-60,80,120);g.beginPath();g.arc(W*.28,H/2,40,-Math.PI/2,Math.PI/2);g.stroke();
  // goal
  g.fillStyle='rgba(255,255,255,.15)';g.fillRect(W-18,H/2-34,16,68);g.strokeStyle='#fff';g.lineWidth=4;g.strokeRect(W-18,H/2-34,16,68);
  const cyc=3.2,p=(t%cyc)/cyc,disc=(x,y,c,r)=>{K.shadow(g,x+2,y+r*.8,r,.35);K.circle(g,x,y,r,K.rad(g,x-r*.3,y-r*.3,1,r,[K.shade(c,1.3),c,K.shade(c,.7)]));K.circle(g,x,y,r*.62,null,'rgba(255,255,255,.6)',2)};
  disc(W-90,H/2-42,'#1c7ed6',14);disc(W-110,H/2+46,'#1c7ed6',14);disc(W-36,H/2,'#1c7ed6',14);
  const sx=W*.4,sy=H/2+40,aim=K.seg(p,0,.35),fly=K.seg(p,.35,.6),ball=K.seg(p,.45,.75);
  const dx=K.lerp(sx,W*.62,K.out(fly)),dy=K.lerp(sy,H/2+8,K.out(fly));disc(dx,dy,'#e03131',16);
  if(p<.35){g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=3;g.setLineDash([6,5]);g.beginPath();g.moveTo(sx,sy);g.lineTo(sx-(W*.62-sx)*.5*aim,sy-(H/2+8-sy)*.5*aim);g.stroke();g.setLineDash([]);
    g.strokeStyle='#ffd43b';g.lineWidth=4;g.beginPath();g.moveTo(sx,sy);const ex=sx+(W*.62-sx)*.6*aim,ey=sy+(H/2+8-sy)*.6*aim;g.lineTo(ex,ey);g.stroke()}
  const bx=K.lerp(W*.64,W-10,K.out(ball)),by=K.lerp(H/2+4,H/2-14,K.out(ball));K.football(g,ball>0?bx:W*.64,ball>0?by:H/2+4,9,ball*14);
  if(p>.75){const f=K.seg(p,.75,1);g.globalAlpha=1-f;K.circle(g,W-10,H/2-14,10+f*30,null,'#fff',3);g.globalAlpha=1}
  K.side(g,W,H,.4)}};

COV.pool={draw(g,W,H,t,S){
  K.fill(g,W,H,'#3a2112');g.fillStyle=K.lin(g,0,0,0,H,['#5a341b','#3a2112']);K.rr(g,4,4,W-8,H-8,16);g.fill();
  const x0=18,y0=18,w=W-36,h=H-36;g.fillStyle=K.rad(g,W*.6,H/2,10,W*.7,['#1b8a5a','#0f6b43','#0a4d30']);g.fillRect(x0,y0,w,h);
  for(const [px,py] of [[x0,y0],[x0+w/2,y0-2],[x0+w,y0],[x0,y0+h],[x0+w/2,y0+h+2],[x0+w,y0+h]])K.circle(g,px,py,10,'#0b0b0b');
  const cyc=5,p=t%cyc,cyN=Math.floor(t/cyc);
  if(S.n!==cyN){S.n=cyN;const r=K.rng(cyN+11),cx=x0+w*.72,cy=y0+h/2,R=8.5,cols=['#ffd43b','#1c7ed6','#e03131','#7048e8','#f76707','#2b8a3e','#7a1f1f','#111','#ffd43b','#1c7ed6'];S.b=[];let k=0;
    for(let c=0;c<4;c++)for(let j=0;j<=c;j++){S.b.push({x:cx+c*R*1.75,y:cy+(j-c/2)*R*2.02,vx:0,vy:0,c:cols[k],st:k>=8,n:k+1});k++}
    S.cue={x:x0+w*.2,y:cy+2,vx:0,vy:0,c:'#fdfdf5',n:0};S.all=[S.cue,...S.b];S.last=0;S.hit=false;S.R=R}
  const R=S.R,dt=Math.min(.05,Math.max(0,p-S.last));S.last=p;
  if(p<.8){const pull=Math.sin(p/.8*Math.PI)*14;g.save();g.translate(S.cue.x-12-pull,S.cue.y);g.fillStyle=K.lin(g,-200,0,0,0,['#2a160a','#c89b5a','#f0e2c0']);g.fillRect(-220,-2.6,212,5.2);g.fillStyle='#4aa3df';g.fillRect(-8,-2.6,6,5.2);g.restore()}
  else if(!S.hit){S.hit=true;S.cue.vx=640;S.cue.vy=(K.rng(cyN)()-.5)*40}
  for(let s=0;s<4;s++){const d=dt/4;for(const b of S.all){b.x+=b.vx*d;b.y+=b.vy*d;b.vx*=1-.9*d;b.vy*=1-.9*d;if(b.x<x0+R){b.x=x0+R;b.vx*=-.85}if(b.x>x0+w-R){b.x=x0+w-R;b.vx*=-.85}if(b.y<y0+R){b.y=y0+R;b.vy*=-.85}if(b.y>y0+h-R){b.y=y0+h-R;b.vy*=-.85}}
    for(let i=0;i<S.all.length;i++)for(let j=i+1;j<S.all.length;j++){const a=S.all[i],b=S.all[j],dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy;if(d2<4*R*R&&d2>0){const dd=Math.sqrt(d2),nx=dx/dd,ny=dy/dd,ov=2*R-dd;a.x-=nx*ov/2;a.y-=ny*ov/2;b.x+=nx*ov/2;b.y+=ny*ov/2;const rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(rv<0){const im=-rv*.96;a.vx-=im*nx;a.vy-=im*ny;b.vx+=im*nx;b.vy+=im*ny}}}}
  for(const b of S.all){K.circle(g,b.x+2,b.y+3,R,'rgba(0,0,0,.35)');K.circle(g,b.x,b.y,R,b.c);if(b.st){g.save();g.beginPath();g.arc(b.x,b.y,R,0,K.TAU);g.clip();g.fillStyle='#fdfdf5';g.fillRect(b.x-R,b.y-R,R*2,R*.55);g.fillRect(b.x-R,b.y+R*.45,R*2,R*.6);g.restore()}
    if(b.n){K.circle(g,b.x,b.y,R*.45,'#fff');K.text(g,String(b.n),b.x,b.y+2.6,{font:'800 7px Inter,sans-serif',align:'center',fill:'#111'})}K.circle(g,b.x-R*.35,b.y-R*.4,R*.25,'rgba(255,255,255,.6)')}
  K.side(g,W,H,.45)}};

COV.neonhockey={draw(g,W,H,t,S){
  K.fill(g,W,H,'#07021a');g.strokeStyle='rgba(120,80,255,.12)';g.lineWidth=1;for(let x=0;x<W;x+=16){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}for(let y=0;y<H;y+=16){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
  const x0=W*.4,y0=14,w=W-x0-14,h=H-28;g.lineWidth=3;g.strokeStyle='#ff2bd6';K.glow(g,'#ff2bd6',16);K.rr(g,x0,y0,w,h,22);g.stroke();
  g.strokeStyle='#22e5ff';K.glow(g,'#22e5ff',14);g.beginPath();g.moveTo(x0+w/2,y0);g.lineTo(x0+w/2,y0+h);g.stroke();K.circle(g,x0+w/2,y0+h/2,26,null,'#22e5ff',3);
  g.lineWidth=5;g.strokeStyle='#ffe14d';K.glow(g,'#ffe14d',16);g.beginPath();g.moveTo(x0,y0+h/2-26);g.lineTo(x0,y0+h/2+26);g.moveTo(x0+w,y0+h/2-26);g.lineTo(x0+w,y0+h/2+26);g.stroke();K.noGlow(g);
  // puck bounce path (reflection)
  const R=9,sp=150,tri=(v,L)=>{const m=v%(2*L);return m<L?m:2*L-m};const px=x0+R+tri(t*sp*1.13+40,w-2*R),py=y0+R+tri(t*sp*.79+20,h-2*R);
  S.tr=S.tr||[];S.tr.push([px,py]);if(S.tr.length>16)S.tr.shift();K.glow(g,'#22e5ff',12);K.puckTrail(g,S.tr,'#22e5ff',14);K.noGlow(g);
  K.glow(g,'#fff',20);K.circle(g,px,py,R,'#e6fbff');K.noGlow(g);K.circle(g,px,py,R-3,null,'#22e5ff',2);
  const m1y=K.clamp(py,y0+30,y0+h-30),m2y=K.clamp(py+Math.sin(t*2)*20,y0+30,y0+h-30);
  for(const [mx,my,c] of [[x0+30+Math.max(0,60-Math.abs(px-x0)*.4),m1y,'#ff2bd6'],[x0+w-30-Math.max(0,60-Math.abs(x0+w-px)*.4),m2y,'#ffe14d']]){K.glow(g,c,22);K.circle(g,mx,my,17,null,c,4);K.circle(g,mx,my,7,c);K.noGlow(g)}
  K.side(g,W,H,.5,'7,2,26')}};

/* ================= PUZZLES & BOARDS ================= */
function persp(W,H,cx,top,bot,wt,wb){return (u,v)=>{const y=K.lerp(top,bot,v*v*.35+v*.65),w=K.lerp(wt,wb,(y-top)/(bot-top));return [cx+(u-.5)*w,y]}}
function quad(g,P,u0,v0,u1,v1){const a=P(u0,v0),b=P(u1,v0),c=P(u1,v1),d=P(u0,v1);g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineTo(...c);g.lineTo(...d);g.closePath()}

COV.chess={draw(g,W,H,t,S){
  K.fill(g,W,H,K.rad(g,W*.65,H*.2,10,W*.9,['#2f4a37','#1b2c21','#0e1812']));
  K.circle(g,W*.68,-30,150,K.rad(g,W*.68,-30,10,170,['rgba(255,214,140,.5)','rgba(255,214,140,0)']));
  const P=persp(W,H,W*.66,H*.16,H+50,W*.46,W*.98);quad(g,P,-.03,-.03,1.03,1.03);g.fillStyle='#3b2412';g.fill();
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){quad(g,P,c/8,r/8,(c+1)/8,(r+1)/8);g.fillStyle=(r+c)%2?'#6b4426':'#e9d3a8';g.fill()}
  const sq=(c,r)=>{const [x,y]=P((c+.5)/8,(r+.5)/8),s=K.lerp(.85,1.6,(y-H*.16)/(H*.84));return [x,y,s]};
  const piece=(gl,c,r,white,lift)=>{let [x,y,s]=Array.isArray(c)?c:sq(c,r);K.shadow(g,x,y+2,13*s,.35);g.save();g.translate(x,y-(lift||0));g.scale(s,s);g.textAlign='center';g.textBaseline='alphabetic';g.font='40px "DejaVu Sans","Segoe UI Symbol","Noto Sans Symbols 2",serif';
    g.lineWidth=3;g.strokeStyle=white?'#3a2410':'#000';g.fillStyle=white?K.lin(g,0,-34,0,0,['#fffdf4','#d8c7a0']):K.lin(g,0,-34,0,0,['#4a4a4a','#111']);g.strokeText(gl,0,4);g.fillText(gl,0,4);g.restore()};
  piece('♜',1,0,false);piece('♚',5,1,false);piece('♟',6,2,false);piece('♟',2,2,false);piece('♝',1,5,true);piece('♟',5,5,true);
  const cyc=3.6,p=t%cyc,f=K.ease(K.seg(p,.6,1.8)),a=sq(3,5),b=sq(4,3);const pos=[K.lerp(a[0],b[0],f),K.lerp(a[1],b[1],f),K.lerp(a[2],b[2],f)];
  if(f>0&&f<1){quad(g,P,4/8,3/8,5/8,4/8);g.fillStyle='rgba(255,215,90,.45)';g.fill()}
  if(p>1.8){quad(g,P,4/8,3/8,5/8,4/8);g.fillStyle=`rgba(255,215,90,${.5-.5*K.seg(p,1.8,3.2)})`;g.fill()}
  piece('♞',pos,0,true,Math.sin(f*Math.PI)*28);
  if(p>1.8&&p<3){const q=K.seg(p,1.8,3);K.text(g,'Check!',b[0]+30,b[1]-48-q*8,{font:'italic 700 16px "Playfair Display",Georgia,serif',fill:`rgba(255,224,150,${1-q})`})}
  K.side(g,W,H,.55,'10,20,14')}};

COV.checkers={draw(g,W,H,t,S){
  K.fill(g,W,H,K.lin(g,0,0,W,H,['#22b8b0','#12807b']));g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=10;for(let i=-4;i<W/30;i++){g.beginPath();g.moveTo(i*30,0);g.lineTo(i*30+H,H);g.stroke()}
  const P=persp(W,H,W*.7,H*.2,H+30,W*.38,W*.74);quad(g,P,-.04,-.04,1.04,1.04);g.fillStyle=K.lin(g,0,0,0,H,['#f1f3f5','#9aa3ad']);g.fill();
  for(let r=0;r<6;r++)for(let c=0;c<6;c++){quad(g,P,c/6,r/6,(c+1)/6,(r+1)/6);g.fillStyle=(r+c)%2?'#1b1b1f':'#f4ecd8';g.fill()}
  const sq=(c,r)=>{const [x,y]=P((c+.5)/6,(r+.5)/6),s=K.lerp(.75,1.35,(y-H*.2)/(H*.8));return [x,y,s]};
  const disc=(x,y,s,col,lift,king)=>{K.shadow(g,x,y+2,15*s,.35);g.save();g.translate(x,y-(lift||0));g.scale(s,s*.62);g.fillStyle=K.shade(col,.6);g.beginPath();g.arc(0,6,15,0,K.TAU);g.fill();g.fillStyle=col;g.beginPath();g.arc(0,0,15,0,K.TAU);g.fill();g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2;g.beginPath();g.arc(0,0,10,0,K.TAU);g.stroke();g.restore();
    if(king){g.save();g.translate(x,y-(lift||0)-4*s);g.scale(s,s);g.fillStyle='#ffd43b';g.strokeStyle='#8a5a00';g.lineWidth=1.2;g.beginPath();g.moveTo(-9,4);g.lineTo(-10,-6);g.lineTo(-4,-1);g.lineTo(0,-9);g.lineTo(4,-1);g.lineTo(10,-6);g.lineTo(9,4);g.closePath();g.fill();g.stroke();g.restore()}};
  const cyc=4.4,p=t%cyc,j1=K.ease(K.seg(p,.5,1.2)),j2=K.ease(K.seg(p,1.5,2.2)),crown=K.seg(p,2.3,2.7);
  const A=sq(1,4),B=sq(3,2),C=sq(5,0);
  [[4,1],[1,1],[5,3]].forEach(([c,r])=>{const q=sq(c,r);disc(q[0],q[1],q[2],'#2b2d42')});
  [[0,5],[2,5]].forEach(([c,r])=>{const q=sq(c,r);disc(q[0],q[1],q[2],'#e63946')});
  const v1=sq(2,3),v2=sq(4,1);if(j1<1){const q=v1;disc(q[0],q[1],q[2],'#f4f1e8',0)}if(j2<1&&j1>=1||j1<1){const q=v2;g.globalAlpha=j2>0?1-j2:1;disc(q[0],q[1],q[2],'#2b2d42');g.globalAlpha=1}
  let pos;if(j1<1)pos=[K.lerp(A[0],B[0],j1),K.lerp(A[1],B[1],j1),K.lerp(A[2],B[2],j1),Math.sin(j1*Math.PI)*30];else pos=[K.lerp(B[0],C[0],j2),K.lerp(B[1],C[1],j2),K.lerp(B[2],C[2],j2),Math.sin(j2*Math.PI)*30];
  disc(pos[0],pos[1],pos[2],'#ff3355',pos[3],crown>0);
  if(crown>0&&crown<1){g.globalAlpha=1-crown;K.circle(g,C[0],C[1]-10,10+crown*40,null,'#ffd43b',4);g.globalAlpha=1}
  K.side(g,W,H,.55,'8,60,58')}};

COV.sudoku={draw(g,W,H,t,S){
  K.fill(g,W,H,K.lin(g,0,0,W,H,['#eef2ff','#dfe6ff']));
  const s=Math.min(22,(H-30)/9),x0=W-s*9-22,y0=(H-s*9)/2;g.save();g.translate(x0+s*4.5,y0+s*4.5);g.rotate(-.04);g.translate(-s*4.5,-s*4.5);
  K.glow(g,'rgba(40,60,140,.25)',20);g.fillStyle='#fff';g.fillRect(0,0,s*9,s*9);K.noGlow(g);
  const cyc=6,p=t%cyc,focus=Math.floor(K.seg(p,.2,4.8)*12)%81,fr=Math.floor(focus/9),fc=focus%9;
  if(!S.g){const r=K.rng(5);const base=[1,2,3,4,5,6,7,8,9];S.g=[];for(let i=0;i<81;i++){const R=Math.floor(i/9),C=i%9;S.g.push(base[(R*3+Math.floor(R/3)+C)%9]);}S.giv=S.g.map(()=>r()<.42);S.ord=[];for(let i=0;i<81;i++)if(!S.giv[i])S.ord.push(i);S.ord.sort(()=>r()-.5)}
  g.fillStyle='rgba(76,110,245,.08)';g.fillRect(0,fr*s,s*9,s);g.fillRect(fc*s,0,s,s*9);g.fillRect(Math.floor(fc/3)*3*s,Math.floor(fr/3)*3*s,s*3,s*3);
  const filled=Math.floor(K.seg(p,.3,5)*S.ord.length);
  for(let i=0;i<81;i++){const R=Math.floor(i/9),C=i%9,k=S.ord.indexOf(i);if(!S.giv[i]&&(k<0||k>=filled))continue;const pop=k>=0&&k===filled-1?1.3:1;
    K.text(g,String(S.g[i]),C*s+s/2,R*s+s*.74,{font:`${S.giv[i]?800:600} ${Math.round(s*.62*pop)}px Inter,sans-serif`,align:'center',fill:S.giv[i]?'#1f2a55':'#4c6ef5'})}
  g.strokeStyle='#b9c3e6';g.lineWidth=1;for(let i=1;i<9;i++){g.beginPath();g.moveTo(i*s,0);g.lineTo(i*s,s*9);g.stroke();g.beginPath();g.moveTo(0,i*s);g.lineTo(s*9,i*s);g.stroke()}
  g.strokeStyle='#1f2a55';g.lineWidth=2.4;for(let i=0;i<=3;i++){g.beginPath();g.moveTo(i*s*3,0);g.lineTo(i*s*3,s*9);g.stroke();g.beginPath();g.moveTo(0,i*s*3);g.lineTo(s*9,i*s*3);g.stroke()}
  g.strokeStyle='#ff6b6b';g.lineWidth=2.5;g.strokeRect(fc*s+1,fr*s+1,s-2,s-2);g.restore();
  K.side(g,W,H,.7,'238,242,255')}};

COV.quiz={draw(g,W,H,t,S){
  K.fill(g,W,H,K.rad(g,W*.6,H*.4,10,W,['#3b1d8f','#1b0b4d','#0a0424']));
  for(let i=0;i<4;i++)K.beam(g,W*(.25+i*.22),-10,Math.sin(t*.8+i*1.7)*.4,H*1.4,60,['rgba(255,80,200,.16)','rgba(80,200,255,.16)','rgba(255,220,80,.14)','rgba(140,255,160,.12)'][i]);
  g.strokeStyle='rgba(255,255,255,.08)';for(let i=0;i<14;i++){g.beginPath();g.arc(W*.62,H*1.2,40+i*22,Math.PI,K.TAU);g.stroke()}
  const cyc=5,p=t%cyc,pick=K.seg(p,1.6,2.0),rev=K.seg(p,2.6,2.9),bx=W*.38,bw=W-bx-18,bh=26;
  K.rr(g,bx,16,bw,30,15);g.fillStyle='rgba(10,4,36,.85)';g.fill();g.strokeStyle='#ffd43b';g.lineWidth=2;g.stroke();K.text(g,'Which planet has the most moons?',bx+bw/2,36,{font:'700 11px Inter,sans-serif',align:'center'});
  ['Earth','Mars','Saturn','Venus'].forEach((a,i)=>{const y=56+i*(bh+8),x=bx+(i%2?10:0),right=i===2;let fill='rgba(30,16,90,.9)',stroke='#7c6cff';
    if(i===2&&pick>0&&rev===0){fill=Math.sin(t*14)>0?'#f59f00':'#d9480f';stroke='#ffd43b'}if(rev>0&&right){fill='#12b886';stroke='#b2f2bb'}if(rev>0&&!right)g.globalAlpha=.45;
    g.save();K.glow(g,right&&rev>0?'#12b886':'transparent',22);g.beginPath();g.moveTo(x+12,y);g.lineTo(x+bw-30,y);g.lineTo(x+bw-18,y+bh/2);g.lineTo(x+bw-30,y+bh);g.lineTo(x+12,y+bh);g.lineTo(x,y+bh/2);g.closePath();g.fillStyle=fill;g.fill();g.strokeStyle=stroke;g.lineWidth=2;g.stroke();g.restore();
    K.text(g,'ABCD'[i]+':',x+16,y+17,{font:'800 12px Inter,sans-serif',fill:'#ffd43b'});K.text(g,a,x+36,y+17,{font:'700 12px Inter,sans-serif'});g.globalAlpha=1});
  if(rev>0&&p<4.6){K.confetti(g,W,H,p*3,24,8,['#ffd43b','#12b886','#ff4fd8','#fff'])}
  K.side(g,W,H,.55,'10,4,36')}};

COV.maths={draw(g,W,H,t,S){
  K.fill(g,W,H,K.rad(g,W*.5,H*.4,10,W,['#2f4a3a','#223a2c','#152519']));
  g.globalAlpha=.06;for(let i=0;i<30;i++){g.fillStyle='#fff';g.beginPath();g.ellipse((i*97)%W,(i*53)%H,40,8,i,0,K.TAU);g.fill()}g.globalAlpha=1;
  g.fillStyle='#8a5a33';g.fillRect(0,H-10,W,10);g.fillStyle='#f3f1e6';g.fillRect(W-70,H-16,26,6);g.fillStyle='#ffd8e0';g.fillRect(W-38,H-15,18,5);
  const cyc=7,p=t%cyc,lines=[['7 × 8 = 56',W*.42,64,'#fffbea'],['√144 = 12',W*.5,112,'#ffe066'],['3x + 4 = 19',W*.4,160,'#a5d8ff'],['x = 5',W*.66,196,'#ffc9de']];
  lines.forEach(([s,x,y,c],i)=>{const f=K.seg(p,.2+i*1.1,1.1+i*1.1),fade=1-K.seg(p,6.2,7);if(!f)return;g.save();g.globalAlpha=fade;g.font='400 30px "Patrick Hand","Comic Sans MS",cursive';const w=g.measureText(s).width;g.beginPath();g.rect(x-4,y-34,(w+8)*f,46);g.clip();
    g.shadowColor=c;g.shadowBlur=6;g.fillStyle=c;g.fillText(s,x,y);g.restore();
    if(f<1){g.font='400 30px "Patrick Hand",cursive';const cx=x+g.measureText(s).width*f;g.fillStyle='rgba(255,255,255,.6)';for(let k=0;k<5;k++)g.fillRect(cx+Math.sin(t*30+k)*4,y+2+k*3,1.6,1.6)}});
  if(p>4.6&&p<6.2){const f=K.seg(p,4.6,5.1);g.strokeStyle='#ffc9de';g.lineWidth=3;g.beginPath();g.ellipse(W*.66+38,188,52*f+1,22*f+1,-.05,0,K.TAU*f);g.stroke();K.text(g,'✓',W*.66+100,180,{font:'400 34px "Patrick Hand",cursive',fill:'#69db7c'})}
  K.side(g,W,H,.55,'21,37,25')}};

COV.dots={title:'Dots',draw(g,W,H,t,S){
  K.fill(g,W,H,'#fdfbf3');g.strokeStyle='#bcd4ef';g.lineWidth=1;for(let y=16;y<H;y+=18){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}g.strokeStyle='#f0a4a4';g.beginPath();g.moveTo(34,0);g.lineTo(34,H);g.stroke();
  const n=4,s=36,x0=W-n*s-34,y0=(H-n*s)/2-14,cyc=8,p=t%cyc;
  if(!S.l){const r=K.rng(3);S.l=[];for(let i=0;i<n;i++)for(let j=0;j<=n;j++){S.l.push(['h',i,j]);S.l.push(['v',j,i])}S.l.sort(()=>r()-.5)}
  const shown=Math.floor(K.seg(p,.2,6.8)*S.l.length),has={};
  for(let k=0;k<shown;k++){const [d,a,b]=S.l[k];has[d+a+','+b]=k}
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const ks=[has['h'+i+','+j],has['h'+i+','+(j+1)],has['v'+i+','+j],has['v'+(i+1)+','+j]];if(ks.every(v=>v!==undefined)){const last=Math.max(...ks),pl=last%2;g.fillStyle=pl?'rgba(255,107,107,.35)':'rgba(77,171,247,.35)';g.fillRect(x0+i*s+2,y0+j*s+2,s-4,s-4);K.text(g,pl?'R':'B',x0+i*s+s/2,y0+j*s+s*.68,{font:'400 18px "Patrick Hand",cursive',align:'center',fill:pl?'#e03131':'#1c7ed6'})}}
  for(let k=0;k<shown;k++){const [d,a,b]=S.l[k],x=x0+a*s,y=y0+b*s,f=k===shown-1?K.seg((p-.2)/6.6*S.l.length%1,0,.6):1;g.strokeStyle=k%2?'#e03131':'#1c7ed6';g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(x,y);if(d==='h')g.lineTo(x+s*f,y);else g.lineTo(x,y+s*f);g.stroke()}
  for(let i=0;i<=n;i++)for(let j=0;j<=n;j++)K.circle(g,x0+i*s,y0+j*s,3.4,'#2b2b3a');
  g.save();const pi=shown-1;if(pi>=0){const [d,a,b]=S.l[pi];g.translate(x0+a*s+(d==='h'?s:0)+4,y0+b*s+(d==='v'?s:0)-4);g.rotate(.6);g.fillStyle='#ffd43b';g.fillRect(-3,-34,6,30);g.fillStyle='#f4a261';g.beginPath();g.moveTo(-3,-4);g.lineTo(3,-4);g.lineTo(0,4);g.fill();g.fillStyle='#ff8fab';g.fillRect(-3,-38,6,5)}g.restore();
  K.side(g,W,H,.85,'253,251,243')}};

COV.backgammon={title:'Backgammon',draw(g,W,H,t,S){
  K.fill(g,W,H,K.lin(g,0,0,0,H,['#5b2e14','#3c1d0b']));
  const x0=W*.42,w=W-x0-12,y0=12,h=H-24;g.fillStyle='#e9d6b0';g.fillRect(x0,y0,w,h);g.fillStyle='#5b2e14';g.fillRect(x0+w/2-6,y0,12,h);
  const tw=(w/2-12)/6;for(let side=0;side<2;side++)for(let i=0;i<6;i++){const bx=x0+(side?w/2+6:0)+i*tw;for(const top of [1,0]){g.fillStyle=(i+top)%2?'#a4161a':'#1f3a5f';g.beginPath();if(top){g.moveTo(bx,y0);g.lineTo(bx+tw,y0);g.lineTo(bx+tw/2,y0+h*.42)}else{g.moveTo(bx,y0+h);g.lineTo(bx+tw,y0+h);g.lineTo(bx+tw/2,y0+h*.58)}g.fill()}}
  const chk=(x,y,white)=>{K.circle(g,x,y+1.5,tw*.44,'rgba(0,0,0,.35)');K.circle(g,x,y,tw*.44,white?K.rad(g,x-3,y-3,1,tw*.5,['#fff','#e6dcc6']):K.rad(g,x-3,y-3,1,tw*.5,['#4a4a4a','#111']));K.circle(g,x,y,tw*.28,null,white?'#cbbd9c':'#333',1.5)};
  const col=(side,i,top,n,white)=>{for(let k=0;k<n;k++)chk(x0+(side?w/2+6:0)+(i+.5)*tw,top?y0+tw*.5+k*tw*.88:y0+h-tw*.5-k*tw*.88,white)};
  col(0,0,1,4,true);col(1,5,1,3,false);col(0,4,0,3,false);col(1,0,0,4,true);col(1,2,1,2,true);
  const cyc=4,p=t%cyc,roll=K.seg(p,0,1.2),mv=K.ease(K.seg(p,1.6,2.4));
  const die=(x,y,v,a)=>{g.save();g.translate(x,y);g.rotate(a);K.glow(g,'rgba(0,0,0,.4)',8);K.rr(g,-13,-13,26,26,5);g.fillStyle='#fffdf6';g.fill();K.noGlow(g);const pip={1:[[0,0]],2:[[-6,-6],[6,6]],3:[[-6,-6],[0,0],[6,6]],4:[[-6,-6],[6,-6],[-6,6],[6,6]],5:[[-6,-6],[6,-6],[0,0],[-6,6],[6,6]],6:[[-6,-6],[6,-6],[-6,0],[6,0],[-6,6],[6,6]]}[v];for(const [px,py] of pip)K.circle(g,px,py,2.4,'#a4161a');g.restore()};
  const r=roll<1?Math.floor(t*14)%6+1:0;const dx1=K.lerp(x0+w*.75+30,x0+w*.72,K.out(roll)),dx2=K.lerp(x0+w*.88+20,x0+w*.86,K.out(roll));
  die(dx1,y0+h/2,roll<1?r:5,(1-K.out(roll))*8);die(dx2,y0+h/2+4,roll<1?(r%6)+1:3,(1-K.out(roll))*-9+.2);
  const a=[x0+(.5)*tw,y0+tw*.5+4*tw*.88],b=[x0+w/2+6+(2.5)*tw,y0+tw*.5+2*tw*.88];if(p>1.4)chk(K.lerp(a[0],b[0],mv),K.lerp(a[1],b[1],mv)-Math.sin(mv*Math.PI)*24,true);
  g.strokeStyle='#2a1406';g.lineWidth=6;g.strokeRect(x0-3,y0-3,w+6,h+6);
  K.side(g,W,H,.6,'40,18,6')}};

COV.memory={title:'Memory',draw(g,W,H,t,S){
  K.fill(g,W,H,K.lin(g,0,0,W,H,['#ff8fab','#a06cd5','#6247aa']));
  for(let i=0;i<14;i++){g.fillStyle='rgba(255,255,255,.12)';const x=(i*73+t*10*(i%3+1))%(W+40)-20,y=(i*41)%H;g.beginPath();g.arc(x,y,3+i%4,0,K.TAU);g.fill()}
  const E=['🐸','🍓','🚗','🐸','🌈','🍓','🌈','🚗'],c=4,s=42,gap=8,x0=W-c*(s+gap)-14,y0=(H-2*(s+gap))/2+2,cyc=6,p=t%cyc;
  const pairs=[[0,3],[1,5],[4,6],[2,7]];const st=E.map((_,i)=>{const k=pairs.findIndex(pp=>pp.includes(i)),f=K.seg(p,.3+k*1.2,.6+k*1.2),off=K.seg(p,5.3,5.8);return Math.max(0,f-off)});
  E.forEach((e,i)=>{const x=x0+(i%c)*(s+gap),y=y0+Math.floor(i/c)*(s+gap),f=st[i],sx=Math.abs(Math.cos(f*Math.PI)),face=f>.5,k=pairs.findIndex(pp=>pp.includes(i)),done=p>.6+k*1.2+.15&&f>=1;
    g.save();g.translate(x+s/2,y+s/2);g.scale(Math.max(.04,sx),1);if(done){K.glow(g,'#ffe066',14+Math.sin(t*5)*6)}K.rr(g,-s/2,-s/2,s,s,9);g.fillStyle=face?'#fff':K.lin(g,-s/2,-s/2,s/2,s/2,['#ffd166','#f77f00']);g.fill();K.noGlow(g);
    if(face){g.font='24px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(e,0,2)}else{K.text(g,'?',0,8,{font:'400 22px "Lilita One",sans-serif',align:'center',fill:'rgba(255,255,255,.85)'})}g.restore()});
  K.side(g,W,H,.4,'80,30,120')}};

/* ================= RETRO ARCADE ================= */
COV.minesweeper={draw(g,W,H,t,S){
  K.fill(g,W,H,K.lin(g,0,0,0,H,['#2b3a55','#1d273a']));
  const n=7,s=26,x0=W-n*s-24,y0=(H-n*s)/2,cyc=6,p=t%cyc,src=[4,3];
  if(!S.m){S.m=[[0,0],[1,6],[6,1],[6,6],[0,4]];S.num=(c,r)=>{let k=0;for(const [a,b] of S.m)if(Math.abs(a-c)<=1&&Math.abs(b-r)<=1&&!(a===c&&b===r))k++;return k}}
  const isM=(c,r)=>S.m.some(([a,b])=>a===c&&b===r);const rad=K.seg(p,.6,2.6)*6;
  const cols=['','#4dabf7','#51cf66','#ff6b6b','#cc5de8'];
  for(let c=0;c<n;c++)for(let r=0;r<n;r++){const x=x0+c*s,y=y0+r*s,d=Math.hypot(c-src[0],r-src[1]),open=!isM(c,r)&&d<rad&&p<5.4;
    if(open){g.fillStyle='#d8dee9';g.fillRect(x,y,s,s);g.strokeStyle='#b0b8c8';g.strokeRect(x+.5,y+.5,s-1,s-1);const k=S.num(c,r);if(k)K.text(g,String(k),x+s/2,y+s*.72,{font:'800 15px Inter,sans-serif',align:'center',fill:cols[k]})}
    else{g.fillStyle=K.lin(g,x,y,x+s,y+s,['#8fa3c7','#6b7fa6']);g.fillRect(x,y,s,s);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x,y,s,3);g.fillRect(x,y,3,s);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x,y+s-3,s,3);g.fillRect(x+s-3,y,3,s)}}
  S.m.forEach(([c,r],i)=>{const f=K.seg(p,2.8+i*.35,3.1+i*.35);if(!f||p>5.4)return;const x=x0+c*s+s/2,y=y0+r*s+s/2,sc=K.back(f);g.save();g.translate(x,y);g.scale(sc,sc);g.fillStyle='#222';g.fillRect(-1,-9,2,16);g.fillStyle='#ff4d4d';g.beginPath();g.moveTo(1,-9);g.lineTo(10,-5);g.lineTo(1,-1);g.fill();g.fillRect(-6,6,12,3);g.restore()});
  if(p<.8){const f=K.seg(p,0,.6);const x=x0+src[0]*s+s/2,y=y0+src[1]*s+s/2;g.globalAlpha=1-f;K.circle(g,x,y,6+f*30,null,'#fff',3);g.globalAlpha=1}
  g.strokeStyle='#0f1522';g.lineWidth=4;g.strokeRect(x0-2,y0-2,n*s+4,n*s+4);
  K.side(g,W,H,.55,'20,28,44')}};

const TCOL={2:['#eee4da','#776e65'],4:['#ede0c8','#776e65'],8:['#f2b179','#fff'],16:['#f59563','#fff'],32:['#f67c5f','#fff'],64:['#f65e3b','#fff'],128:['#edcf72','#fff'],256:['#edcc61','#fff'],2048:['#edc22e','#fff']};
COV['2048']={title:'2048',draw(g,W,H,t,S){
  K.fill(g,W,H,K.lin(g,0,0,W,H,['#8f7a66','#5c4b3b']));for(let i=0;i<10;i++){g.fillStyle='rgba(255,255,255,.04)';K.rr(g,(i*83)%W-10,(i*47)%H-10,40,40,8);g.fill()}
  const n=4,s=40,gap=6,B=n*s+(n+1)*gap,x0=W-B-20,y0=(H-B)/2;K.rr(g,x0,y0,B,B,10);g.fillStyle='#bbada0';g.fill();
  for(let i=0;i<16;i++){K.rr(g,x0+gap+(i%4)*(s+gap),y0+gap+Math.floor(i/4)*(s+gap),s,s,6);g.fillStyle='rgba(238,228,218,.35)';g.fill()}
  const cyc=6,p=t%cyc,cell=(c,r)=>[x0+gap+c*(s+gap)+s/2,y0+gap+r*(s+gap)+s/2];
  const tile=(c,r,v,sc)=>{if(sc===0)return;const [x,y]=cell(c,r),col=TCOL[v]||TCOL[2048];g.save();g.translate(x,y);g.scale(sc||1,sc||1);if(v>=128){K.glow(g,col[0],16)}K.rr(g,-s/2,-s/2,s,s,6);g.fillStyle=col[0];g.fill();K.noGlow(g);K.text(g,String(v),0,v>=1000?6:7,{font:`800 ${v>=1000?14:v>=100?17:20}px Inter,sans-serif`,align:'center',fill:col[1]});g.restore()};
  // scripted: row 0 slides left twice, merging 64+64 -> 128, then 128+128 -> 256
  const m1=K.ease(K.seg(p,.6,1)),m2=K.ease(K.seg(p,2.2,2.6)),pop1=K.seg(p,1,1.25),pop2=K.seg(p,2.6,2.85);
  tile(0,3,2);tile(3,3,4);tile(2,2,8);tile(3,1,16);tile(2,1,32);
  if(p<1){tile(K.lerp(2,0,m1),0,64);tile(K.lerp(3,0,m1),0,64);tile(0,2,128)}
  else if(p<2.6){tile(0,K.lerp(2,0,m2),128);tile(0,0,128,1+Math.sin(pop1*Math.PI)*.18)}
  else{tile(0,0,256,1+Math.sin(pop2*Math.PI)*.2);if(p>3)tile(3,0,2,K.back(K.seg(p,3,3.3)))}
  if(p>2.85&&p<4.2){const f=K.seg(p,2.85,4.2);K.text(g,'+256',cell(0,0)[0],cell(0,0)[1]-26-f*20,{font:'800 15px Inter,sans-serif',align:'center',fill:`rgba(255,240,200,${1-f})`})}
  K.side(g,W,H,.45,'60,45,30')}};

COV.connect4={draw(g,W,H,t,S){
  K.fill(g,W,H,K.lin(g,0,0,W,H,['#3a0ca3','#7209b7']));for(let i=0;i<8;i++){g.fillStyle='rgba(255,255,255,.18)';g.beginPath();g.arc(W*.7,H*1.1,60+i*40,Math.PI,K.TAU);g.lineWidth=14;g.strokeStyle='rgba(255,255,255,.12)';g.stroke()}
  const C=6,R=5,s=30,x0=W-C*s-24,y0=H-R*s-14,cyc=7,p=t%cyc;
  const moves=[[2,'r'],[3,'y'],[3,'r'],[4,'y'],[4,'r'],[5,'y'],[4,'r'],[5,'y'],[5,'r'],[1,'y'],[5,'r']];const hgt=[0,0,0,0,0,0],placed=[];
  moves.forEach(([c,col],i)=>{const row=hgt[c]++;placed.push([c,row,col,.3+i*.42])});
  const out=K.seg(p,6.2,6.8);
  for(const [c,row,col,st] of placed){const f=K.seg(p,st,st+.4);if(!f)continue;const ty=y0+(R-1-row)*s+s/2,y=K.lerp(y0-30,ty,K.bounce(f))+out*H;g.fillStyle=col==='r'?'#ef476f':'#ffd60a';K.circle(g,x0+c*s+s/2,y,s*.4,K.rad(g,x0+c*s+s/2-4,y-4,1,s*.45,col==='r'?['#ff8fa8','#ef476f','#b5173f']:['#fff3a3','#ffd60a','#d4a600']))}
  // board with holes
  g.save();g.beginPath();K.rr(g,x0-6,y0-4,C*s+12,R*s+10,10);for(let c=0;c<C;c++)for(let r=0;r<R;r++){g.moveTo(x0+c*s+s/2+s*.42,y0+r*s+s/2);g.arc(x0+c*s+s/2,y0+r*s+s/2,s*.42,0,K.TAU,true)}g.fillStyle='#4361ee';K.glow(g,'rgba(0,0,0,.35)',14);g.fill('evenodd');K.noGlow(g);g.restore();
  g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x0-6,y0-4,C*s+12,5);
  const win=K.seg(p,.3+11*.42,.3+11*.42+.4);if(win>=1&&out<1){const pts=[[2,0],[3,1],[4,2],[5,3]].map(([c,r])=>[x0+c*s+s/2,y0+(R-1-r)*s+s/2]);g.strokeStyle='#fff';g.lineWidth=5;g.lineCap='round';K.glow(g,'#fff',14);g.beginPath();g.moveTo(...pts[0]);g.lineTo(...pts[3]);g.stroke();K.noGlow(g)}
  K.side(g,W,H,.4,'30,5,80')}};

COV.numbermatch={draw(g,W,H,t,S){
  K.fill(g,W,H,K.lin(g,0,0,W,H,['#0b2545','#13315c']));for(let i=0;i<20;i++){g.fillStyle='rgba(255,255,255,.05)';K.text(g,String(i%9+1),(i*67)%W,(i*41)%H+20,{font:'800 26px Inter,sans-serif',fill:'rgba(255,255,255,.05)'})}
  const c=7,r=5,s=24,x0=W-c*s-24,y0=(H-r*s)/2;
  if(!S.d){const rr=K.rng(21);S.d=Array.from({length:c*r},()=>1+Math.floor(rr()*9));S.p=[[2,9,'#4dabf7'],[10,17,'#f783ac'],[20,26,'#51cf66'],[30,31,'#fcc419']];for(const [a,b] of S.p){S.d[b]=S.d[a]===5?5:10-S.d[a]}}
  const cyc=6,p=t%cyc;g.fillStyle='#fff';K.rr(g,x0-6,y0-6,c*s+12,r*s+12,10);g.fill();
  const done=new Set(),hi={};S.p.forEach(([a,b,col],i)=>{const f=K.seg(p,.4+i*1.1,1+i*1.1);if(f>0&&f<1){hi[a]=hi[b]=col}if(f>=1&&p<5.6){done.add(a);done.add(b)}});
  for(let i=0;i<c*r;i++){const x=x0+(i%c)*s,y=y0+Math.floor(i/c)*s;if(hi[i]){K.circle(g,x+s/2,y+s/2,s*.46,hi[i])}K.text(g,String(S.d[i]),x+s/2,y+s*.7,{font:'800 15px Inter,sans-serif',align:'center',fill:done.has(i)?'rgba(30,60,100,.18)':hi[i]?'#fff':'#1e3a5f'})}
  S.p.forEach(([a,b,col],i)=>{const f=K.seg(p,.6+i*1.1,1+i*1.1);if(!f||p>5.6)return;const ax=x0+(a%c)*s+s/2,ay=y0+Math.floor(a/c)*s+s/2,bx=x0+(b%c)*s+s/2,by=y0+Math.floor(b/c)*s+s/2;g.strokeStyle=col;g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(ax,ay);g.lineTo(K.lerp(ax,bx,f),K.lerp(ay,by,f));g.stroke()});
  K.side(g,W,H,.55,'11,37,69')}};

/* ================= CASINO ================= */
COV['casino-bj']={draw(g,W,H,t,S){
  K.felt(g,W,H,'#0f7a4a','#0b5c37','#063d24');g.strokeStyle='rgba(255,215,120,.35)';g.lineWidth=2;g.beginPath();g.arc(W*.66,-40,150,.3,Math.PI-.3);g.stroke();
  K.text(g,'BLACKJACK PAYS 3 TO 2',W*.66,44,{font:'700 9px Inter,sans-serif',align:'center',fill:'rgba(255,225,150,.5)'});
  const cyc=5,p=t%cyc,cx=W*.66,cy=H*.6;
  [['A',0,-1],['K',1,1]].forEach(([r,s,o],i)=>{const f=K.out(K.seg(p,.2+i*.5,.6+i*.5));if(!f)return;const flip=i===1?K.seg(p,1.2,1.5):1,sx=Math.abs(Math.cos((1-flip)*Math.PI));K.drawCard(g,K.lerp(W+40,cx+o*22,f),K.lerp(-40,cy,f),58,o*.12,flip>.5?r:'',s,flip>.5?undefined:'#8b1e2d',Math.max(.05,sx))});
  const chip=(x,y,c,n)=>{for(let k=0;k<n;k++){const yy=y-k*4;g.fillStyle=K.shade(c,.6);g.beginPath();g.ellipse(x,yy+2,15,6,0,0,K.TAU);g.fill();g.fillStyle=c;g.beginPath();g.ellipse(x,yy,15,6,0,0,K.TAU);g.fill();g.strokeStyle='rgba(255,255,255,.8)';g.setLineDash([4,4]);g.lineWidth=2;g.beginPath();g.ellipse(x,yy,11,4,0,0,K.TAU);g.stroke();g.setLineDash([])}};
  chip(W-40,H-28,'#e03131',5);chip(W-72,H-22,'#1c7ed6',3);chip(W-56,H-46,'#212529',4);
  if(p>1.6&&p<4.6){const f=K.seg(p,1.6,1.9);g.save();g.translate(cx,cy-70);g.scale(K.back(f),K.back(f));K.text(g,'21',0,0,{font:'400 34px "Lilita One",sans-serif',align:'center',fill:'#ffd43b',stroke:'#4a2a00',lw:6,glow:'#ffd43b',gb:16});g.restore()}
  K.side(g,W,H,.5,'4,30,18')}};

COV['casino-ru']={draw(g,W,H,t,S){
  K.felt(g,W,H,'#13603d','#0c4a2e','#06301d');
  const cx=W-102,cy=H/2+6,R=88,nums=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26],a0=t*.6;
  g.save();g.translate(cx,cy);K.glow(g,'rgba(0,0,0,.6)',24);K.circle(g,0,0,R+12,K.rad(g,-20,-20,10,R+12,['#a86b33','#6b3e1a','#3e220c']));K.noGlow(g);K.circle(g,0,0,R+12,null,'#d4a24c',3);
  g.rotate(a0);const n=37;for(let i=0;i<n;i++){g.beginPath();g.moveTo(0,0);g.arc(0,0,R,i*K.TAU/n,(i+1)*K.TAU/n);g.closePath();g.fillStyle=i===0?'#12b886':i%2?'#1a1a1a':'#c92a2a';g.fill()}
  g.font='700 7px Inter,sans-serif';g.textAlign='center';g.fillStyle='#fff';for(let i=0;i<n;i++){g.save();g.rotate((i+.5)*K.TAU/n);g.fillText(String(nums[i]),0,-R+10);g.restore()}
  K.circle(g,0,0,R*.68,K.rad(g,-10,-10,4,R*.7,['#7a4a20','#4a2a10']));K.circle(g,0,0,R*.68,null,'#d4a24c',2);
  for(let i=0;i<4;i++){g.save();g.rotate(i*K.TAU/4);g.fillStyle='#e9c46a';g.fillRect(-2,-R*.55,4,R*.5);K.circle(g,0,-R*.55,4,'#ffe8a3');g.restore()}K.circle(g,0,0,10,'#ffe8a3');g.restore();
  const cyc=6,p=t%cyc,drop=K.ease(K.seg(p,2,4.5)),br=K.lerp(R+4,R-14,drop),ba=-t*(2.6-drop*2.4)+(p>4.5?(a0-(t-0)*.6*0):0);
  K.circle(g,cx+Math.cos(ba)*br+1,cy+Math.sin(ba)*br+2,5,'rgba(0,0,0,.4)');K.circle(g,cx+Math.cos(ba)*br,cy+Math.sin(ba)*br,5,K.rad(g,cx+Math.cos(ba)*br-2,cy+Math.sin(ba)*br-2,1,6,['#fff','#ced4da']));
  K.side(g,W,H,.55,'4,30,18')}};

COV['casino-pk']={draw(g,W,H,t,S){
  K.fill(g,W,H,'#120a1f');g.save();g.beginPath();g.ellipse(W*.6,H*.6,W*.6,H*.62,0,0,K.TAU);g.fillStyle='#3a1f0f';g.fill();g.beginPath();g.ellipse(W*.6,H*.6,W*.55,H*.55,0,0,K.TAU);g.clip();K.felt(g,W,H,'#1d5e9e','#154a7d','#0b2a4a');g.restore();
  K.circle(g,W*.6,-30,140,K.rad(g,W*.6,-30,10,160,['rgba(255,230,170,.25)','rgba(255,230,170,0)']));
  const cyc=6.5,p=t%cyc,cs=[['A',0],['K',0],['Q',0],['J',0],['10',0]],cw=42,x0=W-5*(cw+6)-14;
  cs.forEach(([r,s],i)=>{const f=K.seg(p,.3+i*.5,.55+i*.5),sx=Math.abs(Math.cos(f*Math.PI)),x=x0+i*(cw+6)+cw/2,y=H*.52,win=p>3.2&&p<5.8;if(win){K.glow(g,'#ffd43b',14+Math.sin(t*6)*6)}K.drawCard(g,x,y-(win?4:0),cw,0,f>.5?r:'',s,f>.5?undefined:'#5f3dc4',Math.max(.05,sx));K.noGlow(g)});
  if(p>3.2&&p<5.8){const f=K.seg(p,3.2,3.5);K.text(g,'ROYAL FLUSH',x0+2.5*(cw+6)-3,H*.2+10,{font:`400 ${18*K.back(f)}px "Lilita One",sans-serif`,align:'center',fill:'#ffd43b',stroke:'#3a2400',lw:5})}
  for(let k=0;k<6;k++){g.fillStyle=['#e03131','#f8f9fa','#212529'][k%3];g.beginPath();g.ellipse(W-40+(k%2)*6,H-20-k*4,13,5,0,0,K.TAU);g.fill()}
  K.side(g,W,H,.55,'18,10,31')}};

COV['casino-hr']={draw(g,W,H,t,S){
  K.fill(g,W,H,K.lin(g,0,0,0,H,['#ffb36b','#ffd8a8','#9bd18a']));const sc=t*160;
  g.fillStyle='rgba(80,110,60,.5)';g.beginPath();g.moveTo(0,H*.42);for(let x=0;x<=W;x+=20)g.lineTo(x,H*.42-Math.sin((x+sc*.15)*.02)*10-8);g.lineTo(W,H*.5);g.lineTo(0,H*.5);g.fill();
  g.fillStyle='#6aa84f';g.fillRect(0,H*.48,W,H*.52);g.fillStyle='#c98f5b';g.fillRect(0,H*.6,W,H*.4);for(let i=0;i<20;i++){g.fillStyle='rgba(120,70,30,.25)';g.fillRect(((i*53-sc)%W+W)%W,H*.66+(i%4)*12,10,2)}
  g.fillStyle='#fff';g.fillRect(0,H*.55,W,4);for(let i=-1;i<W/40+2;i++)g.fillRect(i*40-(sc%40),H*.55,4,16);
  const horse=(x,y,body,silk,ph)=>{g.save();g.translate(x,y);const b=Math.sin(ph*2)*2;g.translate(0,b);
    g.strokeStyle=K.shade(body,.75);g.lineWidth=4;g.lineCap='round';for(const [lx,o] of [[-16,0],[-12,Math.PI],[14,Math.PI/2],[18,Math.PI*1.5]]){const a=Math.sin(ph+o)*.7;g.beginPath();g.moveTo(lx,6);g.lineTo(lx+Math.sin(a)*12,6+Math.cos(a)*14);g.lineTo(lx+Math.sin(a)*12+Math.sin(a*1.6)*6,6+Math.cos(a)*14+10);g.stroke()}
    g.fillStyle=body;g.beginPath();g.ellipse(0,0,24,11,0,0,K.TAU);g.fill();g.beginPath();g.moveTo(16,-6);g.quadraticCurveTo(28,-22,34,-24);g.lineTo(42,-18);g.lineTo(40,-13);g.lineTo(30,-14);g.quadraticCurveTo(26,-4,20,4);g.fill();
    g.strokeStyle=K.shade(body,.5);g.lineWidth=3;g.beginPath();g.moveTo(-22,-4);g.quadraticCurveTo(-34,-2+Math.sin(ph*2)*4,-36,8);g.stroke();
    g.fillStyle=silk;K.rr(g,-6,-24,14,14,5);g.fill();K.circle(g,4,-30,5,silk);g.fillStyle='#fff';g.fillRect(-2,-20,6,4);g.restore()};
  [[.55,'#6b3e1a','#e03131',0],[.75,'#2b2b2b','#ffd43b',1.7],[.4,'#a0522d','#1c7ed6',3.1]].forEach(([fx,body,silk,o],i)=>{const x=W*fx+Math.sin(t*.9+o)*14,y=H*.66+i*20;K.shadow(g,x,y+26,26,.25);horse(x,y,body,silk,t*14+o)});
  for(let i=0;i<8;i++){const a=(t*2+i*.13)%1;g.fillStyle=`rgba(160,110,60,${.4*(1-a)})`;K.circle(g,W*.5-a*80,H*.92-a*14,3+a*6,`rgba(160,110,60,${.35*(1-a)})`)}
  K.side(g,W,H,.4,'60,30,10')}};

COV['casino-st']={draw(g,W,H,t,S){
  K.fill(g,W,H,K.lin(g,0,0,0,H,['#0b1220','#0f1b30']));g.strokeStyle='rgba(120,160,220,.08)';g.lineWidth=1;for(let y=20;y<H;y+=24){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
  if(!S.c){const r=K.rng(5);let v=110;S.c=[];for(let i=0;i<400;i++){const o=v,c2=v+(r()-.47)*16+Math.sin(i*.15)*6;S.c.push([o,c2,Math.max(o,c2)+r()*6,Math.min(o,c2)-r()*6]);v=Math.max(40,Math.min(190,c2))}}
  const cw=12,off=(t*16)%cw,start=Math.floor(t*16/cw),n=Math.ceil(W/cw)+1;let lo=1e9,hi=-1e9;for(let i=0;i<n;i++){const d=S.c[(start+i)%S.c.length];lo=Math.min(lo,d[3]);hi=Math.max(hi,d[2])}S.lo=S.lo===undefined?lo:K.lerp(S.lo,lo,.05);S.hi=S.hi===undefined?hi:K.lerp(S.hi,hi,.05);const map=v=>K.lerp(H-28,34,(v-S.lo)/Math.max(10,S.hi-S.lo));
  const pts=[];for(let i=0;i<n;i++){const d=S.c[(start+i)%S.c.length],x=i*cw-off,up=d[1]>=d[0],col=up?'#20c997':'#ff6b6b';g.strokeStyle=col;g.lineWidth=1.2;g.beginPath();g.moveTo(x+cw/2,map(d[2]));g.lineTo(x+cw/2,map(d[3]));g.stroke();g.fillStyle=col;const y1=map(Math.max(d[0],d[1])),y2=map(Math.min(d[0],d[1]));g.fillRect(x+1.5,y1,cw-3,Math.max(1.5,y2-y1));pts.push([x+cw/2,map(d[1])])}
  g.strokeStyle='#ffd43b';g.lineWidth=2;K.glow(g,'#ffd43b',10);g.beginPath();pts.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke();K.noGlow(g);
  const last=pts[pts.length-2];K.circle(g,last[0],last[1],4+Math.sin(t*6)*1.5,'#ffd43b');
  g.fillStyle='rgba(11,18,32,.9)';g.fillRect(0,0,W,20);const tk='EGO ▲2.4%  RBT ▼0.8%  WTR ▲5.1%  CASH ▲1.2%  DIG ▼3.0%  JET ▲7.7%   ';g.font='700 10px "JetBrains Mono",monospace';const tw=g.measureText(tk).width;for(let k=0;k<3;k++){g.fillStyle='#8ce99a';g.fillText(tk,k*tw-(t*30)%tw,14)}
  K.side(g,W,H,.6,'11,18,32')}};

COV['casino-sb']={draw(g,W,H,t,S){
  K.fill(g,W,H,K.lin(g,0,0,0,H,['#0d1b2a','#1b263b']));for(const x of [W*.2,W*.8])K.beam(g,x,0,x<W/2?-.3:.3,H*1.3,60,'rgba(200,230,255,.12)');
  const bx=W*.36,bw=W-bx-14,by=22;g.fillStyle='#05080d';K.rr(g,bx,by,bw,H-44,10);g.fill();g.strokeStyle='#ffb703';g.lineWidth=2;g.stroke();
  const flap=(x,y,w,h,txt,ph,col)=>{g.fillStyle='#1a1f2b';K.rr(g,x,y,w,h,4);g.fill();const f=ph%1,sy=f<.15?Math.cos(f/.15*Math.PI):1;g.save();g.translate(x+w/2,y+h/2);g.scale(1,Math.max(.05,Math.abs(sy)));K.text(g,txt,0,h*.28,{font:`800 ${h*.6}px "JetBrains Mono",monospace`,align:'center',fill:col||'#ffd166'});g.restore();g.fillStyle='rgba(0,0,0,.6)';g.fillRect(x,y+h/2-.5,w,1)};
  const ix=Math.floor(t/2.2),M=[['LIONS','EAGLES'],['ROVERS','CITY'],['STARS','KINGS']],m=M[ix%3],odds=[['2.10','3.40','3.25'],['1.85','3.60','4.20'],['2.75','3.10','2.55']][ix%3];
  K.text(g,m[0]+' v '+m[1],bx+bw/2,by+26,{font:'800 13px Inter,sans-serif',align:'center',fill:'#fff'});
  ['1','X','2'].forEach((l,i)=>{const w=(bw-40)/3,x=bx+10+i*(w+10);K.text(g,l,x+w/2,by+50,{font:'700 10px Inter,sans-serif',align:'center',fill:'#8d99ae'});flap(x,by+56,w,30,odds[i],t/2.2+i*.05)});
  const live=Math.sin(t*5)>0;K.circle(g,bx+20,by+110,4,live?'#ff4d4d':'#7a1d1d');K.text(g,'LIVE  67\'',bx+30,by+114,{font:'800 10px Inter,sans-serif',fill:'#ff8787'});
  flap(bx+bw-74,by+98,28,24,String(1+ix%3),t/2.2+.3,'#fff');flap(bx+bw-40,by+98,28,24,String(ix%2),t/2.2+.35,'#fff');
  K.side(g,W,H,.55,'13,27,42')}};

COV['casino-cp']={draw(g,W,H,t,S){
  K.fill(g,W,H,K.lin(g,0,0,0,H,['#3d0a4f','#6a1b7a','#2b0638']));
  for(let i=0;i<14;i++){const on=(Math.floor(t*6)+i)%3===0;K.circle(g,W*.38+i*(W*.6/14),10,3.5,on?'#ffe066':'#7a4a9a');if(on)K.circle(g,W*.38+i*(W*.6/14),10,8,'rgba(255,224,102,.25)')}
  const x0=W*.4,x1=W-14,sy=H*.5,pusher=Math.sin(t*1.6)*16;
  g.fillStyle='#1b0524';g.fillRect(x0,24,x1-x0,H-24);g.fillStyle=K.lin(g,0,sy,0,H,['#c0c7d1','#8a94a3']);g.fillRect(x0,sy,x1-x0,H-sy);
  g.fillStyle=K.lin(g,0,sy-40,0,sy,['#d8dee9','#aab4c3']);g.fillRect(x0+6,sy-40+pusher,x1-x0-12,34);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x0+6,sy-6+pusher,x1-x0-12,4);
  const coin=(x,y,a)=>{g.save();g.translate(x,y);g.fillStyle='#b8860b';g.beginPath();g.ellipse(0,2,11,4.5,0,0,K.TAU);g.fill();g.fillStyle=K.lin(g,-11,0,11,0,['#ffe066','#ffc107','#e0a800']);g.beginPath();g.ellipse(0,0,11,4.5,0,0,K.TAU);g.fill();g.restore()};
  if(!S.cs){const r=K.rng(2);S.cs=Array.from({length:30},()=>[x0+14+r()*(x1-x0-28),sy+6+r()*(H-sy-14)]);S.cs.sort((a,b)=>a[1]-b[1])}
  for(const [x,y] of S.cs)coin(x,y+pusher*.15*(y-sy)/(H-sy));
  for(let i=0;i<3;i++){const f=((t*.7+i/3)%1),x=x0+30+i*((x1-x0-60)/2);if(f<.4){const y=K.lerp(24,sy-50+pusher,f/.4);g.save();g.translate(x,y);g.scale(Math.abs(Math.cos(t*8+i)),1);K.circle(g,0,0,10,K.rad(g,-3,-3,1,10,['#fff3a0','#ffc107']));g.restore()}}
  const fall=(t*1.1)%1;coin(K.lerp(x0+60,x0+50,fall),H-4+fall*30,0);
  K.text(g,'×50',x1-34,sy-48+pusher,{font:'400 14px "Lilita One",sans-serif',align:'center',fill:'#ff4fd8'});
  K.side(g,W,H,.55,'43,6,56')}};

COV['casino-shop']={draw(g,W,H,t,S){
  K.fill(g,W,H,K.rad(g,W*.66,H*.5,10,W*.8,['#5f3dc4','#3b1f8a','#1a0b45']));
  for(let i=0;i<20;i++){const a=t*.8+i,x=W*.4+((i*71)%(W*.58)),y=(i*37)%H,s=1+Math.sin(a*3)*1.2;g.fillStyle=`rgba(255,240,170,${.5+.5*Math.sin(a*3)})`;g.beginPath();g.moveTo(x,y-s*3);g.lineTo(x+s,y);g.lineTo(x,y+s*3);g.lineTo(x-s,y);g.fill()}
  const cx=W*.68,cy=H*.68,looks=[{skin:'#f1c7a1',hair:'#e8b04a',band:'#ff4fd8'},{skin:'#8d5a3b',hair:'#111',style:'afro',shades:true},{skin:'#c68f65',hair:'#2a1a10',helmet:'#12b886'},{skin:'#f0c29b',style:'bald',band:'#ffd43b'},{skin:'#e0ac82',hair:'#7a2e0e',band:'#4dabf7'}];
  g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(cx,cy+30,90,16,0,0,K.TAU);g.fill();g.fillStyle=K.lin(g,0,cy+18,0,cy+40,['#ffd43b','#b8860b']);g.beginPath();g.ellipse(cx,cy+26,70,12,0,0,K.TAU);g.fill();
  const items=looks.map((o,i)=>{const a=t*.7+i*K.TAU/looks.length;return {o,a,z:Math.cos(a)}}).sort((a,b)=>a.z-b.z);
  const FIDS=['ace','pirate','fox','wizard','astro'];for(const it of items){const x=cx+Math.sin(it.a)*70,y=cy-8+it.z*8,s=.65+(it.z+1)*.22;g.globalAlpha=.55+(it.z+1)*.22;if(window.EGS)K.face(g,x,y-12*s,22*s,FIDS[looks.indexOf(it.o)]);else K.head(g,x,y-10*s,24*s,{...it.o});g.globalAlpha=1}
  const f=items[items.length-1];if(f.z>.9){g.fillStyle='#ffd43b';K.rr(g,cx-26,cy-74,52,18,9);g.fill();K.text(g,'🪙 250',cx,cy-61,{font:'800 10px Inter,sans-serif',align:'center',fill:'#3b2a00'})}
  K.side(g,W,H,.55,'26,11,69')}};

/* ================= RETRO ARCADE: illustrated covers ================= */
const ARC={
  cap(g,x1,y1,x2,y2,r1,r2,col){const a=Math.atan2(y2-y1,x2-x1);g.beginPath();g.arc(x1,y1,r1,a+Math.PI/2,a-Math.PI/2);g.arc(x2,y2,r2,a-Math.PI/2,a+Math.PI/2);g.closePath();g.fillStyle=col;g.fill()},
  hash(n){const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)},
  foot(g,W,H,c,a){const gr=g.createLinearGradient(0,H*.55,0,H);gr.addColorStop(0,`rgba(${c},0)`);gr.addColorStop(1,`rgba(${c},${a})`);g.fillStyle=gr;g.fillRect(0,H*.55,W,H*.45)},
  score(g,s,x,y,size,align){g.save();g.font=`400 ${size}px "Lilita One","Arial Rounded MT Bold",sans-serif`;g.textAlign=align||'center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=size*.22;g.strokeStyle='rgba(20,20,40,.75)';g.strokeText(s,x,y+size*.06);g.fillStyle='#fff';g.fillText(s,x,y);g.restore()}
};

/* ---------- JET DASH: lab corridor, machine-gun jetpack ---------- */
COV.jetdash={poster:1.35,draw(g,W,H,t,S){
  const PI=Math.PI,SP=130,sc=t*SP,cap=ARC.cap,hx=W*.36;
  const hyAt=tt=>H*.43+Math.sin(tt*1.6)*H*.15+Math.sin(tt*3.7)*H*.03;
  const hy=hyAt(t),ceil=20,floor=H-34;
  // far wall
  K.fill(g,W,H,K.lin(g,0,0,0,H,['#10162c','#1b2650','#121a36']));
  const fw=56,fo=(sc*.3)%fw;g.fillStyle='rgba(90,130,230,.07)';for(let x=-fo;x<W+fw;x+=fw){g.fillRect(x,ceil,2,floor-ceil);g.fillRect(x+fw*.5,ceil+18,fw*.3,floor-ceil-40)}
  // near wall panels
  const nw=132,no=(sc*.62)%nw;
  for(let x=-no-nw;x<W+nw;x+=nw){
    g.fillStyle=K.lin(g,0,ceil,0,floor,['#2c3d7a','#354a92','#26356a']);K.rr(g,x+7,ceil+8,nw-14,floor-ceil-16,5);g.fill();
    g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1.5;g.stroke();
    for(const [px,py,pw,ph] of [[x+18,ceil+20,nw*.36,(floor-ceil)*.28],[x+nw*.52,ceil+20,nw*.36,(floor-ceil)*.28],[x+18,floor-14-(floor-ceil)*.3,nw*.36,(floor-ceil)*.3],[x+nw*.52,floor-14-(floor-ceil)*.3,nw*.36,(floor-ceil)*.3]]){
      g.fillStyle='#22315f';K.rr(g,px,py,pw,ph,3);g.fill();g.fillStyle='rgba(255,255,255,.06)';g.fillRect(px+2,py+2,pw-4,2)}
    // pillar with warning light
    g.fillStyle=K.lin(g,x-9,0,x+9,0,['#25336a','#5f78c8','#2a3a76']);g.fillRect(x-9,ceil,18,floor-ceil);
    g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x+7,ceil,2,floor-ceil);
    for(let r=ceil+12;r<floor;r+=22){K.circle(g,x-4,r,1.3,'#8fa6ea');K.circle(g,x+4,r,1.3,'#8fa6ea')}
    const on=Math.sin(t*6+x*.03)>0;K.circle(g,x,ceil+30,4,on?'#ff4d5e':'#6b1f28');if(on)K.circle(g,x,ceil+30,12,K.rad(g,x,ceil+30,2,12,['rgba(255,77,94,.5)','rgba(255,77,94,0)']))}
  // yellow wall band
  g.fillStyle='#f2c230';g.fillRect(0,H*.47,W,5);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,H*.47+5,W,2);
  // ceiling with hazard stripes
  g.fillStyle='#0b1020';g.fillRect(0,0,W,ceil);g.save();g.beginPath();g.rect(0,ceil-6,W,6);g.clip();g.fillStyle='#f2c230';g.fillRect(0,ceil-6,W,6);g.fillStyle='#161616';for(let x=-((sc)%16)-16;x<W+16;x+=16){g.beginPath();g.moveTo(x,ceil);g.lineTo(x+8,ceil-6);g.lineTo(x+14,ceil-6);g.lineTo(x+6,ceil);g.fill()}g.restore();
  for(let x=-((sc*.62)%66);x<W;x+=66){g.fillStyle='#dfe8ff';K.rr(g,x+10,3,40,6,3);g.fill();g.fillStyle='rgba(220,232,255,.12)';g.beginPath();g.moveTo(x+10,9);g.lineTo(x+50,9);g.lineTo(x+64,40);g.lineTo(x-4,40);g.fill()}
  // floor
  g.fillStyle=K.lin(g,0,floor,0,H,['#3a4466','#1a2036']);g.fillRect(0,floor,W,H-floor);g.fillStyle='#9aa8d6';g.fillRect(0,floor,W,2);
  for(let x=-((sc)%48);x<W;x+=48){g.fillStyle='#ff4fa3';K.glow(g,'#ff4fa3',10);g.fillRect(x+6,floor+7,26,3);K.noGlow(g);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x+40,floor+2,2,H-floor)}
  // ---- world objects on a repeating track: coins and a zapper ----
  const P=520,base=Math.floor((sc-W)/P);
  for(let k=base;k<base+4;k++){
    // coins: a ribbon that follows the hero's path
    for(let i=0;i<9;i++){const X=k*P+150+i*17,sx=X-sc,tp=(X-hx)/SP;if(sx<-12||sx>W+12)continue;const cy=hyAt(tp)+4;
      if(sx<hx+4){const a=(hx+4-sx)/40;if(a<1){g.globalAlpha=1-a;for(let j=0;j<5;j++){const an=j*1.26+i;K.circle(g,sx+Math.cos(an)*a*14,cy+Math.sin(an)*a*14,2.2*(1-a),'#fff3a0')}g.globalAlpha=1}continue}
      const sw=Math.abs(Math.cos(t*5+i*.45));g.save();g.translate(sx,cy);g.scale(Math.max(.18,sw),1);K.circle(g,0,0,6.5,K.rad(g,-2,-2,1,7,['#fff6b5','#ffcf3a','#c98a0b']));K.circle(g,0,0,4.2,null,'rgba(150,95,0,.7)',1.2);g.restore()}
    // zapper: two glowing nodes with live current, placed clear of the hero
    const ZX=k*P+430,zs=ZX-sc;if(zs>-60&&zs<W+60){const hz=hyAt((ZX-hx)/SP),up=hz>H*.45,y1=up?ceil+16:hz+42,y2=up?hz-42:floor-14,x1=zs-14,x2=zs+14;
      g.save();g.lineCap='round';for(const [w,c,b] of [[9,'rgba(255,230,90,.25)',0],[4,'#ffe66d',16],[1.6,'#ffffff',0]]){g.strokeStyle=c;g.lineWidth=w;if(b)K.glow(g,'#ffd23f',b);g.beginPath();g.moveTo(x1,y1);for(let s2=1;s2<12;s2++){const f=s2/12;g.lineTo(K.lerp(x1,x2,f)+(ARC.hash(s2+Math.floor(t*24))-.5)*10,K.lerp(y1,y2,f))}g.lineTo(x2,y2);g.stroke();K.noGlow(g)}
      g.restore();for(const [x,y] of [[x1,y1],[x2,y2]]){K.circle(g,x,y,13,K.rad(g,x,y,2,13,['rgba(255,240,150,.7)','rgba(255,240,150,0)']));K.circle(g,x,y,6.5,'#3c4048');K.circle(g,x,y,4,'#ffe66d');K.circle(g,x-1,y-1,1.5,'#fff')}}}
  // ---- bullets and casings from the gun-pack ----
  const nzX=hx-19,nzY=y=>y+30;
  g.lineCap='round';for(let i=0;i<16;i++){const age=((t*22)%1+i)/22,y0=nzY(hyAt(t-age)),bx=nzX-age*SP+age*-30,by=y0+age*560;if(by>floor){const f=(by-floor)/80;if(f<1){g.fillStyle=`rgba(255,220,120,${1-f})`;for(let j=0;j<3;j++)K.circle(g,bx+(j-1)*5*f*3,floor-f*10*(j%2+1),1.6,`rgba(255,220,120,${1-f})`)}continue}
    g.strokeStyle='#ffe9a8';g.lineWidth=2.2;K.glow(g,'#ffb100',6);g.beginPath();g.moveTo(bx,by);g.lineTo(bx+3,by-12);g.stroke();K.noGlow(g)}
  for(let i=0;i<7;i++){const age=((t*9)%1+i)/9,y0=hyAt(t-age)+8,cx=hx-30-age*SP*.9-age*40,cy=y0+age*-60+age*age*600;if(cy>floor-2)continue;g.save();g.translate(cx,cy);g.rotate(age*18);g.fillStyle='#e0a526';g.fillRect(-1.6,-3,3.2,6);g.restore()}
  // ---- hero ----
  g.save();g.translate(hx,hy);g.scale(1.3,1.3);const tilt=Math.cos(t*1.6)*-.08;g.rotate(tilt);
  // muzzle flash
  const fl=.7+ARC.hash(Math.floor(t*30))*.6;g.save();g.translate(-15,22);g.scale(fl,fl);K.glow(g,'#ff9f1c',16);g.fillStyle='#ffd166';g.beginPath();for(let i=0;i<10;i++){const a=PI/2+(i-5)*.32,r=i%2?5:15;g.lineTo(Math.cos(a)*r*(i%2?1:1.2)*(a>PI/2-.2&&a<PI/2+.2?1.4:1),Math.sin(a)*r)}g.closePath();g.fill();K.circle(g,0,2,4.5,'#fff7d6');K.noGlow(g);g.restore();
  // legs trailing
  cap(g,-2,18,-12,34,5,4.4,'#e8692c');cap(g,-12,34,-20,44,4.4,4,'#e8692c');cap(g,4,18,0,36,5,4.4,'#ff7d36');cap(g,0,36,-4,47,4.4,4,'#ff7d36');
  for(const [x,y,a] of [[-22,46,.6],[-6,49,.2]]){g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#2b2f3a';K.rr(g,-5,-3,11,6.5,3);g.fill();g.restore()}
  // gun-pack
  g.fillStyle=K.lin(g,-26,0,-8,0,['#7d8796','#c9d1dc','#6c7684']);K.rr(g,-27,-10,17,30,6);g.fill();g.fillStyle='#e0313f';g.fillRect(-27,-2,17,4);
  g.fillStyle='#3d434d';K.rr(g,-21,18,9,8,2);g.fill();g.fillStyle='#22262d';g.fillRect(-19,24,5,5);
  // body
  g.fillStyle=K.lin(g,-10,-8,12,-8,['#ff8a3d','#ff9d55','#e2611f']);K.rr(g,-11,-10,24,30,9);g.fill();
  g.fillStyle='#2b2f3a';g.fillRect(-11,9,24,4);g.fillStyle='#f2c230';g.fillRect(-1,9,5,4);
  g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1.5;g.beginPath();g.moveTo(-3,-8);g.lineTo(-3,8);g.stroke();
  // arm forward on the stick
  cap(g,5,-4,15,6,4.2,3.8,'#ff8a3d');K.circle(g,17,7,4,'#f1c7a1');g.fillStyle='#3d434d';g.fillRect(16,7,3,10);
  // head with helmet
  K.head(g,3,-22,12.5,{skin:'#f1c7a1',hair:'#3b2416',look:.55,helmet:'#eef2f7'});
  g.fillStyle='rgba(120,210,255,.85)';K.rr(g,-2,-31,17,6,3);g.fill();g.fillStyle='rgba(255,255,255,.8)';g.fillRect(1,-30,5,1.5);
  g.restore();
  // speed streaks
  g.strokeStyle='rgba(200,220,255,.18)';g.lineWidth=1.2;for(let i=0;i<9;i++){const y=30+ARC.hash(i)*(H-80),x=W-((t*420+ARC.hash(i+3)*900)%(W+200));g.beginPath();g.moveTo(x,y);g.lineTo(x+60,y);g.stroke()}
  // HUD
  ARC.score(g,`${Math.floor(240+t*13)}m`,14,36,22,'left');
  g.save();K.circle(g,W-56,22,7,K.rad(g,W-58,20,1,7,['#fff6b5','#ffcf3a','#c98a0b']));g.restore();ARC.score(g,String(37+Math.floor(t*2.2)%60),W-44,23,17,'left');
  ARC.foot(g,W,H,'8,10,24',.75)}};

/* ---------- QUACKERS: golden-hour pond, bulrush gaps ---------- */
COV.quackers={poster:1.2,draw(g,W,H,t,S){
  const PI=Math.PI,SP=70,sc=t*SP,wl=H-30;
  K.fill(g,W,H,K.lin(g,0,0,0,H,['#3d8fd6','#7fc0ec','#ffd9a8','#ffc285']));
  // sun
  const sx=W*.8,sy=H*.48;K.circle(g,sx,sy,95,K.rad(g,sx,sy,10,95,['rgba(255,240,200,.75)','rgba(255,214,150,.25)','rgba(255,214,150,0)']));K.circle(g,sx,sy,24,K.rad(g,sx-5,sy-5,2,24,['#fffbe8','#ffe7a3']));
  // clouds
  const cloud=(x,y,s,a)=>{g.save();g.translate(x,y);g.scale(s,s);g.globalAlpha=a;const parts=[[0,0,15],[17,-8,19],[36,-2,15],[50,4,11],[24,6,14],[8,6,12]];g.fillStyle='#e9eef8';for(const [dx,dy,r] of parts){g.beginPath();g.arc(dx,dy+3,r,0,2*PI);g.fill()}g.fillStyle='#ffffff';for(const [dx,dy,r] of parts){g.beginPath();g.arc(dx-1,dy-1,r*.92,0,2*PI);g.fill()}g.fillStyle='rgba(255,200,150,.35)';g.fillRect(-15,10,80,6);g.restore();g.globalAlpha=1};
  for(let i=0;i<5;i++){const s=.55+ARC.hash(i)*.5,x=((i*120-t*(6+s*8))%(W+180)+W+180)%(W+180)-90;cloud(x,22+ARC.hash(i+9)*60,s,.92)}
  // far hills and tree line
  const hill=(col,base,amp,f,par,off)=>{g.fillStyle=col;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W+10;x+=8)g.lineTo(x,base-Math.sin((x+sc*par)*f+off)*amp-Math.sin((x+sc*par)*f*2.3+off)*amp*.4);g.lineTo(W,H);g.fill()};
  hill('#9cc9b0',H*.7,10,.012,.15,1);hill('#6fae74',H*.77,8,.018,.3,3);
  for(let x=-((sc*.45)%26)-26;x<W+26;x+=26){const h=10+ARC.hash(Math.floor((x+sc*.45)/26)+40)*8;K.circle(g,x,H*.79-h,h*.8,'#4a8f55');K.circle(g,x+6,H*.79-h-3,h*.55,'#5aa364')}
  g.fillStyle='#4a8f55';g.fillRect(0,H*.79-6,W,wl-H*.79+6);
  // water
  g.fillStyle=K.lin(g,0,wl,0,H,['#5fb0d8','#2f7fb4']);g.fillRect(0,wl,W,H-wl);
  g.fillStyle='rgba(255,236,190,.55)';for(let i=0;i<8;i++){const y=wl+4+i*3.4,w=26-i*2+Math.sin(t*3+i)*4;g.fillRect(sx-w/2+Math.sin(t*2+i*1.7)*3,y,w,1.3)}
  g.fillStyle='rgba(255,255,255,.45)';for(let i=0;i<12;i++){const x=((i*53-t*SP)%W+W)%W;g.fillRect(x,wl+5+(i%4)*6,10+i%3*4,1.3)}
  // bulrush columns
  const P=150,gap=74,cw=30,b0=Math.floor((sc-W)/P);const gc=k=>H*.42+Math.sin(k*1.9)*H*.17;
  const reed=(x,y0,y1,top)=>{
    g.fillStyle=K.lin(g,x,0,x+cw,0,['#3f7b2c','#6fae3e','#86c24f','#4a8a33']);g.fillRect(x+4,y0,cw-8,y1-y0);
    g.strokeStyle='rgba(30,70,20,.55)';g.lineWidth=1.4;for(let y=y0+(top?6:14);y<y1-6;y+=22){g.beginPath();g.moveTo(x+4,y);g.quadraticCurveTo(x+cw/2,y+3,x+cw-4,y);g.stroke()}
    g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x+9,y0,3,y1-y0);
    // leaves
    g.fillStyle='#5c9c36';for(let i=0;i<3;i++){const ly=top?y1-40-i*34:y0+40+i*34;if(top?ly<y0+8:ly>y1-8)continue;const s=i%2?1:-1;g.beginPath();g.moveTo(x+cw/2,ly);g.quadraticCurveTo(x+cw/2+s*24,ly-(top?-10:10),x+cw/2+s*30,ly-(top?-26:26));g.quadraticCurveTo(x+cw/2+s*12,ly-(top?-6:6),x+cw/2,ly+6);g.fill()}
    // cattail head at the gap
    const hy=top?y1:y0,dy=top?-1:1;g.fillStyle=K.lin(g,x,0,x+cw,0,['#6b3e1c','#9c5f2f','#5a3215']);K.rr(g,x-1,hy+(top?-28:0),cw+2,28,12);g.fill();
    g.fillStyle='rgba(255,255,255,.2)';K.rr(g,x+5,hy+(top?-24:4),4,20,2);g.fill();
    g.strokeStyle='#4a8a33';g.lineWidth=3;g.beginPath();g.moveTo(x+cw/2,hy+(top?0:28)*0+(top?-28:0)+(top?0:0));g.stroke()};
  for(let k=b0;k<b0+5;k++){const x=k*P+W*.55-sc;if(x<-cw-30||x>W+30)continue;const c=gc(k);reed(x,-4,c-gap/2,true);reed(x,c+gap/2,wl+10,false);
    // ripples where the reed meets the water
    g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=1;for(let r=0;r<2;r++){const f=((t*.8+r*.5)%1);g.globalAlpha=1-f;g.beginPath();g.ellipse(x+cw/2,wl+6,cw*.6+f*22,2+f*3,0,0,2*PI);g.stroke()}g.globalAlpha=1}
  // duck: threads each gap
  const dx=W*.34,wx=sc+dx,kf=(wx-W*.55-cw/2)/P,k0=Math.floor(kf),f=kf-k0,ease=f<.5?2*f*f:1-Math.pow(-2*f+2,2)/2;
  const flapP=(t*2.6)%1,hop=Math.sin(flapP*PI)*7;const dy=K.lerp(gc(k0),gc(k0+1),Math.min(1,Math.max(0,(f-.25)/.6)))-hop+4;
  const vy=(gc(k0+1)-gc(k0))*.004-Math.cos(flapP*PI)*.25;
  // feather puffs
  for(let i=0;i<4;i++){const a=((t*1.3+i*.25)%1);g.globalAlpha=.8*(1-a);g.save();g.translate(dx-14-a*60,dy+4+a*14+Math.sin(a*9+i)*4);g.rotate(a*5+i);g.fillStyle='#fff3b0';g.beginPath();g.ellipse(0,0,4,1.8,0,0,2*PI);g.fill();g.restore()}g.globalAlpha=1;
  g.save();g.translate(dx,dy);g.rotate(Math.max(-.45,Math.min(.5,vy)));g.scale(1.45,1.45);
  const flap=Math.sin(flapP*2*PI);
  // tail
  g.fillStyle='#f2b705';g.beginPath();g.moveTo(-15,-2);g.lineTo(-25,-9);g.lineTo(-21,2);g.closePath();g.fill();
  // body
  g.fillStyle=K.rad(g,-2,-8,2,22,['#fff1a0','#ffd60a','#f0a800']);g.beginPath();g.ellipse(0,0,19,14.5,0,0,2*PI);g.fill();
  g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(2,6,11,5,0,0,2*PI);g.fill();
  // head
  K.circle(g,12,-12,10.5,K.rad(g,9,-16,1,12,['#fff3b0','#ffd60a','#f2b705']));
  g.fillStyle='rgba(255,120,120,.45)';g.beginPath();g.ellipse(14,-7,3.2,2,0,0,2*PI);g.fill();
  g.fillStyle='#fff';g.beginPath();g.ellipse(15,-14,4,4.6,0,0,2*PI);g.fill();K.circle(g,16.3,-13.6,2.4,'#1b1b1b');K.circle(g,17,-14.6,.9,'#fff');
  g.strokeStyle='#8a5a00';g.lineWidth=1.1;g.beginPath();g.moveTo(12,-20);g.quadraticCurveTo(15,-21.5,18.5,-19.5);g.stroke();
  // bill
  g.fillStyle='#ff8c1a';g.beginPath();g.moveTo(19,-12);g.quadraticCurveTo(31,-12,32,-9);g.quadraticCurveTo(26,-7.5,19,-8.5);g.closePath();g.fill();
  g.fillStyle='#e56b00';g.beginPath();g.moveTo(19,-8.5);g.quadraticCurveTo(27,-7.5,31,-8.6);g.quadraticCurveTo(26,-4.5,19,-6);g.closePath();g.fill();
  // wing
  g.save();g.translate(-3,-2);g.rotate(-.25-flap*.75);g.fillStyle=K.lin(g,0,-12,0,6,['#ffe066','#f2b705']);g.beginPath();g.moveTo(2,0);g.quadraticCurveTo(-4,-15,-17,-14);g.quadraticCurveTo(-14,-9,-18,-6);g.quadraticCurveTo(-13,-3,-16,1);g.quadraticCurveTo(-6,4,2,0);g.fill();
  g.strokeStyle='rgba(180,110,0,.5)';g.lineWidth=.9;g.beginPath();g.moveTo(-15,-9.5);g.lineTo(-4,-6);g.moveTo(-14,-3);g.lineTo(-3,-2);g.stroke();g.restore();
  g.restore();
  ARC.score(g,String(12+Math.floor(t/ (P/SP))%30),W/2,30,32);
  ARC.foot(g,W,H,'10,40,70',.55)}};

/* ---------- DIG DROP: carve a channel, water finds Sprout ---------- */
COV.digdrop={poster:5.5,draw(g,W,H,t,S){
  const PI=Math.PI,cyc=7.5,T=t%cyc,gl=50;
  // sky
  K.fill(g,W,H,K.lin(g,0,0,0,gl,['#58b4f0','#a9dcf7']));K.circle(g,W*.86,16,30,K.rad(g,W*.86,16,4,30,['rgba(255,250,210,.95)','rgba(255,250,210,0)']));K.circle(g,W*.86,16,10,'#fff6c8');
  for(const [x,y,s] of [[W*.3,14,1],[W*.62,24,.7]]){g.fillStyle='rgba(255,255,255,.9)';for(const [dx,dy,r] of [[0,0,8],[9,-4,10],[19,0,8]]){g.beginPath();g.arc(x+dx*s+Math.sin(t*.2)*6,y+dy*s,r*s,0,2*PI);g.fill()}}
  // dirt strata
  const strata=[['#a66d3d',gl],['#93592f',gl+46],['#7c4826',gl+100],['#663a1e',gl+150],['#55301a',H+10]];let y0=gl;
  strata.forEach(([c,yy],i)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,y0);for(let x=0;x<=W+12;x+=12)g.lineTo(x,y0+(i?Math.sin(x*.045+i*2)*4:0));g.lineTo(W,H);g.lineTo(0,H);g.fill();y0=strata[i+1]?yy:y0});
  if(!S.dd){const r=K.rng(21);S.dd={spk:Array.from({length:140},()=>[r()*W,gl+6+r()*(H-gl),r()]),peb:Array.from({length:16},()=>[r()*W,gl+16+r()*(H-gl-20),3+r()*5,r()])}}
  for(const [x,y,c] of S.dd.spk){g.fillStyle=c<.5?'rgba(40,20,8,.35)':'rgba(230,180,120,.22)';g.fillRect(x,y,1.6,1.6)}
  for(const [x,y,s,c] of S.dd.peb){g.fillStyle=K.shade('#b9a58e',.7+c*.4);g.beginPath();g.ellipse(x,y,s,s*.7,c*3,0,2*PI);g.fill();g.fillStyle='rgba(255,255,255,.3)';g.beginPath();g.ellipse(x-s*.3,y-s*.25,s*.35,s*.2,c*3,0,2*PI);g.fill()}
  // roots and a buried bone
  g.strokeStyle='#4a2a14';g.lineWidth=2;g.lineCap='round';for(const [x,l] of [[W*.12,40],[W*.55,30],[W*.93,46]]){g.beginPath();g.moveTo(x,gl+4);g.quadraticCurveTo(x+8,gl+l*.5,x-4,gl+l);g.moveTo(x+3,gl+l*.4);g.lineTo(x+12,gl+l*.6);g.stroke()}
  g.save();g.translate(W*.16,H*.74);g.rotate(-.3);g.fillStyle='#efe6d2';K.rr(g,-14,-3,28,6,3);g.fill();for(const s of [-1,1])for(const d of [-1,1])K.circle(g,s*14,d*3,4,'#efe6d2');g.restore();
  // hard rock the water must go round
  const rock=(x,y,w,h)=>{g.fillStyle=K.lin(g,x,y,x,y+h,['#9aa0a8','#6c727c']);K.rr(g,x,y,w,h,7);g.fill();g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=1.5;g.stroke();g.strokeStyle='rgba(255,255,255,.25)';g.beginPath();g.moveTo(x+6,y+4);g.lineTo(x+w-8,y+4);g.stroke();g.strokeStyle='rgba(0,0,0,.25)';g.beginPath();g.moveTo(x+w*.3,y+h*.3);g.lineTo(x+w*.45,y+h*.6);g.lineTo(x+w*.4,y+h*.85);g.stroke()};
  rock(W*.32,gl+62,W*.27,26);rock(W*.63,gl+112,W*.16,22);
  // grass
  g.fillStyle='#5cae3c';g.fillRect(0,gl-5,W,9);g.fillStyle='#7ccc4c';g.fillRect(0,gl-5,W,3);
  for(let x=2;x<W;x+=7){g.fillStyle=x%14?'#6cbf42':'#4f9a33';g.beginPath();g.moveTo(x,gl-3);g.lineTo(x+2,gl-10-ARC.hash(x)*5);g.lineTo(x+4,gl-3);g.fill()}
  for(const fx of [W*.08,W*.47,W*.7]){K.circle(g,fx,gl-11,2.6,'#ff8fab');K.circle(g,fx,gl-11,1,'#ffd43b')}
  // the dug channel
  const path=[[W*.2,gl+4],[W*.24,gl+38],[W*.27,gl+44],[W*.64,gl+44],[W*.68,gl+86],[W*.55,gl+92],[W*.52,gl+140],[W*.82,gl+148],[W*.84,H-34]];
  const seg=[];let tot=0;for(let i=1;i<path.length;i++){const l=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);seg.push(l);tot+=l}
  const at=d=>{d=Math.max(0,Math.min(tot,d));for(let i=0;i<seg.length;i++){if(d<=seg[i]){const f=d/seg[i];return[K.lerp(path[i][0],path[i+1][0],f),K.lerp(path[i][1],path[i+1][1],f)]}d-=seg[i]}return path[path.length-1]};
  const dug=K.seg(T,.2,2.4)*tot;
  const tunnel=(len,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(...path[0]);let d=0;for(let i=0;i<seg.length;i++){if(d+seg[i]>=len){g.lineTo(...at(len));break}g.lineTo(...path[i+1]);d+=seg[i]}g.stroke()};
  if(dug>0){tunnel(dug,24,'#3a2111');g.save();g.translate(0,2);tunnel(dug,17,'#2a170b');g.restore();tunnel(dug,15,'#33200f');
    g.save();g.translate(0,-3);g.globalAlpha=.35;tunnel(dug,15,'#0f0804');g.restore();g.globalAlpha=1}
  // digging finger at the head of the channel
  if(T<2.6){const [fx,fy]=at(dug),a=Math.min(1,K.seg(T,0,.3))*(1-K.seg(T,2.4,2.6));g.globalAlpha=a;K.circle(g,fx,fy,14,'rgba(255,255,255,.25)');K.circle(g,fx,fy,14,null,'rgba(255,255,255,.8)',2);
    for(let i=0;i<5;i++){const q=((t*3+i*.2)%1);K.circle(g,fx+Math.cos(i*2.3)*q*16,fy-q*14+q*q*20,2.2*(1-q),'#a66d3d')}
    g.save();g.translate(fx+8,fy+6);g.rotate(-.5);g.fillStyle='#f1c7a1';K.rr(g,-5,-2,10,24,5);g.fill();g.fillStyle='#ffe3e3';K.rr(g,-3.5,-.5,7,6,3);g.fill();g.fillStyle='#e7b48c';K.rr(g,-8,14,16,16,6);g.fill();g.restore();g.globalAlpha=1}
  // seeds to collect
  const seeds=[.22,.52,.8].map(q=>q*tot),head=K.seg(T,2.6,4.4)*tot;
  seeds.forEach((d,i)=>{const [x,y]=at(d),got=head>d;if(got){const q=Math.min(1,(head-d)/30);if(q<1){g.globalAlpha=1-q;K.circle(g,x,y-q*16,8+q*8,null,'#ffe066',2);g.globalAlpha=1}return}
    const b=Math.sin(t*4+i)*1.5;K.circle(g,x,y+b,10,K.rad(g,x,y+b,1,10,['rgba(255,230,120,.65)','rgba(255,230,120,0)']));g.fillStyle=K.lin(g,x-4,y-6,x+4,y+6,['#ffe9a0','#e0a526']);g.beginPath();g.ellipse(x,y+b,3.6,5.4,.5,0,2*PI);g.fill()});
  // pipe
  const px=W*.2;g.fillStyle=K.lin(g,px-10,0,px+10,0,['#7d8796','#d5dbe3','#7d8796']);g.fillRect(px-8,0,16,gl+2);g.fillStyle=K.lin(g,px-12,0,px+12,0,['#6c7684','#c9d1dc','#6c7684']);g.fillRect(px-12,gl-8,24,7);g.fillRect(px-12,10,24,6);
  // water
  const fillPot=K.seg(T,4.2,5);
  if(T>2.5){const tail=0,hd=head;
    const part=(a0,a1,w,col,dy)=>{g.save();g.translate(0,dy||0);g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(...at(a0));let d=0;for(let i=0;i<seg.length;i++){const e=d+seg[i];if(e>a0&&d<a1){if(d>a0)g.lineTo(...path[i]);if(e>=a1){g.lineTo(...at(a1));break}g.lineTo(...path[i+1])}d=e}g.stroke();g.restore()};
    // pour from the pipe
    g.fillStyle='rgba(63,169,245,.9)';g.fillRect(W*.2-4,gl-2,8,8);
    part(tail,hd,14,'#1f6fb2',1.5);part(tail,hd,12,'#3fa9f5');part(tail,Math.max(0,hd-6),3.2,'rgba(200,235,255,.8)',-3);
    const [wx,wy]=at(hd);K.circle(g,wx,wy,7.5,'#3fa9f5');K.circle(g,wx-2,wy-2.5,2.2,'rgba(255,255,255,.8)');
    for(let i=0;i<8;i++){const d=hd-((t*40+i*23)%Math.max(1,hd));const [bx,by]=at(d);K.circle(g,bx+Math.sin(i*3+t*4)*2.5,by+Math.cos(i*2+t*3)*2,1.3,'rgba(255,255,255,.7)')}
    if(head<tot){for(let i=0;i<4;i++){const q=((t*3+i*.25)%1);K.circle(g,wx+Math.cos(i*1.9)*q*9,wy-q*8+q*q*14,2*(1-q),'#7cc8ff')}}}
  // pot and Sprout
  const potX=W*.84,potY=H-14;
  g.fillStyle=K.lin(g,potX-26,0,potX+26,0,['#b4502a','#e07a45','#a8471f']);g.beginPath();g.moveTo(potX-22,potY-22);g.lineTo(potX+22,potY-22);g.lineTo(potX+16,potY+14);g.lineTo(potX-16,potY+14);g.closePath();g.fill();
  g.fillStyle=K.lin(g,0,potY-30,0,potY-20,['#e78a55','#b4502a']);K.rr(g,potX-27,potY-30,54,10,3);g.fill();
  g.fillStyle='#4a2a14';g.beginPath();g.ellipse(potX,potY-29,23,3.5,0,0,2*PI);g.fill();
  if(fillPot>0){g.fillStyle='rgba(63,169,245,.85)';g.beginPath();g.ellipse(potX,potY-29,22*fillPot,3*fillPot,0,0,2*PI);g.fill()}
  const grow=.55+.45*K.out(K.seg(T,4.6,5.6)),happy=T>4.6,sway=Math.sin(t*2.2)*.08;
  g.save();g.translate(potX,potY-29);g.rotate(sway);g.scale(grow,grow);
  g.strokeStyle='#3d9a3d';g.lineWidth=4;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-4,-16,0,-30);g.stroke();
  for(const s of [-1,1]){g.save();g.translate(0,-18);g.rotate(s*(happy?.9+Math.sin(t*5)*.15:.4));g.fillStyle=K.lin(g,0,0,s*16,0,['#4caf50','#86d35a']);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(s*10,-11,s*20,-3);g.quadraticCurveTo(s*10,4,0,0);g.fill();g.restore()}
  K.circle(g,0,-38,11,K.rad(g,-3,-41,1,12,['#a6e86c','#5cb83a','#3f8f28']));
  K.circle(g,-3.8,-39,1.8,'#1b1b1b');K.circle(g,3.8,-39,1.8,'#1b1b1b');K.circle(g,-3.3,-39.6,.6,'#fff');K.circle(g,4.3,-39.6,.6,'#fff');
  g.fillStyle='rgba(255,130,130,.6)';K.circle(g,-6.5,-35.5,1.8,'rgba(255,130,130,.6)');K.circle(g,6.5,-35.5,1.8,'rgba(255,130,130,.6)');
  g.strokeStyle='#2a5a1a';g.lineWidth=1.3;g.beginPath();if(happy){g.arc(0,-36,3.4,.15*PI,.85*PI)}else{g.moveTo(-2.5,-33.5);g.quadraticCurveTo(0,-35,2.5,-33.5)}g.stroke();
  g.restore();
  if(happy){for(let i=0;i<7;i++){const a=t*1.5+i*.9,q=((t*.7+i/7)%1);g.globalAlpha=1-q;g.fillStyle='#fff7c2';g.save();g.translate(potX+Math.cos(a)*26,potY-70-q*24+Math.sin(a)*8);g.rotate(PI/4);g.fillRect(-1.5,-1.5,3,3);g.restore()}g.globalAlpha=1}
  // seed counter
  for(let i=0;i<3;i++){const got=head>seeds[i];g.fillStyle=got?'#ffd23f':'rgba(255,255,255,.25)';g.beginPath();g.ellipse(W-46+i*15,gl+18,4.2,6,.5,0,2*PI);g.fill();if(got){g.strokeStyle='#8a5a00';g.lineWidth=1;g.stroke()}}
  ARC.foot(g,W,H,'30,15,5',.7);
  const fd=Math.max(K.seg(T,cyc-.25,cyc),1-K.seg(T,0,.2));if(fd>0){g.fillStyle=`rgba(40,22,10,${fd})`;g.fillRect(0,0,W,H)}}};

/* ---------- SLICE RUSH: fruit on a butcher's block, one clean swipe ---------- */
COV.slicerush={poster:1.42,draw(g,W,H,t,S){
  const PI=Math.PI,cyc=2.7,T=t%cyc,cn=Math.floor(t/cyc);
  // wooden board
  K.fill(g,W,H,'#8a5228');const pw=W/6;
  for(let i=0;i<6;i++){const x=i*pw;g.fillStyle=K.lin(g,x,0,x+pw,0,[K.shade('#a8662f',.92+ARC.hash(i)*.16),K.shade('#9a5b29',.95+ARC.hash(i+2)*.1),K.shade('#8a4f22',.9+ARC.hash(i+4)*.12)]);g.fillRect(x,0,pw,H);
    g.strokeStyle='rgba(60,30,10,.18)';g.lineWidth=1;for(let k=0;k<7;k++){const gx=x+6+k*pw/7;g.beginPath();g.moveTo(gx,0);for(let y=0;y<=H;y+=10)g.lineTo(gx+Math.sin(y*.03+k+i*3)*3+Math.sin(y*.11+k)*1,y);g.stroke()}
    g.fillStyle='rgba(30,12,4,.55)';g.fillRect(x,0,1.5,H);g.fillStyle='rgba(255,220,170,.12)';g.fillRect(x+1.5,0,1.5,H)}
  for(const [x,y,r] of [[W*.22,H*.7,9],[W*.78,H*.3,7]]){g.strokeStyle='rgba(60,25,8,.35)';g.lineWidth=1.2;for(let k=1;k<4;k++){g.beginPath();g.ellipse(x,y,r*k*.6,r*k*.35,0,0,2*PI);g.stroke()}g.fillStyle='rgba(50,20,6,.5)';g.beginPath();g.ellipse(x,y,r*.4,r*.22,0,0,2*PI);g.fill()}
  // juice stains from earlier slices
  const stain=(x,y,r,c,a)=>{g.globalAlpha=a;g.fillStyle=c;for(let i=0;i<10;i++){const an=i*2.4+r,d=i?r*(.55+(i%3)*.28):0;K.circle(g,x+Math.cos(an)*d,y+Math.sin(an)*d,i?r*.3:r*.75,c)}g.globalAlpha=1};
  stain(W*.14,H*.32,16,'#d6334a',.28);stain(W*.88,H*.68,13,'#ff9f1c',.25);
  // fruit painters
  const FR={
    melon:{r:30,skin(r){g.fillStyle=K.rad(g,-r*.35,-r*.35,2,r*1.1,['#5fc25f','#2f8f3a','#1d5e25']);g.beginPath();g.arc(0,0,r,0,2*PI);g.fill();g.strokeStyle='rgba(15,60,20,.6)';g.lineWidth=r*.13;for(let i=-2;i<=2;i++){g.beginPath();g.ellipse(i*r*.36,0,r*.12,r*.97,0,0,2*PI);g.stroke()}},flesh:'#ff4d6d',rind:'#e8f5d0',seeds:1,juice:'#e8364f'},
    orange:{r:21,skin(r){g.fillStyle=K.rad(g,-r*.35,-r*.35,2,r*1.1,['#ffc266','#ff9419','#d46a00']);g.beginPath();g.arc(0,0,r,0,2*PI);g.fill();g.fillStyle='rgba(160,70,0,.25)';for(let i=0;i<14;i++){const a=i*2.4,d=r*.75*Math.sqrt((i+1)/14);K.circle(g,Math.cos(a)*d,Math.sin(a)*d,.9,'rgba(160,70,0,.3)')}K.circle(g,r*.1,-r*.92,2,'#5b8a2a')},flesh:'#ffb347',rind:'#fff1d6',seg:1,juice:'#ff9f1c'},
    apple:{r:20,skin(r){g.fillStyle=K.rad(g,-r*.35,-r*.35,2,r*1.1,['#ff6b6b','#e0202e','#8f0f18']);g.beginPath();g.moveTo(0,-r*.75);g.bezierCurveTo(r*.9,-r*1.25,r*1.35,r*.2,r*.55,r*.95);g.quadraticCurveTo(0,r*1.15,-r*.55,r*.95);g.bezierCurveTo(-r*1.35,r*.2,-r*.9,-r*1.25,0,-r*.75);g.fill();
      g.strokeStyle='#5a3215';g.lineWidth=2;g.beginPath();g.moveTo(0,-r*.7);g.quadraticCurveTo(1,-r*1.05,3,-r*1.25);g.stroke();g.fillStyle='#4caf50';g.beginPath();g.ellipse(r*.38,-r*1.05,r*.32,r*.14,-.5,0,2*PI);g.fill();g.fillStyle='rgba(255,255,255,.45)';g.beginPath();g.ellipse(-r*.45,-r*.3,r*.16,r*.3,.4,0,2*PI);g.fill()},flesh:'#fff4d6',rind:'#ffe4a8',juice:'#fff0c8'}};
  const whole=(f,x,y,rot)=>{g.save();g.translate(x,y);g.rotate(rot);g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.ellipse(6,f.r*1.15,f.r*.8,f.r*.22,0,0,2*PI);g.fill();f.skin(f.r);if(f!==FR.apple){g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(-f.r*.42,-f.r*.42,f.r*.22,f.r*.13,-.7,0,2*PI);g.fill()}g.restore()};
  const half=(f,x,y,rot,side)=>{const r=f.r;g.save();g.translate(x,y);g.rotate(rot);g.save();g.beginPath();side>0?g.rect(-r*1.5,0,r*3,r*1.6):g.rect(-r*1.5,-r*1.6,r*3,r*1.6);g.clip();f.skin(r);g.restore();
    g.fillStyle=f.rind;g.beginPath();g.ellipse(0,0,r*.98,r*.3,0,0,2*PI);g.fill();g.fillStyle=f.flesh;g.beginPath();g.ellipse(0,0,r*.86,r*.25,0,0,2*PI);g.fill();
    if(f.seeds){g.fillStyle='#2b1a10';for(let i=-3;i<=3;i++)if(i){g.beginPath();g.ellipse(i*r*.2,(i%2)*r*.06,1.6,1,0,0,2*PI);g.fill()}}
    if(f.seg){g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=.9;for(let i=0;i<8;i++){const a=i*PI/4;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*r*.84,Math.sin(a)*r*.24);g.stroke()}}
    g.restore()};
  // the throw: melon, orange and apple rise; a bomb drifts by; one swipe takes the first two
  const throwP=(x0,x1,peak,delay)=>q=>{const f=Math.max(0,(q-delay)/1.8);return[K.lerp(x0,x1,f),H+40-Math.sin(Math.min(1,f)*PI)*(H+40-peak)]};
  const fr=[[FR.melon,throwP(W*.3,W*.52,H*.26,0),.4],[FR.orange,throwP(W*.62,W*.5,H*.38,.12),-.3],[FR.apple,throwP(W*.85,W*.74,H*.3,.5),.2]];
  const cutT=1.15,sw=K.seg(T,cutT-.14,cutT+.06);
  // splash marks from this throw
  fr.slice(0,2).forEach(([f,pos],i)=>{if(T>cutT){const [x,y]=pos(cutT),a=Math.min(1,(T-cutT)*3)*.55*(1-K.seg(T,cyc-.6,cyc));stain(x,y,f.r*.9,f.juice,a)}});
  // bomb
  const bp=throwP(W*.08,W*.3,H*.2,.25)(T),bx=bp[0],by=bp[1];g.save();g.translate(bx,by);g.rotate(T*1.4);g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(5,22,15,4,0,0,2*PI);g.fill();
  K.circle(g,0,0,16,K.rad(g,-5,-6,1,17,['#5a5f6a','#23262d','#0d0e12']));g.fillStyle='#3a3f48';g.fillRect(-5,-21,10,7);g.strokeStyle='#c9a46b';g.lineWidth=2;g.beginPath();g.moveTo(0,-21);g.quadraticCurveTo(7,-29,4,-33);g.stroke();
  K.glow(g,'#ffb100',12);for(let i=0;i<6;i++){const a=t*12+i;K.circle(g,4+Math.cos(a)*4*ARC.hash(i+Math.floor(t*20)),-33+Math.sin(a)*4,1.5,i%2?'#fff3a0':'#ff6b00')}K.noGlow(g);
  g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(-6,-6,4.5,2.6,-.7,0,2*PI);g.fill();g.restore();
  // fruit
  fr.forEach(([f,pos,spin],i)=>{const cut=i<2;if(!cut||T<cutT){const [x,y]=pos(T);whole(f,x,y,T*spin*3);return}
    const [cx,cy]=pos(cutT),q=T-cutT,ang=-.42;
    for(const s of [-1,1]){const x=cx+s*q*(i?50:70)+Math.cos(ang+PI/2)*s*4,y=cy+q*q*260-q*(30+(s>0?0:25))+s*6;half(f,x,y,ang+s*q*(i?3:2.2),s)}
    for(let k=0;k<12;k++){const a=k*.52+i,d=q*(90+(k%4)*30);g.globalAlpha=Math.max(0,1-q*1.8);K.circle(g,cx+Math.cos(a)*d,cy+Math.sin(a)*d+q*q*160,2.8-(k%3)*.6,f.juice);g.globalAlpha=1}});
  // blade trail
  if(sw>0&&T<cutT+.32){const fade=1-K.seg(T,cutT+.06,cutT+.32),[ax,ay]=fr[0][1](cutT),[bx2,by2]=fr[1][1](cutT);const x0=ax-46,y0=ay+22,x1=bx2+46,y1=by2-20,n=22;const pts=[];for(let i=0;i<=n;i++){const f=i/n*sw;pts.push([K.lerp(x0,x1,f)+Math.sin(f*PI)*-8,K.lerp(y0,y1,f)-Math.sin(f*PI)*14])}
    g.save();g.globalAlpha=fade;g.fillStyle='rgba(150,235,255,.35)';K.glow(g,'#7fe7ff',18);g.beginPath();for(let i=0;i<pts.length;i++){const w=7*(i/pts.length);const [x,y]=pts[i];g.lineTo(x,y-w)}for(let i=pts.length-1;i>=0;i--){const w=7*(i/pts.length);const [x,y]=pts[i];g.lineTo(x,y+w)}g.closePath();g.fill();
    g.fillStyle='#ffffff';g.beginPath();for(let i=0;i<pts.length;i++){const w=3*(i/pts.length);g.lineTo(pts[i][0],pts[i][1]-w)}for(let i=pts.length-1;i>=0;i--){const w=3*(i/pts.length);g.lineTo(pts[i][0],pts[i][1]+w)}g.closePath();g.fill();K.noGlow(g);g.restore()}
  // combo pop
  if(T>cutT+.05&&T<cutT+1.3){const q=K.seg(T,cutT+.05,cutT+.35),out=1-K.seg(T,cutT+1,cutT+1.3),[cx,cy]=fr[1][1](cutT);g.save();g.globalAlpha=out;g.translate(cx+10,cy-36-K.seg(T,cutT,cutT+1.3)*14);g.rotate(-.08);g.scale(.5+.5*K.back(q),.5+.5*K.back(q));
    g.font='400 22px "Lilita One",sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=6;g.strokeStyle='#5a2a06';g.strokeText('COMBO ×2',0,0);g.fillStyle=K.lin(g,0,-10,0,10,['#fff3a0','#ffb100']);g.fillText('COMBO ×2',0,0);g.restore()}
  // HUD
  ARC.score(g,String(128+cn*12+(T>cutT?12:0)),W-16,24,22,'right');
  for(let i=0;i<3;i++){g.save();g.translate(18+i*16,22);g.fillStyle=i<2?'#ff4d6d':'rgba(255,255,255,.3)';g.beginPath();g.moveTo(0,4);g.bezierCurveTo(-8,-2,-4,-8,0,-4);g.bezierCurveTo(4,-8,8,-2,0,4);g.fill();g.restore()}
  K.vignette(g,W,H,.45);ARC.foot(g,W,H,'25,10,2',.6)}};

/* ================= NEW ARRIVALS ================= */
COV.twisty={draw(g,W,H,t,S){
  K.fill(g,W,H,K.rad(g,W*.6,-20,10,W,['#3a2b78','#1d1838','#141127']));
  g.strokeStyle='rgba(255,255,255,.05)';g.lineWidth=1;for(let x=0;x<W;x+=22){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}for(let y=0;y<H;y+=22){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
  const cyc=7,p=t%cyc,cx=W*.6,cy=78;
  // clue card
  g.save();g.translate(cx,cy);g.rotate(-.04+Math.sin(t*.8)*.01);K.glow(g,'rgba(0,0,0,.45)',20);K.rr(g,-W*.36,-38,W*.72,76,14);g.fillStyle='#fbf6ea';g.fill();K.noGlow(g);
  g.fillStyle='rgba(255,201,77,.8)';g.save();g.rotate(.05);g.fillRect(-24,-46,48,13);g.restore();
  g.font='500 19px Fraunces,Georgia,serif';g.textBaseline='middle';const words=[['Danger!','fod',.5],[' ',''],['Rearranged','ind',1.2],[' ',''],['plot','def',2],[' (6)','']];
  let w=0;for(const [s] of words)w+=g.measureText(s).width;let x=-w/2;
  for(const [s,k,at] of words){const ww=g.measureText(s).width;if(k&&p>at){const a=Math.min(1,(p-at)*2);g.fillStyle={def:`rgba(255,201,77,${.35*a})`,ind:`rgba(255,122,107,${.35*a})`,fod:`rgba(63,212,192,${.35*a})`}[k];g.fillRect(x-2,-12,ww+4,24);g.fillStyle={def:'#e0a400',ind:'#ff6a5b',fod:'#1fae9b'}[k];g.fillRect(x-2,10,(ww+4)*a,3)}
    g.fillStyle='#1d1a2e';g.fillText(s,x,0);x+=ww}
  g.restore();
  // answer tiles
  const A='GARDEN',s=Math.min(34,(W*.62)/6.6),gap=5,x0=cx-(6*s+5*gap)/2,y0=H-s-34;
  for(let i=0;i<6;i++){const st=3+i*.32,f=K.seg(p,st,st+.3),sy=Math.abs(Math.cos(f*Math.PI)),x=x0+i*(s+gap),done=p>5.2;
    g.save();g.translate(x+s/2,y0+s/2-(done?Math.abs(Math.sin((p-5.2)*8-i*.6))*4*(1-K.seg(p,5.2,6.2)):0));g.scale(1,Math.max(.04,sy));K.rr(g,-s/2,-s/2,s,s*1.08,7);g.fillStyle=f>.5?(done?'#bff3e6':'#fffdf7'):'rgba(255,255,255,.14)';g.fill();
    if(f>.5)K.text(g,A[i],0,s*.26,{font:`800 ${Math.round(s*.6)}px Rubik,Inter,sans-serif`,align:'center',fill:'#1d1a2e'});g.restore()}
  // twisty ribbons
  g.lineCap='round';g.lineWidth=4;for(const [yy,c,ph] of [[H-14,'#ffc94d',0],[H-6,'#3fd4c0',1.4]]){g.strokeStyle=c;g.globalAlpha=.6;g.beginPath();for(let xx=W*.32;xx<=W;xx+=6)g.lineTo(xx,yy+Math.sin(xx*.05+t*2+ph)*3);g.stroke()}g.globalAlpha=1;
  K.side(g,W,H,.65,'20,17,39')}};

COV.boardroom={draw(g,W,H,t,S){
  K.fill(g,W,H,K.lin(g,0,0,0,H,['#0e1a2b','#1b3347']));
  for(const x of [W*.45,W*.95]){K.circle(g,x,14,5,'#fffbe0');K.beam(g,x,14,x<W*.7?.25:-.25,H*1.2,60,'rgba(255,255,230,.12)')}
  // stadium seen through the boardroom window
  g.fillStyle='rgba(255,255,255,.08)';for(let r=0;r<4;r++)for(let i=0;i<40;i++){g.beginPath();g.arc(W*.35+i*9+(r%2)*4,48+r*9,2.6,0,K.TAU);g.fill()}
  g.fillStyle='#2f6b40';g.fillRect(W*.3,88,W,H);for(let i=0;i<8;i++){g.fillStyle=i%2?'rgba(255,255,255,.05)':'rgba(0,0,0,.05)';g.fillRect(W*.3+i*W*.1,88,W*.1,H)}
  // window frame
  g.strokeStyle='#5a3a22';g.lineWidth=10;g.strokeRect(W*.3,-6,W*.74,H*.62);g.lineWidth=4;g.beginPath();g.moveTo(W*.67,0);g.lineTo(W*.67,H*.6);g.stroke();
  // desk
  g.fillStyle=K.lin(g,0,H*.62,0,H,['#6b4423','#3d2412']);g.fillRect(0,H*.62,W,H*.38);g.fillStyle='rgba(255,255,255,.08)';g.fillRect(0,H*.62,W,3);
  // chairman
  const cx=W*.72,cy=H*.48,bob=Math.sin(t*1.6)*1.5;
  g.fillStyle='#1d2431';g.beginPath();g.moveTo(cx-48,H*.66);g.quadraticCurveTo(cx-44,cy+18,cx,cy+16);g.quadraticCurveTo(cx+44,cy+18,cx+48,H*.66);g.fill();
  g.fillStyle='#fff';g.beginPath();g.moveTo(cx-10,cy+16);g.lineTo(cx,cy+38);g.lineTo(cx+10,cy+16);g.fill();g.fillStyle='#c62828';g.beginPath();g.moveTo(cx-3.5,cy+19);g.lineTo(cx+3.5,cy+19);g.lineTo(cx+5,cy+40);g.lineTo(cx,cy+46);g.lineTo(cx-5,cy+40);g.fill();
  K.head(g,cx,cy-14+bob,30,{skin:'#e9b48c',hair:'#8a8f96',style:'short',look:-.2});
  // cigar-free desk props: contract, coins, phone
  g.save();g.translate(W*.42,H*.8);g.rotate(-.12);g.fillStyle='#f6f1e6';g.fillRect(-26,-16,52,34);g.fillStyle='rgba(0,0,0,.25)';for(let i=0;i<4;i++)g.fillRect(-20,-10+i*6,30+(i%2)*8,2);g.strokeStyle='#1c3f73';g.lineWidth=2;g.beginPath();g.moveTo(-6,12);g.quadraticCurveTo(4,4+Math.sin(t*4)*2,16,12);g.stroke();g.restore();
  for(let i=0;i<5;i++){g.fillStyle='#b8860b';g.beginPath();g.ellipse(W*.9,H*.86-i*4,12,4.5,0,0,K.TAU);g.fill();g.fillStyle=K.lin(g,W*.9-12,0,W*.9+12,0,['#ffe066','#f2c230']);g.beginPath();g.ellipse(W*.9,H*.86-i*4-1.5,12,4.5,0,0,K.TAU);g.fill()}
  // league ticker
  const rows=['1  YOUR CLUB    52','2  Calder City   49','3  Hexley Town   47'],tk=(t*.5)%1;
  g.save();g.fillStyle='rgba(8,14,24,.82)';K.rr(g,W*.33,8,128,46,8);g.fill();g.beginPath();g.rect(W*.33,8,128,46);g.clip();
  rows.forEach((r,i)=>{K.text(g,r,W*.33+8,24+i*14-tk*0,{font:`800 10px "Barlow Condensed",Inter,sans-serif`,fill:i===0?'#ffd166':'#c7d3e0'})});g.restore();
  if(Math.sin(t*1.2)>.6){K.text(g,'PROMOTED!',W*.33+64,72,{font:'800 15px "Barlow Condensed",Inter,sans-serif',align:'center',fill:'#ffd166',stroke:'#3b2a00',lw:4})}
  K.side(g,W,H,.6,'8,14,24')}};

COV.darts={draw(g,W,H,t,S){
  K.fill(g,W,H,K.lin(g,0,0,0,H,['#123b36','#0b2622']));for(let x=0;x<W;x+=40){g.fillStyle='rgba(0,0,0,.08)';g.fillRect(x,0,3,H)}
  K.circle(g,W*.66,10,140,K.rad(g,W*.66,10,10,150,['rgba(255,220,150,.28)','rgba(255,220,150,0)']));
  const cx=W*.66,cy=H*.5,R=Math.min(96,H*.42),sc=R/226,ORD=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
  g.save();g.translate(cx,cy);K.glow(g,'rgba(0,0,0,.6)',24);K.circle(g,0,0,R,'#0d0d0d');K.noGlow(g);
  const S2=(r0,r1,a0,a1,c)=>{g.beginPath();g.arc(0,0,r1*sc,a0,a1);g.arc(0,0,r0*sc,a1,a0,true);g.closePath();g.fillStyle=c;g.fill()};
  for(let i=0;i<20;i++){const a0=(i*18-9-90)*Math.PI/180,a1=a0+Math.PI/10,e=i%2===0;S2(15.9,99,a0,a1,e?'#1b1b1b':'#efe3c2');S2(99,107,a0,a1,e?'#d12a2a':'#1b8a46');S2(107,162,a0,a1,e?'#1b1b1b':'#efe3c2');S2(162,170,a0,a1,e?'#d12a2a':'#1b8a46')}
  K.circle(g,0,0,15.9*sc,'#1b8a46');K.circle(g,0,0,6.35*sc,'#d12a2a');
  g.fillStyle='#f4f1e6';g.font=`800 ${Math.round(26*sc)}px "Barlow Condensed",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';ORD.forEach((n,i)=>{const a=(i*18-90)*Math.PI/180;g.fillText(n,Math.cos(a)*198*sc,Math.sin(a)*198*sc)});
  // darts thrown into treble 20
  const cyc=4.5,p=t%cyc,spots=[[-4,-103],[3,-101],[0,-104]];
  spots.forEach(([x,y],i)=>{const f=K.seg(p,.4+i*.7,.62+i*.7);if(!f)return;const k=K.out(f),s2=1+(1-k)*3,px=x*sc,py=y*sc;g.save();g.translate(px,py);g.scale(s2,s2);g.globalAlpha=.3+.7*k;
    g.strokeStyle='#d8dde4';g.lineWidth=1.6;g.beginPath();g.moveTo(0,0);g.lineTo(7,12);g.stroke();g.fillStyle='#3a3f48';g.fillRect(6,11,3.5,8);g.fillStyle=['#ff5c5c','#ffd166','#4dabf7'][i];g.beginPath();g.moveTo(8,18);g.lineTo(1,28);g.lineTo(10,25);g.lineTo(17,29);g.closePath();g.fill();g.restore()});
  g.restore();
  // chalk scoreboard
  const bx=W-60,by=14;g.fillStyle='#1d2422';K.rr(g,bx-8,by,62,62,8);g.fill();g.strokeStyle='#6b3f1d';g.lineWidth=4;g.stroke();
  const n=Math.floor(K.seg(p,.4,2.6)*3),score=501-60*n;K.text(g,String(score),bx+23,by+42,{font:'400 26px "Caveat Brush",cursive',align:'center',fill:'#f4f1e6'});
  if(p>2.7&&p<4.2){const f=K.seg(p,2.7,3);g.save();g.translate(W*.66,H*.5);g.scale(.6+.4*K.back(f),.6+.4*K.back(f));K.text(g,'180!',0,12,{font:'800 44px "Barlow Condensed",Inter,sans-serif',align:'center',fill:'#f2c230',stroke:'#3a200c',lw:7});g.restore()}
  K.side(g,W,H,.6,'8,26,24')}};

COV.higherlower={draw(g,W,H,t,S){
  K.fill(g,W,H,'#0a0f1f');K.circle(g,0,0,160,K.rad(g,0,0,10,170,['rgba(32,201,151,.25)','rgba(32,201,151,0)']));K.circle(g,W,H,170,K.rad(g,W,H,10,180,['rgba(255,92,122,.25)','rgba(255,92,122,0)']));
  const cyc=5,p=t%cyc,kits=[['#6cabdd','#ffffff','JG','£100m'],['#c8102e','#ffffff','VV','£75m'],['#da291c','#ffffff','PP','£89m']],i=Math.floor(t/cyc)%3,A=kits[i],B=kits[(i+1)%3];
  const shirt=(x,y,s,c1,c2,ini)=>{g.save();g.translate(x,y);g.scale(s,s);K.glow(g,'rgba(0,0,0,.5)',12);g.fillStyle=c1;g.beginPath();g.moveTo(-26,-38);g.lineTo(-12,-44);g.quadraticCurveTo(0,-34,12,-44);g.lineTo(26,-38);g.lineTo(50,-18);g.lineTo(36,-2);g.lineTo(28,-10);g.lineTo(28,50);g.lineTo(-28,50);g.lineTo(-28,-10);g.lineTo(-36,-2);g.lineTo(-50,-18);g.closePath();g.fill();K.noGlow(g);
    g.strokeStyle=c2;g.lineWidth=4;g.beginPath();g.moveTo(-12,-44);g.quadraticCurveTo(0,-34,12,-44);g.stroke();K.text(g,ini,0,22,{font:'400 30px Anton,Impact,sans-serif',align:'center',fill:c2});g.restore()};
  const ax=W*.5,bx=W*.82,cy=H*.42;shirt(ax,cy,.9,A[0],A[1],A[2]);K.text(g,A[3],ax,cy+74,{font:'400 28px Anton,Impact,sans-serif',align:'center',fill:'#ffd166'});
  const rev=K.seg(p,2.2,2.8),slide=K.ease(K.seg(p,3.8,4.6));shirt(bx-slide*20,cy-Math.sin(t*2)*3,.9,B[0],B[1],B[2]);
  K.text(g,rev>0?B[3]:'?',bx,cy+74,{font:'400 28px Anton,Impact,sans-serif',align:'center',fill:'#ffd166'});
  const vy=cy,vx=(ax+bx)/2;K.circle(g,vx,vy,18,rev>=1?(B[3].replace(/\D/g,'')*1>A[3].replace(/\D/g,'')*1?'#20c997':'#ff5c7a'):'#0a0f1f',null);g.strokeStyle='rgba(255,255,255,.2)';g.lineWidth=3;g.beginPath();g.arc(vx,vy,18,0,K.TAU);g.stroke();
  K.text(g,rev>=1?'✓':'VS',vx,vy+6,{font:'400 15px Anton,Impact,sans-serif',align:'center'});
  const up=Math.sin(t*4)>0;g.fillStyle=up?'#20c997':'rgba(32,201,151,.35)';g.beginPath();g.moveTo(bx+46,cy-24);g.lineTo(bx+56,cy-10);g.lineTo(bx+36,cy-10);g.fill();g.fillStyle=!up?'#ff5c7a':'rgba(255,92,122,.35)';g.beginPath();g.moveTo(bx+46,cy+24);g.lineTo(bx+56,cy+10);g.lineTo(bx+36,cy+10);g.fill();
  K.side(g,W,H,.65,'10,15,31')}};

/* ---------------- Wonderkid: drag back, let go, bend it in ---------------- */
COV.wonderkid={poster:1.74,draw(g,W,H,t,S){
  const PI=Math.PI,D=PI/180,cyc=4.6,T=t%cyc,sn=Math.sin,cs=Math.cos;
  const rnd=(n)=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
  const cap=(x1,y1,x2,y2,r1,r2,col)=>{const a=Math.atan2(y2-y1,x2-x1);g.beginPath();g.arc(x1,y1,r1,a+PI/2,a-PI/2);g.arc(x2,y2,r2,a-PI/2,a+PI/2);g.closePath();g.fillStyle=col;g.fill()};
  const goalT=2.25,celeb=K.seg(T,goalT,goalT+.25);
  /* ---------- night sky, roof and floodlights ---------- */
  K.fill(g,W,H,K.lin(g,0,0,0,H*.4,['#05080f','#0d1626']));
  const hz=84;// where the pitch starts
  // stand: tiers of seats rising to a roof
  g.fillStyle=K.lin(g,0,10,0,hz,['#141a24','#1f2633']);g.fillRect(0,12,W,hz-12);
  g.fillStyle='#0a0d13';g.fillRect(0,0,W,14);g.fillStyle='#2a3242';g.fillRect(0,13,W,2);
  // crowd
  if(!S.wkc){S.wkc=[];for(let r=0;r<9;r++){const y=20+r*6.2,step=5.2+r*.15;for(let x=-4;x<W+6;x+=step){const i=S.wkc.length;S.wkc.push({x:x+rnd(i)*2.4,y:y+rnd(i+.5)*1.6,c:['#d7263d','#e8e8e8','#d7263d','#1b4fbf','#f5c400','#d7263d','#2b2b2b','#ff8a3d'][Math.floor(rnd(i+.2)*8)],sk:['#f1c7a0','#c58c5c','#8a5a3b','#e0ac80','#5e3b26'][Math.floor(rnd(i+.7)*5)],p:rnd(i+.9)*6.28,r})}}}
  for(const c of S.wkc){const lit=.55+.45*(c.r/8),jump=celeb?Math.max(0,sn(t*11+c.p))*2.6*celeb:Math.max(0,sn(t*2+c.p))*.4;
    g.globalAlpha=lit;g.fillStyle=c.c;g.fillRect(c.x-2.2,c.y-jump+1.5,4.4,5);K.circle(g,c.x,c.y-jump,1.9,c.sk);
    if(celeb&&c.r%2&&sn(c.p*9)>.3){g.strokeStyle=c.sk;g.lineWidth=1.1;g.beginPath();g.moveTo(c.x-1.8,c.y-jump+2);g.lineTo(c.x-3,c.y-jump-3.5);g.moveTo(c.x+1.8,c.y-jump+2);g.lineTo(c.x+3,c.y-jump-3.5);g.stroke()}}
  g.globalAlpha=1;
  // camera flashes
  const fr=Math.floor(t*9),nf=celeb?26:5;for(let i=0;i<nf;i++){const c=S.wkc[Math.floor(rnd(fr*31+i)*S.wkc.length)];K.circle(g,c.x,c.y,6,K.rad(g,c.x,c.y,0,6,['rgba(255,255,255,.95)','rgba(255,255,255,0)']))}
  // light haze over the stand and floodlight rigs
  g.fillStyle=K.lin(g,0,14,0,hz,['rgba(140,170,220,.10)','rgba(140,170,220,0)']);g.fillRect(0,14,W,hz-14);
  for(const fx of [W*.12,W*.88]){g.save();g.globalCompositeOperation='lighter';K.circle(g,fx,6,70,K.rad(g,fx,6,2,70,['rgba(255,248,225,.55)','rgba(200,220,255,.12)','rgba(200,220,255,0)']));g.restore();
    g.fillStyle='#1b2130';K.rr(g,fx-19,0,38,12,2);g.fill();for(let i=0;i<6;i++)for(let j=0;j<2;j++)K.circle(g,fx-15+i*6,3.5+j*5,2.1,'#fffbe8')}
  /* ---------- LED boards ---------- */
  g.fillStyle='#07090d';g.fillRect(0,hz-11,W,11);
  const ads=[['EVERYGAME','#9be84a'],['FIZZ','#4dd0ff'],['WONDERKID','#ffffff'],['VOLTA','#ff8a3d']];let ax=-((t*22)%260);
  g.save();g.beginPath();g.rect(0,hz-10,W,9);g.clip();g.font='italic 800 8.5px "Barlow Condensed",Impact,sans-serif';g.textBaseline='middle';
  while(ax<W){ads.forEach(([s,c])=>{g.fillStyle=c;g.fillText(s,ax,hz-5.2);ax+=65})}
  g.fillStyle='rgba(0,0,0,.25)';for(let y=hz-10;y<hz;y+=1.5)g.fillRect(0,y,W,.6);g.restore();
  /* ---------- pitch ---------- */
  g.fillStyle=K.lin(g,0,hz,0,H,['#2f7d32','#3f9a3b','#2b7a2c']);g.fillRect(0,hz,W,H-hz);
  const vx=W*.36,vy=hz-160;// vanishing point for the mown stripes
  for(let i=-12;i<14;i+=2){const x0=W*.36+i*26,x1=x0+26;g.fillStyle='rgba(255,255,255,.055)';g.beginPath();g.moveTo(vx+(x0-vx)*((hz-vy)/(H-vy)),hz);g.lineTo(vx+(x1-vx)*((hz-vy)/(H-vy)),hz);g.lineTo(x1,H);g.lineTo(x0,H);g.closePath();g.fill()}
  // floodlight pools and darker edges
  g.save();g.globalCompositeOperation='lighter';K.circle(g,W*.55,H*.75,W*.5,K.rad(g,W*.55,H*.8,10,W*.5,['rgba(190,255,160,.10)','rgba(190,255,160,0)']));g.restore();
  // goal geometry (front on, a little above the camera)
  const gw=Math.min(W*.44,168),gx0=W*.05,gx1=gx0+gw,gy=130,gh=gw*.33,dp=11,ins=gw*.06;
  const PX=(xf,yf,zf)=>[gx0+gw*xf+(xf<.5?ins:-ins)*0+(.5-xf)*ins*2*zf,gy-gh*yf-dp*zf-(yf?gh*.05*zf:0)];
  // pitch markings in perspective
  g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=1.3;const per=(x,y)=>{const f=(y-vy)/(gy-vy);return vx+(x-vx)*f};
  g.beginPath();g.moveTo(-10,gy);g.lineTo(W+10,gy);g.stroke();
  const six=gy+15,box=gy+58;const lx6=per(gx0-gw*.18,six),rx6=per(gx1+gw*.18,six);
  g.beginPath();g.moveTo(gx0-gw*.17,gy);g.lineTo(lx6,six);g.lineTo(rx6,six);g.lineTo(gx1+gw*.17,gy);g.stroke();
  g.lineWidth=1.7;g.beginPath();g.moveTo(gx0-gw*.55,gy);g.lineTo(per(gx0-gw*.58,box),box);g.lineTo(per(gx1+gw*.58,box),box);g.lineTo(gx1+gw*.55,gy);g.stroke();
  g.beginPath();g.ellipse(per(gx0+gw/2,gy+40),gy+40,2,1.2,0,0,6.3);g.fillStyle='#fff';g.fill();
  /* ---------- net (behind) ---------- */
  const bulge=T>goalT?Math.exp(-(T-goalT)*3.2)*Math.cos((T-goalT)*11)*1:0,hitX=.14,hitY=.78;
  const netP=(u,v)=>{// u across back panel, v up
    let [x,y]=[gx0+ins+u*(gw-2*ins),gy-dp-v*(gh*.92)];const d=Math.hypot(u-hitX,(v-hitY)*.7),w=Math.max(0,1-d/.32);y-=bulge*w*w*9;x-=bulge*w*w*5;return[x,y]};
  g.fillStyle='rgba(255,255,255,.05)';g.beginPath();[[0,0],[1,0],[1,1],[0,1]].forEach(([u,v],i)=>{const[p,q]=netP(u,v);i?g.lineTo(p,q):g.moveTo(p,q)});g.closePath();g.fill();
  g.strokeStyle='rgba(235,240,245,.42)';g.lineWidth=.6;
  for(let i=0;i<=20;i++){g.beginPath();for(let j=0;j<=8;j++){const[p,q]=netP(i/20,j/8);j?g.lineTo(p,q):g.moveTo(p,q)}g.stroke()}
  for(let j=0;j<=8;j++){g.beginPath();for(let i=0;i<=20;i++){const[p,q]=netP(i/20,j/8);i?g.lineTo(p,q):g.moveTo(p,q)}g.stroke()}
  // side nets and roof
  for(const sd of [0,1]){const fx=sd?gx1:gx0,[bx,by]=netP(sd,0),[tx,ty]=netP(sd,1);g.beginPath();for(let k2=0;k2<=6;k2++){const f=k2/6;g.moveTo(fx+(bx-fx)*f,gy+(by-gy)*f);g.lineTo(fx+(tx-fx)*f,gy-gh+(ty-gy+gh)*f)}for(let k2=0;k2<=5;k2++){const f=k2/5;g.moveTo(fx,gy-gh*f);g.lineTo(bx+(tx-bx)*f,by+(ty-by)*f)}g.stroke()}
  g.beginPath();for(let i=0;i<=20;i++){const[p,q]=netP(i/20,1);g.moveTo(gx0+gw*i/20,gy-gh);g.lineTo(p,q)}g.stroke();
  // goal frame shadow on grass
  g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.moveTo(gx0,gy);g.lineTo(gx1,gy);g.lineTo(gx1+14,gy+7);g.lineTo(gx0+14,gy+7);g.closePath();g.fill();
  /* ---------- keeper (front view) ---------- */
  const kh=gh*.8,kd=K.seg(T,1.8,2.2),kl=K.seg(T,2.2,2.55),kx=gx0+gw*.56,ky=gy-2;
  const kdx=-gw*.22*K.out(kd)-gw*.02*kl,kdy=-kh*.42*sn(PI*Math.min(1,kd))+kh*.03*kl,krot=-1.45*K.out(kd);
  g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(kx+kdx*.9,gy+1,kh*.28+kd*kh*.4,2.5,0,0,6.3);g.fill();
  g.save();g.translate(kx+kdx,ky+kdy);g.rotate(krot);const u=kh/10,crouch=kd?0:1,sway=kd?0:sn(t*3)*.6;
  const kit='#ff8a1f',kitD='#c2600e';
  // legs
  const hipY=-u*(4.3-crouch*.5);
  for(const sx of [-1,1]){const kx2=sx*u*(1.1+crouch*.3)+sway,fx=sx*u*(1.3+crouch*.5+kd*.4);cap(sx*u*.7,hipY,kx2,hipY*.5,u*.75,u*.6,'#1d1f2b');cap(kx2,hipY*.5,fx,-u*.3,u*.55,u*.45,kitD);K.rr(g,fx-u*.6,-u*.5,u*1.2,u*.6,u*.25);g.fillStyle='#111';g.fill()}
  // body
  g.fillStyle=K.lin(g,-u*1.8,0,u*1.8,0,[kit,'#ffb15c',kitD]);K.rr(g,-u*1.6,hipY-u*4.2,u*3.2,u*4.5,u*.9);g.fill();
  g.fillStyle='#1d1f2b';g.fillRect(-u*1.5,hipY-u*.2,u*3,u*1.1);
  g.fillStyle='rgba(0,0,0,.25)';g.fillRect(-u*1.6,hipY-u*2.6,u*3.2,u*.35);
  // arms: ready = out low, dive = stretched over the head
  for(const sx of [-1,1]){const sh=[sx*u*1.5,hipY-u*3.8],ang=kd?(-PI/2+sx*.18):(PI/2-sx*(1.05+sn(t*3+sx)*.08)),L2=u*3.6,hx=sh[0]+Math.cos(ang)*L2*(kd?1:.95),hy=sh[1]+Math.sin(ang)*L2*(kd?1:.6)+(kd?0:-u*.6);
    cap(sh[0],sh[1],hx,hy,u*.62,u*.5,kit);K.circle(g,hx,hy,u*.82,'#f4f4f4');K.circle(g,hx,hy,u*.82,null,'#9aa',u*.15)}
  // head
  const hy2=hipY-u*5.3;K.circle(g,0,hy2,u*1.15,'#c58c5c');g.fillStyle='#2b1a10';g.beginPath();g.arc(0,hy2-u*.1,u*1.2,PI*1.05,PI*1.95);g.fill();
  K.circle(g,-u*.4,hy2+u*.05,u*.14,'#1b1b1b');K.circle(g,u*.4,hy2+u*.05,u*.14,'#1b1b1b');
  g.restore();
  /* ---------- goal frame (front) ---------- */
  const post=(x0,y0,x1,y1)=>{g.lineCap='round';g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=5;g.beginPath();g.moveTo(x0+1,y0+1);g.lineTo(x1+1,y1+1);g.stroke();g.strokeStyle='#e9eef2';g.lineWidth=4;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.strokeStyle='#ffffff';g.lineWidth=1.4;g.beginPath();g.moveTo(x0-.8,y0-.8);g.lineTo(x1-.8,y1-.8);g.stroke()};
  post(gx0,gy,gx0,gy-gh);post(gx1,gy,gx1,gy-gh);post(gx0,gy-gh,gx1,gy-gh);
  /* ---------- the striker ---------- */
  const lerp=K.lerp,ease=K.ease;
  const P0={lean:10,kTh:0,kSh:-20,kFe:.2,pTh:0,pSh:-20,pFe:.2,nUA:0,nFA:70,fUA:0,fFA:70,lift:0};
  const run=ph=>{const b1=18+55*Math.max(0,cs(ph)),b2=18+55*Math.max(0,cs(ph+PI));return{lean:12,kTh:34*sn(ph),kSh:34*sn(ph)-b1,kFe:.3,pTh:34*sn(ph+PI),pSh:34*sn(ph+PI)-b2,pFe:.3,nUA:-38*sn(ph),nFA:75,fUA:38*sn(ph),fFA:75,lift:2.5*Math.abs(cs(ph))}};
  const B={lean:4,kTh:-38,kSh:-118,kFe:.4,pTh:24,pSh:10,pFe:0,nUA:-45,nFA:40,fUA:60,fFA:35,lift:0};
  const C={lean:-8,kTh:12,kSh:6,kFe:1,pTh:16,pSh:-10,pFe:.1,nUA:-60,nFA:30,fUA:90,fFA:25,lift:0};
  const F={lean:-20,kTh:82,kSh:66,kFe:.9,pTh:-4,pSh:-20,pFe:.7,nUA:-75,nFA:30,fUA:112,fFA:15,lift:1};
  const R={lean:-6,kTh:6,kSh:-4,kFe:.3,pTh:-6,pSh:-8,pFe:.3,nUA:168,nFA:-12,fUA:160,fFA:-10,lift:0};
  const mix=(a,b,f)=>{const o={};for(const k2 in a)o[k2]=lerp(a[k2],b[k2],f);return o};
  let pose,rx;const runEnd=1.0,ph0=t*0;
  if(T<runEnd){pose=run(T*11.5);rx=lerp(W*1.0,W*.77,T/runEnd)}
  else if(T<1.3){const f=ease(K.seg(T,runEnd,1.3));pose=mix(run(runEnd*11.5),B,f);rx=lerp(W*.77,W*.727,f)}
  else if(T<1.42){const f=K.seg(T,1.3,1.42);pose=mix(B,C,f*f);rx=lerp(W*.727,W*.712,f)}
  else if(T<1.8){const f=K.out(K.seg(T,1.42,1.8));pose=mix(C,F,f);rx=lerp(W*.712,W*.70,f)}
  else if(T<goalT+.1)pose=F,rx=W*.70;
  else{const f=ease(K.seg(T,goalT+.1,goalT+.45));pose=mix(F,R,f);rx=W*.70;const jt=T-(goalT+.45);if(jt>0&&jt<1.6){const j=Math.max(0,sn(jt*PI/.55));pose.lift=16*j;pose.kSh-=50*j;pose.pSh-=40*j;pose.kTh+=20*j}}
  const ps=Math.min(.9,H/262),gY=H-12,dirv=a=>[sn(a*D),cs(a*D)];
  const TH=37,SH=36,FT=14,TO=44,UA=25,FA=23;
  const leg=(th,sh,fe)=>{const[a,b]=dirv(th),k1=[a*TH,b*TH],[c,d]=dirv(sh),an=[k1[0]+c*SH,k1[1]+d*SH],fa=(sh-90+ (180-90)*0)*D;
    const fx=Math.cos(sh*D-fe*1.1),fy=-Math.sin(sh*D-fe*1.1);return{k:k1,a:an,toe:[an[0]+fx*FT,an[1]+fy*FT],heel:[an[0]-fx*3.5,an[1]-fy*3.5]}};
  const Lk=leg(pose.kTh,pose.kSh,pose.kFe),Lp=leg(pose.pTh,pose.pSh,pose.pFe);
  const low=Math.max(Lk.a[1]+4,Lk.toe[1]+3,Lp.a[1]+4,Lp.toe[1]+3);const hip=[0,-low-pose.lift];
  // contact point for the ball (world space), cached from the contact pose
  if(!S.wkb){const lc=leg(C.kTh,C.kSh,C.kFe),lp=leg(C.pTh,C.pSh,C.pFe),lw=Math.max(lc.a[1]+4,lc.toe[1]+3,lp.a[1]+4,lp.toe[1]+3);S.wkb=[(lc.toe[0]+lc.a[0])/2+5,lc.toe[1]-lw]}
  const toW=(x,y,rxx)=>[rxx-x*ps,gY+y*ps];
  /* ball */
  const br=8.5*ps,b0=toW(S.wkb[0],-br/ps,W*.712),tgt=[gx0+gw*.13,gy-gh*.76];
  let bx=b0[0],by=b0[1],bs=br,bspin=0,shadow=[b0[0],gY];
  const ft=K.seg(T,1.42,goalT);
  const bez=(f)=>{const c1=[lerp(b0[0],tgt[0],.35)+40,b0[1]-95],c2=[tgt[0]+70,tgt[1]-55];const m=1-f;return[m*m*m*b0[0]+3*m*m*f*c1[0]+3*m*f*f*c2[0]+f*f*f*tgt[0],m*m*m*b0[1]+3*m*m*f*c1[1]+3*m*f*f*c2[1]+f*f*f*tgt[1]]};
  const flightF=f=>1-Math.pow(1-f,1.15);
  if(T>=1.42&&T<goalT){const f=flightF(ft);[bx,by]=bez(f);bs=lerp(br,3.4,Math.pow(f,.7));bspin=T*30;shadow=[bx+8*f,lerp(gY,gy+2,Math.pow(f,.8))]}
  else if(T>=goalT){const f=K.seg(T,goalT,goalT+.5),[p,q]=netP(hitX,hitY);bx=lerp(tgt[0],p,Math.min(1,f*3))-bulge*3;by=lerp(tgt[1],gy-dp-2,K.bounce(f));bs=3.3;bspin=goalT*30+f*6;shadow=[bx,gy-dp+1]}
  // trail
  if(T>=1.46&&T<goalT+.05){g.save();g.lineCap='round';for(let i=14;i>=1;i--){const f0=flightF(Math.max(0,ft-i*.022)),f1=flightF(Math.max(0,ft-(i-1)*.022));const[a1,b1]=bez(f0),[a2,b2]=bez(f1);g.strokeStyle=`rgba(255,255,255,${.32*(1-i/14)})`;g.lineWidth=lerp(br,3.4,Math.pow(f1,.7))*1.5*(1-i/16);g.beginPath();g.moveTo(a1,b1);g.lineTo(a2,b2);g.stroke()}g.restore()}
  // player floodlight shadows (four soft ones, like a stadium at night)
  const hipW=toW(hip[0],hip[1],rx);
  g.fillStyle='rgba(0,0,0,.16)';for(const [sx,sy] of [[-30,10],[34,9],[-18,-6],[22,-7]]){g.beginPath();g.ellipse(rx+sx*.5*ps,gY+1,13*ps,3*ps,0,0,6.3);g.fill();g.save();g.translate(rx,gY);g.transform(1,0,sx/80,.22*(sy>0?1:-.6),0,0);g.beginPath();g.ellipse(0,-30*ps,8*ps,32*ps,0,0,6.3);g.restore();g.fill()}
  // ball shadow before the player so the player overlaps a resting ball
  g.fillStyle=`rgba(0,0,0,${.35*(bs/br)})`;g.beginPath();g.ellipse(shadow[0],shadow[1],bs*1.05,bs*.32,0,0,6.3);g.fill();
  const ball=()=>{if(T>=goalT)return;K.football(g,bx,by,bs,bspin);g.save();g.globalCompositeOperation='multiply';K.circle(g,bx,by,bs,K.rad(g,bx-bs*.35,by-bs*.4,bs*.2,bs*1.05,['rgba(255,255,255,1)','rgba(150,160,175,1)']));g.restore();K.circle(g,bx-bs*.35,by-bs*.4,bs*.25,'rgba(255,255,255,.7)')};
  if(T>=goalT){K.football(g,bx,by,bs,bspin)}
  /* draw the striker: local coords face +x, flipped so he faces the goal */
  g.save();g.translate(rx,gY);g.scale(-ps,ps);
  const red='#d42a2f',redD='#9e1b20',skin='#9b6644',skinD='#7a4c30',sock=red,boot='#15171d';
  const hx=hip[0],hy=hip[1],[la,lb]=[sn(pose.lean*D),-cs(pose.lean*D)],sh=[hx+la*TO,hy+lb*TO];
  const drawLeg=(L,far)=>{const k=[hx+L.k[0],hy+L.k[1]],a=[hx+L.a[0],hy+L.a[1]],toe=[hx+L.toe[0],hy+L.toe[1]],heel=[hx+L.heel[0],hy+L.heel[1]],sk=far?skinD:skin;
    cap(hx,hy,k[0],k[1],7.4,5.2,sk);cap(k[0],k[1],a[0],a[1],5.4,3.4,sk);
    // sock and shin pad bulge
    const s0=[k[0]+(a[0]-k[0])*.22,k[1]+(a[1]-k[1])*.22];cap(s0[0],s0[1],a[0],a[1],5.3,3.6,far?redD:sock);
    const s1=[k[0]+(a[0]-k[0])*.3,k[1]+(a[1]-k[1])*.3];cap(s0[0],s0[1],s1[0],s1[1],5.4,5.2,far?'#cfd3d8':'#fff');
    // boot
    cap(heel[0],heel[1],toe[0],toe[1],4.4,3.1,boot);g.strokeStyle=far?'#6e9a37':'#9be84a';g.lineWidth=1.4;g.beginPath();g.moveTo(heel[0]+(toe[0]-heel[0])*.2,heel[1]+(toe[1]-heel[1])*.2-.8);g.lineTo(heel[0]+(toe[0]-heel[0])*.75,heel[1]+(toe[1]-heel[1])*.75-.8);g.stroke();
    // shorts leg
    const m=[hx+L.k[0]*.5,hy+L.k[1]*.5];cap(hx,hy,m[0],m[1],8.6,7.4,far?'#d5d9de':'#f6f7f9')};
  const drawArm=(ua,fa,far)=>{const[a,b]=dirv(ua),el=[sh[0]+a*UA,sh[1]+b*UA],[c,d]=dirv(ua+fa),hd=[el[0]+c*FA,el[1]+d*FA],sk=far?skinD:skin;
    cap(sh[0],sh[1],el[0],el[1],4.6,3.8,sk);cap(el[0],el[1],hd[0],hd[1],3.8,3,sk);K.circle(g,hd[0],hd[1],3.6,sk);
    const sl=[sh[0]+a*UA*.5,sh[1]+b*UA*.5];cap(sh[0],sh[1],sl[0],sl[1],6.2,5.3,far?redD:red);cap(sl[0]-a*.6,sl[1]-b*.6,sl[0],sl[1],5.4,5.4,far?'#cfd3d8':'#fff')};
  drawArm(pose.fUA,pose.fFA,1);drawLeg(Lp,1);
  // torso
  const nx=-lb,ny=la;// normal pointing forward
  g.beginPath();g.moveTo(hx-nx*9.5,hy-ny*9.5);g.quadraticCurveTo(hx+la*TO*.55-nx*12,hy+lb*TO*.55-ny*12,sh[0]-nx*9,sh[1]-ny*9);g.quadraticCurveTo(sh[0]-la*3,sh[1]-lb*3,sh[0]+nx*9.5,sh[1]+ny*9.5);g.quadraticCurveTo(hx+la*TO*.5+nx*12.5,hy+lb*TO*.5+ny*12.5,hx+nx*10,hy+ny*10);g.closePath();
  g.fillStyle=K.lin(g,hx-nx*12,hy-ny*12,hx+nx*12,hy+ny*12,[redD,red,'#ef4a4f']);g.fill();
  g.strokeStyle='#fff';g.lineWidth=2.2;g.beginPath();g.moveTo(hx-nx*1,hy-ny*1);g.lineTo(sh[0]-nx*1,sh[1]-ny*1);g.stroke();// side stripe
  cap(hx-nx*10,hy-ny*10,hx+nx*10.5,hy+ny*10.5,5.5,5.5,'#f6f7f9');// shorts waist
  drawLeg(Lk,0);
  // neck and head
  const nk=[sh[0]+la*5,sh[1]+lb*5],hd=[sh[0]+la*15+1.5,sh[1]+lb*15];
  cap(sh[0],sh[1],nk[0],nk[1],4.5,4,skinD);g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(sh[0]+la*1.5,sh[1]+lb*1.5,5.2,-PI*.9+pose.lean*D,-PI*.1+pose.lean*D);g.stroke();
  g.save();g.translate(hd[0],hd[1]);g.rotate(pose.lean*D*.6);
  g.fillStyle=K.rad(g,2,-3,1,12,['#b27a55',skin,skinD]);g.beginPath();g.ellipse(0,0,9.6,10.6,0,0,6.3);g.fill();
  g.fillStyle=skin;g.beginPath();g.moveTo(8.5,-2);g.quadraticCurveTo(12.4,1.5,9,3.2);g.fill();// nose
  g.fillStyle='#1a1009';g.beginPath();g.moveTo(-10,1);g.bezierCurveTo(-12,-12,6,-15,10.2,-4.5);g.quadraticCurveTo(3,-6.5,-1,-4);g.quadraticCurveTo(-4,0,-7,4);g.closePath();g.fill();// hair
  K.circle(g,-1.5,1,2.6,skinD);K.circle(g,-1.5,1,1.3,'#5e3a24');// ear
  K.circle(g,5.6,-1,1.25,'#111');g.strokeStyle='#1a1009';g.lineWidth=1.2;g.beginPath();g.moveTo(3.8,-3.8);g.lineTo(7.4,-3.6);g.stroke();
  g.strokeStyle='#4a2414';g.lineWidth=1;g.beginPath();T>goalT?(g.arc(7.2,5.4,1.8,0,PI)):(g.moveTo(5.6,5.8),g.lineTo(8,5.4));g.stroke();
  g.restore();
  drawArm(pose.nUA,pose.nFA,0);
  // rim light from the floodlights
  g.restore();
  ball();
  /* ---------- goal flash, wordmark, vignette ---------- */
  if(T>goalT&&T<goalT+.35){g.fillStyle=`rgba(255,255,255,${.35*(1-K.seg(T,goalT,goalT+.35))})`;g.fillRect(0,0,W,H)}
  K.vignette(g,W,H,.5);
  g.fillStyle=K.lin(g,0,H*.62,0,H,['rgba(0,0,0,0)','rgba(0,0,0,.42)']);g.fillRect(0,H*.62,W,H*.38);
  g.save();g.font='700 32px/.9 "Barlow Condensed","Arial Narrow",sans-serif';g.textBaseline='alphabetic';g.fillStyle='rgba(0,0,0,.45)';g.fillText('WONDER',18,H-11);const ww=g.measureText('WONDER').width;g.fillText('KID',18+ww,H-11);
  g.fillStyle='#ffffff';g.fillText('WONDER',18,H-14);g.fillStyle='#9be84a';g.fillText('KID',18+ww,H-14);g.restore();
  // loop seam fade
  const fd=Math.max(K.seg(T,cyc-.18,cyc),1-K.seg(T,0,.18));if(fd>0){g.fillStyle=`rgba(5,8,15,${fd})`;g.fillRect(0,0,W,H)}
}};

/* ================= eight new games ================= */
const N8={
  cap(g,x1,y1,x2,y2,r1,r2,col){const a=Math.atan2(y2-y1,x2-x1);g.beginPath();g.arc(x1,y1,r1,a+Math.PI/2,a-Math.PI/2);g.arc(x2,y2,r2,a-Math.PI/2,a+Math.PI/2);g.closePath();g.fillStyle=col;g.fill()},
  foot(g,W,H,a){const gr=g.createLinearGradient(0,H*.58,0,H);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,`rgba(0,0,0,${a||.6})`);g.fillStyle=gr;g.fillRect(0,H*.58,W,H*.42)},
  h(n){const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
};

/* ---------- SPIN SHOT ---------- */
COV.spinshot={poster:.9,draw(g,W,H,t){
  const cyc=1.8,T=t%cyc,PI=Math.PI;
  const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#1b3266');bg.addColorStop(1,'#0c1630');g.fillStyle=bg;g.fillRect(0,0,W,H);
  for(let i=0;i<4;i++){const lx=W*(.15+i*.23);g.fillStyle='rgba(255,250,220,.07)';g.beginPath();g.moveTo(lx-8,0);g.lineTo(lx+8,0);g.lineTo(lx+60,H*.5);g.lineTo(lx-60,H*.5);g.fill();K.circle(g,lx,4,5,'#fffbe0')}
  g.fillStyle='#7a3328';g.fillRect(0,H*.5,W,H*.5);g.fillStyle='#14305e';g.fillRect(0,H*.47,W,H*.05);
  // table in perspective
  const tl=[W*.34,H*.53],tr=[W*.66,H*.53],br=[W*.9,H*.95],bl=[W*.1,H*.95];
  g.fillStyle='#0e2a55';g.beginPath();g.moveTo(bl[0],bl[1]);g.lineTo(br[0],br[1]);g.lineTo(br[0],br[1]+6);g.lineTo(bl[0],bl[1]+6);g.fill();
  const tg=g.createLinearGradient(0,tl[1],0,bl[1]);tg.addColorStop(0,'#1d4f9a');tg.addColorStop(1,'#2d6bcb');g.fillStyle=tg;g.beginPath();g.moveTo(...tl);g.lineTo(...tr);g.lineTo(...br);g.lineTo(...bl);g.fill();
  g.strokeStyle='#fff';g.lineWidth=2;g.stroke();g.lineWidth=1;g.beginPath();g.moveTo(W/2,tl[1]);g.lineTo(W/2,bl[1]);g.stroke();
  const ny=H*.66,nl=W*.26,nr=W*.74;g.fillStyle='rgba(15,15,25,.6)';g.fillRect(nl-6,ny-13,nr-nl+12,13);g.strokeStyle='rgba(255,255,255,.25)';for(let x=nl;x<nr;x+=4){g.beginPath();g.moveTo(x,ny-13);g.lineTo(x,ny);g.stroke()}g.strokeStyle='#fff';g.lineWidth=2.5;g.beginPath();g.moveTo(nl-6,ny-13);g.lineTo(nr+6,ny-13);g.stroke();
  // opponent behind the far end
  const ox=W*.5+Math.sin(t*2.2)*W*.08;g.fillStyle='#1b2333';g.fillRect(ox-9,H*.36,7,H*.15);g.fillRect(ox+2,H*.36,7,H*.15);g.fillStyle='#e8d23a';K.rr(g,ox-13,H*.22,26,H*.16,7);g.fill();K.circle(g,ox,H*.18,9,'#c98e64');g.fillStyle='#2a1a10';g.beginPath();g.arc(ox,H*.17,9.5,PI,2*PI);g.fill();
  K.circle(g,ox-18,H*.42,7,'#d1342f','#222',2);
  // the ball flies from near to far and back
  const k=T/cyc,toFar=k<.5,u=toFar?k*2:(1-k)*2;const sx=lerpN(W*.66,W*.4,u),sy=lerpN(H*.86,H*.5,u)-Math.sin(u*PI)*H*.22,sr=lerpN(6,3,u);
  for(let i=1;i<7;i++){const uu=Math.max(0,u-(toFar?i*.03:-i*.03));const x2=lerpN(W*.66,W*.4,uu),y2=lerpN(H*.86,H*.5,uu)-Math.sin(uu*PI)*H*.22;K.circle(g,x2,y2,sr*(1-i/9),`rgba(255,190,120,${.3-i*.04})`)}
  g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(sx,lerpN(H*.92,H*.56,u),sr,sr*.4,0,0,7);g.fill();
  K.circle(g,sx,sy,sr,K.rad(g,sx-2,sy-2,1,sr,['#fff','#ffb36b']));
  // your bat, big in the foreground
  const sw=toFar?Math.max(0,1-u*4):0;g.save();g.translate(W*.76,H*.86);g.rotate(-.5+sw*.8);g.fillStyle='#d9b37a';K.rr(g,-5,12,10,26,4);g.fill();g.fillStyle='#222';g.beginPath();g.ellipse(0,0,21,23,0,0,7);g.fill();g.fillStyle='#d1342f';g.beginPath();g.ellipse(0,-1,19.5,21.5,0,0,7);g.fill();g.fillStyle='rgba(255,255,255,.2)';g.beginPath();g.ellipse(-6,-8,7,4,-.5,0,7);g.fill();g.restore();
  N8.foot(g,W,H,.55);
  function lerpN(a,b,x){return a+(b-a)*x}}};

/* ---------- MUGSHOTS ---------- */
COV.mugshots={poster:1.6,draw(g,W,H,t){
  const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#5b3a85');bg.addColorStop(1,'#241634');g.fillStyle=bg;g.fillRect(0,0,W,H);
  const cols=6,cw=W/6.4,chh=cw*1.3,ox=(W-cols*cw)/2;
  const SK=['#f6d2b5','#e9b48f','#c98e64','#a76b45','#7c4a2c'],HC=['#1f1a17','#6b3e1f','#e8c46a','#d2641f','#a9a9a9'];
  for(let r=0;r<2;r++)for(let c=0;c<cols;c++){const i=r*cols+c,x=ox+c*cw+3,y=18+r*(chh+8),down=(i*7+Math.floor(t*1.2))%5===0&&i!==3,flip=down?1:0;
    g.save();g.translate(x+cw/2-3,y+chh/2);g.scale(1,flip?-.25:1);g.translate(-(cw/2-3),-chh/2);
    if(flip){g.fillStyle='#b8304e';K.rr(g,0,0,cw-6,chh,8);g.fill()}
    else{g.fillStyle='#f6e7c9';K.rr(g,0,0,cw-6,chh,8);g.fill();g.fillStyle=['#bfe3f2','#f8d6a3','#cfe8b9','#f3c4cf'][i%4];K.rr(g,3,3,cw-12,chh*.78,6);g.fill();
      const fx=(cw-6)/2,fy=chh*.42,s=cw/80,sk=SK[i%5],hc=HC[(i*3)%5];
      g.fillStyle=['#3b6fb6','#c23b5a','#3e9a4a','#e08b2c'][i%4];g.beginPath();g.ellipse(fx,chh*.8,22*s,12*s,0,Math.PI,0);g.fill();
      K.circle(g,fx,fy,17*s,sk);g.fillStyle=hc;g.beginPath();g.arc(fx,fy-2*s,17.5*s,Math.PI*1.05,Math.PI*1.95);g.fill();
      K.circle(g,fx-6*s,fy,2.2*s,'#222');K.circle(g,fx+6*s,fy,2.2*s,'#222');g.strokeStyle='#8a3a3a';g.lineWidth=1.5*s;g.beginPath();g.arc(fx,fy+6*s,5*s,.2,Math.PI-.2);g.stroke();
      if(i%3===0){g.strokeStyle='#222';g.lineWidth=1.6*s;g.strokeRect(fx-11*s,fy-4*s,9*s,7*s);g.strokeRect(fx+2*s,fy-4*s,9*s,7*s)}
      if(i%4===1){g.fillStyle='#d12f2f';g.beginPath();g.arc(fx,fy-6*s,17*s,Math.PI,0);g.fill();g.fillRect(fx-2*s,fy-8*s,22*s,4*s)}
      if(i===3){g.strokeStyle='#ffd23f';g.lineWidth=3;K.rr(g,-2,-2,cw-2,chh+4,10);g.stroke()}}
    g.restore()}
  // the big question mark
  const b=Math.sin(t*2)*4;g.save();g.translate(W*.8,H*.62+b);g.rotate(.12);g.font='400 74px "Lilita One"';g.textAlign='center';g.fillStyle='rgba(0,0,0,.35)';g.fillText('?',4,5);g.fillStyle='#ffd23f';g.fillText('?',0,0);g.restore();
  N8.foot(g,W,H,.65)}};

/* ---------- RAIL RUSH ---------- */
COV.railrush={poster:.8,draw(g,W,H,t){
  const hz=H*.36,cx=W*.5,PI=Math.PI;
  const sk=g.createLinearGradient(0,0,0,hz);sk.addColorStop(0,'#3d8fd6');sk.addColorStop(1,'#bfe6fb');g.fillStyle=sk;g.fillRect(0,0,W,hz+2);
  for(let i=0;i<9;i++){const bx=(i*61-t*8)%(W+80);const x=(bx+W+80)%(W+80)-40,bh=20+(i%4)*12;g.fillStyle='#86b7d8';g.fillRect(x,hz-bh,40,bh)}
  g.fillStyle='#8a7a68';g.fillRect(0,hz,W,H-hz);
  const P=(x,z)=>[cx+x*W*.45/z,hz+H*.62/z];// x in lanes, z depth
  // walls
  for(const s of[-1,1]){g.fillStyle=s<0?'#b8664a':'#c47552';const a=P(s*2.2,1),b=P(s*2.2,40);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(a[0],a[1]-H*.9);g.lineTo(b[0],b[1]-H*.03);g.lineTo(b[0],b[1]);g.fill()}
  for(const l of[-1,0,1]){const a=P(l*.7-.32,.9),b=P(l*.7+.32,.9),c=P(l*.7+.32,40),d=P(l*.7-.32,40);g.fillStyle='#6e5f52';g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineTo(...c);g.lineTo(...d);g.fill();
    for(let z=1+((t*6)%1);z<30;z+=.9){const p=P(l*.7-.31,z),q=P(l*.7+.31,z+.25);g.fillStyle='#5a3f2a';g.fillRect(p[0],q[1],q[0]-p[0],Math.max(1,p[1]-q[1]))}
    g.strokeStyle='#c9ced6';g.lineWidth=2;for(const r of[-.2,.2]){const p=P(l*.7+r,.9),q=P(l*.7+r,40);g.beginPath();g.moveTo(...p);g.lineTo(...q);g.stroke()}}
  // a train coming down the left lane
  const tz=3.2+((-t*2)%6+6)%6;{const a=P(-.7-.3,tz),b=P(-.7+.3,tz),hgt=H*.55/tz;g.fillStyle='#2f6fd1';g.fillRect(a[0],a[1]-hgt,b[0]-a[0],hgt);g.fillStyle='#22334a';g.fillRect(a[0]+(b[0]-a[0])*.12,a[1]-hgt*.85,(b[0]-a[0])*.76,hgt*.32);
    const on=Math.sin(t*12)>0;K.circle(g,a[0]+(b[0]-a[0])*.22,a[1]-hgt*.3,(b[0]-a[0])*.07,on?'#fffbd0':'#e8d590');K.circle(g,a[0]+(b[0]-a[0])*.78,a[1]-hgt*.3,(b[0]-a[0])*.07,on?'#fffbd0':'#e8d590')}
  // barrier and coins
  {const a=P(.7-.3,4.5),b=P(.7+.3,4.5),hh=H*.14/4.5;g.fillStyle='#eee';g.fillRect(a[0],a[1]-hh,b[0]-a[0],hh);g.fillStyle='#e23b3b';for(let i=0;i<4;i++)g.fillRect(a[0]+i*(b[0]-a[0])/4,a[1]-hh,(b[0]-a[0])/8,hh*.6)}
  for(let i=0;i<6;i++){const z=1.9+i*.9-((t*2)%.9);const p=P(0,z);const r=W*.025/z*3,sw=Math.abs(Math.cos(t*5+i));g.fillStyle='#ffcf2e';g.beginPath();g.ellipse(p[0],p[1]-H*.16/z,Math.max(1,r*sw),r,0,0,7);g.fill()}
  // runner mid-jump
  const j=Math.abs(Math.sin(t*2.4)),rx=cx,ry=H*.8-j*H*.12,sw2=Math.sin(t*12);g.save();g.translate(rx,ry);const s=H/230;g.scale(s,s);
  g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(0,30+j*28,16,4,0,0,7);g.fill();
  g.strokeStyle='#2b3a67';g.lineWidth=7;g.lineCap='round';for(const d of[-1,1]){g.beginPath();g.moveTo(d*4,-2);g.lineTo(d*6+sw2*d*5,14);g.lineTo(d*5,26-j*8);g.stroke()}
  g.fillStyle='#ff8a1f';K.rr(g,-12,-34,24,34,8);g.fill();g.fillStyle='#4cc0e6';K.rr(g,-9,-30,18,22,5);g.fill();
  for(const d of[-1,1]){g.strokeStyle='#ff8a1f';g.lineWidth=6;g.beginPath();g.moveTo(d*11,-30);g.lineTo(d*18,-44+j*4);g.stroke()}
  K.circle(g,0,-44,10,'#c98e64');g.fillStyle='#e23b3b';g.beginPath();g.arc(0,-47,10.5,PI,2*PI);g.fill();g.fillRect(-6,-48,12,3);g.restore();
  N8.foot(g,W,H,.55)}};

/* ---------- BLOB FEAST ---------- */
COV.blobfeast={poster:1.2,draw(g,W,H,t){
  g.fillStyle='#f2f5f8';g.fillRect(0,0,W,H);g.strokeStyle='rgba(0,0,0,.07)';g.lineWidth=1;g.beginPath();const o=(t*12)%26;for(let x=-o;x<W;x+=26){g.moveTo(x,0);g.lineTo(x,H)}for(let y=-o*.5;y<H;y+=26){g.moveTo(0,y);g.lineTo(W,y)}g.stroke();
  const C=['#ff5d5d','#ffa24d','#ffd23f','#7ad14c','#38c5e8','#4d8bff','#9a6bff','#ff6bd0'];
  for(let i=0;i<70;i++){const x=(N8.h(i)*W*1.2-t*12)%W,y=N8.h(i+9)*H;K.circle(g,(x+W)%W,y,3,C[i%8])}
  // virus
  g.save();g.translate(W*.86,H*.25);g.rotate(t*.3);g.fillStyle='rgba(79,216,79,.9)';g.beginPath();for(let i=0;i<=32;i++){const a=i/32*7,r=(i%2?.86:1)*30;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.fill();g.strokeStyle='#2ea02e';g.lineWidth=3;g.stroke();g.restore();
  const blob=(x,y,r,c,name)=>{g.fillStyle=K.shade(c,.75);g.beginPath();for(let i=0;i<=40;i++){const a=i/40*7,k=1+Math.sin(a*5+t*3)*.015;g.lineTo(x+Math.cos(a)*r*k,y+Math.sin(a)*r*k)}g.fill();
    K.circle(g,x,y,r*.93,K.rad(g,x-r*.3,y-r*.35,r*.1,r,[K.shade(c,1.25),c]));K.circle(g,x-r*.38,y-r*.42,r*.15,'rgba(255,255,255,.35)');
    if(name){g.font=`400 ${r*.36}px "Lilita One"`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=r*.06;g.strokeStyle='rgba(0,0,0,.45)';g.strokeText(name,x,y);g.fillStyle='#fff';g.fillText(name,x,y);g.textBaseline='alphabetic'}};
  // a big blob chases a small one; the small one gets swallowed in the loop
  const cyc=3.2,T=t%cyc,k=T/cyc;const bx=W*.28+k*W*.3,by=H*.5+Math.sin(t)*6,sx=W*.62+k*W*.08,sy=H*.46+Math.sin(t*1.3)*8;
  blob(W*.18,H*.2,22,'#ff6bd0');blob(W*.9,H*.7,18,'#ffa24d');
  if(k<.82)blob(sx,sy,24,'#4d8bff','Mochi');
  blob(bx,by,64+(k>.82?6:0),'#3ddc97','You');
  if(k>.82&&k<.95){g.fillStyle='rgba(255,255,255,.7)';g.font='400 18px "Lilita One"';g.textAlign='center';g.fillText('+24',bx+40,by-70-(k-.82)*120)}
  N8.foot(g,W,H,.5)}};

/* ---------- POP PATROL ---------- */
COV.poppatrol={poster:1.1,draw(g,W,H,t){
  g.fillStyle='#5fae45';g.fillRect(0,0,W,H);g.fillStyle='rgba(255,255,255,.05)';for(let i=0;i<60;i++)g.fillRect(N8.h(i)*W,N8.h(i+3)*H,2,7);
  const path=[[-20,H*.3],[W*.4,H*.3],[W*.4,H*.72],[W*.78,H*.72],[W*.78,-20]];g.lineCap='round';g.lineJoin='round';g.strokeStyle='#c4a271';g.lineWidth=40;g.beginPath();path.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke();g.strokeStyle='#e0c08a';g.lineWidth=32;g.stroke();
  for(const [x,y,r] of [[W*.12,H*.75,20],[W*.95,H*.88,22],[W*.58,H*.12,16],[W*.6,H*.47,14]]){K.circle(g,x+3,y+4,r,'rgba(0,0,0,.2)');K.circle(g,x,y,r,'#3d8a3a');K.circle(g,x-r*.3,y-r*.3,r*.55,'#4fa34a')}
  let L=0;const segs=[];for(let i=1;i<path.length;i++){const l=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);segs.push([path[i-1],path[i],l,L]);L+=l}
  const at=d=>{for(const[a,b,l,s] of segs)if(d<=s+l){const k=(d-s)/l;return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]}return path[path.length-1]};
  const BC=['#e8383b','#3b8de8','#4cbf3a','#f5d22a','#ff7fbf','#e8383b','#3b8de8'];
  const pops=[];for(let i=0;i<12;i++){const d=((t*70+i*58)%(L+200))-60;if(d<0)continue;const[x,y]=at(d);const popped=i%4===1&&d>L*.38&&d<L*.44;if(popped){pops.push([x,y,BC[i%7]]);continue}if(i%4===1&&d>=L*.44)continue;
    g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=1;g.beginPath();g.moveTo(x,y+12);g.quadraticCurveTo(x+3,y+17,x,y+22);g.stroke();g.fillStyle=BC[i%7];g.beginPath();g.ellipse(x,y,10,12,0,0,7);g.fill();g.fillStyle='rgba(255,255,255,.45)';g.beginPath();g.ellipse(x-3,y-4,2.2,3.6,-.4,0,7);g.fill()}
  for(const[x,y,c] of pops){g.strokeStyle=c;g.lineWidth=3;for(let i=0;i<6;i++){const a=i/6*7;g.beginPath();g.moveTo(x+Math.cos(a)*8,y+Math.sin(a)*8);g.lineTo(x+Math.cos(a)*15,y+Math.sin(a)*15);g.stroke()}}
  // defenders
  const duck=(x,y,a)=>{g.save();g.translate(x,y);g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(2,14,16,6,0,0,7);g.fill();g.rotate(a);K.circle(g,0,0,15,'#f2c230','#a8860b',2.5);g.fillStyle='#ff8a1f';g.beginPath();g.ellipse(15,0,8,5,0,0,7);g.fill();g.fillStyle='#8a5a2b';g.fillRect(16,-2,14,4);for(const s of[-1,1]){K.circle(g,4,s*6,4,'#fff');K.circle(g,5,s*6,2,'#111')}g.restore()};
  duck(W*.28,H*.52,-.7+Math.sin(t*3)*.2);
  g.save();g.translate(W*.6,H*.52);g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(2,14,16,6,0,0,7);g.fill();for(let i=0;i<8;i++){const a=i/8*7+t*3;g.fillStyle='#ddd';g.beginPath();g.moveTo(Math.cos(a)*14,Math.sin(a)*14);g.lineTo(Math.cos(a+.15)*22,Math.sin(a+.15)*22);g.lineTo(Math.cos(a-.15)*14,Math.sin(a-.15)*14);g.fill()}K.circle(g,0,0,14,'#a35ee8','#6a3aa0',2.5);g.restore();
  // flying darts
  for(let i=0;i<3;i++){const k=((t*2+i/3)%1);const x=W*.28+Math.cos(-.7)*k*80,y=H*.52+Math.sin(-.7)*k*80;g.save();g.translate(x,y);g.rotate(-.7);g.fillStyle='#5a3a1a';g.fillRect(-6,-1,12,2);g.fillStyle='#ccc';g.beginPath();g.moveTo(6,-3);g.lineTo(10,0);g.lineTo(6,3);g.fill();g.restore()}
  N8.foot(g,W,H,.55)}};

/* ---------- SKY WADDLE ---------- */
COV.skywaddle={poster:1.4,draw(g,W,H,t){
  const sk=g.createLinearGradient(0,0,0,H);sk.addColorStop(0,'#4ea8e8');sk.addColorStop(1,'#d8f1ff');g.fillStyle=sk;g.fillRect(0,0,W,H);
  for(let i=0;i<5;i++){const x=((i*110-t*18)%(W+120)+W+120)%(W+120)-60,y=20+(i*37)%70;for(const [dx,dy,r] of [[0,0,14],[16,-6,17],[34,0,13]])K.circle(g,x+dx,y+dy,r,'rgba(255,255,255,.85)')}
  g.fillStyle='#b9d8ea';g.beginPath();g.moveTo(0,H*.78);for(let x=0;x<=W;x+=10)g.lineTo(x,H*.7-Math.sin(x*.02)*10-Math.sin(x*.05)*4);g.lineTo(W,H);g.lineTo(0,H);g.fill();
  const sea=g.createLinearGradient(0,H*.78,0,H);sea.addColorStop(0,'#2f8fd0');sea.addColorStop(1,'#0e4a7c');g.fillStyle=sea;g.fillRect(0,H*.78,W,H*.22);
  // ramp at left
  g.fillStyle='#f4fbff';g.beginPath();g.moveTo(0,H*.25);g.quadraticCurveTo(W*.12,H*.7,W*.26,H*.66);g.lineTo(W*.3,H*.8);g.lineTo(0,H*.8);g.fill();g.strokeStyle='#8a5a2b';g.lineWidth=3;g.beginPath();g.moveTo(0,H*.25);g.quadraticCurveTo(W*.12,H*.7,W*.26,H*.66);g.stroke();
  // flags
  for(let i=1;i<6;i++){const x=W*.3+i*W*.13;g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(x,H*.78);g.lineTo(x,H*.7);g.stroke();g.fillStyle=i%2?'#ff7a1a':'#d1342f';g.beginPath();g.moveTo(x,H*.7);g.lineTo(x+10,H*.72);g.lineTo(x,H*.74);g.fill()}
  // the flight: arc across the sky with a smoke trail
  const k=((t*.25)%1),px=W*.26+k*W*.62,py=H*.62-Math.sin(k*Math.PI)*H*.45,ang=-Math.cos(k*Math.PI)*.7;
  for(let i=1;i<14;i++){const kk=k-i*.012;if(kk<0)break;const x=W*.26+kk*W*.62,y=H*.62-Math.sin(kk*Math.PI)*H*.45;K.circle(g,x-6,y+3,3+i*.5,`rgba(220,225,235,${.6-i*.04})`)}
  g.save();g.translate(px,py);g.rotate(ang);const s=2.2;g.scale(s,s);
  g.fillStyle='#ccd3dc';K.rr(g,-12,-12,16,7,3.5);g.fill();g.fillStyle='#d1342f';g.beginPath();g.moveTo(4,-12);g.lineTo(9,-8.5);g.lineTo(4,-5);g.fill();g.fillStyle='#ffb11a';g.beginPath();g.moveTo(-12,-11);g.lineTo(-20-Math.sin(t*40)*3,-8.5);g.lineTo(-12,-6);g.fill();
  g.fillStyle='#1d2433';g.beginPath();g.ellipse(0,0,11,6.5,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(1,1.8,8.5,4.2,0,0,7);g.fill();
  K.circle(g,9.5,-1.5,4.6,'#1d2433');K.circle(g,11,-2.4,1.3,'#fff');K.circle(g,11.4,-2.4,.6,'#000');g.fillStyle='#ffb11a';g.beginPath();g.moveTo(13.5,-1.6);g.lineTo(17,-.6);g.lineTo(13.5,.4);g.fill();
  g.fillStyle='#d1342f';g.fillRect(5,1,4,2);g.beginPath();g.moveTo(5,2);g.lineTo(-3,5+Math.sin(t*20));g.lineTo(5,3.5);g.fill();
  g.fillStyle='#ffd23f';g.globalAlpha=.9;g.beginPath();g.moveTo(-8,-5);g.lineTo(2,-16);g.lineTo(10,-5);g.closePath();g.fill();g.globalAlpha=1;g.restore();
  N8.foot(g,W,H,.5)}};

/* ---------- STOWAWAY ---------- */
COV.stowaway={poster:1.5,draw(g,W,H,t){
  g.fillStyle='#04060d';g.fillRect(0,0,W,H);g.fillStyle='rgba(255,255,255,.6)';for(let i=0;i<50;i++)g.fillRect(N8.h(i)*W,N8.h(i+2)*H,1.5,1.5);
  // a room seen from above
  g.fillStyle='#3a4a6b';g.fillRect(W*.08,H*.1,W*.84,H*.8);g.strokeStyle='#8a94b8';g.lineWidth=6;g.strokeRect(W*.08,H*.1,W*.84,H*.8);
  g.strokeStyle='rgba(255,255,255,.05)';g.lineWidth=1;g.beginPath();for(let x=W*.08;x<W*.92;x+=22){g.moveTo(x,H*.1);g.lineTo(x,H*.9)}for(let y=H*.1;y<H*.9;y+=22){g.moveTo(W*.08,y);g.lineTo(W*.92,y)}g.stroke();
  K.circle(g,W*.5,H*.42,30,'#5d6d90','#2a3352',3);K.circle(g,W*.5,H*.42,13,'#b3203a','#fff',2);
  const crew=(x,y,c,face,walk,dead)=>{g.save();g.translate(x,y);if(dead)g.rotate(Math.PI/2);g.scale(face*1.1,1.1);const bob=Math.abs(Math.sin(walk))*2,leg=Math.sin(walk)*4;
    g.fillStyle='rgba(0,0,0,.25)';if(!dead){g.beginPath();g.ellipse(0,18,14,4,0,0,7);g.fill()}
    g.fillStyle=K.shade(c,.7);K.rr(g,-10+leg,6-bob,8,12,4);g.fill();K.rr(g,2-leg,6-bob,8,12,4);g.fill();g.fillStyle=K.shade(c,.75);K.rr(g,-19,-13-bob,8,18,4);g.fill();
    K.circle(g,0,-4-bob,16,K.rad(g,-4,-12-bob,2,20,[K.shade(c,1.25),c]));g.fillStyle='#bfe8ff';g.beginPath();g.ellipse(6,-9-bob,8,6.5,0,0,7);g.fill();
    if(dead){g.strokeStyle='#223';g.lineWidth=2;g.beginPath();g.moveTo(3,-12);g.lineTo(8,-7);g.moveTo(8,-12);g.lineTo(3,-7);g.stroke()}
    g.strokeStyle=K.shade(c,.7);g.lineWidth=2;g.beginPath();g.moveTo(-4,-19-bob);g.lineTo(-7,-27-bob);g.stroke();K.circle(g,-7,-28-bob,3,'#fff');g.restore()};
  crew(W*.24,H*.7,'#f46fb8',1,0,true);
  crew(W*.2+Math.sin(t*.8)*W*.06,H*.38,'#3b6fe5',1,t*8,false);crew(W*.78,H*.62,'#62d84e',-1,t*9,false);crew(W*.68+Math.sin(t)*W*.05,H*.28,'#f3d23a',-1,t*7,false);
  // the suspect lurks, eyes glinting
  const sx=W*.36+Math.sin(t*.6)*6;crew(sx,H*.66,'#e5383b',-1,t*4,false);
  // flashlight vision
  const vg=g.createRadialGradient(W*.55,H*.5,H*.22,W*.55,H*.5,H*.75);vg.addColorStop(0,'rgba(2,3,8,0)');vg.addColorStop(1,'rgba(2,3,8,.85)');g.fillStyle=vg;g.fillRect(0,0,W,H);
  const blink=(Math.sin(t*3)>.6);if(blink){g.fillStyle='rgba(255,60,80,.18)';g.fillRect(0,0,W,H)}
  g.font='400 15px "Lilita One"';g.textAlign='right';g.fillStyle='#ff4f6d';g.fillText('EMERGENCY',W*.9,H*.18);
  N8.foot(g,W,H,.65)}};

/* ---------- BANNER WAR ---------- */
COV.bannerwar={poster:2,draw(g,W,H,t){const shadeC=(h,k)=>{const n=parseInt(h.slice(1),16),f=v=>Math.round(Math.max(0,Math.min(255,k<1?v*k:v+(255-v)*(k-1))));return'rgb('+f(n>>16)+','+f(n>>8&255)+','+f(n&255)+')'};
  const sk=g.createLinearGradient(0,0,0,H*.4);sk.addColorStop(0,'#3a2a46');sk.addColorStop(.6,'#c8664a');sk.addColorStop(1,'#f2b56a');g.fillStyle=sk;g.fillRect(0,0,W,H);
  K.circle(g,W*.5,H*.32,26,'rgba(255,230,170,.85)');
  g.fillStyle='#4a3a4a';g.beginPath();g.moveTo(0,H*.4);for(let x=0;x<=W;x+=8)g.lineTo(x,H*.3-Math.abs(Math.sin(x*.013))*H*.12);g.lineTo(W,H*.4);g.fill();
  g.fillStyle='#2a3a2a';for(let x=0;x<W;x+=11){const h=H*(.06+.05*Math.abs(Math.sin(x*1.3)));g.beginPath();g.moveTo(x,H*.4-h);g.lineTo(x+7,H*.41);g.lineTo(x-7,H*.41);g.fill()}
  const lt=H*.4,NLc=6,lh=(H-lt)/NLc,LY=l=>lt+lh*(l+.62);
  let fg=g.createLinearGradient(0,lt,0,H);fg.addColorStop(0,'#8a8a5a');fg.addColorStop(.15,'#5f8a3e');fg.addColorStop(1,'#4a7230');g.fillStyle=fg;g.fillRect(0,lt,W,H-lt);
  for(let l=0;l<NLc;l++){const yc=LY(l),hh=lh*.26;const rg=g.createLinearGradient(0,yc-hh,0,yc+hh);rg.addColorStop(0,'#e2c48e');rg.addColorStop(.5,'#c9a46e');rg.addColorStop(1,'#a8844f');g.fillStyle=rg;g.beginPath();for(let x=0;x<=W;x+=6)g.lineTo(x,yc-hh+Math.sin(x*.05+l*2)*1.2);for(let x=W;x>=0;x-=6)g.lineTo(x,yc+hh+Math.sin(x*.07+l)*1.2);g.fill();
    g.fillStyle='rgba(0,0,0,.14)';g.fillRect(0,yc-hh,W,1.4);g.strokeStyle='#7cb655';g.lineWidth=1;for(let x=(l*7)%9;x<W;x+=9){g.beginPath();g.moveTo(x,yc-hh+1);g.lineTo(x+1.5,yc-hh-3);g.stroke()}
    for(let i=0;i<5;i++){const x=(i*83+l*47)%W,y=yc+hh+lh*.2;K.circle(g,x,y,3.2,'#3f6a2a');K.circle(g,x-1,y-1.2,2,'#5f9a40');K.circle(g,x+2,y-1,.8,['#ffd84a','#ec6a8e','#fff'][i%3])}}
  // strongholds
  const keep=(x,dir,col,stone)=>{g.save();g.translate(x,0);g.scale(dir,1);g.fillStyle=stone;g.fillRect(-60,lt-14,60,H);for(let i=0;i<5;i++)g.fillRect(-60+i*12,lt-22,7,9);g.fillRect(-48,lt-54,26,54);for(let i=0;i<3;i++)g.fillRect(-48+i*9,lt-60,5,7);
    g.fillStyle='rgba(0,0,0,.18)';for(let y=lt;y<H;y+=8)for(let xx=-60+(y/8|0)%2*5;xx<0;xx+=10)g.fillRect(xx,y,9,1);
    const gr2=g.createLinearGradient(-60,0,0,0);gr2.addColorStop(0,'rgba(0,0,0,.35)');gr2.addColorStop(1,'rgba(255,255,255,.12)');g.fillStyle=gr2;g.fillRect(-60,lt-14,60,H);
    for(let l=0;l<NLc;l++){const y=LY(l)+lh*.22;g.fillStyle=stone;g.fillRect(-16,y-lh*.75,18,lh*.75);g.fillStyle='#e0dace';g.beginPath();g.moveTo(-13,y);g.lineTo(-13,y-lh*.42);g.arc(-6,y-lh*.42,7,Math.PI,0);g.lineTo(1,y);g.fill();g.fillStyle='#160e08';g.beginPath();g.moveTo(-11.5,y);g.lineTo(-11.5,y-lh*.42);g.arc(-6,y-lh*.42,5.5,Math.PI,0);g.lineTo(-.5,y);g.fill();
      if(l%2){const ty=lt+lh*l+lh*.05,r=7;g.fillStyle=stone;g.fillRect(-25-r,ty-r*2.4,r*2,r*2.4);const cg=g.createLinearGradient(-25-r*1.2,0,-25+r*1.2,0);cg.addColorStop(0,shadeC(col,1.3));cg.addColorStop(1,shadeC(col,.6));g.fillStyle=cg;g.beginPath();g.moveTo(-25-r*1.25,ty-r*2.4);g.lineTo(-25,ty-r*5);g.lineTo(-25+r*1.25,ty-r*2.4);g.fill()}}
    g.strokeStyle='#3a2a1a';g.lineWidth=2;g.beginPath();g.moveTo(-35,lt-60);g.lineTo(-35,lt-86);g.stroke();const wv=Math.sin(t*4)*2;g.fillStyle=col;g.beginPath();g.moveTo(-35,lt-86);g.quadraticCurveTo(-24,lt-83+wv,-14,lt-80);g.lineTo(-35,lt-72);g.fill();g.restore()};
  keep(W*.1,1,'#2f6fd1','#9a958a');keep(W*.9,-1,'#7d5bc4','#3b3742');
  // soldiers: blue knights and footmen against skeletons and a death knight
  const foot=(x,y,ph,s)=>{g.save();g.translate(x,y);g.scale(s,s);const w=Math.sin(ph);g.strokeStyle='#4a4a52';g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(0,-13);g.lineTo(-Math.sin(w*.6)*6,0);g.moveTo(0,-13);g.lineTo(Math.sin(w*.6)*6,0);g.stroke();
    g.fillStyle='#2f6fd1';K.rr(g,-5,-25,10,13,3);g.fill();g.fillStyle='#e9edf3';g.fillRect(-1,-24,2,11);K.circle(g,0,-28.5,4,'#e8c09a');g.fillStyle='#9aa3ad';g.beginPath();g.arc(0,-29.5,4.6,Math.PI,0);g.fill();
    g.save();g.translate(4,-21);g.rotate(-1.1+Math.max(0,Math.sin(ph*1.3))*2);g.fillStyle='#d8dde4';g.fillRect(5,-1,13,2);g.restore();g.fillStyle='#2f6fd1';g.beginPath();g.moveTo(-1,-25);g.lineTo(7,-25);g.lineTo(7,-17);g.lineTo(3,-11);g.lineTo(-1,-17);g.fill();g.restore()};
  const skel=(x,y,ph,s)=>{g.save();g.translate(x,y);g.scale(-s,s);const w=Math.sin(ph);g.strokeStyle='#e8e2d0';g.lineWidth=2.4;g.lineCap='round';g.beginPath();g.moveTo(0,-12);g.lineTo(-Math.sin(w*.6)*6,0);g.moveTo(0,-12);g.lineTo(Math.sin(w*.6)*6,0);g.moveTo(0,-12);g.lineTo(0,-25);g.stroke();
    g.lineWidth=1.4;for(let i=0;i<3;i++){g.beginPath();g.moveTo(-4,-22+i*3);g.lineTo(4,-22+i*3);g.stroke()}K.circle(g,0,-28,3.8,'#f2ecd8');K.circle(g,1.4,-28.5,1,'#222');K.circle(g,-5,-19,4,'#7a5a3a','#4a3420',1);
    g.save();g.translate(3,-22);g.rotate(-1+Math.max(0,Math.sin(ph*1.2))*2);g.fillStyle='#a08a6a';g.fillRect(6,-1,11,2);g.restore();g.restore()};
  g.save();g.shadowColor='rgba(20,10,4,.95)';g.shadowBlur=1.5;
  for(let l=0;l<NLc;l++){const front=W*(.5+Math.sin(t*.5+l*2.3)*.12),y=LY(l),sc=.68+l*.04;
    for(let i=0;i<2+(l%2);i++)foot(front-10-i*W*.05+Math.sin(t*3+i)*2,y,t*7+i+l,sc);
    for(let i=0;i<2+((l+1)%2);i++)skel(front+10+i*W*.05-Math.sin(t*3+i)*2,y,t*7+i*1.4+l,sc);
    for(let i=0;i<4;i++){const a=t*5+i+l*3;g.strokeStyle='rgba(255,240,200,.8)';g.lineWidth=1.4;g.beginPath();g.moveTo(front+Math.cos(a)*4,y-18+Math.sin(a)*4);g.lineTo(front+Math.cos(a)*8,y-18+Math.sin(a)*8);g.stroke()}}g.restore();
  // a volley arcing over
  for(let i=0;i<7;i++){const k=((t*.6+i/7)%1),x=W*.15+k*W*.5,y=lt+lh*.3-Math.sin(k*Math.PI)*H*.3+k*lh;g.save();g.translate(x,y);g.rotate(-Math.cos(k*Math.PI)*.7);g.strokeStyle='#2a1a10';g.lineWidth=1.5;g.beginPath();g.moveTo(-6,0);g.lineTo(6,0);g.stroke();g.restore()}
  N8.foot(g,W,H,.55)}};

})();
