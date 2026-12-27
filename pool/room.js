/* The Cue Room: Pool's shop. The stage at the top is a real corner of a table, played with the real physics, wearing whatever is being tried on (PV). */
const TABS=[['set','Sets'],['cue','Cues'],['cloth','Cloths'],['rail','Tables'],['ball','Balls'],['white','Whites'],['trail','Trails'],['pot','Pots'],['floor','Floors']];
const NEED={cup:['Win the Back Room Cup',()=>[Math.min(1,RC.cups),1]],tricks:['Do all twelve trick shots',()=>[Object.keys(RC.tk).length,12]],hard:['Beat the computer on Hard three times',()=>[Math.min(3,RC.lv.hard[0]),3]],streak:['Win five in a row against the computer',()=>[Math.min(5,RC.bs),5]]};
const earned=it=>{const q=it.need&&NEED[it.need][1]();return!q||q[0]>=q[1]};
const has=(p,id)=>{const it=CAT[p][id];return!!it&&(it.need?earned(it):!it.c||!!BAG.own[p+'.'+id])};
const PARTL=Object.keys(CAT),ALL=PARTL.flatMap(p=>Object.keys(CAT[p]).map(id=>[p,id]));
/* one thing a day, a third off */
const dealOf=()=>{const d=new Date(),n=d.getFullYear()*372+d.getMonth()*31+d.getDate(),L=ALL.filter(([p,i])=>CAT[p][i].c>=500);let q=n*48271%2147483647;q=q*48271%2147483647;return L[q%L.length]};
const costOf=(p,id)=>{if(p==='set'){let t=0;const l=SETS[id].l;for(const k in l)if(!has(k,l[k]))t+=CAT[k][l[k]].c;return Math.round(t*.75/10)*10}const d=dealOf(),c=CAT[p][id].c;return d[0]===p&&d[1]===id?Math.round(c*.67/10)*10:c};
const RM={tab:'set',sel:null,fil:'all',t:0,B:null,view:null,live:null};
const wearing=(p,id)=>p==='set'?Object.keys(SETS[id].l).every(k=>BAG[k]===SETS[id].l[k]):BAG[p]===id;
const items=p=>p==='set'?SETS:CAT[p],gotIt=(p,id)=>p==='set'?Object.keys(SETS[id].l).every(k=>has(k,SETS[id].l[k])):has(p,id);

/* paint with another view of the table: swaps the page's drawing state for this one, and back */
function withView(v,fn){const k=[S,OX,OY,DPR,VR,LS,ctx,TBL,SPR,FX,moving,CSP];S=v.S;OX=v.OX;OY=v.OY;DPR=v.DPR;VR=v.VR;LS=v.LS;ctx=v.ctx;TBL=v.TBL||null;SPR=v.SPR||{};FX=v.FX||[];CSP=v.CSP||{};
  try{fn()}finally{v.TBL=TBL;v.SPR=SPR;v.FX=FX;v.CSP=CSP;[S,OX,OY,DPR,VR,LS,ctx,TBL,SPR,FX,moving,CSP]=k}}
function roomOpen(){if(!RM.sel)RM.sel=RM.tab==='set'?'gent':BAG[RM.tab];const d=dealOf(),it=CAT[d[0]][d[1]],mine=ALL.filter(q=>has(...q)).length,o=$('#ov');o.dataset.v='shop';
  o.innerHTML=`<div class="room" role="dialog" aria-modal="true" aria-label="The Cue Room"><div class="rtop"><button class="alt" data-a="shopback">Back</button><h2>The Cue Room</h2><span class="ch"><i></i><b id="rBal"></b></span></div>
  <div class="rL"><div class="rst"><canvas id="rCv" aria-hidden="true"></canvas><div class="kp"><canvas id="rKp" width="76" height="90" aria-hidden="true"></canvas><p id="rSay"></p></div></div><div class="rinf" id="rInf"></div></div>
  <div class="rR"><div class="rtabs" role="tablist">${TABS.map(([v,t])=>`<button role="tab" data-rt="${v}">${t}</button>`).join('')}</div>
  <div class="rfil">${[['all','Everything'],['mine','Mine'],['can','I can afford']].map(([v,t])=>`<button data-rf="${v}">${t}</button>`).join('')}<span id="rCnt">${mine} of ${ALL.length} collected</span></div>
  <div class="rgrid" id="rGrid"></div></div>
  <button class="deal" data-deal="1"><canvas width="120" height="84" id="rDeal"></canvas><span><small>Today only, a third off</small><b>${it.n}</b></span><em>${has(...d)?'Yours':`<s>${fmt(it.c)}</s> ${fmt(costOf(...d))}`}</em></button></div>`;
  thumb($('#rDeal'),...d);RM.live=window.EGPEOPLE?EGPEOPLE.live($('#rKp'),$('#rSay')):null;RM.view=null;roomGrid();roomPick(RM.sel,true)}
