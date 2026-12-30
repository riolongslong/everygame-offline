/* =================== ON COURT: OFFENCE WITHOUT YOU ===================
   A playbook (screens, hand-offs, post-ups, isolations, pass and cut), then "read and react": team-mates move because of what the ball
   and their own defender are doing, never on a timer. The same code runs both teams. */
const SP={top:[0,28.4],wl:[-17.8,21.6],wr:[17.8,21.6],cl:[-22.4,5.2],cr:[22.4,5.2],sl:[-9.8,27],sr:[9.8,27],el:[-6.8,18.8],er:[6.8,18.8],dl:[-8.4,4.4],dr:[8.4,4.4]};
const sd=(k,s)=>SP[k+(s<0?'l':'r')],isBig=p=>p.pos==='C'||p.pos==='PF',others=(p)=>mine(p).filter(q=>q!==p);
const runS=p=>(p.hold?12.5+(at(p,'swb')-50)*.052:12.9+(at(p,'spd')-50)*.055)*(.9+.1*fat(p))*(S.adv?1.2:1),jogS=8.4;
/* what his coach asks for, and what he likes doing himself */
const TAC0={},tacOf=p=>S.tac&&S.tac[p.team]||TAC0,like=(p,k)=>(ARCH[p.ar]&&ARCH[p.ar][k]||1),three_=p=>clamp(at(p,'thr')-22,5,80);
/* expected points of a shot from here, as this player would judge it */
function shotEV(p,o){const d=toHoop(p),k=d<6.5?'lay':'jump',op=o??openness(p);const th=isThree(p)&&k==='jump';return makeP(p,k,.42,op)*(th?3:2)*(d>27?.35:1)*(th?clamp(.78+.28*like(p,'t')*(tacOf(p).three||1),.66,1.3):1)}
/* the chance of a make for a computer player. op: how far off the nearest real defender is */
/* q is how well it was let go: 1 is perfect, 0 is a fair release, below that he has rushed it or hung on */
const CTX=[[1.9,'Heavily contested',.52],[2.9,'Contested',.72],[4,'Lightly contested',.9],[6.3,'Open',1.02],[99,'Wide open',1.12]],ctxOf=op=>CTX.find(c=>op<c[0])||CTX[4];
function shotBase(p,kind){const d=toHoop(p),off=S.t-(p.drT??-9)<.75&&(kind==='jump')?-.05+(at(p,'odr')-75)*.0022:0;
  if(kind==='dunk')return .84+(at(p,'dnk')-60)*.0034;if(kind==='lay')return .47+(at(p,'lay')-50)*.0046;if(kind==='float')return .31+(at(p,'lay')-50)*.0036;if(kind==='hook')return .32+(at(p,'pst')-50)*.0048;
  if(isThree(p))return .2+(at(p,'thr')-50)*.0049-Math.max(0,d-25)*.028+off;return(d<12?.36:.32)+(at(p,'mid')-50)*.0052+off}
function makeP(p,kind,q,op){op=op??openness(p);let c=shotBase(p,kind);const k=ctxOf(op)[2],con=k<1?clamp(k+(at(p,'con')-65)*.0036*(1-k)*2.2,.25,1):k;c*=con;const me=p.team==='us',Lv=MX.lvl;c+=me?L().bonus*.4:Lv==='hard'?.07:Lv==='normal'?.045:Lv==='easy'?-.035:0;
  if(q>=0)c+=q*.16*(.7+at(p,'siq')*.004);else c*=clamp(1+q*.85,.18,1);return clamp(c,.03,.96)}
