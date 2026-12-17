setStyle({ol:.24,olc:'#3a2616',shade:'flat',head:.92,limb:.84,torso:.9});
/* ===================== WAYFARER: the road, side on ===================== */
const RS={on:false,W:0,H:0,d:1,s:4,wx:0,vel:0,want:0,hour:7,frac:0,terr:'road',winter:false,mode:'travel',acts:[],fx:[],rain:0,snow:0,layers:null,lkey:'',party:[],t:0,shake:0,ride:'foot'};
function srng2(seed){let s=seed>>>0||9;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
/* ---------- terrain palettes ---------- */
const TPAL={road:{far:'#9fb8a8',mid:'#7fa860',near:'#6a9a48',grass:'#5e8a3e',road:'#c8ad7c',trees:'oak'},track:{far:'#a8b49a',mid:'#93a460',near:'#86964a',grass:'#74843e',road:'#b09468',trees:'oak'},
 hills:{far:'#94a8b4',mid:'#7a9c58',near:'#6e8e48',grass:'#62803c',road:'#b8a07a',trees:'few'},forest:{far:'#6a8a74',mid:'#3e6a40',near:'#4a6e34',grass:'#3e5e2c',road:'#a88c62',trees:'dense'},
 marsh:{far:'#a0aca0',mid:'#7a8a68',near:'#6a7a52',grass:'#5a6a44',road:'#a89a78',trees:'reeds'},pass:{far:'#8a94a8',mid:'#7a7e80',near:'#80806e',grass:'#6a6a58',road:'#a89c88',trees:'pine'}};
const SNOWP={far:'#c4ccd8',mid:'#dfe6ea',near:'#e8eef0',grass:'#d0d8dc',road:'#c8c0b4'};
function periodic(R,n){const k=[];for(let i=0;i<n;i++)k.push([1+Math.floor(R()*(i+2)),R()*TAU,.4+R()*.6]);return(x,TW)=>{let y=0,s=0;for(const[f,p,a]of k){y+=a*Math.sin(TAU*f*x/TW+p);s+=a}return y/s}}
function treeAt(g,x,y,h,kind,winter,R,col){if(kind==='pine'||kind==='dense'&&R()<.45){g.fillStyle='#4a3420';g.fillRect(x-h*.04,y-h*.25,h*.08,h*.25);const c=winter?'#4a6a5a':shade(col,.75);
    for(let i=0;i<3;i++){const yy=y-h*.2-i*h*.24,w=h*(.36-i*.08);g.fillStyle=i%2?c:shade(c,1.1);g.beginPath();g.moveTo(x-w,yy);g.lineTo(x,yy-h*.42);g.lineTo(x+w,yy);g.fill();if(winter){g.fillStyle='#eef2f4';g.beginPath();g.moveTo(x-w*.5,yy-h*.21);g.lineTo(x,yy-h*.42);g.lineTo(x+w*.5,yy-h*.21);g.fill()}}return}
  g.strokeStyle='#4a3420';g.lineWidth=Math.max(1,h*.07);g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(x,y-h*.55);g.stroke();
  if(winter){g.lineWidth=Math.max(.7,h*.025);for(let i=0;i<5;i++){const a=-Math.PI/2+(R()-.5)*1.8;g.beginPath();g.moveTo(x,y-h*.45);g.lineTo(x+Math.cos(a)*h*.35,y-h*.45+Math.sin(a)*h*.35);g.stroke()}return}
  const c=col;for(let i=0;i<5;i++){const ax=x+(R()-.5)*h*.5,ay=y-h*.6-R()*h*.3,r=h*(.18+R()*.12);g.fillStyle=i<2?shade(c,.82):i<4?c:shade(c,1.15);g.beginPath();g.arc(ax,ay,r,0,TAU);g.fill()}}
/* paint one tileable layer: kind far|mid|near */
function paintLayer(kind,terr,winter,W,H,d,s){const TW=Math.ceil(Math.max(W,700)*1.6),c=mkC(TW*d,H*d),g=c.getContext('2d');g.scale(d,d);const P=Object.assign({},TPAL[terr],winter?SNOWP:{}),R=srng2(terr.length*131+kind.length*17+(winter?5:0)),gy=H*.8;
  const wrap=(f)=>{f(0);g.save();g.translate(-TW,0);f(1);g.restore();g.save();g.translate(TW,0);f(2);g.restore()};
  if(kind==='far'){const hf=periodic(R,5),mtn=terr==='pass'||terr==='hills';const base=gy-H*(mtn?.34:.2),amp=H*(mtn?.16:.06);
    g.fillStyle=P.far;g.beginPath();g.moveTo(0,gy);for(let x=0;x<=TW;x+=6)g.lineTo(x,base-(mtn?Math.abs(hf(x,TW))*2-.4:hf(x,TW))*amp);g.lineTo(TW,gy);g.fill();
    if(terr==='pass'||winter){g.fillStyle='rgba(245,248,252,.85)';g.beginPath();for(let x=0;x<=TW;x+=6){const y=base-(mtn?Math.abs(hf(x,TW))*2-.4:hf(x,TW))*amp;g.lineTo(x,Math.min(y+H*.035,base-amp*.4))}g.lineTo(TW,0);g.lineTo(0,0);g.closePath();g.save();g.clip();
      g.beginPath();g.moveTo(0,gy);for(let x=0;x<=TW;x+=6)g.lineTo(x,base-(mtn?Math.abs(hf(x,TW))*2-.4:hf(x,TW))*amp);g.lineTo(TW,gy);g.fill();g.restore()}
    if(terr==='marsh'){g.fillStyle='rgba(230,235,230,.35)';g.fillRect(0,base-amp,TW,H*.08)}}
  if(kind==='mid'){const hf=periodic(R,4),base=gy-H*(terr==='marsh'?.06:terr==='hills'?.16:.11),amp=H*(terr==='marsh'?.01:terr==='hills'?.07:.04);const yAt=x=>base-hf(x,TW)*amp;
    g.fillStyle=P.mid;g.beginPath();g.moveTo(0,gy+2);for(let x=0;x<=TW;x+=6)g.lineTo(x,yAt(x));g.lineTo(TW,gy+2);g.fill();
    if(terr==='road'||terr==='track'){g.strokeStyle=shade(P.mid,.8);g.lineWidth=1.4;for(let i=0;i<7;i++){const x0=R()*TW;g.beginPath();g.moveTo(x0,yAt(x0)+2);g.lineTo(x0+TW*.04,gy);g.stroke()}
      for(let i=0;i<3;i++){const x=R()*TW;wrap(()=>cottage(g,x,yAt(x)+H*.012,H*.05,R))}}
    if(terr==='marsh'){g.fillStyle='rgba(110,140,150,.55)';for(let i=0;i<9;i++){const x=R()*TW;g.beginPath();g.ellipse(x,yAt(x)+H*.03,TW*.03,H*.008,0,0,TAU);g.fill()}}
    const n=P.trees==='dense'?70:P.trees==='few'?10:P.trees==='reeds'?4:P.trees==='pine'?22:22;for(let i=0;i<n;i++){const x=R()*TW;const h=H*(.07+R()*.06)*(P.trees==='dense'?1.3:1);wrap(()=>treeAt(g,x,yAt(x)+3,h,P.trees,winter,srng2(i*7+3),shade(P.mid,.75)))}
    if(terr==='hills'){g.fillStyle='#f4f0e6';for(let i=0;i<18;i++){const x=R()*TW;g.beginPath();g.ellipse(x,yAt(x)+H*.02+R()*H*.02,2.4,1.6,0,0,TAU);g.fill()}}}
  if(kind==='near'){// grass verge, road, near verge
    const ry0=gy-H*.025,ry1=gy+H*.06;g.fillStyle=P.near;g.fillRect(0,gy-H*.06,TW,H*.06);
    const rd=g.createLinearGradient(0,ry0,0,ry1);rd.addColorStop(0,shade(P.road,.92));rd.addColorStop(1,P.road);g.fillStyle=rd;g.fillRect(0,ry0,TW,ry1-ry0);
    g.fillStyle=shade(P.road,.85);for(let i=0;i<TW/9;i++){g.fillRect(R()*TW,ry0+R()*(ry1-ry0),2+R()*3,1)}
    g.strokeStyle=shade(P.road,.8);g.lineWidth=1.2;for(const yy of[ry0+(ry1-ry0)*.35,ry0+(ry1-ry0)*.7]){g.beginPath();g.moveTo(0,yy);g.lineTo(TW,yy);g.stroke()}
    g.fillStyle=P.grass;g.fillRect(0,ry1,TW,H-ry1);g.fillStyle=shade(P.grass,.85);for(let i=0;i<TW/4;i++){const x=R()*TW,y=ry1+R()*(H-ry1);g.fillRect(x,y,1.2,-2-R()*4)}
    for(let i=0;i<TW/5;i++){const x=R()*TW;g.strokeStyle=shade(P.near,R()<.5?.8:1.15);g.lineWidth=1;g.beginPath();g.moveTo(x,ry0);g.lineTo(x+(R()-.5)*3,ry0-3-R()*5);g.stroke()}
    if(terr==='road'||terr==='track')for(let x=R()*80;x<TW;x+=90+R()*60){g.fillStyle='#6a5034';g.fillRect(x,ry0-H*.05,3,H*.05);if(R()<.5){g.fillRect(x,ry0-H*.04,60,2.4)}}
    if(terr==='marsh')for(let i=0;i<40;i++){const x=R()*TW;g.strokeStyle=winter?'#b8b0a0':'#8a8a4a';g.lineWidth=1.2;for(let j=0;j<4;j++){g.beginPath();g.moveTo(x+j*2,ry0);g.quadraticCurveTo(x+j*2+2,ry0-10,x+j*2+(R()-.3)*6,ry0-14-R()*10);g.stroke()}}
    if(terr==='pass'||terr==='hills')for(let i=0;i<14;i++){const x=R()*TW,r=4+R()*8;g.fillStyle=shade('#8a8a86',.8+R()*.4);g.beginPath();g.ellipse(x,ry0-r*.3,r,r*.6,0,Math.PI,TAU);g.fill()}
    if(terr==='forest')for(let i=0;i<10;i++){const x=R()*TW;treeAt(g,x,ry0+2,H*.22,'dense',winter,srng2(i*13+1),'#3a6a3a')}
    if(winter){g.fillStyle='rgba(255,255,255,.35)';g.fillRect(0,ry1,TW,H-ry1)}
    // milestones
    for(let x=TW*.2;x<TW;x+=TW*.5){g.fillStyle='#b8b0a0';rr(g,x,ry0-H*.035,H*.018,H*.035,3);g.fill();g.fillStyle='#8a8478';g.fillRect(x+2,ry0-H*.024,H*.012,1.2)}}
  return{c,TW}}
function cottage(g,x,y,h,R){g.fillStyle='#e8dcc0';g.fillRect(x-h*.6,y-h*.6,h*1.2,h*.6);g.fillStyle=R()<.5?'#8a5a3a':'#b89a5a';g.beginPath();g.moveTo(x-h*.75,y-h*.58);g.lineTo(x,y-h*1.05);g.lineTo(x+h*.75,y-h*.58);g.fill();g.fillStyle='#4a3a2a';g.fillRect(x-h*.12,y-h*.32,h*.22,h*.32);g.fillStyle='#6a8aa0';g.fillRect(x+h*.25,y-h*.45,h*.18,h*.15)}
/* ---------- sky by hour ---------- */
const SKY=[[0,'#0e1630','#1e2a4a'],[5,'#1e2a4a','#4a4a6a'],[6.5,'#e8a080','#f4d0a0'],[8,'#7ab0e0','#cfe4f0'],[16,'#7ab0e0','#d8e8f0'],[18,'#e89060','#f6c890'],[19.5,'#4a3a6a','#c07060'],[21,'#141c3a','#2a2a4a'],[24,'#0e1630','#1e2a4a']];
function skyAt(h){for(let i=0;i<SKY.length-1;i++){const a=SKY[i],b=SKY[i+1];if(h>=a[0]&&h<b[0]){const k=(h-a[0])/(b[0]-a[0]);return[mixC(a[1],b[1],k),mixC(a[2],b[2],k)]}}return[SKY[0][1],SKY[0][2]]}
function mixC(a,b,k){const p=x=>[parseInt(x.slice(1,3),16),parseInt(x.slice(3,5),16),parseInt(x.slice(5,7),16)],A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,'0')).join('')}
const darkAt=h=>h<5?.55:h<7?.55*(1-(h-5)/2):h<18.5?0:h<21?.55*(h-18.5)/2.5:.55;
/* ---------- the cast ---------- */
const MULE={len:21,body:10,leg:12.5,neck:8.5,head:4.8,stride:3.6,lift:2.4,coat:'#6e5a48',mane:'#2a2018',tail:'#2a2018',tl:9,hoof:'#2a2420',gallop:1};
const DRAFT={len:27,body:11.5,leg:14.5,neck:10,head:4.6,stride:4,lift:2.6,coat:'#7a4a28',mane:'#2a1a10',tail:'#2a1a10',tl:11,hoof:'#2a2420',gallop:1};
const RIDEH={len:26,body:10.5,leg:15,neck:11,head:4.4,stride:4.6,lift:3,coat:'#a06a3a',mane:'#2a1a10',tail:'#2a1a10',tl:11,hoof:'#2a2420',cloth:'#8a3a22',trim:'#e0b04a',gallop:1};
const OX={len:30,body:14,leg:11,neck:5,head:5.2,stride:3,lift:1.6,coat:'#8a6a4a',tail:'#3a2a1a',tl:10,hoof:'#2a2420',gallop:1};
const BLUEH=Object.assign({},RIDEH,{coat:'#5a4a3a',cloth:'#2a4f9a',trim:'#d8d0b8'});
function heroLook(S){const H=heroOf(S),L=H.look,coat=LOOKS.coat[L.coat||0][1],hat=LOOKS.hat[L.hat||0][1];
  return{skin:L.skin,hair:hat==='bald'?null:L.hair,beard:L.beard?L.hair:null,tunic:coat,arms:coat,legs:'#5a4a3a',boots:'#3b2c20',belt:'#4a3220',skirt:shade(coat,.85),skirtLen:5,trim:'#e0c88a',metal:'#9aa2aa',
    helm:hat==='hood'?'hood':hat==='long'?'long':hat==='kettle'?'kettle':'hair',hood:shade(coat,.8),hat:hat==='hat',eye:'#1d1410'}}
