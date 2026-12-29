"""Wild Trumps' packs, photos and credits: python3 src/wildtrumps/build.py, then python3 src/release.py --stamp
Reads packs.txt (the newer packs) and the older ones inside wildtrumps/index.html, and writes wildtrumps/packs.js, photos.js and credits.html.
picks.txt chooses a better photo than the article's own: pack:number|file name on Wikipedia|across|down (0 to 1, what to keep) or |fit to show it whole."""
import html, json, os, re, subprocess
from urllib.parse import quote

HERE = os.path.dirname(os.path.abspath(__file__))
GAME = os.path.join(HERE, '../../wildtrumps')
PHOTO = ['dinos', 'animals', 'cars', 'wonders', 'singers', 'football', 'basketball']  # older packs with free photos; the made-up characters have none


def packs():
    out = []
    for l in open(os.path.join(HERE, 'packs.txt')):
        l = l.rstrip('\n')
        if not l or l[0] == ';':
            continue
        p = l.split('|')
        if l[0] == '#':
            st = []
            for s in p[8].split(';'):
                q = s.split(',')
                st.append({'k': q[0], 'u': q[1] if len(q) > 1 else '', **({'low': 1} if q[2:] == ['low'] else {})})
            out.append({'id': p[0][1:].strip(), 'title': p[1], 'sub': p[2], 'c1': p[3], 'c2': p[4], 'desc': p[5], 'labels': p[6:8], 'kind': 'emoji', 'stats': st, 'cards': [], 'wiki': []})
        else:
            v = [float(x) if '.' in x else int(x) for x in p[5].split(',')]
            assert len(p) == 8 and len(v) == len(out[-1]['stats']), l
            out[-1]['cards'].append(p[:5] + [v, p[6]] + ([p[1]] if out[-1]['id'] == 'lands' else []))
            out[-1]['wiki'].append(p[7])
    assert all(len(d['cards']) == 16 for d in out)
    return out


def old():
    js = r'''const s=require('fs').readFileSync(process.argv[1],'utf8'),cut=(a,b)=>{const i=s.indexOf(a);return s.slice(i,s.indexOf(b,i))};
const D=new Function(cut('const DECKS={','/* ---- emoji-art decks')+cut('const MORE={','Object.assign(DECKS')+cut('const WIKI_TITLE={','for(const k in window.WT_PACKS')+'return[DECKS,MORE,WIKI_TITLE]')();
console.log(JSON.stringify(Object.entries({...D[0],...D[1]}).map(([id,d])=>({id,title:d.title,cards:d.cards.map(c=>[c[0],(D[2][id]||{})[c[0]]||c[0]])}))))'''
    return json.loads(subprocess.run(['node', '-e', js, os.path.join(GAME, 'index.html')], capture_output=True, text=True, check=True).stdout)


def cards():
    out = [{'pack': d['id'], 'title': d['title'], 'key': f"{d['id']}:{i + 1}", 'name': c[0], 'wiki': w} for d in packs() for i, (c, w) in enumerate(zip(d['cards'], d['wiki']))]
    return out + [{'pack': d['id'], 'title': d['title'], 'key': f"{d['id']}:{i + 1}", 'name': c[0], 'wiki': c[1]} for d in old() if d['id'] in PHOTO for i, c in enumerate(d['cards'])]


def picks():
    out, f = {}, os.path.join(HERE, 'picks.txt')
    if os.path.exists(f):
        for l in open(f):
            if l.strip() and l[0] != ';':
                p = l.rstrip('\n').split('|')
                out[p[0]] = (p[1],) if len(p) < 3 else (p[1], 'fit') if p[2] == 'fit' else (p[1], float(p[2]), float(p[3]))
    return out


def main():
    P = packs()
    open(os.path.join(GAME, 'packs.js'), 'w').write('/* made by src/wildtrumps/build.py from packs.txt: do not edit */\nwindow.WT_PACKS=' + json.dumps({d['id']: {k: v for k, v in d.items() if k not in ('id', 'wiki')} | {'titles': {c[0]: w for c, w in zip(d['cards'], d['wiki']) if c[0] != w}} for d in P}, ensure_ascii=False, separators=(',', ':')) + ';\n')
    C, CR, ph, L, miss = cards(), json.load(open(os.path.join(HERE, 'credits.json'))), {}, {}, []
    for c in C:
        n, f = c['key'].split(':')[1], 'photos/' + c['key'].replace(':', '-') + '.webp'
        if not os.path.exists(os.path.join(GAME, f)):
            miss.append(c['key'])
            continue
        ph.setdefault(c['pack'], {})[n] = f
        r = CR.get(c['key'])
        if r:
            L.setdefault(c['title'], []).append(f'<li><b>{html.escape(c["name"])}</b>: <a href="https://commons.wikimedia.org/wiki/File:{quote(r["file"].replace(" ", "_"))}" rel="noopener" target="_blank">photo</a> by {html.escape(r["by"])}, {html.escape(r["lic"])}</li>')
        else:
            miss.append(c['key'] + ' (no credit)')
            t = c['wiki'].replace(' ', '_')
            L.setdefault(c['title'], []).append(f'<li><b>{html.escape(c["name"])}</b>: from the Wikipedia article <a href="https://en.wikipedia.org/wiki/{quote(t)}" rel="noopener" target="_blank">{html.escape(c["wiki"])}</a>, whose picture page names the photographer and licence</li>')
    open(os.path.join(GAME, 'photos.js'), 'w').write('/* made by src/wildtrumps/build.py. Free photos from Wikipedia and Wikimedia Commons, one file each, fetched as cards are shown; who took them is in credits.html */\nwindow.WT_PHOTOS=' + json.dumps(ph, separators=(',', ':')) + ';\n')
    p = os.path.join(GAME, 'credits.html')
    s = open(p).read()
    i, j = s.index('<h1>Photo credits</h1>'), s.index('</main>')
    s = s[:i] + '''<h1>Photo credits</h1>
<p>The card photos in Wild Trumps come from Wikipedia and Wikimedia Commons. Each is listed below with whoever took it and the free licence it was shared under. They have been resized and cut to fit the cards, and stay under the same licence.</p>
<p>Card text and stats are written for this game. Wild Trumps is not connected with, or endorsed by, the people, clubs, makers, parks or places shown. Photos of people are used to identify them only.</p>
''' + '\n'.join(f'<h2>{html.escape(t)}</h2><ul>{"".join(l)}</ul>' for t, l in L.items()) + '\n</main></body></html>\n'
    open(p, 'w').write(s)
    print(len(C), 'cards with room for a photo;', len(miss), 'missing', ' '.join(miss)[:900])


if __name__ == '__main__':
    main()
