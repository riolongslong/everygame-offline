import pandas as pd,json,re,unicodedata
d=json.load(open('/home/user/everygame-offline/crossbar/data.json'))
f=pd.read_csv('raw/perf.csv',dtype={'player_id':str,'season_name':str,'competition_id':str},low_memory=False);f.to_pickle('perf.pkl')
pr=pd.read_csv('raw/player_profiles.csv',dtype=str)
def norm(s):
    s=unicodedata.normalize('NFKD',str(s).replace('ø','o').replace('Ø','O').replace('ł','l').replace('Ł','L').replace('đ','d').replace('Đ','D').replace('ß','ss').replace('ı','i').replace('æ','ae').replace('ð','d'));return re.sub('[^a-z0-9]+',' ',''.join(c for c in s if not unicodedata.combining(c)).lower()).strip()
pr['nm']=pr.player_name.str.replace(r'\s*\(\d+\)$','',regex=True);pr['k']=pr.nm.map(norm);pr['y']=pr.date_of_birth.str[:4]
ix={}
for i,k,y,c in zip(pr.player_id,pr.k,pr.y,pr.citizenship):ix.setdefault((k,y),[]).append(i);
apps=f.groupby('player_id').nb_on_pitch.sum()
un=[];mp={};amb=0
for n,p in enumerate(d['p']):
    c=[]
    for nm in [p[0]]+(p[7] if len(p)>7 else []):c+=ix.get((norm(nm),str(p[1])),[])
    c=list(dict.fromkeys(c))
    if len(c)>1:amb+=1;c.sort(key=lambda i:-apps.get(i,0))
    if c:mp[n]=c
    else:un.append(n)
json.dump(mp,open('map.json','w'));json.dump(un,open('un.json','w'))
print('matched',len(mp),'ambiguous',amb,'unmatched',len(un));print([(d['p'][n][0],d['p'][n][1]) for n in un][:260])
print(f.season_name.value_counts().sort_index().to_string()[-1400:])
big=f[f.competition_id.isin(['GB1','ES1','IT1','L1','FR1'])];print(big.groupby(['season_name','competition_id']).goals.sum().unstack().to_string())
