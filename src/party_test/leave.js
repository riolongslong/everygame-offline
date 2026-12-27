/* Can you leave a game by accident? Every game, on a phone: the back arrow and the phone's own back ask first once you have touched the game,
   Keep playing keeps the page, Leave goes home, and an untouched game leaves at once. node src/party_test/leave.js [part of 4, 0-3] [game,game]  (serve the repo on 8790) */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),R=path.join(__dirname,'../..'),part=process.argv[2];
let L=fs.readdirSync(R).filter(d=>fs.existsSync(path.join(R,d,'index.html'))&&!/^(shop|rarebit|src|\.)/.test(d)).sort();if(process.argv[3])L=process.argv[3].split(',');else if(part!=null)L=L.filter((_,i)=>i%4===+part);
(async()=>{const b=await chromium.launch(),U='http://localhost:8790/';let bad=0;const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});await c.route(/^https:/,r=>r.abort());
 for(const g of L){const p=await c.newPage(),E=[];p.setDefaultTimeout(12000);p.on('pageerror',e=>/Transition/.test(e.message)||E.push('error '+e.message.slice(0,80)));const q=()=>p.evaluate(()=>!!document.querySelector('#egLeave')),at=()=>new URL(p.url()).pathname;
  const arrow=()=>p.evaluate(()=>{const a=[...document.querySelectorAll('a[href="../index.html"]')].find(e=>e.getClientRects().length);if(!a)return false;a.click();return true});
  try{await p.goto(U+'index.html',{waitUntil:'domcontentloaded'});await p.goto(U+g+'/index.html',{waitUntil:'load'});await p.waitForTimeout(350);
   await p.touchscreen.tap(195,836);await p.waitForTimeout(80);
   if(!at().includes('/'+g+'/'))E.push('tap left the page');if(!await arrow())E.push('no arrow showing');await p.waitForTimeout(60);/* an open sheet is closed first */for(let k=0;k<2&&!await q();k++){await arrow();await p.waitForTimeout(200)}if(!await q())E.push('arrow did not ask');else{await p.locator('#egLeave .k').click();if(await q())E.push('question stayed')}
   for(let k=0;k<3&&!await q()&&at().includes('/'+g+'/');k++){await p.evaluate(()=>history.back());await p.waitForTimeout(200)}if(!at().includes('/'+g+'/'))E.push('back left at once');else if(!await q())E.push('back did not ask');
   else{await p.locator('#egLeave .k').click();await p.evaluate(()=>history.back());await p.waitForTimeout(150);if(!await q())E.push('second back did not ask');else{await p.locator('#egLeave .l').click();await p.waitForTimeout(250);if(at()!=='/index.html')E.push('Leave went to '+at())}}
  }catch(e){E.push(e.message.split('\n')[0])}
  if(E.length){bad++;console.log('FAIL '+g+': '+E.join('; '))}await p.close()}
 const p=await c.newPage();await p.goto(U+'chess/index.html');await p.waitForTimeout(400);await p.locator('.eg-back').first().tap();await p.waitForTimeout(400);if(new URL(p.url()).pathname!=='/index.html'){bad++;console.log('FAIL untouched game should leave at once')}
 console.log(bad+' failed of '+L.length);await b.close()})();
