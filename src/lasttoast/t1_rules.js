/* =================== THE LAST TOAST: THE RULES ===================
   No page code here. st is the whole game as plain data; act(st, i, a) checks and does one thing for player i. Chance comes only from rn(st).
   21 cards: six guests, six weapons, nine rooms. One of each is what really happened (st.sol); the rest are dealt out. Go to a room, say who did it and with what, and the
   next player round who has any of those three must show you one. What everybody could see is in st.log, so the computers (brain) work it all out again from that and never need
   anything kept for them: a phone that takes over the game knows as much as the one that left. */
const GUESTS=[
 {n:'Countess Ottoline Vex',s:'The Countess',c:'#8e4fc0',job:'Titled, broke and never wrong',line:'I was powdering my nose. For two hours.'},
 {n:'Captain Rufus Hale',s:'The Captain',c:'#2f7fd0',job:'Flying ace, retired, mostly',line:'If I’d done it, you’d never have found him.'},
 {n:'Dr Imogen Slade',s:'The Doctor',c:'#35a06a',job:'Surgeon with steady hands',line:'He was perfectly healthy. Until he wasn’t.'},
 {n:'Maestro Enzo Bellacorte',s:'The Maestro',c:'#e08a24',job:'Bandleader with debts',line:'I play the piano. I do not steal its wires.'},
 {n:'Miss Pearl Dupree',s:'The Film Star',c:'#e2477a',job:'Seventeen pictures, one Oscar, no alibi',line:'Darling, I only ever die on screen.'},
 {n:'Barnaby Crumb',s:'The Chef',c:'#d9c13a',job:'Cooked the last supper',line:'Nobody has ever complained about my sauce twice.'}];
const WEAPONS=[{n:'Ice Axe',v:'with an ice axe'},{n:'Poisoned Champagne',v:'with poisoned champagne'},{n:'Piano Wire',v:'with piano wire'},{n:'Bronze Bear',v:'with a bronze bear'},{n:'Ski Pole',v:'with a ski pole'},{n:'Curling Stone',v:'with a curling stone'}];
/* the hotel: x, y, how wide, how deep, doors as [the corridor square outside, side of the room it is on] */
const ROOMS=[
 {n:'Observatory',a:'the observatory',x:0,y:0,w:5,h:5,d:[[3,5,'s'],[5,2,'e']],p:8},
 {n:'Cinema',a:'the cinema',x:7,y:0,w:5,h:5,d:[[9,5,'s'],[6,3,'w']]},
 {n:'Swimming Bath',a:'the swimming bath',x:14,y:0,w:5,h:5,d:[[13,2,'w'],[16,5,'s']],p:4},
 {n:'Grill Room',a:'the grill room',x:0,y:7,w:5,h:6,d:[[5,9,'e'],[2,13,'s']]},
 {n:'Ski Room',a:'the ski room',x:0,y:15,w:5,h:6,d:[[3,14,'n'],[5,18,'e']],p:2},
 {n:'Lobby',a:'the lobby',x:7,y:15,w:5,h:6,d:[[9,14,'n'],[6,18,'w'],[12,18,'e']]},
 {n:'Boiler Room',a:'the boiler room',x:14,y:7,w:5,h:3,d:[[13,8,'w']]},
 {n:'Cocktail Bar',a:'the cocktail bar',x:14,y:11,w:5,h:4,d:[[13,12,'w'],[16,15,'s']]},
 {n:'Wine Cellar',a:'the wine cellar',x:14,y:17,w:5,h:4,d:[[13,18,'w'],[15,16,'n']],p:0}];
