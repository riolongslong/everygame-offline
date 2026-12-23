/* ---------- your record, match by match ----------
   G.log holds this season's matches: [week, competition, opponent, home 1/0, goals for, against, your goals, assists, rating, shots, on target,
   key passes, players beaten, club]. At the end of a season, or when you move in January, archive() turns them into a page of G.history. */
const CPN={L:'League',cup:'National Cup',lcup:'League Cup',cont:'Continental Cup',shd:'Continental Shield'};
function logMatch(r){const k=M.intl?'intl':M.comp||'L';if(k==='intl'||k==='tour')return;G.log.push([G.week,k,M.opp.name,M.home?1:0,M.us,M.them,M.goals,M.assists,r,M.shots,M.sot,M.kp+M.assists,M.drb,M.me.name])}
/* totals for any list of matches */
function sumLog(L){const o={apps:L.length,goals:0,assists:0,sh:0,sot:0,kp:0,drb:0,hat:0,sm:0,w:0,d:0,l:0,avg:0,run:0,dry:0};let run=0,dry=0;for(const m of L){o.goals+=m[6];o.assists+=m[7];o.avg+=m[8];o.sh+=m[9];o.sot+=m[10];o.kp+=m[11];o.drb+=m[12];if(m[6]>2)o.hat++;if(m[8]>=8.3)o.sm++;o[m[4]>m[5]?'w':m[4]<m[5]?'l':'d']++;run=m[6]?run+1:0;dry=m[6]?0:dry+1;o.run=Math.max(o.run,run);o.dry=Math.max(o.dry,dry)}o.avg=L.length?o.avg/L.length:0;return o}
/* the page for the club you are at now. half: moving in January */
function stintNow(half){const me=G.table[myIdx()],L=G.log.filter(m=>m[13]===me.name),pos=sortT(G.table).findIndex(t=>t.mine)+1,s=sumLog(L),end=x=>x.endsWith(' '+G.season)||x.includes(` ${G.season} (`),had=new Set(G.history.filter(h=>h.season===G.season).flatMap(h=>h.tro||[]));
  return{season:G.season,age:G.age,club:me.name,lg:G.lg,div:G.div,pos,half:half?1:0,wage:G.wage,val:tValue(),star:star(),kit:me.kit,sec:me.sec,...(L.length?{...s,avg:Math.round(s.avg*100)/100}:{apps:G.stat.apps,goals:G.stat.goals,assists:G.stat.assists,avg:Math.round(avg()*100)/100}),tro:G.career.trophies.filter(end).filter(t=>!had.has(t)&&!/^Nations/.test(t)),aw:half?[]:G.awards.filter(end),log:L.map(m=>m.slice(0,13))}}
function archive(){if(G.log.length||G.stat.apps)G.history.push(stintNow(1))}
/* everything done for one club, over all the seasons there */
function clubTotals(){const now=stintNow(0),H=[...G.history,...(now.apps||!G.history.length?(G.reviewed?[]:[{...now,live:1}]):[])],by=new Map();for(const h of H){const c=by.get(h.club)||{club:h.club,kit:h.kit,sec:h.sec,lg:h.lg,seasons:[],apps:0,goals:0,assists:0,pts:0,tro:[]};c.seasons.push(h);c.kit=c.kit||h.kit;c.apps+=h.apps;c.goals+=h.goals;c.assists+=h.assists;c.pts+=h.avg*h.apps;c.tro.push(...(h.tro||[]));by.set(h.club,c)}return[...by.values()].reverse()}
/* how you do against each club, from every match on record */
function versus(){const by=new Map();for(const m of[...G.history.flatMap(h=>h.log||[]),...G.log.filter(()=>!G.reviewed)]){const v=by.get(m[2])||{n:m[2],p:0,w:0,g:0,r:0};v.p++;v.w+=m[4]>m[5]?1:0;v.g+=m[6];v.r+=m[8];by.set(m[2],v)}return[...by.values()]}
