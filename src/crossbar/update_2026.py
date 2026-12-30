"""Brings crossbar/data.json up to 28 December 2026 from Wikipedia: squads, transfers, season tables, champions, World Cup squads, awards.
Only adds. python3 update_2026.py [write]"""
from match import *
import sys,csv,pickle
W='write' in sys.argv;O=json.load(open('obs.json'));WC=json.load(open('wc.json'));B=json.load(open('born.json')) if os.path.exists('born.json') else {};SE=json.load(open('season.json'))
BL={0:'eng',1:'esp',2:'ita',3:'ger',4:'fra'}
# ---- everybody seen, with every sign of a club
for y,ci,t,v in SE:
    o=O.setdefault(t,{'n':v['n'],'c':{},'nat':None,'pos':None,'loan':[]})
    if v['nat'] and not o['nat']:o['nat']=v['nat']
    if v['pos'] and not o['pos']:o['pos']=v['pos']
    if v['tot']>0:o['c'][str(ci)]='played'
    o['g']=o.get('g',0)+(v['tot'] if v['tot']>1 else (max(v.get('v') or [0]) if v.get('v') else v['tot']));o.setdefault('L',[]).append((y,ci,v['L'],v.get('v')))
# ---- years of birth: World Cup squads, article descriptions, then Transfermarkt's profiles
pro=collections.defaultdict(list)
for r in csv.DictReader(open('raw/player_profiles.csv',encoding='utf-8')):
    b=r['date_of_birth'][:4]
    if b.isdigit() and int(b)>=1983:pro[key(re.sub(r' \(\d+\)$','',r['player_name']))].append((int(b),r['citizenship'],r['current_club_name'],r['player_id']))
FIX={'Rodri':1996}
def born(t,o):
    if t in FIX:return FIX[t]
    if WC.get(t,{}).get('b'):return WC[t]['b']
    if B.get(t,[0])[0]:return B[t][0]
    m=re.search(r'born (\d{4})',t)
    if m:return int(m[1])
    c=pro.get(key(o['n']),[]);n=IOC.get(o.get('nat') or '','?')
    g=[x for x in c if n.split()[0] in x[1]] or c
    return g[0][0] if len({x[0] for x in g})==1 else 0
R={};new=[];ask=[]
last=collections.defaultdict(list)
for i,p in enumerate(PL):
    if p[1]>=1984:last[norm(p[0]).split()[-1] if norm(p[0]) else ''].append(i);last[norm(p[0]).split()[0] if norm(p[0]) else ''].append(i)
al=[]
for t,o in O.items():
    b=born(t,o);m=match(t,o,b)
    if isinstance(m,str):
        # the same man under a longer or shorter name: same year, same country or club, a name in common
        cl={int(x) for x in o['c']};n=natof(o.get('nat'));w=norm(o['n']).split();c=[]
        if b:
            for x in {w[-1],w[0]} if w else ():
                for i in last.get(x,[]):
                    if PL[i][1]==b and i not in c and (PL[i][2]==n or n is None) and (cl|set(o.get('loan',[])))&set(PL[i][3]):c.append(i)
        q=norm(o['n']).split();c=[i for i in c if (lambda z:z[-1]==q[-1] and z[0][0]==q[0][0] or set(z)<=set(q) or set(q)<=set(z))(norm(PL[i][0]).split())]
        if len(c)==1:m=c[0];al.append((o['n'],PL[m][0],b))
    if isinstance(m,str):(new if b else ask).append((t,o,b))
    else:R[t]=m
print('same man, other name',len(al),al)
print('known',len(R),'new',len(new),'no year',len(ask),[a[0] for a in ask if a[1].get('g',0)>5][:60])
log=collections.Counter();ex=[]
def club(i,c,why):
    if c not in PL[i][3]:PL[i][3]=sorted(PL[i][3]+[c]);log['club']+=1;ex.append((PL[i][5],PL[i][0],D['clubs'][c][1],why))
def tag(i,a,why=''):
    if a not in PL[i][4]:PL[i][4]=sorted(PL[i][4]+[a]);log[D['awards'][a]]+=1;tg.append((PL[i][5],PL[i][0],D['awards'][a],why))
