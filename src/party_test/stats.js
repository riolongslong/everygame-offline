/* Party stats: is every game's result kept, once, the same on both devices, with the right winner?
   node src/party_test/stats.js [game,game|all]   (serve the repo on 8790 first; each run of games shares one party)
   Each game is started with the party, played to the brink, and ended through its own rules; Leo (the leader) wins unless it says otherwise.
   [who ends it: 0 Leo's device, 1 Lila's, 2 both; the code; the record expected] */
const {party}=require('./party');let bad=0;
const both=2,E={
 chess:[both,"B.chess.load('rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3');checkEnd()",'Leo v Lila*'],
 checkers:[both,"G.b=G.b.map(x=>x<0?0:x);G.turn=-1;end()",'Leo* v Lila'],
 connect4:[both,"for(let c=0;c<4;c++)B[H-1][c]=2;after()",'Leo v Lila*'],
 dots:[both,"G.sc=[5,4];finish()",'Leo* 5 v Lila 4'],
 backgammon:[both,"award(1,1,false)",'Leo v Lila*'],
 threepeat:[0,"G.over=true;G.winner='X';finish();pushState()",'Leo* v Lila'],
 rummy:[both,"G.sc=PT.seat()?[20,104]:[104,20];G.phase='over'",'Leo* 104 v Lila 20'],
 pool:[both,"over={w:1};render()",'Leo v Lila*'],
 boxing:[0,"M.ko=0;M.score=[9,12];finish()",'Leo* 13 v Lila 12'],
 basketball:[0,"M.score=[8,3];finish()",'Leo* 8 v Lila 3'],hockey:[0,"M.score=[2,3];finish()",'Leo 2 v Lila* 3'],tennis:[0,"M.score=[7,3];finish()",'Leo* 7 v Lila 3'],volleyball:[0,"M.score=[4,7];finish()",'Leo 4 v Lila* 7'],
 neonhockey:[0,"score=[WIN,2];running=false;end(0)",'Leo* \\d+ v Lila 2'],
 sandsteel:[both,"F.over=true;F.win=N0?1:0;finish()",'Leo* v Lila'],
 erasiege:[0,"damageBase(G,1,1e6,0)",'Leo* v Lila'],inklegion:[0,"hurtStatue(B,0,1e6,1)",'Leo v Lila*'],bannerwar:[0,"end(BV.B,'win','')",'Leo* v Lila'],
 darts:[both,"G.turn=N0?1:0;G.p[N0?1:0].legs=9;legWon()",'Leo* \\d+ v Lila 0'],
 geogrid:[both,"M.done=true;M.result=N0?'X':'O';M.line=null",'Leo v Lila*'],
 memory:[both,"S.scores=N0?[3,5]:[5,3];S.end=Date.now()",'Leo* 5 v Lila 3'],
 findmatch:[0,"G.score=[cfg.target-1,2];G.lock=false;score(0,null)",'Leo* \\d+ v Lila 2'],
 soccer:[both,"score=N0?[1,3]:[3,1];over={w:N0?1:0}",'Leo* 3 v Lila 1'],
 mugshots:[both,"end(!!N0,'x')",'Leo v Lila*'],
 startingxi:[both,"fullTime()",'Leo\\*? \\d+ v Lila\\*? \\d+'],
 crossbar:[both,"G.over=true;G.winner=N0?'O':'X';finish()",'Leo* v Lila'],
 noggin:[0,"M.score=[4,2];finish()",'Leo* 4 v Lila 2'],
 spinshot:[both,"M.games=1;M.s=N0?[5,11]:[11,5];M.g=N0?[0,1]:[1,0];finish()",'Leo* 11 v Lila 5'],
 cambio:[0,"G.round=OPT.rounds;G.players.forEach((p,i)=>p.total=i?40:3);endRound()",'Leo* \\d+ v Lila \\d+'],
 blobfeast:[0,"W.P[W.me].peak=900;W.won=W.me",'Leo* 900 v Lila \\d+'],
 pier:[0,"TBL.end(TBL.st.P.findIndex(p=>p.n==='Leo'))",'Leo* [\\d,]+ v Lila [\\d,]+'],
 branch:[0,"TBL.end(TBL.st.P.findIndex(p=>p.n==='Leo'))",'Leo* \\d+ v Lila \\d+'],
 homing:[0,"TBL.end(TBL.st.P.findIndex(p=>p.n==='Leo'))",'Leo* v Lila'],
 lasttoast:[0,"LAST.end(0)",'Leo* v Lila'],
 rodsbingo:[0,"RODB.end(s=>s.P.forEach((p,i)=>{if(!i)s.A[p.id][0]=s.cats.map(c=>c.id?RODB.words(c.id,s.L[0]).l[0].n:'')}))",'Leo* \\d+ v Lila 0'],
 stowaway:[0,"G.ppl.forEach(p=>p.imp=!!p.rem);end(true,'x')",'Leo* v Lila'],
 minesweeper:[both,"if(N0)boom(0);else{G.won=true;G.secs=42;checkWin()}",'Leo* 42s v Lila out']};
(async()=>{const list=process.argv[2]&&process.argv[2]!=='all'?process.argv[2].split(','):Object.keys(E),P=await party();
 for(const g of list){const [who,code,want]=E[g];try{const n0=(await P.stats()).split(' | ').filter(x=>x!=='none').length;await P.go(g);await P.start(0);await P.sleep(g==='cambio'||g==='blobfeast'?6500:g==='rummy'||g==='erasiege'||g==='bannerwar'||g==='inklegion'?2500:1300);
   await Promise.all(P.pages.map((p,i)=>who===2||who===i?p.evaluate(([c,i])=>{window.N0=i;(0,eval)(c)},[code,i]):0));
   const re=new RegExp('^'+g+' '+want.replace(/\* /g,'\\* ').replace(/\*$/,'\\*')+'$');let l=[];await P.wait(async()=>{l=(await P.stats()).split(' | ').filter(x=>x!=='none');return l.length>n0},7000);await P.sleep(1500);l=(await P.stats()).split(' | ').filter(x=>x!=='none');
   const ok=l.length===n0+1&&re.test(l[l.length-1]);if(!ok)bad++;console.log((ok?'PASS ':'FAIL ')+g+' '+(l.length-n0)+' kept: '+(l.slice(n0).join(' | ')||'nothing')+(ok?'':' wanted '+want))}catch(e){bad++;console.log('FAIL '+g+' '+e.message.split('\n')[0])}}
 if(P.errs.length)console.log('errors',P.errs.slice(0,5));console.log(bad+' failed of '+list.length);await P.b.close()})();
