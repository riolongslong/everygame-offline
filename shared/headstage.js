/* ===== The stage for the big-head games: pixel stadiums, crowd, movement, boots, balls, puffs and scoreboard =====
   Loaded after heads.js. The world is 960x540 with the ground at 470; scenes are painted at half that size and
   scaled up without smoothing, then washed out a little so the players and ball stand clear of the background. */
(function(){
const HK=window.HK,W=960,H=540,w=480,h=270,G=235,FONT='"Alegreya Sans SC","Barlow Condensed",sans-serif',TAU=Math.PI*2,hyp=Math.hypot;
HK.FONT=FONT;
const rng=s=>()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296};
const SKINS=['#f3cfa8','#e8b88a','#c98f5e','#8a5a38','#5e3a24'],HAIRS=['#2a1c12','#4a3020','#7a5230','#c8a050','#1a1410','#8a8a8a'];
/* rows of people; cheer lifts some of them with their arms up */
function crowd(g,x,y,cw,ch,o){const r=rng(o.seed||7),q=rng((o.seed||7)*31+5),sh=o.shirts;g.save();g.beginPath();g.rect(x,y,cw,ch);g.clip();g.fillStyle=o.seat||'#9c4a4a';g.fillRect(x,y,cw,ch);
  g.fillStyle='rgba(0,0,0,.13)';for(let j=y+5;j<y+ch;j+=7)g.fillRect(x,j,cw,1);
  let k=0;for(let j=y+1;j<y+ch+5;j+=7,k++)for(let i=x-(k%2?4:0);i<x+cw;i+=8){const c=sh[Math.floor(r()*sh.length)],s=SKINS[Math.floor(r()*5)],a=HAIRS[Math.floor(r()*6)],gone=r()<(o.gap||.1),u=q();if(gone)continue;
    const up=o.cheer&&u<.62?1+Math.round(u*3):0,yy=j-up,xx=i+Math.round(r()*2);g.fillStyle=c;g.fillRect(xx,yy+3,6,6);g.fillStyle=s;g.fillRect(xx+1,yy,4,4);g.fillStyle=a;g.fillRect(xx+1,yy-1,4,1);g.fillRect(xx+1,yy,1,1);
    if(up){g.fillStyle=s;g.fillRect(xx-1,yy-2,1,4);g.fillRect(xx+6,yy-2,1,4);if(o.flags&&u<.05){g.fillStyle=o.flags[Math.floor(u*400)%o.flags.length];g.fillRect(xx-4,yy-9,9,5)}}}
  for(const a of o.aisles||[]){g.fillStyle='#b9b4b4';g.beginPath();g.moveTo(a,y);g.lineTo(a+9,y);g.lineTo(a+9+ch*(o.slope||0),y+ch);g.lineTo(a+ch*(o.slope||0),y+ch);g.fill();g.fillStyle='rgba(0,0,0,.1)';for(let j=y;j<y+ch;j+=4)g.fillRect(a+(j-y)*(o.slope||0),j,9,1)}g.restore()}
function boards(g,y,hh,list){let x=0,i=0;g.font=`800 ${hh-3}px ${FONT}`;g.textBaseline='middle';g.textAlign='center';while(x<w){const[t,bg,fg]=list[i++%list.length],bw=Math.round(g.measureText(t).width+26);g.fillStyle=bg;g.fillRect(x,y,bw,hh);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x,y,bw,1);g.fillStyle=fg;g.fillText(t,x+bw/2,y+hh/2+.5);x+=bw}g.textAlign='left'}
const wash=(g,a,c,y)=>{g.fillStyle=`rgba(${c||'255,255,255'},${a})`;g.fillRect(0,0,w,y||G)};
const strip=(g,a,b,c)=>{g.fillStyle='#1a1414';g.fillRect(0,G,w,1);const s=g.createLinearGradient(0,G,0,250);s.addColorStop(0,a);s.addColorStop(.35,a);s.addColorStop(.4,b);s.addColorStop(1,b);g.fillStyle=s;g.fillRect(0,G+1,w,14);
  g.fillStyle=c;g.fillRect(0,250,w,20)};
