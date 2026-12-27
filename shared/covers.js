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
/* covers painted with a game's own renderer and saved as <key>/cover.webp */
function imgCov(key,bg){return{poster:2,draw(g,W,H,t){const im=HIMG['c_'+key]||(HIMG['c_'+key]=(()=>{const i=new Image();i.onload=()=>{K._dirty++};i.src=key+'/cover.webp';return i})());
  if(!im.complete||!im.naturalWidth){g.fillStyle=bg||'#111';g.fillRect(0,0,W,H);return}const z=1.02+.02*Math.sin(t*.25),iw=im.naturalWidth,ih=im.naturalHeight,s=Math.max(W/iw,H/ih)*z;g.drawImage(im,(W-iw*s)/2,(H-ih*s)/2,iw*s,ih*s)}}}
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

/* Cambio: the game's own table (wooden rail, indigo felt, lamp pool), lattice card back and seat faces.
   Loop: the deal slides cards to each seat, you peek at two, take the discard, then Gaz calls Cambio. */
const CAMBIO_BACK=`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 50 70'><defs><pattern id='p' width='6' height='6' patternUnits='userSpaceOnUse' patternTransform='rotate(45)'><rect width='6' height='6' fill='#d9482f'/><path d='M0 0h6M0 0v6' stroke='#ff8a66' stroke-width='.9'/><circle cx='3' cy='3' r='.7' fill='#ffd8c4'/></pattern><radialGradient id='g' cx='.35' cy='.25' r='.9'><stop offset='0' stop-color='#fff' stop-opacity='.22'/><stop offset='1' stop-color='#000' stop-opacity='.12'/></radialGradient></defs><rect width='50' height='70' rx='5' fill='#fbf6ec'/><rect x='3' y='3' width='44' height='64' rx='3' fill='url(#p)'/><rect x='5' y='5' width='40' height='60' rx='2' fill='none' stroke='#fbf6ec' stroke-width='.8'/><g transform='translate(25 35)'><path d='M0-15L11 0 0 15-11 0z' fill='#241f4a' stroke='#fbf6ec' stroke-width='1.3'/><path d='M-5-3.2a6 6 0 0 1 10-1.6l1.4-1.6.4 5.2-5.1-.6 1.5-1.4a3.8 3.8 0 0 0-6.2 1zM5 3.2a6 6 0 0 1-10 1.6l-1.4 1.6-.4-5.2 5.1.6-1.5 1.4a3.8 3.8 0 0 0 6.2-1z' fill='#5be3b0'/></g><rect x='3' y='3' width='44' height='64' rx='3' fill='url(#g)'/></svg>`;
function cambioFace(col,L,mouth,blink){const sk=L.skin,hr=L.hair,st=L.style;
  const back={long:`<path d="M9 20q0-13 11-13t11 13v12h-22z" fill="${hr}"/>`,bob:`<path d="M9.5 21q0-12 10.5-12t10.5 12v6h-21z" fill="${hr}"/>`}[st]||'';
  const top={long:`<path d="M11 18q2-9 9-9t9 9q-5-5-9-4.5T11 18z" fill="${hr}"/>`,short:`<path d="M11.5 17q0-8.5 8.5-8.5t8.5 8q-3-3.5-8.5-3.3-5 .2-8.5 3.8z" fill="${hr}"/>`,bob:`<path d="M11 18q1-9 9-9t9 9q-6-1-10-5-3 4-8 5z" fill="${hr}"/>`}[st]||'';
  const m=mouth==='grin'?`<path d="M16.8 24q3.2 4 6.4 0z" fill="#5a2418"/>`:mouth==='smug'?`<path d="M18 24.4q2.6 1.4 5.2-.8" stroke="#5a2418" stroke-width="1.1" fill="none" stroke-linecap="round"/>`:`<path d="M17.6 24.6q2.4 1.6 4.8 0" stroke="#5a2418" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
  const ey=blink?`<path d="M15.2 19.8h2.4M22.4 19.8h2.4" stroke="#1d1b2b" stroke-width="1" stroke-linecap="round"/>`:`<ellipse cx="16.4" cy="19.6" rx="1.15" ry="1.35" fill="#1d1b2b"/><ellipse cx="23.6" cy="19.6" rx="1.15" ry="1.35" fill="#1d1b2b"/>`;
  const specs=L.specs?`<g fill="none" stroke="#1d1b2b" stroke-width="1"><circle cx="16.3" cy="19.4" r="2.8"/><circle cx="23.7" cy="19.4" r="2.8"/><path d="M19.1 19.2h1.8"/></g>`:'';
  const stub=L.stub?`<path d="M13.5 23q1.5 6 6.5 6t6.5-6q-1 3.5-6.5 3.8-5.5-.3-6.5-3.8z" fill="${hr}" opacity=".35"/>`:'';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><defs><clipPath id="c"><circle cx="20" cy="20" r="20"/></clipPath></defs><g clip-path="url(#c)"><rect width="40" height="40" fill="#1b1a36"/><circle cx="20" cy="20" r="20" fill="${col}" opacity=".28"/>${back}<path d="M5 40q1-9 15-9t15 9z" fill="${col}"/><path d="M16.5 28h7v4.5q-3.5 2-7 0z" fill="${sk}"/><ellipse cx="20" cy="19.5" rx="8.6" ry="9.8" fill="${sk}"/>${top}${ey}<path d="M14.6 16.4q1.8-1 3.6 0M21.8 16.4q1.8-1 3.6 0" stroke="${hr}" stroke-width="1" fill="none" stroke-linecap="round"/><circle cx="14" cy="23.4" r="1.6" fill="#ff7b7b" opacity=".25"/><circle cx="26" cy="23.4" r="1.6" fill="#ff7b7b" opacity=".25"/>${stub}${m}${specs}</g></svg>`}
/* a Cambio card: cream face with rank, suit, centre pip and the points badge, or the lattice back */
function cambioCard(g,x,y,w,rot,sx,c){const h=w*1.4;g.save();g.translate(x,y);g.rotate(rot||0);g.scale(Math.max(.04,Math.abs(sx)),1);
  g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=w*.16;g.shadowOffsetY=w*.07;
  if(!c||sx<0){const im=svgImg('cambio-back',CAMBIO_BACK);K.rr(g,-w/2,-h/2,w,h,w*.1);g.fillStyle='#d9482f';g.fill();K.noGlow(g);g.shadowOffsetY=0;if(im.complete&&im.naturalWidth)g.drawImage(im,-w/2,-h/2,w,h);g.restore();return}
  K.rr(g,-w/2,-h/2,w,h,w*.1);g.fillStyle=K.lin(g,-w/2,-h/2,w/2,h/2,['#fffdf7','#f3ecdc']);g.fill();K.noGlow(g);g.shadowOffsetY=0;g.strokeStyle='#d9cfbd';g.lineWidth=.8;g.stroke();
  const red=c.s==='♥'||c.s==='♦',ink=red?'#d23a3a':'#1d1b2b';g.fillStyle=ink;g.textAlign='center';g.textBaseline='alphabetic';
  g.font=`800 ${w*.27}px "Bricolage Grotesque",Georgia,sans-serif`;g.fillText(c.r,-w*.3,-h/2+w*.3);g.font=`${w*.2}px serif`;g.fillText(c.s,-w*.3,-h/2+w*.5);
  g.font=`${w*.5}px serif`;g.fillText(c.s,w*.04,h*.14);
  const pv=c.v,lo=pv<=1;g.font=`700 ${w*.17}px "DM Sans",sans-serif`;const tw=Math.max(w*.2,g.measureText(String(pv)).width+w*.1);K.rr(g,w/2-tw-w*.06,h/2-w*.27,tw,w*.21,w*.05);g.fillStyle=lo?'#157a55':'#1d1b2b';g.fill();
  g.fillStyle='#fbf6ec';g.fillText(String(pv),w/2-tw/2-w*.06,h/2-w*.11);g.restore()}
COV.cambio={poster:3.2,draw(g,W,H,t,S){
  // room and table: dark on the left for the title, the railed felt table on the right
  K.fill(g,W,H,K.rad(g,W*.7,0,10,W*.9,['#2a2347','#1a1530','#120f1d']));
  const tx=W-200,ty=10,tw=260,th=290,tr=64,cx=W-100;
  g.save();g.shadowColor='rgba(0,0,0,.65)';g.shadowBlur=30;g.shadowOffsetY=10;K.rr(g,tx-13,ty-13,tw+26,th+26,tr+13);g.fillStyle='#2c1910';g.fill();g.restore();
  K.rr(g,tx-12,ty-12,tw+24,th+24,tr+12);g.fillStyle=K.lin(g,tx,ty-12,tx,ty+60,['#8a5534','#5a3520']);g.fill();
  K.rr(g,tx-12,ty-12,tw+24,th+24,tr+12);g.strokeStyle='rgba(255,220,170,.25)';g.lineWidth=1;g.stroke();
  // wood grain on the rail
  g.save();K.rr(g,tx-12,ty-12,tw+24,th+24,tr+12);K.rr(g,tx-2,ty-2,tw+4,th+4,tr+2);g.clip('evenodd');g.strokeStyle='rgba(40,20,8,.35)';g.lineWidth=.8;for(let i=0;i<9;i++){g.beginPath();K.rr(g,tx-11+i*1.1,ty-11+i*1.1,tw+22-i*2.2,th+22-i*2.2,tr+11-i);g.stroke()}g.restore();
  K.rr(g,tx-2,ty-2,tw+4,th+4,tr+2);g.fillStyle='#3a2014';g.fill();
  K.rr(g,tx,ty,tw,th,tr);g.fillStyle=K.rad(g,tx+tw*.42,ty+th*.35,10,tw*.8,['#3a3d86','#2e3172','#1c1e48']);g.fill();
  g.save();K.rr(g,tx,ty,tw,th,tr);g.clip();
  if(K._noise){g.globalAlpha=.6;g.fillStyle=g.createPattern(K._noise,'repeat');g.fillRect(tx,ty,tw,th);g.globalAlpha=1}
  const lamp=.85+.15*Math.sin(t*.9);g.fillStyle=K.rad(g,cx,112,4,110,[`rgba(255,220,160,${.2*lamp})`,'rgba(255,220,160,0)']);g.fillRect(tx,ty,tw,th);
  g.setLineDash([3,3]);g.strokeStyle='rgba(255,214,150,.22)';g.lineWidth=1.1;K.rr(g,tx+6,ty+6,tw-12,th-12,tr-6);g.stroke();g.setLineDash([]);
  g.fillStyle='rgba(0,0,0,.25)';g.fillRect(tx,ty,tw,3);g.restore();
  // timeline (8 s loop)
  const cyc=8,p=t%cyc;
  const deck=[cx-17,120],pile=[cx+17,120],seats=[],CW=26,OW=14,MW=27;
  const oA=[[cx-66,58],[cx-50,58],[cx-66,79],[cx-50,79]],oB=[[cx+50,58],[cx+66,58],[cx+50,79],[cx+66,79]],me=[0,1,2,3].map(i=>[cx+(i-1.5)*32,186]);
  for(let k=0;k<4;k++){seats.push(['A',k,oA[k],OW]);seats.push(['B',k,oB[k],OW]);seats.push(['M',k,me[k],MW])}
  const fade=1-K.seg(p,7.3,7.9);
  // deck stack
  const dealt=seats.filter((s,i)=>p>.3+i*.15+.32).length;
  for(let i=3;i>=0;i--)cambioCard(g,deck[0]+i*1,deck[1]+i*1,CW,0,1,null);
  // discard: a 7 underneath, the 2 turned from the deck once the deal ends
  const P2={r:'2',s:'♣',v:2},P9={r:'9',s:'♠',v:9},P7={r:'7',s:'♦',v:7};
  g.globalAlpha=fade;cambioCard(g,pile[0]-2,pile[1]+1,CW,-.12,1,P7);g.globalAlpha=1;
  const turn=K.ease(K.seg(p,2.3,2.7)),take=K.ease(K.seg(p,4.2,4.9));
  // faces
  const faceA=cambioFace('#ffd166',{skin:'#a8693f',hair:'#1c1210',style:'long'},p>4.9&&p<5.4?'smug':'',Math.sin(t*1.3)>.985),
        callB=p>5.1&&p<7.4,faceB=cambioFace('#7cc6ff',{skin:'#f1c6a4',hair:'#c3561f',style:'short',stub:1},callB?'grin':'',Math.sin(t*1.1+2)>.985);
  const mA=p>4.9&&p<5.4?'smug':'',bA=Math.sin(t*1.3)>.985,bB=Math.sin(t*1.1+2)>.985,fA=svgImg('cmb-a'+mA+bA,faceA),fB=svgImg('cmb-b'+callB+bB,faceB);
  const seat=(im,x,y,glow,bob)=>{g.save();g.translate(x,y-bob);if(glow){K.glow(g,'rgba(255,209,102,.8)',12)}K.circle(g,0,0,13.5,glow?'#ffd166':'rgba(255,255,255,.18)');K.noGlow(g);if(im.complete&&im.naturalWidth)g.drawImage(im,-12,-12,24,24);g.restore()};
  seat(fA,cx-58,30,p>2.8&&p<5.1,0);seat(fB,cx+58,30,callB,callB?Math.abs(Math.sin((p-5.1)*9))*3*(1-K.seg(p,5.1,5.9)):0);
  // dealt cards
  seats.forEach(([who,k,[x,y],w],i)=>{const t0=.3+i*.15,f=K.seg(p,t0,t0+.32);if(f<=0)return;const e=K.out(f);
    let px=K.lerp(deck[0],x,e),py=K.lerp(deck[1],y,e)-Math.sin(e*Math.PI)*10,ww=K.lerp(CW,w,e),rot=(1-e)*(who==='A'?-.5:who==='B'?.5:.3),sx=1,face=null;
    if(who==='M'&&(k===2||k===3)){const up=K.seg(p,2.9,3.15),dn=K.seg(p,3.95,4.2),fl=up-dn;sx=Math.cos(fl*Math.PI);face=fl<=0?null:k===2?{r:'A',s:'♥',v:1}:{r:'K',s:'♥',v:-1}}
    if(who==='M'&&k===0&&take>0){px=K.lerp(x,pile[0],take);py=K.lerp(y,pile[1],take)-Math.sin(take*Math.PI)*26;ww=K.lerp(MW,CW,take);rot=-take*.05;sx=Math.cos(Math.min(1,take*1.3)*Math.PI);face=P9;sx=-sx}
    g.globalAlpha=fade;if(face&&sx>0&&who==='M'&&k>1){K.glow(g,'rgba(255,209,102,.7)',14)}cambioCard(g,px,py,ww,rot,face?sx:1,face);K.noGlow(g);g.globalAlpha=1});
  // the 2 of clubs: turned from the deck, then taken into your hand
  if(p>2.3){let x=K.lerp(deck[0],pile[0],turn),y=pile[1]-Math.sin(turn*Math.PI)*12,w=CW,sx=Math.cos((1-turn)*Math.PI);
    if(take>0){x=K.lerp(pile[0],me[0][0],take);y=K.lerp(pile[1],me[0][1],take)-Math.sin(take*Math.PI)*30;w=K.lerp(CW,MW,take);sx=1;
      if(take<1){K.glow(g,'rgba(91,227,176,.8)',16)}}
    g.globalAlpha=fade;cambioCard(g,x,y,w,take>0?0:.04,sx,P2);K.noGlow(g);g.globalAlpha=1;
    if(p>4.9&&p<5.5){g.save();g.globalAlpha=1-K.seg(p,5.1,5.5);g.strokeStyle='#5be3b0';g.lineWidth=2;K.rr(g,me[0][0]-16,me[0][1]-21,32,42,4);g.stroke();g.restore()}}
  // hint glow on the discard before it is taken
  if(p>3.4&&p<4.2){g.save();g.globalAlpha=.5+.5*Math.sin(t*8);g.strokeStyle='#ffd166';g.lineWidth=2;K.rr(g,pile[0]-16,pile[1]-21,32,42,4);g.stroke();g.restore()}
  // Gaz calls it: a speech bubble from his seat
  if(p>5.1&&p<7.2){const a=K.seg(p,5.1,5.35),o=1-K.seg(p,6.8,7.2),sc=a<1?K.lerp(.3,1,K.back(a)):1;g.save();g.globalAlpha=Math.min(a*3,o);g.translate(cx+2,30);g.scale(sc,sc);g.rotate(-.04);
    g.font='800 17px "Bricolage Grotesque","Lilita One",sans-serif';g.textAlign='center';g.textBaseline='middle';const bw=g.measureText('Cambio!').width+16;
    g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=10;g.shadowOffsetY=3;K.rr(g,-bw/2,-13,bw,26,9);g.fillStyle='#ffd166';g.fill();K.noGlow(g);g.shadowOffsetY=0;
    g.beginPath();g.moveTo(bw/2-2,-5);g.lineTo(bw/2+11,-1);g.lineTo(bw/2-2,5);g.fill();g.fillStyle='#151327';g.fillText('Cambio!',0,1);g.restore()}
  K.scrim(g,W,H,'bottom',.45)}};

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

