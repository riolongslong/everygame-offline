/* =================== CAMERA, REPLAYS AND THE FRAME ===================
   TV: the sideline broadcast camera, sliding along with the ball. Behind: over your shoulder, looking at the hoop. High: the whole half court from above. */
const CAMS={tv:'Broadcast',side:'High sideline',behind:'Behind',high:'Wide tactical'};
const OPT={get cam(){return localStorage.getItem('egbb.cam')||'tv'},set cam(v){localStorage.setItem('egbb.cam',v)},get names(){return localStorage.getItem('egbb.nm2')==='1'},set names(v){localStorage.setItem('egbb.nm2',v?'1':'0')},get tn(){return +localStorage.getItem('egbb.tn')||0},set tn(v){localStorage.setItem('egbb.tn',v)},get side(){return localStorage.getItem('egbb.side')!=='0'},set side(v){localStorage.setItem('egbb.side',v?'1':'0')},get rep(){return localStorage.getItem('egbb.rep')!=='0'},set rep(v){localStorage.setItem('egbb.rep',v?'1':'0')}};
const CV={kick:-9,p:T3&&V(60,27,20),l:T3&&V(0,3,20),f:30,init:false};
function camGoal(){const a=W/H,b=S.ball,me=S.me,tall=a<.8,m=S.ev&&S.ev.k==='spots'?'behind':OPT.cam;let p,l,f;
  const bx=b.own?b.own.x:b.x,by=b.own?b.own.y:b.y;
  if(m==='behind'){const q=!iAttack()?(S.holder||me):me,dx=(q.x-HOOP.x)*.5,dy=Math.max(0,q.y-HOOP.y)+9,l0=hyp(dx,dy),ux=dx/l0,uy=dy/l0,D=tall?17:14;p=[q.x+ux*D,tall?11.5:8.6,q.y+uy*D];l=[q.x*.55-ux*2,tall?1.2:3.6,Math.max(3,q.y-uy*11)];f=tall?56:44}
  else if(m==='high'){const span=tall?37:56,D=50;p=[0,39,48];l=[0,tall?-6:0,tall?17:14];f=2*Math.atan(span/a/2/D)*57.3}
  else if(m==='side'&&!tall){const sg=AR.flip?-1:1,cy=by<40?clamp(by*.6+6,13,32):Math.min(80,31+(by-40)*1.04),D=hyp(56,33),wx=clamp(bx*sg,-22,22);p=[(56)*sg,35,cy+lerp(7,-3,seg(by,40,84))];l=[(wx*.3-1)*sg,1.5,cy];f=2*Math.atan(29*(a>1.6?1:1.6/a)/2/D)*57.3}
  else if(!tall){/* low enough to feel close, high enough to see the floor: the players about a quarter of the picture high */const sg=AR.flip?-1:1,far=by>40,cy=by<40?clamp(by*.62+5.2,11.5,31):Math.min(82,30+(by-40)*1.06),D=hyp(48,12),h=b.own,go=!far&&h&&h.hold&&(h.spd>6.5||h.shoot>0&&h.shoot<.6)&&S.ph==='live',air=S.ph==='air'||S.ph==='loose';CV.in=(CV.in||0)+((go?1:0)-(CV.in||0))*(go?.03:.022);const n=CV.in,sv=(far?21:air?18.5:lerp(17.6,12.6,n))*(a>1.6?1:1.6/a),wx=clamp(bx*sg,-22,22);p=[(48+wx*.12)*sg,far?16:lerp(14.2,10.4,n),cy+lerp(9,-3,seg(by,40,84))-n*1.5];l=[wx*lerp(.5,.8,n)*sg,(air?4.6:lerp(3,3.7,n))-Math.max(0,wx)*.05,lerp(cy-.5,by*.8+2,n*.6)];f=2*Math.atan(sv/2/D)*57.3}
  else{const sp=tall?26.5:a<1.25?38:45,sg=AR.flip?-1:1,cy=by<34?tall?clamp(by*.56+3.6,9,36):clamp(by*.62+6.2,10,40):Math.min(80,(tall?22.6:27.3)+(by-34)*1.02),D=hyp(58,24),ah=lerp(11,-4,seg(by,36,84));p=[56*sg,tall?23:16,cy+ah];l=[bx*.16-sg,tall?.4:3.4,cy-.6];f=2*Math.atan(sp/a/2/D)*57.3}
  return{p,l,f:Math.min(f,66)}}
