/* Party reconnect test: a party of two moves between games and the hub; prints how long each reconnect takes. See README.md. */
const {chromium}=require('playwright');const wire=require('./relay');const U='http://localhost:8790/';
(async()=>{const b=await chromium.launch();const A=await b.newContext({viewport:{width:1280,height:800}}),B=await b.newContext({viewport:{width:390,height:844}});
await wire([A,B]);const errs=[];const pa=await A.newPage(),pb=await B.newPage();
for(const [n,p] of [['A',pa],['B',pb]]){p.on('pageerror',e=>errs.push(n+' '+e.message));p.on('dialog',d=>d.accept())}
for(const [p,nm] of [[pa,'Alice'],[pb,'Bob']]){await p.goto(U);await p.evaluate(n=>{localStorage.clear();localStorage.setItem('eg.name',JSON.stringify(n))},nm);await p.reload();await p.waitForTimeout(400)}
await pa.evaluate(()=>PARTY_open());await pa.click('[data-a=create]');await pa.waitForTimeout(600);const code=await pa.evaluate(()=>JSON.parse(localStorage.getItem('eg.party')).code);
await pa.click('[data-mode=leader]');await pa.waitForTimeout(300);await pa.evaluate(()=>document.getElementById('ptov').click());await pb.evaluate(()=>PARTY_open());await pb.fill('#ptcode',code);await pb.click('[data-a=join]');await pb.waitForTimeout(1200);await pb.evaluate(()=>{const o=document.getElementById('ptov');o&&o.click()});
const seq=(process.argv[2]||'connect4,hub,sudoku,hub,connect4').split(',');
for(const g of seq){const t0=Date.now();
  if(g==='hub')await pa.evaluate(()=>window.EGParty.go('hub'));else await pa.evaluate(g=>{const o=document.getElementById('ptov');if(o)o.click();document.querySelector(`a[href="${g}/index.html"]`).click()},g);
  await pb.waitForURL(g==='hub'?/(8790\/|index\.html)$/:new RegExp(g+'/'),{timeout:15000}).catch(()=>console.log('B did not move'));await pa.waitForTimeout(800);
  let ok=false,st='';for(let i=0;i<120;i++){st=await pb.evaluate(g=>{if(g==='hub'){const p=document.getElementById('ptpill');return p?p.textContent:''}const c=document.querySelector('.egp-chip');return (c&&c.className)+' | '+(window.EGParty&&window.EGParty.members().length)},g).catch(()=>'');
    const sa=await pa.evaluate(()=>{const ov=document.querySelector('#egpOv,#ptov');return document.querySelector('.egp-card small')?.textContent||''}).catch(()=>'');
    if(g==='hub'?/2 here/.test(st):/egp-chip \|/.test(st)&&!/off/.test(st)&&/\| 2/.test(st)){ok=true;break}if(i%20===0)console.log('  waiting',g,JSON.stringify(st),'A:',sa);await pa.waitForTimeout(500)}
  console.log(g,ok?'connected':'STUCK',((Date.now()-t0)/1000).toFixed(1)+'s')}
console.log('errors',errs);await b.close()})();
