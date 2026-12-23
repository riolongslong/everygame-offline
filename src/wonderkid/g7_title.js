/* ---------- title + new career ---------- */
function title(){ticker(false);A.innerHTML=`<div class="titl"><canvas id="tcv"></canvas><div class="tw"><div class="logo it">WONDER<b>KID</b></div><div class="sub it">Live the life of a football star</div></div>
  <div class="tb">${oldSave?'<p class="mut" style="text-align:center;margin:0;color:#fff;text-shadow:0 1px 3px #000">Wonderkid has been rebuilt, so careers start fresh.</p>':''}<button class="gb full" id="newc" style="min-height:62px;font-size:28px">New career</button></div></div>`;
  const c=$('#tcv'),r=c.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);c.width=r.width*d;c.height=r.height*d;const g=c.getContext('2d');g.scale(d,d);drawTitle(g,r.width,r.height);
  $('#newc').onclick=()=>{sfx('tap');setup1()}}
function drawTitle(g,w,h){const hz=h*.62;let sky=g.createLinearGradient(0,0,0,hz);sky.addColorStop(0,'#050b14');sky.addColorStop(.6,'#0f2440');sky.addColorStop(1,'#1d4570');g.fillStyle=sky;g.fillRect(0,0,w,hz);
  g.fillStyle='rgba(255,255,255,.7)';for(let i=0;i<60;i++){const x=(i*97.3%1)*w,y=(i*53.7%1)*hz*.5;g.fillRect(x,y,1.2,1.2)}
  [.12,.88].forEach(fx=>{const lx=fx*w,ly=hz-h*.33,beam=g.createRadialGradient(lx,ly,4,lx,ly,h*.7);beam.addColorStop(0,'rgba(255,250,220,.55)');beam.addColorStop(.25,'rgba(200,230,255,.16)');beam.addColorStop(1,'rgba(200,230,255,0)');g.fillStyle=beam;g.beginPath();g.moveTo(lx,ly);g.lineTo(fx<.5?w*.95:w*.05,h);g.lineTo(fx<.5?w*.35:w*.65,h);g.closePath();g.fill();g.fillStyle='#2a3a4f';g.fillRect(lx-2,ly,4,h*.2);g.fillStyle='#fffbe6';for(let i=0;i<3;i++)for(let j=0;j<2;j++){g.beginPath();g.arc(lx-9+i*9,ly-6+j*8,3.2,0,7);g.fill()}});
  const roof=hz-h*.2;g.fillStyle='#16263a';g.fillRect(0,roof,w,h*.04);g.fillStyle='#0b1624';g.fillRect(0,roof+h*.04,w,h*.012);
  g.font=`italic 800 ${Math.round(h*.032)}px "Barlow Condensed",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(184,240,60,.85)';g.fillText('★ ★  EVERYGAME STADIUM  ★ ★',w/2,roof+h*.021);
  g.fillStyle='#d9dde0';for(let x=10;x<w;x+=w/9){g.fillRect(x,roof-6,3,6)}[w*.06,w*.11,w*.16,w*.84,w*.89,w*.94].forEach(x=>{g.fillStyle='#333';g.beginPath();g.arc(x,roof-12,7,0,7);g.fill();g.fillStyle='#ddd';g.beginPath();g.arc(x,roof-12,4,0,7);g.fill()});
  g.fillStyle='#1d2124';g.fillRect(0,roof+h*.052,w,hz-roof);
  for(let r=0;r<14;r++){const y=roof+h*.06+r*((hz-roof-h*.07)/14),sh=.45+r/22;g.fillStyle=`rgb(${70*sh|0},${100*sh|0},${140*sh|0})`;for(let x=4;x<w;x+=13){if(x%110<14)continue;g.fillRect(x,y,10,(hz-roof)/18)}}
  const ads=[['EVERYGAME','#0b1420','#b8f03c'],['THE WIRE','#b8f03c','#0b1420'],['WONDERKID','#0b1420','#ffffff']];for(let x=0,i=0;x<w;x+=w/3,i++){const [t,b,f]=ads[i%3];g.fillStyle=b;g.fillRect(x,hz-h*.035,w/3,h*.035);g.fillStyle=f;g.font=`italic 800 ${Math.round(h*.026)}px "Barlow Condensed",sans-serif`;g.fillText(t,x+w/6,hz-h*.017)}
  const gr=g.createLinearGradient(0,hz,0,h);gr.addColorStop(0,'#3a8f2a');gr.addColorStop(1,'#245f18');g.fillStyle=gr;g.fillRect(0,hz,w,h-hz);
  for(let i=0;i<6;i++){g.fillStyle=i%2?'rgba(255,255,255,.04)':'rgba(0,0,0,.05)';g.fillRect(0,hz+i*(h-hz)/6,w,(h-hz)/6)}
  g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=2;g.beginPath();g.moveTo(0,hz+h*.04);g.lineTo(w,hz+h*.04);g.stroke();
  const TB=Math.min(w*.17,h*.12),bust=(x,y,z,f,kit,sec,m,fl)=>{g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(x,y+z*1.02,z*.95,z*.16,0,0,7);g.fill();g.lineJoin='round';g.lineWidth=z*.12;g.strokeStyle='#140f12';g.beginPath();g.moveTo(x-z*.85,y+z);g.quadraticCurveTo(x-z*.85,y+z*.12,x-z*.3,y+z*.08);g.lineTo(x+z*.3,y+z*.08);g.quadraticCurveTo(x+z*.85,y+z*.12,x+z*.85,y+z);g.closePath();g.stroke();g.save();g.clip();kitFill(g,x-z*.9,y,z*1.8,z*1.05,kit,sec,'stripes');g.restore();const c=HK.face(f,m),hw=z*2.1,hh=hw*HK.GH/HK.GW;g.save();g.translate(x,y);g.scale(fl,1);g.imageSmoothingEnabled=false;g.drawImage(c,-hw/2,-hh*.82,hw,hh);g.restore()},CF=HK.CAST.football;
  [[.13,3,'#f4f4f4','#d4a017','h',1],[.33,9,'#f7a5c5','#151515','n',1],[.67,0,'#d7263d','#ffffff','e',-1],[.87,18,'#7cc4ee','#ffffff','h',-1]].forEach(([fx,i,k,k2,m,fl],n)=>bust(w/2+(fx-.5)*Math.min(w,h*.95),hz-TB*.55,TB*(n===1||n===2?1.05:.92),CF[i].face,k,k2,m,fl));
  const img=new Image(),R0=Math.min(w*.2,h*.11);img.onload=()=>{g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(w/2,hz+R0*1.05,R0*1.05,R0*.22,0,0,7);g.fill();g.drawImage(img,w/2-R0,hz+R0*.06-R0*1.05,R0*2,R0*2)};
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(BALLSVG('tb').replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '))}
let draft=null;
function setup1(){draft=draft||{name:(localStorage.getItem('eg.name')||'').slice(0,20),pos:'ST',lvl:'normal',cont:'Europe',nat:'England',lg:'England'};ticker(false);
  A.innerHTML=`<div class="setup"><div class="ttl it">Create your player</div>
    <label class="k" for="nm">Your name</label><input id="nm" type="text" maxlength="20" value="${esc(draft.name)}" placeholder="e.g. Sam Walker">
    <label class="k">Position</label><div class="seg" id="ps">${[['ST','Striker'],['MID','Midfielder'],['WING','Winger']].map(([k,l])=>`<button class="gb ${draft.pos===k?'':'dk'}" data-v="${k}">${l}</button>`).join('')}</div>
    <label class="k">Difficulty</label><div class="seg" id="lv">${Object.entries(LEVEL).map(([k,v])=>`<button class="gb ${draft.lvl===k?'':'dk'}" data-v="${k}">${v.label}</button>`).join('')}</div>
    <p class="mut" style="margin-top:10px">Easy shows the ball's path and slows the defenders down. Hard shows only the arrow.</p>
    <div class="nextrow"><button class="ballbtn" id="nx" aria-label="Next">${BALLSVG('n1')}<span class="arr">${ARROW}</span></button></div></div>`;
  const seg=(id,k)=>$$(id+' .gb').forEach(b=>b.onclick=()=>{draft[k]=b.dataset.v;$$(id+' .gb').forEach(x=>x.classList.toggle('dk',x!==b));sfx('tap')});seg('#ps','pos');seg('#lv','lvl');
  $('#nm').oninput=e=>draft.name=e.target.value;
  $('#nx').onclick=()=>{draft.name=$('#nm').value.trim();if(!draft.name){toast('Enter your name first.');$('#nm').focus();return}sfx('tap');setup2()}}
function setup2(){A.innerHTML=`<div class="setup"><div class="ttl it">Set up your nationality</div>
    ${[['cont','Choose continent of birth'],['nat','Choose nationality'],['lg','Choose league to play in']].map(([k,l])=>`<div class="pick"><div class="plate lab">${l}</div><button class="gb" data-k="${k}">${esc(draft[k])}</button></div>`).join('')}
    <div class="nextrow"><button class="ballbtn" id="nx" aria-label="Next">${BALLSVG('n2')}<span class="arr">${ARROW}</span></button></div></div>`;
  $$('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k,list=k==='cont'?Object.keys(NATS):k==='nat'?NATS[draft.cont]:Object.keys(LG);
    picker(k==='cont'?'Continent':k==='nat'?'Nationality':'League',list,draft[k],v=>{draft[k]=v;if(k==='cont'){draft.nat=NATS[v][0]}if(k==='nat'&&LG[v])draft.lg=v;setup2()})});
  $('#nx').onclick=()=>{sfx('tap');setupLook()}}
function setupLook(){draft.look=draft.look||{sk:1,hair:'short',hc:HCOL[1],beard:'',band:'',cel:'slide'};A.innerHTML=`<div class="setup"><div class="ttl it">Your look</div><div class="plate pad" id="lkb"></div><p class="mut" style="margin-top:10px">You can change your hair, beard and celebration at the barber's later.</p>
    <div class="nextrow"><button class="ballbtn" id="nx" aria-label="Next">${BALLSVG('n2')}<span class="arr">${ARROW}</span></button></div></div>`;lookUI($('#lkb'),draft.look);$('#nx').onclick=()=>{sfx('whistle');newCareer(draft);draft=null;setup3()}}
function setup3(){const n=G.news[G.news.length-1];A.innerHTML=`<div class="top" style="margin-top:6px"><div class="avr"><div id="av"></div></div><div><div class="plate np"><span>${esc(G.name)}</span><b>${G.age}</b></div>
    <div class="mt"><div class="meter rt" style="--v:${(starF()%1).toFixed(3)}">${STAR(1)}<em></em><span>Rating</span></div><div class="meter en" style="--v:1">${HEART}<em></em><span>Energy</span></div></div></div></div>
  <div class="paper" style="margin-top:24px"><div class="mast"><span class="st">★</span><b>THE <span>WIRE</span></b><small>Updated just now</small></div><div class="bd" style="padding:22px 18px 26px"><h4 style="font-size:28px">${esc(n.h)}</h4><p style="font-size:18px;margin-top:8px">${esc(n.t)}</p></div></div>
  <div class="nextrow"><button class="ballbtn" id="nx" aria-label="Start">${BALLSVG('n3')}<span class="arr">${ARROW}</span></button></div>`;
  face();$('#nx').onclick=()=>{sfx('tap');hub();if(!localStorage.getItem('wk2.seen')){localStorage.setItem('wk2.seen','1');setTimeout(help,300)}}}
function picker(title,list,cur,cb){const d=document.createElement('div');d.className='ov';d.innerHTML=`<div class="bx"><h3 class="it">${title}</h3><div class="plist">${list.map(x=>`<button class="gb ${x===cur?'':'dk'} full" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>`;
  document.body.appendChild(d);d.onclick=e=>{const b=e.target.closest('[data-v]');if(b){sfx('tap');d.remove();cb(b.dataset.v)}else if(e.target===d)d.remove()}}

/* ---------- help ---------- */
function help(){const d=document.createElement('div');d.className='ov';d.innerHTML=`<div class="bx"><h3 class="it">How to play</h3>
  <p><b>Kicking.</b> Pull back from the ball like a catapult: the arrow shows where it will go, and pulling further hits it harder. A short pull knocks it a few yards ahead so you can run onto it and go again.</p>
  <p><b>Dribbling.</b> Hold your finger on the pitch for a moment and your player runs with the ball towards it. Move your finger to steer and let go to stop. When a defender is about to tackle, a red <b>!</b> appears over him: change direction sharply to beat him with a skill move. Push your finger far ahead to sprint: quicker, but the ball runs further from your feet.</p>
  <p><b>Strike.</b> After you aim a pass or shot, the camera cuts to the ball. Touch where to strike it: underneath lifts it, the sides bend it, the top keeps it low; the ball turns to show the spin, and the little picture shows the flight. Let go, or press Strike, and your boot does the rest. Chip the keeper when he comes out, and float corners in for headers.</p>
  <p><b>Team-mates.</b> Each has a job: wingers hold the width and overlap you, the striker drops short when you are pressed and then spins in behind, and a support player stays close for a safe ball. Listen for their shouts and play the ball into their path. Wear boots or become captain and you can also drag a team-mate to send him on a run.</p>
  <p><b>First time.</b> When a team-mate's ball reaches you near goal, time slows and a ring closes in. Tap the part of the goal you want: the nearer the ball when you tap, the cleaner the strike. Leave it and you take a touch instead. If the keeper spills a shot, chase the rebound.</p>
  <p><b>Offside.</b> A team-mate beyond the second-last defender when the ball is played is offside. The faint dashed line shows where it is (not on Hard).</p>
  <p><b>Matches.</b> You only play your chances. Goals and good passes raise your rating. Losing the ball lowers it.</p>
  <p><b>Your week.</b> Two training sessions, social plans, then the match. Drills raise your skills; a rest day restores energy instead. Keep the boss happy or you drop to the reserves.</p>
  <p><b>Cups.</b> Every club plays in the National Cup and the League Cup, knockouts with ties in midweek (draws go to penalties). See the draw under League › Cups. Finish in the top four of your country's top division and next season you play in the Continental Cup against the best clubs abroad. Big players get offers from clubs in other countries.</p>
  <p><b>Targets.</b> Each season the boss sets targets for goals, appearances and average rating (see Status). Hit them for a pay rise and better offers. Miss them all and you are transfer-listed.</p>
  <p><b>Hints.</b> Tap Hint during a chance for the best option and why. Easy gives five a match, Normal two, Hard one. After a poor match the coach gives you a tip.</p>
  <p><b>Shop.</b> Boots boost your skills for a set number of matches. Gear is kept for good and each piece does one job. There are also energy drinks, staff and the barber.</p>
  <p><b>Life.</b> Two social plans a week: keep the boss, team-mates, fans, your partner and sponsors happy. Spend on items, cars and property to keep your lifestyle up with your fame, or buy a business that pays you every week. The casino is there if you fancy a flutter.</p><p><b>Contract and sponsors.</b> Ask for a pay rise when your rating improves. Sponsors make offers as your fan base grows.</p><p><b>Country.</b> Play well and your nation will call you up for friendlies, and for the Nations Cup every second summer.</p>
  <p><b>Stories.</b> Rivals, team-mates, family and the papers will come to you with choices. Some lead somewhere weeks later, and a promise is checked after your next league match. They are kept under Life › Stats › Story.</p>
  <p><b>Seasons.</b> 22 games. Top two go up, bottom two go down, and good ratings bring transfer offers.</p>
  ${G?`<button class="gb grey full" id="newc" style="margin-top:6px">Start a new career</button>`:''}<button class="gb full" style="margin-top:8px" data-x>Got it</button></div>`;
  document.body.appendChild(d);d.onclick=e=>{if(e.target===d||e.target.hasAttribute('data-x'))d.remove()};
  const nc=$('#newc',d);if(nc)nc.onclick=()=>{if(confirm('Start again? Your current career will be lost.')){localStorage.removeItem(KEY);G=null;d.remove();$$('.scr').forEach(x=>x.remove());document.body.style.overflow='';M=null;S=null;stopLoop();title()}}}
$('#helpBtn').onclick=help;

addEventListener('resize',()=>{if(S&&$('#cv')){fit();camTo(0,1);draw()}});
if(new URLSearchParams(location.search).has('wktest'))window.__wk={get cam(){return cam},get sc(){return s},get W(){return W},get H(){return H},get S(){return S},get M(){return M},get G(){return G},kick,end,hub,startMatch,startDrill,scene,strikePick,makeDiv,update,STORIES,storyCard,playRound,review,newSeason,finishMatch,pendingTie,tieResult,migrate,save,clubCard,leaders,league,shop,life,skills,set(o){Object.assign(G,o)},benchTie};
hub();
