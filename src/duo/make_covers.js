/* Covers for the src/duo games, drawn from the games themselves. Serve the repo on port 8790, then:
   node src/duo/make_covers.js <folder for the PNGs> (convert each to <game>/cover.webp) */
const {chromium}=require('playwright');const out=process.argv[2];
const SET={
  seastrike:()=>{G.fl=[fleet(Math.random),[{l:5,v:0,x:3,y:2},{l:4,v:1,x:1,y:4},{l:3,v:0,x:5,y:6},{l:3,v:1,x:8,y:4},{l:2,v:0,x:4,y:8}]];const s=G.sh[0];[23,24,25,26,27,65,66,67].forEach(i=>s[i]=2);[11,18,33,52,49,81,87,72,60,38].forEach(i=>s[i]=1);G.t=0},
  flipside:()=>{for(const i of[19,26,44,20,37,21,42,51,34,29,43])if(flips(G.b,i,G.t+1).length)GAME.move(G,{i},G.t)},
  pebblepits:()=>{G.p=[4,1,6,3,7,2,14,5,2,8,1,4,3,11]},
  highfive:()=>{G.d=[5,5,5,5,5];G.l=1;keep=31;G.c[0]=[3,6,null,12,20,18,24,null,25,30,null,null,22];G.c[1]=[2,8,9,null,null,24,19,null,25,null,40,null,null]},
  doodleduo:()=>{G.w='house';G.k=0;G.done=null;const P=(c,w,...p)=>G.st.push({c,w,p});G.st=[];P('#2f7bea',14,[40,430],[200,424],[400,436],[690,426]);P('#26283a',12,[210,420],[208,240],[480,238],[484,424]);P('#e5403a',14,[180,246],[345,110],[514,244]);P('#8a5a36',12,[310,422],[308,330],[378,328],[382,422]);P('#f6cf2f',16,[600,70],[640,100],[620,140],[578,130],[572,88],[606,68]);P('#ff9d2e',10,[610,170],[616,200]);P('#ff9d2e',10,[540,110],[508,112]);P('#35a853',14,[80,420],[84,340]);P('#35a853',26,[60,330],[90,290],[118,330],[88,346],[64,330])},
  fineline:()=>{G.solo=0;G.q[0]={i:0,t:67};G.c[0]='Bath water';G.v[0]=64;G.pt[0]=4;G.ph='rv'},
  inthatorder:()=>{G.q[0]=['E8',[1,4,0,3,2]];const f=GAME.draw;GAME.draw=function(el,g,s){pick=[1,0,3];el._k='0.00';f.call(this,el,g,s,true)}},
  onemind:()=>{G.w=['beach','night'];G.a=['moon','moon'];G.h=[];G.rv=0;G.a=[null,null];$('#bd')._k=0},
  insync:()=>{G.gm=0;G.q[0]=['L6',[0,1,3,2]];G.a=[[0],[0]];G.rv=1}};
