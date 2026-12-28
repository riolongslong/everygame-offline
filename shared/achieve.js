/* EveryGame Offline — achievements and best scores, shared by every game.
   A game calls:
     EGA.define('noggin','Noggin League',[{id:'first',n:'First win',d:'Win any match',c:50}, …])
     EGA.unlock('noggin','first')          -> shows the trophy banner once and pays the chips
     EGA.best('noggin','goals',7)          -> true when it beats the stored best (EGA.best(g,k,v,true) for lower-is-better)
   Everything is kept on this device. The hub reads the same keys for its trophy shelf. */
(function(){
if(window.EGA)return;
const KD='eg.ach.defs',KU='eg.ach',KB='eg.best';
const rd=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v&&typeof v==='object'?v:d}catch(e){return d}};
const wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let queue=[],busy=false;

function define(game,title,list){const D=rd(KD,{});D[game]={t:title,l:list.map(a=>({id:a.id,n:a.n,d:a.d,c:a.c|0,h:a.h?1:0}))};wr(KD,D);return EGA}
function has(game,id){const U=rd(KU,{});return!!(U[game]&&U[game][id])}
function unlock(game,id){
  const U=rd(KU,{}),g=U[game]||(U[game]={});if(g[id])return false;
  const def=((rd(KD,{})[game]||{}).l||[]).find(a=>a.id===id)||{n:id,d:'',c:0};
  g[id]=Date.now();wr(KU,U);
  if(def.c){if(window.EGS&&EGS.grant)EGS.grant(def.c);else{const P=rd('eg.ach.owed',{n:0});P.n+=def.c;wr('eg.ach.owed',P)}}
  queue.push(def);pump();try{dispatchEvent(new CustomEvent('eg-ach',{detail:{game,id}}))}catch(e){}
  return true}
function best(game,key,val,lower){const B=rd(KB,{}),g=B[game]||(B[game]={}),cur=g[key];
  if(cur!=null&&(lower?val>=cur:val<=cur))return false;g[key]=val;wr(KB,B);return true}
function getBest(game,key){const g=rd(KB,{})[game];return g?g[key]:undefined}
function list(game){const d=rd(KD,{})[game],U=rd(KU,{})[game]||{};if(!d)return[];return d.l.map(a=>Object.assign({},a,{at:U[a.id]||0}))}
function summary(){const D=rd(KD,{}),U=rd(KU,{});let got=0,all=0;const games=Object.keys(D).map(k=>{const u=U[k]||{},n=D[k].l.length,g=D[k].l.filter(a=>u[a.id]).length;got+=g;all+=n;return{g:k,t:D[k].t,got:g,all:n}});return{got,all,games}}

/* pay anything earned before the wallet script had loaded */
function settle(){const P=rd('eg.ach.owed',{n:0});if(P.n&&window.EGS&&EGS.grant){EGS.grant(P.n);wr('eg.ach.owed',{n:0})}}
addEventListener('load',()=>setTimeout(settle,600));

/* ---------- the trophy banner ---------- */
const CSS=`.ega-b{position:fixed;left:50%;top:calc(12px + env(safe-area-inset-top,0px));z-index:100002;transform:translate(-50%,-140%);display:flex;align-items:center;gap:12px;
min-width:min(300px,90vw);max-width:92vw;padding:10px 18px 10px 10px;border-radius:16px;background:linear-gradient(180deg,#2a2112,#16120a);color:#fbecc4;
border:1.5px solid #c9a24a;box-shadow:0 14px 40px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,236,180,.25);font:600 13px/1.25 system-ui,-apple-system,Segoe UI,sans-serif;
transition:transform .45s cubic-bezier(.2,1.3,.4,1),opacity .3s;pointer-events:none}
.ega-b.in{transform:translate(-50%,0)}
.ega-b .cup{width:42px;height:42px;flex:none;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 35% 30%,#fff1b8,#e6b43a 45%,#8a5d12);box-shadow:inset 0 0 0 2px rgba(90,60,0,.4),0 0 18px rgba(255,200,80,.45)}
.ega-b .cup svg{width:24px;height:24px}
.ega-b small{display:block;font:800 10px/1 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#e7bf5c;margin-bottom:4px}
.ega-b b{display:block;font:800 16px/1.15 system-ui,sans-serif;color:#fff6dc}
.ega-b em{font-style:normal;color:#cdb98d;font-size:12px}
.ega-b .pay{margin-left:auto;padding-left:10px;font:800 13px/1 system-ui,sans-serif;color:#ffd23f;white-space:nowrap}
@media (prefers-reduced-motion:reduce){.ega-b{transition:opacity .2s}}`;
const CUP='<svg viewBox="0 0 24 24" fill="#5a3b06"><path d="M7 3h10v2h3v3a4 4 0 0 1-4 4h-.3A5 5 0 0 1 13 14.9V17h3v2H8v-2h3v-2.1A5 5 0 0 1 8.3 12H8a4 4 0 0 1-4-4V5h3V3zm0 4H6v1a2 2 0 0 0 1 1.7V7zm10 0v2.7A2 2 0 0 0 18 8V7h-1z"/></svg>';
function css(){if(document.getElementById('ega-css'))return;const s=document.createElement('style');s.id='ega-css';s.textContent=CSS;(document.head||document.documentElement).appendChild(s)}
function pump(){if(busy||!queue.length||!document.body)return;busy=true;css();const a=queue.shift();
  const b=document.createElement('div');b.className='ega-b';b.setAttribute('role','status');
  b.innerHTML=`<span class="cup">${CUP}</span><span><small>${esc(a.t||'Achievement')}</small><b>${esc(a.n)}</b><em>${esc(a.d||'')}</em></span>${a.c?`<span class="pay">+${a.c}</span>`:''}`;
  document.body.appendChild(b);
  try{if(window.RG&&RG.sfx)RG.sfx('coin');if(navigator.vibrate)navigator.vibrate([12,40,18])}catch(e){}
  requestAnimationFrame(()=>requestAnimationFrame(()=>b.classList.add('in')));
  setTimeout(()=>{b.classList.remove('in');setTimeout(()=>{b.remove();busy=false;pump()},450)},3200)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',pump);

window.EGA={/* a banner of somebody else's in the same queue */show(a){queue.push(a);pump()},define,unlock,has,best,getBest,list,summary};
})();
