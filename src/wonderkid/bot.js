/* Wonderkid play-test bot: plays real matches in a headless browser through the real touch input.
   Serve the repo first:  python3 -m http.server 8765   (from the repo root)
   Then:  node src/wonderkid/bot.js <width> <smart|novice|shoot|pass> <easy|normal|hard> <matches> [screenshot folder]
   smart  dribbles at goal and cuts away when a defender shows the red "!" (a skill move)
   novice runs straight at goal and ignores the warnings
   It rests when energy is low, stops at the season review and prints chance outcomes, results and the review.
   Needs Playwright (require('playwright')). */
// Plays real matches through the real input path. node bot.js <width> <mode:smart|novice|shoot> <level> <matches>
const {chromium}=require('playwright');const fs=require('fs');
const W=+process.argv[2]||390,H=W<500?844:800,MODE=process.argv[3]||'smart',LV=process.argv[4]||'normal',N=+process.argv[5]||2,SHOTS=process.argv[6];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:W,height:H}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
if(process.env.WR)await p.addInitScript(w=>{setInterval(()=>{try{if(window.__wk&&__wk.G)__wk.G.wr=w}catch(e){}},200)},+process.env.WR);/* WR=1|2|3 holds that work rate */
if(SHOTS)fs.mkdirSync(SHOTS,{recursive:true});let sn=0;const shot=async t=>{if(SHOTS)await p.screenshot({path:`${SHOTS}/${String(sn++).padStart(3,'0')}-${t}.png`})};
await p.goto(`http://localhost:${process.env.PORT||8765}/wonderkid/index.html?wktest`);await p.evaluate(()=>{localStorage.clear();localStorage.setItem('wk2.seen','1')});await p.reload();
await p.click('#newc');await p.fill('#nm','Sam Walker');await p.click(`#lv [data-v=${LV}]`);for(let i=0;i<4&&await p.$('#nx');i++){await p.click('#nx');await p.waitForTimeout(80)}await p.waitForTimeout(200);
const st=()=>p.evaluate(()=>{const w=window.__wk;const S=w.S,M=w.M;if(!M)return{none:1};if(!S)return{feed:1,fl:!!document.querySelector('#fl')};const r=document.querySelector('#cv')?.getBoundingClientRect();if(!r)return{feed:1};
  const q=(x,y)=>[(x-w.cam.x)*w.sc+w.W/2+r.left,(y-w.cam.y)*w.sc+w.H/2+r.top];
  return{ph:S.ph,type:S.type,b:[S.ball.x,S.ball.y],bs:q(S.ball.x,S.ball.y),me:[S.me.x,S.me.y],kx:S.kpr.x,defs:S.defs.filter(d=>!d.wall).map(d=>[d.x,d.y,d.wind!=null?1:0]),q:[w.sc,w.cam.x,w.cam.y,w.W,w.H,r.left,r.top],rep:!!S.rep,n:M.n,first:S.first&&!S.first.tap?Math.hypot(S.ball.x-S.me.x,S.ball.y-S.me.y):null}});
const toS=(s,x,y)=>[(x-s.q[1])*s.q[0]+s.q[3]/2+s.q[5],(y-s.q[2])*s.q[0]+s.q[4]/2+s.q[6]];
const stats={chances:0,goals:0,ends:{},skills:0,matches:[]};
async function shoot(s){const tx=s.kx>55?49.5:60.5,dx=tx-s.b[0],dy=0-s.b[1],L=Math.hypot(dx,dy);const pull=Math.min(W*.3,150)*(s.b[1]<14?.75:.95);
  await p.mouse.move(s.bs[0],s.bs[1]);await p.mouse.down();await p.mouse.move(s.bs[0]-dx/L*pull,s.bs[1]-dy/L*pull,{steps:5});await p.mouse.up();await p.waitForTimeout(120);
  if(await p.$('.sv')){for(let i=0;i<14&&await p.$('.sv');i++){const q=await p.evaluate(()=>__wk.S&&__wk.S.sv?__wk.S.sv.at():null);if(!q)break;const g=()=>(Math.random()-.5)*(MODE==='novice'?1.3:.5)*q.R;if(q.x<q.R*.4+20||q.y<60||i<2){if(!i)await shot('strike-'+q.k);await p.waitForTimeout(90);continue}await p.mouse.click(q.x+g(),q.y+q.R*(q.k==='high'?-.3:.1)+g());await p.waitForTimeout(110);await shot('hit-'+q.k);break}
    await p.waitForFunction(()=>!document.querySelector('.sv'),null,{timeout:9000}).catch(()=>{})}}
async function pass(s){// pass forward into space towards goal
  const tx=s.b[0]+(55-s.b[0])*.4,ty=s.b[1]-14,dx=tx-s.b[0],dy=ty-s.b[1],L=Math.hypot(dx,dy);await p.mouse.move(s.bs[0],s.bs[1]);await p.mouse.down();await p.mouse.move(s.bs[0]-dx/L*W*.07,s.bs[1]-dy/L*W*.07,{steps:4});await p.mouse.up()}
