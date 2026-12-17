/* ===================== BANNER WAR: the soldiers of five armies ===================== */
LOOK.norse={skin:'#efc6a0',hair:'#c98a3a',beard:'#b5782e',tunic:'#a83226',skirt:'#7a2a20',legs:'#6b5a48',boots:'#3b2c20',arms:'#efc6a0',belt:'#4a3220',metal:'#8f969e',trim:'#f2ead8'};
LOOK.wraith={skin:'#9aa0a8',helm:'hood',hood:'#1e1a2a',robe:'#241e34',tunic:'#241e34',arms:'#241e34',legs:'#241e34',boots:'#15121c',faceShadow:1,eyeGlow:'#7dffb0'};
/* per faction, per unit: how they look */
const LK={
 iron:{swords:L_.footman,spear:L_.pikeman,archer:L_.bowman,shield:lk('human',{helm:'kettle',chest:'#9aa4b0',tunic:'#2a54a4'}),xbow:lk('human',{helm:'kettle',tunic:'#36508a',skirt:'#2a54a4',bracers:'#6b4a2e'}),
   cav:L_.rider,heavy:lk('human',{helm:'great',plume:null,tunic:'#9aa4b0',chest:'#cfd6de',arms:'#9aa4b0',legs:'#9aa4b0',greaves:'#cfd6de',gloves:'#8a939c',pauldron:'#cfd6de',skirt:'#2a54a4',emblem:'#f2c230'}),knight:L_.knight},
 clans:{swords:lk('norse',{helm:'nasal',chest:null}),spear:lk('norse',{helm:'hair',tunic:'#6a2a20'}),archer:lk('norse',{helm:'hood',hood:'#7a6a52',tunic:'#5a4a38',cape:'#6a5a44',capeLen:12}),
   berserker:lk('norse',{helm:'mohawk',tunic:'#efc6a0',chest:null,skirt:'#5a3c22',sash:'#a83226',cape:'#6a5038',capeLen:10}),shield:lk('norse',{helm:'long',hair:'#e0c070',beard:null,tunic:'#2a5a8a',skirt:'#1f4a72'}),
   cav:lk('norse',{helm:'nasal',skirt:null}),heavy:lk('norse',{helm:'horned',chest:'#7a8088',pauldron:'#8a9098',cape:'#5a4a38',capeLen:14}),assassin:lk('norse',{helm:'hood',hood:'#6b6b6b',tunic:'#4a4a4a',skirt:'#3a3a3a',cape:'#7a7a7a',capeLen:12,beard:null}),
   knight:lk('norse',{helm:'horned',chest:'#9aa0a8',pauldron:'#a8aeb6',cape:'#a83226'})},
 elves:{swords:L_.dancer,archer:lk('elf',{helm:'long',tunic:'#3c6a3a',arms:'#3c6a3a',bracers:'#6b4a2e'}),spear:lk('elf',{helm:'crown',hair:'#e6cf7a',chest:'#c8d4c0',tunic:'#2f7a4e'}),longbow:L_.longbow,
   shield:lk('elf',{helm:'kettle',metal:'#d8d2b8',chest:'#c8c0a0',tunic:'#2f7a4e'}),cav:lk('elf',{helm:'long',tunic:'#2f7a4e',skirt:null}),assassin:lk('elf',{helm:'hood',hood:'#1c3a2a',tunic:'#1c3a2a',arms:'#1c3a2a',skirt:'#16301f',faceShadow:1,eyeGlow:'#c8ff9a'}),
   xbow:lk('elf',{helm:'hair',tunic:'#4a6a3a',arms:'#4a6a3a'}),knight:lk('elf',{helm:'great',metal:'#e8ecf0',plume:'#e8c75a',tunic:'#d8dee4',chest:'#eef2f6',arms:'#d8dee4',legs:'#d8dee4',greaves:'#eef2f6',gloves:'#c8ced4',pauldron:'#eef2f6',skirt:'#2f7a4e',cape:'#2f7a4e'})},
 legion:{swords:L_.skeleton,archer:L_.bonearcher,spear:lk('skel',{helm:'kettle',metal:'#5a5664'}),shield:lk('skel',{helm:'nasal',metal:'#4a4656'}),xbow:lk('skel',{helm:'hood',hood:'#2e2440'}),
   heavy:L_.deathknight,cav:lk('skel',{helm:'nasal',metal:'#4a4656',skirt:null}),assassin:LOOK.wraith,knight:L_.deathknight},
 horde:{swords:L_.grunt,berserker:L_.berserker,archer:L_.thrower,spear:lk('orc',{helm:'hair',tunic:'#7a5a34'}),shield:lk('orc',{helm:'horned',chest:'#6b6f74'}),heavy:L_.warrior,cav:lk('orc',{helm:'mohawk',skirt:null}),knight:lk('orc',{helm:'horned',chest:'#6b6f74',pauldron:'#7a7f86'})}};
