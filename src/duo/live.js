/* ===== live-action games =====
   GAME.rt is set. step(G,dt,I) moves the world on; I is each player's controls {x,y,b}. In a party the first player's
   device runs it and sends the whole small state 20 times a second; the other sends only its controls and glides between
   messages. robot(G,l,dt) plays for the computer. Sounds and sparks are events (ev) in the state, shown once on each device.
   GAME.flip turns the view round for the second player, so each of you plays from the bottom of the screen. */
const IN=[{x:0,y:0,b:0},{x:0,y:0,b:0}],TCH=[{x:0,y:0,b:0},{x:0,y:0,b:0}],RI={x:0,y:0,b:0},KY=new Set();
let evSeen=0,sAt=0,iAt=0,rAt=0,gapS=.05,acc=0,STK=[null,null];
const ev=(G,k,x,y,z)=>{G.en=(G.en||0)+1;G.ev=(G.ev||[]).concat([[G.en,k,Math.round(x||0),Math.round(y||0),z||0]]).slice(-7)};
const flipV=()=>GAME.flip&&net()&&U.seat===1;
GAME.turn=()=>2;GAME.move=()=>false;GAME.over=G=>G.w==null?null:{w:G.w};GAME.score=G=>G.sc;GAME.endWait=1500;let tipT=0;const tipO={x:0,y:0,b:0};
/* a hint: for five seconds an arrow shows the way a strong player would go, and says when to press the button */
GAME.hint=()=>{tipT=GAME.tip?9:5;return{t:GAME.tip?GAME.tip:GAME.one?'Press when the yellow ring appears.':`Follow the arrow, and press ${GAME.act} when it glows.`}};GAME.noPull=true;
GAME.fresh=()=>{evSeen=0;FX=[];acc=0;rAt=0;STK=[null,null];for(const t of[...IN,...TCH,RI])t.x=t.y=t.b=0;GAME.clear&&GAME.clear()};
GAME.msg=(G,s,o)=>o?'':GAME.say(G);
GAME.draw=(el,G,s)=>{stage(GAME.W,GAME.H);pads()};
/* controls on screen: drag on the field to steer (or arrow buttons), plus one big button */
function pads(){const two=U.mode==='two',k=U.mode+(net()?U.seat:'');if($('#ex').dataset.k===k)return;$('#ex').dataset.k=k;const b=i=>GAME.race?`<div class="pad p${i} run race"><div class="lr" data-lr="${i}" role="group" aria-label="Steer left or right"><i>◀</i><i>▶</i></div><div class="gb2"><button class="brk" data-i="${i}" data-c="y">BRAKE</button><button class="bg" data-i="${i}" data-c="b">${GAME.act}</button></div></div>`:GAME.one?`<div class="pad p${i} one"><button class="bg" data-i="${i}" data-c="b">${GAME.act}</button></div>`:GAME.btns?`<div class="pad p${i} run"><div class="lr" data-lr="${i}" role="group" aria-label="Run left or right"><i>◀</i><i>▶</i></div><button class="bg" data-i="${i}" data-c="b">${GAME.act}</button></div>`:`<div class="pad p${i}"><button class="bg" data-i="${i}" data-c="b">${GAME.act}</button></div>`;
  $('#ex').innerHTML=two?b(0)+b(1):b(0)+(GAME.btns?'':`<span class="tipx">Drag on the ${GAME.word} to steer</span>`);$('#ex').className='row pads'+(two?' two':'')+(net()&&U.seat===1?' red':'');
  /* left and right are one strip, so a thumb can slide from one to the other without letting go */
  $$('#ex [data-lr]').forEach(e=>{const t=TCH[+e.dataset.lr],set=x=>{const r=e.getBoundingClientRect(),v=x==null?0:x<r.left+r.width/2?-1:1;t.x=v;e.children[0].classList.toggle('dn',v<0);e.children[1].classList.toggle('dn',v>0)};let id=null;e.onpointerdown=x=>{x.preventDefault();id=x.pointerId;try{e.setPointerCapture(id)}catch(_){}set(x.clientX)};e.onpointermove=x=>{if(x.pointerId===id)set(x.clientX)};e.onpointerup=e.onpointercancel=e.onlostpointercapture=x=>{if(x.pointerId===id){id=null;set(null)}};e.oncontextmenu=x=>x.preventDefault()});
  $$('#ex [data-c]').forEach(e=>{const t=TCH[+e.dataset.i],c=e.dataset.c,on=v=>{if(c==='b'){t.b=v;/* a tap quicker than one picture still counts */if(v)t.at=performance.now()}else if(c==='y')t.y=v?1:0;else if(v)t.x=c==='l'?-1:1;else if(t.x===(c==='l'?-1:1))t.x=0;e.classList.toggle('dn',!!v)};e.onpointerdown=x=>{x.preventDefault();try{e.setPointerCapture(x.pointerId)}catch(_){}on(1)};e.onpointerup=e.onpointercancel=e.onlostpointercapture=()=>on(0);e.oncontextmenu=x=>x.preventDefault()})}
