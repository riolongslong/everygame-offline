/* Puts Elira into shared/people.js as a character you can be (unlocked by typing her name in the note box): node src/elira/people.js
   Run it after changing model.js. She is drawn at 39 degrees, the angle of everybody else's head. */
const fs=require('fs'),os=require('os'),path=require('path'),{execFileSync}=require('child_process'),t=path.join(os.tmpdir(),'elira_av.js'),P=path.join(__dirname,'../../shared/people.js');
execFileSync('node',[path.join(__dirname,'bake.js'),t,'39']);const s=fs.readFileSync(t,'utf8').trim(),A='/* ELIRA: made by src/elira/people.js, do not edit */\n',Z='\n/* /ELIRA */\n';let p=fs.readFileSync(P,'utf8');
const i=p.indexOf(A),j=p.indexOf(Z);if(i>=0)p=p.slice(0,i)+p.slice(j+Z.length);const at='const P={\n';if(!p.includes(at))throw Error('no place for her');
p=p.replace(at,()=>A+s.replace(/^\/\*.*?\*\/\n/,'')+Z+at);fs.writeFileSync(P,p);console.log('people.js',Math.round(p.length/1024)+' KB');
