/* ---------- the roster ---------- */
const melee1=(P,a,sh)=>{const t=a,ang=P.walk||!a?-.9+P.sw*.12:swingAng(t,-2.5,.35),reach=P.walk||!a?9:13;const nh=fromSh(P,ang*.42+.95,reach*.9);
  return{nh,fh:sh?[P.sh[0]+5.8,P.sh[1]+6.4]:fromSh(P,1.6-P.sw*.5,12.5),sw:ang}};
const ARCH=(P,a,bl)=>{const t=a;const drawn=t<.3?t/.3:t<.42?1:Math.max(0,1-(t-.42)*3);const aim=-.12,bh=fromSh(P,aim,13);const nh=[lerp(bh[0]-3,bh[0]-10.5,drawn),bh[1]+.5-drawn*.6];return{fh:bh,nh,drawn,bl}};
const SPR={
 footman(g,p,a,u,w){const L=L_.footman,P=pose(p,w,{}),K=melee1(P,a,1);figure(g,P,L,{...K,shield:(g,P)=>shield(g,K.fh[0]+.6,K.fh[1]-1,'kite','#c4ccd6','#2f5fb8'),nearItem:(g,P)=>sword(g,K.nh,K.sw,11.5)})},
 bowman(g,p,a,u,w){const L=L_.bowman,P=pose(p,w,{});const K=w&&!a?{fh:fromSh(P,1.1-P.sw*.4,12.5),nh:fromSh(P,1.5+P.sw*.5,12.6),drawn:0}:ARCH(P,a);
  figure(g,P,L,{...K,farBack:(g,P)=>{poly(g,[[P.sh[0]-3.2,P.sh[1]+1],[P.sh[0]-1.2,P.sh[1]],[P.hip[0]-2,P.hip[1]-1],[P.hip[0]-4,P.hip[1]-1.6]],'#6b4a2e');for(let i=0;i<3;i++)arrow(g,P.sh[0]-2.6+i*.5,P.sh[1]-1,-1.75,6)},
   farItem:(g,P)=>w&&!a?bow(g,K.fh,.4,19,0):bow(g,K.fh,0,19,K.drawn),nearItem:(g,P)=>{if(K.drawn>.05)arrow(g,K.nh[0],K.nh[1],-.04,12)}})},
 pikeman(g,p,a,u,w){const L=L_.pikeman,P=pose(p,w,{}),th=a?thrust(a):0,lv=w&&!a;const ang=lv?-1.05:-.06,base=fromSh(P,.9,8);const nh=[base[0]+th*.8-2,base[1]+1],fh=[nh[0]+Math.cos(ang)*7,nh[1]+Math.sin(ang)*7];
  figure(g,P,L,{fh,nh,nearItem:(g,P)=>shaft(g,nh,ang,9,30,4)})},
 rider(g,p,a,u,w){const L=L_.rider;rider(g,w||!a?p:.25,a,L,{...HORSE,gallop:w},(P,a)=>{const th=a?thrust(a)*1.2:0,ang=a?-.05:-.28;const nh=fromSh(P,.75,9.5);nh[0]+=th;
   return{nh,fh:[P.sh[0]+5,P.sh[1]+6],shield:(g)=>shield(g,P.sh[0]+4.6,P.sh[1]+5.6,'kite','#c4ccd6','#2f5fb8',.95),nearItem:(g)=>{shaft(g,nh,ang,12,24,3,'#d8c8a8');g.save();g.translate(nh[0],nh[1]);g.rotate(ang);poly(g,[[1,0],[6,-1.8],[6,1.8]],'#2f5fb8');g.restore()}}})},
 knight(g,p,a,u,w){const L=L_.knight,P=pose(p,w,{stride:3.6}),t=a,ang=w||!a?-1.25:swingAng(t,-2.7,.5);const nh=fromSh(P,w||!a?.9:ang*.38+.9,w||!a?9:12.5);
  figure(g,P,L,{nh,fh:[P.sh[0]+5.4,P.sh[1]+6.2],shield:(g)=>shield(g,P.sh[0]+6.4,P.sh[1]+5.4,'tower','#2f5fb8','#f2c230'),nearItem:(g)=>sword(g,nh,ang,14,'#e0e6ec',1.2)})},
 grunt(g,p,a,u,w){const L=L_.grunt,P=pose(p,w,{lean:.14}),K=melee1(P,a,1);figure(g,P,L,{...K,shield:(g)=>shield(g,K.fh[0]+.6,K.fh[1]-.5,'round','#7a5532','#3a3530'),nearItem:(g)=>axe(g,K.nh,K.sw,8.5,0)})},
 warrior(g,p,a,u,w){const L=L_.warrior,P=pose(p,w,{lean:.12}),t=a,ang=w||!a?-1.1:swingAng(t,-2.9,.55);const nh=fromSh(P,w||!a?1:ang*.4+.95,w||!a?9.5:12.8),fh=[nh[0]-Math.cos(ang)*3.6,nh[1]-Math.sin(ang)*3.6];
  figure(g,P,L,{nh,fh,nearItem:(g)=>axe(g,[nh[0]-Math.cos(ang)*4,nh[1]-Math.sin(ang)*4],ang,17,1)})},
 thrower(g,p,a,u,w){const L=L_.thrower,P=pose(p,w,{lean:.12}),t=a;let nh,ang;if(w&&!a){nh=fromSh(P,-1.3,11);ang=-.15}else{const k=t<.25?t/.25:1;ang=t<.25?lerp(-.1,-.3,k):lerp(-.3,.25,Math.min(1,(t-.25)*4));nh=t<.25?fromSh(P,lerp(-2.2,-2.9,k),11):fromSh(P,lerp(-2.9,-.4,Math.min(1,(t-.25)*3)),12.5)}
  const thrown=a>.33&&a<.9;figure(g,P,L,{nh,fh:fromSh(P,.2,12),farBack:(g,P)=>{for(let i=0;i<3;i++)shaft(g,[P.sh[0]-2,P.sh[1]+2],-1.95+i*.08,6,12,2)},nearItem:(g)=>{if(!thrown)shaft(g,nh,ang,9,10,3)}})},
 berserker(g,p,a,u,w,v){const L=v==='r'?{...L_.berserker,skin:'#8a9a3a',eye:'#ff3020'}:L_.berserker,P=pose(p,w,{lean:.22,stride:5}),t=a;const A1=w||!a?-.7+P.sw*.3:swingAng(t,-2.6,.6),A2=w||!a?-.5-P.sw*.3:swingAng((t+.45)%1,-2.4,.5);
  const nh=fromSh(P,A1*.4+.9,11),fh=fromSh(P,A2*.4+1,11);figure(g,P,L,{nh,fh,farItem:(g)=>axe(g,fh,A2,9,0),nearItem:(g)=>axe(g,nh,A1,9,0)});
  if(v==='r'){g.strokeStyle='rgba(220,40,20,.8)';g.lineWidth=.6;for(let i=0;i<3;i++){g.beginPath();g.moveTo(P.hd[0]+1+i*.4,P.hd[1]-.6);g.lineTo(P.hd[0]+.4+i*.4,P.hd[1]+2);g.stroke()}}},
 hurler(g,p,a,u,w){g.save();g.scale(1.25,1.25);const L=L_.hurler,P=pose(p,w,{lean:.18,stride:3.4}),t=a;let rk,ang;
  if(w||!a){rk=[P.hd[0]-1.5,P.hd[1]-7.6]}else{const k=t<.3?t/.3:Math.min(1,(t-.3)/.2);rk=t<.3?[P.hd[0]-1.5-k*3.5,P.hd[1]-7.6]:[lerp(P.hd[0]-5,P.hd[0]+9,k),lerp(P.hd[1]-6,P.hd[1]-1,k)]}
  const show=!(a>.42&&a<.95);const fh=[rk[0]-2.6,rk[1]+2.6],nh=[rk[0]+2.6,rk[1]+2.6];
  figure(g,P,{...L,chest:null},{fh,nh,nearItem:(g)=>{if(show){const r=g.createRadialGradient(rk[0]-1.4,rk[1]-1.6,.4,rk[0],rk[1],5);r.addColorStop(0,'#a89e90');r.addColorStop(1,'#5a524a');g.fillStyle=r;g.beginPath();g.ellipse(rk[0],rk[1],4.6,4,.3,0,TAU);g.fill();g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(rk[0]+1.2,rk[1]+1.2,1.4,.9,0,0,TAU);g.fill()}}});g.restore()},
 dancer(g,p,a,u,w){const L=L_.dancer,P=pose(p,w,{stride:5,lift:3}),t=a;const A1=w||!a?-.4:swingAng(t,-2.3,.5),A2=w||!a?-.2:swingAng((t+.5)%1,-2.1,.4);const nh=fromSh(P,A1*.4+.9,11),fh=fromSh(P,A2*.4+1,11);
  figure(g,P,L,{nh,fh,farItem:(g)=>sword(g,fh,A2,10,'#e8f0e8',.85),nearItem:(g)=>sword(g,nh,A1,10,'#e8f0e8',.85)})},
 longbow(g,p,a,u,w){const L=L_.longbow,P=pose(p,w,{});const K=w&&!a?{fh:fromSh(P,1.1-P.sw*.4,12.5),nh:fromSh(P,1.5+P.sw*.5,12.6),drawn:0}:ARCH(P,a);
  figure(g,P,L,{...K,farItem:(g)=>w&&!a?bow(g,K.fh,.45,24,0,'#d8c27a'):bow(g,K.fh,0,24,K.drawn,'#d8c27a'),nearItem:(g)=>{if(K.drawn>.05)arrow(g,K.nh[0],K.nh[1],-.04,13)}})},
 ranger(g,p,a,u,w){const L=L_.ranger;rider(g,p,a,L,{...STAG,gallop:true},(P,a)=>{const K=a?ARCH(P,a):{fh:fromSh(P,.3,12),nh:fromSh(P,1.2,9),drawn:0};return{...K,farItem:(g)=>bow(g,K.fh,a?0:-.3,18,K.drawn,'#d8c27a'),nearItem:(g)=>{if(K.drawn>.05)arrow(g,K.nh[0],K.nh[1],-.04,11)}}})},
 druid(g,p,a,u,w){const L=L_.druid,P=pose(p,w,{stride:3}),lift=a?Math.sin(Math.min(1,a*2.5)*Math.PI)*.7:0;const nh=fromSh(P,.4-lift,11.5),top=[nh[0]+1.4,nh[1]-13-lift*3];
  figure(g,P,L,{nh,fh:fromSh(P,1.3-P.sw*.3,12),nearItem:(g)=>{seg(g,nh[0]-.6,nh[1]+9,top[0],top[1],1.1,1.3,'#7a5632');g.strokeStyle='#5f9a40';g.lineWidth=.8;g.beginPath();g.arc(top[0],top[1]-1,2.2,0,TAU);g.stroke();ell(g,top[0],top[1]-1,1.5,1.5,'#b8ff9a')}})},
 treant(g,p,a,u,w){g.save();g.scale(1.45,1.45);const P=pose(p,w,{stride:3,lift:1.6,lean:.08}),t=a;const bark='#6b4a2e',dkb='#4a3220';
  const sl=w||!a?0:swingAng(t,-2.4,.6);const nh=fromSh(P,w||!a?1.2+P.sw*.3:sl*.4+1,12),fh=fromSh(P,1.5-P.sw*.3,12);
  for(const[f,far]of[[P.F[0],1],[P.F[1],0]]){if(!far)continue;const k=knee(P,f);seg(g,P.hip[0],P.hip[1],k[0],k[1],6,5,dk(bark,.75));seg(g,k[0],k[1],f[0],f[1]-1,5,4,dk(bark,.75));for(let i=-1;i<=1;i++)seg(g,f[0],f[1]-1.5,f[0]+i*3+1,f[1],1.6,.6,dk(bark,.7))}
  const e1=elbow(P,fh);seg(g,P.sh[0],P.sh[1],e1[0],e1[1],3.6,2.8,dk(bark,.75));seg(g,e1[0],e1[1],fh[0],fh[1],2.8,2,dk(bark,.75));
  const[hx,hy]=P.hip,[nx,ny]=P.nk;poly(g,[[hx-4.6,hy+1],[hx+4.4,hy+1],[nx+5.2,ny+3],[nx+3,ny-6],[nx-3.4,ny-6.4],[nx-5,ny+3]],grad(g,hx-6,ny,hx+6,hy,bark,1.25,.65));
  g.strokeStyle=dkb;g.lineWidth=.6;for(let i=0;i<5;i++){g.beginPath();g.moveTo(hx-3.4+i*1.7,hy);g.quadraticCurveTo(hx-3+i*1.6+Math.sin(i)*1.2,(hy+ny)/2,nx-3+i*1.5,ny-4);g.stroke()}
  ell(g,nx+2.2,ny-2.2,.9,.7,'#c8ff8a');ell(g,nx-.2,ny-2.4,.8,.6,'#c8ff8a');poly(g,[[nx-.4,ny+.4],[nx+2.8,ny+.2],[nx+2,ny+1.6],[nx,ny+1.6]],'#2a1a10');
  for(const[cx,cy,r,c]of[[-4,-9,5.4,'#2f6a34'],[3,-10,5.8,'#2a5f30'],[-.5,-13.5,6,'#3a7a3a'],[-5,-13,3.6,'#4f8f48'],[4.5,-14,3.4,'#3f7f3e'],[-1.2,-16.6,3.2,'#6fb85e']])ell(g,nx+cx,ny+cy,r,r*.85,c);
  for(const[f,far]of[[P.F[1],0]]){const k=knee(P,f);seg(g,P.hip[0],P.hip[1],k[0],k[1],6,5,bark);seg(g,k[0],k[1],f[0],f[1]-1,5,4,bark);for(let i=-1;i<=1;i++)seg(g,f[0],f[1]-1.5,f[0]+i*3+1.5,f[1],1.6,.6,dk(bark,.85))}
  const e2=elbow(P,nh);seg(g,P.sh[0],P.sh[1],e2[0],e2[1],3.8,3,bark);seg(g,e2[0],e2[1],nh[0],nh[1],3,2.4,bark);for(let i=-1;i<=1;i++)seg(g,nh[0],nh[1],nh[0]+2.6+i*.4,nh[1]+i*2,1.2,.5,dk(bark,.9));ell(g,nh[0]-1,nh[1]-1.6,1.8,1.4,'#4f8f48');g.restore()},
 skeleton(g,p,a,u,w){const L=L_.skeleton,P=pose(p,w,{stride:4,lean:.08}),K=melee1(P,a,1);figure(g,P,L,{...K,shield:(g)=>shield(g,K.fh[0]+.6,K.fh[1]-.5,'round','#5a5060','#2a2230',.9),nearItem:(g)=>sword(g,K.nh,K.sw,10,'#9aa0a6')})},
 zombie(g,p,a,u,w){const L=L_.zombie,P=pose(p,w,{stride:2.6,lift:1.2,hunch:1.5}),t=a;const reach=a?Math.sin(Math.min(1,t*2.2)*Math.PI):0;const nh=fromSh(P,-.15+reach*.4-(w?Math.sin(p*TAU)*.08:0),12.5+reach*1.2),fh=fromSh(P,-.05-reach*.3,12.5);
  figure(g,P,L,{nh,fh});g.fillStyle='rgba(60,70,40,.5)';g.fillRect(P.hip[0]-1,P.hip[1]-6,1.6,2.2)},
 bonearcher(g,p,a,u,w){const L=L_.bonearcher,P=pose(p,w,{});const K=w&&!a?{fh:fromSh(P,1.1-P.sw*.4,12.5),nh:fromSh(P,1.5+P.sw*.5,12.6),drawn:0}:ARCH(P,a);
  figure(g,P,L,{...K,farItem:(g)=>w&&!a?bow(g,K.fh,.4,18,0,'#5a4a3a'):bow(g,K.fh,0,18,K.drawn,'#5a4a3a'),nearItem:(g)=>{if(K.drawn>.05)arrow(g,K.nh[0],K.nh[1],-.04,11)}})},
 necro(g,p,a,u,w){const L=L_.necro,P=pose(p,w,{stride:2.8,lean:.1}),lift=a?Math.sin(Math.min(1,a*2.5)*Math.PI)*.8:0;const nh=fromSh(P,.35-lift,11.5),top=[nh[0]+1.6,nh[1]-14-lift*3];
  figure(g,P,L,{nh,fh:fromSh(P,.9+lift*.4,12),nearItem:(g)=>{seg(g,nh[0]-.6,nh[1]+9,top[0],top[1],1.1,1.2,'#2a2230');const s=top;ell(g,s[0],s[1]-1.6,2.2,2.3,'#e6dfca');ell(g,s[0]+.9,s[1]-1.8,.55,.6,'#7dffb0');g.fillStyle='#e6dfca';g.fillRect(s[0]-1,s[1]-.2,2.4,1.4)}})},
 deathknight(g,p,a,u,w){const L=L_.deathknight,P=pose(p,w,{stride:3.6}),t=a,ang=w||!a?-1.3:swingAng(t,-2.9,.55);const nh=fromSh(P,w||!a?.95:ang*.4+.95,w||!a?9:12.8),fh=[nh[0]-Math.cos(ang)*3.2,nh[1]-Math.sin(ang)*3.2];
  figure(g,P,L,{nh,fh,nearItem:(g)=>sword(g,[nh[0]-Math.cos(ang)*3.5,nh[1]-Math.sin(ang)*3.5],ang,19,'#5a5a66',1.5)})}};
