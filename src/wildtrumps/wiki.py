"""Small, polite helpers for reading Wikipedia: free photos and who took them. Used by photos.py.
Everything goes through en.wikipedia.org, which also answers for files kept on Wikimedia Commons."""
import hashlib, json, os, re, tempfile, time, html, urllib.request, urllib.parse, urllib.error

UA = {'User-Agent': 'CardPhotoFetcher/1.0 (offline card game build script)'}
_last = [0.0]


def get(url, gap=1.0, tries=20):
    for t in range(tries):
        w = _last[0] + gap - time.time()
        if w > 0:
            time.sleep(w)
        _last[0] = time.time()
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40).read()
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503) and tries > 1:
                time.sleep(min(90, int(e.headers.get('Retry-After') or 0) + 1 + t))
                continue
            raise
    raise RuntimeError('gave up on ' + url[:120])


def api(**q):
    q = {'format': 'json', 'formatversion': 2, 'action': 'query', **q}
    # answers are kept for the day, so a second run asks for nothing twice
    d = os.path.join(tempfile.gettempdir(), 'wt-wiki')
    os.makedirs(d, exist_ok=True)
    f = os.path.join(d, hashlib.md5(json.dumps(q, sort_keys=True).encode()).hexdigest() + '.json')
    if not os.path.exists(f):
        b = get('https://en.wikipedia.org/w/api.php?' + urllib.parse.urlencode(q), 5)
        json.loads(b)
        open(f, 'wb').write(b)
    return json.load(open(f))


def leads(titles):
    """article title -> the file name of its lead photo (free ones only). What has been asked before is not asked again"""
    f = os.path.join(tempfile.gettempdir(), 'wt-wiki', 'leads.json')
    have = json.load(open(f)) if os.path.exists(f) else {}
    need = [x for x in titles if x not in have]
    for i in range(0, len(need), 50):
        have.update({x: None for x in need[i:i + 50]})
        have.update(_leads(need[i:i + 50]))
        json.dump(have, open(f, 'w'))
    return {x: have[x] for x in titles}


def _leads(titles):
    out = {}
    for i in range(0, len(titles), 50):
        r = api(titles='|'.join(titles[i:i + 50]), prop='pageimages', piprop='name', pilicense='free', redirects=1, pilimit=50)['query']
        back = {}
        for k in ('normalized', 'redirects'):
            for x in r.get(k, []):
                back[x['to']] = back.get(x['from'], x['from'])
        for p in r['pages']:
            out[back.get(p['title'], p['title'])] = p.get('pageimage')
    return out


def pictures(title):
    """every photo-like file used in an article"""
    r = api(titles=title, prop='images', imlimit=200, redirects=1)['query']['pages'][0].get('images', [])
    return [x['title'][5:] for x in r if re.search(r'\.(jpe?g|png)$', x['title'], re.I)]


def info(files, width=960):
    """file name -> dict(url, full, by, lic, w, h). What has been asked before is not asked again"""
    f = os.path.join(tempfile.gettempdir(), 'wt-wiki', 'info.json')
    have = json.load(open(f)) if os.path.exists(f) else {}
    need = [x for x in files if x not in have]
    for i in range(0, len(need), 25):
        have.update(_info(need[i:i + 25], width))
        json.dump(have, open(f, 'w'))
    return {x: have[x] for x in files if x in have}


def _info(files, width):
    out = {}
    for i in range(0, len(files), 25):
        r = api(titles='|'.join('File:' + f for f in files[i:i + 25]), prop='imageinfo', iiprop='url|size|extmetadata', iiurlwidth=width, iiextmetadatafilter='Artist|LicenseShortName|LicenseUrl')['query']
        n = {x['to']: x['from'] for x in r.get('normalized', [])}
        for p in r['pages']:
            ii = (p.get('imageinfo') or [None])[0]
            if not ii:
                continue
            m = ii.get('extmetadata', {})
            by = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', m.get('Artist', {}).get('value', '')))).strip()
            out[n.get(p['title'], p['title'])[5:].replace('_', ' ')] = {'url': (ii.get('thumburl') or ii['url']).split('?')[0].replace('//thumb.wikimedia.org/', '//upload.wikimedia.org/'), 'full': ii['url'].split('?')[0], 'by': by[:70] or 'Unknown', 'lic': m.get('LicenseShortName', {}).get('value', '?'), 'w': ii['width'], 'h': ii['height']}
    return out
