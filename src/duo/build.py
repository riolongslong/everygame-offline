"""Builds the small two-player games: one shared engine (duo.js, duo.css) and a script and a style for each game."""
import os, re, subprocess, sys, tempfile
H = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.dirname(H); REPO = os.path.dirname(SRC)
rd = lambda *p: open(os.path.join(*p)).read()
GAMES = {  # id: title, theme colour, music (bpm, root, scale, flavour)
    'seastrike': ('Sea Strike', '#0f5c7a', 96, 50, 'minor', 'pulse'), 'flipside': ('Flipside', '#ffd9c2', 104, 60, 'major', 'pulse'),
    'pebblepits': ('Pebble Pits', '#5f8f6b', 92, 57, 'dorian', 'drift'), 'highfive': ('High Five', '#7b2ff0', 118, 55, 'major', 'drive'),
    'doodleduo': ('Doodle Duo', '#ffe27a', 112, 62, 'major', 'pulse'), 'insync': ('In Sync', '#ff7eb6', 100, 60, 'major', 'drift')}
kit0, tail = rd(SRC, '_shared', 'kit.html'), rd(SRC, '_shared', 'tail.html')
for g, (t, col, bpm, root, sc, fl) in GAMES.items():
    kit, n = re.subn(r"<script>RG\.init\(\{game:'bannerwar'[^<]*</script>", f"<script>RG.init({{game:'{g}',accent:'{col}',theme:{{bpm:{bpm},root:{root},scale:'{sc}',prog:[0,4,5,3],flavour:'{fl}'}}}});</script>", kit0)
    assert n == 1
    page = f'''<!doctype html><html lang="en-GB" data-game="{g}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="{col}"><link rel="manifest" href="../manifest.webmanifest"><link rel="icon" type="image/png" sizes="192x192" href="../icons/icon-192.png"><link rel="apple-touch-icon" href="../icons/apple-touch-icon.png"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black"><meta name="apple-mobile-web-app-title" content="EveryGame">
<title>{t}</title><link rel="stylesheet" href="../fonts/fonts.css"><link rel="stylesheet" href="../shared/eg.css"><style>
{rd(H, 'duo.css')}{rd(H, g + '.css')}</style></head><body><div id="bgd"></div>
<div id="app"><header><span class="wm" id="wm"></span><span class="grow"></span><span id="snd"></span><button class="hb" id="hintB">Hint</button><button class="hb" id="helpB" aria-label="How to play">?</button><button class="hb" id="menuB">Menu</button></header>
<div class="pls" id="pls"></div><div id="msg" role="status" aria-live="polite"></div><main id="bd"></main></div><div id="ov" hidden></div><div id="toast" role="status"></div>
{kit}
<script>
{rd(H, 'duo.js')}{rd(H, g + '.js')}boot();
</script>
<script src="../shared/eg.js"></script>
{tail}'''
    os.makedirs(os.path.join(REPO, g), exist_ok=True); open(os.path.join(REPO, g, 'index.html'), 'w').write(page)
    for m in re.findall(r'<script>(.*?)</script>', page, re.S):
        f = os.path.join(tempfile.gettempdir(), 'duox.js'); open(f, 'w').write(m); r = subprocess.run(['node', '--check', f], capture_output=True, text=True)
        if r.returncode: print(g, r.stderr[:700]); sys.exit(1)
print('built', len(GAMES), 'games')
