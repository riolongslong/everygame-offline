/* ---------- the ship ---------- */
const ROOMS=[['Galley',950,100,500,380,'#3a4a6b'],['Gun Deck',1650,120,300,260,'#3d3f5c'],['Bridge',2050,450,260,300,'#2f4a6a'],['Air Garden',1500,520,240,200,'#2f5a5a'],
 ['Shield Room',1650,900,300,260,'#3b4a63'],['Office',1180,620,280,240,'#4a4a62'],['Cargo Hold',900,950,400,380,'#4b4236'],['Fuse Room',520,880,280,260,'#41463a'],
 ['Port Engine',120,880,300,300,'#4a3d3d'],['Core',60,480,260,320,'#3d3550'],['Star Engine',120,100,300,300,'#4a3d3d'],['Sick Bay',560,380,260,240,'#2f5060']];
const HALLS=[[420,230,530,90],[1450,200,200,90],[1850,380,90,520],[1850,560,200,90],[1740,580,110,90],[1200,480,90,140],[1040,480,90,470],[1300,1000,350,90],[800,1000,100,90],[420,1000,100,90],[180,400,90,80],[180,800,90,80],[640,320,90,60]];
const RECTS=[...ROOMS.map(r=>[r[1],r[2],r[3],r[4]]),...HALLS];
const NODES=[[1200,290],[1800,250],[2180,600],[1620,620],[1800,1030],[1320,740],[1100,1140],[660,1010],[270,1030],[190,640],[270,250],[690,500],[685,275],[1895,420],[1895,605],[1895,960],[1245,550],[1085,700],[225,440],[225,840],[1085,420],[1350,1045]];
const EDGES=[[0,12],[12,10],[12,11],[0,1],[1,13],[13,14],[14,2],[14,3],[14,15],[15,4],[0,16],[16,5],[0,20],[20,17],[17,6],[6,21],[21,4],[6,7],[7,8],[8,19],[19,9],[9,18],[18,10]];
const STATIONS=[['Fix wiring','Fuse Room',600,930,'wires'],['Fix wiring','Galley',1010,150,'wires'],['Fix wiring','Bridge',2260,500,'wires'],['Clock in','Office',1420,820,'card'],
 ['Fuel engine','Star Engine',200,330,'fuel'],['Fuel engine','Port Engine',200,1120,'fuel'],['Shoot space junk','Gun Deck',1880,180,'rocks'],['Wake the core','Core',110,640,'seq'],
 ['Copy the logs','Bridge',2150,700,'download'],['Copy the logs','Galley',1390,420,'download'],['Fill oxygen','Air Garden',1690,560,'fuel'],['Tune the shields','Shield Room',1900,1100,'seq'],
 ['Empty rubbish','Cargo Hold',960,1280,'card'],['Health scan','Sick Bay',700,560,'download'],['Fix wiring','Cargo Hold',1250,1000,'wires'],['Shoot space junk','Gun Deck',1700,330,'rocks']];
const VENTS=[[620,1080,'Fuse Room',[3]],[760,440,'Sick Bay',[0]],[120,560,'Core',[2]],[320,160,'Star Engine',[1]],[1990,700,'Bridge',[5]],[1880,1120,'Shield Room',[4]]];
// pairs: Fuse Room<->Sick Bay, Core<->Star Engine, Bridge<->Shield Room
VENTS[0][3]=[1];VENTS[1][3]=[0];VENTS[2][3]=[3];VENTS[3][3]=[2];VENTS[4][3]=[5];VENTS[5][3]=[4];
const CREW=[['Red','#e5383b'],['Blue','#3b6fe5'],['Lime','#62d84e'],['Pink','#f46fb8'],['Orange','#f59b23'],['Yellow','#f3d23a'],['Cyan','#3ad8d8'],['Purple','#8a4fe5']];
function in0(x,y){return RECTS.some(r=>x>=r[0]&&x<=r[0]+r[2]&&y>=r[1]&&y<=r[1]+r[3])}
function inRect(x,y,m){return in0(x,y)&&in0(x+m,y)&&in0(x-m,y)&&in0(x,y+m)&&in0(x,y-m)&&in0(x+m*.7,y+m*.7)&&in0(x-m*.7,y+m*.7)&&in0(x+m*.7,y-m*.7)&&in0(x-m*.7,y-m*.7)}
function walk(x,y){return inRect(x,y,16)}
function roomAt(x,y){const r=ROOMS.find(r=>x>=r[1]&&x<=r[1]+r[3]&&y>=r[2]&&y<=r[2]+r[4]);if(r)return r[0];const h=HALLS.findIndex(r=>x>=r[0]&&x<=r[0]+r[2]&&y>=r[1]&&y<=r[1]+r[3]);return h<0?'north corridor':HALLN[h]}
/* corridors have names, so people can say where they saw you */
const HALLN=['north corridor','gun corridor','bridge corridor','bridge corridor','garden corridor','office corridor','middle corridor','south corridor','cargo corridor','port corridor','core corridor','core corridor','north corridor'],isHall=r=>HALLN.includes(r)
function lineOK(a,b,c,d){const n=Math.ceil(dist(a,b,c,d)/14);for(let i=0;i<=n;i++){const t=i/n;if(!inRect(lerp(a,c,t),lerp(b,d,t),12))return false}return true}
const ADJ=NODES.map(()=>[]);EDGES.forEach(([a,b])=>{const w=dist(...NODES[a],...NODES[b]);ADJ[a].push([b,w]);ADJ[b].push([a,w])});
function nearNode(x,y){let best=-1,bd=1e9;NODES.forEach((n,i)=>{const d=dist(x,y,...n);if(d<bd&&lineOK(x,y,...n)){bd=d;best=i}});if(best<0)NODES.forEach((n,i)=>{const d=dist(x,y,...n);if(d<bd){bd=d;best=i}});return best}
function route(x,y,tx,ty){if(lineOK(x,y,tx,ty))return[[tx,ty]];const s=nearNode(x,y),t=nearNode(tx,ty);const D=NODES.map(()=>1e9),P=NODES.map(()=>-1),Q=new Set(NODES.map((_,i)=>i));D[s]=0;
  while(Q.size){let u=-1;for(const q of Q)if(u<0||D[q]<D[u])u=q;Q.delete(u);if(u===t)break;for(const[v,w]of ADJ[u])if(D[u]+w<D[v]){D[v]=D[u]+w;P[v]=u}}
  const path=[];for(let v=t;v>=0;v=P[v]){path.unshift(NODES[v]);if(v===s)break}path.push([tx,ty]);return path}
