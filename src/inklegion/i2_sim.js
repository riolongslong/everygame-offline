/* ===================== INK LEGION: the battle ===================== */
const RNG=Math.random,RI=(a,b)=>a+Math.floor(RNG()*(b-a+1)),PICK=a=>a[Math.floor(RNG()*a.length)],CL=(v,a,b)=>Math.max(a,Math.min(b,v));
let UID=1;const dirOf=s=>s?-1:1;
function upOf(B,s,id){return(B.sides[s].up||{})[id]||0}
function stat(B,s,type){const T=TYPES[type],u=k=>upOf(B,s,k);let hp=T.hp,dmg=T.dmg,range=T.range,block=T.block||0,splash=T.splash||0;
  if(type==='sword'){hp*=1+.15*u('sword');dmg*=1+.15*u('sword')}if(type==='archer'){range+=25*u('archer');dmg*=1+.12*u('archer')}if(type==='spear')block+=.1*u('spear');if(type==='mage'){splash+=12*u('mage');dmg*=1+.15*u('mage')}if(type==='giant')hp*=1+.2*u('giant');
  return{hp:Math.round(hp),dmg,range,block,splash,rate:T.rate,spd:T.spd}}
function newSideL(B,i,o){const up=o.up||{};const s={i,gold:o.gold,cmd:'defend',flag:i?1150:450,queues:{},up,statue:{hp:Math.round(STATUE_HP*(1+.25*(up.statue||0))*(o.statueMult||1)),max:0},cap:POP_CAP+5*(up.pop||0),units:o.units||ORDER.slice(),mult:o.mult||1,towerT:0,
  stats:{trained:0,kills:0,lost:0,gold:0,leadKills:0}};s.statue.max=s.statue.hp;for(const t of ORDER)s.queues[t]=[];return s}
function newBattle(cfg){UID=1;const B={t:0,cfg,units:[],proj:[],fx:[],over:null,aiT:0,lead:null,leadMove:0,leadAtk:false,deps:DEPOSITS.map((d,i)=>({id:i,x:d.x,g:d.g,max:d.g})),waveI:0,peakMiners:0};
  const M=cfg.mission!=null?MISSIONS[cfg.mission]:null,A=M?M.ai:SKIRMISH[cfg.diff];B.M=M;B.A=A;
  B.sides=[newSideL(B,0,{gold:(M&&M.start&&M.start.gold!=null?M.start.gold:START_GOLD)+150*((cfg.up||{}).gold||0),up:cfg.up||{},units:M?M.unlock:ORDER.slice()}),
   newSideL(B,1,{gold:(A.gold!=null?A.gold:START_GOLD),up:{tower:A.tower||0,statue:0},units:A.units||ORDER.slice(),mult:A.mult||1,statueMult:A.statue||1})];
  // starting units
  for(let i=0;i<3;i++)spawn(B,0,'miner');if(!M||!M.waves)for(let i=0;i<Math.min(3,A.miners||3);i++)spawn(B,1,'miner');
  if(A.start)for(const[k,n]of Object.entries(A.start))for(let i=0;i<n;i++){const u=spawn(B,1,k);u.x-=i*10}
  if(M&&M.waves)B.sides[1].cmd='attack';return B}
function popOf(B,s){let p=0;for(const u of B.units)if(u.side===s&&u.hp>0)p+=TYPES[u.type].pop;for(const t of ORDER)p+=B.sides[s].queues[t].length*TYPES[t].pop;return p}
function spawn(B,s,type){const S=stat(B,s,type),u={id:UID++,side:s,type,x:STATUE_X[s]+dirOf(s)*(30+RNG()*14),y:RI(-4,4),hp:S.hp,max:S.hp,cd:.3,mode:'walk',t:0,p:RNG(),face:dirOf(s),carry:0,dep:null,hide:0,hit:0,slot:B.units.filter(v=>v.side===s&&v.type===type).length};B.units.push(u);B.sides[s].stats.trained++;return u}
function canTrain(B,s,type){const S=B.sides[s],T=TYPES[type];return S.units.includes(type)&&S.gold>=T.cost&&popOf(B,s)+T.pop<=S.cap&&S.queues[type].length<5}
function train(B,s,type){if(!canTrain(B,s,type))return false;const S=B.sides[s],T=TYPES[type];S.gold-=T.cost;S.queues[type].push({left:T.build,total:T.build});return true}
function command(B,s,c,flag){const S=B.sides[s];S.cmd=c;if(flag!=null)S.flag=CL(flag,STATUE_X[0]+120,STATUE_X[1]-120);for(const u of B.units)if(u.side===s&&c!=='garrison')u.hide=0}
/* ---------- damage ---------- */
function hurt(B,u,d,from,lead){if(u.hp<=0||u.hide)return;const S=stat(B,u.side,u.type);if(S.block)d*=1-S.block;u.hp-=d;u.hit=.16;B.fx.push({k:'hit',x:u.x,y:-TYPES[u.type].h*.6,d:Math.round(d),side:u.side});
  if(u.hp<=0){u.dead=0;B.sides[from].stats.kills++;B.sides[u.side].stats.lost++;if(lead)B.sides[from].stats.leadKills++;if(B.lead===u.id)B.lead=null;B.fx.push({k:'die',x:u.x,side:u.side,type:u.type})}}