const LA=()=>66;
/* ---------- picking a play ---------- */
const byShot=a=>a.slice().sort((x,y)=>at(y,'thr')+at(y,'mid')+like(y,'t')*8-at(x,'thr')-at(x,'mid')-like(x,'t')*8);
function startPlay(force){const h=S.holder;if(!h)return;const o=others(h),big=o.slice().sort((a,b)=>(b.pos==='C'?2:isBig(b)?1:0)-(a.pos==='C'?2:isBig(a)?1:0))[0],rest=o.filter(p=>p!==big),meOff=iAttack()&&h!==S.me,s=h.x>4?1:h.x<-4?-1:Math.random()<.5?1:-1;
  let F1=meOff&&S.me!==big&&Math.random()<.62?S.me:byShot(rest)[Math.random()<.65?0:1]||rest[0];
  const T0=tacOf(h);if(o.length<3||S.half&&o.length<4){for(const p of o)p.job=null;return}const w={pnr:2.6*(T0.drive||1),iso:h.ovr>86||h===S.me?1.5:.5,motion:2*(T0.pass||1),pin:2*(T0.three||1),dho:h===S.me?0:1.7,post:(at(big,'pst')>64?3.4:.8)*like(big,'p')*(T0.post||1),horns:1.3};if(S.lastPlay)w[S.lastPlay]*=.25;if(S.clock<9){w.pin=w.post=w.motion=0;w.pnr=4;w.iso=3}
  let k=force;if(!k){const t=Object.values(w).reduce((a,c)=>a+c,0);let x=Math.random()*t;for(const q in w){x-=w[q];if(x<=0){k=q;break}}}S.lastPlay=k;
  const P=S.play={k,s,h,big,F:F1,step:0,t:S.t,t0:S.t};for(const p of o){p.job=null;p.cut=null}
  const spots=(list,ps)=>{/* each man takes the nearest of the places the play needs */const L0=list.slice();for(const q of['wl','wr','cl','cr','top'])if(L0.length<ps.length&&!L0.some(z=>hyp(z[0]-SP[q][0],z[1]-SP[q][1])<10)&&hyp(SP[q][0]-h.x,SP[q][1]-h.y)>9)L0.push(SP[q]);for(const p of ps.slice().sort((a,b)=>isBig(a)-isBig(b))){let b=0,bd=1e9;L0.forEach((q,i)=>{const d=hyp(q[0]-p.x,q[1]-p.y)+(isBig(p)&&q[1]>9&&Math.abs(q[0])>12?three_(p)<34?14:4:0);if(d<bd){bd=d;b=i}});const q=L0.splice(b,1)[0];if(!q)continue;p.job={x:q[0]+rnd(-.7,.7),y:q[1]+rnd(-.6,.6),k:'spot'}}};
  if(k==='pnr'||k==='horns'){spots([sd('c',-s),sd('w',-s),sd('c',s)],rest);P.step='come';if(k==='horns'){const b2=rest.find(isBig);if(b2)b2.job={x:-6.8*s,y:18.8,k:'spot'}}}
  if(k==='iso'){spots([sd('c',-s),sd('w',-s),[0,27]],rest);big.job={x:-8.4*s,y:4.4,k:'spot'}}
  if(k==='motion'){spots([SP.top,sd('w',s),sd('w',-s),sd('c',s),sd('c',-s)].filter(q=>hyp(q[0]-h.x,q[1]-h.y)>9).slice(0,4),o)}
  if(k==='pin'){const r=rest.filter(p=>p!==F1);spots([sd('c',-s),sd('w',-s)],r);F1.job={x:8*s,y:5.4,k:'spot'};big.job={x:11.5*s,y:13,k:'spot'};P.step='low'}
  if(k==='dho'){const r=rest.filter(p=>p!==F1);spots([sd('c',-s),sd('w',-s)],r);F1.job={x:22*s,y:7,k:'spot'};big.job={x:-8.2*s,y:5,k:'spot'};P.step='go'}
  if(k==='post'){spots([sd('w',-s),sd('c',-s),SP.top],rest);big.job={x:7.4*s,y:7.4,k:'spot'};P.step='post'}
  if(S.me!==h&&iAttack()&&F1===S.me&&S.saidPlay!==k){S.saidPlay=k;const t={pin:'This one is for you: run off the screen to the wing.',dho:'Come and take the hand-off.'}[k];if(t)setTip(t,3000)}}
/* the play's timeline */
function playTick(){const P=S.play,h=S.holder;if(!P)return;const e=S.t-P.t;if(!P.big||!P.h)return;
  if(P.k==='pnr'||P.k==='horns'){if(h!==P.h&&P.step!=='roll'){endPlay();return}const d=h&&manOf(h);
    if(P.step==='come'){if(!d)return;/* the screener comes to a spot beside the ball's defender */const l=toHoop(h)||1,ux=(HOOP.x-h.x)/l,uy=(HOOP.y-h.y)/l,tx=d.x+P.s*1.75,ty=d.y+.35;P.big.job={x:tx,y:ty,k:'scr',fast:1};
      if(near(P.big,{x:tx,y:ty})<1.5||e>3.2){if(e<=3.2){P.big.vx*=.2;P.big.vy*=.2;setAct(P.big,'screen',2.2,{for:h});shout(P.big,'Screen!');S.scr={b:P.big,h,s:P.s,t:S.t};P.step='use';P.t=S.t;if(h===S.me&&!MX.tips.pick){MX.tips.pick=1;setTip('Your team-mate has set a screen. Dribble round him and see who comes free.',3400)}}else endPlay()}}
    else if(P.step==='use'){const past=(h.x-P.big.x)*P.s>.6||h.y<P.big.y-1;if(past||e>2.1){if(P.big.act&&P.big.act.k==='screen')P.big.act=null;const popOut=three_(P.big)>46&&Math.random()<.55*like(P.big,'t');P.big.job=popOut?{x:-P.s*4,y:27.6,k:'pop',fast:1}:{x:P.s*1.5,y:6.5,k:'roll',fast:1};P.big.cut=popOut?null:{until:S.t+2.4};if(past)shout(P.big,popOut?'Pop!':'Rolling!');P.step='roll';P.t=S.t;S.scrEnd=S.t}}
    else if(e>1.6){S.scr=null;endPlay()}}
  else if(P.k==='pin'){const F=P.F;if(h===F||!h&&!S.ball.ps){if(h===F)endPlay();return}
    if(P.step==='low'){if(e>.9&&near(P.big,{x:11.5*P.s,y:13})<2.2&&(F===S.me||near(F,{x:8*P.s,y:5.4})<3.5)||e>3){setAct(P.big,'screen',1.7,{for:F});P.step='run';P.t=S.t;const df=manOf(F),curl=df&&(df.y-F.y)<-.5;F.job=curl?{x:7*P.s,y:17,k:'use',fast:1}:{x:18*P.s,y:20.6,k:'use',fast:1}}}
    else if(P.step==='run'){if(near(F,F.job||F)<2.4||e>1.7){if(P.big.act&&P.big.act.k==='screen')P.big.act=null;P.big.job={x:7*P.s,y:5.4,k:'spot'};P.step='look';P.t=S.t}}else if(e>1.2)endPlay()}
  else if(P.k==='dho'){const F=P.F;if(h===F){endPlay();return}if(h!==P.h){if(!S.ball.ps)endPlay();return}h.goTo={x:13.5*P.s,y:23,s:9};if(near(h,h.goTo)<4||e>1.8){F.job={x:h.x+1.4*P.s,y:h.y-1.6,k:'use',fast:1};if(near(F,h)<4.4){h.goTo=null;if(pass(h,F,{ty:'hand'})){P.step='done';setTimeout(()=>{if(S&&h&&!h.act)setAct(h,'screen',.7,{for:F})},220)}}}if(e>4){h.goTo=null;endPlay()}}
  else if(P.k==='post'){if(P.step==='post'){if(near(P.big,{x:7.4*P.s,y:7.4})<2){P.big.seal=S.t+.3;if(h&&h!==P.big&&h!==S.me&&Math.sign(h.x)!==P.s&&!h.goTo)h.goTo={x:15*P.s,y:20,s:9};}if(h===P.big){P.step='in';P.t=S.t}if(e>4.5){if(h)h.goTo=null;endPlay()}}else if(h!==P.big&&!S.ball.ps||e>3.5)endPlay()}
  else if(P.k==='iso'){if(e>4||h!==P.h)endPlay()}
  else if(e>5)endPlay()}
