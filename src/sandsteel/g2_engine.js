/* ===================== SAND & STEEL: rules (no DOM) ===================== */
const R1=()=>Math.random(),RI=(a,b)=>a+Math.floor(R1()*(b-a+1)),PK=a=>a[Math.floor(R1()*a.length)],CL=(v,a,b)=>v<a?a:v>b?b:v;
const DIFF={easy:{foe:.8,bf:.68,smart:.4,boss:1,heal:1,gold:1.3,hint:1},normal:{foe:.94,bf:.8,smart:.7,boss:1.08,heal:.5,gold:1,hint:0},hard:{foe:1.04,bf:.92,smart:.92,boss:1.12,heal:.35,gold:.9,hint:0}};
/* fighting styles: how the computer likes to fight, and the tell you can read */
const STYLES={
 balanced:{n:'All-rounder',d:'Fights by the book. Watch their stamina.',guard:.14,wind:.08,taunt:.06,rand:['quick','strike','strike','power','guard']},
 brute:{n:'Brute',d:'Raises their weapon high before a crushing blow. Step back out of reach, or hit them first to break the wind-up.',guard:.04,wind:.38,taunt:.04,rand:['strike','power','power','quick']},
 duellist:{n:'Duellist',d:'Guards and counters. Break the guard with a power blow.',guard:.32,wind:0,taunt:.04,rand:['quick','strike','guard','quick']},
 skirm:{n:'Skirmisher',d:'Keeps you at the end of a long weapon and jabs as you step in.',guard:.12,wind:.05,taunt:.06,keep:1,rand:['quick','strike','ret','quick']},
 showman:{n:'Showman',d:'Taunts to drain your stamina. Keep some in reserve.',guard:.1,wind:.06,taunt:.34,rand:['taunt','strike','quick','taunt']},
 turtle:{n:'Turtle',d:'Hides behind a shield. Power blows break the guard; quick jabs are wasted.',guard:.45,wind:.06,taunt:.03,rand:['guard','strike','quick','guard']}};
/* champions' signature moves, used once when badly hurt */
const SIGS={
 charge:{n:'Ox Charge',d:'Charges across the sand into a heavy blow.'},
 sweep:{n:'Tide Sweep',d:'A sweeping strike that knocks you out of reach.'},
 rage:{n:'Burning Rage',d:'Hits a third harder for three turns.'},
 wall:{n:'Wall of Bronze',d:'Raises the shield and binds a wound.'},
 iron:{n:'Iron Fist',d:'A blow that always stuns if it lands.'},
 stand:{n:'Last Stand',d:'Shrugs off the pain and fights on in a fury.'}};
function newGlad(o){const g={name:o.name||'Spartaca',lv:1,xp:0,pts:0,st:{},look:Object.assign({skin:'#d9a27a',hair:'#4a3220',hstyle:'hair',beard:0},o.look||{}),
  gear:{weapon:{w:o.w||'sword',t:0},shield:'none',helm:-1,chest:-1,arms:-1,legs:-1},pot:{heal:1,stam:0},gold:60,wins:0,losses:0,kos:0,titles:[],arena:{},diff:o.diff||'normal',owned:{}};
  for(const k of SK)g.st[k]=1+(o.st&&o.st[k]||0);return g}
const xpNeed=lv=>Math.round(48*Math.pow(lv,1.2));
const maxHP=g=>45+g.st.vit*10+g.lv*4,maxST=g=>50+g.st.end*7;
const armourOf=g=>AK.reduce((a,s)=>a+(g.gear[s]>=0?aVal(s,g.gear[s]):0),0);
const discount=g=>Math.min(.15,g.st.cha*.006);
const reach=f=>14*WEAP[f.g.gear.weapon.w].reach+6;
/* ---------- a bout ---------- */
function newFight(a,b,opt={}){const mk=(g,i,hpK,stK)=>({g,i,hp:Math.round(maxHP(g)*(hpK==null?1:hpK)),max:maxHP(g),st:Math.round(maxST(g)*(stK==null?1:stK)),smax:maxST(g),stun:0,used:{},guard:0,open:0,wind:0,rattled:0,rage:0});
  return{f:[mk(a,0,opt.hpA,opt.stA),mk(b,1)],x:[22,78],turn:0,crowd:opt.crowd||20,over:false,win:-1,round:0,log:[],boss:!!opt.boss,arena:opt.arena||'pit',smart:opt.smart??.72}}
