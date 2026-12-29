/* ---------- helpers ---------- */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const A=$('#app');
const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),hyp=Math.hypot;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const angD=(a,b)=>{let d=a-b;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d};
const sfx=n=>{try{RG.sfx(n)}catch(e){}},vib=ms=>{try{RG.buzz(ms)}catch(e){}};
let toastT;function toast(t){let d=$('.toast');if(!d){d=document.createElement('div');d.className='toast';d.setAttribute('role','status');document.body.appendChild(d)}d.textContent=t;clearTimeout(toastT);toastT=setTimeout(()=>d.remove(),2600)}
/* a panel over the page. cls 'keep' cannot be tapped away */
function sheet(html,cls){closeSheet();const d=document.createElement('div');d.className='ov '+(cls||'');d.innerHTML=`<div class="box" role="dialog" aria-modal="true">${html}</div>`;document.body.appendChild(d);d.addEventListener('click',e=>{if(e.target.closest('[data-x]')||e.target===d&&!/keep/.test(cls||'')){closeSheet();d.onx&&d.onx()}});const b=$('button',d);b&&b.focus({preventScroll:true});return d}
function closeSheet(){$$('.ov').forEach(o=>o.remove())}
const FACE={};let AUTO=0;/* AUTO: nobody at the controls, for tests and for showing off on the title screen */
