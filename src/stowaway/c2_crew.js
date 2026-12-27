/* Stowaway: who the crew are, what they remember, what they make of it and how they say it. No page code here:
   src/stowaway/sim.js plays whole games with it.
   Every bot keeps: track (where it has been), mem[j] (when and where it saw j), know (kills and duct trips it saw with its own eyes),
   sus[j] (how much it suspects j; about 2 is enough for a vote). Nothing is read from who really is the stowaway, except by the stowaways. */
/* bold: how soon they accuse. herd: how easily led. nose: how good their memory is. Each has some lines of their own */
const CAST=[
 {n:'Biscuit',job:'cook',bold:.4,herd:.7,nose:.6,L:{at:['I was in the {room}. Someone has to keep us fed. Well, someone has to keep me fed.','{room}! With a sandwich. The sandwich can confirm.'],no:['Me? I can\'t even kill a sourdough starter!','I cry at soup adverts. It wasn\'t me.'],agree:['That has the smell of old fish to it. I\'m with you.']}},
 {n:'Juno',job:'detective',bold:.8,herd:.15,nose:1,L:{at:['{room}, and I can walk you through every minute of it.'],acc:['I\'ve put it together. {who}.','Three facts, one name: {who}.'],ask:['{who}. Look at me. Where were you?','Simple question, {who}. Where were you?'],no:['Check my story. Please. I would.']}},
 {n:'Tank',job:'loader',bold:.7,herd:.4,nose:.5,L:{at:['{room}. Lifting.','{room}. Boxes don\'t move themselves.'],acc:['{who}. Out.','It\'s {who}. Done.'],no:['No.','If I did it you\'d have heard the thud.'],agree:['Yep. {who}.'],skip:['Not sure. Not voting.']}},
 {n:'Marlo',job:'pilot',bold:.5,herd:.3,nose:.7,L:{at:['Relax. I was in the {room}, being excellent.','{room}. Ask anyone with taste.'],no:['Darling, I\'d never do it in these boots.','Me? I\'m far too pretty for prison.'],acc:['I hate to be the one to say it. I don\'t, actually. {who}.']}},
 {n:'Pickle',job:'trainee',bold:.3,herd:.85,nose:.6,L:{at:['I was in the {room}! I think! Yes! {room}!','{room}, hiding. I mean working. Hiding while working.'],no:['WHAT? No! Why is everyone looking at me?','I didn\'t! I get scared of the toaster!'],agree:['Oh good, someone else said it first. {who}.'],find:['Oh no oh no oh no. {body} is in the {room}!']}},
 {n:'Dot',job:'navigator',bold:.6,herd:.2,nose:1,L:{at:['{room}. Arrived {ago} seconds ago. Give or take one.'],near:['{who}, {room}, about {ago} seconds before the alarm. I counted.'],acc:['The numbers say {who}. Numbers don\'t get upset, so please don\'t either.'],skip:['Not enough data. I\'m skipping.']}},
 {n:'Moss',job:'gardener',bold:.25,herd:.55,nose:.5,L:{at:['{room}, man. Just vibing with the pipes.','I was in the {room}. Or that was yesterday. No, today.'],no:['Whoa. I don\'t even kill weeds.'],skip:['Let\'s not throw anyone into space on a feeling, yeah?']}},
 {n:'Vex',job:'security',bold:.95,herd:.1,nose:.7,L:{at:['{room}. Watching. Always watching.'],acc:['I\'ve had my eye on {who} since we left port.','{who}. I knew it at breakfast.'],ask:['{who}! Whereabouts! Now!'],no:['If it was me, you\'d never have found the body.'],agree:['Finally. Yes. {who}.']}},
 {n:'Olive',job:'medic',bold:.35,herd:.45,nose:.8,L:{at:['I was in the {room}, love. Is everyone else all right?'],no:['I took an oath, sweetheart. It wasn\'t me.'],clear:['Leave {who} alone. We were together in the {room}.'],skip:['We could be about to hurt someone innocent. I\'ll skip.']}},
 {n:'Rocco',job:'mechanic',bold:.6,herd:.5,nose:.5,L:{at:['{room}. I was fixing something I may also have broken.'],no:['Mate, I can\'t finish a crossword, never mind a murder.'],acc:['My money\'s on {who}. I owe money to everyone else.'],agree:['Ha! I was going to say {who}!']}},
 {n:'Wren',job:'radio',bold:.3,herd:.4,nose:.9,L:{at:['{room}.','Um. {room}. The whole time.'],near:['I don\'t like saying it. {who} was in the {room}.'],no:['It wasn\'t me. I\'d tell you.'],skip:['I\'d rather skip.']}},
 {n:'Duke',job:'passenger',bold:.65,herd:.3,nose:.6,L:{at:['I was in the {room}, and I should like it noted that it is filthy.'],no:['How dare you. I have staff for that sort of thing.'],acc:['One doesn\'t like to point. {who}.','I say it was {who}, and I\'m rarely wrong.'],find:['I\'m afraid {body} has been rather murdered. {room}.']}},
 {n:'Bee',job:'courier',bold:.7,herd:.6,nose:.6,L:{at:['{room} then the corridor then the {room} again, I don\'t stop, I can\'t stop.'],acc:['OK so it\'s {who}, right? It\'s {who}. Vote vote vote.'],no:['No no no no no. Not me. Nope. Next.'],agree:['YES. {who}. Go go go.']}},
 {n:'Otis',job:'old hand',bold:.4,herd:.25,nose:.7,L:{at:['Forty years aboard, and I was in the {room} like every other day.'],acc:['Seen this before, on the old Marigold. It\'s the one you least like asking. {who}.'],no:['Son, I\'ve boots older than your accusation.'],skip:['On the Marigold we rushed a vote. Once.']}},
 {n:'Nell',job:'quartermaster',bold:.45,herd:.2,nose:.9,L:{at:['{room}. It\'s in the log, if anyone still reads the log.'],ask:['For the record, {who}: where were you?'],skip:['No proof, no vote. That\'s the rule.'],agree:['That matches what I have. {who}.']}},
 {n:'Zed',job:'signals',bold:.85,herd:.5,nose:.4,L:{at:['{room}. The walls hum in there. You all hear it, yes?'],acc:['{who} blinks too evenly. Think about it.','It\'s {who}, and it goes all the way to the top.'],no:['That\'s exactly what THEY want you to think.'],skip:['This vote is a distraction. I\'m sitting it out.']}}];
