/* Is the table honest? node src/pool/table.js: the break, balls along the cushion, pocket sizes, spin, how long shots take. */
const P=require('../../pool/physics.js');const {TW,TL,R}=P;
const ball=(id,c,x,y)=>({id,c,x,y,vx:0,vy:0,rx:0,ry:0,s:0,in:false});let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'PASS ':'FAIL ')+n+'  '+x)};
for(const p of[.6,.8,1]){let same=0,pots=0,w=0,bl=0,t=0,N=150;for(let i=0;i<N;i++){const B=P.rackBalls(i+1),o=P.imagine(B,{a:-Math.PI/2+(Math.random()-.5)*.09,p,brk:1});t+=o.t;same+=o.balls.filter(b=>b.id&&!b.in&&Math.hypot(b.x-B[b.id].x,b.y-B[b.id].y)<3).length;pots+=o.potted.length;if(o.cueIn)w++;if(o.potted.some(b=>b.c==='black'))bl++}
  const s=`${(same/N).toFixed(1)} of 15 balls hardly move, ${(pots/N).toFixed(2)} potted, white in ${(w/N*100).toFixed(0)}%, black in ${(bl/N*100).toFixed(0)}%, ${(t/N).toFixed(1)} s`;if(p===1)ok('full break',same/N<6&&pots/N>.3,s);else console.log('     break at '+p*100+'%  '+s)}
for(const x of[R,R+.3,R+.7]){const o=P.imagine([ball(0,'white',x,78)],{a:-Math.PI/2,p:.3},150);ok('along the side past the middle, '+x.toFixed(2),!o.cueIn,`y ${o.balls[0].y.toFixed(1)}`)}
{const o=P.imagine([ball(0,'white',R,40)],{a:-Math.PI/2,p:.3});ok('along the side into the corner',o.cueIn,'')}
const win=(x,y,i,p)=>{const m=P.MOUTH[i],a=Math.atan2(m[1]-y,m[0]-x);let n=0;for(let k=-300;k<=300;k++){const o=P.imagine([ball(0,'white',x,y)],{a:a+k*.05/57.3,p},400);if(o.cueIn&&Math.abs(k)<240&&o.before<2)n++}return n*.05};
for(const p of[.25,.6]){console.log(`     at ${p*100}%: corner from 30 away takes ${win(22,21,0,p).toFixed(2)} degrees, middle straight on ${win(30,50,2,p).toFixed(2)}, middle at 45 ${win(21,71,2,p).toFixed(2)}`)}
const y=(sy,p)=>{const o=P.imagine([ball(0,'white',25,75),ball(1,'red',25.9,55)],{a:-Math.PI/2,p,sy},260);return o.balls[0].y};
{const d=y(-1,.3),s=y(-.25,.3),f=y(1,.3);ok('spin: back, middle, forward',d>62&&f<45&&d>s&&s>f,`bottom ${d.toFixed(0)}, low ${s.toFixed(0)}, top ${f.toFixed(0)} (touched at 57.7)`)}
{const x=s=>P.imagine([ball(0,'white',25,50)],{a:-Math.PI/2,p:.3,sx:s},300).balls[0].x;ok('side off a cushion',x(1)-x(-1)>10||x(-1)-x(1)>10,`left ${x(-1).toFixed(0)}, none ${x(0).toFixed(0)}, right ${x(1).toFixed(0)}`)}
{let e=0;for(let i=0;i<200;i++){const off=(Math.random()-.5)*4.6,o=(()=>{const q=.2+Math.random()*.7;let n=4;for(;n<200;n+=1){const o=P.imagine([ball(0,'white',25+off,70),ball(1,'red',25,50)],{a:-Math.PI/2,p:q},n);if(o.first)return o}})();const b=o.balls[1],want=Math.atan2(-Math.sqrt(4*R*R-off*off),-off),got=Math.atan2(b.vy,b.vx);if(b.vx||b.vy)e=Math.max(e,Math.abs(Math.atan2(Math.sin(want-got),Math.cos(want-got)))*57.3)}ok('balls go where the line says',e<.6,`worst ${e.toFixed(2)} degrees`)}
for(const p of[.1,.3,.6,1])console.log(`     ${p*100}% alone rolls for ${P.imagine([ball(0,'white',25,90)],{a:-1.45,p}).t.toFixed(1)} s`);
{const t=Date.now();for(let i=0;i<100;i++)P.imagine(P.rackBalls(i+1),{a:-1.57,p:.5});console.log(`     ${((Date.now()-t)/100).toFixed(1)} ms to imagine a shot`)}
console.log(bad+' failed');
