/* EveryGame Offline — Resume or start again: knows where each game keeps an unfinished game,
   and asks before opening one that has something in progress. */
(function(){
const J=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const rm=k=>{try{localStorage.removeItem(k)}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const cur=(k,detail)=>({has:()=>{const v=J(k),c=v&&v.cur;return !!(c&&!c.done&&!c.over&&((c.hist&&c.hist.length)||c.moves>0||c.round>0))},clear:()=>{const v=J(k)||{};v.cur=null;try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},detail:()=>detail?detail(J(k)):''});
const champ=k=>({has:()=>{const c=J(k+'.champ');return !!(c&&c.won>0&&c.won<7)},clear:()=>rm(k+'.champ'),detail:()=>{const c=J(k+'.champ');return `Championship: ${c.won} of 7 won`},lose:'your championship run'});
const R={
 '2048':{has:()=>{const s=J('2048.game');return !!(s&&s.tiles&&s.score>0)},clear:()=>rm('2048.game'),detail:()=>`Score ${J('2048.game').score.toLocaleString('en-GB')}`},
 backgammon:{has:()=>!!J('bg.game'),clear:()=>rm('bg.game')},
 egbasketball:{has:()=>{const s=J('egbb.save');return !!s},clear:()=>rm('egbb.save'),detail:()=>{const s=J('egbb.save');return `${s.name}, ${s.cs.length} players`},lose:'your whole club'},
 muddyboots:{has:()=>{const s=J('eg.muddyboots.save');return !!(s&&!s.done)},clear:()=>rm('eg.muddyboots.save'),detail:()=>{const s=J('eg.muddyboots.save');return `${s.name}, season ${s.season}, week ${s.wk+1}`},lose:'your whole career'},
 wonderkid:{has:()=>{const s=J('eg.wonderkid.save');return !!(s&&(s.week>0||s.season>1))},clear:()=>rm('eg.wonderkid.save'),detail:()=>{const s=J('eg.wonderkid.save');return `Season ${s.season}, week ${s.week+1}`},lose:'your whole career'},
 numbermatch:{has:()=>{const s=J('nm.game');return !!(s&&!s.over&&!s.done)},clear:()=>rm('nm.game'),detail:()=>{const s=J('nm.game');return s&&s.stage?`Stage ${s.stage}`:''}},
 sudoku:cur('eg-sudoku-v1',v=>{const c=v.cur,m=Math.floor((c.t||0)/60);return `${c.lv?c.lv[0].toUpperCase()+c.lv.slice(1)+' · ':''}${m}:${String((c.t||0)%60).padStart(2,'0')}`}),
 solitaire:cur('eg-solitaire-v1'),rummy:cur('eg-rummy-v1'),dots:cur('eg-dots-v1'),
 contagion:{has:()=>{const q=J('eg.contagion.save');return !!(q&&q.S&&!q.S.over)},clear:()=>rm('eg.contagion.save'),detail:()=>{const q=J('eg.contagion.save').S;return `${q.name}, day ${q.day}`},lose:'your outbreak'},
 noggin:{has:()=>{const L=J('ngl.league');return !!(L&&!L.done&&L.round>0)},clear:()=>rm('ngl.league'),detail:()=>{const L=J('ngl.league');return `Season ${L.season}, match ${L.round+1}`},lose:'your league season'},
 basketball:champ('hbb'),tennis:champ('hten'),hockey:champ('hhk'),volleyball:champ('hvb'),
 boardhoops:{has:()=>!!J('eg.boardhoops.save'),clear:()=>rm('eg.boardhoops.save'),detail:()=>{const s=J('eg.boardhoops.save'),t=s.T[s.my];return `${t.c} ${t.n} · season ${s.y}, ${t.w}–${t.l}`},lose:'your club and every season so far'},
 boardroom:{has:()=>{const s=J('eg.boardroom.save');return !!(s&&!s.over)},clear:()=>rm('eg.boardroom.save'),detail:()=>{const s=J('eg.boardroom.save');return `${s.name} · Season ${s.season}, week ${s.week}`},lose:'your club and every season so far'},
 chess:{has:()=>{const s=J('chess.cur');return !!(s&&s.moves&&s.moves.length)},clear:()=>rm('chess.cur'),detail:()=>`Move ${Math.ceil((J('chess.cur').moves.length+1)/2)}`},
 checkers:{has:()=>{const s=J('checkers.cur');return !!(s&&s.g&&s.g.moveNo>0)},clear:()=>rm('checkers.cur')},
 connect4:{has:()=>{const s=J('c4.cur');return !!(s&&s.hist&&s.hist.length)},clear:()=>rm('c4.cur')},
 darts:{has:()=>{const s=J('eg.darts.cur');return !!(s&&s.g&&(s.g.p[0].s<501||s.g.p[1].s<501||s.g.p[0].legs+s.g.p[1].legs>0))},clear:()=>rm('eg.darts.cur'),detail:()=>{const g=J('eg.darts.cur').g;return `You ${g.p[0].s} · ${g.p[1].n} ${g.p[1].s}`}}};
window.EG_RESUME=R;

const keyOf=href=>{if(!href)return null;const m=href.match(/^(?:\.\/)?([a-z0-9]+)\/index\.html(?:[?#].*)?$/i);return m?m[1]:null};
function ask(a,k){const r=R[k],tile=a.closest('.tile'),name=(a.getAttribute('aria-label')||k).replace(/^(Play|Open) (the )?/,'')||k;let det='';try{det=r.detail?r.detail():''}catch(e){}
  const d=document.createElement('div');d.className='egsheet egresume';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label',name);
  d.innerHTML=`<div class="box"><h2>${esc(name)}</h2><p class="rs">You have a game in progress${det?`: <b>${esc(det)}</b>`:''}.</p>
    <div class="rsb"><button type="button" class="rs-go" data-r="resume">▶ Resume</button><button type="button" class="rs-new" data-r="new">↻ Start again</button></div>
    <p class="rs-warn" hidden>Starting again clears ${esc(r.lose||'your current game')}. <button type="button" data-r="sure">Yes, start again</button></p>
    <button type="button" class="rs-x" data-r="x" aria-label="Cancel">Cancel</button></div>`;
  document.body.appendChild(d);try{RG.sfx('open')}catch(e){}
  const go=()=>{location.href=a.getAttribute('href')};const close=()=>d.remove();
  d.addEventListener('click',e=>{if(e.target===d){close();return}const b=e.target.closest('[data-r]');if(!b)return;const w=b.dataset.r;
    if(w==='x')close();if(w==='resume'){close();go()}if(w==='new'){d.querySelector('.rs-warn').hidden=false;d.querySelector('[data-r=sure]').focus()}
    if(w==='sure'){try{r.clear()}catch(err){}close();go()}});
  addEventListener('keydown',function k2(e){if(e.key==='Escape'){close();removeEventListener('keydown',k2)}});
  d.querySelector('.rs-go').focus()}
document.addEventListener('click',e=>{if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const a=e.target.closest('a[href]');if(!a)return;const k=keyOf(a.getAttribute('href'));if(!k||!R[k])return;
  let has=false;try{has=R[k].has()}catch(err){}if(!has)return;e.preventDefault();ask(a,k)},true);
const css=document.createElement('style');css.textContent=`.egresume .box{width:min(400px,100%)}.egresume .rs{margin:4px 0 16px;color:var(--muted);font-size:15px}.egresume .rs b{color:var(--text)}
.egresume .rsb{display:grid;grid-template-columns:1fr 1fr;gap:8px}.egresume .rsb button{border:0;border-radius:14px;padding:14px;font:800 16px var(--body);cursor:pointer}
.egresume .rs-go{background:#3ddc97;color:#06301f}.egresume .rs-new{background:rgba(127,127,127,.18);color:var(--text)}
.egresume .rs-warn{margin:12px 0 0;font-size:13px;color:var(--muted)}.egresume .rs-warn button{border:0;background:#ff5c7a;color:#fff;border-radius:10px;padding:7px 12px;font:800 13px var(--body);margin-left:6px;cursor:pointer}
.egresume .rs-x{display:block;margin:12px auto 0;border:0;background:none;color:var(--muted);font:700 13px var(--body);cursor:pointer}
.tile:has(.rsbadge){position:relative}.tile .rsbadge{position:absolute;top:10px;right:10px;z-index:4;display:flex;align-items:center;gap:5px;padding:4px 9px;border-radius:999px;background:rgba(10,12,18,.8);color:#3ddc97;font:800 11px var(--body,system-ui);letter-spacing:.06em;text-transform:uppercase;backdrop-filter:blur(4px)}
.tile .rsbadge i{width:6px;height:6px;border-radius:50%;background:#3ddc97}`;document.head.appendChild(css);
/* a small "In progress" badge on tiles with an unfinished game */
function badges(){document.querySelectorAll('a.tile').forEach(t=>{const k=keyOf(t.getAttribute('href'));const on=!!(k&&R[k]&&(()=>{try{return R[k].has()}catch(e){return false}})());let b=t.querySelector('.rsbadge');
  if(on&&!b){b=document.createElement('span');b.className='rsbadge';b.innerHTML='<i></i>In progress';t.appendChild(b)}else if(!on&&b)b.remove()})}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',badges);else badges();addEventListener('pageshow',badges);addEventListener('storage',badges);
})();