COV.noggin=imgCov('noggin','#8fbf62');
COV.basketball=imgCov('basketball','#d6a566');
COV.tennis=imgCov('tennis','#7cb85a');
COV.hockey=imgCov('hockey','#c2dcec');
COV.boxing=imgCov('boxing','#2a3358');COV.volleyball=imgCov('volleyball','#f2dcaa');
COV.puttparty=imgCov('puttparty','#ffcf5c');
COV.iq=imgCov('iq','#f3f1ea');
COV.floppyballers=imgCov('floppyballers','#37b6f0');
COV.turbokick=imgCov('turbokick','#2f9e55');
COV.wobblewrestle=imgCov('wobblewrestle','#7a2a7d');
COV.cannoncove=imgCov('cannoncove','#e8776b');
COV.trueaim=imgCov('trueaim','#5a4fcf');
COV.longdrive=imgCov('longdrive','#4fb7f5');
COV.ricochet=imgCov('ricochet','#d8a55c');
COV.buttonbox=imgCov('buttonbox','#e24e55');
COV.contagion=imgCov('contagion','#3a0810');
COV.littlebang=imgCov('littlebang','#3a2180');
COV.hedgehop=imgCov('hedgehop','#8cc255');
COV.ninelives=imgCov('ninelives','#6d4fc0');
COV.cuptoss=imgCov('cuptoss','#26a878');
COV.tinygp=imgCov('tinygp','#d94a45');
COV.doughrings=imgCov('doughrings','#ff7fa6');
COV.zoopile=imgCov('zoopile','#5cc3f7');
COV.slidestones=imgCov('slidestones','#8fd3f5');
COV.seastrike=imgCov('seastrike','#0f5c7a');
COV.flipside=imgCov('flipside','#ff5533');
COV.pebblepits=imgCov('pebblepits','#5f8f6b');
COV.highfive=imgCov('highfive','#7b2ff0');
COV.doodleduo=imgCov('doodleduo','#ffb84d');
COV.insync=imgCov('insync','#ff7eb6');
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

/* turned wooden pieces, drawn as lathe profiles: [height, radius] from the base up (units ~ px at scale 1) */
const LATHE={
  p:[[0,12],[-3,12],[-4,10],[-6,9.4],[-7.5,7.4],[-15,5],[-20,4],[-21.5,6.6],[-23,6.6],[-24.5,3.8]],
  r:[[0,13],[-3,13],[-4,11],[-6,10.2],[-8,8.4],[-27,7.6],[-29,10],[-39,10]],
  b:[[0,12.5],[-3,12.5],[-4,10.6],[-6,9.8],[-8,7.6],[-27,4.6],[-28.5,7.6],[-30,7.6],[-31.5,4.2]],
  n:[[0,13],[-3,13],[-4,11],[-6,10.2],[-9,9.2],[-11,10]],
  q:[[0,13.6],[-3,13.6],[-4,11.6],[-6,10.8],[-8.5,8.4],[-33,5],[-35,8.6],[-36.5,8.6],[-38,5.6],[-45,9.2]],
  k:[[0,13.6],[-3,13.6],[-4,11.6],[-6,10.8],[-8.5,8.4],[-35,5.2],[-37,8.8],[-38.5,8.8],[-40,5.8],[-47,8.6]]};
const TILT=.3;
function woodGrad(g,R,white,hi){const L=g.createLinearGradient(-R,0,R,0);
  (white?[[0,'#6e4f2c'],[.16,'#b8955f'],[.42,'#ead3a4'],[.64,'#fff4dc'],[.8,'#d9b984'],[1,'#7b5a33']]
        :[[0,'#030303'],[.2,'#1c1917'],[.5,'#2b2622'],[.66,'#7a7068'],[.78,'#36302b'],[1,'#050505']]).forEach(([o,c])=>L.addColorStop(o,c));return L}
function chessPiece(g,type,x,y,s,white,o={}){
  const prof=LATHE[type],R=Math.max(...prof.map(q=>q[1]));g.save();g.translate(x,y);g.scale(s,s);
  if(!o.noShadow){g.save();g.rotate(-.18);const sh=g.createRadialGradient(-10,2,2,-10,2,R*2.4);sh.addColorStop(0,'rgba(10,6,2,.55)');sh.addColorStop(1,'rgba(10,6,2,0)');g.fillStyle=sh;g.beginPath();g.ellipse(-12,2,R*2.4,R*.62,0,0,K.TAU);g.fill();g.restore()}
  const fill=woodGrad(g,R,white),line=white?'rgba(80,50,20,.55)':'rgba(0,0,0,.8)';
  // body silhouette: right side up, left side down, rounded base
  g.beginPath();g.moveTo(prof[0][1],prof[0][0]);for(const [h,r] of prof)g.lineTo(r,h);const top=prof[prof.length-1];
  g.ellipse(0,top[0],top[1],top[1]*TILT,0,0,Math.PI,true);for(let i=prof.length-1;i>=0;i--)g.lineTo(-prof[i][1],prof[i][0]);
  g.ellipse(0,0,prof[0][1],prof[0][1]*TILT,0,Math.PI,0,true);g.closePath();g.fillStyle=fill;g.fill();g.strokeStyle=line;g.lineWidth=.8;g.stroke();
  // collars: rings where the profile steps out
  for(let i=1;i<prof.length-1;i++){const [h,r]=prof[i];if(r>prof[i+1][1]+1.2){g.beginPath();g.ellipse(0,h,r,r*TILT,0,0,Math.PI);g.strokeStyle=white?'rgba(90,60,25,.45)':'rgba(0,0,0,.7)';g.lineWidth=.9;g.stroke();
    g.beginPath();g.ellipse(0,h-.6,r*.96,r*TILT*.9,0,Math.PI*1.05,Math.PI*1.95);g.strokeStyle=white?'rgba(255,250,235,.55)':'rgba(255,255,255,.18)';g.stroke()}}
  g.beginPath();g.ellipse(0,-3,prof[1][1],prof[1][1]*TILT,0,0,Math.PI);g.strokeStyle=white?'rgba(60,35,10,.35)':'rgba(255,255,255,.12)';g.lineWidth=.8;g.stroke();
  const ball=(cx,cy,r)=>{const gr=g.createRadialGradient(cx+r*.35,cy-r*.4,r*.1,cx,cy,r*1.05);(white?[[0,'#fffaf0'],[.45,'#e8cf9e'],[1,'#86633a']]:[[0,'#8d8379'],[.35,'#2d2824'],[1,'#030303']]).forEach(([o,c])=>gr.addColorStop(o,c));g.beginPath();g.arc(cx,cy,r,0,K.TAU);g.fillStyle=gr;g.fill();g.strokeStyle=line;g.lineWidth=.7;g.stroke()};
  const t0=top[0];
  if(type==='p')ball(0,t0-6.2,7.2);
  if(type==='r'){g.beginPath();g.ellipse(0,t0,top[1]*.78,top[1]*TILT*.7,0,0,K.TAU);g.fillStyle=white?'#5c4022':'#000';g.fill();
    g.fillStyle=white?'rgba(70,44,18,.85)':'rgba(0,0,0,.95)';[-5.4,0,5.4].forEach(cx=>{g.fillRect(cx-1.3,t0-.5,2.6,5.2)})}
  if(type==='b'){const cx=0,cy=t0-9.5;const gr=g.createLinearGradient(-7,0,7,0);(white?[[0,'#7b5a33'],[.6,'#fff2d6'],[1,'#8a6a3e']]:[[0,'#030303'],[.62,'#6f665e'],[1,'#050505']]).forEach(([o,c])=>gr.addColorStop(o,c));
    g.beginPath();g.moveTo(-6.4,t0-1);g.bezierCurveTo(-8.6,cy-1,-3,cy-9,0,cy-11.5);g.bezierCurveTo(3,cy-9,8.6,cy-1,6.4,t0-1);g.closePath();g.fillStyle=gr;g.fill();g.strokeStyle=line;g.lineWidth=.8;g.stroke();
    g.beginPath();g.moveTo(3.6,cy-6);g.lineTo(-1.2,cy+1.5);g.strokeStyle=white?'rgba(70,40,15,.8)':'rgba(0,0,0,.95)';g.lineWidth=1.5;g.stroke();ball(0,cy-12.8,2.6)}
  if(type==='q'){for(let i=0;i<7;i++){const a=Math.PI*(i/6);ball(Math.cos(a)*-8.2,t0-1.2+Math.sin(a)*2.2,1.9)}
    g.beginPath();g.ellipse(0,t0-.4,7.8,2.4,0,0,K.TAU);g.fillStyle=white?'#caa66d':'#1a1715';g.fill();ball(0,t0-5.2,3.4)}
  if(type==='k'){g.beginPath();g.moveTo(-8.6,t0);g.quadraticCurveTo(0,t0-9,8.6,t0);g.closePath();g.fillStyle=woodGrad(g,9,white);g.fill();g.strokeStyle=line;g.lineWidth=.8;g.stroke();
    g.fillStyle=woodGrad(g,6,white);g.fillRect(-1.7,t0-17,3.4,12);g.fillRect(-5.2,t0-13.6,10.4,3.3);g.strokeStyle=line;g.lineWidth=.6;g.strokeRect(-1.7,t0-17,3.4,12);g.strokeRect(-5.2,t0-13.6,10.4,3.3)}
  if(type==='n'){const P=[[9,-10],[11,-21],[10,-31],[7,-40],[4.2,-47.5],[1.6,-43.6],[-3,-43],[-8.5,-38.5],[-13.5,-32.5],[-15,-28.4],[-12.4,-25.6],[-6.6,-26.6],[-4,-22.4],[-8.2,-15],[-9.4,-10]];
    const gr=g.createLinearGradient(-15,0,11,0);(white?[[0,'#7b5a33'],[.3,'#d8b884'],[.62,'#fff4dc'],[.85,'#c9a46c'],[1,'#6e4f2c']]:[[0,'#030303'],[.45,'#2b2622'],[.68,'#7a7068'],[.85,'#2a2521'],[1,'#030303']]).forEach(([o,c])=>gr.addColorStop(o,c));
    g.beginPath();g.moveTo(...P[0]);for(let i=1;i<P.length;i++){const [px,py]=P[i-1],[qx,qy]=P[i];g.quadraticCurveTo(px,py,(px+qx)/2,(py+qy)/2)}g.lineTo(...P[P.length-1]);g.closePath();g.fillStyle=gr;g.fill();g.strokeStyle=line;g.lineWidth=.9;g.stroke();
    g.strokeStyle=white?'rgba(110,72,30,.55)':'rgba(255,255,255,.16)';g.lineWidth=1;for(let i=0;i<5;i++){g.beginPath();g.moveTo(8.6-i*.4,-38+i*5.2);g.quadraticCurveTo(5-i*.3,-35+i*5.2,6.2-i*.5,-31+i*5.2);g.stroke()}
    g.fillStyle=white?'#3a2410':'#cfc6bc';g.beginPath();g.ellipse(-4.4,-36.2,1.4,1,-.4,0,K.TAU);g.fill();g.beginPath();g.ellipse(-12.6,-29.4,.9,.7,0,0,K.TAU);g.fill()}
  g.restore()}
COV.chess={poster:2.6,draw(g,W,H,t,S){
  // a study lit by a brass lamp: dark on the left for the title, warm light over the board on the right
  K.fill(g,W,H,K.lin(g,0,0,W,H,['#1d1a14','#141109','#0a0805']));
  const lx=W*.8,ly=-40;K.fill(g,W,H,K.rad(g,lx,ly,10,W*.75,['rgba(255,196,112,.5)','rgba(255,170,80,.14)','rgba(255,170,80,0)']));
  // bookshelf hint behind
  const rb=K.rng(11);for(let i=0;i<26;i++){const bx=W*.18+i*9.6+rb()*2,bh=30+rb()*22,c=['#3a1e18','#23301f','#3b3020','#1d2433','#4a2c14'][i%5];g.fillStyle=c;g.globalAlpha=.45;g.fillRect(bx,58-bh,7.6,bh);g.globalAlpha=1}
  g.fillStyle='#120d07';g.fillRect(0,58,W,6);
  // table
  K.fill(g,W,H,K.lin(g,0,64,0,H,['rgba(0,0,0,0)','rgba(0,0,0,0)']));g.fillStyle=K.lin(g,0,64,0,H,['#3a2614','#24170b']);g.fillRect(0,64,W,H-64);
  g.strokeStyle='rgba(255,210,150,.05)';g.lineWidth=1;for(let i=0;i<14;i++){g.beginPath();g.moveTo(0,70+i*12);g.bezierCurveTo(W*.3,66+i*12+rb()*6,W*.6,74+i*12,W,68+i*12+rb()*5);g.stroke()}
  // board in perspective
  const P=persp(W,H,W*.69,H*.34,H+64,W*.42,W*.74);
  quad(g,P,-.075,-.075,1.075,1.075);g.fillStyle=K.lin(g,0,H*.3,0,H,['#4a2a12','#2e1909']);g.fill();
  quad(g,P,-.075,-.075,1.075,-.06);g.fillStyle='rgba(255,220,160,.25)';g.fill();
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){quad(g,P,c/8,r/8,(c+1)/8,(r+1)/8);const d=(r+c)%2;g.fillStyle=d?'#6a3f1f':'#e4c48e';g.fill();
    if(!d){g.fillStyle='rgba(150,100,40,.12)';quad(g,P,c/8,(r+.35)/8,(c+1)/8,(r+.42)/8);g.fill()}else{g.fillStyle='rgba(0,0,0,.14)';quad(g,P,c/8,(r+.55)/8,(c+1)/8,(r+.6)/8);g.fill()}}
  quad(g,P,0,0,1,1);g.strokeStyle='rgba(30,15,5,.7)';g.lineWidth=1.4;g.stroke();
  // lamp sheen on the board
  g.save();quad(g,P,0,0,1,1);g.clip();K.fill(g,W,H,K.rad(g,W*.78,H*.38,4,W*.38,['rgba(255,235,190,.32)','rgba(255,235,190,0)']));g.restore();
  const sq=(c,r)=>{const [x,y]=P((c+.5)/8,(r+.62)/8),s=K.lerp(.58,1.25,(y-H*.34)/(H*.66));return [x,y,s]};
  // knight hops in to give check, then the position resets
  const cyc=5.2,p=t%cyc,go=K.ease(K.seg(p,.5,1.25)),back=K.ease(K.seg(p,4.4,5.05)),f=go-back;
  const A=sq(5,6),B=sq(4,4),kp=sq(5,2),check=K.seg(p,1.25,1.45)*(1-K.seg(p,4.1,4.4));
  if(check>0){const a=check*(.75+.25*Math.sin(t*6)),gr=g.createRadialGradient(kp[0],kp[1],1,kp[0],kp[1],20*kp[2]);gr.addColorStop(0,`rgba(255,60,40,${.85*a})`);gr.addColorStop(.6,`rgba(255,60,40,${.35*a})`);gr.addColorStop(1,'rgba(255,60,40,0)');g.fillStyle=gr;g.beginPath();g.ellipse(kp[0],kp[1],20*kp[2],20*kp[2]*.5,0,0,K.TAU);g.fill()}
  const list=[['r',1,0,0],['p',3,1,0],['q',3,0,0],['p',6,1,0],['k',5,2,0],['p',7,2,0],['b',2,2,0],['p',3,3,0],['p',6,4,1],['r',7,5,1],['p',3,5,1],['p',2,6,1]];
  const kn={type:'n',white:1,pos:[K.lerp(A[0],B[0],f),K.lerp(A[1],B[1],f),K.lerp(A[2],B[2],f)],lift:Math.sin(Math.min(1,go)*Math.PI)*34*(1-back)+Math.sin(back*Math.PI)*28};
  const items=list.map(([ty,c,r,w])=>{const [x,y,s]=sq(c,r);return {ty,x,y,s,w,shake:ty==='k'?check*Math.sin(t*30)*.6*(p<2?1:0):0}});
  items.push({ty:'n',x:kn.pos[0],y:kn.pos[1],s:kn.pos[2],w:1,lift:kn.lift});
  items.sort((a,b)=>a.y-b.y).forEach(it=>{if(it.lift>1){const k=Math.max(.35,1-it.lift/60);g.fillStyle=`rgba(10,6,2,${.4*k})`;g.beginPath();g.ellipse(it.x-6*it.s,it.y+2*it.s,14*it.s*k,4*it.s*k,0,0,K.TAU);g.fill();return}chessPiece(g,it.ty,it.x+(it.shake||0),it.y,it.s,!!it.w)});
  // the airborne knight is redrawn on top so it never hides behind pieces it jumps over
  if(kn.lift>1){g.save();g.globalAlpha=1;chessPiece(g,'n',kn.pos[0],kn.pos[1]-kn.lift,kn.pos[2]*1.04,true,{noShadow:true});g.restore()}
  // landing ring
  const land=K.seg(p,1.25,1.75);if(land>0&&land<1){g.save();g.globalAlpha=1-land;g.strokeStyle='#ffe2a0';g.lineWidth=2;g.beginPath();g.ellipse(B[0],B[1],(10+land*22)*B[2],(10+land*22)*B[2]*TILT,0,0,K.TAU);g.stroke();g.restore()}
  // chess clock on the left, above the title: White's button goes down as the knight lands
  const cx0=W*.06,cy0=70,pressed=K.seg(p,1.3,1.4)*(1-K.seg(p,4.45,4.55));
  g.save();g.translate(cx0,cy0);
  g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(52,56,58,6,0,0,K.TAU);g.fill();
  g.beginPath();g.moveTo(4,54);g.lineTo(10,8);g.lineTo(94,8);g.lineTo(100,54);g.closePath();g.fillStyle=K.lin(g,0,8,0,54,['#6b3b1c','#3d200d']);g.fill();g.strokeStyle='rgba(255,200,140,.25)';g.lineWidth=1;g.stroke();
  [[30,0],[74,1]].forEach(([dx,i])=>{const d=K.rad(g,dx-3,28,1,17,['#fffdf6','#e9e1cf','#bdb19a']);K.circle(g,dx,31,15.5,'#2a1a0c');K.circle(g,dx,31,13.5,d);
    for(let m=0;m<12;m++){const a=m/12*K.TAU;g.strokeStyle='#3b3226';g.lineWidth=m%3?.6:1.2;g.beginPath();g.moveTo(dx+Math.sin(a)*10.5,31-Math.cos(a)*10.5);g.lineTo(dx+Math.sin(a)*12.6,31-Math.cos(a)*12.6);g.stroke()}
    const run=i===0?(1-pressed):pressed,ang=(i?1.1:4.2)+t*.5*run;g.strokeStyle='#1b140c';g.lineWidth=1.6;g.beginPath();g.moveTo(dx,31);g.lineTo(dx+Math.sin(ang/12)*7,31-Math.cos(ang/12)*7);g.stroke();
    g.strokeStyle='#c0392b';g.lineWidth=.9;g.beginPath();g.moveTo(dx,31);g.lineTo(dx+Math.sin(ang)*11,31-Math.cos(ang)*11);g.stroke();K.circle(g,dx,31,1.4,'#1b140c');
    if(i===1){g.fillStyle='#c0392b';g.beginPath();g.moveTo(dx+5,20);g.lineTo(dx+9,22);g.lineTo(dx+5,24);g.fill()}});
  [[30,1-pressed],[74,pressed]].forEach(([dx,up])=>{const h=2+up*4;g.fillStyle=K.lin(g,0,8-h,0,8,['#e5c27a','#8a6420']);K.rr(g,dx-7,8-h,14,h,1.5);g.fill();g.fillRect(dx-1.5,8-h-1.5,3,1.5)});
  g.restore();
  // dust in the lamp beam
  const rd=K.rng(3);for(let i=0;i<16;i++){const x=W*.55+rd()*W*.45+Math.sin(t*.4+i)*6,y=(rd()*H*.7+t*(3+rd()*4))%(H*.7);g.fillStyle=`rgba(255,226,170,${.25+.25*Math.sin(t+i)})`;g.beginPath();g.arc(x,y,.8+rd()*.9,0,K.TAU);g.fill()}
  // keep the bottom-left calm for the title
  const sc=g.createLinearGradient(0,H,W*.55,H*.45);sc.addColorStop(0,'rgba(8,5,2,.85)');sc.addColorStop(1,'rgba(8,5,2,0)');g.fillStyle=sc;g.fillRect(0,0,W,H);
  K.vignette(g,W,H,.4)}};