function roomGrid(){const p=RM.tab,L=items(p),g=$('#rGrid');for(const b of document.querySelectorAll('[data-rt]'))b.setAttribute('aria-selected',b.dataset.rt===p);for(const b of document.querySelectorAll('[data-rf]'))b.setAttribute('aria-pressed',b.dataset.rf===RM.fil);
  const bal=chips(),ids=Object.keys(L).filter(id=>RM.fil==='mine'?gotIt(p,id):RM.fil==='can'?!gotIt(p,id)&&!L[id].need&&costOf(p,id)<=bal:true);
  g.innerHTML=ids.map(id=>{const it=L[id],own=gotIt(p,id),q=p==='set'?2:it.q;return`<button data-ri="${id}" style="--q:${RCOL[q]}" aria-label="${it.n}"><canvas width="168" height="118"></canvas><b>${it.n}</b><small>${wearing(p,id)?'✓ In use':own?'Yours':it.need?'🔒 Earn it':`<i></i>${fmt(costOf(p,id))}`}</small></button>`}).join('')||`<p class="none">${RM.fil==='mine'?'Nothing here yet.':'Nothing new here for your chips just now.'}</p>`;
  g.scrollTop=0;for(const b of g.querySelectorAll('[data-ri]')){b.classList.toggle('mine',gotIt(p,b.dataset.ri));thumb(b.firstChild,p,b.dataset.ri)}}
function roomPick(id,first){const p=RM.tab;RM.sel=id;PV=p==='set'?{...SETS[id].l}:{[p]:id};RM.t=0;RM.B=null;if(RM.view)RM.view.FX=[];for(const b of document.querySelectorAll('[data-ri]'))b.classList.toggle('sel',b.dataset.ri===id);
  const it=items(p)[id],set=p==='set',own=gotIt(p,id),use=wearing(p,id),bal=chips(),cost=costOf(p,id),deal=!set&&dealOf()[0]===p&&dealOf()[1]===id&&!own,nd=!set&&it.need&&!own?NEED[it.need]:null,pr=nd&&nd[1](),short=!own&&!nd&&bal<cost;$('#rBal').textContent=fmt(bal);
  $('#rInf').innerHTML=`<div class="rn"><b>${it.n}</b><span class="rq" style="--q:${RCOL[set?2:it.q]}">${set?'Full set':RARE[it.q]}</span></div>
  ${set?`<div class="rset">${Object.keys(it.l).map(k=>`<span class="${has(k,it.l[k])?'y':''}">${has(k,it.l[k])?'✓ ':''}${CAT[k][it.l[k]].n}</span>`).join('')}</div>`:''}
  ${nd?`<div class="rprog"><span>${nd[0]}</span><i><s style="width:${pr[0]/pr[1]*100}%"></s></i><b>${pr[0]} of ${pr[1]}</b></div>`:short?`<div class="rprog"><span>Saving up</span><i><s style="width:${bal/cost*100}%"></s></i><b>${fmt(cost-bal)} to go</b></div>`:''}
  <div class="rbtn"><button class="go two" data-a="buy" ${use||nd||short?'disabled':''}>${use?'In use':own?'Use it':nd?'Not yet':`${set?'Buy the set':'Buy'} · ${fmt(cost)}${set||deal?` <s>${fmt(set?Object.keys(it.l).reduce((n,k)=>n+(has(k,it.l[k])?0:CAT[k][it.l[k]].c),0):it.c)}</s>`:''}`}</button><button class="alt" data-a="tryit">Try it out</button></div>`;
  hush();if(RM.live){const hi=first&&!RM.met;RM.met=1;RM.live.set('roller',hi?'Welcome to the Cue Room. Touch anything. Buy most of it.':it.d,own?'h':'n')}else $('#rSay').textContent=it.d}