function endPlay(){if(S.play&&S.play.h)S.play.h.goTo=null;for(const p of offT())if(p.act&&p.act.k==='screen')p.act=null;S.play=null;S.scr=null;S.playT=S.t+rnd(.2,.8)}
/* ---------- off the ball ---------- */
/* the best place to be right now: open, in a passing lane, spaced from the others */
function bestSpot(p){const h=S.holder||S.ball.ps&&S.ball.ps.to||p,list=isBig(p)&&three_(p)<40?['dl','dr','el','er']:isBig(p)?['dl','dr','el','er','top','cl','cr']:['top','wl','wr','cl','cr','sl','sr'];let b=null,bs=-1e9;
  for(const k of list){const q=SP[k],a={x:q[0],y:q[1]};if(hyp(a.x-h.x,a.y-h.y)<11)continue;let sc=-hyp(a.x-p.x,a.y-p.y)*.32;for(const o of mine(p)){if(o===p||o===h)continue;const t=o.job||o,d=hyp(a.x-t.x,a.y-t.y);if(d<11)sc-=(11-d)*1.6}const fd=Math.min(...foes(p).filter(d=>d.man!==p).map(d=>hyp(d.x-a.x,d.y-a.y)));sc+=Math.min(9,fd)*.55-laneRisk(h,a,foes(p),2.4)*3.5+(three_(p)*.035)*(a.y<7||hyp(a.x,a.y-5.25)>ARC?1:0)+rnd(0,1.6);if(sc>bs){bs=sc;b=a}}return b}