function hurtStatue(B,s,d,from){if(B.over)return;const S=B.sides[s];S.statue.hp-=d;B.fx.push({k:'statue',s,d});if(S.statue.hp<=0){S.statue.hp=0;B.over={winner:from}}}
function blast(B,x,r,d,from,lead){for(const v of B.units)if(v.side!==from&&v.hp>0&&!v.hide&&Math.abs(v.x-x)<=r)hurt(B,v,d*(Math.abs(v.x-x)<r*.4?1:.6),from,lead);const es=1-from;if(Math.abs(STATUE_X[es]-x)<r+20)hurtStatue(B,es,d*.5,from);B.fx.push({k:'boom',x,r})}
function shoot(B,u,tx,dmg,kind,splash,tid,statue,lead){const dist=Math.abs(tx-u.x),T=kind==='orb'?.3+dist/420:.2+dist/600;B.proj.push({x:u.x,y:-TYPES[u.type].h*.75,tx,ty:-14,t:0,T,dmg,kind,side:u.side,splash,tid,statue,lead,arc:kind==='arrow'?.18:.06})}
function strike(B,u,tg,statue,lead){const S=stat(B,u.side,u.type),T=TYPES[u.type],dmg=S.dmg*(lead?1.5:1);u.mode='atk';u.t=0;u.cd=S.rate;
  if(T.proj){shoot(B,u,statue?STATUE_X[1-u.side]:tg.x,dmg,T.proj,S.splash,tg?tg.id:null,statue,lead)}
  else if(S.splash){const x=statue?STATUE_X[1-u.side]:tg.x;B.fx.push({k:'quake',x});blast(B,x,S.splash,dmg,u.side,lead)}
  else if(statue)hurtStatue(B,1-u.side,dmg,u.side);else hurt(B,tg,dmg,u.side,lead)}
