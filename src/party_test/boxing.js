/* Head Boxing by numbers: how a stand-in for a decent person does on each level, whether the better-rated boxer wins, and whether one trick beats everything.
   The stand-in sees everything a quarter of a second late. node src/party_test/boxing.js [fights] [checks: person,tricks,stats,stars] (stars: everyone against everyone, computer v computer) */
const {chromium}=require('playwright'),path=require('path'),N=+process.argv[2]||40,W=(process.argv[3]||'person,tricks,stats').split(',');
(async()=>{const b=await chromium.launch(),J=[];if(W.includes('person'))for(const l of['easy','normal','hard'])J.push(['person',l]);if(W.includes('tricks'))for(const l of['jab','upper','duck','none'])J.push(['trick',l]);if(W.includes('stats'))for(const l of['pow','fast','chin','puff','foot','reach','all'])J.push(['stat',l]);
if(W.includes('stars'))for(let i=0;i<12;i++)J.push(['star',i]);
const work=async()=>{const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+path.join(__dirname,'../../boxing/index.html'));await p.waitForTimeout(300);for(let j;j=J.shift();)console.log(await p.evaluate(async([kind,l,N])=>{
 window.requestAnimationFrame=()=>0;draw=()=>{};RG.sfx=()=>{};HK.pow=HK.puff=()=>{};let now=1e6,w=0,ko=0,kod=0,time=0,wr=[0,0,0],hits=[0,0],n=0,dr=0;const base=Object.fromEntries(HK.SIX.boxing.map(k=>[k[0],80])),tm=performance.now(),cpu=kind==='stat'||kind==='star';
 for(let i=0;i<N&&performance.now()-tm<20000;i++){const sk=LV[kind==='person'?l:'normal'],A=CAST[kind==='star'?l:i%CAST.length],B=CAST[kind==='star'?(+l+1+i%11)%12:(i*3+1)%CAST.length],r0={...base},r1={...base};let sw=0;if(kind==='stat'){sw=i%2;for(const k of l==='all'?Object.keys(base):[l]){(sw?r1:r0)[k]=l==='all'?88:95;(sw?r0:r1)[k]=l==='all'?72:65}}
  opts.level=kind==='person'?l:'normal';let end=null;newMatch({mode:'quick',len:3,me:Object.assign({},A,kind==='stat'?{rt:r0}:{}),them:Object.assign({},B,kind==='stat'?{rt:r1}:{}),c0:cpu?'cpu':'bot',c1:'cpu',s0:.6,s1:cpu?.6:sk,onEnd(){}});ov=null;
  const past=[],me=M.p[0],f=M.p[1];let hold=0,cool=0,dk=0;
  if(!cpu)readInput=p=>{const i=p.inp;i.l=i.r=i.j=0;past.push({t:f.tell>0?1:0,pt:f.pt,pk:f.pk,c:f.chg,d:f.dk,cw:me.cw});const s=past.length>15?past[past.length-15]:{};const d=gap();cool-=.017;if(p.dn){i.k=Math.floor(now/75)%2;return}
    if(hold>0){hold-=.017;i.k=hold>0?1:0;return}i.k=0;if(l==='none')return;if(d>JAB.reach-20)i.r=1;
    if(l==='jab'){if(d<JAB.reach&&cool<=0){hold=.05;i.k=1;cool=.12}return}if(l==='upper'){if(d<UPP.reach+30&&cool<=0){hold=.48;i.k=1;cool=.3}return}if(l==='duck'){i.j=1;if(p.cw>0){i.j=0;hold=.05;i.k=1}return}
    if(dk>0){dk-=.017;i.j=1;if(s.cw>0||p.cw>0&&dk<.1){dk=0;i.j=0;hold=.05;i.k=1}return}
    if((s.t||s.pt>0&&s.pk===1&&s.pt<.05)&&d<JAB.reach+30&&Math.random()<.35){dk=.36;i.j=1;return}
    if(s.c>.25){if(d<JAB.reach&&cool<=0){hold=.05;i.k=1;cool=.3}else{i.r=0;i.l=1}return}if(s.d>.05&&d<UPP.reach&&cool<=0&&p.st>30){hold=.47;i.k=1;cool=.5;return}
    if(p.st<25){i.r=0;i.l=d<240?1:0;return}if(d<JAB.reach-6&&cool<=0){hold=.05;i.k=1;cool=Math.random()<.45?.16:.5+Math.random()*.6}};
  let k=0;for(;k<30000&&M.state!=='over';k++)loop(now+=17);time+=k*.017;n++;const win=M.score[0]>M.score[1];if(kind==='stat'?win!==!!sw:win)w++;if(M.how===1)M.ko===0?ko++:kod++;hits[0]+=M.score[0];if(M.rd===3){wr[0]++;wr[1]+=M.p[0].wr||0;wr[2]+=M.p[1].wr||0}hits[1]+=M.score[1]}
 return`${kind} ${kind==='star'?CAST[l].name+' ('+HK.overall(HK.rate(SPK,CAST[l].rn))+', reach '+HK.rate(SPK,CAST[l].rn).reach+')':l}: won ${Math.round(w/n*100)}% of ${n}, knockouts ${ko}-${kod}, points ${(hits[0]/n).toFixed(0)}-${(hits[1]/n).toFixed(0)}, ${Math.round(time/n)}s a fight, worn at the end ${(wr[1]/Math.max(1,wr[0])*100).toFixed(0)}-${(wr[2]/Math.max(1,wr[0])*100).toFixed(0)}%`},[...j,N]))};
await Promise.all([1,2,3,4].map(work));await b.close()})()
