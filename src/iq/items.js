/* ===== the questions =====
   Every maker takes R (a random function) and a level 1-7 and returns
   {area, b: difficulty in standard deviations (0 = half of adults get it right), q, art, opts [html], a: index of the answer  or  num: the typed answer, hint, why}.
   Patterns are solved again by a separate solver before they are used: anything with a second reading is thrown away.
   None of this touches the page, so check.js can run it in Node. */
const ri=(R,a,b)=>a+Math.floor(R()*(b-a+1)),pk=(R,a)=>a[Math.floor(R()*a.length)],shuf=(R,a)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const BL=[0,-2,-1.3,-.6,0,.7,1.3,2],same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
/* ---------- patterns (matrices) ----------
   A cell is an object of attributes: s shape, n how many, z size, f shading, r turn (45 degree steps), l a set of lines (bits) */
const SHN=['circle','square','triangle','diamond','pentagon','star'],DOM={s:[0,1,2,3,4,5],n:[1,2,3,4,5,6],z:[0,1,2],f:[0,1,2,3],r:[0,1,2,3,4,5,6,7],l:[...Array(64).keys()].slice(1)};
const NAME={s:'the shape',n:'the number of shapes',z:'the size',f:'the shading',r:'the turn',l:'the lines'};
const bits=v=>[0,1,2,3,4,5].filter(i=>v>>i&1).length;
/* every simple rule that could explain a row of three; each returns the third value from the first two (and the rows already seen) */
function readings(k,rows){const m=k==='r'?8:0,out=new Set(),A=rows.slice(0,2),t=rows[2],ok=f=>A.every(r=>f(r)===r[2]);
 if(ok(r=>r[0]===r[1]?r[0]:null)&&t[0]===t[1])out.add(t[0]);
 if(k!=='l'&&k!=='s'){const d=A.map(r=>m?(r[1]-r[0]+m)%m:r[1]-r[0]),e=A.map(r=>m?(r[2]-r[1]+m)%m:r[2]-r[1]),u=m?(t[1]-t[0]+m)%m:t[1]-t[0];if(d[0]&&d[0]===d[1]&&d[0]===e[0]&&e[0]===e[1]&&u===d[0])out.add(m?(t[1]+u)%m:t[1]+u)}
 const S=A.map(r=>[...r].sort((a,b)=>a-b).join());if(S[0]===S[1]&&new Set(A[0]).size===3){const left=A[0].filter(v=>!t.includes(v));if(left.length===1)out.add(left[0])}
 if(k==='n'){if(ok(r=>r[0]+r[1]))out.add(t[0]+t[1]);if(ok(r=>r[0]-r[1]))out.add(t[0]-t[1])}
 if(k==='l'){if(ok(r=>r[0]^r[1]))out.add(t[0]^t[1]);if(ok(r=>r[0]|r[1]))out.add(t[0]|t[1]);if(ok(r=>r[0]&r[1]))out.add(t[0]&t[1])}
 return[...out].filter(v=>DOM[k].includes(v))}
/* one attribute over nine cells under a rule */
function fill(R,k,rule){const D=DOM[k],g=[];
 if(rule==='same'){const v=pk(R,k==='n'?[1,2,3]:D);return Array(9).fill(v)}
 if(rule==='row'){const v=shuf(R,k==='n'?[1,2,3,4]:D).slice(0,3);return[0,1,2].flatMap(i=>[v[i],v[i],v[i]])}
 if(rule==='col'){const v=shuf(R,k==='n'?[1,2,3,4]:D).slice(0,3);return[0,1,2].flatMap(()=>v)}
 if(rule==='step'){if(k==='r'){const d=pk(R,[1,2,3,6,7]),s=shuf(R,D).slice(0,3);return s.flatMap(v=>[v,(v+d)%8,(v+2*d)%8])}const d=k==='z'?pk(R,[1,-1]):pk(R,[1,-1,...(k==='n'?[2]:[])]),lo=D[0],hi=D[D.length-1],st=[];for(let i=0;i<3;i++){const c=D.filter(v=>v+2*d>=lo&&v+2*d<=hi);st.push(pk(R,c))}return st.flatMap(v=>[v,v+d,v+2*d])}
 if(rule==='three'){const v=shuf(R,k==='n'?[1,2,3,4]:k==='r'?[0,2,4,6]:D).slice(0,3),o=pk(R,[1,2]);return[0,1,2].flatMap(i=>[0,1,2].map(j=>v[(i*o+j)%3]))}
 if(rule==='add'){for(let i=0;i<3;i++){const a=ri(R,1,3),b=ri(R,1,Math.min(3,6-a));g.push(a,b,a+b)}return g}
 if(rule==='take'){for(let i=0;i<3;i++){const a=ri(R,3,6),b=ri(R,1,a-1);g.push(a,b,a-b)}return g}
 const F={xor:(a,b)=>a^b,or:(a,b)=>a|b,and:(a,b)=>a&b}[rule];for(let i=0;i<3;i++){let a,b,t=0;do{a=pk(R,D);b=pk(R,D)}while(++t<200&&(a===b||!F(a,b)||bits(a)>4||bits(b)>4||bits(a)<2||bits(b)<2||F(a,b)===a||F(a,b)===b||(rule==='or'&&!(a&b))||(rule==='xor'&&!(a&b))));g.push(a,b,F(a,b))}return g}
