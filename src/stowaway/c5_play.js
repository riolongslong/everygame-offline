/* ---------- actions ---------- */
function nearStation(){if(G.me.imp)return null;let best=null;for(const t of G.me.tasks){if(t.done)continue;const s=STATIONS[t.s];if(dist(G.me.x,G.me.y,s[2],s[3])<70)best=t}return best}
function nearBody(){if(!G.me.alive)return null;return G.bodies.find(b=>!b.found&&dist(G.me.x,G.me.y,b.x,b.y)<90)}
function nearVictim(){if(!G.me.imp||!G.me.alive)return null;return crewAlive().filter(p=>dist(p.x,p.y,G.me.x,G.me.y)<70).sort((a,b)=>dist(a.x,a.y,G.me.x,G.me.y)-dist(b.x,b.y,G.me.x,G.me.y))[0]}
function nearVent(){if(!G.me.imp||!G.me.alive)return null;return VENTS.findIndex(v=>dist(v[0],v[1],G.me.x,G.me.y)<55)}
function nearEmergency(){return G.me.alive&&G.emerg>0&&dist(G.me.x,G.me.y,1200,290)<70}
const nearFix=()=>{if(!G.me.alive||!G.sab||G.me.imp&&G.sab.k!=='core')return null;const f=FIX[G.sab.k];return dist(G.me.x,G.me.y,f[0],f[1])<85?G.sab.k:null};
$('#useB').onclick=()=>{if(!G||G.over||G.meeting||G.cine)return;const f=nearFix();if(f)return startTask({s:0},f);const t=nearStation();if(t)return startTask(t);if(nearEmergency()){if(G.sab)return toast('Mend the ship first.');G.emerg--;return meeting(G.me,null)}if(G.me.imp)toast('Stowaways only pretend to work.')};
$('#repB').onclick=()=>{if(!G||G.over||G.cine)return;const b=nearBody();if(b)meeting(G.me,b)};
$('#killB').onclick=()=>{const v=nearVictim();if(v&&G.me.kcd<=0){kill(G.me,v);sfx('hit');buzz(40)}};
$('#ventB').onclick=()=>{const i=nearVent();if(i<0||i==null)return;useVent(G.me,i);sfx('drop');toast('Out in the '+VENTS[VENTS[i][3][0]][2],1400)};
$('#sabB').onclick=()=>{if(G.sab||G.sabCd>0)return;const m=$('#sabM');m.hidden=!m.hidden;sfx('tap')};$$('#sabM button').forEach(b=>b.onclick=()=>{$('#sabM').hidden=true;sabotage(b.dataset.k,G.me)});
let HUDK='';
function updateHUD(){if(!G)return;const me=G.me,pr=Math.round(taskProgress()*100),f=nearFix(),em=nearEmergency()&&!nearStation()&&!f;
  const k=[pr,me.alive,me.imp,me.tasks.map(t=>t.done?1:0).join(''),alive().length,G.trip].join();if(k!==HUDK){HUDK=k;$('#tbar').innerHTML=`<b style="width:${pr}%"></b><span>Ship's jobs</span><em>${pr}%</em>`;
    $('#tasks').innerHTML=me.imp?`<div class="bad">Pick them off without being seen. ${crewAlive().length} left.</div>`+me.tasks.slice(0,2).map(t=>`<div>Pretend: ${STATIONS[t.s][1]}</div>`).join(''):me.tasks.map(t=>{const s=STATIONS[t.s];return`<div class="${t.done?'d':''}"><b>${s[1]}</b> ${s[0]}</div>`}).join('');
    $('#role').textContent=!me.alive?'Ghost':me.imp?'Stowaway':'Crew';$('#role').className='role '+(!me.alive?'gh':me.imp?'im':'')}
  $('#useB').classList.toggle('hot',!!nearStation()||em||!!f);$('#useB b').textContent=f?'Mend':em?'Alarm':'Use';$('#repB').classList.toggle('hot',!!nearBody());$('#repB').disabled=!nearBody();
  const I=me.imp&&me.alive;for(const q of['killB','ventB','sabB'])$('#'+q).hidden=!I;if(!I)$('#sabM').hidden=true;const cd=(b,v)=>{let c=b.querySelector('i');if(v>0){if(!c){c=document.createElement('i');b.appendChild(c)}const t=String(Math.ceil(v));if(c.textContent!==t)c.textContent=t}else if(c)c.remove()};
  if(I){cd($('#killB'),me.kcd);cd($('#sabB'),G.sab?0:G.sabCd);$('#killB').classList.toggle('hot',!!nearVictim()&&me.kcd<=0);$('#ventB').classList.toggle('hot',nearVent()>=0);$('#sabB').classList.toggle('hot',!G.sab&&G.sabCd<=0)}
  const a=$('#alarm'),on_=!!G.sab;a.hidden=!on_;$('#app').classList.toggle('red',on_&&G.sab.k==='core');if(on_){const t=G.sab.k==='core'?`Core failing: ${Math.ceil(G.sab.t)}s`:'Lights out';if(a.dataset.t!==t){a.dataset.t=t;a.innerHTML=`<b>${t}</b><span>${me.imp&&G.sab.k!=='core'?'They are on their way to the Fuse Room':'Mend it in the '+FIX[G.sab.k][2]}</span>`}}}
