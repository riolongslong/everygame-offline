/* EveryGame Offline — party game picker and vote pop-up.
   Shared by the hub (index.html, PARTY) and every game (shared/party.js), so both show the same thing.
   - EGPartyUI.picker(host, opts): a searchable drop-down of every game, grouped by how it plays in a party.
   - EGPartyUI.poll(host, opts): the vote card (options, who has voted, countdown, add another game).
   - EGPartyUI.lead: the leader's vote rules (open a vote, count it, pick the winner).
   State it reads is the party state S: S.poll = {id, ends}, S.votes = {memberId: game}. */
(function(){
  if(window.EGPartyUI)return;
  /* [key, name, kind, emoji, colour, image] — image: c = cover.webp, t = tile.webp */
  var CAT=[
    ['shed','Shed','room','🃏','#c0392b',''],['cheat','Cheat','room','🤥','#8e44ad',''],['wildtrumps','Wild Trumps','room','🦖','#d4a017',''],
    ['blobfeast','Blob Feast','arena','🟢','#3ddc97','c'],
    ['floppyballers','Floppy Ballers','live','🤸','#37b6f0','c'],
    ['puttparty','Putt Party','duel','⛳','#ffcf5c','c'],
    ['turbokick','Turbo Kick','live','🏎️','#2f9e55','c'],
    ['wobblewrestle','Wobble Wrestle','live','🤼','#7a2a7d','c'],
    ['cannoncove','Cannon Cove','duel','💣','#e8776b','c'],
    ['trueaim','True Aim','duel','🏹','#5a4fcf','c'],
    ['longdrive','Long Drive','duel','🏌️','#4fb7f5','c'],
    ['ricochet','Ricochet','live','🪖','#d8a55c','c'],
    ['slidestones','Slide Stones','duel','🥌','#8fd3f5','c'],
    ['seastrike','Sea Strike','duel','🚢','#0f5c7a','c'],
    ['flipside','Flipside','duel','🔃','#ff5533','c'],
    ['pebblepits','Pebble Pits','duel','🪨','#5f8f6b','c'],
    ['highfive','High Five','duel','🎲','#7b2ff0','c'],
    ['doodleduo','Doodle Duo','duel','✏️','#ffb84d','c'],
    ['insync','In Sync','duel','💞','#ff7eb6','c'],
    ['cambio','Cambio','table','🂠','#16a085',''],
    ['connect4','4 in a Row','duel','🔴','#2f6fd6',''],['chess','Chess','duel','♞','#6d5a45',''],['checkers','Checkers','duel','⛀','#b03a2e',''],['backgammon','Backgammon','duel','🎲','#7a4a2a',''],
    ['dots','Dots & Boxes','duel','▦','#3d7ea6',''],['threepeat','Three-Peat','duel','🏀','#e67e22',''],['rummy','Gin Rummy','duel','🂡','#1e8449',''],['pool','Pool','duel','🎱','#0b6e4f',''],
    ['basketball','Head Basketball','live','🏀','#e8681a','c'],['tennis','Head Tennis','live','🎾','#9bc53d','c'],['hockey','Head Hockey','live','🏒','#4a90d9','c'],['boxing','Head Boxing','live','🥊','#c8303c','c'],['volleyball','Head Volleyball','live','🏐','#f2c14e','c'],['neonhockey','Neon Hockey','live','🥅','#ff2fd2',''],
    ['sudoku','Sudoku','race','🔢','#5b6abf',''],['minesweeper','Minesweeper','race','💣','#607080',''],['fiver','Fiver','race','🟩','#2e9e4f',''],['quiz','Quiz Night','race','❓','#7b3fd1',''],['maths','Maths Quiz','race','➗','#d93838',''],
    ['starsigns','Elira\'s Star Signs','contest','✨','#6d2c5c','c'],['iq','The IQ Test','contest','🧠','#2f57b8','c'],['rarebit','Rarebit','contest','🧀','#e0a11b',''],['daily','EveryGame Daily','all','📰','#b8a27a',''],['casino','Rio\'s Casino','contest','🎰','#b8862b',''],
    ['wonderkid','Wonderkid','all','⚽','#1f9d55',''],['prospect','Prospect','all','🏀','#ff8a2a','c'],['boardroom','Boardroom FC','all','📋','#2c3e50',''],['boardhoops','Boardroom Hoops','all','🏀','#2a1a0e','c'],['noggin','Noggin League','live','⚽','#27ae60','c'],
    ['bannerwar','Banner War','live','🚩','#7fb0e0','c'],['sandsteel','Sand & Steel','duel','⚔️','#c98a4a','c'],['wayfarer','Wayfarer','all','🐪','#c9a86c','c'],['erasiege','Era Siege','live','🏰','#6aa4d8','c'],['inklegion','Ink Legion','live','✒️','#e9dcbc','c'],
    ['grainfall','Grainfall','all','⏳','#10121a','c'],['gotcha','Gotcha!','contest','🤔','#c04dff','c'],['darts','Double Top','duel','🎯','#07090f','c'],['spinshot','Spin Shot','live','🏓','#0c1838','c'],
    ['soccer','Flick Football','duel','⚽','#2e8b57',''],['startingxi','Starting XI','duel','🧤','#1b5e20',''],['spinxi','Spin XI','contest','🎡','#00796b',''],['perfectseason','Perfect Season','contest','🏆','#c62828',''],
    ['higherlower','Higher or Lower FC','contest','↕️','#1565c0',''],['crossbar','Crossbar','duel','🥅','#2e7d32',''],['geogrid','GeoGrid','duel','🌍','#0277bd',''],['hotspot','Hotspot','contest','📍','#ef6c00',''],
    ['ninenations','Nine Nations','contest','🏳️','#efe2c2','c'],['twisty','Twisty','contest','🌀','#6a1b9a',''],['2048','2048','contest','🔷','#edc22e',''],['memory','Memory','duel','🧠','#ad1457',''],
    ['findmatch','Find Match','live','👀','#00838f',''],['numbermatch','Number Match','contest','🔟','#5e35b1',''],['solitaire','Solitaire','contest','♠️','#1b5e20',''],
    ['jetdash','Jet Dash','contest','🚀','#2f3770','c'],['quackers','Quackers','contest','🦆','#5fc4f0','c'],['digdrop','Dig Drop','contest','💧','#6a3c1c','c'],['slicerush','Slice Rush','contest','🍉','#6e3c1c','c'],
    ['railrush','Rail Rush','contest','🚂','#2f9cf2','c'],['shortfuse','Short Fuse','contest','💣','#d9691c','c'],['poppatrol','Pop Patrol','contest','🎈','#6cc04a','c'],['skywaddle','Sky Waddle','contest','🐧','#8fd0f6','c'],
    ['rodsbingo','Rod\'s Bingo','arena','🎱','#a5143a','c'],['stowaway','Stowaway','arena','🕵️','#03050c','c'],['mugshots','Mugshots','duel','🧑','#6b3f1e','c']];
  var KINDS={room:{t:'Party rooms',s:'Everyone at one table online'},arena:{t:'All in one game',s:'Everyone in the same world, up to ten'},table:{t:'At one table',s:'Up to four seats, the rest watch'},duel:{t:'Head to head',s:'Two play online, the rest watch'},
    live:{t:'Live matches',s:'Two play in real time, the rest watch'},race:{t:'Races',s:'Same puzzle for all, first to finish wins'},contest:{t:'Contests',s:'Same start for all, live scores, one winner'},all:{t:'Solo games',s:'You each play your own'}};
  var ORDER=['room','arena','table','duel','live','race','contest','all'],LIM={rodsbingo:[2,6],shed:[2,5],cheat:[2,10],wildtrumps:[2,2]};
  var BY={};CAT.forEach(function(c){BY[c[0]]=c});
  function name(g){return BY[g]?BY[g][1]:g==='hub'?'the home screen':String(g||'')}
  function kind(g){return BY[g]?BY[g][2]:'all'}
  /* null when the game suits n people, otherwise why not */
  function fits(g,n){var l=LIM[g];if(!l)return null;if(n<l[0])return name(g)+' needs at least '+l[0]+' players';if(n>l[1])return name(g)+' takes '+(l[0]===l[1]?'exactly '+l[0]:'up to '+l[1])+' players';return null}
  function sub(g){var l=LIM[g];if(l)return l[0]===l[1]?l[0]+' players · online room':l[0]+'–'+l[1]+' players · online room';return KINDS[kind(g)].t}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function thumb(g,base){var c=BY[g]||[g,g,'all','🎮','#555',''],img=c[5]?'<img alt="" loading="lazy" src="'+(base||'')+g+'/'+(c[5]==='t'?'tile':'cover')+'.webp" onerror="this.remove()">':'';
    return '<span class="egk-th" style="--k:'+c[4]+'"><i>'+c[3]+'</i>'+img+'</span>'}
  function dots(list){return list&&list.length?'<span class="egk-dots">'+list.map(function(m){return '<i style="--c:'+m.col+'" title="'+esc(m.name)+'">'+esc((m.name||'?')[0])+'</i>'}).join('')+'</span>':''}

  var css=document.createElement('style');css.textContent='\
.egk{position:relative;font:inherit;color:#f3eef8}\
.egk-btn{all:unset;box-sizing:border-box;cursor:pointer;width:100%;display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:16px;background:linear-gradient(135deg,#221a2e,#15111c);border:1.5px solid rgba(255,255,255,.14);box-shadow:0 8px 22px rgba(0,0,0,.28);transition:border-color .2s,transform .12s}\
.egk-btn:hover{border-color:rgba(255,95,162,.6)}.egk-btn:active{transform:scale(.99)}.egk-btn:focus-visible{outline:3px solid #fff;outline-offset:2px}\
.egk.open .egk-btn{border-color:#ff5fa2;border-bottom-left-radius:6px;border-bottom-right-radius:6px}\
.egk-btn .egk-tx{flex:1;min-width:0;display:grid}.egk-btn b{font-size:16px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.egk-btn small{color:#b9a9cc;font-size:12px;font-weight:600}\
.egk-btn .egk-ph b{color:#d9cfe6}.egk-chev{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.08);transition:transform .25s;font-size:12px}.egk.open .egk-chev{transform:rotate(180deg);background:#ff5fa2;color:#1a0b14}\
.egk-th{flex:none;width:52px;height:38px;border-radius:10px;position:relative;overflow:hidden;display:grid;place-items:center;background:radial-gradient(circle at 30% 25%,rgba(255,255,255,.35),transparent 55%),linear-gradient(135deg,var(--k),#120e18 140%);box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)}\
.egk-th i{font-style:normal;font-size:20px;filter:drop-shadow(0 2px 2px rgba(0,0,0,.4))}.egk-th img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}\
.egk-pan{display:grid;grid-template-rows:0fr;transition:grid-template-rows .28s ease;margin-top:-2px}.egk.open .egk-pan{grid-template-rows:1fr}\
.egk-in{overflow:hidden;min-height:0}.egk-box{border:1.5px solid #ff5fa2;border-top:none;border-radius:0 0 16px 16px;background:#120e18;padding:10px;display:grid;gap:8px}\
.egk-q{all:unset;box-sizing:border-box;width:100%;padding:11px 12px 11px 36px;border-radius:12px;background:#1d1726 url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2716%27 height=%2716%27 fill=%27none%27 stroke=%27%23b9a9cc%27 stroke-width=%272.2%27%3E%3Ccircle cx=%277%27 cy=%277%27 r=%275%27/%3E%3Cpath d=%27M11 11l4 4%27/%3E%3C/svg%3E") 12px 50% no-repeat;font-size:16px;font-weight:600;color:#fff}\
.egk-q:focus{box-shadow:0 0 0 2px #ff5fa2}.egk-q::placeholder{color:#8f80a3}\
.egk-f{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}.egk-f::-webkit-scrollbar{display:none}\
.egk-f button{all:unset;cursor:pointer;flex:none;padding:6px 11px;border-radius:999px;font-size:12.5px;font-weight:800;background:rgba(255,255,255,.07);color:#d9cfe6}\
.egk-f button[aria-pressed=true]{background:#ff5fa2;color:#1a0b14}.egk-f button:focus-visible{outline:2px solid #fff}\
.egk-ls{max-height:min(46vh,380px);overflow:auto;overscroll-behavior:contain;display:grid;gap:2px;padding-right:2px;scrollbar-width:thin}\
.egk-g{position:sticky;top:0;z-index:1;background:#120e18;padding:8px 4px 4px;display:flex;align-items:baseline;gap:8px}.egk-g b{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#ff9ecf}.egk-g small{color:#8f80a3;font-size:11.5px}\
.egk-it{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:11px;padding:7px 8px;border-radius:12px;transition:background .12s}\
.egk-it:hover,.egk-it.hi{background:rgba(255,255,255,.07)}.egk-it.on{background:rgba(255,95,162,.16);box-shadow:inset 0 0 0 1.5px #ff5fa2}.egk-it.no{opacity:.4;cursor:default}\
.egk-it .egk-tx{flex:1;min-width:0;display:grid}.egk-it b{font-size:15px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.egk-it small{color:#a596b8;font-size:12px}\
.egk-it .egk-ok{color:#ff5fa2;font-weight:900}\
.egk-dots{display:flex;gap:2px}.egk-dots i{width:18px;height:18px;border-radius:50%;background:var(--c);color:#1a0b14;font:900 10px/18px system-ui;text-align:center;font-style:normal}\
.egk-none{padding:18px;text-align:center;color:#a596b8;font-size:14px}\
.egk-poll{display:grid;gap:10px}\
.egk-ph2{display:flex;justify-content:space-between;align-items:center;gap:10px}.egk-ph2 b{font-size:18px;font-weight:900}.egk-ph2 span{font:800 14px ui-monospace,monospace;color:#ff9ecf}\
.egk-bar{height:6px;border-radius:3px;background:rgba(255,255,255,.12);overflow:hidden}.egk-bar s{display:block;height:100%;background:linear-gradient(90deg,#ff5fa2,#ffb36b);text-decoration:none;transform-origin:left;animation:egk-run linear forwards}\
@keyframes egk-run{from{transform:scaleX(var(--f0))}to{transform:scaleX(0)}}\
.egk-who{display:flex;flex-wrap:wrap;gap:6px 10px;font-size:13px;font-weight:700;color:#d9cfe6}.egk-who span{display:flex;align-items:center;gap:5px}.egk-who span.wait{opacity:.5}\
.egk-who i{width:20px;height:20px;border-radius:50%;background:var(--c);color:#1a0b14;font:900 11px/20px system-ui;text-align:center;font-style:normal}\
.egk-opts{display:grid;gap:6px}.egk-op{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:14px;background:#1d1726;border:1.5px solid rgba(255,255,255,.1);transition:transform .12s,border-color .2s}\
.egk-op:active{transform:scale(.985)}.egk-op.on{border-color:#ff5fa2;background:#2a1622}.egk-op .egk-tx{flex:1;min-width:0;display:grid}.egk-op b{font-size:16px;font-weight:900}.egk-op small{color:#a596b8;font-size:12px}\
.egk-op .egk-n{font:900 20px system-ui;color:#ff9ecf;min-width:22px;text-align:right}.egk-op:focus-visible,.egk-x:focus-visible{outline:3px solid #fff;outline-offset:2px}\
.egk-x{all:unset;cursor:pointer;text-align:center;padding:10px;border-radius:12px;font-weight:800;font-size:14px;color:#d9cfe6;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.18)}\
.egk-go{all:unset;box-sizing:border-box;cursor:pointer;text-align:center;padding:12px;border-radius:12px;font-weight:900;font-size:15px;background:#ff5fa2;color:#1a0b14}';
  (document.head||document.documentElement).appendChild(css);

  /* ---------- the picker ---------- */
  var MEM={};// open state, search and filter survive the host re-drawing itself
  function picker(host,o){var id=o.id||'p',st=MEM[id]=MEM[id]||{open:!!o.open,q:'',f:'',top:0},base=o.base||'',votes=o.votes||{},n=o.n||1;
    var cur=o.value&&BY[o.value]?o.value:null;
    host.classList.add('egk');host.classList.toggle('open',st.open);
    host.innerHTML='<button type="button" class="egk-btn" aria-haspopup="listbox" aria-expanded="'+st.open+'">'+
      (cur?thumb(cur,base)+'<span class="egk-tx"><b>'+esc(name(cur))+'</b><small>'+esc(o.hint||sub(cur))+'</small></span>':
        '<span class="egk-th" style="--k:#ff5fa2"><i>🎮</i></span><span class="egk-tx egk-ph"><b>'+esc(o.label||'Choose a game')+'</b><small>'+CAT.length+' games · search or browse</small></span>')+
      '<span class="egk-chev" aria-hidden="true">▼</span></button>'+
      '<div class="egk-pan"><div class="egk-in"><div class="egk-box">'+
        '<input class="egk-q" id="egk-q-'+id+'" type="search" placeholder="Search '+CAT.length+' games" autocomplete="off" aria-label="Search games" value="'+esc(st.q)+'">'+
        '<div class="egk-f" role="group" aria-label="Filter">'+[''].concat(ORDER).map(function(k){return '<button type="button" data-f="'+k+'" aria-pressed="'+(st.f===k)+'">'+(k?KINDS[k].t:'All')+'</button>'}).join('')+'</div>'+
        '<div class="egk-ls" role="listbox" aria-label="Games"></div></div></div></div>';
    var btn=host.querySelector('.egk-btn'),q=host.querySelector('.egk-q'),ls=host.querySelector('.egk-ls'),hi=-1;
    function items(){var t=st.q.trim().toLowerCase();return CAT.filter(function(c){return (!st.f||c[2]===st.f)&&(!t||c[1].toLowerCase().indexOf(t)>=0||KINDS[c[2]].t.toLowerCase().indexOf(t)>=0||c[0].indexOf(t)>=0)})}
    function list(){var its=items(),h='',last='';
      if(!its.length){ls.innerHTML='<div class="egk-none">No game called “'+esc(st.q)+'”.</div>';return}
      ORDER.forEach(function(k){its.filter(function(c){return c[2]===k}).forEach(function(c){
        if(k!==last){last=k;h+='<div class="egk-g"><b>'+KINDS[k].t+'</b><small>'+KINDS[k].s+'</small></div>'}
        var why=fits(c[0],n),on=c[0]===cur;
        h+='<button type="button" role="option" class="egk-it'+(on?' on':'')+(why?' no':'')+'" data-g="'+c[0]+'" aria-selected="'+on+'"'+(why?' aria-disabled="true" title="'+esc(why)+'"':'')+'>'+thumb(c[0],base)+
          '<span class="egk-tx"><b>'+esc(c[1])+'</b><small>'+esc(why||sub(c[0]))+'</small></span>'+dots(votes[c[0]])+(on?'<span class="egk-ok">✓</span>':'')+'</button>'})});
      ls.innerHTML=h;hi=-1}
    function setOpen(v){st.open=v;host.classList.toggle('open',v);btn.setAttribute('aria-expanded',v);if(v){list();setTimeout(function(){try{q.focus({preventScroll:true})}catch(e){}},60)}}
    function choose(g){var why=fits(g,n);if(why){o.onBlocked&&o.onBlocked(why);return}st.open=false;st.q='';st.f='';o.onPick&&o.onPick(g)}
    btn.onclick=function(){setOpen(!st.open)};
    q.oninput=function(){st.q=q.value;list();ls.scrollTop=0};
    host.querySelectorAll('[data-f]').forEach(function(b){b.onclick=function(){st.f=b.dataset.f;host.querySelectorAll('[data-f]').forEach(function(x){x.setAttribute('aria-pressed',x===b)});list();ls.scrollTop=0}});
    ls.onclick=function(e){var it=e.target.closest('[data-g]');if(it)choose(it.dataset.g)};
    ls.onscroll=function(){st.top=ls.scrollTop};
    host.onkeydown=function(e){var its=ls.querySelectorAll('.egk-it:not(.no)');
      if(e.key==='Escape'&&st.open){e.stopPropagation();setOpen(false);btn.focus()}
      else if((e.key==='ArrowDown'||e.key==='ArrowUp')&&st.open&&its.length){e.preventDefault();hi=(hi+(e.key==='ArrowDown'?1:-1)+its.length)%its.length;its.forEach(function(x,i){x.classList.toggle('hi',i===hi)});its[hi].scrollIntoView({block:'nearest'})}
      else if(e.key==='Enter'&&st.open&&document.activeElement===q){e.preventDefault();var t=hi>=0?its[hi]:its[0];if(t)choose(t.dataset.g)}};
    if(st.open){list();ls.scrollTop=st.top}
    return{open:setOpen}}

  /* ---------- the vote card ---------- */
  function poll(host,o){var S=o.S,me=o.me,base=o.base||'',P=S.poll,v=S.votes||{},now=Date.now(),present=(o.present||S.members.filter(function(m){return !m.away})),
      left=Math.max(0,Math.ceil((P.ends-now)/1000)),f0=Math.max(0,Math.min(1,(P.ends-now)/(P.ends-P.id))),t={},by={};
    for(var k in v){t[v[k]]=(t[v[k]]||0)+1;var m=S.members.filter(function(x){return x.id===k})[0];if(m)(by[v[k]]=by[v[k]]||[]).push(m)}
    var opts=Object.keys(t).sort(function(a,b){return t[b]-t[a]});
    host.innerHTML='<div class="egk-poll" role="group" aria-label="Vote for the next game">'+
      '<div class="egk-ph2"><b>'+esc(o.title||'Vote for the next game')+'</b><span aria-live="off">'+left+'s</span></div>'+
      '<div class="egk-bar"><s style="--f0:'+f0.toFixed(3)+';animation-duration:'+Math.max(0,P.ends-now)+'ms"></s></div>'+
      '<div class="egk-who">'+present.map(function(m){var d=!!v[m.id];return '<span class="'+(d?'':'wait')+'"><i style="--c:'+m.col+'">'+esc((m.name||'?')[0])+'</i>'+esc(m.id===me?'You':m.name)+(d?' ✓':' …')+'</span>'}).join('')+'</div>'+
      (opts.length?'<div class="egk-opts">'+opts.map(function(g){var on=v[me]===g;return '<button type="button" class="egk-op'+(on?' on':'')+'" data-v="'+g+'" aria-pressed="'+on+'">'+thumb(g,base)+'<span class="egk-tx"><b>'+esc(name(g))+'</b><small>'+(on?'Your vote':'Tap to vote for this')+'</small></span>'+dots(by[g])+'<span class="egk-n">'+t[g]+'</span></button>'}).join('')+'</div>':'')+
      '<div class="egk-pk"></div>'+
      (o.canEnd&&opts.length?'<button type="button" class="egk-go" data-a="end">Start '+esc(name(lead.winner(S,present.map(function(m){return m.id}),o.leader)||opts[0]))+' now</button>':'')+
      (o.onClose?'<button type="button" class="egk-x" data-a="close">Not now</button>':'')+'</div>';
    host.querySelectorAll('[data-v]').forEach(function(b){b.onclick=function(){o.onVote(v[me]===b.dataset.v?null:b.dataset.v)}});
    picker(host.querySelector('.egk-pk'),{id:o.id||'poll',base:base,n:present.length,label:opts.length?'Something else?':'Pick a game to vote for',votes:by,value:null,onPick:function(g){o.onVote(g)},onBlocked:o.onBlocked});
    var x=host.querySelector('[data-a=close]');if(x)x.onclick=o.onClose;var e=host.querySelector('[data-a=end]');if(e)e.onclick=o.onEnd}

  /* ---------- the leader's vote rules ---------- */
  var VOTE_MS=30000;
  var lead={
    /* a vote from anyone; the first vote opens the poll */
    vote:function(S,id,g,now){now=now||Date.now();if(!S.poll||now>S.poll.ends){S.poll={id:now,ends:now+VOTE_MS};S.votes={}}if(g&&BY[g])S.votes[id]=g;else delete S.votes[id]},
    winner:function(S,ids,leader){var v=S.votes||{},t={},n=ids.length;for(var k in v)if(!fits(v[k],n))t[v[k]]=(t[v[k]]||0)+1;var best=0;for(var g in t)best=Math.max(best,t[g]);if(!best)return null;
      var top=Object.keys(t).filter(function(g){return t[g]===best});return top.indexOf(v[leader])>=0?v[leader]:top[Math.floor(Math.random()*top.length)]},
    /* closes the poll once everyone here has voted or time is up: returns {winner} (null winner when nobody voted) or null while open */
    check:function(S,ids,leader,now){now=now||Date.now();var P=S.poll;if(!P)return null;var v=S.votes||{},all=ids.length>0&&ids.every(function(i){return v[i]});
      if(!all&&now<P.ends)return null;var w=lead.winner(S,ids,leader);S.poll=null;S.votes={};return{winner:w}}};
  window.EGPartyUI={CAT:CAT,KINDS:KINDS,name:name,kind:kind,fits:fits,sub:sub,thumb:thumb,picker:picker,poll:poll,lead:lead,has:function(g){return !!BY[g]}};
})();
