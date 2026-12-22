/* shared drawing helpers (from Banner War) */
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rand=(a,b)=>a+Math.random()*(b-a),irand=(a,b)=>Math.floor(rand(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
const TAU=Math.PI*2,dist=(a,b,c,d)=>Math.hypot(c-a,d-b);
function shade(hex,k){const n=parseInt(hex.slice(1),16);let r=n>>16,g2=n>>8&255,b=n&255;const f=v=>Math.round(clamp(k<1?v*k:v+(255-v)*(k-1),0,255));return'#'+((1<<24)+(f(r)<<16)+(f(g2)<<8)+f(b)).toString(16).slice(1)}
function circle(g,x,y,r,f,s,lw){g.beginPath();g.arc(x,y,Math.max(0,r),0,TAU);if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=lw||1;g.stroke()}}
function rr(g,x,y,w,h,r){g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h)}
const rgba=(h,a)=>`rgba(${parseInt(h.slice(1,3),16)},${parseInt(h.slice(3,5),16)},${parseInt(h.slice(5,7),16)},${a})`;
function mkC(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c}
/* the figures themselves live in src/_shared/figure_kit.js, joined on by each build */