const CYC={berserker:20,skeleton:16,rider:26,ranger:26,treant:17,zombie:10.4,hurler:17,dancer:20,knight:14.4,deathknight:14.4,druid:12,necro:11.2};// distance covered by one walk cycle

/* ---------- frame cache: walk, attack, fall ---------- */
const NWF=12,NAF=8,NDF=4,NF=NWF+NAF+NDF,BOX={},FR={};let FRK='';
function drawFrame(g,k,i,v){const u={st:{},hp:1,max:1};if(i<NWF)return SPR[k](g,i/NWF,0,u,true,v);if(i<NWF+NAF)return SPR[k](g,0,(i-NWF)/NAF,u,false,v);
  const d=(i-NWF-NAF+1)/NDF,cav=k==='rider'||k==='ranger';g.save();g.translate(-d*2,-d*(cav?4:2.6));g.rotate(-d*1.5);SPR[k](g,0,0,u,false,v);g.restore()}
function sprBox(k){if(BOX[k])return BOX[k];const S=2,cw=320,ch=300,ox=150,oy=230,c=mkC(cw,ch),g=c.getContext('2d',{willReadFrequently:true});let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(let i=0;i<NF;i++){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cw,ch);g.setTransform(S,0,0,S,ox,oy);drawFrame(g,k,i,'');
    const D=g.getImageData(0,0,cw,ch).data;for(let y=0;y<ch;y++){const r=y*cw*4;for(let x=0;x<cw;x++)if(D[r+x*4+3]>10){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}}
  const st={x0:(x0-ox)/S-1.5,y0:(y0-oy)/S-1.5,x1:(x1-ox)/S+1.5,y1:(y1-oy)/S+1.5};
  // the health bar sits over the standing figure, not the fallen one
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cw,ch);g.setTransform(S,0,0,S,ox,oy);drawFrame(g,k,NWF,'');const D=g.getImageData(0,0,cw,ch).data;let ty=1e9;for(let y=0;y<ch&&ty===1e9;y++){const r=y*cw*4;for(let x=0;x<cw;x++)if(D[r+x*4+3]>10){ty=y;break}}st.top=(ty-oy)/S;
  return BOX[k]=st}