/* lines anyone can use. {who} the one spoken of, {body} the victim, {room}, {here} where the body was, {with} company, {ago} seconds */
const LINES={
 find:['I found {body}. The {room}. They\'re gone.','{body} is dead. I was walking through the {room} and there they were.','Everyone here? No, we aren\'t. {body} is on the floor of the {room}.','It\'s {body}. In the {room}. Still warm.','Stop what you\'re doing. Somebody got {body} in the {room}.'],
 alarm:['Sorry to pull you all in. Something is wrong and I want us to talk.','Nobody is dead yet. I\'d like to keep it that way.','I pressed it. I have a bad feeling and I\'m not sitting on it.'],
 alarmVent:['I pressed it because I just saw {who} climb out of a duct.'],alarmFollow:['I pressed it because {who} keeps following me.'],
 kill:['It was {who}! I watched it happen!','I SAW it. {who}. Right in front of me in the {room}.','No need to guess. {who} did it and I was standing there.','{who} just killed {body} in front of me. Please, please vote.'],
 vent:['{who} came out of a duct in the {room}. Who does that?','I saw {who} go into the ductwork in the {room}. With my own eyes.','Ask {who} about the duct in the {room}. Go on, ask.'],
 near:['I passed {who} in the {room} not long before.','{who} was in the {room}. I\'m only saying what I saw.','The last person I saw around the {room} was {who}.','{who} was right there in the {room}, about {ago} seconds before the alarm.','I don\'t want to point fingers, but {who} was in the {room}.'],
 leave:['I saw {who} walking away from the {here}, quickly.','{who} was heading out of the {here} when I got there.'],
 victim:['I last saw {body} in the {room}, alive and well, {ago} seconds before the alarm.','{body} was fine {ago} seconds before the alarm. I saw them in the {room}.'],
 victimWith:['Last time I saw {body}, {who} was with them.','{body} and {who} were together in the {room}. That\'s the last I saw of {body}.'],
 clear:['It isn\'t {who}. {who} was with me in the {room}.','{who} is fine. We were both in the {room}.','I can speak for {who}. Same room as me, nearly the whole time.'],
 at:['I was in the {room}.','{room}, doing my jobs.','I was in the {room} when the alarm went.','Me? {room}. Didn\'t see a thing.','Stuck in the {room} with a job that wouldn\'t finish.'],
 atWith:['I was in the {room} with {with}.','{with} can tell you, I was in the {room}.','{room}. {with} {were} there too.'],
 follow:['{who} has been following me about. Every room I go in.','Has anyone else noticed {who} hanging around people who are alone? I have.'],
 ask:['{who}, where were you?','You\'ve gone quiet, {who}. Where were you?','What about you, {who}?','{who}, talk us through it.'],
 askYou:['{who}, you were by the {here}. What were you doing?','What do you say to that, {who}?'],
 pass:['I walked through the {here}, yes. {body} was fine then.','I was in the {here}, I\'m not hiding it. I had a job there.','Yes, I was there. So was {body}, alive, when I left.'],
 no:['It wasn\'t me.','You\'ve got the wrong one, I promise.','That isn\'t true and you know it.','Vote me off and you\'ll still have a stowaway tomorrow.','I\'m telling you, it wasn\'t me.'],
 lie:['Hang on. I was in the {room} too, and I never saw you there, {who}.','You weren\'t in the {room}, {who}. I was.','That doesn\'t add up. I was in the {room}, {who}. Where were you standing?'],
 lieSeen:['You said the {room}, {who}. I saw you in the {here}.','Funny. You say {room}, but I walked past you in the {here}, {who}.'],
 lieYou:['That can\'t be right. {who} was with me.','No. I was with {who} the whole time. Why would you say that?'],
 back:['{who} is pointing very hard. Why is that?','Notice how quickly {who} had a name ready.','Funny that it\'s {who} doing the accusing.'],
 frame:['{who} was near the {here}. I saw them.','I\'m fairly sure {who} was in the {here}.','I don\'t trust {who}. They wouldn\'t look at me in the corridor.'],
 acc:['I think it\'s {who}.','{who}. That\'s who I\'m voting for.','It has to be {who}.','I\'m voting {who}. Tell me I\'m wrong.'],
 agree:['I think {who} too.','That fits. {who}.','I\'m with you on {who}.'],doubt:['What have you got on {who}, though?','I don\'t see it. {who} seems fine to me.','Is that all you have?'],
 thanks:['Thank you. At least somebody was paying attention.','What they said.'],
 skip:['Nobody saw anything? Then I\'m skipping.','I\'m not throwing someone into space for being quiet.','I\'ve nothing solid. Skip.'],
 must:['There aren\'t many of us left. We can\'t afford to skip.','If we skip this one we lose. Pick somebody.'],
 wrong:['We got {who} wrong last time. Let\'s be careful.','I still feel sick about {who}.'],right:['One down. Keep going.']};