/* ---------- mini-games ---------- */
let working=false;
/* mend: 'lights' or 'core' when it is a repair and not one of your own jobs. The ship doesn't stop while you work */
function startTask(t,mendK){const s=mendK?[mendK==='core'?'Steady the core':'Fix the fuses','',0,0,mendK==='core'?'seq':'wires']:STATIONS[t.s],kind=s[4];paused=!SP.on&&!mendK;working=true;const el=openOv(`<div class="mg"><h2>${s[0]}</h2><p id="mgp"></p><canvas id="mgc" width="840" height="560"></canvas><button class="go2" id="mgx">Close</button></div>`);
  const c=$('#mgc'),g=c.getContext('2d');let done=false,raf=0;const fin=()=>{if(done)return;done=true;working=false;if(mendK){if(G.sab&&G.sab.k===mendK)mend(G.me)}else t.done=true;sfx('fanfare');buzz(30);cancelAnimationFrame(raf);setTimeout(()=>{if(!G.meeting)closeOv();paused=false;updateHUD();checkEnd()},500)};
  $('#mgx').onclick=()=>{done=true;working=false;cancelAnimationFrame(raf);closeOv();paused=false};
  const iv=setInterval(()=>{if(done||$('#ov').hidden||!c.isConnected){done=true;cancelAnimationFrame(raf);clearInterval(iv)}},300);const P=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]};
  const panel=()=>{const bz=g.createLinearGradient(0,0,0,560);bz.addColorStop(0,'#5a6480');bz.addColorStop(1,'#2c3245');g.fillStyle=bz;g.fillRect(0,0,840,560);g.fillStyle='#0d1322';g.fillRect(22,22,796,516);
    const sc=g.createRadialGradient(420,280,40,420,280,520);sc.addColorStop(0,'#16223a');sc.addColorStop(1,'#0a0f1c');g.fillStyle=sc;g.fillRect(26,26,788,508);g.fillStyle='rgba(120,200,255,.04)';for(let y=26;y<534;y+=4)g.fillRect(26,y,788,1);
    for(const[x,y] of [[11,11],[829,11],[11,549],[829,549]]){circle(g,x,y,6,'#9aa3b8');g.strokeStyle='#3a4152';g.lineWidth=2;g.beginPath();g.moveTo(x-4,y);g.lineTo(x+4,y);g.stroke()}};
  if(kind==='wires'){$('#mgp').textContent='Drag each wire to the matching colour.';const cols=['#e5383b','#3b6fe5','#f3d23a','#f46fb8'],R=[0,1,2,3].sort(()=>Math.random()-.5),con=[-1,-1,-1,-1];let drag=null;
    const ly=i=>120+i*110,draw=()=>{panel();cols.forEach((col,i)=>{const y=ly(i),y2=ly(R.indexOf(i));g.fillStyle='#2a3145';rr(g,26,y-26,40,52,6);g.fill();g.lineCap='round';g.strokeStyle=shade(col,.6);g.lineWidth=26;g.beginPath();g.moveTo(40,y);g.lineTo(112,y);g.stroke();g.strokeStyle=col;g.lineWidth=18;g.beginPath();g.moveTo(40,y-2);g.lineTo(112,y-2);g.stroke();g.fillStyle='#d8a050';rr(g,112,y-7,18,14,3);g.fill();
      g.fillStyle='#2a3145';rr(g,720,y2-28,94,56,6);g.fill();g.fillStyle='#0b0f1a';rr(g,708,y2-12,30,24,4);g.fill();g.fillStyle=col;rr(g,750,y2-16,52,32,6);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.fillRect(756,y2-12,40,6)});
      g.lineCap='round';g.lineWidth=22;con.forEach((j,i)=>{if(j<0)return;g.strokeStyle=cols[i];g.beginPath();g.moveTo(120,ly(i));g.bezierCurveTo(420,ly(i),420,ly(j),720,ly(j));g.stroke()});
      if(drag){g.strokeStyle=cols[drag.i];g.beginPath();g.moveTo(120,ly(drag.i));g.lineTo(drag.x,drag.y);g.stroke()}raf=requestAnimationFrame(draw)};draw();
    c.onpointerdown=e=>{const[x,y]=P(e);for(let i=0;i<4;i++)if(x<160&&Math.abs(y-ly(i))<45&&con[i]<0){drag={i,x,y};c.setPointerCapture(e.pointerId)}};
    c.onpointermove=e=>{if(drag){[drag.x,drag.y]=P(e)}};
    c.onpointerup=e=>{if(!drag)return;const[x,y]=P(e);for(let j=0;j<4;j++)if(x>660&&Math.abs(y-ly(j))<50&&R[j]===drag.i){con[drag.i]=j;sfx('click')}drag=null;if(con.every(v=>v>=0))fin()}}
  else if(kind==='card'){$('#mgp').textContent='Swipe the card through the reader at a steady speed — not too fast, not too slow.';let cx=60,drag=false,t0=0,msg='Swipe right';
    const draw=()=>{panel();g.fillStyle='#0c1020';g.fillRect(40,300,760,60);g.fillStyle='#3a425e';g.fillRect(40,250,760,50);g.fillStyle=msg.startsWith('Accepted')?'#4fd87a':'#ffcf2e';g.font='400 36px "Lilita One"';g.textAlign='center';g.fillText(msg,420,140);
      g.fillStyle='#e9eef7';rr(g,cx,200,220,140,14);g.fill();g.fillStyle='#3b6fe5';g.fillRect(cx,230,220,26);circle(g,cx+50,300,24,'#f0c090');raf=requestAnimationFrame(draw)};draw();
    c.onpointerdown=e=>{const[x,y]=P(e);if(x>cx&&x<cx+220){drag=true;t0=performance.now();c.setPointerCapture(e.pointerId)}};
    c.onpointermove=e=>{if(drag){cx=clamp(P(e)[0]-110,60,560)}};
    c.onpointerup=()=>{if(!drag)return;drag=false;const dt=(performance.now()-t0)/1000;if(cx<540){msg='Swipe all the way across';sfx('error')}else if(dt<.45){msg='Too fast. Try again.';sfx('error')}else if(dt>1.6){msg='Too slow. Try again.';sfx('error')}else{msg='Accepted!';return fin()}cx=60}}
  else if(kind==='fuel'){$('#mgp').textContent='Hold the button until the tank is full.';let f=0,hold=false;const draw=()=>{if(hold)f=Math.min(1,f+.009);panel();g.fillStyle='#0c1020';g.fillRect(320,60,200,380);g.fillStyle='#f59b23';g.fillRect(320,440-380*f,200,380*f);g.strokeStyle='#8890a8';g.lineWidth=6;g.strokeRect(320,60,200,380);
      circle(g,420,500,44,hold?'#c62f2f':'#e5383b','#fff',4);g.fillStyle='#fff';g.font='400 22px "Lilita One"';g.textAlign='center';g.fillText('HOLD',420,508);if(f>=1)return fin();raf=requestAnimationFrame(draw)};draw();
    c.onpointerdown=e=>{hold=true;c.setPointerCapture(e.pointerId)};c.onpointerup=()=>hold=false}
  else if(kind==='rocks'){$('#mgp').textContent='Tap 8 asteroids.';let hit=0;const rocks=Array.from({length:5},()=>({x:rand(-100,0),y:rand(80,480),v:rand(120,240),r:rand(26,44)}));let lt=performance.now();
    const draw=now=>{const dt=Math.min(.05,(now-lt)/1000);lt=now;panel();for(const r of rocks){r.x+=r.v*dt;if(r.x>900){r.x=-60;r.y=rand(80,480)}circle(g,r.x,r.y,r.r,'#7a6a5a','#4a3d32',4);circle(g,r.x-r.r*.3,r.y-r.r*.2,r.r*.25,'#5f5245')}
      g.fillStyle='#fff';g.font='400 30px "Lilita One"';g.textAlign='left';g.fillText(`Destroyed: ${hit}/8`,30,50);raf=requestAnimationFrame(draw)};raf=requestAnimationFrame(draw);
    c.onpointerdown=e=>{const[x,y]=P(e);for(const r of rocks)if(dist(x,y,r.x,r.y)<r.r+14){r.x=-60;r.y=rand(80,480);hit++;sfx('pop');if(hit>=8)fin();break}}}
  else if(kind==='seq'){$('#mgp').textContent='Tap the numbers 1 to 10 in order.';const pos=[...Array(10).keys()].sort(()=>Math.random()-.5);let next=1,bad=0;
    const cell=k=>[90+(k%5)*140,170+Math.floor(k/5)*170];const draw=()=>{panel();pos.forEach((n,k)=>{const[x,y]=cell(k);g.fillStyle=n+1<next?'#2f6b45':bad&&performance.now()-bad<300?'#7a2030':'#2a3352';rr(g,x,y,120,140,16);g.fill();g.fillStyle='#fff';g.font='400 56px "Lilita One"';g.textAlign='center';g.fillText(n+1,x+60,y+92)});raf=requestAnimationFrame(draw)};draw();
    c.onpointerdown=e=>{const[x,y]=P(e);pos.forEach((n,k)=>{const[cx2,cy2]=cell(k);if(x>cx2&&x<cx2+120&&y>cy2&&y<cy2+140){if(n+1===next){next++;sfx('click');if(next>10)fin()}else if(n+1>next){next=1;bad=performance.now();sfx('error')}}})}}
  else{$('#mgp').textContent='Stay here while the data transfers.';let f=0;const draw=()=>{f=Math.min(1,f+.004);panel();g.fillStyle='#fff';g.font='400 34px "Lilita One"';g.textAlign='center';g.fillText(f<1?'Transferring…':'Complete',420,190);
      g.fillStyle='#0c1020';g.fillRect(120,260,600,50);g.fillStyle='#3ad8d8';g.fillRect(120,260,600*f,50);for(let i=0;i<6;i++){const x=(f*1600+i*110)%600+120;g.fillStyle='#ffcf2e';g.fillRect(x,350,26,30)}if(f>=1)return fin();raf=requestAnimationFrame(draw)};draw()}}