const panels=(g,L,c,hi)=>{for(const[x,pw]of L){g.fillStyle=hi;g.fillRect(x,251,pw,18);g.fillStyle='rgba(0,0,0,.45)';g.fillRect(x+1,252,pw-1,17);g.fillStyle=c;g.fillRect(x+1,252,pw-2,16)}};
const lineP=(g,P,c,lw)=>{g.strokeStyle=c;g.lineWidth=lw||1;g.beginPath();P.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()};
const cloud=(g,x,y,s)=>{g.fillStyle='rgba(255,255,255,.75)';for(const[a,b,r]of[[0,0,9],[11,-4,12],[24,-1,10],[34,2,7]]){g.beginPath();g.arc(x+a*s,y+b*s,r*s,0,TAU);g.fill()}};
const SHIRT=['#c0504a','#4a7ab8','#e0c050','#e8e8e8','#4a9a62','#d88a4a','#8a62a8','#3a3a48','#6ac0b4'];
const SCENE={
  football(g,cheer){let s=g.createLinearGradient(0,0,0,125);s.addColorStop(0,'#7fb4d6');s.addColorStop(1,'#cfe6f0');g.fillStyle=s;g.fillRect(0,0,w,125);
    cloud(g,60,40,1.2);cloud(g,240,26,.9);cloud(g,380,52,1.3);
    /* roof masts and their cables */
    for(let x=26;x<w;x+=61){g.fillStyle='#fbfdff';g.beginPath();g.moveTo(x-2,118);g.lineTo(x,58);g.lineTo(x+2,118);g.fill();lineP(g,[[x,64],[x-30,116]],'rgba(255,255,255,.8)');lineP(g,[[x,64],[x+30,116]],'rgba(255,255,255,.8)');lineP(g,[[x-30,97],[x+30,97]],'rgba(255,255,255,.55)')}
    g.fillStyle='#e9ecee';g.fillRect(0,114,w,6);g.fillStyle='#a9b0b6';g.fillRect(0,120,w,3);g.fillStyle='#6f777e';g.fillRect(0,123,w,2);
    crowd(g,0,125,w,22,{seed:11,cheer,seat:'#a85450',shirts:SHIRT,aisles:[74,196,318,440],slope:-.3});
    g.fillStyle='#dfe3e4';g.fillRect(0,147,w,9);g.fillStyle='#8f979d';g.fillRect(0,156,w,3);g.fillStyle='#b8bfc4';for(let x=0;x<w;x+=40)g.fillRect(x,148,1,8);
    crowd(g,0,159,w,24,{seed:23,cheer,seat:'#a85450',shirts:SHIRT,aisles:[20,132,250,372],slope:.7,flags:['#e0c050','#c0504a','#4a7ab8']});
    boards(g,183,13,[['Noggin Cola','#7cc4b4','#f2fbf8'],['Bootz','#c8d0d2','#5f7a80'],['Crossbar Crisps','#7cc4b4','#f2fbf8'],['Headers & Co.','#c8d0d2','#5f7a80']]);
    for(let i=0;i<14;i++){g.fillStyle=i%2?'#8fbf62':'#84b458';const a=i*36-12,X=(x,k)=>w/2+(x-w/2)*k;g.beginPath();g.moveTo(X(a,.9),196);g.lineTo(X(a+36,.9),196);g.lineTo(a+36,G);g.lineTo(a,G);g.fill()}
    const c='rgba(255,255,255,.85)';lineP(g,[[0,199],[w,199]],c);lineP(g,[[0,231],[w,231]],c,1.5);lineP(g,[[w/2,199],[w/2,231]],c);g.beginPath();g.ellipse(w/2,214,52,10,0,0,TAU);g.stroke();for(const d of[-1,1]){const X=x=>d<0?x:w-x;lineP(g,[[X(0),204],[X(92),204],[X(118),226],[X(0),226]],c);lineP(g,[[X(0),209],[X(42),209],[X(54),220],[X(0),220]],c);g.beginPath();g.ellipse(X(104),215,16,5,0,d<0?-1.3:Math.PI-1.3,d<0?1.3:Math.PI+1.3);g.stroke()}
    wash(g,.36);strip(g,'#4f9a2a','#40641f','#1d3312');panels(g,[[3,100],[106,96],[205,132],[340,137]],'#2c4a1c','#5c8040')},
  basketball(g,cheer){let s=g.createLinearGradient(0,0,0,150);s.addColorStop(0,'#5a5f70');s.addColorStop(1,'#8a8f9c');g.fillStyle=s;g.fillRect(0,0,w,160);
    /* roof trusses, lights and hanging banners */
    g.strokeStyle='#767c8e';g.lineWidth=2;for(let y=8;y<50;y+=20){lineP(g,[[0,y],[w,y]],'#7b8193',2);for(let x=0;x<w;x+=20)lineP(g,[[x,y],[x+10,y+20],[x+20,y]],'#6f7587')}
    for(const x of[70,170,310,410]){g.fillStyle='#fffbe6';g.fillRect(x-14,50,28,5);const l=g.createLinearGradient(0,55,0,190);l.addColorStop(0,'rgba(255,250,220,.35)');l.addColorStop(1,'rgba(255,250,220,0)');g.fillStyle=l;g.beginPath();g.moveTo(x-14,55);g.lineTo(x+14,55);g.lineTo(x+50,190);g.lineTo(x-50,190);g.fill()}
    ['#b0503a','#3f6a9a','#c89a3a','#4a8a62','#7a5290'].forEach((c,i)=>{const x=36+i*94;g.fillStyle=c;g.fillRect(x,62,22,30);g.beginPath();g.moveTo(x,92);g.lineTo(x+11,86);g.lineTo(x+22,92);g.fill();g.fillStyle='rgba(255,255,255,.8)';g.fillRect(x+7,69,8,2);g.fillRect(x+9,73,4,10)});
    crowd(g,0,104,w,34,{seed:31,cheer,seat:'#5c4a5e',shirts:SHIRT,aisles:[58,210,362],slope:-.25});g.fillStyle='#d8d4d0';g.fillRect(0,138,w,6);g.fillStyle='#8c8a92';g.fillRect(0,144,w,2);
    crowd(g,0,146,w,28,{seed:37,cheer,seat:'#5c4a5e',shirts:SHIRT,aisles:[120,286,440],slope:.5,flags:['#e07a2a','#4a7ab8']});
    boards(g,174,12,[['Swish Soda','#b8584a','#ffe9d8'],['Hoop Dreams','#d8d2c8','#8a5a40'],['Big Head Sports','#b8584a','#ffe9d8'],['Airball Airways','#d8d2c8','#8a5a40']]);
    for(let i=0;i<30;i++){g.fillStyle=['#d6a566','#cc995a','#dcae72'][i%3];const X=(x,k)=>w/2+(x-w/2)*k;g.beginPath();g.moveTo(X(i*17-12,.88),186);g.lineTo(X(i*17+5,.88),186);g.lineTo(i*17+5,G);g.lineTo(i*17-12,G);g.fill()}
    const c='rgba(255,255,255,.9)';lineP(g,[[0,189],[w,189]],c);lineP(g,[[0,231],[w,231]],c,1.5);/* half-way is also the three-point line (owner's request) */lineP(g,[[w/2,189],[w/2,231]],c,4);g.beginPath();g.ellipse(w/2,210,46,11,0,0,TAU);g.fillStyle='rgba(184,88,74,.55)';g.fill();g.stroke();
    for(const d of[-1,1]){const X=x=>d<0?x:w-x;g.fillStyle='rgba(184,88,74,.6)';g.beginPath();g.moveTo(X(0),194);g.lineTo(X(84),194);g.lineTo(X(96),225);g.lineTo(X(0),225);g.fill();g.stroke();g.beginPath();g.ellipse(X(90),209,18,9,0,d<0?-1.57:1.57,d<0?1.57:4.71);g.stroke()}
    wash(g,.26);strip(g,'#b07a3c','#7a4e22','#2a1a10');panels(g,[[3,100],[106,96],[205,132],[340,137]],'#4a2c18','#8a5a34')},
  tennis(g,cheer){let s=g.createLinearGradient(0,0,0,110);s.addColorStop(0,'#76b2dc');s.addColorStop(1,'#d2e8f2');g.fillStyle=s;g.fillRect(0,0,w,110);cloud(g,40,30,1.1);cloud(g,210,44,1);cloud(g,350,24,1.3);
    g.fillStyle='#4a7a52';for(let x=0;x<w;x+=13){g.beginPath();g.arc(x+4,96+(x*7%5),9+(x*3%4),0,TAU);g.fill()}
    ['#3a5aa0|#fff|#c84a4a','#222|#c84a4a|#e0c050','#3a8a52|#fff|#c84a4a','#c84a4a|#e0c050|#c84a4a','#3a5aa0|#e0c050|#3a5aa0'].forEach((f,i)=>{const x=44+i*94;g.fillStyle='#e8ecec';g.fillRect(x,66,1,42);f.split('|').forEach((c,k)=>{g.fillStyle=c;g.fillRect(x+1+k*6,67,6,12)})});
    crowd(g,0,104,w,32,{seed:41,cheer,seat:'#4a7050',shirts:['#f0f0f0','#e8e2cc','#7aa8d0','#e8c8d0','#f0f0f0','#c0504a','#8a9a70'],aisles:[90,236,380],slope:-.2});g.fillStyle='#e4e8e0';g.fillRect(0,136,w,6);g.fillStyle='#8a9a8a';g.fillRect(0,142,w,2);
    crowd(g,0,144,w,30,{seed:43,cheer,seat:'#4a7050',shirts:['#f0f0f0','#e8e2cc','#7aa8d0','#e8c8d0','#f0f0f0','#c0504a','#8a9a70'],aisles:[40,166,304,430],slope:.4});
    boards(g,174,13,[['The Noggin Open','#3f7050','#f0f4d8'],['Strawberry Shortcut','#35604a','#d8e8a0'],['Love All Tea','#3f7050','#f0f4d8'],['Grunt Lozenges','#35604a','#d8e8a0']]);
    for(let i=0;i<14;i++){g.fillStyle=i%2?'#7cb85a':'#70ac50';const X=(x,k)=>w/2+(x-w/2)*k;g.beginPath();g.moveTo(X(i*36-12,.9),187);g.lineTo(X(i*36+24,.9),187);g.lineTo(i*36+24,G);g.lineTo(i*36-12,G);g.fill()}
    g.fillStyle='rgba(200,180,120,.35)';g.fillRect(22,226,60,8);g.fillRect(w-82,226,60,8);const c='rgba(255,255,255,.95)';lineP(g,[[42,191],[w-42,191],[w-22,232],[22,232],[42,191]],c,1.5);lineP(g,[[34,205],[w-34,205]],c);lineP(g,[[125,197],[110,226]],c);lineP(g,[[w-125,197],[w-110,226]],c);lineP(g,[[115,212],[w-115,212]],c);
    wash(g,.27);strip(g,'#4f9a34','#3c6a26','#16301a');panels(g,[[3,100],[106,96],[205,132],[340,137]],'#24482a','#4f7a52')},
  hockey(g,cheer){let s=g.createLinearGradient(0,0,0,110);s.addColorStop(0,'#56647c');s.addColorStop(1,'#93a4b8');g.fillStyle=s;g.fillRect(0,0,w,110);
    for(let y=6;y<44;y+=18){lineP(g,[[0,y],[w,y]],'#7f8fa6',2);for(let x=0;x<w;x+=18)lineP(g,[[x,y],[x+9,y+18],[x+18,y]],'#71819a')}for(const x of[60,180,300,420]){g.fillStyle='#f6fcff';g.fillRect(x-16,44,32,5);const l=g.createLinearGradient(0,49,0,190);l.addColorStop(0,'rgba(235,248,255,.38)');l.addColorStop(1,'rgba(235,248,255,0)');g.fillStyle=l;g.beginPath();g.moveTo(x-16,49);g.lineTo(x+16,49);g.lineTo(x+56,190);g.lineTo(x-56,190);g.fill()}
    crowd(g,0,86,w,34,{seed:51,cheer,seat:'#4a5f82',shirts:['#c0504a','#3f6aa8','#e8e8e8','#e0c050','#3a3a48','#7ab0d8'],aisles:[70,226,390],slope:-.2});g.fillStyle='#dfe6ec';g.fillRect(0,120,w,5);g.fillStyle='#8a98a8';g.fillRect(0,125,w,2);
    crowd(g,0,127,w,34,{seed:53,cheer,seat:'#4a5f82',shirts:['#c0504a','#3f6aa8','#e8e8e8','#e0c050','#3a3a48','#7ab0d8'],aisles:[140,330],slope:.4,flags:['#c0504a','#3f6aa8']});
    /* plexiglass over the front rows, then the boards */
    g.fillStyle='rgba(215,238,250,.3)';g.fillRect(0,137,w,26);for(let x=0;x<w;x+=48){g.fillStyle='rgba(255,255,255,.75)';g.fillRect(x,137,1,26);g.fillStyle='rgba(255,255,255,.28)';g.beginPath();g.moveTo(x+10,163);g.lineTo(x+24,137);g.lineTo(x+31,137);g.lineTo(x+17,163);g.fill()}
    g.fillStyle='#f6f8fa';g.fillRect(0,163,w,20);boards(g,166,12,[['Frosty Pops','#f6f8fa','#3f6aa8'],['Puck & Roll','#f6f8fa','#c0504a'],['Zamboni-ish','#f6f8fa','#3a8a62'],['Two Minutes For Tea','#f6f8fa','#3f6aa8']]);g.fillStyle='#e0b83a';g.fillRect(0,180,w,4);
    s=g.createLinearGradient(0,184,0,G);s.addColorStop(0,'#dceaf4');s.addColorStop(1,'#c2dcec');g.fillStyle=s;g.fillRect(0,184,w,G-184);const r=rng(9);g.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<26;i++)g.fillRect(r()*w,186+r()*46,20+r()*50,1);
    const X=(x,k)=>w/2+(x-w/2)*k,L=(x,c,lw)=>lineP(g,[[X(x,.9),184],[x,G]],c,lw);L(w/2,'#c8484c',3);L(w/2-100,'#4a78c0',3.5);L(w/2+100,'#4a78c0',3.5);L(36,'#c8484c',1.5);L(w-36,'#c8484c',1.5);g.strokeStyle='#4a78c0';g.lineWidth=1.3;g.beginPath();g.ellipse(w/2,210,40,11,0,0,TAU);g.stroke();g.strokeStyle='#c8484c';for(const x of[92,w-92]){g.beginPath();g.ellipse(x,211,32,9,0,0,TAU);g.stroke();g.fillStyle='#c8484c';g.fillRect(x-3,210,6,2)}
    wash(g,.26);strip(g,'#e6f2fa','#9ec2da','#14233a');panels(g,[[3,100],[106,96],[205,132],[340,137]],'#22395c','#54749c')},
  boxing(g,cheer){let s=g.createLinearGradient(0,0,0,130);s.addColorStop(0,'#2a2f4c');s.addColorStop(1,'#5a628a');g.fillStyle=s;g.fillRect(0,0,w,G);
    /* lights over the ring */
    g.fillStyle='#3a4060';g.fillRect(70,8,w-140,5);g.fillRect(70,22,w-140,3);for(let x=74;x<w-74;x+=14)lineP(g,[[x,12],[x+7,22],[x+14,12]],'#4c5478',1.5);
    for(let i=0;i<7;i++){const x=92+i*49;g.fillStyle='#fff8dc';g.fillRect(x-9,25,18,5);const l=g.createLinearGradient(0,30,0,190);l.addColorStop(0,'rgba(255,248,215,.3)');l.addColorStop(1,'rgba(255,248,215,0)');g.fillStyle=l;g.beginPath();g.moveTo(x-9,30);g.lineTo(x+9,30);g.lineTo(x+34,190);g.lineTo(x-34,190);g.fill()}
    crowd(g,0,64,w,36,{seed:81,cheer,seat:'#4a3550',shirts:SHIRT,aisles:[92,238,386],slope:-.2});g.fillStyle='#c9c4d0';g.fillRect(0,100,w,5);g.fillStyle='#7c7890';g.fillRect(0,105,w,2);
    crowd(g,0,107,w,40,{seed:83,cheer,seat:'#4a3550',shirts:SHIRT,aisles:[150,320],slope:.4,flags:['#c0504a','#e0c050','#4a7ab8']});
    boards(g,147,12,[['Glass Jaw Dentistry','#b8484a','#fff0e4'],['Ding Ding Taxis','#ddd6cc','#8a3a3c'],['Big Head Boxing','#b8484a','#fff0e4'],['Haymaker Bakery','#ddd6cc','#8a3a3c']]);
    /* the far side of the ring: posts, ropes and canvas */
    const X=(x,k)=>w/2+(x-w/2)*k;g.fillStyle='#cfd6e6';g.beginPath();g.moveTo(X(0,.86),180);g.lineTo(X(w,.86),180);g.lineTo(w,G);g.lineTo(0,G);g.fill();g.fillStyle='#bcc5da';for(let i=0;i<9;i++){g.beginPath();g.moveTo(X(i*54,.86),180);g.lineTo(X(i*54+27,.86),180);g.lineTo(i*54+27,G);g.lineTo(i*54,G);g.fill()}
    g.fillStyle='rgba(184,72,74,.45)';g.beginPath();g.ellipse(w/2,209,62,14,0,0,TAU);g.fill();lineP(g,[[X(0,.86),180],[X(w,.86),180]],'#8a94b0',2);
    for(const[y,c]of[[132,'#d23a44'],[147,'#f2f2f4'],[162,'#3f64b8']]){lineP(g,[[34,y],[w-34,y]],'rgba(20,16,26,.5)',4);lineP(g,[[34,y],[w-34,y]],c,2.4);lineP(g,[[34,y],[0,y+16]],c,2.6);lineP(g,[[w-34,y],[w,y+16]],c,2.6)}
    for(const x of[34,w-34]){g.fillStyle='#1c1a24';g.fillRect(x-5,122,10,60);g.fillStyle=x<100?'#d23a44':'#3f64b8';g.fillRect(x-4,123,8,46);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(x-3,124,2,44)}
    wash(g,.2);strip(g,'#8d98b8','#5c6688','#151a30');panels(g,[[3,100],[106,96],[205,132],[340,137]],'#2a3358','#5a6a9c')},
  volleyball(g,cheer){let s=g.createLinearGradient(0,0,0,130);s.addColorStop(0,'#5fb0dc');s.addColorStop(1,'#d6eef4');g.fillStyle=s;g.fillRect(0,0,w,130);g.fillStyle='#fff6d0';g.beginPath();g.arc(372,48,18,0,TAU);g.fill();cloud(g,50,36,1.2);cloud(g,200,22,1);
    g.fillStyle='#8fb0a8';g.beginPath();g.moveTo(0,122);g.lineTo(60,100);g.lineTo(130,114);g.lineTo(190,122);g.fill();
    s=g.createLinearGradient(0,120,0,150);s.addColorStop(0,'#3f9cc0');s.addColorStop(1,'#78cbd2');g.fillStyle=s;g.fillRect(0,120,w,32);const r=rng(5);g.fillStyle='rgba(255,255,255,.7)';for(let i=0;i<34;i++)g.fillRect(r()*w,122+r()*27,6+r()*16,1);
    g.fillStyle='#fff';g.beginPath();g.moveTo(290,126);g.lineTo(290,104);g.lineTo(304,126);g.fill();g.fillStyle='#c0504a';g.fillRect(284,127,20,3);
    s=g.createLinearGradient(0,148,0,170);s.addColorStop(0,'#f6e6c0');s.addColorStop(1,'#e8cf9c');g.fillStyle=s;g.fillRect(0,148,w,24);
    /* a little grandstand each side, open in the middle for the sea */
    for(const[x,cw,sd]of[[0,170,61],[w-170,170,67]]){g.fillStyle='#d8c8a8';g.fillRect(x,132,cw,36);crowd(g,x,134,cw,32,{seed:sd,cheer,seat:'#c8a878',shirts:['#e07a5a','#f0c850','#5ab0c8','#f0f0f0','#e890a8','#70b870'],flags:['#f0c850','#5ab0c8']})}
    const palm=(x,ht,l)=>{g.strokeStyle='#8a6a48';g.lineWidth=5;g.beginPath();g.moveTo(x,172);g.quadraticCurveTo(x+l*.3,172-ht*.5,x+l,172-ht);g.stroke();for(let i=0;i<8;i++){const a=-2.9+i*.38;g.strokeStyle=i%2?'#4a9450':'#5aa85a';g.lineWidth=4;g.beginPath();g.moveTo(x+l,172-ht);g.quadraticCurveTo(x+l+Math.cos(a)*18,172-ht+Math.sin(a)*18,x+l+Math.cos(a)*32,172-ht+Math.sin(a)*18+14);g.stroke()}};palm(196,96,10);palm(288,84,-8);palm(14,122,8);palm(w-12,116,-10);
    boards(g,168,12,[['Coco Pop-up','#e8906a','#fff4e4'],['Sandy Toes','#f2e2bc','#b8704a'],['Spike Lollies','#5ab0b8','#f0fbfa'],['Factor Fifty','#f2e2bc','#b8704a']]);
    s=g.createLinearGradient(0,180,0,G);s.addColorStop(0,'#f2dcaa');s.addColorStop(1,'#e8c88c');g.fillStyle=s;g.fillRect(0,180,w,G-180);for(let i=0;i<300;i++){g.fillStyle=i%2?'rgba(170,120,60,.28)':'rgba(255,255,255,.4)';g.fillRect(r()*w,181+r()*54,1+r()*3,1)}lineP(g,[[42,186],[w-42,186],[w-13,232],[13,232],[42,186]],'#3f8ac0',2.5);
    wash(g,.24);strip(g,'#e8c484','#b88a48','#3a2a16');panels(g,[[3,100],[106,96],[205,132],[340,137]],'#5c4222','#a07a48')}};