/* what makes a trip different. Shown at the start; never the same twice running */
const TRIPS=[{k:'calm',n:'A quiet run',d:'Nothing odd about this trip. Nothing at all.'},{k:'dim',n:'Bad wiring',d:'The lights are low. You see less, and so does everyone.'},{k:'loud',n:'Rattling ducts',d:'When someone uses a duct, you hear which room.'},{k:'twice',n:'Two alarms',d:'You can call two emergency meetings.'},
 {k:'pairs',n:'Buddy system',d:'The crew walk about in pairs. Lone kills are rare, bold ones are not.'},{k:'jumpy',n:'Bad blood',d:'Nobody slept. The crew accuse sooner and vote quicker.'},{k:'short',n:'Short shift',d:'Fewer jobs to do. The stowaway has to hurry.'},{k:'storm',n:'Solar storm',d:'Things keep breaking, whoever is or isn\'t breaking them.'}];
/* how a computer stowaway plays */
const STYLES={hunter:{duct:.15,report:.05,sab:.15,risk:1.2,frame:.35},ducts:{duct:.9,report:.05,sab:.2,risk:.8,frame:.3},actor:{duct:.1,report:.55,sab:.15,risk:.7,frame:.75},breaker:{duct:.3,report:.1,sab:.9,risk:1,frame:.4}};
const LVL={easy:{lie:.35,thr:1.5,mem:.9,fog:1.1,mine:3.4},normal:{lie:.93,thr:1.5,mem:.6,fog:1.7,mine:2.2},hard:{lie:.95,thr:1.55,mem:.85,fog:.7,mine:1}};
/* ---- remembering ---- */
function visit(L,r,t){const l=L[L.length-1];if(l&&l.r===r&&t-l.b<3)l.b=t;else{L.push({r,a:t,b:t});if(L.length>14)L.shift()}}
function remember(p,q,t){visit(p.mem[q.i]||(p.mem[q.i]=[]),roomAt(q.x,q.y),t)}
const during=(L,a,b)=>(L||[]).filter(v=>v.b>=a&&v.a<=b),stay=(v,a,b)=>Math.max(.5,Math.min(v.b,b)-Math.max(v.a,a));
/* the room somebody spent longest in */
function longest(L,a,b,not){const S={};for(const v of during(L,a,b))if(!isHall(v.r)&&v.r!==not)S[v.r]=(S[v.r]||0)+stay(v,a,b);return Object.keys(S).sort((x,y)=>S[y]-S[x])[0]||null}
const share=(p,q,a,b)=>during(p.mem[q],a,b).reduce((s,v)=>s+stay(v,a,b),0)/Math.max(4,b-a);
/* ---- a meeting ---- */
const by=i=>G.ppl[i],living=()=>G.ppl.filter(p=>p.alive),bot=p=>p&&!p.me&&!p.rem;
let USED=[];
function speak(p,k,s={}){const c=CAST[p.cast],own=bot(p)&&c&&c.L[k]||[],all=(own.length&&Math.random()<.6?own:LINES[k]||own);let L=all.filter(x=>!USED.includes(x));if(!L.length)L=(LINES[k]||own).filter(x=>!USED.includes(x));if(!L.length)L=all;L=L.filter(x=>!/\{(\w+)\}/.test(x)||[...x.matchAll(/\{(\w+)\}/g)].every(m=>s[m[1]]!=null&&s[m[1]]!==''));if(!L.length)L=all;
  const t=L[Math.floor(Math.random()*L.length)];USED.push(t);if(USED.length>110)USED.shift();return t.replace(/\{(\w+)\}/g,(_,q)=>s[q]??'').replace(/\bin the (Bridge|Gun Deck)/g,'on the $1').replace(/^[a-z]/,x=>x.toUpperCase())}