const PLAN={1:[['n','step']],2:[['s','three'],['f','row']],3:[['s','three'],['f','three']],4:[['n','add'],['s','row'],['f','col']],5:[['r','step'],['f','three'],['z','col']],6:[['l','xor'],['f','row']],7:[['l','xor'],['s','three'],['f','three']]};
const ALT={1:[[['z','step']],[['f','step']],[['r','step']],[['n','step']]],2:[[['s','three'],['f','row']],[['s','row'],['n','step']],[['f','step'],['s','row']]],3:[[['s','three'],['f','three']],[['s','three'],['n','step']],[['f','three'],['z','step']],[['r','step'],['s','row']]],4:[[['n','add'],['s','row'],['f','col']],[['n','take'],['f','row']],[['n','three'],['s','three']],[['r','step'],['f','three']]],5:[[['r','step'],['f','three'],['z','col']],[['s','three'],['f','three'],['n','three']],[['l','or'],['f','row']],[['n','take'],['s','three']]],6:[[['l','xor'],['f','row']],[['l','and'],['f','three']],[['n','add'],['s','three'],['f','three']],[['r','step'],['s','three'],['f','three']]],7:[[['l','xor'],['s','three'],['f','three']],[['l','xor'],['f','three'],['z','step']],[['l','and'],['s','three'],['f','three']]]};
const RSAY={step:k=>`${NAME[k]} changes by the same step each time`,three:k=>`each row uses the same three of ${NAME[k]}, in a different order`,row:k=>`${NAME[k]} stays the same along each row`,col:k=>`${NAME[k]} stays the same down each column`,add:()=>'the first two numbers of shapes add up to the third',take:()=>'the second number is taken from the first to give the third',xor:()=>'lines in both of the first two pictures cancel out; lines in only one of them stay',or:()=>'the third picture has every line from the first two',and:()=>'only lines found in both of the first two pictures stay'};
function matrix(R,lv){for(let go=0;go<400;go++){const P=pk(R,ALT[lv]||[PLAN[lv]]),V={s:0,n:1,z:1,f:0,r:0,l:0},G=[...Array(9)].map(()=>({...V})),used=P.map(p=>p[0]),turn=used.includes('r'),line=used.includes('l');
  const base=pk(R,DOM.s),bf=pk(R,[0,1,2,3]);G.forEach(c=>{c.s=base;c.f=line?0:bf;if(turn&&!used.includes('s'))c.s=6});let fine=true;
  for(const[k,ru]of P){const v=fill(R,k,ru);if(!v||v.some(x=>!DOM[k].includes(x))){fine=false;break}G.forEach((c,i)=>c[k]=v[i])}if(!fine)continue;if(turn&&used.includes('s'))G.forEach(c=>c.s=[6,7,8][c.s%3]);if(turn&&used.includes('s')&&new Set(G.slice(0,3).map(c=>c.s)).size<3&&P.find(p=>p[0]==='s')[1]==='three')continue;
  /* the separate check: along the rows and down the columns, nothing may point to a different answer */
  let clear=true;for(const k of used){const val=c=>k==='s'&&turn?c.s-6:c[k],rows=[0,1,2].map(r=>[0,1,2].map(c=>val(G[r*3+c]))),cols=[0,1,2].map(c=>[0,1,2].map(r=>val(G[r*3+c]))),want=val(G[8]),a=readings(k,rows),b=readings(k,cols);if([...a,...b].some(v=>v!==want)||!a.length&&!b.length){clear=false;break}}if(!clear)continue;
  if(new Set(G.map(c=>JSON.stringify(c))).size<3)continue;
  /* wrong answers: each is right about some things and wrong about others, in balanced numbers, so the odd one out gives nothing away */
  const ans=G[8],near=(k)=>{const seen=[...new Set(G.slice(0,8).map(c=>c[k]))].filter(v=>v!==ans[k]);let o=seen.length?pk(R,seen):null;if(k==='l'){const t=[ans.l^(1<<ri(R,0,5)),G[6].l|G[7].l,G[6].l&G[7].l,G[6].l^G[7].l].filter(v=>v&&v!==ans.l);o=pk(R,t)}if(o==null){const d=(turn&&k==='s'?[6,7,8]:DOM[k]).filter(v=>v!==ans[k]);o=pk(R,d)}return o},O=[ans],K=shuf(R,used.length>1?used:[...used,pk(R,['f','z','s'].filter(k=>!used.includes(k)&&!(k==='s'&&turn)&&!(line&&k==='z')))]);
  const A=near(K[0]),B=near(K[1]);if(A==null||B==null)continue;for(const c of[{[K[0]]:A},{[K[1]]:B},{[K[0]]:A,[K[1]]:B}])O.push({...ans,...c});for(let t=0;t<60&&O.length<6;t++){const k=pk(R,K),c={...pk(R,O),[k]:near(k)};if(!O.some(o=>same(o,c)))O.push(c)}
  if(O.length<6||new Set(O.map(o=>cell(o))).size<6||new Set(O.map(o=>JSON.stringify(o))).size<6)continue;const o=shuf(R,O);
  return{area:'pat',b:BL[lv]+(used.length-1)*.08,q:'Which picture completes the pattern?',grid:G.slice(0,8).map(c=>cell(c)),opts:o.map(c=>cell(c)),pic:1,a:o.findIndex(c=>same(c,ans)),hint:'Look along the rows. '+cap(RSAY[P[0][1]](P[0][0]))+'.',why:cap(P.map(([k,r])=>RSAY[r](k)).join('; '))+'.'}}
 return matrix(R,Math.max(1,lv-1))}