function offBall(p,dt){const h=S.holder,b=S.ball,to=b.ps&&b.ps.to,Me=p===S.me;if(p.act&&p.act.k==='screen'){halt(p,40);return}
  // a pass is on its way to him: he comes to meet it
  if(to===p){const d=hyp(b.x-p.x,b.y-p.y)||1;if(p.cut||p.job&&p.job.k==='use'){go(p,p.job?p.job.x:p.x,p.job?p.job.y:p.y,9)}else if(b.ps.ty!=='hand'){p.wx=(b.x-p.x)/d*3.4;p.wy=(b.y-p.y)/d*3.4;p.wa=24}else go(p,b.ps.from.x,b.ps.from.y,9);return}
  if(p.cut){if(p.job)go(p,p.job.x,p.job.y,runS(p)*.96,32);if(S.t>p.cut.until||p.job&&near(p,p.job)<1.6){p.cut=null;const q=bestSpot(p);p.job=q&&{...q,k:'spot'};p.cutCd=S.t+rnd(4,7)}return}
  const drv=h&&h.drive&&toHoop(h)<24||h===S.me&&h.spd>9&&toHoop(h)<20&&(h.vx*(HOOP.x-h.x)+h.vy*(HOOP.y-h.y))>0;p.rt=(p.rt||0)-dt;
  if(!p.job||p.job.k!=='scr'&&p.job.k!=='use'&&p.job.k!=='roll'&&p.job.k!=='pop'&&!(S.play&&S.t-S.play.t0<1.4))if(p.rt<=0){p.rt=rnd(.55,1.05);const d=manOf(p);
    // his man is playing the pass, not him: go behind. One cutter at a time
    const deny=h&&d&&d.act==null&&near(d,p)<4.2&&toHoop(p)>13&&laneRisk(h,p,[d],2)>.35&&toHoop(d)>toHoop(p)-1,busy=offT().some(o=>o.cut)||(p.cutCd||0)>S.t||(S.nCut||0)>=1;
    const lane=h&&!busy&&foes(p).filter(q=>toHoop(q)<9).length<2&&!offT().some(o=>o!==p&&toHoop(o)<8);
    if(h&&!Me&&!S.adv&&!busy&&(deny&&Math.random()<.4||d&&!balanced(d)&&Math.random()<.4)){S.nCut=1;p.cut={until:S.t+1.9};p.job={x:clamp(p.x*.18,-3,3),y:7.2,k:'cut'};shout(p,deny?'Back door!':'Cutting!')}
    else if(h&&!Me&&lane&&!S.adv&&p.gg&&S.t-p.gg<1.2){S.nCut=1;p.cut={until:S.t+2};p.job={x:clamp(p.x*.15,-2.5,2.5),y:7,k:'cut'};p.gg=0}
    // nothing doing: change places with the next man along, brushing past his defender
    else if(h&&!Me&&!drv&&!S.adv&&!S.play&&!isBig(p)&&(p.exT||0)<S.t&&Math.random()<.35){const m=offT().filter(o=>o!==p&&o!==h&&o!==S.me&&!isBig(o)&&near(o,p)>9&&near(o,p)<26)[0];p.exT=S.t+3.5;if(m){m.exT=S.t+3.5;const a={x:m.x,y:m.y,k:'spot',fast:1};m.job={x:p.x,y:p.y,k:'spot',fast:1};m.rt=1.6;p.job=a;p.rt=1.6}}
    else if(drv||!p.job||nearestDef(p).dist<4.5&&Math.random()<.5||p.job&&hyp(p.job.x-(h||p).x,p.job.y-(h||p).y)<8){const q=bestSpot(p);if(q)p.job={...q,k:'spot'}}}
  if(p.job){const d=near(p,p.job),f=p.job.fast||drv||S.adv;if(p.seal>S.t){halt(p);return}if(d>1.1)go(p,p.job.x,p.job.y,f?runS(p)*(S.adv?.97:.85):jogS+2.4,26);else{/* small jabs and shuffles to stay a live target */const w=S.t*1.4+p.num;p.wx=Math.sin(w)*1.3;p.wy=Math.cos(w*.8)*1.1;p.wa=14}}else halt(p)}