/* the physics games: play a few moments, then take the picture without the furniture */
const PH={
  puttparty:()=>{G.k=8;V.k=8;V.b=[[150,420],[232,150]];V.gone=[0,0];G.b=V.b},
  longdrive:()=>{G.k=2;G.b=[G.H[2].c-150,G.H[2].c-90]},
  trueaim:()=>{G.pl[0]='castle';G.w[0]=2;G.a=[[[3,-5,9,0]],[[24,20,5,0]]];G.t=0;window.FRZ=1;TC=.42;V.r=0;V.card=0},
  hedgehop:()=>{G.p=[31,17];G.w=[[1,3,0],[3,3,1],[4,1,0],[1,1,1],[2,4,0],[0,2,0],[5,3,1]];V={}},
  ninelives:()=>{for(const[i,v]of[[0,1],[4,1],[8,1],[1,2],[36,2],[40,2],[44,2],[37,1],[38,1],[29,1],[33,2],[31,1],[74,2],[72,1],[76,1],[10,2],[13,1],[16,2],[20,1],[24,2],[47,2],[50,1],[58,1],[60,2],[62,2],[66,1]])G.c[i]=v;G.b[0]=1;G.b[4]=2;G.b[8]=1;for(const i of[72,76,80])G.c[i]=1;G.n0=5;V={}},
  zoopile:()=>{G.b=[];const K=[6,0,5,4,9,1,3,8,2];let r=7;const R=()=>(r=r*16807%2147483647)/2147483647;for(const k of K)for(let n=0;n<30;n++){const m=zThink(G.b,k,G.w,10,R),q=dropIt(G.b,k,m.x,m.a,G.w);if(!q.fell){G.b=q.b;break}}G.k=7;G.nx=7;zx=0;V={}},
  slidestones:()=>{G.st=[{x:176,y:128,s:0},{x:142,y:96,s:1},{x:208,y:150,s:1},{x:120,y:168,s:0},{x:196,y:232,s:0},{x:232,y:86,s:1}]},
  turbokick:()=>{G.st='p';G.sc=[2,2];Object.assign(G.c[0],{x:150,y:300,a:-1,on:1});Object.assign(G.c[1],{x:236,y:170,a:2.2,on:1});Object.assign(G.o,{x:190,y:236})},
  ricochet:()=>{G.st='p';G.L=0;Object.assign(G.c[0],{x:120,y:330,a:-.8});Object.assign(G.c[1],{x:262,y:150,a:2.4});G.sh=[{x:160,y:288,vx:0,vy:0,s:0},{x:205,y:240,vx:0,vy:0,s:0},{x:210,y:196,vx:0,vy:0,s:1}]},
  wobblewrestle:()=>{G.st='p';G.rt=5;const I=[{x:1,y:0,b:0},{x:-1,y:0,b:0}];for(let n=0;n<104;n++)GAME.step0(G,1/60,I);G.st='p'},
  floppyballers:()=>{G.sp='football';G.tw=null;G.st='p';G.rt=9;const P=(p,x,y,a,k)=>Object.assign(p,{x,y,a,k,g:0});P(G.p[0],120,305,.1,0);P(G.p[1],214,238,.35,1);P(G.p[2],432,310,-.1,0);P(G.p[3],336,262,-.4,.8);Object.assign(G.o,{x:276,y:190,a:.5});V.a=null}};
