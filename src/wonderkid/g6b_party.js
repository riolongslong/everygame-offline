/* =================== EIGHT CHANCES (a party contest) ===================
   Everybody gets the same eight chances with the same player: most goals wins. Your own career waits in PT.keep and nothing is saved meanwhile (save()). */
var PT=null;const PTN=8;
function ptStart(seed,lvl,name){stopLoop();S=null;M=null;$$('.scr,.ov').forEach(x=>x.remove());document.body.style.overflow='';const keep=PT?PT.keep:G;PT={keep,seed,i:0,g:0,ok:[]};
  EGParty.seeded(seed,()=>{newCareer({name:name||'Player',pos:'ST',lvl:LEVEL[lvl]?lvl:'normal',nat:'England',lg:'England'});for(const k in G.sk)G.sk[k]=62;G.opt={...(keep&&keep.opt),noRep:1};const T=G.table,me=T[myIdx()],opp=T.find(t=>t!==me);
    PT.ty=['oneon','fk','cross','pen','oneon','fk','cross','pen'].map(t=>[t,Math.random()]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
    M={comp:null,intl:false,me,opp:{...opp,str:me.str},home:true,us:0,them:0,n:0,i:0,min:0,rating:6,goals:0,assists:0,passes:0,lost:0,shots:0,sot:0,kp:0,drb:0,wx:'sun',pads:0,touches:0,onetwo:0,hints:L().hints,sc:[],sc2:[],log:[],feed:[],q:[],kit:'home',luck:1,lastCh:-9}});
  ticker(false);ptChance()}
function ptDots(){return `<span class="ptd" aria-label="${PT.g} goals">${Array.from({length:PTN},(_,i)=>`<i class="${i<PT.ok.length?PT.ok[i]?'y':'n':i===PT.i?'c':''}"></i>`).join('')}</span>`}
function ptChance(){M.n=PT.i+1;M.min=PT.i*11+4;G.energy=95;A.innerHTML=`<div class="minr" style="margin-top:6px"><span class="it" style="font-size:22px;color:#fff">Chance ${PT.i+1} of ${PTN}</span>${ptDots()}</div>
    <div class="stage" id="stage"><canvas id="cv"></canvas><div class="tip" id="tip" style="display:none"></div></div><div class="minr" style="min-height:22px"><span id="com" style="color:#fff"></span></div><div class="mfoot"><button class="gb grey" id="hint">Hint · ${EGH.n(M.hints)}</button></div>`;
  $('#hint').onclick=hint;scrollTo(0,0);M.cur=null;EGParty.seeded(PT.seed+PT.i*7919+1,()=>scene(PT.ty[PT.i]));PT.sg=PT.ty.join()+S.ball.x+S.defs.map(d=>d.x)}
/* after each one: any goal your side scores counts, yours or a team-mate's from your pass */
function ptNext(goal){PT.ok.push(goal?1:0);if(goal)PT.g++;PT.i++;if(PT.i<PTN){setTimeout(()=>PT&&ptChance(),350);return}stopLoop();S=null;PT.over=1;sfx(PT.g>=4?'fanfare':'tick');
  A.innerHTML=`<div class="plate ft"><div class="k">Eight chances</div><div class="ttl it" style="margin:8px 0 4px;font-size:44px">${PT.g} goal${PT.g===1?'':'s'}</div>${ptDots()}<p style="margin:12px 0">The board shows how everybody else is getting on.</p><button class="gb full" id="ptb">${PT.keep?'Back to my career':'Close'}</button></div>`;$('#ptb').onclick=ptHome}
function ptHome(){if(!PT)return;stopLoop();G=PT.keep;PT=null;S=null;M=null;hub()}
window.WKP={lvl:()=>PT&&PT.keep?PT.keep.lvl:G?G.lvl:'normal',start:ptStart,get:()=>PT?{s:PT.g*100-(PT.over?0:.5),l:PT.g+' / '+PT.ok.length,p:PT.i/PTN,over:!!PT.over}:null,
  sig:()=>PT.sg,test(n){PT.g=n;PT.i=PTN-1;PT.ok=Array(PTN-1).fill(0);ptNext(false)},home:ptHome};
