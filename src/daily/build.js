/* Writes The Bridge (chains.txt) and The Switch (switches.js) into each daily/ed/NNN.js edition file.
   Run: node src/daily/build.js   (then python3 src/release.py --stamp)
   A Switch replaced after its edition had been out keeps the old puzzle as sw0, so results already saved still show what was played. */
const fs=require('fs'),path=require('path'),SW=require('./switches.js');
const REPO=path.join(__dirname,'..','..'),ED=path.join(REPO,'daily','ed');
function key(n){let x=(Math.imul(n,2654435761)+0x9E3779B9)>>>0;const k=[];for(let i=0;i<64;i++){x=(Math.imul(x,1103515245)+12345)&0x7fffffff;k.push(x>>16&255)}return k}
const xor=(n,buf)=>{const k=key(n);for(let i=0;i<buf.length;i++)buf[i]^=k[i%64];return buf};
const lines=fs.readFileSync(path.join(__dirname,'chains.txt'),'utf8').split('\n').map(l=>l.trim()).filter(l=>l&&!l.startsWith('#'));
if(lines.length!==60)throw new Error('expected 60 chains, found '+lines.length);
lines.forEach((l,i)=>{const n=i+1,f=path.join(ED,String(n).padStart(3,'0')+'.js');
  const [main,alts]=l.split('|'),chain=main.trim().split(/\s+/);if(chain.length!==7||new Set(chain).size!==7)throw new Error('line '+n+' needs seven different words');
  const alt={};(alts||'').trim().split(/\s+/).filter(Boolean).forEach(a=>{const [p,w]=a.split('=');alt[p]=w.split('/');if(!(p%2)||alt[p].some(x=>x.length!==chain[p].length))throw new Error('bad other answer on line '+n)});
  const t=fs.readFileSync(f,'utf8'),b64=t.match(/="([^"]+)"/)[1];
  const ed=JSON.parse(xor(n,Buffer.from(b64,'base64')).toString('utf8'));
  ed.bridge={chain,alt};if(ed.switch.v!==2&&n>6&&n<24)ed.sw0=ed.switch;ed.switch=SW.make(n);
  const out=xor(n,Buffer.from(JSON.stringify(ed),'utf8')).toString('base64');
  fs.writeFileSync(f,`(window.EGD_ED=window.EGD_ED||{})[${n}]="${out}";\n`)});
console.log('wrote',lines.length,'editions');
