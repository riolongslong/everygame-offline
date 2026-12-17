/* loads Banner War's rules into Node for sim.js (not part of the build) */
const fs=require('fs'),vm=require('vm'),path=require('path');
module.exports=()=>{const r=f=>fs.readFileSync(path.join(__dirname,f),'utf8').replace(/^(const|let) /gm,'var ');vm.runInThisContext(['d1_data.js','d2_engine.js','d3_ai.js','u0_camp.js'].map(r).join('\n'))};
