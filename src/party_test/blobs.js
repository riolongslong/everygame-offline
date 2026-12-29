/* Blob Feast with a party: everyone in one arena under their party names. 
   node src/party_test/blobs.js play|drop [screenshot folder] (run both; they don't depend on each other) */
const {party}=require('./party');let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'PASS ':'FAIL ')+n+(x!=null?' — '+x:''))};
const PLAY=process.argv[2]!=='drop';
(async()=>{const P=await party({names:['Leo','Lila','Sam'],widths:[1280,390,390],shots:process.argv[3]}),[a,b,c]=P.pages,{sleep,wait}=P;
const st=p=>p.evaluate(()=>({host:NET.host,client:NET.client,ep:NET.ep,g:NET.g,names:W?Object.values(W.P).filter(p=>p.hum).map(p=>p.name).sort().join():'',cells:W.cells.length,mine:mine().length,food:W.food.filter(Boolean).length,lb:document.querySelector('#lb').innerText}));
ok('all three arrive',await P.go('blobfeast'));await P.shot('1-menu');await P.start(1);await sleep(1500);await P.shot('2-start');
let S=await Promise.all(P.pages.map(st));ok('one host, two joined',S.filter(s=>s.host).length===1&&S.filter(s=>s.client).length===2,JSON.stringify(S.map(s=>[s.host,s.client])));
ok('party names in everyone\'s arena',S.every(s=>s.names==='Leo,Lila,Sam'),S.map(s=>s.names).join(' | '));ok('everyone has a blob and all the food',S.every(s=>s.mine===1&&s.food===900),JSON.stringify(S.map(s=>[s.mine,s.food])));
const where=(p,n)=>p.evaluate(n=>{const q=Object.values(W.P).find(p=>p.name===n),c=of(q.n)[0];return c?[c.x,c.y,c.m].map(Math.round):null},n);
const same=async(lab)=>{let worst=0;for(const n of P.names){const L=await Promise.all(P.pages.filter(p=>!p.isClosed()).map(p=>where(p,n)));for(const l of L)if(l&&L[0])worst=Math.max(worst,Math.hypot(l[0]-L[0][0],l[1]-L[0][1]))}ok(lab,worst<60,'worst gap '+Math.round(worst)+' units, e.g. '+JSON.stringify(await Promise.all(P.pages.map(p=>where(p,'Lila')))))};
await same('same places on every screen');
const put=(n,o)=>a.evaluate(([n,o])=>{const q=Object.values(W.P).find(p=>p.name===n);if(!of(q.n).length)spawn(q);const L=of(q.n);W.cells=W.cells.filter(c=>c.o!==q.n||c===L[0]);Object.assign(L[0],o);q.safe=o.safe||0;q.dead=0},[n,o]);
if(PLAY){// a member's finger moves their own blob on the leader's screen
await a.evaluate(()=>{for(const p of Object.values(W.P))if(!p.hum)W.cells=W.cells.filter(c=>c.o!==p.n)});const f=await a.evaluate(()=>food());
const p0=await where(a,'Lila');await put('Lila',{x:1500,y:1500,m:30});await sleep(500);await b.evaluate(()=>setAim(V.W/2+150,V.H/2));await sleep(1500);const p1=await where(a,'Lila');ok('Lila steers right and Leo sees it',p1&&p1[0]>1700,JSON.stringify([p1]));await same('still in step while moving');
await b.evaluate(()=>setAim(V.W/2,V.H/2));
// split from a member's button
await put('Sam',{x:1000,y:1000,m:200,safe:9});await sleep(500);await c.evaluate(()=>setAim(V.W/2,V.H/2-100));await sleep(200);await c.click('#spB');await sleep(700);ok('Sam splits, seen by Leo',await a.evaluate(()=>of(Object.values(W.P).find(p=>p.name==='Sam').n).length)===2);
// eat a friend: feedback on both, back in 3 seconds
await put('Leo',{x:2000,y:2000,m:400,safe:9});await put('Lila',{x:2010,y:2000,m:40});await sleep(700);await P.shot('3-eaten');
ok('Lila is told who ate them',/Leo ate you/.test(await b.innerText('#dead')),await b.innerText('#dead'));ok('Leo is credited',await a.evaluate(()=>STAT.friend)===1);ok('Lila comes straight back',await wait(()=>b.evaluate(()=>mine().length>0),6000));
// win
await put('Sam',{m:1000,safe:9});await sleep(3200);await P.shot('4-won');ok('Sam wins on every screen',(await Promise.all(P.pages.map(p=>p.innerText('#ov')))).every((t,i)=>i===2?/You win/.test(t):/Sam wins/.test(t)));
await b.click('#again');await a.click('#egpBan button');await sleep(5000);S=await Promise.all(P.pages.map(st));ok('next round starts for everyone, together',S.every(s=>s.g===S[0].g&&s.names==='Leo,Lila,Sam')&&await a.evaluate(()=>W.won===0&&massOf(W.me)<300),JSON.stringify(S.map(s=>s.g)));
}else{// the host puts the phone away
await a.evaluate(()=>{Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))});await sleep(1500);S=await Promise.all(P.pages.map(st));ok('host backgrounds: another device takes over the same arena',!S[0].host&&S.filter(s=>s.host).length===1&&S[1].names==='Leo,Lila,Sam');
await a.evaluate(()=>{Object.defineProperty(document,'hidden',{get:()=>false,configurable:true});document.dispatchEvent(new Event('visibilitychange'))});await sleep(800);await same('in step after the handover');
// the leader reloads the page
await a.reload();ok('leader reloads and is put back in the same arena',await wait(()=>a.evaluate(()=>NET.client&&W&&!W.wait&&mine().length>0),25000));await sleep(1200);S=await Promise.all(P.pages.map(st));ok('still one host, one arena',S.filter(s=>s.host).length===1&&new Set(S.map(s=>s.g+'/'+s.ep)).size===1,JSON.stringify(S.map(s=>[s.host,s.g,s.ep,s.names])));
// the member hosting leaves for good
const h=S.findIndex(s=>s.host);await P.pages[h].evaluate(()=>leaveShared());await sleep(1500);S=await Promise.all(P.pages.map(st));ok('host leaves the arena: the others carry on',S.filter(s=>s.host).length===1&&!S[h].host&&S.filter((s,i)=>i!==h).every(s=>s.names.split(',').length===2),JSON.stringify(S.map(s=>[s.host,s.names])));await P.shot('5-left');
ok('they can rejoin from the menu',await wait(()=>P.pages[h].evaluate(()=>{menu();const j=document.querySelector('#join');if(j){j.click();return true}}),4000)&&await wait(()=>P.pages[h].evaluate(()=>mine().length>0),6000));
// silent connection loss for a member
P.relay.kill(c);await sleep(400);ok('Sam reconnects after a drop',await wait(()=>c.evaluate(()=>W&&mine().length>0&&performance.now()-NET.last<400),25000));await sleep(1000);await same('in step after reconnecting');
}
S=await Promise.all(P.pages.map(st));ok('one host at the end',S.filter(s=>s.host).length===1);console.log('errors',P.errs);console.log(bad+' failed');await P.end();process.exit(bad||P.errs.length?1:0)})();
