/* EveryGame Offline: which games are saved on this phone (sw.js does the saving; shared/files.js says what each game needs).
   EGOFF.state() -> {game:{have,need,ready}} · keep(g) saves one · on(fn) hears {g,d,n} while saving and {g,ok}
   EGOFF.missing() -> the games not here yet, without asking the phone to list every file */
(function(){if(window.EGOFF)return;var fns=[],F=null,can='serviceWorker' in navigator&&'caches' in window,BASE=(document.currentScript&&document.currentScript.src||location.href).replace(/shared\/offline\.js.*$/,''),wait={};
  function files(){return F?Promise.resolve(F):new Promise(function(ok,no){if(window.EGFILES)return ok(F=window.EGFILES);var s=document.createElement('script');s.src=BASE+'shared/files.js';s.onload=function(){ok(F=window.EGFILES)};s.onerror=no;document.head.appendChild(s)})}
  function key(f){return BASE+encodeURI(f[0])+'?h='+f[1]}
  async function state(){await files();var have=new Set();if(can)try{(await (await caches.open('eg-files')).keys()).forEach(function(r){have.add(r.url)})}catch(e){}var o={},shell=F.shell.every(function(i){return have.has(key(F.f[i]))});
    for(var g in F.games){var need=0,got=0,n=0;F.games[g].forEach(function(i){need+=F.f[i][2];if(have.has(key(F.f[i]))){got+=F.f[i][2];n++}});o[g]={need:need,have:got,ready:shell&&n===F.games[g].length}}return o}
  /* everything at once shares files, so it takes less than the games added up */
  function total(L){var s=new Set();L.forEach(function(g){F.games[g].forEach(function(i){s.add(i)})});var b=0;s.forEach(function(i){b+=F.f[i][2]});return b}
  async function post(m){if(!can)throw new Error('no');var r=await navigator.serviceWorker.ready;(navigator.serviceWorker.controller||r.active).postMessage({egdl:m})}
  function keep(g,soft){if(!soft)try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}return new Promise(function(ok){wait[g]=ok;post({keep:g}).catch(function(){ok(false)});setTimeout(function(){ok(false)},120000)})}
  function sig(g){var h=7;F.games[g].forEach(function(i){for(var x of F.f[i][1])h=(h*31+x.charCodeAt(0))>>>0});return h}
  async function missing(){await files();var w={};try{var r=await(await caches.open('eg-meta')).match(BASE+'done');if(r)w=await r.json()}catch(e){}return Object.keys(F.games).filter(function(g){return w[g]!==sig(g)})}
  function size(g){return F.games[g].reduce(function(b,i){return b+F.f[i][2]},0)}
  if(can)navigator.serviceWorker.addEventListener('message',function(e){var m=e.data&&e.data.egdl;if(!m)return;if('ok' in m&&wait[m.g]){wait[m.g](m.ok);delete wait[m.g]}fns.forEach(function(f){try{f(m)}catch(x){}})});
  window.EGOFF={can:can,files:files,state:state,keep:keep,missing:missing,size:size,total:total,on:function(f){fns.push(f)},mb:function(b){return b<1e5?'under 0.1 MB':(b/1e6).toFixed(b<1e7?1:0)+' MB'},
    room:async function(){try{var e=await navigator.storage.estimate();return{used:e.usage,left:e.quota-e.usage,safe:navigator.storage.persisted?await navigator.storage.persisted():false}}catch(x){return null}}}})();
