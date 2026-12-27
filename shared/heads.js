/* ===== Big heads: the pixel-art cast, stadiums and scoreboards shared by Noggin League and the four Head sports =====
   HK.face(spec, mood) draws one 60x64 pixel caricature, looking right, onto a small canvas scaled up without smoothing.
   A face is plain data (see FACES at the bottom): skin, head shape, hair, brows, eyes, nose, mouth, beard and extras.
   Moods: n (neutral), e (effort), h (happy), s (sad); for somebody talking, a (mouth open), o (small round mouth) and b (a blink). Every name is a spoof and every face is drawn from scratch here. */
(function(){
const PW=60,PH=64,SC=5;
const hex=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]},rgb=c=>'rgb('+c.map(v=>Math.max(0,Math.min(255,Math.round(v)))).join(',')+')';
const mul=(h,k)=>rgb(hex(h).map(v=>k<=1?v*k:v+(255-v)*(k-1))),mixc=(a,b,t)=>rgb(hex(a).map((v,i)=>v+(hex(b)[i]-v)*t));
/* skin: light, base, shade, deep, line */
const SKIN=[['#ffe9cf','#f8d3ae','#e9ae80','#c9835a','#8a4a2e'],['#ffdcb2','#f2bd8c','#dc9660','#b46f41','#74401f'],['#f3c795','#dfa468','#c17f46','#97592c','#5d3315'],
  ['#d8a06a','#bf8049','#9c6032','#754420','#432410'],['#b57a4b','#965d33','#764422','#552e14','#2e1709'],['#8e5b38','#704224','#532e17','#3b1f0e','#1e0f06'],['#6c4329','#53311c','#3c2212','#29160a','#130a04']];
const cat=(P,n)=>{const o=[],m=P.length;for(let i=0;i<m;i++){const a=P[(i-1+m)%m],b=P[i],c=P[(i+1)%m],d=P[(i+2)%m];for(let k=0;k<n;k++){const t=k/n,u=t*t,v=u*t;o.push([.5*(2*b[0]+(c[0]-a[0])*t+(2*a[0]-5*b[0]+4*c[0]-d[0])*u+(3*b[0]-a[0]-3*c[0]+d[0])*v),.5*(2*b[1]+(c[1]-a[1])*t+(2*a[1]-5*b[1]+4*c[1]-d[1])*u+(3*b[1]-a[1]-3*c[1]+d[1])*v)])}}return o};
const inside=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if(P[i][1]>y!==P[j][1]>y&&x<(P[j][0]-P[i][0])*(y-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c};
const noise=(x,y)=>{const s=Math.sin(x*12.9898+y*78.233)*43758.5453;return s-Math.floor(s)};
/* the drawing grid has room round the 60x64 head for buns, quiffs and outlines */
const OX=8,OY=9,GW=PW+OX*2,GH=PH+OY+5;
function Px(){const A=new Array(GW*GH).fill(null),T=new Uint8Array(GW*GH);   // T: 0 nothing, 1 skin, 2 hair, 3 other
  const ok=(x,y)=>x>=-OX&&y>=-OY&&x<GW-OX&&y<GH-OY,ix=(x,y)=>(y+OY)*GW+x+OX;
  const o={A,T,tg:(x,y)=>ok(x,y)?T[ix(x,y)]:0,
    dot(x,y,c,t){x=Math.round(x);y=Math.round(y);if(!ok(x,y))return;A[ix(x,y)]=c;if(t!=null)T[ix(x,y)]=t},
    get:(x,y)=>ok(x,y)?A[ix(x,y)]:null,
    on(x,y,c){if(o.tg(Math.round(x),Math.round(y))===1)o.dot(x,y,c)},
    /* fill a mask test with a colour or fn(x,y); only: paint just over this kind of pixel */
    area(f,c,t,only){for(let y=-OY;y<GH-OY;y++)for(let x=-OX;x<GW-OX;x++){if(only!=null&&T[ix(x,y)]!==only)continue;if(f(x+.5,y+.5)){const v=typeof c==='function'?c(x,y):c;if(v)o.dot(x,y,v,t)}}},
    blob(P,c,t,only){const Q=cat(P,6);o.area((x,y)=>inside(Q,x,y),c,t,only)},
    poly(P,c,t,only){o.area((x,y)=>inside(P,x,y),c,t,only)},
    line(x0,y0,x1,y1,c,on){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++){const x=Math.round(x0+(x1-x0)*i/n),y=Math.round(y0+(y1-y0)*i/n);if(!on||o.tg(x,y)===1)o.dot(x,y,c)}},
    path(P,c,on){for(let i=1;i<P.length;i++)o.line(...P[i-1],...P[i],c,on)}};return o}
/* the skull: w and h stretch it, jaw squares it off, chin drops it */
const skull=f=>{const w=24*(f.w||1),h=(f.h||1),j=f.jaw||0,cx=29,t=33-28*h,ch=f.chin||0;return cat([[cx,t],[cx+w*.72,t+6],[cx+w*.98,t+17],[cx+w,33],[cx+w*(.9+.07*j),45],[cx+w*(.6+.16*j),54.5+ch],[cx+w*.18,58+ch],[cx-w*(.42+.08*j),55.5+ch*.6],[cx-w*(.86+.03*j),46.5],[cx-w,33],[cx-w*.98,t+17],[cx-w*.72,t+6]],8)};
/* hair on the skull: everything outside the face line. L: hairline from the front of the brow back to the sideburn */
function cap(p,f,K,L,o={}){const g=o.grow??1.5,cx=29,cy=30,face=[[70,L[0][1]],...L,[L[L.length-1][0],70],[70,70]],nape=o.nape??39;const big=K.map(q=>{const dx=q[0]-cx,dy=q[1]-cy,l=Math.hypot(dx,dy)||1,up=Math.max(0,-dy/l);return[q[0]+dx/l*(g+(o.top||0)*up),q[1]+dy/l*(g+(o.top||0)*up)]});
  p.area((x,y)=>inside(big,x,y)&&!inside(face,x,y)&&y<nape-(x>16?(x-16)*.6:0),o.col||hairCol(f),2)}
