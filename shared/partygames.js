/* EveryGame Offline — contests: score games played against your party.
   Loaded by shared/party.js. Everyone gets the same deal (the same seed), a small board shows each player's live
   score, and when everyone has finished the winner is announced. Each entry reads the game's own state:
     start(r, cfg)  begin a fresh game (Math.random is already seeded while this runs; r is the same seeded generator to keep)
     cfg()          settings the first player shares with everyone (level and so on)
     get()          {s: score, l: label, p: 0-1 progress, over: true when finished} or null
     note           what to aim for; limit: minutes, for games without an end
   Long-term saves (Sky Waddle's penguin, Hotspot's and Twisty's daily results) are left alone: contests use a throwaway one. */
(function(){
  /* c.day: the leader chose today's daily. Parts of the date, never a moment, so it means the same day in every country */
  function dateOf_(c){var p=c.day.split('-').map(Number);return new Date(p[0],p[1]-1,p[2])}
  var fmt=function(n){return Math.round(n||0).toLocaleString('en-GB')},q=function(s){return document.querySelector(s)};
  function partyName(){try{return JSON.parse(localStorage.getItem('eg.name'))||''}catch(e){return ''}}
  /* run a game's own generator with shared randomness, so every device gets the same sequence */
  function share(fn,r){return function(){var m=Math.random;Math.random=r;try{return fn.apply(this,arguments)}finally{Math.random=m}}}
  var arcade=function(get,note){return {note:note,cfg:function(){return {d:ARC.diff}},start:function(r,c){if(c&&c.d)ARC.diff=c.d;ARC.start()},get:function(){return S&&ARC.state!=='menu'?get(S):null}}};
  window.EGContests={
    '2048':{note:'Highest score wins.',cfg:function(){return {m:mode==='daily'?'normal':mode}},
      start:function(r,c){persist();var m=c&&MODES[c.m]?c.m:'normal';if(m!==mode)mode=m;q('#tiles').innerHTML='';ov2048();newGame();layout();draw()},get:function(){return {s:score,l:fmt(score),over:over}},limit:10},
    doughrings:{note:'Same three trays. Sort them all fastest to win.',cfg:function(){return {l:DRING.lvl()}},start:function(r,c){var a=Math.floor(r()*4);DRING.start([3+a,8+Math.floor(r()*5),15+Math.floor(r()*6)],c&&c.l)},get:function(){return DRING.get()},limit:10},
    buttonbox:{note:'Same board, twenty moves. Most points wins.',start:function(r){BBOX.start(Math.floor(r()*2147483648),[1,4,7,13,23][Math.floor(r()*5)])},get:function(){return BBOX.get()},limit:8},
    contagion:{note:'Same disease, same country. Best score when time runs out wins.',cfg:function(){return {l:CONTAG.lvl}},start:function(r,c){CONTAG.start(Math.floor(r()*2147483648),c&&c.l)},get:function(){return CONTAG.get()},limit:8},
    luckydozen:{note:'Same machine, 1,000 chips and 25 goes each. Highest stack wins.',start:function(r){LDZ.start(Math.floor(r()*2147483648))},get:function(){return LDZ.get()},limit:8},
    littlebang:{note:'Same planets in the same order. Highest score when time runs out wins.',cfg:function(){return {l:LBANG.lvl}},start:function(r,c){LBANG.start(Math.floor(r()*2147483648),c&&c.l)},get:function(){return LBANG.get()},limit:6},
    digdrop:{note:'Same level for everyone. Most oranges wins, then the fastest.',cfg:function(){return {d:ARC.diff}},start:function(r,c){if(c)ARC.diff=c.d;this.t=Date.now();this.f=0;this.b=0;ARC.start({lv:Math.floor(r()*Math.min(6,LEVELS.length))})},
      get:function(){if(!S)return null;if(ARC.state==='over'&&S.over&&/happy|done/i.test(q('#overCard h1').textContent)&&!this.f)this.f=(Date.now()-this.t)/1000;
        return this.f?{s:1000+S.seeds*1000-Math.min(900,this.f),l:'🍊'.repeat(S.seeds)+' '+Math.round(this.f)+'s',over:true}:{s:S.seeds||0,l:S.seeds+' 🍊',p:S.target?Math.min(1,(S.got||0)/S.target):0}},limit:5},
    gotcha:{note:'Same questions. Whoever gets furthest wins.',cfg:function(){return {d:G.diff}},start:function(r,c){try{closeModal()}catch(e){}start(DIFF[c&&c.d]?c.d:'normal',0)},get:function(){return {s:G.i,l:'Q'+(G.i+1),p:G.i/QS.length,over:G.lives<=0||G.i>=QS.length}}},
    higherlower:{note:'Same players in the same order. Longest streak wins.',cfg:function(){return {c:cfg.cat,l:cfg.lvl}},start:function(r,c){if(c&&CATS[c.c]&&LV[c.l]){cfg.cat=c.c;cfg.lvl=c.l}if(!this.o)this.o=pickNext;pickNext=share(this.o,r);try{close()}catch(e){}start();setTimeout(function(){try{close()}catch(e){}},60)},get:function(){return G?{s:G.streak,l:fmt(G.streak),over:G.lives<=0}:null}},
    hotspot:{note:'Same mystery country. Fewest guesses wins.',start:function(r,c){/* never from today's date: friends in other countries can be on another day */this.save=saveState;playDayFresh(c&&c.day?dateOf_(c):new Date(2023,0,1+Math.floor(r()*1300)))},
      get:function(){return state?{s:state.won?1000-state.guesses.length:0,l:state.guesses.length+(state.guesses.length===1?' guess':' guesses'),over:!!state.won}:null}},
    jetdash:arcade(function(s){return {s:s.run,l:fmt(s.run)+' m',over:s.dead&&ARC.state==='over'}},'Furthest run wins.'),
    quackers:arcade(function(s){return {s:s.score,l:fmt(s.score),over:s.dead&&ARC.state==='over'}},'Highest score wins.'),
    slicerush:arcade(function(s){return {s:s.score,l:fmt(s.score),over:ARC.state==='over'}},'Highest score wins.'),
    ninenations:{note:'Same nine flags. Highest total wins.',cfg:function(){return {l:cfg.lvl}},start:function(r,c){var l=c&&LV[c.l]?c.l:'normal';if(c&&c.day)start('party',l,Math.round((Date.UTC.apply(null,c.day.split('-').map(function(x,i){return +x-(i===1?1:0)}))-EPOCH)/864e5));else start('practice',l)},get:function(){return G?{s:total(),l:fmt(total()),p:G.put.filter(function(j){return j>=0}).length/9,over:G.done}:null}},
    numbermatch:{note:'Same numbers. Highest score when time runs out wins.',start:function(){ov=null;overlay();newGame()},get:function(){return S?{s:S.score,l:fmt(S.score),over:ov==='stuck'}:null},limit:6},
    perfectseason:{note:'Same spins. Most wins over the season takes it.',start:function(r,c){ov=null;overlay();newGame('free');if(c&&c.day)G.seed=hash('ps'+c.day)},get:function(){return G?{s:G.result?G.result.w:0,l:G.result?G.result.w+' wins':G.team.length+' / 5 picked',p:G.team.length/5,over:!!G.result}:null}},
    spinxi:{note:'Same spins. Most wins in the gauntlet takes it.',start:function(r,c){cfg.form='4-3-3';ov=null;overlay();newGame('free');if(c&&c.day){G.seed=hash('sx'+c.day);G.form=['4-3-3','4-4-2','4-2-3-1','3-5-2','3-4-3'][hash('f'+c.day)%5];render()}},get:function(){if(!G)return null;var n=G.xi.filter(Boolean).length;return {s:G.res?G.wins:0,l:G.res?G.wins+' / 10':n+' / 11 picked',p:n/11,over:!!G.res}}},
    railrush:{note:'Same track. Longest run wins.',cfg:function(){return {d:diff}},start:function(r,c){if(c&&LV[c.d])diff=c.d;paused=false;newRun(Math.floor(r()*2147483648))},get:function(){return R?{s:R.score,l:fmt(R.score),over:R.dead&&!q('#ov').hidden}:null}},
    rarebit:{note:'Same prompts. Rarest answers win.',start:function(r,c){var me=this;me.g=null;me.n=c&&c.day?PER_DAY:5;withBank(async function(){var dl=c&&c.day?promptsFor(c.day):null,ids=IDX.questions.map(function(m){return m.id}).sort(),bag=[];if(dl)bag=dl.slice();while(bag.length<40&&ids.length)bag.push(ids.splice(Math.floor(r()*ids.length),1)[0]);await ensure(bag.slice(0,3));
        game=me.g={mode:'unl',pack:'all',bag:bag,i:0,lives:3,picks:[]};openRound=-1;note=null;setDepth(0,true);beginPrompt()})},
      get:function(){var g=this.g;if(!g)return null;var s=scoreOf(g.picks),n=Math.min(this.n,g.i);return {s:s,l:fmt(s),p:n/this.n,over:g.i>=this.n||g.lives<=0||screen==='unlover'}}},
    skywaddle:{note:'Everyone starts from scratch. Furthest flight in five days wins.',cfg:function(){return {d:diff}},start:function(r,c){if(c&&LV[c.d])diff=c.d;save=function(){};P=fresh();paused=false;shopView()},get:function(){return P?{s:P.best.d,l:'Day '+Math.min(5,P.day)+' · '+fmt(P.best.d)+' m',p:(P.day-1)/5,over:P.day>5}:null}},
    solitaire:{note:'Same deal. First to finish, or most cards home, wins.',cfg:function(){return {l:st.lvl}},start:function(r,c){try{closeOv()}catch(e){}newGame(c&&c.l||'normal')},get:function(){if(!G)return null;var n=G.found.reduce(function(a,f){return a+f.length},0);return {s:n===52?10000-G.t:n,l:n+' / 52',p:n/52,over:n===52}},limit:12},
    twisty:{note:'Same clue. Fewest hints wins, then the fastest.',cfg:function(){return {l:lv}},start:function(r,c){close();if(c)lv=c.l;var d=c&&c.day?dayNo(dateOf_(c)):Math.floor(r()*1e5);this.t=Date.now();var C=pick(lv,d);G={a:C.a,v:Array(C.a.length).fill(''),giv:[],hints:0,done:false,checks:0,paid:1,C:C,key:'party',cur:0};this.g=G;result=function(){};render()},
      get:function(){var g=this.g;if(!g)return null;if(g.done&&!this.f)this.f=(Date.now()-this.t)/1000;if(!g.done)this.f=0;return {s:g.done?100000-g.hints*5000-this.f:0,l:(g.done?'✓ ':'')+g.hints+(g.hints===1?' hint':' hints'),over:g.done}}},
    egbasketball:{note:'Three rounds with the same players: threes, the course, one against one. Most points wins.',cfg:function(){return {l:EBP.lvl()}},start:function(r,c){EBP.start(Math.floor(r()*1e9),c&&c.l,partyName())},get:function(){return EBP.get()},limit:7},
    muddyboots:{note:'Same eight chances. Most goals wins, the quickest if level.',cfg:function(){return {l:MBP.lvl()}},start:function(r,c){MBP.start(Math.floor(r()*1e9),c&&c.l,partyName())},get:function(){return MBP.get()},limit:8},
    wonderkid:{note:'Same eight chances. Most goals wins, the quickest if level.',cfg:function(){return {l:WKP.lvl()}},start:function(r,c){WKP.start(Math.floor(r()*1e9),c&&c.l,partyName())},get:function(){return WKP.get()},limit:8},
    prospect:{note:'Two rounds of five racks. Most points wins, the quickest if level.',cfg:function(){return {l:PRP.lvl()}},start:function(r,c){PRP.start(Math.floor(r()*1e9),c&&c.l,partyName())},get:function(){return PRP.get()},limit:6},
    wayfarer:{note:'Same purse, same markets. Richest after twelve days wins.',cfg:function(){return {l:WFP.lvl()}},start:function(r,c){WFP.start(Math.floor(r()*1e9),c&&c.l,partyName())},get:function(){return WFP.get()},limit:10},
    daily:{note:'Same three puzzles from the archive. Highest score wins, then the fastest.',cfg:function(){return DLYP.cfg()},start:function(r,c){DLYP.start(c&&c.day?{n:DLYP.on(c.day),l:c.l}:c||{n:1,l:'n'})},get:function(){return DLYP.get()},limit:12},
    shortfuse:{note:'Same level. First to the lift wins.',start:function(r){SFUSE.start(r)},get:function(){return SFUSE.get()},limit:6},
    starsigns:{note:'Same guests, same sky, same questions. Highest score wins.',cfg:function(){return {l:STARS.lvl()}},start:function(r,c){STARS.start(Math.floor(r()*2147483648),c&&c.l)},get:function(){return STARS.get()},limit:12},
    iq:{note:'Same fifteen questions, getting harder. Harder ones are worth more.',start:function(r){partyStart(r)},get:function(){return IQT?{s:IQT.s,l:fmt(IQT.s),p:IQT.i/IQT.L.length,over:IQT.over}:null},limit:15},
    casino:{note:'Most chips won in five minutes takes it.',start:function(){this.b=W.bal+(W.seat?W.seat.stack:0)},get:function(){var s=W.bal+(W.seat?W.seat.stack:0)-this.b;return {s:s,l:(s>=0?'+':'−')+fmt(Math.abs(s))}},limit:5}
  };
  function ov2048(){try{document.querySelectorAll('.ov,.overlay').forEach(function(e){e.hidden=true})}catch(e){}}
  function playDayFresh(d){var s0=saveState,s1=saveStats,l0=loadState;loadState=function(){return {guesses:[],won:false}};saveState=function(){};saveStats=function(){};playDay(d.getFullYear(),d.getMonth(),d.getDate())}
})();
