/* EveryGame Offline — shared behaviour for every game page. Small on purpose. */
(function(){
  var game=document.documentElement.getAttribute('data-game')||location.pathname.split('/').slice(-2)[0];
  if(game==='wordl')game='fiver';  // renamed; the page keeps its old internal id so saves carry over

  /* One shop for the whole app: load the shared wallet and catalogue */
  var BASE=(document.currentScript&&document.currentScript.src||'../shared/eg.js').replace(/eg\.js.*$/,'');
  if(!window.EGS){try{var me=document.currentScript&&document.currentScript.src;var sc=document.createElement('script');sc.src=me?me.replace(/eg\.js(\?.*)?$/,'store.js'):'../shared/store.js';(document.head||document.documentElement).appendChild(sc)}catch(e){}}
  /* Shared progress (plays, wins, the daily streak) */
  function prog(cb){if(window.EGP)return cb();try{var me2=document.currentScript&&document.currentScript.src;var p=document.createElement('script');p.src=me2?me2.replace(/eg\.js(\?.*)?$/,'progress.js'):'../shared/progress.js';p.onload=cb;(document.head||document.documentElement).appendChild(p)}catch(e){}}
  prog(function(){EGP.note(game,'open')});
  /* Achievements and best scores */
  if(!window.EGA){try{var me3=document.currentScript&&document.currentScript.src;var ac=document.createElement('script');ac.src=me3?me3.replace(/eg\.js(\?.*)?$/,'achieve.js'):'../shared/achieve.js';(document.head||document.documentElement).appendChild(ac)}catch(e){}}
  addEventListener('pagehide',function(){window.EGP&&EGP.sync()});
  /* Party: when this device is in a party, keep it connected inside the game (shared/party.js) */
  try{if(!window.EGParty&&localStorage.getItem('eg.party')&&localStorage.getItem('eg.party')!=='null'){var me4=document.currentScript&&document.currentScript.src;var pj=document.createElement('script');pj.src=me4?me4.replace(/eg\.js(\?.*)?$/,'party.js'):'../shared/party.js';(document.head||document.documentElement).appendChild(pj)}}catch(e){}
  /* Friends, once somebody has turned them on (shared/friends.js) */
  try{if(!window.EGFriends&&(JSON.parse(localStorage.getItem('eg.friends'))||{}).k){var me5=document.currentScript&&document.currentScript.src;var fj=document.createElement('script');fj.src=me5?me5.replace(/eg\.js(\?.*)?$/,'friends.js'):'../shared/friends.js';(document.head||document.documentElement).appendChild(fj)}}catch(e){}
  /* sharing a result, and counting visits if that is switched on (it is off unless the page says so) */
  function extra(f,cb){var s=document.createElement('script');s.src=BASE+f;s.onload=cb||null;document.head.appendChild(s)}
  function share(el,r){var go=function(){EGShare.offer(el,r)};if(window.EGShare)go();else extra('share.js',go)}
  /* a finished score game: shared/partygames.js already knows how to read each one's score */
  function score(el){if(window.EGParty&&EGParty.active)return;var read=function(){try{var c=(window.EGContests||{})[game],g=c&&c.get();if(g&&g.over&&g.s>0&&g.l&&vis(el))share(el,{label:String(g.l)})}catch(e){}};if(window.EGContests)read();else if(SCORED[game])extra('partygames.js',read)}
  var SCORED={'2048':1,railrush:1,jetdash:1,quackers:1,slicerush:1,perfectseason:1,spinxi:1,higherlower:1,numbermatch:1,ninenations:1,littlebang:1,starsigns:1,buttonbox:1,gotcha:1};
  if(/[?&]vs=/.test(location.search))addEventListener('load',function(){extra('share.js',function(){EGShare.hello()})});
  if(document.querySelector('meta[name=eg-count]'))extra('count.js');
  var lastPay=0;function pay(){if(game==='casino'||Date.now()-lastPay<8000)return;lastPay=Date.now();setTimeout(function(){window.EGS&&EGS.earn(25,'win bonus')},700)}
  function won(){window.EGP&&EGP.note(game,'win');pay()}

  /* Remember what was played last so the home screen can offer "Jump back in" */
  try{
    var k='eg.recent',r=JSON.parse(localStorage.getItem(k)||'[]').filter(function(x){return x&&x.g!==game});
    r.unshift({g:game,h:location.hash||'',t:Date.now()});localStorage.setItem(k,JSON.stringify(r.slice(0,8)));
  }catch(e){}

  /* Overlays: mark the moment one becomes visible so the shared entrance animation plays once,
     not every time a game re-renders what's inside it */
  var shown=new WeakMap();

  /* A win gets a moment: one short burst of paper, then it's gone. Games with their own celebration opt out. */
  var WIN=/(?:^|\W)(you win|you won|you've won)(?=\W|$)/i,LOSS=/\b(you lose|you lost|computer wins|cpu wins|game over)\b/i;
  var OWN={memory:1,rarebit:1,casino:1},lastCheer=0;
  function cheer(){
    if(OWN[game]||Date.now()-lastCheer<4000)return;
    if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    lastCheer=Date.now();
    /* somebody with their own win party from the shop (the wallet says which): shared/cheers.js draws it */
    var own='';try{own=(JSON.parse(localStorage.getItem('rio-casino-v1'))||{}).cheer||''}catch(e){}
    if(own&&own!=='confetti'){var go=function(){try{window.EGCHEER&&EGCHEER.play(own)}catch(e){}};if(window.EGCHEER)return go();var s=document.createElement('script');s.src=BASE+'cheers.js';s.onload=go;document.head.appendChild(s);return}
    var c=document.createElement('canvas'),d=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;
    c.width=W*d;c.height=H*d;c.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:99999';
    c.setAttribute('aria-hidden','true');document.body.appendChild(c);
    var x=c.getContext('2d');x.scale(d,d);
    var col=['#ffd23f','#ff5c8a','#6fe3ff','#8fe388','#ffffff','#b7a6ff'],P=[],n=Math.min(90,Math.round(W/5));
    for(var i=0;i<n;i++){var side=i%2?1:-1,a=(-Math.PI/2)+side*(.25+Math.random()*.75),sp=7+Math.random()*9;
      P.push({x:W/2+side*W*.18,y:H*.62,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-3,w:5+Math.random()*5,h:8+Math.random()*7,r:Math.random()*6.3,vr:(Math.random()-.5)*.4,c:col[i%col.length],t:Math.random()*6.3})}
    var t0=performance.now();
    (function step(now){var k=(now-t0)/1700;x.clearRect(0,0,W,H);if(k>=1){c.remove();return}
      for(var i=0;i<P.length;i++){var p=P[i];p.vy+=.32;p.vx*=.985;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;p.t+=.2;
        x.save();x.globalAlpha=k>.7?(1-k)/.3:1;x.translate(p.x,p.y);x.rotate(p.r);x.scale(1,Math.cos(p.t));x.fillStyle=p.c;x.fillRect(-p.w/2,-p.h/2,p.w,p.h);x.restore()}
      requestAnimationFrame(step)})(t0);
  }
  function vis(el){return el.isConnected&&!el.hidden&&el.getClientRects().length>0}
  function scan(){
    document.querySelectorAll('.overlay,.ov').forEach(function(el){
      var v=vis(el);if(v&&!shown.get(el)){el.setAttribute('data-eg-in','');setTimeout(function(){el.removeAttribute('data-eg-in')},520);setTimeout(function(){if(!vis(el))return;var t=el.textContent;if(WIN.test(t)&&!LOSS.test(t)){cheer();won();share(el,{won:true});window.EGParty&&EGParty.result('won')}else if(LOSS.test(t)){window.EGParty&&EGParty.result('lost')}score(el)},260)}
      shown.set(el,v);
    });
  }

  /* Shared game frame: every header reads back · title · game actions · shop · sound · help, in that order.
     Done with CSS order and a class, so no game's own buttons or handlers move. */
  var HELP=/^(rules|help|how to play|\?)$/i;
  function frame(){
    var h=document.querySelector('header');if(!h||h.closest('.overlay,.ov'))return;
    h.classList.add('eg-frame');
    for(var i=0;i<h.children.length;i++){var c=h.children[i];if(c.hasAttribute('data-eg-f'))continue;c.setAttribute('data-eg-f','');
      var o=30;
      if(c.classList.contains('eg-back'))o=0;
      else if(c.matches('.wm,.wordmark,.brand,h1'))o=10;
      else if(c.classList.contains('grow'))o=20;
      else if(c.classList.contains('egs-shop'))o=60;
      else if(c.id==='snd'||c.id==='rgslot'||c.classList.contains('rg-btn'))o=70;
      else if(c.tagName==='BUTTON'){var lab=(c.getAttribute('aria-label')||c.textContent||'').trim();
        if(HELP.test(lab)||HELP.test(c.textContent.trim())){o=80;c.classList.add('eg-help');
          if(!c.getAttribute('aria-label'))c.setAttribute('aria-label',lab);if(!c.title)c.title=lab;
          if(c.textContent.trim().length>2&&!c.querySelector('svg,img'))c.textContent='?';}}
      c.style.order=o;
    }
    var tt=h.querySelector(':scope>.wm,:scope>.wordmark,:scope>h1');
    if(tt&&tt.getClientRects().length){if(!tt.hasAttribute('data-eg-fs'))tt.setAttribute('data-eg-fs',parseFloat(getComputedStyle(tt).fontSize));
      var key=tt.textContent+'|'+h.clientWidth;if(tt._egk!==key){tt._egk=key;var base=+tt.getAttribute('data-eg-fs'),fs=base;tt.style.fontSize='';
      while(tt.scrollWidth>tt.clientWidth+1&&fs>base*.62){fs-=1;tt.style.fontSize=fs+'px'}}}
    if(!h.querySelector(':scope>.grow')){var first=null;for(var j=0;j<h.children.length;j++){var e=h.children[j],v=+e.style.order;if(v>=30&&e.getClientRects().length&&(!first||v<+first.style.order))first=e}
      var old=h.querySelector(':scope>[data-eg-ml]');if(old!==first){if(old){old.style.marginLeft='';old.removeAttribute('data-eg-ml')}if(first){first.style.marginLeft='auto';first.setAttribute('data-eg-ml','')}}}
  }
  var q=false;function later(){if(q)return;q=true;requestAnimationFrame(function(){q=false;frame();scan()})}
  function start(){frame();scan();addEventListener('resize',function(){var h=document.querySelector('header.eg-frame');if(h)[].forEach.call(h.children,function(c){c.removeAttribute('data-eg-f')});later()});new MutationObserver(later).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class','style']})}
  document.body?start():addEventListener('DOMContentLoaded',start);

  /* Escape closes whatever is open, if the game gave it a close button */
  addEventListener('keydown',function(e){
    if(e.key!=='Escape')return;
    var o=[].slice.call(document.querySelectorAll('.overlay,.ov')).filter(vis).pop();if(!o)return;
    var b=o.querySelector('[data-close],.close,#closeBtn');if(b)b.click();
  });
})();
