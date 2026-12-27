/* Thirty levels. n: how many colours; goal: c0-c5 colours to collect (red, blue, yellow, purple, green, pearl), patch, box, knot, key (counted from the map). Letters are at the top of b1_rules.js.
   The number of moves is worked out by a computer player: after changing a level run node src/buttonbox/check.js, which writes b2b_moves.js. */
const _='........';
const LEVELS=[
 {t:'Loose buttons',n:4,goal:{c0:24},map:['########','########','#......#','#......#','#......#','#......#','#......#','#......#','########']},
 {t:'Two of a kind',n:4,goal:{c1:26,c2:26},map:['########','#......#',_,_,_,_,_,'#......#','########']},
 {t:'First mend',n:4,goal:{patch:1},map:['########','.######.',_,_,'.pppppp.','.pppppp.','.pppppp.','.######.','########']},
 {t:'Cardboard',n:5,goal:{box:1},map:['########',_,_,_,'bbbbbbbb',_,'bbbbbbbb',_,_]},
 {t:'The pocket',n:5,goal:{c4:22,patch:1},map:['..####..','........','........','........','.pppppp.','.p....p.','.pppppp.','..####..','########']},
 {t:'Tied up',n:5,goal:{knot:1},map:[_,_,_,'k.k..k.k','.k.kk.k.','k.k..k.k',_,_,'########']},
 {t:'Lost keys',n:5,goal:{key:1},map:['..i..i..',_,_,_,_,_,_,_,'########']},
 {t:'Buttonhole',n:5,goal:{c0:24,c3:24},map:[_,_,'...##...','..####..','..####..','...##...',_,_,_]},
 {t:'Corner shop',n:5,goal:{box:1,c1:18},map:['bb....bb','b......b',_,_,_,_,'b......b','bb....bb','########']},
 {t:'Patchwork',n:5,goal:{patch:1},map:['p.p..p.p','.p.pp.p.','p.p..p.p','.p.pp.p.','p.p..p.p','.p.pp.p.',_,_,'########']},
 {t:'Waistcoat',n:5,goal:{key:1,c2:20},map:['...ii...','...##...','...##...',_,_,_,'...##...','..####..','..####..']},
 {t:'Moth holes',n:5,goal:{patch:1},map:[_,'.PP..PP.','.PP..PP.',_,_,'.PP..PP.','.PP..PP.',_,'########']},
 {t:'Parcel',n:5,goal:{box:1},map:[_,_,'..bbbb..','..bBBb..','..bBBb..','..bbbb..',_,_,_]},
 {t:'Hem line',n:5,goal:{patch:1,c4:24},map:[_,_,_,_,_,_,_,'pppppppp','pppppppp']},
 {t:'Cat got the wool',n:5,goal:{knot:1,patch:1},map:[_,_,'.qq..qq.','.qq..qq.',_,'..qqqq..','.q....q.',_,'########']},
 {t:'Zip',n:5,goal:{c0:28,c1:28},map:['...##...','...##...','........','...##...','...##...','........','...##...','...##...','........']},
 {t:'Locked drawer',n:5,goal:{key:1,box:1},map:['.i....i.',_,_,_,'bbbbbbbb',_,_,_,'########']},
 {t:'Buttoned up',n:5,goal:{c3:30,knot:1},map:['k......k','.k....k.',_,_,_,_,'.k....k.','k......k','########']},
 {t:'Tailor\'s chalk',n:5,goal:{patch:1},map:['###pp###','##pppp##','#pppppp#','pppppppp','pppppppp','#......#','#......#','........','........']},
 {t:'Bow tie',n:5,goal:{c1:26,c2:26,box:1},map:['..####..','...##...','b......b','bb....bb','b......b','...##...','..####..','..####..','########']},
 {t:'Haberdasher',n:5,goal:{box:1,patch:1},map:[_,_,'.xx..xx.','.xx..xx.',_,_,'.pppppp.','.pppppp.','########']},
 {t:'Three keys',n:5,goal:{key:1,knot:1},map:['.i.ii.i.',_,_,'.k.kk.k.',_,_,'k.k..k.k',_,_]},
 {t:'The big hole',n:5,goal:{patch:1,c0:26},map:[_,'..PPPP..','..P##P..','..P##P..','..PPPP..',_,_,_,'########']},
 {t:'Brass band',n:6,goal:{c2:26,c4:26},map:['#......#',_,_,_,_,_,_,_,'#......#']},
 {t:'Double wrapped',n:5,goal:{box:1},map:[_,_,_,'BbBbBbBb','bBbBbBbB',_,_,_,'########']},
 {t:'Knot again',n:5,goal:{knot:1,c3:22},map:[_,_,'.K....K.','..K..K..','...KK...','..K..K..','.K....K.',_,_]},
 {t:'Trouser leg',n:5,goal:{key:1,patch:1},map:['..i..i..',_,_,'...##...','...##...','...##...','ppp##ppp','ppp##ppp','ppp##ppp']},
 {t:'Top drawer',n:5,goal:{box:1,knot:1,patch:1},map:['bb....bb',_,_,'.q.qq.q.','.p.pp.p.','.q.qq.q.',_,_,'########']},
 {t:'Sunday best',n:6,goal:{c0:22,c1:22,c5:22},map:[_,_,_,'...bb...','..b##b..','...bb...',_,_,_]},
 {t:'The whole suit',n:5,goal:{patch:1,box:1,key:1},map:['i......i',_,'..xxxx..','..xPPx..','..xPPx..','..xxxx..',_,_,_]}];
for(const L of LEVELS)for(const k in L.goal)if(!L.goal[k])delete L.goal[k];
if(typeof module!=='undefined')module.exports={LEVELS};
