/* ===================== GRAINFALL: screens and controls ===================== */
const $=s=>document.querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const sfx=n=>{try{RG.sfx(n)}catch(e){}};const TAU=Math.PI*2;
const METAK='eg.grainfall.meta',SAVEK='eg.grainfall.saves',LASTK='eg.grainfall.last';
const DEFSET={pen:0,pens:3,scale:1,speed:1,minimap:1,menu:1,side:0,grid:0,bg:0,dot:1};
let META={done:{},disc:{},hint:{},diff:'easy',placed:0,el:'sand',set:{}};try{Object.assign(META,JSON.parse(localStorage.getItem(METAK)||'{}'))}catch(e){}
const S=Object.assign({},DEFSET,META.set||{});
const saveMeta=()=>{META.set=S;try{localStorage.setItem(METAK,JSON.stringify(META))}catch(e){}};
const getSaves=()=>{try{return JSON.parse(localStorage.getItem(SAVEK)||'[]')}catch(e){return[]}};
const putSaves=a=>{try{localStorage.setItem(SAVEK,JSON.stringify(a));return true}catch(e){toast('Storage is full. Delete an old save first.');return false}};
Object.assign(DSEEN,META.disc);
const PENS=['free','line','lock'],SCALES=[1,2,4],SPEEDS=[1,2,4,.5],GRIDS=[0,2,4,8,16],BGS=['none','line','air','blur','shade'],DOTS=['S','M','L'];
const G={on:false,mode:'',ch:null,ci:-1,c:null,tool:'draw',el:E[META.el]||E.sand,paused:false,pen:null,ink:0,spark:0,raf:0,hold:0,won:false,gc:null,gx:null,img:null,u32:null,view:null,target:null,hover:null,f:0,boom:0,lastBoom:0,demoT:0,hinted:false,
  cam:{x:0,y:0},dir:0,clip:null,ctl:{l:0,r:0,u:0,act:0},fps:60,fpsT:0,fpsN:0,dotN:0,acc:0,trail:null,tip:''};
function toast(t,ms){const el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),ms||2600)}
function modal(h){const o=$('#ov');o.innerHTML=`<div class="sh" role="dialog" aria-modal="true">${h}</div>`;o.hidden=false;return o.firstChild}
function closeModal(){$('#ov').hidden=true;$('#ov').innerHTML=''}
let achDef=false;function ach(id){try{if(!window.EGA)return;if(!achDef){EGA.define('grainfall','Grainfall',ACH.map(a=>({id:a[0],n:a[1],d:a[2],c:a[3]})));achDef=true}if(!EGA.has('grainfall',id))EGA.unlock('grainfall',id)}catch(e){}}
const col=k=>{const i=E[k];return k==='fire'?'linear-gradient(#ffd060,#ff5a1e)':k==='zap'?'radial-gradient(#fff,#ffe680)':k==='magma'?'linear-gradient(#ffb040,#e8461a)':`rgb(${CR[i]},${CG[i]},${CB[i]})`};
const doneN=d=>CH.filter((c,i)=>(!d||c.d===d)&&META.done[i]).length;
const penR=()=>Math.max(0,S.pens-1);
/* ---------- grid + drawing ---------- */
function cellPx(){const m=innerWidth<760;return(m?[1.5,2,3]:[2,3,4.5])[S.dot]}
function newGrid(el,cell){const r=el.getBoundingClientRect();let c=cell,w,h;for(;;){w=Math.max(40,r.width/c|0);h=Math.max(40,r.height/c|0);if(w*h<=110000)break;c+=.5}if(SHG.on)w=h=SHN;
  initGrid(w,h);G.gc=document.createElement('canvas');G.gc.width=w;G.gc.height=h;G.gx=G.gc.getContext('2d');G.img=G.gx.createImageData(w,h);G.u32=new Uint32Array(G.img.data.buffer);G.trail=null;G.cam={x:0,y:0}}
