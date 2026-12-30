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
  var L4='ABCDEFGHJKLMNPQRSTUVWXYZ',A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var NAMES={"branch": "Branch Lines", "pier": "Pier Pressure", "homing": "Homing Pigeons", "pindrop": "Pin Drop", "fineline": "Fine Line", "inthatorder": "In That Order", "onemind": "One Mind", "lasttoast": "The Last Toast", "egbasketball": "EveryGame Basketball", "muddyboots": "Muddy Boots", "doughrings": "Dough Rings", "zoopile": "Zoo Pile", "buttonbox": "Button Box", "contagion": "Contagion", "luckydozen": "Lucky Dozen", "littlebang": "Little Bang", "hedgehop": "Hedge Hop", "ninelives": "Nine Lives", "cuptoss": "Cup Toss", "bonkerskarts": "Bonkers Karts", "braindrop": "Brain Drop", "tinygp": "Tiny Grand Prix", "starsigns": "Elira's Star Signs", "rodsbingo": "Rod's Bingo", "shortfuse": "Short Fuse", "iq": "The IQ Test", "floppyballers": "Floppy Ballers", "puttparty": "Putt Party", "turbokick": "Turbo Kick", "wobblewrestle": "Wobble Wrestle", "cannoncove": "Cannon Cove", "trueaim": "True Aim", "longdrive": "Long Drive", "ricochet": "Ricochet", "slidestones": "Slide Stones", "seastrike": "Sea Strike", "flipside": "Flipside", "pebblepits": "Pebble Pits", "highfive": "High Five", "doodleduo": "Doodle Duo", "insync": "In Sync", "2048": "2048", "backgammon": "Backgammon", "bannerwar": "Banner War", "basketball": "Head Basketball", "blobfeast": "Blob Feast", "boardroom": "Boardroom FC", "boardhoops": "Boardroom Hoops", "cambio": "Cambio", "casino": "Rio's Casino", "cheat": "Cheat", "checkers": "Checkers", "chess": "Chess", "connect4": "4 in a Row", "crossbar": "Crossbar", "daily": "EveryGame Daily", "darts": "Double Top", "digdrop": "Dig Drop", "dots": "Dots & Boxes", "erasiege": "Era Siege", "findmatch": "Find Match", "fiver": "Fiver", "geogrid": "GeoGrid", "gotcha": "Gotcha!", "grainfall": "Grainfall", "higherlower": "Higher or Lower FC", "hockey": "Head Hockey", "hotspot": "Hotspot", "inklegion": "Ink Legion", "jetdash": "Jet Dash", "maths": "Maths Quiz", "memory": "Memory", "minesweeper": "Minesweeper", "mugshots": "Mugshots", "neonhockey": "Neon Hockey", "ninenations": "Nine Nations", "noggin": "Noggin League", "numbermatch": "Number Match", "perfectseason": "Perfect Season", "pool": "Pool", "poppatrol": "Pop Patrol", "prospect": "Prospect", "quackers": "Quackers", "quiz": "Quiz Night", "railrush": "Rail Rush", "rarebit": "Rarebit", "rummy": "Gin Rummy", "sandsteel": "Sand & Steel", "shed": "Shed", "skywaddle": "Sky Waddle", "slicerush": "Slice Rush", "soccer": "Flick Football", "solitaire": "Solitaire", "spinshot": "Spin Shot", "spinxi": "Spin XI", "startingxi": "Starting XI", "stowaway": "Stowaway", "sudoku": "Sudoku", "tennis": "Head Tennis", "threepeat": "Three-Peat", "twisty": "Twisty", "boxing": "Head Boxing", "volleyball": "Head Volleyball", "wayfarer": "Wayfarer", "wildtrumps": "Wild Trumps", "wonderkid": "Wonderkid"};
  var COLS=['#ff9ecf','#7cf0c5','#ffd23f','#9fb4ff','#ffb07a','#c9a7ff','#8fe388','#ff7a7a','#6fe3ff','#f3ead8'];
  var me=ls.get('eg.pid'),name=ls.get('eg.name')||'Player',saved=ls.get('eg.party');
  var S=null,link=null,status='',lastLaunch=ls.get('eg.party.seq')||0,listeners={},rosterFns=[],startFns=[],kind='',arenaNote='',contestNote='';
  var api={active:false,game:game,me:me,isLeader:function(){return !!(S&&S.leader===me)},members:function(){return S?S.members.filter(function(m){return !m.away}):[]},
    on:function(ch,fn){(listeners[ch]=listeners[ch]||[]).push(fn)},send:function(ch,d){relay(ch,d)},result:result,go:requestGo,duel:duel,race:race,arena:arena,Peer:PPeer,vs:null,here:here,connected:connected,toast:toast,gname:gname,sure:sure,onSure:onSure,seeded:seeded,open:function(){openUI=true;paint()},onStart:function(fn){startFns.push(fn)},start:function(){pressStart()},onDay:onDay};
  Object.defineProperty(api,'hintsOn',{get:function(){return !!(S&&S.hints)}});window.EGParty=api;
  if(!me||!saved||!saved.code)return;
  /* on my own (owner's request): m.out is 'me'. Still in the party, chip and all, but this page plays as if there were none: api.active is false, nobody is seated with me, and the game isn't shared.
     inP is whether there is a party at all; changing over loads the page again, so every game starts clean on the right side */
  var inP=true;function solo(){var m=find(me);return !!m&&m.out==='me'}
  api.solo=solo;api.active=!((saved&&saved.S&&saved.S.members||[]).some(function(m){return m.id===me&&m.out==='me'}));
  function others(){return S?S.members.filter(function(m){return m.id!==me&&!m.away&&!m.re&&!m.out&&m.at&&m.at!=='hub'&&m.at!=='shop'})[0]||null:null}
  function alone(v){if(!S||solo()===v)return;var w=others(),n=0;send({t:'out',v:v});var t=setInterval(function(){if(solo()!==v&&++n<30)return;clearInterval(t);if(solo()!==v)return;
    if(!v&&w&&w.at!==game){var L=S.launch;if(L&&L.g===w.at)go(L);else location.href='../'+w.at+'/index.html'}else location.reload()},100)}

  (function(){if(!/^(darts|geogrid|memory|findmatch|soccer|mugshots|startingxi|crossbar|noggin|spinshot|erasiege|inklegion|bannerwar|sandsteel)$/.test(game))return;var u=document.createElement('script');u.src=(document.currentScript&&document.currentScript.src||'../shared/party.js').replace(/party\.js(\?.*)?$/,'partyduels.js');u.onload=function(){duels()};(document.head||document.documentElement).appendChild(u)})();
  (function(){if(!/^(2048|luckydozen|buttonbox|doughrings|littlebang|contagion|digdrop|gotcha|higherlower|hotspot|jetdash|quackers|slicerush|ninenations|numbermatch|perfectseason|spinxi|railrush|rarebit|skywaddle|wonderkid|muddyboots|egbasketball|prospect|wayfarer|daily|solitaire|twisty|shortfuse|casino|iq|starsigns)$/.test(game))return;var u=document.createElement('script');u.src=(document.currentScript&&document.currentScript.src||'../shared/party.js').replace(/party\.js(\?.*)?$/,'partygames.js');u.onload=function(){contests()};(document.head||document.documentElement).appendChild(u)})();
  var UIQ=[];function ui(fn){if(window.EGPartyUI)fn();else UIQ.push(fn)}
  /* party stats: every finished game is kept (shared/partystats.js) */
  (function(){function go(){EGStats.start(api);paint()}if(window.EGStats){setTimeout(go,0);return}var u=document.createElement('script');u.src=(document.currentScript&&document.currentScript.src||'../shared/party.js').replace(/party\.js(\?.*)?$/,'partystats.js');u.onload=go;(document.head||document.documentElement).appendChild(u)})();
  (function(){if(window.EGPartyUI)return;var u=document.createElement('script');u.src=(document.currentScript&&document.currentScript.src||'../shared/party.js').replace(/party\.js(\?.*)?$/,'partyui.js');
    u.onload=function(){var q=UIQ;UIQ=[];q.forEach(function(f){try{f()}catch(e){console.error(e)}});paint()};(document.head||document.documentElement).appendChild(u)})();
  /* friends (shared/friends.js): asking somebody in the party, and inviting friends who are on */
  (function(){function go(){if(!window.EGFriends)return;EGFriends.wire({send:function(d){relay('friend',d)},say:toast,news:news,paint:function(){paint()}});api.on('friend',function(d,from){if(from!==me)EGFriends.heard(d,from)});paint()}if(window.EGFriends){setTimeout(go,0);return}var u=document.createElement('script');u.src=(document.currentScript&&document.currentScript.src||'../shared/party.js').replace(/party\.js(\?.*)?$/,'friends.js');u.onload=go;(document.head||document.documentElement).appendChild(u)})();
  /* the connection (shared/partylink.js), once the rest of this file has run */
  (function(){function go(){setTimeout(function(){connect();paint()},0)}if(window.EGLink){go();return}var u=document.createElement('script');u.src=(document.currentScript&&document.currentScript.src||'../shared/party.js').replace(/party\.js(\?.*)?$/,'partylink.js');u.onload=go;(document.head||document.documentElement).appendChild(u)})();

  /* ---------- leader ---------- */
  /* everybody's character (shared/people.js): which one you are comes from the shop, the drawing code is fetched once a party is on */
  /* what I look like, as one code (EGS.look in store.js does the same for pages that load it) */
  function myAv(){try{if(window.EGS&&EGS.look)return EGS.look();var w=JSON.parse(localStorage.getItem('rio-casino-v1')),t=w.tone||{},a=w.avatar||'rookie',p=['hat','specs','extra','neck','ears','eyes','nose','hair','beard','pet','aura'].map(function(k){var id=w[k];return !id||id==='none'?'':id+(t[id]!=null?t[id].toString(36):'')});p.splice(4,0,a==='me'?w.face||'':'');return a==='me'||p.some(Boolean)?[a].concat(p).join('.').replace(/\.+$/,''):a}catch(e){return 'rookie'}}
  var base=(document.currentScript&&document.currentScript.src||'../shared/party.js').replace(/party\.js(\?.*)?$/,'');
  function people(){if(window.EGPEOPLE||people.on)return;people.on=1;var add=function(f,then){var u=document.createElement('script');u.src=base+f;u.onload=then;document.head.appendChild(u)},go=function(){add('people.js',function(){paint()})};window.HK?go():add('heads.js',go)}
  function face(m){return m.av&&window.EGPEOPLE&&EGPEOPLE.has(m.av)?'<img src="'+EGPEOPLE.url(m.av)+'" alt="">':esc((m.name||'?')[0])}
  var SAY={joining:'Joining the party…',nobody:'Looking for the rest of the party…',offline:'No connection. Trying again…'};
  function connect(){S=saved.S||null;if(S){var mm=find(me);if(mm){mm.away=false;delete mm.re;mm.at=game;mm.av=myAv()||mm.av}}
    link=EGLink({code:saved.code,me:me,S:S,hi:function(){return {name:name,av:myAv(),at:game}},lead:hear,grace:function(){return 15000},
      state:function(){S=link.S;keep();status='';changed()},relay:deliver,change:function(){paint()},
      status:function(w){status=w==='ok'?'':SAY[w]||'';paint()},
      ended:function(why){status=why==='ended'?'The party has ended.':why==='full'?'That party is full.':why==='locked'?'The leader has locked that party.':'You were removed from the party.';toast(status);S=null;ls.set('eg.party',null);inP=api.active=false;link=null;changed()}})}
  function keep(){ls.set('eg.party',{code:S.code,role:S.leader===me?'leader':'member',S:S})}
  function find(id){if(!S)return null;for(var i=0;i<S.members.length;i++)if(S.members[i].id===id)return S.members[i];return null}
  /* a message for the leader */
  function hear(d){if(!S||!d||typeof d!=='object')return;var id=String(d.id||'').slice(0,20);if(!id)return;var m;
    if(d.t==='hi'){m=find(id);var was=JSON.stringify(m||0);if(!m){var no=S.ban&&S.ban.some(function(b){return b.id===id})?'removed':S.lock?'locked':'';if(no){link.to(id,{t:'no',w:no});return}if(S.members.length>=10){link.to(id,{t:'full'});return}m={id:id,col:COLS.filter(function(c){return !S.members.some(function(x){return x.col===c})})[0]||COLS[S.members.length%COLS.length]};S.members.push(m)}
      m.name=String(d.name||'Player').slice(0,16);if(d.av)m.av=String(d.av).slice(0,150);m.away=false;delete m.re;delete m.aw;if(d.at)m.at=String(d.at).slice(0,24);/* nothing new: only that phone needs an answer */if(JSON.stringify(m)===was)link.to(id,{t:'state',S:S});else push()}
    else if(d.t==='where'){m=find(id);if(m){m.at=String(d.g||'').slice(0,24);push()}}
    else if(d.t==='go'){m=find(id);if(!m)return;var g=String(d.g||'').slice(0,24);if(S.mode==='leader'&&id!==S.leader&&!(find(S.leader)||{}).out){S.sug={n:m.name,g:g,at:Date.now(),id:id};push()}else launch(g,m)}
    else if(d.t==='out'){ui(function(){if(EGPartyUI.lead.self(S,id,!!d.v))push()})}
    else if(d.t==='cancel'){if(S.launch&&S.launch.at>Date.now()){S.launch=null;push()}}
    else if(d.t==='res'){m=find(id);if(m){S.feed=(S.feed||[]).concat([{n:m.name,c:m.col,g:String(d.g||'').slice(0,24),r:d.r==='won'?'won':'lost',at:Date.now(),id:id}]).slice(-8);push()}}
    else if(d.t==='vote'){m=find(id);if(S.mode==='vote'&&m&&!m.out)ui(function(){if(d.g&&!EGPartyUI.has(d.g))return;EGPartyUI.lead.vote(S,id,d.g||null);push();pollTick()})}
    else if(d.t==='bye'){S.members=S.members.filter(function(x){return x.id!==id});delete S.votes[id];push()}}
  function push(){link&&link.push()}
  function launch(g,by){if(!g)return;var room=null;
    if(g==='shed'||g==='cheat')room=Array.from({length:4},function(){return L4[Math.random()*L4.length|0]}).join('');
    else if(g==='wildtrumps')room=Array.from({length:5},function(){return A[Math.random()*A.length|0]}).join('');
    S.launch={g:g,room:room,seq:Date.now(),at:Date.now()+3000,by:by?by.name:'',h:hostOf()};S.votes={};S.poll=null;S.sug=null;push()}
  /* somebody sitting out (m.out, see partyui.js) stays in the party but isn't taken along, seated or asked to vote */
  function plays(m){return !m.out}
  function iOut(){var m=find(me);return !!m&&!!m.out}
  function hostOf(){var L=live().filter(plays),l=L.filter(function(m){return m.id===S.leader})[0]||L[0];return l?l.id:S.leader}
  function playing(){return api.members().filter(plays)}
  /* where the party is: the leader, or whoever is playing if the leader sits out */
  function guide(g){var l=find(S.leader);if(l&&!l.out)return l;return S.members.filter(function(m){return plays(m)&&m.id!==me&&!m.away&&m.at===g})[0]||null}

  function live(){return S?S.members.filter(function(m){return !m.away&&!m.re}):[]}
  /* a vote closes when everyone connected has voted or after 30 seconds; the winner starts for everyone */
  function pollTick(){if(!api.isLeader()||!S||!S.poll||!window.EGPartyUI)return;var r=EGPartyUI.lead.check(S,S.members.filter(function(m){return !m.away&&!m.out&&(!m.re||Date.now()-m.re<8000)}).map(function(m){return m.id}),me);if(!r)return;
    if(r.winner)launch(r.winner,{name:'The vote'});else{push();toast('Nobody voted, so the vote closed.')}}
  function endPoll(){if(!S||!S.poll)return;S.poll.ends=0;pollTick()}
  setInterval(function(){if(!S)return;var now=Date.now();
    if(api.isLeader()){var ch=false;S.members.forEach(function(m){if(m.re&&now-m.re>45000){delete m.re;m.away=true;m.aw=now;ch=true}});if(ch)push();pollTick()}
    var rk=duelKey();if(rk!==lastRoster){lastRoster=rk;rosterFns.forEach(function(fn){try{fn()}catch(e){console.error(e)}});paint()}
    var sp=document.querySelector('#egpPoll .egk-ph2 span');if(sp&&S.poll)sp.textContent=Math.max(0,Math.ceil((S.poll.ends-now)/1000))+'s'},1000);

  function send(m){link&&link.send(m)}

  /* ---------- shared ---------- */
  function relay(ch,d){link&&link.relay(ch,d)}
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
  function result(r){if(!solo())send({t:'res',g:game,r:r})}
  function requestGo(g){if(!S)return;send({t:'go',g:g||game})}
  var lastOut=null,lastSug=0,lastFeed=0,lastRoster='',duelHey=false;
  function changed(){if(!firstAt&&S)firstAt=Date.now();
    var L=S&&S.launch;
    if(L&&L.seq>lastLaunch&&Date.now()-L.at<60000){lastLaunch=L.seq;ls.set('eg.party.seq',L.seq);pullOff();
      if(solo()){if(L.g!==game&&L.g!=='hub')invited(L)}else if(iOut()){if(L.g!==game)toast('The others are off to '+gname(L.g)+'. You\'re sitting out.')}else if(L.g!==game||L.room)countdown(L)}
    else maybePull();
    if(S&&S.feed){for(var i=0;i<S.feed.length;i++){var f=S.feed[i];if(f.at>lastFeed){if(lastFeed&&f.id!==me)toast(f.n+(f.r==='won'?' won at ':' lost at ')+gname(f.g)+(f.r==='won'?' 🎉':''));lastFeed=f.at}}if(!lastFeed)lastFeed=1}
    var ot=S?iOut():null;if(ot!==null){if(lastOut!==null&&ot!==lastOut){var mm=find(me);if(mm.out==='lead'||!ot)toast(ot?'The leader has you sitting out for now.':'You\'re back in.')}lastOut=ot}
    if(S&&S.sug&&S.leader===me&&S.sug.at>lastSug){lastSug=S.sug.at;toast(S.sug.n+' wants to play '+gname(S.sug.g)+'. Open the party button to start it.')}
    var r=duelKey();if(r!==lastRoster){lastRoster=r;rosterFns.forEach(function(fn){try{fn()}catch(e){console.error(e)}})}
    paint()}
  /* playing alone while the others start something: say so, with a way in, and go away by itself */
  function invited(L){var b=el('egpPull','div','egp-pull'),t=setTimeout(function(){b.remove()},9000);b.innerHTML='<b>The party is playing '+esc(gname(L.g))+'</b><div><button type="button" data-p="go">Join them</button><button type="button" data-p="no" class="alt">Carry on</button></div>';
    b.querySelector('[data-p=go]').onclick=function(){clearTimeout(t);b.remove();alone(false)};b.querySelector('[data-p=no]').onclick=function(){clearTimeout(t);b.remove()}}
  /* someone who arrives late (or wanders off) while the party is in a game is taken there, unless they say not now */
  var pull=null,pullT=null;
  function pullOff(){pull=null;clearInterval(pullT);var b=document.getElementById('egpPull');b&&b.remove()}
  function maybePull(){if(!S||api.isLeader()||iOut()||pull||S.poll)return;var L=S.launch;if(!L||L.g==='hub'||L.g===game)return;
    var ld=guide(L.g);if(!ld||ld.away||ld.at!==L.g)return;var dec=0;try{dec=+sessionStorage.getItem('eg.party.decl')||0}catch(e){}if(dec===L.seq)return;
    pull={L:L,at:Date.now()+5000};clearInterval(pullT);
    var tick=function(){var L1=S&&S.launch&&guide(L.g);if(!pull||iOut()||!S||!S.launch||S.launch.seq!==L.seq||!L1||L1.at!==L.g||S.poll){pullOff();return}
      var left=Math.ceil((pull.at-Date.now())/1000);if(left<=0){pullOff();go(L);return}
      var b=el('egpPull','div','egp-pull');b.innerHTML='<b>The party is playing '+esc(gname(L.g))+'</b><span>Taking you there in '+left+'…</span><div><button type="button" data-p="go">Go now</button><button type="button" data-p="no" class="alt">Not now</button></div>';
      b.querySelector('[data-p=go]').onclick=function(){pullOff();go(L)};b.querySelector('[data-p=no]').onclick=function(){try{sessionStorage.setItem('eg.party.decl',L.seq)}catch(e){}pullOff()}};
    tick();pullT=setInterval(tick,300)}
  /* the vote pops up wherever you are */
  var skipPoll=0;
  function paintPoll(){var box=document.getElementById('egpPoll');
    if(!S||!S.poll||S.mode!=='vote'||S.poll.id===skipPoll||iOut()||!window.EGPartyUI||!document.body){box&&box.remove();return}
    if(!box){box=el('egpPoll','div','egp-poll');box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','Vote for the next game')}
    var inner=box.firstChild;if(!inner){inner=document.createElement('div');inner.className='egp-pollc';box.appendChild(inner)}
    EGPartyUI.poll(inner,{id:'gpoll',S:S,me:me,base:'../',present:playing(),leader:S.leader,canEnd:api.isLeader(),onVote:function(g){send({t:'vote',g:g})},onEnd:endPoll,
      onClose:function(){skipPoll=S.poll.id;paintPoll()},onBlocked:toast})}
  var cdT=null;
  function countdown(L){clearInterval(cdT);var by=L.by?L.by+' picked ':'Going to ';
    cdT=setInterval(function(){var left=Math.ceil((L.at-Date.now())/1000);
      if(!S||!S.launch||S.launch.seq!==L.seq){clearInterval(cdT);banner(null);return}
      if(left<=0){clearInterval(cdT);go(L);return}
      banner(by+gname(L.g)+'. Taking everyone there in '+left+'…',api.isLeader())},200)}
  function go(L){var nm=encodeURIComponent(name||'Player');
    var url=L.g==='hub'?'../index.html':'../'+L.g+'/index.html';
    if(L.room)url+='#party-'+((L.h?L.h===me:api.isLeader())?'host':'join')+'-'+L.room+'-'+nm;
    location.href=url}

  /* ---------- two-player games ---------- */
  /* Who is in this game, in the order they joined the party: that order (not who leads right now) decides seats, so
     seats never swap when someone else takes over the party. Someone who has only left the app (phone locked, another app open)
     keeps their place for ten minutes and the game waits for them; leaving for another game or leaving the party frees it at once. */
  var HOLD=600000;
  function seated(m){return !m.away||Date.now()-(m.aw||0)<HOLD}
  function duelPlayers(){return S&&!solo()?S.members.filter(function(m){return m.at===game&&!m.out&&seated(m)}):[]}
  function offApp(id){var m=find(id);return !!m&&(!!m.away||!!m.re)}
  function duelKey(){if(!S)return '';return duelPlayers().map(function(m){return m.id}).join(',')}
  var WAITS={seastrike:1,flipside:1,pebblepits:1,highfive:1,doodleduo:1,insync:1,pindrop:1,fineline:1,inthatorder:1,onemind:1,puttparty:1,longdrive:1,trueaim:1,cannoncove:1,slidestones:1,turbokick:1,ricochet:1,wobblewrestle:1,floppyballers:1,hedgehop:1,ninelives:1,cuptoss:1,braindrop:1,tinygp:1,zoopile:1},started=false,duelGate=false;
  function tellRoster(){rosterFns.forEach(function(fn){try{fn()}catch(e){console.error(e)}})}
  function duel(o){var ch='duel:'+game,must=!!(o&&o.sure),fast=o&&o.fast;kind=kind||'duel';setTimeout(paint,0);
    /* most of these begin a match as soon as ready() is true, so it isn't until the leader has pressed Start. Somebody whose page loaded afresh
       in the middle asks whether a match is on. ('versus' games and src/duo start only by being told to.) */
    var gate=!WAITS[game]&&!NOCARD[game];if(gate&&!duelGate){duelGate=true;var gc='dgo:'+game,few=0,asks=0;
      api.on(gc,function(m,from){if(!m||from===me)return;if(m.q){if(started)relay(gc,{a:1})}else if(m.a&&!started){started=true;tellRoster()}});
      setInterval(function(){var n=duelPlayers().length;if(n<2){if(++few>4)started=false;return}few=0;if(!started&&connected()&&asks<8){asks++;relay(gc,{q:1})}},1200)}
    var d={onStart:function(fn){startFns.push(fn)},
      ready:function(){return !!S&&duelPlayers().length>=2&&(!gate||started||kind==='versus')},
      seat:function(){var p=duelPlayers();for(var i=0;i<p.length&&i<2;i++)if(p[i].id===me)return i;return -1},
      names:function(){return duelPlayers().slice(0,2).map(function(m){return m.name})},
      send:function(x){must||fast&&x&&fast.indexOf(x.k)<0?sure(ch,x):relay(ch,x)},
      on:function(fn){if(must||fast)onSure(ch,fn);if(!must)api.on(ch,fn)},
      onRoster:function(fn){rosterFns.push(fn)}};
    /* a seated player's page that loaded afresh (it was reloaded, or the phone threw it away while in another app) can't
       carry on the old match: tell the other player so both start a new one, with the same seats */
    if(!duelHey){duelHey=true;var dh='dhey:'+game,rs=0;
      api.on(dh,function(m,from){if(kind==='versus'||!rs||Date.now()-rs<10000)return;var p=duelPlayers().slice(0,2).map(function(x){return x.id});if(p.indexOf(from)<0||p.indexOf(me)<0)return;
        var w=find(from);toast((w?w.name:'Your friend')+'\u2019s game restarted on their phone, so this match starts again.');setTimeout(function(){startFns.forEach(function(fn){try{fn({seed:(Math.random()*4294967296)|0})}catch(e){console.error(e)}})},600)});
      (function hey(n){if(kind==='versus')return;if(connected()&&d.ready()){if(d.seat()>=0)relay(dh,{});return}if(n<60)setTimeout(function(){hey(n+1)},300)})(0);
      setInterval(function(){rs=d.ready()?rs||Date.now():0},1000)}
    return d}

  /* ---------- one shared world: everyone in the game plays together, not just the first two ----------
     here() lists the players in this game, first in line first; that player's device runs the world and the
     others send their controls (see blobfeast/index.html, NET). start() is the 3-2-1 for everyone. */
  function arena(note){var ch='arena:'+game;kind='arena';arenaNote=note||'';paint();
    return {me:me,here:function(){return here().filter(function(m){return !m.away})},send:function(x){relay(ch,x)},on:function(fn){api.on(ch,fn)},onRoster:function(fn){rosterFns.push(fn)},onStart:function(fn){startFns.push(fn)},
      start:pressStart,can:canStart,boss:bossId,result:result,name:function(){var m=find(me);return m?m.name:name},joined:function(){cardOff=true;paint()}}}

  /* ---------- races: everyone in the game plays the same puzzle at once ----------
     race({cfg:()=>settings, start:settings=>{...}}) returns {active(), progress(fraction,label), done({ok,t,label})}.
     start() runs with Math.random seeded, so every device builds the same puzzle. */
  function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  /* Games with a daily puzzle: a party always gets a fresh one, as many as they like, unless the leader presses "Today's daily" (owner's rule). The date travels with the start, as the leader's phone has it, because friends abroad may be on another day.
     A game's start gets it as c.day ('2026-12-28'). Nobody's own daily, streak or stats are touched */
  var DAILY={fiver:1,quiz:1,sudoku:1,maths:1,rarebit:1,hotspot:1,ninenations:1,twisty:1,daily:1,perfectseason:1,spinxi:1,geogrid:1,crossbar:1,threepeat:1};
  function okDay(d){return typeof d==='string'&&/^20\d\d-\d\d-\d\d$/.test(d)?d:null}
  function dayStr(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
  function canDaily(){return !!DAILY[game]&&!!S&&S.leader===me}
  function withDay(c,day){return day?Object.assign({},c||{},{day:day}):c}
  /* run fn as if it were noon on that day, so a game's own "today" gives the right number */
  function onDay(day,fn){var D=Date,p=day.split('-').map(Number),t=new D(p[0],p[1]-1,p[2],12).getTime(),F=function(){var a=[].slice.call(arguments);return a.length?new (Function.prototype.bind.apply(D,[null].concat(a)))():new D(t)};F.now=function(){return t};F.UTC=D.UTC;F.parse=D.parse;F.prototype=D.prototype;window.Date=F;try{return fn()}finally{window.Date=D}}
  function seeded(seed,fn){var orig=Math.random;Math.random=mulberry(seed|0);try{return fn()}finally{Math.random=orig}}
  var RACE=null;
  function race(o){var ch='race:'+game,told=false,cur=null,board={},R;
    function racers(){return duelPlayers().filter(function(m){return !m.away})}
    function isHost(){var p=racers();return p.length&&p[0].id===me}
    function over(){var rs=racers();return !!cur&&rs.length>0&&rs.every(function(p){return board[p.id]&&board[p.id].done})}
    function begin(m){told=false;cur={id:m.id,seed:m.seed,cfg:m.cfg,at:Date.now()};board={};
      try{seeded(m.seed,function(){o.start(m.cfg,mulberry(m.seed^0x5bd1))})}catch(e){console.error(e)}
      R.progress(0,'');hud();toast(m.cfg&&m.cfg.day?'Go! Today\'s daily, the same for all of you.':o.contest?'Go! '+(o.note||'Highest score wins.'):'Race on! Everyone has the same puzzle.')}
    function host(day){if(!isHost()||racers().length<2)return;day=okDay(day);var m={k:'go',id:Date.now()%1e9,seed:(Math.random()*4294967296)|0,cfg:withDay(o.cfg?o.cfg():null,day)};relay(ch,m);begin(m)}
    onSure(ch,heard);api.on(ch,heard);
    function heard(m,from){if(!m)return;
      if(m.k==='go'){if(cur&&cur.id===m.id||iOut())return;begin(m)}
      else if(m.k==='hello'){if(isHost()&&cur&&!(o.contest&&over()))relay(ch,{k:'go',id:cur.id,seed:cur.seed,cfg:cur.cfg})}
      else if(cur&&m.id===cur.id&&(m.k==='pr'||m.k==='done')){var b=board[from]||(board[from]={});if(m.k==='pr'){b.p=+m.p||0;b.label=String(m.label||'').slice(0,20);b.s=+m.s||0}else{b.done=m.res||{};b.p=1;b.at=Date.now();
        var f=find(from);if(f)toast(f.name+(b.done.ok===false?' is out':' finished'+(b.done.label?(b.done.score!=null||o.contest?' with ':' in ')+b.done.label:''))+(b.done.ok===false?'':' 🏁'))}hud()}}
    rosterFns.push(function(){if(racers().length>=2&&!cur&&!isHost())relay(ch,{k:'hello'});hud()});
    R={active:function(){return !!cur&&racers().length>=2},
      progress:function(p,label,sc){if(!cur)return;var b=board[me]||(board[me]={});if(b.done)return;b.p=Math.max(0,Math.min(1,p));label=label||'';sc=sc||0;var same=b.label===label&&b.s===sc&&b.p0===b.p&&Date.now()-(b.t||0)<3000;b.label=label;b.s=sc;b.p0=b.p;if(same)return;b.t=Date.now();relay(ch,{k:'pr',id:cur.id,p:b.p,label:b.label,s:sc});hud()},
      done:function(res){if(!cur)return;var b=board[me]||(board[me]={});if(b.done)return;b.done=res||{ok:true};b.p=1;b.at=Date.now();sure(ch,{k:'done',id:cur.id,res:b.done});hud()},
      again:function(){pressStart()}};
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
        (all&&o.contest?'<button type="button">Play again together</button><button type="button" class="x">Close</button>':all?'<button type="button">New race</button>':'');
      var bt=e.querySelector('button');if(bt)bt.onclick=function(){pressStart()};var bx=e.querySelector('button.x');if(bx)bx.onclick=function(){cur=null;hud()}}
    kind=o.contest?'contest':'race';startFns.push(function(st){if(isHost())host(st&&st.day)});paint();
    RACE=R;setTimeout(function(){if(S&&racers().length>=2&&!cur&&!isHost())relay(ch,{k:'hello'})},1200);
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
    function go(same,day){day=okDay(day);var h=here();if(!h.length||h[0].id!==me||h.length<2)return;var n=h.length,i=n>2?count*2:0;count++;
      var m={k:'go',g:(Date.now()%1e9)+1,seed:(Math.random()*4294967296)|0,p:[h[i%n].id,h[(i+1)%n].id],f:same&&gid?N.f:gid&&N.p&&N.f===0?1:0,c:withDay(want&&Date.now()-wantAt<20000&&!d.pref?want:d.cfg(prefs[h[(i+1)%n].id]),day)};want=null;D.send(m);begin(m)}
    function begin(m){if(m.g===gid)return;gid=m.g;Q=[];gone=0;N.p=m.p;N.f=m.f;N.seat=m.p.indexOf(me);N.names=m.p.map(nameOf);
      if(N.seat<0){if(N.on){N.on=false;location.reload();return}toast(N.names.join(' v ')+'. You are in the next one.');return}
      N.opp=m.p[1-N.seat];N.them=N.names[1-N.seat];N.meName=N.names[N.seat];N.first=m.f===N.seat;N.on=true;N.oppOff=false;N.starting=true;cardOff=true;rename();
      try{seeded(m.seed,function(){d.start(m.c,mulberry(m.seed^0x5bd1),N)})}catch(e){console.error(e)}N.starting=false;paint();toast('You are playing '+N.them+(N.first?'. You go first.':'.'))}
    D.on(function(m,from){if(!m)return;if(m.k==='go'){begin(m);return}if(m.k==='want'){want=m.c;wantAt=Date.now();return}
      if(m.k==='pref'){prefs[from]=m.p;return}
      if(m.k==='quit'){if(N.on&&m.g===gid&&from===N.opp){toast(N.them+' has left the match.');N.on=false;if(!(d.over&&d.over()))setTimeout(function(){try{sessionStorage.setItem('eg.party.quit','1')}catch(e){}location.reload()},2600);else N.on=true}return}
      if(m.k==='hey'){if(N.on&&from===N.opp&&here()[0]&&(here()[0].id===me||here()[0].id===from)){toast(N.them+'’s game restarted on their phone. Starting a new game, same sides.');if(here()[0].id===me)setTimeout(function(){go(true)},800)}
        else if(here()[0]&&here()[0].id===me&&N.on)D.send({k:'busy',p:N.p});return}
      if(!N.on||m.g!==gid||from!==N.opp)return;if(m.k==='a')Q.push(m.x);else if(m.k==='f'&&d.fast)try{d.fast(m.x)}catch(e){console.error(e)}});
    startFns.push(function(st){if(!d.pref){go(false,st&&st.day);return}if(here()[0]&&here()[0].id===me)setTimeout(go,500);else D.send({k:'pref',p:d.pref()})});
    setInterval(function(){if(!N.on||!Q.length)return;try{if(d.ready(Q[0]))d.act(Q.shift())}catch(e){console.error(e);Q.shift()}},40);
    if(d.tick)setInterval(function(){if(N.on)try{d.tick()}catch(e){console.error(e)}},50);
    setInterval(function(){if(!N.on||!S)return;var ok=here().some(function(m){return m.id===N.opp}),off=ok&&offApp(N.opp);
      if(off!==N.oppOff){N.oppOff=off;toast(off?N.them+' has left the app. The game will wait for them.':N.them+' is back.')}
      if(!connected())return;gone=ok?0:gone+1;if(gone===5){toast(N.them+' has left the game.');setTimeout(function(){if(gone>=5)location.reload()},2500)}},1000);
    /* a device that reloaded says so, and the pair start again */
    (function hey(n){try{if(sessionStorage.getItem('eg.party.quit')){sessionStorage.removeItem('eg.party.quit');return}}catch(e){}if(connected()&&here().length>1){D.send({k:'hey'});return}if(n<40)setTimeout(function(){hey(n+1)},300)})(0);
    /* wherever the game's own words say "the computer", say your friend's name */
    var ren=false;function rename(){if(ren||!document.body)return;ren=true;var RX=/\b(?:the|your) (?:(?:easy|normal|hard) )?computer\b|\bcomputer\b|\bCPU\b/gi;if(d.rx)RX=new RegExp(RX.source+'|'+d.rx,'gi');
      function fix(n){if(n.nodeType===3){if(RX.test(n.nodeValue)){RX.lastIndex=0;var p=n.parentNode;if(p&&p.closest&&p.closest('.egp,.egp-card,.egp-ban,script,style'))return;n.nodeValue=n.nodeValue.replace(RX,function(m){return (m.charAt(0)==='·'?'· v ':'')+N.them})}RX.lastIndex=0}else if(n.nodeType===1&&!/^(SCRIPT|STYLE)$/.test(n.tagName))for(var c=n.firstChild;c;c=c.nextSibling)fix(c)}
      fix(document.body);new MutationObserver(function(L){if(!N.on)return;L.forEach(function(r){if(r.type==='characterData')fix(r.target);else for(var i=0;i<r.addedNodes.length;i++)fix(r.addedNodes[i])})}).observe(document.body,{childList:true,subtree:true,characterData:true})}
    paint()}

  /* ---------- Start with party: one button in every game ----------
     The leader presses it (anybody else's press asks them); every device counts down 3-2-1 together, then the game starts.
     Party-wired games restart their online match or race (EGParty.onStart / duel().onStart).
     Every other game presses its own start button on each device at the same moment, with the
     same random seed, so puzzles, decks and boards come out the same where the game allows. */
  var START={};
  /* careers and sandboxes that one person plays: the card says so and offers something to play together */
  var SOLO={};
  var NOCARD={hub:1,shop:1,shed:1,cheat:1,wildtrumps:1};
  var cardOff=false,lastStart=0,cdS=null;
  function here(){return S?duelPlayers():[]}
  function connected(){return !!link&&link.connected()}
  /* games start when the leader presses Start, and never by themselves (owner's requests). That is whoever the party belongs to, if they are in this game;
     else whoever leads; else the first in line, so nobody is stuck when their phone is asleep */
  function bossId(){var h=here().filter(function(m){return !m.away}).map(function(m){return m.id});return !S?null:h.indexOf(S.own)>=0?S.own:h.indexOf(S.leader)>=0?S.leader:h[0]||null}
  function canStart(){return !iOut()&&!(SOLO[game]&&!startFns.length)&&connected()&&here().filter(function(m){return !m.away}).length>=2&&!NOCARD[game]}
  api.on('party:start',function(m,from){if(S&&from!==bossId()&&from!==S.own&&from!==S.leader)return;beginStart(m,from)});
  /* somebody else pressed it: the leader is asked, with a button that goes away by itself */
  var askT=null,askAt=0;api.on('party:ask',function(m,from){var w=find(from);if(!w||bossId()!==me||!canStart()||cdS&&document.getElementById('egpBan')||iOut())return;var b=banner(w.name+' wants to start '+gname(game)+'.');if(!b)return;var k=document.createElement('button');k.type='button';k.textContent='Start';k.onclick=function(){clearTimeout(askT);banner(null);pressStart()};b.appendChild(k);clearTimeout(askT);askT=setTimeout(function(){if(b.contains(k))banner(null)},9000)});
  api.start=pressStart;function pressStart(day){if(!canStart())return;if(bossId()!==me){var w=find(bossId());if(Date.now()-askAt>2500){askAt=Date.now();relay('party:ask',{});toast('Asked '+(w?w.name:'the leader')+' to start.')}return}var m={id:(Date.now()%1e9)+1,seed:(Math.random()*4294967296)|0,by:name};if(day===true&&canDaily())m.day=dayStr();relay('party:start',m);beginStart(m,me)}
  function beginStart(m,from){if(!m||m.id===lastStart||iOut())return;lastStart=m.id;cardOff=true;openUI=false;paint();
    var t0=Date.now(),what=okDay(m.day)?'Today\'s daily':gname(game),who=from===me?'':(String(m.by||'Someone').slice(0,16)+' pressed start. ');clearInterval(cdS);
    (function tick(){var left=3-Math.floor((Date.now()-t0)/1000);if(left>0){banner(who+what+' starts in '+left+'…');return}
      clearInterval(cdS);banner(null);runStart(m)})();cdS=setInterval(function(){var left=3-Math.floor((Date.now()-t0)/1000);if(left>0)banner(who+what+' starts in '+left+'…');else{clearInterval(cdS);banner(null);runStart(m)}},200)}
  function findStep(sel){if(sel.indexOf('text:')!==0)return document.querySelector(sel);var t=sel.slice(5).toLowerCase(),best=null;
    var all=document.querySelectorAll('button,a,[role=button]');for(var i=0;i<all.length;i++){var e=all[i];if(e.closest('.egp,.egp-card,.egp-chip'))continue;
      if((e.textContent||'').trim().replace(/\s+/g,' ').toLowerCase().indexOf(t)===0){if(e.getClientRects().length)return e;best=best||e}}return best}
  function runStart(m,late){var seed=m.seed|0;
    /* in a game for two the first in line deals. The countdowns never end at quite the same moment, and a deal that arrives before the other phone has cleared its table was thrown away, so the dealer waits a little */
    if(!late&&kind==='duel'&&here()[0]&&here()[0].id===me){setTimeout(function(){runStart(m,true)},500);return}
    if(startFns.length){var first=!started;started=true;startFns.forEach(function(fn){try{seeded(seed,function(){fn({seed:seed,by:m.by,day:okDay(m.day)})})}catch(e){console.error(e)}});if(first)tellRoster();
      if(kind==='contest'||kind==='versus')return;toast(kind==='race'?'Race on!':kind==='arena'?'Go! You are all in the same game.':'Go! Good luck.');return}
    var steps=START[game]||[];var i=0;(function next(){if(i>=steps.length){toast(steps.length?'Go! Everyone started together.':'Go! Everyone\'s playing now.');return}
      var e=findStep(steps[i]);if(e){try{seeded(seed+i,function(){e.click()})}catch(x){console.error(x)}}i++;setTimeout(next,350)})()}
  /* a small Start button beside the party chip, never a pop-up (the owner found the old card annoying): there only while everybody can start,
     gone once a game starts or you carry on playing by yourself. Starting is always in the party sheet too. */
  var pokes=0;addEventListener('pointerdown',function(e){if(cardOff||!document.getElementById('egpCard')||e.target.closest&&e.target.closest('.egp-card,.egp-chip,.egp-ov'))return;if(++pokes>=3){cardOff=true;paint()}},true);
  function paintCard(){var c=document.getElementById('egpCard'),chip=document.getElementById('egpChip'),h=here(),ms=S?api.members():[];
    if(!inP||NOCARD[game]||cardOff||openUI||!canStart()||document.getElementById('egpBan')){c&&c.remove();return}
    var mine_=bossId()===me,bn=mine_?'':(find(bossId())||{}).name||'the leader';
    var ids=h.map(function(m){return m.id}),away=ms.filter(function(m){return plays(m)&&ids.indexOf(m.id)<0}),note=!connected()?(status||'Connecting to the party…'):h.length<2?(away.length?'Waiting for '+away.map(function(m){return m.name}).join(', ')+' to get here…':'Nobody else is in the party yet.'):
      kind==='duel'?(h.length>2?'The first two in play; everyone else watches.':'Starts a fresh match between you.'):kind==='race'?'Everyone gets the same puzzle. First to finish wins.':kind==='versus'?'You play each other. '+contestNote+(h.length>2?' With more than two, pairs take turns.':''):kind==='contest'?'Everyone gets the same start. '+contestNote:kind==='arena'?(arenaNote||'Everyone plays in the same game, under their party name.'):
      'Everyone starts at the same moment'+(START[game]&&START[game].length?' with the same setup where the game allows.':'.');
    c=el('egpCard','div','egp-card');var dl=canDaily();if(c.dataset.n!==note+dl+bn){c.dataset.n=note+dl+bn;if(!mine_){c.innerHTML='<span class="wt" role="status">'+esc(bn)+' starts the game</span>'}else{c.innerHTML='<button type="button" class="go">▶ Start together</button>'+(dl?'<button type="button" class="go dy">Today\'s daily</button>':'')+'<small>'+esc(note)+'</small>';c.querySelector('.go').onclick=function(){pressStart()};if(dl)c.querySelector('.dy').onclick=function(){pressStart(true)};c.querySelector('.go').title=note}}
    if(chip){var r=chip.getBoundingClientRect();c.style.left=Math.round(r.right+6)+'px';c.style.bottom=Math.round(innerHeight-r.bottom)+'px'}}

  /* ---------- UI: a small party chip, a sheet, a countdown banner and toasts ---------- */
  var openUI=false;
  var css=document.createElement('style');css.textContent='\
.egp-chip{all:unset;position:fixed;left:calc(env(safe-area-inset-left,0px) + 10px);bottom:calc(env(safe-area-inset-bottom,0px) + 10px);z-index:2147483000;cursor:pointer;display:flex;align-items:center;gap:6px;padding:7px 11px;border-radius:999px;background:rgba(20,12,28,.88);color:#fff;font:800 13px/1 system-ui,-apple-system,sans-serif;border:1px solid rgba(255,255,255,.22);box-shadow:0 4px 18px rgba(0,0,0,.35);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}\
html[data-game=erasiege] .egp-chip,html[data-game=inklegion] .egp-chip,html[data-game=bannerwar] .egp-chip{bottom:calc(env(safe-area-inset-bottom,0px) + 178px)}.egp-chip:focus-visible{outline:3px solid #ff5fa2;outline-offset:2px}.egp-chip i{width:8px;height:8px;border-radius:50%;background:#7cf0c5}.egp-chip.off i{background:#ffb07a}\
.egp-ov{position:fixed;inset:0;z-index:2147483001;background:rgba(5,6,12,.62);opacity:0;transition:opacity .26s;touch-action:none}.egp-ov.in{opacity:1}\
.egp{position:absolute;left:0;top:0;bottom:0;width:min(88vw,370px);overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;background:#17151f;color:#f1eee8;padding:calc(14px + env(safe-area-inset-top,0px)) 16px calc(18px + env(safe-area-inset-bottom,0px)) calc(16px + env(safe-area-inset-left,0px));font:15px/1.4 Figtree,system-ui,-apple-system,sans-serif;box-sizing:border-box;display:flex;flex-direction:column;box-shadow:24px 0 60px rgba(0,0,0,.45);transform:translateX(-102%);transition:transform .28s cubic-bezier(.2,.8,.25,1);outline:0;text-align:left}.egp>*{flex:none}.egp-ov.in .egp{transform:none}.egp-ov.drag,.egp-ov.drag .egp{transition:none}@media (min-width:700px){.egp{width:410px;padding-inline:22px}}@media (prefers-reduced-motion:reduce){.egp-ov,.egp{transition:none}}\
.egp .you{position:relative;display:flex;align-items:center;gap:13px;padding:12px;border-radius:20px;background:radial-gradient(130% 150% at 10% 0,#5b46a8,#2a2146 62%,#1f1a30)}.egp .you>i{flex:none;width:58px;height:58px;border-radius:18px;background:rgba(255,255,255,.12);overflow:hidden;display:grid;place-items:center;font:900 24px system-ui;font-style:normal}.egp .you img{display:block;width:100%;height:100%;object-fit:contain;image-rendering:pixelated}.egp .you b{display:block;font-size:20px;font-weight:900;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.egp .you small{font-size:14px;color:#d9d2ea}.egp .you .x{position:absolute;right:4px;top:4px;width:42px;height:42px;padding:0;box-sizing:border-box;display:grid;place-items:center;color:#cfc4ea;font-size:17px}\
.egp .sw{display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-top:10px;padding:4px;border-radius:14px;background:#0d0b13}.egp .sw button{all:unset;box-sizing:border-box;cursor:pointer;min-height:42px;padding:4px 8px;display:grid;place-items:center;text-align:center;border-radius:11px;font-weight:800;font-size:14.5px;color:#c9c4bd}.egp .sw button[aria-pressed=true]{background:#7cf0c5;color:#06251a}.egp .sw button:focus-visible{outline:3px solid #fff}.unr{display:inline-block;min-width:21px;box-sizing:border-box;padding:0 6px;border-radius:99px;background:#ff5fa2;color:#1a0b14;font-size:13px;line-height:21px;margin-left:5px}.egp .two{display:flex;gap:8px}.egp .two .b{flex:1;font-size:14.5px;min-width:0}.egp .b[aria-expanded=true]{background:#f1eee8;color:#17151f}.egp .code{font:800 15px ui-monospace,Menlo,monospace;letter-spacing:.1em;color:#ff9ecf}.egp-chip u{position:absolute;right:-5px;top:-7px;min-width:20px;height:20px;box-sizing:border-box;padding:0 5px;border-radius:99px;background:#ff5fa2;color:#1a0b14;font:900 12px/20px system-ui;text-align:center;text-decoration:none}.egp-chip u:empty{display:none}\
.egp h2,.egp h3{margin:20px 2px 8px;padding:0;font:800 13px/1.2 Figtree,system-ui,sans-serif;letter-spacing:0;text-transform:none;color:#b3adba;text-align:left}\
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
.egp-card{position:fixed;z-index:2147482998;font:800 13px/1 system-ui,-apple-system,sans-serif}\
.egp-card .go{all:unset;box-sizing:border-box;cursor:pointer;display:block;padding:9px 13px;border-radius:999px;background:#ff5fa2;color:#1a0b14;font:900 13px/1 system-ui,-apple-system,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.3);white-space:nowrap}.egp-card .go:focus-visible{outline:3px solid #fff;outline-offset:2px}\
.egp-card .wt{display:block;padding:9px 13px;border-radius:999px;background:rgba(20,12,28,.88);color:#fff;font:800 13px/1 system-ui,-apple-system,sans-serif;border:1px solid rgba(255,255,255,.22);white-space:nowrap;pointer-events:none}.egp-card .go.dy{margin-left:6px;background:#241a33;color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.28)}.egp-card small{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}\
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
  /* friends and messages in the panel: the element is kept, so nothing flickers when the party's part is redrawn */
  var pals=null,more='';function news(){var chip=document.getElementById('egpChip'),u=chip&&chip.querySelector('u'),n=window.EGFriends?EGFriends.count().ask+EGFriends.partyNew():0;if(u&&u.textContent!==(n?String(n):''))u.textContent=n||'';if(pals&&pals.isConnected&&window.EGFriends)EGFriends.side(pals)}
  function shutUI(){openUI=false;more='';paint()}
  addEventListener('keydown',function(e){if(e.key==='Escape'&&openUI&&!document.querySelector('#egf,#egs')){e.stopPropagation();shutUI()}},true);
  function paint(){if(!document.body){addEventListener('DOMContentLoaded',paint);return}
    var chip=el('egpChip','button','egp-chip');
    if(!inP){chip.remove();var o=document.getElementById('egpOv');o&&o.remove();return}
    var n=api.members().length;chip.className='egp-chip'+(connected()?'':' off');
    chip.innerHTML='<i></i><u></u>👥 '+(S?n:'…')+'<span>'+(S&&solo()?' · on your own':S&&iOut()?' · sitting out':S&&S.sug&&api.isLeader()?' · 1 idea':'')+'</span>';chip.setAttribute('aria-label','Party: '+(S?n+' here':'connecting'));chip.onclick=function(){openUI=true;paint()};
    var ov=document.getElementById('egpOv');paintCard();paintPoll();if(!openUI){news();if(ov){ov.id='';ov.classList.remove('in');ov.style.pointerEvents='none';setTimeout(function(){ov.remove()},280);window.EGPartyUI&&EGPartyUI.exit.reset()}return}
    people();var fresh=!ov;if(fresh)more='';var top=ov&&ov.firstChild?ov.firstChild.scrollTop:0;if(!ov){ov=el('egpOv','div','egp-ov');ov.addEventListener('click',function(e){if(e.target===ov)shutUI()})}
    var here=S?S.members:[],others_=playing().filter(function(m){return m.id!==me&&m.at!==game}).length,lead=api.isLeader(),bs=!!S&&S.leader===me&&(!S.own||S.own===me),ask=S&&S.mode==='leader'&&!lead;
    var feed=S&&window.EGStats?EGStats.card(api.members().map(function(m){return m.id})):'';
    if(!ov.firstChild){ov.innerHTML='<div class="egp" role="dialog" aria-modal="true" aria-label="Party and friends" tabindex="-1"></div>';ui(function(){EGPartyUI.swipe(ov,ov.firstChild,shutUI)})}
    var mine={name:name,av:myAv()},big=function(k,t){return '<button class="b alt" data-a="'+k+'" aria-expanded="'+(more===k)+'">'+t+'</button>'};
    ov.firstChild.innerHTML='<div class="you"><i>'+face(mine)+'</i><span style="min-width:0;padding-right:34px"><b>'+esc(name)+'</b><small>Playing '+esc(gname(game))+'</small></span><button class="x" data-a="x" aria-label="Close">✕</button></div><h2 id="egph">Your party <span class="code">'+esc(S?S.code:saved.code)+'</span></h2>'+
      (S?'<div id="egpCrew"></div>':'<p class="note">Connecting to the party…</p>')+
      (status?'<p class="note">'+esc(status)+'</p>':'')+
      (S&&n>1&&(find(me)||{}).out!=='lead'?'<div class="sw" role="group" aria-label="Play together or alone"><button type="button" data-a="tog" aria-pressed="'+!solo()+'">'+(solo()&&others()&&others().at!==game?'Join · '+esc(gname(others().at)):'Play together')+'</button><button type="button" data-a="solo" aria-pressed="'+solo()+'">On my own</button></div>'+(solo()?'<p class="note">Games you open are just yours. You\'re still in the party.</p>':''):'')+
      (S&&window.EGFriends&&EGFriends.partyChat()?'<button class="b alt" data-a="chat">💬 Party chat'+(EGFriends.partyNew()?' <span class="unr">'+EGFriends.partyNew()+'</span>':'')+'</button>':'')+
      (S&&!solo()&&!NOCARD[game]&&canStart()&&bossId()!==me?'<p class="note" style="font-size:15px;text-align:center;margin:12px 0 0"><b>'+esc((find(bossId())||{}).name||'The leader')+' starts the game</b></p><button class="b alt" data-a="start">Ask to start</button>':S&&!solo()&&!NOCARD[game]?'<button class="b" data-a="start"'+(canStart()?'':' disabled style="opacity:.45"')+'>▶ Start together</button>'+(canDaily()?'<button class="b alt" data-a="startday"'+(canStart()?'':' disabled style="opacity:.45"')+'>Today\'s daily</button>':'')+(canStart()?'':'<p class="note">'+esc(connected()?'Start needs at least two of you in '+gname(game)+'.':'Connecting to the party…')+'</p>'):'')+
      (S&&!solo()&&game!=='hub'&&others_?'<button class="b alt" data-a="here">'+(S.mode==='vote'?'Vote for '+esc(gname(game)):ask?'Suggest '+esc(gname(game))+' to the leader':'Bring everyone to '+esc(gname(game)))+'</button>':'')+
      (S?'<div class="two">'+(iOut()?'':big('pick','Another game'))+(bs||feed?big('set',bs?'Party settings':'Party stats'):'')+'</div>':'')+
      (S&&more==='pick'&&!iOut()?'<h3>'+(S.mode==='vote'?'Vote for another game':ask?'Suggest another game':'Take everyone to another game')+'</h3><div id="egpPick"></div>':'')+
      (S&&more==='set'?(bs?'<h3>How games get picked</h3><div id="egpModes"></div>':'')+feed:'')+
      '<div id="egpPals"></div><div style="flex:1 0 16px"></div>'+
      (S?'<button class="b alt" data-a="hub">'+(ask||iOut()?'Go to the home screen':'Back to the home screen together')+'</button>':'')+'<div id="egpExit"></div></div>';
    if(!pals){pals=document.createElement('div')}ov.querySelector('#egpPals').appendChild(pals);news();ov.firstChild.scrollTop=top;
    if(fresh){ov.firstChild.focus({preventScroll:true});requestAnimationFrame(function(){requestAnimationFrame(function(){ov.classList.add('in')})})}
    window.EGStats&&EGStats.bind(ov);var pk=ov.querySelector('#egpPick');if(pk)ui(function(){EGPartyUI.picker(pk,{id:'gsheet',base:'../',n:playing().length,label:S.mode==='vote'?'Pick a game to vote for':'Choose a game',
      onPick:function(g){openUI=false;if(S.mode==='vote')send({t:'vote',g:g});else{requestGo(g);if(S&&S.mode==='leader'&&!api.isLeader())toast('Sent to the leader.')}paint()},onBlocked:toast})});
    if(S)ui(function(){var c=ov.querySelector('#egpCrew'),mo=ov.querySelector('#egpModes');if(!S||!c)return;EGPartyUI.crew(c,{S:S,me:me,face:face,where:where,gname:gname,pick:requestGo,act:act,self:function(v){send({t:'out',v:v})}});
      if(mo){mo.innerHTML=EGPartyUI.modes(S);mo.querySelectorAll('[data-mode]').forEach(function(b){b.onclick=function(){S.mode=b.dataset.mode;S.votes={};S.poll=null;S.sug=null;push()}})}});
    ov.querySelectorAll('[data-a]').forEach(function(b){b.onclick=function(){var a=b.dataset.a;
      if(a==='x')shutUI();else if(a==='chat')EGFriends.party();
      else if(a==='solo'||a==='tog'){alone(a==='solo')}
      else if(a==='pick'||a==='set'){more=more===a?'':a;paint();var ex=ov.querySelector('[data-a='+a+']');ex&&ex.focus({preventScroll:true})}
      else if(a==='start'||a==='startday'){openUI=false;pressStart(a==='startday');paint()}
      else if(a==='here'){if(others_){if(S.mode==='vote')send({t:'vote',g:game});else{requestGo(game);if(ask)toast('Sent to the leader.')}}openUI=false;paint()}
      else if(a==='hub'){if(ask||iOut()){location.href='../index.html';return}requestGo('hub');openUI=false;paint()}}});
    var xb=ov.querySelector('#egpExit');if(xb){if(S)ui(function(){if(S)EGPartyUI.exit(xb,{S:S,me:me,leave:quit,hand:hand,end:quit})});else{xb.innerHTML='<button class="b alt">Leave the party</button>';xb.firstChild.onclick=quit}}}
  function gone(kept){if(link&&!kept)link.close();link=null;S=null;ls.set('eg.party',null);inP=api.active=false;openUI=false;paint()}
  /* out of the party; for the leader that ends it, so exit() in partyui.js asks first */
  function quit(){var l=link&&S&&api.isLeader();if(l)link.finish();else if(link&&S)send({t:'bye'});gone(l)}
  function hand(){var c=S&&EGPartyUI.lead.handOver(S,me);if(!c||!link)return quit();link.cast({t:'state',S:c});gone()}
  /* the leader's controls. Making somebody else leader has to be told to everyone before this page stops leading */
  function act(k,id){if(!api.isLeader())return;if(EGPartyUI.lead.act(S,k,id)){if(k==='crown'){link.cast({t:'state',S:S});keep();changed()}else push()}paint()}
  function banner(t,canCancel){var b=document.getElementById('egpBan');if(!t){if(b){b.remove();paintCard()}return}if(!document.body)return;b=el('egpBan','div','egp-ban');b.setAttribute('role','status');
    b.innerHTML='<span>'+esc(t)+'</span>'+(canCancel?'<button>Cancel</button>':'');var x=b.querySelector('button');if(x)x.onclick=function(){send({t:'cancel'})};return b}
  var toastT;function toast(t){if(!document.body)return;var o=el('egpToast','div','egp-toast');o.setAttribute('role','status');o.textContent=t;o.hidden=false;clearTimeout(toastT);toastT=setTimeout(function(){o.remove()},3600)}
})();
