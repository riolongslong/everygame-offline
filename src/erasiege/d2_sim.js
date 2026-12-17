/* ===================== ERA SIEGE: the battle simulation ===================== */
const RNG=Math.random,RI=(a,b)=>a+Math.floor(RNG()*(b-a+1)),PICK=a=>a[Math.floor(RNG()*a.length)],CL=(v,a,b)=>Math.max(a,Math.min(b,v));
let UID=1;
function newSide(i,diff){const D=DIFF[diff];return{i,gold:Math.round(START_GOLD*(i?D.start:1)),xp:0,era:0,base:{hp:ERAS[0].base,max:ERAS[0].base},turrets:[],slots:1,queue:[],qt:0,spec:0,specT:0,
  stats:{spawned:0,kills:0,lost:0,dmgBase:0,specials:0,goldEarned:0},mult:i?D.ai:1}}
function newBattle(diff){UID=1;return{t:0,diff,sides:[newSide(0,diff),newSide(1,diff)],units:[],proj:[],fx:[],falls:[],over:null,aiT:0,low:1,peakArmy:0}}
const dirOf=s=>s?-1:1,frontOf=s=>BASE_X[s]+dirOf(s)*28;
const unitDef=(era,idx)=>ERAS[era].units[idx],turDef=(era,idx)=>ERAS[era].turrets[idx];
const spacing=u=>{const U=unitDef(u.era,u.idx);return U.kind==='heavy'?(U.mount==='tank'||U.mount==='mammoth'?58:46):20};
/* ---------- orders (from the player or the AI) ---------- */
function canTrain(G,s,idx){const S=G.sides[s],U=unitDef(S.era,idx);return S.queue.length<QMAX&&S.gold>=U.cost}
function train(G,s,idx){const S=G.sides[s];if(!canTrain(G,s,idx))return false;const U=unitDef(S.era,idx);S.gold-=U.cost;S.queue.push({era:S.era,idx,left:U.build,total:U.build});return true}
function cancelLast(G,s){const S=G.sides[s],q=S.queue.pop();if(q){S.gold+=unitDef(q.era,q.idx).cost;return true}return false}
function canEvolve(G,s){const S=G.sides[s];return S.era<ERAS.length-1&&S.xp>=ERAS[S.era+1].xp}
function evolve(G,s){const S=G.sides[s];if(!canEvolve(G,s))return false;const f=S.base.hp/S.base.max;S.era++;S.base.max=ERAS[S.era].base;S.base.hp=Math.round(S.base.max*Math.min(1,f+.25));G.fx.push({k:'evolve',s,era:S.era});return true}
function buySlot(G,s){const S=G.sides[s];if(S.slots>=3)return false;const c=SLOT_COST[S.slots];if(S.gold<c)return false;S.gold-=c;S.slots++;return true}
function freeSlot(S){for(let k=0;k<S.slots;k++)if(!S.turrets.find(t=>t.slot===k))return k;return-1}
function buildTurret(G,s,idx,slot){const S=G.sides[s],T=turDef(S.era,idx);if(slot==null)slot=freeSlot(S);if(slot<0||S.gold<T.cost||S.turrets.find(t=>t.slot===slot))return false;S.gold-=T.cost;S.turrets.push({slot,era:S.era,idx,cd:.5,ang:0});return true}
function sellTurret(G,s,slot){const S=G.sides[s],k=S.turrets.findIndex(t=>t.slot===slot);if(k<0)return 0;const t=S.turrets[k],v=Math.round(turDef(t.era,t.idx).cost*.5);S.gold+=v;S.turrets.splice(k,1);return v}
function canSpecial(G,s){return G.sides[s].spec<=0}
function special(G,s){const S=G.sides[s];if(S.spec>0)return false;const P=ERAS[S.era].special;S.spec=P.cd;S.stats.specials++;
  const foes=G.units.filter(u=>u.side!==s),lo=s?BASE_X[0]+20:BASE_X[0]+260,hi=s?BASE_X[1]-260:BASE_X[1]-20;
  for(let i=0;i<P.hits;i++){let x;if(foes.length&&RNG()<.75)x=PICK(foes).x+RI(-24,24);else x=lo+RNG()*(hi-lo);G.falls.push({x:CL(x,BASE_X[0]+30,BASE_X[1]-30),t:-i*.11-.2,dmg:P.dmg,r:P.r,side:s,kind:P.proj,era:S.era})}
  G.fx.push({k:'special',s,era:S.era});return true}
