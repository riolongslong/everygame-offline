/* The training yard through real taps: are the stats and buttons there, do points and drills raise them, does a new drill come after a bout?
   node src/sandsteel/yard_test.js [folder for screenshots]   (build first; needs Playwright) */
const {chromium}=require('playwright'),path=require('path'),SH=process.argv[2];let bad=0;
const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'PASS ':'FAIL ')+n+(c||x==null?'':' — '+x))};
(async()=>{const b=await chromium.launch();await Promise.all([390,1280].map(async w=>{const p=await b.newPage({viewport:{width:w,height:w<500?844:800}});p.setDefaultTimeout(6000);p.on('pageerror',e=>ok(w+' no errors',false,e.message));
  const shot=n=>SH?p.screenshot({path:`${SH}/yard${w}-${n}.png`}):0,st=()=>p.evaluate(()=>({st:{...SV.g.st},pts:SV.g.pts,tr:{...SV.tr},f:SV.fights}));
  await p.goto('file://'+path.join(__dirname,'../../sandsteel/index.html'));await p.waitForTimeout(700);
  await p.evaluate(()=>show('create'));await p.waitForTimeout(300);ok(w+' create: all seven stats show',await p.evaluate(()=>[...document.querySelectorAll('.stt')].filter(e=>e.getBoundingClientRect().height>30).length)===7);await shot('create');
  await p.evaluate(()=>{SV={v:1,g:newGlad({name:'Rio',w:'sword',st:{str:3,atk:3,vit:2,def:2}}),T:null,best:{},fights:0};SV.g.pts=4;save();townShow()});await p.waitForTimeout(500);await shot('town');
  await p.evaluate(()=>enterPlace('ludus'));await p.waitForTimeout(400);await shot('yard');const a=await st();
  await p.locator('#ppan [data-p=str]').click();await p.locator('#ppan [data-p=vit]').click();const c=await st();ok(w+' points raise stats',c.st.str===a.st.str+1&&c.st.vit===a.st.vit+1&&c.pts===2,JSON.stringify(c));
  await p.locator('#ppan [data-tr=atk]').click();await p.waitForTimeout(250);
  for(let i=0;i<5;i++){await p.waitForFunction(()=>{const m=document.querySelector('#dm').getBoundingClientRect(),z=document.querySelector('#dg').getBoundingClientRect(),x=m.left+m.width/2;return x>z.left&&x<z.right},null,{polling:'raf'});await p.evaluate(()=>document.querySelector('#dGo').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})));await p.waitForTimeout(i===2?250:640);if(i===2){await shot('drill');await p.waitForTimeout(400)}}
  await p.waitForTimeout(250);const d=await st();ok(w+' a good drill fills the bar',d.tr.atk>.3&&d.tr.atk<=.61,JSON.stringify(d.tr));ok(w+' one drill a bout',!(await p.$('[data-tr]')));await shot('after');
  await p.evaluate(()=>{SV.fights++;SV.tr.atk=.95;enterPlace('ludus')});await p.locator('#ppan [data-tr=atk]').click();for(let i=0;i<5;i++){await p.waitForTimeout(30);await p.locator('#dGo').click();await p.waitForTimeout(650)}
  await p.waitForTimeout(200);const e=await st();ok(w+' a full bar is worth a point',e.st.atk===d.st.atk+1&&e.tr.atk<.6,JSON.stringify(e));await p.reload();await p.waitForTimeout(700);const r=await st();ok(w+' kept after a reload',r.st.atk===e.st.atk&&r.tr.atk===e.tr.atk&&r.st.str===e.st.str,JSON.stringify(r));await p.close()}));
  console.log(bad+' failed');await b.close()})();
