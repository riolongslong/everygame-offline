/* The four Head sports with two devices: same match, both players' controls work, faces and names right, same score at the end.
   node src/party_test/heads.js basketball,tennis,hockey,volleyball [screenshot folder] (Noggin League is in versus.js) */
const {party}=require('./party');let bad=0;
(async()=>{for(const g of (process.argv[2]||'basketball,tennis,hockey,volleyball').split(',')){const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'PASS ':'FAIL ')+g+': '+n+(!c&&x!=null?' — '+x:''))};
  const P=await party({names:['Leo','Lila'],widths:[1280,390],shots:process.argv[3]}),[a,b]=P.pages;try{await P.go(g);await P.sleep(800);await P.start(1);
    ok('both in one match',await P.wait(async()=>(await Promise.all(P.pages.map(p=>p.evaluate(()=>M&&M.mode==='net')))).every(Boolean),8000));
    /* each device chases the ball and swings, through its own keys */
    for(let i=0;i<2;i++)await P.pages[i].evaluate(i=>{window._h=setInterval(()=>{if(!M||M.mode!=='net')return;const p=M.p[i],d=M.ball.x-p.x-p.face*30;held.delete('ArrowLeft');held.delete('ArrowRight');if(Math.abs(d)>16)held.add(d<0?'ArrowLeft':'ArrowRight');latch.add(' ');if(Math.random()<.2)latch.add('ArrowUp')},90)},i);
    let mv=[0,0];for(let k=0;k<24;k++){await P.sleep(400);const v=await a.evaluate(()=>M.p.map(p=>Math.abs(p.vx)>40?1:0));mv=mv.map((x,i)=>x+v[i]);if(k===9)await P.shot(g+'-party')}
    ok('both players move',mv[0]>2&&mv[1]>2,mv.join('/'));
    ok('same score',await P.wait(async()=>{const s=await Promise.all(P.pages.map(p=>p.evaluate(()=>M.score.join())));return s[0]===s[1]},4000));
    const q=await Promise.all(P.pages.map(p=>p.evaluate(()=>M.p.map(p=>[p.x,p.ch.name,p.ch.px.name]))));ok('same places',Math.abs(q[0][0][0]-q[1][0][0])<90&&Math.abs(q[0][1][0]-q[1][1][0])<90,JSON.stringify(q));
    ok('same faces, party names',q[0][0][2]===q[1][0][2]&&q[0][1][2]===q[1][1][2]&&/Leo/.test(q[0][0][1])&&/Lila/.test(q[0][1][1]),JSON.stringify(q));
    for(const p of P.pages)await p.evaluate(()=>{clearInterval(window._h);held.clear()});await a.evaluate(()=>{M.score=[1,3];M.state='play';finish()});
    ok('result on both',await P.wait(async()=>/you lose/i.test(await a.innerText('#ov'))&&/you win/i.test(await b.innerText('#ov')),7000),(await a.innerText('#ov')).slice(0,60)+' | '+(await b.innerText('#ov')).slice(0,60));
    ok('no script errors',!P.errs.length,P.errs.slice(0,3).join(' ; '))}catch(e){ok('ran',false,e.message.slice(0,200))}await P.end()}console.log(bad+' failed')})();