const BW=19,BH=21,STAIR={x:7,y:7,w:5,h:6},START=[[6,7],[6,12],[12,7],[12,12],[9,6],[9,13]];
/* cards by number: 0-5 guests, 6-11 weapons, 12-20 rooms */
const CN=21,KIND=c=>c<6?0:c<12?1:2,KN=[[0,6],[6,12],[12,21]],cardName=c=>c<6?GUESTS[c].n:c<12?WEAPONS[c-6].n:ROOMS[c-12].n;
const inRect=(q,x,y)=>x>=q.x&&x<q.x+q.w&&y>=q.y&&y<q.y+q.h,isHall=(x,y)=>x>=0&&y>=0&&x<BW&&y<BH&&!inRect(STAIR,x,y)&&!ROOMS.some(q=>inRect(q,x,y));
const DOORS={};ROOMS.forEach((q,i)=>q.d.forEach(d=>{(DOORS[d[0]+','+d[1]]=DOORS[d[0]+','+d[1]]||[]).push(i)}));
function rn(st){st.r=st.r+0x6D2B79F5|0;let t=Math.imul(st.r^st.r>>>15,1|st.r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const ri=(st,n)=>Math.floor(rn(st)*n),mix=(st,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=ri(st,i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
/* P: [{id, n, c (which guest is theirs), bot}] */
function deal(seed,P,o){const st=Object.assign({r:seed|0,n:0,lvl:'normal',ph:'turn',log:[],turns:0},o||{});st.sol=KN.map(([a,b])=>a+ri(st,b-a));const deck=mix(st,[...Array(CN).keys()].filter(c=>!st.sol.includes(c)));st.P=P.map(p=>({id:p.id,n:p.n,c:p.c,bot:p.bot?1:0,out:0,hand:[]}));const f=ri(st,P.length);deck.forEach((c,i)=>st.P[(f+i)%P.length].hand.push(c));st.P.forEach(p=>p.hand.sort((a,b)=>a-b));
 st.T=START.map(([x,y])=>({x,y,room:-1}));/* each weapon starts in a room of its own */const W=mix(st,[...Array(9).keys()]).slice(0,6);st.W=W;st.t=ri(st,P.length);st.d=null;st.called=[];return st}
const tok=(st,i)=>st.T[st.P[i].c],taken=(st,x,y,c)=>st.T.some((t,k)=>k!==c&&t.room<0&&t.x===x&&t.y===y);
/* everywhere within n steps for the piece c: squares and rooms, each with the way there */
function reach(st,c,n){const t=st.T[c],S=new Map(),Q=[],R={};const put=(x,y,k,from)=>{const id=x+','+y;if(!isHall(x,y)||S.has(id)||taken(st,x,y,c))return;S.set(id,{x,y,k,from});Q.push(id)};if(t.room<0){S.set(t.x+','+t.y,{x:t.x,y:t.y,k:0,from:null});Q.push(t.x+','+t.y)}else ROOMS[t.room].d.forEach(d=>put(d[0],d[1],1,null));
 while(Q.length){const id=Q.shift(),q=S.get(id);if(q.k>n)continue;if(DOORS[id])for(const r of DOORS[id])if(r!==t.room&&!R[r]&&q.k+1<=n)R[r]={k:q.k+1,from:id};if(q.k>=n)continue;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])put(q.x+a,q.y+b,q.k+1,id)}
 const way=id=>{const w=[];while(id){const q=S.get(id);w.unshift([q.x,q.y]);id=q.from}return w};return{S,R,way,sq:[...S.values()].filter(q=>q.k>0&&q.k<=n)}}
const alive=st=>st.P.filter(p=>!p.out);
/* what player i may do now */
function can(st,i){const me=i===st.t&&!st.P[i].out,t=tok(st,i);return{roll:me&&st.ph==='turn',pass:me&&st.ph==='turn'&&t.room>=0&&ROOMS[t.room].p!=null,stay:me&&st.ph==='turn'&&t.room>=0&&st.called.includes(i),go:me&&st.ph==='move',ask:me&&st.ph==='room',end:me&&(st.ph==='room'||st.ph==='shown'||st.ph==='done'),acc:me&&['turn','room','shown','done','move'].includes(st.ph),show:st.ph==='show'&&st.q.yes===i}}
function act(st,i,a){const C=can(st,i),p=st.P[i],t=p&&tok(st,i);if(st.ph==='end'||!p)return false;/* what has just happened, for the screens to show */const ev={k:a.k,i,from:t.room},was=st.n;const enter=r=>{t.room=r;t.x=t.y=-1;st.ph='room';st.called=st.called.filter(x=>x!==i)};
 if(a.k==='roll'){if(!C.roll)return false;st.d=[1+ri(st,6),1+ri(st,6)];const R=reach(st,p.c,st.d[0]+st.d[1]);st.ph=R.sq.length||Object.keys(R.R).length?'move':'done'}
 else if(a.k==='pass'){if(!C.pass)return false;st.path=null;st.d=null;enter(ROOMS[t.room].p);st.via=1}
 else if(a.k==='stay'){if(!C.stay)return false;st.d=null;enter(t.room)}
 else if(a.k==='go'){if(!C.go)return false;const R=reach(st,p.c,st.d[0]+st.d[1]);ev.c=p.c;ev.p=(a.r!=null?R.R[a.r]?R.way(R.R[a.r].from):[]:R.way(a.x+','+a.y)).filter(q=>!(t.room<0&&q[0]===t.x&&q[1]===t.y));ev.r=a.r;if(a.r!=null){if(!R.R[a.r])return false;enter(a.r)}else{const q=R.S.get(a.x+','+a.y);if(!q||q.k<1||q.k>st.d[0]+st.d[1])return false;t.room=-1;t.x=a.x;t.y=a.y;st.called=st.called.filter(x=>x!==i);st.ph='done'}}
 else if(a.k==='ask'){if(!C.ask||!(a.s>=0&&a.s<6&&a.w>=6&&a.w<12))return false;const r=12+t.room,q={by:i,s:a.s,w:a.w,r,no:[],yes:null,card:null,t:st.turns};/* the guest and the weapon are brought here */const T=st.T[a.s];if(T.room!==t.room){T.room=t.room;T.x=T.y=-1;const o=st.P.findIndex(x=>x.c===a.s);if(o>=0&&o!==i&&!st.called.includes(o))st.called.push(o)}st.W[a.w-6]=t.room;
  for(let k=1;k<st.P.length;k++){const j=(i+k)%st.P.length;if(st.P[j].hand.some(c=>c===a.s||c===a.w||c===r)){q.yes=j;break}q.no.push(j)}st.q=q;st.ph=q.yes==null?'shown':'show';if(q.yes==null)st.log.push(q)}
 else if(a.k==='show'){if(!C.show)return false;const q=st.q;if(![q.s,q.w,q.r].includes(a.c)||!p.hand.includes(a.c))return false;q.card=a.c;st.log.push(q);st.ph='shown'}
 else if(a.k==='end'){if(!C.end)return false;nextTurn(st)}
 else if(a.k==='acc'){if(!C.acc)return false;const A=[a.s,a.w,a.r];if(!(a.s>=0&&a.s<6&&a.w>=6&&a.w<12&&a.r>=12&&a.r<21))return false;const ok=A.every((c,k)=>c===st.sol[k]);st.acc={by:i,A,ok:ok?1:0,t:st.turns};st.log.push({acc:1,by:i,A,ok:ok?1:0,t:st.turns});if(ok){st.ph='end';st.win=i}else{p.out=1;const L=alive(st);if(L.length===1&&!L[0].bot&&0){}if(!L.length){st.ph='end';st.win=-1}else if(L.length===1&&st.P.length>1){st.ph='end';st.win=st.P.indexOf(L[0]);st.last=1}else nextTurn(st)}}
 else return false;if(a.k==='roll')ev.d=st.d;if(a.k==='ask'||a.k==='show')ev.q=JSON.parse(JSON.stringify(st.q));if(a.k==='acc')ev.a=st.acc;ev.t=st.t;st.ev=ev;st.n++;return true}
function nextTurn(st){st.turns++;st.d=null;st.q=null;st.via=0;let k=0;do{st.t=(st.t+1)%st.P.length}while(st.P[st.t].out&&++k<9);st.ph='turn'}

/* ---------- working it out ----------
   A table of every card against every player and the envelope: 1 they have it, -1 they don't, 0 can't tell. what: how much this mind can manage.
   see: cards shown to you. no: who couldn't answer. yes: somebody showed one of three (it must be the one left). count: how many cards everybody holds. */
/* miss: how much of other people's questions goes past them. own: only their own questions count */
const MIND={easy:{see:1,forget:.42},normal:{see:1,no:1,own:1,forget:.22},hard:{see:1,no:1,yes:1,miss:.62},all:{see:1,no:1,yes:1,count:1},person:{see:1,no:1,own:1}};
function solve(st,i,what){const n=st.P.length,E=n,K=[...Array(CN)].map(()=>Array(n+1).fill(0)),hand=st.P[i].hand;let ch=true,bad=false;const set=(c,p,v)=>{if(K[c][p]===v)return;if(K[c][p]){bad=true;return}K[c][p]=v;ch=true};
 for(let c=0;c<CN;c++)set(c,i,hand.includes(c)?1:-1);const L=st.log.filter(q=>!q.acc),clause=[];L.forEach((q,k)=>{const tri=[q.s,q.w,q.r];if(q.by!==i&&(what.own||what.miss&&((k*37+i*17+q.s*5+q.w)%100)/100<what.miss))return;if(what.see&&q.by===i&&q.card!=null&&!(what.forget&&((q.card*7+k*13+st.sol[0])%100)/100<what.forget))set(q.card,q.yes,1);if(what.no)q.no.forEach(p=>tri.forEach(c=>set(c,p,-1)));if(what.yes&&q.yes!=null&&q.yes!==i&&!(q.by===i))clause.push([q.yes,tri])});
 /* a wrong accusation tells everybody those three are not all right; only the plainest use of it is made */
 while(ch&&!bad){ch=false;for(let c=0;c<CN;c++){const y=K[c].indexOf(1);if(y>=0){for(let p=0;p<=n;p++)if(p!==y)set(c,p,-1)}else{const u=[];for(let p=0;p<=n;p++)if(!K[c][p])u.push(p);if(u.length===1)set(c,u[0],1)}}
  for(const[a,b]of KN){let yes=-1,un=[];for(let c=a;c<b;c++){if(K[c][E]===1)yes=c;else if(!K[c][E])un.push(c)}if(yes>=0)un.forEach(c=>set(c,E,-1));else if(un.length===1)set(un[0],E,1)}
  for(const[p,tri]of clause){if(tri.some(c=>K[c][p]===1))continue;const u=tri.filter(c=>!K[c][p]);if(u.length===1)set(u[0],p,1)}
  if(what.count)for(let p=0;p<n;p++){let y=0,u=[];for(let c=0;c<CN;c++){if(K[c][p]===1)y++;else if(!K[c][p])u.push(c)}const H=st.P[p].hand.length;if(y===H)u.forEach(c=>set(c,p,-1));else if(y+u.length===H)u.forEach(c=>set(c,p,1))}}
 return{K,E,left:KN.map(([a,b])=>{const o=[];for(let c=a;c<b;c++)if(K[c][E]!==-1)o.push(c);return o}),sure:KN.map(([a,b])=>{for(let c=a;c<b;c++)if(K[c][E]===1)return c;return -1})}}
/* what computer i does next, given where the game has got to */
function brain(st,i){const lv=st.lvl,M=solve(st,i,MIND[lv]),C=can(st,i),t=tok(st,i),h=st.P[i].hand,R=()=>Math.random(),pick=a=>a[Math.floor(R()*a.length)],done=M.left.map(l=>l.length===1);
 if(C.show){const q=st.q,L=[q.s,q.w,q.r].filter(c=>h.includes(c));/* show them something they have already seen, if you can */const seen=c=>st.log.filter(x=>!x.acc&&x.yes===i&&x.by===q.by&&x.card===c).length*4+st.log.filter(x=>!x.acc&&x.yes===i&&x.card===c).length+(c>=12?.5:0);return{k:'show',c:lv==='easy'?pick(L):L.sort((a,b)=>seen(b)-seen(a))[0]}}
 if(C.acc&&done.every(Boolean)&&!(st.ph==='move')&&(lv!=='easy'||st.ph!=='turn'||R()<.5))return{k:'acc',s:M.left[0][0],w:M.left[1][0],r:M.left[2][0]};
 const roomFit=r=>{const c=12+r;return M.K[c][M.E]===0?3+(lv==='hard'?M.K[c].filter((v,p)=>p<st.P.length&&v===0).length*.12:0):M.K[c][M.E]===1?2.2:h.includes(c)&&done[2]?2.2:.4};
 const far=(r,from)=>{/* rooms by how many steps away they are, round the corridors */const T={...st,T:st.T.map((q,k)=>({...q}))};return(reach(T,st.P[i].c,40).R[r]||{k:40}).k};
 if(st.ph==='turn'){if(C.stay&&roomFit(t.room)>=3)return{k:'stay'};if(C.pass&&roomFit(ROOMS[t.room].p)>=(roomFit(t.room)>=3&&C.stay?9:3))return{k:'pass'};return{k:'roll'}}
 if(st.ph==='move'){const n=st.d[0]+st.d[1],r0=reach(st,st.P[i].c,n),op=Object.keys(r0.R).map(Number).filter(r=>r!==t.room);const best=op.map(r=>[roomFit(r)+R()*(lv==='easy'?2.5:.2),r]).sort((a,b)=>b[0]-a[0])[0];const all=reach(st,st.P[i].c,40).R,goal=[...Array(9).keys()].filter(r=>all[r]&&r!==t.room).map(r=>[roomFit(r)*3-all[r].k*.32,r]).sort((a,b)=>b[0]-a[0])[0];
  if(best&&(best[0]>=2||!goal||lv==='easy'))return{k:'go',r:best[1]};if(best&&!goal)return{k:'go',r:best[1]};const w=goal&&reach(st,st.P[i].c,40).way(all[goal[1]].from),st0=t.room<0?1:0;if(w){for(let k=Math.min(w.length-1,n-1+st0);k>=st0;k--){const[x,y]=w[k];if(r0.S.has(x+','+y)&&r0.S.get(x+','+y).k>0&&r0.S.get(x+','+y).k<=n)return{k:'go',x,y}}}if(best)return{k:'go',r:best[1]};const s=pick(r0.sq);return{k:'go',x:s.x,y:s.y}}
 if(st.ph==='room'){const ch=k=>{const[a,b]=KN[k],un=M.left[k].filter(c=>M.K[c][M.E]===0);if(un.length){if(lv!=='hard')return pick(un);/* the one fewest people might still have settles it soonest */return un.map(c=>[M.K[c].filter((v,p)=>p<st.P.length&&v===0).length+R()*1.4,c]).sort((x,y)=>x[0]-y[0])[0][1]}const own=h.filter(c=>c>=a&&c<b);return own.length&&R()<.7?pick(own):M.left[k][0]??a+Math.floor(R()*(b-a))};return{k:'ask',s:ch(0),w:ch(1)}}
 return{k:'end'}}
/* the best thing you could know by now, and what to do about it */
function hintFor(st,i,marks){const M=solve(st,i,MIND.all),full=c=>cardName(c),C=can(st,i),left=M.left.map(l=>l.length);const who=p=>st.P[p].n;
 if(left.every(n=>n===1))return{t:`You can prove it. It was ${full(M.left[0][0])} in ${ROOMS[M.left[2][0]-12].a} ${WEAPONS[M.left[1][0]-6].v}. Accuse!`,acc:M.left.map(l=>l[0])};
 /* something the notebook hasn't got yet */for(let c=0;c<CN;c++)if(M.K[c][M.E]===-1&&!(marks&&marks[c]==='x')&&!st.P[i].hand.includes(c)){const p=M.K[c].indexOf(1),seen=st.log.some(q=>q.by===i&&q.card===c);if(p>=0&&!seen)return{t:`You can cross off ${full(c)}: ${who(p)} must have it. Look back at what they showed, and what they couldn’t.`,c}}
 for(let c=0;c<CN;c++)if(M.K[c][M.E]===1&&!(marks&&marks[c]==='y'))return{t:`${full(c)} is in the envelope: nobody else can have it.`,c};
 if(C.ask){const g=M.left[0].filter(c=>!M.K[c][M.E]),w=M.left[1].filter(c=>!M.K[c][M.E]);return{t:`Ask about ${full(g[0]??M.left[0][0])} and the ${full(w[0]??M.left[1][0]).toLowerCase()}. You haven’t ruled either of them out.`,ask:[g[0]??M.left[0][0],w[0]??M.left[1][0]]}}
 if(C.go||C.roll){const a=brain(Object.assign({},st,{lvl:'hard'}),i),r=a.r??(st.ph==='turn'?null:null);const all=reach(st,st.P[i].c,40).R,g=[...Array(9).keys()].filter(r=>all[r]&&M.K[12+r][M.E]!==-1).sort((x,y)=>all[x].k-all[y].k)[0];if(a.k==='pass')return{t:`Take the secret passage to ${ROOMS[ROOMS[tok(st,i).room].p].a}.`,pass:1};if(a.k==='stay')return{t:'You were called here, so you can ask without moving. Stay and ask.',stay:1};if(g!=null)return{t:`${ROOMS[g].n} is the nearest room you haven’t ruled out${C.go?all[g].k<=st.d[0]+st.d[1]?', and you can reach it now':'. Walk towards it':''}.`,room:g}}
 return{t:`Still possible: ${left[0]} guest${left[0]>1?'s':''}, ${left[1]} weapon${left[1]>1?'s':''} and ${left[2]} room${left[2]>1?'s':''}.`,free:1}}