const only=process.argv[3]&&process.argv[3].split(',');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:780}});
  for(const g in PH){if(only&&!only.includes(g))continue;await p.goto('http://localhost:8790/'+g+'/index.html');await p.waitForTimeout(500);
    await p.evaluate(()=>{U.mode='cpu';U.names=['You','Friend'];begin(11,{lvl:'normal',mode:'cpu'},0);U.tok++;if(GAME.rt){GAME.step0=GAME.step;GAME.step=()=>{};GAME.robot=()=>{}}});await p.evaluate('('+PH[g]+')()');
    await p.evaluate(()=>{$('#toast').classList.remove('in');const l=GAME.title.split(' '),wide=GAME.id==='wobblewrestle'||GAME.id==='floppyballers',W=wide?760:640;
      document.head.insertAdjacentHTML('beforeend',`<style>.eg-back,header,.pls,#msg,#ex,#toast,.egp-chip{display:none!important}#app{position:fixed;right:44px;top:0;width:${W}px;max-width:none;height:780px;min-height:0;justify-content:center;padding:0}.cvw{transform:rotate(3deg)}.ttl{position:fixed;left:44px;top:0;height:780px;display:flex;flex-direction:column;justify-content:center;font:400 ${wide?104:128}px/.95 "Lilita One",var(--disp);color:var(--ink);z-index:9;transform:rotate(-4deg);-webkit-text-stroke:0;text-shadow:0 7px 0 rgba(0,0,0,.28)}.ttl span:last-child{color:var(--p1)}</style>`);
      const Z={puttparty:[1.5,-4],trueaim:[1.5,6],slidestones:[1.75,24],hedgehop:[1.35,2],ninelives:[1.1,0],zoopile:[1.42,-4],turbokick:[1.6,6],ricochet:[1.6,6],longdrive:[1.12,0],floppyballers:[1.42,-13]}[GAME.id];if(Z)document.head.insertAdjacentHTML('beforeend',`<style>.cvw{transform:rotate(3deg) scale(${Z[0]}) translateY(${Z[1]}%)!important}</style>`);GAME.pad=wide?150:GAME.id==='longdrive'?120:30;innerHeight;GAME.draw($('#bd'),G,0,false);U.busy=!GAME.rt;U.demo=null;document.body.insertAdjacentHTML('beforeend','<div class="ttl">'+l.map(x=>'<span>'+x+'</span>').join('')+'</div>')});
    await p.waitForTimeout(900);await p.screenshot({path:`${out}/${g}.png`})}
  for(const g in SET){if(only&&!only.includes(g))continue;await p.goto('http://localhost:8790/'+g+'/index.html');await p.waitForTimeout(500);
    await p.evaluate(()=>{U.mode='cpu';U.names=['You','Friend'];begin(11,{lvl:'normal',mode:'net'},0)});await p.evaluate('('+SET[g]+')()');
    await p.evaluate(()=>{U.tok++;paint();$('#toast').classList.remove('in');const l=GAME.title.split(' ');
      document.head.insertAdjacentHTML('beforeend',`<style>.eg-back,header,.pls,#msg,.mine,.cap,.wd,.tools,.gs,.bl,#rl,.cardz,.dots,#bd .btn{display:none!important}#app{position:fixed;right:62px;top:0;width:680px;max-width:none;height:780px;min-height:0;justify-content:center;padding:0}#bd{transform:rotate(3deg) scale(1.08)}.ttl{position:fixed;left:54px;top:0;height:780px;width:500px;display:flex;flex-direction:column;justify-content:center;font:400 150px/.92 var(--disp);color:var(--ink);z-index:9;transform:rotate(-4deg)}.ttl span:last-child{color:var(--p1)}.pit{min-height:190px!important}.sea.big{width:600px!important}.fb{width:600px!important}.pap{width:620px!important}.die{width:112px!important}</style>`);
      if(GAME.id==='seastrike'||GAME.id==='pebblepits'||GAME.id==='flipside')document.head.insertAdjacentHTML('beforeend','<style>.ttl{font-size:'+(GAME.id==='flipside'?116:128)+'px;font-weight:700}</style>');
      const X={fineline:'#bd{transform:rotate(3deg) scale(1.32)!important;transform-origin:62% 50%}.ttl{font-size:142px!important;font-weight:900!important;left:46px!important}.pts{display:none}.clue small{display:none}.ttl span:last-child{color:#ff6685!important}',inthatorder:'.ttl{font-size:150px!important;font-weight:800!important}.fv span{font-size:30px}.fv button{min-height:88px;border-radius:20px}.fv i{width:60px;height:60px;font-size:30px}.tt{font-size:46px!important}#bd{transform:rotate(3deg) scale(1)!important}',onemind:'.vn{max-width:680px!important}.vn b{font-size:58px!important}.vn small{display:none}#bd{transform:rotate(3deg) scale(1.12)!important}.ttl{font-size:150px!important;font-weight:900!important;left:40px!important}.vn>div{animation:none!important}'}[GAME.id];if(X)document.head.insertAdjacentHTML('beforeend','<style>'+X+'</style>');
      document.body.insertAdjacentHTML('beforeend','<div class="ttl">'+l.map(x=>'<span>'+x+'</span>').join('')+'</div>')});
    await p.waitForTimeout(500);await p.screenshot({path:`${out}/${g}.png`})}
  await b.close()})();