/* what the keeper says goes away after a while, so the shot can be seen */
function hush(){const e=$('#rSay');e.classList.remove('q');clearTimeout(RM.q);RM.q=setTimeout(()=>e.classList.add('q'),4200)}
function roomBuy(){const p=RM.tab,id=RM.sel,it=items(p)[id],set=p==='set';if(!gotIt(p,id)){if(it.need)return;const c=costOf(p,id);if(chips()<c)return;EGS.adjust(-c);if(set)for(const k in it.l){if(!has(k,it.l[k]))BAG.own[k+'.'+it.l[k]]=1}else BAG.own[p+'.'+id]=1;RG.sfx('fanfare');RG.buzz(30);RM.party=1.6;if(ALL.filter(q=>CAT[q[0]][q[1]].c&&has(...q)).length>=20)ach('kit')}else RG.sfx('coin');
  if(set)Object.assign(BAG,it.l);else BAG[p]=id;sv('bag',BAG);newLook();const top=$('#rGrid').scrollTop;roomGrid();$('#rGrid').scrollTop=top;roomPick(id);$('#rCnt').textContent=`${ALL.filter(q=>has(...q)).length} of ${ALL.length} collected`;hush();if(RM.live)RM.live.set('roller',['A fine choice. My finest, in fact.','Suits you. Everything here suits everybody.','No refunds. That is not a threat, just a policy.','You have taste. And now slightly less money.'][Math.random()*4|0],'h')}
const roomShut=()=>{PV=null;RM.view=null;if(RM.live)RM.live.stop();RM.live=null;newLook()};

/* the stage */
function roomFrame(dt){const c=$('#rCv');if(!c)return;const r=c.getBoundingClientRect();if(!r.width)return;const d=Math.min(2,devicePixelRatio||1);let v=RM.view;
  if(!v||v.VR.width!==r.width||v.VR.height!==r.height){c.width=Math.round(r.width*d);c.height=Math.round(r.height*d);const s=Math.max(r.width/50,r.height/28);v=RM.view={S:s,OX:7.4*s,OY:7.2*s,DPR:d,VR:{width:r.width,height:r.height},LS:true,ctx:c.getContext('2d'),FX:[]}}
  RM.t+=dt;if(RM.party>0)RM.party-=dt;const W=r.width,H=r.height;
  withView(v,()=>{const g=ctx,k=COL();moving=true;g.setTransform(DPR,0,0,DPR,0,0);const fk=lookOf('floor').n;if(!v.fl||v.fk!==fk){v.fk=fk;v.fl=document.createElement('canvas');v.fl.width=c.width;v.fl.height=c.height;const f=v.fl.getContext('2d');f.scale(d,d);paintFloor(f,lookOf('floor'),W,H,.8)}g.drawImage(v.fl,0,0,W,H);
    if(RM.tab==='cue'){closeUp(g,k,W,H);return}
    const key=tableKey(k);if(!TBL||TBL.key!==key){TBL=paintTable(H,W,k);TBL.key=key}g.save();g.translate(W,0);g.rotate(Math.PI/2);g.drawImage(TBL,0,0,H,W);g.restore();
    /* the same shot over and over: draw back, hit, pot, admire */const T=4.2;if(!RM.B||RM.t>T){RM.t=0;const b=(id,q,x,y)=>({id,c:q,x,y,vx:0,vy:0,rx:0,ry:0,s:0,in:false});RM.B=[b(0,'white',12.8,24.2),b(1,'red',6.5,12),b(2,'yel',16.5,12.5),b(3,'black',13.6,14.8),b(4,'yel',3,33),b(5,'red',18.5,38)];RM.hit=false;RM.acc=0;RM.f=[];falls=[]}
    const B=RM.B,a=Math.atan2(12-24.2,6.5-12.8),pull=Math.min(1,Math.max(0,(RM.t-.35)/.7));let back=2.2+pull*pull*(3-2*pull)*7,al=1;
    if(RM.t>1.15){if(!RM.hit){RM.hit=true;strikeBall(B[0],a,.24,0,-.12);RM.at={x:B[0].x,y:B[0].y};RG.prefs.sfx}RM.acc+=dt;const on={hit(){},rail(){},pot(q,i){RM.f.push({c:q.c,id:q.id,x:q.x,y:q.y,i,t:0,o:q.o});potBurst(i)}};while(RM.acc>=TICK){RM.acc-=TICK;tick(B,on)}trailStep(B[0],dt);for(const q of B)if(!q.in)roll(q,dt);al=Math.max(0,1-(RM.t-1.15)*2.4);back=1.2}
    fxStep(dt);for(const q of RM.f)q.t+=dt;RM.f=RM.f.filter(q=>q.t<.26);paintFalls(k,RM.f);paintShadows(B,1);fxPaint(g);for(const q of B)if(!q.in)drawBall(k,q,q.dx,q.dy,1,1);if(al>0)paintStick(RM.hit?RM.at:B[0],a,back,lookOf('cue'),al);
    if(RM.party>0&&Math.random()<.7){const q=POTS.confetti;spark(q,3+Math.random()*16,Math.random()*42,(Math.random()-.5)*20,(Math.random()-.5)*20)}})}