function draughtsDisc(g,x,y,s,red,o={}){const r=15*s,ry=r*.46,h=(o.stack?2:1)*6*s,lift=o.lift||0;
  g.save();g.globalAlpha=o.alpha==null?1:o.alpha;
  g.fillStyle=`rgba(40,10,10,${.38*(1-Math.min(.6,lift/80))})`;g.beginPath();g.ellipse(x-3*s,y+2*s,r*1.08,ry*1.1,0,0,K.TAU);g.fill();
  y-=lift;const base=red?['#7a0f15','#c8232c','#ff5a5f']:['#0b0c0f','#24272e','#5a606c'];
  for(let k=0;k<(o.stack?2:1);k++){const yb=y-k*6*s;
    const side=g.createLinearGradient(x-r,0,x+r,0);side.addColorStop(0,base[0]);side.addColorStop(.55,base[1]);side.addColorStop(.8,base[2]);side.addColorStop(1,base[0]);
    g.beginPath();g.ellipse(x,yb,r,ry,0,0,Math.PI);g.lineTo(x-r,yb-6*s);g.ellipse(x,yb-6*s,r,ry,0,Math.PI,0,true);g.closePath();g.fillStyle=side;g.fill();
    g.strokeStyle=red?'rgba(70,0,5,.55)':'rgba(255,255,255,.16)';g.lineWidth=.9*s;for(let i=1;i<14;i++){const a=Math.PI*i/14,xx=x-Math.cos(a)*r;g.beginPath();g.moveTo(xx,yb-6*s+Math.sin(a)*ry);g.lineTo(xx,yb+Math.sin(a)*ry);g.stroke()}
    const top=g.createRadialGradient(x+r*.3,yb-6*s-ry*.5,1,x,yb-6*s,r);top.addColorStop(0,base[2]);top.addColorStop(.7,base[1]);top.addColorStop(1,base[0]);
    g.beginPath();g.ellipse(x,yb-6*s,r,ry,0,0,K.TAU);g.fillStyle=top;g.fill();
    g.strokeStyle=red?'rgba(90,0,8,.5)':'rgba(0,0,0,.6)';g.lineWidth=1.1*s;[.74,.5].forEach(q=>{g.beginPath();g.ellipse(x,yb-6*s,r*q,ry*q,0,0,K.TAU);g.stroke()});
    g.strokeStyle=red?'rgba(255,200,200,.45)':'rgba(255,255,255,.2)';g.beginPath();g.ellipse(x,yb-6*s-.6*s,r*.74,ry*.74,0,Math.PI*1.1,Math.PI*1.8);g.stroke()}
  if(o.stack){const cy=y-12*s-1*s,c=o.crown==null?1:o.crown;g.save();g.translate(x,cy-2*s);g.scale(s*c*1.45,s*.85*c*1.45);g.fillStyle=K.lin(g,0,-9,0,5,['#fff1a8','#f6c341','#b9801a']);g.strokeStyle='#7a4e05';g.lineWidth=1.1;
    g.beginPath();g.moveTo(-9,4);g.lineTo(-10.5,-6);g.lineTo(-4.5,-1);g.lineTo(0,-9.5);g.lineTo(4.5,-1);g.lineTo(10.5,-6);g.lineTo(9,4);g.closePath();g.fill();g.stroke();g.restore()}
  g.restore()}
COV.checkers={poster:3.6,draw(g,W,H,t,S){
  // a fifties diner: teal wall, chrome rail, red-and-cream board on a speckled table
  K.fill(g,W,H,K.lin(g,0,0,0,H,['#1aa39a','#11756f']));
  g.fillStyle='rgba(255,255,255,.06)';for(let i=0;i<W/22;i++)g.fillRect(i*22,0,1,62);
  g.fillStyle=K.lin(g,0,56,0,66,['#f4f7f8','#8e9aa0','#dfe6e9','#5c676d']);g.fillRect(0,56,W,9);
  // neon sign
  const fl=.82+.18*Math.sin(t*9)*Math.sin(t*2.3);g.save();g.translate(W*.84,30);g.rotate(-.06);
  K.rr(g,-34,-16,68,28,8);g.fillStyle='rgba(10,30,30,.55)';g.fill();g.strokeStyle='rgba(255,255,255,.15)';g.lineWidth=1;g.stroke();
  K.text(g,'Open',0,6,{font:'400 21px Pacifico,cursive',align:'center',fill:`rgba(255,210,225,${fl})`,glow:`rgba(255,70,140,${fl})`,gb:12});g.restore();
  // table: speckled cream formica with chrome edge
  g.fillStyle=K.lin(g,0,66,0,H,['#f6ead2','#e8d6b4']);g.fillRect(0,65,W,H-65);
  const rs=K.rng(9);for(let i=0;i<220;i++){g.fillStyle=['rgba(214,50,60,.35)','rgba(26,150,140,.35)','rgba(40,40,40,.25)'][i%3];g.fillRect(rs()*W,66+rs()*(H-66),1.4,1.4)}
  // milkshake, top left above the title
  const mx=W*.13,my=126;g.fillStyle='rgba(0,0,0,.16)';g.beginPath();g.ellipse(mx+4,my+4,20,5,0,0,K.TAU);g.fill();
  g.save();g.beginPath();g.moveTo(mx-15,my-60);g.lineTo(mx+15,my-60);g.lineTo(mx+8,my-8);g.lineTo(mx-8,my-8);g.closePath();g.fillStyle=K.lin(g,mx-15,0,mx+15,0,['#ff9cb8','#ffc6d6','#ff8fae']);g.fill();
  g.fillStyle='rgba(255,255,255,.35)';g.fillRect(mx-10,my-56,3,44);g.restore();
  g.fillStyle=K.lin(g,mx-8,0,mx+8,0,['#b8c2c8','#f4f7f8','#9aa5ab']);g.fillRect(mx-2.5,my-8,5,4);g.beginPath();g.ellipse(mx,my-1,14,4,0,0,K.TAU);g.fill();
  [[0,-66,13],[-7,-62,8],[7,-62,8],[0,-74,8]].forEach(([dx,dy,r])=>K.circle(g,mx+dx,my+dy,r,K.rad(g,mx+dx-2,my+dy-3,1,r,['#ffffff','#f1ece4'])));
  K.circle(g,mx+2,my-84,5,K.rad(g,mx+.5,my-85.5,.5,5,['#ff8a8a','#d0101e','#7a0008']));g.strokeStyle='#5a2a10';g.lineWidth=1.2;g.beginPath();g.moveTo(mx+2,my-88);g.quadraticCurveTo(mx+5,my-95,mx+10,my-96);g.stroke();
  g.save();g.translate(mx+8,my-70);g.rotate(.32);g.fillStyle='#fff';g.fillRect(-2,-34,4,40);g.fillStyle='#e23845';for(let i=0;i<7;i++)g.fillRect(-2,-34+i*6,4,2.6);g.restore();
  // the board
  const P=persp(W,H,W*.715,H*.27,H-8,W*.45,W*.54);
  quad(g,P,-.06,-.06,1.06,1.06);g.fillStyle=K.lin(g,0,H*.3,0,H,['#c7d0d4','#77838a']);g.fill();
  quad(g,P,-.035,-.035,1.035,1.035);g.fillStyle='#1d1f24';g.fill();
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){quad(g,P,c/8,r/8,(c+1)/8,(r+1)/8);g.fillStyle=(r+c)%2?'#c9242f':'#f7ecd6';g.fill()}
  g.save();quad(g,P,0,0,1,1);g.clip();K.fill(g,W,H,K.lin(g,W*.45,0,W,H,['rgba(255,255,255,.18)','rgba(255,255,255,0)','rgba(255,255,255,.08)']));g.restore();
  const sq=(c,r)=>{const [x,y]=P((c+.5)/8,(r+.5)/8),s=K.lerp(.74,.9,(y-H*.255)/(H*.7));return [x,y+6*s,s]};
  // a triple jump that ends with a crown; captured pieces hop off the board
  const cyc=6,p=t%cyc,J=[[0,1],[2,3],[4,5],[6,7]],caps=[[1,2],[3,4],[5,6]],T=[.5,1.15,1.8,2.45],fade=1-K.seg(p,5.3,5.8),appear=K.seg(p,0,.3);
  let pos=sq(...J[0]),lift=0,leg=-1;for(let i=0;i<3;i++){const f=K.ease(K.seg(p,T[i],T[i]+.5));if(p>=T[i]){const a=sq(...J[i]),b=sq(...J[i+1]);pos=[K.lerp(a[0],b[0],f),K.lerp(a[1],b[1],f),K.lerp(a[2],b[2],f)];lift=Math.sin(f*Math.PI)*26;leg=i}}
  if(p>5.8)pos=sq(...J[0]);
  const crown=K.back(K.seg(p,2.95,3.3)),crowned=p>2.95&&p<5.8;
  const pieces=[];
  [[1,0],[3,0],[7,0],[4,1],[6,1],[5,2]].forEach(([c,r])=>pieces.push({c,r,red:0}));
  [[7,4],[2,5],[6,5],[4,7],[3,6]].forEach(([c,r])=>pieces.push({c,r,red:1}));
  caps.forEach(([c,r],i)=>{const k=K.seg(p,T[i]+.3,T[i]+.75);if(k<1)pieces.push({c,r,red:1,cap:k})});
  const list=pieces.map(q=>{const [x,y,s]=sq(q.c,q.r);return {...q,x,y,s}});
  list.push({hero:1,x:pos[0],y:pos[1],s:pos[2]});
  list.sort((a,b)=>a.y-b.y).forEach(q=>{if(q.hero){draughtsDisc(g,q.x,q.y,q.s,false,{lift,stack:crowned,crown,alpha:p>5.3?fade:1});return}
    if(q.cap!=null){const k=q.cap;draughtsDisc(g,q.x+k*46*q.s,q.y-k*6,q.s,true,{lift:Math.sin(k*Math.PI)*30,alpha:1-k*k});return}
    draughtsDisc(g,q.x,q.y,q.s,!!q.red)});
  // landing sparkles and the crowning flash
  for(let i=0;i<3;i++){const k=K.seg(p,T[i]+.5,T[i]+.85);if(k>0&&k<1){const b=sq(...J[i+1]);g.save();g.globalAlpha=1-k;g.strokeStyle='#fff6d0';g.lineWidth=1.6;g.beginPath();g.ellipse(b[0],b[1],(12+k*16)*b[2],(12+k*16)*b[2]*.46,0,0,K.TAU);g.stroke();g.restore()}}
  const cf=K.seg(p,3,3.8);if(cf>0&&cf<1){const b=sq(...J[3]);for(let i=0;i<10;i++){const a=i/10*K.TAU,d=8+cf*26;g.fillStyle=`rgba(255,215,90,${1-cf})`;g.beginPath();g.arc(b[0]+Math.cos(a)*d*b[2],b[1]-14*b[2]+Math.sin(a)*d*.6*b[2],1.8,0,K.TAU);g.fill()}}
  // calm bottom-left for the title
  const sc=g.createRadialGradient(0,H,10,0,H,W*.5);sc.addColorStop(0,'rgba(12,70,66,.9)');sc.addColorStop(.6,'rgba(12,70,66,.5)');sc.addColorStop(1,'rgba(12,70,66,0)');g.fillStyle=sc;g.fillRect(0,0,W,H);
  K.vignette(g,W,H,.3)}};

function pencil(g,x,y,ang,len){g.save();g.translate(x,y);g.rotate(ang);
  g.fillStyle='rgba(60,40,20,.22)';g.beginPath();g.moveTo(4,6);g.lineTo(len+8,10);g.lineTo(len+8,18);g.lineTo(10,10);g.fill();
  g.fillStyle='#3b3b3b';g.beginPath();g.moveTo(0,0);g.lineTo(5,-1.6);g.lineTo(5,1.6);g.fill();
  g.fillStyle=K.lin(g,0,-4,0,4,['#f7d6a8','#e2b27a','#c98f55']);g.beginPath();g.moveTo(4.6,-1.7);g.lineTo(15,-4.6);g.lineTo(15,4.6);g.lineTo(4.6,1.7);g.fill();
  g.fillStyle=K.lin(g,0,-4.6,0,4.6,['#ffe07a','#f7c325','#f0b400','#c98a00','#a87000']);g.fillRect(15,-4.6,len-28,9.2);
  g.fillStyle='rgba(0,0,0,.14)';g.fillRect(15,1.4,len-28,.8);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(15,-3.2,len-28,.9);
  K.text(g,'HB',len*.45,1.8,{font:'700 5.5px Inter,sans-serif',fill:'rgba(60,40,0,.65)'});
  g.fillStyle=K.lin(g,0,-4.8,0,4.8,['#e9edf0','#9aa3a9','#d6dbde','#7d868c']);g.fillRect(len-13,-4.8,7,9.6);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(len-11,-4.8,.8,9.6);g.fillRect(len-8.5,-4.8,.8,9.6);
  g.fillStyle=K.lin(g,0,-4.6,0,4.6,['#ffb3b8','#f08a92','#c9636c']);K.rr(g,len-6.2,-4.6,7,9.2,2.4);g.fill();g.restore()}