const hairCol=(f,s)=>{const c=f.hc||'#2a1c12',d=mul(c,.76),l=mul(c,1.1),m=c,k=s||f.tex||1;return(x,y)=>{const n=k===2?noise(x,y>>1):noise(Math.floor(x+y*.5),Math.floor(y/5));return x<13?(n>.6?m:d):n>.84?l:n<.22?d:m}};
const buzzCol=f=>{const s=SKIN[f.sk],c=f.hc||'#2a1c12';return(x,y)=>mixc(x<15?s[3]:s[2],c,x<14?.62:noise(x,y)>.5?.5:.42)};
const HAIR={
  none(){},
  bald(p,f,K){p.area((x,y)=>((x-37)/6)**2+((y-10.5)/2.2)**2<1,mul(SKIN[f.sk][0],1.22),null,1);p.area((x,y)=>((x-44)/2)**2+((y-12)/1.3)**2<1,mul(SKIN[f.sk][0],1.22),null,1)},
  buzz(p,f,K){cap(p,f,K,[[52,19],[47,14],[39,12],[30,13],[24,17],[21,24],[17,26],[15,33]],{grow:.3,nape:43,col:buzzCol(f)})},
  receding(p,f,K){cap(p,f,K,[[50,10],[40,7.5],[31,9],[24,14],[20,21],[17,25],[14,33]],{grow:.3,nape:43,col:buzzCol(f)})},
  crown(p,f,K){cap(p,f,K,[[48,0],[24,4],[17,14],[15,22],[13,30],[12,35]],{grow:.8,nape:46})},
  short(p,f,K){cap(p,f,K,[[54,20],[48,15],[43,16.5],[37,13],[31,15.5],[25,16],[21,23],[17,25],[15.5,33]],{grow:1.6,top:1.5,nape:44})},
  crop(p,f,K){cap(p,f,K,[[55,20],[50,18],[46,19.5],[42,17.5],[38,19.5],[33,18],[28,20],[23,19],[20,25],[16.5,27],[15,35]],{grow:1.6,top:1.5,nape:45})},
  fringe(p,f,K){cap(p,f,K,[[56,24],[52,24],[48,21],[43,24.5],[38,21],[32,25],[27,22],[22,27],[18,28],[15,38]],{grow:2.4,top:1.5,nape:47})},
  quiff(p,f,K){cap(p,f,K,[[53,17],[45,13],[36,13],[27,15],[22,23],[18,25],[16,32]],{grow:.7,nape:43,col:buzzCol(f)});p.blob([[17,13],[24,4],[35,-1],[47,0],[54,6],[53,14],[46,15],[36,13],[25,16]],hairCol(f),2)},
  swept(p,f,K){cap(p,f,K,[[52,14],[44,12],[36,11],[28,13],[22,20],[18,24],[15,33]],{grow:1.4,top:1,nape:45});p.blob([[14,14],[22,4],[36,0],[50,5],[53,14],[45,11],[34,9],[22,16]],hairCol(f),2);const l=mul(f.hc,1.35);p.path([[24,8],[34,4],[46,7]],l);p.path([[20,14],[30,8],[42,9]],mul(f.hc,.6))},
  parting(p,f,K){cap(p,f,K,[[54,21],[49,17],[42,13],[36,9],[31,13],[26,17],[21,24],[17,26],[15.5,35]],{grow:2,top:1.5,nape:45});p.path([[36,8],[33,4],[31,2]],mul(f.hc,.5))},
  moon(p,f,K){cap(p,f,K,[[52,19],[47,14],[39,12],[30,13],[24,17],[21,24],[17,26],[15,33]],{grow:.2,nape:42,col:(x,y)=>mixc(SKIN[f.sk][2],f.hc,.22)});p.blob([[31,9],[38,6],[47,9],[51,17],[47,21],[40,21.5],[33,18]],(x,y)=>noise(x,y)>.75?mul(f.hc,1.15):f.hc,2)},
  mohawk(p,f,K){cap(p,f,K,[[52,18],[47,14],[39,13],[30,14],[24,18],[21,24],[17,26],[15,33]],{grow:.2,nape:42,col:buzzCol(f)});p.blob([[14,17],[18,6],[29,-1],[42,-1],[51,6],[52,14],[45,13],[35,9],[25,11],[18,19]],hairCol(Object.assign({},f,{hc:f.hc2||f.hc}),2),2)},
  curls(p,f,K){cap(p,f,K,[[54,19],[47,17],[38,15],[29,17],[23,23],[18,26],[14,38]],{grow:3,top:2,nape:48,col:curl(f)});for(let i=0;i<13;i++){const a=Math.PI*(.88+i*.092);bump(p,29+27*Math.cos(a),29+27*Math.sin(a),4.2,f)}},
  afro(p,f,K){for(let i=0;i<22;i++){const a=Math.PI*(.8+i*.066);bump(p,29+26.5*Math.cos(a),27+25*Math.sin(a),4.6,f)}cap(p,f,K,[[54,18],[47,14.5],[38,12.5],[29,14.5],[23,22],[18,26],[14,36]],{grow:2.6,top:2,nape:46,col:curl(f)})},
  mop(p,f,K){cap(p,f,K,[[55,22],[49,19],[41,20],[33,18],[26,21],[21,26],[17,29],[14,40]],{grow:3,top:3,nape:50,col:curl(f)});for(let i=0;i<9;i++)bump(p,22+i*4,17+(i%2)*3,3.4,f);for(let i=0;i<14;i++){const a=Math.PI*(.84+i*.09);bump(p,29+25.5*Math.cos(a),28+25.5*Math.sin(a),4.2,f)}},
  long(p,f,K){p.blob([[4,20],[12,5],[29,1],[46,6],[52,14],[44,12],[30,12],[22,20],[19,36],[19,52],[13,61],[3,59],[1,44]],hairCol(f),2);cap(p,f,K,[[53,17],[45,13],[36,12],[28,14],[22,21],[19,28],[17.5,46]],{grow:2,top:1,nape:64})},
  curtains(p,f,K){p.blob([[4,20],[12,5],[29,1],[46,5],[53,14],[55,27],[53,32],[50,23],[42,13],[37,9],[30,14],[22,22],[19,38],[17,50],[10,53],[2,46]],hairCol(f),2);p.path([[37,9],[34,5],[31,2]],mul(f.hc,.5))},
  tied(p,f,K){cap(p,f,K,[[52,16],[45,12],[36,11],[28,13],[22,20],[18,25],[15.5,33]],{grow:1,nape:44});p.blob([[2,15],[-1,9],[3,4],[9,6],[10,12],[7,16]],hairCol(f),2);p.path([[15,20],[26,12],[40,9]],mul(f.hc,1.35));p.path([[13,26],[22,17]],mul(f.hc,.55))},
  topknot(p,f,K){cap(p,f,K,[[52,16],[45,12],[36,11],[28,13],[22,20],[18,25],[15.5,33]],{grow:.6,nape:43,col:f.fade?buzzCol(f):null});p.blob([[16,17],[22,5],[34,1],[47,5],[51,13],[41,11],[28,13]],hairCol(f),2);p.blob([[14,6],[15,-1],[21,-3],[26,1],[24,7],[18,9]],hairCol(f),2);p.path([[17,8],[23,7]],mul(f.hc,.4))},
  tail(p,f,K){cap(p,f,K,[[53,17],[45,13],[36,12],[28,14],[22,21],[18,25],[15.5,33]],{grow:1.4,nape:44});p.blob([[8,12],[2,10],[-2,18],[-1,34],[3,46],[7,44],[6,30],[9,20]],hairCol(f),2);p.path([[14,22],[24,12],[38,8]],mul(f.hc,1.3))},
  dreads(p,f,K){cap(p,f,K,[[53,18],[46,14],[37,13],[28,15],[22,22],[18,27],[17,40]],{grow:2,top:2,nape:52});for(let i=0;i<8;i++){const x=1+i*2.6,b=61-i*2.2+(i%2)*3;for(let y=16+i;y<b;y++){p.dot(x,y,(y+i)%4<1?mul(f.hc,.5):f.hc,2);p.dot(x+1,y,(y+i)%4<1?mul(f.hc,.6):mul(f.hc,1.25),2)}}},
  braids(p,f,K){cap(p,f,K,[[52,17],[46,13],[37,12],[28,14],[22,21],[18,25],[16,33]],{grow:.6,nape:45,col:(x,y)=>(Math.floor(y*.9-Math.sqrt(Math.max(0,x))*2.4)%4+4)%4<1?SKIN[f.sk][2]:noise(x>>1,y)>.7?mul(f.hc,1.5):f.hc});for(let i=0;i<4;i++)for(let y=38;y<52-i*2;y++)p.dot(4+i*3+(y>>1)%2,y,y%3?f.hc:mul(f.hc,1.6),2)},
  /* tousled on top with loose strands over the forehead, faded short at the sides */
  messy(p,f,K){cap(p,f,K,[[54,19],[46,17],[38,17],[30,18],[24,20],[20,25],[18,33]],{grow:.5,top:.5,nape:40,col:buzzCol(f)});const c=hairCol(f),l=mul(f.hc,1.3),d=mul(f.hc,.66);
    p.blob([[6,24],[3,16],[7,8],[13,3],[20,0],[27,-3],[34,-2],[41,-2],[48,3],[53,9],[56,15],[51,17],[44,15],[36,16],[29,17],[22,19],[16,22],[11,25]],c,2);
    for(const[P,k]of[[[[27,12],[33,15],[34,21],[30,17]],c],[[[34,12],[41,14],[44,21],[38,17]],c],[[[45,10],[52,13],[56,21],[49,17]],c],[[[18,14],[25,16],[23,23],[19,20]],c],[[[4,14],[0,9],[7,8]],c],[[[14,5],[13,-3],[21,1]],c],[[[29,1],[32,-6],[38,0]],c],[[[43,2],[50,-3],[51,5]],c],[[[51,9],[60,9],[55,15]],c]])p.poly(P,k,2);
    for(const[a,b,x,y,k]of[[9,18,18,6,d],[13,20,25,5,l],[20,17,32,3,d],[25,16,37,3,l],[32,14,42,4,d],[38,14,46,6,l],[45,14,50,9,d],[17,7,26,1,l],[31,1,40,1,l],[31,15,33,20,d],[40,15,43,20,d],[51,14,54,19,d]])p.line(a,b,x,y,k)},
  mullet(p,f,K){p.blob([[4,22],[11,6],[29,1],[45,6],[52,14],[45,13],[36,12],[27,15],[21,24],[18,28],[17,46],[15,60],[4,62],[-1,50]],hairCol(f),2);cap(p,f,K,[[54,19],[48,17],[40,18],[32,16],[25,18],[21,25],[18,28]],{grow:2,top:2.5,nape:62})}
};
const curl=f=>(x,y)=>{const a=(x+(y>>2)*2)%4,b=y%4;return a===1&&b===1?mul(f.hc,1.13):a===3||b===3?mul(f.hc,.72):f.hc};
function bump(p,x,y,r,f){p.area((a,b)=>Math.hypot(a-x,b-y)<r,(a,b)=>{const d=Math.hypot(a-x+r*.35,b-y+r*.35);return d<r*.36?mul(f.hc,1.14):d>r?mul(f.hc,.7):f.hc},2)}
const BEARD={
  stubble(p,f,K,s){p.area((x,y)=>y>43.5+Math.abs(x-38)*.05-Math.max(0,26-x)*.75&&x>14&&!(x>33&&x<44&&y>49&&y<51),(x,y)=>{const c=p.get(x,y);return c&&c[0]==='#'?mixc(c,f.bc||f.hc,noise(x,y)>.5?.26:.17):null},null,1)},
  full(p,f,K,s){const h0=hairCol(Object.assign({},f,{hc:f.bc||f.hc}),2),g0=f.bg&&hairCol(Object.assign({},f,{hc:f.bg}),2),/* bg: going grey, most of all at the sides */h=g0?(x,y)=>noise(x>>1,y)<(x<27?.86:y>53?.5:.16)?g0(x,y):h0(x,y):h0;p.area((x,y)=>y>42-(x<21?(21-x)*2.4:0)-(x>47?(x-47)*1.6:0)&&x>14&&!(y<44.5&&x>28),h,null,1);p.area((x,y)=>y>=42&&y<46&&x>30&&x<46,h,null,1)},
  big(p,f,K,s){const h=hairCol(Object.assign({},f,{hc:f.bc||f.hc}),2);p.blob([[16,34],[20,42],[30,43],[46,42],[53,34],[55,48],[49,60],[38,66],[24,64],[15,54]],h,3);p.area((x,y)=>y>=41&&y<46&&x>29&&x<47,h,null,1)},
  goatee(p,f,K,s){const c=f.bc||f.hc;p.area((x,y)=>Math.abs(x-38)<5.5&&y>51&&y<58,hairCol(Object.assign({},f,{hc:c}),2),null,1);p.area((x,y)=>((x>30&&x<33)||(x>43&&x<46))&&y>44&&y<54,c,null,1);p.area((x,y)=>x>31&&x<45&&y>42.5&&y<45,c,null,1)},
  mous(p,f){const c=f.bc||f.hc;p.area((x,y)=>x>30&&x<46&&y>42&&y<45.5+Math.abs(x-38)*.16,hairCol(Object.assign({},f,{hc:c}),2),null,1)},
  /* the little patch under the lip */
  soul(p,f){p.area((x,y)=>Math.abs(x-38)<2.6&&y>51.4&&y<53.6,f.bc||f.hc,null,1)},
  chin(p,f){p.area((x,y)=>Math.abs(x-38)<3.4&&y>51&&y<56,f.bc||f.hc,null,1)}
};
function mouth(p,f,m,s){const x=38,y=48,L=mixc(s[4],'#2a0808',.35),W='#fff8ee',lip=f.lip||mixc(s[2],'#c0504a',.35),T=m==='e'?'grit':m==='h'?'grin':m==='s'?'sad':m==='a'||m==='o'?m:f.mouth||'grim';
  const w=f.mw||6;
  if(T==='a'){p.area((a,b)=>((a-x)/(w-.4))**2+((b-y-1.4)/4.3)**2<1,'#5a1418',null,1);for(let i=0;i<40;i++){const q=i/40*Math.PI*2;p.dot(x-.5+Math.cos(q)*(w-.4),y+1+Math.sin(q)*4.3,L)}p.line(x-w+3,y-2,x+w-4,y-2,W);p.line(x-w+3,y-1,x+w-4,y-1,W);p.area((a,b)=>((a-x)/3.4)**2+((b-y-4)/1.7)**2<1,'#d0606a')}
  else if(T==='o'){p.area((a,b)=>((a-x)/3.6)**2+((b-y-1)/3)**2<1,'#5a1418');for(let i=0;i<30;i++){const q=i/30*Math.PI*2;p.dot(x-.5+Math.cos(q)*3.7,y+.6+Math.sin(q)*3.1,L)}p.line(x-2,y-1,x+1,y-1,W)}
  else if(T==='grim'){p.line(x-w+2,y,x+w-3,y,L);p.dot(x-w+1,y+1,L);p.dot(x+w-2,y+1,L);p.line(x-w+3,y+2,x+w-4,y+2,lip)}
  else if(T==='flat'){p.line(x-w+1,y,x+w-2,y,L);p.line(x-w+3,y+2,x+w-4,y+2,lip)}
  else if(T==='smirk'){p.line(x-w+1,y+1,x+w-4,y+1,L);p.dot(x+w-3,y,L);p.dot(x+w-2,y-1,L);p.line(x-w+4,y+3,x+w-4,y+3,lip)}
  else if(T==='smile'){p.line(x-w+2,y+1,x+w-3,y+1,L);p.dot(x-w+1,y,L);p.dot(x-w,y-1,L);p.dot(x+w-2,y,L);p.dot(x+w-1,y-1,L);p.line(x-w+4,y+3,x+w-5,y+3,lip)}
  else if(T==='pout'){p.line(x-w+2,y-1,x+w-3,y-1,lip);p.line(x-w+1,y,x+w-2,y,L);p.line(x-w+2,y+1,x+w-3,y+1,lip);p.line(x-w+3,y+2,x+w-4,y+2,mixc(s[1],'#c0504a',.3))}
  else if(T==='grin'){const a=w+(m==='h'?1:0);p.line(x-a,y-1,x+a-1,y-1,L);p.line(x-a+1,y,x+a-2,y,W);p.line(x-a+1,y+1,x+a-2,y+1,W);p.line(x-a+2,y+2,x+a-3,y+2,m==='h'?'#7a1f22':W);p.line(x-a+3,y+3,x+a-4,y+3,L);if(m==='h'){p.line(x-a+3,y+3,x+a-4,y+3,'#c24a50');p.line(x-a+4,y+4,x+a-5,y+4,L)}p.dot(x-a,y,L);p.dot(x+a-1,y,L);p.dot(x-a+1,y+2,L);p.dot(x+a-2,y+2,L);if(f.gap){p.dot(x,y,'#7a4038');p.dot(x,y+1,'#7a4038')}if(f.buck){p.dot(x-1,y+2,W);p.dot(x+1,y+2,W)}}
  else if(T==='grit'){for(let i=-w+1;i<w-1;i++){p.dot(x+i,y-2,L);p.dot(x+i,y-1,(i+20)%3===0?'#c9bfb0':W);p.dot(x+i,y,L);p.dot(x+i,y+1,(i+20)%3===0?'#c9bfb0':W);p.dot(x+i,y+2,L)}p.line(x-w,y-1,x-w,y+1,L);p.line(x+w-1,y-1,x+w-1,y+1,L)}
  else if(T==='sad'){p.line(x-w+3,y,x+w-4,y,L);p.dot(x-w+2,y+1,L);p.dot(x-w+1,y+2,L);p.dot(x+w-3,y+1,L);p.dot(x+w-2,y+2,L);p.line(x-w+4,y+3,x+w-5,y+3,lip)}}
