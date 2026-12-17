/* ===================== BANNER WAR: battle engine ===================== */
const R_=()=>Math.random();
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const MAXU=80;
/* tech helpers: numbers for levels, picks stored as the chosen id */
function tlv(tech,id){return(tech&&tech[id])||0}
function tpick(tech,id){return!!(tech&&tech.picks&&tech.picks.includes(id))}
/* unit stats for one side: base type, faction traits, tech, difficulty */
const CTR=+(globalThis.CTR_K||1.6);/* counters bite: every 'strong against' bonus is stretched by this much */
function unitStats(side,type){const b=UT[type],F=FAC[side.fac],tr=F.trait||{},tech=side.tech||{},s={...b,vs:{...(b.vs||{})}};for(const k in s.vs)s.vs[k]=1+(s.vs[k]-1)*CTR;
  s.name=(F.roster.find(r=>r[0]===type)||[type,b.n])[1];
  let hp=b.hp*1.5,dmg=b.dmg,spd=b.spd,range=b.range||0,arm=b.arm||0,cost=b.cost,train=b.train,rate=b.rate;
  hp*=1+(tr.hp||0);dmg*=1+(tr.dmg||0);spd*=1+(tr.spd||0);cost*=1+(tr.cost||0);arm+=tr.arm||0;
  if(b.cls==='rng'){dmg*=1+(tr.rng||0);range*=1+(tr.range||0)}
  if(b.cls==='sie')dmg*=1+(tr.siege||0);
  s.dodge=(b.dodge||0)+(tr.dodge&&b.cls!=='sie'?tr.dodge:0);
  // tech
  if(b.cls==='inf'){dmg*=1+.1*tlv(tech,'blades');hp*=1+.1*tlv(tech,'mail');if(tpick(tech,'march'))spd*=1.15}
  if(b.cls==='rng'){dmg*=1+.12*tlv(tech,'bodkin');range*=1+.08*tlv(tech,'fletch');if(type==='archer'&&tpick(tech,'twin'))s.shots=2;if(type==='xbow'&&tpick(tech,'marks'))s.ap=1;if(type==='longbow'&&tpick(tech,'marks'))s.vs.sie=1.5}
  if(b.cls==='cav'){hp*=1+.12*tlv(tech,'horses');spd*=1+.06*tlv(tech,'horses');s.charge=(b.charge||1)*(1+.25*tlv(tech,'lances'));if(tpick(tech,'barding'))s.barding=1;if(tpick(tech,'outriders')){train*=.5;cost*=.85}}
  if(b.cls==='sie'){dmg*=1+.15*tlv(tech,'engineers');train*=1-.2*tlv(tech,'workshop');if(type==='catapult'&&tpick(tech,'greek'))s.burn=1;if((type==='ram'||type==='tower')&&tpick(tech,'ironram')){hp*=1.4;if(type==='ram')dmg*=1.3}}
  if(tpick(tech,'drillmasters'))train*=.75;
  if(side.i===1){const D=DIFFS[side.diff||'normal'];hp*=D.hp*(1+.015*(side.tier||0))}
  Object.assign(s,{hp:Math.round(hp),dmg,spd,range,arm:cl(arm,0,.7),cost:Math.round(cost),train,rate});return s}