/* what happens to the passer once the ball has gone */
const onPassed=(from,to)=>{from.job=null;from.rt=.05;from.gg=Math.random()<.55&&!isBig(from)?S.t:0;if(S.play&&S.play.k==='motion'&&Math.random()<.5){const m=others(from).filter(q=>q!==to&&!q.act&&near(q,from)<20)[0];if(m){const d=manOf(m);if(d){from.gg=0;from.job={x:d.x*.95,y:d.y+.5,k:'spot',fast:1}}}}};
/* ---------- with the ball ---------- */
function aiBall(h,dt){if(S.ph!=='live'||h.act||h.shoot>0||h.z>0)return;const d=manOf(h)||nearestDef(h).d,rimD=toHoop(h),me=S.me,mate=iAttack();
  if(S.inbT>S.t){halt(h);return}
  // bringing it up the floor
  if(S.adv&&h.y>31){if(!h.drb&&S.t-S.holdT>.28)startDrib(h);if(isBig(h)&&S.t-S.holdT>.35&&!h.outl){const g=offT().filter(p=>p!==h&&!isBig(p)&&near(p,h)<44).sort((a,b)=>a.idx-b.idx+(b===me?1.5:0)-(a===me?1.5:0)).find(p=>laneRisk(h,p,foes(h),2.4)<.35);if(g&&pass(h,g))return}
    const ahead=offT().filter(p=>p!==h&&p.y<h.y-14&&openness(p)>7&&toHoop(p)<26&&laneRisk(h,p,foes(h),3)<.2);if(ahead.length&&Math.random()<dt*1.4&&near(h,ahead[0])<46&&pass(h,ahead[0]))return;
    if(S.t-S.holdT>.3)go(h,clamp(h.x*.7+(h.lane??(h.lane=rnd(-9,9))),-14,14),27.5,runS(h)*.92,24);return}
  if(!h.drb){/* caught it: shoot, go, or size it up */if(S.t-S.holdT<.22){halt(h);return}}
  if(h.goTo&&!h.drive){if(!h.drb)startDrib(h);go(h,h.goTo.x,h.goTo.y,h.goTo.s||9)}
  if(S.play&&S.play.k==='post'&&S.play.big===h&&S.play.step==='in')return postUp(h,dt);
  if(h.drive)return driveTick(h,dt);
  if(h.tele){h.warn=true;const px=-h.tele.s*Math.sin(S.t*9)*1.2;h.wx=px;h.wy=0;if(S.t>=h.tele.go){h.warn=false;const s=h.tele.s;h.tele=null;attack(h,s)}return}
  // off a screen
  if(S.scr&&S.scr.h===h&&S.play&&S.play.step==='use'&&S.t-S.scr.t>.22&&!h.goTo){if(!h.drb)startDrib(h);h.drive={s:S.scr.s,t:S.t,until:S.t+2,scr:1,vx:S.scr.b.x+S.scr.s*2.1,vy:S.scr.b.y-1.2};return}
  h.th=(h.th||0)-dt;
  if(!h.goTo){if(h.drb||S.t-S.holdT>1.1&&(startDrib(h),1)){const hx=S.play&&S.play.k==='iso'?S.play.s*15:clamp(h.x,-17,17),q=S.t*1.5+h.num;go(h,hx+Math.sin(q)*2.6,clamp(h.y,23.5,28.5)+Math.sin(q*.7)*1.1,5.6,16)}else{/* triple threat: jabs */const q=Math.sin(S.t*5+h.num);h.wx=q>.75?3:q<-.75?-3:0;h.wy=0}}
  if(h.th>0)return;h.th=rnd(.22,.4);
  const op=openness(h),ev=shotEV(h,op)*(op<2.6?.82:1)+(three_(h)>56&&isThree(h)?.05:0),c=S.clock,settled=S.play&&S.play.step!=='roll'&&S.t-S.play.t0<3&&c>8;
  const T0=tacOf(h),pc=clamp((T0.pace||1)-1,-.3,.5);let hold=c>20?1.08:c>16?.95:c>12?.86:c>7?.76:c>3?.6:.2;hold-=pc*.22;if(S.adv)hold+=.03-pc*.1;if(settled)hold+=.06;
  // is somebody better placed?
  let best=null,bv=0;for(const m of offT()){if(m===h||m.act&&m.act.k==='screen'||m.y>34)continue;const o=openness(m),lr=laneRisk(h,m,foes(h),2.1),nd=near(h,m);if(lr>.55||nd>36||nd<5)continue;let v=shotEV(m,o)*(.97-lr*.5)*(.9+.1*like(h,'s')*(T0.pass||1))-(nd>26?.08:0)+(at(h,'vis')-65)*.0012;if(m.cut&&toHoop(m)<11&&o>2.4)v+=.3;if(S.play&&S.play.F===m&&o>3.2)v+=.16;if(S.play&&S.play.k==='post'&&S.play.big===m&&S.play.step==='post'&&m.seal>S.t-.6)v+=.42;if(m===me&&mate){v+=.07;if(S.callT&&S.t-S.callT<1.6)v+=.55}if(m===S.lastPass?.from&&S.t-S.lastPass.t<1.2)v-=.2;if(v>bv){bv=v;best=m}}
  // can he beat his man?
  const gap=d?near(d,h):9,adv=((at(h,'hnd')+at(h,'agi'))/2-(d?(at(d,'prd')+at(d,'lat'))/2:60))*.0055+(like(h,'d')-1)*.14+((T0.drive||1)-1)*.3,bigs=foes(h).filter(q=>q!==d&&toHoop(q)<8).length;let dv=(d&&!balanced(d)?1.36:gap>5.5?1.08:1.0)+adv+(at(h,'lay')-LA())*.004-bigs*.09+(rimD<16?.06:0)+(S.play&&S.play.k==='iso'?.1:0);if(rimD>31)dv=0;if(op>5.5&&ev>1.1)dv-=.15;
  const r=()=>rnd(-.13,.13),A1=ev+r(),B1=bv+r(),C1=dv+r();if(rimD<27.5&&A1>=Math.max(B1,C1)&&A1>hold)return void aiShot(h,rimD<7?'lay':'jump');
  if(best&&B1>=C1&&B1>hold-.05)return void pass(h,best);
  if(C1>hold||c<5&&rimD>9){/* the guard sees it coming: a tell, longer on Easy */const s=S.play&&S.play.k==='iso'&&Math.random()<.3?-S.play.s:Math.random()<.5?-1:1;if(d===S.me)h.tele={s,go:S.t+L().wind*.7};else attack(h,s);return}
  if(c<2.4)return void aiShot(h,'jump');
  // nothing on: move it, or a dribble move to shift the defender
  /* just stepped back: up it goes */if(h.sbT>S.t&&rimD<27&&op>2.6)return void aiShot(h,'jump');if(best&&Math.random()<.34&&bv>.72)return void pass(h,best);if(h.drb&&Math.random()<.24&&gap<5)dribMove(h,at(h,'odr')>74&&rimD<27&&Math.random()<.45*like(h,'t')?'step':pick(['cross','btl','inout','hesi']),toHoopDir(h))}
