/* Going over a game of chess: what each move was worth and why, in words. No page code: the page gives it chess.js games and what the engine thought (look() in engine.js).
   Everything said here is worked out from the board or from the engine's own line, never guessed. Test: node src/chess/review.js */
const REV=(()=>{
const N={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'},V={p:1,n:3,b:3,r:5,q:9,k:100},other=c=>c==='w'?'b':'w';
/* a score in hundredths of a pawn as the chance of winning, out of 100, for whoever it is good for */
const chance=cp=>cp>9e4?100:cp<-9e4?0:50+50*(2/(1+Math.exp(-.00368*Math.max(-1200,Math.min(1200,cp))))-1);
const mateIn=cp=>Math.abs(cp)>9e4?Math.max(1,Math.ceil((100000-Math.abs(cp))/2)):0;
/* the kinds of move, best first: name, mark, colour, and how much of the chance of winning it may give away */
const KIND={best:['Best move','★','#3fae5a'],great:['Very good','✓','#6cbf4b'],good:['Fine','·','#9db58a'],slack:['Not the best','?!','#e8b83a'],mistake:['Mistake','?','#ef8a3a'],blunder:['Blunder','??','#e24b3c'],only:['Only move','□','#8aa0b8']};
const kindOf=(lost,same,only)=>only?'only':same?'best':lost<2?'great':lost<6?'good':lost<11?'slack':lost<20?'mistake':'blunder';
/* one move's score out of 100, and a game's: the middle of the average and of the worst parts, so one blunder shows without ruining everything */
const mark=lost=>Math.max(0,Math.min(100,103.2*Math.exp(-.0435*lost)-3.2));
const whole=L=>{if(!L.length)return null;const a=L.reduce((s,v)=>s+v,0)/L.length,h=L.length/L.reduce((s,v)=>s+1/Math.max(4,v),0);return Math.round((a+h)/2)};
const uciOf=m=>m.from+m.to+(m.promotion||''),play=(ch,u)=>{try{return ch.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})}catch(e){return null}};
/* what is standing on s for colour c, who attacks it and who guards it */
const hits=(ch,s,by)=>ch.attackers(s,by).map(q=>ch.get(q));
/* what the side to move can win by simply taking on s: worked out by swapping off, cheapest first */
function swap(Chess,fen,s){const ch=new Chess(fen);const go=()=>{const L=ch.moves({verbose:true}).filter(m=>m.to===s&&m.captured);if(!L.length)return 0;L.sort((a,b)=>V[a.piece]-V[b.piece]);const m=L[0],g=V[m.captured]+(m.promotion?V[m.promotion]-1:0);ch.move(m);const v=g-go();ch.undo();return Math.max(0,v)};return go()}
/* the pieces of colour c that could be won where they stand, dearest first: [square, piece, how much] */
function loose(Chess,fen,c){const p=fen.split(' ');if(p[1]===c){/* as if it were the other side's turn */p[1]=other(c);p[3]='-'}const f=p.join(' ');let ch;try{ch=new Chess(f)}catch(e){return[]}if(ch.inCheck()&&p[1]!==fen.split(' ')[1])return[];const o=[];for(const r of ch.board())for(const q of r)if(q&&q.color===c&&q.type!=='k'&&ch.attackers(q.square,other(c)).length){const v=swap(Chess,f,q.square);if(v>0)o.push([q.square,q.type,v])}return o.sort((a,b)=>b[2]-a[2])}
/* two or more things attacked at once by the piece on s that are worth having */
function fork(ch,s){const p=ch.get(s);if(!p)return[];const o=other(p.color),L=[];for(const r of ch.board())for(const q of r)if(q&&q.color===o&&q.type!=='p'&&ch.attackers(q.square,p.color).includes(s)&&(q.type==='k'||V[q.type]>V[p.type]||!ch.attackers(q.square,o).length))L.push(q);return L.length>1?L:[]}
const an=t=>(/^[aeiou]/.test(t)?'an ':'a ')+t,list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
/* what following a line does to the count of pieces for colour c: [gained, first thing taken from c, first thing c takes] */
function follow(Chess,fen,pv,c){const ch=new Chess(fen);let g=0,lost=null,won=null;const L=[];for(const u of pv){const m=play(ch,u);if(!m)break;L.push(m);if(m.captured){const v=V[m.captured];if(m.color===c){g+=v;won=won||m}else{g-=v;lost=lost||m}}if(m.promotion)g+=(m.color===c?1:-1)*(V[m.promotion]-1)}return{g,lost,won,L,ch}}
/* one move judged. b: {before, after (FENs), m (chess.js move), s0, pv0 (what the engine thought before it, for the mover), s1, pv1 (after it, for the other side), n legal moves}
   you: 'you' when the mover is the person reading, else their name; them: the other one */
function judge(Chess,b,you,them){const me=b.m.color,same=uciOf(b.m)===b.pv0[0]||b.m.san.endsWith('#'),now=-b.s1,lost=same?0:Math.max(0,chance(b.s0)-chance(now)),k=kindOf(lost,same,b.n===1),T=[],Y=you==='you',S=Y?'You':you,your=Y?'your':you+'\'s',s=Y?'':'s',theirs=them==='you'?'your':them+'\'s',ts=them==='you'?'':'s';
  const ba=new Chess(b.before),want=b.pv0[0]&&play(new Chess(b.before),b.pv0[0]),after=new Chess(b.after),m0=mateIn(b.s0),m1=mateIn(b.s1);
  if(k==='only')T.push('It was the only move allowed.');
  else if(k==='slack'||k==='mistake'||k==='blunder'){
    if(b.s0>9e4&&now<9e4)T.push(`${S} had checkmate in ${m0}${want?`, starting with <b>${want.san}</b>`:''}.`);
    if(b.s1>9e4)T.push(`It lets ${them} force checkmate in ${m1}.`);
    else{const f=follow(Chess,b.after,b.pv1.slice(0,3),me),q=f.L[0];
      if(q&&q.captured&&swap(Chess,b.after,q.to)>0)T.push(q.to===b.m.to?`${them[0].toUpperCase()+them.slice(1)} can just take the ${N[q.captured]} on ${q.to}${hits(after,q.to,me).length?', because it is attacked more than it is guarded':', and nothing guards it'}.`:`It leaves the ${N[q.captured]} on ${q.to} for ${them} to take.`);
      else if(q){const ch=new Chess(b.after);play(ch,b.pv1[0]);const F=fork(ch,q.to);if(F.length)T.push(`It allows <b>${q.san}</b>, attacking the ${list(F.slice(0,3).map(x=>N[x.type]))} at once.`);else if(f.lost&&f.g<0)T.push(`After <b>${q.san}</b>, ${your} ${N[f.lost.captured]} on ${f.lost.to} is lost.`)}}
    /* what was missed */if(want&&!(b.s0>9e4)){const f=follow(Chess,b.before,b.pv0.slice(0,3),me);if(want.captured&&swap(Chess,b.before,want.to)>0)T.push(`<b>${want.san}</b> would have won ${theirs} ${N[want.captured]} on ${want.to}.`);else{const ch=new Chess(b.before);play(ch,b.pv0[0]);const F=fork(ch,want.to);if(F.length)T.push(`<b>${want.san}</b> would have attacked the ${list(F.slice(0,3).map(x=>N[x.type]))} at once.`);else{/* was something of theirs in danger, and does the better move save it? */const L=loose(Chess,b.before,me)[0],A=L&&loose(Chess,ch.fen(),me).find(x=>x[1]===L[1]);if(L&&!A&&loose(Chess,b.after,me).some(x=>x[1]===L[1]&&x[0]===L[0]))T.push(`The ${N[L[1]]} on ${L[0]} was in danger, and <b>${want.san}</b> would have looked after it.`);else T.push(`<b>${want.san}</b> was stronger${f.g>0?`, winning ${f.won?an(N[f.won.captured]):'material'}`:''}.`)}}}
    if(!T.length)T.push('It gives away part of the advantage.')}
  else{const m=b.m;if(m.san.endsWith('#'))T.push('Checkmate!');else{if(now>9e4)T.push(`It forces checkmate in ${mateIn(now)}.`);if(m.captured){const v=swap(Chess,b.before,m.to);T.push(v>0?`It wins ${an(N[m.captured])}.`:`It swaps ${an(N[m.piece])} for ${an(N[m.captured])}.`)}const F=fork(after,m.to);if(F.length)T.push(`It attacks the ${list(F.slice(0,3).map(x=>N[x.type]))} at once.`);if(m.flags.includes('k')||m.flags.includes('q'))T.push('It tucks the king away and brings a rook into play.');if(m.promotion)T.push(`The pawn becomes ${an(N[m.promotion])}.`);
    if(!T.length){const L=loose(Chess,b.before,me)[0];if(L&&!loose(Chess,b.after,me).some(x=>x[0]===L[0]||x[1]===L[1]))T.push(L[0]===m.from?`It moves the ${N[L[1]]} out of danger.`:`It looks after the ${N[L[1]]} on ${L[0]}, which was in danger.`)}
    if(!T.length&&/^[nb]$/.test(m.piece)&&/[18]$/.test(m.from))T.push(`It brings ${an(N[m.piece])} into the game.`);if(!T.length&&m.piece==='p'&&/^[de][45]$/.test(m.to))T.push('It takes a share of the middle.');if(!T.length)T.push(k==='best'?'The strongest move there was.':want&&!same?`Just as sound as <b>${want.san}</b>.`:'A sound move.')}}
  return{k,lost,mark:k==='only'?null:mark(lost),T,want:want&&!same?{san:want.san,from:want.from,to:want.to}:null,cp:me==='w'?now:-now}}
/* the whole game: J the judged moves in order. Three turning points at most, each side's score and counts */
function sum(J,M){const o={};for(const c of['w','b']){const L=J.filter((_,i)=>M[i].color===c),n={};for(const j of L)n[j.k]=(n[j.k]||0)+1;o[c]={acc:whole(L.filter(j=>j.mark!=null).map(j=>j.mark)),n}}o.turn=J.map((j,i)=>[j.lost,i]).filter(x=>x[0]>=11).sort((a,b)=>b[0]-a[0]).slice(0,3).map(x=>x[1]).sort((a,b)=>a-b);return o}
/* a teacher's remark about the position for colour c, true or nothing */
function lesson(Chess,ch,c,ply){const L=loose(Chess,ch.fen(),c).filter(x=>x[2]>1)[0];if(L)return`Look at your ${N[L[1]]} on ${L[0]}. Is it safe?`;const home=c==='w'?'1':'8',B=ch.board().flat().filter(q=>q&&q.color===c),u=B.filter(q=>/[nb]/.test(q.type)&&q.square[1]===home&&'bcfg'.includes(q.square[0]));
  if(ply>8&&ply<30&&u.length>1)return`You still have ${u.length===2?'two':u.length===3?'three':'four'} pieces at home. Bring them out before you attack.`;const k=B.find(q=>q.type==='k');if(ply>14&&ply<36&&k&&k.square===(c==='w'?'e1':'e8')&&/[KQkq]/.test(ch.fen().split(' ')[2])&&new RegExp(c==='w'?'[KQ]':'[kq]').test(ch.fen().split(' ')[2]))return'Your king is still in the middle. Castling would make him feel better.';const f=loose(Chess,ch.fen(),other(c)).filter(x=>x[2]>1)[0];if(f&&ply>6)return`Something of mine isn't well guarded. Can you find it?`;return''}
return{judge,sum,chance,mateIn,KIND,N,V,swap,loose,fork,lesson,kindOf}})();
if(typeof module!=='undefined')module.exports=REV;
