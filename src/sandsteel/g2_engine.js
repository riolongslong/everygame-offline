/* ===================== SAND & STEEL: rules (no DOM) ===================== */
const R1=()=>Math.random(),RI=(a,b)=>a+Math.floor(R1()*(b-a+1)),PK=a=>a[Math.floor(R1()*a.length)],CL=(v,a,b)=>v<a?a:v>b?b:v;
const DIFF={easy:{foe:.85,smart:.45,heal:1,gold:1.25},normal:{foe:1,smart:.7,heal:.5,gold:1},hard:{foe:1.12,smart:.95,heal:.3,gold:.85}};
function newGlad(o){const g={name:o.name||'Spartaca',lv:1,xp:0,pts:0,st:{},look:Object.assign({skin:'#d9a27a',hair:'#4a3220',hstyle:'hair',beard:0},o.look||{}),
  gear:{weapon:{w:o.w||'sword',t:0},shield:'none',helm:-1,chest:-1,arms:-1,legs:-1},pot:{heal:1,stam:0},gold:60,wins:0,losses:0,kos:0,titles:[],arena:{},diff:o.diff||'normal',owned:{}};
  for(const k of SK)g.st[k]=1+(o.st&&o.st[k]||0);return g}
const xpNeed=lv=>Math.round(60*Math.pow(lv,1.3));
const maxHP=g=>45+g.st.vit*10+g.lv*4,maxST=g=>50+g.st.end*7;
const armourOf=g=>AK.reduce((a,s)=>a+(g.gear[s]>=0?aVal(s,g.gear[s]):0),0);
const discount=g=>Math.min(.15,g.st.cha*.006);
const reach=f=>14*WEAP[f.g.gear.weapon.w].reach+6;
/* ---------- a bout ---------- */
function newFight(a,b,opt={}){const mk=(g,i,hpK)=>({g,i,hp:Math.round(maxHP(g)*(hpK==null?1:hpK)),max:maxHP(g),st:maxST(g),smax:maxST(g),stun:0,used:{}});
  return{f:[mk(a,0,opt.hpA),mk(b,1)],x:[22,78],turn:0,crowd:opt.crowd||20,over:false,win:-1,round:0,log:[],boss:!!opt.boss,arena:opt.arena||'pit',smart:opt.smart??.7}}
const gap=F=>F.x[1]-F.x[0];
const inReach=(F,i)=>gap(F)<=reach(F.f[i]);
const COST={adv:3,ret:3,quick:6,strike:11,power:18,taunt:4,rest:0,heal:0,stam:0,fury:0};
function cost(F,i,a){const f=F.f[i],w=WEAP[f.g.gear.weapon.w];let c=COST[a];if(a==='quick'&&w.quick)c=3;if(['quick','strike','power'].includes(a))c+=SHIELDS[f.g.gear.shield].st*2;return c}
function canDo(F,i,a){const f=F.f[i];if(F.over)return false;
  if(['quick','strike','power'].includes(a))return inReach(F,i);if(a==='fury')return i===0&&F.crowd>=100&&inReach(F,i);
  if(a==='adv')return gap(F)>12;if(a==='ret')return i===0?F.x[0]>4:F.x[1]<96;if(a==='heal'||a==='stam')return(f.g.pot[a]||0)>0&&!f.used[a];return true}
function hitChance(F,i,a){const A=F.f[i].g,T=F.f[1-i].g,w=WEAP[A.gear.weapon.w];let p=.72+(A.st.atk-T.st.def)*.022-T.st.agi*.007+w.acc+(a==='quick'?.12:a==='power'?-.15:0);
  if(F.f[i].st<cost(F,i,a))p-=.3;if(a==='fury')p=1;return CL(p,.08,.97)}
function dmgRange(F,i,a){const A=F.f[i].g,T=F.f[1-i].g,d=wDmg(A.gear.weapon.w,A.gear.weapon.t),k=1.35*(1+A.st.str*.06)*(a==='quick'?.6:a==='power'?1.65:a==='fury'?2.2:1),ar=armourOf(T);
  const f=x=>Math.max(1,Math.round(x*k*(1-ar/(ar+70))-ar*.25));return[f(d[0]),f(d[1])]}
