const fs=require('fs');eval(fs.readFileSync('i1_data.js','utf8')+fs.readFileSync('i2_sim.js','utf8')+';global.A={newBattle,step,think,MISSIONS,stars,SKIRMISH,UPGRADES}');
function upsFor(m){// spend about 2 stars per earlier mission on upgrades, round-robin
 const up={};let pts=m*2;const order=['mine','tower','statue','pop','sword','archer','spear','gold','mage','giant'];let guard=0;while(pts>0&&guard++<99){for(const id of order){const U=A.UPGRADES.find(u=>u.id===id),l=up[id]||0;if(l<U.max&&U.cost[l]<=pts){pts-=U.cost[l];up[id]=l+1}}if(guard>40)break}return up}
function run(m,N){const M=A.MISSIONS[m];const mix={};for(const k of M.unlock)if(k!=='miner')mix[k]={sword:2,archer:2,spear:1,mage:1,giant:1}[k];const bot={miners:7,attackAt:M.waves?99999:180,mix};let w=0,ts=[],st=[];
 for(let n=0;n<N;n++){const B=A.newBattle({mission:m,up:upsFor(m)});let k=0;while(!B.over&&B.t<1500){A.step(B,1/15);if(++k%10==0)A.think(B,0,bot)}if(B.over&&B.over.winner===0)w++;ts.push(Math.round(B.t/6)/10+(B.over?(B.over.winner===0?'W':'L'):'-'));st.push(A.stars(B))}
 return `${w}/${N} ${ts.join(' ')} stars ${st.join('')}`}
const ms=(process.argv[2]||'0-11').split('-').map(Number);for(let m=ms[0];m<=ms[1];m++)console.log(m+1,A.MISSIONS[m].n.padEnd(18),run(m,4),JSON.stringify(upsFor(m)))
