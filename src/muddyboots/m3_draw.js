/* =================== THE PITCH AND THE PLAYERS ===================
   Seen from behind the player, in real perspective. World: metres. x is across (0 is the middle of the goal), y is the distance out from the goal line, z is up.
   The people are in m3b_people.js, the ground in m3c_ground.js; here are the camera, the older poses (PO) and the ball. */
const INK='#120d0e',GW=3.66,GH=2.44;
const SKIN=['#f3cda9','#e3b086','#c78c60','#9a6442','#6f452c','#4b2d1e'],HAIRC=['#15100e','#2e1c12','#5a3820','#8a5a2c','#c99a4a','#e3c27c','#b8482a','#8f949c'];
let g=null,W=0,H=0,CAM={x:0,y:20,z:3,yaw:0,pit:.1,f:700,hy:.42};
/* where a point is on the screen, how big a metre is there, and how far away it is */
function P(x,y,z){const dx=x-CAM.x,dy=CAM.y-y,dz=z-CAM.z,cy=Math.cos(CAM.yaw),sy=Math.sin(CAM.yaw),X=dx*cy-dy*sy,D=dx*sy+dy*cy,cp=Math.cos(CAM.pit),sp=Math.sin(CAM.pit),d=Math.max(.25,D*cp-dz*sp),U=dz*cp+D*sp,k=CAM.f/d;return{x:W/2+X*k,y:H*CAM.hy-U*k,k,d}}
/* aim the camera from behind a spot towards another */
function lookAt(cx,cy,cz,tx,ty,tz,f){const dx=tx-cx,dy=cy-ty,h=hyp(dx,dy);CAM.x=cx;CAM.y=cy;CAM.z=cz;CAM.yaw=Math.atan2(dx,dy);CAM.pit=Math.atan2(cz-tz,h);CAM.f=f;CAM.hy=.5}
const poly=(pts,fill)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.closePath();if(fill){g.fillStyle=fill;g.fill()}};
const mk=(w,h,f)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));f(c.getContext('2d'),c.width,c.height);return c};

/* ---------- a footballer ----------
   pose: angles in radians. l/r leg: [forward swing, out, knee bend]; l/r arm: [forward swing, out, elbow bend]. lean forward, side, twist; hip: lowered by; body pitch and roll turn all of him about the hips */
