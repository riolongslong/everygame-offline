/* The turn clock and agreed draws in Crossbar, Three-Peat and GeoGrid (shared/turns.js).
   node src/party_test/turns.js solo|party [games] [screenshot folder]   (serve the repo on 8790) */
const {chromium}=require('playwright'),{party}=require('./party');const how=process.argv[2]||'solo',games=(process.argv[3]||'crossbar,threepeat,geogrid').split(','),shots=process.argv[4];
let bad=0;const ok=(g,n,c,x)=>{if(!c)bad++;console.log((c?'PASS ':'FAIL ')+g+': '+n+(!c&&x!=null?' — '+JSON.stringify(x):''))},zz=ms=>new Promise(r=>setTimeout(r,ms));
const until=async(f,ms=9000)=>{const t=Date.now();while(Date.now()-t<ms){try{if(await f())return true}catch(e){}await zz(100)}return false};
/* the same questions for both kinds of page */
const geo=g=>g==='geogrid',V=(g,k)=>({turn:geo(g)?'M.turn':'G.turn',over:geo(g)?'M.done':'G.over',agreed:geo(g)?'!!M.agreed&&M.result==="draw"':'!!G.agreed&&!G.winner',free:geo(g)?'!settling':'!cpuBusy',
  dead:geo(g)?'M.cells=["X","O","X","X","O","O",null,"X",null].map((o,i)=>o&&{name:NAMES[i],o});renderAll()':'G.cells=["X","O","X","X","O","O",null,"X",null].map((m,i)=>m&&{m,p:i});render()',
  open:geo(g)?'openSearch([...Array(9).keys()].find(i=>!M.cells[i]))':'tapCell([...Array(9).keys()].find(i=>!G.cells[i]))',
  wrong:geo(g)?'(()=>{const i=[...Array(9).keys()].find(i=>!M.cells[i]);openSearch(i);submitGuess(NAMES.find(n=>!M.used.includes(n)&&!fits(n,i)))})()':'(()=>{const i=[...Array(9).keys()].find(i=>!G.cells[i]);tapCell(i);submit(P.find(p=>!fits(p,G.grid.rows[i/3|0])))})()'}[k]);
const ev=(p,s)=>p.evaluate(s=>(0,eval)(s),s),txt=p=>p.innerText('body');
async function solo(b,g,w){const c=await b.newContext({viewport:{width:w,height:w<500?844:800},...(w<500?{isMobile:true,hasTouch:true}:{})}),p=await c.newPage(),T=g+' '+w;p.setDefaultTimeout(6000);p.on('pageerror',e=>ok(T,'error '+e.message,0));await p.route(/^https:/,r=>r.abort());
  const begin=async m=>{await p.goto('http://localhost:8790/'+g+'/index.html');await p.evaluate(()=>localStorage.clear());await p.reload();if(geo(g)){await p.click(`#modeSeg [data-v=${m}]`);await p.click('#playRandom')}else{await p.click(`[data-mode=${m}]`);await p.click('#playBtn')}await zz(500)};
  await begin('two');ok(T,'a minute on the clock without asking',await until(async()=>{const n=await ev(p,'TURN.left()');return n>55&&n<=60}));
  await ev(p,V(g,'open'));await zz(700);const c1=await p.evaluate(()=>[...document.querySelectorAll('[data-tclk]')].filter(e=>e.getClientRects().length).map(e=>e.textContent));ok(T,'the clock shows while you type',c1.some(t=>/^5\ds$/.test(t)),c1);
  if(shots)await p.screenshot({path:`${shots}/${g}-${w}-sheet.png`});
  await ev(p,'TURN.skip(2)');ok(T,'out of time: the turn passes and the sheet closes',await until(async()=>await ev(p,V(g,'turn'))==='O'&&!(await p.locator(geo(g)?'#searchModal':'#guessOv').isVisible()),4500));
  ok(T,'a fresh minute for the next player',await until(async()=>await ev(p,'TURN.left()')>55,1500));
  await p.click('[data-draw]');ok(T,'the other player is asked',/Player (1|X), do you agree/.test(await txt(p)));if(shots)await p.screenshot({path:`${shots}/${g}-${w}-ask.png`});
  const a=await ev(p,'TURN.left()');await zz(1300);ok(T,'the clock waits while they answer',await ev(p,'TURN.left()')===a);await p.click('.egdr .n');await zz(200);
  ok(T,'play on: the game goes on, one offer a turn',!(await ev(p,V(g,'over')))&&await p.locator('[data-draw]').isDisabled());
  await p.click('#passBtn');await until(()=>p.locator('[data-draw]').isEnabled(),2000);await p.click('[data-draw]');await p.click('.egdr .y');ok(T,'agreed: the game ends as a draw',await until(async()=>await ev(p,V(g,'agreed'))&&/Draw agreed/i.test(await txt(p))));await zz(1200);if(shots)await p.screenshot({path:`${shots}/${g}-${w}-end.png`});
  await begin('cpu');await until(async()=>await ev(p,V(g,'turn'))==='X');await p.click('[data-draw]');ok(T,'the computer plays on at the start',await until(async()=>/wants to play on/.test(await txt(p)),2500)&&!(await ev(p,V(g,'over'))));
  if(shots)await p.screenshot({path:`${shots}/${g}-${w}-cpu.png`});await ev(p,'TURN.skip(1)');ok(T,'out of time: the computer plays, then it is you with a fresh minute',await until(async()=>await ev(p,V(g,'turn'))==='O',3000)&&await until(async()=>await ev(p,V(g,'turn'))==='X'&&await ev(p,V(g,'free'))&&await ev(p,'TURN.left()')>50,12000));
  await ev(p,V(g,'dead'));await zz(300);await p.click('[data-draw]');ok(T,'and agrees when it can no longer win',await until(()=>ev(p,V(g,'agreed')),2500));
  await p.goto('http://localhost:8790/'+g+'/index.html');await zz(500);if(geo(g)){await p.click('#clkSeg [data-v="0"]');if(shots)await p.screenshot({path:`${shots}/${g}-${w}-menu.png`});await p.click('#playRandom')}else{await p.click('[data-clock="0"]');if(shots)await p.screenshot({path:`${shots}/${g}-${w}-menu.png`});await p.click('#playBtn')}await zz(900);ok(T,'no clock when you turn it off',await p.evaluate(()=>[...document.querySelectorAll('[data-tclk]')].every(e=>!e.textContent)));
  const wide=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok(T,'nothing runs off the side',wide<=0,wide);await c.close()}