HK.scene=kind=>[0,1].map(cheer=>{const c=document.createElement('canvas');c.width=w;c.height=h;SCENE[kind](c.getContext('2d'),cheer);return c});
HK.drawScene=(c,S,on,t)=>{const k=on&&Math.floor(t*6)%2?1:0;c.save();c.imageSmoothingEnabled=false;c.drawImage(S[k],0,0,W,H);c.restore()};
/* ---------- movement ----------
   Players speed up and slow down instead of sliding at one speed; heads lean, hop, squash and pull faces.
   All of it is worked out on each device from where the player is, so nothing extra travels in a party. */
/* p.stg: knocked off balance by someone stronger (HK.clash), so slower to get going for a moment */
/* Playing over a party: the second phone is told where everything is about twenty times a second, unevenly. Jumping to each message looked like lag (owner's friend, on an iPhone 12), so what is drawn carries on
   from where it was and the difference is taken up over about a tenth of a second. take(o, news, keys, far) goes round Object.assign; settle(o, dt) every frame. More than far out is a real jump (a new round), so it jumps.
   lead: your own player walks the moment you press. at(now) remembers where he has been, and news is compared with where he was when the first phone wrote it. */
HK.glide={take(o,q,keys,far,lead){const was=keys.map(k=>o[k]),had=o.off_||{},vx=o.vx;Object.assign(o,q);const off=o.off_={};keys.forEach((k,i)=>{let d=o[k]-was[i];if(lead!=null&&k==='x'&&o.trail_){const T=o.trail_;let j=T.length-1;while(j>0&&T[j][0]>lead)j--;if(T[j]){d=o.x-T[j][1];if(Math.abs(d)<far){for(const t of T)t[1]+=d;o.vx=vx;d+=had.x||0}}}if(Math.abs(d)<far&&was[i]===was[i]){o[k]=was[i];off[k]=d}else if(k==='x')o.trail_=null})},
  settle(o,dt){const f=o.off_;if(!f)return;const c=1-Math.exp(-dt*13);for(const k in f){const d=f[k]*c;o[k]+=d;f[k]-=d}},at(o,now){const T=o.trail_=o.trail_||[];T.push([now,o.x+((o.off_||{}).x||0)]);while(T.length>90)T.shift()},
  /* fewer figures after the point: half the size to send */slim(r){for(const k in r)if(typeof r[k]==='number')r[k]=Math.round(r[k]*1000)/1000;return r}};
