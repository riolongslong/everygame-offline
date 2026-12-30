/* =================== BONKERS KARTS: THE RULES ===================
   No page code here, so node can race it (sim.js). Metres and seconds. The ground is x and z, y is up; a heading a points along (cos a, sin a) and steering right adds to it.
   A track is a loop of points smoothed and cut into two-metre steps. A kart knows its step i, how far round it is u, how far off the middle e (right is plus) and how far it has raced since the line pr.
   W is a whole race: K the karts, bx the boxes, co the coins, pr what has been thrown. Each kart is moved by one device only (W.own(k)); whatever it does to the world goes out as an event (W.out) that every other device
   plays with apply(). Alone, this device owns everybody. */
const LAPS=3,VM=27,GRAV=30,ST=2,TAU=Math.PI*2,hyp=Math.hypot,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,wrap=v=>Math.atan2(Math.sin(v),Math.cos(v));
/* p: points [x, z, height]; w: half the road; v: the rough edge before the barrier; pads: boosts [how far round 0-1, side -1..1]; ramps the same without a side; rows: item boxes; coins: [from, side, how many, side at the end]; ice: slippery stretches [from, to] */
const TRACKS=[
 {id:'bay',n:'Sandcastle Bay',cup:0,w:8.5,v:5,th:'bay',p:[[0,0,0],[60,-6,0],[118,0,1],[158,30,3],[166,80,5],[134,116,5],[88,112,4],[62,142,4],[70,186,3],[40,218,2],[-12,210,1],[-38,166,0],[-32,112,0],[-52,62,0],[-42,16,0]],pads:[[.16,-.5],[.60,.5],[.885,0]],ramps:[.415],rows:[.12,.36,.68,.9],coins:[[.05,-.5,6,.5],[.27,.7,5,.3],[.5,0,6,0],[.77,-.6,5,.2]]},
 {id:'hollow',n:'Pumpkin Hollow',cup:0,w:7.6,v:4.4,th:'hollow',p:[[0,0,0],[66,-2,0],[116,18,1],[128,64,3],[94,98,5],[48,100,6],[26,134,6],[52,170,5],[106,168,3],[152,194,2],[142,240,1],[90,256,0],[22,244,0],[-36,216,2],[-62,166,4],[-52,112,5],[-72,60,3],[-50,16,0]],pads:[[.07,.4],[.46,-.4],[.73,0]],ramps:[.62],rows:[.1,.33,.56,.8],coins:[[.17,.6,6,.6],[.4,-.6,5,-.2],[.66,0,6,0],[.87,.5,5,-.5]]},
 {id:'toy',n:'Toybox Dash',cup:0,w:8,v:4,th:'toy',p:[[0,0,0],[70,0,0],[128,0,0],[158,24,0],[150,62,2],[104,70,5],[62,80,7],[58,118,7],[100,132,5],[146,140,2],[160,176,0],[132,206,0],[70,206,3],[8,206,6],[-40,196,4],[-52,150,1],[-28,112,0],[-30,70,0],[-52,40,0],[-40,8,0]],pads:[[.1,0],[.54,.5],[.64,-.5]],ramps:[.05,.66],rows:[.13,.3,.5,.76],coins:[[.2,.6,5,.6],[.36,-.6,5,-.6],[.58,0,6,0],[.9,.5,6,-.5]]},
 {id:'frost',n:'Frostbite Pass',cup:1,w:8,v:4.4,th:'frost',ice:[[.2,.31],[.6,.72]],p:[[0,0,2],[58,-8,4],[108,-30,8],[156,-22,11],[172,22,12],[138,52,11],[92,48,10],[74,82,9],[104,112,8],[156,118,6],[176,160,4],[140,192,3],[84,180,2],[38,154,3],[-6,170,5],[-46,152,6],[-52,104,5],[-20,68,3],[-34,28,2]],pads:[[.05,.3],[.45,-.4],[.93,0]],ramps:[.52],rows:[.09,.34,.56,.82],coins:[[.14,-.5,5,.3],[.24,.5,6,-.3],[.65,-.4,6,.4],[.88,0,5,0]]},
 {id:'dino',n:'Dino Gulch',cup:1,w:7.8,v:4.8,th:'dino',p:[[0,0,0],[64,2,0],[112,-22,3],[158,-6,8],[166,44,13],[126,70,15],[118,112,14],[158,146,11],[154,194,7],[104,208,4],[72,176,3],[30,160,3],[-6,188,4],[-50,186,5],[-72,144,6],[-46,106,5],[-54,62,3],[-44,18,1]],pads:[[.06,0],[.5,.4],[.86,-.4]],ramps:[.44,.79],rows:[.1,.3,.55,.74],coins:[[.2,.6,6,.6],[.36,-.5,6,.4],[.6,0,5,0],[.9,.4,6,-.4]]},
 {id:'neon',n:'Neon Heights',cup:1,w:7.6,v:3.2,th:'neon',p:[[0,0,0],[78,0,0],[130,4,0],[148,34,1],[148,84,4],[128,112,6],[84,112,8],[64,136,8],[66,176,6],[96,196,4],[146,198,2],[166,230,0],[142,262,0],[76,262,2],[12,260,5],[-14,232,6],[-14,180,4],[-38,150,2],[-62,124,0],[-62,56,0],[-42,8,0]],pads:[[.08,.5],[.3,-.4],[.63,0],[.91,.3]],ramps:[.34,.86],rows:[.12,.27,.51,.76],coins:[[.2,-.6,6,-.6],[.42,.5,5,-.2],[.58,0,6,0],[.81,.6,5,.6]]}];
