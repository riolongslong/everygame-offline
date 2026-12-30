/* How a finger does each action in each family game (for bot.js) */
module.exports=({p,tap,at,vis,shot})=>({
 homing:async a=>{if(a.k==='roll'){await tap('[data-b=ro]');return}await shot('choose');await p.waitForTimeout(60);const q=await p.evaluate(a=>{const s=TBL.st,i=TBL.seat();return TBL.GAME.at(s,i,a.b)},a);if(await p.evaluate(()=>TBL.st.ph==='move'&&!TBL.busy))await at(q[0],q[2]+.45,q[1])}
});
