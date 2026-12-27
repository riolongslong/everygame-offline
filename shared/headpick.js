/* Choosing who you play as before a party match in the head sports (owner's request): both of you have 15 seconds, the match starts
   the moment both have tapped somebody, and when the time is up it starts with whoever is highlighted. Used by the NET code in the
   five Head sports and by Noggin League's entry in partyduels.js.
     const C=HK.choose({list:[{v,name,sub,ov,img}], sel, me, foe, seat, who, pic(v,who), send(msg), go({a,b})})
   seat 0 keeps the clock and calls go() with both choices ({v,who}: a the first player's, b the second's); seat 1 waits to be told.
   C.got(msg) is a message from the other phone, C.close() takes it off the screen. who is the code of your own character's look. */
(function(){
const SECS=15,esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const css=`.hkp{position:fixed;inset:0;z-index:2147482000;display:flex;justify-content:center;background:rgba(16,24,18,.72);color:#1d2a20;font:700 16px/1.2 var(--sc,'Alegreya Sans SC',sans-serif)}
.hkp .in{width:min(860px,100%);display:flex;flex-direction:column;background:linear-gradient(#f7faf6,#dee7de);border:3px solid #17141a;min-height:0;padding-top:env(safe-area-inset-top,0px)}
@media(min-width:900px) and (min-height:600px){.hkp{align-items:center}.hkp .in{max-height:92vh;border-radius:14px;overflow:hidden}}
.hkp .hd{padding:10px 12px;border-bottom:2px solid rgba(30,50,35,.2)}
.hkp h2{margin:0;display:flex;justify-content:space-between;align-items:center;font:800 28px/1 var(--sc,sans-serif);color:#d22a1c}.hkp h2 b{min-width:52px;text-align:center;font-size:30px;color:#fff;background:#17141a;border-radius:10px;padding:5px 8px;font-variant-numeric:tabular-nums}.hkp h2 b.lo{background:#d22a1c}
.hkp .vs{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center;margin:8px 0}.hkp .vs>i{font:800 22px/1 var(--sc,sans-serif);color:#d22a1c}
.hkp .sd{display:flex;gap:8px;align-items:center;min-width:0}.hkp .sd.r{flex-direction:row-reverse;text-align:right}.hkp .sd span{min-width:0;overflow:hidden}.hkp .sd b,.hkp .sd small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hkp .sd b{font-size:18px}.hkp .sd small{font-size:14px;color:#4f6156}.hkp .sd small.ok{color:#0c6a2c}
.hkp img{image-rendering:pixelated;object-fit:contain;flex:none}.hkp .sd img{width:58px;height:60px}.hkp .sd.r img{transform:scaleX(-1)}
.hkp button{all:unset;box-sizing:border-box;cursor:pointer;-webkit-tap-highlight-color:transparent}.hkp button:focus-visible{outline:3px solid #1f5fb0;outline-offset:2px}
.hkp .kp{display:block;width:100%;text-align:center;padding:10px;border-radius:11px;border:2.5px solid #0c6a2c;background:linear-gradient(#fff,#c9cfcc);color:#0c6a2c;font:800 20px/1 var(--sc,sans-serif)}.hkp .kp.dn{border-color:#868f8a;background:none;color:#4f6156}
.hkp .ls{flex:1;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:7px;padding:10px 10px calc(64px + env(safe-area-inset-bottom,0px));align-content:start}
.hkp .ls button{display:grid;justify-items:center;align-content:start;gap:2px;padding:7px 4px;border-radius:11px;background:rgba(255,255,255,.75);border:2px solid rgba(30,50,35,.16);text-align:center}.hkp .ls button[aria-pressed=true]{background:#fff;border-color:#0c6a2c;box-shadow:0 0 0 2px #0c6a2c}
.hkp .ls img{width:72px;height:74px}.hkp .ls b{font-size:16px;line-height:1}.hkp .ls small{font-size:13px;color:#4f6156}
@media(max-height:560px){.hkp h2{font-size:20px}.hkp h2 b{font-size:20px;padding:3px 6px}.hkp .hd{padding:6px 12px;display:grid;grid-template-columns:auto 1fr 210px;gap:12px;align-items:center}.hkp h2{gap:10px}.hkp .vs{margin:0}.hkp .sd img{width:40px;height:42px}.hkp .kp{font-size:16px}}
body.hkpick .egp-card{display:none!important}`;
let now=null;
HK.choose=o=>{if(now)now.close();if(!document.getElementById('hkpCss')){const s=document.createElement('style');s.id='hkpCss';s.textContent=css;document.head.appendChild(s)}
  const item=v=>o.list.find(x=>x.v===v),sel=item(o.sel)?o.sel:o.list[0].v;
  const mine={v:sel,who:o.who||'',ok:0},his={v:null,who:'',ok:0},end=Date.now()+SECS*1000;let done=false;
  const d=document.createElement('div');d.className='hkp';d.setAttribute('role','dialog');d.setAttribute('aria-label','Pick your player');
  d.innerHTML=`<div class="in"><div class="hd"><h2><span>Pick your player</span><b></b></h2><div class="vs"><div class="sd"></div><i>v</i><div class="sd r"></div></div><button type="button" class="kp"></button></div><div class="ls">${o.list.map((x,i)=>`<button type="button" data-i="${i}"><img src="${x.img}" alt=""><b>${esc(x.name)}</b><small>${esc(x.sub)}</small><small>Overall ${x.ov}</small></button>`).join('')}</div></div>`;
  const q=s=>d.querySelector(s),sds=d.querySelectorAll('.sd'),kp=q('.kp'),clock=q('h2 b');let shown='';
  const side=(p,name,me)=>{const x=item(p.v);return `${x?`<img src="${me?x.img:o.pic(p.v,p.who)}" alt="">`:''}<span><b>${esc(name)}</b><small class="${p.ok?'ok':''}">${x?esc(!me&&/^(-1|YOU)$/.test(p.v)?'Own character':x.name):''}${p.ok?' ✓':''}</small></span>`};
  function paint(){if(done)return;const left=Math.max(0,Math.ceil((end-Date.now())/1000));if(clock.textContent!==String(left)){clock.textContent=left;clock.classList.toggle('lo',left<=5)}
    const k=JSON.stringify([mine,his,left>0]);if(k===shown)return;shown=k;sds[0].innerHTML=side(mine,'You',true);sds[1].innerHTML=side(his,o.foe,false);
    kp.textContent=!left?'Starting…':mine.ok?`Waiting for ${o.foe}… (you can still change)`:`Play as ${item(mine.v).name}`;kp.classList.toggle('dn',!!mine.ok||!left);
    d.querySelectorAll('.ls button').forEach((b,i)=>b.setAttribute('aria-pressed',o.list[i].v===mine.v))}
  function tell(){o.send({v:mine.v,who:mine.who,ok:mine.ok})}
  function check(){if(done)return;paint();if(o.seat===0&&(mine.ok&&his.ok||Date.now()>=end)){C.close();o.go({a:{v:mine.v,who:mine.who},b:his.v==null?null:{v:his.v,who:his.who}})}}
  function take(v){if(done)return;mine.v=v;mine.ok=1;if(o.save)o.save(v);tell();check()}
  d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b===kp){if(!mine.ok)take(mine.v)}else if(b.dataset.i)take(o.list[+b.dataset.i].v)});
  /* the page behind steers with these keys */
  ['keydown','keyup'].forEach(t=>d.addEventListener(t,e=>e.stopPropagation()));
  const C={got(m){if(!m||!item(m.v))return;his.v=m.v;his.who=String(m.who||'').slice(0,110);his.ok=m.ok?1:0;check()},
    close(){if(done)return;done=true;clearInterval(tm);d.remove();document.body.classList.remove('hkpick');if(now===C)now=null},get open(){return !done}};
  const tm=setInterval(check,200);now=C;document.body.appendChild(d);document.body.classList.add('hkpick');paint();tell();kp.focus({preventScroll:true});
  const on=q('.ls [aria-pressed=true]');if(on)q('.ls').scrollTop=Math.max(0,on.offsetTop-q('.ls').offsetTop-90);return C};
})();
