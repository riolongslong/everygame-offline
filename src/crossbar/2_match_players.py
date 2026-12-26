import pandas as pd,json,re,pickle
exec(open('a.py').read().split("pr=pd.read_csv")[0].replace("f=pd.read_csv('raw/perf.csv',dtype={'player_id':str,'season_name':str,'competition_id':str},low_memory=False);f.to_pickle('perf.pkl')","f=pd.read_pickle('perf.pkl')"))
exec("def norm"+open('a.py').read().split("def norm")[1].split("ix={}")[0].replace("pr['nm']","pr=pd.read_csv('raw/player_profiles.csv',dtype=str);pr['nm']",1))
CL=[c[0] for c in d['clubs']];cid=set(CL)
g=f[f.nb_on_pitch>0]
played={};
for p,t in g[g.team_id.isin(cid)][['player_id','team_id']].drop_duplicates().values:played.setdefault(p,set()).add(int(t))
apps=g.groupby('player_id').nb_on_pitch.sum().to_dict()
def key(s):return norm(s).replace(' ','')
ix={}
for i,nm,s in zip(pr.player_id,pr.nm,pr.player_slug):
    for k in {key(nm),str(s).replace('-','')}:ix.setdefault(k,[]).append(i)
yr=dict(zip(pr.player_id,pr.y));pos=dict(zip(pr.player_id,pr.main_position))
M={};U=[]
for n,p in enumerate(d['p']):
    c=[]
    for nm in [p[0]]+(p[7] if len(p)>7 else []):c+=ix.get(key(nm),[])
    mine={CL[i] for i in p[3]};best=None
    for i in dict.fromkeys(c):
        h=played.get(i,set());ov=len(mine&h);sc=ov*10-5*len(h-mine)+(6 if yr.get(i)==str(p[1]) else 0)
        ok=ov>0
        if ok and (best is None or sc>best[0]):best=(sc,i,len(mine-h))
    if best:M[n]=best
    else:U.append((n,p[0],p[1],p[5],len(c)))
pickle.dump((M,U),open('match.pkl','wb'))
print(len(M),len(U),'missing some club',sum(1 for b in M.values() if b[2]));fam=[x for x in U if x[3]>=30];print('famous total',sum(p[5]>=30 for p in d['p']),'famous unmatched',len(fam));print([(x[1],x[4]) for x in fam])
print('famous part-missing',[(d['p'][n][0],b[2]) for n,b in M.items() if b[2] and d['p'][n][5]>=30][:150])