const cap=s=>s[0].toUpperCase()+s.slice(1);
/* one cell as a picture */
function one(s,x,y,r,f,t){const F=['#fff','url(#h1)','#9fb0c8','#1b2a4a'][f],st=`fill="${F}" stroke="#1b2a4a" stroke-width="3.2" stroke-linejoin="round"`,P=(n,r2,o=-90)=>[...Array(n)].map((_,i)=>{const a=(o+i*360/n)*Math.PI/180,q=r2&&i%2?r2:r;return`${(x+Math.cos(a)*q).toFixed(1)},${(y+Math.sin(a)*q).toFixed(1)}`}).join(' '),poly=p=>`<polygon points="${p}" ${st}/>`;
 let g;if(s===0)g=`<circle cx="${x}" cy="${y}" r="${r*.92}" ${st}/>`;else if(s===1)g=`<rect x="${x-r*.82}" y="${y-r*.82}" width="${r*1.64}" height="${r*1.64}" ${st}/>`;else if(s===2)g=poly(P(3));else if(s===3)g=poly(P(4));else if(s===4)g=poly(P(5));else if(s===5)g=poly(P(10,r*.45));
 else if(s===6)g=poly(`${x},${y-r} ${x+r*.75},${y} ${x+r*.3},${y} ${x+r*.3},${y+r} ${x-r*.3},${y+r} ${x-r*.3},${y} ${x-r*.75},${y}`);else if(s===7)g=`<path d="M${x-r*.6} ${y+r}V${y-r}H${x+r*.7}V${y-r*.35}H${x}V${y+r}Z" ${st}/>`;else g=`<path d="M${x} ${y-r}A${r} ${r} 0 0 1 ${x} ${y+r}Z" ${st}/><circle cx="${x+r*.4}" cy="${y-r*.35}" r="${r*.14}" fill="#1b2a4a"/>`;
 return t?`<g transform="rotate(${t*45} ${x} ${y})">${g}</g>`:g}