COV.sudoku={poster:3.4,draw(g,W,H,t,S){
  // a newspaper puzzle on a café table, filled in by pencil
  K.fill(g,W,H,K.lin(g,0,0,W,H,['#ead9bd','#dcc5a0','#cdb187']));
  const rw=K.rng(21);g.strokeStyle='rgba(120,80,40,.09)';g.lineWidth=1;for(let i=0;i<22;i++){const y=i*11+rw()*4;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(W*.3,y+rw()*6-3,W*.7,y+rw()*6-3,W,y+rw()*4-2);g.stroke()}
  // coffee, top left
  const cx=W*.16,cy=58;g.fillStyle='rgba(70,45,20,.22)';g.beginPath();g.ellipse(cx+5,cy+6,44,40,0,0,K.TAU);g.fill();
  K.circle(g,cx,cy,42,K.rad(g,cx-10,cy-12,4,44,['#ffffff','#eef0f2','#c9ced3']));K.circle(g,cx,cy,30,null,'rgba(0,0,0,.08)',1.5);
  g.save();g.translate(cx+34,cy+14);g.rotate(.5);K.rr(g,-5,-12,10,24,5);g.fillStyle='#f3f4f6';g.fill();g.strokeStyle='rgba(0,0,0,.12)';g.stroke();g.restore();
  K.circle(g,cx,cy,26,K.rad(g,cx-6,cy-8,2,27,['#fbfbfb','#e4e6e8']));K.circle(g,cx,cy,21.5,K.rad(g,cx,cy,2,22,['#c98d55','#9c6232','#6e3f1b']));
  g.save();g.translate(cx,cy+1);g.fillStyle='rgba(255,244,225,.88)';g.beginPath();g.moveTo(0,8);g.bezierCurveTo(-14,-2,-8,-12,0,-5);g.bezierCurveTo(8,-12,14,-2,0,8);g.fill();g.restore();
  for(let i=0;i<3;i++){const ph=(t*.35+i/3)%1;g.strokeStyle=`rgba(255,255,255,${.4*Math.sin(ph*Math.PI)})`;g.lineWidth=2.2;g.beginPath();const sx=cx-8+i*8,sy=cy-20-ph*26;g.moveTo(sx,sy+14);g.bezierCurveTo(sx-6,sy+8,sx+6,sy+4,sx,sy-4);g.stroke()}
  // the newspaper page
  const n=9,cs=17,gs=cs*n,pw=gs+30,ph=gs+46,px=W-pw-14,py=(H-ph)/2+4;g.save();g.translate(px+pw/2,py+ph/2);g.rotate(-.055);g.translate(-pw/2,-ph/2);
  g.shadowColor='rgba(60,35,10,.35)';g.shadowBlur=16;g.shadowOffsetY=5;g.fillStyle='#f6f1e4';g.fillRect(0,0,pw,ph);g.shadowColor='transparent';
  const rn=K.rng(7);for(let i=0;i<900;i++){g.fillStyle=`rgba(80,60,30,${rn()*.06})`;g.fillRect(rn()*pw,rn()*ph,1,1)}
  K.text(g,'SUDOKU',15,19,{font:'900 11px "Playfair Display",Georgia,serif',fill:'#1d1d1d'});K.text(g,'No. 2,416 · Tricky',pw-15,19,{font:'italic 600 7.5px Georgia,serif',align:'right',fill:'#555'});
  g.fillStyle='#1d1d1d';g.fillRect(15,23,pw-30,1.2);
  const gx=15,gy=30;
  if(!S.g){const r=K.rng(5),sh=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},dg=sh([1,2,3,4,5,6,7,8,9]),ix=()=>sh([0,1,2]).flatMap(b=>sh([0,1,2]).map(k=>b*3+k)),RO=ix(),CO=ix();S.g=[];for(let i=0;i<81;i++){const R=RO[Math.floor(i/9)],C=CO[i%9];S.g.push(dg[(R*3+Math.floor(R/3)+C)%9])}S.giv=S.g.map(()=>r()<.4);
    S.seq=[];for(let i=0;i<81;i++)if(!S.giv[i]&&(Math.floor(i/9)===4||i%9===6))S.seq.push(i);S.seq=S.seq.slice(0,9);S.notes=[];for(let i=0;i<81;i++)if(!S.giv[i]&&!S.seq.includes(i)&&r()<.18)S.notes.push(i)}
  const cyc=7.2,p=t%cyc,step=.42,start=.5,wipe=K.seg(p,6.6,7.1);
  const cur=Math.min(S.seq.length-1,Math.max(0,Math.floor((p-start)/step))),ci=S.seq[cur],cr=Math.floor(ci/9),cc=ci%9;
  g.fillStyle='rgba(255,214,90,.26)';g.fillRect(gx,gy+cr*cs,gs,cs);g.fillRect(gx+cc*cs,gy,cs,gs);
  for(let i=0;i<81;i++){const R=Math.floor(i/9),C=i%9,x=gx+C*cs+cs/2,y=gy+R*cs;
    if(S.giv[i]){K.text(g,String(S.g[i]),x,y+cs*.74,{font:'700 12px Georgia,"Times New Roman",serif',align:'center',fill:'#161616'});continue}
    const k=S.seq.indexOf(i);if(k>=0){const w0=start+k*step,f=K.seg(p,w0,w0+step*.8);if(f>0&&wipe<1){g.save();g.globalAlpha=1-wipe;g.beginPath();g.rect(x-cs/2,y,cs*f,cs);g.clip();
      K.text(g,String(S.g[i]),x,y+cs*.8,{font:'600 15px Caveat,"Patrick Hand",cursive',align:'center',fill:'rgba(55,60,70,.9)'});g.restore()}continue}
    if(S.notes.includes(i)){const a=S.g[i],b=(a%9)+1;g.fillStyle='rgba(70,75,85,.6)';g.font='600 6px Caveat,cursive';g.textAlign='left';g.fillText(String(Math.min(a,b)),x-cs/2+2,y+6.5);g.fillText(String(Math.max(a,b)),x+1.5,y+6.5)}}
  g.strokeStyle='rgba(20,20,20,.4)';g.lineWidth=.6;for(let i=1;i<9;i++){if(i%3===0)continue;g.beginPath();g.moveTo(gx+i*cs,gy);g.lineTo(gx+i*cs,gy+gs);g.stroke();g.beginPath();g.moveTo(gx,gy+i*cs);g.lineTo(gx+gs,gy+i*cs);g.stroke()}
  g.strokeStyle='#161616';g.lineWidth=1.7;for(let i=0;i<=3;i++){g.beginPath();g.moveTo(gx+i*cs*3,gy);g.lineTo(gx+i*cs*3,gy+gs);g.stroke();g.beginPath();g.moveTo(gx,gy+i*cs*3);g.lineTo(gx+gs,gy+i*cs*3);g.stroke()}
  // the pencil follows the writing, wobbling as it forms each digit
  const done=p>start+S.seq.length*step,w0=start+cur*step,wf=K.seg(p,w0,w0+step*.8),tx=gx+cc*cs+cs*.3+wf*cs*.4+Math.sin(p*40)*1.2*(wf>0&&wf<1),ty=gy+cr*cs+cs*.55+Math.cos(p*34)*1.6*(wf>0&&wf<1);
  const rest=K.ease(K.seg(p,start+S.seq.length*step,start+S.seq.length*step+.6))*(1-K.ease(K.seg(p,6.4,7.1)));
  g.restore();
  // pencil drawn in page space so it can lean off the paper
  const rot=-.055,ox=px+pw/2,oy=py+ph/2,rx=tx-pw/2,ry=ty-ph/2,wx=ox+rx*Math.cos(rot)-ry*Math.sin(rot),wy=oy+rx*Math.sin(rot)+ry*Math.cos(rot);
  pencil(g,K.lerp(wx,W-30,rest),K.lerp(wy,H-24,rest)-(done?0:Math.abs(Math.sin(p*Math.PI/step))*1.5),K.lerp(-.55,-.2,rest),100);
  // calm bottom-left for the dark title
  const sc=g.createRadialGradient(0,H,10,0,H,W*.5);sc.addColorStop(0,'rgba(240,228,206,.85)');sc.addColorStop(1,'rgba(240,228,206,0)');g.fillStyle=sc;g.fillRect(0,0,W,H)}};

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

/* ---------- part 2 helpers: fonts that canvas needs, paper grain, wood ---------- */
const FONTQ={};K.need=f=>{if(FONTQ[f]||!document.fonts||!document.fonts.load)return;FONTQ[f]=1;document.fonts.load(f).then(()=>{K._dirty++}).catch(()=>{})};
function grainTex(){if(!K._noise){const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d'),r=K.rng(4);for(let i=0;i<1400;i++){x.fillStyle=`rgba(${r()<.5?'255,255,255':'0,0,0'},${r()*.06})`;x.fillRect(r()*96,r()*96,1,1)}K._noise=c}return K._noise}
function grain(g,W,H,a){g.save();g.globalAlpha=a==null?1:a;g.fillStyle=g.createPattern(grainTex(),'repeat');g.fillRect(0,0,W,H);g.restore()}
function planks(g,x,y,w,h,c0,c1,ph,seed){const r=K.rng(seed);for(let py=y;py<y+h;py+=ph){g.fillStyle=K.lin(g,0,py,0,py+ph,[c0,c1]);g.fillRect(x,py,w,ph);
  g.strokeStyle='rgba(40,18,4,.14)';g.lineWidth=.8;for(let i=0;i<5;i++){const yy=py+2+r()*(ph-4),a=r()*4-2,b=r()*4-2;g.beginPath();g.moveTo(x,yy);g.bezierCurveTo(x+w*.3,yy+a,x+w*.7,yy+b,x+w,yy+a*.5);g.stroke()}
  g.fillStyle='rgba(30,12,2,.35)';g.fillRect(x,py+ph-1.2,w,1.2);g.fillStyle='rgba(255,230,190,.08)';g.fillRect(x,py,w,1)}}
/* calm corner for a title: where = 'bl' | 'br' | 'l' */
function calm(g,W,H,where,rgb,a){const x=where==='br'?W:0,y=where==='l'?H/2:H,gr=g.createRadialGradient(x,y,8,x,y,W*.55);gr.addColorStop(0,`rgba(${rgb},${a})`);gr.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=gr;g.fillRect(0,0,W,H)}

/* ================= MATHS QUIZ: a school chalkboard against the clock ================= */
function chalkTex(){if(!K._chalk){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),r=K.rng(12);for(let i=0;i<520;i++){x.fillStyle=`rgba(36,66,52,${.35+r()*.55})`;x.fillRect(r()*64,r()*64,.6+r()*1.2,.6+r()*.9)}K._chalk=c}return K._chalk}
COV.maths={poster:5.2,draw(g,W,H,t,S){
  K.need('400 30px "Patrick Hand"');
  const F='400 29px "Patrick Hand","Comic Sans MS",cursive',ledge=H-13;
  // board surface with old eraser smudges
  K.fill(g,W,H,K.rad(g,W*.62,H*.36,10,W*.85,['#33594a','#28493b','#1c362b']));
  g.save();g.lineCap='round';const rs=K.rng(5);for(let i=0;i<9;i++){g.strokeStyle=`rgba(230,240,235,${.025+rs()*.03})`;g.lineWidth=14+rs()*20;g.beginPath();const x=rs()*W,y=rs()*H*.8;g.arc(x,y,40+rs()*50,rs()*6,rs()*6+1.6+rs());g.stroke()}g.restore();
  grain(g,W,H,1);
  // faint ghost of yesterday's lesson
  g.save();g.globalAlpha=.07;g.font='400 22px "Patrick Hand",cursive';g.fillStyle='#fff';g.fillText('½ + ¼ = ¾',W*.12,36);g.fillText('9² = 81',W*.06,118);g.restore();
  // wooden frame top and right, ledge at the bottom
  const wood=(x,y,w,h,v)=>{g.fillStyle=v?K.lin(g,x,0,x+w,0,['#8a5a2e','#6b4220','#4b2c12']):K.lin(g,0,y,0,y+h,['#9a6834','#6b4220','#4b2c12']);g.fillRect(x,y,w,h)};
  wood(0,0,W,7,0);wood(W-8,0,8,H,1);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,7,W-8,2);g.fillRect(W-10,7,2,H);
  // the sums, written in chalk one after another
  const cyc=9,p=t%cyc,fade=1-K.seg(p,8.2,8.9);
  const L=[['7 × 8 = 56',W*.36,58,'#fbf8ee',.3],['√144 = 12',W*.44,104,'#ffe27a',1.5],['3x + 4 = 19',W*.36,150,'#a9dcff',2.7],['x = 5',W*.62,190,'#ffc1d9',3.9]];
  let tip=null;
  g.save();g.font=F;g.textBaseline='alphabetic';
  for(const [s,x,y,c,st] of L){const w=g.measureText(s).width,f=K.seg(p,st,st+.9);if(!f)continue;
    g.save();g.globalAlpha=fade;g.beginPath();g.rect(x-6,y-34,(w+12)*f,46);g.clip();g.shadowColor=c;g.shadowBlur=4;g.fillStyle=c;g.fillText(s,x,y);g.shadowBlur=0;
    g.fillStyle=g.createPattern(chalkTex(),'repeat');g.fillRect(x-6,y-34,w+12,46);g.restore();
    if(f<1)tip=[x+w*f,y-10+Math.sin(p*40)*5,c]}
  g.restore();
  // ticks after each answer, a circled score and a gold star
  const tick=(x,y,f,c)=>{if(f<=0)return;g.save();g.globalAlpha=fade;g.strokeStyle=c;g.lineWidth=3.4;g.lineCap='round';g.lineJoin='round';g.beginPath();const a=Math.min(1,f*2.5),b=K.seg(f,.4,1);g.moveTo(x,y);g.lineTo(x+7*a,y+8*a);if(b>0)g.lineTo(x+7+15*b,y+8-20*b);g.stroke();g.restore()};
  g.save();g.font=F;tick(W*.36+g.measureText('7 × 8 = 56').width+10,46,K.seg(p,1.25,1.55),'#8ff0a4');tick(W*.44+g.measureText('√144 = 12').width+10,92,K.seg(p,2.45,2.75),'#8ff0a4');g.restore();
  const ring=K.seg(p,4.9,5.5);if(ring>0){g.save();g.globalAlpha=fade;g.strokeStyle='#ffc1d9';g.lineWidth=2.6;g.lineCap='round';g.beginPath();g.ellipse(W*.62+34,181,48,20,-.06,-2.6,-2.6+K.TAU*1.06*ring);g.stroke();g.restore()}
  const star=K.seg(p,5.6,6.1);if(star>0){const sx=W-46,sy=34,sc=K.back(star)*(fade);g.save();g.translate(sx,sy);g.rotate(-.2+Math.sin(t*2)*.05);g.scale(sc,sc);
    g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=6;g.shadowOffsetY=2;g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?8:19;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();
    g.fillStyle=K.rad(g,-5,-6,1,20,['#fff3b0','#ffd23f','#d99a00']);g.fill();g.shadowColor='transparent';g.strokeStyle='#b07800';g.lineWidth=1;g.stroke();
    K.text(g,'10/10',0,4,{font:'700 7px Inter,sans-serif',align:'center',fill:'#7a4d00'});g.restore();
    if(star<1){for(let i=0;i<8;i++){const a=i/8*K.TAU,d=14+star*20;g.fillStyle=`rgba(255,230,120,${1-star})`;g.fillRect(sx+Math.cos(a)*d,sy+Math.sin(a)*d,2,2)}}}
  // chalk dust from the moving tip
  if(tip){const rd=K.rng(Math.floor(p*30));for(let i=0;i<6;i++){const a=rd()*K.TAU,d=rd()*6;g.fillStyle=`rgba(255,255,255,${.5*rd()})`;g.fillRect(tip[0]+Math.cos(a)*d,tip[1]+14+rd()*10,1.4,1.4)}
    g.save();g.translate(tip[0]+4,tip[1]+2);g.rotate(-.7);g.fillStyle='#f4f1e6';K.rr(g,-2.5,-22,5,24,2);g.fill();g.fillStyle='rgba(0,0,0,.12)';g.fillRect(.6,-22,1.9,24);g.restore()}
  // school clock, second hand sweeping
  const cx=44,cy=50,cr=27;g.save();g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=10;g.shadowOffsetY=4;K.circle(g,cx,cy,cr+4,'#1c1c20');g.restore();
  K.circle(g,cx,cy,cr+4,K.lin(g,0,cy-cr,0,cy+cr,['#4a4a52','#141418']));K.circle(g,cx,cy,cr,K.rad(g,cx-6,cy-8,2,cr,['#ffffff','#f1ede2','#d9d3c2']));
  for(let m=0;m<60;m++){const a=m/60*K.TAU,l=m%5?2:4.5;g.strokeStyle='#26262b';g.lineWidth=m%5?.6:1.5;g.beginPath();g.moveTo(cx+Math.sin(a)*(cr-2),cy-Math.cos(a)*(cr-2));g.lineTo(cx+Math.sin(a)*(cr-2-l),cy-Math.cos(a)*(cr-2-l));g.stroke()}
  const sec=(t*1)%60,hand=(a,l,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(cx-Math.sin(a)*l*.18,cy+Math.cos(a)*l*.18);g.lineTo(cx+Math.sin(a)*l,cy-Math.cos(a)*l);g.stroke()};
  hand(K.TAU*(10.2/12),cr*.5,2.6,'#1d1d22');hand(K.TAU*(.62+sec/3600),cr*.75,1.8,'#1d1d22');hand(K.TAU*(Math.floor(sec*2)/120),cr*.86,.9,'#d8343c');K.circle(g,cx,cy,1.8,'#d8343c');
  g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(cx-9,cy-12,10,5,-.6,0,K.TAU);g.fill();
  // ledge with chalk and a felt duster
  g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,ledge-3,W-8,3);g.fillStyle=K.lin(g,0,ledge,0,H,['#a8743c','#6e4520','#4a2c12']);g.fillRect(0,ledge,W,H-ledge);g.fillStyle='rgba(255,230,190,.25)';g.fillRect(0,ledge,W,1);
  [['#f4f1e6',W-150,18],['#ffe27a',W-128,14],['#ffc1d9',W-112,11]].forEach(([c,x,l])=>{g.fillStyle=c;K.rr(g,x,ledge-4,l,5,2);g.fill();g.fillStyle='rgba(0,0,0,.15)';g.fillRect(x,ledge,l,1)});
  const dx=W-90;g.fillStyle=K.lin(g,0,ledge-12,0,ledge,['#9a6a3c','#5c3818']);K.rr(g,dx,ledge-13,46,9,2.5);g.fill();g.fillStyle=K.lin(g,0,ledge-5,0,ledge+1,['#7a7f88','#4c5058']);K.rr(g,dx+1,ledge-5,44,6,1.5);g.fill();
  g.fillStyle='rgba(255,255,255,.25)';g.fillRect(dx+4,ledge-12,38,1.2);
  calm(g,W,H,'bl','16,32,24',.75);K.vignette(g,W,H,.35)}};