const memo={};
function pixels(f,m){const p=Px(),s=SKIN[f.sk],K=skull(f),ey=f.ey||29,X=38;
  const er=f.ear||1,EAR=[[10,25],[5-er*1.3,24],[2.4-er*1.3,29],[4-er*.7,35],[8,38.5],[11,35]];p.blob(EAR,s[1],1);
  p.area((x,y)=>inside(K,x,y),s[1],1);
  /* broad bands of shade: the back and underside of the head, a lit forehead and cheek */
  p.area((x,y)=>x<22-Math.sin((y-6)/50*Math.PI)*4+Math.max(0,y-42)*.55,s[2],null,1);p.area((x,y)=>x<13-Math.sin((y-6)/50*Math.PI)*3+Math.max(0,y-44)*.8,s[3],null,1);
  p.area((x,y)=>y>56+(f.chin||0)-Math.abs(x-36)*.12&&x>24,s[2],null,1);
  p.blob([[30,15],[40,12],[49,17],[50,23],[42,22],[32,23]],s[0],null,1);p.blob([[24,36],[31,37],[33,42],[28,46],[24,42]],s[0],null,1);p.blob([[36,52],[42,52],[42,56],[36,56]],s[0],null,1);
  p.blob(EAR,s[1],1);p.path([[9,26],[5.4-er,25],[3.6-er*1.1,29],[4.6-er*.7,34],[8,37]],s[2]);p.blob([[8.6,28.5],[5.8-er*.7,28],[6-er*.5,33],[8.8,34]],s[3],1);
  if(f.beard)for(const b of f.beard.split('+'))BEARD[b](p,f,K,s);
  /* nose: lit bridge, shadow down the near side, a bulb and nostrils */
  {const n=f.nose||{},w=n.w??1,l=n.l??1,ny=ey+Math.round(11*l);p.poly([[X+.5,ey-2],[X+3,ey-2],[X+4+w,ny],[X-1,ny]],s[0],null,1);p.path([[X-1,ey+1],[X-1,ny-4],[X-2-w,ny-2],[X-2-w,ny]],s[3]);if(n.hook)p.path([[X+4,ey+3],[X+5+w,ey+6]],s[3]);
    p.line(X-1-w,ny+1,X+3+w,ny+1,s[3]);p.dot(X-1-w,ny,s[4]);p.dot(X+2+w,ny,s[4]);p.dot(X+3+w,ny-1,s[2]);p.dot(X+3+w,ny,s[2]);if(w>1){p.line(X,ny-1,X+2,ny-1,s[0]);p.dot(X-3-w,ny-1,s[2])}if(n.red)p.area((x,y)=>Math.hypot(x-X-1,y-ny+1)<3,mixc(s[1],'#e0605a',.28),null,1)}
  /* eyes */
  const e=f.eye||{},hgt=m==='e'?1:m==='h'?(e.h||2)-0:e.h||2,ic=e.c||'#2b1a10',W='#fffdf6',L=s[4];
  for(const[cx,wd,far]of[[X-7,6,0],[X+7,5,1]]){const x0=cx-Math.floor(wd/2)-(far?0:1),x1=x0+wd-1;
    if((m==='h'||m==='b')&&!e.wide){p.path([[x0,ey+1],[x0+1,ey],[x1-1,ey],[x1,ey+1]],L);p.line(x0+1,ey+2,x1-1,ey+2,s[2])}
    else{for(let k=0;k<hgt;k++)p.line(x0+(k&&hgt>2&&k===hgt-1?1:0),ey+k,x1,ey+k,W);const px=x1-2+(far?0:0);for(let k=0;k<hgt;k++){p.dot(px,ey+k,ic);p.dot(px+1,ey+k,k?ic:'#0d0805')}
      p.line(x0-(far?0:1),ey-1,x1+(far?1:0),ey-1,e.lash?'#120a06':L);if(e.lash){p.dot(x0-1,ey-2,'#120a06');if(!far)p.dot(x0-2,ey-2,'#120a06')}p.line(x0+1,ey+hgt,x1-1,ey+hgt,s[3]);if(e.bag)p.line(x0,ey+hgt+2,x1-1,ey+hgt+2,s[2]);if(e.hood)p.line(x0-1,ey-2,x1,ey-2,s[2])}
    /* brows: a is the slant (positive scowls), t the thickness */
    const b=f.brow||{},a=(b.a??1)+(m==='e'?1.2:m==='s'?-2.6:m==='h'?-1:0),t=b.t??2,bc=b.c||mul(f.hc||'#2a1c12',.8),by=ey-4-(b.up||0)-(m==='h'?1:0);for(let i=-1;i<=wd;i++){const u=(far?1-(i+1)/(wd+1):(i+1)/(wd+1)),y=by+Math.round(a*(u-.4)*1.6);for(let k=0;k<t;k++)p.on(x0+i,y+k,bc)}}
  if((f.brow||{}).mono)p.line(X-2,ey-4,X+2,ey-4,(f.brow.c||mul(f.hc,.8)));
  if((f.brow?.a??1)>0||m==='e'){p.line(X-1,ey-5,X-1,ey-3,s[2]);p.line(X+3,ey-5,X+3,ey-4,s[2])}
  if(f.lines){p.path([[X-6,ey-9],[X-3,ey-10],[X+6,ey-10],[X+8,ey-9]],s[2],1);p.path([[X-4,ey-12],[X+5,ey-12]],s[2],1)}
  p.path([[X-10,ey+12],[X-9,ey+15],[X-9,ey+18]],s[2],1);if(m==='h'||m==='e')p.path([[X+10,ey+13],[X+9,ey+17]],s[2],1);
  mouth(p,f,m,s);
  if(f.freck)for(const[a,b]of[[25,37],[28,39],[27,35],[31,38],[45,37],[48,38],[47,35]])p.on(a,b,mixc(s[2],'#b5623a',.4));
  if(f.blush)p.area((x,y)=>Math.hypot(x-27,y-39)<3.6,mixc(s[1],'#ee7a70',.2),null,1);
  (HAIR[f.hair]||HAIR.none)(p,f,K);
  for(const x of f.extra||[]){const[k,c,c2]=x.split(':');
    if(k==='band'){p.area((x,y)=>{const u=(x-29)/26,m0=15+7*(1-u*.35)*Math.max(0,1-u*u)*.0+(x<20?(20-x)*.35:0);return y>m0&&y<m0+5&&(p.tg(x|0,y|0)>0)},(x,y)=>y>(15+(x<20?(20-x)*.35:0))+3.2?mul(c,.75):c,3);if(c2)p.area((x,y)=>Math.abs(y-17.6-(x<20?(20-x)*.35:0))<.8&&x>38&&x<45&&p.tg(x|0,y|0)>0,c2,3)}
    /* sides: thin, close-cropped hair left round the side and back of a bald head, fading out towards the top */
    if(k==='sides'){const E=cat(EAR,6),edge=y=>y<9?10+(y-5)*1.1:y<24?14.4+(y-9)*.45:y<31?21.2:21.2-(y-31)*.9;p.area((x,y)=>{const d=edge(y)-x;return y>5&&y<49&&d>0&&!inside(E,x,y)&&(d>3||noise(x|0,y|0)<.3+d*.22)},(x,y)=>{const n=noise(x,y>>1),d=edge(y)-x;return mixc(x<13?s[3]:s[2],n<.3?c2||c:c,Math.min(.8,.36+d*.06))},null,1)}
    if(k==='thin'){p.path([[52,16],[44,12],[34,11],[24,14],[15,21],[7,25]],c)}
    if(k==='shades'){p.area((x,y)=>y>ey-3&&y<ey+5&&((x>X-13&&x<X-2)||(x>X+2&&x<X+13)),(x,y)=>y<ey?mul(c,1.5):c,3);p.line(X-2,ey-2,X+2,ey-2,'#111');p.line(9,ey-1,X-13,ey-2,'#111');p.line(X-10,ey-1,X-7,ey-1,'#fff');p.line(X+5,ey-1,X+7,ey-1,'#fff')}
    if(k==='stud'){p.dot(2,38,c);p.dot(3,38,'#fff');p.dot(2,39,c)}
    if(k==='cap'){p.blob([[4,22],[9,7],[28,0],[46,5],[54,17],[40,18],[22,20]],(x,y)=>x<16?mul(c,.7):noise(x>>1,y>>2)>.85?mul(c,1.15):c,3);p.poly([[40,15],[54,14],[62,19],[60,22],[42,20]],mul(c,.75),3);if(c2)p.area((x,y)=>Math.hypot(x-38,y-9)<3,c2,3)}
    if(k==='visor'){p.poly([[8,20],[52,12],[54,17],[8,25]],c,3);p.poly([[40,14],[54,13],[62,18],[60,21],[42,19]],mul(c,.75),3)}
    if(k==='helmet'){p.blob([[5,29],[4,16],[14,3],[30,-2],[46,3],[54,14],[54,21],[44,17],[30,18],[21,22],[18,30],[16,40],[8,40]],(x,y)=>x<15?mul(c,.68):x>32&&x<42&&y>4&&y<8?mul(c,1.6):c,3);p.path([[20,21],[30,17],[44,16],[54,20]],c2||'#fff');p.path([[14,40],[20,52],[32,60]],'#16181d');for(const[a,b]of[[24,8],[30,6],[36,10]])p.dot(a,b,mul(c,.4))}
    if(k==='paint'){p.line(X-12,ey+5,X-5,ey+6,c);p.line(X+5,ey+6,X+11,ey+5,c)}
    if(k==='scar')p.path([[24,34],[27,40],[26,44]],s[3],1);
    if(k==='grey')p.area((x,y)=>x<18&&noise(x,y)>.45,'#a9a9a9',2,2);
    if(k==='wrist')0}
  /* the thick outline */
  const out=[];for(let y=-OY;y<GH-OY;y++)for(let x=-OX;x<GW-OX;x++)if(!p.tg(x,y)){for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1],[2,0],[-2,0],[0,2],[0,-2]])if(p.tg(x+a,y+b)){out.push([x,y]);break}}
  for(const[x,y]of out)p.dot(x,y,'#120c0c');return p.A}
