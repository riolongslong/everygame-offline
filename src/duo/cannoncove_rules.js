/* ===== Cannon Cove: the rules =====
   Two forts on a bay. G.h is the ground (160 heights, 4 apart), G.pl the place, G.br the powder barrels, G.cr a supply balloon, G.fi turns each fort still burns.
   shot() plays a shot out on copies: the same for the computer's thinking, the dotted line and the real thing. */
const CWD=640,SEA=560,SX2=4,GR2=330;
/* name, what it does, how many to start with, damage, blast */
const WP=[['Cannonball','Never runs out',99,30,34],['Triple shot','Three balls side by side',2,17,24],['Big Bertha','One enormous bang',1,46,62],['Skipper','Bounces three times, even off the sea',0,36,38],['Fire pot','A fort it lands by burns for two turns',0,14,28],['Mole','Digs straight through a hill',0,36,40],['Starburst','Bursts into five at the top',0,15,24]];
const PLACE=['Sunset Bay','Storm Point','Fire Island','Frost Fjord','Moon Lagoon'],HEAL=9,BURN=8;
const land=(G,x)=>{const i=clamp(x/SX2,0,159.99),j=Math.floor(i);return lerp(G.h[j],G.h[Math.min(159,j+1)],i-j)},muz=(G,s)=>[G.x[s]+(s?-14:14),land(G,G.x[s])-34];
function shot(G,s,m,rec){const h=G.h.slice(),GG={h,x:G.x},k=m.k|0,W=WP[k],balls=[],[x,y]=muz(G,s),br=G.br.slice(),n=k===1?3:1,cr=G.cr;for(let i=0;i<n;i++){const a=m.a+(i-(n-1)/2)*.085;balls.push({x,y,vx:Math.cos(a)*m.p*620,vy:Math.sin(a)*m.p*620,b:0,z:0})}
  const fr=[],dm=[0,0],fi=[0,0],bx=[],fy=[0,1].map(q=>land(G,G.x[q]));let near=1e9,got=0,ev;
  const boom=(X,Y,R,D,t)=>{ev.push([q3(X),q3(Y),R,t]);bx.push([X,Y]);for(let i=0;i<160;i++){const d=Math.abs(i*SX2-X);if(d<R){const c=Y+Math.sqrt(R*R-d*d);if(h[i]<c&&h[i]>Y-R*1.5)h[i]=Math.round(Math.min(SEA+30,Math.max(h[i],c)))}}
    for(const q of[0,1]){const d=hyp(X-G.x[q],Y-(fy[q]-20));if(d<R+20)dm[q]+=Math.round(D*clamp(1.15-d/(R+22),.15,1));if(t===4&&d<R+30)fi[q]=2}
    for(let i=0;i<br.length;i++)if(br[i]>=0&&hyp(X-br[i],Y-(land(G,br[i])-10))<R+16){const bX=br[i];br[i]=-1;boom(bX,land(G,bX)-8,48,32,3)}};
  for(let n=0;n<1700&&balls.some(b=>!b.d);n++){ev=[];let close=false;for(let bi=0,N=balls.length;bi<N;bi++){const b=balls[bi];if(b.d)continue;const o=1-s;
      if(b.z>0){/* the mole, under the ground */b.x+=b.dx*1.7;b.y+=b.dy*1.7;b.z-=1.7;if(b.y<land(GG,b.x)-3){b.z=0;b.b=9;b.vx=b.dx*b.sp;b.vy=b.dy*b.sp}}
      else{b.vx+=G.w*3.2/120;b.vy+=GR2/120;b.x+=b.vx/120;b.y+=b.vy/120}
      const df=hyp(b.x-G.x[o],b.y-(fy[o]-20));near=Math.min(near,df);if(df<95)close=true;
      if(cr&&!got&&hyp(b.x-cr[0],b.y-cr[1])<25){got=1;ev.push([cr[0],cr[1],0,7])}
      if(k===6&&!b.s&&b.vy>-6){b.d=1;ev.push([b.x,b.y,0,6]);for(let i=0;i<5;i++)balls.push({x:b.x,y:b.y,vx:b.vx+(i-2)*34,vy:b.vy-20+Math.abs(i-2)*14,b:0,z:0,s:1});continue}
      let fort=false;for(const q of[0,1])if((q!==s||n>30)&&Math.abs(b.x-G.x[q])<23&&b.y>fy[q]-50&&b.y<fy[q]+4)fort=true;
      const gy=land(GG,b.x),ground=b.y>=gy&&b.x>-20&&b.x<CWD+20;
      if(b.x<-60||b.x>CWD+60||b.y>SEA+20||(k===3&&!fort&&b.y>=SEA-4&&gy>SEA)){if(k===3&&b.b<3&&b.x>0&&b.x<CWD&&b.y<SEA+30&&!fort){b.b++;b.y=SEA-5;b.vy=-Math.abs(b.vy)*.55;b.vx*=.86;ev.push([b.x,SEA,0,0]);continue}b.d=1;ev.push([q3(b.x),Math.min(b.y,SEA),0,0]);continue}
      if(b.z>0&&!fort)continue;if(!ground&&!fort)continue;
      if(!fort&&k===3&&b.b<3){const sl=(land(GG,b.x+6)-land(GG,b.x-6))/12,l=hyp(sl,1),nx=sl/l,ny=-1/l,v=b.vx*nx+b.vy*ny;b.vx-=1.62*v*nx;b.vy-=1.62*v*ny;b.y=gy-2;b.b++;ev.push([q3(b.x),q3(b.y),0,5]);continue}
      if(!fort&&k===5&&!b.b){const sp=hyp(b.vx,b.vy);b.dx=b.vx/sp;b.dy=b.vy/sp;b.sp=Math.min(sp,300);b.z=190;b.b=1;ev.push([q3(b.x),q3(b.y),0,5]);continue}
      b.d=1;boom(b.x,b.y,W[4],W[3],k===4?4:k===2?2:1)}
    if(rec&&(close||n%2===0||ev.length))fr.push([balls.map(b=>b.d?null:[q3(b.x),q3(b.y),b.z>0?1:0]),ev])}
  return{fr,h,dm,near,bx,br,got,fi}}