const LN=[[18,18,82,18],[18,82,82,82],[18,18,18,82],[82,18,82,82],[18,18,82,82],[82,18,18,82]];
const SPOT={1:[[50,50]],2:[[30,50],[70,50]],3:[[50,28],[28,70],[72,70]],4:[[29,29],[71,29],[29,71],[71,71]],5:[[26,26],[74,26],[50,50],[26,74],[74,74]],6:[[29,22],[71,22],[29,50],[71,50],[29,78],[71,78]]};
function cell(c){const r=(c.n===1?[17,25,33]:c.n<4?[11,16,19]:[8,11,13])[c.z];return(c.l?`<g stroke="#c2452d" stroke-width="5" stroke-linecap="round">${LN.map((l,i)=>c.l>>i&1?`<line x1="${l[0]}" y1="${l[1]}" x2="${l[2]}" y2="${l[3]}"/>`:'').join('')}</g>`:'')+SPOT[c.n].map(p=>one(c.s,p[0],p[1],c.l?r*.62:r,c.f,c.r)).join('')}
const HATCH='<defs><pattern id="h1" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#fff"/><line x1="0" y1="0" x2="0" y2="7" stroke="#1b2a4a" stroke-width="3"/></pattern></defs>';
const svg=(g,v)=>`<svg viewBox="0 0 ${v||'100 100'}" aria-hidden="true">${HATCH}${g}</svg>`;
/* ---------- number series: typed answers, so there is nothing to guess from ---------- */
function series(R,lv){for(let t=0;t<300;t++){let s=[],w='',h='';const f=pk(R,{1:['add','sub'],2:['dbl','alt','add2'],3:['quad','mix','alt2'],4:['two','geo1','fib'],5:['diff2','sq','two2'],6:['mulgrow','fibk','altmul'],7:['tri','cube','sqgap']}[lv]);
  if(f==='add'){const a=ri(R,2,15),d=ri(R,3,9);s=[0,1,2,3,4,5].map(i=>a+i*d);w=`Add ${d} each time.`;h='How much does it grow by each time?'}
  if(f==='sub'){const d=ri(R,3,9),a=d*6+ri(R,3,20);s=[0,1,2,3,4,5].map(i=>a-i*d);w=`Take away ${d} each time.`;h='How much does it fall by each time?'}
  if(f==='dbl'){const a=ri(R,2,7),k=pk(R,[2,2,3]);s=[0,1,2,3,4,5].slice(0,k===3?5:6).map(i=>a*k**i);w=`Multiply by ${k} each time.`;h='Try multiplying, not adding.'}
  if(f==='add2'){const a=ri(R,40,90),d=ri(R,11,19);s=[0,1,2,3,4,5].map(i=>a+i*d);w=`Add ${d} each time.`;h='The gap never changes.'}
  if(f==='alt'){const a=ri(R,3,15),p=ri(R,4,9),q=ri(R,1,p-2);s=[a];for(let i=0;i<6;i++)s.push(s[i]+(i%2?-q:p));w=`Add ${p}, then take away ${q}, and repeat.`;h='Two steps take turns.'}
  if(f==='quad'){const a=ri(R,1,9),d=ri(R,1,5),e=ri(R,1,3);s=[a];for(let i=0;i<5;i++)s.push(s[i]+d+i*e);w=`The gaps grow by ${e} each time: ${s.slice(1).map((v,i)=>v-s[i]).join(', ')}.`;h='Write down the gaps between the numbers.'}
  if(f==='mix'){const a=ri(R,1,5),c=pk(R,[-1,1,2,3]);s=[a];for(let i=0;i<5;i++)s.push(s[i]*2+c);w=`Double, then ${c<0?'take away '+-c:'add '+c}.`;h='Each number is a bit more or less than double the one before.'}
  if(f==='alt2'){const a=ri(R,2,6),p=ri(R,2,6);s=[a];for(let i=0;i<6;i++)s.push(i%2?s[i]*2:s[i]+p);w=`Add ${p}, then double, and repeat.`;h='Two different steps take turns.'}
  if(f==='two'){const a=ri(R,2,9),d=ri(R,2,6),b=ri(R,20,40),e=ri(R,2,6);s=[0,1,2,3].flatMap(i=>[a+i*d,b-i*e]);w=`Two series take turns: one goes up by ${d}, the other down by ${e}.`;h='Look at every other number.'}
  if(f==='geo1'){const a=ri(R,2,4),c=pk(R,[-2,-1,1,2]);s=[a];for(let i=0;i<4;i++)s.push(s[i]*3+c);w=`Multiply by 3, then ${c<0?'take away '+-c:'add '+c}.`;h='Compare each number with three times the one before.'}
  if(f==='fib'){s=[ri(R,1,6),ri(R,2,9)];for(let i=0;i<5;i++)s.push(s[i]+s[i+1]);w='Each number is the two before it added together.';h='Use two earlier numbers at once.'}
  if(f==='diff2'){const a=ri(R,1,9),d=ri(R,1,3);s=[a];for(let i=0;i<5;i++)s.push(s[i]+d*2**i);w=`The gaps double: ${s.slice(1).map((v,i)=>v-s[i]).join(', ')}.`;h='Write down the gaps, then look at how the gaps change.'}
  if(f==='sq'){const c=pk(R,[-2,-1,1,2,3,5]),o=ri(R,1,4);s=[0,1,2,3,4,5].map(i=>(i+o)**2+c);w=`Square numbers ${c<0?'less '+-c:'plus '+c}: ${s.map((_,i)=>(i+o)+'²').join(', ')}.`;h='These are all close to square numbers.'}
  if(f==='two2'){const a=ri(R,2,5),b=ri(R,3,12),e=ri(R,3,8);s=[0,1,2,3].flatMap(i=>[a*2**i,b+i*e]);w=`Two series take turns: one doubles, the other goes up by ${e}.`;h='Look at every other number.'}
  if(f==='mulgrow'){const a=ri(R,1,4);s=[a];for(let i=0;i<5;i++)s.push(s[i]*(i+1)+(i+1));w='Multiply by 1 and add 1, multiply by 2 and add 2, then 3, 4 and 5.';h='The step uses 1, then 2, then 3…'}
  if(f==='fibk'){const k=pk(R,[-2,-1,1,2,3]);s=[ri(R,2,6),ri(R,3,9)];for(let i=0;i<5;i++)s.push(s[i]+s[i+1]+k);w=`Add the two before, then ${k<0?'take away '+-k:'add '+k}.`;h='Add two neighbours and compare with the next number.'}
  if(f==='altmul'){const a=ri(R,2,5),c=ri(R,2,5);s=[a];for(let i=0;i<6;i++)s.push(i%2?s[i]-c:s[i]*3);w=`Multiply by 3, then take away ${c}, and repeat.`;h='One step multiplies, the other takes away.'}
  if(f==='tri'){const p=ri(R,1,5),g=ri(R,1,4),k=ri(R,1,3);let x=p,d=g,e=k;s=[x];for(let i=0;i<6;i++){x+=d;d+=e;e+=k;s.push(x)}w=`The gaps of the gaps go up by ${k}.`;h='Take gaps twice.'}
  if(f==='cube'){const c=pk(R,[-3,-1,1,2,4]);s=[1,2,3,4,5,6].map(i=>i**3+c);w=`Cube numbers (1, 8, 27, 64…) ${c<0?'less '+-c:'plus '+c}.`;h='1×1×1, 2×2×2, 3×3×3…'}
  if(f==='sqgap'){const a=ri(R,1,12);s=[a];for(let i=1;i<7;i++)s.push(s[i-1]+(i%2?i*i:-i));w='Add 1², take away 2, add 3², take away 4, add 5², take away 6.';h='The odd steps go up a lot, the even steps come down a little.'}
  if(s.some(v=>v<0||v>4000||!Number.isInteger(v)))continue;const n=s.pop();if(simple(s,f).some(v=>v!==n))continue;return{area:'num',b:BL[lv],q:'What number comes next?',ser:s,num:n,hint:h,why:w}}return series(R,1)}
/* other easy readings of a series; if one fits all the numbers shown but leads somewhere else, the series is not fair */
function simple(s,f){const o=[],n=s.length,g=s.slice(1).map((v,i)=>v-s[i]),l=s[n-1];if(g.every(x=>x===g[0]))o.push(l+g[0]);const e=g.slice(1).map((v,i)=>v-g[i]);if(e.every(x=>x===e[0]))o.push(l+g[g.length-1]+e[0]);if(s[0]&&s.every((v,i)=>!i||v*s[0]===s[i-1]*s[1]))o.push(l*s[1]/s[0]);if(n>4&&s.every((v,i)=>i<2||v===s[i-1]+s[i-2]))o.push(l+s[n-2]);if(n>5&&s.every((v,i)=>i<3||v-s[i-2]===s[i-1]-s[i-3]&&0))o.push(0);
 const a=s[1]-s[0]?(s[2]-s[1])/(s[1]-s[0]):0,b=s[1]-a*s[0];if(n>4&&a&&s.every((v,i)=>!i||Math.abs(v-(a*s[i-1]+b))<1e-9))o.push(Math.round((a*l+b)*1e6)/1e6);return o}
