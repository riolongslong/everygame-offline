/* =================== TITLE, NEW CAREER, HELP =================== */
function title(){document.body.classList.remove('wide');const has=hasSave();
  A.innerHTML=`<div class="titl"><canvas id="tcv"></canvas><div class="tw"><div class="logo">PROS<b>PECT</b></div><div class="sub it">Academy. College. The pros.</div></div>
    <div class="tb">${has?'<button class="gb full" id="cont" style="min-height:58px;font-size:26px">Continue career</button>':''}<button class="gb ${has?'grey':''} full" id="newc" style="min-height:${has?50:62}px;font-size:${has?22:28}px">New career</button></div></div>`;
  const c=$('#tcv'),r=c.getBoundingClientRect();drawTitle(c,r.width,r.height);
  $('#newc').onclick=()=>{sfx('tap');if(has&&!confirm('Start a new career? Your saved one will be replaced.'))return;setup()};if(has)$('#cont').onclick=()=>{sfx('tap');if(loadSave())hub();else toast('That save could not be opened.')}}
/* a posed moment on the 3D court, copied into a flat picture: the title screen and the hub cover use it */
function sceneShot(c,w,h,o){const k=o.dpr||Math.min(2,devicePixelRatio||1);c.width=Math.round(w*k);c.height=Math.round(h*k);const g=c.getContext('2d');if(!init3D()){g.fillStyle='#1a1430';g.fillRect(0,0,c.width,c.height);return}
  const keep=[S,W,H,GFX.q,GFX.mode];freeFigs();GFX.q=2;applyGfx();W=w;H=h;R3.setPixelRatio(k);R3.setSize(w,h,false);cam.aspect=w/h;AR.rt.setSize(w*k*.5|0,h*k*.5|0);AR.floorU.uRes.value.set(w*k,h*k);
  const mk=(x,y,ot)=>person(x,y,Object.assign({yaw:Math.PI,zs:0},ot)),us={team:'us',kit:'#ff7a1a',trim:'#fff',code:'PRO'},th={team:'them',kit:'#1d4e89',trim:'#fff',code:'ELT'};
  S={home:{kit:'#3b2a6b',code:'PRO',name:'Prospect'},t:5,ph:'shot',net:-9,mates:[],defs:[],off:[],mode:'game',ball:{x:0,y:6,z:12}};
  const me=mk(.35,8.3,{...us,num:16,skin:SKINS[3],hair:HAIRS[0],band:'#fff',style:2,z:2.75,zs:2.75,shoot:.72,shotK:'dunk',dunkTy:1,yaw:Math.PI-.05,pos:'SF',isMe:false}),df=mk(-1.9,6.7,{...th,num:7,skin:SKINS[1],hair:HAIRS[2],def:true,contest:true,z:1.5,zs:1.5,yaw:.75,pos:'PF'});
  const all=[me,df,mk(-10,9,{...us,num:3,skin:SKINS[4],hair:HAIRS[4],vx:4,vy:-5,spd:6.4,yaw:2.4,pos:'SG'}),mk(-7.4,7,{...th,num:22,skin:SKINS[5],hair:HAIRS[0],def:true,yaw:-1.1,pos:'SG'}),mk(9.5,12,{...us,num:9,skin:SKINS[2],hair:HAIRS[1],yaw:-2.4,pos:'C'}),mk(7,9.5,{...th,num:30,skin:SKINS[3],hair:HAIRS[0],def:true,yaw:.9,pos:'C'})];
  Object.assign(S.ball,toWorld({...me,fig:{size:1}},dunkBall(1,.72)));S.me=me;dressArena(S.home,null,null);AR.crowdU.uC.value=.8;AR.crowdU.uT.value=1.3;AR.ring.visible=false;
  for(let i=0;i<30;i++)all.forEach(p=>{const f=figOf(p);if(p===me)f.look;posePlayer(p,f,.05,5+i*.0001)});AR.ball.position.set(S.ball.x,S.ball.z,S.ball.y);AR.ball.rotation.set(.5,.9,.3);setClock3D(3);blobs();
  setCam3(o.p,o.l,o.f);render3D();g.drawImage(R3.domElement,0,0,c.width,c.height);freeFigs();[S,W,H,GFX.q,GFX.mode]=keep;applyGfx()}