HK.steer=(p,want,dt,ground,k=1)=>{if(p.stg>-1){p.stg-=dt;if(p.stg>0)want*=.25}const d=want-p.vx,turn=want&&p.vx*want<0,a=(want?(turn?5600:3900):4200)*(ground?1:.7)*k;p.vx+=Math.sign(d)*Math.min(Math.abs(d),a*dt)};
/* solid heads: side by side they shove, one on top bounces off and slides down the side */
HK.clash=(a,c,ha,hc,ra,rc,lo,hi)=>{const dx=hc.x-ha.x,dy=hc.y-ha.y,d=hyp(dx,dy)||1,m=(ra+rc)*.94;if(d>=m)return;const s=Math.sign(dx)||(a.side?1:-1),o=m-d;
  if(Math.abs(dy)/d>.72){const u=dy>0?a:c,l=dy>0?c:a,k=u===a?-1:1;u.y-=o*.9;if(u.vy>-60){const v=u.vy;u.vy=-Math.max(170,Math.min(330,v*.45));if(v>200)HK.bump(l,3)}const q=s*k*2.2;u.x+=q;l.x-=q*.4}
  else{const sd=(c.str??78)-(a.str??78),wt=.5,lz=sd>0?a:c;if(Math.abs(sd)>8&&!(lz.stg>-.8))lz.stg=Math.min(.7,(Math.abs(sd)-6)*.026);const h=Math.min(o/Math.max(.35,Math.abs(dx)/d),m);a.x-=h*s*wt;c.x+=h*s*(1-wt);const va=a.vx,vc=c.vx;if((va-vc)*s>0){const v=va*(1-wt)+vc*wt;a.vx=v;c.vx=v}}
  a.x=Math.max(lo,Math.min(hi,a.x));c.x=Math.max(lo,Math.min(hi,c.x))};
