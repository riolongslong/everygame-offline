import urllib.error,json,time,urllib.parse,urllib.request,os,re
UA={'User-Agent':'offline-quiz-data/1.0 (non-commercial; python-urllib)'}
def api(**k):
    k.update(format='json',formatversion=2,maxlag=5);u='https://en.wikipedia.org/w/api.php?'+urllib.parse.urlencode(k)
    for t in range(6):
        try:
            r=json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=40))
            if 'error' in r and r['error'].get('code')=='maxlag':time.sleep(4);continue
            return r
        except urllib.error.HTTPError as e:
            err=e;w=int(e.headers.get('Retry-After') or 0);time.sleep(max(w,15*(t+1)) if e.code==429 else 5)
        except Exception as e:
            time.sleep(4+4*t);err=e
    raise err
def pages(titles):
    """wikitext of many pages, 8 at a time, kept on disk"""
    out={};need=[]
    for t in titles:
        f='wiki/'+re.sub(r'[^\w–-]+','_',t)+'.txt'
        if os.path.exists(f):out[t]=open(f).read()
        else:need.append(t)
    for i in range(0,len(need),8):
        r=api(action='query',prop='revisions',rvprop='content|timestamp',rvslots='main',redirects=1,titles='|'.join(need[i:i+8]))['query'];back={}
        for m in r.get('normalized',[])+r.get('redirects',[]):back[m['to']]=back.get(m['from'],m['from'])
        for p in r['pages']:
            t=back.get(p['title'],p['title']);t=t if t in need else p['title'];x='' if p.get('missing') else p['revisions'][0]['slots']['main']['content']
            out[t]=x;open('wiki/'+re.sub(r'[^\w–-]+','_',t)+'.txt','w').write(x)
        time.sleep(4)
    return out