const ago=(M,t)=>Math.max(5,Math.round((M.t-t)/5)*5);
/* start a meeting: work out what everybody thinks before anyone speaks */
function convene(rep,body){const t=G.t,M={t,rep:rep.i,body,lines:[],claims:[],n:G.meets=(G.meets||0)+1,room:body?body.room:null,v:body?body.i:null};let from=t-40;
  if(body){let last=-1;for(const p of living())if(!p.imp)for(const v of p.mem[body.i]||[])last=Math.max(last,v.b);from=clamp(last,t-55,t-8)}M.a=Math.max(G.lastMeet||0,from-4);
  for(const p of living()){if(!bot(p))continue;for(const q of living()){if(q===p)continue;let s=p.sus[q.i]*.8+(Math.random()-.5)*(G.me.imp?LVL[diff].mine/* you are the stowaway: easier crew are easier to fool */:LVL[diff].fog);
      if(p.know.some(k=>k.k==='kill'&&k.q===q.i))s+=9;if(p.know.some(k=>k.k==='vent'&&k.q===q.i&&!k.told))s+=5;
      if(body){const V=during(p.mem[q.i],M.a,t).filter(v=>v.r===body.room);const late=V.filter(v=>v.b>=from+1);if(V.length&&q!==rep)s+=late.length?1.5+.6*Math.min(1,stay(late[0],from,t)/8):.5;if(share(p,q.i,M.a,t)>.55&&!V.length)s-=1.6;if(q===rep)s+=(CAST[p.cast]||{bold:.5}).bold>.75?.35:-.25}
      if((p.tail[q.i]||0)>13)s+=human(q)?.35:.7;p.sus[q.i]=clamp(s,-3,12)}}
  G.M=M;chatter(M);return M}
const trust=(l,s)=>l.i===s?1:clamp(1.05-Math.max(0,l.sus[s])*.3,.12,1.05);
const line=(M,p,k,s)=>{M.lines.push([p,speak(p,k,s)])};
/* somebody makes a claim, and everyone listening weighs it up */
function claim(M,p,c){c.p=p.i;M.claims.push(c);for(const l of living()){if(!bot(l)||l===p||l.i===c.q)continue;const T=trust(l,p.i),add=(i,v)=>{l.sus[i]=clamp(l.sus[i]+v,-3,12)};
    /* somebody I was with cannot have been there: the speaker is wrong, or lying */
    if((c.k==='saw'||c.k==='vent'||c.k==='kill'||c.k==='acc')&&!l.imp&&share(l,c.q,M.a,M.t)>.6){add(p.i,c.k==='acc'?.3:1.6);continue}
    if(c.k==='kill')add(c.q,3.6*T);else if(c.k==='vent')add(c.q,3*T);else if(c.k==='saw')add(c.q,1.15*T);else if(c.k==='acc')add(c.q,.5*T);else if(c.k==='clear')add(c.q,-1.3*T);else if(c.k==='lie')add(c.q,1.7*T);else if(c.k==='follow')add(c.q,(human(by(c.q))?.25:.6)*T)}}
