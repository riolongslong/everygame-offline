/* EveryGame Offline — no more leaving a game by accident (owner's request).
   Once you have touched the game, anything that would take you to the home page asks first: the back arrow, any "All games" link,
   and the phone's own back (a swipe from the edge, or the back button). The game waits behind the question, unless you are in a party.
   Loaded by every game page just before </body>. Rarebit and the shop go without: Rarebit only shows its way out on its title screen. */
(function(){
  if(window.EGLeave)return;var game=document.documentElement.dataset.game||location.pathname.split('/').slice(-2)[0];
  if(game==='rarebit'||game==='shop')return;
  var played=false,box=null,out=false,Q=[],qid=-1,raf=window.requestAnimationFrame.bind(window),caf=window.cancelAnimationFrame.bind(window);
  function home(a){return a&&/^(\.\.\/|\.\.\/index\.html)$/.test(a.getAttribute('href')||'')}
  function party(){return !!(window.EGParty&&EGParty.active)}
  /* animation waits while the question is up */
  window.requestAnimationFrame=function(f){if(box&&!party()){Q.push([--qid,f]);return qid}return raf(f)};
  window.cancelAnimationFrame=function(i){if(i<0)Q=Q.filter(function(x){return x[0]!==i});else caf(i)};
  /* the phone's own back: a spare step in the history, so going back lands here first */
  function guard(){try{if(!(history.state&&history.state.egl))history.pushState({egl:1},'')}catch(e){}}
  function touched(e){if(played||box)return;var a=e.target&&e.target.closest&&e.target.closest('a[href]');if(home(a))return;played=true;guard()}
  addEventListener('pointerup',touched,true);addEventListener('keydown',function(e){if(!/^(Tab|Shift|Control|Alt|Meta|Escape)$/.test(e.key))touched(e)},true);
  addEventListener('popstate',function(){if(!played||out||history.state&&history.state.egl)return;guard();if(box)shut();else ask('../index.html')});
  document.addEventListener('click',function(e){if(e.defaultPrevented||e.button>0||e.metaKey||e.ctrlKey)return;var a=e.target.closest&&e.target.closest('a[href]');if(!home(a)||!played)return;e.preventDefault();e.stopPropagation();ask(a.href)},true);
  function shut(){if(!box)return;box.remove();box=null;var q=Q;Q=[];q.forEach(function(x){raf(x[1])})}
  function ask(url){if(box)return;var was=document.activeElement;box=document.createElement('div');box.id='egLeave';box.style.cssText='all:initial;position:fixed;inset:0;z-index:2147483600';
    var r=box.attachShadow({mode:'open'});r.innerHTML='<style>*{box-sizing:border-box}.o{position:fixed;inset:0;display:grid;place-items:center;padding:16px;background:rgba(5,6,12,.66);font:16px/1.4 system-ui,-apple-system,sans-serif;touch-action:none}.b{width:min(330px,100%);background:#191a22;color:#fff;border-radius:20px;padding:22px 18px 16px;text-align:center;box-shadow:0 18px 60px rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.12)}h2{margin:0;font-size:21px;line-height:1.2}p{margin:6px 0 18px;color:#b9bbc8;font-size:15px}button{all:unset;box-sizing:border-box;display:block;width:100%;cursor:pointer;padding:15px;border-radius:13px;font-weight:800;text-align:center}.k{background:#fff;color:#14151c;font-size:17px}.l{margin-top:6px;padding:12px;color:#ff9a9a;font-size:15px}button:focus-visible{outline:3px solid #ffd84a;outline-offset:2px}@media(max-height:330px){p{margin-bottom:10px}.b{padding:14px 16px 10px}button{padding:10px}}</style>'+
      '<div class="o" role="dialog" aria-modal="true" aria-labelledby="h"><div class="b"><h2 id="h">Leave this game?</h2><p>'+(party()?'The party carries on without you.':'You\'ll go back to all games.')+'</p><button class="k" type="button">Keep playing</button><button class="l" type="button">Leave</button></div></div>';
    document.body.appendChild(box);var k=r.querySelector('.k');
    var stay=function(){shut();try{was&&was.focus&&was.focus({preventScroll:true})}catch(e){}};
    k.onclick=stay;r.querySelector('.l').onclick=function(){out=true;location.href=url};
    r.querySelector('.o').onclick=function(e){if(e.target===e.currentTarget)stay()};
    ['pointerdown','pointerup','touchstart','touchmove','touchend','mousedown','mouseup','click','keydown','keyup'].forEach(function(t){box.addEventListener(t,function(e){e.stopPropagation();if(t==='keydown'&&e.key==='Escape')stay()})});k.focus({preventScroll:true})}
  /* coming back to a page the phone kept in memory */
  addEventListener('pageshow',function(e){if(e.persisted){out=false;shut()}});
  window.EGLeave={ask:ask};
})();
