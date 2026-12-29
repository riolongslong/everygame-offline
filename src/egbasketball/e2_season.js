/* =================== THE SEASON: THIRTY CLUBS ===================
   No page code. SN={len,tier,day,fx:[[round of [home,away]]...],w:[],l:[],pf,pa,form,po: play-offs,done}. Every other game is worked out from
   the two clubs' strength with the same scoring as a real quarter-length match, so the table always adds up. */
const SLEN=[14,29,58,82],SMAX=[0,6,12,18,25];/* how much stronger every club gets in the harder leagues */
/* fixtures: a round robin, turned round and dealt again as often as needed. Everybody plays every round */
function fixtures(len,r){const one=()=>{const T=TEAMS.map(t=>t.i);for(let i=29;i>0;i--){const j=Math.floor(r()*(i+1));[T[i],T[j]]=[T[j],T[i]]}const R=[];for(let k=0;k<29;k++){const g=[];for(let i=0;i<15;i++){const a=T[i],b=T[29-i];g.push((k+i)%2?[a,b]:[b,a])}R.push(g);T.splice(1,0,T.pop())}return R};let F=[];while(F.length<len){let R=one();if(F.length>=29&&Math.floor(F.length/29)%2)R=R.map(g=>g.map(([a,b])=>[b,a]));F=F.concat(R)}return F.slice(0,len)}
function newSeason(len,tier,lvl,seed){const r=dice(seed||Math.floor(Math.random()*1e9)),z=()=>TEAMS.map(()=>0);return{len,tier,lvl,day:0,fx:fixtures(len,r),w:z(),l:z(),pf:z(),pa:z(),last:TEAMS.map(()=>''),q:TEAMS.map(()=>Math.round((r()*6-3)*10)/10),res:[],po:null,done:0}}
const snOvr=(s,t)=>t===SV.t?myRate().ovr:clamp(clubOvr(t)+SMAX[s.tier]+s.q[t],50,99);
const winP=(a,b)=>1/(1+Math.exp(-(a-b)/4.6));
function simGame(a,b,r){const p=winP(a+1.2,b);const w=r()<p,base=11+Math.round((r()+r())*7),m=1+Math.floor(Math.pow(r(),1.6)*9);return w?[base+m,base]:[base,base+m]}
function mark(s,h,a,sc){const w=sc[0]>sc[1]?h:a,l=w===h?a:h;s.w[w]++;s.l[l]++;s.pf[h]+=sc[0];s.pa[h]+=sc[1];s.pf[a]+=sc[1];s.pa[a]+=sc[0];s.last[w]=('W'+s.last[w]).slice(0,5);s.last[l]=('L'+s.last[l]).slice(0,5)}
const myGame=s=>s.done?null:s.po?poGame(s):s.fx[s.day]&&s.fx[s.day].find(g=>g.includes(SV.t));
/* play a round: sc is your own score as [home, away] if you played it, or nothing to let it be worked out */
function playRound(s,sc,r){r=r||Math.random;if(s.po)return poRound(s,sc,r);let mine=null;for(const[h,a]of s.fx[s.day]){const me=h===SV.t||a===SV.t,q=me&&sc?sc:simGame(snOvr(s,h),snOvr(s,a),r);mark(s,h,a,q);if(me){mine={h,a,sc:q,win:(h===SV.t)===(q[0]>q[1])};s.res.push([s.day,h===SV.t?a:h,h===SV.t?1:0,h===SV.t?q[0]:q[1],h===SV.t?q[1]:q[0]])}}s.day++;if(s.day>=s.len)startPO(s);return mine}
const table=(s,c)=>TEAMS.filter(t=>!c||t.conf===c).map(t=>t.i).sort((a,b)=>s.w[b]-s.w[a]||(s.pf[b]-s.pa[b])-(s.pf[a]-s.pa[a])||a-b);
/* play-offs: eight from each half, best of three, the finals best of five */
function startPO(s){const o={r:0,g:[],E:table(s,'E').slice(0,8),W:table(s,'W').slice(0,8)};for(const c of['E','W'])for(const[a,b]of[[0,7],[3,4],[1,6],[2,5]])o.g.push({a:o[c][a],b:o[c][b],x:0,y:0,r:0,c});s.po=o;s.in=o.E.includes(SV.t)||o.W.includes(SV.t)}
const need=r=>r===3?3:2,poNow=s=>s.po.g.filter(g=>g.r===s.po.r),poMine=s=>poNow(s).find(g=>(g.a===SV.t||g.b===SV.t)&&g.x<need(g.r)&&g.y<need(g.r));
const poGame=s=>{const g=poMine(s);if(!g)return null;const n=g.x+g.y,home=n%2===0||n===4?g.a:g.b;return[home,home===g.a?g.b:g.a]};
function poRound(s,sc,r){let mine=null;const N=need(s.po.r);for(const g of poNow(s)){if(g.x>=N||g.y>=N)continue;const n=g.x+g.y,h=n%2===0||n===4?g.a:g.b,a=h===g.a?g.b:g.a,me=g.a===SV.t||g.b===SV.t,q=me&&sc?sc:simGame(snOvr(s,h),snOvr(s,a),r),w=q[0]>q[1]?h:a;w===g.a?g.x++:g.y++;if(me)mine={h,a,sc:q,win:w===SV.t,g}}
 const L=poNow(s);if(L.every(g=>g.x>=N||g.y>=N)){const W=L.map(g=>[g.x>=N?g.a:g.b,g.c]);if(s.po.r===3){s.done=1;s.champ=W[0][0]}else{s.po.r++;const R=s.po.r;for(let i=0;i<W.length;i+=2){let[a,b]=[W[i][0],W[i+1][0]];if(s.w[b]>s.w[a])[a,b]=[b,a];s.po.g.push({a,b,x:0,y:0,r:R,c:R===3?'F':W[i][1]})}}}return mine}
const PON=['First round','Conference semi-finals','Conference finals','The Finals'];
/* where you finished, for the prize: 0 missed the play-offs, 1 to 4 rounds, 5 champions */
const snFinish=s=>s.champ===SV.t?5:!s.in?0:1+Math.max(...s.po.g.filter(g=>g.a===SV.t||g.b===SV.t).map(g=>g.r));
const snPrize=s=>{const f=snFinish(s),k=.5+s.len/58,b=baseVal(68+SMAX[s.tier]);return{coins:nice((900+b*.8)*k*[.6,1,1.6,2.4,3.6,6][f]),xp:Math.round((60+f*70)*k),packs:f===5?['champ',...(s.len>=58?['champ']:[])]:f>=3?['reward','reward']:f?['reward']:[]}};
