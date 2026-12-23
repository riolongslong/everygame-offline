/* ---------- hitting the ball ----------
   After you aim, the ball moves in front of the stand and you tap it once, on the spot you want to hit. That is all: no buttons, no ring.
   Rolls stay on the grass, bounces come up off it, headers drop from the sky. The bar is how long you have. Below the middle lifts the
   ball, above keeps it low, the sides bend it, and catching the very edge loses power. Technique and the boots' Control make it slower;
   boots with `trap` settle a ball on the ground by themselves. Penalties, free kicks, corners and drills are a still ball with no clock. */
const calm=()=>clamp(eff('tech')/100*.32+bootCtl().ctl/20*.5,0,.78);
function delivery(){if(S.dl)return S.dl;if(S.mode!=='match'||S.pen||S.type==='fk'||S.type==='corner')return S.dl={k:'still'};
  const from=S.dlv||(S.type==='oneon'?'drib':'start'),r=Math.random(),k=from==='drib'?(r<.3?'still':r<.85?'roll':'bounce'):from==='pass'?(r<.32?'roll':r<.7?'bounce':S.ball.y<48?'high':'bounce'):(r<.2?'still':r<.65?'roll':'bounce'),
    T=(from==='drib'?3.4:from==='pass'?2.5:2.9)*{easy:1.3,normal:1,hard:.8}[G.lvl]*(1+calm()*.8)*rnd(.92,1.1)*((G.tips.hit||0)<3?1.3:1);
  return S.dl={k,T,dir:pick([-1,1]),a:rnd(0,1),b:rnd(0,1),trap:bootCtl().trap&&k!=='high'?1:0}}
/* where the ball is, t seconds in: x and y as shares of the screen, h how far off the grass (0-1) */
const GROUND=.79;
function ballAt(dl,t){const q=t/dl.T,e=dl.trap?1-Math.pow(1-Math.min(1,q/.45),2):0;
  if(dl.k==='still')return[.5,GROUND];
  if(dl.k==='high'){const x=.5+dl.dir*(.2-.4*q)*(.4+dl.a*.6);return[x,.26-.16*Math.sin(Math.min(1,q/.6)*Math.PI)*dl.b+.62*Math.pow(q,2.1)]}
  const x=dl.trap?.5-dl.dir*.72*(1-e):.5+dl.dir*(-.7+1.4*q);if(dl.k==='roll')return[x,GROUND];
  const n=2.1+dl.a*.9,f=(q*n+dl.b*.6)%1,up=(.24+dl.a*.14)*(dl.trap?Math.max(0,1-q/.5):1);return[x,GROUND-Math.sin(f*Math.PI)*up]}
