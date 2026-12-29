/* Three in a versus game (pairs take turns), a rematch, a reload mid-game and a player leaving. node src/party_test/trio.js three|two */
const {party}=require('./party');let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'PASS ':'FAIL ')+n+(x!=null?' — '+x:''))};
(async()=>{const three=process.argv[2]!=='two',P=await party({names:three?['Leo','Lila','Sam']:['Leo','Lila'],widths:[1280,390,390]}),{pages,sleep,wait}=P;
const who=()=>Promise.all(pages.map(p=>p.evaluate(()=>S&&S.players?S.players[1]:'?')));
if(three){await P.go('memory');await wait(()=>pages[0].evaluate(()=>/play each other/.test(document.querySelector('.egp-card small')?.textContent||'')));await P.start(0);await sleep(500);let w=await who();ok('first pair is Leo and Lila, Sam waits',w[0]==='Lila'&&w[1]==='Leo'&&w[2]!=='Leo',w.join());
 await pages[1].evaluate(()=>{ov='end';overlay();document.querySelector('[data-a=new]').click()});await pages[0].click('#egpBan button');await sleep(4600);w=await who();ok('play again: Sam gets a game',w[2]==='Leo'&&w[0]==='Sam',w.join())}
else{await P.go('memory');await P.start(1);await sleep(400);await pages[1].reload();ok('a reload mid-game starts the pair again together',await wait(async()=>{const w=await who();return w[0]==='Lila'&&w[1]==='Leo'&&await pages[0].evaluate(()=>S.deck.join())===await pages[1].evaluate(()=>S.deck.join())},25000),(await who()).join());
 // a move sent while the other phone is reconnecting still arrives
 const t=await pages[0].evaluate(()=>S.turn)===0?0:1;P.relay.kill(pages[1]);await sleep(200);await pages[t].evaluate(()=>flip(0));ok('a move made during a dropped connection still arrives',await wait(()=>pages[1-t].evaluate(()=>S.up.includes(0)),20000));
 await pages[1].close();ok('friend leaves for good: back to the normal game',await wait(()=>pages[0].evaluate(()=>S.players[1]!=='Lila'),70000))}
console.log('errors',P.errs);console.log(bad+' failed');await P.end()})();
