/* =================== THE PLAYERS ===================
   Big-headed footballers with thick outlines, seen from above and behind. o is anyone on the pitch, t is me, mate, def or kpr.
   What they are doing comes from o: mv/run (running), kt (kicked at), hop (jumping header), slide (tackle), dive (keeper), down (beaten),
   and S.cel (a goal has gone in: the scorer celebrates, his side join him, the others despair). */
const INK='#140f12',lerpN=(a,b,k)=>a+(b-a)*k,ezN=k=>{k=clamp(k,0,1);return k*k*(3-2*k)};
function kitFill(g,x0,y0,w,h,kit,sec,pat){g.fillStyle=kit;g.fillRect(x0,y0,w,h);g.fillStyle=sec;if(pat==='stripes')for(let i=0;i<3;i++)g.fillRect(x0+w*(.08+i*.34),y0,w*.16,h);if(pat==='hoops')for(let i=0;i<3;i++)g.fillRect(x0,y0+h*(.1+i*.33),w,h*.16);if(pat==='halves')g.fillRect(x0+w/2,y0,w/2,h);
  if(pat==='sash'){g.beginPath();g.moveTo(x0,y0);g.lineTo(x0+w*.34,y0);g.lineTo(x0+w,y0+h*.8);g.lineTo(x0+w,y0+h);g.lineTo(x0+w*.8,y0+h);g.closePath();g.fill()}}
/* celebrations, facing us. e: seconds since he got there */
function celPose(k,e){const w=Math.sin(e*9),W2=Math.sin(e*4.5);
  if(k==='slide')return{hip:.92,arms:[[-.95,-.75],[.95,-.75]],lean:0,knees:1,dx:0};
  if(k==='plane')return{hip:0,arms:[[-1.15,.12+w*.12],[1.15,.12-w*.12]],rot:W2*.22,run:1};
  if(k==='leap'){const j=clamp(e/.75,0,1);return j<1?{hip:0,hop:Math.sin(j*Math.PI)*1.5,arms:[[-.3,-1],[.3,-1]],spin:j}:{hip:.12,arms:[[-.72,.85],[.72,.85]],wide:1}}
  if(k==='robot'){const s=Math.floor(e*4)%4;return{hip:0,arms:[[[-.55,-.5],[-.95,.1],[-.55,.5],[-.95,.1]][s],[[.95,.1],[.55,.5],[.95,.1],[.55,-.5]][s]]}}
  if(k==='bow'){const b=ezN(e*2)*(1-ezN((e-1.2)*2));return{hip:0,bow:b,arms:[[-.35,.8],[.7,.5]]}}
  if(k==='shush')return{hip:0,arms:[[-.35,.95],[.12,-.42]]};
  if(k==='sad')return{hip:0,arms:[[-.2,-.52],[.2,-.52]],bow:.3};
  return{hip:0,hop:Math.abs(Math.sin(e*7+(k==='join2'?1:0)))*.45,arms:[[-.55,-.95],[.55,-.95]]}}