/* do one action: returns events for the screen to play */
function act(F,i,a){const f=F.f[i],o=F.f[1-i],ev=[];if(F.over)return ev;F.round++;
  if(f.stun){f.stun=0;ev.push({k:'stunned',i});return end(F,i,ev)}
  const c=cost(F,i,a);f.st=Math.max(0,f.st-c);
  if(a==='adv'||a==='ret'){const d=Math.min(26,10+f.g.st.agi*.8),dir=(i===0?1:-1)*(a==='adv'?1:-1);let nx=CL(F.x[i]+dir*d,2,98);
    if(i===0)nx=Math.min(nx,F.x[1]-10);else nx=Math.max(nx,F.x[0]+10);ev.push({k:'move',i,from:F.x[i],to:nx});F.x[i]=nx}
  else if(a==='rest'){const g=Math.round(18+f.g.st.end*1.6);f.st=Math.min(f.smax,f.st+g);ev.push({k:'rest',i,gain:g});if(i===0)F.crowd=Math.max(0,F.crowd-3)}
  else if(a==='heal'){f.g.pot.heal--;f.used.heal=1;const h=Math.round(f.max*.4);f.hp=Math.min(f.max,f.hp+h);ev.push({k:'potion',i,what:'heal',n:h})}
  else if(a==='stam'){f.g.pot.stam--;f.used.stam=1;f.st=Math.min(f.smax,f.st+60);ev.push({k:'potion',i,what:'stam',n:60})}
  else if(a==='taunt'){const p=CL(.45+(f.g.st.cha-o.g.st.cha)*.04,.12,.9),ok=R1()<p;ev.push({k:'taunt',i,ok,text:PK(TAUNTS)});
    if(ok){const s=RI(10,20);o.st=Math.max(0,o.st-s);f.st=Math.min(f.smax,f.st+5);if(i===0)F.crowd=Math.min(100,F.crowd+12);ev.push({k:'drain',i:1-i,n:s})}else if(i===0)F.crowd=Math.max(0,F.crowd-2)}
  else{// an attack
    const p=hitChance(F,i,a);ev.push({k:'atk',i,a,anim:WEAP[f.g.gear.weapon.w].anim});
    if(a==='fury')F.crowd=0;
    if(R1()>p){ev.push({k:'miss',i:1-i});if(i===0)F.crowd=Math.max(0,F.crowd-2)}
    else{const[lo,hi]=dmgRange(F,i,a);let d=RI(lo,hi),crit=false,block=false;if(a!=='fury'&&R1()<.05+f.g.st.atk*.004){crit=true;d=Math.round(d*1.6)}
      const sh=SHIELDS[o.g.gear.shield];if(sh.block&&a!=='fury'&&R1()<(sh.block+o.g.st.def*.005)*(a==='power'?.5:1)){block=true;d=Math.max(1,Math.round(d*.3));crit=false}
      if(a!=='fury')d=Math.min(d,Math.round(o.max*.55));o.hp=Math.max(0,o.hp-d);ev.push({k:'hit',i:1-i,d,crit,block,a});
      if(i===0)F.crowd=Math.min(100,F.crowd+(crit?10:a==='power'?8:4));
      if(a==='power'&&!block){const nx=CL(F.x[1-i]+(i===0?8:-8),2,98);if(nx!==F.x[1-i]){ev.push({k:'push',i:1-i,from:F.x[1-i],to:nx});F.x[1-i]=nx}}
      if(!block&&WEAP[f.g.gear.weapon.w].stun&&a!=='quick'&&R1()<WEAP[f.g.gear.weapon.w].stun*(a==='power'?1.6:1)){o.stun=1;ev.push({k:'stun',i:1-i})}
      if(o.hp<=0){F.over=true;F.win=i;ev.push({k:'ko',i:1-i})}}}
  return end(F,i,ev)}
