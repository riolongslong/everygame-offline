/* =================== STICK, BUTTONS, KEYS AND THE SHOT METER =================== */
/* on a phone held upright the court is turned a quarter, so it always fills the screen the long way (OPT.side; off in the pause menu) */
let TURN=false;function turnPage(){TURN=OPT.side&&document.body.classList.contains('oncourt')&&innerHeight>innerWidth&&innerWidth<700;document.body.classList.toggle('turned',TURN)}
/* where a finger is on the stage, whichever way up it is */
const spot=e=>{const r=$('#stage').getBoundingClientRect();return TURN?[e.clientY-r.top,r.right-e.clientX]:[e.clientX-r.left,e.clientY-r.top]};
function placeStick(){const s=$('#stick');if(!s)return;s.style.left=(W>H?112:88)+'px';s.style.top=(H-(H>W?120:92))+'px';s.classList.remove('on','burst');s.querySelector('i').style.cssText=''}
function bindPlay(){const st=$('#stage'),zone=$('#zone'),stk=$('#stick'),R=50;
  zone.addEventListener('pointerdown',e=>{e.preventDefault();begin();const[px,py]=spot(e);const cx=clamp(px,62,W*.5-20),cy=clamp(py,H*(H>W?.54:.34)+30,H-62);
    S.stk={id:e.pointerId,cx,cy,x:0,y:0,m:0};stk.style.left=cx+'px';stk.style.top=cy+'px';stk.classList.add('on');zone.setPointerCapture(e.pointerId);mvStick(e)});
  const mvStick=e=>{if(!S||!S.stk||S.stk.id!==e.pointerId)return;const[px,py]=spot(e);let dx=(px-S.stk.cx)/R,dy=(py-S.stk.cy)/R;const m=hyp(dx,dy);if(m>1){dx/=m;dy/=m}
    S.stk.x=dx;S.stk.y=dy;S.stk.m=Math.min(1,m);const k=stk.querySelector('i');k.style.setProperty('--x',dx*R+'px');k.style.setProperty('--y',dy*R+'px');stk.classList.toggle('burst',m>.92)};
  zone.addEventListener('pointermove',mvStick);
  const upStick=e=>{if(S&&S.stk&&S.stk.id===e.pointerId){S.stk=null;placeStick()}};zone.addEventListener('pointerup',upStick);zone.addEventListener('pointercancel',upStick);
  $('#cv').addEventListener('pointerdown',e=>{if(!S)return;if(S.ph==='intro')return begin();if(S.ev&&S.ev.k==='line')return evTapMate(...spot(e));if(!iAttack()||!S.me.hold)return;const[x,y]=spot(e);
    let best=null,bd=46;for(const m of S.mates){const p=proj(m.x,m.y,3.5),d=hyp(p[0]-x,p[1]-y);if(d<Math.max(bd,p[2]*2.4)&&d<bd+12){bd=d;best=m}}if(best)tapPass(best)});
  $('#intro').addEventListener('pointerdown',e=>{e.stopPropagation();begin()});
  const bs=$('#bShoot');bs.addEventListener('pointerdown',e=>{e.preventDefault();begin();bs.classList.add('on');try{bs.setPointerCapture(e.pointerId)}catch(x){}pressShoot()});const rel=()=>{bs.classList.remove('on');releaseShoot()};bs.addEventListener('pointerup',rel);bs.addEventListener('pointercancel',rel);
  /* Drive: hold it to go. On defence the same button guards while it is held and reaches for the ball on a quick tap */
  const bd=$('#bDrive'),dn=e=>{e.preventDefault();begin();bd.classList.add('on');bd._s={x:e.clientX,y:e.clientY};try{bd.setPointerCapture(e.pointerId)}catch(x){}driveOn()},du=()=>{const u=bd._s&&bd._s.up;bd._s=null;bd.classList.remove('on');if(u){$('#bShoot').classList.remove('on');releaseShoot();S&&(S.slam=0);S&&(S.drv=0,S.grd=0);return}driveOff()};bd.addEventListener('pointermove',e=>slideUp(e,bd));bd.addEventListener('pointerdown',dn);bd.addEventListener('pointerup',du);bd.addEventListener('pointercancel',du);
  /* Pass: a tap passes; held, it calls a team-mate over to set a screen */
  const bp=$('#bPass'),pu=()=>{const h=bp._h;bp._h=0;clearTimeout(h);bp.classList.remove('on');if(h&&S&&iAttack())passBtn()};bp.addEventListener('pointerdown',e=>{e.preventDefault();begin();if(!iAttack())return switchBtn();if(!S.me.hold||S.adv||S.n<3||S.ev)return passBtn();bp.classList.add('on');try{bp.setPointerCapture(e.pointerId)}catch(x){}clearTimeout(bp._h);bp._h=setTimeout(()=>{bp._h=0;pickBtn()},330)});bp.addEventListener('pointerup',pu);bp.addEventListener('pointercancel',()=>{clearTimeout(bp._h);bp._h=0;bp.classList.remove('on')});
  if(!window.__ebKeys){window.__ebKeys=1;addEventListener('keydown',onKey);addEventListener('keyup',onKey);addEventListener('blur',letGo);addEventListener('visibilitychange',()=>document.hidden&&letGo())}
  addEventListener('resize',onResize)}