/* a cue is long and thin, so it gets the whole of it and a slow walk along the best bit under a glass */
function closeUp(g,k,W,H){const q=lookOf('cloth'),z=g.createRadialGradient(W*.4,H*.3,10,W/2,H/2,W*.7);z.addColorStop(0,shadeK(k.cloth,1.2));z.addColorStop(1,k.cloth2);g.fillStyle=z;g.fillRect(0,0,W,H);weave(g,q,0,0,W,H,8);const cu=lookOf('cue'),t=RM.t;
  const one=(x,y,u,a)=>{const n=cueSprite(cu,u);g.save();g.translate(x,y);g.rotate(a);g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.moveTo(0,u*.5);g.lineTo(-48*u,u*.8);g.lineTo(-48*u,u*2.1);g.lineTo(0,u*1);g.fill();g.drawImage(n.c,-n.x,-n.y,n.w,n.h);g.restore()};
  one(W*.965,H*.2,W*.93/49,.0);const u=Math.min(30,H*.115),m=(Math.sin(t*.45-1.4)+1)/2,x=W*.5+u*(27+m*19);one(x,H*.6,u,-.02);
  /* a shine that runs along it */const s=(t*.5%1.6)*W*1.2-W*.2,h=g.createLinearGradient(s,0,s+60,30);h.addColorStop(0,'transparent');h.addColorStop(.5,'rgba(255,255,255,.13)');h.addColorStop(1,'transparent');g.fillStyle=h;g.fillRect(0,0,W,H);
  if(RM.party>0){const q=POTS.confetti;if(Math.random()<.7)spark(q,2+Math.random()*16,Math.random()*42,(Math.random()-.5)*20,(Math.random()-.5)*20)}fxStep(1/60);fxPaint(g)}