const toHoopDir=p=>{const l=toHoop(p)||1;return{x:(HOOP.x-p.x)/l,y:(HOOP.y-p.y)/l}};
/* go at him: a move first if he is square, then downhill */
function attack(h,s){if(!h.drb)startDrib(h);const d=manOf(h);h.drive={s,t:S.t,until:S.t+2.3};const u=toHoopDir(h);if(d&&near(d,h)<5.2&&balanced(d)&&Math.random()<.62){/* end up with the ball on the side he wants to go */const want=s*sideSign(h);dribMove(h,at(h,'hnd')>72&&Math.random()<.24?'spin':h.hand===want?pick(['inout','hesi','inout']):pick(['cross','btl','behind']),u)}else if(h.hand!==s*sideSign(h))h.swN=h.swT=S.t}
/* which hand is on the +x side for someone facing the hoop: his right, when he looks towards the baseline */
const sideSign=p=>1;
function driveTick(h,dt){const D=h.drive,d=manOf(h),r=toHoop(h),u=toHoopDir(h);if(S.t>D.until){h.drive=null;h.th=.1;return}
  if(!h.drb&&r>9)startDrib(h);let tx,ty;if(D.scr&&hyp(D.vx-h.x,D.vy-h.y)>1.6&&S.t-D.t<1.1){tx=D.vx;ty=D.vy}else{D.scr=0;/* attack the outside shoulder of whoever is in front */let k=0;for(const q of foes(h)){const a=(q.x-h.x)*u.x+(q.y-h.y)*u.y,l=(q.x-h.x)*-u.y+(q.y-h.y)*u.x;if(a>0&&a<7&&Math.abs(l)<2.6)k=Math.max(k,1-a/9)}const w=r>7?k*5.2:0;tx=HOOP.x+(-u.y)*D.s*-w;ty=HOOP.y+1.2+u.x*D.s*-w;if(r>10&&S.t-D.t<.5){tx=h.x+u.x*6+D.s*4.6;ty=h.y+u.y*6}}
  const sp=(runS(h)*.93)*(h.burst>S.t?1.1:1);h.wx=0;const l=hyp(tx-h.x,ty-h.y)||1;h.wx=(tx-h.x)/l*sp;h.wy=(ty-h.y)/l*sp;h.wa=30;
  // help has come: kick it to the man it left
  const help=foes(h).filter(q=>q!==d&&near(q,h)<6&&toHoop(q)<r);D.k=(D.k||0)-dt;
  if(help.length&&D.k<=0&&r<21){D.k=.3;let b=null,bv=.95;for(const m of offT()){if(m===h)continue;const o=openness(m);if(o<4.4||laneRisk(h,m,foes(h),2)>.4||near(m,h)<5)continue;const v=shotEV(m,o)+(m===S.me&&iAttack()?.12:0);if(v>bv){bv=v;b=m}}if(b&&Math.random()<.72){h.drive=null;return void pass(h,b)}}
  // stopped dead by a defender who got there first
  if(h.spd<3&&S.t-D.t>.55){h.drive=null;h.th=.15;if(d&&Math.random()<.5&&h.drb)dribMove(h,pick(['spin','step','behind']),u);return}
  const front=foes(h).some(q=>{const a=(q.x-h.x)*u.x+(q.y-h.y)*u.y;return a>.4&&a<5&&Math.abs((q.x-h.x)*-u.y+(q.y-h.y)*u.x)<2.4});
  if(r<8.8&&!front&&h.spd>7&&at(h,'dnk')>62&&Math.random()<.35+(at(h,'dnk')-62)*.022)return void aiShot(h,'dunk');if(r<8.4)return void aiShot(h,front&&r>6&&Math.random()<.4?'float':'lay');if(front&&r<14&&r>8&&openness(h)>2.6&&Math.random()<dt*2.2)return void aiShot(h,Math.random()<.5?'float':'jump')}
/* back to the basket: shoulder, shoulder, then a hook, a turn or a pass out */
function postUp(h,dt){const P=S.play,u=toHoopDir(h),r=toHoop(h);if(!P.bd){P.bd=S.t;startDrib(h)}h.back=S.t+.2;const e=S.t-P.bd;if(e<1.25&&r>5){h.wx=u.x*4.2;h.wy=u.y*4.2;h.wa=22;return}h.back=0;const dbl=foes(h).filter(q=>near(q,h)<6).length>1;if(dbl){const m=offT().filter(p=>p!==h&&openness(p)>5&&laneRisk(h,p,foes(h),2)<.4).sort((a,b)=>shotEV(b)-shotEV(a))[0];if(m){endPlay();return void pass(h,m)}}endPlay();aiShot(h,r<5.5?'lay':'hook')}

/* =================== DEFENCE ===================
   On the ball: stay between him and the hoop, slide, get shifted by good moves. Off it: deny one pass away, sag two away, help on drives, recover. */