const gap=F=>F.x[1]-F.x[0];
const inReach=(F,i)=>gap(F)<=reach(F.f[i]);
const ATK=['quick','strike','power'];
const COST={adv:3,ret:3,quick:6,strike:11,power:18,taunt:4,rest:0,guard:0,heal:0,stam:0,fury:0,wind:0,sig:0};
function cost(F,i,a){const f=F.f[i],w=WEAP[f.g.gear.weapon.w];let c=COST[a]||0;if(a==='quick'&&w.quick)c=3;if(ATK.includes(a))c+=SHIELDS[f.g.gear.shield].st*2;return c}
function canDo(F,i,a){const f=F.f[i];if(F.over)return false;
  if(ATK.includes(a))return inReach(F,i);if(a==='fury')return i===0&&F.crowd>=100&&inReach(F,i);
  if(a==='adv')return gap(F)>12;if(a==='ret')return i===0?F.x[0]>4:F.x[1]<96;if(a==='heal'||a==='stam')return(f.g.pot[a]||0)>0&&!f.used[a];
  if(a==='sig')return!!f.g.sig&&!f.used.sig;if(a==='wind')return i===1;return true}
const tauntChance=(F,i)=>CL(.45+(F.f[i].g.st.cha-F.f[1-i].g.st.cha)*.04,.12,.9);
function hitChance(F,i,a){const f=F.f[i],o=F.f[1-i],A=f.g,T=o.g,w=WEAP[A.gear.weapon.w];let p=.72+(A.st.atk-T.st.def)*.022-T.st.agi*.007+w.acc+(a==='quick'?.12:a==='power'?-.15:0);
  if(f.st<cost(F,i,a))p-=.3;if(o.open)p+=.1;if(f.rattled)p-=.1;if(a==='power'&&f.wind)p+=.12;if(a==='fury')p=1;return CL(p,.08,.97)}
function dmgRange(F,i,a){const f=F.f[i],A=f.g,T=F.f[1-i].g,d=wDmg(A.gear.weapon.w,A.gear.weapon.t),k=1.35*(1+A.st.str*.06)*(a==='quick'?.6:a==='power'?1.65:a==='fury'?2.2:1)*(a==='power'&&f.wind?1.3:1)*(f.rage?1.3:1),ar=armourOf(T);
  const g=x=>Math.max(1,Math.round(x*k*(1-ar/(ar+70))-ar*.25));return[g(d[0]),g(d[1])]}
