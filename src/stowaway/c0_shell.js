const GAME='stowaway';
/* ---- shared shell for the new arcade games: menus, banner, toast, canvas sizing, saves ---- */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rand=(a,b)=>a+Math.random()*(b-a),irand=(a,b)=>Math.floor(rand(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
const TAU=Math.PI*2,dist=(a,b,c,d)=>Math.hypot(c-a,d-b);
const SAVE={get(k,d){try{const v=localStorage.getItem('eg.'+GAME+'.'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('eg.'+GAME+'.'+k,JSON.stringify(v))}catch(e){}}};
const sfx=n=>{try{RG.sfx(n)}catch(e){}},buzz=m=>{try{RG.buzz(m)}catch(e){}};
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
let _bt=0;function banner(t,sub,ms){const b=$('#banner');b.innerHTML=esc(t)+(sub?`<small>${esc(sub)}</small>`:'');b.classList.add('in');clearTimeout(_bt);_bt=setTimeout(()=>b.classList.remove('in'),ms||1300)}
let _tt=0;function toast(t,ms){const b=$('#toast');b.textContent=t;b.classList.add('in');clearTimeout(_tt);_tt=setTimeout(()=>b.classList.remove('in'),ms||2600)}
function openOv(html){const o=$('#ov');o.querySelector('.sh').innerHTML=html;o.hidden=false;return o}
function closeOv(){$('#ov').hidden=true}
function seg(id,opts,cur,on){return`<div class="seg" id="${id}">${opts.map(([v,l])=>`<button data-v="${v}" aria-pressed="${v===cur}">${l}</button>`).join('')}</div>`}
function bindSeg(id,on){$$('#'+id+' button').forEach(b=>b.onclick=()=>{$$('#'+id+' button').forEach(x=>x.setAttribute('aria-pressed',x===b));sfx('tap');on(b.dataset.v)})}
const DIFF=[['easy','Easy'],['normal','Normal'],['hard','Hard']];
/* a canvas that fills #stage at device resolution; draw in CSS pixels */
function stageCanvas(cv,onResize){const ctx=cv.getContext('2d');const S={cv,ctx,W:0,H:0,dpr:1};
  const fit=()=>{const r=cv.getBoundingClientRect(),d=Math.min(1.75,window.devicePixelRatio||1);S.W=Math.max(1,r.width);S.H=Math.max(1,r.height);S.dpr=d;cv.width=Math.round(S.W*d);cv.height=Math.round(S.H*d);ctx.setTransform(d,0,0,d,0,0);onResize&&onResize(S)};
  new ResizeObserver(fit).observe(cv);fit();return S}
/* pointer helper: gives CSS-pixel positions relative to the canvas */
function pointer(cv,h){const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);h.down&&h.down(...pos(e),e)});
  cv.addEventListener('pointermove',e=>h.move&&h.move(...pos(e),e));
  cv.addEventListener('pointerup',e=>h.up&&h.up(...pos(e),e));cv.addEventListener('pointercancel',e=>h.up&&h.up(...pos(e),e))}
function rr(g,x,y,w,h,r){g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h)}
function circle(g,x,y,r,f,s,lw){g.beginPath();g.arc(x,y,Math.max(0,r),0,TAU);if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=lw||1;g.stroke()}}
function shade(hex,k){const n=parseInt(hex.slice(1),16);let r=n>>16,g2=n>>8&255,b=n&255;const f=v=>Math.round(clamp(k<1?v*k:v+(255-v)*(k-1),0,255));return'#'+((1<<24)+(f(r)<<16)+(f(g2)<<8)+f(b)).toString(16).slice(1)}
const reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;

