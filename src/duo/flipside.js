const N8=[-9,-8,-7,-1,1,7,8,9];
function flips(b,i,p){if(b[i])return[];const out=[],x0=i%8,y0=i>>3;for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){if(!dx&&!dy)continue;const run=[];let x=x0+dx,y=y0+dy;while(x>=0&&x<8&&y>=0&&y<8&&b[y*8+x]===3-p){run.push(y*8+x);x+=dx;y+=dy}if(run.length&&x>=0&&x<8&&y>=0&&y<8&&b[y*8+x]===p)out.push(...run)}return out}
const legal=(b,p)=>b.map((_,i)=>i).filter(i=>flips(b,i,p).length),cnt=(b,p)=>b.filter(x=>x===p).length;
const WT=[99,-20,10,6,6,10,-20,99,-20,-40,-2,-2,-2,-2,-40,-20,10,-2,4,1,1,4,-2,10,6,-2,1,1,1,1,-2,6];const W64=[...WT,...Array.from({length:32},(_,i)=>WT[(3-(i>>3))*8+i%8])];
function evalB(b,p){const e=cnt(b,0);if(!e||e<8)return(cnt(b,p)-cnt(b,3-p))*20;let s=0;b.forEach((v,i)=>{if(v)s+=v===p?W64[i]:-W64[i]});return s+6*(legal(b,p).length-legal(b,3-p).length)}
function ab(b,p,d,a,z,ps){if(!d)return evalB(b,p);const L=legal(b,p);if(!L.length){if(ps)return(cnt(b,p)-cnt(b,3-p))*1000;return-ab(b,3-p,d-1,-z,-a,1)}L.sort((x,y)=>W64[y]-W64[x]);for(const i of L){const c=b.slice();for(const f of flips(b,i,p))c[f]=p;c[i]=p;const v=-ab(c,3-p,d-1,-z,-a);if(v>a)a=v;if(a>=z)break}return a}
function bestF(b,p,d){let bv=-1e9,bi=-1;for(const i of legal(b,p)){const c=b.slice();for(const f of flips(b,i,p))c[f]=p;c[i]=p;const v=-ab(c,3-p,d,-1e9,1e9)+Math.random();if(v>bv){bv=v;bi=i}}return bi}
const GAME={id:'flipside',title:'Flipside',tag:'Trap a line of their discs and flip it to your colour. Most discs at the end wins.',
 help:['Put a disc so that a straight line of your friend\'s discs is <b>trapped</b> between it and another of yours. They all flip to your colour.','Lines can run across, down or diagonally, and one move can flip several.','You can only play where something flips. The dots show where. No move? Your turn is skipped.','<b>Corners</b> can never be flipped back.'],
 init(G){G.b=Array(64).fill(0);G.b[27]=G.b[36]=2;G.b[28]=G.b[35]=1;G.t=G.f;G.last=-1;G.sk=0},turn:G=>G.t,score:G=>[cnt(G.b,1),cnt(G.b,2)],
 move(G,m,s){if(s!==G.t)return false;const i=m.i|0,f=flips(G.b,i,s+1);if(!f.length)return false;G.b[i]=s+1;for(const k of f)G.b[k]=s+1;G.last=i;G.fl=f;G.sk=0;if(legal(G.b,2-s).length)G.t=1-s;else G.sk=1;sfx('place');buzz(8)},
 over(G){if(legal(G.b,1).length||legal(G.b,2).length)return null;const[a,b]=this.score(G);return{w:a>b?0:b>a?1:-1}},
 ai(G,l){const d={easy:0,normal:2,hard:4}[l];if(l==='easy'&&Math.random()<.45){const L=legal(G.b,2);return{i:L[Math.random()*L.length|0]}}return{i:bestF(G.b,2,d)}},
 hint(G,s){const i=bestF(G.b,s+1,4);return{t:`This square flips ${flips(G.b,i,s+1).length}${[0,7,56,63].includes(i)?' and takes a corner':''}.`,i}},
 msg:(G,s,o)=>o?'All done':G.t===s||U.mode==='two'?`${U.mode==='two'?nm(G.t)+': your':'Your'} turn${G.sk?' again. No move for the other side':''}`:`${nm(G.t)} ${net()?'is choosing':'is thinking'}…`,
 draw(el,G,s,can){if(!el.querySelector('.fb')){el.innerHTML='<div class="fb">'+Array.from({length:64},(_,i)=>`<button data-i="${i}"><i></i></button>`).join('')+'</div>';el.querySelector('.fb').onclick=e=>{const b=e.target.closest('button');b&&go({i:+b.dataset.i})}}
  const L=can?legal(G.b,G.t+1):[];el.querySelectorAll('button').forEach((b,i)=>{const v=G.b[i];b.className=(v?'d'+v:'')+(L.includes(i)?' ok':'')+(G.last===i?' last':'')+(U.mark&&U.mark.i===i?' mk':'');b.setAttribute('aria-label',`Row ${(i>>3)+1}, column ${i%8+1}: ${v?nm(v-1):'empty'}`)})}};