function face(f,m='n'){const key=(f.key||f.name)+m;if(memo[key])return memo[key];
  const c=document.createElement('canvas');c.width=GW*SC;c.height=GH*SC;const g=c.getContext('2d'),A=pixels(f,m);for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){const v=A[y*GW+x];if(v){g.fillStyle=v;g.fillRect(x*SC,y*SC,SC,SC)}}
  return memo[key]=c}
/* the same head from behind, for games seen from above and behind the players */
const LONG={long:62,curtains:54,mullet:62,dreads:62,tail:46,braids:50,tied:46,topknot:44};
function backPix(f){const p=Px(),s=SKIN[f.sk],K=skull(f).map(q=>[29+(q[0]-29)*.98,q[1]]),h=f.hair,hc=hairCol(f);
  for(const x of[4.5,53.5])p.area((a,b)=>((a-x)/3.4)**2+((b-31)/6)**2<1,s[2],1);p.area((x,y)=>inside(K,x,y),s[1],1);p.area((x,y)=>x<14||x>46,s[2],null,1);p.area((x,y)=>y>50,s[2],null,1);
  if(h!=='bald'&&h!=='none'){const thin=h==='buzz'||h==='receding'||h==='moon',nape=LONG[h]||(thin?43:46),g=thin?.3:h==='afro'?3.4:h==='curls'||h==='mop'?2.6:1.4,big=K.map(q=>{const dx=q[0]-29,dy=q[1]-30,l=Math.hypot(dx,dy)||1;return[q[0]+dx/l*g,q[1]+dy/l*g]}),top=h==='crown'?17:-20;
    if(h==='mohawk'){p.area((x,y)=>inside(big,x,y)&&y<43,buzzCol(f),2);const m=hairCol(Object.assign({},f,{hc:f.hc2||f.hc}));p.area((x,y)=>Math.abs(x-29)<8+Math.max(0,12-y)*.5&&y<38&&y>-1,m,2)}
    else p.area((x,y)=>inside(big,x,y)&&y>top&&y<nape-Math.abs(x-29)*.12,thin?buzzCol(f):h==='afro'||h==='curls'||h==='mop'?curl(f):hc,2);
    if(h==='afro'||h==='curls'||h==='mop')for(let i=0;i<15;i++){const a=Math.PI*(.95+i*.079);bump(p,29+(25+g)*Math.cos(a),29+(25+g)*Math.sin(a),4,f)}
    if(nape>52)p.blob([[6,30],[52,30],[50,52],[40,62],[18,62],[8,52]],hc,2);if(h==='dreads')for(let i=0;i<11;i++)for(let y=26;y<63-(i%3)*2;y++)p.dot(8+i*4,y,y%4<1?mul(f.hc,.5):mul(f.hc,1.2),2);
    if(h==='tied'||h==='topknot')p.blob([[23,14],[22,5],[29,1],[36,5],[35,14],[29,17]],hc,2);if(h==='tail')p.blob([[25,16],[33,16],[36,34],[32,52],[27,52],[23,34]],hc,2);if(h==='braids')p.area((x,y)=>(x+60)%6<1&&y<nape-2,s[2],null,2)}
  for(const x of f.extra||[]){const[k,c]=x.split(':');if(k==='band')p.area((x,y)=>y>17&&y<23,c,3,2),p.area((x,y)=>y>17&&y<23,c,3,1);if(k==='cap'||k==='helmet')p.area((x,y)=>inside(K,x,y)&&y<26,c,3)}
  const out=[];for(let y=-OY;y<GH-OY;y++)for(let x=-OX;x<GW-OX;x++)if(!p.tg(x,y))for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1],[2,0],[-2,0],[0,2],[0,-2]])if(p.tg(x+a,y+b)){out.push([x,y]);break}for(const[x,y]of out)p.dot(x,y,'#120c0c');return p.A}