/* the chance that a guard turns a blow aside */
const guardChance=o=>CL(.5+SHIELDS[o.g.gear.shield].block+o.g.st.def*.01,.5,.88);
const counterChance=o=>CL(.32+o.g.st.agi*.012+(o.g.gear.weapon.w==='sword'?.1:0),.2,.7);
const crowd=(F,i,n)=>{if(i===0)F.crowd=CL(F.crowd+n,0,100)};
/* one blow: resolve, push events. mult scales damage; opts.free means it costs no stamina and adds no crowd mood */
function blow(F,i,a,ev,opts={}){const f=F.f[i],o=F.f[1-i],w=WEAP[f.g.gear.weapon.w];
  const p=hitChance(F,i,a);if(!opts.quiet)ev.push({k:'atk',i,a,anim:w.anim});
  if(R1()>p){ev.push({k:'miss',i:1-i});crowd(F,i,-2);crowd(F,1-i,2);
    if(o.guard&&!opts.noCounter&&inReach(F,1-i)&&R1()<counterChance(o))counter(F,1-i,ev);return false}
  let[lo,hi]=dmgRange(F,i,a),d=Math.round(RI(lo,hi)*(opts.mult||1)),crit=false,block=false,broke=false;
  if(a!=='fury'&&R1()<.05+f.g.st.atk*.004){crit=true;d=Math.round(d*1.6)}
  if(o.guard&&a!=='fury'){if(a==='power'){broke=true;o.guard=0;d=Math.round(d*1.2);ev.push({k:'gbreak',i:1-i})}
    else if(R1()<guardChance(o)){block=true;d=Math.max(0,Math.round(d*.15));crit=false}}
  else{const sh=SHIELDS[o.g.gear.shield];if(sh.block&&a!=='fury'&&R1()<(sh.block+o.g.st.def*.005)*(a==='power'?.5:1)){block=true;d=Math.max(1,Math.round(d*.3));crit=false}}
  if(a!=='fury')d=Math.min(d,Math.round(o.max*.55));o.hp=Math.max(0,o.hp-d);ev.push({k:'hit',i:1-i,d,crit,block,a,guard:block&&o.guard});
  if(block&&o.guard)crowd(F,1-i,6);else crowd(F,i,crit?14:a==='power'?8:5);
  if(!block&&o.wind&&a!=='quick'&&R1()<.6){o.wind=0;ev.push({k:'break',i:1-i})}
  if(a==='power'&&!block){const nx=CL(F.x[1-i]+(i===0?8:-8),2,98);if(nx!==F.x[1-i]){ev.push({k:'push',i:1-i,from:F.x[1-i],to:nx});F.x[1-i]=nx}}
  if(!block&&w.stun&&a!=='quick'&&!o.dazed&&R1()<w.stun*(a==='power'?1.6:1)){o.stun=1;ev.push({k:'stun',i:1-i})}
  if(o.hp<=0){F.over=true;F.win=i;ev.push({k:'ko',i:1-i});return true}
  if(block&&o.guard&&!opts.noCounter&&inReach(F,1-i)&&R1()<counterChance(o))counter(F,1-i,ev);
  return!block}
function counter(F,i,ev){if(F.over)return;ev.push({k:'counter',i});crowd(F,i,12);blow(F,i,'quick',ev,{noCounter:1,mult:1.15})}
/* stepping into a longer weapon earns you a jab */
function jab(F,mover,ev){const o=F.f[1-mover],f=F.f[mover];if(F.over||!inReach(F,1-mover)||reach(o)<reach(f)+4||o.st<4||o.stun)return;
  if(R1()<.45+o.g.st.agi*.01){o.st-=3;ev.push({k:'jab',i:1-mover});blow(F,1-mover,'quick',ev,{noCounter:1,mult:.8})}}
function move(F,i,dir,ev,dist){const f=F.f[i],d=dist||Math.min(26,10+f.g.st.agi*.8),wasIn=inReach(F,1-i);let nx=CL(F.x[i]+(i===0?1:-1)*dir*d,2,98);
  if(i===0)nx=Math.min(nx,F.x[1]-10);else nx=Math.max(nx,F.x[0]+10);ev.push({k:'move',i,from:F.x[i],to:nx});F.x[i]=nx;if(dir>0&&!wasIn)jab(F,i,ev)}