/* the little pictures */
function thumb(cv2,p,id){const g=cv2.getContext('2d'),W=168,H=118;if(cv2.width!==W)g.scale(cv2.width/W,cv2.height/H);const old=PV;PV=p==='set'?{...SETS[id].l}:{[p]:id};
  const v={S:12,OX:0,OY:0,DPR:1,VR:{width:W,height:H},LS:true,ctx:g,FX:[]},balls3=(L,s)=>{S=s;LS=false;const k=COL();for(const[c2,x,y]of L){const q={id:3,c:c2,x:0,y:0,rx:0,ry:0};if(c2==='white'||c2==='black')q.o=null;g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.arc(x+R*s*.25,y+R*s*.35,R*s,0,7);g.fill();drawBall(k,q,x,y,1,1)}};
  withView(v,()=>{const k=COL(),bg=(a,b)=>{const z=g.createRadialGradient(W*.4,H*.3,5,W/2,H/2,W*.65);z.addColorStop(0,a);z.addColorStop(1,b);g.fillStyle=z;g.fillRect(0,0,W,H)},corner=(s,ox,oy)=>{S=s;OX=ox*s;OY=oy*s;const t=paintTable(H,W,k);g.save();g.translate(W,0);g.rotate(Math.PI/2);g.drawImage(t,0,0,H,W);g.restore()};
    if(p==='cue'){bg('#3a2a1e','#1c120c');const n=cueSprite(CUES[id],13);g.save();g.translate(W*.5,H*.52);g.rotate(-.42);g.fillStyle='rgba(0,0,0,.4)';g.fillRect(-240,6,480,14);g.drawImage(n.c,-n.x+13*36.5,-n.y,n.w,n.h);g.restore()}
    if(p==='cloth'){S=5;bg(shadeK(k.cloth,1.18),k.cloth2);weave(g,CLOTHS[id],-20,id==='cup'||id==='pitch'||id==='grid'?-190:-30,250,id==='cup'||id==='pitch'||id==='grid'?500:500,5);balls3([['red',112,80],['white',60,62]],9)}
    if(p==='rail'){paintFloor(g,lookOf('floor'),W,H,.7);corner(8.4,7,6.4)}
    if(p==='ball'){bg(shadeK(k.cloth,1.15),k.cloth2);balls3([['red',46,52],['yel',98,46],['black',124,86],['yel',72,88]],16)}
    if(p==='white'){bg(shadeK(k.cloth,1.15),k.cloth2);balls3([['white',84,59]],30)}
    if(p==='trail'){bg(shadeK(k.cloth,1.1),k.cloth2);const q=TRAILS[id];S=11;OX=OY=0;if(q.k)for(let i=0;i<46*Math.max(.5,q.u/2);i++){const f=i/(46*Math.max(.5,q.u/2));spark(q,59/S+(Math.random()-.5)*(.6+f*1.8),(W-124+f*112)/S,0,0);const l=FX[FX.length-1];if(l)l.t=l.l*f*.85}fxPaint(g);FX=[];balls3([['white',124,59]],11)}
    if(p==='pot'){corner(9,5.4,5.4);const q=POTS[id];if(q.k){for(let i=0;i<q.u;i++){const a=Math.random()*6.28,r=1.5+Math.random()*8;spark(q,-.4+Math.cos(a)*r,-.4+Math.sin(a)*r,0,0);const l=FX[FX.length-1];if(l)l.t=l.l*r/12}if(q.w)FX.push({x:0,y:0,t:.18,l:.5,z:2,c:q.w,h:'wave',o:1,r:0,s:0})}fxPaint(g);FX=[]}
    if(p==='floor')paintFloor(g,FLOORS[id],W,H,1.1);
    if(p==='set'){paintFloor(g,lookOf('floor'),W,H,.6);corner(5.4,6.6,5.6);balls3([['red',88,58],['yel',66,84],['white',44,56]],5.4);const n=cueSprite(lookOf('cue'),5.4);g.save();g.translate(34,60);g.rotate(-.35);g.drawImage(n.c,-n.x,-n.y,n.w,n.h);g.restore()}});PV=old}

/* a go on a practice table with everything on. Nothing is bought */
function tryOut(){const keep=PV;const nm=items(RM.tab)[RM.sel].n;RM.back=true;if(RM.live)RM.live.stop();RM.live=null;RM.view=null;cfg.mode='try';over=null;turn=0;groups=[null,null];hints=0;live_=true;PV=keep;tryRack();close();newLook();say(`Trying out ${nm}. Menu takes you back to the shop.`)}
function tryRack(){const L=['red','yel','red','yel','red','black'];balls=[{id:0,x:TW/2,y:TL*.72,c:'white'}];L.forEach((c,i)=>{let x,y,n=0;do{x=6+Math.random()*(TW-12);y=8+Math.random()*(TL*.56)}while(n++<60&&balls.some(b=>Math.hypot(b.x-x,b.y-y)<5));balls.push({id:i+1,x,y,c})});balls=balls.map(b=>({...b,vx:0,vy:0,rx:0,ry:0,s:0,in:false}));fresh();const b=balls[1],c=cue();aim=aimV=Math.atan2(b.y-c.y,b.x-c.x)}
function tryJudge(){if(balls.filter(b=>b.id&&!b.in).length<2)tryRack();const c=cue();if(c.in){c.in=false;c.x=TW/2;c.y=TL*.78;c.vx=c.vy=c.rx=c.ry=c.s=0;nudgeFree(c)}render()}
$('#ov').addEventListener('click',e=>{const q=s=>e.target.closest(s);let b;if(ov!=='shop')return;
  if(b=q('[data-rt]')){RM.tab=b.dataset.rt;RM.sel=RM.tab==='set'?Object.keys(SETS).find(i=>wearing('set',i))||'gent':BAG[RM.tab];RG.sfx('click');roomGrid();roomPick(RM.sel);b.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})}
  else if(b=q('[data-rf]')){RM.fil=b.dataset.rf;RG.sfx('click');roomGrid();roomPick(RM.sel)}
  else if(b=q('[data-ri]')){RG.sfx('click');roomPick(b.dataset.ri)}
  else if(q('[data-deal]')){const d=dealOf();RM.tab=d[0];RM.fil='all';RG.sfx('click');roomGrid();roomPick(d[1]);const s=$('#rGrid .sel');s&&s.scrollIntoView({block:'nearest'})}});
