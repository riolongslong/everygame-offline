/* The src/duo games. node src/party_test/duo.js party|solo|two game,game|all [screenshot folder]
   party: two phones play a whole game and must agree throughout; includes a dropped connection and a reload.
   solo: a whole game against the computer at each level. two: a whole game on one phone. */
const {party}=require('./party');const {chromium}=require('playwright');const [,,how,list,dir]=process.argv;
let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'PASS ':'FAIL ')+n+(!c&&x!=null?' — '+x:''))};
const ALL='seastrike,flipside,pebblepits,highfive,doodleduo,insync';
/* runs in the page: one sensible move for whoever is asked, through the same buttons a finger uses */
function step(){
  const p=$('#ps');if(p){p.click();return 1}
  if(!G||U.busy||GAME.over(G))return 0;const s=me(),n=net();
  if(GAME.id==='doodleduo'){
    if(G.done){if(!n||U.seat===0){const b=$('#nx');if(b)b.click()}return 1}
    const S=n?U.seat:GAME.turn(G);
    if(G.w==null){if(S!==GAME.dr(G)||U.mode==='cpu')return 0;document.querySelector('[data-w]').click();return 1}
    if(n&&S===GAME.dr(G)){if(!G.st.length){const c=$('#pc'),r=c.getBoundingClientRect(),e=(t,x,y)=>c.dispatchEvent(new PointerEvent(t,{pointerId:3,clientX:r.left+x,clientY:r.top+y,bubbles:true}));e('pointerdown',30,30);e('pointermove',90,60);e('pointermove',120,120);e('pointerup',120,120)}return 0}
    if(n&&!G.st.length)return 0;window._g=(window._g||0)+1;$('#gi').value=window._g%3?'zebra':G.w;document.querySelector('.gs button').click();return 1}
  if(!canAct(s))return 0;
  if(GAME.id==='insync'){if(G.rv){if(!n||U.seat===0)$('#nx').click();return 1}const b=document.querySelector('[data-a]:not(:disabled)');if(!b)return 0;b.click();return 1}
  if(GAME.id==='seastrike'){if(!G.fl[s]){$('#rd').click();return 1}document.querySelectorAll('.big button')[topOdd(G,s)].click();return 1}
  if(GAME.id==='highfive'){if(G.l===3){$('#rl').click();return 1}document.querySelector('[data-c="'+worth(G.d,G.c[s])[1]+'"]').click();return 1}
  const h=GAME.hint(G,s);
  if(GAME.id==='flipside')document.querySelectorAll('.fb button')[h.i].click();
  else $$('.pit').find(b=>(+b.dataset.p+(GAME.v?7:0))%14===h.i).click();
  return 1}
function sig(){if(!G||U.busy)return null;const c=JSON.parse(JSON.stringify(G));for(const k of['n','bad','say','last','ag'])delete c[k];return JSON.stringify(c)}
async function onParty(g){
  const P=await party({names:['Leo','Lila'],widths:[1280,390],shots:dir}),[a,b]=P.pages;
  const same=()=>P.wait(async()=>{const[x,y]=await Promise.all(P.pages.map(p=>p.evaluate(sig)));return x&&x===y},6000);
  try{await P.go(g);await P.sleep(1200);await P.shot(g+'-menu');await P.start(1);ok(g+': same start',await same());if(g==='seastrike')await P.shot(g+'-place');
    let i=0,off=0,re=0;const t0=Date.now();
    while(Date.now()-t0<70000){
      const r=await Promise.all(P.pages.map(p=>p.evaluate(step).catch(e=>{ok(g+': move',false,e.message.slice(0,200));return 0})));if(r[0]||r[1])i++;await P.sleep(g==='pebblepits'?160:90);
      if(i>=6&&!off){off=1;P.relay.kill(b);ok(g+': agree after a dropped connection',await P.wait(()=>b.evaluate(()=>!document.querySelector('.egp-chip.off')),20000)&&await same())}
      if(i>=14&&!re){re=1;await P.shot(g+'-mid');await b.reload();ok(g+': a reload comes back to the same game',await P.wait(async()=>await b.evaluate(()=>net()&&!!G),20000)&&await same())}
      if(await a.evaluate(()=>!!G&&!!GAME.over(G)))break}
    ok(g+': game finishes, both agree',await a.evaluate(()=>!!GAME.over(G))&&await same(),i+' moves');await P.sleep(2600);await P.shot(g+'-end');
    const T=await Promise.all(P.pages.map(p=>p.innerText('#ov')));
    ok(g+': result on both',g==='insync'?/in sync/.test(T[0])&&T[0]===T[1]:/draw/i.test(T[0])||/you win/i.test(T[0])!==/you win/i.test(T[1]),T.join('|').slice(0,160));
    await b.click('#ag');await P.sleep(4600);ok(g+': play again',await a.evaluate(()=>net()&&!GAME.over(G))&&await same(),(await Promise.all(P.pages.map(p=>p.evaluate(()=>JSON.stringify(G).slice(0,330)+' busy '+U.busy+' ov '+$('#ov').innerText.slice(0,40))))).join(' || '));ok(g+': no errors',!P.errs.length,P.errs.slice(0,3).join(';'))
  }catch(e){ok(g+': ran',false,e.message.slice(0,300))}
  await P.end()}
async function onPhone(g){
  const b=await chromium.launch(),c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),p=await c.newPage(),E=[];p.on('pageerror',e=>E.push(e.message));
  for(const l of how==='solo'?['easy','normal','hard']:['normal']){
    await p.goto('http://localhost:8790/'+g+'/index.html');await p.waitForTimeout(500);await p.click(`#sM [data-v=${how==='solo'?'cpu':'two'}]`);await p.click(`#sL [data-v=${l}]`);await p.click('#pl');
    await p.evaluate(()=>{GAME.think=30;GAME.holdMs=60;if(GAME.anim)GAME.anim=async()=>{}});
    let i=0,h=0;const t0=Date.now();
    while(Date.now()-t0<30000){
      if(await p.evaluate(step))i++;await p.waitForTimeout(40);
      if(i>=4&&!h){h=1;await p.evaluate(()=>{const b=$('#hintB');if(!b.disabled)b.click()});if(dir)await p.screenshot({path:`${dir}/${g}-${how}-${l}.png`})}
      if(await p.evaluate(()=>!!G&&!!GAME.over(G)))break}
    ok(`${g} ${how} ${l}: finishes`,await p.evaluate(()=>!!GAME.over(G)),i+' moves, '+await p.innerText('#msg'));console.log('   score',await p.evaluate(()=>GAME.score(G).join('-')))}
  ok(g+': no errors',!E.length,E.slice(0,3).join(';'));await b.close()}
(async()=>{for(const g of (!list||list==='all'?ALL:list).split(','))await(how==='party'?onParty(g):onPhone(g));console.log(bad+' failed')})();