/* one-button games (GAME.one): anywhere on the picture is the button too, each half for one player when two share a phone */
const ONE={};
GAME.down=(x,y,e)=>{if(GAME.one){e.preventDefault();try{CV.setPointerCapture(e.pointerId)}catch(_){}const i=U.mode==='two'&&x>VW/2?1:0;ONE[e.pointerId]=i;TCH[i].b=1;return true}if(GAME.btns)return true;const i=U.mode==='two'&&y<VH/2?1:0;if(STK[i])return true;e.preventDefault();try{CV.setPointerCapture(e.pointerId)}catch(_){}STK[i]={id:e.pointerId,x,y,cx:x,cy:y};return true};
GAME.over_=(x,y,e)=>{for(const i of[0,1]){const s=STK[i];if(!s||s.id!==e.pointerId)continue;s.cx=x;s.cy=y;const dx=x-s.x,dy=y-s.y,l=hyp(dx,dy),m=Math.min(1,l/34);if(l>44){s.x=x-dx/l*44;s.y=y-dy/l*44}TCH[i].x=l>5?dx/l*m:0;TCH[i].y=l>5?dy/l*m:0}return true};
GAME.up=(x,y,e)=>{if(GAME.one&&e.pointerId in ONE){TCH[ONE[e.pointerId]].b=0;delete ONE[e.pointerId];return}for(const i of[0,1])if(STK[i]&&STK[i].id===e.pointerId){STK[i]=null;TCH[i].x=TCH[i].y=0}};
addEventListener('keydown',e=>{if(!G||e.target.tagName==='INPUT'||!$('#ov').hidden)return;const k=e.key.toLowerCase();if(/^arrow| |enter/.test(k))e.preventDefault();KY.add(k)});addEventListener('keyup',e=>KY.delete(e.key.toLowerCase()));/* nothing may stay pressed when the phone takes the finger away: another app, a call, a swipe, a menu over the game */const letGo=()=>{KY.clear();for(const t of TCH)t.x=t.y=t.b=0;STK=[null,null];for(const k in ONE)delete ONE[k];$$('#ex .dn').forEach(e=>e.classList.remove('dn'))};addEventListener('blur',letGo);document.addEventListener('visibilitychange',letGo);addEventListener('pagehide',letGo);
function mineIn(i,o){const two=U.mode==='two',h=(...k)=>k.some(q=>KY.has(q))?1:0,wasd=i===0,ar=i===1||!two;let x=0,y=0,b=0;if(wasd){x+=h('d')-h('a');y+=h('s')-h('w');b|=h(' ')}if(ar){x+=h('arrowright')-h('arrowleft');y+=h('arrowdown')-h('arrowup');b|=h('enter');if(!two)b|=h(' ')}if(GAME.btns&&y<0)b=1;const l=hyp(x,y);if(l>1){x/=l;y/=l}const t=TCH[i];o.x=clamp(x+t.x,-1,1);o.y=clamp(y+t.y,-1,1);o.b=b||t.b||GAME.btns&&performance.now()-(t.at||-99)<45?1:0;return o}
const r2=(k,v)=>typeof v==='number'?Math.round(v*100)/100:v;
function sendS(){D.send({k:'s',g:U.g,d:JSON.parse(JSON.stringify(G,r2))})}
/* from the other device */
function liveMsg(m){if(m.k==='i'&&U.seat===0){RI.x=clamp(+m.x||0,-1,1);RI.y=clamp(+m.y||0,-1,1);RI.b=m.b?1:0;return}if(m.k!=='s'||U.seat===0||!m.d||!G)return;const t=performance.now(),o=GAME.objs(G),N=m.d;gapS=clamp((t-(rAt||t-50))/1000,.03,.25);rAt=t;const n=GAME.objs(N);n.forEach((q,i)=>{const p=o[i];if(!p)return;const sx=p.sx??p.x,sy=p.sy??p.y;q.sx=q.x;q.sy=q.y;const jump=hyp(q.x-sx,q.y-sy)>(GAME.jump||70);q.gx=jump?0:(q.x-sx)/gapS;q.gy=jump?0:(q.y-sy)/gapS;q.ox=jump?0:clamp(p.x+(p.ox||0)-q.x,-40,40);q.oy=jump?0:clamp(p.y+(p.oy||0)-q.y,-40,40)});G=N;if(GAME.over(G))next()}
function glide(dt){if(performance.now()-rAt>400)return;const k=Math.exp(-12*dt);for(const q of GAME.objs(G)){q.x+=(q.gx||0)*dt;q.y+=(q.gy||0)*dt;q.ox=(q.ox||0)*k;q.oy=(q.oy||0)*k}}
const X=o=>o.x+(o.ox||0),Y=o=>o.y+(o.oy||0);
let lT=0;(function lf(t){const dt=Math.min(.05,(t-lT)/1000||0);lT=t;requestAnimationFrame(lf);if(!G||!U.seatOk&&net()&&U.seat<0&&!G)return;const n=net(),held=!$('#ov').hidden&&!n;
  if(!GAME.over(G)&&!held){if(n&&U.seat!==0){if(U.seat===1){const I=mineIn(0,IN[1]);if(flipV()){I.x=-I.x;I.y=-I.y}const s=I.x.toFixed(2)+I.y.toFixed(2)+I.b;if(t-iAt>45&&(s!==lf.s||t-iAt>300)){iAt=t;lf.s=s;D.send({k:'i',g:U.g,x:r2(0,I.x),y:r2(0,I.y),b:I.b})}}glide(dt)}
    else{mineIn(0,IN[0]);if(n)Object.assign(IN[1],RI);else if(U.mode==='two')mineIn(1,IN[1]);acc+=dt*SPD;while(acc>=1/60){acc-=1/60;if(U.mode==='cpu')GAME.robot(G,U.lvl,1/60,IN[1],1);if(window.BOT)GAME.robot(G,'normal',1/60,IN[0],0);GAME.step(G,1/60,IN);if(GAME.over(G))break}
      if(n&&t-sAt>48){sAt=t;sendS()}if(GAME.over(G)){if(n)sendS();next()}$('#msg').textContent!==GAME.say(G)&&($('#msg').textContent=GAME.say(G))}
    if(tipT>0){tipT-=dt;const s=Math.max(0,me());GAME.robot(G,'hard',dt,tipO,s)}const sc=G.sc.join();if(sc!==lf.sc){lf.sc=sc;paint()}}
  else if(n&&U.seat===0&&GAME.over(G)&&t-sAt>400){sAt=t;sendS()}
  for(const e of G.ev||[])if(e[0]>evSeen){evSeen=e[0];GAME.show(e[1],e[2],e[3],e[4])}})(0);
/* draw the field, turned round for the second player, with the finger's joystick on top */
function tipArrow(g,x,y){if(tipT<=0||!G||GAME.over(G))return;const m=hyp(tipO.x,tipO.y);if(m>.1){const a=Math.atan2(tipO.y,tipO.x);arrow(g,x+Math.cos(a)*16,y+Math.sin(a)*16,a,.35,70)}if(tipO.b)disc(g,x,y,26,null,'#ffe45c',5)}
function field(g,fn){g.save();if(flipV()){g.translate(VW,VH);g.rotate(Math.PI)}fn();if(tipT>0){const c=GAME.objs(G)[Math.max(0,me())];tipArrow(g,X(c),Y(c))}g.restore();STK.forEach((s,i)=>{if(!s)return;disc(g,s.x,s.y,34,'rgba(255,255,255,.13)','rgba(255,255,255,.4)',2);disc(g,s.x+TCH[i].x*34,s.y+TCH[i].y*34,15,'rgba(255,255,255,.55)')})}
function upright(g,x,y,fn){g.save();g.translate(x,y);if(flipV())g.rotate(Math.PI);fn();g.restore()}