const CUPS=[{n:'Butter Cup',t:[0,1,2]},{n:'Tea Cup',t:[3,4,5]},{n:'Egg Cup',t:[0,2,3,5],mir:1}],PTS=[12,9,7,5,4,3,2,1];
/* the drivers' numbers, 1 to 5: top speed, getting going, turning, weight */
const CAST=[{id:'dot',n:'Dot',s:[3,3,4,2]},{id:'gran',n:'Gran Turbo',s:[4,2,3,3]},{id:'crumb',n:'Professor Crumb',s:[3,4,3,2]},{id:'barry',n:'Big Barry',s:[5,1,2,5]},{id:'fang',n:'Fang',s:[3,5,3,1]},{id:'croak',n:'Croak',s:[2,5,4,1]},{id:'bolt',n:'Bolt-9',s:[4,3,2,4]},{id:'fluff',n:'Fluff',s:[4,2,2,5]}];
const ITEMS={fizz:{n:'Fizz',t:'Shake it. Whoosh.'},fizz3:{n:'Triple Fizz',t:'Three bottles of whoosh.'},pie:{n:'Custard Pie',t:'Flies straight. Splat.'},marbles:{n:'Marbles',t:'Drop them behind you.'},bubble:{n:'Bubble',t:'Takes one hit for you.'},goose:{n:'Angry Goose',t:'Chases whoever is in front.'},horn:{n:'Foghorn',t:'Everybody close by spins.'},rocket:{n:'Firework',t:'Hold on tight.'}};
/* what a box gives, from first place to last */
const BAG=[{marbles:5,pie:3,bubble:3,horn:1},{pie:5,marbles:3,bubble:3,fizz:2,goose:1},{fizz:4,pie:4,goose:3,bubble:2,horn:2},{fizz:4,goose:4,fizz3:3,pie:2,horn:2},{fizz3:5,rocket:3,goose:3,fizz:3},{rocket:6,fizz3:5,goose:2}];
const TKS={};
function track(id,mir){const key=id+(mir?'m':'');if(TKS[key])return TKS[key];const D=TRACKS.find(t=>t.id===id)||TRACKS[0],P=D.p.map(q=>[mir?-q[0]:q[0],q[1],q[2]]),n=P.length,raw=[];
  for(let i=0;i<n;i++){const a=P[(i+n-1)%n],b=P[i],c=P[(i+1)%n],d=P[(i+2)%n];for(let j=0;j<30;j++){const t=j/30,t2=t*t,t3=t2*t;raw.push([0,1,2].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3)))}}
  let L=0;const ds=[0];for(let i=0;i<raw.length;i++){const a=raw[i],b=raw[(i+1)%raw.length];L+=hyp(b[0]-a[0],b[1]-a[1]);ds.push(L)}const N=Math.round(L/ST),st=L/N;let p=[],j=0;for(let i=0;i<N;i++){const s=i*st;while(ds[j+1]<s)j++;const f=(s-ds[j])/(ds[j+1]-ds[j]||1),a=raw[j],b=raw[(j+1)%raw.length];p.push([0,1,2].map(q=>a[q]+(b[q]-a[q])*f))}
  /* smooth the heights once more, so only ramps and real crests throw you */for(let k=0;k<6;k++)p=p.map((q,i)=>[q[0],q[1],(p[(i+N-1)%N][2]+q[2]*2+p[(i+1)%N][2])/4]);
  const an=p.map((q,i)=>{const a=p[(i+N-1)%N],b=p[(i+1)%N];return Math.atan2(b[1]-a[1],b[0]-a[0])}),k0=an.map((q,i)=>wrap(an[(i+1)%N]-an[(i+N-1)%N])/(2*st)),k=k0.map((q,i)=>{let s=0;for(let d=-3;d<=3;d++)s+=k0[(i+d+N)%N];return s/7});
  /* the line goes on the straightest stretch near the first point */let go=0,best=1e9;for(let i=-20;i<40;i++){let s=0;for(let d=-14;d<=6;d++)s+=Math.abs(k[(i+d+2*N)%N]);if(s<best-1e-6){best=s;go=(i+N)%N}}const R=a=>a.slice(go).concat(a.slice(0,go)),T={id:D.id,D,n:D.n,th:D.th,mir:!!mir,w:D.w,vg:D.v,p:R(p),an:R(an),k:R(k),N,L,st,edge:D.w+D.v};const sg=mir?-1:1;
  T.pads=D.pads.map(([f,s])=>({u:f*L,e:s*sg*(D.w-2.4)}));T.ramps=D.ramps.map(f=>f*L);T.ice=(D.ice||[]).map(q=>[q[0]*L,q[1]*L]);T.bx=[];D.rows.forEach(f=>{for(let q=-2;q<=2;q++)T.bx.push({u:f*L,e:q*(D.w-1.6)/2.35})});T.co=[];D.coins.forEach(([f,a,c,b])=>{for(let q=0;q<c;q++)T.co.push({u:f*L+q*5,e:lerp(a,b,c>1?q/(c-1):0)*sg*(D.w-2)})});for(const o of T.bx.concat(T.co)){const q=at(T,o.u,o.e);o.x=q[0];o.z=q[1];o.y=ground(T,o.u)}return TKS[key]=T}
