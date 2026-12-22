/* Prospect play-test bot: plays real games in a headless browser through the real input (stick drags, Shoot hold and release, Pass).
   Serve the repo first:  python3 -m http.server 8790   (from the repo root)
   Then:  node src/prospect/bot.js <width> <easy|normal|hard> <games> [screenshot folder] [port]
   It drives at the hoop, crosses over when a defender shows the red "!", passes now and then, calls for the ball back,
   NODRAW=1 skips the 3D drawing, CAM=tv|behind|high picks the camera, REP=1 keeps replays on, MAXP=n plays only n possessions.
   It times its release near the green band. Prints each possession's outcome and each final score. Needs Playwright. */
const {chromium}=require('playwright');const fs=require('fs');
const W=+process.argv[2]||390,H=W<500?844:800,LV=process.argv[3]||'normal',N=+process.argv[4]||2,SHOTS=process.argv[5],PORT=process.argv[6]||8790;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:W,height:H}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});p.on('dialog',d=>d.accept());
if(SHOTS)fs.mkdirSync(SHOTS,{recursive:true});let sn=0;const shot=async t=>{if(SHOTS)await p.screenshot({path:`${SHOTS}/${String(sn++).padStart(3,'0')}-${t}.png`})};
await p.goto(`http://localhost:${PORT}/prospect/index.html?prtest&prlite`);await p.evaluate(()=>localStorage.clear());await p.evaluate(c=>{localStorage.setItem('pr1.cam',c[0]);localStorage.setItem('pr1.rep',c[1])},[process.env.CAM||'tv',process.env.REP||'0']);await p.reload();await p.waitForTimeout(400);
await p.click('#newc');await p.fill('#nm','Bot Okafor');await p.click(`#lv [data-v=${LV}]`);await p.click('#go');await p.waitForTimeout(500);const x=await p.$('[data-x]');if(x)await x.click();
const st=()=>p.evaluate(()=>{const w=window.__pr,S=w.S;if(!S)return{none:1};const me=S.me,c=document.querySelector('#cv').getBoundingClientRect(),z=document.querySelector('#zone')?.getBoundingClientRect();
  const P=(x,y,zz)=>{const q=w.proj(x,y,zz);return[q[0]+c.left,q[1]+c.top]};const d=S.defs.map(d=>({x:d.x,y:d.y,warn:!!d.warn,dist:Math.hypot(d.x-me.x,d.y-me.y)}));
  const h=S.holder,man=me.man;return{h:h?[h.x,h.y]:null,man:man?[man.x,man.y]:null,dsh:S.ph==='dshot',plan:h&&h.plan?h.plan.k+(h.plan.s||''):null,rep:!!S.rep,ph:S.ph,mode:S.mode,me:[me.x,me.y],hold:me.hold,dist:Math.hypot(me.x,me.y-5.25),clock:S.clock,defs:d,meter:S.meter?{T:S.meter.T,c:S.meter.c}:null,zone:z?[z.left,z.top,z.width,z.height]:null,mates:S.mates.map(m=>P(m.x,m.y,3.5))}});
const log={poss:[],games:[]};let moves=0,contests=0,steals=0,greens=0,shotsT=0,replays=0;let holding=false;
async function stickTo(wx,wy,z){/* court direction to stick direction for the camera in use */const f=await p.evaluate(()=>{const C=window.__pr.CV,x=C.l.x-C.p.x,z=C.l.z-C.p.z,l=Math.hypot(x,z)||1;return[x/l,z/l]});const dx=-f[1]*wx+f[0]*wy,dy=-(f[0]*wx+f[1]*wy);const cx=z[0]+z[2]*.4,cy=z[1]+z[3]*.62;if(!holding){await p.mouse.move(cx,cy);await p.mouse.down();holding=true}await p.mouse.move(cx+dx*50,cy+dy*50,{steps:2})}
async function stickUp(){if(holding){await p.mouse.up();holding=false}}
async function shootNow(s){await stickUp();const bs=await p.$('#bShoot');if(!bs)return;const r=await bs.boundingBox();await p.mouse.move(r.x+r.width/2,r.y+r.height/2);await p.mouse.down();
  const m=(await st()).meter;if(!globalThis.mShot){globalThis.mShot=1;await p.waitForTimeout(150);await shot('meter')}const jit=(Math.random()-.5)*(+process.env.JIT||160)/1000;
  /* let go by the game's own clock, so a slow test machine does not spoil the timing */
  await p.evaluate(j=>new Promise(r=>{const t0=performance.now();const go=()=>{const S=window.__pr.S,m=S&&S.meter;const T=S?S.t+Math.min(.12,(performance.now()-S.wall)/1000):0;if(!m||T-m.t0>=m.T*m.c+j||performance.now()-t0>4000){const b=document.querySelector('#bShoot');b&&b.dispatchEvent(new PointerEvent('pointerup'));r()}else setTimeout(go,4)};go()}),jit);await p.mouse.up();await p.waitForTimeout(30);const q=await p.evaluate(()=>window.__pr.S&&window.__pr.S.lastQ&&window.__pr.S.lastQ.green);shotsT++;if(q)greens++}