function end(F,i,ev){for(const f of F.f)f.st=Math.min(f.smax,f.st+3);F.turn=1-i;return ev}
/* ---------- the computer's mind ---------- */
function think(F,i){const f=F.f[i],o=F.f[1-i],sm=F.smart,can=a=>canDo(F,i,a);
  if(f.hp<f.max*.35&&can('heal')&&R1()<.4+sm*.6)return'heal';
  if(f.st<14&&can('stam'))return'stam';
  if(!inReach(F,i)){if(f.st<10&&R1()<.7)return'rest';if(R1()<.12*sm&&f.g.st.cha>=o.g.st.cha)return'taunt';
    // a long weapon keeps its distance from a short one
    return'adv'}
  // in reach
  if(f.st<cost(F,i,'quick'))return R1()<.6?'rest':(can('ret')?'ret':'rest');
  if(R1()>sm)return PK(['quick','strike','strike','power','taunt','adv'].filter(can));
  const opts=['quick','strike','power'].filter(a=>can(a)&&f.st>=cost(F,i,a)).map(a=>{const[lo,hi]=dmgRange(F,i,a),p=hitChance(F,i,a);let v=p*(lo+hi)/2;if(p*hi>=o.hp)v*=2.5;return{a,v:v/(1+cost(F,i,a)*.015)}});
  if(!opts.length)return'rest';opts.sort((x,y)=>y.v-x.v);if(f.st<30&&o.hp>f.hp&&R1()<.3)return'rest';return opts[0].a}
/* ---------- opponents ---------- */
function genFoe(lv,arena,o={}){const bias=o.bias||PK([{str:2,vit:1},{atk:2,agi:1},{def:2,vit:1},{end:2,str:1},{cha:2,agi:1},{str:1,atk:1,def:1}]);
  const g=newGlad({name:o.n||`${PK(NAMES)} ${PK(EPITHETS)}`,w:o.w||PK(Object.keys(WEAP)),look:o.look||{skin:PK(SKINS),hair:PK(HAIRS),hstyle:PK(HSTYLES),beard:R1()<.4?1:0}});
  g.lv=lv;let pts=10+(lv-1)*4;const keys=Object.keys(bias);while(pts>0){const k=R1()<.55?PK(keys):PK(SK);g.st[k]++;pts--}
  const t=o.t!=null?o.t:CL(Math.floor((lv-2)/4+R1()*.8-.2),0,5);g.gear.weapon.t=t;g.gear.shield=o.s||(R1()<.55?PK(['buckler','round','scutum'].slice(0,1+Math.min(2,t))):'none');
  for(const s of AK)g.gear[s]=R1()<.35+t*.12?CL(t-RI(0,1),0,5):-1;if(o.look&&o.look.helm)g.gear.helm=t;
  g.pot={heal:o.boss?1:lv>6&&R1()<.5?1:0,stam:o.boss?1:0};return g}
function scaleFoe(g,k){for(const s of SK)g.st[s]=Math.max(1,Math.round(g.st[s]*k));return g}
/* ---------- the career ---------- */
function gainXP(g,n){g.xp+=n;let ups=0;while(g.xp>=xpNeed(g.lv)){g.xp-=xpNeed(g.lv);g.lv++;g.pts+=4;ups++}return ups}
function tourney(g,ai){const A=ARENAS[ai],D=DIFF[g.diff],foes=[];for(let b=0;b<A.bouts;b++){const lv=Math.max(1,A.lv-1+Math.floor(b/2)+RI(0,1));foes.push(scaleFoe(genFoe(lv,A.id),D.foe))}
  const B=A.boss;foes.push(scaleFoe(genFoe(B.lv,A.id,{n:B.n,w:B.w,t:B.t,s:B.s,look:B.look,bias:B.bias,boss:1}),D.foe));return{ai,bout:0,foes,hp:1}}
const boutPay=(A,b,last)=>last?Math.round(A.prize*.5):Math.round(A.prize*.5/A.bouts)+10;
function shopPrice(g,base){return Math.round(base*(1-discount(g)))}