/* where p says they were. The innocent say where they were longest; a stowaway makes something up, better on harder levels */
function whereabouts(M,p){if(!p.imp)return{r:longest(p.track,M.a,M.t),w:living().filter(q=>q!==p&&share(p,q.i,M.a,M.t)>.45).map(q=>q.i).slice(0,2)};
  const real=longest(p.track,M.a-15,M.t,M.room);if(real&&Math.random()<LVL[diff].lie)return{r:real,w:[]};return{r:pick(ROOMS.filter(r=>r[0]!==M.room))[0],w:[]}}
function alibi(M,p){const w=p.said&&p.said.m===M.n?p.said:Object.assign(whereabouts(M,p),{m:M.n});p.said=w;if(!w.r){line(M,p,'no');return}line(M,p,w.w.length?'atWith':'at',{room:w.r,with:w.w.map(i=>by(i).n).join(' and '),were:w.w.length>1?'were':'was',ago:ago(M,Math.max(M.a,(during(p.track,M.a,M.t).find(v=>v.r===w.r)||{a:M.a}).a))});claim(M,p,{k:'at',r:w.r});for(const i of w.w)claim(M,p,{k:'clear',q:i});check(M,p,w.r)}
/* does anyone know better? */
function check(M,p,r){if((M.lies||0)>1)return;const L=living().filter(l=>bot(l)&&l!==p&&!l.imp).sort(()=>Math.random()-.5);
  for(const l of L){if(M.room&&r!==M.room&&during(l.mem[p.i],M.a,M.t).some(v=>v.r===M.room)&&!(p.owned===M.n)){M.lies=(M.lies||0)+1;line(M,l,'lieSeen',{room:r,here:M.room,who:p.n});l.sus[p.i]+=1.2;claim(M,l,{k:'lie',q:p.i});return true}}
  for(const l of L){const mine=during(l.track,M.a,M.t).filter(v=>v.r===r).reduce((s,v)=>s+stay(v,M.a,M.t),0);if(mine>(M.t-M.a)*.5&&mine>7&&!during(l.mem[p.i],M.a-3,M.t).some(v=>v.r===r)){M.lies=(M.lies||0)+1;line(M,l,'lie',{room:r,who:p.n});l.sus[p.i]+=1.4;claim(M,l,{k:'lie',q:p.i});return true}}return false}
/* an accused bot answers */
function answer(M,q,k,from){if(!bot(q)||!q.alive||(q.ans||{}).m===M.n&&q.ans.k>1)return;q.ans={m:M.n,k:((q.ans||{}).m===M.n?q.ans.k:0)+1};
  if(k==='saw'&&!q.imp){q.owned=M.n;line(M,q,'pass',{here:M.room||'corridor',body:M.v!=null?by(M.v).n:'everyone'});return}
  if(Math.random()<(q.imp?STYLES[q.style].frame:.3)&&from&&q.ans.k===1){line(M,q,'back',{who:from.n});claim(M,q,{k:'acc',q:from.i});return}
  if(q.imp||Math.random()<.45){alibi(M,q)}else line(M,q,'no')}
