/* EveryGame Offline — small synth sound effects for pages that don't carry the full game kit.
   EGSFX.play('tap'|'good'|'bad'|'win'|'lose'|'hint'|'flip'|'tick'|'claim'|'draw')
   Follows the app-wide sound setting and volume (rg.prefs). */
(function(){
if(window.EGSFX)return;
let ac=null,out=null;
const prefs=()=>{try{return Object.assign({sfx:true,vol:.7},JSON.parse(localStorage.getItem('rg.prefs')||'{}'))}catch(e){return{sfx:true,vol:.7}}};
function ctx(){if(ac)return ac;const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ac=new C();
  const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;out=ac.createGain();out.connect(comp);comp.connect(ac.destination);return ac}
function tone(f,t0,dur,o){o=o||{};const a=ac,os=a.createOscillator(),g=a.createGain();os.type=o.type||'sine';os.frequency.setValueAtTime(f,t0);
  if(o.to)os.frequency.exponentialRampToValueAtTime(o.to,t0+dur);const v=(o.v||.3);g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v,t0+(o.a||.006));
  g.gain.exponentialRampToValueAtTime(.0008,t0+dur);os.connect(g);g.connect(out);os.start(t0);os.stop(t0+dur+.02)}
function noise(t0,dur,v,hp){const a=ac,n=Math.ceil(a.sampleRate*dur),b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);
  const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=b;f.type='highpass';f.frequency.value=hp||1500;g.gain.value=v||.15;s.connect(f);f.connect(g);g.connect(out);s.start(t0)}
const SND={
  tap:t=>tone(880,t,.05,{type:'triangle',v:.18}),
  tick:t=>tone(1400,t,.03,{type:'square',v:.06}),
  flip:t=>{noise(t,.06,.12,2500);tone(520,t,.07,{type:'triangle',v:.12,to:760})},
  hint:t=>{tone(660,t,.12,{type:'sine',v:.2});tone(990,t+.08,.18,{type:'sine',v:.16})},
  good:t=>{tone(523,t,.12,{type:'triangle',v:.24});tone(784,t+.07,.2,{type:'triangle',v:.22})},
  claim:t=>{tone(392,t,.1,{type:'square',v:.1});tone(587,t+.06,.12,{type:'square',v:.1});tone(784,t+.12,.22,{type:'triangle',v:.2})},
  bad:t=>{tone(220,t,.22,{type:'sawtooth',v:.12,to:150});tone(233,t,.22,{type:'square',v:.06,to:160})},
  draw:t=>{tone(440,t,.2,{type:'triangle',v:.18});tone(440,t+.22,.3,{type:'triangle',v:.14})},
  win:t=>{[523,659,784,1047].forEach((f,i)=>tone(f,t+i*.09,.28,{type:'triangle',v:.22}));noise(t+.3,.4,.05,5000)},
  lose:t=>{[392,349,311,262].forEach((f,i)=>tone(f,t+i*.13,.3,{type:'triangle',v:.18}))}
};
function play(name){try{const p=prefs();if(!p.sfx)return;const a=ctx();if(!a||!SND[name])return;if(a.state==='suspended')a.resume().catch(()=>{});
  out.gain.value=Math.max(0,Math.min(1,+p.vol||.7))*.9;SND[name](a.currentTime+.01)}catch(e){}}
function buzz(p){try{const P=prefs();if(P.sfx&&navigator.vibrate)navigator.vibrate(p)}catch(e){}}
window.EGSFX={play,buzz};
})();
