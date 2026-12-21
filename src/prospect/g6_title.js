/* =================== TITLE, NEW CAREER, HELP =================== */
function title(){document.body.classList.remove('wide');const has=!!loadSave();
  A.innerHTML=`<div class="titl"><canvas id="tcv"></canvas><div class="tw"><div class="logo">PROS<b>PECT</b></div><div class="sub it">From academy kid to the Elite League</div></div>
    <div class="tb">${has?'<button class="gb full" id="cont" style="min-height:58px;font-size:26px">Continue career</button>':''}<button class="gb ${has?'grey':''} full" id="newc" style="min-height:${has?50:62}px;font-size:${has?22:28}px">New career</button></div></div>`;
  const c=$('#tcv'),r=c.getBoundingClientRect();drawTitle(c,r.width,r.height);
  $('#newc').onclick=()=>{sfx('tap');if(has&&!confirm('Start a new career? Your saved one will be replaced.'))return;setup()};if(has)$('#cont').onclick=()=>{sfx('tap');G=loadSave();hub()}}
/* a posed scene drawn with the court renderer: you rising for a jumper, a defender contesting, the ball at the top of its arc */
function sceneShot(c,w,h,o){const keep=[cv,ctx,W,H,dpr,F,OX,OY,bgc,S];dpr=o.dpr||Math.min(2,devicePixelRatio||1);cv=c;W=w;H=h;c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);ctx=c.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
  setCam(o.cy,o.cz,o.ly,25,o.lz,o.cx);F=1;OX=0;OY=0;const fx=o.fx||0,a=proj(fx-o.xw,o.fy,0),b=proj(fx+o.xw,o.fy,0);F=w/(b[0]-a[0]);OX=-a[0]*F;OY=0;OY=h*o.hoopY-proj(0,HOOP.y,HOOP.z)[1];
  S={home:{kit:'#3b2a6b',code:'PRO',name:'Prospect'},t:0};buildCourt();const g=ctx;g.drawImage(bgc,0,0,w,h);
  const me=person(2.5,17.5,{team:'us',kit:'#ff8a2a',trim:'#fff',num:16,skin:SKINS[3],hair:HAIRS[0],band:'#fff',z:2.6,shoot:1}),df=person(.2,15.4,{team:'them',kit:'#1d4e89',trim:'#fff',num:7,skin:SKINS[1],hair:HAIRS[2],def:true,contest:true,z:1.6}),
    m2=person(-15,9,{team:'us',kit:'#ff8a2a',trim:'#fff',num:3,skin:SKINS[4],hair:HAIRS[4]}),d2=person(-12.5,7.5,{team:'them',kit:'#1d4e89',trim:'#fff',num:22,skin:SKINS[0],hair:HAIRS[3],def:true}),
    m3=person(17,12,{team:'us',kit:'#ff8a2a',trim:'#fff',num:9,skin:SKINS[2],hair:HAIRS[1]}),d3=person(14.5,10.5,{team:'them',kit:'#1d4e89',trim:'#fff',num:30,skin:SKINS[5],hair:HAIRS[0],def:true});
  drawRim(g,'back',null);[d2,m2,d3,m3,df,me].sort((p,q)=>p.y-q.y).forEach(p=>drawPlayer(g,p,1));drawRim(g,'front',null);
  const rel={x:2.7,y:17,z:10.9},top={x:1.3,y:9.2,z:12.8};for(let i=0;i<14;i++){const u=i/14,x=rel.x+(top.x-rel.x)*u,y=rel.y+(top.y-rel.y)*u,z=rel.z+(top.z-rel.z)*(1-(1-u)*(1-u)),q=proj(x,y,z);g.fillStyle=`rgba(255,170,90,${.06+u*.25})`;g.beginPath();g.arc(q[0],q[1],q[2]*.3*(.5+u*.5),0,7);g.fill()}
  drawBall(g,{x:top.x,y:top.y,z:top.z,spin:.6,shadow:false},1);
  const sp=g.createRadialGradient(w*.55,h*.5,10,w*.55,h*.5,Math.max(w,h)*.7);sp.addColorStop(0,'rgba(255,220,170,.12)');sp.addColorStop(.5,'rgba(0,0,0,0)');sp.addColorStop(1,'rgba(0,0,0,.6)');g.fillStyle=sp;g.fillRect(0,0,w,h);
  [cv,ctx,W,H,dpr,F,OX,OY,bgc,S]=keep;bgKey='';setCam(60,23,13.5,25)}