const ix=(T,u)=>Math.floor((((u%T.L)+T.L)%T.L)/T.st)%T.N;
function at(T,u,e){const q=((u%T.L)+T.L)%T.L/T.st,i=Math.floor(q)%T.N,f=q-Math.floor(q),j=(i+1)%T.N,n=T.an[i];return[lerp(T.p[i][0],T.p[j][0],f)-Math.sin(n)*e,lerp(T.p[i][1],T.p[j][1],f)+Math.cos(n)*e,n]}
const kAt=(T,u)=>T.k[ix(T,u)],RL=7,RH=1.5;
/* the height of the road, with the ramps on it */
function ground(T,u){const q=((u%T.L)+T.L)%T.L/T.st,i=Math.floor(q)%T.N,f=q-Math.floor(q);let y=lerp(T.p[i][2],T.p[(i+1)%T.N][2],f);const v=q*T.st;for(const r of T.ramps){const d=v-r;if(d>=0&&d<RL)y+=RH*(d/RL)*(d/RL)*.6+RH*(d/RL)*.4}return y}
const du=(T,a,b)=>{let d=a-b;d%=T.L;if(d>T.L/2)d-=T.L;if(d<-T.L/2)d+=T.L;return d};
/* which step of track a kart is by: only close ones count, so nobody skips a part */
function locate(T,c,first){let b=1e9,bi=c.i;for(let q=first?-20:-6;q<=(first?20:6);q++){const i=(c.i+q+T.N)%T.N,d=(T.p[i][0]-c.x)**2+(T.p[i][1]-c.z)**2;if(d<b){b=d;bi=i}}c.i=bi;const n=T.an[bi],dx=c.x-T.p[bi][0],dz=c.z-T.p[bi][1],u=((bi*T.st+dx*Math.cos(n)+dz*Math.sin(n))%T.L+T.L)%T.L;c.e=-dx*Math.sin(n)+dz*Math.cos(n);const d=du(T,u,c.u);c.u=u;c.pr+=d}
function newKart(n,who,o){return Object.assign({n,who,id:'',name:CAST[who].n,hum:0,body:0,x:0,z:0,y:0,a:0,v:0,l:0,s:0,vy:0,air:0,gy:0,dr:0,dc:0,bo:0,sp:0,sh:0,inv:0,it:'',itn:0,itw:0,co:0,i:0,u:0,e:0,pr:0,lap:0,lt:0,best:0,fin:0,ft:0,tr:0,rk:0,hop:0,cd:0,btn:0,think:0,lane:0},o||{})}
/* o: track, mir, lvl, seed, karts [{who,hum,id,name,body}], own(k) */
function newRace(o){const T=track(o.track,o.mir),W={T,lvl:o.lvl||'normal',K:[],bx:T.bx.map(()=>0),co:T.co.map(()=>0),pr:[],out:[],ev:[],t:-3.6,over:0,fin:0,own:o.own||(()=>true),nid:1,dev:o.dev||0,r:(o.seed|0)||1,tt:!!o.tt};
  o.karts.forEach((d,n)=>{const k=newKart(n,d.who,d),row=Math.floor(n/2),u=-7-row*6-(n%2)*3,q=at(T,u,(n%2?1:-1)*T.w*.36);k.x=q[0];k.z=q[1];k.a=q[2];k.u=((u%T.L)+T.L)%T.L;k.i=ix(T,k.u);k.pr=u;k.e=(n%2?1:-1)*T.w*.36;k.y=k.gy=ground(T,k.u);k.lane=((n*37)%7-3)/3;W.K.push(k)});return W}