const FCOL={iron:['#2f5fb8','#f2c230','#c4ccd6'],clans:['#a83226','#f2ead8','#c8a470'],elves:['#2f7a4e','#e8c75a','#d8d2b8'],legion:['#3a2c52','#7dffb0','#4a4656'],horde:['#8a3a22','#e8dcc0','#7a5532']};
const WOLF={len:24,body:9,leg:13,neck:7,head:4.6,stride:7,lift:4.5,coat:'#6a6460',mane:'#3a3632',tail:'#4a4642',tl:9,hoof:'#2a2624',cloth:'#8a3a22',trim:'#e8dcc0'};
const NIGHT={...HORSE,coat:'#1e1a24',mane:'#7dffb0',tail:'#7dffb0',cloth:'#3a2c52',trim:'#7dffb0'};
const WARHORSE=c=>({...HORSE,len:28,body:11.5,coat:'#5a4a40',cloth:c[0],trim:c[1],barded:1});
const MOUNT={iron:{cav:{...HORSE},knight:WARHORSE(FCOL.iron)},clans:{cav:{...HORSE,coat:'#8a6a48',cloth:'#a83226',trim:'#f2ead8'},knight:{...WARHORSE(FCOL.clans),coat:'#3a3028'}},
  elves:{cav:{...STAG},knight:{...WARHORSE(FCOL.elves),coat:'#e8e4dc',mane:'#d8c890',tail:'#d8c890'}},legion:{cav:NIGHT,knight:{...NIGHT,len:28,body:11.5,cloth:'#2a2236'}},horde:{cav:WOLF,knight:{...WOLF,len:30,body:12,leg:15,head:5.6,coat:'#4a4440'}}};
/* ---------- shared kit ---------- */
function xbowItem(g,h,draw){g.save();g.translate(h[0],h[1]);g.fillStyle='#6b4a2a';g.fillRect(-4,-.9,14,1.8);g.strokeStyle='#4a4f56';g.lineWidth=1.2;g.beginPath();g.moveTo(8.5,-6);g.quadraticCurveTo(10.5,0,8.5,6);g.stroke();
  g.strokeStyle='rgba(235,230,215,.9)';g.lineWidth=.35;g.beginPath();g.moveTo(8.5,-6);g.lineTo(8.5-draw*6,0);g.lineTo(8.5,6);g.stroke();if(draw>.5)poly(g,[[3,-.5],[9.5,-.4],[9.5,.4],[3,.5]],'#3a2a18');g.restore()}
