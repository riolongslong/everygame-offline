/* EveryGame Offline — Party, inside every game.
   The hub starts a party (index.html, PARTY). This file keeps it alive once you're in a game:
   the leader's page holds the party and everyone else connects to it, exactly as on the hub.
   - Wherever the party is, anyone can bring everyone into a game (or back to the hub).
   - Each member's location and results are shared ("Sam won at Sudoku").
   - EGParty.duel() gives two-player games a seat each and a message channel for moves.
   Loaded by shared/eg.js only when this device is in a party, so solo play never touches the network. */
(function(){
  if(window.EGParty)return;
  var ls={get:function(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set:function(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
  var game=document.documentElement.getAttribute('data-game')||location.pathname.split('/').slice(-2)[0]||'hub';
  if(game==='wordl')game='fiver';
  var PFX='riosgames-party-',L4='ABCDEFGHJKLMNPQRSTUVWXYZ',A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var NAMES={"rodsbingo": "Rod's Bingo", "shortfuse": "Short Fuse", "iq": "The IQ Test", "floppyballers": "Floppy Ballers", "puttparty": "Putt Party", "turbokick": "Turbo Kick", "wobblewrestle": "Wobble Wrestle", "cannoncove": "Cannon Cove", "trueaim": "True Aim", "longdrive": "Long Drive", "ricochet": "Ricochet", "slidestones": "Slide Stones", "seastrike": "Sea Strike", "flipside": "Flipside", "pebblepits": "Pebble Pits", "highfive": "High Five", "doodleduo": "Doodle Duo", "insync": "In Sync", "2048": "2048", "backgammon": "Backgammon", "bannerwar": "Banner War", "basketball": "Head Basketball", "blobfeast": "Blob Feast", "boardroom": "Boardroom FC", "boardhoops": "Boardroom Hoops", "cambio": "Cambio", "casino": "Rio's Casino", "cheat": "Cheat", "checkers": "Checkers", "chess": "Chess", "connect4": "4 in a Row", "crossbar": "Crossbar", "daily": "EveryGame Daily", "darts": "Double Top", "digdrop": "Dig Drop", "dots": "Dots & Boxes", "erasiege": "Era Siege", "findmatch": "Find Match", "fiver": "Fiver", "geogrid": "GeoGrid", "gotcha": "Gotcha!", "grainfall": "Grainfall", "higherlower": "Higher or Lower FC", "hockey": "Head Hockey", "hotspot": "Hotspot", "inklegion": "Ink Legion", "jetdash": "Jet Dash", "maths": "Maths Quiz", "memory": "Memory", "minesweeper": "Minesweeper", "mugshots": "Mugshots", "neonhockey": "Neon Hockey", "ninenations": "Nine Nations", "noggin": "Noggin League", "numbermatch": "Number Match", "perfectseason": "Perfect Season", "pool": "Pool", "poppatrol": "Pop Patrol", "prospect": "Prospect", "quackers": "Quackers", "quiz": "Quiz Night", "railrush": "Rail Rush", "rarebit": "Rarebit", "rummy": "Gin Rummy", "sandsteel": "Sand & Steel", "shed": "Shed", "skywaddle": "Sky Waddle", "slicerush": "Slice Rush", "soccer": "Flick Football", "solitaire": "Solitaire", "spinshot": "Spin Shot", "spinxi": "Spin XI", "startingxi": "Starting XI", "stowaway": "Stowaway", "sudoku": "Sudoku", "tennis": "Head Tennis", "threepeat": "Three-Peat", "twisty": "Twisty", "boxing": "Head Boxing", "volleyball": "Head Volleyball", "wayfarer": "Wayfarer", "wildtrumps": "Wild Trumps", "wonderkid": "Wonderkid"};
  var COLS=['#ff9ecf','#7cf0c5','#ffd23f','#9fb4ff','#ffb07a','#c9a7ff','#8fe388','#ff7a7a','#6fe3ff','#f3ead8'];
  var ICE={config:{iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']},{urls:['turn:openrelay.metered.ca:80','turn:openrelay.metered.ca:443','turns:openrelay.metered.ca:443?transport=tcp'],username:'openrelayproject',credential:'openrelayproject'}]}};
  var me=ls.get('eg.pid'),name=ls.get('eg.name')||'Player',saved=ls.get('eg.party');
  var S=null,peer=null,host=null,conns={},status='',lastLaunch=ls.get('eg.party.seq')||0,retryT=null,listeners={},rosterFns=[],startFns=[],kind='',arenaNote='',contestNote='';
  var api={active:false,game:game,me:me,isLeader:function(){return !!(S&&S.leader===me)},members:function(){return S?S.members.filter(function(m){return !m.away}):[]},
    on:function(ch,fn){(listeners[ch]=listeners[ch]||[]).push(fn)},send:function(ch,d){relay(ch,d)},result:result,go:requestGo,duel:duel,race:race,arena:arena,Peer:PPeer,vs:null,here:here,connected:connected,toast:toast,gname:gname,sure:sure,onSure:onSure,seeded:seeded,open:function(){openUI=true;paint()},onStart:function(fn){startFns.push(fn)},start:function(){pressStart()}};
  window.EGParty=api;
  if(!me||!saved||!saved.code)return;
  api.active=true;

  var NS=16;function pid(code,s){return PFX+code+(s?'-'+s:'')}
  function lastSlot(code){var x=ls.get('eg.party.slot');return x&&x.c===code?x.s|0:-1}
  /* the leader's next address first, then the one it had, then the rest */
  function slotOrder(k){if(k<0){var a=[];for(var j=0;j<NS;j++)a.push(j);return a}var o=[(k+1)%NS,(k+1)%NS,(k+1)%NS,k%NS];for(var i=2;i<NS;i++)o.push((k+i)%NS);return o}
  (function(){if(!/^(darts|geogrid|memory|findmatch|soccer|mugshots|startingxi|crossbar|noggin|spinshot|erasiege|inklegion|bannerwar|sandsteel)$/.test(game))return;var u=document.createElement('script');u.src=(document.currentScript&&document.currentScript.src||'../shared/party.js').replace(/party\.js(\?.*)?$/,'partyduels.js');u.onload=function(){duels()};(document.head||document.documentElement).appendChild(u)})();
  (function(){if(!/^(2048|digdrop|gotcha|higherlower|hotspot|jetdash|quackers|slicerush|ninenations|numbermatch|perfectseason|spinxi|railrush|rarebit|skywaddle|solitaire|twisty|shortfuse|poppatrol|casino|iq)$/.test(game))return;var u=document.createElement('script');u.src=(document.currentScript&&document.currentScript.src||'../shared/party.js').replace(/party\.js(\?.*)?$/,'partygames.js');u.onload=function(){contests()};(document.head||document.documentElement).appendChild(u)})();
  function online(){return typeof Peer==='function'&&navigator.onLine!==false}
  function start(){if(saved.role==='leader')hostParty();else joinParty();paint()}
  var UIQ=[];function ui(fn){if(window.EGPartyUI)fn();else UIQ.push(fn)}
  /* party stats: every finished game is kept (shared/partystats.js) */
  (function(){function go(){EGStats.start(api);paint()}if(window.EGStats){setTimeout(go,0);return}var u=document.createElement('script');u.src=(document.currentScript&&document.currentScript.src||'../shared/party.js').replace(/party\.js(\?.*)?$/,'partystats.js');u.onload=go;(document.head||document.documentElement).appendChild(u)})();
  (function(){if(window.EGPartyUI)return;var u=document.createElement('script');u.src=(document.currentScript&&document.currentScript.src||'../shared/party.js').replace(/party\.js(\?.*)?$/,'partyui.js');
    u.onload=function(){var q=UIQ;UIQ=[];q.forEach(function(f){try{f()}catch(e){console.error(e)}});paint()};(document.head||document.documentElement).appendChild(u)})();
  /* wait for the rest of this file to run first: pages with their own PeerJS (Shed, Cheat, Wild Trumps) have Peer ready at once */
  if(typeof Peer==='function')setTimeout(start,0);
  else{var sc=document.createElement('script');sc.src='https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';sc.onload=start;sc.onerror=function(){status='Party needs an internet connection.';paint()};(document.head||document.documentElement).appendChild(sc)}

  /* ---------- leader ---------- */
  /* everybody's character (shared/people.js): which one you are comes from the shop, the drawing code is fetched once a party is on */
  function myAv(){try{return JSON.parse(localStorage.getItem('rio-casino-v1')).avatar||'rookie'}catch(e){return 'rookie'}}
  var base=(document.currentScript&&document.currentScript.src||'../shared/party.js').replace(/party\.js(\?.*)?$/,'');
  function people(){if(window.EGPEOPLE||people.on)return;people.on=1;var add=function(f,then){var u=document.createElement('script');u.src=base+f;u.onload=then;document.head.appendChild(u)},go=function(){add('people.js',function(){paint()})};window.HK?go():add('heads.js',go)}
  function face(m){return m.av&&window.EGPEOPLE&&EGPEOPLE.has(m.av)?'<img src="'+EGPEOPLE.url(m.av)+'" alt="">':esc((m.name||'?')[0])}
  function hostParty(){var st=ls.get('eg.party');S=(st&&st.S)||null;
    if(!S){ls.set('eg.party',null);api.active=false;return}
    S.members.forEach(function(m){if(m.id!==me&&!m.away)m.re=Date.now()});var mm=find(me);if(mm){mm.away=false;mm.at=game;mm.av=myAv()||mm.av}
    /* The page we just left may still hold its party address on the PeerJS server for up to a minute,
       so each page load takes the next of NS numbered addresses; members try them in turn. */
    var tries=0,slot=((S.slot|0)+1)%NS;(function attempt(){if(!online()){status='Offline: the party will reconnect when you are back online.';paint();return}
      var p=peer=new Peer(pid(S.code,slot),{debug:0,config:ICE.config}),ok=false;
      p.on('open',function(){ok=true;status='';S.slot=slot;push()});
      p.on('connection',function(c){c.on('data',function(d){hear(c,d)});c.on('close',function(){for(var id in conns)if(conns[id]===c){delete conns[id];var m=find(id);if(m){m.re=Date.now();push()}}})});
      p.on('disconnected',function(){try{p.reconnect()}catch(e){}});
      p.on('error',function(e){if(ok)return;try{p.destroy()}catch(_){}if(e&&e.type==='unavailable-id'&&++tries<NS*90){slot=(slot+1)%NS;if(tries>=NS){status='Reopening the party…';paint()}setTimeout(attempt,tries%NS?120:1500)}else{status='Couldn\'t reopen the party. Check your connection.';paint()}})})()}
  function find(id){if(!S)return null;for(var i=0;i<S.members.length;i++)if(S.members[i].id===id)return S.members[i];return null}
  function hear(c,d){if(!S||!d||typeof d!=='object')return;var id=String(d.id||'').slice(0,20);if(!id)return;var m;
    if(d.t==='hi'){if(c)conns[id]=c;m=find(id);if(!m){if(S.members.length>=10){c&&c.send({t:'full'});return}m={id:id,col:COLS[S.members.length%COLS.length]};S.members.push(m)}
      m.name=String(d.name||'Player').slice(0,16);if(d.av)m.av=String(d.av).slice(0,12);m.away=false;delete m.re;if(d.at)m.at=String(d.at).slice(0,24);push()}
    else if(d.t==='where'){m=find(id);if(m){m.at=String(d.g||'').slice(0,24);push()}}
    else if(d.t==='go'){launch(String(d.g||'').slice(0,24),find(id))}
    else if(d.t==='cancel'){if(S.launch&&S.launch.at>Date.now()){S.launch=null;push()}}
    else if(d.t==='res'){m=find(id);if(m){S.feed=(S.feed||[]).concat([{n:m.name,c:m.col,g:String(d.g||'').slice(0,24),r:d.r==='won'?'won':'lost',at:Date.now(),id:id}]).slice(-8);push()}}
    else if(d.t==='relay'){var out={t:'relay',ch:String(d.ch||'').slice(0,40),d:d.d,from:id};for(var k in conns)if(k!==id)try{conns[k].open&&conns[k].send(out)}catch(e){}if(id!==me)deliver(out)}
    else if(d.t==='vote'){if(S.mode==='vote')ui(function(){if(d.g&&!EGPartyUI.has(d.g))return;EGPartyUI.lead.vote(S,id,d.g||null);push();pollTick()})}
    else if(d.t==='bye'){S.members=S.members.filter(function(x){return x.id!==id});delete S.votes[id];delete conns[id];push()}}
  function push(){ls.set('eg.party',{code:S.code,role:'leader',S:S});for(var k in conns)try{conns[k].open&&conns[k].send({t:'state',S:S})}catch(e){}changed()}
  function launch(g,by){if(!g)return;var room=null;
    if(g==='shed'||g==='cheat')room=Array.from({length:4},function(){return L4[Math.random()*L4.length|0]}).join('');
    else if(g==='wildtrumps')room=Array.from({length:5},function(){return A[Math.random()*A.length|0]}).join('');
    S.launch={g:g,room:room,seq:Date.now(),at:Date.now()+3000,by:by?by.name:''};S.votes={};S.poll=null;push()}

  function live(){return S?S.members.filter(function(m){return !m.away&&!m.re}):[]}
  /* a vote closes when everyone connected has voted or after 30 seconds; the winner starts for everyone */
  function pollTick(){if(!api.isLeader()||!S||!S.poll||!window.EGPartyUI)return;var r=EGPartyUI.lead.check(S,live().map(function(m){return m.id}),me);if(!r)return;
    if(r.winner)launch(r.winner,{name:'The vote'});else{push();toast('Nobody voted, so the vote closed.')}}
  function endPoll(){if(!S||!S.poll)return;S.poll.ends=0;pollTick()}
  setInterval(function(){if(!S)return;var now=Date.now();
    if(api.isLeader()){var ch=false;S.members.forEach(function(m){if(m.re&&now-m.re>45000){delete m.re;m.away=true;ch=true}});if(ch)push();pollTick()}
    var sp=document.querySelector('#egpPoll .egk-ph2 span');if(sp&&S.poll)sp.textContent=Math.max(0,Math.ceil((S.poll.ends-now)/1000))+'s'},1000);

  /* ---------- member ---------- */
  var joinTries=0;
  function joinParty(){close();joinTries++;if(!online()){status='Offline: the party will reconnect when you are back online.';paint();return}
    var p=peer=new Peer(undefined,{debug:0,config:ICE.config}),opened=false;
    var giveUp=setTimeout(function(){if(opened||peer!==p)return;close();status='Looking for the party leader…';paint();retry(2500)},NS*2400+4000);
    var order=slotOrder(lastSlot(saved.code)),oi=0,cur=null,tm=null;
    function next(){if(peer!==p||opened)return;clearTimeout(tm);if(oi>=order.length){clearTimeout(giveUp);status='Waiting for the party leader…';paint();retry(joinTries>6?4000:1500);return}
      var s0=order[oi++],again=oi>1&&order[oi-2]===s0;if(again){setTimeout(function(){go(s0)},700);return}go(s0)}
    function go(s0){if(peer!==p||opened)return;
      var c=cur=p.connect(pid(saved.code,s0),{reliable:true});c.on('error',function(){});tm=setTimeout(function(){if(cur===c&&!opened){try{c.close()}catch(e){}next()}},2200);
      c.on('open',function(){if(cur!==c||opened)return;clearTimeout(tm);opened=true;host=c;clearTimeout(giveUp);joinTries=0;status='';c.send({t:'hi',id:me,name:name,av:myAv(),at:game})});
      c.on('data',function(d){if(!d||host!==c)return;
        if(d.t==='state'){S=d.S;if(S&&S.code)ls.set('eg.party.slot',{c:S.code,s:S.slot|0});if(!find(me)){status=S.members.length?'You were removed from the party.':'The leader ended the party.';S=null;ls.set('eg.party',null);api.active=false;close()}changed()}
        else if(d.t==='relay')deliver(d);
        else if(d.t==='full'){status='That party is full.';close();ls.set('eg.party',null);api.active=false;paint()}});
      c.on('close',function(){if(host!==c)return;host=null;if(api.active){status='Lost the party leader. Reconnecting…';paint();retry(1200)}})}
    p.on('open',next);
    p.on('error',function(e){if(peer!==p)return;if(e&&e.type==='peer-unavailable'&&!opened){next();return}clearTimeout(giveUp);status=e&&e.type==='peer-unavailable'?'Waiting for the party leader…':'Connection dropped. Trying again…';paint();retry(joinTries>6?6000:3000)})}
  function retry(ms){clearTimeout(retryT);retryT=setTimeout(function(){api.active&&joinParty()},ms)}
  function close(){clearTimeout(retryT);try{peer&&peer.destroy()}catch(e){}peer=null;host=null;conns={}}
  function send(m){m.id=me;if(api.isLeader())hear(null,m);else if(host&&host.open)try{host.send(m)}catch(e){}}

  /* ---------- shared ---------- */
  function relay(ch,d){send({t:'relay',ch:ch,d:d});}
  /* Messages that must arrive (moves, cards, room traffic): numbered, kept for a while and sent again when someone
     missed one, for instance because their phone was reconnecting. Each device hands them over in order.
     Fast messages (positions many times a second) use relay() and may be lost. */
  var SID=Math.random().toString(36).slice(2,8),OUT={},IN={},sureOn=false,firstAt=0;
  function sure(ch,d){sureInit();var o=OUT[ch]||(OUT[ch]={n:0,log:[],at:0});o.n++;o.at=Date.now();o.log.push([o.n,d,o.at]);if(o.log.length>150)o.log.shift();relay('sure',{c:ch,s:SID,n:o.n,d:d,a:ages(o)})}
  /* how long ago the last few messages went out, newest first: someone hearing from us for the first time can tell which they missed */
  function ages(o){var t=Date.now();return o.log.slice(-12).reverse().map(function(x){return t-x[2]})}
  function baseline(m){var a=m.a||[],mine=firstAt?Date.now()-firstAt:0,n=m.n,k=0;while(k<a.length&&a[k]<mine)k++;return Math.min(m.k==='hb'?n:n-1,n-k)}
  function onSure(ch,fn){sureInit();api.on('ok:'+ch,fn)}
  function sureInit(){if(sureOn)return;sureOn=true;
    api.on('sure',function(m,from){if(!m||from===me)return;
      if(m.k==='rs'){if(m.to!==me||m.s!==SID)return;var o=OUT[m.c];if(o)o.log.forEach(function(x){if(x[0]>=m.a&&x[0]<=m.b)relay('sure',{c:m.c,s:SID,n:x[0],d:x[1],to:from})});return}
      if(m.to&&m.to!==me)return;var key=from+'/'+m.c,q=IN[key];
      if(!q||q.s!==m.s)q=IN[key]={s:m.s,n:baseline(m),wait:{},asked:0,since:0};
      if(m.k!=='hb'&&m.n>q.n)q.wait[m.n]=m.d;
      while(q.wait.hasOwnProperty(q.n+1)){q.n++;var d=q.wait[q.n];delete q.wait[q.n];q.since=0;deliver({ch:'ok:'+m.c,d:d,from:from})}
      if(m.n>q.n){var t=Date.now();if(!q.since)q.since=t;if(t-q.asked>700){q.asked=t;relay('sure',{k:'rs',to:from,s:m.s,c:m.c,a:q.n+1,b:m.n})}
        if(t-q.since>20000){q.n=Math.min.apply(null,Object.keys(q.wait).map(Number).concat([m.n+1]))-1;q.since=0}}});
    setInterval(function(){if(!connected())return;var t=Date.now();for(var ch in OUT)if(t-OUT[ch].at<90000)relay('sure',{k:'hb',c:ch,s:SID,n:OUT[ch].n,a:ages(OUT[ch])})},1500)}
  /* Rooms (Shed, Cheat, Wild Trumps) run over the party's own connection: this stands in for PeerJS's Peer */
  var PPs={},PCs={},ppOn=false;
  function Ev(o){var h={};o.on=function(k,f){(h[k]=h[k]||[]).push(f);return o};o.emit=function(k,v){(h[k]||[]).slice().forEach(function(f){try{f(v)}catch(e){console.error(e)}})};return o}
  function PConn(p,cid,to,mem){var c=Ev(this);c.p=p;c.cid=cid;c.peer=to;c.mem=mem;c.open=false;PCs[cid]=c}
  PConn.prototype.send=function(d){if(this.open)sure('peer',{k:'d',cid:this.cid,to:this.mem,d:d})};
  PConn.prototype.close=function(){if(!PCs[this.cid])return;if(this.mem)sure('peer',{k:'x',cid:this.cid,to:this.mem});this.gone()};
  PConn.prototype.gone=function(){if(!PCs[this.cid])return;delete PCs[this.cid];this.open=false;this.emit('close')};
  function PPeer(id){var p=Ev(this);p.id=id||me+'-'+Math.random().toString(36).slice(2,8);p.open=false;PPs[p.id]=p;ppInit();
    var t=setInterval(function(){if(p.destroyed){clearInterval(t);return}if(connected()){clearInterval(t);p.open=true;p.emit('open',p.id)}},60)}
  PPeer.prototype.connect=function(to){var p=this,c=new PConn(p,Math.random().toString(36).slice(2,10),to,null),n=0;
    var t=setInterval(ask,900);function ask(){if(c.open||!PCs[c.cid]||p.destroyed){clearInterval(t);return}if(++n>9){clearInterval(t);delete PCs[c.cid];p.emit('error',{type:'peer-unavailable'});return}relay('peer?',{to:to,cid:c.cid,from:p.id})}setTimeout(ask,20);return c};
  PPeer.prototype.destroy=function(){if(this.destroyed)return;this.destroyed=true;this.open=false;for(var k in PCs)if(PCs[k].p===this)PCs[k].close();delete PPs[this.id]};
  PPeer.prototype.reconnect=PPeer.prototype.disconnect=function(){};
  function ppInit(){if(ppOn)return;ppOn=true;
    api.on('peer?',function(m,from){var p=m&&PPs[m.to];if(!p||p.destroyed||from===me)return;if(PCs[m.cid]){relay('peer!',{cid:m.cid,to:from});return}var c=new PConn(p,m.cid,m.from,from);p.emit('connection',c);relay('peer!',{cid:m.cid,to:from});setTimeout(function(){c.open=true;c.emit('open')},30)});
    api.on('peer!',function(m,from){var c=m&&m.to===me&&PCs[m.cid];if(c&&!c.open){c.mem=from;c.open=true;c.emit('open')}});
    onSure('peer',function(m,from){if(!m||m.to!==me)return;var c=PCs[m.cid];if(!c)return;if(m.k==='d')c.emit('data',m.d);else if(m.k==='x')c.gone()});
    /* someone who really left the game (not just reconnecting) drops out of the room */
    rosterFns.push(function(){setTimeout(function(){if(!S)return;var ids=duelPlayers().map(function(m){return m.id});for(var k in PCs)if(PCs[k].mem&&ids.indexOf(PCs[k].mem)<0)PCs[k].gone()},4000)})}
  function deliver(m){var fs=listeners[m.ch]||[];for(var i=0;i<fs.length;i++)try{fs[i](m.d,m.from)}catch(e){console.error(e)}}
  function result(r){send({t:'res',g:game,r:r})}
  function requestGo(g){if(!S)return;send({t:'go',g:g||game})}
  var lastFeed=0,lastRoster='';
  function changed(){if(!firstAt&&S)firstAt=Date.now();
    var L=S&&S.launch;
    if(L&&L.seq>lastLaunch&&Date.now()-L.at<60000){lastLaunch=L.seq;ls.set('eg.party.seq',L.seq);pullOff();
      if(L.g!==game||L.room)countdown(L)}
    else maybePull();
    if(S&&S.feed){for(var i=0;i<S.feed.length;i++){var f=S.feed[i];if(f.at>lastFeed){if(lastFeed&&f.id!==me)toast(f.n+(f.r==='won'?' won at ':' lost at ')+gname(f.g)+(f.r==='won'?' 🎉':''));lastFeed=f.at}}if(!lastFeed)lastFeed=1}
    var r=duelKey();if(r!==lastRoster){lastRoster=r;rosterFns.forEach(function(fn){try{fn()}catch(e){console.error(e)}})}
    paint()}
  /* someone who arrives late (or wanders off) while the party is in a game is taken there, unless they say not now */
  var pull=null,pullT=null;
  function pullOff(){pull=null;clearInterval(pullT);var b=document.getElementById('egpPull');b&&b.remove()}
  function maybePull(){if(!S||api.isLeader()||pull||S.poll)return;var L=S.launch;if(!L||L.g==='hub'||L.g===game)return;
    var ld=find(S.leader);if(!ld||ld.away||ld.at!==L.g)return;var dec=0;try{dec=+sessionStorage.getItem('eg.party.decl')||0}catch(e){}if(dec===L.seq)return;
    pull={L:L,at:Date.now()+5000};clearInterval(pullT);
    var tick=function(){var L1=S&&find(S.leader);if(!pull||!S||!S.launch||S.launch.seq!==L.seq||!L1||L1.at!==L.g||S.poll){pullOff();return}
      var left=Math.ceil((pull.at-Date.now())/1000);if(left<=0){pullOff();go(L);return}
      var b=el('egpPull','div','egp-pull');b.innerHTML='<b>The party is playing '+esc(gname(L.g))+'</b><span>Taking you there in '+left+'…</span><div><button type="button" data-p="go">Go now</button><button type="button" data-p="no" class="alt">Not now</button></div>';
      b.querySelector('[data-p=go]').onclick=function(){pullOff();go(L)};b.querySelector('[data-p=no]').onclick=function(){try{sessionStorage.setItem('eg.party.decl',L.seq)}catch(e){}pullOff()}};
    tick();pullT=setInterval(tick,300)}
  /* the vote pops up wherever you are */
  var skipPoll=0;
  function paintPoll(){var box=document.getElementById('egpPoll');
    if(!S||!S.poll||S.mode!=='vote'||S.poll.id===skipPoll||!window.EGPartyUI||!document.body){box&&box.remove();return}
    if(!box){box=el('egpPoll','div','egp-poll');box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','Vote for the next game')}
    var inner=box.firstChild;if(!inner){inner=document.createElement('div');inner.className='egp-pollc';box.appendChild(inner)}
    EGPartyUI.poll(inner,{id:'gpoll',S:S,me:me,base:'../',present:api.members(),leader:S.leader,canEnd:api.isLeader(),onVote:function(g){send({t:'vote',g:g})},onEnd:endPoll,
      onClose:function(){skipPoll=S.poll.id;paintPoll()},onBlocked:toast})}
  var cdT=null;
  function countdown(L){clearInterval(cdT);var by=L.by?L.by+' picked ':'Going to ';
    cdT=setInterval(function(){var left=Math.ceil((L.at-Date.now())/1000);
      if(!S||!S.launch||S.launch.seq!==L.seq){clearInterval(cdT);banner(null);return}
      if(left<=0){clearInterval(cdT);go(L);return}
      banner(by+gname(L.g)+'. Taking everyone there in '+left+'…',api.isLeader())},200)}
  function go(L){var nm=encodeURIComponent(name||'Player');
    var url=L.g==='hub'?'../index.html':'../'+L.g+'/index.html';
    if(L.room)url+='#party-'+(api.isLeader()?'host':'join')+'-'+L.room+'-'+nm;
    location.href=url}

  /* ---------- two-player games ---------- */
  function duelPlayers(){return api.members().filter(function(m){return m.at===game}).sort(function(a,b){return (a.id===S.leader?-1:0)-(b.id===S.leader?-1:0)})}
  function duelKey(){if(!S)return '';return duelPlayers().map(function(m){return m.id}).join(',')}
  function duel(o){var ch='duel:'+game,must=!!(o&&o.sure),fast=o&&o.fast;kind=kind||'duel';setTimeout(paint,0);
    var d={onStart:function(fn){startFns.push(fn)},
      ready:function(){return !!S&&duelPlayers().length>=2},
      seat:function(){var p=duelPlayers();for(var i=0;i<p.length&&i<2;i++)if(p[i].id===me)return i;return -1},
      names:function(){return duelPlayers().slice(0,2).map(function(m){return m.name})},
      send:function(x){must||fast&&x&&fast.indexOf(x.k)<0?sure(ch,x):relay(ch,x)},
      on:function(fn){if(must||fast)onSure(ch,fn);if(!must)api.on(ch,fn)},
      onRoster:function(fn){rosterFns.push(fn)}};
    return d}

  /* ---------- one shared world: everyone in the game plays together, not just the first two ----------
     here() lists the players in this game, first in line first; that player's device runs the world and the
     others send their controls (see blobfeast/index.html, NET). start() is the 3-2-1 for everyone. */
  function arena(note){var ch='arena:'+game;kind='arena';arenaNote=note||'';paint();
    return {me:me,here:here,send:function(x){relay(ch,x)},on:function(fn){api.on(ch,fn)},onRoster:function(fn){rosterFns.push(fn)},onStart:function(fn){startFns.push(fn)},
      start:pressStart,can:canStart,result:result,name:function(){var m=find(me);return m?m.name:name},joined:function(){cardOff=true;paint()}}}

  /* ---------- races: everyone in the game plays the same puzzle at once ----------
     race({cfg:()=>settings, start:settings=>{...}}) returns {active(), progress(fraction,label), done({ok,t,label})}.
     start() runs with Math.random seeded, so every device builds the same puzzle. */
  function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  function seeded(seed,fn){var orig=Math.random;Math.random=mulberry(seed|0);try{return fn()}finally{Math.random=orig}}
  var RACE=null;
  function race(o){var ch='race:'+game,told=false,cur=null,board={},autoT=null,R;
    function racers(){return duelPlayers()}
    function isHost(){var p=racers();return p.length&&p[0].id===me}
    function over(){var rs=racers();return !!cur&&rs.length>0&&rs.every(function(p){return board[p.id]&&board[p.id].done})}
    function begin(m){told=false;cur={id:m.id,seed:m.seed,cfg:m.cfg,at:Date.now()};board={};
      try{seeded(m.seed,function(){o.start(m.cfg,mulberry(m.seed^0x5bd1))})}catch(e){console.error(e)}
      R.progress(0,'');hud();toast(o.contest?'Go! '+(o.note||'Highest score wins.'):'Race on! Everyone has the same puzzle.')}
    function host(){if(!isHost()||racers().length<2)return;var m={k:'go',id:Date.now()%1e9,seed:(Math.random()*4294967296)|0,cfg:o.cfg?o.cfg():null};relay(ch,m);begin(m)}
    onSure(ch,heard);api.on(ch,heard);
    function heard(m,from){if(!m)return;
      if(m.k==='go'){if(cur&&cur.id===m.id)return;begin(m)}
      else if(m.k==='hello'){if(isHost()&&cur&&!(o.contest&&over()))relay(ch,{k:'go',id:cur.id,seed:cur.seed,cfg:cur.cfg})}
      else if(cur&&m.id===cur.id&&(m.k==='pr'||m.k==='done')){var b=board[from]||(board[from]={});if(m.k==='pr'){b.p=+m.p||0;b.label=String(m.label||'').slice(0,20);b.s=+m.s||0}else{b.done=m.res||{};b.p=1;b.at=Date.now();
        var f=find(from);if(f)toast(f.name+(b.done.ok===false?' is out':' finished'+(b.done.label?(b.done.score!=null||o.contest?' with ':' in ')+b.done.label:''))+(b.done.ok===false?'':' 🏁'))}hud()}}
    rosterFns.push(function(){clearTimeout(autoT);if(racers().length>=2){if(!cur){if(isHost()){if(!o.contest)autoT=setTimeout(host,2500)}else relay(ch,{k:'hello'})}}hud()});
    R={active:function(){return !!cur&&racers().length>=2},
      progress:function(p,label,sc){if(!cur)return;var b=board[me]||(board[me]={});if(b.done)return;b.p=Math.max(0,Math.min(1,p));label=label||'';sc=sc||0;var same=b.label===label&&b.s===sc&&b.p0===b.p&&Date.now()-(b.t||0)<3000;b.label=label;b.s=sc;b.p0=b.p;if(same)return;b.t=Date.now();relay(ch,{k:'pr',id:cur.id,p:b.p,label:b.label,s:sc});hud()},
      done:function(res){if(!cur)return;var b=board[me]||(board[me]={});if(b.done)return;b.done=res||{ok:true};b.p=1;b.at=Date.now();sure(ch,{k:'done',id:cur.id,res:b.done});hud()},
      again:function(){if(isHost())host();else relay(ch,{k:'hello'})}};
    function hud(){if(!document.body)return;var e=document.getElementById('egpRace'),rs=racers();
      if(!cur||rs.length<2){e&&e.remove();return}
      if(!e){e=document.createElement('div');e.id='egpRace';e.className='egp-race';document.body.appendChild(e)}
      var rows=rs.map(function(m){var b=board[m.id]||{p:0};return {m:m,b:b}});
      var val=function(b){return b.done?(b.done.score||0):(b.s||0)};
      if(o.contest)rows.sort(function(x,y){return val(y.b)-val(x.b)||(x.b.at||1e15)-(y.b.at||1e15)});
      else rows.sort(function(x,y){var dx=x.b.done&&x.b.done.ok!==false,dy=y.b.done&&y.b.done.ok!==false;if(dx&&dy){if(x.b.done.score!=null&&y.b.done.score!=null&&x.b.done.score!==y.b.done.score)return y.b.done.score-x.b.done.score;return x.b.at-y.b.at}if(dx!==dy)return dx?-1:1;return (y.b.p||0)-(x.b.p||0)});
      var all=rows.every(function(r){return r.b.done});
      var win=all&&o.contest?rows[0].m:null,left=o.limit&&!all?Math.max(0,Math.ceil(o.limit*60-(Date.now()-cur.at)/1000)):null;e.className='egp-race'+(win?' fin':'')+(o.contest?' con':'');
      if(win&&!told){told=true;if(win.id===me)result('won')}
      if(all&&!cur.kept){cur.kept=true;var top=rows[0];if(racers()[0].id===me&&window.EGStats)EGStats.table({p:rows.map(function(r){var d=r.b.done;return [r.m.id,d.ok===false?'out':d.label||(d.score!=null?d.score:null)]}),w:top.b.done.ok===false?[]:[top.m.id]},'r'+cur.id+'-'+me)}
      e.innerHTML='<b>'+(win?'🏆 '+esc(win.id===me?'You win!':win.name+' wins!'):all?'Race over':o.contest?'Your party'+(left!=null?' · '+Math.floor(left/60)+':'+('0'+left%60).slice(-2):''):'Race')+'</b>'+rows.map(function(r,i){var d=r.b.done,pct=o.contest?Math.round(Math.max(0,val(r.b))/Math.max(1,val(rows[0].b))*100):Math.round((r.b.p||0)*100);
        return '<div class="egrw"><i style="--c:'+r.m.col+'">'+esc((r.m.name||'?')[0])+'</i><span class="n">'+esc(r.m.id===me?'You':r.m.name)+'</span><span class="egbar"><s style="width:'+pct+'%"></s></span><span class="v">'+(d?(d.ok===false?'out':(all&&i===0?'🏆 ':'')+(d.label||'done')):esc(r.b.label||pct+'%'))+'</span></div>'}).join('')+
        (all&&o.contest?'<button type="button">Play again together</button><button type="button" class="x">Close</button>':all&&isHost()?'<button type="button">New race</button>':all?'<small>The first player in starts the next race.</small>':'');
      var bt=e.querySelector('button');if(bt)bt.onclick=function(){if(o.contest)pressStart();else host()};var bx=e.querySelector('button.x');if(bx)bx.onclick=function(){cur=null;hud()}}
    kind=o.contest?'contest':'race';startFns.push(function(){clearTimeout(autoT);if(isHost())host()});paint();
    RACE=R;setTimeout(function(){if(S&&racers().length>=2&&!cur){if(isHost()){if(!o.contest)autoT=setTimeout(host,2500)}else relay(ch,{k:'hello'})}},1200);
    if(o.contest)setInterval(function(){if(!cur||racers().length<1)return;var b=board[me]||{};if(!b.done){var v=null;try{v=o.get()}catch(e){}
      var up=o.limit&&Date.now()-cur.at>o.limit*60000,s=v?v.s:0,l=v?v.l:'';if(Date.now()-cur.at>1500&&((v&&v.over)||up))R.done({ok:true,score:s,label:l});else R.progress(v&&v.p||0,l,s)}if(o.limit)hud()},500);
    return R}
  /* score games: the table in shared/partygames.js says how to start each one and read its score */
  function contests(){if(startFns.length||!window.EGContests)return;var d=EGContests[game];if(!d)return;contestNote=d.note;race({contest:true,note:d.note,limit:d.limit,cfg:d.cfg?function(){return d.cfg()}:null,start:function(c,r){d.start(r,c)},get:function(){return d.get()}})}

  /* ---------- head to head: the table in shared/partyduels.js puts your friend in the computer's place ---------- */
  function duels(){if(startFns.length||!window.EGDuels)return;var d=EGDuels[game];if(!d)return;contestNote=d.note;
    var D=duel({fast:['f']}),Q=[],N={on:false},gid=0,seen=0,want=null,wantAt=0,gone=0,count=0,prefs={};kind='versus';
    function nameOf(id){var m=find(id);return m?m.name:'Your friend'}
    api.vs=N;N.act=function(x){if(N.on&&N.seat>=0)D.send({k:'a',g:gid,x:x})};N.fast=function(x){if(N.on&&N.seat>=0)D.send({k:'f',g:gid,x:x})};
    N.again=function(){if(!canStart()){toast('Waiting for '+(N.them||'your party')+'…');return}try{D.send({k:'want',c:d.cfg()})}catch(e){}want=null;pressStart()};
    /* someone leaves the match on purpose: their page starts afresh, and the friend is told */
    N.quit=function(){if(!N.on)return;D.send({k:'quit',g:gid});N.on=false;try{sessionStorage.setItem('eg.party.quit','1')}catch(e){}setTimeout(function(){location.reload()},400)};
    N.won=function(){if(!document.querySelector('script[src*="shared/eg.js"]'))result('won')};
    /* the first in line deals; with more than two in the game the pairs take turns */
    function go(){var h=here();if(!h.length||h[0].id!==me||h.length<2)return;var n=h.length,i=n>2?count*2:0;count++;
      var m={k:'go',g:(Date.now()%1e9)+1,seed:(Math.random()*4294967296)|0,p:[h[i%n].id,h[(i+1)%n].id],f:gid&&N.p&&N.f===0?1:0,c:want&&Date.now()-wantAt<20000&&!d.pref?want:d.cfg(prefs[h[(i+1)%n].id])};want=null;D.send(m);begin(m)}
    function begin(m){if(m.g===gid)return;gid=m.g;Q=[];gone=0;N.p=m.p;N.f=m.f;N.seat=m.p.indexOf(me);N.names=m.p.map(nameOf);
      if(N.seat<0){if(N.on){N.on=false;location.reload();return}toast(N.names.join(' v ')+'. You are in the next one.');return}
      N.opp=m.p[1-N.seat];N.them=N.names[1-N.seat];N.meName=N.names[N.seat];N.first=m.f===N.seat;N.on=true;N.starting=true;cardOff=true;rename();
      try{seeded(m.seed,function(){d.start(m.c,mulberry(m.seed^0x5bd1),N)})}catch(e){console.error(e)}N.starting=false;paint();toast('You are playing '+N.them+(N.first?'. You go first.':'.'))}
    D.on(function(m,from){if(!m)return;if(m.k==='go'){begin(m);return}if(m.k==='want'){want=m.c;wantAt=Date.now();return}
      if(m.k==='pref'){prefs[from]=m.p;return}
      if(m.k==='quit'){if(N.on&&m.g===gid&&from===N.opp){toast(N.them+' has left the match.');N.on=false;if(!(d.over&&d.over()))setTimeout(function(){try{sessionStorage.setItem('eg.party.quit','1')}catch(e){}location.reload()},2600);else N.on=true}return}
      if(m.k==='hey'){if(N.on&&from===N.opp&&here()[0]&&(here()[0].id===me||here()[0].id===from)){toast(N.them+' is back. Starting a new game.');if(here()[0].id===me)setTimeout(go,800)}
        else if(here()[0]&&here()[0].id===me&&N.on)D.send({k:'busy',p:N.p});return}
      if(!N.on||m.g!==gid||from!==N.opp)return;if(m.k==='a')Q.push(m.x);else if(m.k==='f'&&d.fast)try{d.fast(m.x)}catch(e){console.error(e)}});
    startFns.push(function(){if(!d.pref){go();return}if(here()[0]&&here()[0].id===me)setTimeout(go,500);else D.send({k:'pref',p:d.pref()})});
    setInterval(function(){if(!N.on||!Q.length)return;try{if(d.ready(Q[0]))d.act(Q.shift())}catch(e){console.error(e);Q.shift()}},40);
    if(d.tick)setInterval(function(){if(N.on)try{d.tick()}catch(e){console.error(e)}},50);
    setInterval(function(){if(!N.on||!S||!connected())return;var ok=here().some(function(m){return m.id===N.opp});gone=ok?0:gone+1;if(gone===5){toast(N.them+' has left the game.');setTimeout(function(){if(gone>=5)location.reload()},2500)}},1000);
    /* a device that reloaded says so, and the pair start again */
    (function hey(n){try{if(sessionStorage.getItem('eg.party.quit')){sessionStorage.removeItem('eg.party.quit');return}}catch(e){}if(connected()&&here().length>1){D.send({k:'hey'});return}if(n<40)setTimeout(function(){hey(n+1)},300)})(0);
    /* wherever the game's own words say "the computer", say your friend's name */
    var ren=false;function rename(){if(ren||!document.body)return;ren=true;var RX=/\b(?:the|your) (?:(?:easy|normal|hard) )?computer\b|\bcomputer\b|\bCPU\b/gi;if(d.rx)RX=new RegExp(RX.source+'|'+d.rx,'gi');
      function fix(n){if(n.nodeType===3){if(RX.test(n.nodeValue)){RX.lastIndex=0;var p=n.parentNode;if(p&&p.closest&&p.closest('.egp,.egp-card,.egp-ban,script,style'))return;n.nodeValue=n.nodeValue.replace(RX,function(m){return (m.charAt(0)==='·'?'· v ':'')+N.them})}RX.lastIndex=0}else if(n.nodeType===1&&!/^(SCRIPT|STYLE)$/.test(n.tagName))for(var c=n.firstChild;c;c=c.nextSibling)fix(c)}
      fix(document.body);new MutationObserver(function(L){if(!N.on)return;L.forEach(function(r){if(r.type==='characterData')fix(r.target);else for(var i=0;i<r.addedNodes.length;i++)fix(r.addedNodes[i])})}).observe(document.body,{childList:true,subtree:true,characterData:true})}
    paint()}

  /* ---------- Start with party: one button in every game ----------
     Anyone in the game presses it; every device counts down 3-2-1 together, then the game starts.
     Party-wired games restart their online match or race (EGParty.onStart / duel().onStart).
     Every other game presses its own start button on each device at the same moment, with the
     same random seed, so puzzles, decks and boards come out the same where the game allows. */
  var START={};
  /* careers and sandboxes that one person plays: the card says so and offers something to play together */
  var SOLO={wonderkid:'career',prospect:'career',boardroom:'career',boardhoops:'career',wayfarer:'journey',grainfall:'sandbox',daily:'set of daily puzzles'};
  var NOCARD={hub:1,shop:1,shed:1,cheat:1,wildtrumps:1};
  var cardOff=false,lastStart=0,cdS=null;
  function here(){return S?duelPlayers():[]}
  function connected(){return !!S&&(api.isLeader()?!!(peer&&peer.open):!!(host&&host.open))}
  function canStart(){return !(SOLO[game]&&!startFns.length)&&connected()&&here().length>=2&&!NOCARD[game]}
  api.on('party:start',function(m,from){beginStart(m,from)});
  function pressStart(){if(!canStart())return;var m={id:(Date.now()%1e9)+1,seed:(Math.random()*4294967296)|0,by:name};relay('party:start',m);beginStart(m,me)}
  function beginStart(m,from){if(!m||m.id===lastStart)return;lastStart=m.id;cardOff=true;openUI=false;paint();
    var t0=Date.now(),who=from===me?'':(String(m.by||'Someone').slice(0,16)+' pressed start. ');clearInterval(cdS);
    (function tick(){var left=3-Math.floor((Date.now()-t0)/1000);if(left>0){banner(who+gname(game)+' starts in '+left+'…');return}
      clearInterval(cdS);banner(null);runStart(m)})();cdS=setInterval(function(){var left=3-Math.floor((Date.now()-t0)/1000);if(left>0)banner(who+gname(game)+' starts in '+left+'…');else{clearInterval(cdS);banner(null);runStart(m)}},200)}
  function findStep(sel){if(sel.indexOf('text:')!==0)return document.querySelector(sel);var t=sel.slice(5).toLowerCase(),best=null;
    var all=document.querySelectorAll('button,a,[role=button]');for(var i=0;i<all.length;i++){var e=all[i];if(e.closest('.egp,.egp-card,.egp-chip'))continue;
      if((e.textContent||'').trim().replace(/\s+/g,' ').toLowerCase().indexOf(t)===0){if(e.getClientRects().length)return e;best=best||e}}return best}
  function runStart(m){var seed=m.seed|0;
    if(startFns.length){startFns.forEach(function(fn){try{seeded(seed,function(){fn({seed:seed,by:m.by})})}catch(e){console.error(e)}});
      if(kind==='contest'||kind==='versus')return;toast(kind==='race'?'Race on!':kind==='arena'?'Go! You are all in the same game.':'Go! Good luck.');return}
    var steps=START[game]||[];var i=0;(function next(){if(i>=steps.length){toast(steps.length?'Go! Everyone started together.':'Go! Everyone\'s playing now.');return}
      var e=findStep(steps[i]);if(e){try{seeded(seed+i,function(){e.click()})}catch(x){console.error(x)}}i++;setTimeout(next,350)})()}
  function paintCard(){var c=document.getElementById('egpCard');
    if(!api.active||NOCARD[game]||cardOff||openUI||document.getElementById('egpBan')){c&&c.remove();return}
    c=el('egpCard','div','egp-card');c.setAttribute('role','region');c.setAttribute('aria-label','Play with your party');
    var h=here(),ids=h.map(function(m){return m.id}),ms=S?api.members():[],ok=canStart();
    var away=ms.filter(function(m){return ids.indexOf(m.id)<0});
    var note=!connected()?(status||'Connecting to the party…'):h.length<2?(away.length?'Waiting for '+away.map(function(m){return m.name}).join(', ')+' to get here…':'Nobody else is in the party yet.'):
      kind==='duel'?(h.length>2?'The first two in play; everyone else watches.':'Starts a fresh match between you.'):kind==='race'?'Everyone gets the same puzzle. First to finish wins.':kind==='versus'?'You play each other. '+contestNote+(h.length>2?' With more than two, pairs take turns.':''):kind==='contest'?'Everyone gets the same start. '+contestNote:kind==='arena'?(arenaNote||'Everyone plays in the same game, under their party name.'):
      'Everyone starts at the same moment'+(START[game]&&START[game].length?' with the same setup where the game allows.':'.');
    if(SOLO[game]&&!startFns.length){var ld=S&&find(S.leader),can=api.isLeader()||S&&S.mode==='vote';c.innerHTML='<div class="t"><b>'+esc(gname(game))+' is a solo '+SOLO[game]+'</b><button type="button" class="x" aria-label="Hide">✕</button></div><small>You each play your own here. '+(can?'Want to play each other?':esc(ld?ld.name:'The leader')+' can pick a game to play together.')+'</small>'+(can?'<button type="button" class="go">Pick a game to play together</button>':'');
      c.querySelector('.x').onclick=function(){cardOff=true;paint()};if(can)c.querySelector('.go').onclick=function(){openUI=true;paint()};return}
    c.innerHTML='<div class="t"><b>Play '+esc(gname(game))+' with your party</b><button type="button" class="x" aria-label="Hide">✕</button></div>'+
      '<div class="who">'+ms.map(function(m){var on=ids.indexOf(m.id)>=0;return '<span class="'+(on?'':'off')+'"><i style="--c:'+m.col+'">'+face(m)+'</i>'+esc(m.id===me?'You':m.name)+(on?' ✓':'')+'</span>'}).join('')+'</div>'+
      '<button type="button" class="go"'+(ok?'':' disabled')+'>▶ Start with party</button><small>'+esc(note)+'</small>';
    c.querySelector('.x').onclick=function(){cardOff=true;paint()};c.querySelector('.go').onclick=pressStart}

  /* ---------- UI: a small party chip, a sheet, a countdown banner and toasts ---------- */
  var openUI=false;
  var css=document.createElement('style');css.textContent='\
.egp-chip{all:unset;position:fixed;left:calc(env(safe-area-inset-left,0px) + 10px);bottom:calc(env(safe-area-inset-bottom,0px) + 10px);z-index:2147483000;cursor:pointer;display:flex;align-items:center;gap:6px;padding:7px 11px;border-radius:999px;background:rgba(20,12,28,.88);color:#fff;font:800 13px/1 system-ui,-apple-system,sans-serif;border:1px solid rgba(255,255,255,.22);box-shadow:0 4px 18px rgba(0,0,0,.35);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}\
html[data-game=erasiege] .egp-chip,html[data-game=inklegion] .egp-chip,html[data-game=bannerwar] .egp-chip{bottom:calc(env(safe-area-inset-bottom,0px) + 178px)}.egp-chip:focus-visible{outline:3px solid #ff5fa2;outline-offset:2px}.egp-chip i{width:8px;height:8px;border-radius:50%;background:#7cf0c5}.egp-chip.off i{background:#ffb07a}\
.egp-ov{position:fixed;inset:0;z-index:2147483001;background:rgba(0,0,0,.5);display:flex;align-items:flex-end;justify-content:center}\
.egp{width:min(460px,100%);max-height:82vh;overflow:auto;background:#17111f;color:#f3eef8;border-radius:18px 18px 0 0;padding:18px 18px calc(18px + env(safe-area-inset-bottom,0px));font:15px/1.4 system-ui,-apple-system,sans-serif;box-sizing:border-box}\
@media (min-width:700px){.egp-ov{align-items:center}.egp{border-radius:18px}}\
.egp h2{margin:0 0 10px;font-size:19px;display:flex;justify-content:space-between;align-items:center}.egp h3{margin:14px 0 6px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#b9a9cc}\
.egp ul{list-style:none;margin:0;padding:0}.egp li{display:flex;align-items:center;gap:9px;padding:6px 0}.egp li i img{display:block;width:100%;height:100%;object-fit:contain;image-rendering:pixelated}.egp li i{overflow:hidden;width:38px;height:38px;border-radius:50%;background:var(--c);color:#1a0b14;font:900 16px/38px system-ui;text-align:center;font-style:normal;flex:none}\
.egp li small{color:#b9a9cc}.egp li.away{opacity:.5}.egp .b{all:unset;box-sizing:border-box;display:block;width:100%;text-align:center;cursor:pointer;margin-top:10px;padding:12px;border-radius:12px;background:#ff5fa2;color:#1a0b14;font-weight:900}\
.egp .b.alt{background:rgba(255,255,255,.1);color:#fff}.egp .b:focus-visible,.egp .x:focus-visible{outline:3px solid #fff;outline-offset:2px}.egp .x{all:unset;cursor:pointer;padding:4px 8px;border-radius:8px}.egp .note{color:#b9a9cc;font-size:13px;margin:8px 0 0}\
.egp-ban{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 12px);transform:translateX(-50%);z-index:2147483002;background:#ff5fa2;color:#1a0b14;font:800 14px/1.3 system-ui,-apple-system,sans-serif;padding:10px 14px;border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.4);display:flex;gap:10px;align-items:center;max-width:92vw}\
.egp-ban button{all:unset;cursor:pointer;background:#1a0b14;color:#fff;padding:5px 10px;border-radius:9px;font-size:13px}\
.egp-race{position:fixed;right:calc(env(safe-area-inset-right,0px) + 8px);bottom:calc(env(safe-area-inset-bottom,0px) + 52px);z-index:2147482999;width:min(230px,60vw);background:rgba(20,12,28,.9);color:#fff;border-radius:12px;padding:8px 10px;font:700 12px/1.25 system-ui,-apple-system,sans-serif;border:1px solid rgba(255,255,255,.18);box-shadow:0 6px 20px rgba(0,0,0,.35)}\
.egp-race b{display:block;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#ff9ecf;margin-bottom:4px}.egp-race .egrw{display:flex;align-items:center;gap:6px;margin:3px 0}\
.egp-race i{width:16px;height:16px;border-radius:50%;background:var(--c);color:#1a0b14;font:900 10px/16px system-ui;text-align:center;font-style:normal;flex:none}.egp-race .n{width:54px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\
.egp-race .egbar{flex:1;height:6px;border-radius:3px;background:rgba(255,255,255,.15);overflow:hidden}.egp-race .egbar s{display:block;height:100%;background:#7cf0c5;text-decoration:none}.egp-race .v{min-width:38px;text-align:right;font-variant-numeric:tabular-nums}\
.egp-race button{all:unset;cursor:pointer;display:block;text-align:center;margin-top:6px;padding:6px;border-radius:8px;background:#ff5fa2;color:#1a0b14;font-weight:900}.egp-race.con{pointer-events:none}.egp-race.con button{pointer-events:auto}.egp-race.con .v{min-width:58px}.egp-race.fin{background:#17111f;right:auto;left:50%;transform:translateX(-50%);bottom:auto;top:calc(env(safe-area-inset-top,0px) + 14%);width:min(340px,88vw);padding:16px;font-size:15px;z-index:2147483000}.egp-race.fin b{font-size:22px;letter-spacing:0;text-transform:none;text-align:center;margin-bottom:8px;color:#fff}.egp-race.fin .n{width:90px}.egp-race .x{background:rgba(255,255,255,.14)!important;color:#fff!important}@media (max-width:520px){.egp-race.con:not(.fin){left:calc(env(safe-area-inset-left,0px) + 76px);right:8px;bottom:calc(env(safe-area-inset-bottom,0px) + 10px);width:auto;display:flex;align-items:center;gap:10px;padding:5px 9px;overflow:hidden;border-radius:999px;background:rgba(20,12,28,.8)}.egp-race.con:not(.fin) b{margin:0;white-space:nowrap;font-size:10px}.egp-race.con:not(.fin) .egbar{display:none}.egp-race.con:not(.fin) .egrw{margin:0;min-width:0;gap:4px}.egp-race.con:not(.fin) .v{min-width:0;white-space:nowrap}.egp-race.con:not(.fin) .n{width:auto;max-width:56px}}.egp-race small{display:block;margin-top:4px;color:#b9a9cc;font-weight:600}\
.egp-card{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 54px);z-index:2147482998;width:min(360px,calc(100vw - 20px));box-sizing:border-box;background:rgba(23,17,31,.96);color:#f3eef8;border-radius:16px;padding:12px 14px;font:14px/1.35 system-ui,-apple-system,sans-serif;border:1px solid rgba(255,255,255,.2);box-shadow:0 10px 32px rgba(0,0,0,.45)}\
.egp-card .t{display:flex;justify-content:space-between;align-items:center;gap:8px}.egp-card .t b{font-size:15px}.egp-card .x{all:unset;cursor:pointer;padding:2px 8px;border-radius:8px;color:#b9a9cc}\
.egp-card .who{display:flex;flex-wrap:wrap;gap:6px 12px;margin:8px 0 2px;font-weight:700;font-size:13px}.egp-card .who span{display:flex;align-items:center;gap:5px}.egp-card .who span.off{opacity:.5}\
.egp-card .who i{width:20px;height:20px;border-radius:50%;background:var(--c);color:#1a0b14;font:900 11px/20px system-ui;text-align:center;font-style:normal}\
.egp-card .go{all:unset;box-sizing:border-box;display:block;width:100%;text-align:center;cursor:pointer;margin-top:9px;padding:12px;border-radius:12px;background:#ff5fa2;color:#1a0b14;font-weight:900;font-size:16px}\
.egp-card .go:disabled{background:rgba(255,255,255,.14);color:rgba(255,255,255,.55);cursor:default}.egp-card .go:focus-visible,.egp-card .x:focus-visible{outline:3px solid #fff;outline-offset:2px}\
.egp-card small{display:block;margin-top:6px;color:#b9a9cc;font-size:12px}\
.egp-pull{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 12px);transform:translateX(-50%);z-index:2147483003;width:min(380px,calc(100vw - 20px));box-sizing:border-box;background:linear-gradient(135deg,#ff5fa2,#ff9e6b);color:#1a0b14;border-radius:16px;padding:12px 14px;font:14px/1.3 system-ui,-apple-system,sans-serif;box-shadow:0 12px 34px rgba(0,0,0,.45);display:grid;gap:4px}\
.egp-pull b{font-size:16px;font-weight:900}.egp-pull span{font-weight:700}.egp-pull div{display:flex;gap:8px;margin-top:6px}.egp-pull button{all:unset;cursor:pointer;flex:1;text-align:center;padding:9px;border-radius:10px;background:#1a0b14;color:#fff;font-weight:800}.egp-pull button.alt{background:transparent;color:#1a0b14;box-shadow:inset 0 0 0 1.5px rgba(26,11,20,.5)}.egp-pull button:focus-visible{outline:3px solid #fff}\
.egp-poll{position:fixed;inset:0;z-index:2147483002;background:rgba(6,3,10,.62);display:flex;align-items:flex-end;justify-content:center;font:14px/1.35 system-ui,-apple-system,sans-serif}\
.egp-pollc{width:min(460px,100%);max-height:88vh;overflow:auto;box-sizing:border-box;background:#17111f;color:#f3eef8;border-radius:20px 20px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px));box-shadow:0 -10px 40px rgba(0,0,0,.5);animation:egp-up .28s ease}\
@keyframes egp-up{from{transform:translateY(40px);opacity:0}}@media (min-width:700px){.egp-poll{align-items:center}.egp-pollc{border-radius:20px}}\
.egp-toast{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 64px);transform:translateX(-50%);z-index:2147483002;background:rgba(20,12,28,.94);color:#fff;font:700 14px/1.3 system-ui,-apple-system,sans-serif;padding:9px 14px;border-radius:12px;max-width:90vw;text-align:center;pointer-events:none}';
  (document.head||document.documentElement).appendChild(css);
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function gname(g){if(g==='hub')return 'the home screen';var N=NAMES;if(N[g])return N[g];return g.charAt(0).toUpperCase()+g.slice(1)}
  function where(m){if(m.away)return 'away';if(m.re)return 'reconnecting…';if(!m.at||m.at==='hub')return 'on the home screen';return m.at===game?'here':'in '+gname(m.at)}
  function el(id,tag,cls){var e=document.getElementById(id);if(!e){e=document.createElement(tag);e.id=id;if(cls)e.className=cls;document.body.appendChild(e)}return e}
  function paint(){if(!document.body){addEventListener('DOMContentLoaded',paint);return}
    var chip=el('egpChip','button','egp-chip');
    if(!api.active){chip.remove();var o=document.getElementById('egpOv');o&&o.remove();return}
    var n=api.members().length;chip.className='egp-chip'+(S&&(api.isLeader()?peer&&peer.open:host&&host.open)?'':' off');
    chip.innerHTML='<i></i>👥 '+(S?n:'…');chip.setAttribute('aria-label','Party: '+(S?n+' here':'connecting'));chip.onclick=function(){openUI=true;paint()};
    var ov=document.getElementById('egpOv');paintCard();paintPoll();if(!openUI){ov&&ov.remove();return}
    people();if(!ov){ov=el('egpOv','div','egp-ov');ov.addEventListener('click',function(e){if(e.target===ov){openUI=false;paint()}})}
    var here=S?S.members:[],others=api.members().filter(function(m){return m.id!==me&&m.at!==game}).length;
    var feed=S&&window.EGStats?EGStats.card(api.members().map(function(m){return m.id})):'';
    ov.innerHTML='<div class="egp" role="dialog" aria-modal="true" aria-labelledby="egph"><h2 id="egph">Party '+esc(S?S.code:saved.code)+' <button class="x" data-a="x" aria-label="Close">✕</button></h2>'+
      (S?'<ul>'+here.map(function(m){return '<li class="'+(m.away?'away':'')+'"><i style="--c:'+m.col+'">'+face(m)+'</i><span>'+esc(m.name||'Player')+(m.id===S.leader?' 👑':'')+(m.id===me?' <small>you</small>':'')+'<br><small>'+esc(where(m))+'</small></span></li>'}).join('')+'</ul>':'<p class="note">Connecting to the party…</p>')+feed+
      (status?'<p class="note">'+esc(status)+'</p>':'')+
      (S&&!NOCARD[game]?'<button class="b" data-a="start"'+(canStart()?'':' disabled style="opacity:.45"')+'>▶ Start with party</button>'+(canStart()?'':'<p class="note">'+esc(connected()?'Start needs at least two of you in '+gname(game)+'.':'Connecting to the party…')+'</p>'):'')+
      (S&&game!=='hub'&&others?'<button class="b alt" data-a="here">'+(S.mode==='vote'?'Vote for '+esc(gname(game)):'Bring everyone to '+esc(gname(game)))+'</button>':'')+
      (S&&(S.mode==='vote'||api.isLeader())?'<h3>'+(S.mode==='vote'?'Vote for another game':'Take everyone to another game')+'</h3><div id="egpPick"></div>':'')+
      (S?'<button class="b alt" data-a="hub">Back to the home screen together</button>':'')+
      '<button class="b alt" data-a="leave">'+(api.isLeader()?'End the party':'Leave the party')+'</button>'+
      '<p class="note">Anyone can pick a game from the home screen and the whole party goes with them. Two-player games seat the first two people in the game; anyone else watches.</p></div>';
    window.EGStats&&EGStats.bind(ov);var pk=ov.querySelector('#egpPick');if(pk)ui(function(){EGPartyUI.picker(pk,{id:'gsheet',base:'../',n:api.members().length,label:S.mode==='vote'?'Pick a game to vote for':'Choose a game',
      onPick:function(g){openUI=false;if(S.mode==='vote')send({t:'vote',g:g});else requestGo(g);paint()},onBlocked:toast})});
    ov.querySelectorAll('[data-a]').forEach(function(b){b.onclick=function(){var a=b.dataset.a;
      if(a==='x'){openUI=false;paint()}
      else if(a==='start'){openUI=false;pressStart();paint()}
      else if(a==='here'){if(others){if(S.mode==='vote')send({t:'vote',g:game});else requestGo(game)}openUI=false;paint()}
      else if(a==='hub'){requestGo('hub');openUI=false;paint()}
      else if(a==='leave'){if(api.isLeader()){for(var k in conns)try{conns[k].send({t:'state',S:Object.assign({},S,{members:[]})})}catch(e){}}else send({t:'bye'});
        close();S=null;ls.set('eg.party',null);api.active=false;openUI=false;paint()}}})}
  function banner(t,canCancel){var b=document.getElementById('egpBan');if(!t){if(b){b.remove();paintCard()}return}if(!document.body)return;b=el('egpBan','div','egp-ban');b.setAttribute('role','status');
    b.innerHTML='<span>'+esc(t)+'</span>'+(canCancel?'<button>Cancel</button>':'');var x=b.querySelector('button');if(x)x.onclick=function(){send({t:'cancel'})}}
  var toastT;function toast(t){if(!document.body)return;var o=el('egpToast','div','egp-toast');o.setAttribute('role','status');o.textContent=t;o.hidden=false;clearTimeout(toastT);toastT=setTimeout(function(){o.remove()},3600)}
  addEventListener('pagehide',function(){try{peer&&peer.destroy()}catch(e){}});
  /* phones drop the connection in the background: reconnect the moment the page is back on screen */
  function wake(){if(document.hidden||!api.active||!saved)return;
    if(saved.role==='leader'){if(!peer||peer.destroyed)hostParty();else if(peer.disconnected)try{peer.reconnect()}catch(e){}}
    else if(!host||!host.open){clearTimeout(retryT);joinParty()}}
  document.addEventListener('visibilitychange',wake);addEventListener('online',wake);addEventListener('pageshow',function(e){if(e.persisted)wake()});
})();
