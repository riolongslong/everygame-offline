from w import *
import pandas as pd,base64
M,U=pickle.load(open('match.pkl','rb'));T,S,C,CC,lg=pickle.load(open('T.pkl','rb'));HT,H4=pickle.load(open('ht.pkl','rb'))
f=pd.read_pickle('perf.pkl');idn={}
for n,b in sorted(M.items(),reverse=True):idn[b[1]]=n
get=lambda k:{idn[i] for i in T[k] if i in idn}
pr0=pd.read_csv('raw/player_profiles.csv',dtype=str).set_index('player_id').date_of_birth.str[:4].to_dict()
WRONG=[n for n,b in M.items() if P[n][1] and str(pr0.get(b[1])).isdigit() and int(pr0[b[1]])!=P[n][1]]
for n in WRONG:
    idn.pop(M[n][1],None);del M[n];HT.pop(n,None);H4.pop(n,None)
for n,b in sorted(M.items(),reverse=True):idn[b[1]]=n
R=lambda f:open('wiki/'+f+'.txt').read()
def one(r,yr=None):
    """one player for a wiki row"""
    w,c=find(r)
    if not c:return w,None
    if isinstance(c[0],tuple):
        c=[i[1] for i in c]
        if len(c)>1 or len(w.split())<2:return w,None
    return w,min(c)
# --- top scorer of a season
TOP=set();G20=get('20g');log=[]
comp={'Premier_League_Golden_Boot':'GB1','Pichichi_Trophy':'ES1','List_of_Bundesliga_top_scorers_by_season':'L1','List_of_Ligue_1_top_scorers':'FR1'};sg=f[f.competition_id.isin(['GB1','ES1','L1','FR1','IT1'])].groupby(['competition_id','season_name','player_id']).goals.sum()
sgd=sg.to_dict();best=sg.groupby(level=[0,1]).max().to_dict()
seen=set()
for fn,c in comp.items():
    sn=None
    for r in rows(R(fn)):
        m=re.search(r'\[\[(\d{4})[–-](\d\d)\d* [^]|]*\|?\d{4}',r)
        if m:y0=int(m[1]);sn='%02d/%02d'%(y0%100,(y0+1)%100)
        if not sn or y0<1950 or not re.search(r'sort ?name|flagicon',r) or len(re.findall(r'\[\[\d{4}[–-]',r))>1:continue
        nums=[int(x) for x in re.findall(r'^\|(?:[^|\n\[{]*\|)? *(\d\d)(?=\D|$)',r,flags=re.M)]
        w,i=one(re.sub(r'\[\[\d{4}[–-][^]]*\]\]','',r))
        if w=='Juanito':continue
        if i is None:
            if y0>=1990:log.append((w,c,sn))
            continue
        if i in M:
            g=sgd.get((c,sn,M[i][1]),0)
            if y0<2025 and g<best.get((c,sn),0)-1 or g==0 and y0<2025:log.append(('?',w,c,sn,g,best.get((c,sn))));continue
        elif not nums or min(nums)<0:continue
        TOP.add(i);seen.add((c,sn))
        if i not in M and any(20<=x<=60 for x in nums):
            k=[x for x in nums if x<=60];g=max(0,0)
            gm=re.search(r'#expr: ?(\d+)/(\d+)',r);g=int(gm[1]) if gm else (min(nums) if nums else 0)
            if g>=20:G20.add(i)