/* what a tap l ball-radiuses from the middle does to the power */
function struck(a,l,k){const m=clamp((l-.68)/.32,0,1);return{ux:a.ux,uy:a.uy,p:clamp(a.p*(m?1-.4*m:1.08)*(k==='high'?.76:1),.05,1.1),m}}
/* the ground behind the ball: sky, floodlit stand, boards and grass, drawn once */
function strikeScene(Wv,Hv,dp){const c=document.createElement('canvas');c.width=Wv*dp;c.height=Hv*dp;const g=c.getContext('2d');g.scale(dp,dp);const wx=M&&M.wx||'sun',night=wx==='night'||wx==='eve',grey=wx==='rain'||wx==='snow',sy=Hv*.42,cy=Hv*.47,by=Hv*.74,gy=Hv*.785,u=Wv/26*(Wv>Hv?.62:1);
  const sk=g.createLinearGradient(0,0,0,sy);(night?['#121a24','#1b2635']:grey?['#76858f','#a9b6bd']:['#2f7fd0','#a8d8f5']).forEach((k,i)=>sk.addColorStop(i,k));g.fillStyle=sk;g.fillRect(0,0,Wv,sy+2);
  const ox=Wv*.86,oy=Hv*.2,or=Math.min(Wv*.06,34);if(!grey){const h=g.createRadialGradient(ox,oy,or*.6,ox,oy,or*4);h.addColorStop(0,night?'rgba(190,215,255,.55)':'rgba(255,240,170,.6)');h.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=h;g.fillRect(0,0,Wv,sy);g.fillStyle=night?'#f4f7ff':'#fff6cf';g.beginPath();g.arc(ox,oy,or,0,7);g.fill()}
  for(let i=0;i<7;i++){const x=Wv*((i*.37+.12)%1),y=Hv*(.09+(i*.29%1)*.24),w=Wv*(.16+(i*.53%1)*.16);for(let j=0;j<11;j++){const px=x+(j-5)*w*.09,r=w*(.12+.09*Math.sin(j*1.9+i)*Math.sin(j/10*Math.PI)+.05*Math.sin(j/10*Math.PI));const q=g.createRadialGradient(px,y,0,px,y,r);q.addColorStop(0,night?'rgba(120,138,165,.13)':'rgba(255,255,255,.38)');q.addColorStop(1,'rgba(255,255,255,0)');g.save();g.translate(0,y*.45);g.scale(1,.55);g.fillStyle=q;g.fillRect(px-r,y-r,r*2,r*2);g.restore()}}
  /* roof and lamps */
  g.fillStyle='#0b0d10';g.fillRect(0,cy-1,Wv,by-cy+2);const rf=g.createLinearGradient(0,sy,0,cy);rf.addColorStop(0,'#d3d7da');rf.addColorStop(1,'#8f969b');g.fillStyle=rf;g.fillRect(0,sy,Wv,cy-sy);g.fillStyle='rgba(0,0,0,.09)';for(let x=0;x<Wv;x+=u*1.3)g.fillRect(x,sy,1.5,cy-sy);g.fillStyle='#fff';g.fillRect(0,sy-1,Wv,2);g.fillRect(0,cy-2,Wv,2.5);g.fillRect(0,sy-12,Wv,2.5);for(let x=Wv*.1;x<Wv;x+=Wv*.18)g.fillRect(x,sy-12,2.5,12);
  g.fillStyle='rgba(40,46,52,.5)';g.textAlign='center';g.textBaseline='middle';g.font=`italic 900 ${Math.min((cy-sy)*.72,Wv*.075)}px Saira Condensed,Barlow Condensed,sans-serif`;g.fillText('★  WONDERKID  ★',Wv/2,(sy+cy)/2+1);
  /* the crowd: rows of supporters, mostly in the home side's colours */
  const kit=(M?(M.home?M.me:M.opp).kit:S.myKit)||'#ffd23f',mix=['#f4f4f4','#d7263d','#2a4fc0','#3aa35a','#8a3fb0','#d98a2b','#2fa8c8','#5d6470'],sn=['#f3c9a4','#d99f74','#a86a42','#6d4128'],row=u*.92,N=Math.ceil((by-cy)/row);
  for(let r=0;r<N;r++)for(let i=-1;i<Wv/u+1;i++){const h=Math.abs(Math.sin(r*127.1+i*311.7)*43758.5)%1,h2=(h*97.3)%1,x=(i+.5+(r%2)*.12)*u,y=cy+(r+.62)*row,k=h<.56?kit:h<.68?'#f4f4f4':mix[Math.floor(h2*mix.length)];g.fillStyle=k;g.beginPath();g.roundRect(x-u*.4,y-u*.06,u*.8,u*.74,u*.18);g.fill();g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x-u*.4,y+u*.42,u*.8,u*.26);g.fillStyle=sn[Math.floor(h2*4)];g.beginPath();g.arc(x,y-u*.2,u*.215,0,7);g.fill();g.fillStyle=h2<.3?'#caa04a':h2<.75?'#2a1c14':'#6b4427';g.beginPath();g.arc(x,y-u*.25,u*.215,Math.PI,0);g.fill();
    if(h>.72&&h2<.35){g.strokeStyle=sn[Math.floor(h2*4)];g.lineWidth=u*.15;g.beginPath();g.moveTo(x-u*.34,y);g.lineTo(x-u*.4,y-u*.42);g.moveTo(x+u*.34,y);g.lineTo(x+u*.4,y-u*.42);g.stroke()}}
  const dk=g.createLinearGradient(0,cy,0,by);dk.addColorStop(0,'rgba(4,6,10,.93)');dk.addColorStop(.3,'rgba(4,6,10,.5)');dk.addColorStop(.7,'rgba(4,6,10,.12)');dk.addColorStop(1,'rgba(4,6,10,.05)');g.fillStyle=dk;g.fillRect(0,cy,Wv,by-cy);
  if(night||grey)for(const lx of[.12,.88])for(let i=-1;i<2;i++){const x=Wv*lx+i*Wv*.05,y=sy-12,q=g.createRadialGradient(x,y,0,x,y,Wv*.075);q.addColorStop(0,'#fff');q.addColorStop(.2,'rgba(255,255,255,.75)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(x-Wv*.08,y-Wv*.08,Wv*.16,Wv*.16)}
  g.fillStyle='#e9edf0';g.fillRect(0,by-5,Wv,2);for(let x=Wv*.05;x<Wv;x+=Wv*.115)g.fillRect(x,by-5,2,6);
  /* grass */
  const gr=g.createLinearGradient(0,gy,0,Hv);gr.addColorStop(0,'#16500c');gr.addColorStop(.12,'#2a7c13');gr.addColorStop(.5,'#2f8a14');gr.addColorStop(1,'#174f09');g.fillStyle=gr;g.fillRect(0,gy,Wv,Hv-gy);if(wx==='snow'){g.fillStyle='rgba(240,248,255,.35)';g.fillRect(0,gy,Wv,Hv-gy)}
  for(let i=0;i<Wv*2.4;i++){const x=(i*73.137%1)*Wv,q=(i*37.719%1),y=gy+q*(Hv-gy)+4,l=5+q*9;g.strokeStyle=i%3?'rgba(130,200,60,.2)':'rgba(0,30,0,.22)';g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x+(i%5-2)*1.2,y-l);g.stroke()}
  g.fillStyle='rgba(255,255,255,.55)';g.fillRect(0,gy+(Hv-gy)*.1,Wv,Math.max(3,Hv*.006));
  if(night){g.fillStyle='rgba(6,10,40,.1)';g.fillRect(0,0,Wv,Hv)}
  /* boards, one long strip that slides */
  const h=gy-by,ads=[['WONDERKID','#1f38d8','#fff'],['EVERYGAME','#e4f000','#d8261b'],['FIZZ ENERGY','#0d5230','#ffe04a'],['THE WIRE','#0b1420','#b8f03c']],aw=Math.max(150,h*5.4),b=document.createElement('canvas');b.width=aw*4*dp;b.height=h*dp;const a=b.getContext('2d');a.scale(dp,dp);a.textAlign='center';a.textBaseline='middle';ads.forEach(([t,k,f],i)=>{a.fillStyle=k;a.fillRect(i*aw,0,aw+1,h);a.fillStyle='rgba(255,255,255,.18)';a.fillRect(i*aw,0,aw,h*.12);a.fillStyle=f;a.font=`italic 900 ${h*.72}px Saira Condensed,Barlow Condensed,sans-serif`;a.fillText(t,(i+.5)*aw,h*.55,aw*.88)});
  return{c,b,aw:aw*4,by,h,cy,u,kit}}
