/* loads the game's data and rules into Node for sim.js and duel.js (not part of the build) */
const fs=require('fs'),vm=require('vm'),path=require('path');
module.exports=()=>{const r=f=>fs.readFileSync(path.join(__dirname,f),'utf8').replace(/^const /gm,'var ');vm.runInThisContext(r('g1_data.js')+'\n'+r('g2_engine.js'))};