const OUT8=[[1,0],[-1,0],[0,1],[0,-1],[.71,.71],[-.71,.71],[.71,-.71],[-.71,-.71]];
function paintFrame(k,i,v,SP){const b=sprBox(k),o=Math.max(.8,SP*.32),pad=Math.ceil(o)+2,cw=Math.ceil((b.x1-b.x0)*SP)+pad*2,ch=Math.ceil((b.y1-b.y0)*SP)+pad*2,ox=pad-b.x0*SP,oy=pad-b.y0*SP;
  const A=mkC(cw,ch),g=A.getContext('2d');g.setTransform(SP,0,0,SP,ox,oy);g.lineJoin='round';drawFrame(g,k,i,v);
  g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';const gr=g.createLinearGradient(0,0,0,ch);gr.addColorStop(0,'rgba(255,246,222,.08)');gr.addColorStop(.6,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(20,12,30,.18)');g.fillStyle=gr;g.fillRect(0,0,cw,ch);
  const C=mkC(cw,ch),h=C.getContext('2d');for(const[dx,dy]of OUT8)h.drawImage(A,dx*o,dy*o);h.globalCompositeOperation='source-in';h.fillStyle='rgba(22,16,12,.6)';h.fillRect(0,0,cw,ch);h.globalCompositeOperation='source-over';h.drawImage(A,0,0);
  return{c:C,ox,oy,SP}}
function buildFrame(k,p,a,v,SP){return paintFrame(k,Math.floor(((p%1)+1)%1*NWF)%NWF,v||'',SP)}// for portraits
function frames(k,v){const SP=LAY.sc*DPR(),key=SP.toFixed(3);if(FRK!==key){for(const x in FR)delete FR[x];FRK=key}
  const id=k+(v||'');if(FR[id])return FR[id];const arr=[];for(let i=0;i<NF;i++)arr.push(paintFrame(k,i,v||'',SP));return FR[id]=arr}
function warmSprites(B){for(const S of B.s)for(const k of S.f.units){frames(k,'');if(k==='berserker')frames(k,'r')}}
