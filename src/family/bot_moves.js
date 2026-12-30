/* How a finger does each action in each family game (for bot.js) */
module.exports=({p,tap,at,vis,shot})=>({
 branch:async a=>{if(a.k==='keep'){await shot('keep');for(const t of await p.evaluate(()=>TBL.st.off))if(await p.evaluate(t=>document.querySelector(`#dk [data-k="${t}"]`).getAttribute('aria-pressed')==='true',t)!==a.ids.includes(t))await tap(`#dk [data-k="${t}"]`);await tap('[data-b=kp]');return}
  if(a.k==='up'||a.k==='deck'){await shot('act');await tap(`.mk [data-m="${a.k==='up'?a.m:-1}"]`);return}if(a.k==='tix'){await tap('[data-b=nt]');return}if(a.k==='skip'){await tap('[data-b=sk]');return}
  const q=await p.evaluate(r=>TBL.GAME.slot(r)[0],a.r);await at(q[0],0,q[1]);await p.waitForTimeout(120);await shot('claim');await tap(`#dk [data-pay="${a.c}"]`)},
 homing:async a=>{if(a.k==='roll'){await tap('[data-b=ro]');return}await shot('choose');await p.waitForTimeout(60);const q=await p.evaluate(a=>{const s=TBL.st,i=TBL.seat();return TBL.GAME.at(s,i,a.b)},a);if(await p.evaluate(()=>TBL.st.ph==='move'&&!TBL.busy))await at(q[0],q[2]+.45,q[1])},
 pier:async a=>{const B={roll:'ro',fee:'fe',buy:'buy',leave:'lv',end:'en',yes:'ye',no:'nn'};if(B[a.k]){await shot(a.k);await tap(`[data-b=${B[a.k]}]`);return}
  if(a.k==='up'){await tap('[data-b=bu]');await shot('build');await tap(`#ov [data-x="${a.x}"]`);return}
  if(a.k==='sell'||a.k==='down'){if(!await vis('#ov .ls'))await tap('[data-b=ra]').catch(()=>0);await shot('owe');await tap(`#ov [data-x="${a.x}"]`);return}
  await tap('[data-b=de]');if(await vis(`#ov [data-to="${a.to}"]`))await tap(`#ov [data-to="${a.to}"]`);for(const x of a.get)await tap(`#ov [data-get="${x}"]`);for(const x of a.give)await tap(`#ov [data-give="${x}"]`);let c=Math.abs(a.cash),s=a.cash<0?'-':'';for(;c>=100;c-=100)await tap(`#ov [data-m="${s}100"]`);for(;c>=10;c-=10)await tap(`#ov [data-m="${s}10"]`);await shot('deal');await tap('#ok')}
});
