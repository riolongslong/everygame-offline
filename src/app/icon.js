/* The app's icon is the owner's own picture, src/app/logo.png, exactly as it was (he turned down two redrawings of it, however close: do not touch it).
   icon-1024/512/192, apple-touch-icon and maskable-512 are his original files. This makes only what he had no file for: the small sizes, tiles.png (the four tiles, for pictures that write the name beside them) and the iPhone opening pictures.
   node src/app/icon.js */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),O=path.join(__dirname,'../../icons'),src='data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'logo.png')).toString('base64'),mask='data:image/png;base64,'+fs.readFileSync(path.join(O,'maskable-512.png')).toString('base64');
/* iPhones and iPads, upright: width, height, pixels to a point */
const PH=[[440,956,3],[430,932,3],[420,912,3],[402,874,3],[393,852,3],[390,844,3],[428,926,3],[414,896,3],[414,896,2],[375,812,3],[375,667,2],[820,1180,2],[834,1194,2],[1024,1366,2]];
(async()=>{const b=await chromium.launch(),p=await b.newPage();
 const shot=async(html,w,h,f,q)=>{await p.setViewportSize({width:w,height:h});await p.setContent(`<body style="margin:0;background:#0a0814">${html}`);await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));await p.screenshot({path:path.join(O,f),...(q||{})})};
 await shot(`<img src="${src}" style="display:block;width:48px;height:48px">`,48,48,'favicon-48.png');await shot(`<img src="${mask}" style="display:block;width:192px;height:192px">`,192,192,'maskable-192.png');
 await shot(`<div style="width:512px;height:512px;background:url(${src}) -${175*.76}px -${20*.76}px/${1024*.76}px"></div>`,512,512,'tiles.png');
 for(const[w,h,d]of PH){const W=w*d,H=h*d,u=Math.round(Math.min(W,H)*.8),f='linear-gradient(90deg,transparent,#000 5%,#000 97%,transparent)',g='linear-gradient(transparent,#000 5%,#000 90%,transparent)';
  await shot(`<div style="width:100vw;height:100vh;display:grid;place-items:center;background:radial-gradient(circle at 50% 46%,#17122c,#0a0814 62%)"><img src="${src}" style="width:${u}px;height:${u}px;-webkit-mask-image:${f},${g};-webkit-mask-composite:source-in;mask-composite:intersect"></div>`,W,H,`splash-${W}x${H}.jpg`,{type:'jpeg',quality:84})}
 fs.writeFileSync(path.join(__dirname,'splash.txt'),PH.map(([w,h,d])=>`<link rel="apple-touch-startup-image" media="(device-width:${w}px) and (device-height:${h}px) and (-webkit-device-pixel-ratio:${d}) and (orientation:portrait)" href="icons/splash-${w*d}x${h*d}.jpg">`).join('\n'));
 await b.close()})();
