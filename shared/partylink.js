/* ===== The party's connection, used by the home page and by shared/party.js =====
   Every phone holds one WebSocket to our own server (api/party.js), which passes messages on. No phone has to be reachable by the others, and nobody waits for the leader:
   whoever is there keeps the party open, and if the leader is gone for a few seconds the next in line stands in. The party still belongs to whoever started it (S.own),
   and they lead again the moment they are back (owner's rule).
   Vercel runs several copies of the server and a connection lands on any of them, so we LOOK first (three at once) and JOIN on the copy where the party is; anybody who finds
   themselves without the leader keeps looking until they are together.
   EGLink({code, me, S, hi, lead, state, relay, ended, status, change, grace})
     S       the party as this phone last knew it, or null when joining by code        hi()        {name, av, at} about me
     lead(d) a message for the leader to act on (d.id says who); it changes link.S and calls link.push()
     state() link.S is new · relay({ch,d,from}) a game's message · ended(why) 'ended' | 'removed' | 'full' | 'locked' · status(what, tries) 'joining' | 'nobody' | 'offline' | 'ok'
   Two leaders can never last: S.ep goes up each time somebody takes over, and the higher one (or, level, the earlier id) wins. */
(function(){if(window.EGLink)return;
const URL_=()=>window.EGRELAY||(location.protocol==='https:'?'wss://':'ws://')+location.host+'/api/party',nap=ms=>new Promise(r=>setTimeout(r,ms));
window.EGLink=function(o){
  const L={S:o.S||null,code:o.code,ids:[],inst:'',isLeader:()=>!!L.S&&L.S.leader===o.me,open:()=>!!sock&&sock.readyState===1,
    connected:()=>L.open()&&!!L.S&&(L.isLeader()||L.ids.includes(L.S.leader)),send,cast,push,to,wake,close,finish,relay:(ch,d)=>cast({t:'relay',ch,d})};
  let sock=null,busy=false,dead=false,born=0,heard=0,leaderAt=Date.now(),looks=0,wasIn=!!(o.S&&o.S.members.some(m=>m.id===o.me)),queue=[],hiAt=0,door=0,fails=0,paused=false,seen='',fine=false;const say0=o.status;o.status=(w,n)=>{fine=w==='ok';say0(w,n)};
  const ep=S=>S&&S.ep||0,better=(a,b)=>ep(a)>ep(b)||ep(a)===ep(b)&&a.leader<b.leader,has=(i,id)=>i.ids.includes(id);
  /* open one connection just to see who is on that copy */
  const look=()=>new Promise(res=>{let ws,done=false;const end=v=>{if(done)return;done=true;clearTimeout(t);if(!v&&ws)try{ws.close()}catch(e){}res(v)},t=setTimeout(()=>end(null),6000);
    try{ws=new WebSocket(URL_()+'?c='+encodeURIComponent(o.code)+'&id='+encodeURIComponent(o.me))}catch(e){return end(null)}
    ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}if(m.look){m.ws=ws;end(m)}};ws.onerror=ws.onclose=()=>end(null)});
  /* look n times at once; the first good one wins at once, otherwise all that answered */
  const round=(n,good)=>new Promise(res=>{const got=[];let left=n,won=false;for(let i=0;i<n;i++)look().then(v=>{left--;if(won){if(v)drop(v);return}if(v){got.push(v);if(good&&good(v)){won=true;got.filter(x=>x!==v).forEach(drop);res([v]);return}}if(!left)res(got)})});
  const drop=v=>{try{v.ws.onclose=v.ws.onerror=v.ws.onmessage=null;v.ws.close()}catch(e){}};
  function join(v){const old=sock;sock=v.ws;L.inst=v.inst;born=heard=Date.now();fails=0;
    sock.onmessage=e=>{if(v.ws!==sock)return;heard=Date.now();if(last){if(e.data!=='p')cast(last);return}if(e.data==='p')return;let m;try{m=JSON.parse(e.data)}catch(x){return}if(m.ids&&!m.look)who(m.ids);else if(m.d)got(m.d,m.from)};
    sock.onclose=e=>{if(v.ws!==sock)return;sock=null;L.ids=[];if(dead)return;if(e.code===4001){paused=true;o.change&&o.change();return}if(e.code===4002){end('full');return}o.change&&o.change();connect()};sock.onerror=()=>{};
    sock.send('j');if(old){old.onclose=old.onmessage=old.onerror=null;try{old.close()}catch(e){}}}
  const withLeader=i=>i.st&&has(i,i.st.leader)&&(!L.S||ep(i.st)>=ep(L.S))||!!L.S&&has(i,L.S.leader);
  async function connect(){if(busy||dead||paused)return;busy=true;let r=0;
    while(!sock&&!dead&&!paused){if(navigator.onLine===false){o.status('offline');await nap(1500);continue}
      const lead=L.isLeader();const R=await round(3,lead?i=>i.st&&i.st.leader!==o.me&&has(i,i.st.leader)&&better(i.st,L.S)||i.ids.some(x=>x!==o.me&&L.S.members.some(m=>m.id===x)):withLeader);
      if(dead||sock){R.forEach(drop);break}
      if(!R.length){o.status('offline',++fails);await nap(Math.min(5000,400*fails));continue}
      r++;let pick=null;const over=R.find(i=>i.st&&i.st.leader!==o.me&&L.S&&better(i.st,L.S));
      if(over&&lead){L.S=over.st;pick=has(over,over.st.leader)||r>3?over:null}
      else if(lead)pick=R.find(i=>i.ids.some(x=>x!==o.me))||(r>=(L.S.members.length>1?4:1)?R.find(i=>i.st)||R[0]:null);
      else{pick=R.find(withLeader)||(r>=3&&R.find(i=>i.ids.some(x=>x!==o.me)))||(r>=6&&R.find(i=>i.st))||(L.S&&r>=8&&R[0])||null;if(!pick&&!L.S)o.status(r>=8?'nobody':'joining',r)}
      R.forEach(i=>i!==pick&&drop(i));if(pick){if(!L.S&&pick.st){L.S0=pick.st}join(pick);break}
      await nap(r<10?60:r<30?900:2500)}
    busy=false;if(!sock&&!dead&&!paused)setTimeout(connect,300)}
  function hello(){hiAt=Date.now();cast(Object.assign({t:'hi',id:o.me},o.hi()))}
  function who(ids){const was=L.ids,ld=L.S&&L.S.leader||L.S0&&L.S0.leader;L.ids=ids;if(ids.includes(ld)){leaderAt=Date.now();looks=0}
    if(!was.length||!was.includes(o.me)){const q=queue;queue=[];if(L.isLeader()){cast({t:'hi?'});push()}else{hello();q.forEach(send);if(ld&&!ids.includes(ld))heal()}}
    else if(!L.isLeader()&&ld&&ids.includes(ld)&&!was.includes(ld))hello();
    /* whoever holds a line to us is here, whatever the list said; whoever doesn't is given time to come back, counted from now */if(L.isLeader()){let ch=false;const fresh=!was.includes(o.me);L.S.members.forEach(m=>{if(ids.includes(m.id)||m.id===o.me){if(m.away||m.re){m.away=false;delete m.re;delete m.aw;ch=true}}else if(!m.away&&(!m.re||fresh)){m.re=Date.now();ch=true}});if(ch)push()}
    o.change&&o.change()}
  function got(d,from){if(!d||typeof d!=='object')return;
    if(d.t==='state'){if(!d.S)return;const S=d.S;if(!S.members||!S.members.length){if(!L.S||S.leader===L.S.leader)end('ended');return}
      if(L.isLeader()){if(S.leader===o.me||!better(S,L.S)){push();return}}else if(L.S&&ep(S)<ep(L.S))return;
      const me=S.members.some(m=>m.id===o.me);if(!me){if(wasIn&&L.S&&S.leader===L.S.leader&&Date.now()-hiAt>2500){end('removed');return}if(L.isLeader()||wasIn){L.S=S}else L.S0=S;hello();return}
      wasIn=true;leaderAt=Date.now();/* nothing new: no need to draw it all again */const j=JSON.stringify(S);if(j===seen&&L.S&&JSON.stringify(L.S)===j&&fine){return}seen=j;L.S=S;o.status('ok');o.state();return}
    if(d.t==='full'){end('full');return}if(d.t==='no'){end(d.w==='locked'?'locked':'removed');return}
    if(d.t==='hi?'){if(!L.isLeader())hello();return}
    if(d.t==='relay'){o.relay({ch:String(d.ch||'').slice(0,40),d:d.d,from});return}
    if(L.isLeader()){d.id=from;o.lead(d)}else if(d.t==='hi'&&L.S&&!L.S.members.some(m=>m.id===from))door=Date.now()}
  function raw(m){if(!L.open())return false;try{sock.send(JSON.stringify(m));return true}catch(e){return false}}
  function cast(d){return raw({d})}
  function to(id,d){return raw({to:id,d})}
  /* to whoever leads (me, perhaps); kept for a moment if we are between connections */
  function send(d){d.id=o.me;if(L.isLeader())o.lead(d);else if(!raw(L.S&&L.ids.includes(L.S.leader)?{to:L.S.leader,d}:{d})&&queue.length<20)queue.push(d)}
  function push(){/* whoever it belonged to has left for good: it is the leader's now */if(L.isLeader()&&(!L.S.own||!L.S.members.some(m=>m.id===L.S.own)))L.S.own=o.me;if(L.isLeader())cast({t:'state',S:L.S});o.state()}
  /* the party is over: a phone that is changing page would miss it if it were said only once, so it is said for a few seconds, out of sight */
  let last=null;
  function finish(){if(dead||last||!L.S)return;last={t:'state',S:Object.assign({},L.S,{members:[]})};clearInterval(beat);o.change=o.state=o.ended=o.status=o.relay=o.lead=()=>{};cast(last);const t=setInterval(()=>cast(last),400);setTimeout(()=>{clearInterval(t);close()},6000)}
  function end(why){close();o.ended(why)}
  function close(){dead=true;clearInterval(beat);const s=sock;sock=null;L.ids=[];if(s){s.onclose=s.onmessage=null;setTimeout(()=>{try{s.close()}catch(e){}},60)}}
  /* the leader has been gone long enough: the first of us still here takes the party on */
  function takeOver(){const S=L.S||L.S0;if(!S)return;const n=o.hi();L.S=S;if(!S.own)S.own=S.leader;S.leader=o.me;S.ep=ep(S)+1;let m=S.members.find(x=>x.id===o.me);if(!m){m={id:o.me,col:'#ffd23f'};S.members.push(m)}Object.assign(m,n,{away:false});delete m.re;
    S.members.forEach(x=>{if(!L.ids.includes(x.id)&&!x.away&&!x.re)x.re=Date.now()});wasIn=true;o.status('ok');cast({t:'hi?'});push()}
  let healing=false;async function heal(k=0){if(healing||!L.open())return;healing=true;const lead=L.isLeader(),R=await round(3,lead?i=>i.inst!==L.inst&&i.st&&has(i,i.st.leader)&&i.st.leader!==o.me&&better(i.st,L.S):i=>i.inst!==L.inst&&withLeader(i));looks++;
    const v=R.find(i=>i.inst!==L.inst&&i.st&&(lead?has(i,i.st.leader)&&i.st.leader!==o.me&&better(i.st,L.S):withLeader(i)));R.forEach(i=>i!==v&&drop(i));healing=false;
    if(v&&!dead&&(lead||!L.ids.includes((L.S||L.S0||{}).leader))){if(lead)L.S=v.st;L.ids=[];join(v)}else if(v)drop(v);
    /* just after a page change everybody is landing: look again at once, a few times */
    else if(!lead&&k<5&&!dead&&!L.ids.includes((L.S||L.S0||{}).leader))setTimeout(()=>heal(k+1),120)}
  /* a connection lasts five minutes at most: make the next one, on the same copy, before this one ends */
  let renewing=false;async function renew(){if(renewing)return;renewing=true;for(let k=0;k<14&&L.open()&&!dead;k++){const R=await round(2,i=>i.inst===L.inst),v=R.find(i=>i.inst===L.inst);R.forEach(i=>i!==v&&drop(i));if(v){if(!dead)join(v);else drop(v);break}await nap(500)}renewing=false}
  /* only standing in: give it back once its owner has been here for a second or so (not in the middle of everybody changing page) */
  let backAt=0;function giveBack(now){const S=L.S,w=S.own;if(!w||w===o.me)return;const m=S.members.find(x=>x.id===w);if(!m||m.away||m.re||!L.ids.includes(w)){backAt=0;return}if(!backAt){backAt=now;return}if(now-backAt<1200||S.launch&&Math.abs(now-S.launch.at)<4000)return;backAt=0;S.leader=w;S.ep=ep(S)+1;cast({t:'state',S});o.state()}
  /* The leader says who is away, and only after 45 seconds of really being connected without them: time this phone spent asleep, or without a line itself, doesn't count (friends were called away when they weren't).
     A friend who has joined again from another browser leaves an old self behind with the same name: that one goes. */
  function absent(now,slept){if(!L.isLeader())return;const S=L.S;let ch=false;for(const m of S.members){if(!m.re)continue;if(slept||!L.open())m.re=Math.max(m.re,now-Math.min(now-m.re,1000));else if(now-m.re>45000){delete m.re;m.away=true;m.aw=now;ch=true}}
    if(!slept&&L.open()){const ghost=m=>m.id!==o.me&&m.id!==S.own&&!L.ids.includes(m.id)&&(m.away||m.re&&now-m.re>8000)&&m.name&&m.name!=='Player'&&S.members.some(x=>x!==m&&x.name===m.name&&(x.id===o.me||L.ids.includes(x.id)));if(S.members.some(ghost)){S.members=S.members.filter(m=>!ghost(m));ch=true}}if(ch)push()}
  /* one of ours is missing: they may be on another copy of the server, looking for us. Keep looking, or two halves of a party call each other away for good */
  const missing=now=>L.S.members.some(m=>m.re||m.away&&now-(m.aw||0)<6e5)?5:L.S.members.some(m=>m.away)?20:0;
  let pinged=0,n=0,tick=Date.now();const beat=setInterval(()=>{const now=Date.now(),slept=now-tick>6000;tick=now;n++;absent(now,slept);if(!sock){if(!busy&&!paused)connect();return}
    if(now-heard>13000){const s=sock;sock=null;L.ids=[];s.onclose=s.onmessage=null;try{s.close()}catch(e){}o.change&&o.change();connect();return}
    if(now-pinged>5000){pinged=now;try{sock.send('p')}catch(e){}}
    if(now-born>(window.EGLIFE||235000))renew();
    /* where everybody is gets told once, on connecting. If that was lost, put it right: each of us checks what the list says about us, and the leader asks again about anybody who seems to be somewhere else */
    /*fix*/if(L.S&&now-hiAt>2500&&now-born>1500){const m=L.S.members.find(x=>x.id===o.me),h=o.hi();if(L.isLeader()){if(m&&(m.at!==h.at||m.away||m.re)){m.at=h.at;m.away=false;delete m.re;push()}}else if(L.ids.includes(L.S.leader)&&(!m||m.at!==h.at||m.away||m.re))hello()}
    if(L.isLeader()&&n%4===0){const at=o.hi().at;if(at!=='hub'&&L.S.members.some(m=>m.id!==o.me&&L.ids.includes(m.id)&&(m.at!==at||m.away||m.re)))cast({t:'hi?'})}
    const S=L.S||L.S0,ld=S&&S.leader;if(L.isLeader()){giveBack(now);if(!L.isLeader())return;const e=missing(now);if(e&&n%e===0)heal();return}
    if(S&&L.ids.includes(ld)){leaderAt=now;if(!L.S&&now-hiAt>2500)hello();return}
    if(!S){if(now-hiAt>3000)hello();return}
    /* somebody new at the door, or only newcomers here: no sense in waiting the full time */
    const soon=now-door<6000||!L.S;heal();if(looks>=(soon?2:5)&&now-leaderAt>(soon?3000:o.grace?o.grace():10000)){const first=S.members.filter(m=>m.id!==ld&&L.ids.includes(m.id))[0];if(!first||first.id===o.me)takeOver()}},1000);
  /* back on screen: a phone's connection may have died while it slept without telling anybody */
  function wake(){if(dead)return;leaderAt=Math.max(leaderAt,Date.now()-4000);if(paused){paused=false}if(!sock){connect();return}const h=heard;try{sock.send('p')}catch(e){}setTimeout(()=>{if(sock&&heard===h&&!dead){const s=sock;sock=null;L.ids=[];s.onclose=s.onmessage=null;try{s.close()}catch(e){}connect()}},1500)}
  const vis=()=>{if(!document.hidden)wake()};document.addEventListener('visibilitychange',vis);addEventListener('online',wake);addEventListener('pageshow',e=>{if(e.persisted)wake()});
  addEventListener('pagehide',()=>{const s=sock;sock=null;if(s){s.onclose=null;try{s.close()}catch(e){}}});
  if(L.isLeader())o.status('ok');connect();return L}})();