const AN=new WeakMap(),FX=[];let trail=[];
HK.reset=()=>{FX.length=0;trail=[]};
const A=p=>{let a=AN.get(p);if(!a)AN.set(p,a={lean:0,sq:0,sv:0,st:0,g:true,vy:0,vx:0,hit:0,bl:2,cel:0});return a};
HK.bump=(p,k)=>{const a=A(p);a.sv-=k;a.hit=.22};
HK.tick=(p,dt,o)=>{const a=A(p),sp=p.speed||300,gr=o.ground??470,on=p.y>=gr-1;
  if(on&&!a.g){a.sv-=Math.min(5.2,Math.abs(a.vy)/150);if(o.dust!==false)HK.puff(p.x,gr-2,o.dust||'255,255,255',5,60)}if(!on&&a.g&&p.vy<0){a.sv+=4.2;if(o.dust!==false)HK.puff(p.x,gr-2,o.dust||'255,255,255',3,40)}
  if(on&&Math.abs(p.vx-a.vx)>sp*.5&&dt>0&&p.vx*a.vx<0&&o.dust!==false)HK.puff(p.x-Math.sign(p.vx)*-10,gr-2,o.dust||'255,255,255',3,50);
  a.g=on;a.vy=p.vy;a.vx=p.vx;a.sv+=(-a.sq*430-a.sv*15)*dt;a.sq=Math.max(-.32,Math.min(.3,a.sq+a.sv*dt));a.lean+=((on?p.vx/sp*.15:p.vx/sp*.24)-a.lean)*Math.min(1,dt*11);a.st+=Math.abs(p.vx)*dt*.036;a.hit=Math.max(0,a.hit-dt);if((a.bl-=dt)<-.12)a.bl=1.4+Math.random()*3.4;return a};
/* draw a head: R is the radius the ball bounces off; o: mood, cel (1 won the point, -1 lost it), t, flip by p.face */
/* f is a face, or {who} for one of the app's characters (shared/people.js) */
HK.head=(c,p,f,x,y,R,o)=>{const a=A(p),im=f.who?EGPEOPLE.pic(f.who,o.mood||'n'):HK.face(f,o.mood||'n'),up=f.who?EGPEOPLE.up(f.who):0,k=2.1*R/50,on=a.g,mv=Math.abs(p.vx)>25&&on,pic=o.hurt?HK.hurt(im,o.hurt,up,o.side||0):im;let hop=mv?Math.abs(Math.sin(a.st*2))*5:Math.sin((o.t||0)*2.6+(p.side||0)*2)*.9,rot=a.lean+(mv?Math.sin(a.st*2)*.035:0),sq=a.sq;
  if(o.cel>0){hop=Math.abs(Math.sin(o.t*8))*30;rot=Math.sin(o.t*8)*.3;sq=Math.abs(Math.sin(o.t*8))<.25?-.1:.05}if(o.cel<0){hop=-2;rot=p.face*.2+Math.sin(o.t*5)*.05;sq=-.06}
  c.save();c.translate(x,y+R-hop);c.rotate(rot);c.scale(p.face*(1-sq*.75),1+sq);c.imageSmoothingEnabled=false;c.drawImage(pic,-(29+HK.OX)*k,-(57+HK.OY+up)*k,HK.GW*k,(HK.GH+up)*k);c.restore();return hop};