function viewSize(){const z=G.mode==='play'?S.scale:1;return[W/z,H/z]}
function clampCam(){const[vw,vh]=viewSize();G.cam.x=Math.max(0,Math.min(W-vw,G.cam.x));G.cam.y=Math.max(0,Math.min(H-vh,G.cam.y))}
function draw(){const c=G.target;if(!c||!G.u32)return;const r=c.getBoundingClientRect();if(!r.width||!r.height)return;const d=Math.min(2,devicePixelRatio||1),cw=Math.round(r.width*d),chh=Math.round(r.height*d);if(c.width!==cw||c.height!==chh){c.width=cw;c.height=chh}
  const bg=G.mode==='play'?S.bg:0;render(G.u32,bg);
  if(bg===4){const u=G.u32;for(let p=W;p<N-W;p++){if(!T[p])continue;const v=u[p];if(!T[p-W])u[p]=(v&0xff000000)|Math.min(255,((v>>16)&255)+50)<<16|Math.min(255,((v>>8)&255)+50)<<8|Math.min(255,(v&255)+50);else if(!T[p+W])u[p]=(v&0xff000000)|(((v>>16)&255)*.6|0)<<16|(((v>>8)&255)*.6|0)<<8|((v&255)*.6|0)}}
  G.gx.putImageData(G.img,0,0);let src=G.gc;
  if(bg===3){if(!G.trail||G.trail.width!==W){G.trail=document.createElement('canvas');G.trail.width=W;G.trail.height=H}const tg=G.trail.getContext('2d');tg.globalAlpha=.35;tg.drawImage(G.gc,0,0);tg.globalAlpha=1;src=G.trail}
  const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.fillStyle='#000';g.fillRect(0,0,cw,chh);clampCam();const[vw,vh]=viewSize();
  const s=Math.min(cw/vw,chh/vh),ox=Math.round((cw-vw*s)/2),oy=Math.round((chh-vh*s)/2);g.imageSmoothingEnabled=false;g.drawImage(src,G.cam.x,G.cam.y,vw,vh,ox,oy,vw*s,vh*s);G.view={s:s/d,ox:ox/d,oy:oy/d};
  g.save();g.beginPath();g.rect(ox,oy,vw*s,vh*s);g.clip();g.setTransform(s,0,0,s,ox-G.cam.x*s,oy-G.cam.y*s);
  if(bg===1){g.strokeStyle='rgba(110,160,255,.55)';g.lineWidth=.35;g.beginPath();for(let j=0;j<AH;j++)for(let i=0;i<AW;i++){const a=j*AW+i,vx=AX[a],vy=AY[a];if(Math.abs(vx)+Math.abs(vy)<.06)continue;const x=i*4+2,y=j*4+2,m=Math.hypot(vx,vy)||1,k=Math.min(3.5,1+m*2.5);g.moveTo(x,y);g.lineTo(x+vx/m*k,y+vy/m*k)}g.stroke()}
  drawEnts(g,s);if(G.mode!=='play'){g.restore();return}if(SHG.on)shPens(g,s,d);g.lineWidth=1.2/s*d;
  if(G.c){g.strokeStyle='rgba(255,226,120,.85)';g.setLineDash([4/s*d,3/s*d]);if(G.c.reg){const q=G.c.reg;g.strokeRect(q[0]-.5,q[1]-.5,q[2]-q[0]+2,q[3]-q[1]+2)}if(G.c.line!=null){g.beginPath();g.moveTo(0,G.c.line+.5);g.lineTo(W,G.c.line+.5);g.stroke()}g.setLineDash([])}
  const P=G.pen,h=G.hover;g.strokeStyle='rgba(255,255,255,.6)';
  if(P&&(G.tool==='create'||(G.tool==='copy'&&!G.clip))){g.setLineDash([3/s*d,2/s*d]);const x0=Math.min(P.sx,P.x),y0=Math.min(P.sy,P.y);g.strokeRect(x0,y0,Math.abs(P.x-P.sx)+1,Math.abs(P.y-P.sy)+1);g.setLineDash([])}
  else if(P&&G.tool==='draw'&&S.pen===1){g.beginPath();g.moveTo(P.sx+.5,P.sy+.5);g.lineTo(P.x+.5,P.y+.5);g.stroke()}
  if(h&&G.tool==='copy'&&G.clip){g.setLineDash([3/s*d,2/s*d]);g.strokeRect(h.x-(G.clip.w>>1),h.y-(G.clip.h>>1),G.clip.w,G.clip.h);g.setLineDash([])}
  else if(h&&!P&&['draw','erase','drag','bubble','air','wind'].includes(G.tool)){if(S.grid&&G.tool==='draw'){const q=snap(h.x,h.y);g.strokeRect(q[0],q[1],S.grid,S.grid)}else{g.beginPath();g.arc(h.x+.5,h.y+.5,penR()+.6,0,TAU);g.stroke()}}
  g.restore()}
function drawMini(){const m=$('#mm');const show=G.mode==='play'&&S.scale>1&&S.minimap;m.hidden=!show;if(!show)return;const w=Math.min(150,innerWidth*.34),h=w*H/W,d=Math.min(2,devicePixelRatio||1);if(m.width!==Math.round(w*d)){m.width=Math.round(w*d);m.height=Math.round(h*d);m.style.width=w+'px';m.style.height=h+'px'}
  const g=m.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(G.gc,0,0,m.width,m.height);const[vw,vh]=viewSize(),k=m.width/W;g.strokeStyle='#ffe066';g.lineWidth=1.5*d;g.strokeRect(G.cam.x*k,G.cam.y*k,vw*k,vh*k)}
/* ---------- painting ---------- */
const snap=(x,y)=>{const s=S.grid;return[Math.floor(x/s)*s,Math.floor(y/s)*s]};
function okEl(e){return!G.c||G.c.pal.includes(KEY[e])}
function paintCell(x,y,e,er){if(!inb(x,y))return 0;const p=y*W+x,t=T[p];
  if(er){if(t&&t!==E.wheel&&(!G.c||G.c.pal.includes(KEY[t])||K[t]===K_F||K[t]===K_G)){T[p]=0;Lf[p]=0}return 0}
  if(e===E.zap){if(COND[t]){if(!Lf[p])Lf[p]=12}else if(!t&&rnd()<.35)set(p,e);return 0}
  if(e===E.thunder){if(!t&&rnd()<.04)set(p,e);return 0}
  if(t)return 0;const lim=G.c&&G.c.ink?G.c.ink:0;if(lim&&G.ink>=lim){G.inkOut=1;return 0}
  set(p,e,DIRD[e]?(e===E.ant?(G.dir>2&&G.dir<6?4:0):G.dir):null);if(e===E.clone)Lf[p]=0;G.ink++;return 1}
function paintAt(cx,cy){const er=G.tool==='erase',e=G.el;let placed=0;
  if(S.grid&&!er){const[sx,sy]=snap(cx,cy);for(let y=sy;y<sy+S.grid;y++)for(let x=sx;x<sx+S.grid;x++)placed+=paintCell(x,y,e,false)}
  else{const r=penR();if(er)removeEntAt(cx,cy,r);for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(dx*dx+dy*dy>r*r+r*.8)continue;if(!er&&r>0&&K[e]!==K_S&&e!==E.zap&&e!==E.thunder&&rnd()<.55)continue;placed+=paintCell(cx+dx,cy+dy,e,er)}}
  if(placed){META.placed=(META.placed||0)+placed;if(META.placed>=1000)ach('first')}}
