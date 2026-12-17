const fs=require('fs');eval(fs.readFileSync('i1_data.js','utf8')+fs.readFileSync('i2_sim.js','utf8')+';global.A={newBattle,step,think,MISSIONS,stars,SKIRMISH}');
function run(cfg,botA,N=8,limit=1500){let w=0,ts=[],st=[];for(let n=0;n<N;n++){const B=A.newBattle(cfg);let k=0;while(!B.over&&B.t<limit){A.step(B,1/15);if(++k%10==0)A.think(B,0,botA)}if(B.over&&B.over.winner===0)w++;ts.push(Math.round(B.t/6)/10+(B.over?(B.over.winner===0?'W':'L'):'-'));st.push(A.stars(B))}return{w,N,ts:ts.join(' '),stars:st.join('')}}
const which=process.argv[2]||'missions';
if(which==='missions'){for(let m=0;m<12;m++){const M=A.MISSIONS[m];const mix={};for(const k of M.unlock)if(k!=='miner')mix[k]={sword:2,archer:2,spear:1,mage:1,giant:1}[k];
  console.log(m+1,M.n.padEnd(18),JSON.stringify(run({mission:m,up:{}},{miners:6,attackAt:150,mix},4)))}}
else for(const d of['easy','normal','hard'])console.log(d,JSON.stringify(run({diff:d,up:{}},{miners:7,attackAt:170,mix:{sword:2,archer:2,spear:2,mage:1,giant:1}},4)));
