/* Contagion's icons, drawn in code: node src/contagion/make_icons.js   writes contagion/art/<name>.svg, one file each, on a 100 x 100 grid.
   Each icon is a list of marks: f filled shape, p line, c disc, o ring, k dark line cut into the shape, d dark filled shape, g small bright mark. The glow, the gradient and the shine are added the same way to all. */
const fs=require('fs'),path=require('path'),OUT=path.join(__dirname,'../../contagion/art/'),{UP}=(()=>{const vm=require('vm'),x=vm.createContext({});vm.runInContext(fs.readFileSync(__dirname+'/b1_data.js','utf8')+';globalThis.UP=UP',x);return x})();
const f=d=>['f',d],p=(d,w=5)=>['p',d,w],c=(x,y,r)=>['f',`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0z`],o=(x,y,r,w=5)=>['p',`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0z`,w],k=(d,w=3)=>['k',d,w],d=q=>['d',q],dc=(x,y,r)=>['d',c(x,y,r)[1]],g=(q,w=2.5)=>['g',q,w];
const R=n=>Math.round(n*10)/10,pol=(cx,cy,r,a)=>[R(cx+r*Math.cos(a)),R(cy+r*Math.sin(a))],ray=(cx,cy,a,b,n,w=4,off=0)=>Array.from({length:n},(_,i)=>{const t=off+i/n*Math.PI*2,q=pol(cx,cy,a,t),r=pol(cx,cy,b,t);return p(`M${q}L${r}`,w)});
const HEAD='M64 88V73c11-6 17-16 17-29C81 25 67 13 50 13S23 25 23 40c0 6-7 12-8 15-1 2 1 4 5 4v9c0 6 4 8 9 8h8v12z',drop=(x,y,s)=>f(`M${x} ${y-s*1.5}C${x+s*.5} ${y-s*.7} ${x+s} ${y-s*.2} ${x+s} ${y+s*.3}a${s} ${s} 0 1 1 ${-2*s} 0C${x-s} ${y-s*.2} ${x-s*.5} ${y-s*.7} ${x} ${y-s*1.5}z`);
const LUNGL='M45 40c-9-3-13 1-18 9C19 61 15 74 17 82c1 6 7 6 13 3 9-4 15-7 15-15z',LUNGR='M55 40c9-3 13 1 18 9 8 12 12 25 10 33-1 6-7 6-13 3-9-4-15-7-15-15z',PIPE=[p('M50 12v26',7),p('M50 36L38 48M50 36L62 48',5)];
const SKULL='M50 10C28 10 16 25 16 43c0 11 5 18 12 23v11c0 4 3 7 7 7h30c4 0 7-3 7-7V66c7-5 12-12 12-23C84 25 72 10 50 10z',MAN=(x,y,s)=>[c(x,y,8*s),f(`M${x-13*s} ${y+12*s}q0-3 4-3h${18*s}q4 0 4 3v${24*s}h${-7*s}v${22*s}h${-12*s}v${-22*s}h${-7*s}z`)];
const PLANE='M50 8c4 0 6 6 6 13v16l32 20v8L56 55v18l11 9v6l-17-5-17 5v-6l11-9V55L12 65v-8l32-20V21c0-7 2-13 6-13z',SHIP='M12 58h76l-10 22c-1 3-4 5-7 5H29c-3 0-6-2-7-5z',RAT='M14 66c0-18 14-30 34-30 14 0 22 5 29 12l13 10c2 2 1 5-2 6l-14 4c-4 4-10 6-17 6H22c-5 0-8-3-8-8z',COW='M20 24c4 8 10 9 15 9h30c5 0 11-1 15-9 6 8 4 16-6 20v20c0 14-8 22-24 22S26 78 26 64V44c-10-4-12-12-6-20z';
const BUG=(x,y,s,r=0)=>[f(`M${x} ${y-9*s}c5 0 7 6 7 13s-3 15-7 15-7-8-7-15 2-13 7-13z`),f(`M${x-4*s} ${y-2*s}C${x-22*s} ${y-22*s} ${x-36*s} ${y-12*s} ${x-30*s} ${y-1*s}c4 6 18 5 ${26*s} 1z`),f(`M${x+4*s} ${y-2*s}C${x+22*s} ${y-22*s} ${x+36*s} ${y-12*s} ${x+30*s} ${y-1*s}c-4 6-18 5 ${-26*s} 1z`)];
const BIRD=(x,y,s)=>f(`M${x-34*s} ${y-12*s}c${14*s} ${-10*s} ${26*s} ${-4*s} ${34*s} ${10*s}c${8*s} ${-14*s} ${20*s} ${-20*s} ${34*s} ${-10*s}c${-12*s} 0 ${-22*s} ${8*s} ${-30*s} ${22*s}l${-4*s} ${10*s}l${-4*s} ${-10*s}c${-8*s} ${-14*s} ${-18*s} ${-22*s} ${-30*s} ${-22*s}z`);
const PILL=(x,y,l,w,a)=>[['f',`M${-l/2} ${-w/2}h${l}a${w/2} ${w/2} 0 0 1 0 ${w}h${-l}a${w/2} ${w/2} 0 0 1 0 ${-w}z`,0,`translate(${x} ${y}) rotate(${a})`],['k',`M0 ${-w/2}v${w}`,3,`translate(${x} ${y}) rotate(${a})`]],FLAKE=(x,y,r,w)=>Array.from({length:6},(_,i)=>{const a=i*Math.PI/3-Math.PI/2,e=pol(x,y,r,a),m=pol(x,y,r*.62,a),b1=pol(m[0],m[1],r*.34,a+.75),b2=pol(m[0],m[1],r*.34,a-.75);return p(`M${x} ${y}L${e}M${b1}L${m}L${b2}`,w)});
const SHIELD='M50 8l34 12v26c0 22-14 38-34 46C30 84 16 68 16 46V20z',MASK='M12 34c10-8 24-6 38 0 14-6 28-8 38 0 2 20-6 38-20 40-9 1-13-8-18-8s-9 9-18 8C18 72 10 54 12 34z',ARC=(x,y,r,a,b,w=5)=>p(`M${pol(x,y,r,a)}A${r} ${r} 0 ${b-a>Math.PI?1:0} 1 ${pol(x,y,r,b)}`,w);
const VIR=(x,y,r,n=8)=>[c(x,y,r),...ray(x,y,r,r*1.55,n,r*.28),...Array.from({length:n},(_,i)=>{const q=pol(x,y,r*1.65,i/n*Math.PI*2);return c(q[0],q[1],r*.24)}),dc(x-r*.3,y-r*.2,r*.24),dc(x+r*.35,y+r*.25,r*.18)];
const GERMS=L=>L.flatMap(([x,y,r])=>VIR(x,y,r,7));
const I={
 breath1:[f(HEAD.replace('M64','M74').replace(/^/,'')).map((v,i)=>v),['x']],
 breath2:[...GERMS([[50,50,15]]),p('M8 26c12-10 22 8 34-2 10-8 20-6 26 0',5),p('M20 82c12-10 24 8 36-2 12-9 22-4 32 0',5),p('M6 50c6-5 10-3 14 0M80 50c6-5 10-3 14 0',5)],
 water1:[drop(50,60,25),k('M36 66c2 8 8 12 15 12',4)],
 water2:[drop(36,38,15),drop(68,32,10),p('M8 68c10-9 18-9 28 0s18 9 28 0 18-9 28 0',7),p('M8 85c10-9 18-9 28 0s18 9 28 0 18-9 28 0',7)],
 haul:[['f',PLANE,0,'translate(14 -2) scale(.72)'],['f',SHIP,0,'translate(12 34) scale(.76 .72)'],['f','M34 66h12v-10h10v10h12v9H34z']],
 touch1:[f('M30 8h40c4 0 6 2 6 6v78H24V14c0-4 2-6 6-6z'),k('M33 18h34v24H33zM33 52h20v30H33z',3),dc(64,58,7),g('M60 58h-14',5),...GERMS([[86,40,5],[14,66,5]])],
 touch2:[...MAN(24,34,.9),...MAN(76,34,.9),...MAN(50,24,1.15),k('M37 40v30M63 40v30',3)],
 insect1:[...BUG(50,44,1.15),p('M43 40L28 60 24 78M57 40l15 20 4 18M46 62l-6 26M54 62l6 26',3.5),p('M50 32L44 16M50 32l6-16',3.5),k('M44 48h12M44 55h12',2.5)],
 insect2:[...BUG(32,34,.72),...BUG(70,40,.8),...BUG(46,74,.72),c(86,72,3),c(14,60,3),c(80,16,3),c(16,84,2.5)],
 bird1:[BIRD(50,46,1.25),p('M22 80h20M58 84h24',3.5)],
 bird2:[BIRD(50,26,.8),BIRD(24,50,.62),BIRD(76,50,.62),BIRD(12,76,.36),BIRD(88,76,.36),BIRD(50,64,.4)],
 rodent1:[f(RAT),c(52,36,10),dc(52,36,5),dc(76,54,3.4),p('M16 66C4 62 2 80 14 84s22 0 30 0',4),p('M32 74v8M58 74v8',5),g('M88 62l8-3M88 64l9 1',1.8)],
 rodent2:[['f',RAT,0,'translate(28 -2) scale(.66)'],['f',RAT,0,'translate(2 34) scale(.72)'],dc(79,34,2.6),dc(57.5,73,2.8),p('M12 82c-8 4-4 12 8 11h40',3.5),p('M38 42c-10-2-14-12-26-8',3.5)],
 herd1:[f(COW),dc(38,52,4),dc(62,52,4),k('M38 70c4-5 20-5 24 0M43 76v2M57 76v2',3.5),p('M26 24c-8-2-12-8-10-14M74 24c8-2 12-8 10-14',5)],
 herd2:[['f',COW,0,'translate(-2 -2) scale(.6)'],['f',COW,0,'translate(42 -2) scale(.6)'],['f',COW,0,'translate(16 32) scale(.68)'],dc(42,67.4,2.8),dc(58,67.4,2.8),dc(21,29,2.4),dc(35,29,2.4),dc(65,29,2.4),dc(79,29,2.4)],
 swarm:[BIRD(50,30,.95),...BUG(24,64,.6),...BUG(76,64,.6),...BUG(50,80,.6),c(12,40,2.6),c(88,40,2.6),c(36,50,2.4),c(64,50,2.4)],
 cough:[...PIPE,f(LUNGL),f(LUNGR),k('M26 62c4-3 8-3 11 0M24 73c5-3 9-3 13 0M63 62c4-3 8-3 11 0M63 73c5-3 9-3 13 0',3)],
 sneeze:[['f',HEAD,0,'translate(26 2) scale(.82)'],p('M38 56L22 50M38 62H18M38 68L22 76',4.5),c(11,44,4),c(8,62,4.5),c(12,82,4),c(22,38,2.6),c(24,88,2.6),dc(58,36,4)],
 rash:[c(30,28,12),c(66,22,8),c(74,52,13),c(40,60,10),c(20,72,7),c(58,82,9),c(48,38,4.5),c(86,78,5),c(12,50,4),dc(27,25,4),dc(71,48,4.5),dc(38,57,3)],
 queasy:[f('M44 8h12v18c0 6 4 8 10 8 14 0 22 12 22 26 0 18-14 32-34 32-16 0-24-8-32-8-6 0-10-4-10-9s4-8 9-8c8 0 23-6 23-22z'),k('M44 58c6-6 11 5 17 0s10-4 15 0M42 72c6-6 11 5 17 0s8-4 14 0',3.5)],
 tummy:[p('M22 18h50c14 0 14 18 0 18H32c-14 0-14 18 0 18h40c14 0 14 18 0 18H44v14',11),k('M30 18h40M38 36h34M32 54h36',2.5),g('M24 14h20',2)],
 parch:[drop(50,56,28),k('M50 26l-6 16 10 8-12 12 14 8-6 16',3.5),k('M44 42l-14 6M54 50l16 4M42 62l-12 6M56 70l12 2',2.5)],
 fever:[f('M41 16a9 9 0 0 1 18 0v40a17 17 0 1 1-18 0z'),d('M46 24h8v36h-8z'),dc(50,71,9),g('M50 71V38',5),p('M70 20h12M70 32h9M70 44h12',4),p('M24 26c-7 6 5 11-2 18M14 58c-6 5 4 9-2 15',4)],
 chest:[...PIPE,f(LUNGL),f(LUNGR),dc(30,64,5),dc(27,77,3.6),dc(38,73,3.6),dc(70,58,4.4),dc(74,72,5),dc(63,76,3.4)],
 lungs:[...PIPE,f(LUNGL),f(LUNGR),k('M12 58l12 6 4-10 8 22 5-14 8 6M88 58l-12 6-4-10-8 22-5-14-8 6',3.5)],
 sweat:[['f',HEAD,0,'translate(14 16) scale(.8)'],drop(18,30,7),drop(84,42,7),drop(38,14,6),drop(68,14,7),drop(90,74,5),dc(46,46,3.6)],
 sores:[o(34,36,18,6),c(34,36,7),o(70,56,15,6),c(70,56,6),o(36,76,11,5),c(36,76,4),c(70,22,5),c(88,80,4),c(12,62,4)],
 bleed:[drop(50,40,20),drop(24,76,9),drop(76,76,9),drop(50,86,6),k('M38 46c1 7 6 11 13 11',3.5),k('M44 24l6 9 6-9',2.5)],
 awake:[f('M8 50C20 30 34 22 50 22s30 8 42 28C80 70 66 78 50 78S20 70 8 50z'),dc(50,50,18),['f',c(50,50,10)[1]],dc(50,50,5),p('M18 26L12 16M36 16l-3-11M64 16l3-11M82 26l6-10',4),k('M22 50h8M70 50h8',2)],
 muddle:[f('M48 14c-8-6-20 0-20 9-10 0-16 9-13 18-8 5-7 18 2 22-1 10 10 16 18 12 4 7 13 6 13 0zM52 14c8-6 20 0 20 9 10 0 16 9 13 18 8 5 7 18-2 22 1 10-10 16-18 12-4 7-13 6-13 0z'),k('M30 30c6 0 9 4 8 9M20 48c7-3 13 0 14 6M34 66c0-6 4-9 9-9M70 30c-6 0-9 4-8 9M80 48c-7-3-13 0-14 6M66 66c0-6-4-9-9-9',3)],
 daze:[p('M50 50c4-4 10 0 8 6-3 9-18 8-21-3-4-15 13-26 27-20 19 8 20 36 1 47-22 13-50-3-49-29C17 24 40 8 62 14',6),c(80,20,5),c(90,36,3.4),c(12,78,4),g('M50 50h.1',4)],
 weak:[c(34,30,11),f('M22 46c8-8 20-6 25 4l7 18h20c9 0 9 13 0 13H46c-5 0-8-2-10-7l-4-10v10c0 4 2 7 5 10H20c-3-6-4-26 2-38z'),p('M44 48c4 8 8 14 16 14',6),p('M10 90h80M12 20v66',5),k('M30 33c3 3 7 3 10 1',2.6)],
 seize:[f('M34 92V62L22 48c-3-5 3-9 7-5l9 9V20c0-7 9-7 9 0v-6c0-7 9-7 9 0v7c0-6 9-6 9 0v8c0-6 8-6 8 0v31c0 8-7 14-7 20v12z'),k('M47 22v24M56 22v24M65 28v18',2.6),p('M12 24l-6 8 8 6-6 8M88 24l6 8-8 6 6 8',4)],
 organ:[f('M50 88C22 68 10 52 12 34 14 16 38 12 50 30 62 12 86 16 88 34c2 18-10 34-38 54z'),k('M12 50h22l6-14 10 30 8-22 5 6h25',4),k('M60 24l-6 10 10 6',2.6)],
 crisis:[f(SKULL),dc(35,46,10),dc(65,46,10),d('M50 56l6 12H44z'),k('M42 74v10M50 74v10M58 74v10',3),k('M50 10l-5 12 9 6-5 9',2.6),g('M35 46h.1M65 46h.1',5),p('M14 86l10-6M86 86l-10-6M8 20l10 4M92 20l-10 4',4)],
 cold1:FLAKE(50,50,38,5.5),
 cold2:[...FLAKE(50,36,29,4.6),f('M14 92l10-24 10 12 10-20 12 22 12-16 18 26z'),k('M44 60l-2 20M68 66l-2 16',2.4)],
 heat1:[c(50,50,19),...ray(50,50,27,41,12,5.5),dc(44,45,3)],
 heat2:[f('M50 8c6 16 26 24 26 50 0 20-12 34-26 34S24 78 24 58c0-12 6-20 12-26 1 8 4 11 7 12 3-12 1-24 7-36z'),d('M50 50c4 9 13 14 13 25 0 9-6 15-13 15s-13-6-13-15c0-10 9-14 13-25z'),g('M50 66c2 5 6 7 6 12a6 6 0 0 1-12 0c0-5 5-7 6-12z',2)],
 dry1:[f('M44 92V56H32c-9 0-12-4-12-12V32c0-6 9-6 9 0v11h15V18c0-8 14-8 14 0v34h13V38c0-6 9-6 9 0v14c0 8-4 12-12 12H58v28z'),k('M51 20v66M25 34v12M76 40v14',2),p('M12 92h76',4)],
 dry2:[p('M10 30c18-12 32 8 48-2 12-7 22-6 32 0',6),p('M6 48c20-12 36 8 54-2 12-7 20-4 30 0',6),f('M8 88c14-22 30-26 44-12 12-10 26-8 40 12z'),c(24,62,2.6),c(44,60,2.2),c(66,62,2.8),c(84,60,2.2),k('M30 84c6-8 14-9 20-4',2.6)],
 shell:[f('M50 10l36 21v38L50 90 14 69V31z'),k('M50 24l24 14v24L50 76 26 62V38z',3.5),...VIR(50,50,8,6),g('M22 34l26-15',2.5)],
 med1:[...PILL(38,60,30,24,-38),...PILL(68,32,18,18,30),c(74,76,9),k('M68 76h12',3)],
 med2:[f('M34 10h32v14H34zM30 30h40c5 0 8 3 8 8v46c0 5-3 8-8 8H30c-5 0-8-3-8-8V38c0-5 3-8 8-8z'),d('M30 44h40v28H30z'),g('M50 48v20M40 58h20',5),k('M42 12v10M50 12v10M58 12v10',2.4)],
 med3:[f(SHIELD),d('M50 20l22 8v18c0 15-9 26-22 32C37 72 28 61 28 46V28z'),...PILL(50,47,20,15,-45),p('M16 88L88 12',6)],
 guise1:[f(MASK),d('M22 44c6-6 18-5 22 3-6 7-18 7-22-3zM78 44c-6-6-18-5-22 3 6 7 18 7 22-3z'),g('M31 47h.1M69 47h.1',4),p('M12 34C6 40 4 50 6 58M88 34c6 6 8 16 6 24',3.5)],
 guise2:[['f',MASK,0,'translate(-3 -8) scale(.68)'],['f',MASK,0,'translate(30 30) scale(.72)'],d('M12 22c4-4 12-3 15 2-4 5-12 5-15-2zM50 22c-4-4-12-3-15 2 4 5 12 5 15-2z'),d('M46 62c4-4 13-4 16 2-4 5-13 5-16-2zM86 62c-4-4-13-4-16 2 4 5 13 5 16-2z')],
 shuffle1:[p('M30 8c0 22 40 20 40 42S30 70 30 92M70 8c0 22-40 20-40 42s40 20 40 42',6),p('M35 18h30M32 30h36M40 40h20M40 60h20M32 72h36M35 82h30',3.4)],
 shuffle2:[p('M40 22c0 14 24 14 24 28S40 64 40 78M64 22c0 14-24 14-24 28s24 14 24 28',5),p('M43 30h18M44 42h16M44 58h16M43 70h18',3),ARC(50,50,40,-2.4,-.6),ARC(50,50,40,.75,2.55),f('M88 18l-2 16-13-8zM12 82l2-16 13 8z')],
 shuffle3:[p('M22 10c0 14 20 14 20 28S22 52 22 66s20 14 20 26M42 10c0 14-20 14-20 28s20 14 20 28-20 12-20 26',4.6),p('M58 10c0 14 20 14 20 28S58 52 58 66s20 14 20 26M78 10c0 14-20 14-20 28s20 14 20 28-20 12-20 26',4.6),p('M25 18h14M25 30h14M25 46h14M25 60h14M25 76h14M61 18h14M61 30h14M61 46h14M61 60h14M61 76h14',2.6),p('M44 38h12M44 66h12',4)],
 stubborn:[f('M50 8l14 26 28 4-20 20 5 30-27-14-27 14 5-30L8 38l28-4z'),dc(50,52,16),f('M50 40l10 6v12l-10 6-10-6V46z'),g('M44 47l6-3',2)],
 /* ---- everything else on the screen ---- */
 'ui-points':[p('M32 8c0 22 36 20 36 42S32 70 32 92M68 8c0 22-36 20-36 42s36 20 36 42',7),p('M36 20h28M36 80h28M42 50h16',5)],
 'ui-cure':[f('M38 8h24v8h-4v22l24 40c4 8 0 14-8 14H26c-8 0-12-6-8-14l24-40V16h-4z'),d('M47 18h6v23l10 17H37l10-17z'),g('M34 74h.1M50 80h.1M62 72h.1',5)],
 'ui-infected':[...VIR(50,50,20,9)],
 'ui-dead':[f(SKULL),dc(35,46,9),dc(65,46,9),d('M50 57l5 11H45z'),k('M42 74v10M50 74v10M58 74v10',3)],
 'ui-healthy':[...MAN(50,20,1.25)],
 'ui-plane':[f(PLANE)],'ui-ship':[f(SHIP),f('M30 54V38h14V22h12v16h14v16z'),k('M38 46h24',3)],
 'ui-shut':[f('M22 44h56c4 0 6 2 6 6v34c0 4-2 6-6 6H22c-4 0-6-2-6-6V50c0-4 2-6 6-6z'),p('M30 44V30c0-26 40-26 40 0v14',8),dc(50,62,7),d('M47 64h6v14h-6z')],
 'ui-wash':[f('M50 8h14v8H50zM44 18h26c4 0 6 3 6 7v14c0 3-2 5-5 5H43c-3 0-5-2-5-5V25c0-4 2-7 6-7z'),drop(28,66,9),drop(52,74,12),drop(76,64,8),p('M50 12H32v8',5)],
 'ui-lock':[f('M50 8l42 36-6 8-6-5v43H20V47l-6 5-6-8z'),d('M42 60h16v30H42z'),g('M54 75h.1',5)],
 'ui-news':[f('M10 18h66v60c0 4 2 6 5 6s5-2 5-6V34h8v46c0 8-6 12-13 12H22c-8 0-12-5-12-12z'),k('M20 30h46M20 44h20M20 56h20M20 68h46',4),d('M48 42h18v16H48z')],
 'ui-world':[o(50,50,38,6),p('M12 50h76M50 12c-26 20-26 56 0 76M50 12c26 20 26 56 0 76M20 28c18 10 42 10 60 0M20 72c18-10 42-10 60 0',4)],
 'ui-t':[c(50,50,10),c(18,22,8),c(82,22,8),c(18,78,8),c(82,78,8),p('M42 43L24 28M58 43l18-15M42 57L24 72M58 57l18 15',4.5)],
 'ui-s':[['f',HEAD,0,'translate(8 4) scale(.9)'],dc(46,40,4),k('M30 62h14',3),...GERMS([[66,34,6]])],
 'ui-r':[f(SHIELD),k('M50 20l22 8v18c0 15-9 26-22 32C37 72 28 61 28 46V28z',4),g('M38 48l9 10 16-20',6)],
 'ui-hint':[f('M50 8c18 0 30 13 30 29 0 12-7 18-12 25-2 3-3 6-3 9H35c0-3-1-6-3-9-5-7-12-13-12-25C20 21 32 8 50 8z'),p('M37 80h26M42 90h16',6),k('M42 62V46l8 6 8-6v16',3.5)],
 'ui-back':[p('M34 22L14 42l20 20',8),p('M16 42h42c36 0 36 42 0 42H40',8)],
 'ui-power':[f('M58 6L20 56h24l-6 38 42-54H54z')],
 'ui-gift':[f('M50 6l12 28 30 3-23 20 7 30-26-16-26 16 7-30L8 37l30-3z')],
 'ui-new':[...VIR(50,50,17,8),ARC(50,50,42,-1.2,.4,4),ARC(50,50,42,1.94,3.54,4)],
 'ui-time':[o(50,50,38,7),p('M50 26v26l16 12',6)],'ui-land':[c(50,24,14),p('M50 38v26',6),p('M14 88L34 58h32l20 30z',5),k('M50 18h.1',5)],
 'ui-hot':[c(50,50,20),...ray(50,50,28,42,10,6)],'ui-cold':FLAKE(50,50,38,6),'ui-dry':[f('M44 92V56H32c-9 0-12-4-12-12V32c0-6 9-6 9 0v11h15V18c0-8 14-8 14 0v34h13V38c0-6 9-6 9 0v14c0 8-4 12-12 12H58v28z')],'ui-mild':[f('M50 8C74 26 84 44 78 64 74 78 62 86 50 86S26 78 22 64C16 44 26 26 50 8z'),k('M50 26v66M50 48l14-12M50 62L34 48',4)],
 'ui-poor':[c(50,60,22),k('M40 60h20',5)],'ui-rich':[c(34,66,20),c(66,66,20),c(50,34,20),k('M44 34h12M28 66h12M60 66h12',5)],
 'ui-trophy':[f('M26 10h48v26c0 18-10 28-24 28S26 54 26 36zM42 62h16v16H42zM28 78h44v12H28z'),p('M26 18H10c0 18 6 26 18 28M74 18h16c0 18-6 26-18 28',6),g('M50 22l4 8 9 1-6 6 1 9-8-4-8 4 1-9-6-6 9-1z',2)],
 'ui-pin':[f('M50 94C30 64 20 52 20 36a30 30 0 0 1 60 0c0 16-10 28-30 58z'),dc(50,36,13),g('M50 36h.1',8)]};