function dagger(g,h,ang,c='#dfe5ea'){g.save();g.translate(h[0],h[1]);g.rotate(ang);g.fillStyle='#2a1e16';g.fillRect(-1.8,-.5,1.8,1);g.fillStyle=c;g.beginPath();g.moveTo(.4,-.8);g.lineTo(6.2,0);g.lineTo(.4,.8);g.fill();g.restore()}
function glaive(g,h,ang){shaft(g,h,ang,8,24,0,'#d8c27a');g.save();g.translate(h[0],h[1]);g.rotate(ang);g.fillStyle=grad(g,24,-2,24,2,'#e8eef0',1.3,.6);g.beginPath();g.moveTo(23,-1);g.quadraticCurveTo(28,-4,31,-.5);g.lineTo(23,1.2);g.fill();g.restore()}
function bigShield(g,P,c,c2,kind,fw){const x=P.sh[0]+6.4+(fw||0),y=P.sh[1]+6;shield(g,x,y,kind||'tower',c,c2,1.25)}
/* ---------- unit builders: one per unit type, dressed by faction ---------- */
const melee1b=(P,a,sh)=>{const t=a,ang=P.walk||!a?-.9+P.sw*.12:swingAng(t,-2.5,.35),reach=P.walk||!a?9:13;const nh=fromSh(P,ang*.42+.95,reach*.9);return{nh,fh:sh?[P.sh[0]+5.8,P.sh[1]+6.4]:fromSh(P,1.6-P.sw*.5,12.5),sw:ang}};
const wpnFor=f=>({iron:'sword',clans:'axe',elves:'twin',legion:'bone',horde:'axe'}[f]);
const shKind=f=>({iron:'kite',clans:'round',elves:'kite',legion:'round',horde:'round'}[f]);
const SPRB={
 swords(f){if(f==='elves')return SPR.dancer;if(f==='legion')return SPR.skeleton;if(f==='horde')return SPR.grunt;if(f==='iron')return SPR.footman;
  const L=LK[f].swords,[c1,c2,c3]=FCOL[f];return(g,p,a,u,w)=>{const P=pose(p,w,{lean:.08}),K=melee1b(P,a,1);figure(g,P,L,{...K,shield:(g)=>shield(g,K.fh[0]+.6,K.fh[1]-.8,'round',c1,c2),nearItem:(g)=>axe(g,K.nh,K.sw,9,0)})}},
 spear(f){if(f==='iron')return SPR.pikeman;const L=LK[f].spear,[c1,c2,c3]=FCOL[f];
  return(g,p,a,u,w)=>{const P=pose(p,w,{}),th=a?thrust(a):0,lv=w&&!a;const ang=lv?-1.05:-.06,base=fromSh(P,.9,8);const nh=[base[0]+th*.8-2,base[1]+1],fh=[nh[0]+Math.cos(ang)*7,nh[1]+Math.sin(ang)*7];
   figure(g,P,L,{fh,nh,shield:f==='clans'||f==='horde'?(g)=>shield(g,P.sh[0]+3.6,P.sh[1]+6.6,'round',c1,c2,.95):null,nearItem:(g)=>f==='elves'?glaive(g,nh,ang):shaft(g,nh,ang,9,28,4,f==='legion'?'#d8d0b8':'#7a5632')})}},
 shield(f){const L=LK[f].shield,[c1,c2,c3]=FCOL[f],kind=f==='iron'||f==='elves'||f==='legion'?'tower':'round';
  return(g,p,a,u,w)=>{const P=pose(p,w,{stride:3.2,lean:.12}),t=a,push=a?Math.sin(Math.min(1,t*2.4)*Math.PI)*2.4:0,ang=w||!a?-.6:swingAng(t,-1.4,.5);const nh=fromSh(P,ang*.35+1.1,10);
   figure(g,P,L,{nh,fh:[P.sh[0]+6,P.sh[1]+5.6],nearBack:(g)=>{},shield:(g)=>bigShield(g,P,kind==='tower'?c1:c1,c2,kind,push),nearItem:(g)=>sword(g,nh,ang,8,f==='legion'?'#9aa0a6':'#d6dde4')})}},
 heavy(f){if(f==='elves')return SPR.treant;if(f==='legion')return SPR.deathknight;if(f==='horde')return SPR.warrior;const L=LK[f].heavy;
  return(g,p,a,u,w)=>{const P=pose(p,w,{stride:3.4}),t=a,ang=w||!a?-1.2:swingAng(t,-2.9,.55);const nh=fromSh(P,w||!a?.95:ang*.4+.95,w||!a?9:12.8),fh=[nh[0]-Math.cos(ang)*3.6,nh[1]-Math.sin(ang)*3.6];
   figure(g,P,L,{nh,fh,nearItem:(g)=>f==='clans'?axe(g,[nh[0]-Math.cos(ang)*4,nh[1]-Math.sin(ang)*4],ang,18,1):sword(g,[nh[0]-Math.cos(ang)*3.5,nh[1]-Math.sin(ang)*3.5],ang,19,'#e0e6ec',1.4)})}},
 archer(f){if(f==='iron')return SPR.bowman;if(f==='legion')return SPR.bonearcher;if(f==='horde')return SPR.thrower;const L=LK[f].archer,bc=f==='elves'?'#d8c27a':'#7a4a24';
  return(g,p,a,u,w)=>{const P=pose(p,w,{});const K=w&&!a?{fh:fromSh(P,1.1-P.sw*.4,12.5),nh:fromSh(P,1.5+P.sw*.5,12.6),drawn:0}:ARCH(P,a);
   figure(g,P,L,{...K,farItem:(g)=>w&&!a?bow(g,K.fh,.4,19,0,bc):bow(g,K.fh,0,19,K.drawn,bc),nearItem:(g)=>{if(K.drawn>.05)arrow(g,K.nh[0],K.nh[1],-.04,12)}})}},
 longbow(f){return SPR.longbow},
 xbow(f){const L=LK[f].xbow||LK[f].archer;return(g,p,a,u,w)=>{const P=pose(p,w,{});const draw=a?(a<.5?1-a*2:Math.min(1,(a-.5)*2)):1;const nh=fromSh(P,w&&!a?1.25:.05,w&&!a?11:10.5),fh=[nh[0]+6,nh[1]+.4];
   figure(g,P,L,{nh,fh,nearItem:(g)=>{if(w&&!a){g.save();g.translate(nh[0],nh[1]);g.rotate(-1.2);xbowItem(g,[0,0],1);g.restore()}else xbowItem(g,[nh[0]-2,nh[1]],draw)}})}},
 cav(f){const L=LK[f].cav||LK[f].swords,M=MOUNT[f].cav,[c1,c2]=FCOL[f];
  return(g,p,a,u,w)=>rider(g,w||!a?p:.25,a,L,{...M,gallop:w},(P,a)=>{const th=a?thrust(a)*1.2:0,ang=a?-.05:-.28;const nh=fromSh(P,.75,9.5);nh[0]+=th;
   return{nh,fh:[P.sh[0]+5,P.sh[1]+6],shield:(g)=>shield(g,P.sh[0]+4.6,P.sh[1]+5.6,f==='iron'?'kite':'round',c1,c2,.9),nearItem:(g)=>{if(f==='horde'||f==='clans')axe(g,nh,a?swingAng(a,-2.4,.4):-.9,9,0);else{shaft(g,nh,ang,12,22,3,f==='legion'?'#d8d0b8':'#d8c8a8');g.save();g.translate(nh[0],nh[1]);g.rotate(ang);poly(g,[[1,0],[6,-1.8],[6,1.8]],c1);g.restore()}}}})},
 knight(f){const L=LK[f].knight,M=MOUNT[f].knight,[c1,c2]=FCOL[f];
  return(g,p,a,u,w)=>{g.save();g.scale(1.12,1.12);rider(g,w||!a?p:.25,a,L,{...M,gallop:w},(P,a)=>{const th=a?thrust(a)*1.4:0,ang=a?-.04:-.22;const nh=fromSh(P,.7,9.5);nh[0]+=th;
   return{nh,fh:[P.sh[0]+5,P.sh[1]+6],shield:(g)=>shield(g,P.sh[0]+4.8,P.sh[1]+5.4,'kite',c1,c2,1),nearItem:(g)=>{shaft(g,nh,ang,13,27,4,'#e8e0c8');g.save();g.translate(nh[0],nh[1]);g.rotate(ang);poly(g,[[2,0],[8,-2],[8,2]],c1);g.restore()}}});
   if(M.barded){}g.restore()}},
 assassin(f){const L=LK[f].assassin||LOOK.wraith;return(g,p,a,u,w)=>{const P=pose(p,w,{stride:5,lift:2.6,lean:.22}),t=a;const A1=w||!a?-.3+P.sw*.3:swingAng(t,-2.2,.6),A2=w||!a?.3-P.sw*.3:swingAng((t+.4)%1,-2,.5);
   const nh=fromSh(P,A1*.4+.9,10.5),fh=fromSh(P,A2*.4+1.1,10.5);g.save();if(u&&u.stealth)g.globalAlpha=.42;figure(g,P,L,{nh,fh,farItem:(g)=>dagger(g,fh,A2),nearItem:(g)=>dagger(g,nh,A1)});g.restore()}},
 berserker(f){if(f==='horde')return SPR.berserker;const L=LK[f].berserker;return(g,p,a,u,w,v)=>{const P=pose(p,w,{lean:.22,stride:5}),t=a;const A1=w||!a?-.7+P.sw*.3:swingAng(t,-2.6,.6),A2=w||!a?-.5-P.sw*.3:swingAng((t+.45)%1,-2.4,.5);
   const nh=fromSh(P,A1*.4+.9,11),fh=fromSh(P,A2*.4+1,11);figure(g,P,v==='r'?{...L,skin:'#f0a088'}:L,{nh,fh,farItem:(g)=>axe(g,fh,A2,9,0),nearItem:(g)=>axe(g,nh,A1,9,0)})}},
 catapult(f){const [c1,c2,c3]=FCOL[f],wood=f==='legion'?'#4a4050':f==='elves'?'#8a6a3a':'#7a5432';return(g,p,a,u,w)=>engine(g,p,a,w,'catapult',wood,c1,c2,f)},
 ballista(f){const [c1,c2]=FCOL[f],wood=f==='legion'?'#4a4050':f==='elves'?'#a08050':'#7a5432';return(g,p,a,u,w)=>engine(g,p,a,w,'ballista',wood,c1,c2,f)},
 ram(f){const [c1,c2]=FCOL[f],wood=f==='legion'?'#3e3646':'#6e4a2a';return(g,p,a,u,w)=>engine(g,p,a,w,'ram',wood,c1,c2,f)},
 tower(f){const [c1,c2]=FCOL[f],wood=f==='legion'?'#3e3646':'#7a5432';return(g,p,a,u,w)=>engine(g,p,a,w,'tower',wood,c1,c2,f)}};
