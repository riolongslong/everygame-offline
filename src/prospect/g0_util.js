/* ---------- helpers ---------- */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const A=$('#app');
const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),hyp=Math.hypot;
const gauss=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const angD=(a,b)=>{let d=a-b;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d};
const sfx=n=>{try{RG.sfx(n)}catch(e){}};
const vib=ms=>{try{if(navigator.vibrate)navigator.vibrate(ms)}catch(e){}};
let toastT;function toast(t){let d=$('.toast');if(!d){d=document.createElement('div');d.className='toast';document.body.appendChild(d)}d.textContent=t;clearTimeout(toastT);toastT=setTimeout(()=>d.remove(),2400)}
function sheet(html,onClose){closeSheet();const d=document.createElement('div');d.className='ov';d.innerHTML=`<div class="plate box" role="dialog" aria-modal="true">${html}</div>`;document.body.appendChild(d);
  d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-x]')){closeSheet();onClose&&onClose()}});const b=d.querySelector('button');b&&b.focus();return d}
function closeSheet(){$$('.ov').forEach(o=>o.remove())}
const KEY='pr1.save';let G=null;
function save(){try{localStorage.setItem(KEY,JSON.stringify(G))}catch(e){}}
function loadSave(){try{const g=JSON.parse(localStorage.getItem(KEY));return g&&g.v===1?g:null}catch(e){return null}}
/* Easy, Normal and Hard: shot window, how long a steal is telegraphed, defender speed, hints a game */
const LEVEL={easy:{label:'Easy',win:.125,wind:.8,def:.9,hints:99,bonus:.08,lag:.34,note:'A wide green window (shown on the meter), slower defenders who telegraph steals and drives for longer, the make chance on the Shoot button, a guard ring on defence, and unlimited hints.'},
  normal:{label:'Normal',win:.066,wind:.6,def:1.02,hints:3,bonus:0,lag:.26,note:'A fair green window, defenders and ball handlers who react quickly, and three hints a game.'},
  hard:{label:'Hard',win:.046,wind:.45,def:1.12,hints:1,bonus:-.05,lag:.19,note:'A thin green window, tight defence that jumps passing lanes, drives with no warning arrow, and one hint a game.'}};
const L=()=>LEVEL[G&&G.lvl||'normal'];
/* achievements */
const ACH=[['debut','Tip-off','Play your first game',5],['three','From downtown','Hit a three in a game',10],['dunk','Posterised','Throw down a dunk',15],['cross','Ankle breaker','Beat a steal attempt with a crossover',10],
  ['twenty','Twenty-piece','Score 20 points in a game',20],['title','Silverware','Win a league title or a playoff final',30],['pro','Going up','Sign for a Challenger League club',20],['elite','Big time','Sign for an Elite League club',40],['ovr80','Franchise player','Reach an overall rating of 80',40],['green','Green light','Release a jumper perfectly in the green',5],['steal','Pickpocket','Steal the ball on defence',10],['block','Rejected','Block a shot on defence',15],['dbl','Double-double','Score 10 points with 10 rebounds or 10 assists',25]];
let achDef=false;function ach(id){try{if(!window.EGA)return;if(!achDef){EGA.define('prospect','Prospect',ACH.map(a=>({id:a[0],n:a[1],d:a[2],c:a[3]})));achDef=true}EGA.unlock('prospect',id)}catch(e){}}
function earn(n,why){try{if(window.EGS)EGS.earn(n,why)}catch(e){}}
const ICON={ball:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5v19M5 5.5c3 3 3 10 0 13M19 5.5c-3 3-3 10 0 13"/></svg>',
  table:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
  up:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 20V5M5 11l7-7 7 7"/></svg>',
  dumb:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12"/></svg>',
  cup:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 20h8"/></svg>',
  bed:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.8"/></svg>'};
const TROPHY=(c1,c2)=>`<svg viewBox="0 0 48 48"><path d="M14 6h20v10a10 10 0 0 1-20 0z" fill="${c1}"/><path d="M14 9H8a6 6 0 0 0 7 8M34 9h6a6 6 0 0 1-7 8" fill="none" stroke="${c1}" stroke-width="3"/><rect x="21" y="25" width="6" height="8" fill="${c2}"/><rect x="14" y="33" width="20" height="7" rx="2" fill="${c2}"/><circle cx="24" cy="13" r="5" fill="#ff8a2a" stroke="#7a3300"/></svg>`;
