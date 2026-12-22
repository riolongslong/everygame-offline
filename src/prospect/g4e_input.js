/* =================== STICK, BUTTONS, KEYS AND THE SHOT METER =================== */
function placeStick(){const s=$('#stick');if(!s)return;s.style.left='88px';s.style.top=(H-(H>W?120:84))+'px';s.classList.remove('on','burst');s.querySelector('i').style.cssText=''}
function bindPlay(){const st=$('#stage'),zone=$('#zone'),stk=$('#stick'),R=50;
  zone.addEventListener('pointerdown',e=>{e.preventDefault();begin();const r=st.getBoundingClientRect();const cx=clamp(e.clientX-r.left,62,r.width*.52-20),cy=clamp(e.clientY-r.top,r.height*.54+40,r.height-62);
    S.stk={id:e.pointerId,cx,cy,x:0,y:0,m:0};stk.style.left=cx+'px';stk.style.top=cy+'px';stk.classList.add('on');zone.setPointerCapture(e.pointerId);mvStick(e)});
  const mvStick=e=>{if(!S||!S.stk||S.stk.id!==e.pointerId)return;const r=st.getBoundingClientRect();let dx=(e.clientX-r.left-S.stk.cx)/R,dy=(e.clientY-r.top-S.stk.cy)/R;const m=hyp(dx,dy);if(m>1){dx/=m;dy/=m}
    S.stk.x=dx;S.stk.y=dy;S.stk.m=Math.min(1,m);const k=stk.querySelector('i');k.style.setProperty('--x',dx*R+'px');k.style.setProperty('--y',dy*R+'px');stk.classList.toggle('burst',m>.92)};
  zone.addEventListener('pointermove',mvStick);
  const upStick=e=>{if(S&&S.stk&&S.stk.id===e.pointerId){S.stk=null;placeStick()}};zone.addEventListener('pointerup',upStick);zone.addEventListener('pointercancel',upStick);
  $('#cv').addEventListener('pointerdown',e=>{if(!S)return;if(S.ph==='intro')return begin();if(!iAttack()||!S.me.hold)return;const r=$('#cv').getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    let best=null,bd=46;for(const m of S.mates){const p=proj(m.x,m.y,3.5),d=hyp(p[0]-x,p[1]-y);if(d<Math.max(bd,p[2]*2.4)&&d<bd+12){bd=d;best=m}}if(best)tapPass(best)});
  $('#intro').addEventListener('pointerdown',e=>{e.stopPropagation();begin()});
  const bs=$('#bShoot');bs.addEventListener('pointerdown',e=>{e.preventDefault();begin();bs.classList.add('on');try{bs.setPointerCapture(e.pointerId)}catch(x){}pressShoot()});const rel=()=>{bs.classList.remove('on');releaseShoot()};bs.addEventListener('pointerup',rel);bs.addEventListener('pointercancel',rel);
  for(const[id,f]of[['#bMove',()=>doMove()],['#bPass',passBtn],['#bPick',pickBtn]])$(id).addEventListener('pointerdown',e=>{e.preventDefault();begin();f()});
  if(!window.__prKeys){window.__prKeys=1;addEventListener('keydown',onKey);addEventListener('keyup',onKey);addEventListener('blur',()=>keys.clear())}
  addEventListener('resize',onResize)}
function onResize(){if(!S||!$('#cv'))return removeEventListener('resize',onResize);fitCourt();placeStick()}
function onKey(e){if(!S||!$('#cv')||$('.ov'))return;const k=e.key.length===1?e.key.toLowerCase():e.key,down=e.type==='keydown';
  const mv=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d','Shift'];if(mv.includes(k)){e.preventDefault();down?keys.add(k):keys.delete(k);if(down&&k!=='Shift')begin();return}
  if(k===' '){e.preventDefault();if(down&&!e.repeat){begin();pressShoot()}else if(!down)releaseShoot();return}
  if(!down||e.repeat)return;if(k==='f'||k==='c'){begin();doMove()}else if(k==='e'||k==='q'||k==='p'){begin();passBtn()}else if(k==='r'){begin();pickBtn()}else if(k==='h')hint();else if('1234'.includes(k)&&iAttack()&&S.me.hold)tapPass(S.mates[+k-1])}
