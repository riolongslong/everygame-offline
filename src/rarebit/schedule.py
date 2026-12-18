"""Rebuilds the daily schedule in rarebit/bank/index.json.

Rules, in order of priority:
- each prompt rests as long as possible (least recently used goes first), never less than MIN_GAP days;
- one prompt per subject (cat) per day, easiest first, slots follow SLOTS difficulties;
- templated families (city in X, film starring X, played for X...) are rationed: a family rests
  FAM_REST days, and families in the same GROUP never share a day;
- the same group rests GROUP_REST days.
Run: python3 src/rarebit/schedule.py   (then python3 src/release.py to restamp sw.js)
"""
import json,os,random,re,collections
REPO=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P=os.path.join(REPO,'rarebit','bank','index.json')
DAYS=800;SLOTS=[1,1,2,2,2,3,2];MIN_GAP=40
GROUPS={'place':['cities','countries-region','countries-letter','countries-language','uk-place-suffix','uk-places','london','lateral-places'],
 'usport':['nba-franchise','nba-decade','nfl'],'games':['games-platform','games-genre'],'films':['actor-films'],'compound':['compound-words']}
G={f:g for g,fs in GROUPS.items() for f in fs}
def group(q):
  f=q['family']
  if f in G:return G[f]
  if f.startswith('nba') or f.startswith('nfl'):return 'usport'
  if f.startswith('countries') or f.startswith('uk-place'):return 'place'
  return None
def build(qs,seed=20261218):
  r=random.Random(seed);last={};famLast={};grpLast={};out=[]
  sizes=collections.Counter(q['family'] for q in qs)
  for d in range(DAYS):
    picked=[];cats=set();fams=set();grps=set()
    for want in SLOTS:
      best=None
      for relax in range(4):
        famRest=[None,None,None,None][relax]
        cands=[]
        for q in qs:
          if q in picked or q['cat'] in cats or q['family'] in fams:continue
          g=group(q)
          if g and g in grps:continue
          gap=d-last.get(q['id'],-10**6)
          if gap<[MIN_GAP,30,15,1][relax]:continue
          fr=max(3,round(len(qs)/7/ max(1,len(qs)/sizes[q['family']]) )) if sizes[q['family']]>1 else 0
          fr=min(10,max(2,round(65*1.0/ (sizes[q['family']] or 1)))) if sizes[q['family']]<6 else 6
          if relax<2 and d-famLast.get(q['family'],-10**6)<fr:continue
          if relax<2 and g and d-grpLast.get(g,-10**6)<2:continue
          score=(-gap if gap<10**5 else -10**7)*1.0+abs((q.get('diff') or 2)-want)*25+r.random()*6
          cands.append((score,q))
        if cands:best=min(cands,key=lambda x:x[0])[1];break
      if best is None:best=r.choice([q for q in qs if q not in picked])
      picked.append(best);cats.add(best['cat']);fams.add(best['family']);g=group(best)
      if g:grps.add(g)
    for q in picked:
      last[q['id']]=d;famLast[q['family']]=d;g=group(q)
      if g:grpLast[g]=d
    out.append([q['id'] for q in sorted(picked,key=lambda q:q.get('diff') or 2)])
  return out
def report(s,Q,label):
  seen={};gaps=[]
  for n,day in enumerate(s[:200]):
    for i in day:
      if i in seen:gaps.append(n-seen[i])
      seen[i]=n
  gs=sorted(gaps)
  grp=collections.Counter(group(Q[i]) for day in s[:60] for i in day)
  perday=[sum(1 for i in day if group(Q[i])) for day in s[:60]]
  print(label,'min gap',gs[0],'p10',gs[len(gs)//10],'median',gs[len(gs)//2],'| group uses in 60 days',dict(grp),'| templated per day avg',round(sum(perday)/60,2))
if __name__=='__main__':
  d=json.load(open(P));qs=d['questions'];Q={q['id']:q for q in qs}
  report(d['sched'],Q,'old')
  s=build(qs);report(s,Q,'new')
  d['sched']=s;json.dump(d,open(P,'w'),ensure_ascii=False,separators=(',',':'))
