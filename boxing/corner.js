/* Head Boxing's corner: what each boxer did, round by round, and what a good trainer would say about it (owner's request: stats after each round and the fight, and advice that fits what is happening).
   No page code: everything here is worked out from the tallies. BOXC.fresh() is one boxer's round:
     jt jl jabs (and crosses) thrown, landed · bt bl body shots · ut ul uppercuts · cl counters · dm damage · bd hardest punch · kd knockdowns · sp jabs slipped · st wind-ups stopped · air punches thrown at nothing
     low caught by an uppercut while ducking · cut stopped while winding up · soft punches thrown out of puff · rope seconds with the ropes behind · blow seconds nearly out of puff · dk times ducked
   advise(c) gives things to say, best first: {t: what to do, w: why, with the numbers}. c is
     {me, foe: this round's tallies, all: [mine, theirs] for the fight, p, e: the boxers now (hp and wr from 0 to 1, kd, reach), lead: points ahead, left: rounds to come, blind: no warning before a punch, last: what was said last time, mode} */
window.BOXC=(()=>{
  const KEYS=['jt','jl','ut','ul','cl','dm','bd','kd','sp','st','air','low','cut','soft','rope','blow','dk','bt','bl'],fresh=()=>Object.fromEntries(KEYS.map(k=>[k,0]));
  const sum=l=>l.reduce((a,r)=>{for(const k of KEYS)a[k]=k==='bd'?Math.max(a[k],r[k]):a[k]+r[k];return a},fresh());
  const thrown=r=>r.jt+r.ut+r.bt,landed=r=>r.jl+r.ul+r.bl,pc=(a,b)=>b?Math.round(a/b*100):0,n=(x,w)=>x+' '+w+(x===1?'':'s');
  function advise(c){const{me,foe,p,e,lead,left,blind,last}=c,L=[],add=(k,v,t,w)=>L.push({k,v:v-(last===k?25:0),t,w}),T=thrown(me),H=landed(me),FT=thrown(foe),FH=landed(foe),acc=pc(H,T),final=left===0;
    /* the state of the fight first */
    if(e.kd>=2)add('finish2',86,'One more knockdown and it\'s over. Hunt the big one.','They\'ve been down twice.');
    if(p.kd>=2)add('care',96,'No risks now. Move, slip, and pick single punches.','You\'ve been down twice, and a third ends it.');
    if(e.hp<.35&&p.hp>=e.hp-.05)add('finish',82,'They\'re nearly gone. Step in and let the hands go.','They\'re down to about '+Math.max(1,Math.round(e.hp*100))+'% health.');
    if(final&&lead<=-4)add('needko',92,'You\'re behind, so go for a knockdown: slip one and come back with an uppercut.','It\'s '+n(-lead,'point')+' to them and this is the last round. A knockdown is worth five on its own.');
    else if(final&&lead>=6&&p.hp>.35)add('hold',84,'You\'re in front. Jab, move, stay off the ropes, no swinging.','You\'re '+n(lead,'point')+' up with one round to go.');
    else if(final&&Math.abs(lead)<=3)add('close',72,'This round decides it. Clean punches, and don\'t get caught swinging.',lead===0?'It\'s level.':'There '+(Math.abs(lead)===1?'is':'are')+' only '+n(Math.abs(lead),'point')+' in it.');
    if(p.hp<.3)add('hurt',80,'Tuck up for a bit. Duck their jab and only punch straight after.','You\'re down to about '+Math.max(1,Math.round(p.hp*100))+'% health.');
    /* what went wrong */
    if(me.cut>=2)add('cut',60+me.cut*7,'Stop loading up in front of them. Throw the uppercut after a duck, or when they duck.','They stopped your wind-up '+n(me.cut,'time')+'.');
    if(me.low>=1)add('low',58+me.low*11,'Don\'t sit down there. Duck, punch, and get out.','You were caught by an uppercut while ducking '+(me.low===1?'once':me.low+' times')+'.');
    if(foe.ul-me.low>=2)add('upper',62+foe.ul*5,'When their glove drops back, jab. It stops the uppercut before it comes.','They landed '+n(foe.ul,'uppercut')+' and you only stopped '+me.st+'.');
    if(foe.jl>=6&&me.sp<=1)add('noslip',50+foe.jl*2.5,blind?'They throw in a rhythm. Watch the gap between jabs and duck the next one.':'Watch their glove. When it lights up, duck, then punch straight back.','They landed '+n(foe.jl,'jab')+' and you slipped '+(me.sp||'none')+'.');
    if(me.sp>=3&&me.cl<=me.sp*.4)add('nopay',55+me.sp*4,'You\'re making them miss, so make them pay. Punch the moment you\'ve ducked.','You slipped '+n(me.sp,'jab')+' and countered '+(me.cl||'none')+' of them.');
    if(foe.sp>=3)add('read',56+foe.sp*5,'They\'re reading your jab. Go to the body: duck and punch. They can\'t slip that.','They slipped '+n(foe.sp,'jab')+' and countered '+n(foe.cl,'time')+'.');
    if(me.air>=4&&me.air>=T*.25)add('range',52+me.air*3,p.reach<e.reach-3?'You\'re short of them. Duck, get inside, then punch.':'You\'re punching from too far out. One step in first.',n(me.air,'punch').replace('punchs','punches')+' hit nothing but air.');
    if(me.soft>=3)add('soft',58+me.soft*4,'Two or three punches, then step off and breathe. Tired ones don\'t hurt anybody.',n(me.soft,'punch').replace('punchs','punches')+' had nothing on '+(me.soft===1?'it':'them')+' because you were out of puff.');
    else if(p.wr>.42)add('legs',56+p.wr*40,'Your legs are going. Fewer punches, better ones, and let them come to you.','You\'ve lost '+Math.round(p.fade*100)+'% of your stamina for good.');
    if(me.rope>=6)add('rope',50+me.rope*2.2,'Get off the ropes. Step round before they pin you.','You spent '+Math.round(me.rope)+' seconds with your back to them.');
    if(T<9&&FT>T+4)add('busy',66,'You\'re watching too much. Get your jab going.','You threw '+T+', they threw '+FT+'.');
    if(foe.bl>=3)add('body',56+foe.bl*4,'They\'re going downstairs. Ducking won\'t help: jab as they dip, or step back.','They landed '+n(foe.bl,'body shot')+', and each one takes puff.');
    /* who they are up against, once */if(c.style&&left>0)add('style',last?0:67,c.style,'That\'s how they like to fight.');
    if(e.rec-p.rec>=.2&&foe.dm<me.dm)add('rec',57,'They get a lot back on that stool. When you hurt them, finish it before the bell.','They recover better than you do.');
    /* what they are giving away */
    if(e.wr>p.wr+.12)add('blown',54+(e.wr-p.wr)*90,'They\'re blowing. Push the pace and make them work.','They have less left in the tank than you.');
    if(foe.soft>=3)add('theysoft',55+foe.soft*3,'They\'ve punched themselves out. Wait for the slow ones, then go.',n(foe.soft,'punch').replace('punchs','punches')+' of theirs had nothing on them.');
    if(foe.dk>=5&&me.ul===0)add('ducker',57+foe.dk,'They duck a lot. Hold for an uppercut and let it go as they dip.','They went down '+foe.dk+' times and you haven\'t landed an uppercut.');
    if(foe.rope>=7)add('trap',46+foe.rope*2,'Keep them on those ropes, but take a breath between bursts.','They had their back to them for '+Math.round(foe.rope)+' seconds.');
    if(foe.ut>=3&&foe.ul<=1)add('loads',52+foe.ut*3,'They keep winding up. A quick jab every time and they\'ll never land one.','They threw '+n(foe.ut,'uppercut')+' and landed '+(foe.ul||'none')+'.');
    /* what is working */
    if(me.cl>=2)add('gcounter',44+me.cl*4,'Those counters are lovely. Same again: duck, then punch.','You landed '+n(me.cl,'counter')+'.');
    if(me.st>=2)add('gstop',42+me.st*4,'Good, you\'re stopping their big ones. Keep that jab ready.','You stopped '+n(me.st,'wind-up')+'.');
    if(me.ul>=2)add('gupper',42+me.ul*4,'The uppercut\'s landing. Keep picking your moment.','You landed '+n(me.ul,'uppercut')+'.');
    if(T>=8&&acc>=60)add('gacc',40+acc/6,'Clean work. Keep picking them like that.','You landed '+acc+'% of what you threw.');
    add('go',30,H>=FH?'That\'s your kind of round. Same again.':'Jab first, then duck. Don\'t stand still in front of them.','You landed '+H+', they landed '+FH+'.');
    L.sort((a,b)=>b.v-a.v);const out=[L[0]],good=k=>k[0]==='g';for(const x of L.slice(1))if(out.length<2&&x.k!=='go'&&good(x.k)!==good(out[0].k)||out.length<2&&!good(x.k)&&x.k!=='go')out.push(x);return out}
  /* after the fight: what went well, and what to work on */
  function verdict(me,foe,won){const T=thrown(me),FT=thrown(foe),G=[],B=[],a=(L,v,t)=>L.push([v,t]);
    a(G,me.cl*4,'Your counters: '+n(me.cl,'clean one')+' after a slip.');a(G,me.st*5,'You jabbed them out of '+n(me.st,'big punch').replace('punchs','punches')+'.');a(G,me.ul*4,'You landed '+n(me.ul,'uppercut')+' out of '+me.ut+'.');a(G,me.kd*14,'You put them down '+(me.kd===1?'once':me.kd===2?'twice':me.kd+' times')+'.');if(T>12)a(G,Math.max(0,pc(landed(me),T)-45)*.7,'You landed '+pc(landed(me),T)+'% of what you threw.');a(G,me.sp*2,'You slipped '+n(me.sp,'jab')+'.');a(G,1,won?'You found a way.':'You kept coming.');
    a(B,me.cut*6,'You were stopped winding up '+n(me.cut,'time')+'. Save the uppercut for when they duck or miss.');a(B,me.low*8,'You were caught ducking '+(me.low===1?'once':me.low+' times')+'. Duck late and come straight back up.');a(B,me.soft*2.6,n(me.soft,'punch').replace('punchs','punches')+' came when you were out of puff. Shorter bursts, or train your stamina.');a(B,Math.max(0,me.air-T*.15)*2.4,n(me.air,'punch').replace('punchs','punches')+' hit nothing. Step in first.');a(B,Math.max(0,foe.jl-me.sp*2)*1.2,'They landed '+n(foe.jl,'jab')+' and you slipped '+(me.sp||'none')+'. Duck more.');a(B,me.sp>=4?(me.sp-me.cl)*2.4:0,'You slipped '+me.sp+' but only countered '+me.cl+'. Punch straight after the duck.');a(B,Math.max(0,me.rope-8)*1.3,Math.round(me.rope)+' seconds on the ropes. Step off sooner.');a(B,foe.ul*3.4-me.low*3,'They landed '+n(foe.ul,'uppercut')+'. Jab when their glove drops back.');a(B,FT>T*1.6?14:0,'They threw '+FT+' punches to your '+T+'. Work more.');a(B,1,'Nothing much to fix. Try a harder level.');
    const top=L=>L.sort((x,y)=>y[0]-x[0])[0][1];return[top(G),top(B)]}
  const cap=s=>s.charAt(0).toUpperCase()+s.slice(1),row=(t,x,y,X,Y,more=1)=>`<b class="${more*(x-y)>0?'w':''}">${X??x}</b><span>${t}</span><b class="${more*(y-x)>0?'w':''}">${Y??y}</b>`;
  /* the numbers side by side; ga, gb are the glove colours */
  function table(a,b,full,back){const T=thrown,H=landed,of=(l,t)=>`${l}<i>/${t}</i>`,R=[row('Punches landed',H(a),H(b),of(H(a),T(a)),of(H(b),T(b))),row('Accuracy',pc(H(a),T(a)),pc(H(b),T(b)),pc(H(a),T(a))+'%',pc(H(b),T(b))+'%'),row('Jabs',a.jl,b.jl,of(a.jl,a.jt),of(b.jl,b.jt)),row('Uppercuts',a.ul,b.ul,of(a.ul,a.ut),of(b.ul,b.ut)),row('Body shots',a.bl,b.bl,of(a.bl,a.bt),of(b.bl,b.bt)),row('Counters',a.cl,b.cl),row('Slipped',a.sp,b.sp),row('Damage',Math.round(a.dm),Math.round(b.dm))];
    if(full)R.push(row('Hardest punch',a.bd,b.bd,Math.round(a.bd),Math.round(b.bd)),row('Wind-ups stopped',a.st,b.st));if(full||a.kd||b.kd)R.push(row('Knockdowns',a.kd,b.kd));if(back)R.push(row('Health back',back[0],back[1],'+'+Math.round(back[0]),'+'+Math.round(back[1])));return`<div class="bxt">${R.join('')}</div>`}
  /* points round by round. rs is the running score at the end of each */
  function rounds(rs,ko){if(rs.length<2)return'';let a=0,b=0;return`<div class="bxr">${rs.map((r,i)=>{const x=r[0]-a,y=r[1]-b;a=r[0];b=r[1];return`<div class="${ko>=0&&i===rs.length-1?ko?'r':'l':x>y?'l':y>x?'r':''}"><small>${i<rs.length?'Round '+(i+1):''}</small><b>${ko>=0&&i===rs.length-1?'KO':x+' – '+y}</b></div>`}).join('')}</div>`}
  return{KEYS,fresh,sum,thrown,landed,advise,verdict,table,rounds,cap}})();
