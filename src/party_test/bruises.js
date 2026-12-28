/* How soon Head Boxing's faces show it: the share of boxers with a black eye (purple) and a shut one by the end of each round, and any other clear mark.
   Computer against computer on Normal: node src/party_test/bruises.js [fights] [e1,e2,e3 to try other eye limits] */
const {chromium}=require('playwright'),path=require('path'),N=+process.argv[2]||40,TRY=(process.argv[3]||'').split(',').filter(Boolean).map(Number);
(async()=>{const b=await chromium.launch(),R=await Promise.all([0,1,2,3].map(async q=>{const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+path.join(__dirname,'../../boxing/index.html'));await p.waitForTimeout(300);
 return p.evaluate(([N,q,TRY])=>{window.requestAnimationFrame=()=>0;draw=()=>{};RG.sfx=()=>{};HK.pow=HK.puff=()=>{};if(TRY.length)for(let i=0;i<3;i++)EST[i]=TRY[i];let now=1e6;const o=[0,1,2].map(()=>({n:0,black:0,shut:0,both:0,other:0}));
  for(let i=q;i<N;i+=4){newMatch({mode:'quick',len:3,me:Object.assign({},CAST[i%12]),them:Object.assign({},CAST[(i+1+(i/12|0)%11)%12]),c0:'cpu',c1:'cpu',s0:LV.normal,s1:LV.normal,onEnd(){}});ov=null;
   const note=r=>{for(const f of M.p){const m=(marks(f)||'000000'),d=[...m].slice(0,6).map(Number),x=o[r];x.n++;if(d[1]>1||d[2]>1)x.black++;if(d[1]>1&&d[2]>1)x.both++;if(d[1]>2||d[2]>2)x.shut++;if([0,3,4,5].some(j=>d[j]>1))x.other++}};
   let rd=1;for(let k=0;k<30000&&M.state!=='over';k++){loop(now+=17);if(M.rd!==rd&&rd<=3){note(rd-1);rd=M.rd}}note(Math.min(2,rd-1))}return o},[N,q,TRY])}));
 for(let r=0;r<3;r++){const s=k=>R.reduce((a,x)=>a+x[r][k],0),pc=k=>Math.round(s(k)/s('n')*100)+'%';console.log(`by the end of round ${r+1} (${s('n')} faces): black eye ${pc('black')}, both ${pc('both')}, shut ${pc('shut')}, another clear mark ${pc('other')}`)}await b.close()})();
