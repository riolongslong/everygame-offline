require('./load.js')();
const [lv,N]=process.argv.slice(2);let w=0,rounds=0;
for(let i=0;i<(+N||200);i++){const g=newGlad({w:'sword',st:{str:3,atk:3,vit:2,def:2}});g.lv=+lv||1;g.st.str+=(g.lv-1);g.st.atk+=(g.lv-1);g.st.vit+=(g.lv-1);g.st.def+=g.lv-1;const foe=genFoe(+lv||1,'pit');const F=newFight(g,foe,{smart:.7});F.turn=R1()<.5?0:1;let n=0;while(!F.over&&n<400){const i=F.turn,sm=F.smart;F.smart=i?sm:.85;const a=think(F,i);F.smart=sm;act(F,i,a);n++}if(F.win===0)w++;rounds+=n}
console.log('win',w/(+N||200),'avg turns',rounds/(+N||200))