/* ---------- a new battle ---------- */
function newBattle(cfg){// cfg:{me:{fac,tech,abil,roster}, foe:{fac,tech,roster,tier,diff}, layout, obj:{k,t,boss}, diff}
  const L=LAYOUTS[cfg.layout||'open'];
  const mk=(c,i)=>{const F=FAC[c.fac],tech=c.tech||{},tr=F.trait||{};
    const wallHP=900*(1+(c.wallB||0))*(tr.wall||1)*(1+.15*tlv(tech,'stone'))*(i&&cfg.obj&&cfg.obj.k==='siege'?1.8:1)*(i?DIFFS[cfg.diff||'normal'].hp*(1+.015*(c.tier||0)):1),keepHP=1800*(tr.wall||1)*(1+.15*tlv(tech,'stone'))*(i&&cfg.obj&&cfg.obj.k==='siege'?1.4:1)*(i?DIFFS[cfg.diff||'normal'].hp:1);
    const S={i,fac:c.fac,F,ban:c.ban,tech,tier:c.tier||0,diff:cfg.diff,roster:(c.roster||F.roster.map(r=>r[0])).filter(t=>F.roster.some(r=>r[0]===t)),
      gold:120+40*tlv(tech,'quarter')+(i&&cfg.obj&&cfg.obj.k==='defend'?60:0),cap:450,inc:7*(1+.1*tlv(tech,'treasury'))*(i?DIFFS[cfg.diff||'normal'].inc*(1+.01*(c.tier||0)):1)*(i&&cfg.obj&&cfg.obj.k==='defend'?1.25:1)*(cfg.obj&&cfg.obj.k==='survival'?(i?.25:1.5):1)*(i&&c.early?[1,.7,.85][c.early]:1),
      cool:{},abil:(c.abil||[]).slice(0,tpick(tech,'council')?3:2),acd:{},pcd:15,stance:Array(NL).fill('adv'),
      segs:[0,1,2].map(()=>({hp:wallHP,max:wallHP,tcd:Math.random(),ocd:2,sil:0,dead:0})),keep:{hp:keepHP,max:keepHP,tcd:1},
      tw:(tr.tower||1)*(1+.15*tlv(tech,'towers'))*(i&&cfg.obj&&cfg.obj.k==='siege'?1.4:1),dep:0,kills:0,lost:0,spent:0,hist:{},stats:{}};
    S.ust={};for(const t of S.roster)S.ust[t]=unitStats(S,t);return S};
  const B={t:0,cfg,obj:cfg.obj||{k:'conquest'},lanes:L.map(terr=>({terr,ctl:-1,hold:[0,0]})),s:[mk(cfg.me,0),mk(cfg.foe,1)],u:[],shots:[],fx:[],over:false,res:null,uid:0,
    ai:[{t:1.5+Math.random(),plan:null},{t:1.5+Math.random(),plan:null}],shake:0,score:[0,0],ev:[],kills:0,peak:0,minHP:1,breaches:new Set(),bossOut:false};
  if(B.obj.k==='survival'){B.wave=0;B.waveT=8;B.s[1].gold=0}
  return B}
const passable=(B,l)=>B.lanes[l].terr!=='river';
const LANEG=.8;// gold per second for each lane you hold
const wallX=si=>XW[si];
const holdX=si=>si?XW[1]-200:XW[0]+200;

/* ---------- spawning and deploying ---------- */
function spawn(B,si,type,lane,x,o={}){const S=B.s[si],st=o.st||S.ust[type]||unitStats(S,type);
  const u={id:++B.uid,si,type,st,lane,x:x??(si?XW[1]-6:XW[0]+6),y:(Math.random()*2-1)*.8,hp:st.hp,max:st.hp,cd:.2+Math.random()*.5,atkT:0,hitT:0,dead:0,run:0,walk:Math.random()*5,b:{},rise:0,
    stealth:!!st.stealth,face:si?-1:1,...o.extra};
  if(o.hpf)u.hp=u.max*o.hpf;B.u.push(u);return u}
function canDeploy(B,si,type,lane){const S=B.s[si];if(B.over)return'over';if(!S.roster.includes(type))return'locked';if(!passable(B,lane))return'river';
  const st=S.ust[type];if(S.gold<st.cost)return'gold';if((S.cool[type]||0)>0)return'cool';if(B.u.filter(u=>!u.dead&&u.si===si).length>=MAXU)return'full';return''}
function deploy(B,si,type,lane){const why=canDeploy(B,si,type,lane);if(why)return why;const S=B.s[si],st=S.ust[type];
  S.gold-=st.cost;S.spent+=st.cost;S.cool[type]=st.train;S.dep++;spawn(B,si,type,lane);
  const h=B.s[1-si].seen=(B.s[1-si].seen||{});h[type]=(h[type]||0)+1;// the other general notices what you send
  B.ev.push({k:'dep',si,type,lane});return''}

