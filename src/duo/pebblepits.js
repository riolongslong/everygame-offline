/* pits 0-5 and store 6 are seat 0's; 7-12 and store 13 are seat 1's */
const own=(i,s)=>s?i>6&&i<13:i<6;
function sow(p,i,s){p=p.slice();let n=p[i];p[i]=0;const fr=[{p:p.slice(),at:i}];while(n){i=(i+1)%14;if(i===(s?6:13))continue;p[i]++;n--;fr.push({p:p.slice(),at:i})}let ag=i===(s?13:6),cap=0;
  if(!ag&&own(i,s)&&p[i]===1&&p[12-i]){cap=p[12-i]+1;p[s?13:6]+=cap;p[i]=p[12-i]=0;fr.push({p:p.slice(),at:s?13:6,cap})}
  const e=[0,1].some(k=>p.every((v,j)=>!own(j,k)||!v));if(e){for(const k of[0,1])for(let j=0;j<14;j++)if(own(j,k)){p[k?13:6]+=p[j];p[j]=0}fr.push({p:p.slice(),at:-1})}return{p,ag:ag&&!e,cap,e,fr}}
const pmoves=(p,s)=>p.map((_,i)=>i).filter(i=>own(i,s)&&p[i]);
function pab(p,s,d,a,z,w){const L=pmoves(p,s);if(!d||!L.length)return p[w?13:6]-p[w?6:13];const mx=s===w;let b=mx?-99:99;for(const i of L){const r=sow(p,i,s),v=pab(r.p,r.ag?s:1-s,r.e?0:d-1,a,z,w);if(mx){b=Math.max(b,v);a=Math.max(a,v)}else{b=Math.min(b,v);z=Math.min(z,v)}if(a>=z)break}return b}
function bestP(p,s,d){let bv=-99,bi=-1;for(const i of pmoves(p,s)){const r=sow(p,i,s),v=pab(r.p,r.ag?s:1-s,r.e?0:d,-99,99,s)+Math.random()*.3;if(v>bv){bv=v;bi=i}}return bi}
const PC=['#e76f51','#f4a261','#e9c46a','#2a9d8f','#4ea8de','#b388eb','#f28482'];
const GAME={id:'pebblepits',title:'Pebble Pits',tag:'Scoop up a pit of pebbles, drop them one by one, and fill your store.',
 help:['Tap one of <b>your pits</b> (the bottom row). Its pebbles drop one at a time into the next pits, going round to the right.','Drop your last pebble in <b>your store</b> and you go again.','Drop it in an <b>empty pit on your side</b> and you take it, plus everything in the pit opposite.','When one side is empty, each player keeps what is left on their own side. Most pebbles wins.'],
 init(G){G.p=Array(14).fill(4);G.p[6]=G.p[13]=0;G.t=G.f;G.e=0},turn:G=>G.t,score:G=>[G.p[6],G.p[13]],
 move(G,m,s){const i=m.i|0;if(s!==G.t||!own(i,s)||!G.p[i])return false;const r=sow(G.p,i,s);G.p=r.p;G.e=r.e?1:0;G.ag=r.ag;if(!r.ag)G.t=1-s;return r.fr},
 async anim(fr,s){for(const f of fr){this.show(f.p,f.at,me()===1&&U.mode==='net'?1:0);if(f.cap){toast(`${nm(s)} took ${f.cap}!`);sfx('coin')}else sfx(f.at===6||f.at===13?'coin':'click');await wait(f.cap?600:fr.length>16?110:190)}},
 over(G){return G.e?{w:G.p[6]>G.p[13]?0:G.p[13]>G.p[6]?1:-1}:null},
 ai(G,l){if(l==='easy'&&Math.random()<.5){const L=pmoves(G.p,1);return{i:L[Math.random()*L.length|0]}}return{i:bestP(G.p,1,{easy:0,normal:3,hard:8}[l])}},
 hint(G,s){const i=bestP(G.p,s,7),r=sow(G.p,i,s);return{i,t:r.ag?'This one ends in your store, so you go again.':r.cap?`This one captures ${r.cap} pebbles.`:'This pit leaves you in the best shape.'}},
 msg:(G,s,o)=>o?'All sown':U.mode==='two'?`${nm(G.t)}: ${G.t?'top':'bottom'} row`:G.t===s?G.ag?'Go again!':'Your turn: pick a pit':`${nm(G.t)} ${net()?'is choosing':'is thinking'}…`,
 show(p,at,v){const at0=(i,n)=>{const k=[];for(let j=0;j<Math.min(n,18);j++){const a=j*2.4+i,d=Math.sqrt(j/18)*34;k.push(`<i style="left:${50+Math.cos(a)*d}%;top:${50+Math.sin(a)*d}%;background:${PC[(i*3+j)%7]}"></i>`)}return k.join('')};
  $('#bd').querySelectorAll('[data-p]').forEach(e=>{const i=(+e.dataset.p+(v?7:0))%14,n=p[i];e.classList.toggle('at',i===at);if(e.dataset.n!==i+':'+n){e.dataset.n=i+':'+n;e.innerHTML=at0(i,n)+`<b>${n}</b>`}})},
 draw(el,G,s,can){if(!el.querySelector('.pb')){const pit=i=>`<button data-p="${i}" class="pit"></button>`;el.innerHTML=`<div class="pb"><div data-p="13" class="st"></div><div class="pr">${[12,11,10,9,8,7].map(pit).join('')}${[0,1,2,3,4,5].map(pit).join('')}</div><div data-p="6" class="st"></div></div>`;el.querySelector('.pb').onclick=e=>{const b=e.target.closest('.pit');b&&go({i:(+b.dataset.p+(this.v?7:0))%14})}}
  const v=this.v=net()&&s===1?1:0;this.show(G.p,-1,v);el.querySelectorAll('.pit').forEach(b=>{const i=(+b.dataset.p+(v?7:0))%14;b.disabled=!(can&&own(i,G.t)&&G.p[i]);b.classList.toggle('mk',!!U.mark&&U.mark.i===i);b.setAttribute('aria-label',`Pit with ${G.p[i]} pebbles`)})}};
