/* Does each of the twelve games play fairly? node src/muddyboots/thumbs.js [goes] [levels] [games]
   Plays them with no screen. "good" is a careful person, "ok" an ordinary one, "wild" taps at random. j is how far out their timing is, in seconds.
   Printed: how often each comes off in training (five out of five is 100), and in a match, by how skilled the player is (15, 50, 85) against lower, middle and top opposition. */
const fs=require('fs'),path=require('path'),rd=f=>fs.readFileSync(path.join(__dirname,f),'utf8');const N=+process.argv[2]||60,LVS=(process.argv[3]||'normal').split(','),KS=process.argv[4];
const BOT=`
 const nr=()=>(Math.random()+Math.random()+Math.random()-1.5)*1.15;
 function play(k,o,j,wild){newCareerIf();scene(k,o);const s=S;let st={n:0},T=0;const far=()=>S.kpr.x>.05?-1:1,sq=(x,z)=>{const p=P(x,0,z);tapAt(p.x+nr()*13,p.y+nr()*11)},slide=x=>{const p=P(S.me.x,S.me.y,0);S.px=p.x+(x-S.me.x)*p.k;S.moved=1};
  const e1=nr()*j,e2=nr()*j;while(!S.res&&T<14){T+=1/60;const k2=S.k;
   if(wild){if(Math.random()<.03){S.px=Math.random()*W;S.py=Math.random()*H*.6;if(k==='long'){S.ph==='go'?G_.long.down():G_.long.up()}else tapAt(S.px,S.py)}if(S.drag){S.moved=1;if(Math.random()<.05)S.px=Math.random()*W}}
   else if(k2==='shoot'||k2==='volley'){if(!st.d&&S.t>=S.t0+e1){st.d=1;sq(far()*2.75,.55)}}
   else if(k2==='head'){if(S.t>.35)slide(S.hx+e2*2);if(!st.d&&S.t>=S.t0-.3+e1){st.d=1;tapAt(S.px,S.py)}}
   else if(k2==='over'){if(!st.d&&S.t>=S.t1+e1){st.d=1;sq(0,1)}else if(st.d===1&&S.t>=S.t0+e2){st.d=2;sq(far()*2.6,.7)}}
   else if(k2==='turn'){if(S.ph==='go'){if(S.t>S.t0*.7+(S.fk?.62:.36)+Math.abs(e1)*2&&!st.d){st.d=1;const right=Math.random()<(S.fk?.85:.96)?-S.ls:S.ls,p=P(S.me.x,S.me.y,0);tapAt(p.x+right*80,p.y)}}else if(S.ph==='turned'&&S.t-S.tt>.42+Math.abs(e2)*2&&!st.e){st.e=1;sq(far()*2.7,.55)}}
   else if(k2==='pen'||k2==='fk'){const tg=k2==='pen'?st.g||(st.g=Math.random()<.5?-2.75:2.75):(st.g=-Math.sign(S.kpr.x)*2.7);if(S.ph==='aim'&&S.t>.6){const v=Math.cos((S.t+S.pt)*S.w)*4.5*S.w;if(!st.w&&Math.abs(S.ax-tg)<Math.abs(v)/60+.05){st.w=S.t+Math.abs(e1)}if(st.w&&S.t>=st.w){st.w=0;tapAt(1,1)}}else if(S.ph==='bar'&&S.bar){const m=(S.bar.a+S.bar.b)/2;if(!st.b&&S.t-S.tb>.3&&Math.abs(S.mk-m)<.02)st.b=S.t+Math.abs(e2);if(st.b&&S.t>=st.b)tapAt(1,1)}}
   else if(k2==='pass'){if(S.ph==='go'&&S.t>.8+Math.abs(e1)*3){let best=null,bs=.0;const b=S.ball;for(const q of S.mates){const T2=clamp(hyp(q.x-b.x,q.y-b.y)/18,.4,.9),x=q.x+q.vx*T2,y=q.y+q.vy*T2;let mn=9;for(const d of S.defs){const n=hyp(x-b.x,y-b.y),u=clamp(((d.x-b.x)*(x-b.x)+(d.y-b.y)*(y-b.y))/(n*n),0,1);mn=Math.min(mn,hyp(b.x+(x-b.x)*u-d.x,b.y+(y-b.y)*u-d.y))}if(mn>bs){bs=mn;best=[x,y]}}if(best&&(bs>1.25||S.t>S.lim-.9)){const p=P(best[0],best[1],0);tapAt(p.x+nr()*14,p.y+nr()*8)}}}
   else if(k2==='long'){const r=S.rn,b=S.ball;if(S.ph==='go'&&S.t>.55){G_.long.down()}if(S.ph==='hold'){const d0=hyp(r.x-b.x,r.y-b.y),T2=clamp(d0/19,.7,2.2),x=r.x-Math.sign(r.x)*.9*T2,y=r.y-r.v*T2,p=P(x,Math.max(1,y),0),d=hyp(x-b.x,y-b.y);S.px=p.x+e1*60;S.py=p.y;if(S.dist>=d+e2*22&&S.t>.8)G_.long.up()}}
   else if(k2==='cross'){if(S.ph==='aim'&&S.t>.6){if(S.lit&&!st.w){const q=S.lit,an=Math.atan2(q.hx-S.ball.x,S.ball.y-q.hy);if(Math.abs(an-S.dir)<.03)st.w=S.t+Math.abs(e1)}if(st.w&&S.t>=st.w)tapAt(1,1)}else if(S.ph==='bar'&&S.bar){if(!st.b&&S.t-S.tb>.3&&Math.abs(S.mk-S.need)<.02)st.b=S.t+Math.abs(e2);if(st.b&&S.t>=st.b)tapAt(1,1)}}
   else if(k2==='drib'){const d=S.defs.filter(d=>!d.out&&d.y<S.me.y).sort((a,b)=>b.y-a.y)[0];if(d){const gap=S.me.y-d.y;if(st.o!==d&&gap<8){st.o=d;st.s=S.me.x>d.x+.2?1:S.me.x<d.x-.2?-1:Math.random()<.5?1:-1;if(Math.abs(d.x+st.s*3)>6)st.s*=-1;st.cut=3.1+nr()*j*14}if(st.o===d)slide(clamp(d.x+(gap>st.cut?-st.s*1.1:st.s*2.6),-6.2,6.2))}}
   else if(k2==='one'){const gap=S.me.y-S.kpr.y;if(!st.d2){st.d2=5.6+nr()*j*18;st.s2=Math.random()<.5?-1:1}slide(clamp(S.me.x+st.s2*1.2,-9,9));if(gap<st.d2&&S.t-S.t1>.5){sq(S.kpr.x>S.me.x*.35?-2.9:2.9,.5)}}
   stepScene(1/60)}
  globalThis.WHY=S.cap;return S.res||'lost'}
 function newCareerIf(){if(!G)newCareer({name:'A Tester',nat:'England',land:'England',lvl:LVL,look:{sk:0,hair:'short',hc:'#333333'}})}
`;
const src=['m1_data.js','m2_career.js','m3_draw.js','m6_play.js'].map(rd).join('\n');
module.exports={src,BOT};
if(require.main===module){for(const lv of LVS){const f=new Function('N','LVL','KS',`const sfx=()=>{},vib=()=>{};${src};${BOT};W=390;H=430;newCareer({name:'A Tester',nat:'England',land:'England',lvl:LVL,look:{sk:0,hair:'short',hc:'#333333'}});G.mood=50;const out=[];const KIT0=[{c:'#1a4fa8',s:'#ffffff',p:'plain'},{c:'#d3202c',s:'#ffffff',p:'plain'},'#5dd04a'];
  for(const k of KS?KS.split(','):SK){const row=[SKILL[k].s.padEnd(13)];for(const [j,w] of[[.03,0],[.065,0],[0,1]]){let ok=0;for(let i=0;i<N;i++){for(const q of SK)G.sk[q]=30;const r=play(k,{train:1,i:i%5,kits:KIT0},j,w);if(r==='goal'||r==='kept'||r==='assist')ok++}row.push(Math.round(ok/N*100)+'%')}row.push('|');for(const[sk,q]of[[15,.2],[50,.5],[85,.95],[50,.95]]){const c={};for(let i=0;i<N;i++){for(const x of SK)G.sk[x]=sk;const r=play(k,{q,kits:KIT0},.05,0);c[r]=(c[r]||0)+1}const g=((c.goal||0)+(c.assist||0))/N;row.push(Math.round(g*100)+'%'+(c.saved?' (saved '+Math.round(c.saved/N*100)+')':''))}out.push(row.join('  '))}return out`);
 console.log('\n'+lv.toUpperCase()+'\ntraining: careful, ordinary, random | goals or assists in a match: skill 15 v poor, 50 v middling, 85 v the best, 50 v the best');f(N,lv,KS).forEach(l=>console.log(l))}}
