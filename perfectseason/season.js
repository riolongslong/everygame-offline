/* Perfect Season after the draft: team-mates who know each other, a sixth man, a game plan, a season with choices in it and the play-offs against great teams of the past (owner's request: more depth).
   No page code. PSX.set(DB, POS, dist, MULT) once; everything random comes from the seed, so a day is the same for everybody who makes the same choices.
   S is the strength number the page's score() gives; ten of it is about four and a half wins. */
window.PSX=(()=>{let DB,POS,dist,MULT,ALL=null;const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const raw=(p,m)=>[0,1,2,3,4].map(i=>p[9+i]*m);
/* plans: what each does to points, rebounds, assists, steals and blocks */
const PLAN={run:{n:'Run and gun',d:'More points, fewer rebounds.',m:[1.07,.95,1.02,1,.96]},lock:{n:'Lock down',d:'Steals and blocks count for much more. Fewer points.',m:[.96,1,.98,1.3,1.3]},share:{n:'Share it',d:'The ball moves. More assists.',m:[1,1,1.16,1,1]},glass:{n:'Own the glass',d:'Everybody rebounds.',m:[.985,1.15,1,1,1.05]},star:{n:'Feed the star',d:'Your best scorer gets the ball, and everybody else gets less of it.',m:null}};
function totals(o){const T=[0,0,0,0,0],P=o.team.map(t=>raw(t.p,MULT[dist(t.p,t.s)])),pl=PLAN[o.plan];if(o.plan==='star'){let b=0;P.forEach((r,i)=>{if(r[0]>P[b][0])b=i});P.forEach((r,i)=>{r[0]*=i===b?1.24:.95;r[2]*=i===b?1.05:.99})}for(const r of P)for(let i=0;i<5;i++)T[i]+=r[i];if(o.six)raw(o.six.p,.24).forEach((v,i)=>T[i]+=v);if(pl&&pl.m)for(let i=0;i<5;i++)T[i]*=pl.m[i];return T}
const base=T=>Math.min(T[0],105)+.4*Math.max(0,T[0]-105)+1.1*Math.min(T[1],48)+.3*Math.max(0,T[1]-48)+1.4*Math.min(T[2],28)+.4*Math.max(0,T[2]-28)+2.6*T[3]+2.2*T[4];
/* chemistry: real team-mates, the same franchise in another decade, three or more from one decade */
function chem(o){const L=o.team.concat(o.six?[o.six]:[]),out=[];let v=0;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a.f===b.f&&a.e===b.e){v+=4;out.push([a.p[0]+' and '+b.p[0]+' really played together',4])}else if(a.f===b.f){v+=1.5;out.push([a.p[0]+' and '+b.p[0]+' share a franchise',1.5])}}const E={};L.forEach(t=>E[t.e]=(E[t.e]||0)+1);for(const e in E)if(E[e]>=3){const g=E[e]-1;v+=g;out.push([E[e]+' players from the '+e+'s',g])}return{v:Math.min(14,v),out}}
/* a sixth man is worth something, so the bar goes up by what an ordinary one brings */const SIX=9;
const S=o=>base(totals(o))+chem(o).v-(o.six?SIX:0);
const pct=s=>cl((s<206?82/(1+Math.exp(-(s-162)/44)):60+(s-206)*.62)/82,0,1);
/* an ordinary player for each empty place, so a half-built team can be judged */const FILL=[15,5.6,3.6,.95,.6];
function part(team){const T=[0,0,0,0,0];for(const t of team)raw(t.p,MULT[dist(t.p,t.s)]).forEach((v,i)=>T[i]+=v);for(let k=team.length;k<5;k++)FILL.forEach((v,i)=>T[i]+=v);return base(T)+chem({team}).v}
/* the best use of a roster: [player number, place]. Places fill up, so somebody who fits his own is worth a little extra */
function best(team,L,open,gone){let b=null;L.forEach((p,i)=>{if(gone(p[0]))return;for(const s of open){const v=part(team.concat({p,s,f:'',e:''}))-dist(p,s)*2;if(!b||v>b.v)b={i,s,v}}});return b}
const bestSix=(o,L,gone)=>{let b=null;L.forEach((p,i)=>{if(gone(p[0]))return;const v=S({...o,six:{p,f:o.sf,e:o.se}});if(!b||v>b.v)b={i,v}});return b};
/* ---------- choices during the season. now: for the next twenty games; rest: from here to the end, play-offs too. A choice with p is a gamble */
const EV=[
 {id:'legs',t:c=>`Three games in four nights, and ${c.star} is running on empty.`,a:{l:'Rest him for a week',now:-7,rest:4},b:{l:'He plays',p:.55,y:{now:5,rest:0,s:'He found another gear.'},n:{now:-3,rest:-5,s:'He looked tired for a month.'}}},
 {id:'bench',t:c=>`${c.six||'The bench'} would like more minutes.`,a:{l:'Give them a run',now:-3,rest:4},b:{l:'Not yet',now:2,rest:-2}},
 {id:'swap',t:c=>`A rival offers a mystery guard to help out ${c.weak}. You'd have to take their word for it.`,a:{l:'Shake on it',p:.5,y:{now:3,rest:7,s:'What a find.'},n:{now:-3,rest:-4,s:'He was a tallboy in a tracksuit.'}},b:{l:'No, thanks',now:1,rest:0}},
 {id:'free',t:()=>'Two free days in the middle of winter.',a:{l:'Work on the defence',now:-1,rest:3},b:{l:'Let them sleep',now:5,rest:0}},
 {id:'road',t:()=>'Five games away from home in eight nights.',a:{l:'Lean on the starters',now:6,rest:-3},b:{l:'Share the minutes',now:-3,rest:3}},
 {id:'slump',t:c=>`${c.shot} can't buy a basket this week.`,a:{l:'Keep shooting',p:.62,y:{now:4,rest:4,s:'They started dropping. All of them.'},n:{now:-7,rest:0,s:'They kept clanging.'}},b:{l:'Give the ball to others',now:2,rest:0}},
 {id:'rival',t:()=>'The rivals are in town and it is live on television.',a:{l:'A big speech',p:.5,y:{now:8,rest:1,s:'They ran through the wall.'},n:{now:-4,rest:0,s:'Too much shouting. They came out tight.'}},b:{l:'Just another game',now:2,rest:0}},
 {id:'plane',t:()=>'The plane is stuck on the runway for six hours.',a:{l:'Team card night',now:-2,rest:3},b:{l:'Lights out',now:3,rest:0}},
 {id:'film',t:c=>`${c.pass} has spotted something on film.`,a:{l:'Change the offence',p:.6,y:{now:0,rest:6,s:'It opened everything up.'},n:{now:-5,rest:0,s:'Nobody knew where to stand.'}},b:{l:'Keep it simple',now:2,rest:1}}];