/* ---------- siege engines: drawn as machines with a crew ---------- */
function wheel(g,x,y,r,rot,wood){circle(g,x,y,r,shade(wood,.55));circle(g,x,y,r*.78,wood);g.strokeStyle=shade(wood,.5);g.lineWidth=r*.18;for(let i=0;i<4;i++){const an=rot+i*Math.PI/4;g.beginPath();g.moveTo(x+Math.cos(an)*r*.75,y+Math.sin(an)*r*.75);g.lineTo(x-Math.cos(an)*r*.75,y-Math.sin(an)*r*.75);g.stroke()}circle(g,x,y,r*.2,'#5a5550')}
function plank(g,x0,y0,x1,y1,w,c){seg(g,x0,y0,x1,y1,w,w,c)}
function crew(g,x,p,w,f,a,pushing){const L=LK[f]&&(LK[f].swords)||LOOK.human,P=pose(p,w,{lean:pushing?.45:.08,stride:3});P.hip[0]+=x;P.nk[0]+=x;P.hd[0]+=x;P.sh[0]+=x;P.F=P.F.map(q=>[q[0]+x,q[1]]);
  const nh=pushing?[P.sh[0]+7,P.sh[1]+3]:fromSh(P,1.3,11);figure(g,P,L,{nh,fh:[nh[0]-1,nh[1]+1]})}