/* ---------- the step ---------- */
function earn(G,S,g,x){S.gold+=g*S.mult;S.stats.goldEarned+=g;S.xp+=x*(S.i&&G.sides[0].era>S.era?1.6:1)*(S.i?S.mult:1)}
function damageUnit(G,u,d,from){if(u.hp<=0)return;u.hp-=d;u.hit=.18;if(u.hp<=0){u.dead=0;const K=G.sides[from],U=unitDef(u.era,u.idx);earn(G,K,U.cost*KILL_GOLD,U.cost*KILL_XP);K.stats.kills++;G.sides[u.side].stats.lost++;G.fx.push({k:'die',x:u.x,side:u.side,era:u.era,idx:u.idx})}}
function damageBase(G,s,d,from){const S=G.sides[s];if(G.over)return;S.base.hp-=d;G.sides[from].stats.dmgBase+=d;G.fx.push({k:'basehit',s,d});if(S.base.hp<=0){S.base.hp=0;G.over={winner:from}}}
function shoot(G,from,x,y,tx,ty,dmg,kind,side,target,splash,base){const dist=Math.abs(tx-x),T=kind==='tracer'||kind==='bullet'?.08+dist/2400:kind==='rocket'||kind==='tankshell'?.15+dist/900:.25+dist/520;
  G.proj.push({x,y,tx,ty,t:0,T,dmg,kind,side,target,splash:splash||0,base,arc:['stone','boulder','firepot','shell','spear','arrow','bolt','cannonball'].includes(kind)?(kind==='shell'?.55:kind==='boulder'||kind==='firepot'?.35:.12):0})}
function nearestFoe(G,u,range){let best=null,bd=1e9;const dir=dirOf(u.side);for(const v of G.units){if(v.side===u.side||v.hp<=0)continue;const d=(v.x-u.x)*dir;if(d<-6)continue;if(d<bd){bd=d;best=v}}return best&&bd<=range?best:null}
function step(G,dt){if(G.over)return;G.t+=dt;const D=DIFF[G.diff];
  for(const S of G.sides){S.gold+=ERAS[S.era].trickle*.35*dt*S.mult;if(S.spec>0)S.spec-=dt;if(S.i)S.mult=D.ai*(1+G.t/60*D.scale);
    // training queue
    if(S.queue.length){const q=S.queue[0];q.left-=dt;if(q.left<=0){const fx=frontOf(S.i),blocked=G.units.some(u=>u.side===S.i&&Math.abs(u.x-fx)<14);if(!blocked){S.queue.shift();const U=unitDef(q.era,q.idx);G.units.push({id:UID++,side:S.i,era:q.era,idx:q.idx,x:fx,hp:U.hp,max:U.hp,cd:.4,mode:'walk',t:0,p:RNG(),hit:0});S.stats.spawned++}}}}
  // units
  const order=[...G.units].sort((a,b)=>a.side?a.x-b.x:b.x-a.x);// front-most first for each side
  for(const u of order){if(u.hp<=0)continue;const U=unitDef(u.era,u.idx),dir=dirOf(u.side);u.t+=dt;if(u.hit>0)u.hit-=dt;u.cd-=dt;
    const rng=U.range,foe=nearestFoe(G,u,rng+8),eb=BASE_X[1-u.side],dBase=(eb-u.x)*dir-30;
    let act=null;if(foe)act={k:'unit',v:foe};else if(dBase<=rng)act={k:'base'};
    if(act){if(u.mode!=='atk'&&u.mode!=='aim')u.mode='aim';if(u.cd<=0){u.cd=U.rate;u.mode='atk';u.t=0;
        const tx=act.k==='unit'?act.v.x:eb-dir*20;
        if(U.proj){shoot(G,u.side,u.x+dir*8,U.mount==='tank'||U.mount==='cannon'?-14:-30,tx,act.k==='unit'?-20:-40,U.dmg,U.proj,u.side,act.k==='unit'?act.v.id:null,U.splash,act.k==='base')}
        else{if(act.k==='unit')damageUnit(G,act.v,U.dmg,u.side);else damageBase(G,1-u.side,U.dmg,u.side)}}
      else if(u.mode==='atk'&&u.t>.45)u.mode='aim'}
    else{// walk unless a friend is in the way
      let blocked=false;for(const v of G.units){if(v===u||v.side!==u.side||v.hp<=0)continue;const d=(v.x-u.x)*dir;if(d>0&&d<(spacing(u)+spacing(v))/2){blocked=true;break}}
      if(blocked){u.mode='idle'}else{u.mode='walk';u.x+=dir*U.spd*dt;u.p+=dt*U.spd/30}}}
  for(const u of G.units)if(u.hp<=0&&u.dead==null)u.dead=0;
  // turrets
  for(const S of G.sides)for(const t of S.turrets){const T=turDef(t.era,t.idx);t.cd-=dt;const bx=BASE_X[S.i],dir=dirOf(S.i);let tg=null,bd=1e9;
    for(const v of G.units){if(v.side===S.i||v.hp<=0)continue;const d=(v.x-bx)*dir;if(d>0&&d<=T.range&&d<bd){bd=d;tg=v}}
    if(tg){t.ang=Math.atan2(-20-(-turretY(S,t.slot)),(tg.x-bx)*dir);if(t.cd<=0){t.cd=T.rate;t.fire=.15;shoot(G,S.i,bx+dir*16,-turretY(S,t.slot),tg.x,-18,T.dmg,T.proj,S.i,tg.id,T.splash,false)}}
    if(t.fire>0)t.fire-=dt}
  // projectiles
  for(const p of G.proj){p.t+=dt;if(p.t>=p.T&&!p.done){p.done=1;const foes=G.units.filter(v=>v.side!==p.side&&v.hp>0);
      if(p.base){damageBase(G,1-p.side,p.dmg,p.side);if(p.splash)G.fx.push({k:'boom',x:p.tx,y:p.ty,r:p.splash,kind:p.kind})}
      else if(p.splash){for(const v of foes)if(Math.abs(v.x-p.tx)<=p.splash)damageUnit(G,v,p.dmg*(Math.abs(v.x-p.tx)<p.splash*.4?1:.6),p.side);G.fx.push({k:'boom',x:p.tx,y:p.ty,r:p.splash,kind:p.kind})}
      else{const v=foes.find(v=>v.id===p.target);if(v)damageUnit(G,v,p.dmg,p.side);G.fx.push({k:'hit',x:p.tx,y:p.ty,kind:p.kind})}}}
  G.proj=G.proj.filter(p=>!p.done||p.t<p.T+.05);
  // specials falling
  for(const f of G.falls){f.t+=dt;if(f.t>=.7&&!f.done){f.done=1;for(const v of G.units)if(v.side!==f.side&&v.hp>0&&Math.abs(v.x-f.x)<=f.r)damageUnit(G,v,f.dmg,f.side);G.fx.push({k:'boom',x:f.x,y:0,r:f.r,kind:f.kind})}}
  G.falls=G.falls.filter(f=>!f.done||f.t<1.1);
  // remove the dead after their fall
  for(const u of G.units)if(u.hp<=0){u.dead+=dt}G.units=G.units.filter(u=>u.hp>0||u.dead<1.4);
  G.peakArmy=Math.max(G.peakArmy,G.units.filter(u=>u.side===0&&u.hp>0).length);G.low=Math.min(G.low,G.sides[0].base.hp/G.sides[0].base.max);
  G.aiT-=dt;if(G.aiT<=0){G.aiT=.5;think(G,1)}}