tg=[]
for a,b_,y in al:
    i=[k for k in IX[key(b_)] if PL[k][1]==y]
    for k in i[:1]:
        if len(PL[k])<8:PL[k].append([])
        if a not in PL[k][7]:PL[k][7].append(a);IX[key(a)].append(k)
P0=len(PL)
for t,o,b in new:
    caps=WC.get(t,{}).get('caps',0);g=o.get('g',0)
    if g<1 and t not in WC and not any(v=='signed' for v in o['c'].values()):continue
    n=natof(o.get('nat'))
    if n is None and t in WC:n=NAT.get({'Bosnia and Herzegovina':'Bosnia','United States':'USA','Czech Republic':'Czechia'}.get(WC[t]['nat'],WC[t]['nat']))
    if n is None or not o['c']:continue
    dup=[k for k in IX[key(o['n'])] if k>=P0 and PL[k][1]==b]
    if dup:R[t]=dup[0];continue
    pos=(o.get('pos') or WC.get(t,{}).get('pos') or 'MF')[0];PL.append([o['n'],b,n,[],[],5,pos if pos in 'GDMF' else 'M']);R[t]=len(PL)-1;IX[key(o['n'])].append(len(PL)-1)
print('added',len(PL)-P0)
for t,o in O.items():
    if t not in R:continue
    i=R[t]
    for c,w in o['c'].items():club(i,int(c),w)
    caps=WC.get(t,{}).get('caps',0);goals=sum(x[1] for y,ci,L,v in o.get('L',[]) for x in L.values());f=min(62,round(6+.48*o.get('g',0)+.35*caps+.7*goals)) if o.get('g') or caps else 0
    if f>PL[i][5]:PL[i][5]=f
who=lambda t,n=None:R[t] if t in R else next(iter([k for k in IX.get(key(re.sub(r' \(.*','',t)),[]) if PL[k][1]>=1980 or not PL[k][1]] if len([k for k in IX.get(key(re.sub(r' \(.*','',t)),[]) if PL[k][1]>=1980 or not PL[k][1]])==1 else []),None)
R['Rodri (footballer, born 1996)']=R['Rodri']
# ---- trophies of 2025-26
def played(ci,comp,mn):
    for y,c,t,v in SE:
        if y==25 and c==ci and t in R:
            a=v['L'].get(str(comp),[None])[0] if v['L'] else (v.get('v') or [0])[0]
            if a is not None and a>=mn:yield R[t]
for ci,comp,aw,mn in((0,0,0,5),(22,1,1,1),(37,2,2,1),(50,3,3,1),(63,4,4,1),(63,5,5,1)):
    k=0
    for i in set(played(ci,comp,mn)):tag(i,aw,'2025-26');k+=1
    print(D['awards'][aw],D['clubs'][ci][1],k)
k=0
for t,v in WC.items():
    if v['nat']=='Spain':
        i=who(t);k+=1
        if i is None:print('no such winner',t)
        else:tag(i,6,'2026')
