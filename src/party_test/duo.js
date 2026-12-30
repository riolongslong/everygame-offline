/* The src/duo games. node src/party_test/duo.js party|solo|two game,game|all [screenshot folder]
   party: two phones play a whole game and must agree throughout; includes a dropped connection and a reload.
   solo: a whole game against the computer at each level. two: a whole game on one phone.
   OPT=guess (or any other choice in the game's menu) plays that version. */
const {party}=require('./party');const {chromium}=require('playwright');const [,,how,list,dir]=process.argv;
const GL=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'];let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'PASS ':'FAIL ')+n+(!c&&x!=null?' — '+x:''))};
const ALL='seastrike,flipside,pebblepits,highfive,doodleduo,insync,fineline,inthatorder,onemind,pindrop,puttparty,longdrive,trueaim,cannoncove,slidestones,turbokick,ricochet,wobblewrestle,floppyballers,hedgehop,ninelives,cuptoss,tinygp,zoopile,braindrop';
/* runs in the page: one sensible move for whoever is asked, through the same buttons a finger uses */
function step(){
  const p=$('#ps');if(p){p.click();return 1}
  if(!G||U.busy||GAME.over(G))return 0;const s=me(),n=net();
  /* live action: a robot works the on-screen stick; it plays faster than life after a while */
  if(GAME.rt){if(window.BOT)return 1;window._k=(window._k||0)+1;if(!window._b){window._b={x:0,y:0,b:0};window._c={x:0,y:0,b:0};window._f=setInterval(()=>{if(!G)return;for(const i of U.mode==='two'?[0,1]:[0]){const o=i?window._c:window._b,w=U.mode==='two'?i:me();GAME.robot(G,'normal',.033*SPD,o,w);const q=flipV()?-1:1;TCH[i].x=o.x*q;TCH[i].y=o.y*q;TCH[i].b=o.b}},33)}if(window._k>60)SPD=Math.max(SPD,4);/* the rest of the match, from 3-3 */if(window._k===61&&(!n||U.seat===0))G.sc=[3,3];return 1}
  if(GAME.fire||GAME.loose&&GAME.best||GAME.id==='cuptoss'||GAME.id==='pindrop'){if(!canAct(s))return 0;window._k=(window._k||(GAME.id==='pindrop'?7:0))+1;/* 3D is slow to draw here: not every picture */if(window._k>6&&typeof R3!=='undefined'&&R3&&!R3._o){R3._o=R3.render;let n=0;R3.render=(a,b)=>{if(n++%40===0)R3._o.call(R3,a,b)}}if(window._k>2)SPD=Math.max(SPD,20);go(GAME.best(G,s,'hard'));return 1}
  if(GAME.id==='doodleduo'){
    if(G.done){if(!n||U.seat===0){const b=$('#nx');if(b)b.click()}return 1}
    const S=n?U.seat:GAME.turn(G);
    if(G.w==null){if(S!==GAME.dr(G)||U.mode==='cpu')return 0;document.querySelector('[data-w]').click();return 1}
    if(n&&S===GAME.dr(G)){if(!G.st.length){const c=$('#pc'),r=c.getBoundingClientRect(),e=(t,x,y)=>c.dispatchEvent(new PointerEvent(t,{pointerId:3,clientX:r.left+x,clientY:r.top+y,bubbles:true}));e('pointerdown',30,30);e('pointermove',90,60);e('pointermove',120,120);e('pointerup',120,120)}return 0}
    if(n&&!G.st.length)return 0;window._g=(window._g||0)+1;$('#gi').value=window._g%3?'zebra':G.w;document.querySelector('.gs button').click();return 1}
  if(typeof ST!=='undefined'&&ST&&!ST.skip){ST.skip=25;Object.defineProperty(GAME,'think',{value:200})}if(!canAct(s))return 0;if(GAME.auto){if(typeof SPD!=='undefined')SPD=6;go(GAME.auto(G,s));return 1}
  if(GAME.id==='insync'){if(G.rv){if(!n||U.seat===0)$('#nx').click();return 1}const b=document.querySelector('[data-a]:not(:disabled)');if(!b)return 0;b.click();return 1}
  if(['fineline','inthatorder','onemind'].includes(GAME.id)){if($('#nx')){if(!n||U.seat===0)$('#nx').click();return 1}
    if(GAME.id==='fineline'){if($('#ci')){$('#ci').value='something about '+'abcdefgh'[G.k];document.querySelector('.gs button').click();return 1}if(!$('#lk1'))return 0;const d=$('#dl'),r=d.getBoundingClientRect(),q=pol(clamp(G.q[G.k].t+[2,12,-9][G.k%3],0,100),150),e=t=>d.dispatchEvent(new PointerEvent(t,{pointerId:1,clientX:r.left+q[0]/400*r.width,clientY:r.top+q[1]/226*r.height,bubbles:true}));e('pointerdown');e('pointermove');e('pointerup');$('#lk1').click();return 1}
    if(GAME.id==='inthatorder'){const k=document.querySelector('#lk1:not(:disabled)');if(k){k.click();return 1}const b=document.querySelector('[data-x]:not(.in):not(:disabled)');if(!b)return 0;b.click();return 1}
    if(!$('#wi'))return 0;const L=both(G.w[0],G.w[1],GAME.said(G)).slice(0,3),w=(L[(s+G.h.length+G.s)%2&&G.h.length<2?1:0]||[HUB.find(h=>!GAME.why(G,h))])[0];$('#wi').value=w;document.querySelector('.gs button').click();return 1}
  if(GAME.id==='seastrike'){if(!G.fl[s]){$('#rd').click();return 1}document.querySelectorAll('.big button')[topOdd(G,s)].click();return 1}
  if(GAME.id==='highfive'){if(G.l===3){$('#rl').click();return 1}document.querySelector('[data-c="'+worth(G.d,G.c[s])[1]+'"]').click();return 1}
  const h=GAME.hint(G,s);
  if(GAME.id==='flipside')document.querySelectorAll('.fb button')[h.i].click();
  else $$('.pit').find(b=>(+b.dataset.p+(GAME.v?7:0))%14===h.i).click();
  return 1}
