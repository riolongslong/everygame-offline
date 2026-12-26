/* Covers for Noggin League and the four Head sports, drawn from the games' own pixel art. Serve the repo on port 8790, then:
   node src/_shared/make_head_covers.js <folder for the PNGs> [games]   (convert each to <game>/cover.webp) */
const {chromium}=require('playwright');const out=process.argv[2];
const G={noggin:['football',['Noggin','League'],0,9,2],basketball:['basketball',['Head','Basketball'],0,3,2],tennis:['tennis',['Head','Tennis'],9,0,6],hockey:['hockey',['Head','Hockey'],0,5,4],volleyball:['volleyball',['Head','Volleyball'],0,2,5],boxing:['boxing',['Head','Boxing'],2,4,0]};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:780}});for(const k of process.argv[3]?process.argv[3].split(','):Object.keys(G)){await p.goto('http://localhost:8790/'+k+'/index.html');await p.waitForTimeout(700);
  await p.evaluate(([k,[kind,L,a,z]])=>{const c=document.createElement('canvas');c.width=1280;c.height=780;c.id='cov';const g=c.getContext('2d'),W=1280,T=HK.CAST[kind];g.imageSmoothingEnabled=false;
    g.drawImage(HK.scene(kind)[1],0,42,480,195,0,0,1280,520);g.drawImage(HK.scene(kind)[1],0,200,480,34,0,520,1280,222);g.drawImage(HK.scene(kind)[1],0,235,480,15,0,740,1280,44);
    const head=(f,m,x,y,s,flip,r)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(flip?-s:s,s);const i=HK.face(f,m);g.drawImage(i,-HK.GW*5/2,-HK.GH*5/2);g.restore()};
    g.fillStyle='rgba(15,20,10,.3)';for(const x of[250,1030]){g.beginPath();g.ellipse(x,744,170,17,0,0,7);g.fill()}
    head(T[a].face,'e',250,530,1.18,false,-.06);head(T[z].face,'e',1030,530,1.18,true,.06);
    if(k==='noggin'){g.save();g.translate(395,705);g.scale(3.1,3.1);const q={vx:0,face:1};HK.boot(g,q,0,0,.55,{col:'#d8d8e0'});g.restore();g.save();g.translate(885,705);g.scale(3.1,3.1);HK.boot(g,{vx:0,face:-1},0,0,.2,{col:'#8cc6f0'});g.restore()}
    if(k==='boxing'){glove(g,560,560,1,0,3.3,'#d62c3a');glove(g,800,640,-1,-.5,2.7,'#2f66c8');glove(g,150,650,1,-.4,2.6,'#d62c3a');glove(g,1150,560,-1,.1,2.6,'#2f66c8');g.save();g.translate(715,470);g.beginPath();for(let q=0;q<22;q++){const r=q%2?44:104;g.lineTo(Math.cos(q*.2856)*r,Math.sin(q*.2856)*r)}g.closePath();g.fillStyle='#ffd23a';g.strokeStyle='#17141a';g.lineWidth=10;g.stroke();g.fill();g.restore()}else{g.fillStyle='rgba(255,255,255,.4)';for(let i=0;i<5;i++){g.beginPath();g.arc(640-60-i*46,560+i*i*7,46-i*8,0,7);g.fill()}
    g.save();g.translate(640,540);const R=78;if(k==='noggin')HK.ball(g,{x:0,y:0,rot:.4},R);else{const s=R/S.ballR*(k==='tennis'?.72:k==='hockey'?.9:1);g.scale(s,s);S.drawBall(g,{x:0,y:0,vx:0,vy:0,rot:.4,r:S.ballR},null)}g.restore()}
    const word=(t,x,y,z,fill)=>{g.font=`400 ${z}px "Lilita One"`;g.textAlign='center';g.lineJoin='round';g.fillStyle=g.strokeStyle='#17141a';g.lineWidth=z*.2;g.strokeText(t,x,y+z*.05);g.strokeText(t,x,y);g.fillStyle=fill;g.fillText(t,x,y)};
    g.save();g.translate(640,0);g.rotate(-.025);word(L[0],0,158,158,'#fff');word(L[1],0,290,L[1].length>7?132:148,'#ffd23a');g.restore();
    document.body.innerHTML='';document.body.style.cssText='margin:0;padding:0';document.documentElement.style.padding=0;c.style.cssText='position:fixed;left:0;top:0;z-index:99999;max-width:none';document.body.append(c)},[k,G[k]]);
  await p.waitForTimeout(100);await (await p.$('#cov')).screenshot({path:`${out}/${k}.png`})}await b.close()})();
