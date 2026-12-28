"""Adds the answers in more.txt to the bank. Skips anything a prompt already accepts, so it is safe to run again.
python3 src/rarebit/more.py, then bump RBC's name in rarebit/index.html and BANK in sw.js if the answers changed, and src/release.py."""
import json,os,re,unicodedata
H=os.path.dirname(os.path.abspath(__file__));B=os.path.join(os.path.dirname(os.path.dirname(H)),'rarebit','bank')
def norm(s):
    s=unicodedata.normalize('NFD',str(s).lower());s=''.join(c for c in s if unicodedata.category(c)!='Mn')
    s=re.sub(r"['’`.]",'',s.replace('&',' and '));return re.sub(r'^(the|a|an) ','',re.sub(r'[^a-z0-9]+',' ',s).strip())
def keys(s):
    k=norm(s);return {k,k+'s',k+'es',re.sub('s$','',k),re.sub('es$','',k),re.sub('ies$','y',k),k.replace(' ','')}
KEEP={'dvd','tv','usb','pva','lpg','ufo','raf','tens','sky','led','diy','e.t.','aga'}
PROPER=None
def nice(s):
    # the bank writes answers with a capital at the start of each main word
    small={'a','an','and','at','in','of','on','the','to','for','with','or','from','off','by','is','was'}
    w=s.split();return ' '.join(x.upper() if x in KEEP else x if i and x in small else x[:1].upper()+x[1:] for i,x in enumerate(w))
I=json.load(open(B+'/index.json'));Q={q['id']:q for q in I['questions']};T=0
for l in open(H+'/more.txt'):
    l=l.strip()
    if not l or l[0]=='#':continue
    f=[x.strip() for x in l.split('|')];i=f[0];assert i in Q,i;p=f'{B}/q/{i}.json';d=json.load(open(p));have=set()
    for a in d['a']:
        for n in [a[0]]+(a[2].get('a',[]) if len(a)>2 else []):have|=keys(n)
    n=0
    for part in f[1:]:
        t,L=part.split(':',1);t=int(t)
        for e in L.split(','):
            al=[x.strip() for x in e.split('/') if x.strip()]
            if not al or any(norm(x) in have or norm(x).replace(' ','') in have for x in al):continue
            x={'s':'ed','e':1}
            if len(al)>1:x['a']=al[1:]
            d['a'].append([nice(al[0]),t,x]);n+=1
            for z in al:have|=keys(z)
    if n:
        json.dump(d,open(p,'w'),ensure_ascii=False,separators=(',',':'));q=Q[i];q['n']=len(d['a']);c={}
        for a in d['a']:c[str(a[1])]=c.get(str(a[1]),0)+1
        q['tiers']={k:c.get(k,0) for k in('10','15','30','60','85','100')}
    print(f'{i}: +{n} = {len(d["a"])}');T+=n
json.dump(I,open(B+'/index.json','w'),ensure_ascii=False,separators=(',',':'));print('added',T)
