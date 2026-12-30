"""Brings threepeat/data.json up to date. Only adds (a team he has played for, a feat he has done); it never takes anything away.
Run in a folder holding raw/: bb_*.csv (github.com/sumitrodatta/bball-reference-datasets, Data/), r_*.json and pg_<year>.csv.gz (github.com/royan963/nba-site-remade, data/ and data/games/player_games_<year>.csv.gz).
   python3 update.py <raw folder> <path to data.json> [write]
Awards the sources lack are in WON below, from Wikipedia's page for the season."""
import csv,gzip,json,sys,collections,os,unicodedata,re
RAW,DATA=sys.argv[1:3];W=len(sys.argv)>3;rd=lambda f:list(csv.DictReader(open(os.path.join(RAW,f),encoding='utf-8')));J=lambda n:json.load(open(os.path.join(RAW,f'r_{n}.json')))['rows']
SEASON=2027;LAST=[2026,2027]
# tag -> names; seasons finished since the sources' award table stops
WON={1:['Shai Gilgeous-Alexander'],2:['Victor Wembanyama'],3:['Cooper Flagg'],4:['Keldon Johnson'],5:['Nickeil Alexander-Walker']}
d=json.load(open(DATA));P=d['p'];nm=lambda s:re.sub(r'[^a-z]','',unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().lower())
info=[r for r in rd('bb_Player_Season_Info.csv') if r['lg'] in('NBA','BAA')];S=collections.defaultdict(lambda:[set(),set()]);name={}
for r in info:
    S[r['player_id']][0].add(int(r['season']));name[r['player_id']]=r['player']
    if not r['team'].endswith('TM') and r['team']!='TOT':S[r['player_id']][1].add(r['team'])
car={r['player_id']:r for r in rd('bb_Player_Career_Info.csv')};new={p['player_id']:p for p in json.load(open(os.path.join(RAW,'r_new_players.json')))['players']}
G=collections.defaultdict(list)
for y in LAST:
    for r in csv.DictReader(gzip.open(os.path.join(RAW,f'pg_{y}.csv.gz'),'rt')):
        i=r['player_id'];G[i].append((y,r))
        if float(r['mp'] or 0)>0:S[i][0].add(y);S[i][1].add(r['team'])
# who is who: same name and same first season
by=collections.defaultdict(list)
for n,p in enumerate(P):by[nm(p[0])].append(n)
ID={};left=[]
for i,(ys,ts) in S.items():
    n=name.get(i) or (new.get(i) or {}).get('player') or (car.get(i) or {}).get('player')
    if not n:left.append(i);continue
    name[i]=n;c=[k for k in by.get(nm(n),[]) if abs(P[k][1]-min(ys))<=1]
    if len(c)==1:ID[i]=c[0]
    else:left.append(i)
# which franchise is which code: whatever most of the matched players say
vote=collections.defaultdict(collections.Counter)
for i,k in ID.items():
    if len(S[i][1])==1 and len(P[k][3])==1:vote[next(iter(S[i][1]))][P[k][3][0]]+=1
TM={a:c.most_common(1)[0][0] for a,c in vote.items() if c.most_common(1)[0][1]>=max(2,sum(c.values())*.8)}
print('teams',{a:d['teams'][t][1] for a,t in TM.items()});log=[]
def tag(k,t,why):
    if t not in P[k][4]:P[k][4]=sorted(P[k][4]+[t]);log.append((P[k][0],d['tags'][t][1],why))
cur={i for i,(ys,_) in S.items() if SEASON in ys};added=[]
COL={c:t for t,c in enumerate(x[0] for x in d['tags']) if 'college ball at' in c};# college careers the sources leave blank
SCHOOL={'Quadir Copeland':'Syracuse','Ernest Udeh, Jr.':'Kansas'};NOCOL={'Khalifa Diop'}
draft={r['player_id']:r for r in rd('bb_Draft_Pick_History.csv')}
cn=lambda s:[t for c,t in COL.items() if (lambda q:q in(s or '').split('; ') or q in [x.strip() for x in(s or '').split(',')])({'North Carolina':'UNC','UConn':'UConn'}.get(c.split(' at ')[1],c.split(' at ')[1]))]
for i in sorted(left):
    ys,ts=S[i]
    if not ys or min(ys)<2025 or i not in name or by.get(nm(name[i])):continue
    c=car.get(i) or new.get(i) or {};col=(c.get('colleges') or (draft.get(i) or {}).get('college') or '');col='' if col=='NA' else col;col=col or SCHOOL.get(name[i],'')
    P.append([name[i].replace(', Jr',' Jr'),min(ys),max(ys),[],([14] if name[i] in NOCOL or not col and i in car else [])+cn(col),5,(c.get('pos') or 'G')[0]]);ID[i]=len(P)-1;by[nm(name[i])].append(len(P)-1);added.append((name[i],min(ys),col))
