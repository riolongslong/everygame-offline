/* Covers for the src/duo games, drawn from the games themselves. Serve the repo on port 8790, then:
   node src/duo/make_covers.js <folder for the PNGs> (convert each to <game>/cover.webp) */
const {chromium}=require('playwright');const out=process.argv[2];
const SET={
  seastrike:()=>{G.fl=[fleet(Math.random),[{l:5,v:0,x:3,y:2},{l:4,v:1,x:1,y:4},{l:3,v:0,x:5,y:6},{l:3,v:1,x:8,y:4},{l:2,v:0,x:4,y:8}]];const s=G.sh[0];[23,24,25,26,27,65,66,67].forEach(i=>s[i]=2);[11,18,33,52,49,81,87,72,60,38].forEach(i=>s[i]=1);G.t=0},
  flipside:()=>{for(const i of[19,26,44,20,37,21,42,51,34,29,43])if(flips(G.b,i,G.t+1).length)GAME.move(G,{i},G.t)},
  pebblepits:()=>{G.p=[4,1,6,3,7,2,14,5,2,8,1,4,3,11]},
  highfive:()=>{G.d=[5,5,5,5,5];G.l=1;keep=31;G.c[0]=[3,6,null,12,20,18,24,null,25,30,null,null,22];G.c[1]=[2,8,9,null,null,24,19,null,25,null,40,null,null]},
  doodleduo:()=>{G.w='house';G.k=0;G.done=null;const P=(c,w,...p)=>G.st.push({c,w,p});G.st=[];P('#2f7bea',14,[40,430],[200,424],[400,436],[690,426]);P('#26283a',12,[210,420],[208,240],[480,238],[484,424]);P('#e5403a',14,[180,246],[345,110],[514,244]);P('#8a5a36',12,[310,422],[308,330],[378,328],[382,422]);P('#f6cf2f',16,[600,70],[640,100],[620,140],[578,130],[572,88],[606,68]);P('#ff9d2e',10,[610,170],[616,200]);P('#ff9d2e',10,[540,110],[508,112]);P('#35a853',14,[80,420],[84,340]);P('#35a853',26,[60,330],[90,290],[118,330],[88,346],[64,330])},
  insync:()=>{G.q[0]=[6,[0,1,3]];G.a=[[0],[0]];G.rv=1}};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:780}});
  for(const g in SET){await p.goto('http://localhost:8790/'+g+'/index.html');await p.waitForTimeout(500);
    await p.evaluate(()=>{U.mode='cpu';U.names=['You','Friend'];begin(11,{lvl:'normal',mode:'net'},0)});await p.evaluate('('+SET[g]+')()');
    await p.evaluate(()=>{U.tok++;paint();$('#toast').classList.remove('in');const l=GAME.title.split(' ');
      document.head.insertAdjacentHTML('beforeend',`<style>.eg-back,header,.pls,#msg,.mine,.cap,.wd,.tools,.gs,.bl,#rl,.cardz,.dots,#bd .btn{display:none!important}#app{position:fixed;right:62px;top:0;width:680px;max-width:none;height:780px;min-height:0;justify-content:center;padding:0}#bd{transform:rotate(3deg) scale(1.08)}.ttl{position:fixed;left:54px;top:0;height:780px;width:500px;display:flex;flex-direction:column;justify-content:center;font:400 150px/.92 var(--disp);color:var(--ink);z-index:9;transform:rotate(-4deg)}.ttl span:last-child{color:var(--p1)}.pit{min-height:190px!important}.sea.big{width:600px!important}.fb{width:600px!important}.pap{width:620px!important}.die{width:112px!important}</style>`);
      if(GAME.id==='seastrike'||GAME.id==='pebblepits'||GAME.id==='flipside')document.head.insertAdjacentHTML('beforeend','<style>.ttl{font-size:'+(GAME.id==='flipside'?116:128)+'px;font-weight:700}</style>');
      document.body.insertAdjacentHTML('beforeend','<div class="ttl">'+l.map(x=>'<span>'+x+'</span>').join('')+'</div>')});
    await p.waitForTimeout(500);await p.screenshot({path:`${out}/${g}.png`})}
  await b.close()})();