/* do one action: returns events for the screen to play */
function act(F,i,a){const f=F.f[i],o=F.f[1-i],ev=[];if(F.over)return ev;F.round++;f.guard=0;f.open=0;
  if(f.stun){f.stun=0;f.wind=0;f.dazed=2;ev.push({k:'stunned',i});return end(F,i,ev)}if(f.dazed)f.dazed--;
  const c=cost(F,i,a);f.st=Math.max(0,f.st-c);const wound=f.wind;if(a!=='wind')f.wind=0;else f.wind=1;
  if(a==='adv'||a==='ret')move(F,i,a==='adv'?1:-1,ev);
  else if(a==='rest'){const g=Math.round(18+f.g.st.end*1.6);f.st=Math.min(f.smax,f.st+g);f.open=1;ev.push({k:'rest',i,gain:g});crowd(F,i,-3)}
  else if(a==='guard'){f.guard=1;const g=6+Math.round(f.g.st.end*.5);f.st=Math.min(f.smax,f.st+g);ev.push({k:'guard',i,gain:g})}
  else if(a==='wind'){f.st=Math.min(f.smax,f.st+4);ev.push({k:'wind',i})}
  else if(a==='heal'){f.g.pot.heal--;f.used.heal=1;const h=Math.round(f.max*.4);f.hp=Math.min(f.max,f.hp+h);ev.push({k:'potion',i,what:'heal',n:h})}
  else if(a==='stam'){f.g.pot.stam--;f.used.stam=1;f.st=Math.min(f.smax,f.st+60);ev.push({k:'potion',i,what:'stam',n:60})}
  else if(a==='taunt'){const ok=R1()<tauntChance(F,i);ev.push({k:'taunt',i,ok,text:PK(TAUNTS)});
    if(ok){const s=RI(10,20);o.st=Math.max(0,o.st-s);o.rattled=1;f.st=Math.min(f.smax,f.st+5);crowd(F,i,15);ev.push({k:'drain',i:1-i,n:s})}else crowd(F,i,-2)}
  else if(a==='sig')sig(F,i,ev);
  else{f.wind=wound;if(a==='fury')F.crowd=0;blow(F,i,a,ev);f.wind=0}
  return end(F,i,ev)}
function sig(F,i,ev){const f=F.f[i],o=F.f[1-i],id=f.g.sig;f.used.sig=1;ev.push({k:'sig',i,n:SIGS[id].n});
  if(id==='charge'){const to=i===0?F.x[1]-12:F.x[0]+12;if(Math.abs(to-F.x[i])>1){ev.push({k:'move',i,from:F.x[i],to,fast:1});F.x[i]=to}f.wind=1;blow(F,i,'power',ev,{quiet:0});f.wind=0}
  else if(id==='sweep'){if(blow(F,i,'strike',ev)&&!F.over){const nx=CL(F.x[1-i]+(i===0?22:-22),2,98);ev.push({k:'push',i:1-i,from:F.x[1-i],to:nx});F.x[1-i]=nx}}
  else if(id==='rage'){f.rage=3;f.st=Math.min(f.smax,f.st+25)}
  else if(id==='wall'){f.guard=1;const h=Math.round(f.max*.15);f.hp=Math.min(f.max,f.hp+h);ev.push({k:'potion',i,what:'heal',n:h,quiet:1})}
  else if(id==='iron'){if(inReach(F,i)){const w=f.g.gear.weapon.w;const ok=blow(F,i,'strike',ev);if(ok&&!F.over&&!o.stun&&!o.dazed){o.stun=1;ev.push({k:'stun',i:1-i})}}else move(F,i,1,ev)}
  else if(id==='stand'){const h=Math.round(f.max*.3);f.hp=Math.min(f.max,f.hp+h);f.rage=2;ev.push({k:'potion',i,what:'heal',n:h,quiet:1})}}