/* a head that has been in a fight (Head Boxing, owner's request): the same picture with the marks painted into its own dots, each where the punches landed. Kept cartoonish on purpose.
   m is six digits: nose, eye, other eye, jaw and mouth, cheeks, brow (0 to 3 each), then p if the corner has patched them up between rounds. up: rows of hat above it, side: which eye goes first */
const HURT=new Map();HK.hurt=(im,m,up,side)=>{let by=HURT.get(im);if(!by){if(HURT.size>90)HURT.clear();HURT.set(im,by={})}const key=m+'.'+side;if(by[key])return by[key];
  const[N,E1,E2,J,C,B]=[...m].slice(0,6).map(Number),P=m[6]==='p',S=Math.max(1,Math.round(im.width/HK.GW)),c=document.createElement('canvas'),w=HK.GW,h=HK.GH+up;c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.drawImage(im,0,0,w,h);const D=g.getImageData(0,0,w,h),d=D.data,hx=q=>[1,3,5].map(i=>parseInt(q.slice(i,i+2),16)),o0=d.slice();
  const at=(x,y)=>((Math.round(y)+HK.OY+up)*w+Math.round(x)+HK.OX)*4,/* high up there may be hair or a hat instead of skin: compare the colour with the cheek's */tone=i=>{const t=o0[i]+o0[i+1]+o0[i+2]+1;return[o0[i]/t,o0[i+1]/t]},ck=tone(at(30,36)),bare=(x,y)=>{if(y>18)return true;const i=at(x,y),t=tone(i);return o0[i]+o0[i+1]+o0[i+2]>200&&Math.abs(t[0]-ck[0])+Math.abs(t[1]-ck[1])<.085},mix=(x,y,q,a)=>{const i=at(x,y);if(d[i+3]<200||d[i]+d[i+1]+d[i+2]<110||!bare(x,y))return;for(let k=0;k<3;k++)d[i+k]+=(q[k]-d[i+k])*a},put=(x,y,q)=>{const i=at(x,y);if(!d[i+3]||!bare(x,y))return;q=typeof q==='string'?hx(q):q;for(let k=0;k<3;k++)d[i+k]=q[k]};
  const blot=(cx,cy,rx,ry,q,a,hole)=>{q=hx(q);for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){const e=((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2;if(e<1&&!(hole&&Math.abs(x+.5-cx)<hole[0]&&Math.abs(y+.5-cy)<hole[1]))mix(x,y,q,a*(e<.55?1:.6)*(HK.noise(x,y)>.82?.7:1))}},
  strip=(x,y,n,sl,t=3)=>{for(let i=0;i<n;i++)for(let j=0;j<t;j++)put(x+i,y+j+Math.round(i*sl),i===(n>>1)&&j===1?'#c9a06c':j===t-1?'#dcb684':'#f3d6a6')};
  const EY=[[31.5,30],[45,30]],eye=(e,n)=>{if(!n)return;blot(e[0],e[1]+.8,6.4+n*.5,5+n*.4,n>1?'#5a2a6e':'#c8404a',n>1?.6:.34,[4,2]);if(n>1)blot(e[0],e[1]+4.8,5.6,2.4,'#7a2346',.55);if(n>2){blot(e[0],e[1],6.2,4.8,'#6a2c70',.9);for(let x=-4;x<=3;x++)put(e[0]+x,e[1]+(Math.abs(x+.5)>2.6?0:1),'#2a0f22');blot(e[0]-1,e[1]-2.6,3,1.2,'#a870b0',.6)}};
  /* cheeks: flushed, then grazed, then swollen */if(C){blot(26,41,5,4,'#e0382f',.18+C*.12);blot(49,41,3.6,3.6,'#e0382f',.14+C*.1)}if(C>1)for(const[x,y]of[[23,39],[25,40],[27,41],[24,42],[26,43]])mix(x,y,hx('#8a1f2a'),.6);if(C>2){blot(25,41,6,5,'#8a3a6a',.42);blot(23.5,39,2.4,1.6,'#ffc0b0',.4)}
  eye(EY[side],E1);eye(EY[1-side],E2);
  /* the chin, jaw and mouth: where uppercuts land */if(J){blot(39,55.5,8,3.4,'#e0382f',.26+J*.1);blot(39,50.8,5,2,'#c42438',J>1?.62:.3)}if(J>1){blot(30,54,6,4,'#5a2a6e',.46);blot(46,54.5,5,3.4,'#7a2346',.4);for(const[x,y]of[[42,51],[42,52],[43,53]])put(x,y,'#a01c26')}if(J>2){blot(39,56,10,4,'#4a1f5c',.5);blot(33,56,3.4,2,'#c88ab8',.4);/* a tooth has gone */for(const x of[40,41])for(const y of[46,47,48,49]){const i=at(x,y);if(d[i]>205&&d[i+1]>195&&d[i+2]>180)put(x,y,'#3a1014')}}
  /* the nose: red, a trickle, then bent and stuffed with a twist of tissue */if(N){blot(39.5,39,3.6+N*.4,2.8+N*.3,'#e0382f',.22+N*.13)}if(N>1&&!(P&&N>2))for(const[x,y]of[[37,42],[37,43],[37,44],[38,45]].concat(N>2?[[41,42],[41,43],[42,44]]:[]))put(x,y,'#a01c26');if(N>2){blot(40,34,2.6,4,'#7a3a6a',.4);if(P){for(const[x,y]of[[36,42],[37,42],[36,43],[37,43],[36,44],[36,45]])put(x,y,y>43?'#d8dde6':'#ffffff');put(37,44,'#d8606a')}}
  /* the brow: a knock, a cut, a lump. The corner tapes it up between rounds */if(B){blot(39,13,5.4,4,'#d8404a',.2+B*.08)}const bx=EY[1-side][0]-4;if(B>1&&!P)for(let i=0;i<5;i++)put(bx+i,22+(i>>1),i%2?'#a01c26':'#c42c36');if(P&&B>1)strip(bx-1,20,8,.25);if(B>2){blot(35,12,5.4,4.6,'#a8405a',.55);blot(33.6,10.4,2.2,1.7,'#ffd0c0',.6);if(P)strip(31,11,8,-.2)}if(P&&C>2)strip(21,40,7,.3);if(P&&J>2)strip(27,53,7,.35);
  /* everything at once: sweat and a dazed look */if(N+E1+E2+J+C+B>=13)for(const[x,y]of[[20,24],[21,29],[50,20],[52,26]]){put(x,y,'#d8f0ff');put(x,y+1,'#9ad0f0')}
  g.putImageData(D,0,0);if(S>1){const o=document.createElement('canvas');o.width=w*S;o.height=h*S;const q=o.getContext('2d');q.imageSmoothingEnabled=false;q.drawImage(c,0,0,o.width,o.height);return by[key]=o}return by[key]=c};
/* the striped boot; s 0-1 is how far through the kick */
HK.boot=(c,p,x,y,s,o)=>{const a=A(p),mv=a.g&&Math.abs(p.vx)>25,ph=a.st*2,f=p.face;let bx=x,by=y,r=0;if(s>0)r=-1.25*s;else if(mv){bx+=Math.sin(ph)*9;by-=Math.max(0,Math.cos(ph))*7;r=Math.sin(ph)*-.35}else if(!a.g)r=.4;
  c.save();c.translate(bx,by-6);c.scale(f,1);c.rotate(r);c.translate(0,6);if(o&&o.gear&&HK.gear&&HK.gear(c,'bt',o.gear,{col:o.col})){c.restore();return}c.lineJoin='round';const B=()=>{c.beginPath();c.moveTo(-13,-15);c.lineTo(3,-17);c.quadraticCurveTo(7,-8,17,-6);c.quadraticCurveTo(26,-4,25,4);c.lineTo(-14,4);c.quadraticCurveTo(-18,-6,-13,-15);c.closePath()};
  c.fillStyle='#120c0c';for(const q of[-10,-1,9,18]){c.beginPath();c.arc(q,6,4.4,0,TAU);c.fill()}B();c.strokeStyle='#120c0c';c.lineWidth=6;c.stroke();c.fillStyle='#26242a';c.fill();c.save();B();c.clip();c.strokeStyle=o&&o.col||'#a9a9b4';c.lineWidth=4.5;for(const q of[-6,4,14]){c.beginPath();c.moveTo(q-3,-18);c.lineTo(q+4,6);c.stroke()}c.fillStyle='rgba(255,255,255,.18)';c.fillRect(-14,-17,18,4);c.restore();c.fillStyle='#d8d8de';for(const q of[-10,-1,9,18])c.fillRect(q-1.6,5,3.2,3.4);c.restore()};
/* ---------- balls ---------- */
HK.ball=(c,b,r)=>{c.save();c.translate(b.x,b.y);c.beginPath();c.arc(0,0,r,0,TAU);c.fillStyle='#fff';c.fill();c.clip();c.rotate(b.rot);c.fillStyle='#17131a';const pent=(x,y,q,a)=>{c.beginPath();for(let i=0;i<5;i++)c.lineTo(x+Math.cos(a+i*TAU/5)*q,y+Math.sin(a+i*TAU/5)*q);c.fill()};pent(0,0,r*.4,-1.57);c.strokeStyle='#17131a';c.lineWidth=Math.max(1,r*.08);for(let i=0;i<5;i++){const a=-1.57+i*TAU/5;c.beginPath();c.moveTo(Math.cos(a)*r*.38,Math.sin(a)*r*.38);c.lineTo(Math.cos(a)*r*.72,Math.sin(a)*r*.72);c.stroke();pent(Math.cos(a)*r*.98,Math.sin(a)*r*.98,r*.34,a+Math.PI)}c.rotate(-b.rot);c.fillStyle='rgba(20,30,60,.16)';c.beginPath();c.arc(-r*.28,-r*.3,r*1.12,0,TAU);c.rect(-r*2,-r*2,r*4,r*4);c.fill('evenodd');c.restore();HK.ring(c,b.x,b.y,r)};
HK.ring=(c,x,y,r,lw)=>{c.strokeStyle='#120c0c';c.lineWidth=lw||2.6;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke()};
/* the fading bubbles behind a quick ball, and little puffs */
HK.trail=(c,b,r,dt,col)=>{const v=hyp(b.vx,b.vy),l=trail[trail.length-1];if(v>240&&(!l||hyp(b.x-l.x,b.y-l.y)>r*1.05))trail.push({x:b.x,y:b.y,t:0,r});trail=trail.filter(q=>(q.t+=dt)<.42);for(const q of trail){c.fillStyle=`rgba(${col||'255,255,255'},${.5*(1-q.t/.42)})`;c.beginPath();c.arc(q.x,q.y,q.r*(1-q.t*1.3),0,TAU);c.fill()}};
HK.puff=(x,y,col,n,s)=>{if(FX.length>140)return;for(let i=0;i<n;i++){const a=-Math.PI*Math.random();FX.push({x:x+(Math.random()-.5)*22,y,vx:Math.cos(a)*s*(.4+Math.random()),vy:Math.sin(a)*s*(.2+Math.random()*.6),t:0,l:.3+Math.random()*.3,r:4+Math.random()*6,c:col})}};
HK.pow=(x,y,s)=>FX.push({x,y,vx:0,vy:0,t:0,l:.16,r:s||24,star:1,a:Math.random()*3});
HK.fx=(c,dt)=>{for(let i=FX.length-1;i>=0;i--){const q=FX[i];if((q.t+=dt)>=q.l){FX.splice(i,1);continue}const u=q.t/q.l;q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.star){c.save();c.translate(q.x,q.y);c.rotate(q.a);c.beginPath();for(let k=0;k<16;k++){const r=q.r*(.5+u*.9)*(k%2?.45:1);c.lineTo(Math.cos(k*TAU/16)*r,Math.sin(k*TAU/16)*r)}c.closePath();c.globalAlpha=1-u*.6;c.fillStyle='#fff';c.fill();c.strokeStyle='#120c0c';c.lineWidth=2.5;c.stroke();c.restore();continue}c.fillStyle=`rgba(${q.c},${.6*(1-u)})`;c.beginPath();c.arc(q.x,q.y,q.r*(.6+u*.8),0,TAU);c.fill()}};
HK.shadow=(c,x,gap,r)=>{const k=Math.max(.35,1-gap/420);c.fillStyle=`rgba(15,20,10,${.34*k})`;c.beginPath();c.ellipse(x,473,r*k,5*k,0,0,TAU);c.fill()};
/* ---------- scoreboard ---------- */
HK.text=(c,t,x,y,size,fill,al,stroke,lw)=>{c.font=`800 ${size}px ${FONT}`;c.textAlign=al||'left';c.lineJoin='round';if(stroke){c.lineWidth=lw||5;c.strokeStyle=stroke;c.strokeText(t,x,y)}c.fillStyle=fill;c.fillText(t,x,y)};
HK.corners=c=>{if(CAM.nar)return;c.fillStyle='#17141a';for(const d of[0,1]){const X=x=>d?W-x:x;c.beginPath();c.moveTo(X(0),0);c.lineTo(X(306),0);c.quadraticCurveTo(X(236),8,X(206),34);c.lineTo(X(96),112);c.quadraticCurveTo(X(26),132,X(0),196);c.closePath();c.fill()}};
HK.names=(c,a,b,sa,sb)=>{if(CAM.nar)return;for(const[t,s,x,al]of[[a,sa,14,'left'],[b,sb,W-14,'right']]){let z=26;c.font=`800 ${z}px ${FONT}`;while(c.measureText(t).width>215&&z>15)c.font=`800 ${--z}px ${FONT}`;HK.text(c,t,x,28,z,'#ee3a2c',al);HK.text(c,s,x,80,56,'#fff',al)}};
HK.clock=(c,t,low)=>HK.text(c,t,W/2,38,t.length>8?28:36,low?'#c8221a':'#2f5a38','center','#f2faec',6);
HK.bar=(c,L)=>{c.textBaseline='middle';[[106,200],[308,192],[542,264],[817,274]].forEach(([x,bw],i)=>{const t=L[i];if(!t)return;let z=19;c.font=`800 ${z}px ${FONT}`;while(c.measureText(t).width>bw-14&&z>11)c.font=`800 ${--z}px ${FONT}`;HK.text(c,t,x,521,z,'#e6f0dc','center')});c.textBaseline='alphabetic'};
HK.shout=(c,t,y,big)=>HK.text(c,t,W/2,y,big?118:62,'#fff','center','#120c0c',big?16:11);
/* ---------- camera ----------
   Upright phones get a closer view that follows the ball (and you); everything else sees the whole pitch. */
