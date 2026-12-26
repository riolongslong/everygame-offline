/* Elira's moods as small data for a page: node src/elira/bake.js out.js [angle]. ELIRA.pic(mood) gives a 76x78 canvas. */
const {turn,GW,GH}=require('./model.js'),fs=require('fs'),deg=+process.argv[3]||26,N='nhesbao',G={},pal=['.'];
for(const m of N)G[m]=turn(deg,m).map(c=>{if(!c)return 0;let i=pal.indexOf(c);if(i<0)i=pal.push(c)-1;return i});
let base='';for(let i=0;i<G.n.length;){let k=i;while(k<G.n.length&&G.n[k]===G.n[i]&&k-i<35)k++;base+=String.fromCharCode(48+G.n[i])+(k-i).toString(36);i=k}
const diff={};for(const m of N)if(m!=='n')diff[m]=G[m].map((v,i)=>v===G.n[i]?null:i+':'+v).filter(Boolean).join(',');
fs.writeFileSync(process.argv[2],`/* made by src/elira/bake.js: do not edit */
const ELIRA=(()=>{const C=${JSON.stringify(pal)},B=${JSON.stringify(base)},D=${JSON.stringify(diff)},K={};const g0=[];for(let i=0;i<B.length;i+=2)for(let k=parseInt(B[i+1],36);k--;)g0.push(B.charCodeAt(i)-48);
return{pic(m){if(m!=='n'&&!D[m])m='n';if(K[m])return K[m];const g=g0.slice();if(D[m])D[m].split(',').forEach(q=>{const[a,b]=q.split(':');g[a]=+b});const c=document.createElement('canvas');c.width=${GW};c.height=${GH};const x=c.getContext('2d');g.forEach((v,i)=>{if(v){x.fillStyle=C[v];x.fillRect(i%${GW},i/${GW}|0,1,1)}});return K[m]=c}}})();
`);console.log(pal.length,'colours',base.length,'chars');