async function dribble(s){await p.mouse.move(s.bs[0],s.bs[1]);await p.mouse.down();await p.waitForTimeout(300);let side=Math.random()<.5?-1:1,lastWind=0;
  for(let k=0;k<60;k++){const c=await st();if(c.ph!=='drib')break;await shot('drib');
    if(c.b[1]<19&&Math.abs(c.b[0]-55)<18)break;
    let tx=55,ty=c.b[1]-7;const w=c.defs.find(d=>d[2]&&Math.hypot(d[0]-c.b[0],d[1]-c.b[1])<4);
    if(MODE==='smart'&&w){if(!lastWind){side=(w[0]>c.b[0])?-1:1;lastWind=1}tx=c.b[0]+side*7;ty=c.b[1]-1}else{lastWind=0;tx=c.b[0]+(55-c.b[0])*.3;ty=c.b[1]-(MODE==='novice'?14:7)}
    const [sx,sy]=toS(c,tx,ty);await p.mouse.move(sx,sy,{steps:2});await p.waitForTimeout(70)}
  await p.mouse.up();await p.waitForTimeout(120)}
for(let mi=0;mi<N;mi++){await p.waitForTimeout(450);if(await p.$('.stov')){await shot('story');await p.click('.stov [data-c="0"]');await p.click('.stov [data-x]');stats.stories=(stats.stories||0)+1;await p.waitForTimeout(100)}await p.evaluate(()=>document.querySelectorAll('.ov').forEach(x=>x.remove()));
  if(await p.$('#stay')){stats.review=await p.evaluate(()=>document.querySelector('#app').innerText.replace(/\s+/g,' ').slice(0,900));break}
  const en=await p.evaluate(()=>window.__wk.G.energy);if(en<45&&await p.$('[data-go=skills]')){await p.click('[data-go=skills]');await p.waitForTimeout(200);for(let r=0;r<2;r++){const rb=await p.$('#rest:not([disabled])');if(rb){await rb.click();await p.waitForTimeout(200)}}await p.click('.scr .xb');await p.waitForTimeout(200)}
  if(!(await p.$('#play'))){console.log('no play button');await shot('noplay');break}
  const benched=await p.$eval('#play',e=>e.getAttribute('aria-label'));await p.click('#play');if(/bench/i.test(benched)){await p.waitForTimeout(400);continue}
  await p.waitForTimeout(300);await p.click('#mdP');let t0=Date.now(),lastN=0,moves=0;
  while(Date.now()-t0<(+process.env.LIMIT||300000)){await p.waitForTimeout(90);const s=await st();
    if(s.none)break;if(s.feed){if(await p.$('#cont'))break;await p.evaluate(()=>{if(window.__wk.M)window.__wk.M.ff=1});continue}
    if(s.n!==lastN){lastN=s.n;moves=0;stats.chances++;await shot('start')}
    if(s.first!=null&&MODE!=='pass'){if(s.first<(MODE==='novice'?9:5)){const [gx,gy]=toS(s,s.kx>55?50:60,0);await p.mouse.click(gx,Math.max(gy,s.q[6]+4));stats.firsts=(stats.firsts||0)+1;await shot('first')}continue}
    if(s.ph!=='aim')continue;moves++;if(moves>8){await shoot(s);continue}
    const byT=stats.types=stats.types||{};if(moves===1)byT[s.type]=(byT[s.type]||0)+1;const near=s.b[1]<24&&Math.abs(s.b[0]-55)<20||s.type==='pen'||s.type==='fk'&&s.b[1]<36;
    if(s.type==='corner'){await shoot({...s,kx:s.kx});continue}
    if(near||MODE==='shoot')await shoot(s);else if(MODE==='pass'&&moves<3)await pass(s);else await dribble(s);
    await p.waitForTimeout(150)}
  const ft=await p.evaluate(()=>{const w=window.__wk;return document.querySelector('#app').innerText.replace(/\s+/g,' ').slice(0,200)});
  const log=await p.evaluate(()=>window.__wk.M?window.__wk.M.log:null);stats.matches.push(ft);
  await shot('ft');if(await p.$('#cont'))await p.click('#cont');await p.waitForTimeout(300);
  if(log)log.forEach(([t,k,who])=>{const key=k+(who==='me'?'':'('+who+')');stats.ends[key]=(stats.ends[key]||0)+1})}
stats.G=await p.evaluate(()=>{const G=window.__wk.G;return G&&{week:G.week,stat:G.stat,tg:G.tg,sk:G.sk,money:G.money,rel:G.rel,energy:G.energy,news:G.news.slice(-6).map(n=>n.h)}});console.log(JSON.stringify({W,MODE,LV,...stats},null,1));console.log('errors',errs);await b.close()})();