let played=0;const MAXP=+process.env.MAXP||99;
async function possession(){if(process.env.NODRAW)await p.evaluate(()=>{const r=window.__pr.R3;if(r)r.render=()=>{}});/* test machines without a graphics card: real input and rules, no picture */if(played++>=MAXP){await p.evaluate(()=>window.__pr.simRest());return}let react=0,passed=false,called=0,target=null,t0=Date.now();
  while(Date.now()-t0<40000){const s=await st();if(s.none)return;
    if(s.ph==='intro'){await p.click('#intro',{timeout:900}).catch(()=>{});continue}
    if(s.rep&&Math.random()<.3){const rb=await p.$('.repb');if(rb){if(SHOTS)await shot('replay');replays++;await rb.click().catch(()=>{});}}
    if(s.ph==='over'){await stickUp();await p.waitForTimeout(200);continue}
    if(s.ph==='live'&&s.hold){const warn=s.defs.find(d=>d.warn&&d.dist<4.8);
      if(warn&&s.zone&&Math.random()<.5){await stickUp();const mv=await p.$('#bMove');if(mv){await mv.click({timeout:900}).catch(()=>{});moves++}await p.waitForTimeout(150);continue}
      if(warn&&s.zone){const sx=s.me[0]<warn.x?-1:1;await stickTo(sx,-.2,s.zone);await p.waitForTimeout(90);await stickTo(-sx,-.4,s.zone);await p.waitForTimeout(220);continue}
      if(!passed&&Math.random()<.04&&s.mates.length){await stickUp();const m=s.mates[Math.floor(Math.random()*s.mates.length)];await p.mouse.click(m[0],m[1]);passed=true;await p.waitForTimeout(300);continue}
      if(s.dist<(target??(target=8+Math.random()*16))||s.clock<4){await shootNow(s);await p.waitForTimeout(600);continue}
      if(s.zone){const dx=-s.me[0],dy=5.25-s.me[1],l=Math.hypot(dx,dy);const wob=(Math.random()-.5)*.6;await stickTo(dx/l+wob,dy/l,s.zone)}await p.waitForTimeout(110);continue}
    if(s.mode==='def'){
      if(s.dsh){if(!react){react=Date.now()+180+Math.random()*200}if(Date.now()>react){await stickUp();const c=await p.$('#bCont');if(c){await c.click({timeout:900}).catch(()=>{});contests++}react=Date.now()+5000}await p.waitForTimeout(60);continue}react=0;
      const tg=s.man||s.h;if(tg&&s.zone){const l=Math.hypot(tg[0],tg[1]-5.25)||1,gap=l<10?2.2:3.1,gx=tg[0]-tg[0]/l*gap,gy=tg[1]+(5.25-tg[1])/l*gap;let dx=gx-s.me[0],dy=gy-s.me[1];
        if(s.plan&&s.plan.startsWith('tele')){const sgn=+s.plan.slice(4);dx+=(-(5.25-tg[1])/l)*sgn*2.5;dy+=(tg[0]/l)*sgn*2.5}const d=Math.hypot(dx,dy);
        if(d>.4){const m=Math.min(1,d/2.5);await stickTo(dx/d*m,dy/d*m,s.zone)}else await stickUp();
        if(s.h&&Math.hypot(s.h[0]-s.me[0],s.h[1]-s.me[1])<2.8&&Math.random()<.06){const st=await p.$('#bSteal');if(st){await st.click({timeout:900}).catch(()=>{});steals++}}}
      await p.waitForTimeout(90);continue}
    if(s.ph==='mate'){await stickUp();if(called++%8===0){const bp=await p.$('#bPass');if(bp)await bp.click({timeout:900}).catch(()=>{})}await p.waitForTimeout(150);continue}
    await stickUp();await p.waitForTimeout(120)}}
for(let g=0;g<N;g++){globalThis.mShot=0;await p.click('#play');let shotTaken=false;
  for(let k=0;k<4000;k++){if(await p.$('#cv')){if(!shotTaken&&SHOTS){await p.waitForTimeout(400);await shot('court');shotTaken=true}const before=await p.evaluate(()=>window.__pr.M&&window.__pr.M.us);await possession();await stickUp();
      const r=await p.evaluate(()=>{const M=window.__pr.M;return M?M.rows.filter(r=>r.me).slice(-1)[0]?.html:null});log.poss.push(r);continue}
    if(await p.$('#cont')){await shot('final');const t=await p.evaluate(()=>document.querySelector('#app').innerText.replace(/\s+/g,' ').slice(0,160));log.games.push(t);await p.click('#cont');await p.waitForTimeout(300);break}
    const ff=await p.$('#ffB');if(ff)await ff.click().catch(()=>{});await p.waitForTimeout(120)}
  await shot('hub')}
const G=await p.evaluate(()=>{const G=window.__pr.G;return{sp:G.sp,energy:Math.round(G.energy),stat:G.stat,me:(w=>{const p=w.W().P[w.W().me];return p.S})(window.__pr)}});
console.log(JSON.stringify({W,LV,...log,G,moves,contests,steals,greens,shotsT,replays},null,1));console.log('errors',errs);await b.close()})();