function paintGrid(A){const c=document.createElement('canvas');c.width=GW*SC;c.height=GH*SC;const g=c.getContext('2d');for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){const v=A[y*GW+x];if(v){g.fillStyle=v;g.fillRect(x*SC,y*SC,SC,SC)}}return c}
const back=f=>{const k=(f.key||f.name)+'^';return memo[k]||(memo[k]=paintGrid(backPix(f)))};
/* a made-up face that is always the same for the same seed */
function random(seed,o){let q=(seed*2654435761>>>0)||1;const r=()=>{q^=q<<13;q>>>=0;q^=q>>17;q^=q<<5;q>>>=0;return q/4294967296},pk=a=>a[Math.floor(r()*a.length)];const sk=o&&o.sk!=null?o.sk:pk([0,0,1,1,1,2,2,3,4,4,5,6]),lt=sk<2,fair=lt&&r()<.35;
  const hc=fair?pk(['#d8b866','#c98a3a','#b5622a','#e0c884']):pk(lt?['#3a281c','#5a3f28','#2a1c12','#6a4a30']:['#1a120d','#17110d','#2a1c14']),hair=pk(sk<3?['short','crop','fringe','swept','parting','quiff','buzz','receding','curls','mop','curtains','tied','mullet','bald']:['buzz','buzz','short','curls','afro','mohawk','braids','dreads','bald','crop','topknot']);
  return{key:'r'+seed+'.'+sk,sk,w:.9+r()*.14,h:.97+r()*.09,jaw:r(),chin:r()<.3?1:0,hair,hc,hc2:r()<.3?'#e0c050':hc,ear:.8+r()*1.1,brow:{a:-.6+r()*2.2,t:r()<.6?2:r()<.5?1:3},eye:{h:r()<.8?2:3,c:fair?pk(['#4a86b0','#5a7a5a']):'#2b1a10',bag:r()<.2,hood:r()<.2},nose:{w:sk>2?pk([1,2,2]):pk([0,1,1,2]),l:.92+r()*.22},mouth:pk(['grim','flat','smile','smirk','grin','flat']),beard:r()<.45?pk(['stubble','stubble','goatee','full','chin','mous']):'',freck:fair&&r()<.4}}