/* ---------- damage ---------- */
function deal(B,a,t,amt,kind){if(!t||t.dead||t.rise>0)return 0;const s=t.st,S=B.s[t.si],terr=B.lanes[t.lane].terr;
  if((kind==='melee'||kind==='arrow')&&s.dodge&&Math.random()<s.dodge){B.fx.push({k:'txt',x:t.x,lane:t.lane,y:t.y,s:'dodge',t:0});return 0}
  let arm=s.arm;if(kind==='arrow')arm*=1.4;else if(kind==='bolt')arm*=1-(a&&a.st.ap||0);else if(kind==='stone'||kind==='spear')arm*=.5;else if(kind==='fire'||kind==='magic')arm=0;
  amt*=1-cl(arm,0,.8);
  const missile=kind==='arrow'||kind==='bolt'||kind==='spear';
  if(missile){if(s.block){amt*=1-s.block;if(Math.random()<.5)B.fx.push({k:'block',x:t.x,lane:t.lane,y:t.y,t:0})}
    if(s.roof)amt*=s.roof;if(s.barding)amt*=.67;if(terr==='forest')amt*=.7;
    // shields in front shelter the men behind
    if(!s.block){const dir=t.si?-1:1;for(const o of B.u){if(o.dead||o.si!==t.si||o.lane!==t.lane||!o.st.cover)continue;const ahead=(o.x-t.x)*dir;if(ahead>0&&ahead<70){amt*=1-o.st.cover;break}}}}
  if(kind==='melee'){if(s.cls==='rng')amt*=1.5;else if(s.cls==='sie')amt*=1.3;if(a&&a.st.cls==='cav'&&s.brace&&s.cls==='inf'){}}
  if(t.b.wall)amt*=.5;
  const st=S.stance[t.lane];if(st==='hold'&&Math.abs(t.x-holdX(t.si))<60)amt*=tpick(S.tech,'drill')?.65:.8;else if(st==='charge')amt*=1.1;
  t.hp-=amt;t.hitT=.14;if(a&&a.st.lifesteal)a.hp=Math.min(a.max,a.hp+amt*a.st.lifesteal);
  if(t.hp<=0)kill(B,t,a);return amt}
function kill(B,u,by){if(u.dead)return;u.dead=.001;u.hp=0;const S=B.s[u.si],K=B.s[1-u.si];S.lost++;K.kills++;K.gold=Math.min(K.cap,K.gold+u.st.cost*.22);B.kills++;
  if(u.boss&&B.obj.k==='boss'&&u.si===1){end(B,'win','boss')}
  const rv=FAC[S.fac].trait.revive;if(rv&&!u.revived&&!u.st.cls.includes('sie')&&Math.random()<rv){u.reviveAt=1.6}
  B.ev.push({k:'kill',si:u.si,type:u.type,lane:u.lane,x:u.x,by:by&&by.type,boss:!!u.boss})}
function wallHit(B,si,lane,amt,kind){// si = the side whose wall is hit
  const S=B.s[si],sg=S.segs[SEGOF(lane)];if(B.over)return;
  if(!sg.dead){sg.hp-=amt;B.fx.push({k:'chip',si,lane,t:0,big:kind==='stone'||amt>40});if(sg.hp<=0){sg.hp=0;sg.dead=1;B.breaches.add(si+':'+SEGOF(lane));B.fx.push({k:'collapse',si,seg:SEGOF(lane),t:0});B.shake=.6;B.ev.push({k:'breach',si,seg:SEGOF(lane)})}}
  else{S.keep.hp-=amt;B.fx.push({k:'chip',si,lane,t:0,keep:1,big:amt>40});if(S.keep.hp<=0){S.keep.hp=0;end(B,si?'win':'lose','keep')}}}
function end(B,res,why){if(B.over)return;B.over=true;B.res=res;B.why=why;B.endT=0;B.ev.push({k:'end',res,why})}

/* ---------- one unit attacks ---------- */
function mult(B,u,t){const s=u.st,S=B.s[u.si];let m=1;
  if(u.b.rally)m*=1.3;if(u.b.horn)m*=1.15;if(u.b.lust)m*=1.2;if(s.rage&&u.hp<u.max*.5)m*=s.rage;
  if(S.stance[u.lane]==='charge')m*=tpick(S.tech,'march')?1.2:1.1;
  for(const a of B.u)if(!a.dead&&a.si===u.si&&a.boss&&a.lane===u.lane&&a!==u&&Math.abs(a.x-u.x)<140){m*=1.2;break}
  if(t){const vs=s.vs||{};m*=vs[t.st.cls]||1;if(vs.big&&(t.st.heavy||t.st.cls==='sie'||t.st.cls==='cav'))m*=vs.big}
  return m}