function line(x0,y0,x1,y1,fn){if(fn===paintAt)shDo('p',[x0,y0,x1,y1]);const n=Math.max(1,Math.abs(x1-x0),Math.abs(y1-y0));for(let i=0;i<=n;i++)fn(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n))}
function penTick(){const P=G.pen;if(!P)return;const t=G.tool;
  if(t==='draw'||t==='erase'){if(t==='draw'&&S.pen===1)return;let x=P.x,y=P.y;if(t==='draw'&&S.pen===2){if(P.ax==null&&(Math.abs(x-P.sx)>2||Math.abs(y-P.sy)>2))P.ax=Math.abs(x-P.sx)>=Math.abs(y-P.sy)?'x':'y';if(P.ax==='x')y=P.sy;else if(P.ax==='y')x=P.sx;else{x=P.sx;y=P.sy}}
    line(P.started?P.lx:x,P.started?P.ly:y,x,y,paintAt);P.started=1;P.lx=x;P.ly=y;inkHud()}
  else if(t==='air'){airBurst(P.x,P.y,penR()+8,.35);shDo('air',[P.x,P.y,penR()+8,.35])}
  else if(t==='bubble'){const r=penR()+2;for(let k=0;k<2;k++){const x=P.x+Math.round((rnd()*2-1)*r),y=P.y+Math.round((rnd()*2-1)*r);if(!inb(x,y)||rnd()<.5)continue;const p=y*W+x;if(T[p]===0)set(p,E.bubble);else if(K[T[p]]===K_L){T[p]=E.bubble;Lf[p]=lifeOf(E.bubble)}}}}
function dragMove(x0,y0,x1,y1){shDo('drag',[x0,y0,x1,y1]);const r=penR()+2,dx=x1-x0,dy=y1-y0;if(!dx&&!dy)return;const L=[];for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(i*i+j*j>r*r)continue;const x=x0+i,y=y0+j;if(!inb(x,y))continue;const p=y*W+x,t=T[p];if(!t||K[t]===K_S)continue;L.push([x+dx,y+dy,t,Lf[p],Sh[p],Dr[p]]);T[p]=0}
  for(const c of L){const[x,y,t,l,s,d]=c;if(!inb(x,y))continue;let p=y*W+x;if(T[p]){let ok=false;for(let k=0;k<8&&!ok;k++){const ax=x+DX[k],ay=y+DY[k];if(inb(ax,ay)&&!T[ay*W+ax]){p=ay*W+ax;ok=true}}if(!ok)continue}T[p]=t;Lf[p]=l;Sh[p]=s;Dr[p]=d;Up[p]=FR}}
function inkHud(){const el=$('#ink');if(!el)return;if(!G.c||!G.c.ink){el.hidden=true;return}el.hidden=false;const left=Math.max(0,G.c.ink-G.ink);el.textContent=`DOTS LEFT ${left}`;el.classList.toggle('out',left<=0);
  if(left<=0&&G.inkOut&&!G.inkWarned){G.inkWarned=1;toast('Out of dots. Tap CLEAR to reset the challenge.')}}
/* ---------- loop ---------- */
function loop(now){G.raf=requestAnimationFrame(loop);if(!G.on)return;
  if(G.mode==='demo'){step();entStep(G.ctl);if(++G.demoT>2600)demoScene();if(G.demoT%240===120)airPush(W*.5,H*.35,(rnd()-.5)*5,-1,W*.3);draw();return}
  G.fpsN++;if(now-G.fpsT>=1000){G.fps=Math.round(G.fpsN*1000/(now-G.fpsT));G.fpsN=0;G.fpsT=now}
  shTick(now);penTick();if(!G.paused){G.acc+=S.speed;while(G.acc>=1){G.acc-=1;step();entStep(G.ctl)}}
  G.f++;events(now);if(G.c&&G.f%6===0)goalTick();if(!G.c&&G.f%1200===0)autosave();if(G.f%15===0){G.dotN=dots();statSync();padSync()}draw();drawMini()}
function events(now){while(EVQ.length){const id=EVQ.shift();if(META.disc[id])continue;META.disc[id]=1;saveMeta();const D=DISCS.find(d=>d[0]===id);if(D){toast(`Discovered: ${D[1]}. ${D[2]}`,3200);sfx('reveal')}
    if(id==='boom')ach('boom');if(id==='flower')ach('bloom');const n=Object.keys(META.disc).length;if(n>=10)ach('chem');if(n>=DISCS.length)ach('book')}
  if(BOOMN!==G.boom){G.boom=BOOMN;if(now-G.lastBoom>140){sfx('boom');G.lastBoom=now}}}
function autosave(){if(G.mode!=='play'||G.c||SHG.on)return;try{localStorage.setItem(LASTK,encode())}catch(e){}}
function statSync(){const h=G.hover;$('#sFps').textContent=G.fps+'fps';$('#sXY').textContent=h?`x${h.x} y${h.y}`:'x- y-';$('#sDot').textContent='dot'+G.dotN;$('#sTip').textContent=S.menu?G.tip:''}
/* ---------- title demo ---------- */
function demoScene(){T.fill(0);Lf.fill(0);AX.fill(0);AY.fill(0);clearEnts();G.demoT=0;floorRow();
  const em=(x,y,t)=>{fill(x-2,y,x+2,y+1,E.clone);for(let yy=y;yy<=y+1;yy++)for(let xx=x-2;xx<=x+2;xx++)Lf[yy*W+xx]=t};
  em(fx(.12),fy(.04),E.sand);em(fx(.88),fy(.04),E.water);em(fx(.5),fy(.04),E.magma);
  fill(fx(.02),fy(.42),fx(.3),fy(.42)+1,E.wall);fill(fx(.7),fy(.38),fx(.98),fy(.38)+1,E.wall);fill(fx(.42),fy(.3),fx(.58),fy(.3)+1,E.glass);
  basin(fx(.62),fy(.7),fx(.96),fy(.96),E.glass);fill(fx(.05),H-4,fx(.3),H-3,E.sand);fill(fx(.05),H-6,fx(.3),H-5,E.seed,.3);
  fill(fx(.38),fy(.8),fx(.52),H-3,E.wood);fill(fx(.45),fy(.8)-1,fx(.45),fy(.8)-1,E.torch);for(let i=0;i<6;i++)set(fy(.15+rnd()*.15)*W+fx(.2+rnd()*.6),E.bird)}
