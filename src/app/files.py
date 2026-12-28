"""Works out which files each game needs to play offline and writes shared/files.js, which sw.js and the Downloads screen read.
Run by src/release.py. Nothing to keep by hand: a file dropped in a game's folder is picked up by itself.
  shell   what the home page and every game share: saved on the first visit
  games   what one game needs on top: saved when it is first played, or from Downloads"""
import hashlib,json,os,re,sys
REPO=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));J=os.path.join
TEXT=('.html','.js','.css','.json','.webmanifest');EXT=TEXT+('.webp','.woff2','.png','.svg','.jpg')
SKIPDIR={'.git','share','src','node_modules','390','api','share'};SKIP=re.compile(r'^(rarebit/bank/q/|icons/(icon-1024|splash-|.*512)|fonts/.*-latin-ext-|sw\.js|shared/files\.js|vercel\.json|sitemap)')
def build():
    F={}
    for r,ds,ns in os.walk(REPO):
        ds[:]=sorted(d for d in ds if d not in SKIPDIR and not d.startswith('.'))
        for n in sorted(ns):
            p=os.path.relpath(J(r,n),REPO)
            if n.endswith(EXT) and not SKIP.match(p):F[p]=open(J(REPO,p),'rb').read()
    txt={p:b.decode('utf-8','replace') for p,b in F.items() if p.endswith(TEXT) and not p.endswith('.json') and (len(b)<700000 or p.endswith('.html'))}
    fam={}
    for m in re.finditer(r'@font-face\s*{([^}]*)}',txt.get('fonts/fonts.css','')):
        n=re.search(r"font-family:\s*['\"]?([^;'\"]+)",m[1]);u=re.findall(r"url\(['\"]?(?:\./)?([\w.-]+\.woff2)",m[1])
        for x in u:
            if 'fonts/'+x in F:fam.setdefault(n[1].strip(),set()).add('fonts/'+x)
    import heads;NAMES=heads.games();games=sorted({p.split('/')[0] for p in F if p.count('/')==1 and p.endswith('/index.html')})
    loose=[p for p in F if p.startswith('shared/')]
        # what each text file mentions, worked out once: file names out of the text are looked up, instead of looking for every file in every text
    bylast={p.split('/')[-1]:p for p in loose};end=re.compile(r'\.(?:html|json|js|css|webp|woff2|png|svg|jpg)\b');back=re.compile(r'[\w./@-]+$');M={}
    def mentions(p):
        if p in M:return M[p]
        t=txt[p];o=set();here=p.split('/')[0]
        ws=set()
        for m in end.finditer(t):
            b=back.search(t[max(0,m.start()-90):m.start()])
            if b:ws.add(b[0]+m[0])
        for w in ws:
            w=re.sub(r'^(\.{0,2}/)+','',w)
            if w.split('/')[-1] in bylast and (w.startswith('shared/') or '/' not in w or w.startswith('vendor/')):o.add(bylast[w.split('/')[-1]])
            if w in F and '/' in w and not w.endswith(('/index.html','/cover.webp')):o.add(w)
        if p!='fonts/fonts.css':
            for f in fam:
                if f in t:o|=fam[f]
        M[p]=o;return o
    def needs(start):
        have=set(start);todo=[p for p in have if p in txt]
        while todo:
            new={q for q in mentions(todo.pop()) if q not in have};have|=new;todo+=[p for p in new if p in txt]
        return have
    base=[p for p in F if '/' not in p]+[p for p in F if p.startswith('icons/')]+['fonts/fonts.css','shared/eg.js','shared/eg.css','shared/leave.js','shared/hints.js']
    shell=needs([p for p in base if p in F]);shell={p for p in shell if p.split('/')[0] not in games}
    H={p:[hashlib.sha256(b).hexdigest()[:10],len(b)] for p,b in F.items()}
    out={'shell':sorted(shell),'games':{},'h':H}
    for g in games:out['games'][g]=sorted(needs([p for p in F if p.startswith(g+'/')])-shell)
    used=set(shell).union(*map(set,out['games'].values()));L=sorted(used);at={p:i for i,p in enumerate(L)};out['h']={p:H[p] for p in L}
    lost=sorted(set(F)-used)
    s='/* made by src/app/files.py: do not edit. f: [file, fingerprint, bytes]; shell and games: numbers in f */\nself.EGFILES='+json.dumps({'n':{g:NAMES.get(g,[g])[0] for g in games},'f':[[p]+H[p] for p in L],'shell':[at[p] for p in out['shell']],'games':{g:[at[p] for p in v] for g,v in out['games'].items()}},separators=(',',':'),ensure_ascii=False)+';\n'
    open(J(REPO,'shared','files.js'),'w').write(s)
    sz=lambda L:sum(H[p][1] for p in L)/1e6
    return out,lost,sz
if __name__=='__main__':
    o,l,sz=build();print('shell',len(o['shell']),round(sz(o['shell']),2),'MB; games',len(o['games']));print(sorted(((round(sz(v),2),g) for g,v in o['games'].items()),reverse=True)[:12]);print('all',round(sz(o['h']),1),'MB; used by nobody:',l)
