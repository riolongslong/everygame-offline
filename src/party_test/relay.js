/* Points test phones at a local party server (line.js: the real api/party.js, in four copies). PeerJS itself, which only Shed, Cheat and Wild Trumps use outside a party, is replaced by fakepeer.js.
   const R=await wire([ctxA,ctxB]); R.kill(page) drops a phone's connection, R.sleep(page,true) keeps it off until R.sleep(page,false) */
const fs=require('fs'),line=require('./line');const SRC=fs.readFileSync(__dirname+'/fakepeer.js','utf8');
module.exports=async function wire(ctxs){const L=await line(+(process.env.COPIES||4));for(const c of ctxs){await c.addInitScript(u=>{window.EGRELAY=u},L.url);await c.route(/peerjs/,r=>r.fulfill({contentType:'application/javascript',body:SRC}))}
  ctxs[0].browser().on('disconnected',()=>L.end());const pid=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('eg.pid')));
  return{line:L,kill:async p=>L.kill(await pid(p)),sleep:async(p,on)=>L.block(await pid(p),on)}};