function end(F,i,ev){for(const f of F.f)f.st=Math.min(f.smax,f.st+3);const f=F.f[i];f.rattled=0;if(f.rage)f.rage--;F.turn=1-i;return ev}
/* ---------- the computer's mind (also used for the player's hints and the simulator) ---------- */
function think(F,i){const f=F.f[i],o=F.f[1-i],sm=F.smart,can=a=>canDo(F,i,a),S=STYLES[f.g.style]||STYLES.balanced,r=inReach(F,i),oR=gap(F)<=reach(o),ok=a=>can(a)&&f.st>=cost(F,i,a);
  if(can('sig')&&f.hp<f.max*.5&&(f.g.sig!=='iron'||r))return'sig';
  if(f.hp<f.max*.35&&can('heal')&&R1()<.4+sm*.6)return'heal';
  if(f.st<14&&can('stam'))return'stam';
  if(i===0&&can('fury'))return'fury';
  if(f.wind){if(r&&ok('power'))return'power';return'adv'}
  if(!r){if(f.st<12&&R1()<.7)return oR?'guard':'rest';
    if(S.keep&&!oR&&R1()<.6)return o.st<20?'adv':'guard';// a long weapon waits for you to walk in
    if(can('taunt')&&R1()<S.taunt*1.5&&f.g.st.cha>=o.g.st.cha)return'taunt';
    return'adv'}
  // in reach
  if(o.wind&&R1()<sm){if(oR&&can('ret')&&f.st>=3)return'ret';return ok('strike')?'strike':'quick'}
  if(f.st<cost(F,i,'quick'))return oR?(R1()<.5?'guard':can('ret')?'ret':'rest'):'rest';
  if(S.keep&&oR&&reach(f)>reach(o)+4&&can('ret')&&R1()<.45*sm)return'ret';
  if(R1()>sm){const pool=S.rand.filter(a=>a==='guard'||a==='ret'||ok(a));return pool.length?PK(pool):'rest'}
  if(o.guard){if(ok('power')&&R1()<.4+sm*.6)return'power';if(R1()<.5)return f.st<f.smax*.6?'rest':'taunt'}
  if(i===1&&S.wind&&ok('power')&&f.st>=cost(F,i,'power')+6&&!o.wind&&R1()<S.wind)return'wind';
  if(S.taunt&&can('taunt')&&R1()<S.taunt*.6)return'taunt';
  if(S.guard&&o.st>=cost(F,1-i,'strike')&&R1()<S.guard*(f.hp<o.hp?1.4:1))return'guard';
  const opts=ATK.filter(ok).map(a=>{const[lo,hi]=dmgRange(F,i,a),p=hitChance(F,i,a);let v=p*(lo+hi)/2;if(p*hi>=o.hp)v*=2.5;return{a,v:v/(1+cost(F,i,a)*.015)}});
  if(!opts.length)return'rest';opts.sort((x,y)=>y.v-x.v);if(f.st<30&&o.hp>f.hp&&R1()<.3)return oR?'guard':'rest';return opts[0].a}
/* ---------- hints: the best move for you, and why ---------- */
function hint(F){const f=F.f[0],o=F.f[1],can=a=>canDo(F,0,a),r=inReach(F,0),oR=gap(F)<=reach(o),ok=a=>can(a)&&f.st>=cost(F,0,a),lethal=a=>{const[lo,hi]=dmgRange(F,0,a);return lo>=o.hp};
  if(can('fury'))return['fury','The crowd is roaring: unleash the Fury. It cannot miss.'];
  for(const a of ATK)if(ok(a)&&lethal(a)&&hitChance(F,0,a)>.6)return[a,'One good blow finishes it.'];
  if(f.hp<f.max*.35&&can('heal'))return['heal','You are badly hurt. Drink the draught.'];
  if(o.wind){if(oR&&can('ret'))return['ret','They are winding up a huge blow. Step back out of reach.'];if(ok('strike'))return['strike','They are winding up. A solid hit can break it.']}
  if(!r){if(f.st<20&&!oR)return['rest','Out of their reach: a safe moment to rest.'];if(reach(o)>reach(f)+4&&oR===false&&o.st>=6&&f.st>=20)return['adv','Their weapon is longer. Expect a jab as you step in.'];return['adv','Too far to strike. Advance.']}
  if(o.guard){if(ok('power'))return['power','They are guarding. A power blow breaks the guard.'];return['rest','They are guarding. Catch your breath instead of swinging.']}
  if(f.st<cost(F,0,'quick'))return[oR?'guard':'rest','Out of stamina. Guard to recover safely while they swing.'];
  if(o.st>=cost(F,1,'power')+6&&f.hp<o.hp*.8&&f.st<f.smax*.4)return['guard','They are fresh and you are not. Guard, and you may counter.'];
  if(can('taunt')&&tauntChance(F,0)>=.65&&o.st>25&&F.crowd<85)return['taunt','Your charisma beats theirs. Taunt to drain them and fill the crowd.'];
  const opts=ATK.filter(ok).map(a=>{const[lo,hi]=dmgRange(F,0,a),p=hitChance(F,0,a);return{a,v:p*(lo+hi)/2/(1+cost(F,0,a)*.015)}}).sort((x,y)=>y.v-x.v);
  if(!opts.length)return['rest','Rest to get your strength back.'];const b=opts[0].a;
  return[b,b==='quick'?'A quick strike is the safest damage here.':b==='power'?'Their defence is weak: a power blow pays off.':'A strike is your best trade here.']}