function pref(s,ts){const vs=s.vs||{};let p=vs[ts.cls]||1;if(vs.big&&(ts.heavy||ts.cls==='sie'||ts.cls==='cav'))p*=vs.big;if(s.ap&&ts.heavy)p*=1.6;if(ts.cls==='rng'&&!s.shot)p*=1.2;return p}
function strike(B,u,t){const s=u.st;let dmg=s.dmg*mult(B,u,t);const cv=pref(s,t.st);if(cv>=1.6&&!(u._ct>B.t-5)){u._ct=B.t;B.fx.push({k:'txt',x:t.x,lane:t.lane,y:t.y-.3,s:'counter!',t:0,ctr:u.si===0?1:-1});if(u.si===0)B.s[0].ctrs=(B.s[0].ctrs||0)+1}
  if(s.charge&&u.run>=60){if(t.st.brace){dmg*=.6;deal(B,t,u,t.st.dmg*2.5,'melee');B.fx.push({k:'txt',x:t.x,lane:t.lane,y:t.y,s:'braced!',t:0});B.ev.push({k:'brace',si:t.si})}else{dmg*=s.charge;B.fx.push({k:'txt',x:t.x,lane:t.lane,y:t.y,s:'charge!',t:0});B.shake=Math.max(B.shake,.08)}}
  u.run=0;if(u.stealth){u.stealth=false;B.fx.push({k:'txt',x:u.x,lane:u.lane,y:u.y,s:'ambush!',t:0});dmg*=1.6}
  if(s.shot){shoot(B,u,t,dmg);return}
  deal(B,u,t,dmg,'melee');B.fx.push({k:'spark',x:(u.x+t.x)/2,lane:u.lane,y:(u.y+t.y)/2,t:0,si:u.si,heavy:s.heavy||dmg>30});
  if(s.cleave>1){let n=s.cleave-1;for(const o of B.u){if(n<=0)break;if(o===t||o.dead||o.si===u.si||o.lane!==u.lane||o.stealth||Math.abs(o.x-t.x)>30)continue;deal(B,u,o,dmg*.8,'melee');n--}}}
function shoot(B,u,t,dmg){const s=u.st,n=s.shots||1;for(let i=0;i<n;i++){const dx=Math.abs(t.x-u.x);
  B.shots.push({k:s.shot,si:u.si,lane:u.lane,x:u.x,y:u.y,tx:t.x,ty:t.y,tgt:t,t:-i*.12,dur:s.shot==='stone'?1.2:s.shot==='spear'?cl(dx/700,.2,.5):cl(dx/430,.22,.75),dmg,from:u,splash:s.splash,pierce:s.pierce,burn:s.burn})}}
function shootWall(B,u){const s=u.st,dir=u.si?-1:1,tx=wallX(1-u.si)-dir*10;
  B.shots.push({k:s.shot,si:u.si,lane:u.lane,x:u.x,y:u.y,tx,ty:u.y,t:0,dur:s.shot==='stone'?1.2:.5,dmg:s.dmg*mult(B,u,null),from:u,wall:1,splash:s.splash})}
