/* EveryGame Offline — back means one step back, and nobody leaves a game by accident (owner's requests).
   The back arrow and the phone's own back (a swipe from the edge, or the back button) do the first of these that fits:
     1. something is open on top (rules, a sheet): close it, with its own × / Close / Got it / Cancel
     2. the screen has its own "Back" button: press it
     3. you are past the game's first screen: ask, offering that game's own menu as well as all games
     4. you are on its first screen: ask before going to all games (or just go, if you have touched nothing)
   The game's menu is reached by loading the page again, which every game opens on. What the first screen looks like is noted
   at your first tap (the names of its buttons), so a new game needs nothing here. ONE lists games that are a single screen.
   Any "All games" link inside a game asks too. The game waits behind the question, unless you are in a party.
   Loaded by every game page just before </body>. Rarebit and the shop go without: Rarebit only shows its way out on its title screen. */
(function(){
  /* a few boards are too tall for a phone on its side: say so until it is turned back, and let anybody carry on who wants to */
  var UP={'2048':1,connect4:1,minesweeper:1,quackers:1,wordl:1,soccer:1,neonhockey:1,spinshot:1};
  if(UP[document.documentElement.getAttribute('data-game')]&&window.matchMedia){var tq=matchMedia('(orientation:landscape) and (max-height:480px) and (pointer:coarse)'),tn=null,no=false,turn=function(){if(tq.matches&&!no&&!tn&&document.body){tn=document.createElement('div');tn.className='egturn';tn.setAttribute('role','status');tn.innerHTML='<svg viewBox="0 0 48 48" width="74" height="74" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="16" y="6" width="19" height="34" rx="4"/><path d="M23 35h5"/><path d="M9 14a19 19 0 0 0 0 20M5 30l4 4 4.500-3.500"/></svg><b>This one plays upright</b><span>Turn your phone back round.</span><button type="button">Carry on sideways</button>';tn.style.cssText='position:fixed;inset:0;z-index:99990;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;background:#0d0b18;color:#fff;font:600 17px/1.3 Inter,system-ui,sans-serif;text-align:center';var tb=tn.querySelector('b'),tc2=tn.querySelector('button');tb.style.cssText='font-size:24px;font-weight:900;margin-top:4px';tc2.style.cssText='all:unset;cursor:pointer;margin-top:10px;padding:12px 18px;font:700 15px Inter,system-ui,sans-serif;color:#b9b4cf;text-decoration:underline;text-underline-offset:4px';tc2.onclick=function(){no=true;turn()};document.body.appendChild(tn)}else if(tn&&(!tq.matches||no)){tn.remove();tn=null}};
    tq.addEventListener?tq.addEventListener('change',turn):tq.addListener(turn);document.body?turn():addEventListener('DOMContentLoaded',turn)}
  /* easier to hit with a finger, in every game: the choices in menus are at least 42 high, and the small round buttons answer a bit outside their edge */
  try{var tc=document.createElement('style');tc.textContent='@media(pointer:coarse){body :is(.seg,.chips,.flt,.sw)>button,body .opt>.tg,body .controls>.chip,body .row.sml>button,body .dock>.how{min-height:42px;min-width:36px}body .howb{min-height:44px}.eg-back,.rg-btn,.setb{position:relative}.eg-back.float{position:fixed}:is(.eg-back,.rg-btn,.setb)::after{content:"";position:absolute;inset:-5px}}';document.head.appendChild(tc)}catch(e){}

  if(window.EGLeave)return;var game=document.documentElement.dataset.game||location.pathname.split('/').slice(-2)[0];
  if(game==='rarebit'||game==='shop')return;
  var played=false,box=null,held=false,out=false,Q=[],qid=-1,raf=window.requestAnimationFrame.bind(window),caf=window.cancelAnimationFrame.bind(window);
  function home(a){return a&&/^(\.\.\/|\.\.\/index\.html)$/.test(a.getAttribute('href')||'')}
  function party(){return !!(window.EGParty&&EGParty.active)}
  /* animation waits while the question is up */
  window.requestAnimationFrame=function(f){if((box||held)&&!party()){Q.push([--qid,f]);return qid}return raf(f)};
  window.cancelAnimationFrame=function(i){if(i<0)Q=Q.filter(function(x){return x[0]!==i});else caf(i)};
  /* the phone's own back: a spare step in the history, so going back lands here first */
  function guard(){try{if(!(history.state&&history.state.egl))history.pushState({egl:1},'')}catch(e){}}
  function touched(e){if(played||box)return;var a=e.target&&e.target.closest&&e.target.closest('a[href]');if(home(a))return;played=true;guard()}
  addEventListener('pointerup',touched,true);addEventListener('keydown',function(e){if(!/^(Tab|Shift|Control|Alt|Meta|Escape)$/.test(e.key))touched(e)},true);
  /* a game that keeps its place in the address (the Daily) moves by itself: that is not somebody going back */
  var hash=location.hash;
  addEventListener('popstate',function(){if(location.hash!==hash){hash=location.hash;return}if(!played||out||history.state&&history.state.egl)return;guard();if(box)shut();else back('../index.html')});
  document.addEventListener('click',function(e){if(e.defaultPrevented||e.button>0||e.metaKey||e.ctrlKey)return;var a=e.target.closest&&e.target.closest('a[href]');if(!home(a)||!played)return;e.preventDefault();e.stopPropagation();if(a.classList.contains('eg-back'))back(a.href);else ask(a.href)},true);
  var ONE=/^(fiver|twisty|hotspot|2048|minesweeper|numbermatch|solitaire|rummy|memory|connect4|backgammon)$/,first=null,again=false;
  /* is this element really showing, with nothing over it? */
  function top(e){var r=e.getBoundingClientRect();if(!r.width||!r.height||r.bottom<=0||r.top>=innerHeight||r.right<=0||r.left>=innerWidth)return false;
    var x=Math.max(1,Math.min(innerWidth-1,r.left+r.width/2)),y=Math.max(1,Math.min(innerHeight-1,r.top+r.height/2)),t=document.elementFromPoint(x,y);return !!t&&(e===t||e.contains(t)||t.contains(e)&&t.tagName!=='BODY'&&t.tagName!=='HTML'&&t.closest('button,a')===e)}
  function label(e){return (e.innerText||e.getAttribute('aria-label')||'').trim().replace(/\s+/g,' ')}
  function buttons(){return [].filter.call(document.querySelectorAll('button,[role=button],a.btn'),function(e){return !e.closest('.egp,.egp-card,.egp-chip')&&top(e)})}
  /* the names of the buttons on show, leaving out the ones every screen has */
  function look(){var o={};buttons().forEach(function(e){var t=label(e).toLowerCase().replace(/[\d:.,]+/g,'').slice(0,40);if(t&&!/^(\?|menu|new|settings|how to play|how it works|ii|pause|tip|(sound|open the shop|hint|💡).*)$/.test(t))o[t]=1});return Object.keys(o)}
  function note(){if(first&&!again)return;var l=look();if(first&&!l.length)return;first=l;again=l.length<2}
  addEventListener('pointerdown',note,true);addEventListener('keydown',note,true);
  function atStart(){if(ONE.test(location.pathname.split('/').slice(-2)[0])||!first)return true;var n=look(),same=n.filter(function(t){return first.indexOf(t)>=0}).length;if(!first.length&&!n.length)return false;return same/Math.max(1,n.length+first.length-same)>=.4}
  /* 1 and 2: a way back that the screen offers itself */
  function own(){var S=atStart(),B=buttons().filter(function(e){return !e.disabled}),i,t,q,r;
    for(i=B.length-1;i>=0;i--){t=label(B[i])||'';var a=(B[i].getAttribute('aria-label')||'').trim();if(!/^(×|✕|✖|✗|x|close|got it|cancel|not now)$/i.test(t)&&!/^close$/i.test(a)&&(S||!/^(keep playing|resume)$/i.test(t)))continue;
      for(q=B[i].parentElement;q&&q!==document.body;q=q.parentElement){r=q.getBoundingClientRect();if(/fixed|absolute/.test(getComputedStyle(q).position)&&r.width*r.height>innerWidth*innerHeight*.6)return B[i]}}
    for(i=0;i<B.length;i++)if(/^(‹|←|❮|<)?\s*back$/i.test(label(B[i])))return B[i];return null}
  function name(){return (document.title||'').split(/ [—–|·-] |: /)[0].trim().slice(0,28)||'game'}
  /* one step back; url is where all games live */
  function back(url){var b=party()?null:own();if(b){b.click();return}ask(url,!party()&&!atStart())}
  /* a message being written over a game: it waits then too */
  function hold(v){held=!!v;if(!held&&!box)go()}
  function go(){var q=Q;Q=[];q.forEach(function(x){raf(x[1])})}
  function shut(){if(!box)return;box.remove();box=null;var q=Q;Q=[];q.forEach(function(x){raf(x[1])})}
  function ask(url,menu){if(box)return;var was=document.activeElement;box=document.createElement('div');box.id='egLeave';box.style.cssText='all:initial;position:fixed;inset:0;z-index:2147483600';
    var r=box.attachShadow({mode:'open'});r.innerHTML='<style>*{box-sizing:border-box}.o{position:fixed;inset:0;display:grid;place-items:center;padding:16px;background:rgba(5,6,12,.66);font:16px/1.4 system-ui,-apple-system,sans-serif;touch-action:none}.b{width:min(330px,100%);background:#191a22;color:#fff;border-radius:20px;padding:22px 18px 16px;text-align:center;box-shadow:0 18px 60px rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.12)}h2{margin:0;font-size:21px;line-height:1.2}p{margin:6px 0 18px;color:#b9bbc8;font-size:15px}button{all:unset;box-sizing:border-box;display:block;width:100%;cursor:pointer;padding:15px;border-radius:13px;font-weight:800;text-align:center}.k{background:#fff;color:#14151c;font-size:17px}.m{margin-top:8px;background:#33353f;color:#fff;font-size:16px}.l{margin-top:6px;padding:12px;color:#ff9a9a;font-size:15px}button:focus-visible{outline:3px solid #ffd84a;outline-offset:2px}@media(max-height:330px){p{margin-bottom:10px}.b{padding:14px 16px 10px}button{padding:10px}}</style>'+
      '<div class="o" role="dialog" aria-modal="true" aria-labelledby="h"><div class="b"><h2 id="h">'+(menu?'Go back?':'Leave this game?')+'</h2><p>'+(party()?'The party carries on without you.':menu?'Anything the game hasn\'t saved will be lost.':'You\'ll go back to all games.')+'</p><button class="k" type="button">Keep playing</button>'+(menu?'<button class="m" type="button"></button>':'')+'<button class="l" type="button">'+(menu?'All games':'Leave')+'</button></div></div>';
    document.body.appendChild(box);var k=r.querySelector('.k');
    var stay=function(){shut();try{was&&was.focus&&was.focus({preventScroll:true})}catch(e){}};
    k.onclick=stay;if(menu){var m=r.querySelector('.m');m.textContent=name()+' menu';m.onclick=function(){out=true;if(location.hash)try{history.replaceState({egl:1},'',location.pathname+location.search)}catch(e){}location.reload()}}r.querySelector('.l').onclick=function(){out=true;location.href=url};
    r.querySelector('.o').onclick=function(e){if(e.target===e.currentTarget)stay()};
    ['pointerdown','pointerup','touchstart','touchmove','touchend','mousedown','mouseup','click','keydown','keyup'].forEach(function(t){box.addEventListener(t,function(e){e.stopPropagation();if(t==='keydown'&&e.key==='Escape')stay()})});k.focus({preventScroll:true})}
  /* coming back to a page the phone kept in memory */
  addEventListener('pageshow',function(e){if(e.persisted){out=false;shut()}});
  /* the arrow says what it does */
  function say(){[].forEach.call(document.querySelectorAll('.eg-back'),function(a){if(a.getAttribute('aria-label')!=='Back'&&home(a)){a.setAttribute('aria-label','Back');a.title='Back'}})}addEventListener('load',say);addEventListener('pointerdown',say,true);
  window.EGLeave={hold:hold,ask:ask,back:back,look:look,atStart:atStart};
})();