async function two(g){const P=await party({names:['Leo','Lila'],widths:[1280,390],shots}),[A,B]=P.pages;P.errs.length=0;await P.go(g);await P.start(1);await until(async()=>await ev(A,'!!TURN.left()'));
  const mine=p=>ev(p,geo(g)?'!M.done&&!isCpuTurn()':g==='threepeat'?'G.turn===PT.sym()':"G.turn==='X'"),who=async()=>await mine(A)?[A,B]:[B,A];
  let [x,y]=await who();ok(g,'one to move, both see a minute',await mine(x)&&!(await mine(y))&&await ev(x,'TURN.left()')>50&&await ev(y,'TURN.left()')>50);ok(g,'only the one to move can offer',await x.locator('[data-draw]').isEnabled()&&await y.locator('[data-draw]').isDisabled());
  await x.click('[data-draw]');ok(g,'the friend is asked by name',await until(async()=>/(Leo|Lila) offers a draw/.test(await txt(y))));await P.shot(g+'-ask');await y.click('.egdr .n');ok(g,'play on is passed back',await until(async()=>/(Leo|Lila) wants to play on/.test(await txt(x))));
  await ev(x,'TURN.skip(1)');ok(g,'out of time passes the turn on both',await until(async()=>!(await mine(x))&&await mine(y),6000));[x,y]=[y,x];
  /* an offer, then a move before the answer: the yes comes too late */
  await x.click('[data-draw]');await until(async()=>/offers a draw/.test(await txt(y)));await ev(y,"window._y=document.querySelector('.egdr .y')");await ev(x,V(g,'wrong'));await ev(y,'_y.click()');await until(async()=>await mine(y),4000);await zz(900);ok(g,'moving on takes the offer back',!(await ev(x,V(g,'over')))&&!(await ev(y,V(g,'over')))&&!/offers a draw/.test(await txt(y)));
  [x,y]=await who();await x.click('[data-draw]');await until(()=>y.locator('.egdr .y').isVisible());await y.click('.egdr .y');ok(g,'agreed: a draw on both',await until(async()=>await ev(x,V(g,'agreed'))&&await ev(y,V(g,'agreed'))));await zz(1500);await P.shot(g+'-end');
  const t=await txt(A)+await txt(B);ok(g,'both read "Draw agreed"',(t.match(/draw agreed/gi)||[]).length>=2);ok(g,'no script errors',!P.errs.length,P.errs.slice(0,3));const st=await P.stats();ok(g,'kept in the party stats as a draw',/v/.test(st)&&!/\*|DIFF/.test(st),st);await P.end()}
(async()=>{if(how==='party')for(const g of games)await two(g);else{const b=await chromium.launch();await Promise.all(games.flatMap(g=>[390,1280].map(w=>solo(b,g,w).catch(e=>ok(g+' '+w,'ran: '+e.message.slice(0,200),0)))));await b.close()}
console.log(bad+' failed')})().catch(e=>{console.log('CRASH',e.message.slice(0,400));process.exit(1)});
