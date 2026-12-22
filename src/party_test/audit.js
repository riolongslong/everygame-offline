/* What does each game really do when a party of two presses Start with party? Screenshots of both devices, side by side.
   node src/party_test/audit.js <screenshot folder> game,game,... */
const {party}=require('./party');(async()=>{const P=await party({names:['Leo','Lila'],widths:[1280,390],shots:process.argv[2]});
for(const g of process.argv[3].split(',')){try{const n=P.errs.length;const c=await P.go(g);await P.sleep(1200);const card=await P.pages[0].evaluate(()=>{const c=document.querySelector('.egp-card small');return c&&c.textContent});await P.start(1);await P.sleep(1800);await P.shot(g);
  const T=await Promise.all(P.pages.map(p=>p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,160))));console.log(`== ${g} ${c?'':'NOT CONNECTED '}| ${card}\n  A ${T[0]}\n  B ${T[1]}`+(P.errs.length>n?'\n  ERR '+P.errs.slice(n).join(' ; '):''))}catch(e){console.log('== '+g+' CRASH '+e.message.split('\n')[0])}}
await P.end()})();