/* ================= DOTS AND BOXES: a real game in biro on a spiral notebook ================= */
COV.dots={title:'Dots',poster:6.6,draw(g,W,H,t,S){
  K.need('700 24px Caveat');
  const n=4,s=34,x0=W-n*s-44,y0=46,cyc=9,p=t%cyc,INK=['#2453c4','#d23b3b'];
  if(!S.db){const r=K.rng(17),lines=[],taken=new Set(),steps=[];
    for(let i=0;i<n;i++)for(let j=0;j<=n;j++)lines.push('h'+i+','+j);for(let i=0;i<=n;i++)for(let j=0;j<n;j++)lines.push('v'+i+','+j);
    const sides=(i,j)=>['h'+i+','+j,'h'+i+','+(j+1),'v'+i+','+j,'v'+(i+1)+','+j].filter(k=>taken.has(k)).length;
    const boxesOf=k=>{const [a,b]=k.slice(1).split(',').map(Number),o=k[0]==='h'?[[a,b-1],[a,b]]:[[a-1,b],[a,b]];return o.filter(([i,j])=>i>=0&&j>=0&&i<n&&j<n)};
    let pl=0;while(taken.size<lines.length){const free=lines.filter(k=>!taken.has(k));let pick=free.find(k=>boxesOf(k).some(([i,j])=>sides(i,j)===3));
      if(!pick){const safe=free.filter(k=>boxesOf(k).every(([i,j])=>sides(i,j)<2));const pool=safe.length?safe:free;pick=pool[Math.floor(r()*pool.length)]}
      taken.add(pick);const done=boxesOf(pick).filter(([i,j])=>sides(i,j)===4);steps.push({k:pick,pl,done});if(!done.length)pl^=1}
    S.db=steps}
  const steps=S.db,D=(cyc-2.2)/steps.length,st=k=>.4+k*D,fade=1-K.seg(p,cyc-.7,cyc-.15);
  // desk edge on the right, then the page
  planks(g,0,0,W,H,'#8a5a32','#70451f',40,3);
  g.save();g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=12;g.shadowOffsetX=3;g.fillStyle='#fdfbf3';g.fillRect(-6,-4,W-10,H+8);g.restore();
  g.fillStyle=K.lin(g,0,0,W,H,['#fffdf6','#f7f2e3']);g.fillRect(-6,-4,W-10,H+8);
  g.strokeStyle='#bcd4ef';g.lineWidth=1;for(let y=34;y<H;y+=17){g.beginPath();g.moveTo(0,y);g.lineTo(W-16,y);g.stroke()}
  g.strokeStyle='#f0a4a4';g.beginPath();g.moveTo(30,0);g.lineTo(30,H);g.stroke();g.beginPath();g.moveTo(33,0);g.lineTo(33,H);g.stroke();
  grain(g,W-16,H,.8);
  // coffee ring and a dog-eared corner
  g.save();g.strokeStyle='rgba(150,95,40,.16)';g.lineWidth=5;g.beginPath();g.arc(W*.36,H*.42,26,.3,5.8);g.stroke();g.lineWidth=1.2;g.strokeStyle='rgba(150,95,40,.22)';g.beginPath();g.arc(W*.36,H*.42,28.5,.6,5.2);g.stroke();g.restore();
  const ex=W-16;g.fillStyle='#8a5a32';g.beginPath();g.moveTo(ex-18,H);g.lineTo(ex,H-18);g.lineTo(ex,H);g.fill();g.fillStyle=K.lin(g,ex-18,H-18,ex-6,H-6,['#ece4cf','#d6ccb2']);g.beginPath();g.moveTo(ex-18,H);g.lineTo(ex,H-18);g.lineTo(ex-16,H-16);g.closePath();g.fill();
  // spiral binding across the top
  for(let x=14;x<W-20;x+=17){K.circle(g,x,9,3,'#3b3428');g.strokeStyle=K.lin(g,x-5,0,x+5,0,['#6d7078','#e6e8ec','#7d8088']);g.lineWidth=2.2;g.beginPath();g.arc(x+1,4,6,Math.PI*.15,Math.PI*1.05);g.stroke()}
  // play the game up to now
  const boxes=[];let cur=-1,score=[0,0];
  steps.forEach((e,k)=>{if(p>=st(k)){cur=k;e.done.forEach(b=>{boxes.push([b,e.pl,st(k)+D*.6]);score[e.pl]++})}});
  g.save();g.globalAlpha=fade;
  for(const [[i,j],pl,bt] of boxes){const f=K.seg(p,bt,bt+.35),x=x0+i*s,y=y0+j*s;g.save();g.beginPath();g.rect(x+3,y+3,s-6,s-6);g.clip();g.strokeStyle=pl?'rgba(210,59,59,.38)':'rgba(36,83,196,.34)';g.lineWidth=1.6;
    const m=Math.ceil(f*10);for(let q=0;q<m;q++){g.beginPath();g.moveTo(x-6+q*7,y+s+2);g.lineTo(x+s*.55+q*7,y-4);g.stroke()}g.restore();
    if(f>.6)K.text(g,pl?'R':'B',x+s/2,y+s*.7,{font:'700 22px Caveat,"Patrick Hand",cursive',align:'center',fill:INK[pl]})}
  let pen=null;
  steps.forEach((e,k)=>{if(k>cur)return;const d=e.k[0],ab=e.k.slice(1).split(',').map(Number),x=x0+ab[0]*s,y=y0+ab[1]*s,f=K.seg(p,st(k),st(k)+D*.7);
    const w1=Math.sin(k*7.3)*1.6,ex2=d==='h'?x+s*f:x,ey2=d==='h'?y:y+s*f;g.strokeStyle=INK[e.pl];g.lineWidth=2.4;g.lineCap='round';g.beginPath();g.moveTo(x,y);
    g.quadraticCurveTo((x+ex2)/2+(d==='v'?w1:0),(y+ey2)/2+(d==='h'?w1:0),ex2,ey2);g.stroke();if(k===cur)pen=[ex2,ey2,e.pl]});
  g.restore();
  for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){K.circle(g,x0+i*s,y0+j*s,3.2,'#1f2230');K.circle(g,x0+i*s-.8,y0+j*s-.9,.9,'rgba(255,255,255,.5)')}
  // scores in the margin of the page, top left
  K.text(g,'Blue '+score[0],44,40,{font:'700 22px Caveat,"Patrick Hand",cursive',fill:INK[0]});K.text(g,'Red '+score[1],44,64,{font:'700 22px Caveat,"Patrick Hand",cursive',fill:INK[1]});
  g.strokeStyle='rgba(40,40,60,.5)';g.lineWidth=1.2;g.beginPath();g.moveTo(42,70);g.quadraticCurveTo(80,73,110,69);g.stroke();
  // the biro, following the line being drawn
  const pp=pen&&fade>.5?pen:[x0+n*s+16,y0+n*s+8,1];
  g.save();g.translate(pp[0],pp[1]);g.rotate(-.75);g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.ellipse(14,60,4,46,0,0,K.TAU);g.fill();
  g.fillStyle='#2b2b2b';g.beginPath();g.moveTo(0,0);g.lineTo(-2.2,8);g.lineTo(2.2,8);g.fill();g.fillStyle='#c9ccd2';g.beginPath();g.moveTo(-2.2,8);g.lineTo(-4,16);g.lineTo(4,16);g.lineTo(2.2,8);g.fill();
  g.fillStyle='rgba(235,240,248,.92)';K.rr(g,-4,16,8,64,2);g.fill();g.fillStyle=INK[pp[2]];g.fillRect(-1,16,2,58);g.fillStyle='rgba(255,255,255,.6)';g.fillRect(-3,18,1.2,60);
  g.fillStyle=INK[pp[2]];K.rr(g,-4.4,74,8.8,10,2);g.fill();g.fillRect(3.4,60,2,20);g.restore();
  calm(g,W,H,'bl','253,251,243',.7)}};

/* ================= BACKGAMMON: walnut case on green leather, dice that really tumble ================= */
function bgDisc(g,x,y,r,white,lift){const ry=r*.56,h=r*.34;lift=lift||0;
  g.fillStyle=`rgba(0,0,0,${.38-Math.min(.2,lift*.006)})`;g.beginPath();g.ellipse(x+lift*.35,y+h+1+lift*.15,r*1.04,ry*1.04,0,0,K.TAU);g.fill();y-=lift;
  const side=white?['#c9c0ae','#a69c88']:['#1b1b20','#0a0a0c'];g.fillStyle=K.lin(g,x-r,0,x+r,0,[side[1],side[0],side[1]]);g.beginPath();g.ellipse(x,y+h,r,ry,0,0,Math.PI);g.lineTo(x-r,y);g.ellipse(x,y,r,ry,0,Math.PI,0,true);g.closePath();g.fill();
  g.fillStyle=white?K.rad(g,x-r*.35,y-ry*.5,1,r*1.1,['#ffffff','#f1ebde','#d8d2c4']):K.rad(g,x-r*.35,y-ry*.5,1,r*1.1,['#5a5a62','#2a2a30','#141417']);g.beginPath();g.ellipse(x,y,r,ry,0,0,K.TAU);g.fill();
  g.strokeStyle=white?'rgba(150,135,110,.7)':'rgba(255,255,255,.14)';g.lineWidth=.9;g.beginPath();g.ellipse(x,y,r*.64,ry*.64,0,0,K.TAU);g.stroke();
  g.strokeStyle=white?'rgba(255,255,255,.9)':'rgba(255,255,255,.22)';g.beginPath();g.ellipse(x,y,r*.96,ry*.94,0,Math.PI*1.1,Math.PI*1.7);g.stroke()}
function bgDie(g,x,y,sz,v,rot,tilt){const PIPS={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};
  g.save();g.translate(x,y);g.rotate(rot);const d=sz*.32*(tilt==null?1:tilt);
  g.fillStyle=K.lin(g,0,-sz/2,0,sz/2+d,['#d9cfb8','#a99d84']);K.rr(g,-sz/2,-sz/2+d*.2,sz,sz+d,sz*.2);g.fill();
  g.fillStyle=K.lin(g,-sz/2,-sz/2,sz/2,sz/2,['#fffdf6','#efe7d4']);K.rr(g,-sz/2,-sz/2,sz,sz,sz*.2);g.fill();g.strokeStyle='rgba(120,100,70,.35)';g.lineWidth=.7;g.stroke();
  for(const [a,b] of PIPS[v]){K.circle(g,a*sz*.26,b*sz*.26,sz*.085,'#2a1810');K.circle(g,a*sz*.26-.4,b*sz*.26-.5,sz*.03,'rgba(255,255,255,.3)')}g.restore()}
COV.backgammon={title:'Backgammon',poster:3.2,draw(g,W,H,t,S){
  K.fill(g,W,H,K.lin(g,0,0,W,H,['#1b3a31','#112821','#091812']));grain(g,W,H,1);
  K.fill(g,W,H,K.rad(g,W*.72,-10,10,W*.8,['rgba(255,214,150,.34)','rgba(255,214,150,.08)','rgba(255,214,150,0)']));
  // leather tooling border on the table
  g.strokeStyle='rgba(216,164,71,.22)';g.lineWidth=1;g.strokeRect(8,8,W-16,H-16);g.setLineDash([2,3]);g.strokeRect(12,12,W-24,H-24);g.setLineDash([]);
  const P=persp(W,H,W*.675,H*.11,H*1.03,W*.5,W*.64);
  // case: thickness, walnut frame, playing surface
  g.save();g.translate(0,7);quad(g,P,-.06,-.08,1.06,1.08);g.fillStyle='#24140a';g.fill();g.restore();
  quad(g,P,-.06,-.08,1.06,1.08);g.fillStyle=K.lin(g,0,H*.08,0,H,['#7a4a22','#5a3216','#3e210c']);g.fill();
  g.save();quad(g,P,-.06,-.08,1.06,1.08);g.clip();g.strokeStyle='rgba(30,12,2,.25)';g.lineWidth=.8;const rw=K.rng(8);for(let i=0;i<26;i++){const y=H*.07+i*8.6;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(W*.4,y+rw()*6-3,W*.7,y+rw()*6-3,W,y+rw()*4);g.stroke()}g.restore();
  quad(g,P,-.06,-.08,1.06,-.06);g.fillStyle='rgba(255,220,160,.3)';g.fill();
  quad(g,P,-.012,-.015,1.012,1.015);g.strokeStyle='#d8a447';g.lineWidth=1.2;g.stroke();
  quad(g,P,0,0,1,1);g.fillStyle=K.lin(g,0,H*.1,0,H,['#3a2416','#2a170c']);g.fill();
  const half=[[.012,.47],[.53,.988]],pw=(.47-.012)/6;
  for(let h=0;h<2;h++)for(let i=0;i<6;i++){const u0=half[h][0]+i*pw,u1=u0+pw,um=(u0+u1)/2;
    for(const top of [1,0]){const c=(i+top+h)%2?'#ff6b5b':'#cfe8e3';const a=P(u0+.002,top?0:1),b=P(u1-.002,top?0:1),m=P(um,top?.41:.59);
      g.fillStyle=K.lin(g,a[0],a[1],m[0],m[1],[c,K.shade(c,.8)]);g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineTo(...m);g.closePath();g.fill();g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=.6;g.stroke()}}
  quad(g,P,.47,0,.53,1);g.fillStyle=K.lin(g,0,0,W,0,['#4e2a10','#7a4a22','#4e2a10']);g.fill();
  [.18,.82].forEach(v=>{quad(g,P,.485,v-.035,.515,v+.035);g.fillStyle=K.lin(g,0,P(.5,v)[1]-4,0,P(.5,v)[1]+4,['#f4d27a','#b0802c']);g.fill()});
  // lamp sheen
  g.save();quad(g,P,0,0,1,1);g.clip();K.fill(g,W,H,K.rad(g,W*.8,H*.25,4,W*.42,['rgba(255,236,200,.22)','rgba(255,236,200,0)']));g.restore();
  // checkers
  const pos=(h,i,top,k)=>{const u=half[h][0]+(i+.5)*pw,v=top?.045+k*.078:.955-k*.078,[x,y]=P(u,v),r=(P(u+pw*.46,v)[0]-x);return [x,y,r]};
  const cyc=7.5,p=t%cyc;
  const stacks=[[0,0,1,5,1],[0,4,1,3,0],[1,0,1,5,0],[1,5,1,2,1],[0,0,0,5,0],[0,4,0,3,1],[1,0,0,4,1],[1,5,0,2,0]];
  const roll=K.seg(p,.3,1.5),m1=K.ease(K.seg(p,1.9,2.6)),m2=K.ease(K.seg(p,2.9,3.6)),undo=K.ease(K.seg(p,6.6,7.2));
  const discs=[];for(const [h,i,top,n,w] of stacks)for(let k=0;k<n;k++){if(h===0&&i===0&&top&&k>=3)continue;const [x,y,r]=pos(h,i,top,k);discs.push({x,y,r,w,l:0})}
  const fly=(a,b,f,lift)=>{const x=K.lerp(a[0],b[0],f),y=K.lerp(a[1],b[1],f),r=K.lerp(a[2],b[2],f);return {x,y,r,w:1,l:Math.sin(f*Math.PI)*lift}};
  const A3=pos(0,0,1,3),A4=pos(0,0,1,4),T1=pos(0,3,1,0),T2=pos(0,3,1,1);
  const f1=m1*(1-undo),f2=m2*(1-undo);discs.push(fly(A4,T1,f1,26),fly(A3,T2,f2,30));
  discs.sort((a,b)=>(a.y-a.l*0)-(b.y-b.l*0)).forEach(d=>{if(d.l<1)bgDisc(g,d.x,d.y,d.r,d.w,0)});
  discs.filter(d=>d.l>=1).forEach(d=>bgDisc(g,d.x,d.y,d.r*1.06,d.w,d.l));
  // move hints: soft rings on the target points while the dice settle
  const hint=K.seg(p,1.5,1.8)*(1-K.seg(p,3.6,3.9));if(hint>0)[T1,T2].forEach(T=>{g.save();g.globalAlpha=hint*(.55+.35*Math.sin(t*6));g.strokeStyle='#ffe39a';g.lineWidth=1.6;g.beginPath();g.ellipse(T[0],T[1],T[2]*1.3,T[2]*.7,0,0,K.TAU);g.stroke();g.restore()});
  // doubling cube on the bar
  const [bx,by]=P(.5,.5);g.save();g.translate(bx,by);g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.ellipse(2,9,12,4,0,0,K.TAU);g.fill();
  g.fillStyle='#b9ad92';K.rr(g,-9,-6,18,16,3);g.fill();g.fillStyle=K.lin(g,0,-11,0,7,['#fffdf6','#e9e0cc']);K.rr(g,-9,-11,18,16,3);g.fill();K.text(g,'64',0,1,{font:'800 9px Inter,sans-serif',align:'center',fill:'#7a1e14'});g.restore();
  // dice tumble in from the right and settle on double three: both checkers move three
  const dz=(ox,oy,face,seed)=>{const e=K.out(roll),hop=Math.abs(Math.sin(roll*Math.PI*3))*(1-roll)*26,[tx,ty]=P(.74+ox,.5+oy),x=K.lerp(W+30,tx,e),y=ty-hop,
      v=roll<.92?1+Math.floor((t*13+seed*3)%6):face,rot=(1-e)*(7+seed)+seed*.18;
    g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.ellipse(x+3,ty+9,12-hop*.1,4,0,0,K.TAU);g.fill();bgDie(g,x,y,17,v,rot,1)};
  if(p>.3){dz(0,-.04,3,1);dz(.12,.05,3,2)}
  // leather dice cup, top left
  const ux=50,uy=58;g.save();g.translate(ux,uy);g.rotate(-.12);g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(4,30,26,6,0,0,K.TAU);g.fill();
  g.fillStyle=K.lin(g,-22,0,22,0,['#3a1a0c','#7a3c1c','#4a220e']);g.beginPath();g.moveTo(-20,-22);g.lineTo(20,-22);g.lineTo(17,28);g.lineTo(-17,28);g.closePath();g.fill();
  g.fillStyle='#d8a447';g.fillRect(-19.5,-14,39,3);g.fillRect(-17.6,20,35.2,3);g.fillStyle='rgba(255,240,200,.35)';g.fillRect(-12,-20,3,46);
  g.fillStyle='#1c0b04';g.beginPath();g.ellipse(0,-22,20,6,0,0,K.TAU);g.fill();g.strokeStyle='#d8a447';g.lineWidth=1.4;g.stroke();g.restore();
  const sc=g.createRadialGradient(0,H,8,0,H,W*.6);sc.addColorStop(0,'rgba(6,14,10,.9)');sc.addColorStop(.55,'rgba(6,14,10,.45)');sc.addColorStop(1,'rgba(6,14,10,0)');g.fillStyle=sc;g.fillRect(0,0,W,H);
  K.vignette(g,W,H,.4)}};

