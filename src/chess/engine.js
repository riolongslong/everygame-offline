/* Checks the chess engine (chess/engine.js): node src/chess/engine.js [puzzles]
   counts moves against the known numbers (any mistake in the rules shows up here), then sets it real puzzles with a short think. */
const E=require('../../chess/engine.js'),fs=require('fs'),path=require('path');let bad=0;
for(const[f,d,n]of[['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',4,197281],['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1',3,97862],['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1',5,674624],['r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1',4,422333],['rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8',3,62379]]){const g=E.perft(f,d);if(g!==n)bad++;console.log((g===n?'PASS':'FAIL')+' '+g+' moves, should be '+n)}
const P=JSON.parse(fs.readFileSync(path.join(__dirname,'../../chess/puzzles.json'),'utf8')).p,N=+process.argv[2]||60,B={};const apply=require('./board.js');
for(let i=0;i<N;i++){const p=P[Math.floor(i*P.length/N)],m=p[1].split(' ');const fen=apply(p[0],m[0]),r=E.look(fen,{ms:250}),k=Math.floor(p[2]/400)*400;(B[k]||(B[k]=[0,0]))[1]++;if(r.pv[0]===m[1])B[k][0]++}
console.log('puzzles, first move found in a quarter of a second, by rating: '+Object.keys(B).sort((a,b)=>a-b).map(k=>k+'+ '+B[k].join('/')).join('  '));console.log(bad+' failed');
