from wp import *;from clubs import ART
import json,html,collections
CL={}
for i,t in enumerate(ART):CL[t]=i
strip=lambda s:html.unescape(re.sub(r"<[^>]+>|'''?",'',s)).strip()
def clean(t):
    t=re.sub(r'<!--.*?-->','',t,flags=re.S);t=re.sub(r'<ref[^>/]*/>','',t);return re.sub(r'<ref.*?</ref>','',t,flags=re.S)
def link(s):
    m=re.search(r'\[\[([^]|#]+)(?:#[^]|]*)?(?:\|([^]]*))?\]\]',s);return (m[1].strip().replace('_',' '),strip(m[2] or m[1])) if m else None
def sortname(s):
    m=re.search(r'\{\{ ?sort ?name ?\|([^{}]*)\}\}',s,re.I)
    if not m:return None
    a=[x.strip() for x in m[1].split('|')];pos=[x for x in a if '=' not in x];kw=dict(x.split('=',1) for x in a if '=' in x);n=strip(' '.join(pos[:2]));
    if kw.get('nolink'):return (None,n)
    t=pos[2] if len(pos)>2 and pos[2] else n+(f" ({kw['dab'].strip()})" if kw.get('dab') else '');return (t.replace('_',' '),n)
O={}   # article title -> what we know
def see(t,n,**k):
    if not t:return
    o=O.setdefault(t,{'n':n,'c':{},'nat':None,'pos':None});
    for a in('nat','pos'):
        if k.get(a) and not o[a]:o[a]=k[a]
    if k.get('club') is not None:o['c'].setdefault(k['club'],k['why'])
    return o
def squads():
    P=pages(ART)
    for i,t in enumerate(ART):
        x=clean(P[t]);sec='';lvl=0;n=0
        for part in re.split(r'(^=+[^=\n]+=+\s*$)',x,flags=re.M):
            if re.match(r'^=',part):sec=part.strip('= \n').lower();continue
            k=re.findall(r'\{\{ ?(?:[Ff]s|[Ff]ootball squad)[ _]player([^{}]*(?:\{\{[^{}]*\}\}[^{}]*)*)\}\}',part)
            if not k:continue
            loan='loan' in sec;bad=re.search(r'academy|reserve|youth|under|u-?\d\d|\bii\b|\bb\b|women|retired|former|notable|juvenil|castilla|atl[eè]tic|primavera|filial|jong|all-time|xi\b|development|affiliat|mirandés|other players|next gen',sec)
            if bad and not loan:continue
            for q in k:
                a={m[0].strip():m[1] for m in re.findall(r'\|\s*(\w+)\s*=\s*((?:\[\[[^]]*\]\]|\{\{[^{}]*\}\}|[^|])*)',q)};l=link(a.get('name',''))
                if not l:continue
                if loan and ('on loan' in a.get('other','').lower() or 'at ' in a.get('other','').lower() or 'to ' in a.get('other','').lower() or True):
                    o=see(l[0],l[1],nat=a.get('nat','').strip()[:3],pos=a.get('pos','').strip()[:2]);o.setdefault('loan',set()).add(i);continue
                see(l[0],l[1],nat=a.get('nat','').strip()[:3],pos=a.get('pos','').strip()[:2],club=i,why='squad');n+=1
        if n<16:print('few in squad',t,n)
CN={}
def clubidx(s):
    l=link(s)
    if not l:return None
    return CL.get(l[0]) if l[0] in CL else ALT.get(l[0])
