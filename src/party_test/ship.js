/* Stowaway with a party of three aboard the same ship. node src/party_test/ship.js [screenshot folder] */
const {party}=require('./party');let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'PASS ':'FAIL ')+n+(x!=null&&!c?' — '+x:''))};
(async()=>{const P=await party({names:['Leo','Lila','Sam'],widths:[1280,390,390],shots:process.argv[2]}),[a,b,c]=P.pages,{sleep,wait}=P,all=f=>Promise.all(P.pages.map(p=>p.evaluate(f)));
await P.go('stowaway');await sleep(800);await P.start(2);await sleep(600);await P.shot('ship-1');
let S=await all(()=>JSON.stringify(G.ppl.map(p=>[p.n,p.c,p.imp,p.tasks.map(t=>t.s)])));ok('same crew and same stowaway on all three',S[0]===S[1]&&S[1]===S[2]&&/Leo/.test(S[0])&&/Lila/.test(S[0])&&/Sam/.test(S[0]),S.join('\n'));
S=await all(()=>G.me.n);ok('each is themselves',S.join()==='Leo,Lila,Sam',S.join());await wait(()=>a.evaluate(()=>!G.cine),6000);await sleep(500);
// make Sam the stowaway for a known story
await all(()=>{G.ppl.forEach(p=>p.imp=p.n==='Sam');G.ppl.forEach(p=>p.kcd=p.n==='Sam'?0:9)});await a.evaluate(()=>{G.ppl.find(p=>p.n==='Sam').kcd=0});
await b.evaluate(()=>{keys.ArrowDown=1});await sleep(900);await b.evaluate(()=>{keys.ArrowDown=0});await sleep(400);const pos=await all(()=>{const p=G.ppl.find(p=>p.n==='Lila');return[Math.round(p.x),Math.round(p.y)]});ok('Lila walks, everyone sees it',Math.hypot(pos[0][0]-pos[1][0],pos[0][1]-pos[1][1])<25&&Math.hypot(pos[2][0]-pos[1][0],pos[2][1]-pos[1][1])<25&&pos[1][1]>330,JSON.stringify(pos));
await b.evaluate(()=>{G.me.tasks[0].done=true});ok('a finished task counts for the ship',await wait(()=>a.evaluate(()=>G.ppl.find(p=>p.n==='Lila').tasks[0].done),3000)&&await wait(()=>c.evaluate(()=>taskProgress()>0),3000));
// Sam kills a computer crewmate, Lila reports it
const v=await a.evaluate(()=>{const v=G.ppl.find(p=>!p.me&&!p.rem);G.ppl.forEach(p=>{if(!p.me&&!p.rem&&p!==v){p.x=190;p.y=640;p.path=[];p.wait=99}});v.wait=99;v.path=[];v.x=2150;v.y=600;return v.i});await sleep(500);
await c.evaluate(()=>{G.me.x=2170;G.me.y=600});await sleep(400);await c.evaluate(()=>{updateHUD();document.querySelector('#killB').click()});ok('Sam\'s kill lands on every device',await wait(async()=>(await Promise.all(P.pages.map(p=>p.evaluate(v=>!G.ppl[v].alive&&G.bodies.length===1,v)))).every(Boolean),4000));
await b.evaluate(()=>{G.me.x=2160;G.me.y=610});await sleep(300);await b.evaluate(()=>{updateHUD();document.querySelector('#repB').click()});ok('the report calls everyone to a meeting',await wait(async()=>(await all(()=>G.meeting&&!!document.querySelector('#vt'))).every(Boolean),6000));
await b.fill('.say input','It was Sam, I saw it');await b.click('.say button');await sleep(500);ok('chat reaches everyone',(await all(()=>document.querySelector('#chat').innerText)).every(t=>/It was Sam, I saw it/.test(t)));await P.shot('ship-2');
const vote=(p,n)=>p.evaluate(n=>{const i=G.ppl.findIndex(p=>p.n===n);document.querySelectorAll('#vt button')[i].click()},n);
await a.evaluate(()=>{G.sus[G.ppl.find(p=>p.n==='Sam').i]=9});await vote(a,'Sam');await vote(b,'Sam');await sleep(900);ok('the count waits for Sam',await a.evaluate(()=>!G.votes));await vote(c,'Lila');
ok('Sam is thrown off on every device',await wait(async()=>(await all(()=>!G.ppl.find(p=>p.n==='Sam').alive)).every(Boolean),6000));
ok('the game ends the same way for all',await wait(async()=>(await all(()=>G.over&&/Victory|Defeat/.test(document.querySelector('#ov').innerText))).every(Boolean),16000));S=await Promise.all(P.pages.map(p=>p.innerText('#ov')));ok('crew win, stowaway loses',/Victory/.test(S[0])&&/Victory/.test(S[1])&&/Defeat/.test(S[2]),S.map(s=>s.slice(0,20)).join('|'));await P.shot('ship-3');
await b.click('#again');await sleep(5000);ok('play again takes all three into a new game',(await all(()=>!G.over&&SP.on)).every(Boolean)&&new Set(await all(()=>SP.g)).size===1);
await c.close();await wait(()=>a.evaluate(()=>!G.cine),6000);ok('Sam\'s place is taken by the computer',await wait(()=>a.evaluate(()=>!G.ppl.some(p=>p.rem&&p.n==='Sam')&&G.ppl.some(p=>p.n==='Sam')),60000));ok('the others play on',await a.evaluate(()=>!G.over)&&await b.evaluate(()=>!G.over));
console.log('errors',P.errs);console.log(bad+' failed');await P.end()})().catch(e=>{console.log('CRASH',e.message.split('\n').slice(0,3).join(' '));process.exit(1)});