/* slide the thumb up off Drive (or Guard) and it becomes the button above: finish at the rim, or go up to block */
function slideUp(e,b){const st=b._s;if(!st||st.up)return;const r=TURN?e.clientX-st.x:st.y-e.clientY;if(r>34){st.up=1;S&&(S.slam=iAttack());$('#bShoot').classList.add('on');pressShoot()}}
/* a call, a swipe or another app takes the finger away without saying so: nothing may stay pressed */
function letGo(){keys.clear();if(!S)return;S.drv=S.grd=S.slam=0;S.stk=null;S.meter&&releaseShoot();const b=$('#bDrive');if(b)b._s=null;$$('.rb.on').forEach(x=>x.classList.remove('on'));if($('#cv'))placeStick()}
function driveOn(){if(!S)return;if(iAttack()){S.drv=1;S.dT=S.me.hold?S.t:0;if(!S.me.hold&&S.ph==='live'&&!S.ball.ps)callBall()}else S.grd=S.t||.001}
function driveOff(){if(!S)return;const g=S.grd,d=S.drv&&S.dT;S.drv=0;S.dT=0;if(d&&iAttack()&&S.t-d<.2&&!S.meter)doMove();S.grd=0;if(g&&!iAttack()&&S.t-g<.22)reachSteal()}
function onResize(){turnPage();if(!S||!$('#cv'))return removeEventListener('resize',onResize);fitCourt();placeStick()}
/* the keys can be changed in the settings */
const KEYS0={shoot:' ',pass:'e',drive:'Shift',move:'q',swap:'Tab',pick:'r'},KEYN={shoot:'Shoot, block, jump',pass:'Pass',drive:'Drive, or guard and steal',move:'Skill move',swap:'Switch player',pick:'Ask for a screen'};
let KEYM=(()=>{try{return{...KEYS0,...JSON.parse(localStorage.getItem('egbb.keys')||'{}')}}catch(e){return{...KEYS0}}})();const keyOf=e=>e.key.length===1?e.key.toLowerCase():e.key,keyName=k=>k===' '?'Space':k.length===1?k.toUpperCase():k;
function onKey(e){if(!S||!$('#cv')||$('.ov'))return;const k=keyOf(e),down=e.type==='keydown';
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d'].includes(k)){e.preventDefault();down?keys.add(k):keys.delete(k);if(down)begin();return}
  if(k===KEYM.shoot){e.preventDefault();if(down&&!e.repeat){begin();pressShoot()}else if(!down)releaseShoot();return}
  if(k===KEYM.drive){e.preventDefault();if(down&&!e.repeat){begin();driveOn()}else if(!down)driveOff();return}
  if(!down||e.repeat)return;if(k===KEYM.swap){e.preventDefault();begin();iAttack()?passBtn():switchBtn()}else if(k===KEYM.move){begin();doMove()}else if(k===KEYM.pass){begin();iAttack()?passBtn():switchBtn()}else if(k===KEYM.pick){begin();pickBtn()}else if(k==='h')hint();else if(k==='Escape'||k==='p')$('#menuB')&&$('#menuB').click();else if('1234'.includes(k)&&iAttack()&&S.me.hold){const m=S.mates[+k-1];m&&(S.ev&&S.ev.k==='line'?evPass(m):tapPass(m))}}