function setMen(){S.us.forEach((p,i)=>{p.man=S.th[i];if(S.th[i])S.th[i].man=p});for(const p of S.pl){p.def=p.team!==S.os;p.warn=false;p.tele=null;p.bite=null;p.job=null;p.cut=null;p.drive=null;p.goTo=null;p.hu=false;p.seal=0;p.outl=0;if(p.act&&(p.act.k==='screen'||p.act.k==='contest'))p.act=null}}
const slideS=d=>(10.7+(at(d,'lat')-50)*.052)*(d.team==='them'?L().def:1.02);
/* the right place for this defender */
function guardAt(d){const m=d.man,h=S.holder||S.ball.ps&&S.ball.ps.to;if(!m)return{x:0,y:12};const l=toHoop(m)||1,ux=(HOOP.x-m.x)/l,uy=(HOOP.y-m.y)/l;
  if(S.adv&&S.ball.y>42){/* get back first */const y=Math.min(m.y-4,26);return{x:m.x*.6,y:clamp(y,9,30),run:1}}
  if(m===h){const g=l>31?7:l<8?2.15:m.drb||m.drive?2.75:3;return{x:m.x+ux*g+m.vx*.13,y:m.y+uy*g+m.vy*.13,on:1,run:near(d,m)>7}}
  const bx=h?h.x:S.ball.x,by=h?h.y:S.ball.y,bd=hyp(bx-m.x,by-m.y)||1;if(m.cut||m.job&&(m.job.k==='roll'||m.job.k==='use'))return{x:m.x+ux*1.6+(bx-m.x)/bd*1.2,y:m.y+uy*1.6+(by-m.y)/bd*1.2,run:1};
  const far=bd>21,g=far?clamp(bd*.3,5,8.5):3.6,deny=far?1.2:1.9;let x=m.x+ux*g+(bx-m.x)/bd*deny,y=m.y+uy*g+(by-m.y)/bd*deny;if(l<9){x=m.x+(bx-m.x)/bd*1.7+ux*.8;y=m.y+(by-m.y)/bd*1.7+uy*.8}return{x,y}}
function pickHelp(){const h=S.holder;S.help=null;if(!h||S.ph!=='live')return;const d=manOf(h),r=toHoop(h),down=(h.vx*(HOOP.x-h.x)+h.vy*(HOOP.y-h.y))/(r||1)>4.5;if(!d||r>19||!down&&r>9)return;const beat=toHoop(d)>r-1||near(d,h)>4.6||!balanced(d);if(!beat)return;S.help=defT().filter(q=>q!==d&&balanced(q)&&!(q===S.me)&&toHoop(q)<18).sort((a,b)=>hyp(a.x-h.x*.4,a.y-8)/like(a,'h')-hyp(b.x-h.x*.4,b.y-8)/like(b,'h'))[0]||null;if(S.help&&r>13&&Math.random()>.55*(tacOf(S.help).help||1)*like(S.help,'h'))S.help=S.help}
function aiDef(d,dt){const m=d.man,h=S.holder,opp=d.team==='them',lag=(opp?L().lag:.22)*(d.read>S.t?.45:1)*clamp(1.45-at(d,'daw')*.0062,.75,1.2);d.hu=false;if(d.act&&d.act.k==='contest')return;if(d.z>0)return;
  if(S.ph==='air'||S.ph==='loose')return boxOut(d);
  let t=guardAt(d),sp=t.run?runS(d)*(S.adv?1:.96):slideS(d);
  const sh=offT().find(p=>p.shoot>0);if(sh&&(sh===m||near(d,sh)<6&&toHoop(sh)<9&&d.pos!=='PG')){if(contestShot(d,sh))return;const g=2.35,k=near(d,sh)||1;t={x:sh.x+(d.x-sh.x)/k*g,y:sh.y+(d.y-sh.y)/k*g};sp=runS(d);d.hu=near(d,sh)<4.5}
  else if(d===S.help&&h){const r=toHoop(h),k=r>9?.42:.3;t={x:lerp(HOOP.x,h.x,k),y:lerp(HOOP.y+1.5,h.y,k)};sp=runS(d)*.92;d.hu=near(d,h)<5;if(!S.saidHelp){S.saidHelp=1;shout(d,'Help!')}}
  else if(S.help&&S.help.man&&m!==h&&d!==manOf(h)){/* cover for the helper: split his man and yours */const o=S.help.man;if(near(d,o)<16&&defT().filter(q=>q!==d&&q!==S.help&&q!==manOf(h)).every(q=>near(d,o)<=near(q,o)))t={x:lerp(t.x,o.x,.45),y:lerp(t.y,o.y,.45)}}
  else if(t.on){const q=near(d,m);d.hu=!m.drb&&q<5;/* closing out: arrive under control */if(q>6)sp=runS(d);else if(q>3.6&&!m.drb)sp=9;if(toHoop(m)<toHoop(d)-.8&&m.spd>5)sp=runS(d)*(opp?.93+(L().def-1)*.8:.97);reachTick(d,m,dt)}
  screenTick(d,dt);const f=Math.min(1,dt/lag);d.tx+=(t.x-d.tx)*f;d.ty+=(t.y-d.ty)*f;if(hyp(d.tx-t.x,d.ty-t.y)>9){d.tx=t.x;d.ty=t.y}go(d,d.tx,d.ty,sp,d.bite?14:30)}