function setCam3(p,l,f){cam.position.set(p[0],p[1],p[2]);cam.fov=f;cam.up.set(0,1,0);cam.lookAt(l[0],l[1],l[2]);cam.updateProjectionMatrix();cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert()}
function camTick(dt){const g=camGoal(),k=CV.init?1-Math.exp(-dt*(OPT.cam==='behind'?5:3.4)):1;
  CV.p.lerp(tg.set(...g.p),k);CV.l.lerp(tg.set(...g.l),k);CV.f+=(g.f-CV.f)*k;CV.init=true;
  // before tip-off of a possession: float in from the stands
  if(S.introT==null)S.introT=0;S.introT+=dt;const e=S.ph==='intro'?1-ez(S.introT/2.6):0,kk=S.t-CV.kick<.35?Math.sin((S.t-CV.kick)*60)*.22*(1-(S.t-CV.kick)/.35):0;if(e>0){const w=e*.9;setCam3([CV.p.x+w*-14,CV.p.y+w*17,CV.p.z+w*34],[CV.l.x,CV.l.y+w*7,CV.l.z+w*9],CV.f+w*14);return}
  // a nudge in on a dunk, a shiver when the rim takes a hit
  const sh=S.rimShake&&S.t-S.rimShake<.3?(1-(S.t-S.rimShake)/.3)*.16:0,z=S.me&&S.me.shotK==='dunk'&&S.me.shoot>0?.86:1;CV.z=(CV.z||1)+(z-(CV.z||1))*Math.min(1,dt*7);
  setCam3([CV.p.x,CV.p.y+Math.sin(S.t*70)*sh+kk,CV.p.z],[CV.l.x,CV.l.y,CV.l.z],CV.f*CV.z)}
/* the stick works in screen directions: turn them into court directions for whichever camera is on */
function camVec(x,y,m){if(!cam)return{x,y,m};let fx=CV.l.x-CV.p.x,fz=CV.l.z-CV.p.z;const l=hyp(fx,fz)||1;fx/=l;fz/=l;return{x:-fz*x-fx*y,y:fx*x-fz*y,m}}

/* ---------- replays ---------- */
let NOREP=false;
function startReplay(r,done){if(!S||REC.n<40)return done();S.rep={k:r.k,t:r.t-(r.k==='three'?1.75:1.35),end:r.t+(r.k==='dunk'?.95:.65),ev:r.t,who:r.who,done,side:(r.who?r.who.x:1)>=0?1:-1};const st=$('#stage');st.classList.add('rep');const d=document.createElement('div');d.className='repb';d.innerHTML='<b>Replay</b><span>Tap to skip</span>';st.appendChild(d);d.onpointerdown=e=>{e.preventDefault();endReplay()};sfx('swish')}
function endReplay(){const r=S&&S.rep;if(!r)return;POOL.forEach(f=>f.root.visible=!!f.owner);S.rep=null;const d=$('.repb');d&&d.remove();$('#stage')&&$('#stage').classList.remove('rep');r.done()}
function replayTick(dt){const r=S.rep,slow=Math.abs(r.t-r.ev)<.5?.32:.6;r.t+=dt*slow;if(r.t>=r.end)return endReplay();const b=playFrame(r.t);if(!b)return endReplay();
  const u=clamp((r.t-r.ev+1.4)/2.2,0,1),sd=r.side;let p,l,f=38;
  if(r.k==='three'&&r.t<r.ev-.62){const w=r.who;p=[w.x+sd*6.5,3.6,w.y+9];l=[lerp(w.x,HOOP.x,.12),lerp(5.6,Math.min(b.y,11),.45),lerp(w.y,HOOP.y,.12)];f=44}
  else if(r.k==='three'){p=[sd*8,7.2,16.5];l=[b.x*.4,lerp(9,Math.min(b.y,13),.4),HOOP.y+1];f=44}
  else if(r.k==='dunk'){p=[sd*lerp(13,8.5,u),lerp(4,7.5,u),lerp(17,13,u)];l=[b.x*.6,lerp(5.5,8,u),lerp(b.z,HOOP.y,.4)];f=42}
  else{const w=r.who||S.me;p=[w.x+sd*lerp(13,9,u),lerp(6.5,4,u),w.y+lerp(9,12,u)];l=[lerp(w.x,b.x,.3),4.4,lerp(w.y,b.z,.3)];f=36}
  if(W<H)f*=1.35;setCam3(p,l,f);/* nobody stands in front of the lens */for(const q of POOL){const o=q.root.position;if(q.root.visible&&q.owner!==r.who&&hyp(o.x-p[0],o.z-p[2])<5.5)q.root.visible=false}}