/* the hit: a see-through spiked burst where you touched the ball */
function spikes(g,x,y,r,k){const e=1-Math.pow(1-k,3);g.save();g.translate(x,y);g.rotate(.3+k*.25);g.globalAlpha=(1-k)*.8;for(const[n,R1,R0,f]of[[14,1,.52,'rgba(255,255,255,.55)'],[11,.7,.36,'rgba(255,240,150,.7)']]){g.beginPath();for(let i=0;i<n*2;i++){const rr=r*(.35+e*.9)*(i%2?R0:R1*(i%4?.84:1)),t=i/n*Math.PI;g.lineTo(Math.cos(t)*rr,Math.sin(t)*rr)}g.closePath();g.fillStyle=f;g.fill();g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=1.5;g.stroke()}g.restore()}
function strikePick(a){S.ph='strike';S.pend=a;const dl=delivery(),mv=dl.k!=='still',hd=dl.k==='high',timed=!!dl.T;S.cpt={x:0,y:0};const st=$('#stage');$$('.strike,.sv',st).forEach(x=>x.remove());
  const d=document.createElement('div');d.className='sv';d.innerHTML=`<canvas class="svc"></canvas>${timed?'<div class="sv-c"><svg viewBox="0 0 40 44"><rect x="15" y="0" width="10" height="6" rx="2" fill="#dfe4e8"/><circle cx="20" cy="25" r="17" fill="#8d969d" stroke="#15181b" stroke-width="3"/><circle cx="20" cy="25" r="12" fill="#fff"/><path id="svn" d="M20 25V16" stroke="#222" stroke-width="3" stroke-linecap="round"/></svg><i><b id="svb"></b></i></div>':''}<div class="sv-h it" id="svh"></div>`;st.appendChild(d);
  if((G.tips.hit||0)<3)$('#svh',d).textContent=hd?'Header! Tap the ball where you want to hit it':'Tap the ball where you want to hit it';
  const c=$('.svc',d),r0=st.getBoundingClientRect(),dp=Math.min(2,devicePixelRatio||1),Wv=r0.width,Hv=r0.height;c.width=Wv*dp;c.height=Hv*dp;const g=c.getContext('2d');g.scale(dp,dp);
  const R=Math.min(Wv*.19,Hv*.145),sc=strikeScene(Wv,Hv,dp),low=GROUND*Hv;let[qx,qy]=ballAt(dl,0),bx=qx*Wv,by=qy*Hv,t=0,live=true,hit=null,last=performance.now(),spun=0,m=[[1,0,0],[0,1,0],[0,0,1]];m=rotM(m,[1,.4,.2],.7);
  const end=()=>{live=false;S.sv=null;d.remove()};
  S.sv={at:()=>{const r=c.getBoundingClientRect();return{x:r.left+bx,y:r.top+by,R,k:dl.k,left:timed?1-t/dl.T:1}}};
  const frame=now=>{if(!live)return;if(!S||!d.isConnected){end();return}const dt=clamp((now-last)/1000,0,.05);last=now;
    if(hit==null){t+=dt;if(timed&&t>=dl.T){end();missed(a);return}const px=bx,py=by;[qx,qy]=ballAt(dl,t);bx=qx*Wv;by=qy*Hv;const dx=bx-px,dy=by-py;spun=hyp(dx,dy)/R;if(mv)m=rotM(m,hd||dl.k==='bounce'?[.5,dl.dir,.5]:[0,dl.dir,0],dl.k==='roll'?dx*dl.dir/R:Math.max(spun*.6,dt*(dl.trap&&t>dl.T*.5?0:1.3)))
      if(timed){const k=1-t/dl.T,e=$('#svb',d);e.style.width=k*100+'%';e.style.background=k<.3?'#ff6a4a':'';$('#svn',d).setAttribute('transform',`rotate(${(1-k)*360} 20 25)`)}}
    g.drawImage(sc.c,0,0,Wv,Hv);{const o=(now/1000*18)%sc.aw;for(let x=-o;x<Wv;x+=sc.aw)g.drawImage(sc.b,x,sc.by,sc.aw,sc.h)}
    /* a few flags */
    [[.27,.3],[.67,.72],[.85,.42]].forEach(([fx,fy],i)=>{const x=fx*Wv,y=sc.cy+(sc.by-sc.cy)*fy,w=Math.sin(now/260+i*2),L=sc.u*1.5;g.save();g.translate(x,y);g.rotate(w*.35);g.strokeStyle='#d8dde0';g.lineWidth=1.5;g.beginPath();g.moveTo(0,L);g.lineTo(0,-L*.4);g.stroke();g.globalAlpha=.9;g.fillStyle=i%2?'#f4f4f4':sc.kit;g.beginPath();g.moveTo(0,-L*.4);g.quadraticCurveTo(L*.6,-L*.4-w*5,L*1.2,-L*.4+w*3);g.lineTo(L*1.2,L*.25+w*3);g.quadraticCurveTo(L*.6,L*.25-w*5,0,L*.25);g.fill();g.restore()});
    /* the ball, and once hit, away it goes towards the stand */
    let cx=bx,cy=by,RR=R;const{x,y}=S.cpt,ht=hit==null?0:(now-hit)/1000;
    if(hit!=null){const f=clamp((ht-.05)/.4,0,1),e=1-Math.pow(1-f,2);cx=bx+(a.ux*Wv*.42-x*R*.8)*e;cy=by-(Hv*(.12+a.p*.12+Math.max(0,y)*.2))*e+(hd?Hv*.1*e*e:0);RR=R*(1-e*.78);m=rotM(m,[-y||.01,x,0],dt*18)}
    const up=clamp((low-by)/(Hv*.3),0,1);if(!hd||by>Hv*.6){g.fillStyle=`rgba(0,20,0,${.38*(1-up*.6)*(hit==null?1:Math.max(0,1-ht*4))})`;g.beginPath();g.ellipse(bx,low+R*.98,R*(.85-up*.35),R*(.16-up*.06),0,0,7);g.fill()}
    if(hit==null||ht<.46)drawBigBall(g,cx,cy,RR,m,hit!=null&&ht<.07?{a:Math.atan2(-y,-x)||0,k:-.1}:null);
    if(hit!=null){if(ht<.38)spikes(g,bx+x*R,by+y*R,R*.8,ht/.38);if(ht>.5){end();const h=struck(a,S.tapL,dl.k);G.tips.hit=(G.tips.hit||0)+1;if(M&&S.mode==='match'){M.st=(M.st||0)+1;if(!h.m)M.cs=(M.cs||0)+1}kick(h.ux,h.uy,h.p,S.cpt.x,S.cpt.y,{hd,k:dl.k});return}}
    requestAnimationFrame(frame)};
  d.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();if(hit!=null)return;const r=c.getBoundingClientRect();let x=(e.clientX-r.left-bx)/R,y=(e.clientY-r.top-by)/R;const l=hyp(x,y);if(l>1.18)return;if(l>.9){x*=.9/l;y*=.9/l}S.cpt={x,y};S.tapL=Math.min(1,l);hit=performance.now();$('#svh',d).textContent='';sfx('kick');buzzK(14)});
  requestAnimationFrame(frame);if(S.keepTip)setTip('')}
const buzzK=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
/* time ran out: you only get a toe on it and have to chase */
function missed(a){S.dl=null;S.ph='aim';if(M){M.st=(M.st||0)+1;M.rating-=.03}G.tips.hit=(G.tips.hit||0)+1;kick(a.ux,a.uy,rnd(.08,.14));call('Missed it!',1);com(`${surname()} lets it run and has to chase…`);sfx('miss')}
