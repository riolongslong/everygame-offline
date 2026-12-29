/* runs inside the game's own code (through __eb.run). M is the recorded moment, L3 = the new look on or off */
init3D();GFX.q=2;applyGfx();
window.MOM={async load(M,w,h,L3){this.M=M;W=w;H=h;R3.setPixelRatio(1);GFX.q=2;applyGfx();R3.setSize(w,h,false);cam.aspect=w/h;AR.rt.setSize(w/2,h/2);AR.floorU.uRes.value.set(w,h);
  const hm=TEAMS[this.hm??0],K=Object.keys(M.P),us=PEOPLE.filter(p=>p.t===(this.hm??0)),th=PEOPLE.filter(p=>p.t===(this.aw??4));
  dressArena({kit:hm.c1,name:hm.n||hm.city||'HOME',c2:hm.c2,ic:hm.ic},null,'');
  const pick={H:['us',2],T1:['us',1],T2:['us',0],T3:['us',4],T4:['us',3],D:['th',2],E1:['th',1],E2:['th',0],E3:['th',4],E4:['th',3]};const aw=TEAMS[this.aw??4];
  freeFigs();this.F={};for(const k of K){const[t,i]=pick[k],q=(t==='us'?us:th)[i],T=t==='us'?hm:aw,kit=t==='us'?(this.usKit||T.c1):(this.thKit||'#f2f2f0');const p=person(0,20,{team:t,kit,trim:t==='us'?'#fff':T.c1,code:T.code,num:q.num,...lineLook({n:q.n,pos:q.pos}),yaw:0,...((this.over||{})[k]||{})});p.lb=Math.round((p.lb||215)*1.16);p.nm=lastName(q.n);if(k==='H')this.nm=p.nm;this.F[k]=figOf(p)}
  await new Promise(r=>setTimeout(r,500));if(L3)LOOK.go(this);AR.ring.visible=true},
 pose(f,A){A.forEach((v,j)=>{const B=f.bones[j];B.position.set(v[0],v[1],v[2]);B.quaternion.set(v[3],v[4],v[5],v[6])})},
 frame(i,cm){const M=this.M;let bi=0;for(const k in M.P){const f=this.F[k],A=M.P[k][i];/* tall men: scaled about the point on the floor under the hips */f.root.position.set(A[0][0]*(1-f.size),0,A[0][2]*(1-f.size));f.root.rotation.set(0,0,0);f.root.scale.setScalar(f.size);this.pose(f,A);const b=AR.blobs[bi++];b.position.x=A[0][0];b.position.z=A[0][2];b.scale.setScalar(3.1)}
  const b=M.ball[i],pb=M.ball[Math.max(0,i-1)];const sz=this.F.H.size,h=M.P.H[i][0],a=i<M.rel?1:Math.max(0,1-(i-M.rel)/30);/* the ball follows his size while he has it */AR.ball.position.set(b[0]+(b[0]-h[0])*(sz-1)*a,Math.max(.39,b[1]*(1+(sz-1)*a*Math.min(1,Math.max(0,(b[1]-.39)/2)))),b[2]+(b[2]-h[2])*(sz-1)*a);AR.ball.rotation.set(i*.16,.4,0);
  const s=AR.blobs[bi++];s.position.x=b[0];s.position.z=b[2];s.scale.setScalar(Math.max(.3,1.2-b[1]*.05));while(bi<AR.blobs.length)AR.blobs[bi++].scale.setScalar(.001);
  AR.ring.scale.setScalar(.86);AR.ring.material.opacity=.8;AR.ring.position.set(h[0],.035,h[2]);AR.ring.rotation.z=i*.015;tickHoop(i/60,M.net/60,-9);AR.crowdU.uT.value=i/60;AR.crowdU.uC.value=i>M.net?.7:.08;setClock3D(14-i/60);AR.ly=null;lightAt(h[2]);
  if(window.LOOK&&LOOK.on)LOOK.tick(this,i);const c=cm?cm(i,this):null;if(c)setCam3(...c);scene.updateMatrixWorld(true);POOL.forEach(f=>{f.skel.update();f.skB.update()});render3D()}};
MOM.hm=TEAMS.findIndex(t=>/Fog/.test(t.n||t.name||''));if(MOM.hm<0)MOM.hm=20;console.log('LOG '+JSON.stringify(TEAMS.map(t=>[t.code,t.n,t.city,t.c1,t.c2])).slice(0,1500));