function drawTitle(c,w,h){const port=h>w;sceneShot(c,w,h,port?{cy:27,cz:7,ly:4,lz:4,cx:4.2,xw:6.5,fy:17.5,hoopY:.43}:{cy:29,cz:7.5,ly:5,lz:4,cx:5,xw:11.5,fy:17.5,hoopY:.4})}
let draft=null;
function setup(){draft=draft||{name:(localStorage.getItem('eg.name')||'').slice(0,20),pos:'PG',lvl:'normal',skin:SKINS[2],hair:HAIRS[0],band:''};
  A.innerHTML=`<div class="setup"><div class="ttl it">Create your prospect</div>
    <label class="k" for="nm">Your name</label><input id="nm" type="text" maxlength="20" value="${esc(draft.name)}" placeholder="e.g. Jordan Okafor" autocomplete="off">
    <label class="k">Position</label><div class="poscard" id="ps">${Object.entries(POS).map(([k,v])=>`<button data-v="${k}" aria-pressed="${draft.pos===k}"><b>${k}</b>${v.n}<br><small>${v.d}</small></button>`).join('')}</div>
    <label class="k">Look</label><div class="row" style="flex-wrap:wrap;gap:6px" id="lk">${SKINS.map(c=>`<button class="hb" data-s="${c}" aria-label="Skin tone" aria-pressed="${draft.skin===c}" style="background:${c};width:36px;${draft.skin===c?'border-color:#ff8a2a':''}"></button>`).join('')}<span style="width:8px"></span>${HAIRS.map(c=>`<button class="hb" data-h="${c}" aria-label="Hair colour" style="background:${c};width:36px;${draft.hair===c?'border-color:#ff8a2a':''}"></button>`).join('')}<button class="hb" id="band" aria-pressed="${!!draft.band}" style="${draft.band?'border-color:#ff8a2a':''}">Headband</button></div>
    <label class="k">Difficulty</label><div class="seg" id="lv">${Object.entries(LEVEL).map(([k,v])=>`<button class="gb ${draft.lvl===k?'':'dk'}" data-v="${k}">${v.label}</button>`).join('')}</div>
    <p class="mut" id="lvn" style="margin:2px 0 6px">${LEVEL[draft.lvl].note}</p>
    <button class="gb full" id="go" style="min-height:58px;font-size:26px">Sign academy forms</button><button class="gb grey sm" id="bk">Back</button></div>`;
  $('#nm').oninput=e=>draft.name=e.target.value;
  $$('#ps [data-v]').forEach(b=>b.onclick=()=>{draft.pos=b.dataset.v;sfx('tap');setup()});
  $$('[data-s]').forEach(b=>b.onclick=()=>{draft.skin=b.dataset.s;sfx('tap');setup()});$$('[data-h]').forEach(b=>b.onclick=()=>{draft.hair=b.dataset.h;sfx('tap');setup()});$('#band').onclick=()=>{draft.band=draft.band?'':'#ff8a2a';sfx('tap');setup()};
  $$('#lv [data-v]').forEach(b=>b.onclick=()=>{draft.lvl=b.dataset.v;sfx('tap');setup()});
  $('#bk').onclick=()=>{sfx('tap');title()};
  $('#go').onclick=()=>{draft.name=$('#nm').value.trim();if(!draft.name){toast('Enter your name first.');$('#nm').focus();return}sfx('whistle');newCareer(draft);G.look={skin:draft.skin,hair:draft.hair,band:draft.band,shoe:'#111'};G.num=ri(2,35);save();draft=null;hub();setTimeout(help,300)}}
