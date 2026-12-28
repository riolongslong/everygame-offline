/* EveryGame Offline — friends: who is on, what they are playing, invitations to a party, and how you compare (owner's request).
   Nothing is sent until somebody turns Friends on. There are no accounts: this phone makes up a secret (eg.friends .k) and the server (api/friends.js) works its friend code out from that.
   The list lives here, on the phone. The server only remembers for a while what each phone last said about itself, so this says it all again every so often:
     f   friends {code: {n, av, id, ts, at, pc, pn, pk, hid, card, t added, both (they have me too), z times in a row they did not}}
     out people I have asked {code: {n, t, asked, tk}} · inn people who asked me · no people I said no to · done requests to take off the server's list
     iv  my invitations {code: [party, time, game]} · wv my waves {code: time} · got the last of each I was shown · tk the token in my link: whoever has it is let in without asking
   The server can be a second or two behind, so anything older than what we already know is ignored, and a friend is only dropped after being gone twice.
   The home page calls strip(), side() (the side panel) and hub(); the party sheets call row() and wire(). Banners go away by themselves: never something that has to be closed (owner's rule). */
(function(){
  if(window.EGFriends||window.top!==window)return;/* the shop opened over a game is a page inside it */
  var KEY='eg.friends',SRC=(document.currentScript&&document.currentScript.src||'shared/friends.js').replace(/friends\.js(\?.*)?$/,''),ROOT=SRC.replace(/shared\/$/,'');
  var game=document.documentElement.dataset.game||(location.pathname.split('/').slice(-2)[0]||''),hubPage=!/\/[a-z0-9]+\/(index\.html)?$/.test(location.pathname);if(hubPage)game='hub';
  var MIN=60000,ONLINE=110000,off=0,busy=false,again=false,lastSaid='',lastWrite=0,net='',views=[],hubApi=null,partyApi=null,sheet=null,V={},note='';
  function get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
  function put(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
  function db(){var d=get(KEY)||{};['f','out','iv','wv'].forEach(function(k){if(!d[k]||typeof d[k]!=='object')d[k]={}});['inn','no','done'].forEach(function(k){if(!Array.isArray(d[k]))d[k]=[]});if(!d.got)d.got={iv:{},wv:{}};return d}
  function save(d){put(KEY,d)}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function rnd(n){var a=new Uint8Array(n),s='',A='abcdefghijkmnpqrstuvwxyz23456789';crypto.getRandomValues(a);for(var i=0;i<n;i++)s+=A[a[i]&31]||'x';return s}
  function now(){return Date.now()+off}
  function on(){var d=get(KEY);return !!(d&&d.k)}
  function name(){return get('eg.name')||'Player'}
  function pretty(c){return c?c.slice(0,5)+'-'+c.slice(5):''}
  function tidy(s){return String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'')}
  function script(f,ok,then){if(ok())return then&&then();var s=document.createElement('script');s.src=SRC+f;s.onload=function(){then&&then()};(document.head||document.documentElement).appendChild(s)}
  function gname(g){return g==='hub'||!g?'the home screen':g==='shop'?'the shop':window.EGPartyUI?EGPartyUI.name(g):g.charAt(0).toUpperCase()+g.slice(1)}
  function party(){var p=get('eg.party');return p&&p.code&&p.S?p:null}
  function look(){try{if(window.EGS&&EGS.look)return EGS.look()}catch(e){}var w=get('rio-casino-v1')||{},t=w.tone||{},a=w.avatar||'rookie',p=['hat','specs','extra','neck'].map(function(k){var id=w[k];return !id||id==='none'?'':id+(t[id]!=null?t[id].toString(36):'')});return a==='me'?['me'].concat(p,[w.face||'']).join('.'):p.some(Boolean)?[a].concat(p).join('.'):a}

  /* ---------- what my friends may see ---------- */
  function card(){var D=get('eg.ach.defs')||{},U=get('eg.ach')||{},c={a:0,ag:{},ach:[],b:{},top:{}},all=[];
    Object.keys(U).forEach(function(g){var L=(D[g]||{}).l||[],n=0;Object.keys(U[g]).forEach(function(id){var a=L.filter(function(x){return x.id===id})[0];if(!a)return;n++;all.push([g,a.h?'A secret one':a.n,a.h?'':a.d,U[g][id]])});if(n)c.ag[g]=n;c.a+=n});
    c.ach=all.sort(function(a,b){return b[3]-a[3]}).slice(0,10);
    var kept=(get(KEY)||{}).mine||{};['w','g','s','sb','d','dn','b','top'].forEach(function(x){if(kept[x]!=null)c[x]=kept[x]});/* a page without the progress file still says what the last one knew */
    if(window.EGP)try{var p=EGP.profile(),s=get('eg.stats')||{};c.w=p.wins;c.g=p.gamesTried;c.s=p.streak.current;c.sb=p.streak.best;c.b=p.bests;c.d=p.today.filter(function(x){return x.done}).length;c.dn=p.today.length;p.mostPlayed.slice(0,4).forEach(function(g){c.top[g]=s[g].o||0})}catch(e){}
    return c}
  function mine(d){var p=party(),S=p&&p.S,m={n:name(),av:look(),id:get('eg.pid')||'',fr:Object.keys(d.f).concat(Object.keys(d.out)),iv:d.iv,wv:d.wv,card:card()};
    if(d.hid)m.hid=1;else{m.at=game;if(S){m.pc=p.code;m.pn=S.members.filter(function(x){return !x.away}).length;if(S.lock)m.pk=1}}return m}

  /* ---------- talking to the server ---------- */
  function sync(then){var d=db();if(!d.k||navigator.onLine===false){net='off';paint();return then&&then(null)}if(busy){again=again||[];if(then)again.push(then);return}busy=true;
    var t=now(),ask=[];Object.keys(d.iv).forEach(function(c){if(t-d.iv[c][1]>10*MIN)delete d.iv[c]});Object.keys(d.out).forEach(function(c){var o=d.out[c];if(t-o.t>30*864e5)delete d.out[c];else if(!o.asked||t-o.asked>3*36e5)ask.push({c:c,tk:o.tk||''})});save(d);
    var me=mine(d);if(window.EGP){d.mine=me.card;save(d)}var said=JSON.stringify(me),quiet=said===lastSaid&&Date.now()-lastWrite<50000;
    fetch(window.EGFRIENDS||location.origin+'/api/friends',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({k:d.k,me:me,fr:me.fr,ask:ask.slice(0,5),done:d.done,q:quiet?1:0}),signal:window.AbortSignal&&AbortSignal.timeout?AbortSignal.timeout(12000):undefined/* a request that hangs must not stop the next */})
      .then(function(r){if(!r.ok)throw r.status;return r.json()}).then(function(r){off=r.now-Date.now();net='';if(!quiet){lastSaid=said;lastWrite=Date.now()}took(r,ask);return r},function(){net='off';return null})
      .then(function(r){busy=false;paint();then&&then(r);if(again){var q=again;again=false;sync(function(x){q.forEach(function(f){f(x)})})}})}
  function took(r,ask){var d=db(),t=now(),news=[];d.code=r.code;
    d.done=d.done.filter(function(c){return r.rq.some(function(q){return q.c===c})});
    ask.forEach(function(a){if(d.out[a.c]&&a.c in r.ask){if(r.ask[a.c]===null)d.out[a.c].nobody=1;else{d.out[a.c].asked=t;d.out[a.c].n=r.ask[a.c];delete d.out[a.c].nobody}}});
    r.rq.forEach(function(q){if(d.done.indexOf(q.c)>=0||d.f[q.c]||q.c===r.code)return;
      if(d.out[q.c]||q.tk&&d.tk&&(q.tk===d.tk[0]||q.tk===d.tk[2])){delete d.out[q.c];d.f[q.c]={n:q.n,av:q.av,t:t};d.done.push(q.c);news.push({k:'yes',c:q.c});again=again||[];return}
      if(d.no.indexOf(q.c)>=0){d.done.push(q.c);return}var o=d.inn.filter(function(x){return x.c===q.c})[0];if(o){o.n=q.n;o.av=q.av}else{d.inn.push({c:q.c,n:q.n,av:q.av,t:q.t});news.push({k:'ask',c:q.c})}});
    Object.keys(r.fr).forEach(function(c){var x=r.fr[c],f=d.f[c];if(x===null)return;
      if(x===0){if(f&&f.both){f.z=(f.z||0)+1;if(f.z>=3)delete d.f[c]}return}
      if(d.out[c]&&!f){f=d.f[c]={t:t};delete d.out[c];news.push({k:'yes',c:c})}if(!f)return;f.both=1;delete f.z;
      if(x.hid){f.hid=1;f.ts=0;f.at='';delete f.pc}else{if(!f.hid&&f.ts&&x.ts<f.ts)return;delete f.hid;['ts','at','pc','pn','pk'].forEach(function(k){if(x[k]==null)delete f[k];else f[k]=x[k]})}
      f.n=x.n;f.av=x.av;f.id=x.id;f.card=x.card;
      if(x.iv&&x.iv[1]>(d.got.iv[c]||0)&&t-x.iv[1]<10*MIN){d.got.iv[c]=x.iv[1];f.inv=x.iv;var p=party();if(!p||p.code!==x.iv[0])news.push({k:'inv',c:c})}else if(!x.iv)delete f.inv;
      if(x.wv>(d.got.wv[c]||0)){d.got.wv[c]=x.wv;if(t-x.wv<12*36e5)news.push({k:'wave',c:c})}});
    save(d);news.forEach(tell);nextAt=Math.min(nextAt,Date.now()+pace())/* the first friend has just arrived: look more often from now on */}
  /* while the page is on screen: often on the home page, now and then in a game, rarely with nobody to look for. Nothing when it is hidden */
  var nextAt=0,eager=0;function pace(){var d=db(),some=Date.now()<eager/* a link has just been sent: somebody may be about to answer */||Object.keys(d.f).length+Object.keys(d.out).length;return sheet?10000:hubPage?(some?15000:60000):some?20000:120000}
  setInterval(function(){if(document.hidden||!on())return;if(Date.now()>=nextAt){nextAt=Date.now()+pace();sync()}},1000);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)nextAt=Math.min(nextAt,Date.now()+400)});addEventListener('online',function(){nextAt=0});
  addEventListener('storage',function(e){if(e.key===KEY)paint()});
  function soon(){nextAt=Date.now()+pace();sync()}

  /* ---------- doing things ---------- */
  function turnOn(){var d=db();if(!d.k){d.k=rnd(40);d.tk=[rnd(8),Date.now(),''];d.on=Date.now()}if(d.next){var n=d.next;delete d.next;if(n.c!==d.code&&!d.f[n.c])d.out[n.c]={n:n.n||'',t:now(),tk:n.tk}}save(d);soon()}
  function add(c,tk,n){c=tidy(c);var d=db();if(!/^[A-Z0-9]{10}$/.test(c))return 'Friend codes are ten letters and numbers.';if(c===d.code)return 'That\'s your own code. Send it to a friend.';if(d.f[c])return d.f[c].n+' is already your friend.';
    d.no=d.no.filter(function(x){return x!==c});if(d.inn.some(function(x){return x.c===c})){save(d);accept(c);return ''}d.out[c]={n:n||'',t:now(),tk:tk||''};save(d);soon();return ''}
  function accept(c){var d=db(),q=d.inn.filter(function(x){return x.c===c})[0]||{};d.inn=d.inn.filter(function(x){return x.c!==c});delete d.out[c];d.f[c]={n:q.n||'Player',av:q.av||'',id:q.id,t:now()};if(d.done.indexOf(c)<0)d.done.push(c);save(d);if(q.id&&partyApi)partyApi.send({k:'yes',to:q.id,c:d.code,n:name(),av:look()});soon();paint()}
  function refuse(c){var d=db();d.inn=d.inn.filter(function(x){return x.c!==c});if(d.no.indexOf(c)<0)d.no.push(c);d.no=d.no.slice(-100);if(d.done.indexOf(c)<0)d.done.push(c);save(d);soon();paint()}
  function drop(c){var d=db();delete d.f[c];delete d.out[c];delete d.iv[c];delete d.wv[c];save(d);soon();paint()}
  function wave(c){var d=db();if(now()-(d.wv[c]||0)<MIN)return false;d.wv[c]=Math.floor(now());save(d);soon();return true}
  function link(kind){var d=db();if(!d.tk||Date.now()-d.tk[1]>7*864e5){d.tk=[rnd(8),Date.now(),d.tk?d.tk[0]:''];save(d)}return ROOT+'?friend='+d.code+'&t='+d.tk[0]+'&n='+encodeURIComponent(name())}
  function share(title,text,url,said){if(navigator.share)navigator.share({title:title,text:text,url:url}).catch(function(){});else if(navigator.clipboard)navigator.clipboard.writeText(text+': '+url).then(function(){say(said||'Link copied.')},function(){say(url)})}
  /* into a party: mine if I am in one, otherwise a new one (only the home page can start one, and only the home page offers it) */
  function invite(c){var p=party();if(!p&&hubApi){hubApi.create();p=party()}if(!p)return 'Start a party from the home screen first.';if(p.S.lock)return 'Your party is locked. The leader can unlock it.';
    var d=db();d.iv[c]=[p.code,Math.floor(now()),game];save(d);soon();paint();return ''}
  function join(code){if(hubApi){shut();hubApi.join(code)}else location.href=ROOT+'index.html?party='+code}
  function partyLink(){var p=party();return p?ROOT+'?party='+p.code:''}

  /* ---------- people in my party: asking there and then ---------- */
  function wire(o){partyApi=o}
  function askMember(m){if(!on())turnOn();var d=db(),go=function(){var d=db();if(!d.code)return;partyApi&&partyApi.send({k:'ask',to:m.id,c:d.code,n:name(),av:look()});say('Asked '+m.name+'.');d.pid=d.pid||{};d.pid[m.id]=Date.now();save(d);paint()};if(d.code)go();else sync(go)}
  function heard(x,from){if(!x||x.to!==get('eg.pid')||!/^[A-Z0-9]{10}$/.test(x.c))return;var d=db();
    if(x.k==='ask'){if(d.no.indexOf(x.c)>=0&&!(d.pid||{})[from]||d.f[x.c])return;var q=d.inn.filter(function(y){return y.c===x.c})[0];if(!q)d.inn.push(q={c:x.c});q.n=String(x.n||'Player').slice(0,16);q.av=String(x.av||'').slice(0,110);q.id=from;q.t=now();save(d);if((d.pid||{})[from]){yes(x.c)}else tell({k:'ask',c:x.c,now:1})}
    if(x.k==='yes'&&(d.pid||{})[from]&&!d.f[x.c]){d.f[x.c]={n:String(x.n||'Player').slice(0,16),av:String(x.av||'').slice(0,110),id:from,t:now()};delete d.pid[from];save(d);soon();tell({k:'yes',c:x.c})}}
  function yes(c){if(!on()){turnOn();sync(function(){accept(c)})}else accept(c)}
  function byId(id){var d=db();return Object.keys(d.f).filter(function(c){return d.f[c].id&&d.f[c].id===id})[0]||null}
  /* what a party list says about somebody: friend, asked, or can be asked */
  function member(id){return byId(id)?'friend':((db().pid||{})[id]||0)>Date.now()-10*MIN?'asked':'ask'}

  /* ---------- faces and little things ---------- */
  function people(){script('heads.js',function(){return !!window.HK},function(){script('people.js',function(){return !!window.EGPEOPLE},paint)});script('partyui.js',function(){return !!window.EGPartyUI},paint)}
  function face(av,n){return av&&window.EGPEOPLE&&EGPEOPLE.has(av)?'<img src="'+EGPEOPLE.url(av)+'" alt="">':'<span>'+esc((n||'?').charAt(0).toUpperCase())+'</span>'}
  function live(f){return !f.hid&&f.ts&&now()-f.ts<ONLINE}
  function ago(t){var m=Math.floor((now()-t)/MIN);if(m<2)return 'just now';if(m<60)return m+' minutes ago';var h=Math.floor(m/60);if(h<24)return h+(h===1?' hour ago':' hours ago');var y=Math.floor(h/24);return y===1?'yesterday':y<31?y+' days ago':'a while ago'}
  function doing(f){if(!live(f))return f.both?f.ts?'Last on '+ago(f.ts):'Not on right now':'Waiting for their phone';var p=party();if(f.pc&&p&&p.code===f.pc)return 'In your party';return (f.at&&f.at!=='hub'?(f.at==='shop'?'In ':'Playing ')+gname(f.at):'On the home screen')+(f.pc&&f.pn>1?' · party of '+f.pn:'')}
  function order(d){return Object.keys(d.f).sort(function(a,b){var x=d.f[a],y=d.f[b];return (live(y)?1:0)-(live(x)?1:0)||(live(x)?x.n.localeCompare(y.n):(y.ts||0)-(x.ts||0))})}
  function invited(d,c){var p=party();return !!(p&&d.iv[c]&&d.iv[c][0]===p.code&&now()-d.iv[c][1]<10*MIN)}
  function joinable(f){var p=party();return live(f)&&f.pc&&!f.pk&&f.pn>1&&!(p&&p.code===f.pc)}
  function act(d,c){var f=d.f[c],p=party();if(f.pc&&p&&p.code===f.pc&&live(f))return '';if(f.inv&&now()-f.inv[1]<10*MIN&&!(p&&p.code===f.inv[0]))return '<button class="b hot" data-join="'+esc(f.inv[0])+'">Join</button>';if(joinable(f)&&!p)return '<button class="b" data-join="'+esc(f.pc)+'">Join</button>';if(invited(d,c))return '<em class="ok">Invited</em>';return live(f)?'<button class="b" data-inv="'+c+'">Invite</button>':''}

  /* ---------- banners ---------- */
  var Q=[],ban=null,banT;
  function tell(x){if(x.k==='ask'&&!hubPage&&!x.now)return;/* somebody wanting to be friends can wait until the game is over */if(!Q.some(function(y){return y.k===x.k&&y.c===x.c}))Q.push(x);people();pump()}
  function pump(){if(ban||!Q.length)return;if(!document.body||document.hidden){setTimeout(pump,800);return}var x=Q.shift(),d=db(),f=d.f[x.c]||d.inn.filter(function(y){return y.c===x.c})[0];if(!f)return pump();
    if(sheet&&x.k!=='inv'){paint();if(x.k==='wave')say(f.n+' waved at you 👋');if(x.k==='yes')say(f.n+' is now your friend.');return pump()}
    var n='<b>'+esc(f.n)+'</b>',T={ask:[n+' wants to be friends','<button class="b" data-y>Accept</button>'],yes:[n+' is now your friend',''],wave:[n+' waved at you 👋','<button class="b" data-w>Wave back</button>'],inv:[n+' wants you in a party'+(f.inv&&f.inv[2]&&f.inv[2]!=='hub'?', playing '+esc(gname(f.inv[2])):''),'<button class="b hot" data-j>Join</button>']}[x.k];
    var h=document.createElement('div');h.style.cssText='all:initial;position:fixed;left:0;right:0;top:0;z-index:2147483005;pointer-events:none';h.id='egfBan';var r=h.attachShadow({mode:'open'});r.innerHTML='<style>'+CSS+'</style><div class="ban" role="status"><i class="fc">'+face(f.av,f.n)+'</i><span>'+T[0]+'</span>'+T[1]+'</div>';document.body.appendChild(h);ban=h;
    var gone=function(){clearTimeout(banT);if(ban===h){h.remove();ban=null;setTimeout(pump,300)}};banT=setTimeout(gone,x.k==='inv'?15000:x.k==='yes'?4500:8000);
    ['pointerdown','touchstart','mousedown'].forEach(function(k){h.addEventListener(k,function(e){e.stopPropagation()})});
    r.querySelector('.ban').onclick=function(e){e.stopPropagation();var b=e.target.closest('button');if(b){if('y' in b.dataset)yes(x.c);if('w' in b.dataset)wave(x.c);if('j' in b.dataset&&f.inv)join(f.inv[0])}gone()}}
  var sayT;function say(t){note=t;if(sheet){var o=sheet.root.querySelector('.say');if(o){o.textContent=t;o.classList.add('on');clearTimeout(sayT);sayT=setTimeout(function(){note='';o.classList.remove('on')},3200)}}else if(hubApi)hubApi.say(t);else if(partyApi&&partyApi.say)partyApi.say(t)}

  /* ---------- the sheet ---------- */
  var CSS='*{box-sizing:border-box}.o{position:fixed;inset:0;background:rgba(5,6,12,.72);display:flex;align-items:flex-end;justify-content:center;font:15px/1.4 Figtree,system-ui,-apple-system,sans-serif;color:#f1eee8;overscroll-behavior:contain}.in{position:relative;width:min(560px,100%);height:min(94dvh,900px);background:#17151f;border-radius:22px 22px 0 0;display:flex;flex-direction:column;overflow:hidden}.sc{overflow:auto;padding:4px 18px calc(24px + env(safe-area-inset-bottom,0px));flex:1;overscroll-behavior:contain}@media (min-width:700px){.o{align-items:center}.in{border-radius:22px;height:min(86vh,820px)}}\
button{font:inherit;color:inherit}.hd{display:flex;align-items:center;gap:8px;padding:14px 12px 10px 18px}.hd h2{margin:0;font:900 24px/1.1 Figtree,system-ui,sans-serif;letter-spacing:-.02em;flex:1;min-width:0}.x{all:unset;cursor:pointer;width:42px;height:42px;display:grid;place-items:center;border-radius:12px;color:#a7a19b;font-size:18px;flex:none}.x:hover{color:#fff}.bk{margin-left:-10px}button:focus-visible,input:focus-visible{outline:3px solid #fff;outline-offset:2px}\
h3{margin:24px 0 8px;font:800 13px/1.2 Figtree,system-ui,sans-serif;color:#b3adba}h3 em{font-style:normal;color:#7cf0c5}p{margin:0;color:#c9c4bd;font-size:14px}\
.b{all:unset;box-sizing:border-box;cursor:pointer;flex:none;padding:0 16px;min-height:40px;display:inline-flex;align-items:center;justify-content:center;border-radius:12px;font-weight:800;font-size:14.5px;background:#7cf0c5;color:#06251a;text-align:center}.b.hot{background:#ff5fa2;color:#1a0b14}.b.alt{background:rgba(255,255,255,.1);color:#f1eee8}.b.big{min-height:50px;font-size:16px;width:100%}.b[disabled]{opacity:.45;cursor:default}.ok{font-style:normal;font-weight:800;color:#7cf0c5;font-size:14px;flex:none}\
.fc{position:relative;flex:none;width:48px;height:48px;border-radius:15px;background:#2c2839;display:grid;place-items:center;font-style:normal;font-weight:900;font-size:20px;color:#cfc8dc}.fc img{width:92%;height:92%;object-fit:contain;image-rendering:pixelated}.fc.on::after{content:"";position:absolute;right:-3px;bottom:-3px;width:13px;height:13px;border-radius:50%;background:#3ddc97;border:3px solid #17151f}.fc.no{opacity:.6}\
.r{display:flex;align-items:center;gap:12px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.07)}.r:last-child{border:0}.r .w{all:unset;box-sizing:border-box;cursor:pointer;flex:1;min-width:0;display:flex;align-items:center;gap:12px;border-radius:12px}.r .t{min-width:0;flex:1}.t b{display:block;font-size:16px;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.t small{display:block;color:#aaa4b0;font-size:13.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.live .t small{color:#7cf0c5}\
.me{display:grid;gap:12px;background:#0f0d15;border-radius:18px;padding:14px;margin-top:4px}.me .l{display:flex;align-items:center;gap:12px}.code{font:800 21px/1.1 ui-monospace,Menlo,monospace;letter-spacing:.06em;color:#7cf0c5;white-space:nowrap}.me small{color:#aaa4b0;font-size:13px}.two{display:flex;gap:8px}.two>*{flex:1}\
.tg{all:unset;cursor:pointer;display:flex;align-items:center;gap:9px;font-size:13.5px;font-weight:700;color:#c9c4bd;flex:none}.tg i{width:44px;height:26px;border-radius:99px;background:rgba(255,255,255,.18);position:relative;transition:background .2s}.tg i::after{content:"";position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:transform .2s}.tg[aria-checked=true] i{background:#3ddc97}.tg[aria-checked=true] i::after{transform:translateX(18px)}\
input{font:600 16px Figtree,system-ui,sans-serif;color:#f1eee8;background:#0d0d10;border:1px solid rgba(255,255,255,.2);border-radius:12px;padding:0 14px;height:48px;min-width:0;width:100%}.two input{flex:2}.two .b{min-height:48px}.err{color:#ffb3a7;margin-top:8px;font-weight:600}\
.say{position:absolute;left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));transform:translate(-50%,20px);background:#f1eee8;color:#17151f;font-weight:800;font-size:14px;padding:10px 16px;border-radius:12px;opacity:0;pointer-events:none;transition:.2s;max-width:88%;text-align:center}.say.on{opacity:1;transform:translate(-50%,0)}\
.hero{display:flex;align-items:center;gap:16px;padding:16px;border-radius:20px;background:radial-gradient(120% 140% at 15% 0,#5b46a8,#2a2146 60%,#1f1a30)}.hero .fc{width:96px;height:96px;border-radius:24px;background:rgba(255,255,255,.12);font-size:40px}.hero .fc.on::after{border-color:#3a2e66;width:17px;height:17px}.hero b{display:block;font:900 26px/1.1 Figtree,system-ui,sans-serif;letter-spacing:-.02em;overflow-wrap:anywhere}.hero small{display:block;margin-top:5px;font-size:14.5px;color:#d9d2ea}.hero.live small{color:#8ff5cf}\
.cmp{display:grid;grid-template-columns:1fr auto 1fr;align-items:stretch}.cmp i{padding-inline:12px!important}.cmp>*{display:grid;align-items:center;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.07)}.cmp span{font-weight:800;font-size:19px;font-variant-numeric:tabular-nums;color:#8f8996}.cmp span.up{color:#fff}.cmp span.up.y{color:#7cf0c5}.cmp span.up.t{color:#ff9ecf}.cmp span:nth-child(3n){text-align:right}.cmp i{font-style:normal;color:#b3adba;font-size:13.5px;text-align:center}.cmp .h{font-size:14px;color:#f1eee8}\
.vs{all:unset;box-sizing:border-box;cursor:pointer;width:100%;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:10px;margin-top:14px;padding:14px 16px;border-radius:16px;background:linear-gradient(100deg,rgba(124,240,197,.24),rgba(124,240,197,.05) 48%,rgba(255,95,162,.05) 52%,rgba(255,95,162,.26))}.vs b{font:900 32px/1 Figtree,system-ui,sans-serif;font-variant-numeric:tabular-nums}.vs span{font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.vs span:last-of-type{text-align:right}.vs small{grid-column:1/4;text-align:center;color:#cfc8d8;font-size:13px}\
.a{display:flex;gap:12px;align-items:center;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.07)}.a:last-child{border:0}.a .th{flex:none;width:56px;height:36px;border-radius:9px;overflow:hidden;background:#2c2839;display:grid;place-items:center;font-size:19px;font-style:normal}.a .th img{width:100%;height:100%;object-fit:cover}.a .t{flex:1;min-width:0}.a .t b{font-size:15px;white-space:normal}.a .t small{white-space:normal}\
.lnk{all:unset;cursor:pointer;display:block;margin:26px auto 0;padding:10px 14px;font-weight:700;font-size:14px;color:#a7a19b;text-align:center}.lnk:hover{color:#fff}.intro{display:grid;gap:14px;padding-top:6px}.intro .big1{font:900 27px/1.12 Figtree,system-ui,sans-serif;letter-spacing:-.025em;color:#fff}.faces{display:flex;justify-content:center;gap:0;padding:18px 0 6px}.faces .fc{width:84px;height:84px;border-radius:26px;margin:0 -7px;border:4px solid #17151f}.faces .fc:nth-child(2){transform:translateY(-10px);z-index:1}.card{background:#0f0d15;border-radius:18px;padding:14px;display:grid;gap:10px;margin-top:14px}label{display:grid;gap:7px;font-weight:700;font-size:14px;color:#c9c4bd}\
.ban{pointer-events:auto;cursor:pointer;margin:calc(env(safe-area-inset-top,0px) + 10px) auto 0;width:fit-content;max-width:min(430px,calc(100vw - 20px));display:flex;align-items:center;gap:11px;background:#211d2d;color:#f1eee8;border:1px solid rgba(255,255,255,.16);border-radius:18px;padding:8px 10px 8px 8px;font:600 14.5px/1.3 Figtree,system-ui,-apple-system,sans-serif;box-shadow:0 12px 34px rgba(0,0,0,.5);animation:dn .25s ease}.ban .fc{width:40px;height:40px;border-radius:12px}.ban span{padding-right:4px}.ban .b{min-height:38px}@keyframes dn{from{transform:translateY(-30px);opacity:0}}@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}\
.pr{display:flex;gap:8px;overflow-x:auto;padding:4px 0 2px;scrollbar-width:none}.pr button{all:unset;box-sizing:border-box;cursor:pointer;flex:none;display:flex;align-items:center;gap:8px;padding:5px 12px 5px 5px;border-radius:14px;background:rgba(255,255,255,.08);font:700 14px Figtree,system-ui,sans-serif;color:#f1eee8}.pr .fc{width:34px;height:34px;border-radius:10px;font-size:15px}.pr em{font-style:normal;font-weight:800;font-size:13px;color:#7cf0c5}.pr .fc.on::after{width:10px;height:10px;border-color:#2a2633}';
  function thumb(g){return window.EGPartyUI&&EGPartyUI.has(g)?EGPartyUI.thumb(g,hubPage?'':'../'):'🏆'}
  function achRow(a,who){return '<div class="a"><i class="th">'+thumb(a[0])+'</i><div class="t"><b>'+(who?esc(who)+': ':'')+esc(a[1])+'</b><small>'+esc((a[2]?a[2]+(/[.!?]$/.test(a[2])?' ':'. '):''))+esc(gname(a[0]))+', '+ago(a[3])+'</small></div></div>'}
  function row(d,c){var f=d.f[c],l=live(f);return '<div class="r'+(l?' live':'')+'"><button class="w" data-who="'+c+'" aria-label="'+esc(f.n)+', '+esc(doing(f))+'"><i class="fc'+(l?' on':' no')+'">'+face(f.av,f.n)+'</i><span class="t"><b>'+esc(f.n)+'</b><small>'+esc(doing(f))+'</small></span></button>'+act(d,c)+'</div>'}
  function addBox(){return '<div class="card"><p>Send your link, or type a friend\'s code.</p><button class="b big" data-a="share">Send my link</button><div class="two"><input id="fc" maxlength="14" placeholder="Their code" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="A friend\'s code" value="'+esc(V.code||'')+'"><button class="b alt" data-a="add">Add</button></div>'+(V.err?'<p class="err" role="alert">'+esc(V.err)+'</p>':'')+'</div>'}
  function intro(){var d=db(),n=d.next;return '<div class="intro"><div class="faces"><i class="fc">'+face('fox','F')+'</i><i class="fc on">'+face(look(),name())+'</i><i class="fc">'+face('bot','B')+'</i></div><p class="big1">'+(n?esc(n.n||'Somebody')+' wants to be friends on EveryGame':'See who\'s on, and get a game going')+'</p><p>Get your friends together in one tap, wave at them, and see who has the better record.</p><label>Your name<input id="fn" maxlength="16" autocomplete="nickname" placeholder="e.g. Sam" value="'+esc(get('eg.name')||'')+'"></label>'+(V.err?'<p class="err" role="alert">'+esc(V.err)+'</p>':'')+'<button class="b big" data-a="on">'+(n?'Turn on Friends and say yes':'Turn on Friends')+'</button><p>Only friends you\'ve accepted can see you: your name and character, when you\'re on, what you\'re playing, and your scores and achievements. There\'s no chat, and you can hide whenever you like.</p>'+safari()+'</div>'}
  /* on an iPhone the browser and the app on the Home Screen keep separate saves, so a link opened in the browser would make a second person */
  function safari(){var d=db();if(!d.next||navigator.standalone!==false)return '';return '<div class="card"><p><b style="color:#fff">Got EveryGame on your Home Screen?</b> Open it there instead, press Friends and type this code:</p><span class="code">'+esc(pretty(d.next.c))+'</span></div>'}
  function main(){var d=db(),L=order(d),up=L.filter(function(c){return live(d.f[c])}),dn=L.filter(function(c){return !live(d.f[c])}),p=party(),h='';
    h+='<div class="me"><div class="l"><i class="fc on">'+face(look(),name())+'</i><div class="t" style="flex:1;min-width:0"><b>'+esc(name())+'</b><small>'+(d.hid?'Friends see you as offline':'Friends can see you\'re on')+'</small></div><button class="tg" role="switch" aria-checked="'+(!d.hid)+'" data-a="hid" aria-label="Show my friends when I\'m on"><i></i></button></div><div class="l" style="justify-content:space-between"><div><small>Your friend code</small><div class="code">'+(d.code?esc(pretty(d.code)):'…')+'</div></div><button class="b alt" data-a="copy"'+(d.code?'':' disabled')+'>Copy</button></div></div>';
    if(net==='off')h+='<p style="margin-top:12px">'+(navigator.onLine===false?'You\'re offline, so this is how things were last time.':'Can\'t reach Friends right now. Trying again…')+'</p>';
    if(d.inn.length)h+='<h3>Wants to be friends</h3>'+d.inn.map(function(q){return '<div class="r"><i class="fc">'+face(q.av,q.n)+'</i><span class="t"><b>'+esc(q.n)+'</b></span><button class="b alt" data-no="'+q.c+'">No</button><button class="b" data-yes="'+q.c+'">Accept</button></div>'}).join('');
    if(up.length)h+='<h3>On now <em>'+up.length+'</em></h3>'+up.map(function(c){return row(d,c)}).join('');
    if(!L.length)h+='<h3>Add your first friend</h3>'+addBox();
    if(dn.length)h+='<h3>'+(up.length?'Not on right now':'Friends')+'</h3>'+dn.map(function(c){return row(d,c)}).join('');
    var W=Object.keys(d.out);if(W.length)h+='<h3>Asked</h3>'+W.map(function(c){var o=d.out[c];return '<div class="r"><i class="fc no">'+face('',o.n||'?')+'</i><span class="t"><b>'+esc(o.n||pretty(c))+'</b><small>'+(o.nobody?'Nobody found with that code yet':'Waiting for a yes')+'</small></span><button class="b alt" data-un="'+c+'">Take back</button></div>'}).join('');
    var N=[];L.forEach(function(c){((d.f[c].card||{}).ach||[]).forEach(function(a){if(now()-a[3]<14*864e5)N.push([a,d.f[c].n])})});N.sort(function(a,b){return b[0][3]-a[0][3]});if(N.length)h+='<h3>What they\'ve been up to</h3>'+N.slice(0,8).map(function(x){return achRow(x[0],x[1])}).join('');
    if(L.length)h+='<h3>Add a friend</h3>'+addBox();return h}
  var BEST={'2048':'2048 best score',hotspot:'Hotspot best score',perfectseason:'Perfect Season best',spinxi:'Spin XI best',fiver:'Fiver best streak',twisty:'Twisty best streak'};
  function profile(c){var d=db(),f=d.f[c];if(!f){V.who=null;return main()}var l=live(f),k=f.card||{},m=card(),p=party(),h='<div class="hero'+(l?' live':'')+'"><i class="fc'+(l?' on':'')+'">'+face(f.av,f.n)+'</i><div style="min-width:0"><b>'+esc(f.n)+'</b><small>'+esc(doing(f))+'</small></div></div>',A=act(d,c);
    h+='<div class="two" style="margin-top:12px">'+(A||(l?'':'<button class="b" data-text="'+c+'">Send a party link</button>'))+'<button class="b alt" data-wave="'+c+'"'+(now()-(d.wv[c]||0)<MIN?' disabled>Waved':'>Wave 👋')+'</button></div>';
    var s=f.id&&window.EGStats?EGStats.sum(f.id):null;if(s&&s.n)h+='<button class="vs" data-vs="'+esc(f.id)+'"><span>You</span><b>'+s.w+' – '+s.l+'</b><span>'+esc(f.n)+'</span><small>In parties together. See every game ›</small></button>';
    var R=[['Achievements',m.a,k.a],['Wins',m.w,k.w],['Games tried',m.g,k.g],['Daily streak',m.s,k.s],['Best daily streak',m.sb,k.sb]];Object.keys(BEST).forEach(function(g){var a=(m.b||{})[g]||0,b=(k.b||{})[g]||0;if(a&&b)R.push([BEST[g],a,b])});
    var nf=function(v){return (v||0).toLocaleString('en-GB')};h+='<h3>How you compare</h3><div class="cmp"><span class="h">You</span><i></i><span class="h">'+esc(f.n)+'</span>'+R.map(function(r){var a=r[1]||0,b=r[2]||0;return '<span class="'+(a>b?'up y':a===b?'up':'')+'">'+nf(a)+'</span><i>'+r[0]+'</i><span class="'+(b>a?'up t':a===b?'up':'')+'">'+nf(b)+'</span>'}).join('')+'</div>';
    if(k.d)h+='<p style="margin-top:12px">'+(l||f.ts&&new Date(f.ts).toDateString()===new Date().toDateString()?esc(f.n)+' has done '+k.d+(k.d===1?' daily puzzle':' daily puzzles')+' today.':'')+'</p>';
    if((k.ach||[]).length)h+='<h3>Latest achievements</h3>'+k.ach.slice(0,V.all?10:4).map(function(a){return achRow(a)}).join('')+(k.ach.length>4&&!V.all?'<button class="lnk" style="margin-top:6px" data-a="all">Show more</button>':'');
    var T=Object.keys(k.top||{});if(T.length)h+='<h3>Plays the most</h3>'+T.map(function(g){return '<div class="a"><i class="th">'+thumb(g)+'</i><div class="t"><b>'+esc(gname(g))+'</b>'+((k.ag||{})[g]?'<small>'+k.ag[g]+(k.ag[g]===1?' achievement':' achievements')+'</small>':'')+'</div></div>'}).join('');
    return h+(V.sure?'<div class="card"><p>Remove '+esc(f.n)+'? You won\'t see each other any more. They aren\'t told.</p><div class="two"><button class="b alt" data-a="keep">Keep</button><button class="b hot" data-del="'+c+'">Remove</button></div></div>':'<button class="lnk" data-a="sure">Remove friend</button>')}
  function draw(){if(!sheet)return;var r=sheet.root,o=r.querySelector('.in'),who=V.who&&db().f[V.who],html=!on()?intro():who?profile(V.who):main();if(html===sheet.html)return;sheet.html=html;
    var sc=r.querySelector('.sc'),y=sc?sc.scrollTop:0,ae=r.activeElement,keep=ae&&ae.id,val=ae&&ae.value,at=ae&&ae.selectionStart,lab=ae&&!keep&&JSON.stringify(Object.assign({},ae.dataset));
    o.innerHTML='<div class="hd">'+(who?'<button class="x bk" data-a="back" aria-label="Back to friends">‹</button>':'')+'<h2>'+(who?'':'Friends')+'</h2><button class="x" data-a="x" aria-label="Close">✕</button></div><div class="sc">'+html+'</div><div class="say'+(note?' on':'')+'" role="status">'+esc(note)+'</div>';
    r.querySelector('.sc').scrollTop=sheet.top?0:y;sheet.top=false;if(keep){var e=r.getElementById(keep);if(e){e.value=val;e.focus();try{e.setSelectionRange(at,at)}catch(x){}}}else if(lab)[].some.call(r.querySelectorAll('button'),function(b){if(JSON.stringify(Object.assign({},b.dataset))===lab){b.focus({preventScroll:true});return true}})}
  function click(e){var b=e.target.closest('button');if(!b){if(e.target.classList.contains('o'))shut();return}var x=b.dataset,r=sheet.root,q=function(s){return r.querySelector(s)};
    if(x.who){V={who:x.who};sheet.top=true}
    if(x.yes)accept(x.yes);if(x.no)refuse(x.no);if(x.un)drop(x.un);if(x.del){drop(x.del);V={};sheet.top=true}
    if(x.join){join(x.join);return}
    if(x.inv){var n=db().f[x.inv].n,w=invite(x.inv);say(w||'Invited '+n+'.')}
    if(x.text){var no=invite(x.text);if(no)say(no);else share('EveryGame party','Join my EveryGame party',partyLink(),'Link copied. Send it to them.')}
    if(x.wave){if(wave(x.wave))say('Waved.')}
    if(x.vs){EGStats.open(x.vs);return}
    var a=x.a;if(a==='x'){shut();return}if(a==='back'){V={};sheet.top=true}if(a==='all')V.all=1;if(a==='sure')V.sure=1;if(a==='keep')V.sure=0;
    if(a==='hid'){var d=db();d.hid=!d.hid;if(!d.hid)delete d.hid;save(d);soon()}
    if(a==='copy'||a==='share')eager=Date.now()+10*MIN;if(a==='copy'&&navigator.clipboard)navigator.clipboard.writeText(pretty(db().code)).then(function(){say('Code copied.')},function(){});
    if(a==='share'&&db().code)share('Friends on EveryGame','Be my friend on EveryGame. My code is '+pretty(db().code),link());
    if(a==='add'){V.code=q('#fc').value;V.err=add(V.code);if(!V.err){V.code='';q('#fc').value='';var c0=tidy(x.c||'');say('Looking for them…');sync(function(){var d=db(),bad=Object.keys(d.out).filter(function(c){return d.out[c].nobody&&!d.out[c].tk})[0];if(bad){delete d.out[bad];save(d);V.err='Nobody has the code '+pretty(bad)+'. Check it with them.';paint()}else say('Asked. You\'ll see them here once they say yes.')})}}
    if(a==='on'){var nm=q('#fn').value.trim().slice(0,16);if(!nm)V.err='Type your name first.';else{V.err='';put('eg.name',nm);turnOn();if(hubApi&&hubApi.named)hubApi.named(nm)}}
    paint()}
  function open(who){if(sheet)shut();people();V={who:who||null};var h=document.createElement('div');h.id='egf';h.style.cssText='all:initial;position:relative;z-index:2147483004';document.body.appendChild(h);var r=h.attachShadow({mode:'open'});r.innerHTML='<style>'+CSS+'</style><div class="o" role="dialog" aria-modal="true" aria-label="Friends"><div class="in" tabindex="-1" style="outline:0"></div></div>';
    sheet={h:h,root:r,was:document.activeElement};r.querySelector('.o').addEventListener('click',click);
    ['pointerdown','pointerup','touchstart','touchmove','keydown','keyup'].forEach(function(k){h.addEventListener(k,function(e){e.stopPropagation();if(k==='keydown'){if(e.key==='Escape')shut();if(e.key==='Enter'&&r.activeElement&&r.activeElement.tagName==='INPUT'){var b=r.querySelector(r.activeElement.id==='fn'?'[data-a=on]':'[data-a=add]');b&&b.click()}}})});
    document.documentElement.style.overflow='hidden';draw();r.querySelector('.in').focus({preventScroll:true});if(on())soon()}
  function shut(){if(!sheet)return;var s=sheet;sheet=null;s.h.remove();document.documentElement.style.overflow='';try{s.was&&s.was.focus({preventScroll:true})}catch(e){}paint()}

  /* ---------- on the home page and in the party sheets ---------- */
  function count(){var d=db();return {on:Object.keys(d.f).filter(function(c){return live(d.f[c])}).length,ask:d.inn.length+Object.keys(d.f).filter(function(c){return d.f[c].inv&&now()-d.f[c].inv[1]<10*MIN}).length,all:Object.keys(d.f).length}}
  /* the friends part of the side panel: who is waiting for an answer, who is on, and the way to everybody */
  function side(host){if(!host)return;var r=host.shadowRoot;if(!r){r=host.attachShadow({mode:'open'});setTimeout(people,0);r.innerHTML='<style>'+CSS+'h3{margin:22px 2px 4px}.r{padding:8px 2px}.sr .b{min-height:44px;width:100%;margin-top:10px}.non{padding:8px 2px;color:#aaa4b0}</style><div class="sr"></div>';
      r.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var x=b.dataset;if(x.who)open(x.who);else if(x.yes)accept(x.yes);else if(x.no)refuse(x.no);else if(x.join){window.EGSide&&EGSide.shut();join(x.join)}else if(x.inv){var w=invite(x.inv);if(w)say(w)}else open();side(host)})}
    var d=db(),L=d.k?order(d):[],up=L.filter(function(c){return live(d.f[c])}),b=r.querySelector('.sr'),h;
    if(!d.k)h='<h3>Friends</h3><p class="non">See who\'s on, invite them in one tap and compare trophies.</p><button class="b" id="palsBtn">Turn on Friends</button>';
    else h=(d.inn.length?'<h3>Wants to be friends</h3>'+d.inn.slice(0,3).map(function(q){return '<div class="r"><i class="fc">'+face(q.av,q.n)+'</i><span class="t"><b>'+esc(q.n)+'</b></span><button class="b alt" style="width:auto;margin:0" data-no="'+q.c+'">No</button><button class="b" style="width:auto;margin:0" data-yes="'+q.c+'">Accept</button></div>'}).join(''):'')
      +'<h3>Friends'+(up.length?' <em>'+up.length+' on now</em>':'')+'</h3>'+(up.length?up.slice(0,4).map(function(c){return row(d,c).replace('class="b"','class="b" style="width:auto;margin:0"').replace('class="b hot"','class="b hot" style="width:auto;margin:0"')}).join(''):L.length?'<p class="non">Nobody\'s on right now.</p>':'<p class="non">Send a friend your link to get started.</p>')
      +'<button class="b alt" id="palsBtn">'+(L.length?'All friends'+(L.length>1?' ('+L.length+')':''):'Add a friend')+'</button>';
    if(r.was!==h)b.innerHTML=r.was=h}
  function strip(host){var was='';people();host.addEventListener('click',function(e){var b=e.target.closest('button');if(b)open(b.dataset.who)});
    views.push(function(){var d=db(),L=d.k?order(d):[],n=L.filter(function(c){return live(d.f[c])}).length;host.hidden=!L.length;if(!L.length)return;
      var h='<div class="sechead"><h2>Friends</h2><span>'+(n?n+' on now':'Nobody on right now')+'</span></div><div class="prow">'+L.slice(0,14).map(function(c){var f=d.f[c],l=live(f);return '<button type="button" data-who="'+c+'" class="pal'+(l?' on':'')+'"><i>'+face(f.av,f.n)+'</i><b>'+esc(f.n)+'</b><small>'+esc(l?(f.at&&f.at!=='hub'?gname(f.at):'On now'):f.ts?ago(f.ts).replace(' minutes','m').replace(/ hours?/,'h'):'')+'</small></button>'}).join('')+'<button type="button" class="pal add"><i>+</i><b>Add</b><small>a friend</small></button></div>';if(h!==was)host.innerHTML=was=h});paint()}
  /* friends to bring into this party, for the party sheets */
  function partyRow(host){if(!on()||!host)return;var r=host.shadowRoot;if(!r){r=host.attachShadow({mode:'open'});r.addEventListener('click',function(e){var b=e.target.closest('[data-i]');if(!b||b.disabled)return;var w=invite(b.dataset.i);if(w)say(w);partyRow(host)})}var d=db(),p=party(),L=order(d).filter(function(c){return live(d.f[c])&&!(p&&d.f[c].pc===p.code)&&!(p&&p.S.members.some(function(m){return m.id===d.f[c].id&&!m.away}))});
    r.innerHTML=L.length?'<style>'+CSS+'h3{margin:0 0 6px}</style><h3>Invite friends who are on</h3><div class="pr">'+L.map(function(c){var f=d.f[c];return '<button type="button" data-i="'+c+'"'+(invited(d,c)?' disabled':'')+'><i class="fc on">'+face(f.av,f.n)+'</i>'+esc(f.n)+' <em>'+(invited(d,c)?'Invited':'Invite')+'</em></button>'}).join('')+'</div>':'';}
  function paint(){if(hubPage&&window.EGSide)EGSide.paint();views.forEach(function(f){try{f()}catch(e){console.error(e)}});draw()}
  setInterval(function(){if(!document.hidden&&(sheet||hubPage)&&on())paint()},20000);
  /* a friend's link: ?friend=CODE&t=token&n=name */
  function landed(c,tk,n){c=tidy(c).slice(0,10);if(c.length!==10)return;tk=String(tk||'').replace(/[^a-z0-9]/gi,'').slice(0,12);n=String(n||'').slice(0,16);var d=db();if(d.k){var w=add(c,tk,n);open();if(w)say(w);return}d.next={c:c,tk:tk,n:n};save(d);open()}
  window.EGFriends={open:open,side:side,count:function(){return on()?count():{on:0,ask:0,all:0}},shut:shut,strip:strip,row:partyRow,wire:wire,heard:heard,member:member,ask:askMember,landed:landed,on:on,hub:function(o){hubApi=o},soon:soon,sync:sync,state:db,card:card};
  if(on()){people();nextAt=Date.now()+700}
})();
