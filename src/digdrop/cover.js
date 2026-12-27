/* The cover, from the game's own art: node src/digdrop/cover.js   (serve the repo on 8790) */
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:640,height:390}});await p.goto('http://localhost:8790/digdrop/index.html');await p.waitForTimeout(900);const u=await p.evaluate(async()=>{await document.fonts.ready;ARC.state='x';const W=newBoard(`air p 0 0 150 0 150 60 0 90
air p 150 0 360 0 360 20 150 30
air p 0 60 60 70 100 130 150 170 190 215 200 260 170 260 150 230 90 190 40 140 0 130
rock p 0 160 60 180 90 220 40 250 0 250
water p 0 40 70 60 110 125 160 170 195 215 195 250 165 250 145 215 90 175 40 130 0 125
orange 128 125
tub 290 160
pipe 212 246 180`,'easy',3);for(let i=0;i<14;i++)step(W);const C=mkc(1280,780),g=C.getContext('2d');g.scale(1280/360,1280/360);const Tx=textures();g.drawImage(Tx.back,0,0,BW,BH);paintWater(W,1);g.drawImage(wetC,0,0,WW*WS,WH*WS);paintGround(W);g.drawImage(ground,0,0,BW,BH);g.save();g.translate(272,142);g.scale(1.2,1.2);room(g,0,0,1.2,{fill:.95,mood:'win',got:3,wear:'towel',look:0});g.restore();orange(g,128,125,12,.4);orange(g,26,196,13,1);orange(g,54,204,10,2);const c=mkc(1600,900);logo(c);g.drawImage(c,4,2,184,103.5);return C.toDataURL('image/webp',.9)});fs.writeFileSync('digdrop/cover.webp',Buffer.from(u.split(',')[1],'base64'));await b.close()})();
