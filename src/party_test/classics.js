/* The older two-player games: a real move on each device shows on the other, also after a dropped connection; then a race.
   node src/party_test/classics.js */
const {party}=require('./party');let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'PASS ':'FAIL ')+n+(!c&&x!=null?' — '+x:''))};
(async()=>{const P=await party({}),[a,b]=P.pages,{sleep,wait}=P;const seen=(p,f)=>wait(()=>p.evaluate(f),9000);
await P.go('connect4');await P.start(0);await sleep(1200);await a.evaluate(()=>play(3));ok('4 in a Row: Leo\'s counter reaches Lila',await seen(b,()=>rowFor(B,3)!==rowFor(B,0)));await sleep(900);P.relay.kill(b);await b.evaluate(()=>play(2));ok('4 in a Row: Lila\'s reply arrives after a dropped connection',await wait(()=>a.evaluate(()=>rowFor(B,2)!==rowFor(B,0)),20000));
await P.go('dots');await P.start(1);await sleep(1200);await a.evaluate(()=>{PT.D.send({k:'ln',l:0});play(0,G.turn)});ok('Dots: line drawn on both',await seen(b,()=>!!G.s[0]));
await P.go('fiver');await P.start(0);await sleep(900);ok('Fiver: same word for both',await a.evaluate(()=>G.ans)===await b.evaluate(()=>G.ans));const w=await a.evaluate(()=>G.ans);await b.reload();ok('Fiver: a reload rejoins the same race without restarting it',await wait(async()=>await b.evaluate(()=>G&&G.race&&G.ans)===w&&await a.evaluate(()=>G.ans)===w,20000));
console.log('errors',P.errs);console.log(bad+' failed');await P.end()})().catch(e=>{console.log('CRASH',e.message.split('\n').slice(0,3).join(' '));process.exit(1)});
