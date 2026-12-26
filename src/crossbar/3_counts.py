import pandas as pd,pickle,json
M,U=pickle.load(open('match.pkl','rb'));d=json.load(open('/home/user/everygame-offline/crossbar/data.json'));P=d['p']
f=pd.read_pickle('perf.pkl');B=f[f.competition_id.isin(['GB1','ES1','IT1','L1','FR1'])]
n2=lambda s:pd.to_numeric(s,errors='coerce').fillna(0)
for c in ['goals','assists','own_goals','yellow_cards','second_yellow_cards','direct_red_cards','clean_sheets','nb_on_pitch','penalty_goals','minutes_played']:B=B.assign(**{c:n2(B[c])});
S=B.groupby(['player_id','season_name'])[['goals','assists','yellow_cards']].sum();C=B.groupby('player_id')[['goals','own_goals','second_yellow_cards','direct_red_cards','clean_sheets','nb_on_pitch','penalty_goals']].sum()
lg=B[B.nb_on_pitch>0].groupby('player_id').competition_id.nunique()
CLc=f[f.competition_id=='CL'];CLc=CLc.assign(goals=n2(CLc.goals),nb_on_pitch=n2(CLc.nb_on_pitch));CC=CLc.groupby('player_id')[['goals','nb_on_pitch']].sum()
print(f[f.competition_name.str.contains('Champions League',na=False)][['competition_id','competition_name']].value_counts().head(12))
T={}
sx=lambda q:set(S[q].index.get_level_values(0))
T['20g']=sx(S.goals>=20);T['30g']=sx(S.goals>=30);T['10a']=sx(S.assists>=10);T['15a']=sx(S.assists>=15);T['10&10']=sx((S.goals>=10)&(S.assists>=10));T['10y']=sx(S.yellow_cards>=10);T['12y']=sx(S.yellow_cards>=12)
T['100lg']=set(C[C.goals>=100].index);T['150lg']=set(C[C.goals>=150].index);T['400ap']=set(C[C.nb_on_pitch>=400].index);T['300ap']=set(C[C.nb_on_pitch>=300].index)
r=C.second_yellow_cards+C.direct_red_cards;T['5red']=set(C[r>=5].index);T['8red']=set(C[r>=8].index);T['5og']=set(C[C.own_goals>=5].index);T['4og']=set(C[C.own_goals>=4].index);T['100cs']=set(C[C.clean_sheets>=100].index);T['3lg']=set(lg[lg>=3].index);T['4lg']=set(lg[lg>=4].index)
T['20cl']=set(CC[CC.goals>=20].index);T['10cl']=set(CC[CC.goals>=10].index);T['100clg']=set(CC[CC.nb_on_pitch>=100].index)
pickle.dump((T,S,C,CC,lg),open('T.pkl','wb'))
idn={b[1]:n for n,b in M.items()};nmap=dict()
pr=pd.read_csv('raw/player_profiles.csv',dtype=str).set_index('player_id').player_name
for k,v in T.items():
    a=sorted(idn[i] for i in v if i in idn);miss=[str(pr.get(i)) for i in v if i not in idn]
    fam=[i for i in a if P[i][5]>=30];cl={}
    for i in fam:
        for c in P[i][3]:cl[c]=cl.get(c,0)+1
    print(k,'all',len(v),'in game',len(a),'famous',len(fam),'clubs with 3+ famous',sum(x>=3 for x in cl.values()),'| missing',miss[:12],'|',[P[i][0] for i in fam[::max(1,len(fam)//10)]][:11])
top=C.loc[:,['own_goals']].assign(r=r).sort_values('r',ascending=False).head(8);print([(pr.get(i),int(x.r)) for i,x in top.iterrows()]);print([(pr.get(i),int(x.own_goals)) for i,x in C.sort_values('own_goals',ascending=False).head(8).iterrows()]);print([(pr.get(i),int(x.clean_sheets)) for i,x in C.sort_values('clean_sheets',ascending=False).head(8).iterrows()]);print([(pr.get(i),int(x.goals),int(x.nb_on_pitch)) for i,x in CC.sort_values('goals',ascending=False).head(8).iterrows()])
