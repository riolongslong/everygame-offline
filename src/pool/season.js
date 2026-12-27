/* Whole games with no page: node src/pool/season.js [games] [decent|casual]. A stand-in person against each level.
   A decent person should win about 85% on Easy, 60% on Normal, 35% on Hard. */
const P=require('../../pool/physics.js'),A=require('../../pool/brain.js');const N=+process.argv[2]||60,WHO=(process.argv[3]||'decent,casual').split(',');
const ME={decent:{err:.022,perr:.2,look:4,safe:0},casual:{err:.045,perr:.3,look:0,safe:0}};
function game(me,cpu,first,st){let B=P.rackBalls(1+Math.random()*1e6|0),g=[null,null],t=first,hand=false,n=0,sec=0;
  while(n++<150){const w=t?cpu:me,brk=B.every(b=>!b.in)&&n===1,sh=A.thinkNow(B,g[t],w,null,{hand,brk}),o=P.imagine(B,sh);sec+=o.t;const fair=A.fairShot(B,g[t],o),S=st[t];S.shots++;if(sh.why==='safe')S.safe++;if(!fair)S.foul++;
    const bl=o.potted.some(b=>b.c==='black'),on=g[t]&&!A.leftOf(o.balls,g[t]);B=o.balls;if(bl){if(brk){B=P.rackBalls(n);continue}st.n+=n;st.sec+=sec;if(!(on&&fair))st.early++;return on&&fair?t:1-t}
    if(!g[t]&&fair&&!brk&&o.potted.length){g[t]=o.potted[0].c;g[1-t]=g[t]==='red'?'yel':'red'}
    const go=fair&&(g[t]?o.potted.some(b=>b.c===g[t]):o.potted.length);if(o.potted.some(b=>b.id))S.pot++;if(o.cueIn){B[0].in=false;B[0].x=25;B[0].y=78;while(B.some(b=>b.id&&!b.in&&Math.hypot(b.x-B[0].x,b.y-B[0].y)<2*P.R+.1))B[0].y-=.8}
    hand=!fair;if(!go)t=1-t}
  st.stuck++;return -1}
for(const m of WHO)for(const L of(process.argv[4]||'easy,normal,hard').split(',')){const st={0:{shots:0,safe:0,foul:0,pot:0},1:{shots:0,safe:0,foul:0,pot:0},n:0,sec:0,early:0,stuck:0};let w=0;const t=Date.now();for(let i=0;i<N;i++)if(game(ME[m],A.BRAINS[L],i%2,st)===0)w++;
  const c=st[1],pc=(a,b)=>Math.round(100*a/b)+'%';console.log(`${m} v ${L}: person wins ${pc(w,N)}, ${(st.n/N).toFixed(0)} shots, ${(st.sec/N).toFixed(0)} s rolling; computer pots ${pc(c.pot,c.shots)}, fouls ${pc(c.foul,c.shots)}, plays safe ${pc(c.safe,c.shots)}; person pots ${pc(st[0].pot,st[0].shots)}; lost by an early black ${pc(st.early,N)}, never ended ${st.stuck}, ${((Date.now()-t)/(st.n)).toFixed(0)} ms a shot`)}