/* ---------- words ---------- type | difficulty | question | answer | wrong, wrong, wrong, wrong | why */
const WORDS=`a|-2.2|HAND is to GLOVE as FOOT is to…|sock|leg,toe,step,ankle|A glove is worn on a hand; a sock is worn on a foot.
a|-2|PUPPY is to DOG as CALF is to…|cow|farm,horse,milk,leg|A calf is a young cow.
a|-1.9|PEN is to WRITE as KNIFE is to…|cut|fork,sharp,metal,kitchen|Each is a tool and what it does.
a|-1.7|HOT is to COLD as FULL is to…|empty|heavy,glass,half,large|They are opposites.
a|-1.5|PAGE is to BOOK as PETAL is to…|flower|garden,leaf,scent,colour|Each is a part of the whole.
a|-1.3|AUTHOR is to NOVEL as COMPOSER is to…|symphony|orchestra,piano,concert,conductor|Each creates the work.
a|-1.1|FISH is to SHOAL as WOLF is to…|pack|den,cub,howl,forest|Each is the name for a group.
a|-1|THERMOMETER is to TEMPERATURE as SCALES are to…|weight|kitchen,balance,heavy,fish|Each measures that quantity.
a|-.8|OPTIMIST is to HOPE as PESSIMIST is to…|gloom|anger,truth,luck,sadness|Each is known for that outlook on the future.
a|-.6|BUD is to BLOOM as DAWN is to…|day|night,sun,morning star,sleep|Each is the start that grows into the other.
a|-.5|FRUGAL is to WASTEFUL as HUMBLE is to…|boastful|modest,poor,quiet,careful|They are opposites.
a|-.3|CARTOGRAPHER is to MAP as ARCHITECT is to…|blueprint|bricks,builder,city,compass|Each draws that kind of plan.
a|-.2|DROUGHT is to RAIN as FAMINE is to…|food|hunger,desert,harvest time,war|Each is a severe lack of that thing.
a|0|WHISPER is to SHOUT as STROLL is to…|sprint|walk,path,limp,wander|The same act, gentle and then at full strength.
a|.1|ANCHOR is to SHIP as ROOTS are to…|tree|soil,water,leaves,harbour|Each holds the other in place.
a|.3|PROLOGUE is to PLAY as OVERTURE is to…|opera|curtain,violin,finale,audience|Each comes first and introduces the work.
a|.4|CANDID is to EVASIVE as GENEROUS is to…|miserly|wealthy,kind,honest,greedy|They are opposites: someone generous gives, someone miserly will not. Greedy means wanting more, not refusing to give.
a|.6|ANTIDOTE is to POISON as REBUTTAL is to…|argument|courtroom,apology,lawyer,evidence|Each counters the other.
a|.7|MITIGATE is to SEVERITY as MUFFLE is to…|loudness|silence,scarf,voice,warmth|Each means to make that quality less.
a|.9|ARID is to MOISTURE as DESTITUTE is to…|wealth|poverty,charity,hunger,desert|Each describes being without it.
a|1|EPHEMERAL is to LASTING as OPAQUE is to…|transparent|solid,dark,glassy,cloudy|They are opposites.
a|1.2|PEDANT is to DETAIL as GLUTTON is to…|food|hunger,weight,greed,manners|Each is excessively concerned with it.
a|1.3|SOPORIFIC is to SLEEP as EMETIC is to…|vomiting|medicine,calm,fever,waking|Each brings that on.
a|1.5|LACONIC is to WORDS as PARSIMONIOUS is to…|money|speech,honesty,food,time|Each is sparing with it.
a|1.7|PALLIATE is to PAIN as PLACATE is to…|anger|peace,crowd,illness,guilt|Each means to ease it.
a|1.9|HEGEMONY is to DOMINANCE as ENMITY is to…|hostility|friendship,envy,power,indifference|They mean nearly the same.
a|2.1|PROFLIGATE is to THRIFT as TACITURN is to…|talkativeness|silence,honesty,shyness,calm|Each describes someone who lacks that quality.
o|-2.1|Which one does not belong?|carrot|apple,pear,plum,cherry|The others are fruits that grow on trees.
o|-1.8|Which one does not belong?|Tuesday|March,June,August,May|The others are months.
o|-1.4|Which one does not belong?|bat|robin,eagle,penguin,ostrich|A bat is a mammal; the others are birds.
o|-1|Which one does not belong?|circle|square,rhombus,trapezium,rectangle|The others have four straight sides.
o|-.7|Which one does not belong?|cello|trumpet,flute,trombone,clarinet|A cello is played with a bow; the others are blown.
o|-.4|Which one does not belong?|spider|ant,beetle,wasp,butterfly|A spider has eight legs and is not an insect.
o|-.1|Which one does not belong?|27|11,17,23,31|27 is 3 × 9; the others are prime.
o|.2|Which one does not belong?|bronze|iron,copper,tin,gold|Bronze is a mixture of metals; the others are elements.
o|.5|Which one does not belong?|flour|wheat,barley,oats,rye|Flour is milled; the others are grains as they grow.
o|.8|Which one does not belong?|sonnet|chapter,preface,index,appendix|A sonnet is a poem; the others are parts of a book.
o|1.1|Which one does not belong?|placid|irate,livid,incensed,furious|Placid means calm; the others mean angry.
o|1.4|Which one does not belong?|50|36,49,64,81|The others are square numbers.
o|1.6|Which one does not belong?|verbose|terse,concise,succinct,pithy|Verbose means using too many words; the others mean using few.
o|1.9|Which one does not belong?|abate|burgeon,proliferate,mushroom,escalate|Abate means to lessen; the others mean to grow.
m|-1.6|Which word means nearly the same as RAPID?|quick|loud,smooth,early,rough|
m|-1.2|Which word means nearly the same as ANNUAL?|yearly|monthly,rare,ancient,final|
m|-.9|Which word means nearly the same as HAZARDOUS?|dangerous|hopeless,misty,careless,accidental|
m|-.5|Which word means nearly the same as RELUCTANT?|unwilling|sorry,tired,relevant,shy|
m|0|Which word means nearly the same as AMBIGUOUS?|unclear|eager,huge,false,equal|
m|.4|Which word means nearly the same as TENACIOUS?|persistent|tense,delicate,hostile,brief|
m|.8|Which word means nearly the same as CORROBORATE?|confirm|decay,cooperate,argue,question|
m|1.1|Which word means nearly the same as UBIQUITOUS?|everywhere at once|strange,unique,unwanted,all-powerful|Ubiquitous means found everywhere.
m|1.4|Which word means nearly the same as CAPRICIOUS?|unpredictable|spacious,greedy,goat-like,charming|
m|1.7|Which word means nearly the same as OBFUSCATE?|confuse|darken,refuse,destroy,insist|To obfuscate is to make something hard to understand.
m|2|Which word means nearly the same as PERSPICACIOUS?|shrewd|sweaty,stubborn,see-through,hopeful|Perspicacious means quick to see and understand.
m|2.3|Which word means nearly the same as INIMICAL?|harmful|unique,copied,friendly,minimal|Inimical means hostile or harmful.`.split('\n').map(l=>{const[t,b,q,a,w,y]=l.split('|');return{t,b:+b,q,a,w:w.split(','),y}});
function word(R,lv,used){const T=BL[lv],L=WORDS.map((w,i)=>[w,i]).filter(([,i])=>!(used||[]).includes('w'+i)).sort((a,b)=>Math.abs(a[0].b-T)-Math.abs(b[0].b-T)).slice(0,5),[w,i]=pk(R,L),o=shuf(R,[w.a,...w.w]);return{area:'wrd',id:'w'+i,b:w.b,q:w.q,opts:o,a:o.indexOf(w.a),hint:{a:'Put the first pair into a sentence, then try each answer in the same sentence.',o:'Four of them share something exact. Find that first.',m:'Try each word in a sentence in place of the capital one.'}[w.t],why:w.y||`${cap(w.q.match(/[A-Z]{3,}/)[0].toLowerCase())} means ${w.a}.`}}
/* logic: checked by going through every possible case */
const WHO=['Ash','Bryn','Cleo','Dev','Esme','Finn'],perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));
function logic(R,lv){if(lv<=2||R()<.5){const n=[0,4,4,4,4,5,5,6][lv],N=shuf(R,WHO).slice(0,n),W=pk(R,[['taller','shorter','tallest'],['older','younger','oldest'],['faster','slower','fastest']]),P=perms(N);
  for(let t=0;t<200;t++){const T=shuf(R,N),C=[];let L=P;for(let g=0;g<40&&L.length>1;g++){const kind=R(),i=ri(R,0,n-2),j=ri(R,i+1,n-1);let c;if(kind<.62||lv<4)c=R()<.5?[`${T[i]} is ${W[0]} than ${T[j]}.`,p=>p.indexOf(T[i])<p.indexOf(T[j])]:[`${T[j]} is ${W[1]} than ${T[i]}.`,p=>p.indexOf(T[i])<p.indexOf(T[j])];else if(kind<.82){const x=pk(R,N),k=T.indexOf(x);const y=pk(R,[0,n-1].filter(v=>v!==k));if(y==null)continue;c=[`${x} is not the ${y?W[2].replace('tallest','shortest').replace('oldest','youngest').replace('fastest','slowest'):W[2]}.`,p=>p.indexOf(x)!==y]}else{const d=j-i;if(d<2)continue;c=[`Exactly ${['','one person comes','two people come','three people come','four people come'][d-1+0]||''} between ${T[i]} and ${T[j]}.`,p=>Math.abs(p.indexOf(T[i])-p.indexOf(T[j]))===d]}
     const M=L.filter(c[1]);if(M.length<L.length){L=M;C.push(c)}}if(L.length!==1||C.length>n+1||C.some(c=>/Exactly +between/.test(c[0])))continue;const k=lv<=2?pk(R,[0,n-1]):ri(R,0,n-1),end=[W[2],'second '+W[2],'third '+W[2],'fourth '+W[2],'fifth '+W[2],'sixth '+W[2]],q=k===n-1?W[2].replace('tallest','shortest').replace('oldest','youngest').replace('fastest','slowest'):end[k],o=shuf(R,N);
    return{area:'wrd',b:BL[lv]+.1,q:`Who is the ${q}?`,facts:shuf(R,C.map(c=>c[0])),opts:o,a:o.indexOf(L[0][k]),hint:'Write the names in a line and move them as you read each fact.',why:`From ${W[2]} down: ${L[0].join(', ')}.`}}}
 /* all, some and none, with made-up words so nothing can be known already. Checked against every way three groups can overlap */
 const Q=shuf(R,['blims','trogs','fendles','wuzzes','plinks','dravs','quells','norbs']).slice(0,3),S=[['All',(a,b)=>!(a&~b),'All @1 are @2.'],['No',(a,b)=>!(a&b),'No @1 are @2.'],['Some',(a,b)=>!!(a&b),'Some @1 are @2.'],['Not',(a,b)=>!!(a&~b),'Some @1 are not @2.']],say=(f,a,b)=>f[2].replace('@1',Q[a]).replace('@2',Q[b]);
 const worlds=[];for(let w=1;w<256;w++){const g=[0,1,2].map(k=>[...Array(8).keys()].filter(r=>w>>r&1&&r>>k&1).reduce((m,r)=>m|1<<r,0));if(g.every(Boolean))worlds.push(g)}
 for(let t=0;t<300;t++){const p1=[pk(R,lv<5?S.slice(0,2):S),...shuf(R,[0,1])],p2=[pk(R,S),...shuf(R,[1,2])],L=worlds.filter(g=>p1[0][1](g[p1[1]],g[p1[2]])&&p2[0][1](g[p2[1]],g[p2[2]]));if(L.length<2)continue;const C=S.flatMap(f=>[[f,0,2],[f,2,0]]),sure=C.filter(([f,a,b])=>L.every(g=>f[1](g[a],g[b]))),no=C.filter(c=>!sure.includes(c));
  const none=lv>=6&&!sure.length&&R()<.12;if(!none&&!sure.length)continue;const ans=none?null:pk(R,sure),wr=shuf(R,no).slice(0,3).map(c=>say(...c)),o=shuf(R,[...new Set([...(ans?[say(...ans)]:[]),...wr])]).concat('None of these has to be true.');if(o.length<4||(!none&&sure.length>2&&lv>4))continue;
  return{area:'wrd',b:BL[lv]+.15,q:'Which of these must be true?',facts:[say(...p1),say(...p2)],opts:o,a:ans?o.indexOf(say(...ans)):o.length-1,hint:'Draw three circles and look for the case that breaks each answer.',why:none?'You can draw a case that breaks each of the other answers.':`Any way you draw it, ${say(...ans).toLowerCase()}`}}return word(R,lv)}
