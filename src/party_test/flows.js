/* Party flows test: picker launch, vote pop-up in a game, vote timeout, reconnecting, late-join pull, shop, in-game picker, Shed. See README.md.
   node src/party_test/flows.js [leaderWidth] [memberWidth] [screenshot folder] */
const {chromium}=require('playwright');const wire=require('./relay');const U='http://localhost:8790/';
const WA=+process.argv[2]||1280,WB=+process.argv[3]||390,SH=process.argv[4]||require('os').tmpdir()+'/flows';require('fs').mkdirSync(SH,{recursive:true});
const res=[];const ok=(n,c,x)=>{res.push((c?'PASS ':'FAIL ')+n+(x?' — '+x:''));console.log(res[res.length-1])};
(async()=>{const b=await chromium.launch();const vp=w=>({viewport:{width:w,height:w<500?844:800},...(w<500?{isMobile:true,hasTouch:true}:{})});
const A=await b.newContext(vp(WA)),B=await b.newContext(vp(WB));const R=await wire([A,B]);const errs=[];
const pa=await A.newPage(),pb=await B.newPage();for(const [n,p] of [['A',pa],['B',pb]]){p.on('pageerror',e=>errs.push(n+' '+e.message+' @ '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error'&&!/Transition/.test(m.text()))errs.push(n+' C '+m.text().slice(0,160))});p.on('dialog',d=>d.accept())}
const wait=async(fn,ms=15000)=>{const t=Date.now();while(Date.now()-t<ms){try{if(await fn())return true}catch(e){}await pa.waitForTimeout(250)}return false};
const conn=()=>wait(()=>pa.evaluate(()=>window.EGParty&&EGParty.members().length===2&&!EGParty.members().some(m=>m.re)));
const at=(p,g)=>new RegExp(g==='hub'?'8790/(index\\.html)?([?#].*)?$':'/'+g+'/index');
const shot=async(p,n)=>p.screenshot({path:`${SH}/${n}.png`});
for(const [p,nm] of [[pa,'Leo'],[pb,'Lila']]){await p.goto(U);await p.evaluate(n=>{localStorage.clear();localStorage.setItem('eg.name',JSON.stringify(n))},nm);await p.reload();await p.waitForTimeout(400)}
await pa.evaluate(()=>PARTY_open());await pa.click('[data-a=create]');await pa.waitForTimeout(700);const code=await pa.evaluate(()=>JSON.parse(localStorage.getItem('eg.party')).code);
await pb.evaluate(()=>PARTY_open());await pb.fill('#ptcode',code);await pb.click('[data-a=join]');
ok('B joins the party',await wait(()=>pa.evaluate(()=>/\(2\)/.test(document.querySelector('#ptov').innerText))));
// 1. leader picks 2048 from the picker
await pa.click('[data-mode=leader]');await pa.waitForTimeout(300);await pa.click('#ptpick .egk-btn');await pa.waitForTimeout(400);await shot(pa,'1-picker-open');
await pa.fill('#egk-q-hub','2048');await pa.waitForTimeout(200);await shot(pa,'1-picker-search');await pa.click('#ptpick [data-g="2048"]');await pa.waitForTimeout(400);
await shot(pb,'1-member-sees-pick');await pa.click('[data-a=start]');
ok('1 leader picks 2048 (not in the old menu): both go',await wait(async()=>at(pa,'2048').test(pa.url())&&at(pb,'2048').test(pb.url())));
ok('1 party reconnects in 2048',await wait(()=>pb.evaluate(()=>window.EGParty&&EGParty.members().length===2&&!document.querySelector('.egp-chip.off'))));
// back to the hub together, switch to voting
await conn();await pa.evaluate(()=>EGParty.go('hub'));ok('back to hub together',await wait(async()=>at(pa,'hub').test(pa.url())&&at(pb,'hub').test(pb.url())));
await wait(()=>pa.evaluate(()=>/\(2\)/.test((document.querySelector('#ptov')||document.body).innerText)||/2 here/.test(document.getElementById('ptpill')?.textContent||'')));
await pa.evaluate(()=>{if(!document.getElementById('ptov'))PARTY_open()});await pa.waitForTimeout(300);await pa.click('[data-mode=vote]');await pa.waitForTimeout(300);await pa.evaluate(()=>document.querySelector('#ptov [data-a=close]').click());
// 2. B wanders into Memory on its own; A taps a tile -> vote pops up in B's game
await pb.goto(U+'memory/index.html');await wait(()=>pb.evaluate(()=>window.EGParty&&EGParty.members().length===2));await pb.waitForTimeout(600);
await pa.evaluate(()=>document.querySelector('a[href="connect4/index.html"]').click());
ok('2 vote pops up in B while in Memory',await wait(()=>pb.evaluate(()=>!!document.querySelector('#egpPoll .egk-op'))));await pb.waitForTimeout(300);await shot(pb,'2-poll-in-game');await shot(pa,'2-poll-hub');
await pb.click('#egpPoll .egk-op[data-v=connect4]');
ok('2 everyone voted: both go to 4 in a Row',await wait(async()=>at(pa,'connect4').test(pa.url())&&at(pb,'connect4').test(pb.url())));
// 3. timeout: B dismisses, vote still closes after 30s and takes everyone
await conn();await pa.evaluate(()=>EGParty.go('hub'));await wait(async()=>at(pa,'hub').test(pa.url())&&at(pb,'hub').test(pb.url()));await pa.waitForTimeout(2500);
await pa.evaluate(()=>{const o=document.querySelector('#ptov [data-a=close]');o&&o.click()});
await pa.evaluate(()=>document.querySelector('a[href="sudoku/index.html"]').click());
ok('3 vote opens on B (hub)',await wait(()=>pb.evaluate(()=>!!document.querySelector('#ptov .egk-poll'))));await shot(pb,'3-poll-hub-phone');
await pb.evaluate(()=>document.querySelector('#ptov [data-a=close]').click());const t3=Date.now();
ok('3 after 30s the vote closes and both go to Sudoku',await wait(async()=>at(pa,'sudoku').test(pa.url())&&at(pb,'sudoku').test(pb.url()),45000),((Date.now()-t3)/1000).toFixed(0)+'s');
await wait(()=>pb.evaluate(()=>window.EGParty&&EGParty.members().length===2&&!document.querySelector('.egp-chip.off')));
// 4. B's connection drops: A sees reconnecting, not away; B back on screen reconnects
await R.sleep(pb,true);await pa.waitForTimeout(700);await pa.click('#egpChip');await pa.waitForTimeout(300);
const w4=await pa.evaluate(()=>document.querySelector('#egpOv').innerText);ok('4 dropped member shows reconnecting, not away',/reconnecting/.test(w4)&&!/away/.test(w4));
await pa.evaluate(()=>document.querySelector('#egpOv [data-a=x]').click());
await R.sleep(pb,false);await pb.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));const t4=Date.now();
ok('4 B reconnects when back on screen',await wait(()=>pa.evaluate(()=>EGParty.members().length===2&&!EGParty.members().some(m=>m.re))),((Date.now()-t4)/1000).toFixed(1)+'s');
// 5. B goes back to the hub alone: pulled back into Sudoku
await pb.goto(U);ok('5 late/wandering member sees the pull',await wait(()=>pb.evaluate(()=>!!document.querySelector('#ptov .pull'))));await shot(pb,'5-pull-hub');
ok('5 and is taken back to Sudoku',await wait(()=>at(pb,'sudoku').test(pb.url()),12000));
await pb.goto(U);await wait(()=>pb.evaluate(()=>!!document.querySelector('#ptov .pull')));await pb.click('#ptov [data-a=pullno]');await pb.waitForTimeout(6500);
ok('5 "Not now" keeps them on the hub',at(pb,'hub').test(pb.url()));
// 6. shop keeps the party (pull banner shows; say not now)
await pb.goto(U+'shop/index.html');
ok('6 shop stays connected',await wait(()=>pb.evaluate(()=>window.EGParty&&EGParty.active&&EGParty.members().length===2)));
await pb.waitForTimeout(6000);ok('6 shop respects the earlier "Not now" (no pull, still in shop)',/shop\//.test(pb.url())&&!(await pb.evaluate(()=>!!document.getElementById('egpPull'))));await shot(pb,'6-shop');
// 7. in-game picker: A in Sudoku picks Head Tennis to vote; B votes in its pop-up
await pa.click('#egpChip');await pa.waitForTimeout(300);await pa.click('#egpOv [data-a=pick]');await pa.waitForTimeout(150);await pa.click('#egpPick .egk-btn');await pa.waitForTimeout(400);await pa.fill('#egk-q-gsheet','tennis');await pa.waitForTimeout(200);await shot(pa,'7-ingame-picker');
await pa.click('#egpPick [data-g=tennis]');
ok('7 B (in shop) gets the vote pop-up',await wait(()=>pb.evaluate(()=>!!document.querySelector('#egpPoll .egk-op'))));await pb.waitForTimeout(500);await shot(pb,'7-poll-shop');
await pb.click('#egpPoll .egk-op[data-v=tennis]');
ok('7 both go to Head Tennis',await wait(async()=>at(pa,'tennis').test(pa.url())&&at(pb,'tennis').test(pb.url())));
// 8. a game from the old menu still works (Shed room)
await conn();await pa.evaluate(()=>EGParty.go('hub'));await wait(async()=>at(pa,'hub').test(pa.url())&&at(pb,'hub').test(pb.url()));await pa.waitForTimeout(2500);
await pa.evaluate(()=>{if(!document.getElementById('ptov'))PARTY_open()});await pa.click('[data-mode=leader]');await pa.waitForTimeout(300);
await pa.click('#ptpick .egk-btn');await pa.click('#ptpick [data-g=shed]');await pa.click('[data-a=start]');
ok('8 Shed via picker: both taken to Shed, leader hosting a room',await wait(async()=>at(pa,'shed').test(pa.url())&&at(pb,'shed').test(pb.url())&&/ROOM CODE/i.test(await pa.innerText('body')),20000));await shot(pa,'8-shed-A');await shot(pb,'8-shed-B');
ok('8 party still connected inside Shed',await wait(()=>pb.evaluate(()=>window.EGParty&&EGParty.members().length===2&&!document.querySelector('.egp-chip.off'))));
console.log('end urls',pa.url(),pb.url());console.log('errors',errs.filter(e=>!/Transition/.test(e)).slice(0,12));console.log(res.filter(r=>r.startsWith('FAIL')).length+' failed of '+res.length);await b.close()})();
