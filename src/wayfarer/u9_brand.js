/* ===================== WAYFARER: wood-type logo ===================== */
const WF_FONTS=['400 90px "Rye"'];
function wfLogo(g,cx,cy,w,opt){opt=opt||{};const s=w/640;g.save();g.translate(cx,cy);g.scale(s,s);
  /* sunburst over hills */
  g.save();g.beginPath();g.arc(0,40,200,Math.PI,0);g.closePath();g.clip();g.fillStyle='#f4c56a';g.fillRect(-210,-170,420,220);
  for(let i=0;i<18;i++){const a=Math.PI+i*Math.PI/18;g.fillStyle=i%2?'#e89a3a':'#f8d88a';g.beginPath();g.moveTo(0,40);g.arc(0,40,210,a,a+Math.PI/18);g.closePath();g.fill()}
  const sg=g.createRadialGradient(0,40,0,0,40,90);sg.addColorStop(0,'#fff6d8');sg.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=sg;g.fillRect(-210,-170,420,220);
  g.fillStyle='#7a3a22';g.beginPath();g.moveTo(-210,40);g.lineTo(-150,-6);g.lineTo(-110,14);g.lineTo(-60,-30);g.lineTo(-10,10);g.lineTo(40,-18);g.lineTo(90,8);g.lineTo(140,-22);g.lineTo(210,30);g.lineTo(210,50);g.lineTo(-210,50);g.fill();
  g.fillStyle='#4a2414';g.beginPath();g.moveTo(-210,40);g.quadraticCurveTo(-60,10,40,28);g.quadraticCurveTo(140,40,210,22);g.lineTo(210,50);g.lineTo(-210,50);g.fill();
  /* a wagon on the ridge */
  g.save();g.translate(52,22);g.fillStyle='#2b1d10';g.beginPath();g.moveTo(-26,-4);g.lineTo(18,-4);g.lineTo(18,-12);g.quadraticCurveTo(-4,-34,-26,-12);g.closePath();g.fill();g.fillRect(-28,-6,48,6);for(const x of[-18,10]){g.beginPath();g.arc(x,2,6,0,Math.PI*2);g.fill()}
  g.beginPath();g.ellipse(36,-6,9,5,0,0,Math.PI*2);g.fill();g.fillRect(30,-6,4,10);g.fillRect(40,-6,4,10);g.beginPath();g.moveTo(42,-9);g.lineTo(48,-18);g.lineTo(46,-8);g.fill();g.restore();g.restore();
  g.lineWidth=7;g.strokeStyle='#2b1d10';g.beginPath();g.arc(0,40,200,Math.PI,0);g.stroke();g.lineWidth=3;g.strokeStyle='#f3e4bf';g.beginPath();g.arc(0,40,189,Math.PI,0);g.stroke();
  /* arched wood-type name with a block shadow */
  const f='400 84px "Rye",Georgia,serif';for(let k=9;k>=1;k--)BK.arc(g,'WAYFARER',k*.7,622+k,680,{font:f,sp:2,fill:k===9?'#1a1008':'#6e2414'});
  BK.arc(g,'WAYFARER',0,622,680,{font:f,sp:2,strokes:[['#1a1008',12]],fill:['#fff7e0','#f6dfa6','#e0a94a']});
  for(const sx of[-1,1]){g.save();g.translate(sx*292,12);g.fillStyle='#a8432e';g.strokeStyle='#1a1008';g.lineWidth=3;g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?7:18;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fill();g.stroke();g.restore()}
  if(opt.sub!==false)BK.ribbon(g,0,92,360,48,'#b8562e','#7a2a12','#1a1008','A Trading Journey','400 28px "Rye",Georgia,serif','#fff3dc',1);
  g.restore()}
function wfTitleLogo(host){BK.overlay(host,'logoC',(g,w,h)=>wfLogo(g,w/2,h*.575,w*.98),WF_FONTS)}