/* ---------- shapes in space ---------- */
const norm=P=>{const x=Math.min(...P.map(p=>p[0])),y=Math.min(...P.map(p=>p[1]));return P.map(p=>[p[0]-x,p[1]-y]).sort((a,b)=>a[0]-b[0]||a[1]-b[1])},rot=P=>norm(P.map(([x,y])=>[-y,x])),mir=P=>norm(P.map(([x,y])=>[-x,y])),turns=P=>{const o=[norm(P)];for(let i=0;i<3;i++)o.push(rot(o[i]));return o},eqR=(P,Q)=>{const q=JSON.stringify(norm(Q));return turns(P).some(t=>JSON.stringify(t)===q)};
function polyo(R,n){const P=[[0,0]];while(P.length<n){const[x,y]=pk(R,P),d=pk(R,[[1,0],[-1,0],[0,1],[0,-1]]),c=[x+d[0],y+d[1]];if(!P.some(p=>same(p,c)))P.push(c)}return norm(P)}
const drawP=(P,t)=>{const w=Math.max(...P.map(p=>p[0]))+1,h=Math.max(...P.map(p=>p[1]))+1,s=Math.min(17,72/Math.max(w,h)),x=50-w*s/2,y=50-h*s/2;return`<g transform="rotate(${t} 50 50)">${P.map(p=>`<rect x="${(x+p[0]*s).toFixed(1)}" y="${(y+p[1]*s).toFixed(1)}" width="${s.toFixed(1)}" height="${s.toFixed(1)}" fill="#7f9fd6" stroke="#1b2a4a" stroke-width="2.4"/>`).join('')}</g>`};
function turnQ(R,lv){const n=[0,4,4,5,6,6,7,8][lv];for(let t=0;t<500;t++){const P=polyo(R,n);if(eqR(P,mir(P)))continue;const bad=[];for(let k=0;k<200&&bad.length<4;k++){let Q;if(k<30&&bad.length<(lv>2?3:1)){Q=mir(P);if(bad.some(b=>b.m)&&lv<4)continue;if(bad.filter(b=>b.m).length>1)continue;Q=Object.assign(Q,{m:1})}else{Q=P.filter((_,i)=>i!==k%n);const c=polyo(R,n);Q=[...Q];const[x,y]=pk(R,Q),d=pk(R,[[1,0],[-1,0],[0,1],[0,-1]]),e=[x+d[0],y+d[1]];if(Q.some(q=>same(q,e)))continue;Q.push(e);Q=norm(Q);const con=[Q[0]];for(let z=0;z<n;z++)Q.forEach(q=>{if(!con.includes(q)&&con.some(o=>Math.abs(o[0]-q[0])+Math.abs(o[1]-q[1])===1))con.push(q)});if(con.length<n||eqR(P,Q)||bad.some(b=>!b.m&&eqR(b,Q)||eqR(mir(b),Q)&&0))continue}bad.push(Q)}
   if(bad.length<4)continue;const A=shuf(R,[0,1,2,3,4]),ang=lv>4?[35,125,215,305,80]:[90,180,270,90,180],mA=shuf(R,ang),O=[P,...bad],draw=O.map((Q,i)=>drawP(Q,i?mA[i]:pk(R,lv>4?[125,215,305]:[90,180,270])));if(new Set(draw).size<5)continue;return{area:'spa',b:BL[lv]-.1,q:'Which one is the same shape, only turned round? It must not be flipped over.',show:drawP(P,0),opts:A.map(i=>draw[i]),pic:1,a:A.indexOf(0),hint:'Pick one end of the shape and walk along it: note each left and right turn.',why:'The others are mirror images or have a square in a different place.'}}return turnQ(R,Math.max(1,lv-1))}
