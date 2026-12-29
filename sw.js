/* EveryGame Offline™: what is kept on the phone, so games open without the internet.
   shared/files.js (made by src/app/files.py) says which files the app and each game need, and the fingerprint of each one.
   - The home page and what every game shares are saved on the first visit.
   - A game is saved whole the first time it is opened, or by itself while the home page is open (shared/app.js).
   - After an update only the files that changed are fetched again, and only for games already saved. Nothing saved is thrown away first.
   Saved games and scores are not in here: they live in localStorage and an update never touches them. */
const VERSION='aa66419410';
importScripts('shared/files.js?'+VERSION);
const CACHE='eg-files',EXTRA='eg-extra',META='eg-meta',BANK='rarebit-bank-v2',F=self.EGFILES,BASE=new URL('./',self.location).href,HASH=new Map(F.f.map(x=>[x[0],x[1]]));
const key=(p,h)=>BASE+encodeURI(p)+'?h='+(h||HASH.get(p)),list=g=>(F.games[g]||[]).map(i=>F.f[i][0]),shell=F.shell.map(i=>F.f[i][0]);
/* the file a web address means: '' is the home page, 'chess/' is chess/index.html */
const pathOf=u=>{let p=decodeURI(u.href.split(/[?#]/)[0]).slice(BASE.length);if(p===''||p.endsWith('/'))p+='index.html';return p};
/* what is here, listed once and then kept up to date in memory: asking the phone for the whole list is slow, and it used to be done for every game opened */
let HAVE=null;const have=async c=>HAVE||(HAVE=new Set((await c.keys()).map(r=>r.url)));
async function grab(c,p){const r=await fetch(BASE+encodeURI(p),{cache:'no-cache'});if(!r.ok)throw new Error(p+' '+r.status);await c.put(key(p),r);if(HAVE)HAVE.add(key(p))}
/* games known to be whole, with the fingerprint of everything in them, so an open game needs no checking at all */
const sig=g=>{let h=7;for(const i of F.games[g]||[])for(const x of F.f[i][1])h=(h*31+x.charCodeAt(0))>>>0;return h},DONE=BASE+'done';let WHOLE=null;
const whole=async()=>WHOLE||(WHOLE=await(await caches.open(META)).match(DONE).then(r=>r?r.json():{}).catch(()=>({}))),mark=async g=>{const w=await whole();w[g]=sig(g);await(await caches.open(META)).put(DONE,new Response(JSON.stringify(w)))};
/* somebody opening a game comes first: background saving waits until the page has had time to load */
let opened=0;const calm=async()=>{for(let t;(t=opened+5000-Date.now())>0;)await new Promise(k=>setTimeout(k,t))};
async function save(ps,tell){const c=await caches.open(CACHE),H=await have(c),L=ps.filter(p=>!H.has(key(p)));let done=0,bad=0;const N=L.length;
  await Promise.all([0,1,2].map(async()=>{for(let p;p=L.shift();){if(tell)await calm();try{await grab(c,p)}catch(e){try{await grab(c,p)}catch(x){bad++;if(x.name==='QuotaExceededError')L.length=0}}done++;tell&&tell(done,N,bad)}}));return bad}
/* a game is kept if any copy of its page is here */
async function kept(){const c=await caches.open(CACHE),o=new Set();for(const u of await have(c)){const m=/^([^/]+)\/index\.html\?/.exec(u.slice(BASE.length));if(m&&F.games[m[1]])o.add(m[1])}return[...o]}
/* once the new copy of a file is here the old one goes; files no game uses any more go too */
async function tidy(){const c=await caches.open(CACHE),H=await have(c);for(const u of[...H]){const p=decodeURI(u.slice(BASE.length).split('?')[0]);if(!HASH.has(p)||u!==key(p)&&H.has(key(p))){await c.delete(u);H.delete(u)}}}
/* phones from before this version have everything in one cache named after a version: move it over, checking each file against its fingerprint */
async function bring(){for(const k of await caches.keys()){if(!/^[0-9a-f]{10}$/.test(k))continue;const o=await caches.open(k),c=await caches.open(CACHE);for(const r of await o.keys()){try{const p=pathOf(new URL(r.url));if(!HASH.has(p))continue;const m=await o.match(r),b=await m.clone().arrayBuffer(),d=[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,10);if(!await c.match(key(p)))await c.put(key(p,d),m)}catch(e){}}await caches.delete(k)}}
async function tell(m){for(const w of await self.clients.matchAll({includeUncontrolled:true}))w.postMessage({egdl:m})}
const busy=new Map();function keep(g){if(!F.games[g])return Promise.resolve(1);if(!busy.has(g))busy.set(g,(async()=>{let last=0;const bad=await save([...shell,...list(g)],(d,n)=>{if(Date.now()-last>200){last=Date.now();tell({g,d,n})}});if(!bad)await mark(g).catch(()=>{});tell({g,ok:!bad});return bad})().finally(()=>busy.delete(g)));return busy.get(g)}
self.addEventListener('install',e=>e.waitUntil((async()=>{await bring();const bad=await save(shell);await caches.open(EXTRA).then(c=>c.add(new Request(BASE+'shared/files.js',{cache:'no-cache'}))).catch(()=>{});if(bad>3)throw new Error('the app itself could not be saved');await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{await self.clients.claim();
  for(const k of await caches.keys())if(![CACHE,EXTRA,META,BANK].includes(k))await caches.delete(k);
  /* bring the saved games up to date behind the scenes */
  e.waitUntil?.((async()=>{const w=await whole();opened=Date.now();await calm();for(const g of await kept())if(w[g]!==sig(g))await keep(g);await tidy()})().catch(()=>{}))})()));
self.addEventListener('message',e=>{const m=e.data&&e.data.egdl;if(!m)return;
  if(m.keep)e.waitUntil(keep(m.keep));});
// Notifications from friends (api/friends.js, shared/friends.js). One must be shown for every push, or the phone stops allowing them
self.addEventListener('push',e=>{let m={};try{m=e.data.json()}catch(x){}const n=String(m.n||'A friend').slice(0,16),T={msg:[n,String(m.b||'sent you a message')],inv:[n+' wants you in a party','Tap to join'],wave:[n+' waved at you 👋','Tap to say hello'],yes:[n+' is now your friend','See when they\'re on and invite them']}[m.k]||['EveryGame','Something new from a friend'];
  e.waitUntil(Promise.all([self.registration.showNotification(T[0],{body:T[1],tag:(m.k||'x')+(m.c||''),renotify:true,icon:'icons/icon-192.png',badge:'icons/icon-192.png',data:{k:m.k,c:m.c,p:m.p,t:m.t}}),self.navigator.setAppBadge?self.navigator.setAppBadge().catch(()=>{}):0]))});
self.addEventListener('notificationclick',e=>{e.notification.close();const d=e.notification.data||{},join=d.k==='inv'&&d.p&&Date.now()-d.t<6e5;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l.find(x=>x.focused)||l.find(x=>x.visibilityState==='visible')||l[0];if(c)return c.focus().catch(()=>c).then(w=>(w||c).postMessage({egf:join?{join:d.p}:{chat:d.c}}));
    return self.clients.openWindow(join?'./?party='+encodeURIComponent(d.p):'./?chat='+encodeURIComponent(d.c||''))}))});
/* offline, and this game was never saved: say so, and offer what is here */
async function sorry(){const K=(await kept()).sort();return new Response(`<!doctype html><html lang="en-GB"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Not on this phone yet</title><style>body{margin:0;min-height:100dvh;box-sizing:border-box;padding:calc(env(safe-area-inset-top) + 40px) 20px calc(env(safe-area-inset-bottom) + 30px);background:#0d0b18;color:#fff;font:600 17px/1.45 Inter,system-ui,sans-serif}main{max-width:560px;margin:auto}h1{font-size:28px;line-height:1.15;margin:0 0 8px}p{color:#c3bfd6;margin:0 0 18px}a{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;margin:0 8px 8px 0;border-radius:12px;background:#ffffff14;color:#fff;text-decoration:none;text-transform:capitalize}a.m{background:#ffb547;color:#221500;font-weight:800;text-transform:none}</style><main><h1>You\u2019re offline, and this one isn\u2019t on your phone yet</h1><p>Games download by themselves while the home page is open online, or when you first open them.</p><p><a class="m" href="${BASE}index.html">Home</a></p>${K.length?'<p>Ready to play now:</p>'+K.map(g=>`<a href="${BASE+g}/index.html">${(F.n[g]||g).replace(/&/g,'&amp;')}</a>`).join(''):''}</main></html>`,{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}})}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(!r.url.startsWith(BASE)||r.headers.has('range'))return;const p=pathOf(u);
  if(p.startsWith('api/')||p==='sw.js')return;
  /* /chess, as people type it */
  if(F.games[p]){e.respondWith(Promise.resolve(Response.redirect(BASE+p+'/index.html'+u.search+u.hash)));return}
  /* Rarebit's answer banks: their own cache, which survives updates */
  if(p.startsWith('rarebit/bank/q/')){e.respondWith(caches.open(BANK).then(c=>c.match(r,{ignoreSearch:true}).then(m=>m||fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x}))));return}
  if(!HASH.has(p)){/* not part of any game: the newest there is, else the last one seen */
    e.respondWith(fetch(r).then(x=>{if(x.ok&&x.type==='basic'&&r.mode!=='navigate'){const y=x.clone();e.waitUntil(caches.open(EXTRA).then(c=>c.put(r,y)).catch(()=>{}))}return x}).catch(async()=>await caches.match(r,{ignoreSearch:true})||(r.mode==='navigate'?sorry():Response.error())));return}
  const page=r.mode==='navigate',g=p.split('/')[0];if(page)opened=Date.now();
  e.respondWith((async()=>{const c=await caches.open(CACHE),m=await c.match(key(p));if(m)return m;/* what is here is exactly what this version needs, so there is nothing to check */
    try{const x=await fetch(r);if(x.ok){const y=x.clone();e.waitUntil(c.put(key(p),y).then(()=>{if(HAVE)HAVE.add(key(p))}).catch(()=>{}))}return x}catch(err){return await c.match(BASE+encodeURI(p),{ignoreSearch:true})||(page?sorry():Response.error())}})());
  if(page&&F.games[g])e.waitUntil((async()=>{if((await whole())[g]===sig(g))return;await calm();await keep(g)})().catch(()=>{}))});