function land(B,p){const enemy=1-p.si;
  if(p.wall){const k=p.k==='stone'?'stone':'arrow';const m=p.k==='stone'?(p.from&&p.from.st.wall||3):p.k==='spear'?1.4:.3;wallHit(B,enemy,p.lane,p.dmg*m,k);if(p.k==='stone'){B.fx.push({k:'boom',x:p.tx,lane:p.lane,y:p.ty,t:0,r:p.splash||40,wall:1});B.shake=Math.max(B.shake,.25)}return}
  if(p.k==='stone'){B.fx.push({k:'boom',x:p.tx,lane:p.lane,y:p.ty,t:0,r:p.splash});B.shake=Math.max(B.shake,.22);
    for(const o of B.u)if(!o.dead&&o.si===enemy&&o.lane===p.lane&&Math.abs(o.x-p.tx)<p.splash){deal(B,p.from,o,p.dmg*(Math.abs(o.x-p.tx)<p.splash*.4?1:.55),'stone');if(p.burn&&!o.dead){o.b.burn=4;o.b.bd=6}}return}
  let t=p.tgt;if(!t||t.dead){t=null;for(const o of B.u)if(!o.dead&&o.si===enemy&&o.lane===p.lane&&!o.stealth&&Math.abs(o.x-p.tx)<16){t=o;break}}
  if(p.tower){if(t)deal(B,null,t,p.dmg,'arrow');return}
  if(!t)return;
  if(p.k==='spear'&&p.pierce>1){// the bolt goes on through the line
    const dir=p.si?-1:1;const hit=B.u.filter(o=>!o.dead&&o.si===enemy&&o.lane===p.lane&&!o.stealth&&(o.x-t.x)*dir>=-4&&(o.x-t.x)*dir<120).sort((a,b)=>(a.x-b.x)*dir).slice(0,p.pierce);
    hit.forEach((o,i)=>deal(B,p.from,o,p.dmg*mult(B,p.from,o)/mult(B,p.from,null)*(i?.75:1),'spear'));return}
  deal(B,p.from,t,p.dmg,p.k==='bolt'?'bolt':'arrow')}

/* ---------- abilities and powers ---------- */
function frontX(B,si,lane){let f=si?XW[1]-40:XW[0]+40;for(const u of B.u)if(!u.dead&&u.si===si&&u.lane===lane)f=si?Math.min(f,u.x):Math.max(f,u.x);return f}
function enemyFront(B,si,lane){let f=null;for(const u of B.u)if(!u.dead&&u.si!==si&&u.lane===lane&&!u.stealth)f=f==null?u.x:si?Math.max(f,u.x):Math.min(f,u.x);return f}
function useAbil(B,si,id,lane){const S=B.s[si],A=ABIL[id];if(B.over||!S.abil.includes(id))return'locked';if((S.acd[id]||0)>0)return'cool';if(S.gold<A.cost)return'gold';if(id!=='repair'&&id!=='scouts'&&!passable(B,lane))return'river';
  S.gold-=A.cost;S.acd[id]=A.cd*(1-.15*tlv(S.tech,'council_cd'));const foes=B.u.filter(u=>!u.dead&&u.si!==si&&u.lane===lane),own=B.u.filter(u=>!u.dead&&u.si===si&&u.lane===lane);
  if(id==='volley'){for(const o of foes){if(o.stealth)continue;deal(B,null,o,34*(1+.12*tlv(S.tech,'bodkin')),'arrow')}B.fx.push({k:'volley',si,lane,t:0})}
  if(id==='rally')own.forEach(u=>u.b.rally=8);
  if(id==='reinforce')for(let i=0;i<3;i++)spawn(B,si,S.roster.includes('swords')?'swords':S.roster[0],lane,(si?XW[1]-6:XW[0]+6)-(si?-1:1)*i*10);
  if(id==='repair'){S.segs.forEach(g=>{if(g.dead){g.dead=0;g.hp=g.max*.25;return}g.hp=Math.min(g.max,g.hp+g.max*.25)});B.fx.push({k:'repair',si,t:0})}
  if(id==='fire'){const ef=enemyFront(B,si,lane);const x=ef??(si?XW[0]+200:XW[1]-200);B.fx.push({k:'fire',si,lane,x,t:0});for(const o of foes)if(Math.abs(o.x-x)<90){o.b.burn=5;o.b.bd=9;deal(B,null,o,18,'fire')}}
  if(id==='scouts'){B.u.forEach(o=>{if(o.si!==si&&o.stealth){o.stealth=false;B.fx.push({k:'txt',x:o.x,lane:o.lane,y:o.y,s:'spotted!',t:0})}});S.scoutT=10}
  B.ev.push({k:'abil',si,id,lane});return''}