window.HK={face,back,random,HAIRS:Object.keys(HAIR),BEARDS:Object.keys(BEARD),pixels,PW,PH,GW,GH,OX,OY,mul,mixc,noise,SKIN,CAST:{}};
/* ---------- the casts ---------- */
const N=(name,nat,nick,speed,jump,power,f)=>Object.assign({name,nat,nick,speed,jump,power,kick:power},{face:Object.assign({name},f)});
HK.CAST.football=[
 N('Wayne Moony','ENG','The Bulldozer',1.02,.96,1.08,{sk:1,w:1.05,h:.97,jaw:.7,hair:'receding',hc:'#8a6a4a',ear:2,brow:{a:2,t:2,c:'#7a5a3a'},eye:{h:2,c:'#5b7a94',bag:1},nose:{w:1,l:.95},mouth:'grim',lines:1,beard:'stubble',blush:1}),
 N('Harry Kone','ENG','Captain Cone',.95,1.02,1.1,{sk:1,w:.95,h:1.03,jaw:.9,chin:2,hair:'swept',hc:'#a5793f',brow:{a:0,t:2},eye:{h:2,c:'#4d6d88',hood:1},nose:{w:1,l:1.1},mouth:'grin',mw:5,beard:'stubble'}),
 N('David Bockham','ENG','Bender',.98,.97,1.12,{sk:2,w:.94,h:1.02,jaw:.8,hair:'mohawk',hc:'#8a6432',hc2:'#e8c665',brow:{a:.4,t:2,c:'#7a5528'},eye:{h:2,c:'#6a6a42'},nose:{w:0,l:1},mouth:'smirk',beard:'stubble',extra:['stud:#cfe8ff']}),
 N('Kylan Embappy','FRA','Turbo Turtle',1.12,1,.98,{sk:4,w:.97,h:1,jaw:.3,hair:'buzz',hc:'#16100c',brow:{a:.3,t:2},eye:{h:3},nose:{w:2,l:.95},mouth:'grin',mw:7,ear:1.5}),
 N('Thierry Onree','FRA','Va Va Zoom',1.08,1.02,1.02,{sk:4,w:.93,h:1.05,jaw:.5,hair:'bald',hc:'#1a120d',brow:{a:.6,t:1},eye:{h:2,hood:1},nose:{w:2,l:1},mouth:'smirk',beard:'goatee'}),
 N('Zinny Zidoon','FRA','Headmaster',.94,1.1,1.06,{sk:2,w:.94,h:1.05,jaw:.8,hair:'crown',hc:'#3a2c20',brow:{a:2,t:2},eye:{h:2,c:'#4a6a4a',bag:1},nose:{w:1,l:1.15},mouth:'grim',beard:'stubble',lines:1,ear:1.8}),
 N('Neymarvel','BRA','Roly Poly',1.08,1,1,{sk:3,w:.94,h:.98,jaw:.2,hair:'mohawk',hc:'#3a2415',hc2:'#e6c04e',brow:{a:.2,t:2,c:'#2a1a10'},eye:{h:2,c:'#4a5a2a'},nose:{w:1,l:.9},mouth:'grin',beard:'chin+stubble',extra:['stud:#ffe45c']}),
 N('Ronaldoh','BRA','El Haircut',1.06,.96,1.1,{sk:3,w:1.04,h:1,jaw:.3,hair:'moon',hc:'#17100c',brow:{a:.2,t:1},eye:{h:2},nose:{w:2,l:.9},mouth:'grin',mw:7,gap:1,buck:1}),
 N('Ronaldinyo','BRA','Big Smile',1.04,1.02,1.06,{sk:4,w:.92,h:1.05,jaw:.4,chin:2,hair:'long',hc:'#14100e',brow:{a:-.4,t:1},eye:{h:2},nose:{w:2,l:1},mouth:'grin',mw:8,buck:1,extra:['band:#f2f2f2']}),
 N('Lionel Messy','ARG','Tiny Dancer',1.1,.92,1.08,{sk:1,w:.95,h:1,jaw:.4,hair:'swept',hc:'#6a4524',brow:{a:0,t:2},eye:{h:2,c:'#4a3018'},nose:{w:1,l:1.05},mouth:'flat',beard:'full',bc:'#8a5228'}),
 N('Diego Maradoona','ARG','Handy',1.06,.98,1.06,{sk:2,w:1.05,h:.98,jaw:.4,hair:'mop',hc:'#19120e',brow:{a:.6,t:3},eye:{h:2},nose:{w:2,l:.95},mouth:'smirk',extra:['stud:#ffe45c']}),
 N('Cris Rinaldo','POR','Siuuper Leap',1.06,1.14,1.04,{sk:2,w:.93,h:1.03,jaw:1,hair:'quiff',hc:'#1d1511',brow:{a:.9,t:2},eye:{h:2,c:'#5a3c1c'},nose:{w:0,l:1},mouth:'grin',mw:7,extra:['stud:#cfe8ff']}),
 N('Andrés Iniestar','ESP','The Ghost',1.04,.94,1,{sk:0,w:.97,h:1.03,jaw:.2,hair:'crown',hc:'#4a3626',brow:{a:-.8,t:1},eye:{h:2,bag:1},nose:{w:1,l:1.05},mouth:'flat',beard:'stubble',lines:1}),
 N('Tommy Mooller','GER','Space Raider',1,1,1.02,{sk:0,w:.9,h:1.04,jaw:.5,chin:1,hair:'crop',hc:'#5a3f28',brow:{a:-.6,t:2},eye:{h:3,c:'#4c708c'},nose:{w:1,l:1.1},mouth:'grin',mw:7,ear:1.8,blush:1}),
 N('Andrea Pirlow','ITA','Sleepy Genius',.9,.94,1.14,{sk:1,w:.94,h:1.03,jaw:.4,hair:'curtains',hc:'#5a3a22',brow:{a:-.2,t:2},eye:{h:2,hood:1,c:'#4a5a3a',bag:1},nose:{w:1,l:1.1},mouth:'flat',beard:'big',bc:'#4c301c'}),
 N('Mario Balotellyoff','ITA','Why Always Him',1.04,1.06,1.1,{sk:5,w:.96,h:1.02,jaw:.7,hair:'mohawk',hc:'#120d0a',hc2:'#e8c94e',brow:{a:2,t:2},eye:{h:2,hood:1},nose:{w:2,l:.95},mouth:'pout',beard:'chin',extra:['stud:#cfe8ff']}),
 N('Virgil van Duke','NED','The Wardrobe',.96,1.14,1.02,{sk:3,w:.97,h:1.05,jaw:.8,hair:'tied',hc:'#1a120d',brow:{a:.9,t:2},eye:{h:2},nose:{w:2,l:1},mouth:'grim',beard:'full'}),
 N('Ruud Goolit','NED','Dread Header',1,1.12,1.04,{sk:4,w:.95,h:1.02,jaw:.6,hair:'dreads',hc:'#241710',brow:{a:.2,t:2},eye:{h:2},nose:{w:2,l:1},mouth:'smile',beard:'mous'}),
 N('Erling Harlanded','NOR','The Terminator',1.06,1.08,1.14,{sk:0,w:.95,h:1.06,jaw:1,chin:1,hair:'tied',hc:'#e4c878',brow:{a:1.2,t:1,c:'#c09a50'},eye:{h:2,c:'#4a86b0'},nose:{w:1,l:1.1},mouth:'grit',blush:1}),
 N('Kevin De Brainer','BEL','The Postman',.98,.94,1.14,{sk:0,w:.98,h:1,jaw:.4,hair:'crop',hc:'#d08a48',brow:{a:.6,t:2,c:'#b87838'},eye:{h:2,c:'#5a90b4'},nose:{w:1,l:1,red:1},mouth:'grim',freck:1,blush:1}),
 N('Luka Modrich','CRO','The Conductor',1.04,.92,1.06,{sk:1,w:.88,h:1.05,jaw:.2,chin:2,hair:'curtains',hc:'#b99256',brow:{a:-.6,t:1,c:'#8a6a3a'},eye:{h:2,bag:1,c:'#5a6a48'},nose:{w:1,l:1.25,hook:1},mouth:'flat',extra:['thin:#1a1a1a'],lines:1}),
 N('Mo Salad','EGY','Fresh and Crispy',1.12,1,1.04,{sk:3,w:.96,h:1,jaw:.3,hair:'afro',hc:'#17110d',brow:{a:.2,t:2},eye:{h:2},nose:{w:2,l:1.05},mouth:'grin',beard:'full',bc:'#17110d'}),
 N('Zlatan Ibrakadabra','SWE','Himself',.96,1.12,1.14,{sk:2,w:.92,h:1.07,jaw:.9,chin:2,hair:'topknot',hc:'#1c1410',brow:{a:1.6,t:2},eye:{h:2},nose:{w:2,l:1.3,hook:1},mouth:'smirk',beard:'goatee+stubble'}),
 N('Sonny Heung-Win','KOR','Camera Click',1.12,.98,1.04,{sk:1,w:.95,h:1,jaw:.3,hair:'fringe',hc:'#17120f',brow:{a:-.2,t:2},eye:{h:1},nose:{w:1,l:.9},mouth:'grin',mw:6})];
HK.CAST.basketball=[
 N('LeBrawn Jaymes','USA','The Kong',1.04,1.08,1.08,{sk:5,w:1,h:1.04,jaw:.9,hair:'receding',hc:'#14100d',brow:{a:.9,t:2},eye:{h:2,bag:1},nose:{w:2,l:1},mouth:'grit',beard:'full',extra:['band:#f4f4f4:#e03131']}),
 N('Nikola Yokick','SRB','The Joker Card',.88,.94,1.14,{sk:0,w:1.05,h:1,jaw:.4,hair:'short',hc:'#5a4430',brow:{a:-.4,t:2},eye:{h:2,c:'#5a7a94',bag:1},nose:{w:2,l:1.05,red:1},mouth:'flat',beard:'stubble',blush:1}),
 N('Steph Flurry','USA','Snow From Range',1.08,.95,1.12,{sk:3,w:.93,h:1,jaw:.2,hair:'crop',hc:'#2a1c14',brow:{a:-.2,t:1},eye:{h:2,c:'#5a6a3a'},nose:{w:1,l:.95},mouth:'smile',beard:'goatee',ear:1.6}),
 N('Shaq O’Meal','USA','Seconds Please',.88,1.04,1.1,{sk:5,w:1.1,h:1.03,jaw:1,hair:'bald',hc:'#14100d',brow:{a:.6,t:2},eye:{h:2,hood:1},nose:{w:3,l:1},mouth:'grin',mw:8,beard:'goatee'}),
 N('Michael Jordone','USA','Air Traffic',1.08,1.14,1.06,{sk:5,w:.95,h:1.05,jaw:.6,hair:'bald',hc:'#14100d',brow:{a:1,t:1},eye:{h:2,bag:1},nose:{w:2,l:1},mouth:'smirk',beard:'mous',extra:['stud:#ffe45c'],ear:1.8}),
 N('Luka Dunkitch','SLO','Step Back Jack',.94,.96,1.12,{sk:0,w:1.04,h:1,jaw:.3,hair:'swept',hc:'#8a6238',brow:{a:.2,t:2},eye:{h:2,c:'#4a7a9a'},nose:{w:1,l:.95},mouth:'grin',beard:'stubble',blush:1}),
 N('Giannis Alphabet','GRE','The Greek Geek',1.08,1.14,1,{sk:5,w:.92,h:1.07,jaw:.6,hair:'short',hc:'#120d0a',brow:{a:.4,t:3},eye:{h:2},nose:{w:2,l:1.1},mouth:'grin',mw:7,beard:'chin+stubble',ear:1.5}),
 N('Victor Wembanyacht','FRA','The Lighthouse',.96,1.16,.98,{sk:4,w:.86,h:1.12,jaw:.4,hair:'curls',hc:'#1a120d',brow:{a:0,t:2},eye:{h:3},nose:{w:2,l:1.05},mouth:'smile',ear:1.4}),
 N('Allen Everson','USA','Practice?',1.14,.98,.98,{sk:4,w:.94,h:1,jaw:.4,hair:'braids',hc:'#17110d',brow:{a:.8,t:1},eye:{h:2,hood:1},nose:{w:2,l:.95},mouth:'smirk',beard:'goatee',extra:['band:#1a1a1a','stud:#cfe8ff']}),
 N('Larry Burd','USA','Early Worm',.92,.94,1.14,{sk:0,w:.94,h:1.06,jaw:.6,chin:2,hair:'mullet',hc:'#dcb866',brow:{a:-.2,t:1,c:'#b8923c'},eye:{h:2,c:'#4a86b0'},nose:{w:1,l:1.2,red:1},mouth:'flat',beard:'mous',blush:1}),
 N('James Hardly','USA','The Hedge',1,.96,1.1,{sk:4,w:1,h:1,jaw:.5,hair:'mohawk',hc:'#14100d',brow:{a:.4,t:2},eye:{h:2,hood:1},nose:{w:2,l:1},mouth:'flat',beard:'big',bc:'#14100d'}),
 N('Dennis Rodmaniac','USA','Hair Of The Day',1.04,1.1,.96,{sk:4,w:.95,h:1.04,jaw:.6,hair:'buzz',hc:'#3ee06a',brow:{a:.8,t:1,c:'#14100d'},eye:{h:2,bag:1},nose:{w:2,l:1},mouth:'grin',extra:['stud:#cfe8ff']})];
