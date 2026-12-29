/* A small chess engine for chess/index.html: 120-square mailbox, alpha-beta with quiescence, null moves, killer and history moves, a
   transposition table on Zobrist keys, and an evaluation of pieces, places, pawns, rooks and the king's shelter. Runs in a Web Worker, and in node
   for the tests in src/chess. best() plays (a level can be made to slip and to have tastes: see rivals.js), look() judges a position for the review. */
const ENGINE=(()=>{
const EMPTY=0,P=1,N=2,B=3,R=4,Q=5,K=6,OFF=7,WHITE=8,BLACK=16;
const VAL=[0,100,320,330,500,900,20000];
// piece-square tables from White's point of view, a8..h1 order (index 0 = a8)
const PST={
1:[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
2:[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
3:[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
4:[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
5:[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
6:[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20],
7:[-50,-40,-30,-20,-20,-30,-40,-50,-30,-20,-10,0,0,-10,-20,-30,-30,-10,20,30,30,20,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,20,30,30,20,-10,-30,-30,-30,0,0,0,0,-30,-30,-50,-30,-30,-30,-30,-30,-30,-50]};
const sq64=s=>{const f=(s%10)-1,r=((s/10)|0)-2;return r*8+f};// mailbox -> 0..63 (a8=0)
const DIRS={2:[-21,-19,-12,-8,8,12,19,21],3:[-11,-9,9,11],4:[-10,-1,1,10],5:[-11,-10,-9,-1,1,9,10,11],6:[-11,-10,-9,-1,1,9,10,11]};
let b=new Int8Array(120),side=WHITE,castle=0,ep=0,kings=[0,0],hist=[],nodes=0,stopAt=0,stopped=false;
const TT=new Map();let killers=[];
/* two halves of a key for every piece on every square */
let seed=20261229;const R32=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return t^t>>>14};
const Z1=Int32Array.from({length:32*120},R32),Z2=Int32Array.from({length:32*120},R32),S1=R32(),S2=R32();let h1=0,h2=0;const flip=(p,s)=>{const i=p*120+s;h1^=Z1[i];h2^=Z2[i]};
const HH=new Int32Array(32*120);
function sqName(s){return 'abcdefgh'[(s%10)-1]+(8-(((s/10)|0)-2))}
function nameSq(n){return 21+('abcdefgh'.indexOf(n[0]))+(8-+n[1])*10}
function load(fen){b.fill(OFF);for(let r=0;r<8;r++)for(let f=0;f<8;f++)b[21+r*10+f]=EMPTY;
  const [pl,sd,cs,e]=fen.split(' ');let r=0,f=0;
  for(const ch of pl){if(ch==='/'){r++;f=0;continue}if(/\d/.test(ch)){f+=+ch;continue}
    const col=ch===ch.toUpperCase()?WHITE:BLACK,t='pnbrqk'.indexOf(ch.toLowerCase())+1,s=21+r*10+f;b[s]=col|t;if(t===K)kings[col===WHITE?0:1]=s;f++}
  side=sd==='w'?WHITE:BLACK;castle=(cs.includes('K')?1:0)|(cs.includes('Q')?2:0)|(cs.includes('k')?4:0)|(cs.includes('q')?8:0);ep=e&&e!=='-'?nameSq(e):0;hist=[];h1=h2=0;for(let q=21;q<99;q++)if(b[q]!==OFF&&b[q]!==EMPTY)flip(b[q],q)}
function attacked(s,by){// is square s attacked by colour `by`
  const pd=by===WHITE?10:-10;// white pawns attack upwards (towards lower index)
  for(const d of[pd-1,pd+1]){const p=b[s+d];if(p===(by|P))return true}
  for(const d of DIRS[2]){if(b[s+d]===(by|N))return true}
  for(const d of DIRS[6]){if(b[s+d]===(by|K))return true}
  for(const d of DIRS[3]){let t=s+d;while(b[t]===EMPTY)t+=d;if(b[t]===(by|B)||b[t]===(by|Q))return true}
  for(const d of DIRS[4]){let t=s+d;while(b[t]===EMPTY)t+=d;if(b[t]===(by|R)||b[t]===(by|Q))return true}
  return false}
// move encoding: from | to<<7 | promo<<14 | flag<<17 (1 ep, 2 castle, 3 double push)
const mk=(f,t,pr=0,fl=0)=>f|(t<<7)|(pr<<14)|(fl<<17);
function gen(capsOnly){const out=[],me=side,op=side^24,up=me===WHITE?-10:10,start=me===WHITE?8:3,last=me===WHITE?2:9;
  for(let s=21;s<99;s++){const p=b[s];if(p===OFF||!(p&me))continue;const t=p&7;
    if(t===P){const one=s+up,row=(s/10)|0;
      if(!capsOnly&&b[one]===EMPTY){if(((one/10)|0)===last){for(const pr of[Q,N,R,B])out.push(mk(s,one,pr))}else{out.push(mk(s,one));if(row===start&&b[one+up]===EMPTY)out.push(mk(s,one+up,0,3))}}
      else if(capsOnly&&b[one]===EMPTY&&((one/10)|0)===last)out.push(mk(s,one,Q));
      for(const d of[up-1,up+1]){const c=s+d;if(b[c]!==OFF&&b[c]!==EMPTY&&(b[c]&op)){if(((c/10)|0)===last){for(const pr of[Q,N,R,B])out.push(mk(s,c,pr))}else out.push(mk(s,c))}else if(c===ep&&ep)out.push(mk(s,c,0,1))}
      continue}
    const slide=t===B||t===R||t===Q;
    for(const d of DIRS[t]){let c=s+d;while(true){const q=b[c];if(q===OFF)break;if(q===EMPTY){if(!capsOnly)out.push(mk(s,c));if(!slide)break;c+=d;continue}if(q&op)out.push(mk(s,c));break}}
    if(t===K&&!capsOnly){const k=me===WHITE?95:25;if(s===k){
      if(castle&(me===WHITE?1:4)&&b[k+1]===EMPTY&&b[k+2]===EMPTY&&b[k+3]===(me|R)&&!attacked(k,op)&&!attacked(k+1,op)&&!attacked(k+2,op))out.push(mk(k,k+2,0,2));
      if(castle&(me===WHITE?2:8)&&b[k-1]===EMPTY&&b[k-2]===EMPTY&&b[k-3]===EMPTY&&b[k-4]===(me|R)&&!attacked(k,op)&&!attacked(k-1,op)&&!attacked(k-2,op))out.push(mk(k,k-2,0,2))}}}
  return out}
const CR=new Int8Array(120).fill(15);CR[95]=12;CR[91]=13;CR[98]=14;CR[25]=3;CR[21]=7;CR[28]=11;
function make(m){const f=m&127,t=(m>>7)&127,pr=(m>>14)&7,fl=m>>17,p=b[f],cap=fl===1?b[t+(side===WHITE?10:-10)]:b[t];
  hist.push([m,cap,castle,ep,kings[0],kings[1],h1,h2]);flip(p,f);if(cap&&fl!==1)flip(cap,t);
  b[t]=pr?(side|pr):p;b[f]=EMPTY;flip(b[t],t);
  if(fl===1){const q=t+(side===WHITE?10:-10);flip(b[q],q);b[q]=EMPTY}
  if(fl===2){const u=t>f?t+1:t-2,w=t>f?t-1:t+1;b[w]=b[u];b[u]=EMPTY;flip(b[w],u);flip(b[w],w)}
  ep=fl===3?(f+t)/2:0;castle&=CR[f]&CR[t];
  if((p&7)===K)kings[side===WHITE?0:1]=t;
  side^=24;
  if(attacked(kings[side===WHITE?1:0],side)){unmake();return false}return true}
function unmake(){const [m,cap,cs,e,k0,k1,a1,a2]=hist.pop();h1=a1;h2=a2;side^=24;const f=m&127,t=(m>>7)&127,pr=(m>>14)&7,fl=m>>17;
  b[f]=pr?(side|P):b[t];b[t]=fl===1?EMPTY:cap;
  if(fl===1)b[t+(side===WHITE?10:-10)]=cap;
  if(fl===2){if(t>f){b[t+1]=b[t-1];b[t-1]=EMPTY}else{b[t-2]=b[t+1];b[t+1]=EMPTY}}
  castle=cs;ep=e;kings[0]=k0;kings[1]=k1}
const PW=new Int8Array(24),PB=new Int8Array(24),FW=new Int8Array(12),FB=new Int8Array(12),PASS=[0,0,90,55,32,18,10,8,0];
function evaluate(){let s=0,mat=0,bw=0,bb=0;FW.fill(0);FB.fill(0);/* the pawn furthest forward and furthest back on each file: rows 2 to 9, 2 is the eighth rank */for(let f=0;f<12;f++){PW[f]=0;PW[f+12]=0;PB[f]=99;PB[f+12]=99}
  for(let q=21;q<99;q++){const p=b[q];if(p===OFF||p===EMPTY)continue;const t=p&7;if(t===P){const f=q%10,r=(q/10)|0;if(p&WHITE){FW[f]++;if(r>PW[f])PW[f]=r}else{FB[f]++;if(r<PB[f])PB[f]=r}}else if(t!==K)mat+=VAL[t];if(t===B)p&WHITE?bw++:bb++}
  const endgame=mat<2600;
  for(let q=21;q<99;q++){const p=b[q];if(p===OFF||p===EMPTY)continue;const t=p&7,i=sq64(q),w=p&WHITE;
    const tb=t===K&&endgame?PST[7]:PST[t];let v=VAL[t]+tb[w?i:(7-(i>>3))*8+(i&7)];const f=q%10,r=(q/10)|0;
    if(t===P){if(w){if(FW[f]>1)v-=9;if(!FW[f-1]&&!FW[f+1])v-=11;if(PB[f]>=r&&PB[f-1]>=r&&PB[f+1]>=r)v+=PASS[r]*(endgame?1.6:1)}else{if(FB[f]>1)v-=9;if(!FB[f-1]&&!FB[f+1])v-=11;if(PW[f]<=r&&PW[f-1]<=r&&PW[f+1]<=r)v+=PASS[11-r]*(endgame?1.6:1)}}
    else if(t===R){const a=w?FW[f]:FB[f],c=w?FB[f]:FW[f];if(!a)v+=c?9:19}
    else if(t===N||t===B){let m=0;for(const d of DIRS[t]){let c=q+d;if(t===N){if(b[c]===EMPTY||b[c]!==OFF&&!(b[c]&(p&24)))m++}else while(b[c]===EMPTY){m++;c+=d}}v+=(m-4)*(t===N?3:4)}
    else if(t===K&&!endgame){const u=w?-10:10,me=w?WHITE:BLACK;let k=0;for(const d of[u-1,u,u+1])if(b[q+d]===(me|P))k+=11;else if(b[q+d]!==OFF&&b[q+d+u]===(me|P))k+=5;else if(b[q+d]!==OFF)k-=9;v+=k}
    s+=w?v:-v}
  if(bw>1)s+=28;if(bb>1)s-=28;return Math.round(side===WHITE?s:-s)+8}
const key=()=>{const a=h1^(side===WHITE?0:S1)^Math.imul(castle+1,0x9E3779B1)^Math.imul(ep+1,0x85EBCA6B),c=h2^(side===WHITE?0:S2)^Math.imul(castle+17,0xC2B2AE35);return(a>>>0)*2097152+(c>>>11)};
function order(ms,ttm,ply){const sc=m=>{if(m===ttm)return 1e6;const t=(m>>7)&127,cap=b[t];let s=0;if(cap&&cap!==OFF)s=10000+VAL[cap&7]*10-VAL[b[m&127]&7];if((m>>14)&7)s+=9000;else if(killers[ply]&&killers[ply].includes(m))s+=5000;else s+=Math.min(4000,HH[b[m&127]*120+t]);return s};
  return ms.map(m=>[sc(m),m]).sort((a,c)=>c[0]-a[0]).map(x=>x[1])}
function quiesce(a,beta,depth){nodes++;if((nodes&2047)===0&&Date.now()>stopAt)stopped=true;
  const st=evaluate();if(st>=beta)return beta;if(st>a)a=st;if(depth<-8)return a;
  for(const m of order(gen(true),0,0)){if(!make(m))continue;const v=-quiesce(-beta,-a,depth-1);unmake();if(stopped)return a;if(v>=beta)return beta;if(v>a)a=v}
  return a}
let nul=0;
function search(d,a,beta,ply){if(stopped)return 0;nodes++;if((nodes&2047)===0&&Date.now()>stopAt)stopped=true;
    if(ply>0){/* been here before in this line: a draw */for(let i=hist.length-4;i>=0&&i>hist.length-14;i-=2)if(hist[i][6]===h1&&hist[i][7]===h2)return 0}
  const inCheck=attacked(kings[side===WHITE?0:1],side^24);if(inCheck)d++;
  if(d<=0)return quiesce(a,beta,0);
  const k=key(),e=TT.get(k);if(e&&e.d>=d&&ply>0){if(e.f===0)return e.v;if(e.f===1&&e.v>=beta)return e.v;if(e.f===2&&e.v<=a)return e.v}
  /* let them move twice: if that still isn't enough for them, this line is good already */if(d>=3&&ply>0&&!inCheck&&beta<90000&&!nul){let men=0;for(let q=21;q<99&&men<2;q++){const p=b[q];if(p!==OFF&&(p&side)&&(p&7)!==P&&(p&7)!==K)men++}if(men>1&&evaluate()>=beta){const e0=ep;ep=0;side^=24;nul=1;const v=-search(d-3,-beta,-beta+1,ply+1);nul=0;side^=24;ep=e0;if(stopped)return 0;if(v>=beta)return beta}}
  let best=-1e9,bm=0,legal=0;const a0=a;
  for(const m of order(gen(false),e?e.m:0,ply)){if(!make(m))continue;legal++;let v;if(legal===1||d<2)v=-search(d-1,-beta,-a,ply+1);else{const q=legal>4&&d>=3&&!inCheck&&!hist[hist.length-1][1]&&!((m>>14)&7)?1:0;v=-search(d-1-q,-a-1,-a,ply+1);if(v>a&&(q||v<beta))v=-search(d-1,-beta,-a,ply+1)}unmake();if(stopped)return 0;
    if(v>best){best=v;bm=m}if(v>a)a=v;if(a>=beta){if(!(b[(m>>7)&127]&&b[(m>>7)&127]!==OFF)){(killers[ply]||(killers[ply]=[])).unshift(m);killers[ply].length=2;HH[b[m&127]*120+((m>>7)&127)]+=d*d}break}}
  if(!legal)return inCheck?-100000+ply:0;
  if(TT.size>400000)TT.clear();TT.set(k,{d,v:best,m:bm,f:best<=a0?2:best>=beta?1:0});
  return best}
function uci(m){const pr=(m>>14)&7;return sqName(m&127)+sqName((m>>7)&127)+(pr?' pnbrqk'[pr]:'')}
function legalMoves(){const out=[];for(const m of gen(false)){if(make(m)){unmake();out.push(m)}}return out}
/* what a move is, for a player's tastes: t the piece, c what it takes, k gives check, x castles, p promotes, f how far it goes towards the other king */
function kind(m){const f=m&127,t=(m>>7)&127,p=b[f]&7,c=(m>>17)===1?P:b[t]&7,x=(m>>17)===2,pr=(m>>14)&7,me=side,ok=kings[side===WHITE?1:0],ds=s=>Math.max(Math.abs(s%10-ok%10),Math.abs(((s/10)|0)-((ok/10)|0)));make(m);const k=attacked(kings[side===WHITE?0:1],me);unmake();return{t:p,c,k,x,p:pr,f:ds(f)-ds(t)}}
const taste=(m,st)=>{const q=kind(m);let v=0;if(st.take&&q.c)v+=st.take+VAL[q.c]*.03;if(st.check&&q.k)v+=st.check;if(st.pawn&&q.t===P)v+=st.pawn;if(st.knight&&q.t===N)v+=st.knight;if(st.queen&&q.t===Q)v+=st.queen;if(st.rush)v+=q.f*st.rush;if(st.castle&&q.x)v+=st.castle;return v};
/* deepening search of every root move. All moves get a true score when full is set (needed to choose among them), otherwise only the best one does */
function roots_(fen,level,full){load(fen);nodes=0;stopped=false;killers=[];nul=0;HH.fill(0);stopAt=Date.now()+(level.ms||800);const roots=legalMoves();if(!roots.length)return null;let bestM=roots[0],scores=new Map(),dep=0;
  for(let d=1;d<=(level.depth||64);d++){let a=-1e9;const sc=new Map();for(const m of order(roots,bestM,0)){make(m);let v;if(full||!sc.size)v=-search(d-1,-1e9,full?1e9:-a,1);else{v=-search(d-1,-a-1,-a,1);if(v>a)v=-search(d-1,-1e9,-a,1)}unmake();if(stopped)break;sc.set(m,v);if(v>a)a=v}
    if(stopped&&sc.size<2&&d>1)break;/* half a level still counts if it found something better than the first move */if(stopped){let bv=-1e9,bm=0;for(const[m,v]of sc)if(v>bv){bv=v;bm=m}if(bm&&!full){bestM=bm;scores=new Map([...scores,...sc])}break}
    scores=sc;dep=d;let bv=-1e9;for(const[m,v]of sc)if(v>bv){bv=v;bestM=m}if(Math.abs(bv)>90000&&d>3)break}
  return{bestM,scores,dep}}
/* level: {ms, depth, noise, slip, st, seen}. noise is how far off its judgement is, in hundredths of a pawn; slip how often it doesn't look past its own move; st its tastes; seen the positions so far, so a winning side doesn't go round in circles */
function best(fen,level){const lazy=level.slip&&Math.random()<level.slip,pick=!!(level.noise||level.st||level.seen);const q=roots_(fen,lazy?{ms:level.ms,depth:1}:level,pick);if(!q)return null;let m=q.bestM;
  if(pick&&q.scores.size){const top=Math.max(...q.scores.values());let bv=-1e9;for(const[k,v]of q.scores){let n=v;/* a mate it has seen it plays */if(v<90000){const g=Math.random()+Math.random()+Math.random()-1.5;n+=g*1.4*(level.noise||0);if(level.st)n+=taste(k,level.st)}if(level.seen&&v>-60){make(k);if(level.seen.includes(key()))n-=top>120?160:30;unmake()}if(n>bv){bv=n;m=k}}}
  return{move:uci(m),nodes,depth:q.dep,score:q.scores.get(m)??0,top:q.scores.size?Math.max(...q.scores.values()):0}}
/* a position judged: score for the side to move, the best move, and the moves that should follow */
function look(fen,level){const q=roots_(fen,level,false);if(!q)return{over:1,score:attacked(kings[side===WHITE?0:1],side^24)?-100000:0,pv:[],depth:0};const score=q.scores.get(q.bestM)??0,pv=[uci(q.bestM)];make(q.bestM);const back=1;let n=back;for(let i=0;i<5;i++){const e=TT.get(key());if(!e||!e.m)break;if(!legalMoves().includes(e.m))break;make(e.m);n++;pv.push(uci(e.m))}while(n--)unmake();return{score,pv,depth:q.dep,nodes}}
const keyOf=fen=>{load(fen);return key()};
function perft(fen,d){load(fen);const rec=d=>{if(d===0)return 1;let n=0;for(const m of gen(false)){if(make(m)){n+=rec(d-1);unmake()}}return n};return rec(d)}
return{best,look,perft,keyOf}})();
if(typeof self!=='undefined'&&typeof window==='undefined'&&typeof module==='undefined'){self.onmessage=e=>{const{fen,level,id,look,seen}=e.data;if(seen)level.seen=seen.map(ENGINE.keyOf);self.postMessage({id,res:look?ENGINE.look(fen,level):ENGINE.best(fen,level)})}}
if(typeof module!=='undefined')module.exports=ENGINE;