/* a supply balloon comes over every third turn or so */
function balloon(G){if(!G.cr&&G.tn%3===2)G.cr=[190+ri(G,260),140+ri(G,100),1+ri(G,HEAL)>6?HEAL:1+ri(G,6)]}
const RULES={
 init(G){const a=ri(G,628)/100,b=ri(G,628)/100,c=60+ri(G,90);G.pl=ri(G,5);const two=ri(G,3)===0;G.h=Array.from({length:160},(_,i)=>{const x=i*4,m=two?(Math.exp(-(((x-245)/52)**2))+Math.exp(-(((x-395)/52)**2)))*c*.9:Math.exp(-(((x-320)/90)**2))*c;return Math.round(Math.min(470,430-m+Math.sin(x/58+a)*24+Math.sin(x/25+b)*9))});G.x=[60+ri(G,60),580-ri(G,60)];for(const x of G.x){const y=land(G,x);for(let i=0;i<160;i++){const d=Math.abs(i*4-x);if(d<48)G.h[i]=Math.round(lerp(y,G.h[i],Math.max(0,(d-30)/18)))}}
  const g=62+ri(G,20);G.br=[G.x[0]+g,G.x[1]-g,290+ri(G,60)];G.cr=null;G.fi=[0,0];G.hp=[100,100];const s=mix(G,[3,4,5,6]),am=WP.map(w=>w[2]);am[s[0]]=1;am[s[1]]=1;G.am=[am,am.slice()];G.t=G.f;G.w=ri(G,7)-3;G.tn=0},
 move(G,m,s){const k=m.k|0;if(s!==G.t||!WP[k]||!(m.p>0)||!(G.am[s][k]>0))return false;const y0=G.x.map(x=>land(G,x)),r=shot(G,s,m,1),e=m.e||(m.e={h:r.h,d:r.dm,b:r.br,c:r.got,f:r.fi}),fr=r.fr;Object.assign(fr,{h0:G.h,y0,hp0:G.hp.slice(),br0:G.br,cr0:G.cr,k,s,gift:0});G.h=e.h.slice();G.br=e.b.slice();G.am[s][k]--;
  const fall=G.x.map((x,i)=>{const f=land(G,x)-y0[i];return land(G,x)>SEA-6?100:f>26?Math.round((f-20)*.35):0});G.hp=G.hp.map((v,i)=>Math.max(0,v-e.d[i]-fall[i]));fr.d=e.d.map((v,i)=>v+fall[i]);G.fi=G.fi.map((v,i)=>Math.max(v,e.f[i]));
  if(e.c&&G.cr){const c=G.cr[2];fr.gift=c;if(c===HEAL)G.hp[s]=G.hp[s]?Math.min(100,G.hp[s]+25):0;else G.am[s][c]+=c===1?2:1;G.cr=null}
  G.t=1-s;fr.burn=0;if(G.fi[G.t]&&G.hp[G.t]&&G.hp[s]){G.fi[G.t]--;fr.burn=Math.min(BURN,G.hp[G.t]);G.hp[G.t]-=fr.burn}
  G.w=ri(G,13)-6;G.tn++;balloon(G);return fr},
 over(G){return G.hp[0]&&G.hp[1]?null:{w:G.hp[0]?0:G.hp[1]?1:-1}},
 best(G,s,l){let bv=-1e9,bm=null;const run=m=>{const r=shot(G,s,m),v=r.dm[1-s]*5-r.dm[s]*7+(r.fi[1-s]-r.fi[s])*30+(r.got?25:0)-r.near*.8;if(v>bv){bv=v;bm=m}};
  const own=[1,2,3,4,5,6].filter(k=>G.am[s][k]),u=Math.random();let k=0;if(own.length&&l!=='x'&&u<({easy:.2,normal:.4,hard:.6}[l]))k=own[Math.floor(Math.random()*own.length)];if(G.am[s][2]&&G.hp[1-s]<=46&&l!=='easy')k=2;
  for(let d=22;d<82;d+=6)for(let p=.42;p<=1;p+=.06){const a=-d*Math.PI/180;run({a:q3(s?-Math.PI-a:a),p:q3(p),k})}for(let r=0;r<2;r++){const c=bm,w=r?.012:.04;for(let i=0;i<24;i++)run({a:q3(c.a+(Math.random()-.5)*2*w),p:q3(clamp(c.p+(Math.random()-.5)*2*w,.05,1)),k})}
  const e=({easy:.13,normal:.06,hard:.024}[l]??0)*Math.max(.55,1.25-G.tn*.07);return{a:q3(bm.a+(Math.random()-.5)*2*e),p:q3(clamp(bm.p*(1+(Math.random()-.5)*2*e),.05,1)),k:bm.k}}};
