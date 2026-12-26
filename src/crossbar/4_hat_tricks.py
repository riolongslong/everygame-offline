from w import *
import pandas as pd
M,U=pickle.load(open('match.pkl','rb'));T,S,C,CC,lg=pickle.load(open('T.pkl','rb'))
f=pd.read_pickle('perf.pkl');cc={'pl':'GB1','es':'ES1','it':'IT1','de':'L1','fr':'FR1','cl':'CL'}
X=f[f.competition_id.isin(cc.values())];SG=X.groupby(['player_id','season_name','competition_id']).goals.sum().to_dict()
MO={m:i+1 for i,m in enumerate('january february march april may june july august september october november december'.split())}
def date(r):
    m=re.search(r'\{\{dts\|(?:format=\w+\|)?(\d{4})\|(\d+)',r,re.I)
    if m:return int(m[1]),int(m[2])
    m=re.search(r'\{\{(?:dts|date table sorting|start date)[^}]*?(\d{4})[-|](\d\d?)[-|]\d',r,re.I)
    if m:return int(m[1]),int(m[2])
    m=re.search(r'\d{1,2} (\w+) (\d{4})',r) 
    if m and m[1].lower() in MO:return int(m[2]),MO[m[1].lower()]
    m=re.search(r'(\w+) \d{1,2},? (\d{4})',r)
    if m and m[1].lower() in MO:return int(m[2]),MO[m[1].lower()]
HT={};H4={};bad=[];nodate=[];amb=[];nog=[]
for fn,src in [('List_of_Premier_League_hat-tricks','pl'),('List_of_La_Liga_hat-tricks','es'),('List_of_Serie_A_hat-tricks','it'),('List_of_Bundesliga_hat-tricks','de'),('List_of_Ligue_1_hat-tricks','fr'),('List_of_UEFA_Champions_League_hat-tricks','cl')]:
    n=h=0
    for r in rows(open('wiki/'+fn+'.txt').read()):
        dt=date(r)
        if not dt or r.count('||')<3 and r.count('\n|')<4:
            continue
        w,c=find(r)
        if not w or not c:continue
        n+=1;y,m=dt;a=y if m>=7 else y-1;sn='%02d/%02d'%(a%100,(a+1)%100)
        cl=not isinstance(c[0],tuple);c=[i if cl else i[1] for i in c]
        head=r.split('||')[0][:200];big=re.search(r'<sup>[^<]*?([4-7])|\{\{sup\|[^}]*?([4-7])',r);ok=[]
        for i in c:
            if i in M:
                g=SG.get((M[i][1],sn,cc[src]),0)
                if g>=(int(big[1] or big[2]) if big else 3) or (a>=2025 and cl):ok.append(i)
                elif cl:nog.append((w,sn,src,g))
        if not ok:
            un=[i for i in c if i not in M]
            if len(un)==1 and (cl or (len(w.split())>1 and y>=1985)):ok=un
        if len(ok)>1:amb.append((w,sn,src,[(P[i][0],P[i][5]) for i in ok]));ok=ok[:1]
        for i in ok:
            h+=1;HT.setdefault(i,(src,sn))
            if big:H4.setdefault(i,(src,sn))
    print(src,n,h,len(HT),len(H4))
print('amb',amb[:20]);print('season disagrees',len(nog),nog[:60])
fam=sorted(((P[i][0],*H4[i]) for i in H4 if P[i][5]>=20));print(len(fam),fam)
pickle.dump((HT,H4),open('ht.pkl','wb'))
# season scorers of 20+ / 30+ who are not down for a hat-trick: a spot check
no=[P[n][0] for n,b in M.items() if n not in HT and b[1] in T['100lg']];print('100 league goals, no hat-trick:',no)
