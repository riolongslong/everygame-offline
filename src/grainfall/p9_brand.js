/* ===================== GRAINFALL: a logo made of grains ===================== */
const GF_FONTS=['400 40px "Press Start 2P"','400 20px "Silkscreen"'];
function gfLogo(g,cx,cy,w,opt){opt=opt||{};const s=w/640;g.save();g.translate(cx,cy);g.scale(s,s);
  const f='400 72px "Press Start 2P",monospace',o=document.createElement('canvas');o.width=700;o.height=110;const q=o.getContext('2d');q.font=f;q.textAlign='center';q.textBaseline='middle';const tw=q.measureText('GRAINFALL').width,k=Math.min(1,640/tw);q.save();q.translate(350,55);q.scale(k,k);q.fillStyle='#fff';q.fillText('GRAINFALL',0,4);q.restore();
  const D=q.getImageData(0,0,700,110).data,G=4;let R=7;const rn=()=>(R=(R*16807)%2147483647)/2147483647;const rows=[];
  const pal=[[255,240,170],[255,214,110],[255,176,64],[255,128,40],[230,80,30]];
  for(let y=0;y<=110-G;y+=G)for(let x=0;x<=700-G;x+=G){const a=D[((y+G/2|0)*700+(x+G/2|0))*4+3];if(a<128)continue;const t=Math.min(4,Math.max(0,(y-24)/62*4)),c=pal[Math.round(t)],v=(rn()-.5)*36;
    g.fillStyle='#0b0d12';g.fillRect(x-350-1.5,y-55-1.5,G+3,G+3);rows.push([x-350,y-55,`rgb(${c[0]+v|0},${c[1]+v|0},${c[2]+v|0})`])}
  for(const r of rows){g.fillStyle=r[2];g.fillRect(r[0],r[1],G-.6,G-.6)}
  /* grains trickling out of the letters into a pile */
  const cols=[-250,-120,10,150,265];for(const x0 of cols){for(let i=0;i<30;i++){const y=40+i*4+rn()*6,x=x0+(rn()-.5)*(i*.5);g.fillStyle=`rgba(255,${190-i*3|0},${80-i*2|0},${1-i/34})`;g.fillRect(x,y,G-.8,G-.8)}
    for(let j=0;j<46;j++){const h=Math.max(0,1-Math.abs(j-23)/23),x=x0-46+j*2,n=Math.round(h*5);for(let z=0;z<n;z++){g.fillStyle=pal[Math.min(4,z+1)].map(v=>v-10*z).reduce((a,v,i)=>a+(i?',':'')+v,'rgb(')+')';g.fillRect(x,170-z*4,2.6,3.4)}}}
  if(opt.sub!==false)BK.text(g,'THE FALLING-DOT SANDBOX',0,-82,{font:'400 22px "Silkscreen",monospace',sp:4,fill:'#d8e6ff',strokes:[['#0b0d12',8]]});
  g.restore()}
function gfTitle(host){BK.overlay(host,'logoC',(g,w,h)=>{const mob=w<560,cy=mob?h*.36:h*.38,bg=g.createLinearGradient(0,cy-h*.3,0,cy+h*.3);bg.addColorStop(0,'rgba(11,13,18,0)');bg.addColorStop(.3,'rgba(11,13,18,.82)');bg.addColorStop(.7,'rgba(11,13,18,.82)');bg.addColorStop(1,'rgba(11,13,18,0)');g.fillStyle=bg;g.fillRect(0,cy-h*.3,w,h*.6);gfLogo(g,w/2,mob?h*.36:h*.38,Math.min(w*(mob?.9:.66),720))},GF_FONTS,'art/title.png')}