function chatter(M){const rep=by(M.rep),done=new Set(),body=M.v!=null?by(M.v):null,B={body:body&&body.n,here:M.room};const tell=p=>done.add(p.i);
  if(bot(rep)){if(body){line(M,rep,'find',{...B,room:M.room})}else{const v=rep.know.find(k=>k.k==='vent'&&by(k.q).alive&&!k.told),f=G.ppl.find(q=>q.alive&&(rep.tail[q.i]||0)>13);if(v){v.told=1;line(M,rep,'alarmVent',{who:by(v.q).n,room:v.r});claim(M,rep,{k:'vent',q:v.q,r:v.r});tell(rep);answer(M,by(v.q),'vent',rep)}else if(f){line(M,rep,'alarmFollow',{who:f.n});claim(M,rep,{k:'follow',q:f.i});tell(rep);answer(M,f,'follow',rep)}else line(M,rep,'alarm')}}
  else M.lines.push([rep,body?`${body.n} is down. ${M.room[0].toUpperCase()+M.room.slice(1)}.`:'I called this meeting.']);
  if(G.outs&&G.outs.length&&G.outs[G.outs.length-1].m===M.n-1&&Math.random()<.45){const o=G.outs[G.outs.length-1],p=living().filter(p=>bot(p)&&p!==rep).sort(()=>Math.random()-.5)[0];if(p&&o.i>=0)line(M,p,by(o.i).imp?'right':'wrong',{who:by(o.i).n})}
  const L=living().filter(bot);
  /* what each has to say, most important first */
  const has=p=>{if(done.has(p.i))return null;const K=p.know.find(k=>k.k==='kill'&&by(k.q).alive);if(K&&!p.imp)return[9,'kill',K];const V=p.know.find(k=>k.k==='vent'&&by(k.q).alive&&!k.told);if(V&&!p.imp)return[8,'vent',V];
    if(p.imp){const S=STYLES[p.style],mate=q=>by(q).imp,hot=living().filter(q=>!q.imp&&q!==p&&!(q===rep)).sort((a,b)=>(p.sus[b.i]||0)-(p.sus[a.i]||0))[0];return hot&&Math.random()<S.frame?[4+Math.random()*2,'frame',{q:hot.i}]:[1+Math.random()*3,'at']}
    if(body){const near=living().filter(q=>q!==p&&q!==rep).map(q=>({q:q.i,v:during(p.mem[q.i],M.a,M.t).find(v=>v.r===M.room)})).filter(x=>x.v).sort((a,b)=>p.sus[b.q]-p.sus[a.q])[0];if(near&&Math.random()<.55+.4*LVL[diff].mem)return[6+Math.random(),'near',near];
      const seen=(p.mem[body.i]||[]).slice(-1)[0];if(seen&&M.t-seen.b<50){const w=living().find(q=>q!==p&&during(p.mem[q.i],seen.a,seen.b+2).some(v=>v.r===seen.r&&!isHall(seen.r))&&seen.r!=='Galley');return w&&w!==rep&&Math.random()<.7?[5+Math.random(),'victimWith',{q:w.i,v:seen}]:!isHall(seen.r)&&!M.told?(M.told=1,[3+Math.random()*2,'victim',{v:seen}]):[2+Math.random(),'at']}}
    const f=living().find(q=>(p.tail[q.i]||0)>13);if(f&&Math.random()<.6)return[3.5,'follow',{q:f.i}];return[1+Math.random()*2.5,'at']};
  const R=L.map(p=>[p,has(p)]).filter(x=>x[1]).sort((a,b)=>b[1][0]-a[1][0]);let said=0;
  for(const[p,[,k,x]]of R){if(done.has(p.i)||said>=(R.length>5?5:6))continue;said++;tell(p);const q=x&&x.q!=null?by(x.q):null;
    /* stand up for somebody already accused */
    const acc=M.claims.filter(c=>['saw','acc','vent','lie','follow'].includes(c.k)&&c.q!==p.i&&c.p!==p.i&&!p.imp&&share(p,c.q,M.a,M.t)>.55).pop();if(acc&&k!=='kill'&&k!=='vent'){const w=by(acc.q);line(M,p,'clear',{who:w.n,room:longest(p.track,M.a,M.t)||'corridor'});claim(M,p,{k:'clear',q:w.i});continue}
    if(k==='kill'){line(M,p,'kill',{...B,who:q.n,room:x.r});claim(M,p,{k,q:q.i});answer(M,q,k,p)}else if(k==='vent'){x.told=1;line(M,p,'vent',{who:q.n,room:x.r});claim(M,p,{k,q:q.i});answer(M,q,k,p)}
    else if(k==='near'){line(M,p,x.v.b<M.t-9&&Math.random()<.3?'leave':'near',{who:q.n,room:M.room,here:M.room,ago:ago(M,x.v.b)});claim(M,p,{k:'saw',q:q.i,r:M.room});bot(q)?answer(M,q,'saw',p):Math.random()<.8&&line(M,p,'askYou',{who:q.n,here:M.room})}
    else if(k==='victimWith'){line(M,p,k,{...B,who:q.n,room:x.v.r});claim(M,p,{k:'saw',q:q.i,r:x.v.r});bot(q)&&answer(M,q,'with',p)}else if(k==='victim')line(M,p,k,{...B,room:x.v.r,ago:ago(M,x.v.b)});
    else if(k==='follow'){line(M,p,k,{who:q.n});claim(M,p,{k,q:q.i});answer(M,q,k,p)}
    else if(k==='frame'){if(M.room){line(M,p,'frame',{who:q.n,here:M.room});claim(M,p,{k:'saw',q:q.i,r:M.room})}else{line(M,p,'follow',{who:q.n});claim(M,p,{k:'follow',q:q.i})}answer(M,q,'no',p)}else alibi(M,p)}
  /* someone presses the one who looks worst */
  const heat=i=>L.reduce((s,p)=>s+(p.i===i||p.imp?0:Math.max(0,p.sus[i])),0),S=living().filter(q=>!(q.ans||{}).m!==M.n).sort((a,b)=>heat(b.i)-heat(a.i));const asker=L.filter(p=>!p.imp).sort((a,b)=>CAST[b.cast].bold-CAST[a.cast].bold+Math.random()*.5-.25)[0];
  const quiet=S.find(q=>q!==asker&&bot(q)&&!(q.said&&q.said.m===M.n)&&heat(q.i)>.5);if(asker&&quiet&&!(M.lies>1)){line(M,asker,'ask',{who:quiet.n});alibi(M,quiet)}
  /* and one or two say how they will vote */
  const left=living().filter(p=>!p.imp).length-living().filter(p=>p.imp).length;const Z=L.filter(p=>!p.imp).map(p=>[p,fav(p)]).filter(x=>x[1]).sort((a,b)=>b[1].s-a[1].s);if(Z.length&&Z[0][1].s>=need(Z[0][0])+grace(Z[0][1].q)){const[p,f]=Z[0];line(M,p,'acc',{who:by(f.q).n});claim(M,p,{k:'acc',q:f.q});const m=L.find(l=>l!==p&&l.i!==f.q&&l.sus[f.q]>.9);if(m){line(M,m,'agree',{who:by(f.q).n})}}
  else if(left<=2&&asker)line(M,asker,'must');else{const s=L.filter(p=>!p.imp).sort((a,b)=>CAST[a.cast].bold-CAST[b.cast].bold)[0];if(s)line(M,s,'skip')}}