/* ================= MEMORY: drawn picture cards on purple velvet ================= */
const MICON={
  fish(g,u){g.fillStyle='#ff8a3d';g.beginPath();g.moveTo(u*.5,0);g.lineTo(u*.95,-u*.38);g.lineTo(u*.95,u*.38);g.closePath();g.fill();g.fillStyle=K.rad(g,-u*.2,-u*.15,1,u*.8,['#ffc27a','#ff8a3d','#e0581c']);g.beginPath();g.ellipse(-u*.08,0,u*.62,u*.4,0,0,K.TAU);g.fill();
    g.strokeStyle='rgba(160,50,0,.45)';g.lineWidth=u*.06;g.beginPath();g.arc(-u*.05,0,u*.3,-1,1);g.stroke();g.beginPath();g.arc(u*.15,0,u*.3,-1,1);g.stroke();K.circle(g,-u*.4,-u*.08,u*.11,'#fff');K.circle(g,-u*.42,-u*.08,u*.06,'#222')},
  shroom(g,u){g.fillStyle=K.lin(g,0,0,0,u*.7,['#fff4e0','#e8d5b5']);K.rr(g,-u*.22,-u*.05,u*.44,u*.72,u*.18);g.fill();g.fillStyle=K.rad(g,-u*.25,-u*.5,1,u,['#ff7a6b','#e8453c','#a8221c']);g.beginPath();g.arc(0,0,u*.72,Math.PI,0);g.quadraticCurveTo(0,u*.18,-u*.72,0);g.fill();
    [[-.38,-.25,.13],[.1,-.48,.15],[.42,-.18,.1],[-.05,-.15,.08]].forEach(([a,b,r])=>K.circle(g,a*u,b*u,r*u,'#fff'))},
  planet(g,u){g.save();g.rotate(-.35);g.strokeStyle='#ffd166';g.lineWidth=u*.12;g.beginPath();g.ellipse(0,0,u*.92,u*.26,0,Math.PI,K.TAU);g.stroke();g.restore();
    K.circle(g,0,0,u*.5,K.rad(g,-u*.18,-u*.2,1,u*.55,['#c9b6ff','#8f6bff','#5a3cc8']));g.save();g.rotate(-.35);g.strokeStyle='#ffd166';g.lineWidth=u*.12;g.beginPath();g.ellipse(0,0,u*.92,u*.26,0,0,Math.PI);g.stroke();g.restore()},
  cherry(g,u){g.strokeStyle='#3f8a2c';g.lineWidth=u*.08;g.lineCap='round';g.beginPath();g.moveTo(-u*.32,u*.2);g.quadraticCurveTo(-u*.2,-u*.4,u*.1,-u*.62);g.moveTo(u*.32,u*.12);g.quadraticCurveTo(u*.25,-u*.3,u*.1,-u*.62);g.stroke();
    g.fillStyle='#57b33a';g.beginPath();g.ellipse(u*.32,-u*.6,u*.26,u*.12,-.4,0,K.TAU);g.fill();[[-.32,.36],[.32,.28]].forEach(([a,b])=>K.circle(g,a*u,b*u,u*.3,K.rad(g,a*u-u*.1,b*u-u*.1,1,u*.32,['#ff8a9a','#e0203c','#9a0c22'])))},
  star(g,u){g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?u*.36:u*.8;g.lineTo(Math.cos(a)*r,Math.sin(a)*r+u*.05)}g.closePath();g.fillStyle=K.rad(g,-u*.2,-u*.2,1,u*.8,['#fff3b0','#ffd23f','#f0a500']);g.fill();
    K.circle(g,-u*.15,0,u*.06,'#5a3a00');K.circle(g,u*.15,0,u*.06,'#5a3a00');g.strokeStyle='#5a3a00';g.lineWidth=u*.05;g.beginPath();g.arc(0,u*.1,u*.12,.3,Math.PI-.3);g.stroke()},
  moon(g,u){K.circle(g,0,0,u*.6,K.rad(g,-u*.2,-u*.2,1,u*.6,['#fff6c9','#ffd96b']));K.circle(g,u*.28,-u*.18,u*.5,'#fffaf1');K.circle(g,-u*.62,u*.5,u*.06,'#ffd96b');K.circle(g,-u*.1,-u*.75,u*.05,'#ffd96b')}};
COV.memory={title:'Memory',poster:4.4,draw(g,W,H,t,S){
  K.fill(g,W,H,K.lin(g,0,0,W,H,['#33195a','#231043','#140829']));
  K.fill(g,W,H,K.rad(g,W*.7,H*.45,8,W*.6,['rgba(255,122,182,.25)','rgba(255,122,182,0)']));
  grain(g,W,H,1);K.stars(g,W,H*.7,S,34,'255,220,255',t);
  const L=['fish','moon','shroom','cherry','planet','star','shroom','fish','star','planet','cherry','moon'];
  const C=4,cw=38,ch=48,gap=7,x0=W-C*cw-(C-1)*gap-22,y0=(H-3*ch-2*gap)/2+4,cyc=8.6,p=t%cyc;
  const EV=[[0,2,.4,0],[0,7,2.2,1],[2,6,3.2,1],[4,9,4.2,1],[3,10,5.2,1]],close=6.9;
  const open=i=>{let o=0;for(const [a,b,ts,m] of EV){const k=i===a?ts:i===b?ts+.45:null;if(k==null)continue;let f=K.seg(p,k,k+.22);if(!m)f*=1-K.seg(p,1.75,1.97);else f*=1-K.seg(p,close+i*.04,close+.22+i*.04);o=Math.max(o,f)}return o};
  const matched=i=>EV.find(([a,b,ts,m])=>m&&(i===a||i===b)&&p>ts+.7&&p<close),shake=p>1.25&&p<1.7?Math.sin(p*60)*2.2*(1-K.seg(p,1.5,1.7)):0;
  let pairs=0,moves=0;for(const [a,b,ts,m] of EV){if(p>ts+.45)moves++;if(m&&p>ts+.7&&p<close)pairs++}
  L.forEach((ic,i)=>{const cx=x0+(i%C)*(cw+gap)+cw/2,cy=y0+Math.floor(i/C)*(ch+gap)+ch/2,o=open(i),sx=Math.abs(Math.cos(o*Math.PI)),face=o>.5,lift=Math.sin(o*Math.PI)*4,mt=matched(i);
    const wrong=(i===0||i===2)&&p>1.2&&p<1.75;g.save();g.translate(cx+(wrong?shake:0),cy-lift);g.rotate(((i*37)%7-3)*.006);
    g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.ellipse(2,ch/2+3+lift,cw*.5*Math.max(.3,sx),4,0,0,K.TAU);g.fill();g.scale(Math.max(.04,sx),1);
    if(mt){const pulse=.6+.4*Math.sin(t*5+i);g.shadowColor=`rgba(255,214,102,${pulse})`;g.shadowBlur=16}
    g.fillStyle=face?'#e8dccb':'#b8465f';K.rr(g,-cw/2,-ch/2+2.2,cw,ch,7);g.fill();g.shadowColor='transparent';
    if(face){g.fillStyle=K.lin(g,0,-ch/2,0,ch/2,['#fffaf1','#f3eadb']);K.rr(g,-cw/2,-ch/2,cw,ch,7);g.fill();g.strokeStyle=wrong?'rgba(230,60,80,.8)':mt?'#ffc23d':'rgba(120,90,160,.25)';g.lineWidth=mt||wrong?2:1;K.rr(g,-cw/2+2.5,-ch/2+2.5,cw-5,ch-5,5);g.stroke();MICON[ic](g,cw*.36)}
    else{g.fillStyle=K.lin(g,-cw/2,-ch/2,cw/2,ch/2,['#ff7ab6','#ff9a6b','#ffb13a']);K.rr(g,-cw/2,-ch/2,cw,ch,7);g.fill();g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1.2;K.rr(g,-cw/2+3,-ch/2+3,cw-6,ch-6,5);g.stroke();
      g.beginPath();g.moveTo(0,-11);g.lineTo(8,0);g.lineTo(0,11);g.lineTo(-8,0);g.closePath();g.stroke();g.fillStyle='rgba(255,255,255,.2)';g.fill();
      const sw=((t*.35+i*.11)%1.6)-.3;g.save();K.rr(g,-cw/2,-ch/2,cw,ch,7);g.clip();g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.moveTo(-cw+sw*cw*2,-ch);g.lineTo(-cw+sw*cw*2+10,-ch);g.lineTo(-cw+sw*cw*2-14,ch);g.lineTo(-cw+sw*cw*2-24,ch);g.fill();g.restore()}
    g.restore()});
  // sparkle burst as each pair is found
  for(const [a,b,ts,m] of EV){if(!m)continue;const f=K.seg(p,ts+.7,ts+1.3);if(f<=0||f>=1)continue;for(const i of [a,b]){const cx=x0+(i%C)*(cw+gap)+cw/2,cy=y0+Math.floor(i/C)*(ch+gap)+ch/2;
    for(let k=0;k<7;k++){const ang=k/7*K.TAU+i,d=10+f*26;g.save();g.translate(cx+Math.cos(ang)*d,cy+Math.sin(ang)*d);g.rotate(f*3);g.fillStyle=`rgba(255,${200+k*8},120,${1-f})`;g.beginPath();for(let q=0;q<8;q++){const r=q%2?1:3.6;g.lineTo(Math.cos(q*Math.PI/4)*r,Math.sin(q*Math.PI/4)*r)}g.fill();g.restore()}}}
  // pairs and moves, top left
  const pill=(x,label,val)=>{K.rr(g,x,16,70,24,12);g.fillStyle='rgba(20,8,40,.6)';g.fill();g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=1;g.stroke();K.text(g,label,x+10,31.5,{font:'700 8px Inter,sans-serif',fill:'rgba(255,255,255,.6)'});K.text(g,val,x+62,32,{font:'800 12px Inter,sans-serif',align:'right',fill:'#fff'})};
  pill(16,'PAIRS',pairs+'/6');pill(92,'MOVES',String(moves));
  calm(g,W,H,'bl','20,8,41',.8)}};

/* ================= 2048: glowing glass tiles on a night desk, real slides and merges ================= */
const T48={2:['#d9d2ff','#1d1830'],4:['#c3b4ff','#1d1830'],8:['#a98bff','#fff'],16:['#d276ff','#fff'],32:['#ff6fc5','#fff'],64:['#ff5c8f','#fff'],128:['#ff7a59','#fff'],256:['#ff9844','#fff'],512:['#ffb13a','#2a1600'],1024:['#ffc23d','#2a1600'],2048:['#ffe066','#2a1600']};
function slide48(tiles,dir){const at={},out=[];let score=0;tiles.forEach(t=>at[t.c+','+t.r]=t);
  for(let L=0;L<4;L++){const cells=[];for(let k=0;k<4;k++)cells.push([dir==='l'?k:dir==='r'?3-k:L,dir==='u'?k:dir==='d'?3-k:L]);let pos=0,last=null;
    for(const [c,r] of cells){const t=at[c+','+r];if(!t)continue;
      if(last&&last.v===t.v&&!last.m){last.m=1;last.nv=t.v*2;score+=t.v*2;out.push({id:t.id,v:t.v,nv:t.v,fc:c,fr:r,tc:last.tc,tr:last.tr,die:1});continue}
      const [tc,tr]=cells[pos++];last={id:t.id,v:t.v,nv:t.v,fc:c,fr:r,tc,tr,m:0};out.push(last)}}
  return {out,score,moved:out.some(m=>m.fc!==m.tc||m.fr!==m.tr)}}
