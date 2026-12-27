/* Contagion: the rules, with no page code. S is the whole game as plain data; step(S) is one day. What happened is left in S.log for the screen (news, planes, bubbles).
   Chance comes only from rnd(S), so the same seed and the same choices give the same game. */
const rnd=S=>{S.r=S.r+0x6D2B79F5|0;let t=Math.imul(S.r^S.r>>>15,1|S.r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let CURE=1.35;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,POP=LANDS.map(c=>Math.round(c.p*1e6)),WORLD=POP.reduce((a,b)=>a+b,0),dist=(a,b)=>Math.hypot(LANDS[a].at[0]-LANDS[b].at[0],LANDS[a].at[1]-LANDS[b].at[1]);
/* ---- routes: big airports fly to each other, everybody else to the nearest two; ships the same ---- */
const AIR=[],SEA=[];(()=>{const hub=k=>LANDS.map((c,i)=>i).filter(i=>LANDS[i].h.includes(k)),near=(i,L,n)=>L.filter(j=>j!==i).sort((a,b)=>dist(i,a)-dist(i,b)).slice(0,n);
  const net=(L,R,k,all)=>{const seen={};const add=(a,b,w)=>{const q=a<b?a+'_'+b:b+'_'+a;if(a===b||seen[q])return;seen[q]=1;R.push([a,b,w])};
    L.forEach((i,n)=>{near(i,L,2).forEach(j=>add(i,j,1));/* and some long ones, spread evenly round the list */for(let q=1;q<=3;q++)add(i,L[(n*7+q*(k===1?11:9)+q)%L.length],1)});
    all.forEach(i=>{if(!L.includes(i))near(i,L,2).forEach((j,q)=>add(i,j,q?.35:.6))})};
  net(hub('A'),AIR,1,LANDS.map((c,i)=>i));net(hub('S'),SEA,2,LANDS.map((c,i)=>i).filter(i=>!LANDS[i].k))})();
const ALIVE=(S,i)=>POP[i]-S.C[i].d,HEAL=(S,i)=>Math.max(0,POP[i]-S.C[i].d-S.C[i].i);
/* ---- the disease as it stands: its own nature plus everything bought ---- */
function stats(S){if(S._k===S.ver&&S._s)return S._s;const t={inf:4,sev:0,let:0,air:1,sea:1,land:1,hot:.42,cold:.38,dry:.42,med:0,hide:0,need:1,slow:0},Z=DZ[S.dz];
  for(const k in Z.m)t[k]+=Z.m[k];for(const id in S.own){const f=UP[id][6];for(const k in f)if(k!=='back')t[k]+=f[k]}
  t.air=Math.max(.15,t.air);t.sea=Math.max(.15,t.sea);t.land=Math.max(.2,t.land);t.slow=Math.min(.8,t.slow);t.hide=clamp(t.hide,-.4,.85);t.inf=Math.max(1,t.inf);
  Object.defineProperty(S,'_s',{value:t,writable:true,configurable:true,enumerable:false});Object.defineProperty(S,'_k',{value:S.ver,writable:true,configurable:true,enumerable:false});return t}
/* how well it does in one country, 0 to about 1.1 */
function fit(S,i){const t=stats(S),L=LANDS[i],on=S.fx.harden>S.day;const cl=S.fx.freeze>S.day?t.cold:L.c==='h'?t.hot:L.c==='c'?t.cold:L.c==='a'?t.dry:1;const m=[1,.86,.62,.42][L.w]+[0,.3,.8,1][L.w]*t.med;return Math.min(1.12,on?Math.max(.95,cl):Math.max(.12,cl))*(on?1:clamp(m,.2,1.12))}
const cost=(S,id)=>{const u=UP[id],Z=DZ[S.dz];let n=0;for(const k in S.own)if(UP[k][0]===u[0]&&!S.free[k])n++;return Math.max(1,Math.round((u[4]+n*.55)*((Z.x||{})[u[0]]||1)))};
const opened=(S,id)=>{const q=UP[id][5];if(!q.length)return true;return q[0]==='+'?q.slice(1).every(k=>S.own[k]):q.some(k=>S.own[k])};
function buy(S,id,free){if(S.over||S.own[id]||!opened(S,id)&&!free)return false;const c=free?0:cost(S,id);if(S.pts<c)return false;S.pts-=c;S.own[id]=1;S.paid[id]=c;if(free)S.free[id]=1;S.ver++;const b=UP[id][6].back;if(b&&!S.used[id]){S.used[id]=1;S.cure=Math.max(0,S.cure-b*(S.cure>0?1:0));if(S.noticed)news(S,'shuffle','Laboratories report the disease has changed shape',2)}return true}
/* what would be cut off if this went; empty if it can go */
function holds(S,id){const left=Object.assign({},S.own);delete left[id];/* everything still owned must be reachable from the start of its tree */const ok={};let more=true;while(more){more=false;for(const k in left)if(!ok[k]){const q=UP[k][5];if(!q.length||S.free[k]||(q[0]==='+'?q.slice(1).every(x=>ok[x]):q.some(x=>ok[x]))){ok[k]=1;more=true}}}return Object.keys(left).filter(k=>!ok[k])}
const refund=(S,id)=>Math.floor((S.paid[id]||0)*DZ[S.dz].back);
function undo(S,id){if(S.over||!S.own[id]||holds(S,id).length)return false;S.pts+=refund(S,id);delete S.own[id];delete S.paid[id];delete S.free[id];S.ver++;return true}
/* ---- a new game ---- */
function make(o){const S={v:1,dz:o.dz,name:String(o.name||'').slice(0,18)||DZ[o.dz].n,lvl:o.lvl||'normal',at:o.at,day:0,r:(o.seed==null?Math.random()*2**31:o.seed)|0,ver:1,pts:LV[o.lvl||'normal'].start,got:0,own:{},paid:{},free:{},used:{},C:LANDS.map(()=>({i:0,d:0,al:0,m:0})),cure:0,rate:0,noticed:false,nt:0,step:0,dstep:0,bub:[],bid:0,ab:{n:0,at:0},fx:{harden:0,quiet:0,fog:0,over:0,freeze:0,busy:0},over:null,log:[],hist:[],tally:{tap:0,land:0},ev:60};
  const seeds=[o.at];if(o.dz==='starspore')while(seeds.length<3){const j=Math.floor(rnd(S)*LANDS.length);if(!seeds.includes(j)&&POP[j]>4e6)seeds.push(j)}
  seeds.forEach(j=>{S.C[j].i=Math.min(POP[j]*.01,60);S.C[j].m=1});S.tally.land=seeds.length;news(S,'start',`${S.name} appears in ${LANDS[o.at].n}. Nobody has noticed`,0);if(DZ[o.dz].known){S.noticed=true;S.nt=1;news(S,'found',o.dz==='rustmite'?'Stolen blueprints found: work on a cure has already begun':'Strange objects seen falling from the sky',3)}return S}
/* news: kind, words, how big (0 small to 3 headline), country */
function news(S,k,t,big,c){S.log.push({k:'news',n:k,t,big:big||0,c:c==null?-1:c,day:S.day})}
function pay(S,n){n*=LV[S.lvl].pay*(DZ[S.dz].pay||1);S.frac=(S.frac||0)+n;const g=Math.floor(S.frac);S.frac-=g;S.pts+=g;S.got+=g;return g}
/* bubbles: k 'new' a country just reached, 'cure' research to break up, 'gift' a lucky find. They go by themselves after a while */
function bubble(S,k,c,n){if(S.bub.length>9)S.bub.shift();S.bub.push({id:++S.bid,k,c,n,t:S.day+(k==='cure'?16:26)})}
function pop(S,id){const i=S.bub.findIndex(b=>b.id===id);if(i<0||S.over)return null;const b=S.bub.splice(i,1)[0];S.tally.tap++;if(b.k==='cure'){const g=Math.min(S.cure,1.1);S.cure-=g;return{k:'cure',n:g,p:pay(S,1)}}return{k:b.k,n:pay(S,b.n)}}
function seed(S,j,n,how,from){const C=S.C[j],H=HEAL(S,j);if(H<1)return false;const first=!C.m;C.i+=Math.min(H,Math.max(1,n));if(first){C.m=1;S.tally.land++;S.log.push({k:'reach',c:j,from,how});if(LANDS[j].p>15)bubble(S,'new',j,LANDS[j].p>60?2:1);else pay(S,.25);if(S.tally.land%5===0||LANDS[j].p>100)news(S,'spread',`${S.name} reaches ${LANDS[j].n}`,1,j)}return first}
/* ---- one day ---- */
function step(S){if(S.over)return;S.day++;const t=stats(S),V=LV[S.lvl],over=S.fx.over>S.day?2:1;let I=0,D=0,H=0,res=0,resMax=0,best=0;
  for(let i=0;i<LANDS.length;i++){const c=S.C[i],L=LANDS[i];resMax+=Math.sqrt(L.p)*[.15,.45,1,1.7][L.w];if(!c.i&&!c.d){H+=POP[i];if(!c.fell)res+=Math.sqrt(L.p)*[.15,.45,1,1.7][L.w];continue}
    const al=POP[i]-c.d;if(al<1){c.i=0;c.d=POP[i];D+=c.d;continue}
    const h=Math.max(0,al-c.i),s=c.i/al,f=fit(S,i);
    /* catching it: quick at first, slower as fewer healthy people are left, then the last few all at once */
    if(h>0&&c.i>0){const b=(.03+t.inf*.0066)*f*over*(1-(c.wash?.12:0)-(c.lock?.2:0))*(.9+rnd(S)*.2);let n=b*c.i*(h/al)+(s>.5?al*.012*f*over*(s-.4):0);n=n<1?(rnd(S)<n?1:0):n;c.i+=Math.min(h,n)}
    /* the worse it gets, the more die. Only from half a point of lethality up */
    if(t.let>.4&&c.i>0){let k=c.i*(t.let*.00115)*(1.15-.12*L.w)*(.85+rnd(S)*.3);k=k<1?(rnd(S)<k?1:0):k;k=Math.min(c.i,k);c.i-=k;c.d+=k}
    if(c.i<.5)c.i=0;if(POP[i]-c.d-c.i<1){c.i=Math.max(0,POP[i]-c.d)}
    const dd=c.d/POP[i];I+=c.i;D+=c.d;H+=Math.max(0,POP[i]-c.d-c.i);
    if(!c.fell&&(dd>.32||s>.97&&t.sev>26)){c.fell=1;c.air=c.sea=c.shut=c.lock=0;news(S,'fell',`Order breaks down in ${L.n}`,2,i)}
    if(!c.fell)res+=Math.sqrt(L.p)*[.15,.45,1,1.7][L.w]*Math.max(.05,1-dd*2.4-s*clamp(t.sev/34,.04,.75));
    /* the government: how worried it is, and what it does about it */
    if(S.noticed&&!c.fell){const w=S.fx.quiet>S.day?-.02:(.0016+t.sev*.00042+dd*.05)*(.35+Math.sqrt(s)*1.3)*[.55,.8,1,1.2][L.w]*V.al*(1-t.hide*.45);c.al=clamp(c.al+w,0,1);act(S,i,c)}}
  /* countries still clear of it get worried too, more slowly */
  if(S.noticed){const sh=(I+D)/WORLD;for(let i=0;i<LANDS.length;i++){const c=S.C[i];if(c.m)continue;const w=S.fx.quiet>S.day?-.02:(.0004+t.sev*.00016+sh*.0035+D/WORLD*.03)*[.6,.8,1,1.2][LANDS[i].w]*V.al*(1-t.hide*.45);c.al=clamp(c.al+w,0,1);act(S,i,c)}}
  travel(S,t);
  /* nowhere stays out of reach for ever: driftwood, balloons, bad luck. More so once the world has stopped looking after its borders */
  if(S.day>200&&I>1e6){const fell=S.C.filter(c=>c.fell).length/LANDS.length;S.C.forEach((c,i)=>{if(!c.m&&rnd(S)<(S.day-200)*2e-6*(1+fell*40))seed(S,i,50,'drift',-1)})}
  /* noticed? */
  if(!S.noticed){const sh=I/WORLD;S.nt+=(Math.sqrt(sh)*.11+t.sev*.0011*Math.min(1,I/2e6)+(D>0?.004:0))*(1-t.hide*.8)*V.al;if(S.nt>=1){S.noticed=true;news(S,'found',`Doctors identify a new disease: ${S.name}`,3)}}
  /* the cure */
  const care=!S.noticed?0:clamp(.2+t.sev*.011+I/WORLD*.55+D/WORLD*2.4,0,1)*(S.nt<1?.7:1);let r=S.fx.fog>S.day?0:CURE*V.cure*care*(res/resMax)*(1-t.slow)/t.need;S.rate=r;if(r>0){const was=S.cure;S.cure=Math.min(100,S.cure+r);for(const[p,w]of[[10,'Scientists agree a plan for a cure'],[25,'First cure trials begin'],[50,'Cure half finished, say researchers'],[75,'Cure in final trials'],[90,'Factories ready to make the cure']])if(was<p&&S.cure>=p&&!(S.said||{})[p]){(S.said=S.said||{})[p]=1;news(S,'cure',w,p>=50?3:2)}
    if(rnd(S)<.035+r*.05){const L=LANDS.map((c,i)=>i).filter(i=>LANDS[i].w>1&&!S.C[i].fell);if(L.length)bubble(S,'cure',L[Math.floor(rnd(S)*L.length)],1)}}
  /* points: the first ones come quickly, later ones need far more people */
  const lg=Math.log10(1+I+D)*2.6;while(S.step<lg){S.step++;pay(S,1.3)}const dg=Math.log10(1+D)*1.4;while(S.dstep<dg){S.dstep++;pay(S,1)}
  if(S.day%9===0&&I>1e5)pay(S,.4+(I+D)/WORLD*1.2);
  /* a restless disease changes by itself */
  const Z=DZ[S.dz];if(Z.mut&&I>5e3&&rnd(S)<Z.mut)mutate(S);
  if(rnd(S)<.004&&I>1e6){const L=S.C.map((c,i)=>i).filter(i=>S.C[i].i>1e4);if(L.length)bubble(S,'gift',L[Math.floor(rnd(S)*L.length)],3)}
  S.bub=S.bub.filter(b=>{if(b.t>S.day)return true;if(b.k!=='cure')pay(S,b.n*.5);return false});
  if(--S.ev<=0){S.ev=26+Math.floor(rnd(S)*30);happen(S,I,D)}
  if(S.day%4===0)S.hist.push([S.day,Math.round(I/1e4),Math.round(D/1e4),Math.round(S.cure*10)/10]);
  S.I=I;S.D=D;S.H=H;
  if(H<1&&I+D>0)end(S,true,'all');else if(S.cure>=100)end(S,false,'cure');else if(I<1)end(S,false,'out')}
function end(S,win,why){S.over={win,why,day:S.day};S.score=score(S)}
const score=S=>Math.round((S.over&&S.over.win?9000+Math.max(0,900-S.day)*12+(100-S.cure)*60:((S.I||0)+(S.D||0))/WORLD*8000)*LV[S.lvl].mul);
function act(S,i,c){const L=LANDS[i],say=(k,t)=>{if(L.p>25||L.h&&L.p>8)news(S,k,t,1,i)};
  if(c.al>.2&&!c.wash){c.wash=1;say('wash',`${L.n} tells everyone to wash their hands`)}
  if(c.al>.42&&!c.air){c.air=1;say('air',`${L.n} closes its airports`)}
  if(c.al>.55&&!c.sea&&!L.k){c.sea=1;say('sea',`${L.n} closes its ports`)}
  if(c.al>.68&&!c.shut){c.shut=1;say('shut',`${L.n} shuts its borders`)}
  if(c.al>.82&&!c.lock){c.lock=1;say('lock',`${L.n} orders everyone to stay at home`)}
  if(c.al<.15&&c.wash){c.wash=c.air=c.sea=c.shut=c.lock=0}}
function travel(S,t){const go=(R,k,base,mul,shut,leak)=>{for(const[a,b,w]of R){for(const[p,q]of[[a,b],[b,a]]){const P=S.C[p];if(!P.i)continue;const Q=S.C[q];const s=P.i/Math.max(1,POP[p]-P.d);if(Q.m&&(Q.i>5e4||s<.001))continue;let x=base*mul*w*Math.pow(s,.34)*Math.min(1.5,.55+LANDS[p].p/120);if(P[shut]||Q[shut])x*=leak*Math.min(2,mul);if(S.fx.busy>S.day)x*=1.8;if(rnd(S)<x){S.log.push({k,a:p,b:q});seed(S,q,Math.min(P.i*.02,40+rnd(S)*260),k,p)}}}};
  go(AIR,'air',.026,t.air,'air',.05);go(SEA,'sea',.022,t.sea,'sea',.06);
  for(let p=0;p<LANDS.length;p++){const P=S.C[p];if(!P.i)continue;const s=P.i/Math.max(1,POP[p]-P.d);for(const q of LANDS[p].b){const Q=S.C[q];if(Q.m&&Q.i>5e4)continue;let x=.05*t.land*Math.pow(s,.3);if(P.shut||Q.shut)x*=.1*Math.min(3,t.land);if(rnd(S)<x)seed(S,q,Math.min(P.i*.03,30+rnd(S)*200),'land',p)}}}
function mutate(S){const L=Object.keys(UP).filter(k=>UP[k][0]==='s'&&!S.own[k]&&opened(S,k)&&UP[k][4]<=18);if(!L.length)return null;const id=L[Math.floor(rnd(S)*L.length)];buy(S,id,true);S.log.push({k:'mut',id});news(S,'mut',`${S.name} has changed by itself: ${UP[id][1]}`,2);return id}
/* ---- things that happen in the world ---- */
const EV=[
 ['games',S=>`${pick(S,c=>c.w>1&&c.p>8)} hosts the Grand Games. Planes are full for a month`,S=>{S.fx.busy=S.day+28},1],
 ['fest',S=>`Festival season: millions travel to see family`,S=>{S.fx.busy=S.day+18},1],
 ['fund',S=>`World leaders promise more money for research`,S=>{S.cure=Math.min(97,S.cure+1.6)},S=>S.noticed],
 ['strike',S=>`Lab workers walk out over cold tea`,S=>{S.fx.fog=Math.max(S.fx.fog,S.day+6)},S=>S.noticed&&S.cure>8],
 ['lost',S=>`Laboratory freezer unplugged to charge a phone`,S=>{S.cure=Math.max(0,S.cure-2.5)},S=>S.cure>12],
 ['leader',S=>`Rich donor buys ten thousand microscopes`,S=>{S.cure=Math.min(97,S.cure+1.2)},S=>S.noticed],
 ['doubt',S=>`Talk show host says it is all a fuss about nothing`,S=>{S.C.forEach(c=>c.al=Math.max(0,c.al-.05))},S=>S.noticed],
 ['cruise',S=>`Biggest cruise ship in the world sets off with every cabin full`,S=>{S.fx.busy=S.day+14},1],
 ['small',S=>`Man in ${pick(S,c=>c.p>5)} claims soup cures everything`,()=>{},1],
 ['small',S=>`Hat sales reach a ten-year high in ${pick(S,c=>c.p>5)}`,()=>{},1],
 ['small',S=>`${pick(S,c=>c.p>5)} wins the World Cheese Cup`,()=>{},1],
 ['small',S=>`Goat elected mayor of a small town in ${pick(S,c=>c.p>5)}`,()=>{},S=>S.day<250],
 ['small',S=>`Toilet roll now worth more than gold in ${pick(S,c=>c.w>1)}`,()=>{},S=>S.noticed]];
function pick(S,f){const L=LANDS.filter((c,i)=>f(c)&&!S.C[i].fell);return L.length?L[Math.floor(rnd(S)*L.length)].n:'Nowhere'}
function happen(S){const L=EV.filter(e=>e[3]===1||e[3](S)),e=L[Math.floor(rnd(S)*L.length)];news(S,'world',e[1](S),e[0]==='small'?0:1);e[2](S)}
/* ---- each disease's own power ---- */
const abCost=S=>DZ[S.dz].ab[2]+S.ab.n*4,abReady=S=>S.day>=S.ab.at;
function power(S){if(S.over||!abReady(S)||S.pts<abCost(S))return null;const A=DZ[S.dz].ab;S.pts-=abCost(S);S.ab.n++;S.ab.at=S.day+A[3];const D=S.day,clean=L=>L.map((c,i)=>i).filter(i=>!S.C[i].m);let out=[];
  if(S.dz==='bacteria')S.fx.harden=D+25;if(S.dz==='virus'){for(let i=0;i<2;i++)out.push(mutate(S))}
  if(S.dz==='fungus'){let L=clean(LANDS);if(!L.length)L=LANDS.map((c,i)=>i).sort((a,b)=>S.C[a].i/POP[a]-S.C[b].i/POP[b]).slice(0,8);for(let i=0;i<3&&L.length;i++){const j=L.splice(Math.floor(rnd(S)*L.length),1)[0];seed(S,j,400,'power',S.at);out.push(j)}}
  if(S.dz==='parasite'){S.fx.quiet=D+30}if(S.dz==='prion')S.fx.fog=D+14;if(S.dz==='rustmite')S.fx.over=D+12;if(S.dz==='oldice')S.fx.freeze=D+25;
  if(S.dz==='murmur')for(const[a,b]of AIR)for(const[p,q]of[[a,b],[b,a]])if(S.C[p].i>1e3&&S.C[q].i<1e4){S.log.push({k:'air',a:p,b:q});seed(S,q,500,'air',p)}
  if(S.dz==='starspore'){const L=LANDS.map((c,i)=>i).sort((a,b)=>HEAL(S,b)-HEAL(S,a)),j=L[0],C=S.C[j];seed(S,j,HEAL(S,j)*.02,'power',j);C.al=0;C.wash=C.air=C.sea=C.shut=C.lock=0;out.push(j)}
  news(S,'power',`${S.name}: ${A[0]}`,1);S.log.push({k:'power',out});return out}
/* ---- the hint: what to buy next and why. Also how the test player thinks ---- */
function advice(S){const t=stats(S),need={hot:0,cold:0,dry:0,med:0,far:0,all:0};let shut=0,clean=0;
  LANDS.forEach((L,i)=>{const h=HEAL(S,i)/WORLD,c=S.C[i];need.all+=h;if(L.c==='h')need.hot+=h;if(L.c==='c')need.cold+=h;if(L.c==='a')need.dry+=h;need.med+=h*[0,.3,.8,1][L.w];if(!c.m){need.far+=1/LANDS.length;clean++;if(c.air&&(c.sea||L.k))shut++}});
  const sh=((S.I||0)+(S.D||0))/WORLD,gone=S.cure/100,wide=sh>.55;let b=null;
  for(const id in UP){if(S.own[id]||!opened(S,id))continue;const u=UP[id],f=u[6],c=cost(S,id),P={};
    P.inf=(f.inf||0)*(1.1-sh*.4);P.go=((f.air||0)+(f.sea||0))*need.far*9*(shut>clean*.5?.5:1)+(f.land||0)*need.far*6;
    P.hot=(f.hot||0)*need.hot*34*(t.hot<1?1:.1);P.cold=(f.cold||0)*need.cold*34*(t.cold<1?1:.1)+(f.cold||0)*(clean&&wide?3:0);P.dry=(f.dry||0)*need.dry*34*(t.dry<1?1:.1);P.med=(f.med||0)*need.med*46*(t.med<.6?1:.1);
    P.hide=(f.hide||0)*(S.noticed?3:12)*(sh>.0005?1:.3);P.cure=((f.need||0)*26+(f.slow||0)*20)*(S.noticed?.4+gone*1.6:.1)+(f.back||0)*(gone>.35?.55+gone:.02);
    P.kill=wide&&S.noticed?(f.let||0)*2.6+(f.slow||0)*20:-(f.let||0)*1.6;P.loud=(f.sev||0)*(wide?.25:S.noticed?-.32:-.75);
    let v=0,top='inf',tv=-9;for(const k in P){v+=P[k];if(P[k]>tv){tv=P[k];top=k}}v/=Math.pow(c,.75);if(!b||v>b.v)b={id,v,top,c}}
  if(!b)return null;const pc=x=>Math.round(x/Math.max(1e-9,need.all)*100);
  b.why={inf:'It helps the disease spread faster everywhere.',go:shut>clean*.5?'Borders are closing. This still gets through.':`${clean} countries are still clear, and this helps you reach them.`,hot:`${pc(need.hot)}% of the healthy people left live in hot countries.`,cold:'Cold countries are holding out against you.',dry:`${pc(need.dry)}% of the healthy people left live in dry countries.`,med:'Rich countries have good medicine, and it is slowing you down.',hide:'The longer nobody notices, the later the cure starts.',cure:`The cure is at ${Math.floor(S.cure)}%. This holds it back.`,kill:'Most people have it now, so there is no need to hide. Overwhelm the scientists before the cure is ready.',loud:'It helps the disease spread faster everywhere.'}[b.top];return b}
