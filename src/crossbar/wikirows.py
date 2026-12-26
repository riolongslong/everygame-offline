import re,json,pickle,html
exec("import unicodedata\ndef norm"+open('a.py').read().split("def norm")[1].split("pr['nm']")[0])
d=json.load(open('/home/user/everygame-offline/crossbar/data.json'));P=d['p'];CN=[c[1] for c in d['clubs']]
key=lambda s:norm(s).replace(' ','')
IX={}
for n,p in enumerate(P):
    for a in [p[0]]+(p[7] if len(p)>7 else []):IX.setdefault(key(a),[]).append(n)
STOP=set('fc cf ac as sc afc ssc us acf calcio club de real sv vfb vfl tsg rb 1 04 09 1899 olympique bsc spvgg cd rcd ud og fsv sporting united city town football deportivo la'.split())
def tok(s):return set(norm(s).split())-STOP
CT=[tok(c)|({'manchester','united'} if c=='Manchester United' else set())|({'manchester','city'} if c=='Manchester City' else set())|({'madrid'} if c=='Real Madrid' else set())|({'internazionale'} if 'Inter' in c else set())|({'sociedad'} if 'Sociedad' in c else set())|({'bayern'} if 'Bayern' in c else set())for c in CN]
def rows(t):
    t=re.sub(r'<ref[^>/]*/>','',t);t=re.sub(r'<ref.*?</ref>','',t,flags=re.S);t=re.sub(r'<!--.*?-->','',t,flags=re.S)
    for tb in re.findall(r'^\{\|.*?^\|\}',t,flags=re.S|re.M):
        for r in re.split(r'^\|-.*$',tb,flags=re.M):yield r
def who(r):
    m=re.search(r'\{\{sort ?name\|([^|}]*)\|([^|}]*)(?:\|([^|}]*))?[^}]*\}\}|\[\[(?!File|Image)([^]|]*)(?:\|([^]]*))?\]\]',r)
    if not m:return None
    if m[4] is None:return (m[1]+' '+m[2]).strip(),(m[3] or '')
    return (m[5] or m[4]),m[4]
def find(r,club=True):
    w=who(r)
    if not w:return None,None
    c=[]
    for nm in (w[0],re.sub(r' \(.*','',w[1])):
        for i in IX.get(key(nm),[]):
            if i not in c:c.append(i)
    if not club:return w[0],c
    t=tok(re.sub(r'[\[\]|{}*]',' ',r));good=[i for i in c if any(CT[k] and CT[k]&t for k in P[i][3])]
    return w[0],(good if good else [('?',i) for i in c])
