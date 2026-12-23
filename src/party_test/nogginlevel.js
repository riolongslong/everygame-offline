/* How hard is the computer in Noggin League? A stand-in for a decent person (sees the ball a quarter of a second late, chases, gets behind it, jumps and
   kicks, but doesn't look ahead) plays quick matches at each level, with drawing off. node src/party_test/nogginlevel.js [matches] [levels]
   Prints wins/draws/losses, the average score and the worst defeat. Run it after changing the computer, the ball or the goals. */
const {chromium}=require('playwright'),path=require('path'),N=+process.argv[2]||30,LV=(process.argv[3]||'easy,normal,hard').split(',');
(async()=>{const b=await chromium.launch();await Promise.all(LV.map(async lv=>{const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+path.join(__dirname,'../..')+'/noggin/index.html');await p.waitForTimeout(400);
 console.log(lv.padEnd(7),await p.evaluate(async([lv,N])=>{window.requestAnimationFrame=()=>0;draw=()=>{};RG.sfx=()=>{};HK.pow=HK.puff=()=>{};let now=1e6,mem=[],next=0,cur={};
  readInput=p=>{const b=M.ball;mem.push({x:b.x,y:b.y,vx:b.vx,vy:b.vy,fx:M.p[1].x});if(mem.length>15)mem.shift();const o=mem[0];if(now>next){next=now+110+Math.random()*90;const gx=o.x+o.vx*.3,f=p.face,want=gx-f*34,d=want-p.x,dx=o.x+o.vx*.22-p.x;cur={l:d<-14?1:0,r:d>14?1:0,j:0,k:0};
    if(Math.abs(dx)<95&&o.y<350&&o.y>190&&o.vy>-150&&Math.random()<.75)cur.j=1;if(dx*f>-8&&dx*f<78&&o.y>330)cur.k=1;if(dx*f<-20&&Math.abs(dx)<70)cur.j=Math.random()<.4?1:0}
    p.inp={...cur};cur.j=0;cur.k=0};
  let w=0,d=0,l=0,f=0,a=0,worst=0,out=0;const tm=performance.now();let n=0;for(;n<N&&performance.now()-tm<48000;n++){const h=T.ENG,aw=T.BRA;mem=[];newMatch({mode:'quick',home:h,homeUp:HK.rate('football',h.star.name),away:aw,awayUp:HK.rate('football',h.star.name),c0:'human',c1:'cpu',s1:{easy:.26,normal:.5,hard:.85}[lv],len:60,onEnd(){}});ov=null;
    for(let i=0;i<20000&&M.state!=='over';i++){loop(now+=17);if(M.state==='goal'){const g=M.conceder,b=M.ball;if(b.y<M.gt[g]||(g?b.x<W-GW-b.r:b.x>GW+b.r))out++}}const[x,y]=M.score;f+=x;a+=y;x>y?w++:x<y?l++:d++;worst=Math.max(worst,y-x)}
  return`${n} matches: won ${w} drew ${d} lost ${l}, average ${(f/n).toFixed(1)}-${(a/n).toFixed(1)}, worst defeat by ${worst}, frames with a scored ball outside the net ${out}`},[lv,N]))}));await b.close()})()