function engine(g,p,a,w,k,wood,c1,c2,f){const rot=p*TAU*(w?1:0);
  if(k==='catapult'){crew(g,-16,p,w,f,a,1);const by=-6;plank(g,-14,by,14,by,3.4,shade(wood,.85));plank(g,-10,by,-2,by-14,2.4,wood);plank(g,10,by,2,by-14,2.4,wood);
    const arm=a?(a<.35?lerp(.15,-.15,a/.35):a<.55?lerp(-.15,-1.55,(a-.35)/.2):lerp(-1.55,.15,(a-.55)/.45)):.15;g.save();g.translate(0,by-13);g.rotate(arm-.2);plank(g,-4,0,20,0,2.4,shade(wood,1.1));
    g.fillStyle=shade(wood,.6);g.beginPath();g.ellipse(20,-1.5,3.6,2.2,0,0,TAU);g.fill();if(!a||a<.45||a>.9){circle(g,20,-3,2.6,f==='legion'?'#6a8a60':'#8a8278');if(f==='legion')circle(g,20,-3,4,'rgba(125,255,176,.25)')}g.restore();
    g.fillStyle=c1;g.fillRect(-12,by-4,6,4);wheel(g,-10,-3.4,3.6,rot,wood);wheel(g,10,-3.4,3.6,rot,wood);return}
  if(k==='ballista'){crew(g,-14,p,w,f,a,1);const by=-8;plank(g,-10,by+2,10,by+2,3,shade(wood,.8));plank(g,-6,by+2,-2,-2,2,wood);plank(g,6,by+2,2,-2,2,wood);
    g.save();g.translate(0,by-2);const draw=a?(a<.15?lerp(1,0,a/.15):Math.min(1,(a-.15)*1.6)):1;plank(g,-10,0,16,0,2.6,wood);
    g.strokeStyle=shade(wood,.6);g.lineWidth=2;g.beginPath();g.moveTo(10,-9);g.quadraticCurveTo(15,0,10,9);g.stroke();g.strokeStyle='rgba(235,230,215,.9)';g.lineWidth=.5;g.beginPath();g.moveTo(10,-9);g.lineTo(10-draw*12,0);g.lineTo(10,9);g.stroke();
    if(draw>.3){plank(g,10-draw*12,0,22,0,1.2,'#5a3c20');poly(g,[[22,-1.6],[26,0],[22,1.6]],'#c8ced6')}g.fillStyle=c1;g.fillRect(-8,-3,5,2.2);g.restore();wheel(g,-8,-3.2,3.2,rot,wood);wheel(g,8,-3.2,3.2,rot,wood);return}
  if(k==='ram'){const sw=a?Math.sin(Math.min(1,a*1.6)*Math.PI)*4:0;for(let i=0;i<3;i++){g.save();g.translate(-10+i*10,0);const P=pose((p+i*.33)%1,w,{stride:3});leg(g,P,P.F[0],LOOK.human,1);leg(g,P,P.F[1],LOOK.human,0);g.restore()}
    g.save();g.translate(sw,0);plank(g,-20,-16,24,-16,4.2,'#6b4a2a');circle(g,25,-16,3,'#5a5550');poly(g,[[22,-19],[28,-16],[22,-13]],'#3a3632');g.restore();
    poly(g,[[-22,-12],[18,-12],[12,-27],[-16,-27]],grad(g,0,-27,0,-12,wood,1.25,.7));g.strokeStyle=shade(wood,.55);g.lineWidth=.8;for(let i=1;i<6;i++){g.beginPath();g.moveTo(-22+i*6.7,-12);g.lineTo(-16+i*4.7,-27);g.stroke()}
    poly(g,[[-17,-27],[13,-27],[0,-33]],shade(wood,1.15));g.fillStyle=c1;g.fillRect(-8,-24,10,6);circle(g,-3,-21,1.6,c2);wheel(g,-14,-3.4,3.4,rot,wood);wheel(g,12,-3.4,3.4,rot,wood);return}
  if(k==='tower'){const docked=a>=0&&a!==0&&false;poly(g,[[-13,-4],[13,-4],[10,-58],[-10,-58]],grad(g,-13,-58,13,-4,wood,1.2,.7));g.strokeStyle=shade(wood,.5);g.lineWidth=.8;for(let i=1;i<7;i++){const y=-4-i*7.7;g.beginPath();g.moveTo(-13+i*.43,y);g.lineTo(13-i*.43,y);g.stroke()}
    g.fillStyle='#8a7a5a';for(let i=0;i<5;i++)g.fillRect(-11+i*.3,-48+i*8,22-i*.6,3);
    for(let i=0;i<4;i++){g.fillStyle=shade(wood,1.15);g.fillRect(-10+i*5.5,-64,3.4,6)}g.fillStyle=c1;g.fillRect(-12,-36,24,8);circle(g,0,-32,2.6,c2);
    g.save();g.translate(10,-56);g.rotate(-1.2+(a?Math.min(1,a)*1.2:0));plank(g,0,0,16,0,2.2,shade(wood,1.1));g.restore();
    bannerCloth(g,-8,-64,14,c1,c2,p*3,1);wheel(g,-9,-3.6,3.8,rot,wood);wheel(g,9,-3.6,3.8,rot,wood);return}}
/* ---------- the sprite table: one entry per faction and unit ---------- */
const SPRF={};for(const f in FAC)for(const [t] of FAC[f].roster)SPRF[f+':'+t]=SPRB[t](f);
const CYCF=(f,t)=>({cav:26,knight:24,berserker:20,assassin:20,swords:f==='elves'?20:16,heavy:f==='elves'?17:14,catapult:22,ballista:22,ram:20,tower:22}[t]||16);
