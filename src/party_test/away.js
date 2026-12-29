/* Leaving the app mid-match: the game waits, seats stay, nothing restarts. A page that really reloads starts a new
   match with the same seats. node src/party_test/away.js [shots]  (serve the repo on 8790 first) */
const {party}=require('./party');const shots=process.argv[2];let pass=0,fail=0;
const ok=(c,t)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+t)};
(async()=>{
  if(process.env.ONLY!=='c4'){
  /* crossbar: friend-against-friend game; the leader (Leo) leaves the app for 70 seconds, then Lila does */
  let P=await party({names:['Leo','Lila'],widths:[1280,390],shots});const [A,B]=P.pages;
  ok(await P.go('crossbar'),'both in Crossbar');await P.start(1);
  const st=p=>p.evaluate(()=>{const N=EGParty.vs;return JSON.stringify({on:N.on,seat:N.seat,first:N.first,p:N.p,mark:window.__mark||0})});
  await Promise.all(P.pages.map(p=>p.evaluate(()=>{window.__mark=1})));
  const s0=[await st(A),await st(B)];console.log('  start',s0.join(' | '));ok(JSON.parse(s0[0]).on&&JSON.parse(s0[1]).on,'match on');
  for(const [who,idx] of [['Leo (leader)',0],['Lila',1]]){
    await P.relay.sleep(P.pages[idx],true);await P.sleep(70000);
    const other=P.pages[1-idx];const t=await other.evaluate(()=>[...document.querySelectorAll('.egp-toast')].map(e=>e.textContent).join(' / '));
    console.log('  while away, the other sees:',t||'(no toast now)');await P.shot('away-'+idx);
    await P.relay.sleep(P.pages[idx],false);await P.sleep(9000);
    const s=[await st(A),await st(B)];console.log('  after',who,'came back:',s.join(' | '));
    ok(s[0]===s0[0]&&s[1]===s0[1],'same match, same seats, no reload after '+who+' left the app for 70s')}
  await P.end();}
  /* 4 in a Row (old-style wired game): Lila leaves the app 70s, then her page really reloads */
  P=await party({names:['Leo','Lila'],widths:[1280,390],shots});const [C,D]=P.pages;
  ok(await P.go('connect4'),'both in 4 in a Row');await P.start();await P.sleep(2500);
  const seat=p=>p.evaluate(()=>{const d=EGParty.duel?null:null;return document.body.innerText.replace(/\s+/g,' ').match(/(Your turn|turn|Waiting)[^.]{0,30}/i)?.[0]||'?'});
  await Promise.all(P.pages.map(p=>p.evaluate(()=>{window.__mark=1})));
  await P.relay.sleep(D,true);await P.sleep(70000);await P.relay.sleep(D,false);await P.sleep(8000);
  const m=await Promise.all(P.pages.map(p=>p.evaluate(()=>window.__mark||0)));ok(m[0]===1&&m[1]===1,'4 in a Row: nobody reloaded after 70s away');
  console.log('  ',await seat(C),'|',await seat(D));
  await C.evaluate(()=>{window.__T=[];new MutationObserver(()=>document.querySelectorAll('.egp-toast').forEach(e=>{if(!__T.includes(e.textContent))__T.push(e.textContent)})).observe(document.body,{childList:true,subtree:true,characterData:true})});
  await D.reload();await P.connected();await P.sleep(14000);
  const t=await C.evaluate(()=>__T.join(' / '));ok(/restarted/.test(t),'4 in a Row: a real reload starts a new match on both, and says why');console.log('  after Lila reloaded, Leo sees:',t);
  console.log('  ',await seat(C),'|',await seat(D));await P.shot('reload');
  console.log(P.errs.filter(e=>!/WebSocket/.test(e)).join('\n')||'no errors');await P.end();
  console.log(pass+' passed, '+fail+' failed');process.exit(fail?1:0)})();
