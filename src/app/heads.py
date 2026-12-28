"""Page titles, descriptions, link previews and canonical addresses for every page; also sitemap.xml, robots.txt and games.html (every game in plain words).
Words come from src/app/games.txt, the site's address from src/app/site.json: a new domain is that one line and a release. Run by src/release.py."""
import html,json,os,re
A=os.path.dirname(os.path.abspath(__file__));REPO=os.path.dirname(os.path.dirname(A));J=os.path.join;E=html.escape
def games():
    o={}
    for l in open(J(A,'games.txt')):
        if l.strip() and l[0]!='#':
            f=[x.strip() for x in l.rstrip('\n').split('|')];assert len(f)==5,l;o[f[0]]=f[1:]
    return o
COUNT=''
def head(url,path,title,desc,img,ld):
    m=[('name="description"',desc),('property="og:type"','website'),('property="og:site_name"','EveryGame Offline'),('property="og:title"',title),('property="og:description"',desc),('property="og:url"',url+path),('property="og:image"',url+img),('property="og:image:width"','1200'),('property="og:image:height"','630'),('name="twitter:card"','summary_large_image')]
    return '<!--META-->'+COUNT+''.join(f'<meta {a} content="{E(c)}">' for a,c in m)+f'<link rel="canonical" href="{E(url+path)}"><script type="application/ld+json">{json.dumps(ld,ensure_ascii=False,separators=(",",":")).replace("</","<\\/")}</script><!--/META-->'
def put(f,h,title):
    p=J(REPO,f);s=open(p).read();n=re.sub(r'<!--META-->.*?<!--/META-->\n?','',s,flags=re.S);n=re.sub(r'<title>.*?</title>',lambda m:f'<title>{E(title,False)}</title>',n,count=1,flags=re.S)
    i=n.index('</head>') if '</head>' in n[:200000] else n.index('<title>');n=n[:i]+h+n[i:]
    # the picture on the Home Screen, for pages that had none
    if 'apple-touch-icon' not in n[:i+9000]:n=n.replace('<title>','<link rel="apple-touch-icon" href="../icons/apple-touch-icon.png"><title>',1)
    if n!=s:open(p,'w').write(n)
def build():
    c=json.load(open(J(A,'site.json')));U=c['url'].rstrip('/');global COUNT;COUNT='<meta name="eg-count" content="vercel">' if c.get('analytics')=='vercel' else '';G=games();dirs=sorted(d for d in os.listdir(REPO) if os.path.isfile(J(REPO,d,'index.html')) and d not in('shop','src'))
    miss=[d for d in dirs if d not in G];assert not miss,'no line in src/app/games.txt for: '+', '.join(miss)
    for g in dirs:
        n,hook,d,how=G[g];img=f'/share/{g}.jpg' if os.path.exists(J(REPO,'share',g+'.jpg')) else '/share/home.jpg'
        put(g+'/index.html',head(U,f'/{g}/',f'{n}: {hook}',d+' Free, no adverts, works offline.',img,{'@context':'https://schema.org','@type':'VideoGame','name':n,'description':d,'url':f'{U}/{g}/','image':U+img,'gamePlatform':['Web browser','iPhone','Android'],'applicationCategory':'Game','operatingSystem':'Any','inLanguage':'en-GB','isAccessibleForFree':True,'offers':{'@type':'Offer','price':'0','priceCurrency':'GBP'}}),f'{n}: {hook} | EveryGame')
    put('shop/index.html','<!--META--><meta name="description" content="Characters, themes, card backs and more, all bought with chips you win by playing."><meta name="robots" content="noindex"><!--/META-->','Shop | EveryGame')
    big=f'{len(dirs)//10*10}+'
    put('index.html',head(U,'/','EveryGame Offline: free games that work anywhere',f'{big} free games in one app: sport, cards, puzzles, board games, arcade and a daily edition. No sign-up, no adverts, and they work without a signal.','/share/home.jpg',{'@context':'https://schema.org','@type':'WebApplication','name':'EveryGame Offline','url':U+'/','applicationCategory':'GameApplication','operatingSystem':'Any','offers':{'@type':'Offer','price':'0','priceCurrency':'GBP'}}),'EveryGame Offline: free games that work anywhere')
    # every game in plain words, in the same rooms as the home page
    s=open(J(REPO,'index.html')).read();R=[];order=json.load(open(J(A,'rooms.json')))
    for t,L in order:R.append(f'<h2>{E(t)}</h2>'+''.join(f'<article><a href="{g}/index.html"><img src="{pic(g)}" alt="" width="152" height="92" loading="lazy"></a><div><h3><a href="{g}/index.html">{E(G[g][0])}</a></h3><p>{E(G[g][2])}</p><p><b>How to play:</b> {E(G[g][3])}</p></div></article>' for g in L if g in G))
    page=f'''<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0d0d10"><link rel="icon" type="image/png" href="icons/favicon-48.png"><link rel="apple-touch-icon" href="icons/apple-touch-icon.png"><link rel="stylesheet" href="fonts/fonts.css"><title>x</title><style>body{{margin:0;background:#0d0d10;color:#f1eee8;font:16px/1.5 Inter,system-ui,sans-serif}}main{{max-width:860px;margin:auto;padding:calc(env(safe-area-inset-top,0px) + 24px) 16px 60px}}h1{{font-size:34px;line-height:1.1;letter-spacing:-.03em;margin:14px 0 8px}}h2{{font-size:23px;margin:40px 0 6px}}h3{{font-size:18px;margin:0}}p{{margin:4px 0;color:#c9c4bd}}a{{color:inherit}}.top{{display:inline-flex;align-items:center;min-height:44px;font-weight:700}}article{{display:flex;gap:16px;padding:14px 0;border-top:1px solid #ffffff1c}}article img{{border-radius:10px;object-fit:cover;background:#222}}article b{{color:#f1eee8}}@media(max-width:520px){{article img{{width:92px;height:56px}}}}</style></head><body><main><a class="top" href="index.html">Back to the games</a><h1>Every game, and how to play it</h1><p>{len(dirs)} free games. No sign-up, no adverts. Each one is saved on your phone the first time you open it, so it works without a signal after that.</p>{''.join(R)}</main></body></html>'''
    open(J(REPO,'games.html'),'w').write(page);put('games.html',head(U,'/games.html','Every game and how to play it | EveryGame',f'All {len(dirs)} EveryGame games with a short description and how to play each one.','/share/home.jpg',{'@context':'https://schema.org','@type':'ItemList','itemListElement':[{'@type':'ListItem','position':i+1,'name':G[g][0],'url':f'{U}/{g}/'} for i,g in enumerate(dirs)]}),'Every game and how to play it | EveryGame')
    open(J(REPO,'sitemap.xml'),'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<url><loc>{U}/{x}</loc></url>' for x in ['','games.html','privacy.html']+[g+'/' for g in dirs])+'</urlset>\n')
    open(J(REPO,'robots.txt'),'w').write(f'User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /shop/\nSitemap: {U}/sitemap.xml\n')
    v=json.load(open(J(REPO,'vercel.json')));v['redirects']=[r for r in v['redirects'] if not r['source'].startswith('/:g(')]+[{'source':'/:g('+'|'.join(dirs+['shop'])+')','destination':'/:g/index.html','permanent':False}];json.dump(v,open(J(REPO,'vercel.json'),'w'),indent=2)
def pic(g):return f'{g}/cover.webp' if os.path.exists(J(REPO,g,'cover.webp')) else f'icons/thumb/{g}.webp'
if __name__=='__main__':build()