/* ---------- menus ---------- */
function show(h){const V=$('#view');V.innerHTML=h;V.scrollTop=0;scrollTo(0,0)}
function titleV(){leaveGame();const nd=Object.keys(META.disc).length,sv=getSaves().length;
  show(`<div class="hero"><canvas id="heroC" aria-hidden="true"></canvas><h1 class="vh">Grainfall</h1></div><p class="lede">Thirty-four elements, wind, stick figures, fireworks and lightning. Pour, burn, grow and blow it all up.</p>
  <div class="menu"><button class="big" id="tPlay">Sandbox<small>Every element, no rules${localStorage.getItem(LASTK)?' · carries on where you left off':''}</small></button>
  <button class="big alt2" id="tCh">Challenges<small>${doneN()} of ${CH.length} done · Easy, Normal and Hard</small></button>
  <div class="two"><button class="alt" id="tBook">Recipe book <span class="dot">${nd}/${DISCS.length}</span></button><button class="alt" id="tSaves">My saves${sv?` <span class="dot">${sv}</span>`:''}</button></div>
  <button class="alt" id="tHow">How to play</button></div>`);
  $('#tPlay').onclick=()=>{sfx('click');startSandbox()};$('#tCh').onclick=()=>{sfx('click');challengesV()};$('#tBook').onclick=()=>{sfx('click');bookV()};$('#tSaves').onclick=()=>{sfx('click');savesV()};$('#tHow').onclick=()=>{sfx('click');howV()};
  requestAnimationFrame(()=>{const c=$('#heroC');if(!c)return;G.target=c;newGrid(c,3);G.mode='demo';DISC_ON=false;demoScene();G.on=true;gfTitle($('.hero'))})}
function head(t,extra){return `<div class="scrollhead"><button class="alt sm" id="bk">‹ Menu</button><h2>${t}</h2>${extra||''}</div>`}
function stopDemo(){if(G.mode==='demo'){G.on=false;G.mode='';clearEnts()}}
function challengesV(){stopDemo();const d=META.diff||'easy';
  show(head('Challenges',`<span class="cnt">${doneN()}/${CH.length}</span>`)+`<div class="seg" role="group" aria-label="Difficulty">${['easy','normal','hard'].map(k=>`<button data-d="${k}" aria-pressed="${k===d}">${k[0].toUpperCase()+k.slice(1)} <small>${doneN(k)}/4</small></button>`).join('')}</div>
  <div class="chs">${CH.map((c,i)=>c.d!==d?'':`<button class="chc${META.done[i]?' done':''}" data-c="${i}"><span class="num">${i%4+1}</span><b>${esc(c.n)}</b><small>${esc(c.goal)}</small><span class="els">${c.pal.map(k=>`<i style="background:${col(k)}" title="${NAME[E[k]]}"></i>`).join('')}${c.ink?'<em>Limited dots</em>':''}${c.sparks?'<em>One spark</em>':''}</span>${META.done[i]?'<span class="tick">✓</span>':''}</button>`).join('')}</div>
  <p class="mut">Each challenge has a hint if you get stuck. Easy ones teach the elements; Hard ones give you very little to work with.</p>`);
  $('#bk').onclick=titleV;$$('.seg button').forEach(b=>b.onclick=()=>{META.diff=b.dataset.d;saveMeta();sfx('tab');challengesV()});$$('.chc').forEach(b=>b.onclick=()=>{sfx('click');startCh(+b.dataset.c)})}
const bookHTML=()=>DISCS.map(d=>META.disc[d[0]]?`<div class="rc on"><b>${d[1]}</b><small>${d[2]}</small></div>`:`<div class="rc"><b>???</b><small>Hint: ${d[3]}</small></div>`).join('');
function bookV(){stopDemo();const n=Object.keys(META.disc).length;
  show(head('Recipe book',`<span class="cnt">${n}/${DISCS.length}</span>`)+`<p class="mut">Things you have made happen. The ones you have not found yet show a hint.</p><div class="book">${bookHTML()}</div>
  <h3>Elements</h3><div class="book els2">${PANEL.slice(0,4).flat().filter(Boolean).map(([,k])=>`<div class="rc on"><b><i style="background:${col(k)}"></i>${NAME[E[k]]}</b><small>${TIPS[k]}</small></div>`).join('')}</div>`);$('#bk').onclick=titleV}
const HOWTO=`<ul class="tips"><li>Pick a word from the panel, then drag on the black box. Hold still to keep pouring.</li><li>The left four columns are elements. The fifth is tools: wind, air, drag, bubbles, wheels, your stick figure, fighters, boxes, balls and Create, which turns what you drew into one solid object.</li><li>The last two columns are settings. Tap one to change it: pen style, pen size, zoom, speed, grid snapping, background and dot size.</li><li>Fan and Laser point the way you drag while drawing them.</li><li>Put a Player in, then move with ◀ ▶ (or the arrow keys), jump with ▲ and throw the selected element with ✦ (or Z).</li><li>SAVE keeps a creation, LOAD brings it back, SHARE copies a code anyone can paste into LOAD.</li><li>Every reaction you cause goes in the Recipe book, and the missing ones come with a hint. Challenges come in Easy, Normal and Hard, each with a hint.</li><li>Keys: Space starts and stops, E erases, [ and ] change the pen size.</li></ul>`;
function howV(){stopDemo();show(head('How to play')+HOWTO);$('#bk').onclick=titleV}
function savesV(){stopDemo();const L=getSaves();
  show(head('My saves')+`<div class="acts2"><button class="alt" id="paste">Paste a code</button></div>${L.length?`<div class="saves">${L.map((s,i)=>`<div class="sv"><img src="${s.thumb}" alt=""><div><b>${esc(s.name)}</b><small>${new Date(s.date).toLocaleDateString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</small></div><div class="sva"><button class="buy" data-l="${i}">Load</button><button class="alt sm" data-c="${i}">Copy code</button><button class="alt sm" data-x="${i}" aria-label="Delete ${esc(s.name)}">🗑</button></div></div>`).join('')}</div>`:'<p class="mut">Nothing saved yet. In the Sandbox, tap SAVE to keep what you have made.</p>'}`);
  $('#bk').onclick=titleV;$('#paste').onclick=pasteCode;
  $$('[data-l]').forEach(b=>b.onclick=()=>{const s=getSaves()[+b.dataset.l];if(s)startSandbox(s.code)});
  $$('[data-c]').forEach(b=>b.onclick=()=>{const s=getSaves()[+b.dataset.c];if(s)copyCode(s.code)});
  $$('[data-x]').forEach(b=>b.onclick=()=>{if(b.dataset.arm){const a=getSaves();a.splice(+b.dataset.x,1);putSaves(a);savesV()}else{b.dataset.arm=1;b.textContent='Delete?';setTimeout(()=>{if(b.isConnected){delete b.dataset.arm;b.textContent='🗑'}},2500)}})}
