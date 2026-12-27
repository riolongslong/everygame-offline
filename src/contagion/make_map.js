/* The world for Contagion: real borders from Natural Earth (public domain), through the npm packages world-atlas, topojson-client and topojson-simplify.
   node src/contagion/make_map.js <folder with those packages in node_modules>   writes a1_map.js. Facts about each country are in countries.txt.
   Map units: 2000 wide, Miller projection, 83.7 north to 56 south. */
const fs=require('fs'),path=require('path'),N=path.resolve(process.argv[2]||'.','node_modules')+'/',T=require(N+'topojson-client'),Q=require(N+'topojson-simplify');
let W=JSON.parse(fs.readFileSync(N+'world-atlas/countries-50m.json'));const C=W.objects.countries.geometries,nm=g=>g.properties.name;
const X=l=>(l+180)/360*2000,m=f=>1.25*Math.log(Math.tan(Math.PI/4+.4*f*Math.PI/180)),TOP=m(83.7),Y=f=>(TOP-m(f))*2000/(2*Math.PI);
const rows=fs.readFileSync(__dirname+'/countries.txt','utf8').split('\n').filter(l=>l&&l[0]!=='#').map(l=>l.split('|'));
/* small places that belong to a neighbour on this map */
const INTO={'N. Cyprus':'Cyprus','Somaliland':'Somalia','Hong Kong':'China','Macao':'China','Åland':'Finland','Siachen Glacier':'India'},SKIP=/Antarc|Heard|S\. Geo/;
W=Q.presimplify(W);W=Q.simplify(W,+process.argv[3]||.012);W=Q.filter(W,Q.filterWeight(W,.004));
const G=W.objects.countries.geometries,want=rows.map(r=>r[0]),of=n=>G.filter(g=>nm(g)===n||INTO[nm(g)]===n);
/* a shape over the date line is cut in two, one piece at each edge of the map */
const halves=q=>{const wrap=q.some((p,i)=>i&&Math.abs(p[0]-q[i-1][0])>180);if(!wrap)return[q];let o=0;const u=q.map((p,i)=>{if(i){const d=p[0]-q[i-1][0];if(d>180)o-=360;if(d<-180)o+=360}return[p[0]+o,p[1]]});return[-360,0,360].map(s=>u.map(p=>[Math.max(-180,Math.min(180,p[0]+s)),p[1]])).filter(h=>{const x=h.map(p=>p[0]);return Math.max(...x)-Math.min(...x)>.2})};
const ring=r=>{let out=[],px=0,py=0;r.forEach(([a,b],i)=>{const x=Math.round(X(a)*10),y=Math.round(Y(Math.max(-56,b))*10);if(i&&x===px&&y===py)return;out.push(i?[x-px,y-py]:[x,y]);px=x;py=y});return out.length<4?null:out};
const area=r0=>{let s=0;const r=halves(r0)[0]||r0;for(let i=0,j=r.length-1;i<r.length;j=i++)s+=(X(r[j][0])*Y(r[i][1])-X(r[i][0])*Y(r[j][1]));return Math.abs(s/2)};
const enc=rs=>rs.filter(Boolean).map(r=>{const p=r.slice(0,-1);return p[0].join(',')+'l'+p.slice(1).map(q=>q[0]+(q[1]<0?'':' ')+q[1]).join(' ')}).join('z');
const miss=[],L=rows.map(r=>{const g=of(r[0]);if(!g.length){miss.push(r[0]);return null}const geo=T.merge(W,g),P=geo.coordinates.flatMap(q=>{const h=halves(q[0]);return h.length===1&&h[0]===q[0]?[q]:h.map(x=>[x])}).sort((a,b)=>area(b[0])-area(a[0]));
  /* the middle of the biggest piece; a point well inside it, tried on a grid */
  const big=P[0],xs=big[0].map(p=>X(p[0])),ys=big[0].map(p=>Y(p[1])),box=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];const R=big.map(q=>q.map(p=>[X(p[0]),Y(p[1])]));let best=-1,at=[(box[0]+box[2])/2,(box[1]+box[3])/2];
  const ins=(x,y)=>{let c=false;for(const q of R)for(let i=0,j=q.length-1;i<q.length;j=i++)if(q[i][1]>y!==q[j][1]>y&&x<(q[j][0]-q[i][0])*(y-q[i][1])/(q[j][1]-q[i][1])+q[i][0])c=!c;return c};
  for(let i=1;i<24;i++)for(let j=1;j<24;j++){const x=box[0]+(box[2]-box[0])*i/24,y=box[1]+(box[3]-box[1])*j/24;if(!ins(x,y))continue;let d=1e9;for(const q of R)for(const p of q)d=Math.min(d,(p[0]-x)**2+(p[1]-y)**2);if(d>best){best=d;at=[x,y]}}
  return{n:r[1]||r[0],p:+r[2],w:+r[3],c:r[4],h:r[5]||'',at:at.map(v=>Math.round(v)),a:Math.max(1,Math.round(P.reduce((s,q)=>s+area(q[0]),0))),d:enc(P.flatMap(q=>q.flatMap(halves).map(ring)))}});
if(miss.length)throw Error('missing '+miss);
/* who shares a land border */
const nb=T.neighbors(G),idx=G.map(g=>want.indexOf(INTO[nm(g)]||nm(g)));L.forEach((c,i)=>{c.b=[]});nb.forEach((a,i)=>a.forEach(j=>{const p=idx[i],q=idx[j];if(p>=0&&q>=0&&p!==q&&!L[p].b.includes(q))L[p].b.push(q)}));
const LOCK='Afghanistan,Armenia,Austria,Azerbaijan,Belarus,Bhutan,Bolivia,Botswana,Burkina Faso,Burundi,Central African Republic,Chad,Czechia,Ethiopia,Hungary,Kazakhstan,Kosovo,Kyrgyzstan,Laos,Lesotho,Luxembourg,North Macedonia,Malawi,Mali,Moldova,Mongolia,Nepal,Niger,Paraguay,Rwanda,Serbia,Slovakia,South Sudan,Switzerland,Tajikistan,Turkmenistan,Uganda,Uzbekistan,Zambia,Zimbabwe,Eswatini'.split(',');
LOCK.forEach(n=>{if(!L.some(c=>c.n===n))throw Error('landlocked? '+n)});
const rest=G.map((g,i)=>[g,i]).filter(([g,i])=>idx[i]<0&&!SKIP.test(nm(g))&&!(INTO[nm(g)])).map(([g])=>g),RP=T.merge(W,rest).coordinates;
const H=Math.round(Y(-56));
const out='/* made by src/contagion/make_map.js: do not edit. Borders: Natural Earth, public domain.\n   n name, p people in millions, w wealth, c climate, h hubs, at a point inside, a size, k 1 landlocked, b neighbours, d outline (tenths of a unit) */\nconst MAPW=2000,MAPH='+H+',LANDS=['+L.map(c=>JSON.stringify(Object.assign({n:c.n,p:c.p,w:c.w,c:c.c,h:c.h,at:c.at,a:c.a,k:LOCK.includes(c.n)?1:0,b:c.b,d:c.d}))).join(',\n')+'],\n/* little islands with nobody in the game on them */SPECKS='+JSON.stringify(enc(RP.flatMap(q=>q.flatMap(halves).map(ring))))+';\n';
fs.writeFileSync(__dirname+'/a1_map.js',out);console.log(L.length,'countries',Math.round(out.length/1024)+' KB',H,'high; people',L.reduce((s,c)=>s+c.p,0),'no land border:',L.filter(c=>!c.b.length).length);