/* a face with its breath */
I.breath1=[['f',HEAD,0,'translate(24 6) scale(.8)'],dc(58,38,4),p('M36 58c-10-6-16 4-26-2M34 68c-10 6-14-2-24 4M36 48c-8-6-14 0-22-6',4.5)];
const mark=(m,w,x)=>{const tr=m[3]?` transform="${m[3]}"`:'',t=m[0];if(w){const s=(t==='p'?m[2]:0)+w;return`<path d="${m[1]}"${tr} fill="${t==='f'?'#ff1f2e':'none'}" stroke="#ff1f2e" stroke-width="${R(s/(m[3]&&/scale\(([.\d]+)/.test(m[3])?+/scale\(([.\d]+)/.exec(m[3])[1]:1))}" stroke-opacity="${x}" fill-opacity="${x}"/>`}
  if(t==='f')return`<path d="${m[1]}"${tr} fill="url(#a)" stroke="#ffd9d2" stroke-width="1.2" stroke-opacity=".55"/>`;if(t==='p')return`<path d="${m[1]}"${tr} fill="none" stroke="#7d0f1a" stroke-width="${R(m[2]+1.6)}"/><path d="${m[1]}"${tr} fill="none" stroke="url(#b)" stroke-width="${m[2]}"/>`;
  if(t==='k')return`<path d="${m[1]}"${tr} fill="none" stroke="#5a0912" stroke-width="${m[2]}"/>`;if(t==='d')return`<path d="${m[1]}"${tr} fill="#2c0409" stroke="#ff8a7c" stroke-width=".8" stroke-opacity=".5"/>`;return`<path d="${m[1]}"${tr} fill="none" stroke="#fff3ec" stroke-width="${m[2]}"/>`};