function copyCode(code){try{navigator.clipboard.writeText(code).then(()=>toast('Code copied. Paste it into LOAD on any device.'),()=>showCode(code))}catch(e){showCode(code)}}
function showCode(code){modal(`<h2>Your code</h2><p class="mut">Copy this and paste it into LOAD on any device.</p><textarea class="code" readonly>${esc(code)}</textarea><button class="big" id="oK">Done</button>`);$('.code').select();$('#oK').onclick=closeModal}
function pasteCode(){modal(`<h2>Paste a code</h2><p class="mut">Codes start with GF.</p><textarea class="code" id="pc" placeholder="GF2.…"></textarea><div class="row2"><button class="alt" id="oX">Cancel</button><button class="big" id="oK">Open</button></div>`);
  $('#oX').onclick=closeModal;$('#oK').onclick=()=>{const v=$('#pc').value.trim();let g=null;try{g=decode(v)}catch(e){}if(!g){toast('That code does not look right.');sfx('error');return}closeModal();if(G.mode==='play'&&!G.c){clearEnts();loadInto(g);toast('Loaded.')}else startSandbox(v)}}
/* ---------- game ---------- */
function enterGame(name,sub){stopDemo();document.body.classList.add('ingame');$('#game').hidden=false;$('#gname').textContent=name;$('#gsub').textContent=sub;$('#prog').hidden=!G.c;
  $('#bHint').textContent=G.c?'Hint':'Book';G.paused=false;G.pen=null;G.ink=0;G.spark=0;G.inkOut=0;G.inkWarned=0;G.won=false;G.hold=0;G.failShown=0;$('#prog').classList.remove('bad');clearEnts();G.clip=null;
  if(G.c&&!okEl(G.el))G.el=E[G.c.pal[0]];if(G.c&&!['draw','erase','wind','air','drag'].includes(G.tool))G.tool='draw';SIDE=G.c?0:S.side;panel();G.target=$('#cv');newGrid($('#stage'),cellPx());G.mode='play';DISC_ON=true;G.on=true;statSync()}
function startSandbox(code){G.ch=null;G.c=null;G.ci=-1;enterGame('Sandbox','Every element. No goal.');const c=code||localStorage.getItem(LASTK);let g=null;if(c)try{g=decode(c)}catch(e){}if(g)loadInto(g);if(code){try{localStorage.setItem(LASTK,code)}catch(e){}toast('Loaded.')}}
function startCh(i){G.ch=CH[i];G.ci=i;G.c={pal:G.ch.pal,ink:0,sparks:G.ch.sparks};const pd=S.dot,ps=S.scale;S.dot=1;S.scale=1;enterGame(G.ch.n,G.ch.goal);S.dot=pd;G.ch.setup(G.c);G.hinted=false;inkHud();toast(G.ch.goal,3000);sfx('open');if(ps!==1){S.scale=ps;panelSync()}}
function leaveGame(){if(G.mode==='play'&&!G.c)autosave();G.on=false;G.mode='';G.pen=null;SHG.on=false;SHG.host=false;clearEnts();document.body.classList.remove('ingame');$('#game').hidden=true;closeModal()}
/* the word panel */
function itemLabel(kind,k){if(kind==='el')return NAME[E[k]].toUpperCase();switch(k){case 'copy':return'COPYPASTE';case 'pen':return'PEN '+PENS[S.pen];case 'pens':return'PEN-S '+S.pens;case 'scale':return'SCALE x'+S.scale;case 'speed':return'SPEED x'+(S.speed===.5?'½':S.speed);
  case 'run':return G.paused?'START':'STOP';case 'upload':return'SHARE';case 'minimap':return'MINIMAP';case 'menu':return'MENU-'+(S.menu?'TIP':'OFF');case 'side':return'SIDE-'+(S.side?'OFF':'ON');case 'grid':return'GRID '+S.grid;case 'bg':return'BG-'+BGS[S.bg];case 'dot':return'DOT '+DOTS[S.dot];default:return k.toUpperCase()}}
function itemColour(kind,k){if(kind==='el')return LCOL[k]||'#fff';if(kind==='tool')return k==='erase'?'#f0f0f0':k==='copy'||k==='text'?'#ff8a8a':LCOL.tool;if(['upload','save','load'].includes(k))return LCOL.file;if(k==='run')return G.paused?'#7dff8a':'#ff7a7a';if(k==='minimap')return S.minimap?LCOL.set:'#8a8a8a';return LCOL.set}
const CH_TOOLS=['erase','wind','air','drag'],CH_SETS=['clear','pen','pens','scale','speed','run','minimap','menu','grid','bg'];
function itemOK(kind,k){if(SHG.on&&SH_NO.has(k))return false;if(!G.c)return true;if(kind==='el')return G.c.pal.includes(k);if(kind==='tool')return CH_TOOLS.includes(k);return CH_SETS.includes(k)}
function panel(){const P=$('#panel');let h='';for(let r=0;r<10;r++)for(let c=0;c<7;c++){const it=PANEL[c][r];if(!it){h+='<span class="pi nil"></span>';continue}const[kind,k]=it,ok=itemOK(kind,k);
    h+=`<button class="pi ${kind}" data-kind="${kind}" data-k="${k}" style="--c:${itemColour(kind,k)}"${ok?'':' disabled'}>${itemLabel(kind,k)}</button>`}
  P.innerHTML=h+`<div id="ink" hidden></div>`;panelSync();
  $$('.pi[data-k]',P).forEach(b=>{b.onclick=()=>pick(b.dataset.kind,b.dataset.k);b.onmouseenter=()=>{G.tip=TIPS[b.dataset.k]||'';statSync()}})}