function drawTitle(c,w,h){h>w?sceneShot(c,w,h,{p:[-7.5,3.2,20],l:[.2,8.1,6.5],f:56}):sceneShot(c,w,h,{p:[-9,3,20],l:[.2,9.4,6.5],f:50})}
/* a head-and-shoulders photo of you for the hub, taken once per look and kit */
const FACE={},STYLES=['Buzz','Short','High top','Afro','Bun','Bald'];
const portrait=()=>portraitOf(G.look,myClub().kit,myClub().code,G.num,G.pos,0);
function portraitOf(look,kit,code,num,pos,full){const key=JSON.stringify(look)+kit+num+pos+full;if(FACE[key]!==undefined)return FACE[key];if(!init3D())return FACE[key]=null;
  const keep=[S,W,H],c=document.createElement('canvas');c.width=240;c.height=full?360:240;freeFigs();const p=person(0,20,{team:'us',kit,trim:light(kit)?'#111':'#fff',code,num,isMe:true,look,skin:look.skin,hair:look.hair,band:look.band,shoe:look.shoe||'#111',pos,yaw:full?.35:.25,zs:0});
  S={t:9,ph:'x',mates:[],defs:[],off:[],me:p,ball:{x:1,y:40,z:6},net:-9};W=240;H=c.height;const f=figOf(p);for(let i=0;i<20;i++)posePlayer(p,f,.05,9);const bg=scene.background,vis=[AR.far,AR.near,AR.rig,AR.floor].map(o=>o.visible),hid=AR.mir.children.filter(o=>o!==f.root&&o.visible);hid.forEach(o=>o.visible=false);
  R3.setPixelRatio(1);R3.setSize(240,c.height,false);cam.aspect=240/c.height;full?setCam3([.4,4.2,36],[0,3.42,20],27):setCam3([.55,6,25.2],[0,5.62,20],24);[AR.far,AR.near,AR.rig,AR.floor].forEach(o=>o.visible=false);AR.ring.visible=false;AR.ball.visible=false;scene.background=new T3.Color('#2b2440');R3.render(scene,cam);c.getContext('2d').drawImage(R3.domElement,0,0);
  hid.forEach(o=>o.visible=true);scene.background=bg;AR.ball.visible=true;[AR.far,AR.near,AR.rig,AR.floor].forEach((o,i)=>o.visible=vis[i]);freeFigs();[S,W,H]=keep;return FACE[key]=c.toDataURL('image/webp',.9)}