/* ---------- the step ---------- */
function nearestFoe(B,u,maxD){let best=null,bd=maxD;for(const v of B.units){if(v.side===u.side||v.hp<=0||v.hide)continue;const d=Math.abs(v.x-u.x);if(d<bd){bd=d;best=v}}return best}
function moveTo(u,x,spd,dt){const d=x-u.x;if(Math.abs(d)<2){u.mode=u.mode==='walk'?'idle':u.mode;return true}u.face=Math.sign(d);u.x+=Math.sign(d)*Math.min(Math.abs(d),spd*dt);u.mode='walk';u.p+=dt*spd/34;return false}
const RANK={giant:0,spear:0,sword:1,mage:3,archer:2.6};
function step(B,dt){if(B.over)return;B.t+=dt;
  for(const S of B.sides){S.gold+=1.6*dt*(S.i?S.mult:1);for(const t of ORDER){const q=S.queues[t];if(q.length){q[0].left-=dt;if(q[0].left<=0){q.shift();spawn(B,S.i,t);if(S.i===0&&t==='giant')B.fx.push({k:'ach',id:'giant'})}}}
    // statue archers
    const L=upOf(B,S.i,'tower');if(L){S.towerT-=dt;if(S.towerT<=0){const fake={side:S.i,x:STATUE_X[S.i],type:'archer'};const tg=nearestFoe(B,fake,280);if(tg){S.towerT=1.5-L*.15;B.proj.push({x:STATUE_X[S.i]+dirOf(S.i)*8,y:-70,tx:tg.x,ty:-14,t:0,T:.2+Math.abs(tg.x-fake.x)/600,dmg:7+6*L,kind:'arrow',side:S.i,tid:tg.id,arc:.2})}}}}
  const miners=[0,0];
  for(const u of B.units){if(u.hp<=0)continue;u.t+=dt;u.cd-=dt;if(u.hit>0)u.hit-=dt;const S=B.sides[u.side],dir=dirOf(u.side),st=stat(B,u.side,u.type),home=STATUE_X[u.side];
    if(u.mode==='atk'&&u.t<.45)continue;
    if(u.hide){if(S.cmd!=='garrison')u.hide=0;else{u.hp=Math.min(u.max,u.hp+u.max*.05*dt);continue}}
    // the unit you lead
    const LD=B.lead===u.id?B:B.lead2&&B.lead2.lead===u.id?B.lead2:null;/* lead2: a party friend leading one of theirs */
    if(LD){const m=LD.leadMove;if(m){u.face=m;u.x=CL(u.x+m*st.spd*1.1*dt,STATUE_X[0]+10,STATUE_X[1]-10);u.mode='walk';u.p+=dt*st.spd/34}else if(u.mode==='walk')u.mode='idle';
      if(LD.leadAtk&&u.cd<=0){const r=st.range+8;let tg=null,bd=1e9;for(const v of B.units){if(v.side===u.side||v.hp<=0||v.hide)continue;const d=(v.x-u.x)*u.face;if(d>-6&&d<=r&&d<bd){bd=d;tg=v}}
        const es=STATUE_X[1-u.side],sd=(es-u.x)*u.face;if(tg)strike(B,u,tg,false,true);else if(sd>-10&&sd<=r+24)strike(B,u,null,true,true);else if(TYPES[u.type].proj){u.mode='atk';u.t=0;u.cd=st.rate;shoot(B,u,u.x+u.face*st.range,st.dmg*1.5,TYPES[u.type].proj,st.splash,null,false,true)}}continue}
    if(u.type==='miner'){miners[u.side]++;const threat=nearestFoe(B,u,80),guard=B.units.some(v=>v.side===u.side&&v.type!=='miner'&&v.hp>0&&!v.hide&&Math.abs(v.x-u.x)<140);
      if(S.cmd==='garrison'||(threat&&threat.type!=='miner'&&!guard)){u.flee=S.cmd==='garrison'?0:3;if(moveTo(u,home,st.spd*1.15,dt)&&S.cmd==='garrison')u.hide=1;continue}
      if(u.flee>0){u.flee-=dt;moveTo(u,home,st.spd*1.15,dt);continue}
      if(u.carry>0){if(moveTo(u,home+dir*14,st.spd*.85,dt)){S.gold+=u.carry*(u.side?S.mult:1);S.stats.gold+=u.carry;B.fx.push({k:'gold',x:home,n:Math.round(u.carry),side:u.side});u.carry=0}continue}
      let D=u.dep!=null?B.deps[u.dep]:null;if(!D||D.g<=0){D=null;let bs=1e9;for(const d of B.deps){if(d.g<=0)continue;const n=B.units.filter(v=>v!==u&&v.dep===d.id&&v.hp>0&&v.type==='miner').length;const far=Math.abs(d.x-home);if(far>900)continue;const sc=far+n*160;if(n<3&&sc<bs){bs=sc;D=d}}u.dep=D?D.id:null}
      if(!D){moveTo(u,home+dir*40,st.spd,dt);continue}
      if(moveTo(u,D.x-dir*(8+(u.id%3)*6),st.spd,dt)){u.mode='mine';u.mt=(u.mt||0)+dt;if(u.mt>=MINE_T){u.mt=0;const g=Math.min(D.g,CARRY*(1+.25*upOf(B,u.side,'mine')));D.g-=g;u.carry=g;B.fx.push({k:'chip',x:D.x})}}continue}
    // soldiers
    const post=S.cmd==='attack'?STATUE_X[1-u.side]:S.cmd==='hold'?S.flag:S.cmd==='garrison'?home:home+dir*170,off=S.cmd==='attack'?0:-dir*((RANK[u.type]||1)*16+(u.slot%5)*7);
    const leash=S.cmd==='attack'?Math.max(300,st.range+170):S.cmd==='garrison'?0:260;
    let tg=null;if(leash){const c=nearestFoe(B,u,Math.max(300,st.range+170));if(c&&(S.cmd==='attack'||Math.abs(c.x-(post+off))<leash||Math.abs(c.x-u.x)<=st.range+4))tg=c}
    if(tg){const d=Math.abs(tg.x-u.x);u.face=Math.sign(tg.x-u.x)||u.face;if(d>st.range){moveTo(u,tg.x-u.face*(st.range*.8),st.spd,dt)}else{if(u.mode==='walk')u.mode='idle';if(u.cd<=0)strike(B,u,tg,false,false)}continue}
    if(S.cmd==='attack'){const es=STATUE_X[1-u.side],d=Math.abs(es-u.x)-22;if(d<=st.range){u.face=Math.sign(es-u.x);if(u.mode==='walk')u.mode='idle';if(u.cd<=0)strike(B,u,null,true,false)}else moveTo(u,es-dir*(st.range*.7+18+(u.slot%4)*6),st.spd,dt);continue}
    if(moveTo(u,post+off,st.spd,dt)){u.face=dir;if(S.cmd==='garrison')u.hide=1}}
  B.peakMiners=Math.max(B.peakMiners,miners[0]);
  // projectiles
  for(const p of B.proj){p.t+=dt;if(p.t>=p.T&&!p.done){p.done=1;if(p.splash)blast(B,p.tx,p.splash,p.dmg,p.side,p.lead);else if(p.statue)hurtStatue(B,1-p.side,p.dmg,p.side);else{const v=B.units.find(v=>v.id===p.tid&&v.hp>0);if(v&&Math.abs(v.x-p.tx)<40)hurt(B,v,p.dmg,p.side,p.lead);else if(!p.tid){const w=B.units.find(w=>w.side!==p.side&&w.hp>0&&!w.hide&&Math.abs(w.x-p.tx)<14);if(w)hurt(B,w,p.dmg,p.side,p.lead)}}}}
  B.proj=B.proj.filter(p=>!p.done);
  for(const u of B.units)if(u.hp<=0)u.dead=(u.dead||0)+dt;B.units=B.units.filter(u=>u.hp>0||u.dead<1.6);
  // waves and survival
  if(B.M&&B.M.waves){const W=B.M.waves;while(B.waveI<W.length&&B.t>=W[B.waveI][0]){for(const[k,n]of Object.entries(W[B.waveI][1]))for(let i=0;i<n;i++){const u=spawn(B,1,k);u.x+=i*9}B.fx.push({k:'wave',n:B.waveI+1,of:W.length});B.waveI++}
    if(B.t>=B.M.survive&&!B.over)B.over={winner:0,survived:1}}
  B.aiT-=dt;if(B.aiT<=0){B.aiT=.7;think(B,1)}}