function panelSync(){$$('#panel .pi[data-k]').forEach(b=>{const kind=b.dataset.kind,k=b.dataset.k;const on=kind==='el'?(G.tool==='draw'&&E[k]===G.el):kind==='tool'?k===G.tool:false;b.classList.toggle('on',on);if(kind==='set'){b.textContent=itemLabel(kind,k);b.style.setProperty('--c',itemColour(kind,k))}})}
function pick(kind,k){sfx('tap');G.tip=TIPS[k]||'';
  if(kind==='el'){G.el=E[k];G.tool='draw';META.el=k;saveMeta()}
  else if(kind==='tool'){if(k==='copy'&&G.tool==='copy'){G.clip=null;toast('Drag to copy an area.')}G.tool=k;if(k==='copy'&&!G.clip)toast('Drag to copy an area, then tap to paste.');if(k==='create')toast('Drag a box round what you drew.');if(k==='player')toast('Tap to place your stick figure.');if(k==='text')toast('Tap where the words should go.')}
  else setting(k);panelSync();statSync()}
function regrid(){const code=encode();newGrid($('#stage'),cellPx());const g=decode(code);if(g)loadInto(g);clearEnts()}
function setting(k){const cyc=(a,v)=>a[(a.indexOf(v)+1)%a.length];
  switch(k){case 'clear':if(G.c){startCh(G.ci);return}T.fill(0);Lf.fill(0);AX.fill(0);AY.fill(0);clearEnts();if(SHG.on)shDo('clear',[]);else try{localStorage.removeItem(LASTK)}catch(e){}toast('Cleared.');break;
    case 'pen':S.pen=(S.pen+1)%3;break;case 'pens':S.pens=S.pens>=9?1:S.pens+1;break;
    case 'scale':{S.scale=cyc(SCALES,S.scale);const[vw,vh]=viewSize(),h=G.hover;G.cam.x=(h?h.x:W/2)-vw/2;G.cam.y=(h?h.y:H/2)-vh/2;clampCam();if(S.scale>1)toast('Drag the minimap to look around.');break}
    case 'speed':S.speed=cyc(SPEEDS,S.speed);shDo('speed',[S.speed]);break;case 'run':G.paused=!G.paused;shDo('run',[G.paused?1:0]);break;
    case 'upload':copyCode(encode());break;case 'save':saveV();break;case 'load':loadV();break;case 'minimap':S.minimap=S.minimap?0:1;break;case 'menu':S.menu=S.menu?0:1;break;
    case 'side':S.side=S.side?0:1;SIDE=S.side;break;case 'grid':S.grid=cyc(GRIDS,S.grid);break;case 'bg':S.bg=(S.bg+1)%BGS.length;G.trail=null;break;
    case 'dot':S.dot=(S.dot+1)%3;regrid();break;
    case 'reset':Object.assign(S,DEFSET);SIDE=0;G.paused=false;regrid();toast('Settings reset.');break}
  saveMeta()}
function goalTick(){const c=G.c;let pr=0;try{pr=G.ch.check(c)}catch(e){}pr=Math.max(0,Math.min(1,pr||0));$('#prog i').style.width=(pr*100).toFixed(1)+'%';$('#prog b').textContent=Math.floor(pr*100)+'%';
  if(c.fail){$('#prog').classList.add('bad');if(!G.failShown){G.failShown=1;toast(c.fail+' Tap CLEAR to try again.',3400);sfx('bad')}return}$('#prog').classList.remove('bad');
  if(pr>=1&&!G.won){if(++G.hold>=6)win()}else G.hold=0}
function win(){G.won=true;const i=G.ci,first=!META.done[i];META.done[i]=1;saveMeta();let chips=0;
  if(first){try{if(window.EGS&&EGS.earn)chips=EGS.earn({easy:8,normal:15,hard:25}[G.ch.d],'Grainfall')||0}catch(e){}}
  for(const d of['easy','normal','hard'])if(doneN(d)===4)ach(d);if(G.ch.d==='hard'&&!G.hinted)ach('nohint');sfx('fanfare');
  const nx=CH.findIndex((c,k)=>k>i&&!META.done[k]);
  setTimeout(()=>{if(G.mode!=='play')return;modal(`<p class="kick">${G.ch.d} challenge</p><h2>${esc(G.ch.n)}: done!</h2><p>${esc(G.ch.goal)}</p>${chips?`<p class="gain">+${chips} chips</p>`:''}${!G.hinted&&G.ch.d==='hard'?'<p class="mut">No hint needed. Nicely done.</p>':''}
    <div class="row2"><button class="alt" id="oS">Keep playing</button><button class="big" id="oN">${nx>=0?'Next challenge':'All challenges'}</button></div>`);
    $('#oS').onclick=closeModal;$('#oN').onclick=()=>{closeModal();if(nx>=0){META.diff=CH[nx].d;saveMeta();startCh(nx)}else{leaveGame();titleV();challengesV()}}},500)}
function hintV(){if(!G.c)return book();G.hinted=true;META.hint[G.ci]=1;saveMeta();sfx('hint');const c=G.ch;
  modal(`<p class="kick">${c.d} · hint</p><h2>${esc(c.n)}</h2><p><b>Goal:</b> ${esc(c.goal)}</p><p class="hint">${esc(c.hint)}</p><button class="big" id="oK">Back to it</button>`);$('#oK').onclick=closeModal}
