"""Makes bulk.txt: thousands of names accepted by Rod's Bingo but never played by Rod or given as hints. Run by hand, rarely:   python3 src/rodsbingo/bulk.py <folder>
The folder holds: t/ and c/, Wikipedia pages and category lists (text under CC BY-SA 4.0; only names and titles are taken), pk/m and pk/f, first names from @stdlib/datasets-*-first-names-en (Apache-2.0),
pk/v, movies.json from vega-datasets (BSD-3-Clause). bank.py reads bulk.txt, so nobody needs the folder to build the bank."""
import re,json,os,sys,collections,glob
D=sys.argv[1];O=collections.OrderedDict();seen=collections.defaultdict(set)
def put(c,n):
    n=re.sub(r'\s*\([^)]*\)$','',n.replace('_',' ')).split('#')[0].strip().strip('"\'')
    if len(n)<2 or len(n)>30 or ',' in n or ';' in n or ':' in n or re.match(r'(List|Lists|Category|File|Portal|Template|Wikipedia)\b',n):return
    k=n.lower()
    if k in seen[c]:return
    seen[c].add(k);O.setdefault(c,[]).append(n)
def links(l):return [(a.strip(),(b or a).strip()) for a,b in re.findall(r'\[\[([^\]|]+)(?:\|([^\]]*))?\]\]',l)]
def rd(p):
    f=os.path.join(D,p);return open(f).read() if os.path.exists(f) else ''
def vital(page,rule):
    H=[]
    for l in rd('t/Wikipedia:Vital_articles_Level_5_'+page).split('\n'):
        m=re.match(r'^(=+)\s*(.*?)\s*=+\s*$',l)
        if m:H=H[:len(m[1])-1]+['']*(len(m[1])-1-len(H))+[m[2]];continue
        if not re.match(r'^[#*:]+',l):continue
        L=[x for x in links(l) if not x[0].startswith(('Wikipedia:','File:','Category:'))]
        if L:
            for c in rule(' / '.join(H)):put(c,L[0][0])
def people(h):
    o=['celeb']
    if re.search('Musicians|Singers|Rock|Pop |bands|Popular',h) and 'composers of' not in h.lower() and 'Western art' not in h:o.append('band')
    if 'ssociation football' in h and 'referees' not in h:o.append('footballer')
    if 'asketball' in h and 'referees' not in h:o.append('nba')
    return o
for p in ['Artists,_musicians,_and_composers','Entertainers,_directors,_producers,_and_screenwriters','Explorers_and_businesspeople','Military_personnel,_revolutionaries,_and_activists','Miscellaneous','Politicians_and_leaders','Scientists,_inventors,_and_mathematicians','Sports_figures','Writers_and_journalists','Philosophers,_historians,_political_and_social_scientists','Religious_figures']:vital('People_'+p,people)
def arts(h):
    if 'Specific films' in h and 'ornographic' not in h:return ['film']
    if 'Specific television' in h:return ['tv']
    if 'Fictional and legendary' in h:return ['character']
    if 'Specific works of fiction' in h or 'Specific works of non-fiction' in h or 'Poetic works' in h or 'Specific comics' in h:return ['book']
    return []
vital('Society_and_social_sciences_Narrative_arts',arts)
def av(h):
    if 'Musical instruments' in h:return ['instrument']
    if re.search('Dance|music genres|Genres of popular',h,re.I) and 'Specific' not in h.split('/')[-1]:return ['music']
    if 'Modern music' in h or 'carols' in h or 'Traditional music' in h:return ['song']
    if '/ Musicals' in h:return ['musical']
    return []
vital('Society_and_social_sciences_Audiovisual_arts',av)
def play(h):
    if re.search('Specific video games|/ Toys|Board games|Card games|Collectible',h):return ['toy']
    if re.search('Team sports|Other individual sports|Combat sport|Water sports|Winter sports|Air sports|Animal sport|Athletics',h) and '/ Sports /' in ' '+h+' ':return ['sport']
    return []
vital('Everyday_life_Sports,_games_and_recreation',play)
# UK number ones: who and what
T=rd('t/List_of_artists_who_reached_number_one_on_the_UK_singles_chart').split('\n')
for i,l in enumerate(T):
    if not l.startswith('|'):continue
    if '"' in re.sub(r'(rowspan|align|style|scope|colspan)\s*=\s*"[^"]*"','',l):
        for a,b in links(l):put('song',b)
    elif links(l) and i+1<len(T) and links(T[i+1]) and '"' not in re.sub(r'(rowspan|align|style)\s*=\s*"[^"]*"','',T[i+1]):put('band',links(l)[0][0])
for l in rd('t/List_of_best-selling_music_artists').split('\n'):
    m=re.match(r'^[!|]\s*(?:scope="?row"?[^|]*\|)?\s*(?:style="[^"]*"\s*\|)?\s*\[\[([^\]|]+)',l)
    if m and l.startswith('!'):put('band',m[1])
for l in rd('t/List_of_best-selling_video_games').split('\n'):
    if "''" in l:
        for a,b in links(l):
            if "''[["+a in l:put('toy',b)
for c,L in {'boy':['English masculine given names','English unisex given names'],'girl':['English feminine given names','English unisex given names'],'footballer':['Premier League players',"England men's international footballers"],'celeb':['English television presenters','English male comedians','English women comedians'],'band':['Brit Award winners'],
    'tv':['BBC One original programming','ITV (TV network) original programming','BBC Two original programming','Channel 4 original programming','Netflix original programming',"BBC children's television shows"]}.items():
    for x in L:
        for n in rd('c/'+x.replace(' ','_')).split('\n'):
            if n:put(c,n)
for c,g in(('boy','m'),('girl','f')):
    for n in json.loads(rd(f'pk/{g}/package/data/names.json')or'[]'):
        if re.match(r'^[A-Z][a-z]+(-[A-Z][a-z]+)?$',n):put(c,n)
for m in sorted(json.loads(rd('pk/v/package/data/movies.json')or'[]'),key=lambda m:-(m['IMDB Votes']or 0)):
    if m['Title'] and (m['IMDB Votes']or 0)>4000:put('film',re.sub(r'^(.*), (The|A|An)$',r'\2 \1',str(m['Title'])))
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'bulk.txt'),'w') as f:
    f.write('# Made by bulk.py from Wikipedia (names and titles; CC BY-SA 4.0), @stdlib first names (Apache-2.0) and vega-datasets (BSD-3-Clause). Accepted answers only: Rod never plays these.\n')
    for c,L in O.items():f.write(f'= {c}\n'+','.join(L)+'\n');print(c,len(L),L[:6])
