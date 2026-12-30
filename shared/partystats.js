/* EveryGame Offline — party stats: who beats whom, at what, for good.
   Loaded by the hub and by shared/party.js. Every device keeps its own copy of every party game it was there for
   (localStorage eg.rivals), keyed by each device's own id, so it carries on from one party to the next.
   READ says, for each game, whether a party game has just finished and how it went. It looks at the game's own state,
   so games don't have to report anything. A reader returns null until the game is over, then one of:
     {o: 1 I won | 0 I lost | -1 draw, s: [mine, theirs]}     two players (the first player's device records it for both)
     {p: [[id, score], …], w: [winning ids], co: 1, host: true}  any number (only the device that runs the game returns this)
   Races and contests are recorded by party.js itself through EGStats.table(). Records are shared through the party
   (channel "stat"); a device that missed some gets them the next time you play together. */
(function(){
  if(window.EGStats)return;
  var KEY='eg.rivals',CAP=3000,P=null,mid=null;
  function get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
  function set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function db(){var d=get(KEY);return d&&Array.isArray(d.r)?d:{r:[],n:{},cut:{}}}
  function myId(){return mid||(mid=get('eg.pid'))}

  /* ---------- how each game ended ---------- */
  var vs=function(){return P&&P.vs&&P.vs.on&&P.vs.seat>=0?P.vs:null};
  var two=function(a,b,s){return {o:a>b?1:a<b?0:-1,s:s===false?null:[a,b]}};
  var side=function(w,mine,s){return {o:w==null||w===-1?-1:w===mine?1:0,s:s||null}};
  var pair=function(l,seat){return seat?[l[1],l[0]]:[l[0],l[1]]};
  var head=function(){if(!M||M.mode!=='net'||M.state!=='over')return null;var s=pair(M.score,NET.client?1:0);return two(s[0],s[1])};
  var war=function(g){return vs()&&g&&g.over&&!g.over.quit?side(g.over.winner,0):null};
  var tbl=function(sc){return function(){var s=window.TBL&&TBL.st;if(!s||!s.net||s.ph!=='end'||s.host!==myId())return null;var t=s.P.map(function(p,i){return p.bot?null:[p.id,sc?sc(s,i):null]}).filter(Boolean),w=s.P[s.win];return t.length<2?null:{p:t,w:w&&!w.bot?[w.id]:[],host:true}}};
  var duo=function(){if(!G||U.mode!=='net'||U.seat<0)return null;var o=GAME.over(G);if(!o)return null;var s=GAME.score?GAME.score(G):null;
    if(GAME.co||GAME.id==='insync'&&!G.gm)return {co:1,s:[s[0],s[0]]};if(s&&typeof s[0]!=='number')s=null;return side(o.w,U.seat,s&&pair(s,U.seat))};
  /* rooms know players by name only: match them to the party */
  var room=function(names,win){var ms=P.members(),out=[],w=[];for(var i=0;i<names.length;i++){if(!names[i])continue;var f=ms.filter(function(m){return m.name.slice(0,14)===String(names[i]).slice(0,14)});if(f.length!==1)return null;out.push([f[0].id,null]);if(win.indexOf(i)>=0)w.push(f[0].id)}
    return out.length>1?{p:out,w:w,host:true}:null};
  var READ={
    boardroom:function(){return window.EGClubEnd},boardhoops:function(){return window.EGClubEnd},
    chess:function(){return G&&G.online&&G.side&&G.over?side(G.winner||null,G.side):null},
    checkers:function(){if(!G||!G.online||G.watch||!G.over)return null;return side(/draw/i.test(G.result)?null:-G.turn,G.side)},
    connect4:function(){return cfg.mode==='online'&&over&&PT.seat()>=0?side(over.p?over.p-1:null,PT.seat()):null},
    dots:function(){if(!G||G.mode!=='online'||!G.over||PT.seat()<0)return null;var s=pair(G.sc,PT.seat());return two(s[0],s[1])},
    backgammon:function(){return result&&PT.on&&PT.seat()>=0?side(result.w,PT.seat()):null},
    threepeat:function(){return G&&G.online&&G.over&&PT.sym()?side(G.winner||null,PT.sym()):null},
    rummy:function(){return G&&G.online&&G.phase==='over'&&(G.sc[0]>=TARGET||G.sc[1]>=TARGET)?two(G.sc[0],G.sc[1]):null},
    pool:function(){return cfg.mode==='online'&&over&&PT.seat()>=0?side(over.w,PT.seat()):null},
    cambio:function(){if(!PTY.on||!G||!G.players||!G.players[0]||!G.players[0].host||G.phase!=='reveal'||G.round<OPT.rounds||!document.querySelector('#again'))return null;
      var t=G.players.map(function(p){return [p.remote||myId(),p.total]}),b=Math.min.apply(null,t.map(function(x){return x[1]}));return {p:t,w:t.filter(function(x){return x[1]===b}).map(function(x){return x[0]}),host:true}},
    basketball:head,tennis:head,hockey:head,volleyball:head,boxing:head,
    neonhockey:function(){return mode==='net'&&!running&&(score[0]>=WIN||score[1]>=WIN)?two(score[0],score[1]):null},
    poppatrol:function(){var e=typeof CO!=='undefined'&&CO.end;return e&&e.host&&e.p.length>1?{p:e.p,w:e.win?e.p.map(function(a){return a[0]}):[],co:1,k:e.g}:null},
    bonkerskarts:function(){return M.mode==='party'&&W&&W.won&&W.won.p.length>1&&NET.host()?{p:W.won.p,w:W.won.w,host:true}:null},
    blobfeast:function(){if(!W||!W.party||!W.won||!NET.host)return null;var l=Object.keys(W.P).map(function(k){return W.P[k]}).filter(function(p){return p.hum});return l.length>1?{p:l.map(function(p){return [p.id,Math.floor(p.peak)]}),w:[(W.P[W.won]||{}).id],host:true}:null},
    rodsbingo:function(){var s=window.RODB&&RODB.st;if(!s||!s.net||s.ph!=='end'||s.host!==myId()||s.P.length<2)return null;var t=s.P.map(function(p){return [p.id,RODB.total(p.id)]}),b=Math.max.apply(null,t.map(function(x){return x[1]}));return {p:t,w:t.filter(function(x){return x[1]===b}).map(function(x){return x[0]}),host:true}},
    lasttoast:function(){var s=window.LAST&&LAST.st;if(!s||!s.net||s.ph!=='end'||s.host!==myId())return null;var t=s.P.map(function(p,i){return p.bot?null:[p.id,i===s.win?1:0]}).filter(Boolean),w=s.P[s.win];return t.length<2?null:{p:t.map(function(x){return [x[0],null]}),w:w&&!w.bot?[w.id]:[],host:true}},
    homing:tbl(),
    branch:tbl(function(s,i){return TBL.GAME.score(s,i)}),
    pier:tbl(function(s,i){return s.P[i].out?0:s.cash[i]+TBL.GAME.worth(s,i)}),
    stowaway:function(){if(!SP.on||!SP.host||!G||!G.over||G.winImp==null)return null;var l=G.ppl.filter(function(p){return p.me||p.rem}),id=function(p){return p.me?myId():p.rem};
      return l.length>1?{p:l.map(function(p){return [id(p),null]}),w:l.filter(function(p){return !!p.imp===G.winImp}).map(id),host:true}:null},
    shed:function(){return mode&&mode!=='local'&&G&&G.phase==='over'&&me0()?room(G.players.map(function(p){return p.bot?null:p.nick}),[G.out[0]]):null},
    cheat:function(){return mode&&mode!=='local'&&G&&G.phase==='over'&&me0()?room(G.players.map(function(p){return p.bot?null:p.nick}),[G.winner]):null},
    wildtrumps:function(){var s=G&&G.mode==='online'&&G.cur;if(!s||s.phase!=='over'||G.me!==0)return null;var w=winnerOf(s),r=room(s.names,w<0?[]:[w]);if(r)r.p.forEach(function(x,i){x[1]=s.hands[i].length});return r},
    sandsteel:function(){return vs()&&F&&F.over?side(F.win<0?null:F.win,0):null},
    erasiege:function(){return war(G)},inklegion:function(){return war(B)},
    bannerwar:function(){var b=vs()&&BV.B;return b&&b.over?{o:b.res==='win'?1:b.res==='draw'?-1:0,s:null}:null},
    darts:function(){return vs()&&G&&G.over?side(G.turn,0,[G.p[0].legs,G.p[1].legs]):null},
    geogrid:function(){return vs()&&M&&M.done?side(M.result==='draw'?null:M.result,'X'):null},
    memory:function(){return vs()&&S&&S.end?two(S.scores[0],S.scores[1]):null},
    findmatch:function(){return vs()&&G&&(G.score[0]>=cfg.target||G.score[1]>=cfg.target)?two(G.score[0],G.score[1]):null},
    soccer:function(){return vs()&&over?two(score[0],score[1]):null},
    mugshots:function(){return vs()&&G&&G.over&&G.won!=null?side(G.won?0:1,0):null},
    startingxi:function(){return vs()&&G&&G.over?two(bestXI(G.squads[0]).score,bestXI(G.squads[1]).score):null},
    crossbar:function(){return vs()&&G&&G.over?side(G.winner||null,'X'):null},
    noggin:function(){if(!vs()||!M||M.mode!=='net'||M.state!=='over')return null;var s=pair(M.score,P.vs.seat);return two(s[0],s[1])},
    spinshot:function(){return vs()&&M&&M.over?(M.games===1?two(M.s[0],M.s[1]):two(M.g[0],M.g[1])):null}
  };
  ['seastrike','flipside','pebblepits','highfive','doodleduo','insync','fineline','inthatorder','onemind','pindrop','puttparty','longdrive','trueaim','cannoncove','slidestones','turbokick','ricochet','wobblewrestle','floppyballers','hedgehop','ninelives','cuptoss','tinygp','zoopile','braindrop'].forEach(function(g){READ[g]=duo});
  var me0=function(){return typeof me!=='undefined'&&me===0};
  var LOW={puttparty:1,longdrive:1,cambio:1};

  /* ---------- keeping the records: {i id, g game, t time, p [[id, name, score or words]], w [winners], co played together} ---------- */
  function clean(x){if(!x||typeof x!=='object'||!/^[\w.-]{4,60}$/.test(x.i)||!/^[a-z0-9]{2,24}$/.test(x.g)||!Array.isArray(x.p)||x.p.length<2||x.p.length>10)return null;
    var t=+x.t;if(!(t>16e11&&t<Date.now()+864e5))return null;
    var p=x.p.map(function(a){return Array.isArray(a)?[String(a[0]).slice(0,20),String(a[1]||'Player').slice(0,16),typeof a[2]==='number'&&isFinite(a[2])?a[2]:a[2]==null?null:String(a[2]).slice(0,20)]:null});if(p.some(function(a){return !a}))return null;
    var ids=p.map(function(a){return a[0]});return {i:x.i,g:x.g,t:t,p:p,w:(Array.isArray(x.w)?x.w:[]).map(String).filter(function(w){return ids.indexOf(w)>=0}),co:x.co?1:0}}
  function add(list,quiet){var d=db(),have={},n=0,last=null;d.r.forEach(function(x){have[x.i]=1});
    list.slice(0,200).forEach(function(x){x=clean(x);if(!x||have[x.i])return;if(!x.p.some(function(a){return a[0]===myId()})&&quiet)return;
      if(x.p.some(function(a){return (d.cut||{})[a[0]]>=x.t}))return;have[x.i]=1;d.r.push(x);n++;last=x;x.p.forEach(function(a){if(a[0]!==myId()&&(!d.n[a[0]]||d.n[a[0]][1]<=x.t))d.n[a[0]]=[a[1],x.t]})});
    if(n){d.r.sort(function(a,b){return a.t-b.t});if(d.r.length>CAP)d.r=d.r.slice(-CAP);set(KEY,d);if(!quiet&&last&&P&&P.toast&&last.p.some(function(a){return a[0]===myId()}))setTimeout(function(){P.toast(line(last))},2600);try{dispatchEvent(new Event('eg-stats'))}catch(e){}}return n}
  function record(r,id){if(!P)return;var ms=P.members(),nm=function(i){var m=ms.filter(function(m){return m.id===i})[0];return m?m.name:'Player'},x;
    x={i:id||myId()+'-'+Date.now().toString(36),g:P.game,t:Date.now(),p:r.p.filter(function(a){return ms.some(function(m){return m.id===a[0]})}).map(function(a){return [a[0],nm(a[0]),a[1]]}),w:r.w||[],co:r.co?1:0};
    x=clean(x);if(!x)return;P.sure('stat',{k:'r',r:[x]});add([x])}
  function duelDone(r){var N=vs(),opp,first;if(N){opp=N.opp;first=N.seat===0}else{var d=P.here();if(d.length<2)return;first=d[0].id===myId();opp=d[1].id}
    if(!first||!opp)return;var s=r.s||[null,null];record({p:[[myId(),s[0]],[opp,s[1]]],w:r.o===1?[myId()]:r.o===0?[opp]:[],co:r.co})}
  /* watch this game for an ending: it has to be seen running first, and the ending has to hold for a moment */
  var armed=false,seen='',hold=0;
  function watch(){if(!P||!P.active||!READ[P.game])return;var r=null;try{r=READ[P.game]()}catch(e){r=null}
    if(!r){armed=true;seen='';return}if(!armed)return;var k=JSON.stringify([r.o,r.s,r.w,r.co]);if(k!==seen){seen=k;hold=Date.now();return}if(Date.now()-hold<700)return;armed=false;if(r.p)record(r);else duelDone(r)}
  function start(api){if(P)return;P=api;mid=api.me;P.onSure('stat',function(m){if(m&&Array.isArray(m.r))add(m.r,m.k==='sync')});setInterval(watch,350);
    /* once in a while, swap recent games with whoever is here, so nobody's record has holes */
    var told={};setInterval(function(){if(!P.active||!P.connected())return;var o=P.members().filter(function(m){return m.id!==myId()&&!told[m.id]&&!m.re});if(!o.length)return;var last=get('eg.rivals.sync')||{},now=Date.now();
      o.forEach(function(m){told[m.id]=1});o=o.filter(function(m){return now-(last[m.id]||0)>6e5});if(!o.length)return;o.forEach(function(m){last[m.id]=now});set('eg.rivals.sync',last);var ids=o.map(function(m){return m.id});
      var r=db().r.filter(function(x){return x.p.some(function(a){return ids.indexOf(a[0])>=0})}).slice(-60);if(r.length)P.sure('stat',{k:'sync',r:r})},5000)}

  /* ---------- adding it all up ---------- */
  var DAY=function(){var d=new Date(Date.now()-5*36e5);return new Date(d.getFullYear(),d.getMonth(),d.getDate(),5).getTime()};
  function games(id,since){return db().r.filter(function(x){return x.t>=(since||0)&&x.p.some(function(a){return a[0]===id})&&x.p.some(function(a){return a[0]===myId()})})}
  /* between me and one other: 1 mine, 0 theirs, -1 neither. In bigger games somebody else may have won: that counts for neither */
  function out(x,id){if(x.co)return null;var m=x.w.indexOf(myId())>=0,t=x.w.indexOf(id)>=0;return m&&!t?1:t&&!m?0:-1}
  function sum(id,since){var L=games(id,since),r={n:L.length,w:0,l:0,d:0,co:0,L:L,by:{},run:0,best:[0,0],big:null};
    L.forEach(function(x){var o=out(x,id),b=r.by[x.g]||(r.by[x.g]={g:x.g,n:0,w:0,l:0,t:0,co:0});b.n++;b.t=x.t;if(o===null){r.co++;b.co++;return}
      if(o===1){r.w++;b.w++;r.run=r.run>0?r.run+1:1}else if(o===0){r.l++;b.l++;r.run=r.run<0?r.run-1:-1}else{r.d++;r.run=0}r.best[0]=Math.max(r.best[0],r.run);r.best[1]=Math.max(r.best[1],-r.run);
      if(o>=0&&!LOW[x.g]){var a=sc(x,myId()),c=sc(x,id);if(typeof a==='number'&&typeof c==='number'&&a+c>0){var hi=Math.max(a,c),lo=Math.min(a,c),v=(hi-lo)/(hi+lo)*Math.min(1,(hi+lo)/6);if((o===1)===(a>c)&&(!r.big||v>=r.big.v))r.big={v:v,x:x,o:o,hi:hi,lo:lo}}}});return r}
  function sc(x,id){for(var i=0;i<x.p.length;i++)if(x.p[i][0]===id)return x.p[i][2];return null}
  function nmOf(id){var m=P&&P.members?P.members().filter(function(m){return m.id===id})[0]:null;var d=db();return m?m.name:d.n[id]?d.n[id][0]:'Player'}
  function rivals(){var d=db(),c={};d.r.forEach(function(x){if(x.p.some(function(a){return a[0]===myId()}))x.p.forEach(function(a){if(a[0]!==myId())c[a[0]]={id:a[0],t:x.t,n:(c[a[0]]?c[a[0]].n:0)+1}})});return Object.keys(c).map(function(k){return c[k]}).sort(function(a,b){return b.t-a.t})}
  function gn(g){return g==='casino'?'The Casino':P&&P.gname?P.gname(g):window.EGPartyUI?EGPartyUI.name(g):g}
  function fm(v){return typeof v==='number'?Math.round(v).toLocaleString('en-GB'):v}
  function res(x){if(x.co)return sc(x,myId())!=null&&x.g==='insync'?sc(x,myId())*10+'% in sync':x.g==='fineline'&&sc(x,myId())!=null?sc(x,myId())+' of 32':x.g==='onemind'&&sc(x,myId())!=null?sc(x,myId())+' of 3 met':'Together';return ''}
  /* the line shown just after a game */
  function line(x){var o=x.p.filter(function(a){return a[0]!==myId()});if(o.length===1){var id=o[0][0],t=sum(id,DAY());return x.co?'Saved to your party stats.':'Today: You '+t.w+' – '+t.l+' '+nmOf(id)+'. All time '+(function(a){return a.w+' – '+a.l})(sum(id))}
    var w=x.w.map(function(i){return i===myId()?'You':nmOf(i)});return w.length?w.join(' and ')+(w.length>1||w[0]==='You'?' win. ':' wins. ')+'Saved to your party stats.':'Saved to your party stats.'}

  /* ---------- the card in the party sheet, and the stats screen ---------- */
  var css='.egs-card{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:4px 10px;width:100%;margin:10px 0 2px;padding:11px 14px;border-radius:14px;background:linear-gradient(100deg,rgba(255,95,162,.26),rgba(255,95,162,.05) 48%,rgba(124,240,197,.05) 52%,rgba(124,240,197,.24));border:1px solid rgba(255,255,255,.14);color:#fff;font:700 14px/1.25 system-ui,-apple-system,sans-serif}.egs-card:focus-visible{outline:3px solid #fff}.egs-card b{font-size:26px;line-height:1;font-variant-numeric:tabular-nums;white-space:nowrap}.egs-card span:last-of-type{text-align:right}.egs-card span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.egs-card small{grid-column:1/-1;text-align:center;color:#cbbfdb;font-size:12px;font-weight:600}.egs-card.none{display:block;text-align:center}.egs-card.none small{display:block;margin-top:2px}';
  /* the stats screen is drawn in its own shadow root, so no game's styles can reach it */
  var sheet='.egs{position:fixed;inset:0;z-index:2147483004;background:rgba(6,3,10,.7);display:flex;align-items:flex-end;justify-content:center;font:15px/1.4 system-ui,-apple-system,sans-serif;color:#f3eef8;overscroll-behavior:contain}.egs *{box-sizing:border-box}.egs .in{width:min(560px,100%);max-height:92vh;overflow:auto;background:#17111f;border-radius:20px 20px 0 0;padding:16px 16px calc(18px + env(safe-area-inset-bottom,0px))}@media (min-width:700px){.egs{align-items:center}.egs .in{border-radius:20px;max-height:88vh;padding:20px 22px}}\
.egs button{font:inherit}.egs .top0{display:flex;justify-content:space-between;align-items:center}.egs h2{margin:0;font-size:19px;letter-spacing:0;text-transform:none;font-family:inherit;color:#fff}.egs .x{all:unset;cursor:pointer;padding:6px 10px;border-radius:9px;color:#cbbfdb}.egs button:focus-visible{outline:3px solid #fff;outline-offset:2px}\
.egs h3{margin:20px 0 8px;font:800 12px/1.2 system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#b9a9cc}.egs .chips{display:flex;gap:7px;overflow-x:auto;padding:10px 0 2px;scrollbar-width:none}.egs .chips button{all:unset;cursor:pointer;flex:none;padding:7px 13px;border-radius:999px;background:rgba(255,255,255,.08);font-weight:700;font-size:13.5px}.egs .chips button[aria-pressed=true]{background:#fff;color:#17111f}\
.egs .big{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:12px;margin:14px 0 10px}.egs .who{display:grid;justify-items:center;gap:6px;font-weight:800;font-size:16px;min-width:0;text-align:center}.egs .who i{width:54px;height:54px;border-radius:50%;display:grid;place-items:center;font:900 24px system-ui;font-style:normal;color:#1a0b14;background:#ff5fa2}.egs .who.b i{background:#7cf0c5}.egs .who.up i{box-shadow:0 0 0 3px #17111f,0 0 0 6px #ffd84a}.egs .num{font:900 54px/1 system-ui;letter-spacing:-.03em;font-variant-numeric:tabular-nums;white-space:nowrap}.egs .num s{text-decoration:none;color:#7f7190;margin:0 .12em}\
.egs .bar{display:flex;gap:3px;height:12px}.egs .bar u{display:block;border-radius:4px;min-width:3px;background:#ff5fa2}.egs .bar u.d{background:#5f5470}.egs .bar u.b{background:#7cf0c5}.egs .sub{text-align:center;color:#cbbfdb;margin:9px 0 0;font-size:14px}\
.egs .facts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px}.egs .facts div{background:rgba(255,255,255,.06);border-radius:12px;padding:10px 12px;min-width:0}.egs .facts small{display:block;color:#b9a9cc;font-size:12px}.egs .facts b{display:block;font-size:15.5px;line-height:1.25;margin-top:2px}\
.egs .gt{display:grid;gap:2px}.egs .gr{display:grid;grid-template-columns:minmax(0,1fr) 78px 62px;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.08)}.egs .gr b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.egs .gr small{display:block;color:#b9a9cc;font-size:12px;font-weight:500}.egs .gr .bar{height:8px}.egs .gr em{font-style:normal;font-weight:800;text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}\
.egs .lg{display:grid;grid-template-columns:8px minmax(0,1fr) auto;gap:10px;align-items:center;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.08);font-size:14px}.egs .lg i{width:8px;height:24px;border-radius:4px;background:#5f5470}.egs .lg i.a{background:#ff5fa2}.egs .lg i.b{background:#7cf0c5}.egs .lg small{color:#b9a9cc;display:block;font-size:12px}.egs .lg em{font-style:normal;font-weight:800;font-variant-numeric:tabular-nums}\
.egs .rk{display:grid;grid-template-columns:22px minmax(0,1fr) auto auto;gap:12px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.08);align-items:baseline}.egs .rk em{font-style:normal;color:#b9a9cc;font-size:13px}.egs .rk strong{font-variant-numeric:tabular-nums}.egs .more,.egs .rst{all:unset;cursor:pointer;display:block;text-align:center;margin:12px auto 0;padding:8px 14px;border-radius:10px;font-weight:700;font-size:13.5px;color:#cbbfdb}.egs .more{background:rgba(255,255,255,.08);color:#fff}.egs .none{color:#cbbfdb;text-align:center;padding:26px 10px;margin:0}';
  function style(){if(document.getElementById('egsCss'))return;var s=document.createElement('style');s.id='egsCss';s.textContent=css;(document.head||document.documentElement).appendChild(s)}
  /* ids: who is in the party now (or nobody, outside one) */
  function card(ids){style();ids=(ids||[]).filter(function(i){return i!==myId()});var R=rivals(),id=ids.length===1?ids[0]:null;
    if(!id&&!ids.length&&R.length)id=R[0].id;if(id&&games(id).length){var a=sum(id),t=sum(id,DAY()),use=t.n?t:a;return '<button type="button" class="egs-card" data-egs><span>You</span><b>'+use.w+' – '+use.l+'</b><span>'+esc(nmOf(id))+'</span><small>'+(t.n?'Today · all time '+a.w+' – '+a.l:'All time')+' · See your stats ›</small></button>'}
    if(R.length)return '<button type="button" class="egs-card none" data-egs>Party stats ›<small>Who beats who, game by game</small></button>';
    return ids.length?'<button type="button" class="egs-card none" data-egs>Party stats ›<small>Every game you finish together is counted from now on</small></button>':''}
  function bind(root){var b=root.querySelector('[data-egs]');if(b)b.onclick=function(e){e.stopPropagation();open()}}
  var V={id:null,when:'all',all:false};
  function when(t){var d=new Date(t),s=new Date(),y=new Date(s-864e5),h=d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});return d.toDateString()===s.toDateString()?h:d.toDateString()===y.toDateString()?'Yesterday':d.toLocaleDateString('en-GB',{day:'numeric',month:'short'})}
  function bar(w,d,l){return '<span class="bar">'+(w?'<u style="flex:'+w+'"></u>':'')+(d?'<u class="d" style="flex:'+d+'"></u>':'')+(l?'<u class="b" style="flex:'+l+'"></u>':'')+'</span>'}
  function board(since){var c={},add1=function(i){return c[i]||(c[i]={id:i,n:0,w:0})};db().r.forEach(function(x){if(x.t<since||x.co)return;x.p.forEach(function(a){var q=add1(a[0]);q.n++;if(x.w.indexOf(a[0])>=0)q.w++})});
    return Object.keys(c).map(function(k){return c[k]}).sort(function(a,b){return b.w-a.w||a.n-b.n}).map(function(q,i){return '<div class="rk"><strong>'+(i+1)+'</strong><b>'+esc(q.id===myId()?'You':nmOf(q.id))+'</b><em>'+q.n+' played · '+Math.round(q.w/q.n*100)+'%</em><strong>'+q.w+' '+(q.w===1?'win':'wins')+'</strong></div>'}).join('')}
  function html(){var R=rivals(),since=V.when==='day'?DAY():0,h='<div class="top0"><h2 id="egsH">Party stats</h2><button type="button" class="x" data-x aria-label="Close">✕</button></div>';
    if(!R.length)return h+'<p class="none">Nothing yet. Play something together and finish it: every result is kept here, on both your devices.</p>';
    if(V.id!=='all'&&!R.some(function(r){return r.id===V.id}))V.id=R[0].id;
    if(R.length>1)h+='<div class="chips" role="group" aria-label="Who">'+R.slice(0,12).map(function(r){return '<button type="button" data-id="'+esc(r.id)+'" aria-pressed="'+(V.id===r.id)+'">'+esc(nmOf(r.id))+'</button>'}).join('')+'<button type="button" data-id="all" aria-pressed="'+(V.id==='all')+'">Everyone</button></div>';
    h+='<div class="chips" role="group" aria-label="When"><button type="button" data-w="all" aria-pressed="'+(V.when==='all')+'">All time</button><button type="button" data-w="day" aria-pressed="'+(V.when==='day')+'">Today</button></div>';
    if(V.id==='all'){var b=board(since);return h+'<h3>Most wins</h3>'+(b||'<p class="none">No games today.</p>')}
    var id=V.id,t=nmOf(id),e=esc(t),s=sum(id,since),G=Object.keys(s.by).map(function(k){return s.by[k]}).sort(function(a,b){return b.n-a.n||b.t-a.t});
    h+='<div class="big"><div class="who'+(s.w>s.l?' up':'')+'"><i>'+esc((get('eg.name')||'You').charAt(0).toUpperCase())+'</i>You</div><div class="num">'+s.w+'<s>–</s>'+s.l+'</div><div class="who b'+(s.l>s.w?' up':'')+'"><i>'+esc(t.charAt(0).toUpperCase())+'</i>'+e+'</div></div>'+(s.w+s.d+s.l?bar(s.w,s.d,s.l):'')+
      '<p class="sub">'+(s.n?s.n+(s.n===1?' game':' games')+(s.d?' · '+s.d+(s.d===1?' draw':' draws'):'')+(s.co?' · '+s.co+' played together':'')+(V.when==='all'?' · since '+new Date(s.L[0].t).toLocaleDateString('en-GB',{day:'numeric',month:'long'}):''):'No games yet today.')+'</p>';
    if(!s.n)return h;
    var F=[],top=function(k){return G.filter(function(g){return g[k]>g[k==='w'?'l':'w']}).sort(function(a,b){return (b.w-b.l)*(k==='w'?1:-1)-(a.w-a.l)*(k==='w'?1:-1)})[0]},mw=top('w'),ml=top('l');
    F.push(['On a roll',s.run>1?'You, '+s.run+' in a row':s.run<-1?e+', '+-s.run+' in a row':'Nobody right now']);
    F.push(['Longest run',Math.max(s.best[0],s.best[1])<2?'None yet':s.best[0]===s.best[1]?'Level, '+s.best[0]+' each':s.best[0]>s.best[1]?'You, '+s.best[0]+' in a row':e+', '+s.best[1]+' in a row']);
    if(mw)F.push(['Your best game',esc(gn(mw.g))+' <span style="white-space:nowrap">('+mw.w+' – '+mw.l+')</span>']);if(ml)F.push([e+'\'s best game',esc(gn(ml.g))+' <span style="white-space:nowrap">('+ml.l+' – '+ml.w+')</span>']);
    F.push(['Played most',esc(gn(G[0].g))+' ('+G[0].n+')']);if(s.big)F.push(['Biggest win',(s.big.o?'You':e)+', '+fm(s.big.hi)+' – '+fm(s.big.lo)+' at '+esc(gn(s.big.x.g))]);
    h+='<div class="facts">'+F.map(function(f){return '<div><small>'+f[0]+'</small><b>'+f[1]+'</b></div>'}).join('')+'</div>';
    h+='<h3>Game by game</h3><div class="gt">'+G.map(function(g){var d=g.n-g.w-g.l-g.co;return '<div class="gr"><b>'+esc(gn(g.g))+'<small>'+g.n+' played'+(d?' · '+d+(d===1?' draw':' draws'):'')+'</small></b>'+(g.co===g.n?'<em style="grid-column:2/4">Together</em>':bar(g.w,d,g.l)+'<em>'+g.w+' – '+g.l+'</em>')+'</div>'}).join('')+'</div>';
    var L=s.L.slice().reverse(),N=V.all?L.length:8;h+='<h3>Latest results</h3>'+L.slice(0,N).map(function(x){var o=out(x,id),a=sc(x,myId()),b=sc(x,id),third=o===-1&&x.w.length&&x.w.indexOf(myId())<0?nmOf(x.w[0])+' won':'';return '<div class="lg"><i class="'+(o===1?'a':o===0?'b':'')+'"></i><span>'+esc(gn(x.g))+'<small>'+(x.co?'Played together':third?esc(third):o===1?'You won':o===0?e+' won':x.w.length>1?'You both won':'Draw')+' · '+when(x.t)+'</small></span><em>'+(x.co?esc(res(x)):a!=null&&b!=null?esc(fm(a))+' – '+esc(fm(b)):'')+'</em></div>'}).join('')+
      (L.length>N?'<button type="button" class="more" data-more>Show all '+L.length+'</button>':'')+'<button type="button" class="rst" data-rst>Start again from 0 – 0</button>';return h}
  function open(id){style();var ids=P&&P.active?P.members().map(function(m){return m.id}).filter(function(i){return i!==myId()}):[],R=rivals();V={id:id||(ids.filter(function(i){return R.some(function(r){return r.id===i})})[0])||null,when:'all',all:false};
    var o=document.getElementById('egs');if(o)o.remove();var box=document.createElement('div');box.id='egs';box.style.cssText='all:initial;position:relative;z-index:2147483004';document.body.appendChild(box);var root=box.attachShadow({mode:'open'}),st=document.createElement('style');st.textContent=sheet;root.appendChild(st);o=document.createElement('div');o.className='egs';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Party stats');root.appendChild(o);
    var was=document.activeElement,shut=function(){box.remove();removeEventListener('keydown',key,true);removeEventListener('eg-stats',draw);try{was&&was.focus()}catch(e){}},key=function(e){if(e.key==='Escape'){e.stopPropagation();shut()}};
    function draw(){var y=o.firstChild?o.firstChild.scrollTop:0;o.innerHTML='<div class="in">'+html()+'</div>';o.firstChild.scrollTop=y;o.querySelector('[data-x]').onclick=shut;
      o.querySelectorAll('[data-id]').forEach(function(b){b.onclick=function(){V.id=b.dataset.id;V.all=false;draw()}});o.querySelectorAll('[data-w]').forEach(function(b){b.onclick=function(){V.when=b.dataset.w;draw()}});
      var m=o.querySelector('[data-more]');if(m)m.onclick=function(){V.all=true;draw()};var r=o.querySelector('[data-rst]');if(r)r.onclick=function(){if(!confirm('Clear every result with '+nmOf(V.id)+' on this device? It can\'t be undone.'))return;var d=db(),id=V.id;d.cut=d.cut||{};d.cut[id]=Date.now();d.r=d.r.filter(function(x){return !x.p.some(function(a){return a[0]===id})});set(KEY,d);V.id=null;draw()}}
    o.addEventListener('click',function(e){if(e.target===o)shut()});['pointerdown','touchstart','keydown'].forEach(function(k){o.addEventListener(k,function(e){e.stopPropagation()})});addEventListener('keydown',key,true);addEventListener('eg-stats',draw);draw();o.querySelector('[data-x]').focus()}
  window.EGStats={start:start,table:record,card:card,bind:bind,open:open,has:function(){return rivals().length>0},sum:sum,READ:READ,add:add};
})();