HK.CAST.tennis=[
 N('Rafa Nadull','ESP','Bottle Straightener',1.08,1,1.1,{sk:2,w:.97,h:1.02,jaw:.8,hair:'receding',hc:'#2a1c14',brow:{a:1.6,t:2},eye:{h:2},nose:{w:1,l:1.05},mouth:'grit',beard:'stubble',extra:['band:#ff8a2a']}),
 N('Roger Fedorer','SUI','Neat And Tidy',1.04,1,1.08,{sk:1,w:.96,h:1.02,jaw:.6,hair:'swept',hc:'#3a281c',brow:{a:.2,t:3},eye:{h:2,c:'#5a3c1c'},nose:{w:2,l:1.15},mouth:'smile',extra:['band:#ffffff']}),
 N('Novak Jokervich','SRB','Elastic Man',1.1,.98,1,{sk:1,w:.92,h:1.04,jaw:.5,chin:1,hair:'crop',hc:'#2a1e16',brow:{a:.8,t:3},eye:{h:2,c:'#4a6a3a'},nose:{w:1,l:1.1},mouth:'grin',ear:1.6}),
 N('Serena Willyums','USA','Thunder Serve',.98,1,1.16,{sk:4,w:1,h:.99,jaw:.3,hair:'afro',hc:'#4a2c18',brow:{a:.6,t:1},eye:{h:2,lash:1},nose:{w:2,l:.95},mouth:'pout',lip:'#c0405a',extra:['band:#ff5fa2','stud:#ffe45c']}),
 N('Andy Murrey','SCO','Cheer Up Son',1.06,.98,1.02,{sk:0,w:.92,h:1.05,jaw:.6,chin:2,hair:'mop',hc:'#6a4a30',brow:{a:-1,t:2},eye:{h:2,c:'#4a7a9a',bag:1},nose:{w:1,l:1.1},mouth:'sad',beard:'stubble',blush:1}),
 N('Carlos Alcaraze','ESP','Drop Shot Kid',1.12,1.04,1.02,{sk:2,w:.97,h:1,jaw:.5,hair:'buzz',hc:'#1c1410',brow:{a:.3,t:3},eye:{h:2},nose:{w:2,l:1.05},mouth:'grin',mw:7,ear:1.7}),
 N('Jannik Dinner','ITA','The Carrot',1.06,1.02,1.08,{sk:0,w:.9,h:1.05,jaw:.4,hair:'mop',hc:'#d8702c',brow:{a:-.2,t:2,c:'#b85a20'},eye:{h:2,c:'#5a7a48'},nose:{w:1,l:1.1},mouth:'flat',freck:1,extra:['cap:#f4f4f4:#e03131']}),
 N('Emma Radicanoe','ENG','Paddle Power',1.08,1.02,.96,{sk:1,w:.93,h:1,jaw:0,hair:'tail',hc:'#2a1c14',brow:{a:-.3,t:1},eye:{h:3,lash:1},nose:{w:0,l:.9},mouth:'smile',lip:'#d0606a',extra:['visor:#f4f4f4']}),
 N('Coco Golf','USA','Wrong Sport',1.14,1.02,.98,{sk:4,w:.94,h:1.01,jaw:.1,hair:'braids',hc:'#1c130e',brow:{a:.2,t:1},eye:{h:3,lash:1},nose:{w:2,l:.95},mouth:'grin',lip:'#b0505a',extra:['stud:#ffe45c']}),
 N('John McEnraged','USA','You Cannot Be Real',1,1,1.04,{sk:1,w:.96,h:1.02,jaw:.4,hair:'mop',hc:'#6a4628',brow:{a:2.4,t:2},eye:{h:3,c:'#4a7a9a'},nose:{w:1,l:1.05,red:1},mouth:'grit',blush:1,extra:['band:#e03131']})];
HK.CAST.hockey=[
 N('Wayne Gretzkid','CAN','The Late One',1.1,.98,1.06,{sk:0,w:.93,h:1.03,jaw:.4,hair:'mullet',hc:'#d8b05c',brow:{a:-.4,t:1,c:'#a8823a'},eye:{h:2,c:'#4a86b0'},nose:{w:1,l:1.15},mouth:'smile',extra:['helmet:#1d4e9e:#ff8a2a']}),
 N('Peter Fourseberg','SWE','Ice Cube',1.02,1,1.06,{sk:0,w:.98,h:1.02,jaw:.8,hair:'short',hc:'#d8b866',brow:{a:.6,t:2,c:'#a88a40'},eye:{h:2,c:'#4a8ab4'},nose:{w:1,l:1},mouth:'grim',beard:'stubble',extra:['helmet:#ffcd00:#005b99']}),
 N('Teemu Selammy','FIN','Finnish First',1.08,1.02,1,{sk:0,w:.95,h:1.03,jaw:.5,hair:'curtains',hc:'#c09a58',brow:{a:-.2,t:2,c:'#8a6a38'},eye:{h:2,c:'#5a8aa4'},nose:{w:1,l:1.05},mouth:'grin',extra:['helmet:#f4f4f4:#003580']}),
 N('Auston Mattress','USA','Bed Rest',.98,1.02,1.12,{sk:2,w:.97,h:1,jaw:.6,hair:'mullet',hc:'#2a1c12',brow:{a:.2,t:2},eye:{h:2,hood:1},nose:{w:1,l:1},mouth:'smirk',beard:'mous'}),
 N('Jaromir Jaggered','CZE','Moves Like Him',.98,1,1.1,{sk:1,w:1,h:1.02,jaw:.7,hair:'mullet',hc:'#2c1d14',brow:{a:.4,t:3},eye:{h:2,bag:1},nose:{w:2,l:1.1},mouth:'grin',mw:7,gap:1,extra:['helmet:#1a1a1a:#ffcd00']}),
 N('Alex Ovechicken','RUS','Free Range',1,.94,1.16,{sk:0,w:1.06,h:1,jaw:.7,hair:'mop',hc:'#6a5a4a',brow:{a:.8,t:3},eye:{h:2,c:'#5a7a94',bag:1},nose:{w:2,l:1.1,hook:1},mouth:'grin',mw:7,gap:1,beard:'stubble',extra:['scar']}),
 N('Sidney Crosbeef','CAN','Sunday Roast',1.08,.98,1.04,{sk:0,w:.97,h:1,jaw:.4,hair:'short',hc:'#1c1512',brow:{a:.4,t:2},eye:{h:2,c:'#6a5a3a'},nose:{w:1,l:.95},mouth:'pout',lip:'#d0606a',beard:'mous',extra:['helmet:#1a1a1a:#fcb514'],blush:1}),
 N('Connor McSpeedy','CAN','Zoom Lens',1.16,.98,.98,{sk:0,w:.95,h:1.01,jaw:.4,hair:'crop',hc:'#6a4a2c',brow:{a:.2,t:2},eye:{h:2,c:'#5a7a5a'},nose:{w:1,l:1},mouth:'flat',beard:'stubble',extra:['helmet:#ff6a1a:#0b2c5c']}),
 N('Patrick Wah','CAN','Saint Nah',.9,1.12,1.02,{sk:1,w:.98,h:1.02,jaw:.5,hair:'short',hc:'#3a2618',brow:{a:1.6,t:2},eye:{h:2,c:'#4a6a8a'},nose:{w:1,l:1.1},mouth:'grit',extra:['helmet:#b3132a:#ffffff','paint:#111111']}),
 N('Dominik Hashbrown','CZE','The Greasy Glove',.94,1.14,.98,{sk:0,w:.92,h:1.05,jaw:.2,hair:'receding',hc:'#6a4a30',brow:{a:-.8,t:2},eye:{h:2,c:'#5a8aa4',bag:1},nose:{w:1,l:1.2},mouth:'smile',lines:1,extra:['helmet:#c0c6d0:#c8102e']})];
