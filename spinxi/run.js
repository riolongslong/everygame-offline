/* Spin XI after the draft: a captain, then a gauntlet you manage match by match (owner's request: more depth). No page code. Everything random comes from the r handed in, so a day is the same for everybody who makes the same choices.
   Strength is the page's OVR; a point of it is worth about a tenth of a goal. */
window.SXR=(()=>{const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
/* how to play them. go: our goals, ag: theirs, legs: what it takes out of the team. Each way beats one and loses to another */
const WAY={attack:{n:'All-out attack',d:'More goals at both ends.',go:1.24,ag:1.2,legs:11,beats:'sit',loses:'counter'},press:{n:'High press',d:'Win it early. Hard on the legs.',go:1.12,ag:.94,legs:17,beats:'pass',loses:'direct'},hold:{n:'Keep the ball',d:'Steady, and easy on the legs.',go:1,ag:.93,legs:6,beats:'press',loses:'sit'},counter:{n:'Sit and break',d:'Give them the ball, then go.',go:.93,ag:.8,legs:5,beats:'attack',loses:'pass'}};
/* what the other side does. A club has one way of playing, and keeps it */
const STY={sit:{n:'Park the bus',d:'Eleven men behind the ball.'},counter:{n:'Counter-attack',d:'They want you to come at them.'},pass:{n:'Pass, pass, pass',d:'They keep it all day.'},direct:{n:'Long and early',d:'Straight over the top.'},press:{n:'Press high',d:'They swarm you.'},attack:{n:'Gung-ho',d:'They only know one way.'}};
const SK=Object.keys(STY),fit=(w,s)=>WAY[w].beats===s?2.6:WAY[w].loses===s?-2.6:0;
/* one use each in a run */
const CARD={rest:{n:'Day off',d:'Puts 35 back in the legs.'},talk:{n:'Team talk',d:'+2 for the next match.'},scout:{n:'Scout',d:'Shows how the next side plays, and their weak spot (+1.5).'}};
/* captain: how much he lifts the rest. Leaders are older, good, and know the others */
const lead=(c,xi)=>{let v=.5+cl((c.age-22)*.07,0,.7)+cl((c.r-74)*.05,0,.6);for(const p of xi)if(p!==c)v+=(p.c===c.c?.28:0)+(c.na>=0&&p.na===c.na?.18:0);return Math.round(cl(v,.3,2.6)*10)/10};
/* tired legs cost up to five points */
const tired=l=>l>=75?0:(75-l)/75*5;
const pois=(l,r)=>{let L=Math.exp(-l),k=0,p=1;do{k++;p*=r()}while(p>L);return Math.min(k-1,7)};
/* a match: goals with their minutes, then penalties if it is level */
function match(Y,O,w,s,r){const W=WAY[w],/* however far apart they are, nobody wins nine nil every week */d=cl((Y+fit(w,s)-O)/7,-1.15,1.15),a=pois(1.42*Math.exp(d*.7)*W.go,r),b=pois(1.3*Math.exp(-d*.7)*W.ag,r),ev=[];for(let i=0;i<a;i++)ev.push([1+Math.floor(r()*90),1]);for(let i=0;i<b;i++)ev.push([1+Math.floor(r()*90),0]);ev.sort((x,y)=>x[0]-y[0]);let pens=null;if(a===b){const py=1/(1+Math.exp(-(Y-O)/10));let x=0,y=0;for(let i=0;i<5;i++){if(r()<.62+(py-.5)*.3)x++;if(r()<.62-(py-.5)*.3)y++}while(x===y){if(r()<py)x++;else y++}pens=[x,y]}return{a,b,ev,pens,win:a>b||!!pens&&pens[0]>pens[1]}}
/* who scores, more often the ones up front and the better ones */
const scorer=(xi,line,r)=>{const w=xi.map(p=>[0,.25,1.1,3][line(p)]*Math.pow(p.r/75,4));let t=r()*w.reduce((a,b)=>a+b,0);for(let i=0;i<xi.length;i++)if((t-=w[i])<0)return xi[i];return xi[xi.length-1]};
/* harder levels meet better clubs */const EXTRA={easy:-1.5,normal:1,hard:2.6};
return{WAY,STY,SK,CARD,fit,lead,tired,match,scorer,EXTRA,cl}})();