byname={}
for n,p in enumerate(P):byname.setdefault(norm(p[0]),[]).append(n)
IT='''Michel Platini 1|Roberto Pruzzo 0|Pietro Paolo Virdis 0|Diego Maradona 0|Aldo Serena 1|Marco van Basten 1|Gianluca Vialli 0|Giuseppe Signori 1|Gabriel Batistuta 1|Igor Protti 1|Filippo Inzaghi 1|Oliver Bierhoff 1|Marcio Amoroso 1|Andriy Shevchenko 1|Hernán Crespo 1|David Trezeguet 1|Christian Vieri 1|Cristiano Lucarelli 1|Luca Toni 1|Francesco Totti 1|Alessandro Del Piero 1|Zlatan Ibrahimović 1|Antonio Di Natale 1|Edinson Cavani 1|Ciro Immobile 1|Mauro Icardi 1|Gonzalo Higuaín 1|Edin Džeko 1|Fabio Quagliarella 1|Cristiano Ronaldo 1|Victor Osimhen 1|Lautaro Martínez 1|Mateo Retegui 1'''.split('|')
for x in IT:
    nm,g=x.rsplit(' ',1);c=byname.get(norm(nm),[]) or IX.get(key(nm),[])
    if len(c)!=1:
        c=sorted(c)[:1];log.append(('IT',nm,len(c)))
    for i in c:
        TOP.add(i)
        if g=='1' and i not in M:G20.add(i)
print('Serie A winners by our data',[(s,P[idn[p]][0] if p in idn else p,g) for s in [x for (c,x) in best if c=='IT1' and x[0]!='7'][-25:] for p,g in [(k[2],v) for k,v in sgd.items() if k[0]=='IT1' and k[1]==s and v==best[('IT1',s)]]])
# 2025-26 top scorers
for n in ['Erling Haaland','Kylian Mbappé','Vedat Muriqi','Harry Kane','Esteban Lepaul','Thiago']:print(n,[(i,P[i][:5]) for i in IX.get(key(n),[])][:4])
for n in ['Vedat Muriqi','Esteban Lepaul']:
    for i in IX.get(key(n),[])[:1]:G20.add(i)
for n in ['Lautaro Martínez','Esteban Lepaul','Kylian Mbappé','Harry Kane','Erling Haaland']:
    for i in IX.get(key(n),[])[:1]:TOP.add(i)
# --- 100 goals in one of the five leagues
G100=get('100lg');d1=[]
for fn in ['List_of_footballers_with_100_or_more_Premier_League_goals','List_of_Serie_A_players_with_100_or_more_goals','List_of_La_Liga_top_scorers','List_of_Bundesliga_top_scorers','List_of_Ligue_1_top_scorers']:
    k=0
    for r in rows(R(fn)):
        if '#expr' not in r or re.search(r'\[\[\d{4}[–-]',r) or 'sort' not in r:continue
        m=re.search(r"#expr: ?(\d+)/(\d+)",r)
        if not m or int(m[1])<100 or int(m[2])<100 or int(m[2])>800:continue
        w,i=one(r)
        rr=r
        if fn!='List_of_Bundesliga_top_scorers' and i is None:continue
        if i is None:
            c=[n for n in IX.get(key(w or ''),[])];i=c[0] if len(c)==1 and len(w.split())>1 else None
            if i is None:continue
        k+=1
        if i in M and C.goals.get(M[i][1],0)<80:d1.append((w,fn[8:22],int(m[1]),int(C.goals.get(M[i][1],0))));continue
        G100.add(i)
    print(fn,k,len(G100))
print('100 goals disagree',d1)
# --- caps and international goals
nt=pd.read_csv('raw/player_national_performances.csv',dtype={'player_id':str,'team_id':str});mx=nt.groupby('team_id').matches.max();sen=set(mx[mx>=60].index);nt=nt[nt.team_id.isin(sen)];b=nt.groupby('player_id')[['matches','goals']].max()
CAP={idn[i] for i in b[b.matches>=100].index if i in idn};IG={idn[i] for i in b[b.goals>=30].index if i in idn};own=len(CAP);dis=[]
for r in rows(R("List_of_men's_footballers_with_100_or_more_international_caps")):
    m=re.search(r"^\|[^\n]*?\[\[",r,flags=re.M)
    w=who(r)
    if not w or 'dts' not in r:continue
    c=IX.get(key(w[0]),[]) or IX.get(key(re.sub(r' \(.*','',w[1])),[])
    if not c:continue
    c=[i for i in c if i in M and b.matches.get(M[i][1],0)>=85] or [i for i in c if i not in M and len(c)==1 and len(w[0].split())>1]
    if c:CAP.add(min(c))