HK.CAST.volleyball=[
 N('Karch Kiralaugh','USA','Pink Hat Energy',1.04,1.08,1.06,{sk:2,w:.95,h:1.02,jaw:.7,hair:'short',hc:'#b98a4a',brow:{a:.2,t:2},eye:{h:2,c:'#4a86b0'},nose:{w:1,l:1.05},mouth:'grin',extra:['cap:#ff6fae']}),
 N('Geeba Godoi','BRA','The Big Cheese',1.02,1.04,1.12,{sk:2,w:.98,h:1,jaw:.5,hair:'buzz',hc:'#1c1410',brow:{a:.9,t:3},eye:{h:2},nose:{w:2,l:1.05},mouth:'grit',beard:'goatee'}),
 N('Earvin N’Gappers','FRA','Mind The Block',1.06,1.1,1.02,{sk:4,w:.95,h:1.01,jaw:.5,hair:'mohawk',hc:'#17110d',hc2:'#d8b04a',brow:{a:.6,t:2},eye:{h:2},nose:{w:2,l:.95},mouth:'smirk',beard:'full'}),
 N('Kerri Wall-Jumpings','USA','Six Feet Of Sunshine',1.04,1.14,1,{sk:1,w:.93,h:1.04,jaw:.2,hair:'tail',hc:'#d8b25c',brow:{a:-.3,t:1,c:'#a8823a'},eye:{h:3,c:'#4a86b0',lash:1},nose:{w:1,l:1.05},mouth:'grin',lip:'#d0606a',blush:1,extra:['visor:#ffffff']}),
 N('Wilfredo Leown','POL','Lion Or Not',.98,1.16,1.1,{sk:5,w:.96,h:1.02,jaw:.6,hair:'buzz',hc:'#120d0a',brow:{a:.8,t:2},eye:{h:2},nose:{w:2,l:1},mouth:'grin',mw:7}),
 N('Ivan Zaytsaw','ITA','The Mohawk',1,1.06,1.12,{sk:0,w:.96,h:1.03,jaw:.7,hair:'mohawk',hc:'#8a6a3a',hc2:'#d8b46a',brow:{a:1,t:2,c:'#8a6a3a'},eye:{h:2,c:'#4a86b0'},nose:{w:1,l:1},mouth:'grit',beard:'full',bc:'#a87c3e'}),
 N('Misty May-Trainer','USA','Digging It',1.14,.98,1.02,{sk:2,w:.97,h:1,jaw:.2,hair:'tail',hc:'#4a301c',brow:{a:0,t:1},eye:{h:2,lash:1},nose:{w:1,l:.95},mouth:'smile',lip:'#c8606a',extra:['shades:#15151c']}),
 N('Yuki Ishikawow','JPN','The Libero-ace',1.12,1.06,.98,{sk:1,w:.92,h:1.01,jaw:.3,hair:'fringe',hc:'#1c1612',brow:{a:.2,t:2},eye:{h:2},nose:{w:1,l:.95},mouth:'flat',extra:['thin:#f4f4f4']}),
 N('Bruno Rezendude','BRA','Set Point',1.08,.98,1.04,{sk:2,w:.95,h:1.02,jaw:.5,hair:'short',hc:'#2a1c14',brow:{a:.4,t:3},eye:{h:2,c:'#4a5a2a'},nose:{w:2,l:1.1,hook:1},mouth:'smile',beard:'full'}),
 N('Paola Egogo','ITA','Boom Boom',1,1.12,1.1,{sk:5,w:.94,h:1.01,jaw:.2,hair:'buzz',hc:'#120d0a',brow:{a:.6,t:1},eye:{h:3,lash:1},nose:{w:2,l:.95},mouth:'pout',lip:'#a8404a',extra:['stud:#ffe45c']})];
HK.CAST.boxing=[
 N('Muhammad Allie-Oop','USA','Float Like A Boat',1.12,1.05,1.06,{sk:4,w:.95,h:1.02,jaw:.6,hair:'crop',hc:'#17110d',brow:{a:.1,t:2,up:1},eye:{h:3},nose:{w:2,l:.95},mouth:'grin',mw:7}),
 N('Mike Typhoon','USA','Pigeon Fancier',1.02,1,1.16,{sk:4,w:1.04,h:.98,jaw:.9,hair:'buzz',hc:'#17110d',brow:{a:1.2,t:2},eye:{h:2,hood:1},nose:{w:2,l:.9},mouth:'grin',gap:1,beard:'stubble'}),
 N('Tyson Furry','ENG','The Singing King',.98,1.04,1.06,{sk:0,w:1.02,h:1.08,jaw:.5,hair:'bald',hc:'#3a281c',brow:{a:.3,t:2},eye:{h:2,c:'#4a6a86'},nose:{w:1},mouth:'grin',beard:'big',bc:'#3f2c1e'}),
 N('Anthony Joshing','ENG',"I'm Heavy",.98,1.04,1.12,{sk:4,w:.98,h:1.03,jaw:.8,hair:'short',hc:'#17110d',brow:{a:.2,t:2},eye:{h:2},nose:{w:2,l:1},mouth:'grin',beard:'stubble'}),
 N('Oleksandr Unique','UKR','Dancing Feet',1.1,1.04,1.04,{sk:1,w:.96,h:1.02,jaw:.7,hair:'mohawk',hc:'#6a5040',hc2:'#4a3626',brow:{a:.9,t:2},eye:{h:2,c:'#5b7a94'},nose:{w:1,l:1.05},mouth:'smirk',gap:1,beard:'stubble'}),
 N('Floyd Mayfeather','USA','Light As One',1.08,1.08,.96,{sk:4,w:.94,h:1,jaw:.5,hair:'bald',hc:'#17110d',brow:{a:0,t:2},eye:{h:2},nose:{w:2,l:.95},mouth:'smirk',beard:'stubble',extra:['stud:#cfe8ff']}),
 N('Manny Packedlunch','PHI','Eight Sandwich Champion',1.12,1.02,1.06,{sk:2,w:.97,h:1,jaw:.4,hair:'fringe',hc:'#17110d',brow:{a:-.2,t:2},eye:{h:2},nose:{w:1,l:.95},mouth:'smile',beard:'goatee'}),
 N('George Fourmen','USA','The Grill Sergeant',.92,.98,1.18,{sk:5,w:1.08,h:1,jaw:.6,hair:'bald',hc:'#17110d',brow:{a:-.6,t:2},eye:{h:2},nose:{w:3,l:.95},mouth:'grin',mw:8}),
 N('Katie Tailor','IRL','Stitch In Time',1.12,1.02,1.02,{sk:0,w:.92,h:1.01,jaw:.3,hair:'tied',hc:'#3a281c',brow:{a:.2,t:1},eye:{h:3,c:'#5a7a5a',lash:1},nose:{w:0,l:.95},mouth:'flat',freck:1}),
 N('Canelloni Alvarez','MEX','Extra Cheese',1,1.02,1.12,{sk:0,w:1,h:.99,jaw:.8,hair:'short',hc:'#b5622a',brow:{a:.6,t:2,c:'#a85a28'},eye:{h:2,c:'#6a5a3a'},nose:{w:1},mouth:'smirk',beard:'full',bc:'#b5622a',freck:1})];
/* Rio, who owns the app: drawn from photos he sent of himself. Always after the original cast, so everybody else keeps their number */
for(const sp in HK.CAST)HK.CAST[sp].push(N('Rio','ENG','Runs The Place',1.06,1.05,1.06,{sk:0,w:.95,h:1.04,jaw:.55,hair:'messy',hc:'#8a6844',brow:{a:.35,t:2,c:'#6b4e34'},eye:{h:2,c:'#6f8a86'},nose:{w:2,l:1.05},mouth:'smile',lip:'#d8767c',beard:'stubble+mous+soul',bc:'#866848',blush:1}));
/* newcomers go after Rio, for the same reason: saved seasons remember people by number */
HK.CAST.boxing.push(N('Conor McSwagger','IRL','Billion Dollar Strut',1.06,1.04,1.1,{sk:0,w:.97,h:1.02,jaw:.75,hair:'swept',fade:1,hc:'#8a5230',brow:{a:.7,t:2,c:'#7a4526'},eye:{h:2,c:'#5b7fa0'},nose:{w:1,l:1},mouth:'grin',beard:'full',bc:'#a5602f'}));
})();
