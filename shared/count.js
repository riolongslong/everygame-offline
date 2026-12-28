/* Counting visits without following anybody. Off unless src/app/site.json says "analytics": "vercel" (docs: src/app/LAUNCH.md): this file is not even loaded until then.
   No cookies, no ids, nothing typed, no names. It stays quiet for anybody who has turned it off in settings (eg.nocount) or whose browser asks not to be tracked. */
(function(){if(window.EGCount)return;var no=false;try{no=localStorage.getItem('eg.nocount')==='1'}catch(e){}
  if(no||navigator.doNotTrack==='1'||navigator.globalPrivacyControl||/^localhost|^127\./.test(location.hostname)){window.EGCount=function(){};return}
  window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};var s=document.createElement('script');s.defer=true;s.src='/_vercel/insights/script.js';document.head.appendChild(s);
  /* page visits, games opened and campaign tags (utm_...) are counted from the address by the script itself; these are the extras */
  window.EGCount=function(name,data){try{window.va('event',{name:name,data:data||{}})}catch(e){}};
  var t0=Date.now(),on=0,sent=false;function sum(){if(!document.hidden)on+=Date.now()-t0;t0=Date.now()}document.addEventListener('visibilitychange',function(){if(document.hidden){on+=Date.now()-t0;if(!sent&&on>15000){sent=true;window.EGCount('played',{game:document.documentElement.dataset.game||'home',minutes:on<6e4?'under 1':on<3e5?'1 to 5':on<9e5?'5 to 15':'over 15'})}}else t0=Date.now()});
  if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)window.EGCount('app_open')})();