const POSE=(o)=>Object.assign({ll:[.03,.06,.05],rl:[-.03,.06,.05],la:[.05,.16,.2],ra:[.05,.16,.2],lean:.03,side:0,tw:0,hip:0,pit:0,rol:0,hy:0,hp:0},o);
const mixA=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k)),mixP=(a,b,k)=>{const o={};for(const q in a)o[q]=Array.isArray(a[q])?mixA(a[q],b[q],k):lerp(a[q],b[q],k);return o};
const seg=(t,a,b)=>clamp((t-a)/(b-a),0,1);
const PO={
 stand:t=>POSE({la:[.05,.14+Math.sin(t*2)*.02,.25],ra:[.05,.14+Math.sin(t*2)*.02,.25],hip:.01+Math.sin(t*2)*.006}),
 ready:t=>POSE({ll:[.32,.16,.6],rl:[.28,.16,.55],la:[.3,.3,.8],ra:[.3,.3,.8],lean:.22,hip:.1,hy:0}),
 run:(ph,v=1)=>{const s=Math.sin(ph),c=Math.cos(ph),A=.75*v;return POSE({ll:[s*A+.12,.03,.25+Math.max(0,-c)*1.35*v],rl:[-s*A+.12,.03,.25+Math.max(0,c)*1.35*v],la:[-s*.85*v,.1,1.35],ra:[s*.85*v,.1,1.35],lean:.2*v,tw:s*.16,hip:.05+Math.abs(c)*.05})},
 /* right foot: back, through, up */
 kick:(k,pw=1)=>{const w=POSE({ll:[.2,.1,.35],rl:[-1.05,.16,1.35],la:[.75,.75,.4],ra:[-.7,.5,.4],lean:.06,side:-.16,tw:-.35,hip:.08}),h=POSE({ll:[-.08,.12,.2],rl:[.55,.1,.12],la:[-.4,.95,.35],ra:[.5,.45,.5],lean:.1,side:-.2,tw:.2,hip:.07}),f=POSE({ll:[-.3,.08,.1],rl:[1.25*pw,-.06,.15],la:[-.7,.8,.5],ra:[.95,.3,.7],lean:-.08,side:-.12,tw:.42,hip:.0}),e=POSE({ll:[-.1,.06,.12],rl:[.35,.05,.45]});return k<.34?mixP(PO.run(1.2,.8),w,ez(k/.34)):k<.5?mixP(w,h,seg(k,.34,.5)):k<.72?mixP(h,f,ez(seg(k,.5,.72))):mixP(f,e,ez(seg(k,.72,1)))},
 volley:k=>{const w=POSE({ll:[.05,.05,.25],rl:[-.5,.9,1.5],la:[.2,1.2,.3],ra:[-.2,.7,.5],side:-.42,tw:-.5,hip:.06}),h=POSE({ll:[0,.05,.2],rl:[.9,1.0,.1],la:[-.2,1.4,.3],ra:[.3,.5,.6],side:-.6,tw:.35,hip:.06}),e=POSE({ll:[-.1,.05,.15],rl:[1.1,.1,.4],side:-.1,tw:.4});return k<.4?mixP(PO.ready(0),w,ez(k/.4)):k<.55?mixP(w,h,seg(k,.4,.55)):mixP(h,e,ez(seg(k,.55,1)))},
 head:k=>{const c=POSE({ll:[.7,.1,1.3],rl:[.7,.1,1.3],la:[-.7,.3,.4],ra:[-.7,.3,.4],lean:.45,hip:.34}),b=POSE({ll:[-.35,.08,.9],rl:[-.3,.08,.75],la:[.7,.7,1],ra:[.7,.7,1],lean:-.3,hp:-.3}),f=POSE({ll:[.25,.08,.45],rl:[.2,.08,.35],la:[-.5,.7,.9],ra:[-.5,.7,.9],lean:.4,hp:.35});return k<.22?mixP(PO.ready(0),c,k/.22):k<.5?mixP(c,b,ez(seg(k,.22,.5))):k<.66?mixP(b,f,ez(seg(k,.5,.66))):mixP(f,PO.ready(0),ez(seg(k,.66,1)))},
 /* first half: he throws himself back. second: the boot comes over */
 over:(a,b)=>{const u=POSE({ll:[1.3,.12,.9],rl:[-.2,.1,1.2],la:[-.4,1.1,.4],ra:[-.4,1.1,.4],pit:-1.25,lean:.15}),s=POSE({ll:[.2,.12,1],rl:[1.75,.06,.05],la:[-.6,1.3,.3],ra:[-.6,1.3,.3],pit:-1.62,lean:.3});return mixP(mixP(PO.ready(0),u,ez(a)),s,ez(b))},
 keep:t=>POSE({ll:[.3,.3,.55],rl:[.3,.3,.55],la:[.35,.75,.55],ra:[.35,.75,.55],lean:.26,hip:.12+Math.abs(Math.sin(t*3.4))*.035}),
 /* s: +1 to his own left. h: 0 along the floor, 1 top corner */
 dive:(k,s,h)=>{const c=POSE({ll:[.5,.3,1],rl:[.5,.3,1],la:[.4,.9,.5],ra:[.4,.9,.5],lean:.3,hip:.28}),r=lerp(1.45,.75,h),f=POSE({ll:[s>0?.1:.5,.2,s>0?.2:.95],rl:[s>0?.5:.1,.2,s>0?.95:.2],la:[.2,s>0?2.7:2.3,.12],ra:[.2,s>0?2.3:2.7,.12],rol:s*r,lean:.05});return k<.22?mixP(PO.keep(0),c,k/.22):mixP(c,f,ez(seg(k,.22,.6)))},
 smother:k=>mixP(PO.run(1,.8),POSE({ll:[.9,.7,1.5],rl:[.7,.7,1.4],la:[.5,1.25,.2],ra:[.5,1.25,.2],lean:.35,hip:.42}),ez(k)),
 slide:k=>mixP(PO.run(1.4,1),POSE({ll:[1.45,.08,.1],rl:[1.0,.12,1.5],la:[-.8,.6,.3],ra:[-.4,.9,.3],lean:-.5,hip:.72,pit:-.2}),ez(k)),
 wall:t=>POSE({la:[.42,-.22,.55],ra:[.42,-.22,.55],hip:.03,lean:.06}),
 joy:t=>{const s=Math.sin(t*9);return POSE({ll:[.1+s*.35,.12,.5+s*.4],rl:[.1-s*.35,.12,.5-s*.4],la:[.25,2.65+s*.12,.25],ra:[.25,2.65-s*.12,.25],lean:-.08})},
 plane:t=>{const r=PO.run(t*11,.9);r.la=[0,1.5+Math.sin(t*5)*.15,.05];r.ra=[0,1.5-Math.sin(t*5)*.15,.05];r.side=Math.sin(t*5)*.18;return r},
 knees:t=>POSE({ll:[.35,.22,2.1],rl:[.35,.22,2.1],la:[-.3,1.7,.6],ra:[-.3,1.7,.6],lean:-.32,hip:.5,hp:-.3}),
 doh:t=>POSE({la:[1.7,.55,2.25],ra:[1.7,.55,2.25],lean:.14,hp:.32,ll:[.05,.12,.12],rl:[.02,.12,.12]}),
 slump:t=>POSE({la:[.35,.45,1.5],ra:[.35,.45,1.5],lean:.35,hp:.4,hip:.03}),
 point:t=>POSE({ra:[1.5,.35,.1],la:[.1,.2,.4],lean:.05}),
 hold:t=>POSE({ll:[.12,.1,.2],rl:[-.12,.1,.2],la:[1.0,.05,1.2],ra:[1.0,.05,1.2],lean:.1})};