/* ---- the vote ---- */
const fav=p=>{let q=-1,s=-9;for(const o of living())if(o!==p&&p.sus[o.i]>s){s=p.sus[o.i];q=o.i}return q<0?null:{q,s}};
/* how sure this one has to be: less with bold crew, later meetings and few people left */
function need(p){const c=living().filter(q=>!q.imp).length,i=G.ppl.filter(q=>q.alive&&q.imp).length||1,b=(CAST[p.cast]||{bold:.5}).bold;let n=(LVL[diff].thr+(G.me.imp?{easy:.4,normal:.3,hard:0}[diff]:0))-(b-.5)*.9-Math.min(.5,(G.meets-1)*.12);if(G.trip==='jumpy')n-=.4;const w=G.me.imp?.5:1;if(c-i<=2)n-=.75*w;else if(c-i<=3)n-=.3*w;return Math.max(.35,n)}
/* a real person needs a little more against them, most of all when nobody has died yet: being thrown off for nothing is no fun */
const grace=q=>human(by(q))?(G.M&&!G.M.body&&G.meets<3?1.3:.45):0;
/* every computer crew member votes in turn, so they can be swayed by the ones before. given: votes already cast {voter:target} */
function ballot(given={}){const V={...given},T={};for(const v of Object.values(V))T[v]=(T[v]||0)+1;const lead=()=>Object.keys(T).map(Number).filter(i=>i>=0).sort((a,b)=>T[b]-T[a])[0];
  for(const p of living().filter(bot).sort(()=>Math.random()-.5)){let v=-1;const f=fav(p),l=lead(),herd=(CAST[p.cast]||{herd:.4}).herd;
    if(p.imp){const c=living().filter(q=>!q.imp).sort((a,b)=>(T[b.i]||0)*2+Math.max(0,p.sus[b.i])-(T[a.i]||0)*2-Math.max(0,p.sus[a.i]))[0];const heat=c?(T[c.i]||0)*2+Math.max(0,p.sus[c.i]):0;v=heat>1.2+(c?grace(c.i):0)?c.i:Math.random()<.35&&c&&!human(c)?c.i:-1;/* a stowaway drops a partner who is finished */if(diff!=='easy'&&l!=null&&by(l).imp&&l!==p.i&&T[l]>=3)v=l}
    else if(f&&f.s>=need(p)+grace(f.q))v=f.q;else if(l!=null&&l!==p.i&&p.sus[l]>.35+grace(l)*.6&&T[l]>=2&&Math.random()<herd)v=l;V[p.i]=v;T[v]=(T[v]||0)+1}return V}