function turretY(S,slot){return 30+SLOTS_Y[slot]*60}
/* ---------- the computer general ---------- */
function think(G,s){const S=G.sides[s],D=DIFF[G.diff],E=ERAS[S.era],foe=G.sides[1-s],mine=G.units.filter(u=>u.side===s&&u.hp>0),theirs=G.units.filter(u=>u.side!==s&&u.hp>0);
  const smart=s?D.smart:1;
  if(canEvolve(G,s)&&RNG()<.35*smart+.1){evolve(G,s);return}
  // threat near home
  const home=BASE_X[s],near=theirs.filter(u=>Math.abs(u.x-home)<420);
  if(S.spec<=0&&(near.length>=3+Math.round((1-smart)*3)||theirs.length>=7)){special(G,s);return}
  // turrets: fill slots with the best this era allows, replace old ones when rich
  const reserve=E.units[0].cost*2;
  if(G.t>40){const want=near.length>2?1:2,slot=freeSlot(S);if(slot>=0){const idx=S.gold>E.turrets[2].cost*1.3+reserve?2:S.gold>E.turrets[1].cost*1.2+reserve?1:S.gold>E.turrets[0].cost*1.4+reserve&&want?0:-1;if(idx>=0&&RNG()<.5*smart+.2){buildTurret(G,s,idx,slot);return}}
    else{const old=S.turrets.find(t=>t.era<S.era-0||t.idx<1&&S.gold>E.turrets[2].cost*2);if(old&&S.gold>E.turrets[1].cost*2+reserve&&RNG()<.3*smart){sellTurret(G,s,old.slot);buildTurret(G,s,1,old.slot);return}
      if(S.slots<3&&S.gold>SLOT_COST[S.slots]*1.8+reserve&&RNG()<.3*smart){buySlot(G,s);return}}}
  // army
  if(S.queue.length<3){const heavyFoes=theirs.filter(u=>unitDef(u.era,u.idx).kind==='heavy').length,ranged=mine.filter(u=>unitDef(u.era,u.idx).kind==='ranged').length,melee=mine.length-ranged;
    let idx=RNG()<.55?0:1;if(ranged>melee+1)idx=0;if((heavyFoes||RNG()<.18)&&S.gold>=E.units[2].cost*(1.1+RNG()*.6))idx=2;
    if(S.gold>=E.units[idx].cost&&(near.length||theirs.length>=mine.length-1||S.gold>E.units[idx].cost*2.5||RNG()<.45))train(G,s,idx)}}