const rnd=W=>{W.r=W.r+0x6D2B79F5|0;let t=Math.imul(W.r^W.r>>>15,1|W.r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const order=W=>W.K.slice().sort((a,b)=>(a.fin||99)-(b.fin||99)||b.pr-a.pr),placeOf=(W,k)=>order(W).indexOf(k);
const say=(W,k,a,b)=>W.ev.push([k,a,b]);/* for sounds and pictures on this device */
function send(W,e){W.out.push(e);apply(W,e,true)}
/* something that happened in the world, here or on another device */
function apply(W,e,mine){const k=W.K[e.n];if(e.k==='box'){W.bx[e.i]=5;say(W,'box',k,e.i)}else if(e.k==='coin'){W.co[e.i]=14;say(W,'coin',k,e.i)}
  else if(e.k==='new'){W.pr.push(Object.assign({t:0},e.p));say(W,e.p.k,k,e.p)}
  else if(e.k==='gone'){const i=W.pr.findIndex(p=>p.id===e.i);if(i>=0){say(W,'burst',W.pr[i],e.h);W.pr.splice(i,1)}}
  else if(e.k==='horn'){say(W,'horn',k);W.pr=W.pr.filter(p=>hyp(p.x-k.x,p.z-k.z)>16||p.n===e.n);for(const o of W.K)if(o!==k&&W.own(o)&&hyp(o.x-k.x,o.z-k.z)<14)hurt(W,o,.8,e.n)}
  else if(e.k==='hit'){say(W,'hit',k,e);if(!mine){k.sp=Math.max(k.sp,e.t)}}else if(e.k==='pop'){k.sh=0;say(W,'pop',k)}
  else if(e.k==='bump'&&k&&W.own(k)){k.l+=e.l;k.v*=.97}}
/* somebody has been caught: a bubble takes it, or round they go */
function hurt(W,k,t,by){if(k.inv>0||k.rk>0||k.sp>0||k.fin&&!k.hum)return false;if(k.sh>0){k.sh=0;k.inv=.8;send(W,{k:'pop',n:k.n});return false}k.sp=t;k.inv=t+1.5;k.v*=.32;k.dr=0;k.dc=0;k.bo=0;k.co=Math.max(0,k.co-3);k.by=by;send(W,{k:'hit',n:k.n,t,by});return true}
function give(W,k){const n=W.K.length,p=placeOf(W,k)/Math.max(1,n-1),B=BAG[Math.min(5,Math.floor(p*5.99))];let s=0;for(const i in B)s+=B[i];let r=rnd(W)*s;for(const i in B){r-=B[i];if(r<=0){if(W.tt)return'fizz';if(n<2)return'fizz';return i}}return'fizz'}
function useItem(W,k,back){const it=k.it;if(!it||k.itw>0||k.sp>0||k.rk>0)return;const q=x=>x,drop=()=>{k.itn--;if(k.itn<=0){k.it='';k.itn=0}};
  if(it==='fizz'||it==='fizz3'){k.bo=Math.max(k.bo,1.25);k.v=Math.max(k.v,VM*.8);say(W,'fizz',k);drop()}
  else if(it==='bubble'){k.sh=9;say(W,'bubble',k);drop()}
  else if(it==='rocket'){k.rk=3.1;k.dr=0;say(W,'rocket',k);drop()}
  else if(it==='horn'){send(W,{k:'horn',n:k.n});drop()}
  else{const id=W.dev*1e5+W.nid++,ca=Math.cos(k.a),sa=Math.sin(k.a),b=it==='marbles'?!(back<0):back>0,s=b?-1:1,d=b?-2.4:2.6;/* marbles go behind unless you push forwards hard; the rest go forwards unless you pull back */
    const p={id,k:it,n:k.n,x:k.x+ca*d,z:k.z+sa*d,y:k.y,a:k.a+(b?Math.PI:0),v:it==='pie'?(b?16:Math.max(k.v,14)+17):0,u:k.u,i:k.i,e:k.e,tg:-1};if(it==='marbles'){p.a=0;p.v=0}
    if(it==='goose'){const o=order(W),i=o.indexOf(k),g=o[i-1];p.tg=g?g.n:-1;p.v=VM*1.42;p.a=k.a;p.x=k.x+ca*3;p.z=k.z+sa*3}send(W,{k:'new',n:k.n,p});drop()}}
/* I: x steer -1..1, g go 1 / roll 0 / back -1, d the drift button, i the item button, b which way to throw */
function drive(W,k,I,h){const T=W.T,C=CAST[k.who].s,n=T.an[k.i],ice=T.ice.some(q=>k.u>=q[0]&&k.u<=q[1])&&Math.abs(k.e)<T.w,off=Math.abs(k.e)>T.w+.6&&!k.air;let x=clamp(I.x,-1,1),g=I.g;
  for(const q of['bo','sh','inv','sp','itw','cd'])if(k[q]>0){k[q]=Math.max(0,k[q]-h);if(q==='itw'&&!k.itw){k.it=give(W,k);k.itn=k.it==='fizz3'?3:1;say(W,'got',k)}}
  if(k.rk>0){/* strapped to a firework: it follows the road by itself */k.rk=Math.max(0,k.rk-h);const q=at(T,k.u+13,clamp(k.e*.6,-3,3)),t=wrap(Math.atan2(q[1]-k.z,q[0]-k.x)-k.a);k.a+=clamp(t*6,-3,3)*h;k.v+=(VM*1.62-k.v)*Math.min(1,5*h);k.l*=.9;k.s=clamp(t*2,-1,1);if(!k.rk)k.bo=.7}
  else if(k.sp>0){k.v*=Math.exp(-1.6*h);k.l*=Math.exp(-3*h);k.s=0}
  else{const press=I.d&&!k.btn;/* a hop, and a slide if you are turning */if(press){if(k.air&&!k.tr&&k.y-k.gy>.25){k.tr=1;say(W,'trick',k)}else if(!k.air){k.vy=4.6;k.air=1;k.hop=1;say(W,'hop',k)}}
    if(I.d&&!k.dr&&!k.air&&Math.abs(x)>.28&&k.v>12&&!off){k.dr=Math.sign(x);k.dc=0;say(W,'drift',k)}
    if(k.dr&&(!I.d||k.v<9||off)){const c=k.dc;k.dr=0;k.dc=0;if(!I.d&&c>=.75){const lv=c>=2.5?3:c>=1.5?2:1;k.bo=Math.max(k.bo,[0,.6,1.05,1.7][lv]);say(W,'mini',k,lv)}}
    const top=VM*(.955+C[0]*.015)*(1+.0045*k.co)*(k.sk||1)*(off?k.bo>0?.9:.56:1)*(k.bo>0?1.33:1)*(k.dr?.975:1)*(1-.05*Math.abs(x)*(k.dr?0:1)),ac=(11+C[1]*1.9)*(k.bo>0?3.4:1);
    if(g>0){if(k.v<top)k.v+=Math.min(top-k.v,ac*(1.12-k.v/(top*1.04))*h+.4*h);else k.v-=Math.min(k.v-top,(off?34:12)*h)}else if(g<0)k.v=k.v>.5?Math.max(0,k.v-34*h):Math.max(-7,k.v-12*h);else k.v-=Math.sign(k.v)*Math.min(Math.abs(k.v),(k.bo>0?0:9)*h);
    k.s+=(x-k.s)*Math.min(1,(Math.abs(x)<Math.abs(k.s)?13:9)*h);const f=clamp(k.v/9,-1,1),hd=.86+C[2]*.05;
    if(k.dr){k.a+=k.dr*(1.0+k.dr*k.s*.72)*hd*h*(k.air?.5:1);if(!k.air)k.dc+=h*(.62+Math.max(0,k.dr*k.s)*.62);k.l+=(-k.dr*5.2-k.l)*Math.min(1,4*h)}
    else{k.a+=k.s*lerp(2.35,1.3,clamp(k.v/VM,0,1))*hd*f*(k.air?.55:1)*(ice?.82:1)*h;k.l+=(-k.s*k.v*(ice?.17:.035)-k.l)*Math.min(1,(ice?1.6:7)*h)}
    /* a hand round the bends on Easy, for people only: never enough to get round by itself */if(k.hum&&W.lvl==='easy'&&k.v>10&&!k.dr&&!off)k.a+=kAt(T,k.u+k.v*.14)*k.v*.34*h*(Math.abs(wrap(k.a-n))<.6?1:0);
    if(I.i&&!k.ib)useItem(W,k,I.b||0);k.ib=I.i?1:0;k.btn=I.d?1:0}
  const ca=Math.cos(k.a),sa=Math.sin(k.a);k.x+=(ca*k.v-sa*k.l)*h;k.z+=(sa*k.v+ca*k.l)*h;locate(T,k);
  /* the barrier */const m=T.edge-1;if(Math.abs(k.e)>m){const s=Math.sign(k.e),q=T.an[k.i],nx=-Math.sin(q)*s,nz=Math.cos(q)*s,o=Math.abs(k.e)-m;k.x-=nx*o;k.z-=nz*o;const vx=ca*k.v-sa*k.l,vz=sa*k.v+ca*k.l,vn=vx*nx+vz*nz;if(vn>0){const t=wrap(k.a-(q+(Math.cos(k.a-q)<0?Math.PI:0)));k.a-=t*Math.min(1,.16+vn*.012);k.v*=1-Math.min(.45,vn*.022);k.l=0;if(vn>4&&!(k.cd>0)){k.cd=.35;say(W,'wall',k,vn)}if(vn>9){k.dr=0;k.dc=0}}k.e=s*m}
  /* up and down */const gy=ground(T,k.u);if(k.air){k.vy-=GRAV*h;k.y+=k.vy*h;if(k.y<=gy){const v=-k.vy;k.y=gy;k.air=0;k.vy=0;if(k.tr){k.bo=Math.max(k.bo,.9);say(W,'trickboost',k)}if(!k.hop||v>7)say(W,'land',k,v);k.tr=0;k.hop=0}}
  else{const s=(gy-k.gy)/h;if(k.y+(k.vy-GRAV*h)*h>gy+.03&&k.v>14&&k.vy>1.5){k.air=1;k.hop=0;k.y+=k.vy*h;say(W,'fly',k)}else{k.vy=clamp(s,-20,12);k.y=gy}}k.gy=gy;
  if(!k.air&&!k.rk)for(const p of T.pads)if(Math.abs(du(T,k.u,p.u))<2.4&&Math.abs(k.e-p.e)<2.6&&k.bo<.8){k.bo=1;k.v=Math.max(k.v,VM*.9);say(W,'pad',k)}
  if(k.y-gy<2.2){if(!k.it&&!k.itw&&!k.fin)for(let i=0;i<W.bx.length;i++){const b=T.bx[i];if(!W.bx[i]&&(b.x-k.x)**2+(b.z-k.z)**2<3.8){k.itw=1.15;send(W,{k:'box',n:k.n,i});break}}
    for(let i=0;i<W.co.length;i++){const b=T.co[i];if(!W.co[i]&&(b.x-k.x)**2+(b.z-k.z)**2<3.2){k.co=Math.min(10,k.co+1);if(k.hum)k.cg=(k.cg||0)+1;send(W,{k:'coin',n:k.n,i})}}}
  k.lt+=h;const lp=Math.floor(k.pr/T.L);if(k.pr<0)k.lt=0;if(!k.fin&&lp>k.lap){k.lap=lp;const t=k.lt;k.lt=0;if(!k.best||t<k.best)k.best=t;if(lp>=LAPS){k.ft=W.t;k.fin=1+W.K.filter(o=>o!==k&&o.fin&&(o.ft<=k.ft)).length;say(W,'fin',k)}else say(W,'lap',k)}
  k.ww=Math.cos(k.a-T.an[k.i])<-.3&&k.v>4?(k.ww||0)+h:0}
/* the computer drivers: a spot down the road, the inside of bends, round trouble; they slide and throw things by the same rules as you */
const LVK={easy:.825,normal:.945,hard:.995,best:1};
function robot(W,k,l,h){const T=W.T,I={x:0,g:1,d:0,i:0,b:0},v=Math.max(6,k.v),look=9+v*.42;const k1=(kAt(T,k.u+look)+kAt(T,k.u+look+7)+kAt(T,k.u+look+14))/3;
  let o=clamp(k1*170,-1,1)*(T.w-2.6)*(l==='easy'?.35:.72)+k.lane*(1.9+Math.sin(W.t*.4+k.n*2)*1.1);
  /* go and get a box when there is nothing in the slot, and coins when they are handy */if(!k.it&&!k.itw)for(let i=0;i<W.bx.length;i++){if(W.bx[i])continue;const d=du(T,T.bx[i].u,k.u);if(d>4&&d<34&&Math.abs(T.bx[i].e-k.e)<3.4){o=T.bx[i].e;break}}
  for(const p of W.pr)if(p.k==='marbles'){const d=du(T,p.u,k.u);if(d>1&&d<26&&Math.abs(p.e-o)<2.3&&(l!=='easy'||p.id%2))o=p.e+(p.e>0?-3.6:3.6)}
  for(const b of W.K){if(b===k)continue;const d=du(T,b.u,k.u);if(d>1&&d<11&&b.v<k.v+1&&Math.abs(b.e-o)<1.9)o=b.e+(b.e>k.e?-2.8:2.8)}
  o=clamp(o,-T.w+1.4,T.w-1.4);const q=at(T,k.u+look,o),da=wrap(Math.atan2(q[1]-k.z,q[0]-k.x)-k.a);I.x=clamp(da*2.7,-1,1);
  /* slide round the long bends */let bend=0;for(let d=6;d<34;d+=7)bend+=kAt(T,k.u+d)/4;if(k.dr)I.d=k.dr*bend>.012&&k.dr*da>-.22&&!(k.dc>2.6)?1:0;else if(Math.abs(bend)>.026&&v>17&&!k.air&&l!=='easy'&&Math.sign(da)===Math.sign(bend)&&Math.abs(da)>.1&&(k.n*7+Math.floor(W.t/5))%(l==='normal'?3:5)){I.d=1;I.x=Math.sign(bend)*Math.max(.4,Math.abs(I.x))}
  if(k.air&&!k.hop&&k.vy>0&&l!=='easy'&&k.n%2)I.d=k.btn?0:1;
  if(Math.abs(da)>.62&&v>17)I.g=0;if(Math.abs(da)>1.3&&v>9)I.g=-1;
  /* throwing things: they wait a bit, and look first */if(k.it&&!k.itw){k.think+=h;const A=order(W),pl=A.indexOf(k),f=A[pl-1],b=A[pl+1],df=f?du(T,f.u,k.u):99,db=b?du(T,k.u,b.u):99;if(k.think>(l==='easy'?2.6:1.1)+(k.n%3)*.7){const it=k.it;if(it.slice(0,4)==='fizz')I.i=Math.abs(k1)<.012&&Math.abs(da)<.2?1:0;else if(it==='pie'){if(df>5&&df<30&&Math.abs(wrap(Math.atan2(f.z-k.z,f.x-k.x)-k.a))<.12)I.i=1;else if(db<12&&k.think>5){I.i=1;I.b=1}}else if(it==='marbles')I.i=db<22||k.think>7?1:0;else if(it==='horn')I.i=W.K.some(o=>o!==k&&hyp(o.x-k.x,o.z-k.z)<11)||k.think>14?1:0;else I.i=1;if(k.ib)I.i=0;if(I.i)k.think=0}}
  return I}
/* how fast a computer driver may go: by level, and a little less when well ahead of the people, a little more when well behind */
function skill(W,k,l){let s=LVK[l]||.94;const H=W.K.filter(o=>o.hum&&!o.fin);if(H.length&&l!=='best'){const d=k.pr-Math.max(...H.map(o=>o.pr));if(d>35)s*=1-clamp((d-35)/420,0,l==='easy'?.12:l==='normal'?.075:.035);if(d<-45)s*=1+clamp((-d-45)/600,0,l==='hard'?.06:.045)}return s*(1+((k.n*5)%8-3.5)*.0042)}
function step(W,h,In){W.t+=h;const T=W.T;for(const A of[W.bx,W.co])for(let i=0;i<A.length;i++)if(A[i]>0)A[i]=Math.max(0,A[i]-h);
  if(W.t<0){/* holding GO just before the lights go out is a flying start */for(const k of W.K)if(k.hum&&W.own(k)){const g=In[k.n]&&In[k.n].g>0;k.rev=g?(k.rev||0)+h:0}return}
  if(!W.off){W.off=1;say(W,'go');for(const k of W.K)if(W.own(k)){if(k.hum){if(k.rev>.15&&k.rev<1.25){k.bo=1.1;k.v=9;say(W,'flying',k)}}else if(k.n%3===0&&W.lvl!=='easy')k.bo=.6}}
  for(const k of W.K){if(!W.own(k))continue;const bot=!k.hum||k.fin||k.gone;/* gone: somebody who left the race, driven on by another phone */let I=In[k.n];if(bot){k.sk=k.hum?.9:skill(W,k,W.lvl);I=robot(W,k,k.hum?'normal':W.lvl,h);if(k.fin)I.i=0}else k.sk=1;drive(W,k,I||{x:0,g:0},h)}
  /* karts into each other: the light one gives way */for(let i=0;i<W.K.length;i++)for(let j=i+1;j<W.K.length;j++){const a=W.K[i],b=W.K[j],oa=W.own(a),ob=W.own(b);if(!oa&&!ob)continue;const dx=b.x-a.x,dz=b.z-a.z,d=hyp(dx,dz)||.01;if(d>1.95||Math.abs(a.y-b.y)>1.5)continue;if(a.rk>0&&ob&&b.rk<=0)hurt(W,b,1.1,a.n);if(b.rk>0&&oa&&a.rk<=0)hurt(W,a,1.1,b.n);
    const wa=CAST[a.who].s[3]+3,wb=CAST[b.who].s[3]+3,nx=dx/d,nz=dz/d,o=1.95-d;if(oa){a.x-=nx*o*wb/(wa+wb);a.z-=nz*o*wb/(wa+wb)}if(ob){b.x+=nx*o*wa/(wa+wb);b.z+=nz*o*wa/(wa+wb)}const side=c=>-Math.sin(c.a)*nx+Math.cos(c.a)*nz;if(oa)a.l-=side(a)*3.2*wb/(wa+wb);if(ob)b.l+=side(b)*3.2*wa/(wa+wb);const fa=(Math.cos(a.a)*nx+Math.sin(a.a)*nz);if(oa&&fa>.6&&a.v>b.v)a.v=lerp(a.v,b.v,.3);if(ob&&fa<-.6&&b.v>a.v)b.v=lerp(b.v,a.v,.3);if(!(a.cd>0)&&!(b.cd>0)){a.cd=b.cd=.3;say(W,'bump',a,b)}}
  /* what is flying, rolling or lying about */for(const p of W.pr.slice()){p.t+=h;const mine=W.own(W.K[p.n]);
    if(p.k==='pie'){let tg=null,bd=26;for(const k of W.K){if(k.n===p.n)continue;const dx=k.x-p.x,dz=k.z-p.z,d=hyp(dx,dz);if(d<bd&&Math.abs(wrap(Math.atan2(dz,dx)-p.a))<.42){bd=d;tg=k}}if(tg)p.a+=clamp(wrap(Math.atan2(tg.z-p.z,tg.x-p.x)-p.a),-1.1*h,1.1*h);else{/* it bends a little with the road */p.a+=clamp(wrap(T.an[ix(T,p.u+10)]-p.a),-.55*h,.55*h)}p.x+=Math.cos(p.a)*p.v*h;p.z+=Math.sin(p.a)*p.v*h}
    else if(p.k==='goose'){const g=W.K[p.tg],d=g?du(T,g.u,p.u):99;if(g&&!g.fin&&d>-3&&d<16){const a=Math.atan2(g.z-p.z,g.x-p.x);p.a+=clamp(wrap(a-p.a),-7*h,7*h)}else{const q=at(T,p.u+9,clamp(p.e*.5,-4,4));p.a+=clamp(wrap(Math.atan2(q[1]-p.z,q[0]-p.x)-p.a),-6*h,6*h)}p.x+=Math.cos(p.a)*p.v*h;p.z+=Math.sin(p.a)*p.v*h}
    if(p.k!=='marbles'||!p.set){p.set=1;p.pr=0;locate(T,p,p.k==='marbles');p.y=ground(T,p.u)}
    let dead=p.k==='pie'?p.t>3.2||Math.abs(p.e)>T.edge-.4:p.k==='goose'?p.t>13:p.t>45;
    for(const k of W.K){if(!W.own(k)||k.sp>0||k.y-p.y>1.6)continue;if(k.n===p.n&&p.t<(p.k==='marbles'?1.2:9))continue;if(p.k==='goose'&&p.tg>=0&&k.n!==p.tg)continue;if((k.x-p.x)**2+(k.z-p.z)**2<(p.k==='marbles'?3.1:3.8)){if(k.rk>0||k.inv>0&&p.k==='marbles')continue;hurt(W,k,p.k==='goose'?1.25:1.1,p.n);k.how=p.k;send(W,{k:'gone',n:k.n,i:p.id,h:1});dead=0;break}}
    if(dead&&mine&&W.pr.includes(p))send(W,{k:'gone',n:p.n,i:p.id});else if(p.t>60)W.pr=W.pr.filter(q=>q!==p)}
  if(!W.over&&W.K.every(k=>k.fin||!k.hum)&&W.K.some(k=>k.hum))W.over=W.t}
if(typeof module!=='undefined')module.exports={TRACKS,CUPS,CAST,ITEMS,track,at,ground,newRace,step,robot,drive,order,placeOf,kAt,du,VM,LAPS,LVK,ix,wrap,clamp};