/* running into a screen: fight over it, or switch */
function screenTick(d){const s=S.scr;if(!s||d!==manOf(s.h)||S.t-s.t<.15||s.done)return;if(near(d,s.b)<2.4){s.done=1;const o=manOf(s.b);if(Math.random()<.3*(tacOf(d).sw||1)&&o&&o!==S.me&&d!==S.me){const a=d.man;d.man=o.man;o.man=a;shout(o,'Switch!')}else d.stumble=S.t+rnd(.12,.34)*clamp(1.5-at(d,'agi')*.007,.7,1.2)}}
/* a hand in for the ball: a red ! first */
function reachTick(d,m,dt){if(d===S.me)return;if(m!==S.me){if(m.drb&&near(d,m)<3&&d.act==null&&Math.random()<dt*.045*Math.exp((at(d,'stl')-at(m,'hnd'))*.03)*like(d,'g')*(tacOf(d).press||1)){d.reach={x:0};d.reachT=S.t+.3;if(Math.random()<.35)return stolen(d,m,'strip')}return}
  if(d.wind==null){if(!balanced(d)||S.t<d.cool||near(d,m)>3.7||!m.hold||m.shoot>0||S.adv&&m.y>40||m.act)return;const rate=(S.mode==='handle'?1.3:.32*Math.exp((at(d,'stl')-65)*.022)*like(d,'g')*(tacOf(d).press||1))*L().def*(m.drb?1:.5);if(Math.random()<rate*dt){d.wind=S.t;d.windT=L().wind;d.warn=true;sfx('tick');if(!MX.tips.wind){MX.tips.wind=1;setTip('A red ! means he is reaching for the ball. Snap the stick the other way, or tap Drive.',3600)}}return}
  if(!balanced(d)||m.shoot>0||!m.hold){d.wind=null;d.warn=false;return}if(S.t-d.wind<d.windT)return;d.warn=false;d.wind=null;d.reach={x:0};d.reachT=S.t+.32;d.cool=S.t+1.7;const side=((d.x-m.x)*Math.cos(m.yaw)-(d.y-m.y)*Math.sin(m.yaw))*(m.hand||1)<0,p=clamp(.5+(at(d,'stl')-at(m,'hnd'))*.006-L().bonus+(side?.1:-.14),.06,.8);
  if(near(d,m)<3.4&&!(m.act&&m.act.ball)&&Math.random()<p){if(S.mode==='handle'){S.lives--;call('Stolen!','bad');sfx('bad');pop('−1 life','#ff6b6b');if(S.lives<=0)endDrill();return}stolen(d,m,'strip')}else if(near(d,m)<2.6&&Math.random()<.12&&S.mode==='live')reachFoul(d,m)}
/* get a hand up without going through him: jump to a spot in front, not at his body */
function contestShot(d,p){if(d===S.me&&MX.lvl!=='easy')return false;const q=near(d,p),f=p.shoot,rim=p.shotK!=='jump';if(d.act||d.z>0||!balanced(d))return false;d.jT=d.jT??null;if(p.act&&d.seen!==p.act){d.seen=p.act;d.react=(rim?rnd(.3,.62):rnd(.34,.7))*(d.team==='them'&&MX.lvl==='hard'?.88:1)*clamp(1.4-at(d,'daw')*.0058,.78,1.15)}
  if(f<d.react||q>(rim?5.4:5))return false;const k=q||1,gx=p.x+(d.x-p.x)/k*2.3,gy=p.y+(d.y-p.y)/k*2.3,vx=clamp((gx-d.x)*2.2,-6,6),vy=clamp((gy-d.y)*2.2,-6,6);d.vx=vx;d.vy=vy;setAct(d,'contest',.75,{load:.1,hand:Math.random()<.5?1:-1,two:rim});leap(d,rnd(9.2,11.2)+(at(d,'vrt')-55)*.04);return true}
/* when a shot goes up: put your body on your man, then go and get it */
function boxOut(d){const m=d.man,Lp=S.land||(S.land=landing()),q=hyp(Lp.x-d.x,Lp.y-d.y),jp=()=>{if(canAct(d)&&(d!==S.me||MX.lvl==='easy')&&q<3.4&&Lp.t<.42&&Lp.t>.08&&S.ball.z>7.4){setAct(d,'board',.7);leap(d,rnd(9.2,11.6)+(at(d,'vrt')-55)*.04)}};
  const rank=mine(d).filter(p=>hyp(Lp.x-p.x,Lp.y-p.y)<q).length;/* only the nearest man of each side goes for the ball, and a second if he is close; the rest keep their men away from it */if(rank<1||rank<2&&q<(S.ph==='loose'?9:7)||S.ph==='loose'&&q<3.5){go(d,Lp.x,Lp.y,runS(d)*.9,30);jp();return}if(m&&d.def&&toHoop(m)<20){const l=toHoop(m)||1;go(d,m.x+(HOOP.x-m.x)/l*2,m.y+(HOOP.y-m.y)/l*2,10);d.box=S.t+.2}else if(!d.def&&d.idx<2)go(d,clamp(d.x,-10,10),Math.max(d.y,24),9);else{/* wait a few steps off, spread round it */const k=q||1,R=8.5+d.idx*1.1;if(q<R-1.5||q>R+4)go(d,clamp(Lp.x+(d.x-Lp.x)/k*R,-23,23),Math.max(2,Lp.y+(d.y-Lp.y)/k*R),8);else halt(d)}}
