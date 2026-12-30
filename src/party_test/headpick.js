/* Picking your player before a party match in the six head games, with real taps: the match starts the moment both have chosen,
   both phones show the same two players, the 15 seconds run out into whoever is highlighted, a rematch asks again.
   node src/party_test/headpick.js [games] [screenshot folder]   (serve the repo on 8790) */
const {party}=require('./party');let bad=0;
(async()=>{for(const g of (process.argv[2]||'basketball,tennis,hockey,volleyball,boxing,noggin').split(',')){const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'PASS ':'FAIL ')+g+': '+n+(!c&&x!=null?' - '+JSON.stringify(x):''))};
  const P=await party({names:['Leo','Lila'],widths:[1280,390],shots:process.argv[3]}),[a,b]=P.pages,nog=g==='noggin';try{await P.go(g);
    const up=()=>Promise.all(P.pages.map(p=>p.evaluate(()=>!!document.querySelector('.hkp')))),all=async v=>(await up()).every(x=>x===v);
    const who=()=>Promise.all(P.pages.map(p=>p.evaluate(nog=>M&&M.mode==='net'?M.p.map(q=>nog?q.team.star.name:q.ch.px?q.ch.px.name:'you:'+q.ch.face.id):null,nog)));
    /* only the leader's phone has the button */const press=async()=>{let k=-1;await P.wait(async()=>{for(let i=0;i<2;i++)if(await P.pages[i].evaluate(()=>{const b=document.querySelector('.egp-card .go');return!!b&&!b.disabled})){k=i;return true}},9000);await P.pages[Math.max(0,k)].click('.egp-card .go')};
    await press();
    ok('both are asked',await P.wait(()=>all(true),8000),await up());await P.sleep(600);await P.shot(g+'-pick');
    const tap=(p,i)=>p.locator('.hkp .ls button').nth(i).click(),nm=(p,i)=>p.locator('.hkp .ls button b').nth(i).innerText();
    const A=await nm(a,4),B=await nm(b,3);let t=Date.now();await tap(a,4);await P.sleep(700);
    ok('one choice does not start it',await all(true));ok('the other sees it',(await b.innerText('.hkp .sd.r')).includes(A),await b.innerText('.hkp .sd.r'));ok('says who it waits for',/Waiting for Lila/.test(await a.innerText('.hkp .kp')));await P.shot(g+'-wait');
    t=Date.now();await tap(b,3);ok('starts as soon as both have',await P.wait(async()=>(await all(false))&&(await who()).every(Boolean),3000));ok('in under two seconds',Date.now()-t<2000,Date.now()-t);
    let w=await who();const s=x=>x.replace(/\u00a0/g,' ');ok('right players on both screens',w.every(x=>x&&s(x[0])===s(A)&&s(x[1])===s(B)),[w,A,B]);await P.sleep(1500);await P.shot(g+'-match');
    /* a rematch asks again; nobody taps, so the time runs out */
    await a.evaluate(()=>{M.score=[3,1];if('ko'in M)M.ko=0;M.state='play';finish()});await P.sleep(2500);
    /* in Noggin League anybody but the leader only asks for one */const lead=nog&&await a.evaluate(()=>EGParty.isLeader())?a:b,re=lead.locator('#ov button:has-text("Rematch"),.sheet button:has-text("Rematch")').first();await re.click({timeout:8000});ok('a rematch asks again',await P.wait(()=>all(true),8000));t=Date.now();
    ok('last choice is kept',(await b.innerText('.hkp .ls [aria-pressed=true] b'))===B);
    ok('time up starts it',await P.wait(async()=>(await all(false))&&(await who()).every(Boolean),18000));const e=(Date.now()-t)/1000;ok('after 15 seconds',e>12&&e<17.5,e);
    w=await who();ok('with whoever was highlighted',w.every(x=>x&&s(x[0])===s(A)&&s(x[1])===s(B)),[w,A,B]);
    ok('no script errors',!P.errs.length,P.errs.slice(0,3))}catch(e){ok('ran',false,e.message.slice(0,300))}await P.end()}console.log(bad+' failed')})();
