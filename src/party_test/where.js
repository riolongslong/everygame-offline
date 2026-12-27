/* The party list must know where everybody is, even if a message saying so was lost: the owner was told "Start needs at least two of you" with both in the game.
   Serve the repo on 8790, then: node src/party_test/where.js [game] [old]   (old: the friend's phone still runs a version that never corrects itself) */
const {party}=require('./party'),g=process.argv[2]||'insync',old=process.argv[3]==='old';let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'PASS ':'FAIL ')+n+(x!=null?' '+x:''))};
(async()=>{const P=await party({names:['Rio','Lila'],widths:[390,390]}),[A,B]=P.pages;
 if(old)await P.ctx[1].route('**/shared/partylink.js',async r=>{const q=await r.fetch();await r.fulfill({response:q,body:(await q.text()).replace(/\/\*fix\*\/[^\n]*/g,'')})});
 await P.go(g);const both=p=>p.evaluate(g=>EGParty.members().filter(m=>m.at===g).length===2,g),lose=(p,n)=>p.evaluate(n=>{EGParty.members().find(m=>m.name===n).at='hub'},n);
 ok('both in the game',await P.wait(async()=>await both(A)&&await both(B),8000));
 for(const[n,what]of[['Lila','a friend'],['Rio','the leader']]){if(old&&n==='Rio')continue;await lose(A,n);ok(`the list is wrong about ${what}`,!await both(A));const t=Date.now();ok('and puts itself right',await P.wait(async()=>await both(A)&&await both(B),12000),((Date.now()-t)/1000).toFixed(1)+' s')}
 await lose(A,'Lila');await A.evaluate(()=>document.getElementById('egpChip').click());ok('Start works from the party sheet',await P.wait(()=>A.evaluate(()=>{const b=document.querySelector('.egp [data-a=start]');return b&&!b.disabled}),12000));
 /* it must not keep redrawing the sheet while nothing changes */await B.evaluate(()=>0);await A.waitForTimeout(1500);const n=await A.evaluate(()=>new Promise(r=>{let n=0;const o=new MutationObserver(()=>n++);o.observe(document.getElementById('egpOv'),{childList:true});setTimeout(()=>{o.disconnect();r(n)},9000)}));ok('and the sheet sits still',n<2,n+' redraws in 9 s');
 await A.click('.egp [data-a=start]');ok('they start together',await P.wait(async()=>(await Promise.all([A,B].map(p=>p.evaluate(()=>/starts in|Go!/.test(document.body.innerText))))).every(Boolean),6000));
 ok('no script errors',!P.errs.length,P.errs.slice(0,2).join());console.log(bad+' failed');await P.b.close();setTimeout(()=>process.exit(),200)})();