/* ---------- the enemy general (also used to test the balance) ---------- */
const armyPower=(B,s,near)=>B.units.reduce((a,u)=>a+(u.side===s&&u.hp>0&&(!near||near(u))?POWER[u.type]:0),0);
function think(B,s,A){A=A||B.A;const S=B.sides[s],me=armyPower(B,s),them=armyPower(B,1-s),home=STATUE_X[s];
  if(B.M&&B.M.waves&&s===1)return;
  const myMiners=B.units.filter(u=>u.side===s&&u.type==='miner'&&u.hp>0).length+S.queues.miner.length;
  if(myMiners<(A.miners||6)&&canTrain(B,s,'miner'))train(B,s,'miner');
  else{const mix=A.mix||{sword:1},opts=Object.keys(mix).filter(k=>S.units.includes(k));let tot=0;for(const k of opts)tot+=mix[k];let r=RNG()*tot,pick=opts[0];for(const k of opts){r-=mix[k];if(r<=0){pick=k;break}}
    if(canTrain(B,s,pick))train(B,s,pick);else if(S.gold>TYPES[pick].cost*.6&&canTrain(B,s,'sword')&&RNG()<.3)train(B,s,'sword')}
  const danger=armyPower(B,1-s,u=>Math.abs(u.x-home)<520);
  if(S.cmd==='attack'){if(me<them*.55&&danger<me)command(B,s,'defend')}
  else{const late=B.t>(A.attackAt||160)+150;if(B.t>(A.attackAt||160)&&me>=Math.max(6,them*(late?.95:1.25)))command(B,s,'attack');else if(danger>0)command(B,s,'defend');else if(me>them*1.4&&me>4&&RNG()<.15)command(B,s,'hold',s?1000:600)}}
function stars(B){if(!B.over||B.over.winner!==0)return 0;let n=1;const f=B.sides[0].statue.hp/B.sides[0].statue.max;if(f>=.5)n++;if(B.M&&B.M.waves?f>=.85:B.t<=480)n++;return n}
