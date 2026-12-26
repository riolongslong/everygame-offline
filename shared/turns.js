/* EveryGame Offline — the turn clock and agreed draws for the noughts-and-crosses games (Crossbar, Three-Peat, GeoGrid).
   const TURN=EGTurns({
     key()       something that is new every turn, as an array: [game object, whose turn]; null when no match is on
     limit()     seconds a turn, 0 for no clock          paint(left)  show it (also shown in every [data-tclk], such as the guess sheet)
     mine()      is this turn played on this device?      onTime()     your time is up: close the sheet and pass
     mode()      'cpu', 'two' (one phone) or 'net' (party)   busy()    a guess is still being shown
     cells()     nine of 'X', 'O' or null                 lvl()        the computer's level
     names()     [whoever is to move, the other one]      send(m)      net: to the friend; what arrives goes to TURN.got(m)
     say(text)   end()   the draw is agreed })
   The clock runs on the player's own device, which says when it is out, so two phones can't disagree; the other phone only shows it.
   Away from a party it waits while the page is hidden or a sheet other than the guess is open (paused()).
   A draw is offered on your own turn, once a turn. In a party the one who offered has the last word: a yes counts only if they have not moved since. */
(function(){
  var css='.tclk{font-variant-numeric:tabular-nums;font-weight:800;font-size:15px;padding:3px 9px;border-radius:9px;background:rgba(255,255,255,.12);margin-left:8px;white-space:nowrap;letter-spacing:0}.tclk:empty{display:none}.tclk.low{background:#ff5f56;color:#fff}'+
   '.egdr{position:fixed;inset:0;z-index:260;display:grid;place-items:center;padding:16px;background:rgba(5,6,12,.62)}.egdr div{width:min(330px,100%);box-sizing:border-box;background:#191a22;color:#fff;border-radius:20px;padding:22px 18px 16px;text-align:center;font:16px/1.4 system-ui,-apple-system,sans-serif;box-shadow:0 18px 60px rgba(0,0,0,.6)}.egdr h2{font:800 21px/1.25 system-ui,sans-serif;margin:0 0 6px;color:#fff}.egdr p{margin:0 0 16px;color:#c3c5d2}.egdr button{display:block;width:100%;min-height:48px;border:0;border-radius:13px;margin-top:8px;font:700 16px system-ui,sans-serif;cursor:pointer;background:#2c2e3b;color:#fff}.egdr button.y{background:#ffd84a;color:#1b1600}[data-draw].ripe{box-shadow:0 0 0 2px #ffd84a}';
  var L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  window.EGTurns=function(o){
    var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
    var last=null,left=0,shown=-1,t0=Date.now(),asked=null,box=null,T={};
    function same(a,b){return !!a&&!!b&&a[0]===b[0]&&a[1]===b[1]}
    function esc(t){return String(t).replace(/[&<>"]/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
    function shut(){if(box){box.remove();box=null}}
    /* lines the player could still fill */
    function open(w){var c=o.cells();return L.filter(function(l){return l.every(function(i){return !c[i]||c[i]===w})})}
    function dead(){return !open('X').length&&!open('O').length}
    function agrees(){var c=o.cells(),a=open('O'),n=c.filter(Boolean).length;if(!a.length)return true;
      var near=a.some(function(l){return l.filter(function(i){return c[i]==='O'}).length===2});
      return n>=(o.lvl()==='hard'?6:5)&&!near&&a.length<=open('X').length}
    function show(n){var t=n==null?'':n+'s',low=n!=null&&n<=10;[].forEach.call(document.querySelectorAll('[data-tclk]'),function(e){if(e.textContent!==t)e.textContent=t;e.classList.toggle('low',low)})}
    /* a new turn: a fresh clock, and any offer from the last one is gone */
    function sync(){var k=o.key();if(k?!same(k,last):last){last=k&&k.slice();asked=null;shown=-1;left=k?o.limit()*1000:0;shut();if(k)T.btn()}return k}
    function tick(){var now=Date.now(),dt=now-t0;t0=now;var k=sync(),lim=k?o.limit():0;
      if(!k){if(shown!==-1){shown=-1;show(null)}return}
      if(!lim){show(null);return}
      var net=o.mode()==='net';if(net||!(document.hidden||box||document.getElementById('egLeave')||o.busy()||(o.paused&&o.paused())))left-=net?dt:Math.min(dt,1000);
      var n=Math.max(0,Math.ceil(left/1000));if(n!==shown){shown=n;show(n);o.paint(n);if(n>0&&n<=5&&o.mine()&&o.tock)o.tock()}
      if(left<=0&&o.mine()&&!o.busy()){left=lim*1000;shut();o.onTime()}}
    setInterval(tick,200);
    function can(){var k=sync();return !!k&&o.mine()&&!o.busy()&&!same(asked,k)&&!box}
    function ask(h,p,yes,no){shut();box=document.createElement('div');box.className='egdr';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');
      box.innerHTML='<div><h2>'+esc(h)+'</h2><p>'+esc(p)+'</p><button class="y">Agree to a draw</button><button class="n">Play on</button></div>';document.body.appendChild(box);
      box.querySelector('.y').onclick=function(){shut();yes()};box.querySelector('.n').onclick=function(){shut();no()}}
    function no(who){o.say(who+' wants to play on.')}
    /* the button as it should look now; games put <button data-draw> in their row of buttons */
    T.btn=function(){[].forEach.call(document.querySelectorAll('[data-draw]'),function(b){var k=o.key(),was=!!k&&same(asked,k);b.disabled=!can();if(!k)return;b.textContent=was?'Draw offered':'Offer draw';b.classList.toggle('ripe',!b.disabled&&dead())})};
    T.offer=function(){if(!can())return;var k=o.key(),n=o.names(),m=o.mode();asked=k.slice();T.btn();
      if(m==='net'){o.say('You offered a draw. Waiting for '+n[1]+'…');o.send({d:'o'});return}
      if(m==='two'){ask(n[0]+' offers a draw',n[1]+', do you agree?',function(){o.end()},function(){no(n[1])});return}
      o.say('You offered a draw…');setTimeout(function(){if(!same(sync(),k)||!same(asked,k)||o.busy())return;if(agrees())o.end();else no(n[1])},700)};
    T.got=function(m){var k=sync();if(!k||!m)return;
      if(m.d==='o'){if(!o.mine())ask(o.names()[0]+' offers a draw','Do you agree?',function(){o.say('You agreed.');o.send({d:'y'})},function(){o.say('You chose to play on.');o.send({d:'n'})})}
      else if(m.d==='e'){shut();o.end()}
      else if(o.mine()&&same(asked,k)&&!o.busy()){if(m.d==='y'){o.send({d:'e'});o.end()}else if(m.d==='n')no(o.names()[1])}};
    T.left=function(){return Math.max(0,Math.ceil(left/1000))};T.skip=function(s){left=Math.min(left,s*1000)};
    document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-draw]'))T.offer()});
    return T}
})();