let n=0;for(const id in I){const L=I[id].filter(m=>m[1]),solid=L.filter(m=>m[0]==='f'||m[0]==='p');
  let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 112 112" stroke-linecap="round" stroke-linejoin="round"><defs><linearGradient id="a" gradientUnits="userSpaceOnUse" x1="20" y1="4" x2="70" y2="96"><stop offset="0" stop-color="#fff1ea"/><stop offset=".38" stop-color="#ffb3a6"/><stop offset=".75" stop-color="#f2505a"/><stop offset="1" stop-color="#a81626"/></linearGradient><linearGradient id="b" gradientUnits="userSpaceOnUse" x1="10" y1="0" x2="80" y2="100"><stop offset="0" stop-color="#fff1ea"/><stop offset=".5" stop-color="#ffa598"/><stop offset="1" stop-color="#e03a48"/></linearGradient></defs><g>${solid.map(m=>mark(m,13,.07)).join('')}${solid.map(m=>mark(m,7,.13)).join('')}</g>${L.map(m=>mark(m)).join('')}</svg>`;
  if(id==='ui-cure'||id==='ui-wash')s=s.replace(/#ff1f2e/g,'#1f8cff').replace(/#ffb3a6|#ffa598/g,'#a6dcff').replace(/#f2505a/g,'#3f9df2').replace(/#a81626|#e03a48/g,'#1653a8').replace(/#5a0912/g,'#07264f').replace(/#2c0409/g,'#04142c').replace(/#7d0f1a/g,'#0f3a7d');
  fs.writeFileSync(OUT+id+'.svg',s.replace(/NaN/g,()=>{throw Error('bad number in '+id)}));n+=s.length}
const miss=Object.keys(UP).filter(k=>!I[k]);if(miss.length)throw Error('no icon: '+miss);console.log(Object.keys(I).length,'icons',Math.round(n/1024)+' KB');