function book(){const n=Object.keys(META.disc).length;modal(`<h2>Recipe book <span class="cnt">${n}/${DISCS.length}</span></h2><div class="book sm">${bookHTML()}</div><button class="big" id="oK">Back</button>`);$('#oK').onclick=closeModal}
function saveV(){const n=getSaves().length+1;modal(`<h2>Save</h2><label class="fl">Name<input id="nm" maxlength="40" value="Creation ${n}"></label><div class="row2"><button class="alt" id="oX">Cancel</button><button class="big" id="oK">Save</button></div>`);$('#nm').select();
  $('#oX').onclick=closeModal;$('#oK').onclick=()=>{const tc=document.createElement('canvas'),tw=160,th=Math.max(40,Math.round(160*H/W));tc.width=tw;tc.height=th;const g=tc.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(G.gc,0,0,tw,th);
    const a=getSaves();a.unshift({name:$('#nm').value.trim()||'Creation '+n,date:Date.now(),code:encode(),thumb:tc.toDataURL('image/jpeg',.7)});if(a.length>16)a.length=16;if(putSaves(a)){closeModal();toast('Saved.');sfx('good');ach('save')}}}
function loadV(){const L=getSaves();modal(`<h2>Load</h2>${L.length?`<div class="saves sm">${L.map((s,i)=>`<button class="sv" data-l="${i}"><img src="${s.thumb}" alt=""><div><b>${esc(s.name)}</b><small>${new Date(s.date).toLocaleDateString('en-GB',{day:'numeric',month:'short'})}</small></div></button>`).join('')}</div>`:'<p class="mut">Nothing saved yet.</p>'}<div class="row2"><button class="alt" id="oX">Cancel</button><button class="alt" id="oP">Paste a code</button></div>`);
  $('#oX').onclick=closeModal;$('#oP').onclick=pasteCode;$$('.sh [data-l]').forEach(b=>b.onclick=()=>{const s=getSaves()[+b.dataset.l];const g=s&&decode(s.code);if(g){clearEnts();loadInto(g);closeModal();toast('Loaded '+s.name+'.')}})}
function menuV(){const was=G.paused;if(!SHG.on)G.paused=true;panelSync();modal(`<h2>${G.c?esc(G.ch.n):'Sandbox'}</h2>${G.c?`<p class="mut">${esc(G.ch.goal)}</p>`:''}<div class="acts2"><button class="big" id="oR">Resume</button><button class="alt" id="oB">Recipe book</button><button class="alt" id="oH">How to play</button><button class="alt" id="oL">${G.c?'Leave challenge':'Leave sandbox'}</button></div>`);
  $('#oR').onclick=()=>{closeModal();G.paused=was;panelSync()};$('#oB').onclick=()=>{G.paused=was;panelSync();book()};$('#oH').onclick=()=>{G.paused=was;panelSync();modal(`<h2>How to play</h2>${HOWTO}<button class="big" id="oK">Back</button>`);$('#oK').onclick=closeModal};
  $('#oL').onclick=()=>{const ch=!!G.c;leaveGame();titleV();if(ch)challengesV()}}
/* text stamping: a tiny 3×5 font of our own */
const FONT={A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',G:'011100101101011',H:'101101111101101',I:'111010010010111',J:'001001001101010',K:'101101110101101',L:'100100100100111',M:'101111111101101',N:'110101101101101',O:'010101101101010',P:'110101110100100',Q:'010101101110011',R:'110101110101101',S:'011100010001110',T:'111010010010010',U:'101101101101111',V:'101101101101010',W:'101101111111101',X:'101101010101101',Y:'101101010010010',Z:'111001010100111',
  '0':'111101101101111','1':'010110010010111','2':'110001010100111','3':'110001010001110','4':'101101111001001','5':'111100110001110','6':'011100110101010','7':'111001010010010','8':'010101010101010','9':'010101011001110','!':'010010010000010','?':'110001010000010','.':'000000000000010',',':'000000000010100','-':'000000111000000',"'":'010010000000000',':':'000010000010000',' ':'000000000000000'};
function stampText(x0,y0,txt){const s=Math.max(1,S.pens>>1),e=G.el||E.sand;let x=x0;for(const ch of txt.toUpperCase()){const f=FONT[ch]||FONT['?'];for(let r=0;r<5;r++)for(let c=0;c<3;c++)if(f[r*3+c]==='1')for(let j=0;j<s;j++)for(let i=0;i<s;i++){const xx=x+c*s+i,yy=y0+r*s+j;if(inb(xx,yy)&&!T[yy*W+xx])set(yy*W+xx,e)}x+=4*s}}
function textAt(p){modal(`<h2>Text</h2><label class="fl">Words, written in ${NAME[G.el]}<input id="tx" maxlength="40" placeholder="Hello"></label><div class="row2"><button class="alt" id="oX">Cancel</button><button class="big" id="oK">Write</button></div>`);$('#tx').focus();
  $('#oX').onclick=closeModal;$('#oK').onclick=()=>{const t=$('#tx').value.trim();closeModal();if(t){stampText(p.x,p.y,t);shDo('text',[p.x,p.y,t.toUpperCase(),G.el||E.sand])}}}