function usePower(B,si,lane){const S=B.s[si],P=S.F.power;if(B.over)return'over';if(S.pcd>0)return'cool';if(P.id!=='horn'&&!passable(B,lane))return'river';S.pcd=P.cd;
  const own=B.u.filter(u=>!u.dead&&u.si===si&&u.lane===lane),foes=B.u.filter(u=>!u.dead&&u.si!==si&&u.lane===lane);
  if(P.id==='wall')own.forEach(u=>u.b.swall=8);
  if(P.id==='horn')B.u.forEach(u=>{if(!u.dead&&u.si===si)u.b.horn=7});
  if(P.id==='roots')foes.forEach(u=>u.b.root=4);
  if(P.id==='lust')own.forEach(u=>{u.hp=Math.min(u.max,u.hp+(u.max-u.hp)*.33);u.b.lust=6});
  if(P.id==='raise'){const f=frontX(B,si,lane);for(let i=0;i<4;i++){const u=spawn(B,si,'swords',lane,f-(si?-1:1)*i*9);u.rise=.8}}
  B.fx.push({k:'power',p:P.id,si,lane,t:0});B.ev.push({k:'power',si,lane});return''}

/* ---------- the simulation step ---------- */
function step(B,dt){if(B.over){B.endT+=dt;stepFx(B,dt);return}B.t+=dt;B.shake=Math.max(0,B.shake-dt*1.5);
  const esc=B.t<150?1:B.t<300?1.25:1.55;
  // lane control: whoever stands alone in the middle of a lane holds it
  if(Math.floor(B.t*2)!==Math.floor((B.t-dt)*2)){for(let l=0;l<NL;l++){if(!passable(B,l))continue;let a=0,b=0;for(const u of B.u)if(!u.dead&&u.lane===l&&u.x>400&&u.x<600&&!u.stealth){if(u.si)b++;else a++}
    const L=B.lanes[l],was=L.ctl;if(a&&!b)L.ctl=0;else if(b&&!a)L.ctl=1;if(L.ctl!==was&&L.ctl>=0)B.ev.push({k:'ctl',l,si:L.ctl})}}
  const held=[0,0];for(const L of B.lanes)if(L.ctl>=0)held[L.ctl]++;
  for(const S of B.s){S.gold=Math.min(S.cap,S.gold+(S.inc*esc+held[S.i]*LANEG)*dt);S.pcd=Math.max(0,S.pcd-dt);for(const k in S.cool)S.cool[k]=Math.max(0,S.cool[k]-dt);for(const k in S.acd)S.acd[k]=Math.max(0,S.acd[k]-dt);if(S.scoutT)S.scoutT=Math.max(0,S.scoutT-dt)}
  // objective timers
  const O=B.obj;
  if(O.k==='defend'&&B.t>=O.t)end(B,'win','held');
  if(O.k==='hold'){const need=B.need||(B.need=Math.ceil(B.lanes.filter((L,l)=>passable(B,l)).length*.65));for(let i=0;i<2;i++)if(held[i]>=need)B.score[i]+=dt*(held[i]-need+1);if(B.score[0]>=O.t)end(B,'win','field');else if(B.score[1]>=O.t)end(B,'lose','field')}
  if(O.k==='boss'&&!B.bossOut&&B.t>=(O.at||40)){B.bossOut=true;const bs=BOSS[B.s[1].fac]||BOSS.horde,S=B.s[1];const base=S.ust[bs.type]||unitStats(S,bs.type);
    const st={...base,hp:Math.round(bs.hp*.6*DIFFS[B.cfg.diff||'normal'].hp*(1+.03*(S.tier||0))),dmg:Math.round(bs.dmg*.65),name:bs.n,boss:1,arm:Math.max(base.arm,.3),spd:Math.min(base.spd,30)};const lane=[2,3].find(l=>passable(B,l))??0;
    const u=spawn(B,1,bs.type,lane,null,{st});u.boss=1;u.max=u.hp=st.hp;B.boss=u;B.ev.push({k:'boss',n:bs.n,lane})}
  if(O.k==='survival'){if(O.waves&&B.wave>=O.waves){if(!B.u.some(u=>!u.dead&&u.si===1))end(B,'win','waves')}else{B.waveT-=dt;if(B.waveT<=0){B.wave++;B.waveT=22;survivalWave(B)}}}
  // units
  const alive=B.u.filter(u=>!u.dead);
  // act in a random order each tick so neither side always strikes first
  for(let i=alive.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const x=alive[i];alive[i]=alive[j];alive[j]=x}
  for(const u of alive){if(u.dead)continue;const s=u.st,b=u.b,dir=u.si?-1:1,S=B.s[u.si];u.hitT=Math.max(0,u.hitT-dt);u.atkT=Math.max(0,u.atkT-dt);
    for(const k in b)if(k!=='bd'){b[k]-=dt;if(b[k]<=0)delete b[k]}
    if(b.burn)deal(B,null,u,(b.bd||6)*dt,'fire');if(u.dead)continue;
    if(u.rise>0){u.rise-=dt;continue}
    if(b.root||b.stun)continue;
    if(u.boss&&(u.stomp=(u.stomp||6)-dt)<=0){u.stomp=6;for(const o of alive)if(!o.dead&&o.si!==u.si&&o.lane===u.lane&&Math.abs(o.x-u.x)<60)deal(B,u,o,30,'stone');B.fx.push({k:'boom',x:u.x,lane:u.lane,y:u.y,t:0,r:60});B.shake=Math.max(B.shake,.3)}
    if(u.onWall){// soldiers who came over the battlements by siege tower
      u.cd-=dt;if(u.cd<=0){u.cd=1/s.rate;u.atkT=.35;wallHit(B,1-u.si,u.lane,s.dmg*1.6,'melee')}continue}
    // pick a target ahead in this lane
    let tgt=null,td=1e9;
    if(!s.wallOnly){for(const o of alive){if(o.dead||o.si===u.si||o.lane!==u.lane||o.rise>0||o.onWall)continue;if(o.stealth&&!(B.s[u.si].scoutT>0))continue;
      if(u.stealth&&o.st.cls!=='rng'&&o.st.cls!=='sie')continue;// the assassin slips past the line
      const d=(o.x-u.x)*dir;if(d<=-12)continue;
      // within reach, go for the enemy this unit is best against; otherwise the nearest
      if(d<=s.range&&tgt&&td<=s.range){const pv=pref(s,o.st)-d/400,pt=pref(s,tgt.st)-td/400;if(pv>pt){td=d;tgt=o}}else if(d<td){td=d;tgt=o}}}
    const wallD=(wallX(1-u.si)-u.x)*dir;
    let range=s.range;if(s.cls==='rng'&&B.lanes[u.lane].terr==='hill')range*=1.15;
    const canHit=tgt&&td<=range&&!(s.minr&&td<s.minr),atWall=!canHit&&wallD<=Math.max(range,14)&&(!tgt||tgt&&td>wallD-30||s.wallOnly);
    let rate=s.rate*(b.horn?1.3:1)*(b.lust?1.6:1);
    if(canHit||atWall){if(s.docks&&atWall&&!u.docked){u.docked=1;const sg=B.s[1-u.si].segs[SEGOF(u.lane)];
        for(let i=0;i<4;i++){const w=spawn(B,u.si,S.roster.includes('swords')?'swords':S.roster[0],u.lane,u.x+dir*6,{});w.onWall=1;w.b.wall=1;w.cd=.6+i*.2}sg.sil=1;B.fx.push({k:'txt',x:u.x,lane:u.lane,y:u.y,s:'over the wall!',t:0});B.ev.push({k:'dock',si:u.si,lane:u.lane});continue}
      if(s.docks)continue;
      if(rate>0){u.cd-=dt;if(u.cd<=0){u.cd=1/rate;u.atkT=.4;
        if(canHit)strike(B,u,tgt);else if(s.shot)shootWall(B,u);else{wallHit(B,1-u.si,u.lane,s.dmg*mult(B,u,null)*(s.wall||.6),s.wallOnly?'stone':'melee');u.run=0;B.fx.push({k:'spark',x:u.x+dir*8,lane:u.lane,y:u.y,t:0,si:u.si,heavy:s.wallOnly})}}}
      continue}
    // hold stance: wait at the line unless something is in reach
    if(S.stance[u.lane]==='hold'&&!s.wallOnly&&(u.x-holdX(u.si))*dir>=0&&!(tgt&&td<range+40))continue;
    // melee bodies block the way
    if(tgt&&!u.stealth&&td<20&&!s.shot)continue;
    let sp=s.spd*(b.rally?1.25:1)*(b.horn?1.3:1)*(S.stance[u.lane]==='charge'?1.2:1);const terr=B.lanes[u.lane].terr;
    if(terr==='road')sp*=1.15;else if(terr==='mud')sp*=.7;else if(terr==='forest'&&s.cls==='cav')sp*=.6;
    const mv=Math.min(sp*dt,Math.max(0,wallD-Math.max(range*.9,10)));u.x+=dir*mv;u.run+=mv;u.walk+=mv*.035}
  // the dead fade; the Black Legion's dead sometimes get back up
  for(const u of B.u)if(u.dead){u.dead+=dt;if(u.reviveAt&&u.dead>u.reviveAt){u.dead=0;u.hp=u.max*.5;u.revived=true;u.reviveAt=0;u.rise=.7;B.fx.push({k:'raise',x:u.x,lane:u.lane,y:u.y,t:0})}}
  B.u=B.u.filter(u=>!u.dead||u.dead<2.4);
  for(const S of B.s)for(const g of S.segs)if(g.sil&&!B.u.some(u=>!u.dead&&u.onWall&&u.si!==S.i&&SEGOF(u.lane)===S.segs.indexOf(g)))g.sil=0;
  // wall towers and boiling oil
  for(const S of B.s){const wx=wallX(S.i),bat=tpick(S.tech,'battlements')?3:1,oil=tpick(S.tech,'oil');
    S.segs.forEach((g,gi)=>{if(g.dead||g.sil)return;g.tcd-=dt;if(g.tcd<=0){let best=null,bd=1e9;for(const o of alive){if(o.dead||o.si===S.i||SEGOF(o.lane)!==gi||o.stealth||o.onWall)continue;const d=Math.abs(o.x-wx);if(d<270&&d<bd){bd=d;best=o}}
        if(best){g.tcd=1.15;for(let i=0;i<bat;i++)B.shots.push({k:'arrow',si:S.i,lane:best.lane,tower:1,seg:gi,x:wx,y:-1.4,tx:best.x+(i?(Math.random()-.5)*20:0),ty:best.y,tgt:best,t:-i*.1,dur:.55,dmg:9*S.tw})}else g.tcd=.3}
      if(oil){g.ocd-=dt;if(g.ocd<=0){const at=alive.filter(o=>!o.dead&&o.si!==S.i&&SEGOF(o.lane)===gi&&Math.abs(o.x-wx)<50);if(at.length){g.ocd=5;at.forEach(o=>deal(B,null,o,38,'fire'));B.fx.push({k:'oil',si:S.i,seg:gi,t:0})}else g.ocd=.5}}});
    // the keep shoots at anyone hammering it
    S.keep.tcd-=dt;if(S.keep.tcd<=0){S.keep.tcd=1.6;let best=null,bd=1e9;for(const o of alive){if(o.dead||o.si===S.i||o.stealth)continue;const d=Math.abs(o.x-wx);if(d<140&&S.segs[SEGOF(o.lane)].dead&&d<bd){bd=d;best=o}}
      if(best)B.shots.push({k:'bolt',si:S.i,lane:best.lane,tower:1,keep:1,x:wx,y:-1,tx:best.x,ty:best.y,tgt:best,t:0,dur:.45,dmg:22*S.tw})}}
  for(const p of B.shots){p.t+=dt;if(p.t>=p.dur&&!p.done){p.done=1;land(B,p)}}B.shots=B.shots.filter(p=>!p.done);
  stepFx(B,dt);
  B.peak=Math.max(B.peak,B.u.length);B.minHP=Math.min(B.minHP,B.s[0].keep.hp/B.s[0].keep.max);
  const o=B.t*7%2<1?[0,1]:[1,0];for(const si of o)if(si===1||B.auto0)think(B,si,dt)}
function stepFx(B,dt){for(const f of B.fx)f.t+=dt;B.fx=B.fx.filter(f=>f.t<(f.k==='power'||f.k==='collapse'||f.k==='volley'?1.6:f.k==='fire'?2.2:.8))}
function survivalWave(B){const S=B.s[1],n=2+B.wave,pool=S.roster.filter(t=>B.wave>4||UT[t].cls!=='sie');S.gold+=n*10;
  const lanes=[...Array(NL).keys()].filter(l=>passable(B,l));for(let i=0;i<n;i++){const t=pool[Math.floor(Math.random()*Math.min(pool.length,3+B.wave))],l=lanes[Math.floor(Math.random()*lanes.length)];spawn(B,1,t,l,XW[1]-6-i*4)}B.ev.push({k:'wave',n:B.wave})}
