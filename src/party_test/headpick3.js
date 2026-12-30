/* Three in the party: two pick and play, the third watches and can't steer; a watcher coming in late doesn't restart the match;
   somebody leaving while picking. node src/party_test/headpick3.js [screenshot folder] */
const {party}=require('./party');let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'PASS ':'FAIL ')+n+(!c&&x!=null?' - '+JSON.stringify(x):''))};
(async()=>{const P=await party({names:['Leo','Lila','Max'],widths:[1280,390,390],shots:process.argv[2]}),[a,b,c]=P.pages,U=process.env.URL||'http://localhost:8790/';
 const up=p=>p.evaluate(()=>!!document.querySelector('.hkp')),net=p=>p.evaluate(()=>!!M&&M.mode==='net');
 await Promise.all([a,b].map(p=>p.goto(U+'basketball/index.html')));await P.wait(async()=>{for(const p of[a,b])if(await p.evaluate(()=>{const b=document.querySelector('.egp-card .go');if(b&&!b.disabled){b.click();return true}}))return true},12000);ok('two are asked',await P.wait(async()=>await up(a)&&await up(b),12000));
 await b.setViewportSize({width:844,height:390});await P.sleep(400);await P.shot('three-pick');await P.pick();ok('match on',await P.wait(async()=>await net(a)&&await net(b),4000));
 await a.evaluate(()=>{window._m=M});await c.goto(U+'basketball/index.html');ok('the third sees the match',await P.wait(()=>net(c),12000));ok('without a picker',!(await up(c)));ok('and the match was not restarted',await a.evaluate(()=>window._m===M));
 await a.evaluate(()=>{NET.in.k=0;window._k=0;let k=0;Object.defineProperty(NET.in,'k',{get:()=>k,set:v=>{k=v;if(v)window._k++}})});await c.keyboard.press('Space');await P.sleep(500);ok("a watcher's buttons do nothing",await a.evaluate(()=>window._k===0));
 await b.keyboard.press('Space');await P.sleep(500);ok("the second player's do",await a.evaluate(()=>window._k>0));
 await c.goto(U);await P.sleep(800);await a.evaluate(()=>NET.host());ok('asked again',await P.wait(async()=>await up(a)&&await up(b),5000));await b.goto(U);ok('picker goes when the other leaves',await P.wait(async()=>!(await up(a)),12000));
 ok('no script errors',!P.errs.length,P.errs.slice(0,3));console.log(bad+' failed');await P.end()})();