/* ---------- input ---------- */
function toGrid(e){const r=$('#cv').getBoundingClientRect(),v=G.view;return{x:Math.floor(G.cam.x+(e.clientX-r.left-v.ox)/v.s),y:Math.floor(G.cam.y+(e.clientY-r.top-v.oy)/v.s)}}
function padSync(){const has=ENT.some(o=>o.type==='player'&&!o.dead);$('#pad').hidden=!has||G.mode!=='play'}
function bindInput(){const cv=$('#cv');
  cv.addEventListener('pointerdown',e=>{if(G.mode!=='play'||!G.view)return;e.preventDefault();const p=toGrid(e),t=G.tool;G.hover=p;
    if(t==='draw'&&G.el===E.zap&&G.c&&G.c.sparks!=null){if(G.spark>=G.c.sparks){toast('Only one spark in this challenge. Tap CLEAR to reset.');sfx('error');return}G.spark++;toast('Spark used.')}
    if(t==='wind'||t==='air')disc('wind');
    if(t==='wheel'){addWheel(p.x,p.y,penR()*2+6);shDo('wheel',[p.x,p.y,penR()*2+6]);sfx('place');return}if(t==='player'){if(addStick('player',p.x,p.y)){ach('player');padSync();toast('◀ ▶ to walk, ▲ to jump, ✦ to throw '+NAME[G.el]+'.')}return}
    if(t==='fighter'){addStick('fighter',p.x,p.y);return}if(t==='box'){addBody('box',p.x,p.y,penR()*2+5);shDo('body',['box',p.x,p.y,penR()*2+5]);return}if(t==='ball'){addBody('ball',p.x,p.y,penR()+3);shDo('body',['ball',p.x,p.y,penR()+3]);return}
    if(t==='text'){textAt(p);return}if(t==='copy'&&G.clip){pasteAt(p);return}
    G.pen={x:p.x,y:p.y,sx:p.x,sy:p.y,lx:p.x,ly:p.y,started:0};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
  cv.addEventListener('pointermove',e=>{if(G.mode!=='play'||!G.view)return;const p=toGrid(e);G.hover=p;const P=G.pen;if(e.pointerType==='mouse'&&!P&&G.f%4===0)statSync();if(!P)return;
    const dx=p.x-P.x,dy=p.y-P.y;if(dx||dy)G.dir=dirOf(dx,dy);
    if(G.tool==='wind'){if(dx||dy){airPush(p.x,p.y,dx*.9,dy*.9,penR()*2+6);shDo('wind',[p.x,p.y,dx*.9,dy*.9,penR()*2+6])}}else if(G.tool==='drag')dragMove(P.x,P.y,p.x,p.y);P.x=p.x;P.y=p.y});
  const up=()=>{const P=G.pen;if(!P)return;if(G.tool==='draw'&&S.pen===1)line(P.sx,P.sy,P.x,P.y,paintAt);else if(G.tool==='create')createAt(P);else if(G.tool==='copy'&&!G.clip)copyAt(P);else penTick();G.pen=null;inkHud()};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')G.hover=null});
  cv.addEventListener('wheel',e=>{if(S.scale>1&&G.view){G.cam.x+=e.deltaX/G.view.s;G.cam.y+=e.deltaY/G.view.s;clampCam();e.preventDefault()}},{passive:false});
  const mm=$('#mm'),mmGo=e=>{const r=mm.getBoundingClientRect(),[vw,vh]=viewSize();G.cam.x=(e.clientX-r.left)/r.width*W-vw/2;G.cam.y=(e.clientY-r.top)/r.height*H-vh/2;clampCam()};
  mm.addEventListener('pointerdown',e=>{e.preventDefault();mmGo(e);try{mm.setPointerCapture(e.pointerId)}catch(_){}mm._d=1});mm.addEventListener('pointermove',e=>{if(mm._d)mmGo(e)});mm.addEventListener('pointerup',()=>mm._d=0);
  const hold=(id,k)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();G.ctl[k]=1});for(const ev of['pointerup','pointerleave','pointercancel'])b.addEventListener(ev,()=>G.ctl[k]=0)};hold('#kL','l');hold('#kR','r');hold('#kU','u');hold('#kA','act');
  $('#bHint').onclick=hintV;$('#bMenu').onclick=menuV;
  const KM={arrowleft:'l',a:'l',arrowright:'r',d:'r',arrowup:'u',w:'u',z:'act',x:'act'};
  addEventListener('keydown',e=>{if(G.mode!=='play'||!$('#ov').hidden||e.target.closest('input,textarea'))return;const k=e.key.toLowerCase(),pl=ENT.some(o=>o.type==='player');
    if(pl&&KM[k]){G.ctl[KM[k]]=1;e.preventDefault();return}
    if(k===' '){G.paused=!G.paused;shDo('run',[G.paused?1:0]);panelSync();e.preventDefault()}else if(k==='e'){G.tool='erase';panelSync()}else if(k==='['){S.pens=Math.max(1,S.pens-1);panelSync()}else if(k===']'){S.pens=Math.min(9,S.pens+1);panelSync()}else if(k==='escape')menuV()});
  addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(KM[k])G.ctl[KM[k]]=0});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)autosave()})}
function rectOf(P){return[Math.max(0,Math.min(P.sx,P.x)),Math.max(0,Math.min(P.sy,P.y)),Math.min(W-1,Math.max(P.sx,P.x)),Math.min(H-1,Math.max(P.sy,P.y))]}
function copyAt(P){const[x0,y0,x1,y1]=rectOf(P),w=x1-x0+1,h=y1-y0+1;if(w<2||h<2)return;const c={w,h,t:new Uint8Array(w*h),l:new Int16Array(w*h),d:new Uint8Array(w*h)};for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=(y0+y)*W+x0+x;c.t[y*w+x]=T[p]===E.wheel?0:T[p];c.l[y*w+x]=T[p]===E.clone?Lf[p]:0;c.d[y*w+x]=Dr[p]}G.clip=c;toast('Copied. Tap to paste.');sfx('good')}
function pasteAt(p){const c=G.clip,x0=p.x-(c.w>>1),y0=p.y-(c.h>>1);for(let y=0;y<c.h;y++)for(let x=0;x<c.w;x++){const t=c.t[y*c.w+x];if(!t||!inb(x0+x,y0+y))continue;const q=(y0+y)*W+x0+x;set(q,t,c.d[y*c.w+x]);if(t===E.clone)Lf[q]=c.l[y*c.w+x]}sfx('place')}
function createAt(P){const[x0,y0,x1,y1]=rectOf(P),cells=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const p=y*W+x,t=T[p];if(!t||K[t]===K_G||K[t]===K_F||t===E.wheel)continue;const s=(Sh[p]-128)/128*CV[t];cells.push([x-x0,y-y0,`rgb(${CR[t]+s|0},${CG[t]+s|0},${CB[t]+s|0})`])}
  if(!cells.length){toast('Draw something first, then drag a box round it.');return}if(cells.length>2500){toast('That is too big. Try a smaller shape.');return}for(const c of cells)T[(y0+c[1])*W+x0+c[0]]=0;addBody('shape',x0,y0,0,cells);sfx('pop')}
function boot(){bindInput();requestAnimationFrame(loop);titleV()}
