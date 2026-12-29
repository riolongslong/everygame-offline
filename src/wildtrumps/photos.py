"""Fetches the card photos: python3 src/wildtrumps/photos.py [pack ...] [--again]
For every card: the file named in picks.txt, else the lead photo of its Wikipedia article. Only free licences. Each is cut to the card's shape
(640 by 540, people towards the top), saved as wildtrumps/photos/<pack>-<n>.webp, and its photographer and licence kept in credits.json.
What is already in credits.json with the same file is not fetched again. Wikimedia wants this done slowly: leave it running.
--small starts with the size Wikipedia's own pages use, which is nearly always ready."""
import hashlib, io, json, math, os, random, sys, tempfile, time, urllib.error
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps
import wiki
from build import cards, picks

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '../../wildtrumps/photos')
CR = os.path.join(HERE, 'credits.json')
W, H = 640, 540
PEOPLE = {'singers', 'football', 'basketball'}


# where each cut-out dinosaur stands: sky, horizon, ground
LAND = {'plains': ('#8fc4e8', '#f6ecc8', '#8f9d55'), 'forest': ('#a8d0c8', '#eaf2cf', '#5f7d43'), 'swamp': ('#b9cfae', '#f1efc4', '#6d7a45'), 'desert': ('#f3b877', '#fff0cc', '#c9975a'), 'volcanic': ('#d98a63', '#ffe2b0', '#8a6a4c'), 'sky': ('#5fa9e0', '#eaf6fb', '#eaf6fb'), 'ocean': ('#7fd0dc', '#2f8fb0', '#0f4f74')}
HAB = 'plains volcanic swamp plains desert plains swamp forest plains forest plains plains forest desert swamp forest sky sky ocean ocean'.split()


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def landscape(hab, n):
    """a quiet painted place to stand in: sky, hills, ground"""
    a, b, c = map(rgb, LAND[hab])
    im, rnd = Image.new('RGB', (W, H)), random.Random(n * 7)
    d, y0 = ImageDraw.Draw(im), int(H * .60)
    for y in range(H):
        t = min(1, y / y0) if hab != 'ocean' else y / H
        q = (a, b) if hab != 'ocean' or y < H * .45 else (b, c)
        t = t if hab != 'ocean' else (y / (H * .45) if y < H * .45 else (y - H * .45) / (H * .55))
        d.line((0, y, W, y), fill=tuple(int(q[0][i] + (q[1][i] - q[0][i]) * t) for i in range(3)))
    if hab in ('sky', 'ocean'):
        for i in range(9):
            x, y, r_ = rnd.random() * W, rnd.random() * H * (.9 if hab == 'sky' else .3), 40 + rnd.random() * 90
            o = Image.new('L', (W, H), 0)
            ImageDraw.Draw(o).ellipse((x - r_ * 2, y - r_ * .5, x + r_ * 2, y + r_ * .5), fill=110 if hab == 'sky' else 46)
            im.paste((255, 255, 255), (0, 0), o.filter(ImageFilter.GaussianBlur(26)))
        return im
    for k in range(3):
        m = .32 + k * .22
        col = tuple(int(b[i] * (1 - m) + c[i] * m * .95) for i in range(3))
        p = [(x, y0 - 62 + k * 30 + math.sin(x / (90 - k * 18) + n + k * 2) * (24 - k * 6) + math.sin(x / 31 + n * 2 + k) * 7) for x in range(0, W + 9, 8)]
        d.polygon([(0, H)] + p + [(W, H)], fill=col)
    for y in range(y0 + 18, H):
        t = (y - y0) / (H - y0)
        d.line((0, y, W, y), fill=tuple(int(c[i] * (1.12 - .34 * t)) if c[i] * (1.12 - .34 * t) < 255 else 255 for i in range(3)))
    im = im.filter(ImageFilter.GaussianBlur(2.2))
    d = ImageDraw.Draw(im)
    for i in range(240):
        y = y0 + 22 + rnd.random() ** 1.4 * (H - y0 - 22)
        x, z = rnd.random() * W, .5 + (y - y0) / 150
        d.line((x, y, x + rnd.uniform(-4, 4) * z, y - 8 * z), fill=tuple(int(v * rnd.uniform(.72, 1.14)) if v * 1.14 < 255 else v for v in c), width=max(1, int(z)))
    return im