function stickVec(){if(S.stk&&S.stk.m>.12)return camVec(S.stk.x,S.stk.y,S.stk.m);let x=0,y=0;if(keys.has('ArrowLeft')||keys.has('a'))x--;if(keys.has('ArrowRight')||keys.has('d'))x++;if(keys.has('ArrowUp')||keys.has('w'))y--;if(keys.has('ArrowDown')||keys.has('s'))y++;
  if(!x&&!y)return{x:0,y:0,m:0};const l=hyp(x,y),m=1;return camVec(x/l*m,y/l*m,m)}
/* a bar beside the shooter: red at the bottom, green near the top. Let go as the marker reaches the green */
function drawMeter(g,p){const m=S.meter||S.lastM;if(!m)return;const live=!!S.meter,Q=S.lastQ,mp=proj(p.x,p.y,hgt(p)+3.4),k=mp[2],h=clamp(k*5.6,84,190),w=clamp(k*.62,10,18),sd=mp[0]>W*.62?-1:1,x=mp[0]+sd*clamp(k*2.7,40,96)-w/2,y=clamp(mp[1]-h*.62,54,H-h-20),TOP=1.24,at=u=>y+h-h*clamp(u/m.c/TOP,0,1),f=live?(S.t-m.t0)/m.T:Q.f,win=Math.max(m.win,.05);
  const fade=live?1:clamp((1-(S.t-Q.t))*2.2,0,1);g.save();g.globalAlpha=fade;const rr=(a,b,c,d,r)=>{g.beginPath();g.roundRect(a,b,c,d,r)};
  g.fillStyle='rgba(8,9,14,.82)';rr(x-4,y-4,w+8,h+8,w*.5+4);g.fill();g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=1.5;g.stroke();
  const gr=g.createLinearGradient(0,y+h,0,y),c=1/TOP,b=win/2/m.c/TOP;gr.addColorStop(0,'#c8202b');gr.addColorStop(c*.5,'#f07a1c');gr.addColorStop(Math.max(0,c-b*2.6),'#ffd23f');gr.addColorStop(Math.max(0,c-b*1.02),'#d9e34a');gr.addColorStop(Math.max(0,c-b),'#22c55e');gr.addColorStop(Math.min(1,c+b),'#22c55e');gr.addColorStop(Math.min(1,c+b*1.02),'#ffd23f');gr.addColorStop(1,'#d23a1c');g.save();rr(x,y,w,h,w*.5);g.clip();g.fillStyle=gr;g.fillRect(x,y,w,h);g.fillStyle='rgba(6,8,14,.62)';g.fillRect(x,y,w,Math.max(0,at(f)-y));g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x+w*.18,y,w*.2,h);g.restore();
  // the green is always outlined, so you know where to stop
  g.strokeStyle='#7dffa8';g.lineWidth=2;const g1=at(m.c+win/2),g0=at(m.c-win/2);g.strokeRect(x-2.5,g1,w+5,g0-g1);
  const my=at(f);g.fillStyle='#fff';g.strokeStyle='#0a0b12';g.lineWidth=2;g.beginPath();g.moveTo(x-3,my);g.lineTo(x-13,my-7);g.lineTo(x-13,my+7);g.closePath();g.stroke();g.fill();g.fillRect(x-3,my-1.5,w+6,3);
  if(!live){const big=Q.green,C=S.lastC&&Math.abs(S.lastC.t-Q.t)<.3?S.lastC:null,fs=Math.round(clamp(k*(big?1.2:.95),big?22:17,32)),tx=sd>0?x+w+12:x-18,tt=(t,yy,z,c)=>{g.font=`italic 900 ${z}px "Barlow Condensed",sans-serif`;g.textAlign=sd>0?'left':'right';g.textBaseline='middle';g.lineWidth=5;g.lineJoin='round';g.strokeStyle='rgba(6,8,14,.9)';g.strokeText(t,tx,yy);g.fillStyle=c;g.fillText(t,tx,yy)};
    tt((Q.txt||'').toUpperCase(),y+h*.2,fs,big?'#4ade80':Q.q>=0?'#ffd23f':'#ff6b6b');if(C)tt(C.cx,y+h*.2+fs*.95,Math.round(fs*.68),/Heavily/.test(C.cx)?'#ff8f7a':/ontested/.test(C.cx)?'#ffd9a0':'#d6ffe4')}
  g.restore()}