function stickVec(){if(S.stk&&S.stk.m>.12)return camVec(S.stk.x,S.stk.y,S.stk.m);let x=0,y=0;if(keys.has('ArrowLeft')||keys.has('a'))x--;if(keys.has('ArrowRight')||keys.has('d'))x++;if(keys.has('ArrowUp')||keys.has('w'))y--;if(keys.has('ArrowDown')||keys.has('s'))y++;
  if(!x&&!y)return{x:0,y:0,m:0};const l=hyp(x,y),m=keys.has('Shift')?1:.74;return camVec(x/l*m,y/l*m,m)}
/* the arc runs from below your hip round to above your head; the top notch is the release point */
function drawMeter(g,p){const m=S.meter||S.lastM;if(!m)return;const live=!!S.meter,Q=S.lastQ,mp=proj(p.x,p.y,hgt(p)+3.6),k=mp[2],R=clamp(k*3.4,44,120),cx=mp[0]+k*.4,cy=mp[1];
  const A0=1.05,A1=-1.2,span=A1-A0,TOP=1.12,ang=u=>A0+span*clamp(u/TOP,0,1),lw=clamp(k*.5,8,17);
  const f=live?(S.t-m.t0)/m.T:Q.f,fill=clamp(f/m.c,0,TOP),g0=(m.c-m.win/2)/m.c,g1=(m.c+m.win/2)/m.c;
  const fade=live?1:clamp((1-(S.t-Q.t))*2.2,0,1);g.save();g.globalAlpha=fade;g.lineCap='round';
  // track
  g.strokeStyle='rgba(0,0,0,.62)';g.lineWidth=lw+5;g.beginPath();g.arc(cx,cy,R,A0,A1,true);g.stroke();
  g.strokeStyle='rgba(255,255,255,.16)';g.lineWidth=lw;g.beginPath();g.arc(cx,cy,R,A0,A1,true);g.stroke();
  // Easy shows the green window; every level shows the notch at the top
  if(G.lvl==='easy'){g.strokeStyle='rgba(63,212,122,.45)';g.lineCap='butt';g.beginPath();g.arc(cx,cy,R,ang(g0),ang(g1),true);g.stroke();g.lineCap='round'}
  // the fill: white while rising, green on a green release, dulled on a miss-timed one
  const col=!live&&Q.green?'#3fd47a':!live?(Q.q>=0?'#f4e6a1':'#ff8f8f'):'#ffffff';
  if(fill>0){if(!live&&Q.green){g.shadowColor='#3fd47a';g.shadowBlur=18}g.strokeStyle=col;g.lineWidth=lw;g.beginPath();g.arc(cx,cy,R,A0,ang(fill),true);g.stroke();g.shadowBlur=0}
  const nt=ang(1),ni=R-lw*.9,no=R+lw*.9;g.strokeStyle='#3fd47a';g.lineWidth=3;g.lineCap='butt';g.beginPath();g.moveTo(cx+Math.cos(nt)*ni,cy+Math.sin(nt)*ni);g.lineTo(cx+Math.cos(nt)*no,cy+Math.sin(nt)*no);g.stroke();
  if(!live){const big=Q.green,fs=Math.round(clamp(k*(big?1.5:1.1),big?24:17,40));g.font=`italic 900 ${fs}px "Barlow Condensed",sans-serif`;g.textAlign='left';g.textBaseline='middle';
    const right=cx+R+lw+fs*4.5<W,tx=right?cx+R+lw:cx+R*.3,ty=right?cy-R*.6:cy-R-fs;g.lineWidth=4;g.strokeStyle='#000';g.strokeText(Q.txt.toUpperCase(),tx,ty);g.fillStyle=big?'#3fd47a':Q.q>=0?'#ffd23f':'#ff6b6b';g.fillText(Q.txt.toUpperCase(),tx,ty)}
  g.restore()}