for i,k in ID.items():
    ys,ts=S[i]
    if max(ys)>P[k][2]:P[k][2]=max(ys)
    if not(ys&set(LAST)) and i not in {x for x,(q,_) in S.items() if max(q)>=2026}:continue
    for t in ts:
        if t in TM and TM[t] not in P[k][3]:P[k][3]=sorted(P[k][3]+[TM[t]]);log.append((P[k][0],'+'+d['teams'][TM[t]][1],'team'))
    if len(P[k][3])>=6:tag(k,39,'teams')
f=lambda r,x:float(r[x] if r[x] not in('','NA') else 0);WHOLE=set()
for i,L in G.items():
    if i not in ID:continue
    k=ID[i]
    for y,r in L:
        q=[f(r,x) for x in('pts','trb','ast','stl','blk')]
        if sum(x>=10 for x in q)>=3:tag(k,33,y)
        if q[0]>=40:tag(k,34,y)
        if q[0]>=50:tag(k,35,y)
        if q[0]>=20 and q[1]>=20:tag(k,36,y)
        if q[2]>=20:tag(k,37,y)
# season averages and threes: last regular season only (the game logs hold the play-offs too)
for r in rd('bb_Player_Totals.csv'):
    if r['season']!='2026' or r['player_id'] not in ID or r['player_id'] in WHOLE and not r['team'].endswith('TM'):continue
    if r['team'].endswith('TM'):WHOLE.add(r['player_id'])
    n=int(r['g'])
    if n>=40:
        for t,x,m in((10,'pts',25),(11,'trb',10),(12,'ast',10)):
            if f(r,x)/n>=m:tag(ID[r['player_id']],t,2026)
    if f(r,'x3p')>=200:tag(ID[r['player_id']],38,2026)
pts=collections.Counter()
for r in rd('bb_Player_Totals.csv'):
    if r['lg'] in('NBA','BAA') and int(r['season'])<SEASON and (r['team'].endswith('TM') or r['team']=='TOT' or True):pts[(r['player_id'],r['season'],r['team'])]+=int(float(r['pts'] or 0))
tot=collections.Counter();ss=collections.defaultdict(dict)
for (i,s,t),v in pts.items():ss[(i,s)][t]=v
for (i,s),m in ss.items():
    z=[v for t,v in m.items() if t.endswith('TM') or t=='TOT'];tot[i]+=z[0] if z else sum(m.values())
for i,L in G.items():tot[i]+=sum(f(r,'pts') for y,r in L if y==SEASON)
for i,v in tot.items():
    if v>=20000 and i in ID:tag(ID[i],13,int(v))
for i,s,t in J('player_titles'):
    if s==2026 and i in ID:tag(ID[i],0,2026)
for r in J('player_eos_teams'):
    if r[0]==2026 and r[1]=='All-NBA' and r[3] in ID:tag(ID[r[3]],7,2026)
for r in J('all_star'):
    if r[0]==2026 and r[1] in ID:tag(ID[r[1]],6,2026)
for i,c in car.items():
    if c['hof']=='TRUE' and i in ID:tag(ID[i],8,'hof')
for r in draft.values():
    if r['overall_pick']=='1' and r['lg']=='NBA' and r['player_id'] in ID and int(r['season'])>=2025:tag(ID[r['player_id']],9,r['season'])
for t,ns in WON.items():
    for n in ns:
        c=[k for k in by[nm(n)] if P[k][2]>=2026];assert len(c)==1,(n,c);tag(c[0],t,'award')
print('new players',len(added),added);print('changes',len(log));[print('  ',*x) for x in log]
print('playing now but not matched',[(i,name.get(i)) for i in cur if i not in ID][:30])
if W:
    d['v']='Basketball-Reference via sumitrodatta/bball-reference-datasets and royan963/nba-site-remade, to 28 December 2026';json.dump(d,open(DATA,'w'),ensure_ascii=False,separators=(',',':'));print('written',len(P))