/* ---------- the ball: a real one, with patches that turn ---------- */
const PEN=(()=>{const t=(1+Math.sqrt(5))/2,o=[];for(const a of[-1,1])for(const b of[-t,t]){o.push([0,a,b],[a,b,0],[b,0,a])}return o.map(v=>{const n=Math.hypot(...v);return v.map(q=>q/n)})})();
function drawBall(b,big){const p=P(b.x,b.y,b.z+.11),r=Math.max(2.2,.118*(big||1.12)*p.k);if(p.x<-60||p.x>W+60)return p;g.save();g.beginPath();g.arc(p.x,p.y,r,0,7);g.strokeStyle=INK;g.lineWidth=clamp(r*.16,1,5);g.stroke();const q=g.createRadialGradient(p.x-r*.35,p.y-r*.4,r*.1,p.x,p.y,r*1.05);q.addColorStop(0,'#ffffff');q.addColorStop(.6,'#eceff2');q.addColorStop(1,'#a9b0b8');g.fillStyle=q;g.fill();g.clip();const a=b.sp||0,c=b.sq||0,ca=Math.cos(a),sa=Math.sin(a),cc=Math.cos(c),sc=Math.sin(c);g.fillStyle='#17181d';
  for(const v of PEN){let[x,y,z]=v;[y,z]=[y*ca-z*sa,y*sa+z*ca];[x,z]=[x*cc+z*sc,-x*sc+z*cc];if(z<-.15)continue;const u=Math.abs(y)<.9?[0,1,0]:[1,0,0],n=[x,y,z],t=[u[1]*n[2]-u[2]*n[1],u[2]*n[0]-u[0]*n[2],u[0]*n[1]-u[1]*n[0]],m=Math.hypot(...t)||1,T=t.map(q=>q/m),B=[n[1]*T[2]-n[2]*T[1],n[2]*T[0]-n[0]*T[2],n[0]*T[1]-n[1]*T[0]];g.beginPath();for(let i=0;i<5;i++){const e=i*1.2566,R=.36,X=n[0]+(T[0]*Math.cos(e)+B[0]*Math.sin(e))*R,Y=n[1]+(T[1]*Math.cos(e)+B[1]*Math.sin(e))*R;i?g.lineTo(p.x+X*r,p.y-Y*r):g.moveTo(p.x+X*r,p.y-Y*r)}g.closePath();g.fill()}
  g.restore();return p}
