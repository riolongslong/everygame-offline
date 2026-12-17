/* ===================== brand kit: logo lettering shared by the Cult Classics ===================== */
const BK={
  fonts(list){try{return Promise.all(list.map(f=>document.fonts.load(f))).catch(()=>{})}catch(e){return Promise.resolve()}},
  grad(g,y0,y1,stops){const gr=g.createLinearGradient(0,y0,0,y1);stops.forEach((c,i)=>gr.addColorStop(Array.isArray(c)?c[0]:i/(stops.length-1),Array.isArray(c)?c[1]:c));return gr},
  /* layered display text: shadow, outer strokes, fill, top shine */
  text(g,t,x,y,o){g.save();g.font=o.font;g.textAlign=o.align||'center';g.textBaseline='alphabetic';g.lineJoin='round';g.miterLimit=2;if(o.sp!=null&&'letterSpacing'in g)g.letterSpacing=o.sp+'px';
    const sz=o.size||parseFloat(/(\d+)px/.exec(o.font)[1]);
    if(o.shadow){g.fillStyle=o.shadow[2];if(o.shadow[3]){g.shadowColor=o.shadow[2];g.shadowBlur=o.shadow[3]}g.fillText(t,x+o.shadow[0],y+o.shadow[1]);g.shadowBlur=0}
    for(const s of(o.strokes||[])){g.strokeStyle=s[0];g.lineWidth=s[1];g.strokeText(t,x+(s[2]||0),y+(s[3]||0))}
    g.fillStyle=Array.isArray(o.fill)?BK.grad(g,y-sz*.8,y+sz*.1,o.fill):o.fill;g.fillText(t,x,y);
    if(o.shine){const m=g.measureText(t),w=m.width,x0=g.textAlign==='center'?x-w/2:g.textAlign==='right'?x-w:x;g.save();g.beginPath();g.rect(x0-10,y-sz*.85,w+20,sz*o.shine);g.clip();g.fillStyle='rgba(255,255,255,.28)';g.fillText(t,x,y);g.restore()}
    if(o.inner){g.strokeStyle=o.inner[0];g.lineWidth=o.inner[1];g.strokeText(t,x,y)}
    const w=g.measureText(t).width;g.restore();return w},
  width(g,t,font,sp){g.save();g.font=font;if(sp!=null&&'letterSpacing'in g)g.letterSpacing=sp+'px';const w=g.measureText(t).width;g.restore();return w},
  /* text along an arc, centred at angle -90° */
  arc(g,t,cx,cy,r,o){g.save();g.font=o.font;g.textAlign='center';g.textBaseline='alphabetic';g.lineJoin='round';const ws=[...t].map(c=>g.measureText(c).width+(o.sp||0)),tot=ws.reduce((a,b)=>a+b,0);let a=-Math.PI/2-tot/r/2;
    const glyph=(fn)=>{let aa=a;[...t].forEach((c,i)=>{const m=aa+ws[i]/r/2;g.save();g.translate(cx+Math.cos(m)*r,cy+Math.sin(m)*r);g.rotate(m+Math.PI/2);fn(c);g.restore();aa+=ws[i]/r})};
    if(o.shadow){g.fillStyle=o.shadow[2];glyph(c=>g.fillText(c,o.shadow[0],o.shadow[1]))}
    for(const s of(o.strokes||[])){g.strokeStyle=s[0];g.lineWidth=s[1];glyph(c=>g.strokeText(c,0,0))}
    const sz=parseFloat(/(\d+)px/.exec(o.font)[1]);glyph(c=>{g.fillStyle=Array.isArray(o.fill)?BK.grad(g,-sz*.8,sz*.1,o.fill):o.fill;g.fillText(c,0,0)});g.restore()},
  /* a ribbon banner with folded tails, text centred */
  ribbon(g,cx,cy,w,h,c1,c2,dark,t,font,ink,sp){g.save();g.lineJoin='round';g.lineWidth=Math.max(2,h*.08);g.strokeStyle=dark;g.fillStyle=c2;
    for(const sd of[-1,1]){g.beginPath();g.moveTo(sd*(w/2-h*.3)+cx,cy-h*.25);g.lineTo(sd*(w/2+h*.9)+cx,cy-h*.25);g.lineTo(sd*(w/2+h*.55)+cx,cy+h*.25);g.lineTo(sd*(w/2+h*.9)+cx,cy+h*.75);g.lineTo(sd*(w/2-h*.3)+cx,cy+h*.75);g.closePath();g.fill();g.stroke()}
    g.fillStyle=BK.grad(g,cy-h/2,cy+h/2,[c1,c2]);g.beginPath();g.moveTo(cx-w/2,cy-h/2);g.quadraticCurveTo(cx,cy-h*.75,cx+w/2,cy-h/2);g.lineTo(cx+w/2,cy+h/2);g.quadraticCurveTo(cx,cy+h*.25,cx-w/2,cy+h/2);g.closePath();g.fill();g.stroke();
    if(t)BK.text(g,t,cx,cy+h*.2,{font,fill:ink,strokes:[[dark,Math.max(2,h*.12)]],sp});g.restore()},
  /* a canvas laid over an element, redrawn on resize */
  art:{},loadArt(src){if(!src)return Promise.resolve(null);if(BK.art[src]!==undefined)return Promise.resolve(BK.art[src]);return new Promise(r=>{const im=new Image();im.onload=()=>{BK.art[src]=im;r(im)};im.onerror=()=>{BK.art[src]=null;r(null)};im.src=src})},
  coverFit(g,im,w,h){const k=Math.max(w/im.width,h/im.height),iw=im.width*k,ih=im.height*k;g.drawImage(im,(w-iw)/2,(h-ih)/2,iw,ih)},
  overlay(host,cls,draw,fonts,art){let c=host.querySelector('canvas.'+cls);if(!c){c=document.createElement('canvas');c.className=cls;c.setAttribute('aria-hidden','true');host.appendChild(c)}
    const go=()=>{if(!c.isConnected)return;const r=c.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);if(!r.width)return;c.width=r.width*d;c.height=r.height*d;const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);const im=art&&BK.art[art];if(im)BK.coverFit(g,im,r.width,r.height);draw(g,r.width,r.height,!!im)};
    go();BK.fonts(fonts||[]).then(go);if(art)BK.loadArt(art).then(im=>{if(im)go()});if(!host._bkRO&&window.ResizeObserver){host._bkRO=new ResizeObserver(()=>go());host._bkRO.observe(host)}return c}};