let draft=null;
function setup(){draft=draft||{name:(localStorage.getItem('eg.name')||'').slice(0,20),pos:'PG',lvl:'normal',skin:SKINS[2],hair:HAIRS[0],band:'',style:1};
  A.innerHTML=`<div class="setup"><div class="ttl it">Create your prospect</div>
    <label class="k" for="nm">Your name</label><input id="nm" type="text" maxlength="20" value="${esc(draft.name)}" placeholder="e.g. Jordan Okafor" autocomplete="off">
    <label class="k">Position</label><div class="poscard" id="ps">${Object.entries(POS).map(([k,v])=>`<button data-v="${k}" aria-pressed="${draft.pos===k}"><b>${k}</b>${v.n}<br><small>${v.d}</small></button>`).join('')}</div>
    <label class="k">Look</label><div class="lookw"><img id="pv" alt="Your player" src="${portraitOf({skin:draft.skin,hair:draft.hair,band:draft.band,style:draft.style??1},'#ff7a1a','PRO',7,draft.pos,1)||''}"><div><div class="row" style="flex-wrap:wrap;gap:6px" id="lk">${SKINS.map(c=>`<button class="hb" data-s="${c}" aria-label="Skin tone" aria-pressed="${draft.skin===c}" style="background:${c};width:36px;${draft.skin===c?'border-color:#ff8a2a':''}"></button>`).join('')}<span style="width:8px"></span>${HAIRS.map(c=>`<button class="hb" data-h="${c}" aria-label="Hair colour" style="background:${c};width:36px;${draft.hair===c?'border-color:#ff8a2a':''}"></button>`).join('')}<button class="hb" id="band" aria-pressed="${!!draft.band}" style="${draft.band?'border-color:#ff8a2a':''}">Headband</button></div>
    <div id="hs">${STYLES.map((n,i)=>`<button class="gb sm ${(draft.style??1)===i?'':'dk'}" data-hs="${i}">${n}</button>`).join('')}</div></div></div>
    <label class="k" for="acd">Academy</label><select id="acd">${NAMES.teams[0].map((t,i)=>`<option value="${i}" ${draft.club===i?'selected':''}>${esc(t[1])} · ${t[5]>=47?'title contender':t[5]>=43?'solid side':'more minutes for you'}</option>`).join('')}</select>
    <label class="k">Difficulty</label><div class="seg" id="lv">${Object.entries(LEVEL).map(([k,v])=>`<button class="gb ${draft.lvl===k?'':'dk'}" data-v="${k}">${v.label}</button>`).join('')}</div>
    <p class="mut" id="lvn" style="margin:2px 0 6px">${LEVEL[draft.lvl].note}</p>
    <button class="gb full" id="go" style="min-height:58px;font-size:26px">Sign academy forms</button><button class="gb grey sm" id="bk">Back</button></div>`;
  $('#nm').oninput=e=>draft.name=e.target.value;draft.club=draft.club??NAMES.teams[0].reduce((b,t,i,a)=>t[5]<a[b][5]?i:b,0);$('#acd').value=draft.club;$('#acd').onchange=e=>draft.club=+e.target.value;
  $$('#ps [data-v]').forEach(b=>b.onclick=()=>{draft.pos=b.dataset.v;sfx('tap');setup()});
  $$('[data-s]').forEach(b=>b.onclick=()=>{draft.skin=b.dataset.s;sfx('tap');setup()});$$('[data-h]').forEach(b=>b.onclick=()=>{draft.hair=b.dataset.h;sfx('tap');setup()});$('#band').onclick=()=>{draft.band=draft.band?'':'#ff8a2a';sfx('tap');setup()};
  $$('#lv [data-v]').forEach(b=>b.onclick=()=>{draft.lvl=b.dataset.v;sfx('tap');setup()});
  $$('[data-hs]').forEach(b=>b.onclick=()=>{draft.style=+b.dataset.hs;sfx('tap');setup()});$('#bk').onclick=()=>{sfx('tap');title()};
  $('#go').onclick=()=>{draft.name=$('#nm').value.trim();if(!draft.name){toast('Enter your name first.');$('#nm').focus();return}sfx('whistle');draft.look={skin:draft.skin,hair:draft.hair,band:draft.band,style:draft.style??1,shoe:'#111'};newCareer(draft);draft=null;hub();setTimeout(help,300)}}
function help(){sheet(`<h2>How to play</h2><ul>
  <li><b>Your career:</b> start at 16 in the academy league, pick a college, then declare for the draft. Every team and every player in all three leagues plays a full season alongside you.</li>
  <li><b>Playing or simming:</b> play a game, sim one, or sim ahead to the cup, all-star weekend or the end of the season. You keep training while time runs on.</li>
  <li><b>Stats:</b> sort any table by tapping a heading. Switch between basic, shooting and advanced numbers, per game or totals, and filter by conference, position or rookies. Tap any player or team for their page.</li>
  <li><b>Awards:</b> the Awards screen shows the top five in every race, with votes. All-star voting is under All-stars.</li>
  <li><b>Camera:</b> TV is the sideline broadcast view, Behind follows over your shoulder, High shows the whole half court. Change it with the button at the top right, or in the menu beside it, where you can also switch replays off or pick Light graphics for an older phone. Turn your phone sideways for the full TV picture.</li>
  <li><b>Games:</b> the game runs in the feed. When you check in you play a shift on court: several possessions, both ends, then the last minute if you have earned it. The pause menu sets how much of each game you play.</li>
  <li><b>Move:</b> drag the stick (bottom left) the way you want to go on the screen. Push it all the way to sprint. On a keyboard, use the arrow keys or WASD, with Shift to sprint. Let go when you do not have the ball and your player runs the play or holds his position.</li>
  <li><b>Dribble moves:</b> press Move (F). The stick picks it: across for a crossover or behind the back, towards the ball side for an in-and-out, back for a step-back, at the hoop for a spin or a hesitation, nothing for between the legs. A move that works sends your man the wrong way: go at once. Snapping the stick across is a crossover too.</li>
  <li><b>Pick</b> (R) calls a team-mate over to screen your man. Dribble round him, then shoot, drive or find him rolling to the hoop.</li>
  <li><b>Shoot:</b> hold Shoot (or Space) and the meter beside you fills white. Let go when it reaches the green notch: a green release <b>always goes in</b>. Tap and let go early for a pump fake. Close to the hoop you lay it up, float it over a big man, or dunk. Stick to the side as you go up for a euro step, stick away from the hoop for a fadeaway. Hold Shoot while a pass is coming to catch and shoot.</li>
  <li><b>Pass</b> (E) finds the most open team-mate, or tap the one you want. Without the ball it calls for it.</li>
  <li><b>Free throws:</b> if you are fouled shooting you go to the line. A made basket and a foul gives you one shot more.</li>
  <li><b>Defence:</b> stay between your man and the hoop. Steal (E) when the ball is near you, but a lunge that misses lets him by and can be a foul. Jump (Space) as he shoots, in front of him and not into him. When a shot is up, the same button goes for the rebound.</li>
  <li><b>Hint</b> reads the play for you. Easy has unlimited hints, Normal three a game, Hard one.</li>
  <li><b>Between games:</b> train (two sessions a week), rest, and spend skill points.</li></ul><button class="gb full" data-x>Got it</button>`)}
