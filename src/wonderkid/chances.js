/* Wonderkid chance check: runs hundreds of crosses, one-on-ones and shots through the real pitch rules with drawing off.
   node src/wonderkid/chances.js [tries]      (serves the repo itself; needs Playwright)
   Prints how each kind of chance ends at each level: tap at the right moment, tap early, or leave it. */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),R=path.join(__dirname,'../..'),N=+process.argv[2]||150;
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css'},sv=http.createServer((q,r)=>fs.readFile(path.join(R,q.url.split('?')[0]),(e,d)=>{r.writeHead(e?404:200,{'content-type':T[path.extname(q.url.split('?')[0])]||'application/octet-stream'});r.end(e?'':d)})).listen(0);
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(`http://localhost:${sv.address().port}/wonderkid/index.html?wktest`);await p.evaluate(()=>{localStorage.clear();localStorage.setItem('wk2.seen','1')});await p.reload();await p.waitForTimeout(200);
await p.click('#newc');await p.fill('#nm','Sam Walker');for(let i=0;i<4;i++){await p.click('#nx');await p.waitForTimeout(60)}await p.click('#play');await p.click('#mdP');for(let i=0;i<80&&!(await p.$('#cv'));i++){await p.evaluate(()=>{if(__wk.M)__wk.M.ff=1});await p.waitForTimeout(100)}
console.log(await p.evaluate(N=>{const w=__wk,keep=window.setTimeout,raf=window.requestAnimationFrame;window.setTimeout=()=>0;window.requestAnimationFrame=()=>0;const out=[];
  const run=(type,how)=>{w.M.cur=null;w.scene(type);const S=w.S;S.cheerT=null;let i=0;for(;i<900&&S.ph!=='done';i++){w.update(1/60);
      if(S.first&&!S.first.tap&&how!=='leave'){const d=Math.hypot(S.ball.x-S.me.x,S.ball.y-S.me.y);if(d<(how==='good'?4.2:12))S.first.tap={x:S.kpr.x>55?50:60,y:0}}
      if(S.ph==='aim'){if(how==='chipped'||how==='low'||how==='leave'||how==='good'||how==='early'){const tx=S.kpr.x>55?50:60,dx=tx-S.ball.x,dy=-S.ball.y,l=Math.hypot(dx,dy);w.kick(dx/l,dy/l,.92,0,how==='chipped'?.6:.1)}else break}}
    const L=w.M.log[w.M.log.length-1];return S.ph==='done'?L[1]+(L[2]==='me'?'':'*'):'never'};
  for(const lv of['easy','normal','hard'])for(const [type,how] of[['cross','good'],['cross','early'],['cross','leave'],['oneon','low'],['oneon','chipped'],['pen','low'],['corner','good']]){w.G.lvl=lv;const c={};for(let i=0;i<N;i++){w.G.energy=90;const k=run(type,how);c[k]=(c[k]||0)+1}out.push(lv.padEnd(7)+(type+' '+how).padEnd(16)+Object.entries(c).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+Math.round(v/N*100)+'%').join('  '))}
  window.setTimeout=keep;window.requestAnimationFrame=raf;return out.join('\n')},N));await b.close();sv.close()})();
