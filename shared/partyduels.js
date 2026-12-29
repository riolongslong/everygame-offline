/* EveryGame Offline — head to head: games that normally put you against the computer, played against your party instead.
   Loaded by shared/party.js. On each device you sit in the player's usual place and your friend sits in the computer's,
   so the game's own rules, turns and animations all still work. The computer's thinking is switched off; its moves come
   from the friend's device. The first two in the game play, everyone else watches the first player's side.
   Each entry:
     cfg()               settings the first player shares with the other
     start(c, r, N)      begin (Math.random is seeded the same on both devices; r is the same seeded generator to keep).
                         N.first is true on the device that goes first, N.them is the friend's name, N.act(m) sends a move
     ready(m)            may the friend's move m be played now? Moves wait in order until this says yes
     act(m)              play the friend's move
     fast(m), tick()     real-time games: positions many times a second (these may be lost), sent from tick()
   hook(name, fn) replaces one of the game's functions; fn gets the original first. */
(function(){
  var q=function(s){return document.querySelector(s)},N=null,hooked=false;
  function once(f){if(!hooked){hooked=true;f()}}
  /* the noughts-and-crosses games: the clock and draw offers (shared/turns.js) go between the two phones */
  function turns(){TURN.net=function(){return !!N&&N.on};TURN.send=function(m){N.act(m)}}
  var off=function(){},esc=function(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  /* ---------- the war games ----------
     The first player's device runs the battle; the other one gets it several times a second, mirrored, so both of you
     fight from the left. Orders go the other way. o describes one game:
       get/make/show   the battle object, a new one, and how to open the battle screen
       units           the unit fields that are sent; mx mirrors a position
       sides           what is sent of each side; list: other lists (shots, falling things); flat: single values
       orders          functions (state, side, ...) the friend may call; walk(u,dx,dt) animates a unit between messages */
  var r2=function(k,v){return typeof v==='number'?Math.round(v*100)/100:v};
  function war(o){var me={note:o.note,rx:'· party\\b|\\bthe enemy(?= (?:marches|enters|calls|is)\\b)',cfg:o.cfg,pref:o.pref,over:function(){var g=o.get();return !g||!!g.over},
    start:function(c,r,n){N=n;me.host=N.seat===0;me.ev=[];me.ne=[];me.last=performance.now();me.end=null;me.n=0;me.tid=0;me.said=false;me.gone=false;
      once(function(){var s0=step;think=off;if(window.EGS&&EGS.earn){var e0=EGS.earn;EGS.earn=function(a,w){return e0.call(EGS,a>0?a:25,w)}}
        step=function(g,dt){if(!N.on)return s0(g,dt);if(me.host){s0(g,dt);collect(g);return}follow(g,dt)};
        o.orders.forEach(function(name){var f0=window[name];window[name]=function(g,side){var a=[].slice.call(arguments,2);if(!N.on||me.host||side!==0)return f0.apply(null,arguments);
          var keep={};['fx','ev','falls','units','u'].forEach(function(k){if(g[k])keep[k]=g[k].slice()});var res=f0.apply(null,arguments);for(var k in keep)g[k]=keep[k];
          if(o.ok?o.ok(res):res!==false)N.act({f:name,a:o.args?o.args(name,a):a});return res}});
        o.hook(me)});
      o.show(o.make(c,me.host,r),me);if(!me.host&&o.mirror)o.mirror(o.get());me.g=o.get()},
    ready:function(){return true},
    act:function(m){var g=o.get();if(!g||!me.host)return;if(m.set)return o.set(g,m.set);if(o.orders.indexOf(m.f)<0||!Array.isArray(m.a))return;window[m.f].apply(null,[g,1].concat(m.a));collect(g)},
    tick:function(){if(me.gone)return;var g=o.get();o.unpause();if(!g||g!==me.g){if(!N.starting&&!me.endSeen)N.quit();me.gone=true;return}if(g.over)me.endSeen=true;
      if(me.host){if(++me.n%3===0)N.fast(pack(g))}else{if(o.tick)o.tick(g,me);if(performance.now()-me.last>4000&&!g.over&&!me.said){me.said=true;o.toast('Waiting for '+N.them+'…')}}},
    fast:function(d){var g=o.get();if(me.host||!g||g!==me.g||!d.u)return;me.last=performance.now();me.said=false;unpack(g,d)}};
    /* things that flash once (hits, explosions, news) are sent once */
    function collect(g){['fx','ev'].forEach(function(k){(g[k]||[]).forEach(function(e){if(!e._n){e._n=1;me[k==='fx'?'ne':'ev'].push(e)}})})}
    function clean(x,del){var c={};for(var k in x)if(k[0]!=='_'&&del.indexOf(k)<0&&typeof x[k]!=='function')c[k]=x[k];return c}
    function pack(g){var m={t:g.t,u:g[o.U].map(function(u){return o.units.map(function(k){var v=u[k];return v===undefined?null:v})}),s:g[o.S].map(o.sides),f:{},l:{},x:me.ne.map(function(e){return clean(e,o.drop)}),v:me.ev.map(function(e){return clean(e,o.drop)}),o:g.over?o.result(g):null};
      me.ne=[];me.ev=[];o.flat.forEach(function(k){m.f[k]=g[k]});o.list.forEach(function(k){m.l[k]=g[k].map(function(p){if(!p._i)p._i=++me.tid;var c=clean(p,o.drop);c.i_=p._i;return c})});return JSON.parse(JSON.stringify(m,r2))}
    /* swap the sides and mirror every position */
    function flip(e){for(var k in e){if(e[k]==null)continue;if((k==='x'||k==='tx')&&typeof e[k]==='number')e[k]=o.mx(e[k]);else if(k==='side'||k==='si'||k==='s'&&typeof e[k]==='number')e[k]=1-e[k];else if(k==='ctr'||k==='face')e[k]=-e[k]}return e}
    function unpack(g,d){g.t=d.t;var by={},gap;d.s.reverse().forEach(function(x,i){o.side(g[o.S][i],x,i)});o.flat.forEach(function(k){o.setFlat?o.setFlat(g,k,d.f[k]):g[k]=d.f[k]});
      g[o.U].forEach(function(u){by[u.id]=u});gap=Math.max(.05,Math.min(.5,(performance.now()-(me.at||0))/1000));me.at=performance.now();
      g[o.U]=d.u.map(function(a){var n={},u;o.units.forEach(function(k,i){if(a[i]!==null)n[k]=a[i]});flip(n);u=by[n.id];
        if(!u){u=o.born?o.born(g,n):{};for(var k in n)u[k]=n[k];u.nx=n.x;u.v=0;return u}
        if(u.nx==null)u.nx=n.x;u.v=Math.abs(n.x-u.nx)>120?0:(n.x-u.nx)/gap;u.nx=n.x;for(var j in n)if(j!=='x'&&j!==o.phase)u[j]=n[j];o.gone&&o.gone.forEach(function(k){if(n[k]===undefined)u[k]=o.zero[k]});if(Math.abs(u.x-n.x)>60)u.x=n.x;return u});
      o.list.forEach(function(k){var old={};g[k].forEach(function(p){old[p.i_]=p});g[k]=d.l[k].map(function(p){flip(p);return old[p.i_]||p})});
      d.x.forEach(function(e){flip(e);g.fx.push(e)});d.v.forEach(function(e){g.ev&&g.ev.push(o.event?o.event(flip(e)):flip(e))});if(d.o)me.end=d.o}
    function follow(g,dt){if(g.over){if(o.after)o.after(g,dt);return}g.t+=dt;var k=1-Math.exp(-9*dt);
      g[o.U].forEach(function(u){var x=u.x;if(u.nx==null)u.nx=u.x;if(u.hp>0){u.nx+=(u.v||0)*dt;u.x+=(u.v||0)*dt;u.x+=(u.nx-u.x)*k}o.walk(u,Math.abs(u.x-x),dt)});
      o.list.forEach(function(q){g[q].forEach(function(p){p.t+=dt})});if(o.after)o.after(g,dt);if(me.end)o.finish(g,me.end)}
    return me}
  function leave(open,shut){open('<h2>Battle with '+esc(N.them)+'</h2><p>The battle carries on while this is open.</p><button class="big go" id="pgStay">Back to the battle</button><button class="alt go2" id="pgLeave">Leave the battle</button>');
    q('#pgStay').onclick=function(){shut()};q('#pgLeave').onclick=function(){shut();N.quit()}}
  window.EGDuels={
    /* two gladiators of equal strength, each with their owner's looks and weapon. Whoever acts works out what happened
       and sends it; the other device shows it from its own side. No saved gladiator is touched. */
    sandsteel:{note:'Your gladiator against theirs, at equal strength.',pref:function(){var g=typeof SV!=='undefined'&&SV&&SV.g;return g?{l:g.look,w:g.gear.weapon.w}:null},
      cfg:function(p){return {a:this.pref(),b:p||null,s:Math.floor(Math.random()*1e6)}},over:function(){return !F||F.over},
      start:function(c,r,n){N=n;var me=this,L=Object.keys(WEAP),ar=ARENAS[Math.floor(r()*ARENAS.length)].pal,glad=function(p,nm){var w=L[Math.floor(r()*L.length)],lk={skin:SKINS[Math.floor(r()*SKINS.length)],hair:HAIRS[Math.floor(r()*HAIRS.length)]},st={};SK.forEach(function(k){st[k]=4});
          var g=newGlad({name:nm,look:p&&p.l||lk,w:p&&WEAP[p.w]?p.w:w,st:st});g.lv=5;AK.forEach(function(k){g.gear[k]=1});g.gear.weapon.t=1;g.gear.shield=Object.keys(SHIELDS)[1]||'none';g.pot={heal:1,stam:1};return g};
        var a=glad(c.a,N.names[0]),b=glad(c.b,N.names[1]),mine=N.seat===0?a:b,foe=N.seat===0?b:a,hints=typeof SV!=='undefined'&&SV?SV.hints:null;
        save=off;ach=off;SV={g:mine,tutDone:1,hints:hints,best:{},fights:0};closeModal();['world','place'].forEach(function(i){var e=document.getElementById(i);if(e)e.hidden=true});document.body.classList.remove('inworld');
        once(function(){var s0=startFight;
          playerAct=async function(a){if(UI.busy||F.turn!==0||F.over||!canDo(F,0,a))return;UI.busy=true;fActs();FM.turns++;var g=F,ev=act(F,0,a);N.act({ev:ev,s:me.state()});await play(ev);if(F===g)me.done()};
          finish=function(){var win=F.win===0;sfx(win?'fanfare':'lose');setTimeout(function(){modal('<p class="kick">Party bout</p><h2>'+(win?'Victory!':'Defeat')+'</h2><p>'+(win?esc(N.them)+' yields. The crowd roars your name.':esc(N.them)+' stands over you. Ask for another bout.')+'</p><div class="row2"><button class="alt" id="pgOut">Leave</button><button class="big" id="pgAg">Fight again</button></div>');q('#pgAg').onclick=function(){N.again()};q('#pgOut').onclick=function(){N.quit()}},900)};
          q('#fquit').onclick=function(){leave(modal,closeModal)}});
        UI.busy=false;startFight(foe,{kind:'ex'});F.arena=ar;ABK='';F.turn=N.first?0:1;fActs();if(!N.first)fLog(N.them+' strikes first.')},
      state:function(){return {f:F.f.map(function(f){return {hp:f.hp,st:f.st,stun:f.stun,used:f.used,guard:f.guard,open:f.open,wind:f.wind,rattled:f.rattled,rage:f.rage,dazed:f.dazed||0,pot:f.g.pot}}),x:F.x,o:F.over,w:F.win,r:F.round}},
      done:function(){UI.busy=false;fHud();fActs();if(F.over)finish()},
      ready:function(){return !!F&&!UI.busy&&F.turn===1&&!F.over},
      act:function(m){var me=this,g=F;UI.busy=true;m.ev.forEach(function(e){if(e.i!=null)e.i=1-e.i;['from','to'].forEach(function(k){if(typeof e[k]==='number')e[k]=100-e[k]})});
        m.s.f.reverse().forEach(function(s,i){for(var k in s)if(k==='pot')F.f[i].g.pot=s.pot;else F.f[i][k]=s[k]});F.x=[100-m.s.x[1],100-m.s.x[0]];F.over=m.s.o;F.win=m.s.w<0?-1:1-m.s.w;F.round=m.s.r;F.turn=0;
        play(m.ev).then(function(){if(F===g)me.done()})}},
    erasiege:war({note:'One siege, one stronghold each.',cfg:function(){return {}},U:'units',S:'sides',
      get:function(){return G},make:function(){DIFF.party={ai:1,smart:1,start:1,scale:0,gold:1};return newBattle('party')},show:function(g){META.speed=1;G=g;startGame()},
      units:['id','side','era','idx','x','hp','max','cd','mode','t','p','hit','dead'],gone:['dead'],zero:{},phase:'p',mx:function(x){return BASE_X[0]+BASE_X[1]-x},drop:['target'],
      sides:function(S){return S},side:function(S,x,i){for(var k in x)S[k]=x[k];S.i=i},flat:[],list:['proj','falls'],result:function(g){return {w:g.over.winner}},finish:function(g,e){g.over={winner:1-e.w}},
      orders:['train','cancelLast','evolve','buySlot','buildTurret','sellTurret','special'],ok:function(r){return !!r},toast:function(t){toast(t)},
      walk:function(u,d,dt){u.t+=dt;if(u.hit>0)u.hit-=dt;u.p+=d/30;if(u.hp<=0)u.dead=(u.dead||0)+dt},
      after:function(g,dt){g.units=g.units.filter(function(u){return u.hp>0||u.dead<1.4});g.proj=g.proj.filter(function(p){return p.t<p.T});g.falls=g.falls.filter(function(f){return f.t<1.1})},
      unpause:function(){if(G&&!G.over)UI.paused=false},
      hook:function(me){var g0=startGame;ach=off;earn=function(g,S,a,x){S.gold+=a;S.stats.goldEarned+=a;S.xp+=x*(g.sides[1-S.i].era>S.era?1.6:1)};
        startGame=function(){if(N.on&&!N.starting)return N.again();g0()};pause=function(){leave(modal,closeModal)}}}),
    inklegion:war({note:'One field, one statue each.',cfg:function(){return {}},U:'units',S:'sides',
      get:function(){return B},make:function(){SKIRMISH.party={mult:1,miners:3,attackAt:1e9,mix:{sword:1}};return {diff:'party'}},show:function(c){META.speed=1;start(c)},
      mirror:function(g){g.deps.forEach(function(d){d.x=STATUE_X[0]+STATUE_X[1]-d.x})},
      units:['id','side','type','x','y','hp','max','cd','mode','t','p','face','carry','hide','hit','slot','dep','dead'],gone:['dead','dep'],zero:{dep:null},phase:'p',mx:function(x){return STATUE_X[0]+STATUE_X[1]-x},drop:['tid'],
      sides:function(S){return S},side:function(S,x,i){for(var k in x)S[k]=x[k];S.i=i;S.flag=STATUE_X[0]+STATUE_X[1]-S.flag},
      flat:['deps'],setFlat:function(g,k,v){v.forEach(function(d,i){g.deps[i].g=d.g})},list:['proj'],result:function(g){return {w:g.over.winner}},finish:function(g,e){g.over={winner:1-e.w}},
      orders:['train','command'],args:function(f,a){return f==='command'&&a[1]!=null?[a[0],STATUE_X[0]+STATUE_X[1]-a[1]]:a},toast:function(t){toast(t)},
      set:function(g,s){var u=g.units.find(function(u){return u.id===s[0]&&u.side===1&&u.hp>0});g.lead2=u?{lead:u.id,leadMove:-s[1]||0,leadAtk:!!s[2]}:null},
      tick:function(g,me){if(g.lead!=null&&!g.units.some(function(u){return u.id===g.lead&&u.hp>0}))g.lead=null;var k=[g.lead,g.leadMove||0,g.leadAtk?1:0].join();if(k!==me.lk){me.lk=k;N.act({set:[g.lead,g.leadMove||0,g.leadAtk?1:0]})}},
      walk:function(u,d,dt){u.t+=dt;if(u.hit>0)u.hit-=dt;u.p+=d/34;if(u.hp<=0)u.dead=(u.dead||0)+dt},
      after:function(g){g.units=g.units.filter(function(u){return u.hp>0||u.dead<1.6});g.proj=g.proj.filter(function(p){return p.t<p.T})},
      unpause:function(){if(B&&!B.over)UI.paused=false},
      hook:function(me){var s0=start;ach=off;start=function(c){if(N.on&&!N.starting)return N.again();s0(c)};pause=function(){leave(modal,closeModal)}}}),
    bannerwar:war({note:'One field, one keep each. You bring the banner you last chose in Skirmish.',U:'u',S:'s',
      pref:function(){return {f:(SV.sk||{}).me||null,b:banCol()}},cfg:function(p){var a=EGDuels.bannerwar.pref(),F=function(f){return f&&FAC[f]?f:null},b={b:p&&p.b};a.f=F(a.f)||(p&&F(p.f)==='iron'?'clans':'iron');b.f=p&&F(p.f)||(a.f==='clans'?'iron':'clans');p=b;return {a:a,b:p}},
      get:function(){return BV.B},make:function(c,host,r){DIFFS.party=Object.assign({},DIFFS.normal,{inc:1,hp:1});var L=Object.keys(LAYOUTS),t=aiTech(2),side=function(p){return {fac:FAC[p.f]?p.f:'iron',tech:t,abil:['volley','repair'],ban:p.b}},lay=L[Math.floor(r()*L.length)];
        return {layout:lay,diff:'party',obj:{k:'conquest'},me:side(host?c.a:c.b),foe:side(host?c.b:c.a)}},show:function(c){SV.hints=SV.hints;startBattle(c,{kind:'skirm'});$('#bnm0').textContent=N.meName;$('#bnm1').textContent=N.them},
      units:['id','si','type','lane','x','y','hp','max','atkT','hitT','dead','run','walk','b','rise','stealth','face','onWall','revived','docked'],gone:['onWall'],zero:{},phase:'walk',mx:function(x){return XW[0]+XW[1]-x},drop:['tgt','from','st'],
      born:function(g,n){return {st:g.s[n.si].ust[n.type]||unitStats(g.s[n.si],n.type)}},
      sides:function(S){return {gold:S.gold,cool:S.cool,acd:S.acd,pcd:S.pcd,stance:S.stance,segs:S.segs,keep:S.keep,kills:S.kills,lost:S.lost,dep:S.dep,spent:S.spent,ctrs:S.ctrs,scoutT:S.scoutT}},
      side:function(S,x){for(var k in x)S[k]=x[k]},flat:['lanes','shake','kills'],setFlat:function(g,k,v){if(k==='lanes')v.forEach(function(l,i){g.lanes[i].ctl=l.ctl<0?-1:1-l.ctl});else g[k]=v},
      list:['shots'],result:function(g){return {r:g.res,y:g.why}},finish:function(g,e){end(g,e.r==='win'?'lose':'win',e.y)},event:function(e){return e},
      orders:['deploy','useAbil','usePower'],ok:function(r){return r===''},toast:function(t){toast(t)},
      set:function(g,s){if(['adv','hold','charge'].indexOf(s[1])>=0&&s[0]>=0&&s[0]<NL)g.s[1].stance[s[0]|0]=s[1]},
      walk:function(u,d,dt){u.atkT=Math.max(0,(u.atkT||0)-dt);u.hitT=Math.max(0,(u.hitT||0)-dt);if(u.rise>0)u.rise-=dt;u.walk+=d*.035;if(u.dead)u.dead+=dt},
      after:function(g,dt){if(g.over)g.endT+=dt;g.u=g.u.filter(function(u){return !u.dead||u.dead<2.4});g.shots=g.shots.filter(function(p){return p.t<p.dur});stepFx(g,dt)},
      unpause:function(){BV.paused=false},
      hook:function(me){var s0=startBattle,c0=cycleStance;ach=off;startBattle=function(c,m){if(N.on&&!N.starting)return N.again();s0(c,m)};
        cycleStance=function(l){c0(l);if(N.on&&!me.host)N.act({set:[l,BV.B.s[0].stance[l]]})};pauseMenu=function(){if(BV.B&&!BV.B.over)leave(openOv,closeOv)}}}),
    darts:{note:'You take turns at the same match.',cfg:function(){return {l:cfg.lvl,n:cfg.legs,g:cfg.game}},
      start:function(c,r,n){N=n;cfg.lvl=c.l;cfg.legs=c.n;cfg.game=c.g;cfg.mode='cpu';ach=off;cpuTurn=off;paint=function(){_paintD()};close();busy=false;
        once(function(){var t0=throwAt,m0=newMatch;throwAt=function(x,y,h,d){if(N.on&&G.turn===0){if(G.over||busy||G.pause)return;N.act({x:x,y:y})}t0(x,y,h,d)};
          newMatch=function(){if(N.on&&!N.starting)return N.again();m0();G.p[1].n=N.them;if(!N.first){G.turn=G.starter=1;msg(N.them+' throws first.')}paint()}});
        newMatch();q('#undoB').style.display='none'},
      ready:function(){return !busy&&!G.pause&&!G.over&&G.turn===1},act:function(m){aim={x:m.x,y:m.y,on:true,cpu:true};throwAt(+m.x,+m.y,false)}},
    geogrid:{note:'You take turns on the same board.',cfg:function(){return {l:cfg.lvl,k:cfg.clock}},
      start:function(c,r,n){N=n;turns();cfg.lvl=c.l;cfg.clock=c.k==null?60:c.k;cfg.mode='cpu';cpuMove=off;['setupOv','resultsOv'].forEach(function(i){$(i).hidden=true});
        once(function(){var s0=submitGuess,p0=pass,i0=initGameWithBoard,g0=initGame;
          submitGuess=function(name){if(N.on&&activeCell>=0&&!M.done&&!isCpuTurn()&&!settling)N.act({c:activeCell,n:name});s0(name)};
          pass=function(){if(N.on&&!M.done&&!isCpuTurn()&&!settling)N.act({p:1});p0()};$('passBtn').onclick=function(){pass()};
          initGameWithBoard=function(b){if(N.on&&!N.starting)return N.again();i0(b);if(!N.first){M.turn=M.first='O';renderAll();renderTurn('thinking')}};
          initGame=function(){if(N.on)return N.again();return g0.apply(this,arguments)}});
        var b=c.day?generateBoard(c.day):randomBoard();b.random=true;initGameWithBoard(b)},
      ready:function(m){return m.d?!this.w:isCpuTurn()&&!this.w},
      act:function(m){var me=this;if(m.d)return TURN.got(m);if(m.p){M.last=null;M.misses++;M.turns++;M.log.push({p:'O',pass:true});SFX('flip');toast(N.them+' passes');return endTurn()}
        var ok=claim(m.c|0,String(m.n));flash(m.c|0,ok);if(ok)reveal(String(m.n),m.c|0,N.them);else toast(N.them+': '+m.n+' ✗ not a match');me.w=1;setTimeout(function(){me.w=0;endTurn()},ok?revealMs(String(m.n),m.c|0):650)}},
    memory:{note:'You take turns at the same cards. Most pairs wins.',cfg:function(){return {s:cfg.size,t:cfg.theme}},
      start:function(c,r,n){N=n;if(SIZES[c.s])cfg.size=c.s;if(THEMES[c.t])cfg.theme=c.t;cfg.mode='cpu';cpu=off;ov=null;overlay();
        once(function(){var f0=flip,s0=start;flip=function(i){if(N.on&&!lock&&!S.end&&!S.up.includes(i)&&!S.done.has(i)&&S.turn===0)N.act({i:i});f0(i)};
          start=function(){if(N.on&&!N.starting)return N.again();s0();S.players[1]=N.them;if(!N.first)S.turn=1;renderScore();setMsg(N.first?'You go first.':N.them+' goes first.')}});
        start()},
      ready:function(){return S.turn===1&&!lock&&!S.end},act:function(m){doFlip(m.i|0)}},
    findmatch:{note:'Same two cards on both screens. First to tap the match scores.',cfg:function(){return {t:cfg.target}},
      start:function(c,r,n){N=n;cfg.target=c.t;cfg.mode='cpu';ov=null;overlay();var me=this;
        once(function(){var s0=score,g0=newGame,n0=nextRound;me.s0=s0;
          nextRound=function(){n0();if(N.on)clearTimeout(cpuT)};
          newGame=function(){if(N.on&&!N.starting)return N.again();g0();var p=[];for(var k=0;k<8;k++)p=p.concat(shuffle(DECK.map(function(_,i){return i})));G.pile=p.filter(function(x,i){return x!==p[i+1]});if(G.pile.length%2)G.pile.pop()};
          score=function(p,el){if(!N.on)return s0(p,el);if(G.lock)return;if(N.seat===0){s0(0,el);N.act({w:0,n:G.round})}else{N.act({c:1,n:G.round});RG.sfx('tap')}}});
        newGame()},
      ready:function(){return !!G&&!G.lock},
      act:function(m){if(m.n!==G.round||ov)return;if(m.c){if(N.seat===0){this.s0(1,null);N.act({w:1,n:m.n})}}else this.s0(m.w===N.seat?0:1,null)}},
    soccer:{note:'You take turns to flick. The other half of the pitch is your friend.',cfg:function(){return {g:cfg.goals}},
      start:function(c,r,n){N=n;cfg.goals=c.g;cfg.mode='cpu';cpuTurn=off;ov=null;overlay();moving=false;drag=null;goalPending=null;var me=this;me.mine=false;me.wait=0;
        once(function(){var f0=flick,a0=afterShot,g0=newGame,acc=0,prev=0;me.a0=a0;
          var team=function(t){return ents.filter(function(e){return e.t===t})};
          me.team=team;flick=function(e,vx,vy){if(N.on){me.mine=turn===0;if(me.mine)N.act({i:team(0).indexOf(e),vx:vx,vy:vy})}f0(e,vx,vy)};
          /* the shooter's device has the last word on where everything stopped */
          afterShot=function(){if(!N.on)return a0();if(me.mine){N.act({e:1,g:goalPending,s:score.slice(),p:[0,1].map(function(t){return team(t).map(function(e){return [e.x,e.y]})}),b:[ball.x,ball.y]});a0()}else{moving=false;me.wait=1;render()}};
          newGame=function(){if(N.on&&!N.starting)return N.again();g0();if(!N.first){turn=1;say(N.them+' kicks off.');render()}};
          /* steps of a fixed size, so both devices see the same shot */
          loop=function(t){var dt=Math.min(.05,(t-prev)/1000||0);prev=last=t;if(moving){acc+=dt;while(acc>=1/300&&moving){acc-=1/300;step(1/300);if(settled()){acc=0;render();afterShot()}}render()}requestAnimationFrame(loop)}});
        newGame()},
      ready:function(m){return m.e?!!this.wait:!moving&&!this.wait&&!over&&turn===1&&goalPending==null},
      act:function(m){if(!m.e){var e=this.team(1)[m.i|0];if(e)flick(e,-m.vx,-m.vy);return}
        this.wait=0;var T=this;[0,1].forEach(function(t){T.team(1-t).forEach(function(e,i){e.x=PW-m.p[t][i][0];e.y=PL-m.p[t][i][1];e.vx=e.vy=0})});ball.x=PW-m.b[0];ball.y=PL-m.b[1];ball.vx=ball.vy=0;
        score=[m.s[1],m.s[0]];goalPending=m.g==null?null:1-m.g;this.a0()}},
    mugshots:{note:'You each have a secret suspect. Name your friend\'s first.',cfg:function(){return {d:diff}},
      start:function(c,r,n){N=n;diff=c.d;cpuTurn=off;
        once(function(){var a0=ask,f0=finalGuess,g0=newGame;ask=function(k){if(N.on)N.act({q:k});a0(k)};finalGuess=function(i){if(N.on)N.act({g:i});f0(i)};
          newGame=function(){if(N.on&&!N.starting)return N.again();g0();if(!N.first){var t=G.mine;G.mine=G.cpu;G.cpu=t;G.turn='cpu';face(q('#mine').getContext('2d'),132,164,PEOPLE[G.mine][1],G.mine);q('#mineN').textContent=PEOPLE[G.mine][0];feed(esc(N.them)+' asks first.');ui()}}});
        newGame()},
      ready:function(){return G.turn==='cpu'&&!G.over},
      act:function(m){var nm=esc(N.them);if(m.g!=null){var g=m.g|0;if(g===G.mine)return end(false,nm+' guessed <b>'+PEOPLE[g][0]+'</b>. Right!');
          G.cpuUp[g]=false;feed(nm+': <b>Is it '+PEOPLE[g][0]+'?</b> No! That was wrong.');sfx('good');if(diff==='easy'){G.turn='me';ui();return}return end(true,nm+' guessed '+PEOPLE[g][0]+' and got it wrong.')}
        var k=Q[m.q|0];if(!k)return;G.cpuAsked.add(m.q|0);var ans=k[2](PEOPLE[G.mine][1]);G.cpuUp=G.cpuUp.map(function(u,i){return u&&k[2](PEOPLE[i][1])===ans});
        feed(nm+': <b>'+k[1]+'</b> You: <b>'+(ans?'Yes':'No')+'</b>. '+nm+' has '+G.cpuUp.filter(Boolean).length+' left. Your turn.');sfx('tick');G.turn='me';ui()}},
    startingxi:{note:'Same pack of players, two hands. Build the better XI.',cfg:function(){return {}},
      start:function(c,r,n){N=n;cpuLead=cpuAnswer=off;ov=null;overlay();
        once(function(){var l0=doLead,a0=doAnswer,s0=swapCard,g0=newGame;doLead=function(p,id){if(N.on&&p===0)N.act({l:id});l0(p,id)};
          doAnswer=function(p,ids){if(N.on&&p===0)N.act({a:ids});a0(p,ids)};swapCard=function(p,id){var ok=s0(p,id);if(ok&&N.on&&p===0)N.act({s:id});return ok};
          newGame=function(){if(N.on&&!N.starting)return N.again();var nt=nextTurn;nextTurn=off;g0();nextTurn=nt;if(!N.lead0){G.hands.reverse();G.leader=1-G.leader;fresh=new Set(G.hands[0])}render();say(G.leader===0?'Coin toss won. <b>You lead.</b> Pick a player to send out.':esc(N.them)+' won the toss and leads.');nextTurn()}});
        N.lead0=N.seat===0;newGame()},
      ready:function(m){return !G.over&&!busy&&(m.a?G.phase==='answer'&&G.leader===0:m.l!=null?G.phase==='lead'&&G.leader===1:true)},
      act:function(m){if(m.s!=null)swapCard(1,m.s);else if(m.l!=null)doLead(1,m.l);else if(m.a){if(m.a.length===2)toast('DOUBLE UP!');doAnswer(1,m.a)}}},
    crossbar:{note:'You take turns on the same grid.',cfg:function(){return {l:cfg.lvl,g:cfg.lg,k:cfg.clock}},
      start:function(c,r,n){N=n;turns();cpuBusy=false;cfg.clock=c.k==null?60:c.k;cfg.lvl=c.l;cfg.lg=c.g;cfg.mode='cpu';cpuMove=off;bubble=off;react=off;ach=off;Object.keys(MGR).forEach(function(k){for(var j in MGR[k].say)MGR[k].say[j]=['Good game!']});closeGuess();q('#infoOv').hidden=true;
        once(function(){var p0=place,t0=passTurn,g0=newGame;place=function(k,m,pi){if(N.on&&m==='X')N.act({k:k,p:pi});return p0(k,m,pi)};
          passTurn=function(s){if(N.on&&s&&!G.over&&G.turn==='X')N.act({s:1});t0(s)};
          newGame=function(a){if(N.on&&!N.starting)return N.again();G=null;g0(a);G.names.O=N.them;if(!N.first)G.turn=G.starter='O';render();startClock()}});
        window.EGDAY=c.day||null;newGame();window.EGDAY=null},
      ready:function(m){return !!G&&(!!m.d||!G.over&&G.turn==='O')},
      act:function(m){if(m.d)return TURN.got(m);if(m.s){say(esc(N.them)+' missed or skipped. Your turn.');sfx('slide');return passTurn(1)}var p=P[m.p|0];say('<span class="bad">'+esc(N.them)+'</span>: '+esc(p?p.n:'')+' ✓');if(!place(m.k|0,'O',m.p|0))passTurn()}},
    noggin:{note:'One match, one player each.',cfg:function(){return {n:opts.len}},
      /* first both choose who to play as (shared/headpick.js), then the first player's phone says go */
      start:function(c,r,n){N=n;var me=this,saved=null,all=[T.YOU].concat(TEAMS);me.c=c;me.host=N.seat===0;if(M&&M.mode==='net'&&M.state!=='over')M.state='paused';ov=null;render();try{saved=localStorage.getItem('ngl.party')}catch(e){}
        me.C=HK.choose({seat:N.seat,sel:pick.party||saved||(N.seat?'BRA':'ENG'),who:EGS.look()+HK.gearTag('noggin'),foe:N.them,pic:function(v,w){return headURL(v==='YOU'?youTeam(w):T[v]||T.ENG)},
          save:function(v){pick.party=v;try{localStorage.setItem('ngl.party',v)}catch(e){}},send:function(m){N.act({sel:m})},
          list:all.map(function(t){return {v:t.code,name:t.star.name,sub:t.nick,ov:HK.overall(HK.rate('football',t.code==='YOU'?'You':t.star.name)),img:headURL(t)}}),
          go:function(r){var g={a:r.a,b:r.b||{v:'BRA',who:''}};N.act({go:g});me.play(g)}})},
      play:function(g){var me=this,c=me.c,tm=function(x){return HK.withGear(x.v==='YOU'?youTeam(String(x.who||'').slice(0,150)):T[x.v]||T.ENG,HK.gearIn('noggin',x.who))},home=tm(g.a),away=tm(g.b);var nm=N.seat===0||N.seat<0?[N.meName,N.them]:[N.them,N.meName];if(N.seat<0)nm=N.names;
        var as=function(t,i){return Object.assign({},t,{nation:nm[i]})};me.inp={l:0,r:0,j:0,k:0};me.tap={j:0,k:0};
        once(function(){var r0=readInput,l0=loop,t0=togglePause;me.r0=r0;
          readInput=function(p){if(M.mode==='net'&&p.ctrl==='remote'){p.inp={l:me.inp.l,r:me.inp.r,j:me.inp.j,k:me.inp.k};me.inp.j=me.hold?me.hold.j:0;me.inp.k=me.hold?me.hold.k:0;return}r0(p)};
          togglePause=function(){if(!(M&&M.mode==='net'))t0()};q('#pauseBtn').onclick=function(){togglePause()};
          loop=function(now){if(!(N.on&&M&&M.mode==='net'&&!me.host))return l0(now);requestAnimationFrame(loop);var dt=Math.min(.05,(now-lastT)/1000||0);lastT=now;
            if(M.msgT>0)M.msgT-=dt;if(M.gotT>0)M.gotT-=dt;if(M.flash>0)M.flash-=dt*2;if(M.shake>0)M.shake-=dt;M.parts.forEach(function(p){p.vy+=900*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt*1.2});M.parts=M.parts.filter(function(p){return p.life>0});
            if(M.state==='play'||M.state==='golden'){M.ball.x+=M.ball.vx*dt;M.ball.y+=M.ball.vy*dt;M.p.forEach(function(p){p.x+=p.vx*dt;p.y=Math.min(GROUND,p.y+p.vy*dt)})}
            if(N.seat>0){var f={side:0,ctrl:'human',inp:{}};r0(f);latch.clear();touchL[0]={};touchL[1]={};me.mine=f.inp;me.tap.j|=f.inp.j;me.tap.k|=f.inp.k}draw()}});
        ov=null;render();pick.two=true;start({mode:'net',home:as(home,0),away:as(away,1),c0:me.host?'human':'remote',c1:'remote',len:c.n,onEnd:function(s){if(me.host)N.act({end:s});me.done(s)}});
        M.last=-1;q('#pauseBtn').style.display='none';M.hints=0;if(q('#hintBtn'))q('#hintBtn').style.display='none'},
      done:function(s){pick.qs=s;show('qres');var h=q('.sheet .res h2');if(h){var mine=s[N.seat>0?1:0],th=s[N.seat>0?0:1];h.textContent=mine>th?'You win!':th>mine?N.them+' wins':'Draw';}if(N.seat>=0&&s[N.seat]>s[1-N.seat])N.won();
        var b=[].slice.call(document.querySelectorAll('.sheet button'));b.forEach(function(x){if(/again|rematch|start/i.test(x.textContent+x.dataset.v)){x.onclick=function(e){e.stopPropagation();N.again()}}})},
      ready:function(){return true},act:function(m){if(m.sel){if(this.C)this.C.got(m.sel)}else if(m.go){if(this.C)this.C.close();this.play(m.go)}else if(m.end){M.state='over';this.done(m.end)}},
      tick:function(t){if(!M||M.mode!=='net'||this.C&&this.C.open)return;if(this.host){var o={},m=M;for(var k in m)if(/number|string|boolean/.test(typeof m[k]))o[k]=m[k];o.score=m.score;o.gt=m.gt;o.fx=m.fx;o.drops=m.drops;
          var pk=function(x){var r={};for(var k in x)if(/number|boolean/.test(typeof x[k]))r[k]=Math.round(x[k]*100)/100;if(x.fx)r.fx=x.fx;return r};N.fast({m:o,b:pk(m.ball),p:m.p.map(pk)})}
        else if(this.mine&&N.seat>0){var i=this.mine;N.fast({l:i.l,r:i.r,j:this.tap.j|i.j,k:this.tap.k|i.k,hj:i.j,hk:i.k});this.tap={j:0,k:0}}},
      fast:function(d){if(!M||M.mode!=='net')return;if(this.host){if(!d.m){this.inp.l=d.l?1:0;this.inp.r=d.r?1:0;this.inp.j|=d.j?1:0;this.inp.k|=d.k?1:0;this.hold={j:d.hj?1:0,k:d.hk?1:0}}return}
        if(!d.m)return;var sc=String(M.score),st=M.state;for(var k in d.m)if(k!=='mode')M[k]=d.m[k];Object.assign(M.ball,d.b);d.p.forEach(function(x,i){Object.assign(M.p[i],x)});if(String(M.score)!==sc){RG.sfx('cheer');RG.buzz([30,40,60]);burst(M.ball.x,M.ball.y,'#ffd84d',34)}if(M.state==='over'&&st!=='over')RG.sfx('whistle')}},
    spinshot:{note:'One table, one bat each.',cfg:function(){return {d:diff,l:len}},
      start:function(c,r,n){N=n;diff=c.d;len=c.l;var me=this;
        once(function(){var s0=serve,h0=tryHit,p0=point,g0=newMatch;me.p0=p0;
          var out=function(s){N.act({b:[-ball.x,TL-ball.y,ball.z,-ball.vx,-ball.vy,ball.vz,ball.spin,-ball.side,ball.serve?1:0],s:s?1:0,r:M.rally,c:[M.s[1],M.s[0]]})};
          serve=function(w){if(!N.on)return s0(w);if(w===0){s0(0);out(1)}};
          tryHit=function(w){if(!N.on)return h0(w);if(w===0&&!me.gone){var a=ball.last;h0(0);if(ball.last!==a)out()}};
          /* whoever the ball is flying to calls the point, so the two screens can't disagree */
          point=function(w,why){if(!N.on)return p0(w,why);if(M.state!=='play')return;if(ball.last!==1)return;var c=[M.s[1],M.s[0]];N.act({pt:1-w,why:why,c:c});p0(w,why)};
          cpuTrack=function(dt){cpu.x+=(cpu.tx-cpu.x)*Math.min(1,dt*14)};
          newMatch=function(){if(N.on&&!N.starting)return N.again();g0();M.first=M.server=N.first?0:1;M.games=1;readyServe()}});
        newMatch()},
      ready:function(m){return m.re?true:m.s?M.state!=='pt'&&!M.over:M.state==='play'},
      act:function(m){this.at=performance.now();if(m.re){if(!M.over&&M.state!=='pt')readyServe();return}
        if(m.s&&M.state==='play'&&N.seat===0)return;/* both served at once: the first player's serve counts */
        if(m.c){M.s=[+m.c[0]||0,+m.c[1]||0];if(m.s)M.server=1;sb()}/* the score travels with the ball, so a slip corrects itself */if(m.b){var b=ball,a=m.b;b.x=a[0];b.y=a[1];b.z=a[2];b.vx=a[3];b.vy=a[4];b.vz=a[5];b.spin=a[6];b.side=a[7];b.serve=!!a[8];b.last=1;b.bounces=0;b.live=true;b.trail=[];M.rally=m.r|0;M.state='play';cpu.x=cpu.tx=a[0];cpu.swing=1;tipT('');sfx('hit')}
        else{this.p0(m.pt,m.why==='Too good'?'Unreturnable':m.why)}},
      /* a rally that has gone quiet (a lost ball, a sleeping phone) is served again */
      tick:function(){N.fast({x:Math.round(me.x)});var t=performance.now();if(!M||M.state!=='play'||ball.last!==0){this.at=t}else if(t-(this.at||t)>7000&&N.seat===0){this.at=t;N.act({re:1});readyServe()}},fast:function(d){cpu.tx=-(+d.x||0)}}
  };
})();