$('#helpBtn').onclick=()=>{sfx('tap');help()};
loadSave();if(G)hub();else title();
/* the hub cover, 1280×780: the scene on the left, the logo on the right */
function coverArt(){const c=document.createElement('canvas');sceneShot(c,1280,780,{dpr:1,p:[-9.5,3,19],l:[6.6,6.7,6.5],f:39});const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);
  const sh=g.createLinearGradient(640,0,1280,0);sh.addColorStop(0,'rgba(10,8,20,0)');sh.addColorStop(.3,'rgba(10,8,20,.6)');sh.addColorStop(1,'rgba(10,8,20,.82)');g.fillStyle=sh;g.fillRect(0,0,1280,780);
  g.save();g.translate(955,350);g.transform(1,0,-.12,1,0,0);g.textAlign='center';g.textBaseline='alphabetic';g.font='italic 900 138px "Barlow Condensed",sans-serif';g.lineJoin='round';
  const t1='PROS',t2='PECT',w1=g.measureText(t1).width,w2=g.measureText(t2).width,x0=-(w1+w2)/2;g.textAlign='left';
  g.fillStyle='#5a2600';g.fillText(t1,x0,10);g.fillText(t2,x0+w1,10);g.fillStyle='#fff';g.fillText(t1,x0,0);const gr=g.createLinearGradient(0,-150,0,0);gr.addColorStop(0,'#ffc070');gr.addColorStop(1,'#ff7a12');g.fillStyle=gr;g.fillText(t2,x0+w1,0);g.restore();
  g.fillStyle='#ff8a2a';g.fillRect(745,378,440,9);g.font='italic 800 38px "Barlow Condensed",sans-serif';g.textAlign='center';g.fillStyle='#fff';g.fillText('ACADEMY · COLLEGE · THE PROS',965,438);
  g.font='700 24px Barlow,sans-serif';g.fillStyle='#d8c9ff';g.fillText('Basketball career · play the big possessions',965,480);return c.toDataURL('image/webp',.9)}
if(new URLSearchParams(location.search).has('prtest'))window.__pr={dev:{startPoss,begin,pressShoot,releaseShoot,doMove,passBtn,pickBtn,reachSteal,jumpBtn,tapPass,bestMate,callBall,halt(){stopLoop()},tick(dt){S.wall=performance.now();update(dt);deadTick()},step(dt){S.wall=performance.now();if(!S.rep){update(dt);deadTick()}if(S)draw(dt)},person,openness,toHoop,near,laneRisk,foes,balanced,guardAt,startPlay,dribMove,beginShot,giveBall,goFT,AR:()=>AR,set S(v){S=v},onCourt,scene:()=>scene},coverArt,W:()=>WD,agenda,simDays,centre,weekend,playDay,catchUp,review,VW,save,nextSeason,syncMe,playThree,playDunk,playerPage,LG,get S(){return S},get M(){return M},get G(){return G},proj,hub,startGame,camVec,OPT,GFX,portrait,step3D:draw,get CV(){return CV},set noRep(v){NOREP=v},get R3(){return R3},setCam3,render3D};