function sig(){if(!G||U.busy)return null;if(GAME.rt)return G.sc.join()+(G.w==null?'':'w'+G.w);const c=JSON.parse(JSON.stringify(G));for(const k of['n','bad','say','last','ag'])delete c[k];return JSON.stringify(c)}
async function onParty(g){
  const P=await party({names:['Leo','Lila'],widths:[1280,390],shots:dir,args:GL}),[a,b]=P.pages;
  const same=()=>P.wait(async()=>{const[x,y]=await Promise.all(P.pages.map(p=>p.evaluate(sig)));return x&&x===y},15000);
  try{await P.go(g);await P.sleep(1200);if(process.env.OPT)await a.evaluate(o=>{U.opt=o},process.env.OPT);await P.shot(g+'-menu');await P.start(1);ok(g+': same start',await same());if(g==='seastrike')await P.shot(g+'-place');
    let i=0,off=0,re=0;const t0=Date.now();
    while(Date.now()-t0<70000){
      const r=await Promise.all(P.pages.map(p=>p.evaluate(step).catch(e=>{ok(g+': move',false,e.message.slice(0,200));return 0})));if(r[0]||r[1])i++;await P.sleep(g==='pebblepits'?160:90);
      if(i>=6&&!off){off=1;P.relay.kill(b);ok(g+': agree after a dropped connection',await P.wait(()=>b.evaluate(()=>!document.querySelector('.egp-chip.off')),20000)&&await same())}
      if(i===6)await P.shot(g+'-mid');if(i>=14&&!re){re=1;await b.reload();ok(g+': a reload comes back to the same game',await P.wait(async()=>await b.evaluate(()=>net()&&!!G),20000)&&await same())}
      if(i===40&&await a.evaluate(()=>!!GAME.rt)){const o=await Promise.all(P.pages.map(p=>p.evaluate(()=>GAME.objs(G).map(q=>[q.x,q.y]))));const d=Math.max(...o[0].slice(0,2).map((q,k)=>Math.hypot(q[0]-o[1][k][0],q[1]-o[1][k][1])));ok(g+': both phones show the same places',d<45,Math.round(d))}
      if(await a.evaluate(()=>!!G&&!!GAME.over(G)))break}
    ok(g+': game finishes, both agree',await a.evaluate(()=>!!GAME.over(G))&&await same(),i+' moves');await P.sleep(2600);await P.shot(g+'-end');
    const T=await Promise.all(P.pages.map(p=>p.innerText('#ov')));
    ok(g+': result on both',g==='fineline'||g==='onemind'?T[0]===T[1]&&/out of|mind/i.test(T[0]):g==='insync'&&process.env.OPT!=='guess'?/in sync/.test(T[0])&&T[0]===T[1]:/draw/i.test(T[0])||/you win/i.test(T[0])!==/you win/i.test(T[1]),T.join('|').slice(0,160));
    await b.click('#ag');await a.click('#egpBan button');await P.sleep(4600);ok(g+': play again',await a.evaluate(()=>net()&&!GAME.over(G))&&await same(),(await Promise.all(P.pages.map(p=>p.evaluate(()=>JSON.stringify(G).slice(0,330)+' busy '+U.busy+' ov '+$('#ov').innerText.slice(0,40))))).join(' || '));ok(g+': no errors',!P.errs.length,P.errs.slice(0,3).join(';'))
  }catch(e){ok(g+': ran',false,e.message.slice(0,300))}
  await P.end()}
async function onPhone(g){
  const b=await chromium.launch({args:GL}),c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),p=await c.newPage(),E=[];p.on('pageerror',e=>E.push(e.message));
  for(const l of how==='solo'?['easy','normal','hard']:['normal']){
    await p.goto('http://localhost:8790/'+g+'/index.html');await p.waitForTimeout(500);await p.click(`#sM [data-v=${how==='solo'?'cpu':'two'}]`);await p.click(`#sL [data-v=${l}]`);if(process.env.OPT)await p.click(`#sO [data-v=${process.env.OPT}]`);await p.click('#pl');
    await p.evaluate(()=>{if(typeof SPD!=='undefined')SPD=60;window._k=0;if(GAME.rt){SPD=8;window.BOT=U.mode==="cpu"}GAME.think=30;GAME.holdMs=60;if(GAME.anim&&typeof SPD==='undefined')GAME.anim=async()=>{}});
    let i=0,h=0;const t0=Date.now();
    while(Date.now()-t0<30000){
      if(await p.evaluate(step))i++;await p.waitForTimeout(40);
      if(i>=4&&!h){h=1;await p.evaluate(()=>{const b=$('#hintB');if(!b.disabled)b.click()});if(dir)await p.screenshot({path:`${dir}/${g}-${how}-${l}.png`})}
      if(await p.evaluate(()=>!!G&&!!GAME.over(G)))break}
    ok(`${g} ${how} ${l}: finishes`,await p.evaluate(()=>!!GAME.over(G)),i+' moves, '+await p.innerText('#msg'));console.log('   score',await p.evaluate(()=>GAME.score(G).join('-')))}
  ok(g+': no errors',!E.length,E.slice(0,3).join(';'));await b.close()}
(async()=>{for(const g of (!list||list==='all'?ALL:list).split(','))await(how==='party'?onParty(g):onPhone(g));console.log(bad+' failed')})();
