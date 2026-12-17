require('./load.js')();
const HINTS=process.env.HINTS==='1';
function fight(g,foe,hpA,smart,boss){const F=newFight(g,foe,{hpA,smart:DIFF[g.diff].smart*(boss?DIFF[g.diff].boss:1),boss});F.turn=0;let n=0;while(!F.over&&n<400){const i=F.turn;const sm=F.smart;F.smart=i===0?smart:sm;let a=i===0&&HINTS&&R1()<.85?hint(F)[0]:think(F,i);F.smart=sm;act(F,i,a);n++}return{win:F.win===0,F,n}}
function shop(g){const D=DIFF[g.diff];let bought=true;while(bought){bought=false;
  const wt=g.gear.weapon.t+1;if(wt<=5&&g.st.str>=wReq(g.gear.weapon.w,wt)){const p=shopPrice(g,itemPrice('weapon',wt));if(g.gold>=p+30){g.gold-=p;g.gear.weapon.t=wt;bought=true;continue}}
  for(const s of ['chest','helm','legs','arms']){const t=g.gear[s]+1;if(t<=5){const p=shopPrice(g,itemPrice(s,t));if(g.gold>=p+30){g.gold-=p;g.gear[s]=t;bought=true;break}}}
  if(!bought){const ord=['none','buckler','round','scutum'],ni=ord.indexOf(g.gear.shield)+1;if(ni<4&&g.gear.weapon.w!=='spear'){const p=shopPrice(g,SHIELDS[ord[ni]].price);if(g.gold>=p+30){g.gold-=p;g.gear.shield=ord[ni];bought=true}}}}
  while(g.pot.heal<2&&g.gold>POTIONS.heal.price+20){g.gold-=shopPrice(g,POTIONS.heal.price);g.pot.heal++}}
let SPN=0;function spend(g,build){while(g.pts>0){g.st[build[(SPN++)%build.length]]++;g.pts--}}
function career(diff,w,build,verbose){const g=newGlad({name:'Sim',w,diff,st:{str:3,atk:3,vit:2,def:2}});let log=[],fights=0,cleared=0;
  for(let ai=0;ai<6&&fights<400;ai++){const A=ARENAS[ai];
    while(g.lv<A.lv+1&&fights<400){const foe=scaleFoe(genFoe(Math.max(1,g.lv+RI(-1,1)),A.id),DIFF[diff].foe);const r=fight(g,foe,1,.85);fights++;if(r.win){g.gold+=Math.round((40+foe.lv*25)*DIFF[diff].gold);g.wins++}else g.losses++;gainXP(g,r.win?40+foe.lv*25:10);spend(g,build);shop(g)}
    let tries=0;while(tries<12){tries++;if(g.gold<A.fee){const foe=genFoe(g.lv,A.id);const r=fight(g,foe,1,.85);fights++;if(r.win)g.gold+=40+foe.lv*25;gainXP(g,40+foe.lv*25);spend(g,build);shop(g);continue}
      g.gold-=A.fee;const T=tourney(g,ai);let hp=1,ok=true,res=[];for(let b=0;b<T.foes.length;b++){if(b===T.foes.length-1)hp=1;const r=fight(g,T.foes[b],hp,.85,b===T.foes.length-1);fights++;res.push(r.win?'W':'L');gainXP(g,r.win?(40+T.foes[b].lv*25)*(b===T.foes.length-1?3:1):10);
        if(!r.win){ok=false;g.losses++;break}g.wins++;g.gold+=Math.round(boutPay(A,b,b===T.foes.length-1)*DIFF[diff].gold);hp=Math.min(1,r.F.f[0].hp/r.F.f[0].max+DIFF[diff].heal);g.pot.heal=Math.max(g.pot.heal,0)}
      spend(g,build);shop(g);log.push(`${A.id} try${tries} lv${g.lv} ${res.join('')} w${g.gear.weapon.t} ar${armourOf(g)} gold${g.gold}`);if(ok){cleared++;break}}
    if(tries>=12)break}
  if(verbose)console.log(log.join('\n'));return{cleared,lv:g.lv,fights,w:g.wins,l:g.losses}}
const [diff,w,N]=process.argv.slice(2);const builds={bal:['str','atk','vit','def','end','agi'],str:['str','str','vit','atk']};
for(let i=0;i<(+N||4);i++)console.log(JSON.stringify(career(diff||'normal',w||'sword',builds.bal,i===0)))