print('World Cup',k);tag(who('Harry Kane'),8,'2026');tag(who('Ousmane Dembélé'),8,'2025')
# ---- feats of 2025-26 and this autumn
LP={'2025–26 Premier League':0,'2025–26 La Liga':0,'2025–26 Serie A':0,'2025–26 Bundesliga':0,'2025–26 Ligue 1':0,'2026–27 Premier League':1,'2026–27 La Liga':1,'2026–27 Serie A':1,'2026–27 Bundesliga':1,'2026–27 Ligue 1':1,'2025–26 UEFA Champions League league phase':1,'2025–26 UEFA Champions League':1}
lost=[]
for t,part in LP.items():
    x=clean(pages([t])[t]);m=re.search(r'^=+\s*Hat-tricks?\s*=+(.*?)(?=^=+[^=])',x,flags=re.S|re.M)
    if m:
        four=set(re.findall(r'\[\[([^]|]+)[^]]*\]\]\s*(?:<sup>|\{\{[^}]*)\s*[45]',m[1]))
        for r in re.split(r'^\|-.*$',m[1],flags=re.M):
            l=link(re.sub(r'\{\{[^{}]*\}\}','',r))
            if not l or l[0] in CL or 'List of' in l[0] or 'File' in l[0]:continue
            i=who(l[0])
            if i is None:lost.append((t,l[0]));continue
            tag(i,9,t)
            if l[0] in four:tag(i,10,t)
    m=re.search(r'^=+\s*Top (?:goal)?scorers\s*=+(.*?)(?=^=+[^=])',x,flags=re.S|re.M)
    if m and not part:
        g=None;first=True
        for r in re.split(r'^\|-.*$',m[1],flags=re.M):
            l=link(re.sub(r'\[\[File:.*?\]\]\]?','',r));ns=[int(z) for z in re.findall(r'\|\s*(\d+)\s*$',r,flags=re.M)]
            if not l:continue
            if len(ns)>0 and ns[-1]>8 and re.search(r'\n\|[^\n]*\d+\s*$',r.rstrip()+''):g=ns[-1]
            i=who(l[0])
            if i is None:lost.append((t,l[0],g));continue
            if first:tag(i,14,f'{t} {g}');first=False
            if g and g>=20:tag(i,11,f'{t} {g}')
print('not found',lost)
# totals: Transfermarkt's season records to summer 2025, plus the season tables since
base=pickle.load(open('base.pkl','rb')) if os.path.exists('base.pkl') else None
if base is None:
    lg={'GB1':0,'ES1':1,'IT1':2,'L1':3,'FR1':4,'CL':5};base=collections.defaultdict(lambda:[0]*12)
    for r in csv.DictReader(open('raw/player_performances.csv',encoding='utf-8')):
        if r['competition_id'] in lg and r['season_name']!='25/26':k=lg[r['competition_id']];b=base[r['player_id']];b[k]+=int(float(r['nb_on_pitch'] or 0));b[6+k]+=int(float(r['goals'] or 0))
    base=dict(base);pickle.dump(base,open('base.pkl','wb'))
bad=0
for t,o in O.items():
    if t not in R or not o.get('L'):continue
    i=R[t];c=[x for x in pro.get(key(PL[i][0]),[])+pro.get(key(o['n']),[]) if x[0]==PL[i][1]];ids={x[3] for x in c}
    if len(ids)!=1:continue
    b=list(base.get(next(iter(ids)),[0]*12))
    for y,ci,L,v in o['L']:
        home={'eng':0,'esp':1,'ita':2,'ger':3,'fra':4}.get(D['clubs'][ci][5])
        for q,(a,g) in L.items():q=int(q);b[q]+=a;b[6+q]+=g
        if not L and v and home is not None and ci in(0,4) :b[home]+=v[0]
    if sum(b[:5])>=400:tag(i,16,sum(b[:5]))
    if max(b[6:11])>=100:tag(i,15,max(b[6:11]))
    if b[11]>=10:tag(i,17,b[11])
    if sum(z>0 for z in b[:5])>=3:tag(i,21,b[:5])
for t,v in WC.items():
    i=who(t)
    if i is None:continue
    if v['caps']>=100:tag(i,22,v['caps'])
    if v['g']>=30:tag(i,23,v['g'])
print(log);ex.sort(reverse=True);print('clubs',[e[1:] for e in ex[:90]]);tg.sort(key=lambda e:-e[0]);print('tags',[e[1:] for e in tg if 'winner' not in e[2]])
if W:
    import base64
    nr=bytearray(base64.b64decode(D['nr']));nr+=bytes((len(PL)+7)//8-len(nr))
    for k in range(P0,len(PL)):nr[k>>3]|=1<<(k&7)   # newcomers: no season records, so a feat we can't check never costs a turn
    D['nr']=base64.b64encode(bytes(nr)).decode();D['v']='Transfermarkt data to Oct 2025, then Wikipedia to 28 Dec 2026 + curated legends; feats see src/crossbar';json.dump(D,open('/home/user/everygame-offline/crossbar/data.json','w'),ensure_ascii=False,separators=(',',':'));print('written',len(PL))