/* fold a square sheet, punch a hole, open it out */
function foldQ(R,lv){const n=lv<4?1:lv<6?2:3;for(let t=0;t<300;t++){let box=[0,0,8,8];const F=[];for(let i=0;i<n;i++){const w=box[2]-box[0],h=box[3]-box[1],d=pk(R,['l','r','t','b'].filter(k=>(k==='l'||k==='r'?w:h)>=4));if(!d)break;const mx=(box[0]+box[2])/2,my=(box[1]+box[3])/2,B=[...box];if(d==='l')box=[mx,box[1],box[2],box[3]];if(d==='r')box=[box[0],box[1],mx,box[3]];if(d==='t')box=[box[0],my,box[2],box[3]];if(d==='b')box=[box[0],box[1],box[2],my];F.push({d,from:B,to:[...box],mx,my})}if(F.length<n)continue;
  const k=lv>4&&n<3?2:1,H=[];while(H.length<k){const h=[ri(R,box[0],box[2]-1),ri(R,box[1],box[3]-1)];if(!H.some(x=>same(x,h)))H.push(h)}
  const open=(H,skip)=>{let P=H.map(h=>[...h]);for(let i=F.length-1;i>=0;i--){if(skip===i)continue;const f=F[i];P=P.concat(P.map(([x,y])=>f.d==='l'||f.d==='r'?[2*f.mx-1-x,y]:[x,2*f.my-1-y]))}return[...new Set(P.map(p=>p.join()))].sort()},ans=open(H),O=[ans],put=o=>{o=[...new Set(o)].sort();if(o.length&&!O.some(x=>same(x,o)))O.push(o)};
  const P=ans.map(s=>s.split(',').map(Number));put(open(H,F.length-1));put(P.map(([x,y])=>[7-y,x].join()));put(open(H.map(([x,y])=>[box[0]+box[2]-1-x,y])));put(open(H.map(([x,y])=>[x,box[1]+box[3]-1-y])));for(let q=0;q<40&&O.length<5;q++)put(open([[ri(R,box[0],box[2]-1),ri(R,box[1],box[3]-1)],...H.slice(1)]));if(O.length<5)continue;
  const sheet=(fold,holes)=>`<rect x="10" y="10" width="80" height="80" fill="${fold?'none':'#fffdf6'}" stroke="${fold?'#9aa8c0':'#1b2a4a'}" stroke-width="${fold?1.6:2.6}" ${fold?'stroke-dasharray="4 4"':''}/>${fold?`<rect x="${10+fold[0]*10}" y="${10+fold[1]*10}" width="${(fold[2]-fold[0])*10}" height="${(fold[3]-fold[1])*10}" fill="#cfdcf3" stroke="#1b2a4a" stroke-width="2.6"/>`:''}${holes.map(h=>{const[x,y]=typeof h==='string'?h.split(',').map(Number):h;return`<circle cx="${15+x*10}" cy="${15+y*10}" r="3.7" fill="#1b2a4a"/>`}).join('')}`;
  const o=shuf(R,O.slice(0,5));return{area:'spa',b:BL[lv]+.05,q:'The paper is folded, then a hole is punched through every layer. What does it look like opened out?',strip:[sheet(null,[]),...F.map(f=>sheet(f.to,[]))].concat(sheet(box,H)),opts:o.map(x=>sheet(null,x)),pic:1,a:o.findIndex(x=>same(x,ans)),hint:'Open one fold at a time. Each fold makes a mirror copy of every hole.',why:`Each fold doubles the holes, so there are ${ans.length}, mirrored across the fold lines.`}}return turnQ(R,lv)}
