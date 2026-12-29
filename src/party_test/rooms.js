/* Wild Trumps, Shed or Cheat launched from the hub by a party: do both devices really share one table?
   node src/party_test/rooms.js wildtrumps|shed|cheat [screenshot folder] */
const {party}=require('./party');const g=process.argv[2];let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'PASS ':'FAIL ')+g+': '+n+(x!=null?' — '+x:''))};
(async()=>{const P=await party({names:['Leo','Lila'],widths:[1280,390],shots:process.argv[3]}),[a,b]=P.pages,{sleep,wait}=P;
await a.click('#ptpick .egk-btn');await a.click(`#ptpick [data-g=${g}]`);await a.click('[data-a=start]');
ok('both taken there',await wait(async()=>P.pages.every(p=>p.url().includes('/'+g+'/'))));await P.connected();await sleep(1500);
if(g==='wildtrumps'){await wait(()=>b.evaluate(()=>!!document.querySelector('#ptPick')));await P.shot(g+'-1');ok('no pack forced on anyone',await a.isVisible('#ptPick')&&await b.isVisible('#ptPick'),await a.innerText('#ptPick'));
  const st=p=>p.evaluate(()=>G&&G.cur?{d:G.cur.deck,n:G.cur.names.join(' v '),gid:G.cur.gid,seq:G.cur.seq,ph:G.cur.phase,h:G.cur.hands.map(x=>x.length).join('-'),me:G.me,ch:G.cur.chooser}:null);
  await b.click('#pack-cars',{force:true});ok('member picks cars: same table',await wait(async()=>{const [x,y]=[await st(a),await st(b)];return x&&y&&x.gid===y.gid&&x.d==='cars'&&y.ph==='play'}),JSON.stringify([await st(a),await st(b)]));await sleep(4500);await P.shot(g+'-2');
  let n=0;for(let i=0;i<30&&n<3;i++){const s=await st(a);const p=s.ch===0?a:b;const did=await p.evaluate(()=>{if(G.phase!=='choose')return 0;const e=document.querySelector('.c.live .row');if(!e)return 0;e.click();return 1});if(did){n++;await sleep(3500)}else await sleep(500)}
  /* each side swaps and doubles once, on its own call, and both phones agree on every card */
  const T={};for(let i=0;i<60&&Object.keys(T).length<4;i++){const s=await st(a);if(s.ph!=='play')break;const w=s.ch===0?'a':'b',p=s.ch===0?a:b,k=!T[w+'sw']?'sw':!T[w+'x2']?'x2':'';const did=await p.evaluate(k=>{if(G.phase!=='choose'||!document.querySelector('#tricks'))return'';const r=G.deck.rank[G.shown.hands[G.me][0]-1],row=()=>document.querySelectorAll('.c.live .row')[r.indexOf(k==='x2'?Math.max(...r):Math.min(...r))].click();if(k){document.querySelector('#tricks [data-k='+k+']').click();if(k==='x2')row();return k}row();return'n'},k);if(did==='sw'||did==='x2')T[w+did]=1;await sleep(did?2600:400)}await sleep(2500);
  {const f=p=>p.evaluate(()=>JSON.stringify([G.cur.hands,G.cur.tr,G.cur.pot,G.cur.seq]));const [x,y]=[await f(a),await f(b)];ok('swaps and doubles agree on both phones ('+Object.keys(T).join(' ')+')',x===y&&T.bsw&&(T.asw||T.bx2),[x,y].join(' <> '))}
  const [x,y]=[await st(a),await st(b)];ok('rounds played stay in step',x.seq===y.seq&&x.seq>=2&&x.h===y.h,JSON.stringify([x,y]));
  await a.evaluate(()=>toShelf());ok('choosing another pack brings both back to the packs',await wait(()=>b.evaluate(()=>!document.querySelector('#shelf').hidden)));await sleep(500);
  await a.click('#pack-animals',{force:true});ok('leader picks animals: same table',await wait(async()=>{const [x,y]=[await st(a),await st(b)];return x&&y&&x.gid===y.gid&&y.d==='animals'}))}
else{ok('both in the same room',await wait(async()=>/Lila/.test(await a.innerText('body'))&&/Leo/.test(await b.innerText('body'))&&await a.evaluate(()=>mode==='online')&&await b.evaluate(()=>mode==='online'),20000));await P.shot(g+'-1');
  const t=await a.evaluate(()=>[...document.querySelectorAll('button')].filter(e=>e.offsetParent).map(e=>e.textContent.trim()).filter(x=>x.length<30).join(' | '));console.log(t);
  await a.evaluate(()=>{const e=[...document.querySelectorAll('button')].find(e=>e.offsetParent&&/^(start|deal)/i.test(e.textContent.trim()));e&&e.click()});await sleep(4000);await P.shot(g+'-2');console.log('A:',(await a.innerText('body')).replace(/\s+/g,' ').slice(0,300));console.log('B:',(await b.innerText('body')).replace(/\s+/g,' ').slice(0,300))}
/* finish it: the party stats keep the result */
await a.evaluate(g=>{if(g==='wildtrumps')G.cur={...G.cur,phase:'over',hands:[G.cur.hands[0].concat(G.cur.hands[1]),[]]};else{G=JSON.parse(JSON.stringify(G));G.phase='over';if(g==='shed'){G.out=[1];G.shed=0}else G.winner=1}},g);
ok('result kept on both',await wait(async()=>/^(shed|cheat|wildtrumps) (Leo v Lila\*|Leo\* \d+ v Lila 0)$/.test(await P.stats()),7000),await P.stats());
console.log('errors',P.errs);console.log(g,bad+' failed');await P.end()})().catch(e=>{console.log(g,'CRASH',e.message);process.exit(1)});