const PM=matchMedia('(orientation:portrait) and (max-aspect-ratio:3/4)'),CAM={nar:false,vw:W,x:0};HK.COARSE=matchMedia('(pointer:coarse)').matches&&!matchMedia('(pointer:fine)').matches;
HK.cam=(M,box,dt,side,all)=>{const nar=PM.matches&&M.mode!=='two'&&!all;CAM.ch=nar!==CAM.nar;if(CAM.ch){CAM.nar=nar;CAM.vw=nar?640:W;box.classList.toggle('nar',nar);CAM.x=(W-CAM.vw)/2}
  CAM.me=side;if(nar){const me=M.p[side],b=M.ball,v=CAM.vw;let c=b.x*.55+me.x*.45;c=Math.max(b.x-v/2+70,Math.min(b.x+v/2-70,c));const to=Math.max(0,Math.min(W-v,c-v/2));CAM.x+=(to-CAM.x)*Math.min(1,dt*7);CAM.off=me.x<CAM.x-10?-1:me.x>CAM.x+v+10?1:0}else CAM.x=CAM.off=0;return CAM};
HK.offMark=(c,p)=>{if(!CAM.off)return;const x=CAM.off<0?CAM.x+26:CAM.x+CAM.vw-26,d=CAM.off,y=Math.min(440,p.y-50);c.fillStyle='#ffd23a';c.strokeStyle='#17131a';c.lineWidth=4;c.lineJoin='round';c.beginPath();c.moveTo(x-d*8,y-14);c.lineTo(x+d*12,y);c.lineTo(x-d*8,y+14);c.closePath();c.stroke();c.fill()};
/* ---------- a computer player that thinks ahead ----------
   It tries each choice (left, stay, right, with or without a jump, kicking when it can) on a private copy of the ball and both
   players for most of a second, and picks what leaves the ball best. Skill changes how often it looks and how badly it misjudges.
   o: {p, foe, b, s, move(q,mv,dt), ball(b,dt), touch(q,b,isFoe), kick(q,b) true if it connected, goal(b) 0-1 side scored or -1} */
