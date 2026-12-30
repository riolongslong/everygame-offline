/* The app's own soundtrack and menu sounds (owner's request: airy, slow, cool, futuristic; "nice clicking noises" with variety).
   Nothing here is a recording: every note is made on the phone as it plays, so it is original, weighs nothing and works offline.
   PIECES are the five tunes; they follow one another for ever and never play twice the same. UI sounds take their notes from the chord
   that is playing, so tapping about always fits the music. Each kind of tap has several sounds, dealt from a shuffled pack.
   EGAIR.music.start(ac,bus) / stop(), EGAIR.ui(kind,which), EGAIR.graph=()=>({ac,bus}). Hear it: node src/app/sound.js <folder>. */
window.EGAIR=(()=>{
  const hz=m=>440*Math.pow(2,(m-69)/12),R=Math.random,pick=a=>a[R()*a.length|0],rnd=(a,b)=>a+(b-a)*R();
  /* ---------- a small desk: dry, a long soft room, and echoes that cross from side to side ---------- */
  function desk(ac,out,o){const sr=ac.sampleRate,n=Math.floor(sr*o.room),b=ac.createBuffer(2,n,sr),k=Math.exp(-6.2/n);
    for(let c=0;c<2;c++){const d=b.getChannelData(c);let e=1,lp=0;for(let i=0;i<n;i++){e*=k;lp+=((R()*2-1)-lp)*(.12+.5*e);d[i]=lp*e*Math.min(1,i/(sr*.03))}}
    const dry=ac.createGain(),rev=ac.createGain(),cv=ac.createConvolver(),wet=ac.createGain(),echo=ac.createGain(),L=ac.createDelay(2),Rr=ac.createDelay(2),f1=ac.createGain(),f2=ac.createGain(),lpf=ac.createBiquadFilter();
    cv.buffer=b;wet.gain.value=o.wet;dry.connect(out);rev.connect(cv).connect(wet).connect(out);
    L.delayTime.value=o.beat*.75;Rr.delayTime.value=o.beat*1.5;f1.gain.value=f2.gain.value=o.fb;lpf.type='lowpass';lpf.frequency.value=2600;
    echo.connect(lpf).connect(L);L.connect(f1).connect(Rr);Rr.connect(f2).connect(L);
    const pl=pan(ac,-.65),pr=pan(ac,.65);L.connect(pl).connect(dry);Rr.connect(pr).connect(dry);L.connect(rev);
    /* the same desk with the faders up, for whatever carries the tune */const D={ac,dry,rev,echo,L,Rr,gain:o.gain||1,all:[dry,rev,cv,wet,echo,L,Rr,f1,f2,lpf]};D.lead={...D,gain:1.8};return D}
  function pan(ac,v){if(!ac.createStereoPanner)return ac.createGain();const p=ac.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,v));return p}
  /* one sound. a and r are the swell and the dying away; lp to lp2 is how the brightness moves; fm gives glass and metal */
  function tone(D,t,f,o){const ac=D.ac,g=ac.createGain(),dur=o.dur||.02,a=o.a||.004,r=o.r||.2,end=t+Math.max(a,dur)+r,p=pan(ac,o.pan||0);let into=g;
    if(o.lp){const fl=ac.createBiquadFilter();fl.type='lowpass';fl.Q.value=o.q||.6;fl.frequency.setValueAtTime(o.lp,t);if(o.lp2)fl.frequency.linearRampToValueAtTime(o.lp2,t+a);if(o.lp3)fl.frequency.linearRampToValueAtTime(o.lp3,end);fl.connect(g);into=fl}
    for(const d of o.det||[0]){const s=ac.createOscillator();s.type=o.type||'sine';s.detune.value=d;s.frequency.setValueAtTime(f,t);if(o.f2)s.frequency.exponentialRampToValueAtTime(o.f2,t+(o.gl||dur));
      if(o.fm){const m=ac.createOscillator(),mg=ac.createGain();m.frequency.value=f*(o.fr||2);mg.gain.setValueAtTime(f*o.fm,t);mg.gain.exponentialRampToValueAtTime(Math.max(.5,f*o.fm*.02),t+(o.fd||r*.6));m.connect(mg).connect(s.frequency);m.start(t);m.stop(end+.05)}
      if(o.vib){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=o.vr||4.6;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(o.vib,t+a+.6);l.connect(lg).connect(s.detune);l.start(t);l.stop(end+.05)}
      s.connect(into);s.start(t);s.stop(end+.05)}
    const v=(o.v||.1)*D.gain/Math.sqrt((o.det||[0]).length);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);if(dur>a)g.gain.setValueAtTime(v,t+dur);g.gain.exponentialRampToValueAtTime(v*.0008+1e-6,end);g.gain.linearRampToValueAtTime(0,end+.03);
    g.connect(p);send(D,p,o)}
  function send(D,p,o){if(o.dry!==0){if(o.dry==null)p.connect(D.dry);else{const s=D.ac.createGain();s.gain.value=o.dry;p.connect(s).connect(D.dry)}}if(o.rev){const s=D.ac.createGain();s.gain.value=o.rev;p.connect(s).connect(D.rev)}if(o.echo){const s=D.ac.createGain();s.gain.value=o.echo;p.connect(s).connect(D.echo)}}
  let hiss=null;function air(D,t,o){const ac=D.ac;if(!hiss||hiss.sampleRate!==ac.sampleRate){const n=ac.sampleRate*3,b=ac.createBuffer(1,n,n/3),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=R()*2-1;hiss=b}
    const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),p=pan(ac,o.pan||0),end=t+o.a+o.r;s.buffer=hiss;s.loop=true;f.type='bandpass';f.Q.value=o.q||.8;f.frequency.setValueAtTime(o.f,t);f.frequency.exponentialRampToValueAtTime(o.f2||o.f,end);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.v*D.gain,t+o.a);g.gain.linearRampToValueAtTime(0,end);s.connect(f).connect(g).connect(p);send(D,p,o);s.start(t,R()*2);s.stop(end+.02)}

  /* ---------- the instruments ---------- */
  const I={
    /* a wide, slow chord: two hollow voices a hair apart, opening and closing like breath */
    pad:(D,t,m,d,v,bright,p)=>tone(D,t,hz(m),{type:'sawtooth',det:[-7,6],a:d*.34,dur:d*.92,r:d*.95,lp:420,lp2:bright*1.7,lp3:340,q:.4,v,pan:p,dry:.55,rev:.75}),
    choir:(D,t,m,d,v,p)=>tone(D,t,hz(m),{type:'triangle',det:[-9,0,8],a:d*.4,dur:d*.85,r:d*.9,lp:700,lp2:2600,lp3:500,v,pan:p,vib:7,vr:4.2,dry:.35,rev:1}),
    sub:(D,t,m,d,v)=>{tone(D,t,hz(m),{a:d*.2,dur:d*.85,r:d*.5,v,rev:.08});tone(D,t,hz(m+12),{a:d*.3,dur:d*.85,r:d*.5,v:v*.5,rev:.3})},
    glass:(D,t,m,v,p)=>{tone(D,t,hz(m),{v,r:2.6,fm:1.1,fr:3.01,fd:.5,pan:p,dry:.6,rev:.7,echo:.5});tone(D,t,hz(m+12),{v:v*.25,r:1.2,pan:-p,dry:.4,rev:.6})},
    star:(D,t,m,v,p)=>tone(D,t,hz(m),{v,a:.01,r:1.5,pan:p,dry:.35,rev:.9,echo:.6}),
    pluck:(D,t,m,v,p)=>tone(D,t,hz(m),{type:'triangle',v,a:.006,r:.5,lp:2200,lp3:300,pan:p,dry:.6,rev:.35,echo:.35}),
    keys:(D,t,m,v,p)=>{tone(D,t,hz(m),{v,a:.008,dur:.1,r:2.2,fm:.55,fr:1,fd:1.2,pan:p,dry:.7,rev:.5,echo:.2});tone(D,t,hz(m),{v:v*.35,r:.25,fm:2,fr:7,fd:.08,pan:p,rev:.3})},
    /* a far-off voice that slides between two notes */
    call:(D,t,m,m2,d,v,p)=>tone(D,t,hz(m),{f2:hz(m2),gl:d*.5,a:d*.3,dur:d*.7,r:d*.6,v,vib:14,pan:p,dry:.25,rev:1,echo:.4}),
    beat:(D,t,v)=>tone(D,t,92,{f2:44,gl:.1,dur:.05,r:.32,v,lp:400,rev:.12}),
    tickle:(D,t,v,p)=>air(D,t,{f:rnd(5200,7600),q:3,v,a:.004,r:.05,pan:p,echo:.35,rev:.3}),
    wind:(D,t,d,v,p)=>air(D,t,{f:rnd(500,900),f2:rnd(900,2200),q:.7,v,a:d*.5,r:d*.5,pan:p,dry:.5,rev:.6})};

  /* ---------- the tunes: chords are midi notes, low to high; len is bars per chord; sc the notes a melody may use ---------- */
  const PIECES=[
    {id:'orbit',name:'High Orbit',bpm:58,len:2,ch:[[38,57,62,64,69],[40,56,59,64,66],[35,57,61,62,66],[43,59,62,66,69]],sc:[74,76,78,81,83,85,86,88,90],bright:1100,
      bar(D,t,q,c,n,e,s){if(n%2===0&&R()<.75){let k=t+q*pick([0,.5,1]);const go=pick([[0,2,4],[4,3,1],[2,4,5],[5,2,3]]),at=R()*3|0;for(const i of go.slice(0,e>.6?3:2)){I.glass(D,k,s[at+i],.085*rnd(.7,1),rnd(-.6,.6));k+=q*pick([.5,1,1.5])}}if(n%8===5&&e>.4)I.call(D,t,s[4],s[5],q*4,.035,rnd(-.5,.5))}},
    {id:'garden',name:'Glass Garden',bpm:66,len:2,ch:[[41,57,60,64,67],[45,55,60,64,71],[38,57,60,65,69],[43,55,59,62,69]],sc:[72,74,76,79,81,84,86,88],bright:900,
      bar(D,t,q,c,n,e,s){const pat=[0,2,1,3,2,4,3,2];for(let i=0;i<8;i++)if(R()<.32+e*.4)I.pluck(D,t+i*q/2+rnd(0,.012),c[1+pat[i]%4]+12+(i===5&&e>.5?12:0),.045*(i%4?.75:1),Math.sin((n*8+i)*.7)*.6);if(R()<.4*e+.1)I.star(D,t+q*rnd(0,3),pick(s)+12,.03,rnd(-.8,.8))}},
    {id:'shuttle',name:'Night Shuttle',bpm:74,len:2,ch:[[35,54,59,62,69],[43,55,59,62,66],[38,54,57,62,64],[45,55,57,61,64]],sc:[71,74,76,78,81,83,86],bright:1300,
      bar(D,t,q,c,n,e,s){if(e>.3){I.beat(D,t,.2*e);I.beat(D,t+q*2.5,.12*e);for(const i of[1,3])I.tickle(D,t+q*i,.035*e,i===1?-.5:.5)}for(let i=0;i<4;i++)if(e>.2)tone(D,t+q*i+q/2,hz(c[0]+12),{type:'triangle',v:.05*e,r:.28,lp:700,lp3:200,rev:.2});if(n%4<2&&R()<.8){const k=n%4*2;[0,1.5,3].forEach((b,i)=>{if(R()<.8)I.keys(D,t+q*b,s[(k+i*2)%s.length],.06,rnd(-.4,.4))})}}},
    {id:'tide',name:'Moon Tide',bpm:52,len:2,ch:[[36,55,60,62,67],[44,56,60,63,67],[39,55,58,62,65],[41,56,60,63,67]],sc:[72,74,75,79,82,84,87],bright:800,choir:1,
      bar(D,t,q,c,n,e,s){if(n%4===1||n%4===3&&e>.5)I.call(D,t+q*.5,pick(s.slice(0,4)),pick(s.slice(1,5)),q*3.2,.045,rnd(-.4,.4));if(R()<.5)I.glass(D,t+q*pick([1,2,2.5]),pick(s),.06,rnd(-.7,.7))}},
    {id:'dawn',name:'First Light',bpm:62,len:2,ch:[[40,56,59,63,66],[45,57,61,64,68],[37,56,59,64,66],[42,54,57,61,68]],sc:[71,73,75,76,78,80,83,85,87],bright:1500,choir:1,
      bar(D,t,q,c,n,e,s){if(n%2===0){const m=[[2,4,5],[5,4,2],[1,2,4],[4,6,5]][(n/2|0)%4];m.forEach((d,i)=>{if(i<2||R()<.7)I.keys(D,t+q*[0,1,2.5][i],s[d],.07,(i-1)*.3)})}else if(R()<.6)I.star(D,t+q*rnd(.5,2.5),pick(s)+12,.035,rnd(-.8,.8))}}];
  const LOUD=5.2;/* over everything, before the page's own music volume */
  const BARS=32;/* about two minutes a tune */
  function bar(D,P,n,t){const q=60/P.bpm,B=q*4,c=P.ch[Math.floor(n/P.len)%P.ch.length],e=Math.sin(Math.PI*Math.min(1,(n+1)/BARS))**.8;
    if(n%P.len===0&&n<BARS){const d=B*P.len;c.slice(1).forEach((m,i)=>I.pad(D,t+i*q*.35,m,d,.036*(1-i*.12),P.bright*(.55+.6*e),(i-1.5)*.45));I.sub(D,t,c[0],d,.075);if(P.choir&&e>.3||e>.75)I.choir(D,t+q,c[3]+12,d*.9,.022,rnd(-.3,.3));if(n%8===0)I.wind(D,t,B*3.5,.03,rnd(-.6,.6))}
    if(n>=2&&n<BARS-2)P.bar(D.lead,t,q,c,n,e,P.sc);return{len:B,c,sc:P.sc}}

  /* ---------- playing ---------- */
  let M=null,now_=null;const KEY='eg.air';
  const music={on:()=>!!M,name:()=>M?M.P.name:'',
    /* the tune goes on from where it was when you come back from a game */
    start(ac,bus){if(M)return;let s=null;try{s=JSON.parse(sessionStorage.getItem(KEY))}catch(e){}const i=s&&PIECES[s.i]?s.i:R()*PIECES.length|0,n=s&&s.n<BARS-6?s.n-s.n%2:0;
      const out=ac.createGain();out.gain.setValueAtTime(0,ac.currentTime);out.gain.linearRampToValueAtTime(LOUD,ac.currentTime+2.5);out.connect(bus);M={ac,out,i,n,P:PIECES[i],D:desk(ac,out,{room:4.2,wet:1.5,beat:60/PIECES[i].bpm,fb:.42}),t:ac.currentTime+.15};tick();M.timer=setInterval(tick,400)},
    stop(){if(!M)return;const m=M;M=null;now_=null;clearInterval(m.timer);const t=m.ac.currentTime;try{m.out.gain.cancelScheduledValues(t);m.out.gain.setTargetAtTime(0,t,.12)}catch(e){}setTimeout(()=>{try{m.out.disconnect();m.D.all.forEach(x=>x.disconnect())}catch(e){}},900)},
    next(){if(M){M.n=BARS}}};
  function tick(){const m=M;if(!m||m.ac.state==='suspended')return;if(m.t<m.ac.currentTime)m.t=m.ac.currentTime+.05;
    while(m.t<m.ac.currentTime+1.4){if(m.n>=BARS){m.i=(m.i+1)%PIECES.length;m.P=PIECES[m.i];m.n=0;m.t+=1.5;const b=60/m.P.bpm;m.D.L.delayTime.setTargetAtTime(b*.75,m.t,.4);m.D.Rr.delayTime.setTargetAtTime(b*1.5,m.t,.4)}
      const r=bar(m.D,m.P,m.n,m.t);now_=r;m.t+=r.len;m.n++;try{sessionStorage.setItem(KEY,JSON.stringify({i:m.i,n:m.n}))}catch(e){}}}

  /* ---------- menu sounds. N(i) is a note of the chord that is playing, i steps up ---------- */
  const N=i=>{const s=now_?now_.sc:PIECES[0].sc,k=((i%s.length)+s.length)%s.length;return s[k]+12*Math.floor(i/s.length)};
  const U={
    tap:[(D,t)=>tone(D,t,hz(N(R()*4|0)),{v:.13,r:.16,fm:.5,fr:2,fd:.05,rev:.2}),
      (D,t)=>{tone(D,t,hz(N(2+(R()*3|0))),{type:'triangle',v:.1,r:.1,lp:3000,lp3:600,rev:.18});air(D,t,{f:6000,q:2,v:.05,a:.001,r:.02})},
      (D,t)=>tone(D,t,hz(N(1))*.75,{f2:hz(N(1+(R()*3|0))),gl:.045,dur:.04,r:.12,v:.13,rev:.22}),
      (D,t)=>{tone(D,t,620,{f2:300,gl:.04,r:.07,v:.16});tone(D,t+.012,hz(N(4)),{v:.05,r:.25,rev:.4})},
      (D,t)=>{tone(D,t,hz(N(3)),{v:.09,r:.09,rev:.2,pan:-.3});tone(D,t+.05,hz(N(5)),{v:.07,r:.16,rev:.3,pan:.3})},
      (D,t)=>{tone(D,t,hz(N(0)+12),{v:.07,r:.3,fm:1.4,fr:3.01,fd:.06,rev:.35})}],
    tick:[0,1,2,3].map(k=>(D,t)=>{air(D,t,{f:3600+k*700,q:4,v:.16,a:.001,r:.018});tone(D,t,hz(N(k)+12),{v:.075,r:.07,rev:.15,pan:(k-1.5)*.2})}),
    /* the five places along the bottom bar, each its own note, low to high */
    tab:[(D,t,w)=>{const k=(w||0)%6;tone(D,t,hz(N(k)),{v:.12,r:.3,fm:.35,fr:2,fd:.1,rev:.35,pan:(k-2)*.22});tone(D,t+.055,hz(N(k+2)),{v:.06,r:.35,rev:.4,pan:(k-2)*.22})}],
    open:[(D,t)=>{air(D,t,{f:500,f2:3800,v:.07,a:.13,r:.16,rev:.4});[0,2,4].forEach((k,i)=>tone(D,t+i*.045,hz(N(k)),{v:.06,r:.4,rev:.4,pan:(i-1)*.4}))},
      (D,t)=>{air(D,t,{f:700,f2:3000,v:.06,a:.16,r:.14,rev:.4});tone(D,t,hz(N(1)-12),{f2:hz(N(1)),gl:.12,dur:.1,a:.02,r:.35,v:.1,rev:.4})},
      (D,t)=>{[1,3,5].forEach((k,i)=>tone(D,t+i*.03,hz(N(k)),{type:'triangle',v:.05,a:.02,r:.5,lp:2400,rev:.5,pan:(1-i)*.4}))}],
    close:[(D,t)=>{air(D,t,{f:3000,f2:450,v:.06,a:.04,r:.18,rev:.3});tone(D,t,hz(N(3)),{f2:hz(N(0)),gl:.12,dur:.08,r:.16,v:.08,rev:.3})},
      (D,t)=>{tone(D,t,hz(N(4)),{v:.07,r:.14,rev:.25});tone(D,t+.055,hz(N(1)),{v:.08,r:.25,rev:.3})}],
    on:[(D,t)=>{tone(D,t,hz(N(1)),{v:.09,r:.1,rev:.2});tone(D,t+.06,hz(N(4)),{v:.1,r:.28,rev:.35})}],
    off:[(D,t)=>{tone(D,t,hz(N(4)),{v:.08,r:.1,rev:.2});tone(D,t+.06,hz(N(0)),{v:.09,r:.24,rev:.3})}],
    star:[(D,t)=>[0,2,4,6].forEach((k,i)=>tone(D,t+i*.05,hz(N(k)+12),{v:.05,r:.5,fm:.6,fr:3.01,fd:.1,rev:.5,pan:Math.sin(i*2)*.5}))],
    good:[(D,t)=>[2,4,7].forEach((k,i)=>tone(D,t+i*.075,hz(N(k)),{v:.08,r:.6,fm:.5,fr:2,fd:.2,rev:.45}))],
    /* going into a game: a lift-off. Every room of the app has its own */
    launch:[[0,2,4],[4,2,5],[0,4,7],[2,3,5],[5,3,7],[1,4,6],[3,0,5],[0,1,4],[6,4,2],[2,5,8],[0,3,6]].map((p,w)=>(D,t)=>{
      tone(D,t,hz(N(0)-24),{f2:hz(N(0)-12),gl:.22,a:.02,dur:.2,r:.3,v:.13,rev:.2});air(D,t,{f:300+w*30,f2:5200,v:.09,a:.2,r:.22,q:.9,rev:.5});
      p.forEach((k,i)=>tone(D,t+.02+i*.06,hz(N(k)),w%3===0?{v:.1,r:.6,fm:.8,fr:3.01,fd:.2,rev:.5,pan:(i-1)*.4}:w%3===1?{type:'triangle',v:.1,r:.5,lp:4000,lp3:500,rev:.5,pan:(1-i)*.4}:{v:.11,f2:hz(N(k)+.15),r:.55,fm:.4,fr:1,fd:.3,rev:.5,pan:(i-1)*.3}))})};
  const pack={};function deal(k){const a=U[k];if(a.length<2)return 0;let p=pack[k];if(!p||!p.length){const l=pack[k+'_'];p=pack[k]=a.map((_,i)=>i).sort(()=>R()-.5);if(p[p.length-1]===l&&p.length>1)p.reverse()}return pack[k+'_']=p.pop()}
  let UD=null,lastT=0,lastK='';const A={LOUD,PIECES,U,I,desk,bar,BARS,music,graph:null,last:[],
    ui(kind,w){const n=performance.now(),big=kind==='launch'||kind==='tab';if(n-lastT<70&&!(big&&lastK!==kind))return true;const G=A.graph&&A.graph();if(!G||!U[kind])return false;lastT=n;lastK=kind;
      if(!UD||UD.ac!==G.ac){UD=desk(G.ac,G.bus,{room:1.5,wet:1.1,beat:.3,fb:.2,gain:1.7})}const i=kind==='launch'&&w!=null?w%U.launch.length:kind==='tick'&&w!=null?w%4:deal(kind);A.last.push(kind+i);if(A.last.length>40)A.last.shift();try{U[kind][i](UD,G.ac.currentTime+.008,w)}catch(e){}return true},
    /* what the old names mean here */alias:{click:'tick',tap:'tap',ui:'tap',tab:'tick',open:'open',close:'close',good:'good',win:'good',coin:'star',hint:'star',tick:'tick',pop:'tap',flip:'tick'},
    /* listens to the whole page, so nothing has to be wired by hand */
    listen(rooms){const hush='input:not([type=checkbox]):not([type=radio]),textarea,select';document.addEventListener('click',e=>{const x=e.target;if(!x||!x.closest||x.closest(hush))return;const b=x.closest('a[href],button,[role=button],[role=tab],[role=switch],summary,label');if(!b||b.disabled)return;const q=s=>b.matches(s),h=b.getAttribute('href')||'',tx=(b.textContent||'').trim();
      if(/(^|\/)[\w-]+\/(index\.html)?([?#].*)?$/.test(h)&&!/^https?:/.test(h))return A.ui('launch',rooms?rooms(b):0);
      if(b.closest('.ebar,.appbar,.abar,nav'))return A.ui('tab',[].indexOf.call(b.parentNode.children,b));
      if(q('[role=switch],[aria-checked]')||x.type==='checkbox')return A.ui(b.getAttribute('aria-checked')==='true'||x.checked===false?'off':'on');
      if(q('.x,.close,[data-a=close],[data-x],[aria-label^=Close],[aria-label=Back]')||/^(×|✕|Close|Done|Cancel|Not now|Back)$/i.test(tx))return A.ui('close');
      if(q('[aria-haspopup],[aria-expanded=false],#sideBtn,.sideb'))return A.ui('open');
      if(q('[aria-pressed],[role=tab]')||b.closest('.cats,.seg3,.rg-seg'))return A.ui('tick',[].indexOf.call(b.parentNode.children,b));
      A.ui('tap')},true)}};
  return A})();