const guardLook=(vet,i)=>({skin:['#e6b58e','#d09a72','#b57a52','#f2cfae'][i%4],hair:'#3a2a1a',tunic:vet?'#5a5e66':'#7a6a4a',arms:vet?'#5a5e66':'#7a6a4a',legs:'#5a4a3a',boots:'#3b2c20',belt:'#3a2716',skirt:vet?'#2a4f9a':'#6a5a3a',skirtLen:5,
  metal:'#9aa2aa',helm:vet?'nasal':'kettle',chest:vet?'#9aa4b0':null,beard:i%3===1?'#3a2a1a':null});
const BAND_C=['#4a3a2a','#3a3a3a','#5a3a2a','#3a4a3a','#4a2a2a'];
const banditLook=i=>({skin:['#e6b58e','#d09a72','#b57a52','#8a5a3a'][i%4],hair:'#1d1410',tunic:BAND_C[i%5],arms:BAND_C[(i+2)%5],legs:'#3a3028',boots:'#2a2018',belt:'#2a1a10',skirt:null,
  helm:i%3===0?'hood':i%3===1?'hair':'mohawk',hood:'#2a2420',beard:i%2?'#1d1410':null,metal:'#8a9098',faceShadow:i%3===0?1:0});
/* draw a person facing right at the origin. o:{L,mode,t,p,w:'sword'|'axe'|'spear'|'club'|'staff'|'none',pack,lead,sit} */
function person(g,o){const m=o.mode||'idle',t=o.t||0,L=o.L;let P;
  if(m==='walk')P=pose(o.p||0,true,{stride:3.6});else if(m==='down')P=pose(0,false,{lean:.1});else P=pose(0,false,{lean:m==='hit'?-.2:m==='sit'?.05:.04+Math.sin((o.idle||0)*1.7)*.02,hunch:m==='sit'?5:0});
  const w=o.w||'none',at=m==='atk';let ang=-.9+(m==='walk'?(P.sw||0)*.15:0),reach=9,thr=0;
  if(at){if(w==='spear'){thr=thrust(t);ang=-.06}else{ang=swingAng(t,-2.5,.4);reach=13}}
  let nh=fromSh(P,ang*.42+.95,reach);if(w==='spear'){const b=fromSh(P,.9,8);nh=[b[0]+thr*1.6-1,b[1]+1]}if(w==='staff'){nh=fromSh(P,.5,9)}if(o.lead){nh=[P.sh[0]+9,P.sh[1]+4]}
  if(m==='warm'){nh=[P.sh[0]+8,P.sh[1]+2]}
  const fh=o.push?[P.sh[0]+9,P.sh[1]+6]:fromSh(P,1.5-(P.sw||0)*.5,11.5);
  const kit={nh,fh,farBack:o.pack?(g)=>{const[hx,hy]=P.sh;g.fillStyle='#7a5a3a';rr(g,hx-8,hy-1,6,10,2);g.fill();g.fillStyle='#5a4028';g.fillRect(hx-8,hy+3,6,1.2);if(o.pack>1){g.fillStyle='#b8a070';g.beginPath();g.ellipse(hx-5,hy-2.5,3.6,2,0,0,TAU);g.fill()}}:null,
   nearItem:(g)=>{if(w==='sword')sword(g,nh,ang,12,L.metal||'#c8d0d8');else if(w==='axe')axe(g,[nh[0]-Math.cos(ang)*3,nh[1]-Math.sin(ang)*3],ang,13,0,'#9aa2aa');else if(w==='club')shaft(g,[nh[0]-Math.cos(ang)*2,nh[1]-Math.sin(ang)*2],ang,2,11,0,'#5a3a20');
     else if(w==='spear')shaft(g,o.ready||at?nh:fromSh(P,.9,8),o.ready||at||m==='hit'?-.08:-1.35,o.ready||at?9:16,o.ready||at?22:16,4,'#7a5632');else if(w==='staff')shaft(g,nh,-1.45,12,9,0,'#6a4a2a')}};
  figure(g,P,L,kit);if(L.hat){const[x,y]=P.hd;g.fillStyle='#4a3a26';g.beginPath();g.ellipse(x,y-2.6,6.2,1.3,0,0,TAU);g.fill();rr(g,x-3,y-6.4,6,4,1.5);g.fill();g.fillStyle='#8a3a22';g.fillRect(x-3,y-3.6,6,1)}}
