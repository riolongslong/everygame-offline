/* Dough Rings: the rules, with no page code. P is the pegs, each a list of flavours from the bottom up; CAP is how many a peg holds. H marks doughnuts still in their paper bag (Hard).
   Move the top doughnut, and any the same beneath it, to an empty peg or on to the same flavour. Done when every peg is empty or full of one flavour. */
/* Easy has one extra peg, a short one: it holds two (S.short is its number) */
const capOf=(S,i)=>i===S.short?2:S.cap;
const topRun=p=>{let n=0;while(n<p.length&&p[p.length-1-n]===p[p.length-1])n++;return n};
const isDone=(p,cap)=>p.length===cap&&topRun(p)===cap;
/* how many would move from a to b (0: not allowed). Bagged ones of the same flavour come along: a nice surprise, and the answers stay the same on Hard */
function fitsOn(S,a,b){const p=S.P[a],q=S.P[b];if(a===b||!p.length||q.length>=capOf(S,b)||isDone(p,S.cap)||q.length&&q[q.length-1]!==p[p.length-1])return 0;let n=0;while(n<p.length&&p[p.length-1-n]===p[p.length-1])n++;return Math.min(n,capOf(S,b)-q.length)}
function shift(S,a,b){const n=fitsOn(S,a,b);if(!n)return 0;for(let i=0;i<n;i++){S.P[b].push(S.P[a].pop());if(S.H){S.H[a].pop();S.H[b].push(0)}}if(S.H&&S.P[a].length)S.H[a][S.P[a].length-1]=0;S.n++;return n}
const allDone=S=>S.P.every(p=>!p.length||isDone(p,S.cap));
const moves=S=>{const L=[];let e=-1;S.P.forEach((q,b)=>{if(!q.length&&e<0&&b!==S.short)e=b});for(let a=0;a<S.P.length;a++)for(let b=0;b<S.P.length;b++){if(!S.P[b].length&&b!==e&&b!==S.short)continue;const n=fitsOn(S,a,b);if(!n||!S.P[b].length&&topRun(S.P[a])===S.P[a].length&&a!==S.short)continue;L.push([a,b])}return L};
/* find a short way to finish: best first, counting the joins that still have to be broken. Gives the list of moves, or null */
function solve(S0,limit){const sh=S0.short,key=P=>P.filter((_,i)=>i!==sh).map(p=>p.join('')).sort().join('|')+(sh==null?'':'+'+P[sh].join('')),h=P=>{let n=0;const b={};for(const p of P)for(let i=0;i<p.length;i++){if(!i){if(b[p[0]])n++;b[p[0]]=1}else if(p[i]!==p[i-1])n++}return n};const cap=S0.cap;for(const w of[1.25,2,4]){const Q=[],push=o=>{let i=Q.length;Q.push(o);while(i){const j=(i-1)>>1;if(Q[j].f<=o.f)break;Q[i]=Q[j];i=j}Q[i]=o},pop=()=>{const t=Q[0],o=Q.pop();if(Q.length){let i=0;for(;;){let c=i*2+1;if(c>=Q.length)break;if(c+1<Q.length&&Q[c+1].f<Q[c].f)c++;if(Q[c].f>=o.f)break;Q[i]=Q[c];i=c}Q[i]=o}return t};
   const st=S0.P.map(p=>p.map(v=>v.toString(16)));const seen=new Set([key(st)]);push({P:st,g:0,f:h(st)*w,m:null,u:null});let n=0;while(Q.length&&n++<(limit||5000)){const c=pop(),T={P:c.P,cap,short:sh};if(allDone(T)){const L=[];for(let q=c;q.m;q=q.u)L.push(q.m);return L.reverse()}for(const[a,b]of moves(T)){const P=c.P.slice();P[a]=P[a].slice();P[b]=P[b].slice();const k=Math.min(topRun(P[a]),capOf(T,b)-P[b].length);for(let i=0;i<k;i++)P[b].push(P[a].pop());const id=key(P);if(seen.has(id))continue;seen.add(id);push({P,g:c.g+1,f:c.g+1+h(P)*w,m:[a,b],u:c})}}}return null}
/* a level is its pegs as text, a letter for each doughnut */
function open_(L,lvl){const P=L.p.split('/').map(s=>[...s].map(c=>c.charCodeAt(0)-97));P.push([],[]);if(lvl==='easy')P.push([]);const S={P,cap:L.c,n:0,lvl};if(lvl==='easy')S.short=P.length-1;if(lvl==='hard')S.H=P.map(p=>p.map((_,i)=>i<p.length-1?1:0));return S}
if(typeof module!=='undefined')module.exports={topRun,isDone,fitsOn,shift,allDone,moves,solve,open_};
