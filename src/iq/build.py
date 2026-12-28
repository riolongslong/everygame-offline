"""Builds iq/index.html from this folder. Run: python3 src/release.py iq"""
import os, re, subprocess, sys, tempfile
H = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.dirname(H); REPO = os.path.dirname(SRC)
rd = lambda *p: open(os.path.join(*p)).read()
kit, n = re.subn(r"<script>RG\.init\(\{game:'bannerwar'[^<]*</script>", "<script>RG.init({game:'iq',accent:'#2f57b8',theme:{bpm:72,root:57,scale:'dorian',prog:[0,5,3,4],flavour:'drift'}});</script>", rd(SRC, '_shared', 'kit.html')); assert n == 1
page = f'''<!doctype html><html lang="en-GB" data-game="iq"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#f3f1ea"><link rel="manifest" href="../manifest.webmanifest"><link rel="icon" type="image/png" sizes="192x192" href="../icons/icon-192.png"><link rel="apple-touch-icon" href="../icons/apple-touch-icon.png"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="EVERYGAME™">
<title>The IQ Test</title><link rel="stylesheet" href="../fonts/fonts.css"><link rel="stylesheet" href="../shared/eg.css"><style>
{rd(H, 'style.css')}</style></head><body><div id="app"><header><span class="wm">The IQ Test</span><span class="grow"></span><span id="snd"></span><button class="hb" id="hp" aria-label="How the score works">?</button></header><main id="view"></main></div>
{kit}
<script>
{rd(H, 'items.js')}{rd(H, 'app.js')}</script>
<script src="../shared/eg.js"></script>
{rd(SRC, '_shared', 'tail.html')}'''
os.makedirs(os.path.join(REPO, 'iq'), exist_ok=True); open(os.path.join(REPO, 'iq', 'index.html'), 'w').write(page)
for m in re.findall(r'<script>(.*?)</script>', page, re.S):
    f = os.path.join(tempfile.gettempdir(), 'iqx.js'); open(f, 'w').write(m); r = subprocess.run(['node', '--check', f], capture_output=True, text=True)
    if r.returncode: print(r.stderr[:700]); sys.exit(1)
print('built', len(page) // 1024, 'KB')