ALT={'Galatasaray S.K.':83,'Fenerbahçe S.K.':84,'Athletic Club':28,'Bayer Leverkusen':52,'Hertha Berlin':61,'Inter Milan':37,'Juventus F.C.':38,'Juventus':38,'A.S. Roma':39,'S.S. Lazio':40,'S.S.C. Napoli':41,'SSC Napoli':41,'A.C. Milan':36,'Atalanta B.C.':43,'Parma Calcio 1913':44,'U.C. Sampdoria':45,'Torino F.C.':47,'Genoa C.F.C.':49,'Bologna F.C. 1909':48,'Paris Saint-Germain F.C.':63,'Deportivo La Coruña':33,'Wolverhampton Wanderers':15,'S.L. Benfica':79,'Benfica':79,'Sporting Lisbon':80,'FC Bayern München':50,'Celta Vigo':31,'Real Betis Balompié':30,'Sporting Clube de Portugal':80,'Olympique Marseille':65,'Stade Rennais F.C.':69,'Málaga CF':34,'LA Galaxy':85,'Los Angeles Galaxy':85,'1. FC Schalke 04':53}
def transfers():
    n=0;T=[f'List of {c} football transfers {w}' for c in ['English','Spanish','Italian','German','French','Portuguese','Dutch','Scottish','Turkish','Belgian'] for w in ['winter 2025–26','summer 2026','winter 2026–27']]
    P=pages(T)
    for t in T:
        x=clean(P[t]);k=0
        # tables with from and to
        for tb in re.findall(r'^\{\|.*?^\|\}',x,flags=re.S|re.M):
            hd=tb[:900].lower()
            for r in re.split(r'^\|-.*$',tb,flags=re.M):
                r=r.strip()
                if not r:continue
                cells=[c for c in re.split(r'\n\||\n!|\|\|',('\n'+r)) if c.strip()];w=None;cl=[]
                for c in cells:
                    c=re.sub(r'^\s*(?:rowspan|align|style|data-sort-value|scope|colspan)[^|\n]*\|','',c.strip())
                    s=sortname(c);l=link(c) if not s else None
                    if s and not w:w=s
                    elif l:
                        i=clubidx(re.sub(r'\{\{[^{}]*\}\}','',c))
                        if w is None and i is None and l[0] not in CL:w=l
                        else:cl.append(i)
                    elif w and re.search(r'unattached|free agent|end of career|retired|released|own youth',c,re.I):cl.append(None)
                if w and w[0] and len(cl)>=2 and cl[1] is not None and re.search('moving|from|to',hd):see(w[0],w[1],club=cl[1],why='signed');k+=1
        # lists by club: {{fb in player|...}} / In: / Out:
        cur=None;mode=None
        for ln in x.split('\n'):
            h=re.match(r'^(=+)\s*(.*?)\s*=+\s*$',ln)
            if h:
                l=link(h[2]);nm=strip(re.sub(r'\[\[(?:[^]|]*\|)?([^]]*)\]\]',r'\1',h[2]));cur=(CL.get(l[0],ALT.get(l[0])) if l else BYN.get(nm));mode=None;continue
            if re.search(r"'''\s*In\s*:?\s*'''|^\s*In\s*:|\bin\s*=\s*$|\|in\b|\| ?In\b",ln):mode='in'
            if re.search(r"'''\s*Out\s*:?\s*'''|^\s*Out\s*:|\|\s*out\s*=|\| ?Out\b",ln):mode='out'
            if cur is not None and mode=='in' and re.search(r'fs player|fb in|football squad player|\{\{fb',ln,re.I):
                a={m[0].strip():m[1] for m in re.findall(r'\|\s*(\w+)\s*=\s*((?:\[\[[^]]*\]\]|\{\{[^{}]*\}\}|[^|])*)',ln)};l=link(a.get('name') or a.get('p') or '')
                if l and not re.search('youth|promoted|own|B team|reserve',a.get('other','')+ln,re.I):see(l[0],l[1],nat=a.get('nat','')[:3].strip(),pos=a.get('pos','')[:2].strip(),club=cur,why='signed');k+=1
        if len(x)>3000:print(k,t)
D=json.load(open('/home/user/everygame-offline/crossbar/data.json'))
BYN={c[1]:i for i,c in enumerate(D['clubs'])};BYN.update({'Wolverhampton Wanderers':15,'Athletic Bilbao':28,'Inter Milan':37,'Milan':36,'Alavés':None,'Celta de Vigo':31,'Atlético de Madrid':24,'West Bromwich Albion':20,'Hertha BSC':61,'TSG Hoffenheim':62,'1899 Hoffenheim':62,'Paris Saint-Germain':63,'Bayern':50,'PSV Eindhoven':76,'Köln':None})
if __name__=='__main__':
    squads();print(len(O));transfers();print(len(O),sum(len(o['c'])>0 for o in O.values()))
    for t in ['Viktor Gyökeres','Marcus Rashford','Julián Alvarez','Mohamed Salah','Bernardo Silva','Rodrygo','Antoine Semenyo','Marc Guéhi','Robert Lewandowski','Casemiro','Antoine Griezmann']:print(t,O.get(t))
    json.dump({k:{**o,'c':{str(a):b for a,b in o['c'].items()},'loan':sorted(o.get('loan',[]))} for k,o in O.items()},open('obs.json','w'),ensure_ascii=False)