const ev=x=>x.p?x.p*(x.y.now+x.y.rest*2)+(1-x.p)*(x.n.now+x.n.rest*2):x.now+x.rest*2;
const GAMES=[20,21,21,20];
/* ---------- the play-offs: every roster in the book, strongest five in their own places */
function field(){if(ALL)return ALL;ALL=[];for(const f in DB)for(const e in DB[f]){const L=DB[f][e].p,team=[];for(let s=0;s<5;s++){let b=null;for(const p of L){if(team.some(t=>t.p===p))continue;const v=base([0,1,2,3,4].map(i=>FILL[i]*4+p[9+i]*MULT[dist(p,s)]));if(!b||v>b.v)b={p,v}}if(b)team.push({p:b.p,s,f,e})}if(team.length<5)continue;const T=totals({team}),st=team.slice().sort((a,b)=>b.p[9]-a.p[9])[0];ALL.push({f,e,n:e+'s '+DB[f][e].t,team,T,s:base(T),star:st.p[0],sp:st.p[9]})}ALL.sort((a,b)=>a.s-b.s);return ALL}
const RND=['First round','Second round','Conference final','The Final'];
/* a real team has played together for years; five strangers have not. What that is worth, round by round */
const EDGE={easy:[14,19,24,30],normal:[22,29,35,41],hard:[28,36,43,50]};
function bracket(r,lvl){const F=field(),n=F.length,q={easy:[.3,.5,.68,.85],normal:[.42,.62,.8,.94],hard:[.55,.74,.9,.985]}[lvl]||[.42,.62,.8,.94],used=new Set;return q.map((x,k)=>{let j;do{j=Math.round(cl(x*(n-1)+(r()-.5)*n*.06,0,n-1))}while(used.has(j)&&used.add(j+1));used.add(j);return{...F[j],s:F[j].s+(EDGE[lvl]||EDGE.normal)[k]}})}
/* four ways to go at somebody. Each depends on who they are, and the numbers on the card say which */
const TAC={star:{n:'Two on their star',d:'Best against a team with one big scorer.',f:(Y,O)=>cl((O.sp/O.T[0]-.255)*110,-4,9)},glass:{n:'Crash the boards',d:'Best when you out-rebound them.',f:(Y,O)=>cl((Y[1]-O.T[1])*.9,-6,9)},pace:{n:'Run them ragged',d:'Best when you score more than they do.',f:(Y,O)=>cl((Y[0]-O.T[0])*.4,-7,9)},hands:{n:'Quick hands',d:'Best when you steal it more than they do.',f:(Y,O)=>cl((Y[3]-O.T[3])*2.6,-5,9)}};
const pWin=d=>1/(1+Math.exp(-d/17));
function game(r,d){const w=r()<pWin(d),m=1+Math.floor(Math.pow(r(),1.5)*17+(w===(d>0)?Math.min(6,Math.abs(d)*.15):0)),l=88+Math.floor(r()*24);return{w,a:w?l+m:l,b:w?l:l+m}}
return{set(a,b,c,d){DB=a;POS=b;dist=c;MULT=d;ALL=null},PLAN,TAC,EV,GAMES,RND,totals,base,chem,S,pct,part,best,bestSix,ev,field,bracket,game,pWin}})();