/* ---------- one frame ---------- */
const spinAx=T3&&V();
function placeBall(dt){const b=S.ball,m=AR.ball,px=b.vX,to=[b.x,Math.max(BALL_R,b.z),b.y];
  // a change of hands is a quick move, not a jump
  if(px&&!b.bl&&hyp(to[0]-px[0],to[1]-px[1],to[2]-px[2])>1.5&&b.own)b.bl={t:S.t,f:px};let q=to;if(b.bl){const k=(S.t-b.bl.t)/.16;if(k>=1)b.bl=null;else q=to.map((v,i)=>lerp(b.bl.f[i],v,ez(k)))}
  if(px){const vx=(q[0]-px[0])/Math.max(dt,.004),vz=(q[2]-px[2])/Math.max(dt,.004);if(b.fl&&!b.fl.pass){spinAx.set(b.fl.p1.y-b.fl.p0.y,0,-(b.fl.p1.x-b.fl.p0.x)).normalize();m.rotateOnWorldAxis(spinAx,-11*dt)}else{const l=hyp(vx,vz);if(l>.5){spinAx.set(vz/l,0,-vx/l);m.rotateOnWorldAxis(spinAx,Math.min(l,16)*dt*1.2)}}}
  b.vX=q;m.position.set(q[0],q[1],q[2])}
function draw(dt){if(!R3||!ctx)return;const g=ctx,now=S.t;g.clearRect(0,0,W,H);
  AR.crowdU.uT.value=performance.now()/1000%1000;const cw=S.ph==='over'||S.rep||S.ph==='net'?S.cheerTo||0:S.ph==='air'?.22:S.clock<6&&S.mode!=='shoot'?.12:.05;AR.cheer+=(cw-AR.cheer)*Math.min(1,dt*(cw>AR.cheer?6:1.1));AR.crowdU.uC.value=AR.cheer;AR.ledT.offset.x=(performance.now()/26000)%1;
  if(S.rep){replayTick(dt);if(!S||S.rep){AR.ring.visible=false;blobs(true);render3D()}return}
  const all=allPl();if(S.mode==='live')for(const m of S.mates)m.open=iAttack()&&S.me.hold&&(MX.lvl==='easy'||S.showOpen>now)&&S.ph==='live'&&m.y<34&&openness(m)>5.2;for(const p of all)posePlayer(p,figOf(p),dt,now);placeBall(dt);tickHoop(now,S.net,S.rimShake||-9);setClock3D(S.ev?S.ev.t?S.gclk:0:S.clock);
  if(S.ph!=='intro')recFrame(now);AR.ring.visible=true;AR.ring.position.set(S.me.x,.035,S.me.y);AR.ring.rotation.z=now*.9;tickRef(dt,now);blobs();lightAt(clamp(CV.l.z,14,80));drawZones(now);camTick(dt);render3D();overlay(g,now,all)}
