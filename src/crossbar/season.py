"""appearances and goals by competition for 2025-26 and 2026-27, from the clubs' season pages"""
from match import *
fc=lambda t:re.sub(r" \(football\)$","",t)
num=lambda s:sum(int(x) for x in re.findall(r'\d+',s)) if re.fullmatch(r"[\s\d+'–-]*",s) else None
LGN=[('Premier League',0),('La Liga',1),('Serie A',2),('Bundesliga',3),('Ligue 1',4),('Champions League',5)]
def comps(h):
    c=re.sub(r'\[\[(?:[^]|]*\|)?([^]]*)\]\]',r'\1',strip(h.replace('<br>',' ').replace('<br />',' ')))
    if re.search('qualif|play-?off',c,re.I):return None
    for n,i in LGN:
        if re.search(r'(^|\s|–\d\d )'+n+'$',c.strip()) and '2. ' not in c and 'Scottish' not in c:return i
    return None
A={}   # (year, club, title) -> {'n','tot','L':{comp:(apps,goals)}}
def efs(x,y,ci):
    k=0;C=[]
    for ln in x.split('\n'):
        m=re.search(r'\{\{ ?[Ee]fs start2?\s*\|(.*)\}\}',ln)
        if m:C=[comps(q) for q in re.split(r'\|(?![^\[]*\]\])',m[1])];continue
        m=re.search(r'\{\{ ?[Ee]fs player2?\s*\|(.*)\}\}',ln)
        if not m:continue
        parts=re.split(r'\|(?![^\[]*\]\])',re.sub(r'\{\{[^{}]*\}\}','',m[1]));kw={};v=[]
        for q in parts:
            if re.match(r'^\s*\w+\s*=',q) and '[[' not in q.split('=')[0]:a,b=q.split('=',1);kw[a.strip()]=b
            else:v.append(num(re.sub(r'<[^>]*>|\(.*?\)','',q)))
        l=link(kw.get('name',''))
        if not l:continue
        o=A.setdefault((y,ci,l[0]),{'n':l[1],'nat':kw.get('nat','').strip()[:3],'pos':kw.get('pos','').strip()[:2],'tot':0,'L':{}})
        for j in range(0,len(v)-1,2):
            a,g=v[j] or 0,v[j+1] or 0;o['tot']+=a
            if j//2<len(C) and C[j//2] is not None:o['L'][C[j//2]]=(a,g)
        k+=1
    return k
def rows(x,y,ci):
    """other kinds of table: who appeared at all, and the first competition's games for the ones read by hand below"""
    k=0;m=re.search(r'^==+\s*[^=\n]*(?:tatistics|ppearances)[^=\n]*==+',x,flags=re.M)
    if not m:return 0
    for tb in re.findall(r'^\{\|.*?^\|\}',x[m.end():],flags=re.S|re.M)[:6]:
        if not re.search(r'ppearance|Apps|1F455|\|\s*Total|Season total',tb[:3500]):continue
        n0=0
        for r in re.split(r'^\|-.*$',tb,flags=re.M)[1:]:
            c=[re.sub(r'^\s*(?:style|align|data-sort-value|rowspan|scope|width|bgcolor)[^|]*\|(?!\|)','',q).strip() for q in re.split(r'\n[|!]|\|\||!!','\n'+r.strip())];l=None;v=[]
            for q in c:
                if l is None:
                    q2=re.sub(r'\{\{flag[^}]*\}\}|\[\[File[^]]*\]\]','',q);s=sortname(q2);l=s if s and s[0] else link(q2);l=None if l and re.search(r'association football\)|^Midfielder|^Goalkeeper|^Own goal|^Defender|^Forward|season|national|Football club',l[0]) else l
                elif not re.search(r'\[\[',q):
                    z=num(re.sub(r'<[^>]*>|\(.*?\)|\{\{[^{}]*\}\}','',q))
                    if z is not None and q!='':v.append(z)
            if l and len(v)>=3 and max(v)>0 and max(v)<900:
                o=A.setdefault((y,ci,l[0]),{'n':l[1],'nat':'','pos':'','tot':0,'L':{}});o['v']=o.get('v') or v;o['tot']=max(o['tot'],1);n0+=1
        k=max(k,n0)
        if n0>14:break
    return k
if __name__=='__main__':
    rep=[]
    for y,s in((25,'2025–26'),(26,'2026–27')):
        for ci,t in enumerate(ART):
            x=clean(pages([f'{s} {fc(t)} season'])[f'{s} {fc(t)} season'])
            if len(x)<3000:rep.append((y,t,'none'));continue
            k=efs(x,y,ci)
            if k<13:k=rows(x,y,ci)
            if k<15:rep.append((y,t,k))
    print(rep);print(len(A))
    for q in [(25,63),(25,50),(25,37),(25,0),(25,22),(25,4)]:
        s=[(k[2],v['tot'],v['L'],v.get('v')) for k,v in A.items() if k[:2]==q];print(q,len(s),s[:3],s[-2:])
    json.dump([[*k,v] for k,v in A.items()],open('season.json','w'),ensure_ascii=False)