const spatial=(R,lv)=>R()<.5?turnQ(R,lv):foldQ(R,lv);
const MAKE={pat:matrix,num:series,wrd:(R,lv,used)=>R()<.62?word(R,lv,used):logic(R,lv),spa:spatial};
/* a repeatable random function, so a whole party can be asked the same questions */
const seeded=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* ===== the score =====
   Each answer moves an estimate of ability (in standard deviations from the adult average) using the usual three-number model of a
   test question: how hard it is, how sharply it separates people (1.35) and the chance of a lucky guess. */
const pRight=(th,it)=>{const c=it.num!=null?0:1/it.opts.length;return c+(1-c)/(1+Math.exp(-1.7*1.05*(th-it.b)))};
function ability(L,mu=0,sd=1.5){let W=0,M=0,S=0;for(let t=-4;t<=4.001;t+=.05){let w=-((t-mu)**2)/(2*sd*sd);for(const x of L)w+=Math.log(Math.max(1e-9,x.ok?pRight(t,x):1-pRight(t,x)));w=Math.exp(w);W+=w;M+=w*t;S+=w*t*t}const m=M/W;return{z:m,se:Math.sqrt(Math.max(1e-6,S/W-m*m))}}
const AREAS={pat:['Patterns','Seeing rules in shapes','.27'],num:['Numbers','Reasoning with numbers','.21'],wrd:['Words and logic','Verbal reasoning','.22'],spa:['Space','Turning and folding shapes','.14'],mem:['Memory','Holding things in mind','.10'],spd:['Speed','Quick, accurate checking','.06']};
/* memory: average longest run of digits for adults is about 6.6 forwards and 4.8 backwards; speed: about 25 right a minute on this task (our estimate) */
const memZ=(f,b)=>clampZ(((f-6.6)/1.3+(b-4.8)/1.35)/1.72),spdZ=(n,sec)=>clampZ((n*60/sec-25)/7),clampZ=z=>Math.max(-3.2,Math.min(3.2,z));
/* the areas go together in most people (about 0.5), so the total is spread wider than a plain average */
function total(A){let s=0,v=0,e=0;const K=Object.keys(A);for(const i of K){const w=+AREAS[i][2];s+=w*A[i].z;e+=w*w*A[i].se**2;for(const j of K)v+=w*+AREAS[j][2]*(i===j?1:.5)}const d=Math.sqrt(v),z=s/d,se=Math.sqrt(e+.0012)/d;return{iq:Math.round(Math.max(55,Math.min(145,100+15*z))),z,m:Math.max(5,Math.round(1.96*15*se))}}
const cdf=z=>{const t=1/(1+.2316419*Math.abs(z)),d=.3989423*Math.exp(-z*z/2),p=d*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return z>0?1-p:p};
