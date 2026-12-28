/* ===== Lucky Dozen: how the machines work. No page code in here. =====
   Twelve machines in one cabinet, two kinds:
   - reels ("lines", "any", "ladder"): play(M, bet, R) works the whole go out at once and returns {steps, total}. The screen then shows the steps one by one.
     A step with boxes is a real choice: the prizes are already inside and total does not include them; boxPay(step, picks) says what was found.
   - pub fruit machines: a go at a time with holds, nudges, a trail and a feature: pubNew, pubSpin, pubNudge, then a feature (hilo, bangers, board) you can collect from at any moment.
   Fair on purpose (keep it so): every stop is as likely as any other, nothing knows what you have won or lost, no near misses are made up, and M.k (f1b_tune.js, written by sim.js) sets what each machine pays back over time.
   All prizes are times the stake. R is a random function, so a test can repeat a go. */
const LD=(()=>{
  const rnd=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},ri=(R,n)=>Math.floor(R()*n);
  /* a reel as a loop of symbols from {symbol: how many}; the same every time; no symbol next to itself unless it is stacked */
  function strip(cnt,seed,stack){const R=rnd(seed),B=[];for(const s in cnt){const k=stack&&stack[s]||1;for(let i=0;i<cnt[s];i++)B.push(Array(k).fill(s))}let best=null,bad=1e9;for(let t=0;t<400&&bad;t++){const A=B.slice();for(let i=A.length-1;i>0;i--){const j=ri(R,i+1);[A[i],A[j]]=[A[j],A[i]]}let b=0;for(let i=0;i<A.length;i++)for(const d of[1,2])if(A[i][0]===A[(i+d)%A.length][0])b+=3-d;if(b<bad){bad=b;best=A}}return best.flat()}
  function setup(M){if(M.S)return M;M.c=M.c||3;M.r=M.r||3;const mk=(o,q)=>Array.from({length:M.c},(_,i)=>strip(Array.isArray(o)?o[i]:o,q+i*7919,M.stack));M.S=M.fixed?[0,7,13].map(k=>M.fixed.slice(k).concat(M.fixed.slice(0,k))):mk(M.reel,M.seed||11);/* a reel written out by hand, for bells that come in bunches */M.F=M.freeReel?mk(M.freeReel,(M.seed||11)+99):M.S;M.k=M.k||1;return M}
  const L5=[[1,1,1,1,1],[0,0,0,0,0],[2,2,2,2,2],[0,1,2,1,0],[2,1,0,1,2],[0,0,1,2,2],[2,2,1,0,0],[1,0,0,0,1],[1,2,2,2,1],[0,1,1,1,0]],L3=[[1,1,1],[0,0,0],[2,2,2],[0,1,2],[2,1,0]];
  const lines=M=>M.c===3?L3:L5,look=(M,S,st)=>st.map((s,c)=>Array.from({length:M.r},(_,r)=>S[c][(s+r)%S[c].length])),stops=(M,S,R)=>S.map(q=>ri(R,q.length));
  /* wins on the lines, from the left; a wild stands in for anything but the bonus symbol */
  function wins(M,g,mul){const W=[];lines(M).forEach((L,li)=>{let s=null,n=0,w=0;for(let c=0;c<M.c;c++){const q=g[c][L[c]];if(q===M.wild){w++;n++;continue}if(q===M.scat||q===M.coin)break;if(s===null)s=q;if(q!==s)break;n++}let sy=s||M.wild,p=M.pay[sy]&&M.pay[sy][n-3]||0,wn=0;for(let c=0;c<M.c&&g[c][L[c]]===M.wild;c++)wn++;const pw=M.pay[M.wild]&&M.pay[M.wild][wn-3]||0;let m=1;if(M.wm&&s)for(let c=0;c<n;c++)if(g[c][L[c]]===M.wild)m*=M.wm;if(pw>p*m){p=pw;sy=M.wild;n=wn;m=1}if(p)W.push({line:li,cells:L.slice(0,n).map((r,c)=>[c,r]),sym:sy,n,x:p*m*(mul||1),m})});return W}
  const amt=(M,bet,x)=>Math.max(x>0?1:0,Math.round(x*M.k*bet)),sum=(M,bet,W)=>W.reduce((a,w)=>a+(w.amt=amt(M,bet,w.x)),0),find=(g,s)=>{const o=[];g.forEach((q,c)=>q.forEach((v,r)=>{if(v===s)o.push([c,r])}));return o};
  function play(M,bet,R){setup(M);const steps=[];let total=0;const push=(k,o)=>{steps.push(Object.assign({k,tot:total},o));return o};
    /* anywhere counts, the winners vanish and more fall in, each fall worth more */
    if(M.type==='any'){let g=look(M,M.S,stops(M,M.S,R)),m=1,first=true;for(let t=0;t<30;t++){const by={};g.forEach((q,c)=>q.forEach((v,r)=>(by[v]=by[v]||[]).push([c,r])));const W=[];for(const s in by){const P=M.pay[s],n=by[s].length;if(P&&n>=8)W.push({cells:by[s],sym:s,n,x:P[n>=12?2:n>=10?1:0]*m})}const w=sum(M,bet,W);total+=w;push(first?'spin':'fall',{g:g.map(q=>q.slice()),wins:W,win:w,mult:m});first=false;if(!W.length)break;const gone=new Set(W.flatMap(q=>q.cells.map(c=>c.join())));g=g.map((q,c)=>{const keep=q.filter((v,r)=>!gone.has(c+','+r)),add=Array.from({length:M.r-keep.length},()=>M.S[c][ri(R,M.S[c].length)]);return add.concat(keep)});m=Math.min(M.top||10,m+1)}return{steps,total}}
    const st=stops(M,M.S,R),g=look(M,M.S,st),W=M.type==='ladder'?[]:wins(M,g);
    if(M.type==='ladder'){W.push(...wins(M,g));const B=find(g,M.bell),x=M.ladder[B.length]||0;if(x)W.push({cells:B,sym:M.bell,n:B.length,x,ladder:1})}
    let w=sum(M,bet,W);total+=w;push('spin',{g,stops:st,wins:W,win:w});
    /* a full window sets the wheel going */
    if(M.wheel&&w){const a=g[0][0],s=g.flat().find(v=>v!==M.wild)||a;if(g.flat().every(v=>v===s||v===M.wild)){const i=ri(R,M.wheel.length),x=M.wheel[i],more=w*(x-1);total+=more;push('wheel',{at:i,mult:x,win:more,base:w})}}
    /* every win earns another free spin worth one more, until a spin loses */
    if(M.streak&&w){let m=1;for(;;){m=Math.min(M.streak,m+1);const s2=stops(M,M.S,R),g2=look(M,M.S,s2),W2=wins(M,g2,m),w2=sum(M,bet,W2);total+=w2;push('spin',{g:g2,stops:s2,wins:W2,win:w2,mult:m,free:1,streak:1});if(!w2)break}}
    const sc=M.scat?find(g,M.scat):[];
    if(M.free&&sc.length>=3){let n=M.free.n,used=0,fw=0;const stick={},pool=Object.keys(M.pay).filter(s=>s!==M.wild),sp=M.free.grow?pool[ri(R,pool.length)]:null;push('free',{n,cells:sc,special:sp});
      while(n-->0&&used<40){used++;const s2=stops(M,M.F,R),g2=look(M,M.F,s2),land=[];if(M.free.stick){for(const k in stick){const[c,r]=k.split(',');g2[+c][+r]=M.wild}find(g2,M.wild).forEach(q=>{if(!stick[q.join()]){stick[q.join()]=1;land.push(q)}})}const W2=wins(M,g2,M.free.mult);let grown=null;
        if(sp){const cs=g2.map((q,c)=>q.includes(sp)?c:-1).filter(c=>c>=0),P=M.pay[sp];if(cs.length>=3){grown=cs;W2.push({cells:cs.flatMap(c=>[0,1,2].map(r=>[c,r])),sym:sp,n:cs.length,x:P[cs.length-3]*lines(M).length*(M.free.mult||1),grown:1})}}
        const w2=sum(M,bet,W2);total+=w2;fw+=w2;let more=0;if(M.scat&&find(g2,M.scat).length>=3&&!M.free.stick){more=3;n+=3}push('spin',{g:g2,stops:s2,wins:W2,win:w2,free:1,left:n,stick:Object.keys(stick).map(k=>k.split(',').map(Number)),land,grown,more,fw,mult:M.free.mult})}
      push('freeEnd',{win:fw})}
    /* chests: the prizes go in first, then you choose */
    if(M.pick&&sc.length>=3){const B=M.pick.boxes.slice();for(let i=B.length-1;i>0;i--){const j=ri(R,i+1);[B[i],B[j]]=[B[j],B[i]]}push('boxes',{boxes:B.map(x=>amt(M,bet,x)),n:M.pick.n,cells:sc})}
    /* pots of gold stay put, everything else spins again; three tries, back to three whenever one lands */
    if(M.coin){const at={},C=find(g,M.coin);if(C.length>=M.hold.need){const val=()=>{const q=R();let a=0;for(const[x,p]of M.hold.v){a+=p;if(q<a)return x}return M.hold.v[0][0]};C.forEach(q=>at[q.join()]=amt(M,bet,val()));push('pots',{start:C.map(q=>[...q,at[q.join()]])});let left=3;const size=M.c*M.r;while(left>0&&Object.keys(at).length<size){left--;const add=[];for(let c=0;c<M.c;c++)for(let r=0;r<M.r;r++)if(!at[c+','+r]&&R()<M.hold.p){at[c+','+r]=amt(M,bet,val());add.push([c,r,at[c+','+r]])}if(add.length)left=3;push('respin',{add,left})}let w3=Object.values(at).reduce((a,b)=>a+b,0),full=Object.keys(at).length===size;if(full)w3+=amt(M,bet,M.hold.full);total+=w3;push('potsEnd',{win:w3,full})}}
    steps.forEach((s,i)=>{s.last=i===steps.length-1});return{steps,total}}
  const boxPay=(s,picks)=>picks.reduce((a,i)=>a+s.boxes[i],0);

  /* ---------- pub fruit machines ---------- */
  const FULL=10;
  function pubSetup(M){if(M.S)return M;setup(M);/* a few places on each reel carry a number: on the win line it moves you up the trail */const R=rnd((M.seed||5)+4);M.N=M.S.map(q=>{const a=q.map(()=>0),ix=q.map((_,i)=>i);for(let i=ix.length-1;i>0;i--){const j=ri(R,i+1);[ix[i],ix[j]]=[ix[j],ix[i]]}M.nums.forEach((n,i)=>a[ix[i]]=n);return a});return M}
  const at=(M,st,c,d)=>M.S[c][(st[c]+(d||0)+M.S[c].length*4)%M.S[c].length];
  /* what the win line pays: three the same, or cherries from the left */
  function lineX(M,st){const a=[0,1,2].map(c=>at(M,st,c));if(a[0]===a[1]&&a[1]===a[2])return{x:M.pay[a[0]],n:3,sym:a[0]};if(M.few&&a[0]===M.few[0])return{x:a[1]===a[0]?M.few[2]:M.few[1],n:a[1]===a[0]?2:1,sym:a[0]};return{x:0,n:0,sym:null}}
  function pubNew(M){pubSetup(M);return{st:M.S.map((q,i)=>(i*5+2)%q.length),trail:0,hold:false,nudge:0}}
  function pubSpin(M,P,bet,held,R){const st=P.st.map((s,c)=>P.hold&&held&&held[c]?s:ri(R,M.S[c].length));P.st=st;P.hold=false;P.nudge=0;const w=lineX(M,st),win=amt(M,bet,w.x),up=[0,1,2].reduce((a,c)=>a+(P.keep&&held&&held[c]?0:M.N[c][st[c]]),0);P.keep=0;P.trail=Math.min(FULL,P.trail+up);let feat=false;if(P.trail>=FULL){feat=true;P.trail=0}
    if(!win&&!feat){const q=R();if(q<M.pn)P.nudge=1+ri(R,3);else if(q<M.pn+M.ph)P.hold=true}P.keep=P.hold?1:0;return{st:st.slice(),win,line:w,up,feat}}
  function pubNudge(M,P,bet,c,d){if(P.nudge<=0)return null;P.nudge--;P.st[c]=(P.st[c]+d+M.S[c].length)%M.S[c].length;const w=lineX(M,P.st),win=amt(M,bet,w.x);if(win)P.nudge=0;return{win,line:w}}
  /* the hints: work out every way of using the nudges, or every set of holds */
  function bestNudge(M,P){let b={x:0,go:null},n=P.nudge;for(let a=-n;a<=n;a++)for(let e=-n;e<=n;e++)for(let f=-n;f<=n;f++){const u=Math.abs(a)+Math.abs(e)+Math.abs(f);if(!u||u>n)continue;const D=[a,e,f],st=P.st.map((s,c)=>(s+D[c]+M.S[c].length)%M.S[c].length),x=lineX(M,st).x;/* the line must not pay something smaller on the way */if(x>b.x+1e-9||x===b.x&&b.go&&u<b.u)b={x,go:D,u}}return b}
  function bestHold(M,P){let b=null;for(let m=0;m<8;m++){const f=[0,1,2].map(c=>m>>c&1?[P.st[c]]:M.S[c].map((_,i)=>i));let t=0,n=0;for(const a of f[0])for(const c of f[1])for(const d of f[2]){t+=lineX(M,[a,c,d]).x;n++}t/=n;for(let c=0;c<3;c++)if(!(m>>c&1))t+=M.N[c].reduce((q,v)=>q+v,0)/M.S[c].length/FULL*(M.worth||6);if(!b||t>b.x+1e-9)b={x:t,held:[0,1,2].map(c=>!!(m>>c&1))}}return b}
  /* features. Each has: bank(F) what collecting now pays, over, and best(F) what the sums say */
  const hiloV=M=>{if(M.V)return M.V;const L=M.steps,V=L.slice();for(let i=L.length-2;i>=0;i--){let e=0;for(let n=1;n<=12;n++)e+=Math.max(L[i],Math.max(n-1,12-n)/11*V[i+1]);V[i]=e/12}return M.V=V};
  function feature(M,bet,R){if(M.feat==='hilo')return{k:'hilo',i:M.from,n:1+ri(R,12),over:false,bet};
    if(M.feat==='bangers'){const B=M.pan.slice();for(let i=B.length-1;i>0;i--){const j=ri(R,i+1);[B[i],B[j]]=[B[j],B[i]]}return{k:'bangers',B,open:B.map(()=>false),x:M.from,over:false,bet}}
    return{k:'board',at:0,x:M.from,B:M.board.slice(),laps:0,rolls:0,over:false,bet}}
  const bank=(M,F)=>F.over==='bust'?amt(M,F.bet,F.x*(F.k==='hilo'?0:.5)):amt(M,F.bet,F.k==='hilo'?M.steps[F.i]:F.x);
  function hilo(M,F,hi,R){let n;do n=1+ri(R,12);while(n===F.n);const ok=hi?n>F.n:n<F.n;F.was=F.n;F.n=n;if(ok){F.i++;if(F.i>=M.steps.length-1)F.over='top'}else{F.over='bust';F.x=0}return ok}
  function cut(M,F,i){if(F.open[i])return 0;F.open[i]=true;const v=F.B[i];if(v===0)F.over='bust';else if(v==='x2')F.x*=2;else F.x+=v;if(!F.over&&F.B.every((q,j)=>F.open[j]||q===0))F.over='top';return v}
  function roll(M,F,R){const d=1+ri(R,6);F.rolls++;const was=F.at;F.at=(F.at+d)%F.B.length;if(F.at<was){F.laps++;/* every lap the landlord gets keener */const free=F.B.map((v,i)=>typeof v==='number'&&i?i:-1).filter(i=>i>=0&&i!==F.at);if(free.length)F.B[free[ri(R,free.length)]]='time'}const v=F.B[F.at];if(v==='time')F.over='bust';else if(v==='x2')F.x*=2;else F.x+=v||0;if(F.x>=M.most){F.x=M.most;F.over='top'}return{d,v}}
  function odds(M,F){if(F.k==='hilo'){const h=(12-F.n)/11,l=(F.n-1)/11,p=Math.max(h,l);return{p,hi:h>=l,go:p*hiloV(M)[F.i+1]>M.steps[F.i]}}
    if(F.k==='bangers'){const L=F.B.filter((_,i)=>!F.open[i]),e=L.reduce((a,v)=>a+(v===0?F.x*.5:v==='x2'?F.x*2:F.x+v),0)/L.length;return{p:1-L.filter(v=>v===0).length/L.length,go:e>F.x}}
    let e=0,b=0;for(let d=1;d<=6;d++){const v=F.B[(F.at+d)%F.B.length];if(v==='time')b++;e+=v==='time'?F.x*.5:v==='x2'?F.x*2:F.x+(v||0)}return{p:1-b/6,go:e/6>F.x}}
  return{rnd,ri,setup,play,boxPay,lines,look,find,amt,FULL,pubSetup,pubNew,pubSpin,pubNudge,bestNudge,bestHold,at,lineX,feature,bank,hilo,cut,roll,odds,hiloV}})();