/* the hero's caravan, by ride; returns nothing. walking phase p */
function cartBed(g,x,big,p,cargo){const R=big?7:6,wy=-R;g.fillStyle='#6a4a2a';g.fillRect(x-(big?26:17),-R-11,big?50:33,7);g.fillStyle='#8a6a42';g.fillRect(x-(big?26:17),-R-11,big?50:33,1.8);
  if(big){g.fillStyle='#e8dcc0';g.beginPath();g.moveTo(x-24,-R-11);g.bezierCurveTo(x-26,-R-34,x+22,-R-34,x+22,-R-11);g.fill();g.strokeStyle='#b8ac90';g.lineWidth=1;for(let i=0;i<4;i++){const xx=x-18+i*12;g.beginPath();g.moveTo(xx,-R-11);g.quadraticCurveTo(xx+1,-R-28,xx+2,-R-29);g.stroke()}}
  else{const items=Math.min(5,Math.ceil(cargo/30));for(let i=0;i<items;i++){const xx=x-13+i*6.2;if(i%2){g.fillStyle='#8a5a32';rr(g,xx,-R-19,5.4,8,2);g.fill();g.fillStyle='#4a3a2a';g.fillRect(xx,-R-16,5.4,.8)}else{g.fillStyle='#a8844e';g.fillRect(xx,-R-18,5.6,7);g.strokeStyle='#6a5030';g.lineWidth=.6;g.strokeRect(xx,-R-18,5.6,7)}}}
  const wheel=(wx)=>{g.save();g.translate(wx,wy);g.strokeStyle='#3a2a1a';g.lineWidth=1.6;g.beginPath();g.arc(0,0,R,0,TAU);g.stroke();g.lineWidth=.9;g.rotate(p*TAU*.8);for(let i=0;i<6;i++){g.rotate(Math.PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(R,0);g.stroke()}g.fillStyle='#3a2a1a';g.beginPath();g.arc(0,0,1.4,0,TAU);g.fill();g.restore()};
  if(big){wheel(x-17);wheel(x+14)}else wheel(x-4)}
function oxHorns(g,M,p){const ph=p*TAU,bob=Math.sin(ph*2)*.8,by=-M.leg-M.body*.5+bob,nx=M.len*.42,ny=by-M.body*.25,hx=nx+M.neck*.55,hy=ny-M.neck*.9+Math.sin(ph*2+1);g.strokeStyle='#e8dcc0';g.lineWidth=1.4;g.lineCap='round';g.beginPath();g.moveTo(hx,hy-1);g.quadraticCurveTo(hx-1,hy-5,hx+3,hy-6);g.stroke()}
function drawParty(g,S,st){const p=st.p,m=st.mode,L=heroLook(S),R=S.ride,walk=m==='walk';const ap=walk?p:0;const pm=walk?'walk':m==='camp'?'warm':'idle';
  const cargo=load(S);
  const NH=st.noHero;if(R==='foot'){if(NH)return;g.save();person(g,{L,mode:pm,p:ap,pack:2,w:'staff',idle:st.idle});g.restore()}
  else if(R==='mule'){g.save();g.translate(14,0);quad(g,ap,0,Object.assign({},MULE,{gallop:walk?1:0}));g.fillStyle='#8a6a42';g.fillRect(-6,-24,12,7);g.fillStyle='#b8a070';g.beginPath();g.ellipse(-4,-25,4,3,0,0,TAU);g.ellipse(4,-25,4,3,0,0,TAU);g.fill();g.restore();if(!NH)person(g,{L,mode:pm,p:ap,lead:1,idle:st.idle})}
  else if(R==='horse'){if(NH){quad(g,ap,0,Object.assign({},RIDEH,{gallop:0}));return}g.save();rider(g,ap,0,L,Object.assign({},RIDEH,{gallop:walk?1:0}),(P)=>({nh:[P.sh[0]+8,P.sh[1]+5],fh:[P.sh[0]+8,P.sh[1]+6]}));g.restore()}
  else if(R==='cart'){g.save();g.translate(30,0);quad(g,ap,0,Object.assign({},DRAFT,{gallop:walk?1:0}));g.restore();g.strokeStyle='#5a3a20';g.lineWidth=1.6;g.beginPath();g.moveTo(8,-17);g.lineTo(26,-19);g.stroke();cartBed(g,-6,false,st.wx/30,cargo);if(!NH){g.save();g.translate(-2,0);person(g,{L,mode:pm,p:ap,idle:st.idle});g.restore()}}
  else if(R==='wagon'){for(const ox of[52,30]){g.save();g.translate(ox,ox===52?-1:1);const M=Object.assign({},OX,{gallop:walk?1:0});quad(g,ap+(ox===52?.25:0),0,M);oxHorns(g,M,ap);g.restore()}g.strokeStyle='#5a3a20';g.lineWidth=1.8;g.beginPath();g.moveTo(10,-17);g.lineTo(52,-18);g.stroke();cartBed(g,-14,true,st.wx/34,cargo);if(!NH){g.save();g.translate(4,2);person(g,{L,mode:pm,p:ap,idle:st.idle});g.restore()}}}
const FRONT={foot:8,mule:34,horse:22,cart:50,wagon:76};const frontOf=r=>FRONT[r]||10;
function guardX(i,ride){const back=ride==='wagon'?-48:ride==='cart'?-30:ride==='mule'?-14:-14;return back-i*12}
/* ---------- creatures and props ---------- */
function wolf(g,p,mode,t,c){const run=mode==='walk',ph=p*TAU;const by=-9+(run?Math.sin(ph*2)*.8:0);c=c||'#6a6a6a';
  const legs=[[-7,.0,1],[-6,.5,0],[6,.35,1],[7,.85,0]];const L1=(lx,off,far)=>{const q=((p+off)%1+1)%1,sw=run?3.2:0,fx=lx+(run?(q<.5?lerp(sw,-sw,q*2):lerp(-sw,sw,(q-.5)*2)):0),fy=run&&q>=.5?-Math.sin((q-.5)*2*Math.PI)*2:0;seg(g,lx,by+2,fx,fy,2.4,1.4,far?shade(c,.7):c)};
  for(const l of legs)if(l[2])L1(...l);g.fillStyle=shade(c,.85);g.beginPath();g.moveTo(-10,by-1);g.quadraticCurveTo(-17,by-4+(run?Math.sin(ph*2)*2:0),-19,by+2);g.lineTo(-10,by+1);g.fill();
  g.fillStyle=grad(g,0,by-5,0,by+4,c,1.25,.75);g.beginPath();g.ellipse(0,by,11,4.4,0,0,TAU);g.fill();g.fillStyle=shade(c,1.3);g.beginPath();g.ellipse(1,by+2.4,8,1.6,0,0,TAU);g.fill();
  const hx=11,hy=by-3+(mode==='atk'?Math.sin(Math.min(1,t)*Math.PI)*-3:0);g.fillStyle=c;g.beginPath();g.ellipse(hx,hy,4,3.4,0,0,TAU);g.fill();g.beginPath();g.moveTo(hx+2,hy-1.6);g.lineTo(hx+8,hy+.4);g.lineTo(hx+2.5,hy+2.2);g.fill();
  g.beginPath();g.moveTo(hx-2,hy-2);g.lineTo(hx-1,hy-6.4);g.lineTo(hx+1.2,hy-2.4);g.fill();g.fillStyle='#ffd060';g.beginPath();g.arc(hx+1.6,hy-.8,.7,0,TAU);g.fill();g.fillStyle='#1a1a1a';g.beginPath();g.arc(hx+7.8,hy+.4,.8,0,TAU);g.fill();
  for(const l of legs)if(!l[2])L1(...l)}
function crates(g){g.fillStyle='#a8844e';g.fillRect(-10,-9,10,9);g.fillRect(-4,-17,9,8);g.strokeStyle='#6a5030';g.lineWidth=.7;g.strokeRect(-10,-9,10,9);g.strokeRect(-4,-17,9,8);g.beginPath();g.moveTo(-10,-9);g.lineTo(0,0);g.stroke();
  g.fillStyle='#8a5a32';g.save();g.translate(7,-5);g.rotate(1.3);rr(g,-5,-4,10,8,3);g.fill();g.fillStyle='#4a3a2a';g.fillRect(-2,-4,1,8);g.fillRect(2,-4,1,8);g.restore()}
function shrine(g){g.fillStyle='#a8a090';g.fillRect(-4,-22,8,22);g.fillStyle='#8a8478';g.beginPath();g.moveTo(-7,-22);g.lineTo(0,-29);g.lineTo(7,-22);g.fill();g.fillStyle='#3a3028';g.fillRect(-2.4,-18,4.8,6);g.fillStyle='#ffd070';g.beginPath();g.arc(0,-14,1.2,0,TAU);g.fill();
  for(const[c,x]of[['#c0392b',-6],['#2a6aa8',-3],['#e0b850',5]]){g.strokeStyle=c;g.lineWidth=1;g.beginPath();g.moveTo(x,-22);g.quadraticCurveTo(x+1,-16,x-1,-11);g.stroke()}}
function tollGate(g,open){g.fillStyle='#8a6a42';g.fillRect(-14,-22,10,22);g.fillStyle='#6a4a2a';g.beginPath();g.moveTo(-16,-22);g.lineTo(-9,-28);g.lineTo(-2,-22);g.fill();g.fillStyle='#e8dcc0';g.fillRect(-12,-17,6,5);
  g.save();g.translate(-2,-11);g.rotate(open?-1.3:0);for(let i=0;i<6;i++){g.fillStyle=i%2?'#c0392b':'#f0e8d8';g.fillRect(i*6,-1.2,6,2.4)}g.restore();g.fillStyle='#4a3420';g.fillRect(-3,-12,2,12)}
function ruinsBg(g){g.fillStyle='#9a9488';g.fillRect(-10,-46,14,46);g.fillStyle='#8a8478';g.beginPath();g.moveTo(-10,-46);g.lineTo(-6,-52);g.lineTo(-2,-47);g.lineTo(4,-50);g.lineTo(4,-46);g.fill();g.fillStyle='#3a3530';g.fillRect(-5,-34,4,7);g.fillRect(-6,-14,6,14);
  g.fillStyle='#a8a296';g.fillRect(8,-8,10,8);g.fillRect(20,-4,6,4);g.fillStyle='#5e8a3e';g.beginPath();g.arc(-10,-30,3,0,TAU);g.arc(4,-40,2.4,0,TAU);g.fill()}
function herbs(g){for(let i=0;i<9;i++){const x=-16+i*4,h=4+(i%3)*2;g.strokeStyle='#4a7a3a';g.lineWidth=.8;g.beginPath();g.moveTo(x,0);g.lineTo(x+.5,-h);g.stroke();g.fillStyle=['#e8e0f0','#f0d040','#c080d0'][i%3];g.beginPath();g.arc(x+.5,-h,1.4,0,TAU);g.fill()}}
function barrow(g,p){g.fillStyle='#8a6a42';g.beginPath();g.moveTo(-2,-12);g.lineTo(14,-12);g.lineTo(12,-6);g.lineTo(0,-6);g.fill();g.fillStyle='#c0392b';g.fillRect(1,-16,5,4);g.fillStyle='#e0b850';g.fillRect(7,-15,5,3);
  g.save();g.translate(13,-4);g.rotate(p*4);g.strokeStyle='#3a2a1a';g.lineWidth=1.2;g.beginPath();g.arc(0,0,4,0,TAU);g.moveTo(-4,0);g.lineTo(4,0);g.moveTo(0,-4);g.lineTo(0,4);g.stroke();g.restore();g.strokeStyle='#5a3a20';g.lineWidth=1.2;g.beginPath();g.moveTo(-2,-11);g.lineTo(-9,-13);g.stroke()}
function tent(g){g.fillStyle='#d8ccae';g.beginPath();g.moveTo(-16,0);g.lineTo(-3,-18);g.lineTo(10,0);g.fill();g.fillStyle='#b8ac8e';g.beginPath();g.moveTo(-3,-18);g.lineTo(10,0);g.lineTo(2,0);g.fill();g.fillStyle='#3a3028';g.beginPath();g.moveTo(-6,0);g.lineTo(-3,-9);g.lineTo(0,0);g.fill()}
function fire(g,t){g.fillStyle='#4a3420';g.save();g.rotate(.3);g.fillRect(-6,-1.4,12,2.4);g.restore();g.save();g.rotate(-.3);g.fillRect(-6,-1.4,12,2.4);g.restore();
  for(let i=0;i<3;i++){const f=Math.sin(t*9+i*2)*1.2,h=8+Math.sin(t*7+i)*2;g.fillStyle=['#ff8a2a','#ffc040','#fff0a0'][i];g.beginPath();g.moveTo(-4+i*1.3,0);g.quadraticCurveTo(-3+f,-h*(1-i*.25),0+f*.5,-h*(1.1-i*.25));g.quadraticCurveTo(2+f,-h*.5,4-i*1.3,0);g.fill()}}
/* ---------- scene state ---------- */
function roadReset(S){const T=S.trip,r=ROADMAP[T.r];RS.terr=r.terr;RS.winter=seasonOf(S.day)===3;RS.acts=[];RS.fx=[];RS.mode='travel';RS.wx=0;RS.vel=0;RS.rain=0;RS.snow=RS.winter?.5:0;RS.lkey='';RS.ride=S.ride;RS.battle=null;RS.camp=0;RS.cam=0;RS.camT=0;
  RS.party=[];for(let i=0;i<S.guards;i++)RS.party.push({id:'g'+i,vet:i<S.vets,L:guardLook(i<S.vets,i),x:guardX(i,S.ride),mode:'walk',t:0})}
function roadLayers(){const k=[RS.W,RS.H,RS.d,RS.terr,RS.winter].join(':');if(RS.lkey===k)return RS.layers;RS.lkey=k;RS.layers={far:paintLayer('far',RS.terr,RS.winter,RS.W,RS.H,RS.d),mid:paintLayer('mid',RS.terr,RS.winter,RS.W,RS.H,RS.d),near:paintLayer('near',RS.terr,RS.winter,RS.W,RS.H,RS.d)};return RS.layers}
const X0b=()=>Math.min(RS.W*.36,RS.W-(frontOf(RS.ride)+46)*RS.s),X0=()=>X0b()-(RS.cam||0)*RS.s,GY=()=>RS.H*.84;
/* actors: {k, x (units from the caravan), y, face (-1 left), mode, t, p, ...} */
function actAdd(a){a.t=0;a.p=a.p||0;a.mode=a.mode||'walk';a.face=a.face||-1;a.y=a.y||0;RS.acts.push(a);return a}
function actBy(id){return RS.acts.find(a=>a.id===id)}
function drawActor(g,a,s){const x=X0()+a.x*s,y=GY()+a.y*s;g.save();g.translate(x,y);if(a.mode==='down'){const k=Math.min(1,a.t*2.5);g.translate(0,-k*1*s);g.rotate(-a.face*k*1.4)}
  g.scale(a.face*s,s);if(a.flash>0){g.globalAlpha=.6+.4*Math.sin(a.flash*40)}
  const m=a.mode==='down'?'hit':a.mode;
  switch(a.k){case'bandit':person(g,{L:a.L,mode:m,t:a.t,p:a.p,w:a.w,idle:a.t});break;case'pilgrim':person(g,{L:a.L,mode:m,p:a.p,w:'staff',idle:a.t});break;
   case'peddler':barrow(g,a.p);person(g,{L:a.L,mode:m,p:a.p,push:1,idle:a.t});break;case'wolf':wolf(g,a.p,m,a.t,a.c);break;
   case'rider':rider(g,m==='walk'?a.p:0,0,a.L,Object.assign({},BLUEH,{gallop:m==='walk'?1:0}),(P)=>({nh:[P.sh[0]+7,P.sh[1]+4],fh:[P.sh[0]+8,P.sh[1]+6],nearItem:(g)=>shaft(g,[P.sh[0]+7,P.sh[1]+4],-1.4,6,22,4,'#7a5632')}));break;
   case'merchant':{g.save();g.translate(30,0);quad(g,m==='walk'?a.p:0,0,Object.assign({},DRAFT,{coat:'#4a3a2a',gallop:m==='walk'?1:0}));g.restore();cartBed(g,-6,false,a.p*1.4,140);g.save();g.translate(-2,0);person(g,{L:a.L,mode:m,p:a.p,idle:a.t});g.restore();break}
   case'keeper':person(g,{L:a.L,mode:'idle',idle:a.t,w:'none'});break;case'crates':crates(g);break;case'shrine':shrine(g);break;case'toll':tollGate(g,a.open);break;case'ruins':ruinsBg(g);break;case'herbs':herbs(g);break;
   case'guard':person(g,{L:a.L,mode:m,t:a.t,p:a.p,w:'spear',idle:a.t});break}
  g.restore()}
function drawFord(g,a,s){const x=X0()+a.x*s,gy=GY(),w=46*s;const gr=g.createLinearGradient(0,gy-RS.H*.05,0,gy+RS.H*.08);gr.addColorStop(0,'#5a8aa8');gr.addColorStop(1,'#3a6a88');g.fillStyle=gr;g.beginPath();g.moveTo(x-w*.6,gy-RS.H*.06);g.lineTo(x+w*.4,gy-RS.H*.06);g.lineTo(x+w*.7,RS.H);g.lineTo(x-w*.9,RS.H);g.fill();
  g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=1.2;for(let i=0;i<6;i++){const yy=gy-RS.H*.04+i*RS.H*.03,o=Math.sin(RS.t*3+i)*6;g.beginPath();g.moveTo(x-w*.4+o,yy);g.lineTo(x-w*.2+o,yy);g.stroke()}}
/* ---------- the frame ---------- */
function roadFrame(g,S,dt){const W=RS.W,H=RS.H,d=RS.d;RS.t+=dt;
  // scroll
  RS.vel+=(RS.want-RS.vel)*Math.min(1,dt*3);RS.wx+=RS.vel*dt;const s=RS.s;
  const L=roadLayers(),h=RS.hour+RS.frac,[c0,c1]=skyAt(h%24),dark=darkAt(h%24);
  g.setTransform(d,0,0,d,0,0);const sky=g.createLinearGradient(0,0,0,H*.75);sky.addColorStop(0,c0);sky.addColorStop(1,c1);g.fillStyle=sky;g.fillRect(0,0,W,H);
  // sun and moon
  if(h>=6&&h<=19.5){const k=(h-6)/13.5,sx=W*(.1+k*.8),sy=H*(.55-Math.sin(k*Math.PI)*.42);g.fillStyle=h<8||h>17.5?'rgba(255,200,140,.9)':'rgba(255,250,225,.95)';g.beginPath();g.arc(sx,sy,H*.045,0,TAU);g.fill()}
  else{g.fillStyle='rgba(255,255,255,.8)';const R=srng2(7);for(let i=0;i<60;i++){g.globalAlpha=.4+R()*.6;g.fillRect(R()*W,R()*H*.5,1.3,1.3)}g.globalAlpha=1;g.fillStyle='#f4f0dc';g.beginPath();g.arc(W*.78,H*.16,H*.035,0,TAU);g.fill();g.fillStyle=c0;g.beginPath();g.arc(W*.78+H*.014,H*.15,H*.03,0,TAU);g.fill()}
  // clouds
  g.fillStyle=dark>.3?'rgba(80,90,120,.35)':'rgba(255,255,255,.7)';for(let i=0;i<5;i++){const cx=((i*W*.27-RS.wx*.05-RS.t*4)%(W+200)+W+200)%(W+200)-100,cy=H*(.1+(i%3)*.08);g.beginPath();g.ellipse(cx,cy,H*.09,H*.025,0,0,TAU);g.ellipse(cx+H*.05,cy-H*.015,H*.05,H*.025,0,0,TAU);g.fill()}
  RS.cam=(RS.cam||0)+((RS.camT||0)-(RS.cam||0))*Math.min(1,dt*2.5);const blit=(Ly,f)=>{const TW=Ly.TW,o=(((RS.wx+(RS.cam||0)*s)*f)%TW+TW)%TW;g.drawImage(Ly.c,0,0,Ly.c.width,Ly.c.height,-o,0,TW,H);g.drawImage(Ly.c,0,0,Ly.c.width,Ly.c.height,TW-o,0,TW,H)};
  blit(L.far,.08);blit(L.mid,.3);blit(L.near,1);
  // fords and background props
  for(const a of RS.acts)if(a.k==='ford')drawFord(g,a,s);else if(a.k==='ruins'){const sv=a.x;a.x=sv;g.save();g.globalAlpha=.9;drawActor(g,Object.assign({},a,{y:-8}),s*.8);g.restore()}
  // props move with the near layer
  const dx=RS.vel*dt/s;for(const a of RS.acts){if(a.fixed)a.x-=dx*(a.gone?2.5:1);}
  // camp
  if(RS.mode==='camp'){g.save();g.translate(X0()-22*s,GY()-2*s);g.scale(s,s);tent(g);g.restore();g.save();g.translate(X0()+12*s,GY());g.scale(s,s);fire(g,RS.t);g.restore();
    const gl=g.createRadialGradient(X0()+12*s,GY()-5*s,0,X0()+12*s,GY()-5*s,60*s);gl.addColorStop(0,'rgba(255,170,80,.35)');gl.addColorStop(1,'rgba(255,140,40,0)');g.fillStyle=gl;g.fillRect(0,0,W,H)}
  // the party: guards behind, then hero
  const walking=RS.vel>4&&RS.mode==='travel',ph=RS.wx/(s*22);
  const sorted=[...RS.acts].filter(a=>a.k!=='ford'&&a.k!=='ruins').sort((a,b)=>a.y-b.y);
  for(const a of sorted)if(a.y<0)stepDraw(a);
  for(const gd of RS.party){const st=gd;st.t+=dt;if(st.flash>0)st.flash-=dt;const x=X0()+gd.x*s+(RS.mode==='camp'?6*s:0);g.save();g.translate(x,GY()+(gd.y||-2)*s);
    if(gd.mode==='down'){const k=Math.min(1,gd.t*2.5);g.rotate(k*1.4)}g.scale(s,s);person(g,{L:gd.L,mode:gd.mode==='down'?'hit':walking&&gd.mode==='walk'?'walk':gd.mode==='walk'?'idle':gd.mode,t:gd.t,p:ph+gd.x*.01,w:'spear',ready:!!RS.battle,idle:RS.t+gd.x});g.restore()}
  {const hs=RS.hero||(RS.hero={mode:'walk',t:0});hs.t+=dt;g.save();g.translate(X0(),GY());if(hs.flash>0){hs.flash-=dt;g.globalAlpha=.55+.45*Math.sin(hs.flash*40)}g.scale(s,s);
    if(RS.battle){drawParty(g,S,{p:0,mode:'idle',idle:RS.t,wx:RS.wx/s,noHero:S.ride!=='foot'?1:1});g.translate(hs.bx||16,0);if(hs.mode==='down'){g.rotate(Math.min(1,hs.t*2.5)*1.3)}person(g,{L:heroLook(S),mode:hs.mode==='down'?'hit':hs.mode,t:hs.t,w:'sword',idle:RS.t})}else drawParty(g,S,{p:ph,mode:walking?'walk':RS.mode==='camp'?'camp':'idle',idle:RS.t,wx:RS.wx/s});g.restore()}
  for(const a of sorted)if(a.y>=0)stepDraw(a);
  function stepDraw(a){a.t+=dt;if(a.flash>0)a.flash-=dt;if(a.escort){a.mode=RS.vel>4?'walk':'idle'}if(a.mode==='walk'){a.p+=dt*(a.k==='wolf'?2.2:1.4)}
    if(a.to!=null&&a.mode!=='down'){const sp=(a.run?44:a.k==='wolf'||a.k==='rider'?28:16)*dt;const dd=a.to-a.x;if(Math.abs(dd)<=sp){a.x=a.to;a.to=null;if(a.mode==='walk')a.mode='idle';a.face=a.faceEnd||a.face}else{a.x+=Math.sign(dd)*sp;a.mode='walk';a.face=Math.sign(dd)}}
    if(a.mode==='atk'&&a.t>.7){a.mode='idle';a.t=0}if(a.mode==='hit'&&a.t>.4){a.mode='idle';a.t=0}
    drawActor(g,a,s)}
  RS.acts=RS.acts.filter(a=>!(a.gone&&(a.x<-120||a.x>200)));
  // weather
  if(RS.rain>0||RS.snow>0){const n=Math.round((RS.rain+RS.snow)*W/6);g.strokeStyle=RS.snow?'rgba(255,255,255,.85)':'rgba(200,215,235,.55)';g.fillStyle='rgba(255,255,255,.9)';g.lineWidth=1;const R=srng2(3);
    for(let i=0;i<n;i++){const bx=R()*W,by=R()*H,sp=RS.snow?30+R()*20:420+R()*200,y=(by+RS.t*sp)%H,x=(bx-RS.t*(RS.snow?12:90)-RS.wx*.4)%W;const X=(x+W)%W;if(RS.snow){g.fillRect(X,y,2,2)}else{g.beginPath();g.moveTo(X,y);g.lineTo(X-3,y+9);g.stroke()}}}
  if(dark>0){g.fillStyle=`rgba(12,18,48,${dark})`;g.fillRect(0,0,W,H);if(RS.mode==='camp'){const gl=g.createRadialGradient(X0()+12*s,GY()-5*s,0,X0()+12*s,GY()-5*s,50*s);gl.addColorStop(0,`rgba(255,180,90,${dark*.9})`);gl.addColorStop(1,'rgba(255,140,40,0)');g.globalCompositeOperation='lighter';g.fillStyle=gl;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over'}}
  // floating text
  for(const f of RS.fx){f.a+=dt;const k=f.a/1.2;g.globalAlpha=Math.max(0,1-k*k);g.font=`800 ${Math.round(Math.max(13,s*4.2))}px Karla, sans-serif`;g.textAlign='center';g.lineWidth=3;g.strokeStyle='rgba(20,10,0,.8)';g.strokeText(f.t,f.x,f.y-k*40);g.fillStyle=f.c;g.fillText(f.t,f.x,f.y-k*40);g.globalAlpha=1}
  RS.fx=RS.fx.filter(f=>f.a<1.2)}
function roadFx(t,c,ux,uy){RS.fx.push({t,c:c||'#fff',x:X0()+ux*RS.s,y:GY()+(uy||-40)*RS.s,a:0})}