/* ---------- opponents ---------- */
function styleFor(g,bias){const w=g.gear.weapon.w,k=Object.keys(bias);if(k.includes('cha'))return'showman';if(w==='spear')return'skirm';if(g.gear.shield==='scutum'||k[0]==='def')return'turtle';
  if((w==='axe'||w==='mace')&&k.includes('str'))return'brute';if(w==='sword'||w==='dagger')return R1()<.6?'duellist':'balanced';return PK(['balanced','brute','duellist'])}
function genFoe(lv,arena,o={}){const bias=o.bias||PK([{str:2,vit:1},{atk:2,agi:1},{def:2,vit:1},{end:2,str:1},{cha:2,agi:1},{str:1,atk:1,def:1}]);
  const g=newGlad({name:o.n||`${PK(NAMES)} ${PK(EPITHETS)}`,w:o.w||PK(Object.keys(WEAP)),look:o.look||{skin:PK(SKINS),hair:PK(HAIRS),hstyle:PK(HSTYLES),beard:R1()<.4?1:0}});
  g.lv=lv;let pts=10+(lv-1)*4;const keys=Object.keys(bias);while(pts>0){const k=R1()<.4?PK(keys):PK(SK);g.st[k]++;pts--}
  const t=o.t!=null?o.t:CL(Math.floor((lv-3)/4+R1()*.8-.2),0,5);g.gear.weapon.t=t;g.gear.shield=o.s||(lv>1&&R1()<.5?PK(['buckler','round','scutum'].slice(0,1+Math.min(2,t))):'none');
  for(const s of AK)g.gear[s]=lv>2&&R1()<.25+t*.12?CL(t-RI(0,1),0,5):-1;if(o.look&&o.look.helm)g.gear.helm=t;
  g.style=o.style||styleFor(g,bias);if(o.sig)g.sig=o.sig;
  g.pot={heal:o.boss?1:lv>6&&R1()<.5?1:0,stam:o.boss&&lv>=8?1:0};return g}
function scaleFoe(g,k){for(const s of SK)g.st[s]=Math.max(1,Math.round(g.st[s]*k));return g}
/* ---------- the career ---------- */
function gainXP(g,n){g.xp+=n;let ups=0;while(g.xp>=xpNeed(g.lv)){g.xp-=xpNeed(g.lv);g.lv++;g.pts+=4;ups++}return ups}
function tourney(g,ai){const A=ARENAS[ai],D=DIFF[g.diff],foes=[];for(let b=0;b<A.bouts;b++){const lv=Math.max(1,A.lv-1+Math.floor(b/2)+RI(0,1)-(b===0?1:0));foes.push(scaleFoe(genFoe(lv,A.id),D.foe))}
  const B=A.boss;foes.push(scaleFoe(genFoe(B.lv,A.id,{n:B.n,w:B.w,t:B.t,s:B.s,look:B.look,bias:B.bias,boss:1,style:B.style,sig:B.sig}),D.bf));return{ai,bout:0,foes,hp:1}}
const boutPay=(A,b,last)=>last?Math.round(A.prize*.5):Math.round(A.prize*.5/A.bouts)+10;
function shopPrice(g,base){return Math.round(base*(1-discount(g)))}
