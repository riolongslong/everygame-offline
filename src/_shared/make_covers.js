/* Redraws the hub covers of the canvas-drawn classics from each game's own art.
   Serve the repo root first (python3 -m http.server 8790), then:
   node src/_shared/make_covers.js [sandsteel bannerwar erasiege wayfarer]
   Writes <game>/cover.webp at 1280×780. */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'../..');
const DRAW={
  sandsteel:'drawCover(g,1280,780)',
  bannerwar:`paintHero(c);g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);shadeTop(.45);bwLogo(g,640,235,690)`,
  erasiege:`paintEsHero(c,{width:1280,height:780},1);g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);shadeTop(.4);esLogo(g,640,178,540)`,
  wayfarer:`const T=titleSetup(1280,780,1,4.7,17.4);RS.wx=900;for(let i=0;i<90;i++){RS.want=13*RS.s;roadFrame(g,T,.03)}g.setTransform(1,0,0,1,0,0);shadeTop(.2);wfLogo(g,640,205,640)`};
(async()=>{const b=await chromium.launch(),L=process.argv.slice(2);await Promise.all((L.length?L:Object.keys(DRAW)).map(async k=>{
  const p=await b.newPage({viewport:{width:1280,height:900}});p.on('pageerror',e=>console.log(k,e.message));
  await p.goto(`http://localhost:8790/${k}/index.html`);await p.waitForTimeout(2500);
  const u=await p.evaluate(`(()=>{const c=document.createElement('canvas');c.width=1280;c.height=780;c.style.cssText='position:fixed;left:0;top:0;width:1280px;height:780px;z-index:99999';document.body.appendChild(c);let g=c.getContext('2d');
    const shadeTop=a=>{const v=g.createLinearGradient(0,0,0,780);v.addColorStop(0,'rgba(12,8,4,'+a+')');v.addColorStop(.6,'rgba(12,8,4,0)');g.fillStyle=v;g.fillRect(0,0,1280,780)};
    ${DRAW[k]};return c.toDataURL('image/webp',.86)})()`);
  const B=Buffer.from(u.split(',')[1],'base64');fs.writeFileSync(path.join(ROOT,k,'cover.webp'),B);console.log(k,(B.length/1024|0)+' KB')}));await b.close()})();