/* the referee keeps level with play along the far side */
function tickRef(dt,now){const r=S.ref;if(!r)return;const s=AR.flip?1:-1,ty=clamp(S.ball.y,8,86);if(r.fl0!==S.flip){if(r.fl0!==undefined){r.y=LEN-r.y;r.yaw+=Math.PI}r.fl0=S.flip}r.x=s*27.2;const v=clamp((ty+7-r.y)*1.3,-13,13);r.vy+=(Math.abs(ty+7-r.y)<2?-r.vy:v-r.vy)*Math.min(1,dt*3);r.y+=r.vy*dt;r.spd=Math.abs(r.vy);const w=r.spd>4?Math.atan2(0,r.vy)+angD(angTo(r,S.ball.x,S.ball.y),Math.atan2(0,r.vy))*.4:angTo(r,S.ball.x,S.ball.y);r.yaw+=angD(w,r.yaw)*Math.min(1,dt*6);posePlayer(r,figOf(r),dt,now)}
function blobs(rep){let i=0;const put=(x,h,y,r)=>{const b=AR.blobs[i++];if(b){b.position.x=x;b.position.z=y;b.scale.setScalar(Math.max(.01,r*(1-h*.07)))}};for(const f of POOL)if(f.root.visible)put(f.root.position.x,f.root.position.y,f.root.position.z,3.1);const b=AR.ball.position;put(b.x,b.y,b.z,1.15);while(i<AR.blobs.length)AR.blobs[i++].scale.setScalar(.001)}
/* labels and arrows over the picture */
function overlay(g,now,all){const txt=(t,x,y,s,c,al,st)=>{g.font=`${st||'italic 900'} ${s}px "Barlow Condensed",sans-serif`;g.textAlign=al||'center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=Math.max(3,s*.18);g.strokeStyle='rgba(0,0,0,.75)';g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y)};
  for(const p of all){const h=proj(p.x,p.y,hgt(p)+(p.def?6.4:6.95)*(p.ht||79)/78.6),fs=clamp(h[2]*.9,12,24);
    if(p===S.me&&S.ph!=='over'&&W<H){const y=h[1]+Math.sin(now*4)*2;g.fillStyle='#ff8a2a';g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=2;g.beginPath();g.moveTo(h[0],y);g.lineTo(h[0]-8,y-11);g.lineTo(h[0]+8,y-11);g.closePath();g.stroke();g.fill()}
    if(p.open&&p.team==='us'&&p!==S.me)txt('OPEN',h[0],h[1],fs,'#3fd47a');if(p.warn)txt('!',h[0],h[1]-6,fs*1.9,'#ff3b30');
    if(p.flash>now){const q=proj(p.x,p.y,0);g.strokeStyle='#3fd47a';g.lineWidth=3;g.beginPath();g.ellipse(q[0],q[1],q[2]*1.7,q[2]*.7,0,0,7);g.stroke()}}
  if(S.ph!=='over')for(const p of all){if(!p.nm||!OPT.names&&p!==S.me&&p!==S.holder)continue;const q=proj(p.x,p.y,0),f=clamp(q[2]*.95,11,19);g.font=`700 ${f}px "Barlow Condensed",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=3;g.strokeStyle='rgba(0,0,0,.72)';const y=q[1]+q[2]*.75+f*.6;g.strokeText(p.nm,q[0],y);g.fillStyle=p===S.me?'#fff':p.team==='us'?'#fff':'#cfd6e6';g.fillText(p.nm,q[0],y)}
  drawDef(g);
  if(S.arrow>now&&S.ph==='live'){const a=proj(S.me.x,S.me.y,0),c=proj(HOOP.x,HOOP.y+2.5,0);g.save();g.globalAlpha=.75+.25*Math.sin(now*10);g.strokeStyle='#3fd47a';g.lineWidth=5;g.setLineDash([10,8]);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(c[0],c[1]);g.stroke();g.restore()}
  if(S.meter||(S.lastQ&&now-S.lastQ.t<1))drawMeter(g,S.me);
  S.shouts=(S.shouts||[]).filter(s=>now-s.at<1.4);for(const s of S.shouts){const p=proj(s.p.x,s.p.y,8.2),f=clamp(p[2]*.8,12,20);g.font=`800 ${f}px Barlow,sans-serif`;const w=g.measureText(s.t).width+14;g.fillStyle='rgba(255,255,255,.94)';g.beginPath();g.roundRect(p[0]-w/2,p[1]-f*.8,w,f*1.6,7);g.fill();g.fillStyle='#111';g.textAlign='center';g.textBaseline='middle';g.fillText(s.t,p[0],p[1])}
  S.pops=S.pops.filter(q=>now-q.t<1.2);for(const q of S.pops){const e=now-q.t,p=proj(HOOP.x,HOOP.y,HOOP.z+2+e*3);g.globalAlpha=Math.min(1,(1.2-e)*2);txt(q.txt,p[0],p[1],clamp(p[2]*2.2,26,56),q.col);g.globalAlpha=1}
  if(S.ev)evOverlay(g,now,txt)}
