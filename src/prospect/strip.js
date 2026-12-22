/* Film strips: close-up frames of one kind of action, to check movement by eye.
   node src/prospect/strip.js <out folder> <what,what,...> [port]    e.g. cross,btl,behind,spin,step,hesi,catch,contest,lay,dunk,board,screen,ft,wide
   Each strip is 10 frames, .07 s apart. Needs the repo served. */
const {chromium}=require('playwright');const fs=require('fs');const OUT=process.argv[2],WHAT=(process.argv[3]||'cross').split(','),PORT=process.argv[4]||8790;
setTimeout(()=>{console.log('TIMEOUT');process.exit(0)},58000);
(async()=>{fs.mkdirSync(OUT,{recursive:true});const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
await Promise.all(WHAT.map(async what=>{const wide=what==='wide'||what==='ft';const p=await b.newPage({viewport:wide?{width:760,height:430}:{width:300,height:360}});p.on('pageerror',e=>console.log('PE',what,e.message,(e.stack||'').split('\n').slice(1,3).join(' | ')));
await p.goto(`http://localhost:${PORT}/prospect/index.html?prtest&prlite`);await p.click('#newc');await p.fill('#nm','Strip Test');await p.click('#go');await p.waitForTimeout(300);
await p.evaluate(()=>{const w=window.__pr,G=w.G;for(const k in G.sk)G.sk[k]=74;w.syncMe();G.tips=new Proxy({},{get:()=>1,set:()=>true});w.startGame(w.agenda());clearTimeout(w.M.tick);document.head.insertAdjacentHTML('beforeend','<style>.call,.tip,.rbs,.stick,.bug,.tools{display:none!important}</style>')});
const ok=await p.evaluate(async what=>{const w=window.__pr,D=w.dev;const start=()=>{const M=w.M;D.startPoss({mode:'live',os:'us',N:40,gclk:900,lineup:D.onCourt(),home:{kit:'#5a2d81',code:'US',name:'Kings'},us:{kit:'#5a2d81',code:'US'},them:{kit:'#e8a020',code:'TH'},hints:9,bug:{us:{code:'A',kit:'#111',pts:1},them:{code:'B',kit:'#222',pts:1},per:'Q1',clock:''}},()=>{});D.halt();D.begin();D.halt()};start();let mv=0;
 const mvs=['cross','btl','behind','inout','hesi','spin','step'];
 for(let i=0;i<9000;i++){const S=w.S;if(!S){start();continue}const me=S.me;S.stk=null;
  if(what==='ft'){if(i===60){D.goFT(me,2)}if(S.ph==='ft'&&S.ft.st==='set'&&S.t-S.ft.t>.5){window.__a=me;return true}}
  if(mvs.includes(what)&&S.ph==='live'&&me.hold&&!me.act&&!S.adv&&me.y<27){const d=S.th.find(x=>x.man===me);if(d&&D.near(d,me)<4.4&&D.toHoop(me)>16&&S.t>mv){mv=S.t+1;S.stk={x:0,y:0,m:0};D.doMove(what);if(me.act){window.__a=me;return true}}}
  /* lay and euro: you drive and finish */
  if((what==='lay'||what==='euro')&&S.ph==='live'&&me.hold&&!me.act&&!S.adv){const C=w.CV,fx=C.l.x-C.p.x,fz=C.l.z-C.p.z,L=Math.hypot(fx,fz)||1,f=[fx/L,fz/L],q=D.toHoop(me),sd=what==='euro'&&q<9?.9:0,a=-me.x/q+sd*(me.x>0?1:-1),c=(5.25-me.y)/q;S.stk={x:-f[1]*a+f[0]*c,y:-(f[0]*a+f[1]*c),m:1};if(q<8.6){const k=w.G.sk.ath;w.G.sk.ath=30;S.dunkRoll=9;D.pressShoot();w.G.sk.ath=k;if(me.shoot>0&&me.shotK==='lay'){window.__a=me;return true}}D.tick(1/60);continue}
  if(what==='wide'&&S.ph==='live'&&!S.adv&&S.play&&i>300){window.__a=null;return true}
  const all=S.pl;let a=null;if(what==='catch'&&S.ball.ps&&!S.adv&&S.ball.ps.ty!=='hand'&&(S.t-S.ball.ps.t0)>.02)a=S.ball.ps.to;if(['contest','board','screen','pass'].includes(what))a=all.find(q=>q.act&&q.act.k===what&&S.t-q.act.t0<.05);if(['lay','dunk','jump','hook','float'].includes(what))a=all.find(q=>q.shoot>0&&q.shoot<.12&&q.shotK===what);if(what==='bump')a=all.find(q=>q.bmp&&S.t-q.bmp.t<.03&&q.bmp.m>.45);if(a){window.__a=a;return true}
  if(S.os==='us'&&me.hold&&S.ph==='live'&&!S.meter&&!me.act&&S.t-S.holdT>2.2&&!S.adv)D.passBtn();if(S.adv&&me.hold){const C=w.CV,s=C.p.x>0?1:-1;S.stk={x:s,y:0,m:1}}
  D.tick(1/60)}return false},what);
if(!ok){console.log(what,'not seen');return}
for(let i=0;i<10;i++){await p.evaluate(([i,wide,what])=>{const w=window.__pr,D=w.dev,S=w.S;if(!S)return;if(what==='ft'&&i===2)D.pressShoot();for(let k=0;k<(wide?9:4);k++){D.step(1/60);if(!w.S)return;if(['ft','lay','euro'].includes(what)&&S.meter&&S.t-S.meter.t0>=S.meter.T)D.releaseShoot()}if(!wide){const a=window.__a,sd=w.CV.p.x>0?1:-1;w.setCam3([a.x+sd*10.5,6.2,a.y+6.5],[a.x,4.6+(a.z||0)*.5,a.y-.6],46);w.render3D()}},[i,wide,what]);await p.screenshot({path:`${OUT}/${what}-${i}.png`})}
console.log(what,'ok')}));process.exit(0)})();
