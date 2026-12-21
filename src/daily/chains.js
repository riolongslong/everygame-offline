/* Writes src/daily/chains.txt into The Bridge part of each daily/ed/NNN.js edition file.
   Run: node src/daily/chains.js   (then python3 src/release.py to restamp sw.js) */
const fs=require('fs'),path=require('path');
const REPO=path.join(__dirname,'..','..'),ED=path.join(REPO,'daily','ed');
function key(n){let x=(Math.imul(n,2654435761)+0x9E3779B9)>>>0;const k=[];for(let i=0;i<64;i++){x=(Math.imul(x,1103515245)+12345)&0x7fffffff;k.push(x>>16&255)}return k}
const xor=(n,buf)=>{const k=key(n);for(let i=0;i<buf.length;i++)buf[i]^=k[i%64];return buf};
const lines=fs.readFileSync(path.join(__dirname,'chains.txt'),'utf8').split('\n').map(l=>l.trim()).filter(l=>l&&!l.startsWith('#'));
lines.forEach((l,i)=>{const n=i+1,f=path.join(ED,String(n).padStart(3,'0')+'.js');
  const [main,alts]=l.split('|'),chain=main.trim().split(/\s+/);if(chain.length!==6)throw new Error('line '+n+' needs six words');
  const alt={};(alts||'').trim().split(/\s+/).filter(Boolean).forEach(a=>{const [p,w]=a.split('=');alt[p]=w.split('/')});
  const t=fs.readFileSync(f,'utf8'),b64=t.match(/="([^"]+)"/)[1];
  const ed=JSON.parse(xor(n,Buffer.from(b64,'base64')).toString('utf8'));
  ed.bridge={chain,alt};
  const out=xor(n,Buffer.from(JSON.stringify(ed),'utf8')).toString('base64');
  fs.writeFileSync(f,`(window.EGD_ED=window.EGD_ED||{})[${n}]="${out}";\n`)});
console.log('wrote',lines.length,'chains');
