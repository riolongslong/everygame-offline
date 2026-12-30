/* Does each of the twelve games play fairly? node src/muddyboots/thumbs.js [goes] [levels] [games]
   Plays them with no screen. A careful person, an ordinary one, and somebody tapping at random; training is played by a beginner (skill 12). j is how far out their timing is, in seconds.
   Printed: how often each comes off in training (five out of five is 100), and in a match, by how skilled the player is (15, 50, 85) against lower, middle and top opposition. */
const fs=require('fs'),path=require('path'),rd=f=>fs.readFileSync(path.join(__dirname,f),'utf8');const N=+process.argv[2]||60,LVS=(process.argv[3]||'normal').split(','),KS=process.argv[4];
const BOT=`
 const thumb=${String(require('./thumb.js'))};
 function play(k,o,j,wild){newCareerIf();scene(k,o);const st={};let T=0;const M={get S(){return S},P,W,H,airZ,zone:()=>G_.fk.zone(),hit(){G_[S.k].hit()},up(){G_[S.k].hitUp()},tap:tapAt,slide(x,y){S.px=x;S.py=y;S.moved=1},press(x,y){S.px=x;S.py=y;S.moved=1;G_[S.k].down()},lift(){if(G_[S.k].up)G_[S.k].up()},draw(q){q.forEach((p,i)=>G_.fk.draw(p[0],p[1],!i))}};
  while(!S.res&&T<14){T+=1/60;
   if(wild){/* somebody hammering everything */if(Math.random()<.05){S.px=Math.random()*W;S.py=Math.random()*H*.6;S.moved=1;const g_=G_[S.k],r=Math.random();if(S.k==='fk'&&S.ph==='aim')M.draw([[P(S.ball.x,S.ball.y,0).x,P(S.ball.x,S.ball.y,0).y],[S.px,S.py]]);if(r<.5&&g_.hit)g_.hit();else if(r<.8&&g_.hitUp)g_.hitUp();else if(g_.tap)tapAt(S.px,S.py)}}else thumb(M,st,j);
   stepScene(1/60)}
  globalThis.WHY=S.cap;return S.res||'lost'}
 function newCareerIf(){if(!G)newCareer({name:'A Tester',nat:'England',land:'England',lvl:LVL,look:{sk:0,hair:'short',hc:'#333333'}})}
`;
const src=['m1_data.js','m2_career.js','m3_draw.js','m3b_people.js','m3c_ground.js','m6_play.js'].map(rd).join('\n');
module.exports={src,BOT};
if(require.main===module){for(const lv of LVS){const f=new Function('N','LVL','KS',`const sfx=()=>{},vib=()=>{},window={};${src};${BOT};W=390;H=430;newCareer({name:'A Tester',nat:'England',land:'England',lvl:LVL,look:{sk:0,hair:'short',hc:'#333333'}});G.mood=50;const out=[];const KIT0=[{c:'#1a4fa8',s:'#ffffff',p:'plain'},{c:'#d3202c',s:'#ffffff',p:'plain'},'#5dd04a'];
  for(const k of KS?KS.split(','):SK){const row=[SKILL[k].s.padEnd(13)];for(const [j,w] of[[.08,0],[.18,0],[0,1]]){let ok=0;for(let i=0;i<N;i++){for(const q of SK)G.sk[q]=12;const r=play(k,{train:1,i:i%5,kits:KIT0},j,w);if(r==='goal'||r==='kept'||r==='assist')ok++}row.push(Math.round(ok/N*100)+'%')}row.push('|');for(const[sk,q]of[[15,.2],[50,.5],[85,.95],[50,.95]]){const c={};for(let i=0;i<N;i++){for(const x of SK)G.sk[x]=sk;const r=play(k,{q,kits:KIT0},.14,0);c[r]=(c[r]||0)+1;if(q===.5){const y=globalThis.WY||(globalThis.WY={}),n=k+': '+WHY;y[n]=(y[n]||0)+1}}const g=((c.goal||0)+(c.assist||0))/N;row.push(Math.round(g*100)+'%'+(c.saved?' (saved '+Math.round(c.saved/N*100)+')':''))}out.push(row.join('  '))}return out`);
 console.log('\n'+lv.toUpperCase()+'\ntraining: careful, ordinary, random | goals or assists in a match: skill 15 v poor, 50 v middling, 85 v the best, 50 v the best');f(N,lv,KS).forEach(l=>console.log(l));if(process.env.WHY)Object.entries(WY).sort((a,b)=>b[1]-a[1]).slice(0,40).forEach(x=>console.log(x[1],x[0]))}}