HK.plan=o=>{const{p,foe,b,s}=o,f=p.face,dt=1/50,N=Math.round(24+22*s);let best=null,bv=-1e9;const cp=x=>{const r={};for(const k in x)if(typeof x[k]!=='object')r[k]=x[k];return r};
  for(const mv of[f,0,-f])for(const j of[0,1,2]){if(j&&!p.onGround)continue;const q=cp(p),e=cp(foe),c=cp(b);let v=0,kt=-1;q.fx=p.fx;e.fx=foe.fx;
    for(let n=0;n<N;n++){if(j===1&&n===0||j===2&&n===7){if(q.onGround){q.vy=-q.jumpV;q.onGround=false}}o.move(q,mv,dt);o.move(e,Math.sign(foe.vx)*(n<14?1:0),dt);o.ball(c,dt);o.touch(q,c,false);o.touch(e,c,true);if(kt<0&&o.kick(q,c))kt=n;const g=o.goal(c);if(g>=0){v+=(g===p.side?1:-1)*(1400-n*12);break}}
    v+=(c.x-W/2)*f*.55+c.vx*f*.2;const ahead=(c.x-q.x)*f;if(ahead<8)v-=150+Math.min(260,-ahead*.8);else v-=Math.max(0,ahead-46)*.34;if(c.y<300)v+=20;v+=(Math.random()-.5)*(1-s)*(1-s)*900;if(j)v-=70;if(mv===p.ai.mv)v+=10;
    if(v>bv){bv=v;best={mv,j:j===1?1:0,k:kt>=0&&kt<3?1:0}}}return best};
/* a ball nobody can play (behind a head in the corner, on top of a net, squashed between two heads) squirts up and out after a moment.
   o: {W, g: how hard the ball falls, hr: head radius, heads: [{x,y}]}. Returns true when it goes */
HK.unpin=(M,b,dt,o)=>{const q=M.pin||(M.pin={x:b.x,y:b.y,t:0,go:0});
  if(q.go>0){q.go-=dt;if(b.y<q.top||q.go<=0){b.vx=q.vx;q.go=0}else b.vx*=.8}
  if(hyp(b.x-q.x,b.y-q.y)>34){q.x=b.x;q.y=b.y;q.t=0;return false}q.t+=dt;
  const wall=b.x<120||b.x>o.W-120,by=o.heads.some(h=>hyp(h.x-b.x,h.y-b.y)<o.hr+b.r+26);if(q.t<(by?wall?.55:.75:wall?1.4:9))return false;
  const rise=wall?200:150+Math.random()*40,v=Math.sqrt(2*o.g*rise),T=2*v/o.g,to=wall?(b.x<o.W/2?1:-1)*(230+Math.random()*90):(Math.random()-.5)*260;q.t=0;q.x=-999;q.top=b.y-rise*.55;q.vx=to/T*1.25;q.go=.5;b.vy=-v;b.vx=0;b.y-=2;HK.puff(b.x,b.y+b.r,'255,255,255',5,60);return true};
/* a post or bar with the thick outline */
HK.rod=(c,x,y,rw,rh,col)=>{c.fillStyle='#17131a';c.fillRect(x-2.5,y-2.5,rw+5,rh+5);c.fillStyle=col||'#f6f6f8';c.fillRect(x,y,rw,rh);c.fillStyle='rgba(20,20,40,.22)';rw<rh?c.fillRect(x+rw*.6,y,rw*.4,rh):c.fillRect(x,y+rh*.6,rw,rh*.4)};
/* pictures for the menus */
const U={};HK.url=(f,m)=>{const k=(f.name||'')+(m||'n');return U[k]||(U[k]=HK.face(f,m||'n').toDataURL())};
})();