COV['2048']={title:'2048',poster:3.1,draw(g,W,H,t,S){
  K.need('800 20px "Bricolage Grotesque"');
  if(!S.st){let tiles=[[0,0,4],[1,0,4],[2,0,8],[3,0,2],[0,1,16],[1,1,16],[2,1,32],[0,2,64],[1,2,32],[0,3,128],[1,3,64],[2,3,2]].map(([c,r,v],i)=>({id:i,c,r,v}));
    const r=K.rng(11),steps=[],first=tiles;let nid=100,score=1736;
    for(let n=0;n<7;n++){let best=null;for(const d of ['l','u','d','r']){const s=slide48(tiles,d);if(s.moved&&(!best||s.score>best.score))best=Object.assign(s,{d})}if(!best)break;
      const next=best.out.filter(m=>!m.die).map(m=>({id:m.id,c:m.tc,r:m.tr,v:m.nv})),empty=[];for(let c=0;c<4;c++)for(let rr=0;rr<4;rr++)if(!next.some(q=>q.c===c&&q.r===rr))empty.push([c,rr]);
      const [ec,er]=empty[Math.floor(r()*empty.length)],sp={id:nid++,c:ec,r:er,v:r()<.85?2:4};next.push(sp);score+=best.score;steps.push({out:best.out,sp,score,gain:best.score});tiles=next}
    S.st={first,steps,base:1736}}
  const {first,steps}=S.st,cyc=7.4,p=t%cyc,D=.78,t0=.5;
  // night desk with soft neon glows
  K.fill(g,W,H,K.lin(g,0,0,W,H,['#1f1a30','#141120','#0b0a12']));
  K.fill(g,W,H,K.rad(g,W*.78,H*.08,6,W*.55,['rgba(255,122,182,.28)','rgba(255,122,182,0)']));K.fill(g,W,H,K.rad(g,W*.98,H*.95,6,W*.5,['rgba(183,166,255,.24)','rgba(183,166,255,0)']));
  // drifting ghost tiles in the background
  for(let i=0;i<9;i++){const v=[2,4,8,16,32,64,128,256,512][i],x=((i*97+t*(4+i%3*2))%(W*.62))-10,y=H-((i*61+t*(6+i%4*2))%(H+50))+20,col=T48[v][0];g.save();g.translate(x,y);g.rotate(Math.sin(t*.3+i)*.3);g.globalAlpha=.09+.04*(i%3);
    K.rr(g,-12,-12,24,24,5);g.strokeStyle=col;g.lineWidth=1.4;g.stroke();K.text(g,String(v),0,4,{font:'800 9px "Bricolage Grotesque",Inter,sans-serif',align:'center',fill:col});g.restore()}
  grain(g,W,H,.8);
  const s=40,gap=6,B=4*s+5*gap,x0=W-B-24,y0=(H-B)/2;
  g.save();g.shadowColor='rgba(0,0,0,.65)';g.shadowBlur=22;g.shadowOffsetY=8;K.rr(g,x0,y0,B,B,12);g.fillStyle='#2c2a33';g.fill();g.restore();
  K.rr(g,x0,y0,B,B,12);g.fillStyle=K.lin(g,0,y0,0,y0+B,['#35323e','#26242c']);g.fill();g.strokeStyle='rgba(255,255,255,.1)';g.lineWidth=1;g.stroke();
  const cell=(c,r)=>[x0+gap+c*(s+gap)+s/2,y0+gap+r*(s+gap)+s/2];
  for(let c=0;c<4;c++)for(let r=0;r<4;r++){const [x,y]=cell(c,r);K.rr(g,x-s/2,y-s/2,s,s,7);g.fillStyle='#1d1c22';g.fill();g.fillStyle='rgba(0,0,0,.35)';K.rr(g,x-s/2,y-s/2,s,3,2);g.fill()}
  const tile=(x,y,v,sc,a)=>{if(sc<=0)return;const col=T48[v]||['#fff2b8','#2a1600'];g.save();g.translate(x,y);g.scale(sc,sc);g.globalAlpha=a==null?1:a;
    if(v>=64){g.shadowColor=col[0];g.shadowBlur=v>=256?20:12}K.rr(g,-s/2,-s/2+2.5,s,s-1,7);g.fillStyle=K.shade(col[0],.68);g.fill();g.shadowColor='transparent';
    K.rr(g,-s/2,-s/2,s,s-1.5,7);g.fillStyle=K.lin(g,0,-s/2,0,s/2,[K.shade(col[0],1.1),col[0],K.shade(col[0],.9)]);g.fill();
    g.fillStyle='rgba(255,255,255,.3)';K.rr(g,-s/2+3,-s/2+2,s-6,s*.3,5);g.fill();
    K.text(g,String(v),0,v>=1000?5:v>=100?6:7.5,{font:`800 ${v>=1000?13:v>=100?16:20}px "Bricolage Grotesque",Inter,sans-serif`,align:'center',fill:col[1]});g.restore()};
  const outro=K.seg(p,cyc-.55,cyc-.1),k=Math.floor((p-t0)/D),q=(p-t0)/D-k;
  let score=S.st.base;
  if(p<t0){first.forEach(m=>{const [x,y]=cell(m.c,m.r);tile(x,y,m.v,K.back(K.seg(p,0,.35)))})}
  else if(k>=steps.length){const last=steps[steps.length-1];score=last.score;
    const fin=last.out.filter(m=>!m.die).map(m=>({c:m.tc,r:m.tr,v:m.nv})).concat([last.sp]);fin.forEach(m=>{const [x,y]=cell(m.c,m.r);tile(x,y,m.v,1-K.ease(outro))})}
  else{const st=steps[k];score=st.score-st.gain*(q<.22?1:0);const sl=K.ease(K.seg(q,0,.22));
    // motion trails, then tiles
    st.out.forEach(m=>{if(sl>=1)return;const [ax,ay]=cell(m.fc,m.fr),[bx,by]=cell(m.tc,m.tr);if(ax===bx&&ay===by)return;for(let j=1;j<=3;j++){const f=Math.max(0,sl-j*.12);tile(K.lerp(ax,bx,f),K.lerp(ay,by,f),m.v,1,.12)}});
    st.out.forEach(m=>{const [ax,ay]=cell(m.fc,m.fr),[bx,by]=cell(m.tc,m.tr),x=K.lerp(ax,bx,sl),y=K.lerp(ay,by,sl);if(m.die&&sl>=1)return;
      const merged=m.m&&sl>=1,pop=merged?1+.22*Math.sin(K.seg(q,.22,.45)*Math.PI):1;tile(x,y,merged?m.nv:m.v,pop)});
    const [sx,sy]=cell(st.sp.c,st.sp.r);if(q>.3)tile(sx,sy,st.sp.v,K.back(K.seg(q,.3,.55)));
    // sparks and score pops for merges
    st.out.forEach(m=>{if(!m.m)return;const f=K.seg(q,.22,.75);if(f<=0||f>=1)return;const [x,y]=cell(m.tc,m.tr),col=(T48[m.nv]||T48[2048])[0];
      for(let j=0;j<10;j++){const a=j/10*K.TAU+m.id,d=s*.45+f*24;g.fillStyle=col;g.globalAlpha=1-f;g.fillRect(x+Math.cos(a)*d-1.5,y+Math.sin(a)*d-1.5,3,3)}g.globalAlpha=1;
      });
    const gf=K.seg(q,.22,.9);if(st.gain&&gf>0&&gf<1)K.text(g,'+'+st.gain,112,45-gf*16,{font:'800 14px "Bricolage Grotesque",Inter,sans-serif',fill:`rgba(255,194,61,${1-gf})`})}
  // score badge, top left, like the game
  K.rr(g,16,16,84,38,10);g.fillStyle='rgba(44,42,51,.85)';g.fill();g.strokeStyle='rgba(255,255,255,.1)';g.lineWidth=1;g.stroke();
  K.text(g,'SCORE',58,29,{font:'800 7.5px Inter,sans-serif',align:'center',fill:'#9aa3c0'});K.text(g,String(score).replace(/\B(?=(\d{3})+(?!\d))/g,','),58,47,{font:'800 15px "Bricolage Grotesque",Inter,sans-serif',align:'center',fill:'#fff'});
  calm(g,W,H,'bl','11,10,18',.85)}};

/* ================= 4 IN A ROW: a standing frame in a playroom, discs drop, win, then the slider lets them fall ================= */
function c4Disc(g,x,y,r,red){K.circle(g,x,y,r,K.rad(g,x-r*.35,y-r*.4,1,r*1.1,red?['#ff9aa8','#ef3e5c','#a3122f']:['#fff6b0','#ffd23f','#c99400']));
  g.strokeStyle=red?'rgba(120,0,25,.55)':'rgba(140,95,0,.55)';g.lineWidth=r*.12;g.beginPath();g.arc(x,y,r*.64,0,K.TAU);g.stroke();
  g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=r*.1;g.beginPath();g.arc(x,y,r*.82,Math.PI*1.1,Math.PI*1.55);g.stroke()}
COV.connect4={poster:5.5,draw(g,W,H,t,S){
  const top=H-34;
  K.fill(g,W,H,K.lin(g,0,0,0,H,['#4c2272','#381758']));
  for(let y=10,row=0;y<top;y+=20,row++)for(let x=(row%2)*11+4;x<W;x+=22)K.circle(g,x,y,1.8,'rgba(255,220,255,.07)');
  K.fill(g,W,H,K.rad(g,W*.68,H*.15,8,W*.6,['rgba(255,214,160,.25)','rgba(255,214,160,0)']));
  // bunting
  const bt=(x,y)=>14+Math.sin(x*.02)*2;g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=1;g.beginPath();for(let x=0;x<=W;x+=8)g.lineTo(x,bt(x)+Math.sin(x/W*Math.PI)*8);g.stroke();
  ['#ef3e5c','#ffd23f','#3b6cf0','#7ee0b0'].forEach((c,i)=>{for(let x=10+i*24;x<W;x+=96){const y=bt(x)+Math.sin(x/W*Math.PI)*8,sw=Math.sin(t*2+x)*.08;g.save();g.translate(x,y);g.rotate(sw);g.fillStyle=c;g.beginPath();g.moveTo(-7,0);g.lineTo(7,0);g.lineTo(0,13);g.closePath();g.fill();g.restore()}});
  planks(g,0,top,W,H-top,'#b5763e','#8a5428',17,6);g.fillStyle='rgba(255,230,190,.25)';g.fillRect(0,top,W,1.2);
  const C=7,R=6,s=24,fw=C*s+12,fh=R*s+12,fx=W-fw-30,fy=top-fh-14,cx0=fx+6,cy0=fy+6;
  const cyc=8.2,p=t%cyc;
  const moves=[[3,'r'],[4,'y'],[4,'r'],[5,'y'],[5,'r'],[6,'y'],[5,'r'],[6,'y'],[6,'r'],[2,'y'],[6,'r']],hgt=Array(C).fill(0),placed=[];
  moves.forEach(([c,col],i)=>{placed.push([c,hgt[c]++,col==='r',.45+i*.42])});
  const winT=.45+10*.42+.45,rel=K.seg(p,winT+1.5,winT+2.3);
  // feet and the frame's side, drawn behind the discs' front
  g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(fx+fw/2+6,top+4,fw*.62,6,0,0,K.TAU);g.fill();
  [[fx-8,fx+18],[fx+fw-18,fx+fw+8]].forEach(([a,b])=>{g.fillStyle=K.lin(g,0,fy+fh-30,0,top+2,['#2b4fd0','#1a3392']);g.beginPath();g.moveTo(a+12,fy+fh-30);g.lineTo(b-12,fy+fh-30);g.lineTo(b,top+3);g.lineTo(a,top+3);g.closePath();g.fill()});
  // discs, behind the face of the frame
  g.save();g.beginPath();g.rect(0,0,W,top);g.clip();
  const winSet=new Set(['3,0','4,1','5,2','6,3']);
  for(const [c,row,red,st] of placed){const f=K.seg(p,st,st+.38);if(!f)continue;const tx=cx0+c*s+s/2,ty=cy0+(R-1-row)*s+s/2,fall=rel*rel*(H+60)*(1+row*.12);
    const y=K.lerp(fy-18,ty,K.bounce(f))+fall;c4Disc(g,tx,y,s*.4,red)}
  // the next disc waits above the frame, sliding over to its column
  const nx=placed.findIndex(([, , ,st])=>p<st);if(nx>=0){const [c,,red,st]=placed[nx],pc=nx?placed[nx-1][0]:3,f=K.ease(K.seg(p,st-.3,st-.05));c4Disc(g,cx0+K.lerp(pc,c,f)*s+s/2,fy-18+Math.sin(t*4)*1.5,s*.4,red)}
  g.restore();
  // frame face with holes, plus depth on the right
  g.fillStyle='#1a3392';g.beginPath();g.moveTo(fx+fw,fy+3);g.lineTo(fx+fw+7,fy+8);g.lineTo(fx+fw+7,fy+fh+4);g.lineTo(fx+fw,fy+fh);g.closePath();g.fill();
  g.save();g.beginPath();K.rr(g,fx,fy,fw,fh,9);for(let c=0;c<C;c++)for(let r=0;r<R;r++){const x=cx0+c*s+s/2,y=cy0+r*s+s/2;g.moveTo(x+s*.42,y);g.arc(x,y,s*.42,0,K.TAU,true)}
  g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=14;g.shadowOffsetY=5;g.fillStyle=K.lin(g,fx,fy,fx+fw,fy+fh,['#4d7cff','#3b6cf0','#2447c4']);g.fill('evenodd');g.restore();
  for(let c=0;c<C;c++)for(let r=0;r<R;r++){const x=cx0+c*s+s/2,y=cy0+r*s+s/2;g.lineWidth=1.6;g.strokeStyle='rgba(10,20,80,.5)';g.beginPath();g.arc(x,y,s*.43,Math.PI*1.05,Math.PI*1.95);g.stroke();g.strokeStyle='rgba(180,205,255,.45)';g.beginPath();g.arc(x,y,s*.43,Math.PI*.1,Math.PI*.9);g.stroke()}
  g.fillStyle='rgba(255,255,255,.18)';K.rr(g,fx+4,fy+2,fw-8,3,1.5);g.fill();
  // winning four: glowing rings, a line and confetti, before the release
  const win=K.seg(p,winT,winT+.3)*(1-rel);if(win>0){const pts=[[3,0],[4,1],[5,2],[6,3]].map(([c,r])=>[cx0+c*s+s/2,cy0+(R-1-r)*s+s/2]);
    pts.forEach(([x,y],i)=>{g.save();g.globalAlpha=win;g.shadowColor='#fff';g.shadowBlur=12;g.strokeStyle=`rgba(255,255,255,${.7+.3*Math.sin(t*8+i)})`;g.lineWidth=2.4;g.beginPath();g.arc(x,y,s*.47,0,K.TAU);g.stroke();g.restore()});
    g.save();g.globalAlpha=win*.9;g.strokeStyle='#fff';g.lineWidth=3;g.lineCap='round';g.shadowColor='#ffd23f';g.shadowBlur=12;g.beginPath();g.moveTo(...pts[0]);g.lineTo(pts[0][0]+(pts[3][0]-pts[0][0])*K.seg(p,winT,winT+.4),pts[0][1]+(pts[3][1]-pts[0][1])*K.seg(p,winT,winT+.4));g.stroke();g.restore();
    const cf=K.seg(p,winT,winT+1.6),rc=K.rng(9);for(let i=0;i<26;i++){const a=-Math.PI/2+(rc()-.5)*2.4,v=60+rc()*90,x=pts[1][0]+Math.cos(a)*v*cf,y=pts[1][1]+Math.sin(a)*v*cf+cf*cf*120;g.save();g.globalAlpha=win*(1-cf);g.translate(x,y);g.rotate(cf*8+i);g.fillStyle=['#ef3e5c','#ffd23f','#7ee0b0','#fff'][i%4];g.fillRect(-3,-1.5,6,3);g.restore()}}
  calm(g,W,H,'l','40,14,64',.75)}};

