/* EveryGame Offline — one view of your progress across every game.
   Games keep saving in their own formats; this file reads them, so no game code has to change.
   Everything here lives on this device only. */
(function(){
  if(window.EGP)return;
  var LS=window.localStorage;
  function get(k,d){try{var v=LS.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}}
  function put(k,v){try{LS.setItem(k,JSON.stringify(v))}catch(e){}}
  function ymd(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
  function idx(epoch,d){d=d||new Date();return Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-epoch)/864e5)}
  function addDays(s,n){var p=s.split('-').map(Number),d=new Date(p[0],p[1]-1,p[2]+n);return ymd(d)}

  /* The daily games, and how each one records today's puzzle as finished */
  var DAILY=[
    {g:'rarebit',name:'Rarebit',col:'#ff5c8a',
      done:function(t){var s=get('rarebit-v3',{});return !!(s.days&&s.days[t]&&s.days[t].done)},
      history:function(){var s=get('rarebit-v3',{}),o=[];for(var k in (s.days||{}))if(s.days[k]&&s.days[k].done)o.push(k);return o}},
    {g:'fiver',name:'Fiver',col:'#2fc58a',
      done:function(){var d=get('wordl.daily',null);return !!(d&&d.done&&d.day===idx(Date.UTC(2026,9,15)))},
      stats:function(){var s=get('wordl.stats',{});return {played:s.played||0,streak:s.streak||0,best:s.best||0}}},
    {g:'twisty',name:'Twisty',col:'#b48cff',
      done:function(){var s=get('eg.twisty.stats',{});return s.last===idx(Date.UTC(2026,10,17))},
      stats:function(){var s=get('eg.twisty.stats',{});return {played:s.played||0,streak:s.streak||0,best:s.best||0}}},
    {g:'geogrid',name:'GeoGrid',col:'#3fb6ff',
      done:function(t){var s=get('geogrid_'+t,null);return !!(s&&s.done)},
      history:function(){var o=[];for(var i=0;i<LS.length;i++){var k=LS.key(i),m=/^geogrid_(\d{4}-\d\d-\d\d)$/.exec(k||'');if(m){var s=get(k,null);if(s&&s.done)o.push(m[1])}}return o},
      stats:function(){var s=get('geogrid_stats',{});return {played:s.played||0,streak:s.streak||0,best:s.maxStreak||0}}},
    {g:'ninenations',name:'Nine Nations',col:'#e0b84f',
      done:function(t){var s=get('eg.nn.day.'+t,null);return !!(s&&s.done)},
      history:function(){var o=[];for(var i=0;i<LS.length;i++){var k=LS.key(i),m=/^eg\.nn\.day\.(\d{4}-\d\d-\d\d)$/.exec(k||'');if(m){var s=get(k,null);if(s&&s.done)o.push(m[1])}}return o},
      stats:function(){var s=get('eg.nn.stats',{});return {played:s.played||0,streak:s.streak||0,best:s.best||0}}},
    {g:'perfectseason',name:'Perfect Season',col:'#ffb020',
      done:function(t){return !!get('ps.daily',{})[t]},
      history:function(){return Object.keys(get('ps.daily',{})).filter(function(k){return /^\d{4}-/.test(k)})}},
    {g:'spinxi',name:'Spin XI',col:'#c6ff3d',
      done:function(t){return !!get('sx.daily',{})[t]},
      history:function(){return Object.keys(get('sx.daily',{})).filter(function(k){return /^\d{4}-/.test(k)})}}
  ];

  /* Bests from games that keep one */
  var BESTS={
    '2048':function(){return get('2048.best',0)},
    hotspot:function(){var s=get('hs-stats',{});return s.best||0},
    perfectseason:function(){return get('ps.stats',{}).best||0},
    spinxi:function(){return get('sx.stats',{}).best||0},
    fiver:function(){return get('wordl.stats',{}).best||0},
    twisty:function(){return get('eg.twisty.stats',{}).best||0}
  };

  /* Plays and wins seen by the shared layer (eg.js), for every game */
  var SK='eg.stats';
  function note(g,what){if(!g)return;var s=get(SK,{}),r=s[g]||(s[g]={o:0,w:0,l:0,d:[]}),t=ymd();
    if(what==='open'){r.o++;r.l=Date.now();if(r.d[0]!==t){r.d.unshift(t);r.d=r.d.slice(0,60)}}
    else if(what==='win')r.w++;
    put(SK,s);if(DAILY.some(function(x){return x.g===g}))sync()}

  /* One streak across all daily games: any daily finished keeps the run going */
  var DK='eg.streak';
  function sync(){var st=get(DK,{days:[]}),set={},t=ymd();
    st.days.forEach(function(d){set[d]=1});
    DAILY.forEach(function(x){try{if(x.done(t))set[t]=1;if(x.history)x.history().forEach(function(d){set[d]=1})}catch(e){}});
    st.days=Object.keys(set).sort().reverse().slice(0,400);put(DK,st);return st}
  function streak(){var st=sync(),set={};st.days.forEach(function(d){set[d]=1});
    var t=ymd(),d=set[t]?t:addDays(t,-1),n=0;while(set[d]){n++;d=addDays(d,-1)}
    var best=0,run=0,prev=null;st.days.slice().sort().forEach(function(x){run=(prev&&addDays(prev,1)===x)?run+1:1;prev=x;if(run>best)best=run});
    return {current:n,best:best,today:!!set[t]}}

  function today(){var t=ymd();return DAILY.map(function(x){var ok=false;try{ok=x.done(t)}catch(e){}return {g:x.g,name:x.name,col:x.col,done:ok}})}

  function profile(){var s=get(SK,{}),games=Object.keys(s),opens=0,wins=0,bests={};
    games.forEach(function(g){opens+=s[g].o||0;wins+=s[g].w||0});
    for(var g in BESTS){try{var b=BESTS[g]();if(b)bests[g]=b}catch(e){}}
    var most=games.slice().sort(function(a,b){return (s[b].o||0)-(s[a].o||0)}).slice(0,6);
    return {gamesTried:games.length,plays:opens,wins:wins,streak:streak(),today:today(),bests:bests,mostPlayed:most,recent:get('eg.recent',[])}}

  window.EGP={note:note,sync:sync,streak:streak,today:today,profile:profile,game:function(g){return get(SK,{})[g]||null},ymd:ymd,DAILY:DAILY};
})();