function help(){sheet(`<h2>How to play</h2><ul>
  <li><b>Your career:</b> start at 16 in the Academy League. Seven games a season, then the top four play off. Do well and clubs in the Challenger League, then the Elite League, will come calling.</li>
  <li><b>Games:</b> the game runs in the feed. At the big moments the ball is yours: play the possession on the court.</li>
  <li><b>Move:</b> drag the stick (bottom left) to dribble. Push it all the way to drive. On a keyboard, use the arrow keys or WASD, with Shift to drive.</li>
  <li><b>Crossover:</b> when a defender shows a red <b>!</b> he is reaching in. Snap the stick the other way to cross him over.</li>
  <li><b>Dribble moves:</b> press Move (F) and the stick picks the move: sideways for a crossover or behind the back, back for a step-back (a wider green window for a moment), towards the hoop for a spin past a defender or a hesitation burst. Spamming moves makes them fail, and a failed spin can get you stripped.</li>
  <li><b>Shoot:</b> hold Shoot (or Space) and the meter beside you fills white. Let go when it reaches the green notch at the top: a green release <b>always goes in</b>. Early or late shots can still drop. A defender up on you shrinks the green window; Shooting skill and a step-back widen it. Close to the hoop you lay it up, or dunk it if you are driving and bouncy enough. Behind the arc is worth three.</li>
  <li><b>Defence:</b> some possessions you guard their scorer. Stay between him and the hoop (Easy shows a ring). When the red arrow shows his drive, slide that way. Steal (E) when the ball is near you, but a lunge that misses lets him by and can be a foul. Contest (Space) as he rises to shoot; jump too early and he drives past or pump-fakes you. A steal starts a fast break.</li>
  <li><b>Box score:</b> every player on both teams is tracked. See it during the game and at full time.</li>
  <li><b>Pass:</b> tap a team-mate, or press Pass (E) to find the most open one. When he has it, get open and press Pass to call for it back.</li>
  <li><b>Hint</b> reads the defence for you. Easy has unlimited hints, Normal three a game, Hard one.</li>
  <li><b>Between games:</b> train (two sessions a week), rest, and spend skill points.</li></ul><button class="gb full" data-x>Got it</button>`)}
$('#helpBtn').onclick=()=>{sfx('tap');help()};
G=loadSave();if(G)hub();else title();
/* the hub cover, 1280×780: the scene on the left, the logo on the right */
function coverArt(){const c=document.createElement('canvas');sceneShot(c,1280,780,{dpr:1,cy:29,cz:7.5,ly:5,lz:4,cx:6,fx:8.5,xw:12,fy:17.5,hoopY:.36});const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);
  const sh=g.createLinearGradient(640,0,1280,0);sh.addColorStop(0,'rgba(10,8,20,0)');sh.addColorStop(.3,'rgba(10,8,20,.6)');sh.addColorStop(1,'rgba(10,8,20,.82)');g.fillStyle=sh;g.fillRect(0,0,1280,780);
  g.save();g.translate(965,350);g.transform(1,0,-.12,1,0,0);g.textAlign='center';g.textBaseline='alphabetic';g.font='italic 900 150px "Barlow Condensed",sans-serif';g.lineJoin='round';
  const t1='PROS',t2='PECT',w1=g.measureText(t1).width,w2=g.measureText(t2).width,x0=-(w1+w2)/2;g.textAlign='left';
  g.fillStyle='#5a2600';g.fillText(t1,x0,10);g.fillText(t2,x0+w1,10);g.fillStyle='#fff';g.fillText(t1,x0,0);const gr=g.createLinearGradient(0,-150,0,0);gr.addColorStop(0,'#ffc070');gr.addColorStop(1,'#ff7a12');g.fillStyle=gr;g.fillText(t2,x0+w1,0);g.restore();
  g.fillStyle='#ff8a2a';g.fillRect(745,378,440,9);g.font='italic 800 38px "Barlow Condensed",sans-serif';g.textAlign='center';g.fillStyle='#fff';g.fillText('FROM ACADEMY KID TO THE ELITE LEAGUE',965,438);
  g.font='700 24px Barlow,sans-serif';g.fillStyle='#d8c9ff';g.fillText('Basketball career · play the big possessions',965,480);return c.toDataURL('image/webp',.9)}
if(new URLSearchParams(location.search).has('prtest'))window.__pr={coverArt,get S(){return S},get M(){return M},get G(){return G},proj,hub,startGame,crossover,end};