def stand(im, n):
    """a cut-out drawing (clear or plain white behind) placed in its landscape, with a shadow"""
    hab = HAB[n - 1]
    al = im.getchannel('A')
    if al.getextrema()[0] > 250:  # white behind: flood in from the edges, so pale bellies stay
        g = im.convert('RGB')
        for x, y in [(1, 1), (im.width - 2, 1), (1, im.height - 2), (im.width - 2, im.height - 2), (im.width // 2, 1), (im.width // 2, im.height - 2)]:
            if min(g.getpixel((x, y))) > 236:
                ImageDraw.floodfill(g, (x, y), (255, 0, 255), thresh=34)
        al = Image.eval(ImageChops.difference(g, Image.new('RGB', g.size, (255, 0, 255))).convert('L'), lambda v: 255 if v > 3 else 0).filter(ImageFilter.GaussianBlur(1.1))
        # and any patch of white closed in between the legs
        r_, g_, b_ = im.convert('RGB').split()
        pale = ImageChops.darker(ImageChops.darker(r_, g_), b_).point(lambda v: 255 if v > 214 else 0).filter(ImageFilter.MinFilter(7)).filter(ImageFilter.MaxFilter(11))
        al = ImageChops.subtract(al, pale.filter(ImageFilter.GaussianBlur(1)))
        im.putalpha(al)
    im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
    k = min((W - 36) / im.width, (H * (.66 if hab not in ('sky', 'ocean') else .7)) / im.height)
    im = im.resize((int(im.width * k), int(im.height * k)), Image.LANCZOS)
    bg, x = landscape(hab, n), (W - im.width) // 2
    y = int(H * .77) - im.height if hab not in ('sky', 'ocean') else int((H * .82 - im.height) / 2)
    y = max(16, y)
    if hab not in ('sky', 'ocean'):
        o = Image.new('L', (W, H), 0)
        ImageDraw.Draw(o).ellipse((x + im.width * .16, y + im.height - 15, x + im.width * .84, y + im.height + 13), fill=150)
        bg.paste((40, 34, 20), (0, 0), o.filter(ImageFilter.GaussianBlur(9)))
    bg.paste(im, (x, y), im)
    return bg


def main():
    only = [a for a in sys.argv[1:] if a[0] != '-']
    done = json.load(open(CR)) if os.path.exists(CR) else {}
    todo, P = [c for c in cards() if not only or c['pack'] in only], picks()
    L = wiki.leads(sorted({c['wiki'] for c in todo if c['key'] not in P}))
    want = {c['key']: (P.get(c['key'], (None,))[0] or L.get(c['wiki']) or '').replace('_', ' ') for c in todo}
    for k, f in want.items():
        if not f:
            print('NO PHOTO', k, flush=True)
    new = {k: f for k, f in want.items() if f and ('--again' in sys.argv or done.get(k, {}).get('file') != f)}
    I = wiki.info(sorted(set(new.values())))
    print(len(new), 'to fetch', flush=True)
    # round and round the list: a picture that isn't ready (429) goes to the back, in another of Wikimedia's usual sizes next time
    line, turn, slow = [c for c in todo if c['key'] in new], ({c['key']: 3 for c in todo} if '--small' in sys.argv else {}), 0
    while line:
        c = line.pop(0)
        k = c['key']
        i = I.get(new[k])
        if not i:
            print('NOT FOUND', k, new[k], flush=True)
            continue
        n = turn[k] = turn.get(k, 0) + 1
        big = [i['url'].replace('/960px-', '/500px-') if n > 3 else i['url'].replace('/960px-', '/1280px-'), i['url'], i['full'] if i['w'] * i['h'] < 3e7 else i['url']]
        if n > 40:
            print('GAVE UP', k, flush=True)
            continue
        try:
            raw = os.path.join(tempfile.gettempdir(), 'wt-wiki', 'raw-' + hashlib.md5(new[k].encode()).hexdigest())
            if not os.path.exists(raw):
                b = wiki.get(big[(n - 1) % 3], 5, 1)
                Image.open(io.BytesIO(b)).verify()
                open(raw, 'wb').write(b)
            im = ImageOps.exif_transpose(Image.open(raw)).convert('RGBA')
            slow = 0
        except urllib.error.HTTPError as e:
            if e.code in (404, 400) and n > 3:
                print('FAILED', k, e.code, flush=True)
                continue
            line.append(c)
            slow += 1
            if e.code == 429:
                time.sleep(min(60, int(e.headers.get('Retry-After') or 2))  + 2)
            continue
        except Exception as e:
            print('again', k, str(e)[:80], flush=True)
            line.append(c)
            continue
        src = im
        bg = Image.new('RGBA', im.size, '#0b0d18' if c['pack'] == 'space' else '#ffffff')
        im = Image.alpha_composite(bg, im).convert('RGB')
        x, y = P[k][1:] if k in P and len(P[k]) == 3 else (.5, .12 if c['pack'] in PEOPLE else .5)
        # drawings and cut-outs on nothing or plain white are put somewhere
        if (c['pack'] == 'dinos' or k == 'ocean:10') and (src.getchannel('A').getextrema()[0] < 40 or min(min(im.getpixel(q)) for q in ((2, 2), (im.width - 3, 2), (2, im.height - 3))) > 236):
            o = stand(src, 19 if c['pack'] == 'ocean' else int(k.split(':')[1]))
        elif k in P and P[k][1:2] == ('fit',):  # something tall, shown whole over a soft copy of itself
            o = ImageOps.fit(im, (W, H), Image.LANCZOS, centering=(.5, 0)).filter(ImageFilter.GaussianBlur(24))
            im.thumbnail((W, H - 6))
            m = Image.new('L', im.size, 0)
            ImageDraw.Draw(m).rectangle((18, 0, im.width - 18, im.height), fill=255)
            o.paste(im, ((W - im.width) // 2, 0), m.filter(ImageFilter.GaussianBlur(9)))
        else:
            o = ImageOps.fit(im, (W, H), Image.LANCZOS, centering=(x, y))
        o.save(os.path.join(OUT, k.replace(':', '-') + '.webp'), quality=80, method=6)
        done[k] = {'file': new[k], 'by': i['by'], 'lic': i['lic'], 'wiki': c['wiki']}
        json.dump(done, open(CR, 'w'), ensure_ascii=False, indent=0)
        print('ok', k, i['lic'], flush=True)
    print('done', flush=True)


if __name__ == '__main__':
    main()