for r in rows(R("List_of_men's_footballers_with_50_or_more_international_goals")):
    w=who(r)
    if w and '#expr' in r:
        c=IX.get(key(w[0]),[])
        if len(c)==1 and len(w[0].split())>1:IG.add(c[0])
print('caps',own,len(CAP),sorted(P[i][0] for i in CAP if P[i][5]>=60)[:400:6],'int goals',len(IG),sorted(P[i][0] for i in IG)[::8])
print('log',len(log),log[:70]);print('TOP',len(TOP),sorted(P[i][0] for i in TOP if i not in M))
FE=[('hat',set(HT)),('four',set(H4)),('g20',G20),('a10',get('10a')),('gg',get('10&10')),('top',TOP),('g100',G100),('ap400',get('400ap')),('cl10',get('10cl')),('yel',get('10y')),('red',get('5red')),('cs',get('100cs')),('lg3',get('3lg')),('cap',CAP),('ig30',IG)]
pickle.dump((FE,),open('fe.pkl','wb'));print([(k,len(v),sum(P[i][5]>=30 for i in v)) for k,v in FE])
# years
pr=pd.read_csv('raw/player_profiles.csv',dtype=str).set_index('player_id').date_of_birth.str[:4].to_dict();ch=[(P[n][0],P[n][1],pr.get(b[1])) for n,b in M.items() if str(pr.get(b[1])).isdigit() and int(pr[b[1]])!=P[n][1]];print('years to mend',len(ch),ch[:25])

FE=[(k,sorted(v)) for k,v in FE]
print('per club/tag cells', {k:sum(1 for c in range(len(CN)) if sum(1 for i in v if c in P[i][3] and P[i][5]>=30)>=3) for k,v in FE})
NAMES=["Scored a top-flight or Champions League hat-trick","Scored 4+ in one top-flight or Champions League game","20+ league goals in a season","10+ league assists in a season","10+ goals and 10+ assists in a league season","Finished as a league's top scorer","100+ league goals","400+ league games","10+ Champions League goals","10+ yellow cards in a league season","5+ red cards in his career","100+ league clean sheets","Played in three of the big five leagues","100+ caps for his country","30+ goals for his country"]
assert len(NAMES)==len(FE)
d['awards']=d['awards'][:9]+NAMES
for i,p in enumerate(P):p[4]=[a for a in p[4] if a<9]+[9+k for k,(n,v) in enumerate(FE) if i in set(v)] if any(i in v for _,v in ()) else [a for a in p[4] if a<9]
for k,(n,v) in enumerate(FE):
    for i in v:P[i][4].append(9+k)
nr=bytearray((len(P)+7)//8);z=0
for i,p in enumerate(P):
    if i not in M:
        nr[i>>3]|=1<<(i&7)
        if p[5]<30 and p[1]:p[1]=0;z+=1
d['nr']=base64.b64encode(bytes(nr)).decode()
d['v']='Transfermarkt data to Oct 2025 + curated legends; feats see src/crossbar'
json.dump(d,open('/home/user/everygame-offline/crossbar/data.json','w'),ensure_ascii=False,separators=(',',':'))
print('years blanked',z,'no record',len(P)-len(M))
for n in ['Alan Shearer','Thierry Henry','Paolo Maldini','Sergio Ramos','Didier Drogba','David Beckham','Gabriel Batistuta','Erling Haaland','Petr Cech','Jamie Vardy','Eden Hazard','Peter Crouch']:
    for i in IX.get(key(n),[])[:1]:print(n,[FE[a-9][0] for a in P[i][4] if a>=9])