/* ================= NUMBER MATCH: a notepad on the desk, pairs ringed and crossed out in biro ================= */
COV.numbermatch={poster:5.6,draw(g,W,H,t,S){
  K.need('700 22px Caveat');
  planks(g,0,0,W,H,'#a86c3a','#8e5a2e',38,14);K.fill(g,W,H,K.rad(g,W*.3,H*.3,10,W*.8,['rgba(255,220,170,.2)','rgba(255,220,170,0)']));
  const G=[[4,4,9,5,7,3,5,2,8],[6,6,4,6,9,9,7,7,2],[3,8,3,2,1,5,2,6,3],[1,5,7,4,9]];
  const PR=[[[0,0],[0,1]],[[1,4],[1,5]],[[0,5],[1,6]],[[0,8],[1,8]],[[1,0],[1,1]],[[1,2],[1,3]],[[1,7],[2,8]]];
  const cyc=8,p=t%cyc,ps=i=>.4+i*.62,clr=K.seg(p,5.0,5.35),up=K.ease(K.seg(p,5.45,5.85)),fade=1-K.seg(p,7.3,7.8),back=K.seg(p,7.8,8);
  const cw=24,rh=26,px=18,py=42,pw=9*cw+24,ph=4*rh+16;
  // score stickers like the game
  let score=0;PR.forEach((_,i)=>{if(p>ps(i)+.35)score+=1});if(p>5.35)score+=10;score*=fade>0?1:0;
  [['SCORE','#ffe08a',String(score)],['STAGE','#a8f0d0','1'],['BEST','#ffb3c1','17']].forEach(([l,c,v],i)=>{const x=px+i*78,w=72;g.save();g.translate(x,12);g.rotate((i-1)*.02);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(2,3,w,24);g.fillStyle=c;g.fillRect(0,0,w,24);
    g.fillStyle='rgba(255,255,255,.35)';g.fillRect(0,0,w,3);K.text(g,l,6,18,{font:'800 7.5px Inter,sans-serif',fill:'rgba(40,30,20,.6)'});K.text(g,v,w-7,19,{font:'700 18px Caveat,"Patrick Hand",cursive',align:'right',fill:'#2a2a3a'});g.restore()});
  // notepad
  g.save();g.translate(px,py);g.rotate(-.012);g.shadowColor='rgba(40,15,0,.45)';g.shadowBlur=12;g.shadowOffsetY=4;g.fillStyle='#fbf7ec';g.fillRect(0,0,pw,ph);g.shadowColor='transparent';
  g.strokeStyle='rgba(120,150,200,.18)';g.lineWidth=.7;for(let c=0;c<=9;c++){g.beginPath();g.moveTo(16+c*cw,6);g.lineTo(16+c*cw,ph-6);g.stroke()}for(let r=0;r<=4;r++){g.beginPath();g.moveTo(16,8+r*rh);g.lineTo(pw-8,8+r*rh);g.stroke()}
  for(let r=0;r<4;r++)K.circle(g,7,8+r*rh+rh/2,2.6,'#e2a8a0');grain(g,pw,ph,.6);
  const pos=(r,c)=>{let rr=r;if(r>=2)rr=r-up;return [16+c*cw+cw/2,8+rr*rh+rh/2]};
  const gone=(r,c)=>PR.findIndex(pr=>pr.some(([a,b])=>a===r&&b===c));
  g.save();g.beginPath();g.rect(0,4,pw,ph-8);g.clip();
  G.forEach((row,r)=>row.forEach((v,c)=>{if(r===1&&up>=1)return;const [x,y]=pos(r,c),k=gone(r,c),off=k>=0?K.seg(p,ps(k)+.35,ps(k)+.5):0,ra=r===1?1-up:1;
    const hl=k>=0?K.seg(p,ps(k)+(PR[k][0][0]===r&&PR[k][0][1]===c?0:.15),ps(k)+.12+(PR[k][0][0]===r&&PR[k][0][1]===c?0:.15))*(1-off):0;
    g.save();g.globalAlpha=fade*ra*(r===1&&clr>0?1-clr*.6:1);if(hl>0){K.circle(g,x,y-1,11*K.back(hl),'rgba(255,214,61,.6)')}
    K.text(g,String(v),x,y+7,{font:'700 21px Caveat,"Patrick Hand",cursive',align:'center',fill:off>0?`rgba(${K.lerp(43,170,off)|0},${K.lerp(79,170,off)|0},${K.lerp(168,180,off)|0},1)`:'#2b4fa8'});
    if(off>0){g.strokeStyle='rgba(43,79,168,.75)';g.lineWidth=1.6;g.lineCap='round';g.beginPath();g.moveTo(x-6,y+5);g.lineTo(x-6+12*off,y+5-12*off);g.stroke()}g.restore()}));
  if(clr>0&&up<1){g.save();g.globalAlpha=(1-up)*.55;g.fillStyle='#7cf0c5';const [ax,ay]=pos(1,0);g.fillRect(ax-cw/2,ay-8,9*cw*clr,15);g.restore()}
  g.restore();
  if(p>5.3&&p<6.6){const f=K.seg(p,5.3,6.6);K.text(g,'+10 row!',pw-44,8+rh*1.5-f*18,{font:'700 20px Caveat,"Patrick Hand",cursive',align:'center',fill:`rgba(214,60,90,${1-f*f})`})}
  g.restore();
  // the pen, hovering over whatever is being crossed out
  let tgt=[px+pw+34,py+4];PR.forEach((pr,i)=>{if(p>ps(i)-.1&&p<ps(i)+.55){const [r,c]=p<ps(i)+.25?pr[0]:pr[1];tgt=[px+16+c*cw+cw/2+4,py+8+r*rh+rh/2-2]}});
  if(!S.pen)S.pen=tgt.slice();S.pen[0]+=(tgt[0]-S.pen[0])*.25;S.pen[1]+=(tgt[1]-S.pen[1])*.25;
  g.save();g.translate(S.pen[0],S.pen[1]);g.rotate(-.6);g.fillStyle='rgba(30,10,0,.25)';g.beginPath();g.ellipse(18,54,4,40,0,0,K.TAU);g.fill();
  g.fillStyle='#2b2b2b';g.beginPath();g.moveTo(0,0);g.lineTo(-2,7);g.lineTo(2,7);g.fill();g.fillStyle='#d6d9de';g.beginPath();g.moveTo(-2,7);g.lineTo(-3.8,14);g.lineTo(3.8,14);g.lineTo(2,7);g.fill();
  g.fillStyle=K.lin(g,-4,0,4,0,['#1e3c8a','#3b63c9','#1e3c8a']);K.rr(g,-4,14,8,60,2);g.fill();g.fillStyle='#e8eaee';g.fillRect(3.6,26,1.8,26);g.restore();
  calm(g,W,H,'br','40,20,6',.85);K.vignette(g,W,H,.3)}};

/* ================= RETRO ARCADE ================= */
function seg7(g,x,y,h,str,on,off){const w=h*.52,t=h*.13,SEG={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcdfg'};
  const P={a:[0,0,1,0],b:[1,0,1,.5],c:[1,.5,1,1],d:[0,1,1,1],e:[0,.5,0,1],f:[0,0,0,.5],g:[0,.5,1,.5]};
  [...str].forEach((ch,i)=>{const ox=x+i*(w+h*.22),lit=SEG[ch]||'';for(const k in P){const [x0,y0,x1,y1]=P[k],L=lit.includes(k);g.strokeStyle=L?on:off;g.lineWidth=t;g.lineCap='round';if(L){g.shadowColor=on;g.shadowBlur=6}g.beginPath();g.moveTo(ox+x0*w+(x0===x1?0:t*.7),y+y0*h+(y0===y1?0:t*.7));g.lineTo(ox+x1*w-(x0===x1?0:t*.7),y+y1*h-(y0===y1?0:t*.7));g.stroke();g.shadowBlur=0}})}
function seaMine(g,x,y,r,t,blink){g.save();g.translate(x,y);
  g.strokeStyle='#0c0f14';g.lineCap='round';for(let i=0;i<8;i++){const a=i/8*K.TAU+.2;g.lineWidth=r*.28;g.beginPath();g.moveTo(Math.cos(a)*r*.6,Math.sin(a)*r*.6);g.lineTo(Math.cos(a)*r*1.32,Math.sin(a)*r*1.32);g.stroke();
    K.circle(g,Math.cos(a)*r*1.34,Math.sin(a)*r*1.34,r*.19,'#2a3140')}
  K.circle(g,0,0,r,K.rad(g,-r*.35,-r*.4,r*.1,r*1.1,['#7d8796','#2b313c','#07090c']));
  K.circle(g,-r*.34,-r*.36,r*.2,'rgba(255,255,255,.55)');
  const b=blink?(.5+.5*Math.sin(t*8)):0;K.circle(g,r*.25,r*.2,r*.22,`rgba(255,${60+80*b},${50+40*b},${.6+.4*b})`);if(b>.5){g.shadowColor='#ff4040';g.shadowBlur=10;K.circle(g,r*.25,r*.2,r*.12,'#ffd0c0');g.shadowBlur=0}
  g.restore()}
COV.minesweeper={poster:3.6,draw(g,W,H,t,S){
  // steel bunker: riveted navy plate, hazard stripes, LED counter, and a board that floods open
  K.fill(g,W,H,K.lin(g,0,0,W,H,['#16233a','#0d1626','#070c16']));
  g.strokeStyle='rgba(120,160,220,.06)';g.lineWidth=1;for(let x=0;x<W;x+=48){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}for(let y=0;y<H;y+=48){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
  for(let x=4;x<W;x+=48)for(let y=4;y<H;y+=48){K.circle(g,x,y,1.4,'rgba(160,190,230,.14)')}
  K.fill(g,W,H,K.rad(g,W*.72,H*.48,10,W*.55,['rgba(90,150,255,.22)','rgba(90,150,255,0)']));
  // hazard band along the top
  g.save();g.beginPath();g.rect(0,0,W,9);g.clip();g.fillStyle='#f3a51d';g.fillRect(0,0,W,9);g.fillStyle='#111';for(let x=-20;x<W+20;x+=16){g.beginPath();g.moveTo(x,9);g.lineTo(x+8,0);g.lineTo(x+16,0);g.lineTo(x+8,9);g.fill()}g.restore();
  g.fillStyle='rgba(0,0,0,.4)';g.fillRect(0,9,W,2);
  // the board: real flood fill from the tapped square
  const C=8,R=7,cs=22.5,bw=C*cs,bh=R*cs,x0=W-bw-20,y0=(H-bh)/2+6;
  if(!S.ms){const mines=[[0,0],[5,0],[7,1],[1,4],[7,4],[2,6],[6,6]],M=new Set(mines.map(([c,r])=>c+','+r));
    const num=(c,r)=>{let k=0;for(let dc=-1;dc<=1;dc++)for(let dr=-1;dr<=1;dr++)if((dc||dr)&&M.has((c+dc)+','+(r+dr)))k++;return k};
    const D={},q=[[3,3,0]];D['3,3']=0;while(q.length){const [c,r,d]=q.shift();if(num(c,r))continue;for(let dc=-1;dc<=1;dc++)for(let dr=-1;dr<=1;dr++){const nc=c+dc,nr=r+dr,k=nc+','+nr;if(nc<0||nr<0||nc>=C||nr>=R||k in D||M.has(k))continue;D[k]=d+1;q.push([nc,nr,d+1])}}
    S.ms={mines,M,num,D}}
  const {mines,M,num,D}=S.ms,cyc=6.4,p=t%cyc,close=K.seg(p,5.7,6.3);
  // frame
  g.save();g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=18;g.shadowOffsetY=6;K.rr(g,x0-9,y0-9,bw+18,bh+18,10);g.fillStyle='#1a2436';g.fill();g.restore();
  K.rr(g,x0-9,y0-9,bw+18,bh+18,10);g.strokeStyle='rgba(150,180,230,.25)';g.lineWidth=1.2;g.stroke();
  K.rr(g,x0-3,y0-3,bw+6,bh+6,6);g.fillStyle='#0b111c';g.fill();
  const cols={1:'#6fb4ff',2:'#7ee08a',3:'#ff7a7a',4:'#c98bff'};
  for(let c=0;c<C;c++)for(let r=0;r<R;r++){const k=c+','+r,x=x0+c*cs,y=y0+r*cs,d=D[k];
    const ot=d==null?99:.7+d*.13,o=K.seg(p,ot,ot+.18)*(1-K.seg(p,5.7+((c+r)%5)*.06,5.9+((c+r)%5)*.06));
    if(o<1){const sc=1-o*.25;g.save();g.translate(x+cs/2,y+cs/2);g.scale(sc,sc);g.globalAlpha=1-o;
      K.rr(g,-cs/2+1.2,-cs/2+1.2,cs-2.4,cs-2.4,4);g.fillStyle=K.lin(g,0,-cs/2,0,cs/2,['#5a7397','#3c5274','#2e405c']);g.fill();
      g.fillStyle='rgba(255,255,255,.22)';K.rr(g,-cs/2+2.5,-cs/2+2,cs-5,2,1);g.fill();g.fillStyle='rgba(0,0,0,.3)';K.rr(g,-cs/2+2.5,cs/2-3.6,cs-5,1.6,1);g.fill();g.restore()}
    if(o>0){const n=num(c,r);g.save();g.globalAlpha=o;K.rr(g,x+1.2,y+1.2,cs-2.4,cs-2.4,3);g.fillStyle='#1c2738';g.fill();g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1;g.stroke();
      if(n){const pop=1+.35*Math.sin(K.seg(p,ot+.1,ot+.4)*Math.PI);g.translate(x+cs/2,y+cs/2+.5);g.scale(pop,pop);K.text(g,String(n),0,5.5,{font:'800 15px "Chakra Petch",Inter,sans-serif',align:'center',fill:cols[n],glow:cols[n],gb:6})}g.restore()}}
  // dust from the opening ripple
  for(const k in D){const d=D[k],ot=.7+d*.13,f=K.seg(p,ot,ot+.5);if(f<=0||f>=1||d%2)continue;const [c,r]=k.split(',').map(Number);for(let i=0;i<3;i++){const a=(c*7+r*3+i*2.1),x=x0+c*cs+cs/2+Math.cos(a)*f*14,y=y0+r*cs+cs/2+Math.sin(a)*f*14-f*6;g.fillStyle=`rgba(170,200,255,${.6*(1-f)})`;g.fillRect(x,y,1.6,1.6)}}
  // the tap
  const tap=K.seg(p,.3,.75);if(tap>0&&tap<1){const x=x0+3.5*cs,y=y0+3.5*cs;g.save();g.globalAlpha=1-tap;K.circle(g,x,y,5+tap*26,null,'#ffd166',2.2);g.restore()}
  // flags planted on mines touching the open area, one by one
  const edgeAll=mines.filter(([c,r])=>{for(let dc=-1;dc<=1;dc++)for(let dr=-1;dr<=1;dr++)if(((c+dc)+','+(r+dr)) in D)return true;return false});
  const edge=edgeAll.slice(0,4);
  edge.forEach(([c,r],i)=>{const f=K.seg(p,2.2+i*.32,2.5+i*.32)*(1-close);if(f<=0)return;const x=x0+c*cs+cs/2,y=y0+r*cs+cs/2+7,sc=K.back(Math.min(1,f));
    g.save();g.translate(x,y);g.scale(sc,sc);g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(1,1,6,1.8,0,0,K.TAU);g.fill();g.fillStyle='#d9dee6';g.fillRect(-.8,-15,1.6,15);
    g.fillStyle='#ff4d4d';g.beginPath();g.moveTo(.8,-15);for(let j=0;j<=8;j++){const u=j/8;g.lineTo(.8+u*9,-15+Math.sin(t*6+u*3+i)*1.2*u)}for(let j=8;j>=0;j--){const u=j/8;g.lineTo(.8+u*9,-8.4+Math.sin(t*6+u*3+i+.4)*1.2*u)}g.closePath();g.fill();
    g.fillStyle='rgba(255,255,255,.3)';g.fillRect(.8,-14.6,8,1.2);g.fillStyle='#8b96a6';g.fillRect(-4,-1.2,8,2.2);g.restore()});
  // one mine shows itself under the scanner
  const scan=K.seg(p,3.9,4.2)*(1-K.seg(p,5.5,5.7)),[mc,mr]=edgeAll[4]||mines.find(([c,r])=>!edge.some(e=>e[0]===c&&e[1]===r));
  if(scan>0){const x=x0+mc*cs+cs/2,y=y0+mr*cs+cs/2;g.save();g.globalAlpha=scan;K.rr(g,x-cs/2+1.2,y-cs/2+1.2,cs-2.4,cs-2.4,3);g.fillStyle='#3a1418';g.fill();
    K.circle(g,x,y,cs*.9,K.rad(g,x,y,1,cs*.9,['rgba(255,80,80,.45)','rgba(255,80,80,0)']));seaMine(g,x,y,6.2*K.back(scan),t,true);g.restore()}
  // LED panel, top left above the title
  const px=16,py=24;g.save();g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=10;K.rr(g,px,py,124,50,9);g.fillStyle='#1b2638';g.fill();g.restore();
  K.rr(g,px,py,124,50,9);g.strokeStyle='rgba(150,180,230,.22)';g.lineWidth=1;g.stroke();
  K.rr(g,px+7,py+7,62,36,5);g.fillStyle='#080303';g.fill();K.text(g,'MINES',px+12,py+15,{font:'700 6.5px Inter,sans-serif',fill:'rgba(120,200,150,.65)'});
  const flagged=edge.filter((e,i)=>p>2.4+i*.32&&close<1).length;seg7(g,px+13,py+20,16,String(7-flagged).padStart(3,'0'),'#ff3b30','rgba(255,59,48,.1)');
  const bx=px+96,by=py+25;K.circle(g,bx,by,15,K.rad(g,bx-4,by-5,2,16,['#ffe28a','#f3b21d','#a86a00']));g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1;g.stroke();
  const lost=scan>.5;g.fillStyle='#3a2400';K.circle(g,bx-4.5,by-3,1.7,'#3a2400');K.circle(g,bx+4.5,by-3,1.7,'#3a2400');g.strokeStyle='#3a2400';g.lineWidth=1.6;g.beginPath();if(lost){g.ellipse(bx,by+5,3,2.4,0,0,K.TAU)}else{g.arc(bx,by+2,5.5,.2*Math.PI,.8*Math.PI)}g.stroke();
  // calm bottom-left for the title
  const sc=g.createRadialGradient(0,H,10,0,H,W*.52);sc.addColorStop(0,'rgba(5,9,16,.85)');sc.addColorStop(1,'rgba(5,9,16,0)');g.fillStyle=sc;g.fillRect(0,0,W,H);
  K.vignette(g,W,H,.35)}};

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
COV.jetdash=imgCov('jetdash','#2f3770');
COV.quackers=imgCov('quackers','#5fc4f0');
COV.digdrop=imgCov('digdrop','#6a3c1c');
COV.slicerush=imgCov('slicerush','#6e3c1c');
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

COV.darts=imgCov('darts','#07090f');
COV.prospect=imgCov('prospect','#1a1430');COV.boardhoops=imgCov('boardhoops','#2a1a0e');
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
COV.spinshot=imgCov('spinshot','#0c1838');
COV.mugshots=imgCov('mugshots','#6b3f1e');
COV.railrush=imgCov('railrush','#2f9cf2');
COV.blobfeast=imgCov('blobfeast','#e6ebf0');
COV.starsigns=imgCov('starsigns','#2c1a4d');COV.rodsbingo=imgCov('rodsbingo','#8e1836');COV.shortfuse=imgCov('shortfuse','#1b1216');COV.poppatrol=imgCov('poppatrol','#6cc04a');
COV.skywaddle=imgCov('skywaddle','#8fd0f6');
COV.stowaway=imgCov('stowaway','#03050c');
COV.bannerwar=imgCov('bannerwar','#7fb0e0');
COV.wayfarer=imgCov('wayfarer','#c9a86c');
COV.sandsteel=imgCov('sandsteel','#c98a4a');
COV.erasiege=imgCov('erasiege','#6aa4d8');
COV.inklegion=imgCov('inklegion','#e9dcbc');
COV.grainfall=imgCov('grainfall','#10121a');
COV.gotcha=imgCov('gotcha','#c04dff');
COV.ninenations=imgCov('ninenations','#efe2c2');

})();