/* the keeper is drawn to fit under his own bar; what he can reach is set by LEVEL, not by this */
const KU=1.3;
function man(o,t){let [x,y0]=P(o.x,o.y);const u=s*(t==='kpr'?KU:1.66),me=t==='me',kpr=t==='kpr',ours=me||t==='mate',kit=kpr?S.kprKit:ours?S.myKit:S.oppKit,sec=kpr?'#1a1a1a':ours?S.mySec:S.oppSec,pat=kpr?'plain':ours?S.myPat:S.oppPat,b=S.ball,f=o.face0||(o.face0=HK.random(ri(1,99999))),skin=HK.SKIN[f.sk][1],skD=HK.SKIN[f.sk][2],sock=kpr?'#1a1a1a':kit,shorts=kpr?'#1a1a1a':sec;
  let y=y0;const C=S.cel,mine=C&&ours===C.us;let cp=null,cel='';if(C&&S.t>=C.t&&!kpr){const e=S.t-C.t;if(o===C.o){if(C.at!=null)cp=celPose(cel=C.k,S.t-C.at)}else if(!mine&&!kpr)cp=e>.35?celPose(cel='sad',e):null;else if(mine&&C.at!=null&&!o.mv)cp=celPose(cel=o===S.me?'join':'join2',e)}
  const moving=o.mv&&(S.ph==='play'||S.ph==='drib'||S.ph==='mate'||C);let ft=cp?Math.PI/2:moving&&o.face!=null?o.face:Math.atan2(b.y-o.y,b.x-o.x);
  if(kpr){const d=angD(Math.atan2(b.y-o.y,b.x-o.x),Math.PI/2);ft=Math.PI/2+clamp(d,-.9,.9)}
  o.fs=o.fs==null?ft:o.fs+angD(ft,o.fs)*(kpr?.15:.3);if(cp&&cp.spin!=null)o.fs=Math.PI/2+cp.spin*Math.PI*2;const fx=Math.cos(o.fs),fy=Math.sin(o.fs),view=Math.abs(fy)>Math.abs(fx)*.85?(fy>0?'front':'back'):'side',fl=fx<0?-1:1,sideV=view==='side';
  const sl=o.slide!=null&&S.t>=o.slide&&S.t-o.slide<.8?S.t-o.slide:-1,lyingS=kpr&&o.dive&&S.t-o.dive<.95,hopE=o.hop!=null?S.t-o.hop:9,hop=(hopE>=0&&hopE<.6?Math.sin(hopE/.6*Math.PI)*1.15:0)+(cp&&cp.hop||0);
  ctx.fillStyle='rgba(10,30,6,.3)';ctx.beginPath();ctx.ellipse(x+u*.2+(lyingS?(o.diveS||1)*u*.8:0),y+u*.04,u*(lyingS||sl>=0?1.35:.72)*(1-hop*.2),u*.24,0,0,7);ctx.fill();
  if(me&&!C){ctx.strokeStyle='rgba(255,214,60,.95)';ctx.lineWidth=Math.max(2,s*.22);ctx.beginPath();ctx.ellipse(x,y,u*.86,u*.36,0,0,7);ctx.stroke()}
  if(o===S.hintMate){ctx.strokeStyle=`rgba(255,255,255,${.5+.5*Math.sin(S.t*8)})`;ctx.lineWidth=Math.max(2,s*.22);ctx.beginPath();ctx.ellipse(x,y,u*1.1,u*.46,0,0,7);ctx.stroke()}
  /* at full stretch his head stays inside the posts; only the arms go past */
  if(kpr&&o.dive&&S.t-o.dive<.95){const e=Math.min(1,(S.t-o.dive)/.16),d=o.diveS||1,[pl]=P(GL,0),[pr]=P(GR,0);x=d>0?Math.min(x,pr-2.05*u*e):Math.max(x,pl+2.05*u*e)}else if(kpr&&o.y<3){const[pl]=P(GL,0),[pr]=P(GR,0);x=clamp(x,pl+.75*u,pr-.75*u)}
  y-=hop*u;const dT=o.dive?S.t-o.dive:9,dv=kpr&&dT<.95?(o.diveS||1):0,dp=!dv?0:dT<.16?dT/.16:dT<.72?1:Math.max(0,1-(dT-.72)/.22),dl=dv&&dT<.5?Math.sin(Math.PI*dT/.5)*.95:0;
  const run=(moving||cp&&cp.run)?1:0,ph=(o.run||0)*1.3+(cp&&cp.run?S.t*11:0),spr=run&&(me?S.sprint:0)?1.25:1,crouch=kpr&&!dv?.22:0,bob=run?-Math.abs(Math.sin(ph))*.13*spr:Math.sin(S.t*2.2+(o.x||0))*.014,ke=o.kt!=null?S.t-o.kt:9,kick=ke>=0&&ke<.42?ke/.42:-1;
  const lean=(run&&sideV?.16*spr:0)+(kick>=0&&sideV?-.12*Math.sin(kick*Math.PI):0),low=cp&&cp.hip||0,HIP=-1.42+crouch+bob+low,SH=-2.18+crouch*.85+bob+low;
  const mx=v=>sideV?v*fl:v,X=px=>x+mx(px)*u,Y=py=>y+py*u;
  ctx.save();if(dv){ctx.translate(x,Y(HIP)-dl*u);ctx.rotate(dv*1.42*dp);ctx.translate(-x,-Y(HIP))}if(cp&&cp.rot){ctx.translate(x,y);ctx.rotate(cp.rot);ctx.translate(-x,-y)}
  if(t==='def'&&o.down&&S.t-o.down<1.1&&S.t>=o.down&&sl<0){const e=S.t-o.down,q=e<.25?e/.25:e<.8?1:1-(e-.8)/.3;ctx.translate(x,y);ctx.rotate((o.fx2??(o.fx2=Math.random()<.5?-1:1))*1.25*q);ctx.translate(-x,-y)}
  if(sl>=0){const q=sl<.14?sl/.14:sl<.6?1:1-(sl-.6)/.2;ctx.translate(x,y);ctx.rotate(-fl*1.12*q);ctx.translate(-x,-y)}
  ctx.lineCap='round';ctx.lineJoin='round';const OW=Math.max(1.6,u*.13);
  const line=(pts,w,col,dark)=>{const go=()=>{ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(X(q[0]),Y(q[1])):ctx.moveTo(X(q[0]),Y(q[1])))};ctx.strokeStyle=INK;ctx.lineWidth=w*u+OW*2;go();ctx.stroke();ctx.strokeStyle=col;ctx.lineWidth=w*u;go();ctx.stroke();if(dark){ctx.strokeStyle='rgba(0,0,0,.24)';go();ctx.stroke()}};
  const bc=me&&G.boots&&G.boots.left>0?G.boots.c:[o.bc||(o.bc=pick(['#f4f4f4','#ff5a1a','#1a1a1a','#d6ff3a','#1a1a1a','#29c4ff'])),'#1a1a1a'];
  const boot=(q,up)=>{const bx=X(q[0]+(sideV?.13:0)),by=Y(q[1]-.02);ctx.fillStyle=INK;ctx.beginPath();ctx.ellipse(bx,by,u*(sideV?.3:.2)+OW*.7,u*.13+OW*.7,sideV?(up||0)*fl:0,0,7);ctx.fill();ctx.fillStyle=bc[0];ctx.beginPath();ctx.ellipse(bx,by,u*(sideV?.3:.2),u*.13,sideV?(up||0)*fl:0,0,7);ctx.fill()};
  const leg=(L,dark,up)=>{line([L[0],L[1]],.3,skin,dark);line([L[1],L[2]],.27,sock,dark);boot(L[2],up)};
  const arm=(A,dark)=>{const mid=[(A[0][0]+A[1][0])/2,(A[0][1]+A[1][1])/2];line([A[0],A[1],A[2]],.2,kpr?kit:skin,dark);line([A[0],mid],.25,pat==='sleeves'?sec:kit,dark);ctx.fillStyle=INK;ctx.beginPath();ctx.arc(X(A[2][0]),Y(A[2][1]),u*(kpr?.2:.13)+OW*.7,0,7);ctx.fill();ctx.fillStyle=kpr?'#f2f2f2':skin;ctx.beginPath();ctx.arc(X(A[2][0]),Y(A[2][1]),u*(kpr?.2:.13),0,7);ctx.fill()};
  let legs,arms,ups=[0,0];const TL=.7,KL=.68;
  if(sl>=0){legs=[[[0,HIP],[.5,HIP+.42],[1.05,HIP+.85]],[[0,HIP],[.35,HIP+.62],[.5,HIP+1.2]]];arms=[[[0,SH+.08],[-.5,SH+.3],[-.8,SH+.65]],[[0,SH+.08],[.4,SH+.1],[.75,SH-.1]]]}
  else if(dv&&dp>.4){legs=[[[-.1,HIP],[-.16,HIP+.7],[-.2,HIP+1.36]],[[.1,HIP],[.2,HIP+.6],[.1,HIP+1.2]]];arms=[[[-.36,SH],[-.3,SH-.55],[-.22,SH-1.12]],[[.36,SH],[.3,SH-.55],[.22,SH-1.12]]]}
  else if(sideV){const lp=(q,kk)=>{let th=run?.72*spr*Math.sin(q):(kpr?.3:.07),bd=run?.18+1.3*spr*Math.max(0,-Math.sin(q+.9)):(kpr?.7:.12);if(kk!=null){th=kk<.32?lerpN(-.2,-.95,kk/.32):kk<.6?lerpN(-.95,1.25,(kk-.32)/.28):lerpN(1.25,.3,(kk-.6)/.4);bd=kk<.32?lerpN(.3,1.35,kk/.32):kk<.6?lerpN(1.35,.02,(kk-.32)/.28):.15}
      const sh=th-bd,kx=Math.sin(th)*TL,ky=HIP+Math.cos(th)*TL;return[[0,HIP],[kx,ky],[kx+Math.sin(sh)*KL,Math.min(0,ky+Math.cos(sh)*KL)]]};
    const ap=(q,i)=>{const a=kick>=0?(i?-1.1:1)*Math.sin(kick*Math.PI)*.95:run?-.72*spr*Math.sin(q):(kpr?-1.1:.06),e=a-(run?1.35:kpr?.5:.2),sx=lean,ex=sx+Math.sin(a)*.46,ey=SH+.1+Math.cos(a)*.46;return[[sx,SH+.1],[ex,ey],[ex+Math.sin(e)*.42,ey+Math.cos(e)*.42]]};
    legs=[lp(ph+Math.PI),lp(ph,kick>=0?kick:null)];ups=[0,kick>=0?-.5:0];arms=[ap(ph+Math.PI,0),ap(ph,1)]}
  else{legs=[-1,1].map(sd=>{const q=ph+(sd>0?Math.PI:0);let lf=run?Math.max(0,Math.sin(q))*.46*spr:0,ox=0;if(kick>=0&&sd>0){lf=Math.sin(kick*Math.PI)*.75;ox=(view==='back'?-.12:.12)*lf}const sp=cp&&cp.wide?.5:kpr?.42:.2;return cp&&cp.knees?[[sd*.2,HIP],[sd*.42,HIP+.42],[sd*.3,HIP+.5]]:[[sd*.18,HIP],[sd*(sp*.9+.05)+ox,Math.min(-.1,HIP+TL-lf*.9+crouch*.2)],[sd*sp+ox,Math.min(0,-lf*(kick>=0&&sd>0?1.1:.62))]]});
    arms=[-1,1].map((sd,i)=>{const sw=run?.26*spr*Math.sin(ph+(sd>0?0:Math.PI)):0,a0=[sd*.4,SH+.1];if(cp){const A1=cp.arms[i];return[a0,[a0[0]+A1[0]*.42+(Math.abs(A1[0])<.3?sd*.32:0),a0[1]+A1[1]*.42],[a0[0]+A1[0]*.9,a0[1]+A1[1]*.9]]}
      if(kpr)return[a0,[sd*.78,SH+.3],[sd*1.02,SH+.02]];if(kick>=0)return[a0,[sd*.72,SH+.3],[sd*(sd<0?1.05:.85),SH+(sd<0?.05:.55)]];return[a0,[sd*.54,SH+.5+sw],[sd*(run?.44:.52),SH+(run?.72:.9)-sw*1.1]]})}
  const bow=cp&&cp.bow||0;if(sideV&&!(dv&&dp>.4)){leg(legs[0],1);arm(arms[0],1);leg(legs[1],0,ups[1])}else{if(view==='back'&&!run)arms.forEach(a=>arm(a,0));leg(legs[0],0);leg(legs[1],0)}
  // shorts and shirt
  const sw2=sideV?.29:.42,ww=sideV?.25:.33,sy=SH+bow*.25;const body=()=>{ctx.beginPath();ctx.moveTo(X(-ww),Y(HIP-.1));ctx.lineTo(X(-sw2+lean),Y(sy+.1));ctx.quadraticCurveTo(X(-sw2+lean),Y(sy-.02),X(-sw2*.6+lean),Y(sy-.04));ctx.lineTo(X(sw2*.6+lean),Y(sy-.04));ctx.quadraticCurveTo(X(sw2+lean),Y(sy-.02),X(sw2+lean),Y(sy+.1));ctx.lineTo(X(ww),Y(HIP-.1));ctx.closePath()};
  ctx.fillStyle=shorts;ctx.strokeStyle=INK;ctx.lineWidth=OW*2;ctx.beginPath();ctx.roundRect(x-u*(sideV?.27:.36),Y(HIP-.22),u*(sideV?.54:.72),u*.42,u*.1);ctx.stroke();ctx.fill();
  body();ctx.stroke();ctx.save();body();ctx.clip();kitFill(ctx,x-u*.46,Y(sy-.06),u*.92,u*(HIP-sy+.1),kit,sec,pat);const g=ctx.createLinearGradient(x-u*.45,0,x+u*.45,0);g.addColorStop(0,'rgba(255,255,255,.2)');g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,.2)');ctx.fillStyle=g;ctx.fillRect(x-u*.5,Y(sy-.1),u,u*1.2);ctx.restore();
  if(view==='back'&&!kpr){ctx.fillStyle=pat==='plain'||pat==='sleeves'?sec:lightK(kit)?'#111':'#fff';ctx.strokeStyle=pat==='plain'||pat==='sleeves'?'transparent':INK;ctx.lineWidth=u*.08;ctx.font=`italic 800 ${Math.round(u*.5)}px "Barlow Condensed",sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';const nn=o.num||(o.num=ri(2,23));if(ctx.strokeStyle!=='transparent')ctx.strokeText(nn,x,Y(SH+.36));ctx.fillText(nn,x,Y(SH+.36))}
  if(sideV&&!(dv&&dp>.4))arm(arms[1],0);else if(!(view==='back'&&!run)){arm(arms[0],0);arm(arms[1],0)}
  // the head
  const hr=u*.62,hx=X(lean*1.5),hy=Y(sy-.5+bow*.35)+(hopE<.6?-u*.06:0),md=cel==='sad'?'s':cel?'h':kick>=0||sl>=0||dv||(me&&S.sprint)?'e':'n',px=hr*2.35*dpr,img=headSprite(f,view==='back'?'back':'',md,px),hw=hr*2.35,hh=hw*HK.GH/HK.GW,flip=view==='side'?fl:(fx<0?-1:1);
  ctx.save();ctx.translate(hx,hy);if(run)ctx.rotate(Math.sin(ph)*.05);if(kick>=0)ctx.rotate(fl*.12*Math.sin(kick*Math.PI));if(view!=='back')ctx.scale(flip,1);ctx.drawImage(img,-hw*.5,-hh*.52,hw,hh);ctx.restore();ctx.restore();
  if(!C||o===C.o)nameTag(o,t,x,y0,u)}
/* a small name under everyone */
function nameTag(o,t,x,y,u){const n=t==='me'?S.label:o.nm;if(!n||S.mode!=='match')return;const f=Math.round(clamp(s*(t==='me'?1.45:1.2),10,t==='me'?16:13));ctx.font=`italic 700 ${f}px "Barlow Condensed",sans-serif`;ctx.textAlign='center';ctx.textBaseline='top';ctx.lineJoin='round';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.7)';const yy=y+u*.42;NAMES_.push({n,x,y:yy,f,w:ctx.measureText(n).width,c:t==='me'?'#ffd84a':t==='mate'?'#ffffff':t==='kpr'?'#d8ffd0':'#ffd0c8',p:t==='me'?-9:hyp(o.x-S.ball.x,o.y-S.ball.y)+(t==='mate'?0:4)})}
/* names go on last, nearest the ball first. One that would sit on top of another is left out, so a packed box stays readable */
const NAMES_=[];function drawNames(){const on=[];for(const q of NAMES_.sort((a,b)=>a.p-b.p)){if(on.some(r=>Math.abs(r.x-q.x)<(r.w+q.w)/2+3&&Math.abs(r.y-q.y)<q.f+1))continue;on.push(q);ctx.font=`italic 700 ${q.f}px "Barlow Condensed",sans-serif`;ctx.textAlign='center';ctx.textBaseline='top';ctx.lineJoin='round';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.7)';ctx.strokeText(q.n,q.x,q.y);ctx.fillStyle=q.c;ctx.fillText(q.n,q.x,q.y)}NAMES_.length=0}
/* everyone on the pitch gets a name, a number and a face from the two squads */
function castScene(){const us=M.intl?null:M.me.sq,them=M.opp.sq,took=new Set(),from=(sq,pos)=>{if(!sq)return null;let c=sq.filter(q=>pos.includes(q[1])&&!took.has(q));if(!c.length)c=sq.filter(q=>q[1]!=='GK'&&!took.has(q));if(!c.length)return null;const p=pos[0]==='FW'?c.sort((a,b)=>b[2]-a[2])[0]:pick(c);took.add(p);return p};
  const give=(o,sq,pos)=>{const p=from(sq,pos);if(p){o.sqp=p;o.nm=lastN(p[0]);o.face0=faceBy(p[3]);o.num=1+hash(p[0])%28;if(o.num===9)o.num=19}else{o.nm=pick(FN[G.lg]||FN.England);o.face0=HK.random(hash(o.nm+(M.opp.name||'')))}};
  S.mates.forEach(m=>give(m,us,m.role==='support'?['MF','DF']:m.role==='wing'?['MF','FW']:['FW']));S.defs.forEach((d,i)=>give(d,them,i?['DF','MF']:['MF','DF']));if(S.kpr){const q=them&&them.find(q=>q[1]==='GK');S.kpr.nm=q?lastN(q[0]):pick(FN[G.lg]||FN.England);S.kpr.face0=faceBy(q?q[3]:hash(S.kpr.nm))}S.me.face0=myFace();S.me.num=G.num||(G.num=({ST:9,WING:7,MID:10})[G.pos]||9)}
/* a goal: the scorer runs to the corner and celebrates, his side follow */
function startCel(o,us){if(!o)return;const sd=o.x<55?-1:1;S.cel={o,us,t:S.t,k:o===S.me?((G.look&&G.look.cel)||'slide'):pick(Object.keys(CELEB)),x:clamp(o.x+sd*rnd(9,14),8,102),y:clamp(o.y+rnd(-3,2),7,40),at:null};S.cheerT=S.t}
function celTick(dt){const C=S.cel;if(!C)return;const sp=13*RUN_ME;if(C.at==null){stepTo(C.o,C.x,C.y,sp,dt);if(hyp(C.o.x-C.x,C.o.y-C.y)<.4||S.t-C.t>1.1){C.at=S.t;C.o.mv=0}}else C.o.mv=0;
  const side=C.us?[S.me,...S.mates]:[];side.forEach((m,i)=>{if(!m||m===C.o)return;const tx=C.o.x+(i%2?-1:1)*(2.4+i*.7),ty=C.o.y+1+i%3*.8;if(hyp(m.x-tx,m.y-ty)>.6)stepTo(m,tx,ty,sp*.95,dt);else m.mv=0});S.defs.forEach(d=>d.mv=0)}
/* ---------- the weather and the stands ---------- */
const WX={sun:{n:'Sunny'},eve:{n:'Golden evening',c:'rgba(255,150,60,.13)'},night:{n:'Under the lights',c:'rgba(10,20,70,.24)',glow:1},rain:{n:'Rain',c:'rgba(30,50,80,.2)',rain:1},snow:{n:'Snow',c:'rgba(220,235,255,.12)',snow:1}};
const pickWx=()=>{const r=Math.random();return M&&M.comp==='cont'?(r<.7?'night':'rain'):r<.36?'sun':r<.58?'eve':r<.78?'night':r<.95?'rain':'snow'};
function drawWeather(){const w=WX[M&&M.wx];if(!w||S.mode!=='match')return;if(w.c){ctx.fillStyle=w.c;ctx.fillRect(0,0,W,H)}if(w.glow){for(const fx of[.08,.92]){const g=ctx.createRadialGradient(W*fx,-20,4,W*fx,-20,H*.8);g.addColorStop(0,'rgba(255,250,220,.26)');g.addColorStop(1,'rgba(255,250,220,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}}
  const t=performance.now()/1000;if(w.rain){ctx.strokeStyle='rgba(215,232,255,.42)';ctx.lineWidth=1.2;ctx.beginPath();for(let i=0;i<70;i++){const x=((i*73.7+t*90)%1.2)*0+((i*97.3+t*60)%(W+40))-20,y=(i*61.1+t*820)%(H+30)-15;ctx.moveTo(x,y);ctx.lineTo(x-3,y+13)}ctx.stroke()}
  if(w.snow){ctx.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<60;i++){const x=(i*83.3+Math.sin(t+i)*14+t*12)%(W+20)-10,y=(i*47.9+t*(38+i%5*9))%(H+10)-5;ctx.beginPath();ctx.arc(x,y,1.2+i%3*.6,0,7);ctx.fill()}}}
/* one row of the crowd after another: soft colours so the players stand out. up: arms and scarves in the air */
function crowdStrip(g,up){let q=11;const R=()=>(q=(q*16807)%2147483647)/2147483647,SH=['#b8545a','#5a78b0','#d8bc5a','#5a9a70','#dcdcdc','#8a6aa8','#d08a50','#3c4250','#c8c8cc','#6a96c8'],SK=['#ecc8a8','#dcae88','#bf8c64','#86583c','#5a3c2a'],HR=['#1c120c','#3b2416','#7a5230','#c8a45a','#151515'],home=S&&S.myKit;
  g.fillStyle='#5b4a50';g.fillRect(-20,-40,150,32.6);for(let r=17;r>=0;r--){const y=-10.4-r*1.75;g.fillStyle='rgba(0,0,0,.16)';g.fillRect(-20,y+1.5,150,.3);for(let x=-20+(r%2?.75:0);x<130;x+=1.5){const m=((x+20)%34+34)%34,a=R(),b=R(),c=R(),d=R();if(m<2.6||a<.07)continue;const j=up&&d<.6?.35+d*.9:0,yy=y-j;g.fillStyle=home&&c<.42?home:SH[Math.floor(b*SH.length)];g.fillRect(x,yy+.62,1.15,1.1);g.fillStyle=SK[Math.floor(a*97)%5];g.fillRect(x+.2,yy,.75,.72);if(j&&d<.4){g.fillRect(x-.18,yy-.5,.24,.9);g.fillRect(x+1.08,yy-.5,.24,.9)}g.fillStyle=HR[Math.floor(b*83)%5];g.fillRect(x+.2,yy-.14,.75,.26);if(up&&d<.05){g.fillStyle=home||'#fff';g.fillRect(x-.8,yy-1.7,2.8,.8)}}}
  for(let x=-20;x<130;x+=34){g.fillStyle='#a8a4a6';g.fillRect(x+.2,-40,2.2,32.6);g.fillStyle='rgba(0,0,0,.18)';for(let r=0;r<18;r++)g.fillRect(x+.2,-10.4-r*1.75+1.2,2.2,.25)}g.fillStyle='rgba(34,38,58,.34)';g.fillRect(-20,-40,150,32.6);const q2=g.createLinearGradient(0,-40,0,-7.4);q2.addColorStop(0,'rgba(8,12,26,.55)');q2.addColorStop(1,'rgba(8,12,26,0)');g.fillStyle=q2;g.fillRect(-20,-40,150,32.6)}