function count(V){const T={};for(const v of Object.values(V))T[v]=(T[v]||0)+1;const L=Object.entries(T).sort((a,b)=>b[1]-a[1]);if(!L.length||+L[0][0]<0)return -1;if(L[1]&&L[1][1]===L[0][1])return -1;return +L[0][0]}
/* what the result tells everyone */
function learn(V,out){(G.outs=G.outs||[]).push({m:G.meets,i:out,v:{...V}});const M=G.M;if(out<0)return;const was=by(out).imp;for(const p of G.ppl){if(!bot(p)||!p.alive)continue;for(const q of living()){if(q===p)continue;const voted=V[q.i]===out;p.sus[q.i]+=was?(voted?-.7:.25):(voted?.12:0);for(const c of M?M.claims:[])if(c.p===q.i&&c.q===out)p.sus[q.i]+=was?(c.k==='clear'?1.2:-.8):(c.k==='saw'||c.k==='acc'||c.k==='lie'?.5:c.k==='vent'||c.k==='kill'?3.5:-.4)}}}
/* ---- you join in ----  kind: acc, saw, vent, clear, ask, at. Returns the new lines */
function remark(p,kind,q,M=G.M){const n=M.lines.length;const w=q==null?null:by(q),say=t=>M.lines.push([p,t]);p.talk=p.talk&&p.talk.m===M.n?p.talk:{m:M.n,n:0,a:0};p.talk.n++;const L=living().filter(l=>bot(l)&&l!==p&&l!==w).sort(()=>Math.random()-.5);
  if(kind==='at'){let r=longest(p.track,M.a,M.t,p.imp?M.room:null);if(!r)r=p.imp?pick(ROOMS.filter(x=>x[0]!==M.room))[0]:null;const W=p.imp?[]:L.filter(l=>share(l,p.i,M.a,M.t)>.4);say(r?`I was in the ${r}.`:'I was in the corridors, on my way between jobs.');if(r){claim(M,p,{k:'at',r});const ok=W[0];if(ok){line(M,ok,'clear',{who:p.n,room:r});claim(M,ok,{k:'clear',q:p.i})}else if(!check(M,p,r))for(const l of L)l.sus[p.i]-=.15}}
  else if(kind==='ask'){say(`Where were you, ${w.n}?`);if(bot(w)){if(w.said&&w.said.m===M.n&&w.said.r)M.lines.push([w,`I told you. ${w.said.r[0].toUpperCase()+w.said.r.slice(1)}.`]);else alibi(M,w)}}
  else if(kind==='clear'){say(`It isn't ${w.n}. We were together.`);claim(M,p,{k:'clear',q});const l=L.find(l=>!l.imp&&M.room&&during(l.mem[q],M.a,M.t).some(v=>v.r===M.room));if(l){line(M,l,'near',{who:w.n,room:M.room,ago:ago(M,M.t-10)});l.sus[p.i]+=.8;claim(M,l,{k:'saw',q,r:M.room})}else if(bot(w))line(M,w,'thanks')}
  else{p.talk.a++;const weak=p.talk.a>2;say(kind==='acc'?`I think it's ${w.n}.`:kind==='saw'?`I saw ${w.n} ${M.room?'by the body in the '+M.room:'acting strangely'}.`:`I saw ${w.n} use a duct.`);const l=L.find(l=>!l.imp&&share(l,q,M.a,M.t)>.6);if(!weak)claim(M,p,{k:kind,q,r:M.room});if(l&&kind!=='acc'){line(M,l,'lieYou',{who:w.n});l.sus[p.i]+=1.5;for(const o of L)if(o!==l)o.sus[p.i]+=.6;claim(M,l,{k:'clear',q})}else{if(bot(w))answer(M,w,kind,p);const a=L.find(l=>l.sus[q]>=need(l)-.2);if(a)line(M,a,'agree',{who:w.n});else if(L[0])line(M,L[0],'doubt',{who:w.n})}}
  return M.lines.slice(n)}
