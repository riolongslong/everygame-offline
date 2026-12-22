/* the node side of the fake: who is registered where, and which two pages each connection joins */
const fs=require('fs');const SRC=fs.readFileSync(__dirname+'/fakepeer.js','utf8');
module.exports=async function wire(ctxs,ZOMBIE){ZOMBIE=ZOMBIE==null?+(process.env.ZOMBIE||60000):ZOMBIE;const reg=new Map(),conns=new Map();const log=[];
  const live=id=>{const r=reg.get(id);if(!r)return null;if(r.dead&&Date.now()-r.dead>ZOMBIE){reg.delete(id);return null}return r};
  const deliver=(page,m)=>page.evaluate(m=>window.__fakeDeliver&&window.__fakeDeliver(m),m).catch(()=>{});
  const cleanup=page=>{for(const [id,r] of reg)if(r.page===page&&!r.dead)r.dead=Date.now();for(const [cid,c] of conns)if(c.a===page||c.b===page){conns.delete(cid);deliver(c.a===page?c.b:c.a,{op:'close',cid})}};
  for(const ctx of ctxs){await ctx.route(/peerjs/,r=>r.fulfill({contentType:'application/javascript',body:SRC}));
    await ctx.exposeBinding('__peerRelay',async({page},m)=>{
      if(m.op==='reg'){const r=live(m.id);if(r&&!(r.page===page&&!r.dead))return false;reg.set(m.id,{page});return true}
      if(m.op==='unreg'){const r=reg.get(m.id);if(r&&r.page===page&&!r.dead)reg.delete(m.id);return true}
      if(m.op==='conn'){const r=live(m.to);if(!r)return false;if(r.dead)return true;const to=r.page;conns.set(m.cid,{a:page,b:to});await deliver(to,{op:'incoming',cid:m.cid,from:m.from,to:m.to});setTimeout(()=>deliver(page,{op:'opened',cid:m.cid}),30);return true}
      if(m.op==='data'){const c=conns.get(m.cid);if(!c)return;deliver(c.a===page?c.b:c.a,m);return}
      if(m.op==='close'){const c=conns.get(m.cid);if(!c)return;conns.delete(m.cid);deliver(c.a===page?c.b:c.a,{op:'close',cid:m.cid})}});
    ctx.on('page',pg=>{pg.on('request',r=>{if(r.isNavigationRequest()&&r.frame()===pg.mainFrame())cleanup(pg)});pg.on('close',()=>cleanup(pg))})}
  /* drops every connection of a page, as a phone does when it goes to the background */
  const kill=page=>{for(const [cid,c] of conns)if(c.a===page||c.b===page){conns.delete(cid);deliver(c.a,{op:'close',cid});deliver(c.b,{op:'close',cid})}};
  return{reg,conns,kill}};
