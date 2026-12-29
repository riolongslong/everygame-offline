/* Helper: makes a party of any size through the hub, and takes everyone into a game. See README.md.
   const {party}=require('./party'); const P=await party({names:['Leo','Lila'],widths:[1280,390]}); await P.go('blobfeast'); ... await P.end() */
/* friends live in different countries: the phones' clocks, and even their dates, differ */const ZONE=['Europe/London','Pacific/Kiritimati','America/Los_Angeles','Europe/Paris'];
const {chromium}=require('playwright');const wire=require('./relay');const U=process.env.URL||'http://localhost:8790/';
exports.party=async function({names=['Leo','Lila'],widths=[1280,390],shots,args}={}){
  const b=await chromium.launch({args:args||[]}),errs=[],ctx=[],pages=[];
  for(let i=0;i<names.length;i++){const w=widths[i]||390;ctx.push(await b.newContext({timezoneId:ZONE[i%ZONE.length],viewport:{width:w,height:w<500?844:800},...(w<500?{isMobile:true,hasTouch:true}:{})}))}
  const relay=await wire(ctx);
  for(let i=0;i<names.length;i++){const p=await ctx[i].newPage();pages.push(p);p.on('pageerror',e=>/Transition/.test(e.message)||errs.push(names[i]+': '+e.message+' @ '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error'&&!/Transition|ERR_|Failed to load|navigator\.vibrate/.test(m.text()))errs.push(names[i]+' console: '+m.text().slice(0,200))});p.on('dialog',d=>d.accept())}
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const wait=async(fn,ms=15000)=>{const t=Date.now();while(Date.now()-t<ms){try{if(await fn())return true}catch(e){}await sleep(200)}return false};
  await Promise.all(pages.map(async(p,i)=>{await p.goto(U);await p.evaluate(n=>{localStorage.clear();localStorage.setItem('eg.name',JSON.stringify(n))},names[i]);await p.reload();await p.waitForTimeout(400)}));
  await pages[0].evaluate(()=>PARTY_open());await pages[0].click('[data-a=create]');await sleep(700);
  const code=await pages[0].evaluate(()=>JSON.parse(localStorage.getItem('eg.party')).code);
  for(const p of pages.slice(1)){await p.evaluate(()=>PARTY_open());await p.fill('#ptcode',code);await p.click('[data-a=join]');await sleep(300)}
  await wait(()=>pages[0].evaluate(n=>JSON.parse(localStorage.getItem('eg.party')).S.members.length===n,names.length));
  await pages[0].click('[data-mode=leader]').catch(()=>{});await sleep(200);
  const P={b,ctx,pages,errs,relay,sleep,wait,names,
    connected:(n=names.length)=>wait(async()=>{for(const p of pages)if(!p.isClosed()&&!(await p.evaluate(n=>window.EGParty&&EGParty.members().length===n&&!EGParty.members().some(m=>m.re)&&!document.querySelector('.egp-chip.off'),n)))return false;return true},20000),
    /* straight to a game: every device opens it, as after the leader's countdown */
    go:async g=>{await Promise.all(pages.map(p=>p.goto(U+g+'/index.html')));const ok=await P.connected();await sleep(300);return ok},
    /* press Start with party on one device and wait out the 3-2-1 */
    /* the head sports ask both players who they want to be first: keep whoever is highlighted */
    pick:async(ms=3000)=>{const two=pages.slice(0,2);if(!await wait(async()=>(await Promise.all(two.map(p=>p.evaluate(()=>!!document.querySelector('.hkp .kp'))))).every(Boolean),ms))return false;for(const p of two)await p.click('.hkp .kp');await sleep(500);return true},
    /* only the leader's phone has the button, whoever the test asked */start:async(i=0)=>{await wait(async()=>{for(let k=0;k<pages.length;k++)if(!pages[k].isClosed()&&await pages[k].evaluate(()=>!!document.querySelector('.egp-card .go')).catch(()=>0)){i=k;return true}return false},20000);const heads=await pages[i].evaluate(()=>!!(window.HK&&HK.choose));if(heads&&await P.pick(await pages[i].evaluate(()=>document.documentElement.dataset.game)==='noggin'?1:3000))return;await wait(()=>pages[i].evaluate(()=>{const b=document.querySelector('.egp-card .go');return b&&!b.disabled}));await pages[i].click('.egp-card .go');await sleep(4200);if(heads)await P.pick()},
    shot:async(n)=>{if(shots)for(let i=0;i<pages.length;i++)if(!pages[i].isClosed())await pages[i].screenshot({path:`${shots}/${n}-${names[i]}.png`}).catch(()=>{})},
    /* what the party stats kept, from each device (they should agree) */
    stats:async()=>{const L=await Promise.all(pages.map(p=>p.isClosed()?null:p.evaluate(()=>{const d=JSON.parse(localStorage.getItem('eg.rivals')||'{"r":[]}');return d.r.map(x=>x.g+' '+(x.co?'together ':'')+x.p.map(a=>a[1]+(x.w.includes(a[0])?'*':'')+(a[2]==null?'':' '+a[2])).join(' v '))}).catch(()=>null)));const u=[...new Set(L.filter(Boolean).map(x=>x.join(' | ')))];return u.length===1?(u[0]||'none'):'DIFFERENT: '+JSON.stringify(L)},
    end:async()=>{try{if(pages.some(p=>!p.isClosed())){await sleep(900);console.log('  stats kept: '+await P.stats())}}catch(e){}return b.close()}};
  if(shots)require('fs').mkdirSync(shots,{recursive:true});return P};
