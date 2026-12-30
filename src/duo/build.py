"""Builds the small two-player games: one shared engine (duo.js, duo.css) and a script and a style for each game."""
import json, os, re, subprocess, sys, tempfile
H = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.dirname(H); REPO = os.path.dirname(SRC)
rd = lambda *p: open(os.path.join(*p)).read()
GAMES = {  # id: title, theme colour, music (bpm, root, scale, flavour)
    'seastrike': ('Sea Strike', '#0f5c7a', 96, 50, 'minor', 'pulse'), 'flipside': ('Flipside', '#ffd9c2', 104, 60, 'major', 'pulse'),
    'pebblepits': ('Pebble Pits', '#5f8f6b', 92, 57, 'dorian', 'drift'), 'highfive': ('High Five', '#7b2ff0', 118, 55, 'major', 'drive'),
    'doodleduo': ('Doodle Duo', '#ffe27a', 112, 62, 'major', 'pulse'), 'insync': ('In Sync', '#ff7eb6', 100, 60, 'major', 'drift'),
    'puttparty': ('Putt Party', '#ffcf5c', 108, 60, 'major', 'pulse'), 'longdrive': ('Long Drive', '#4fb7f5', 96, 62, 'major', 'drift'),
    'trueaim': ('True Aim', '#5a4fcf', 90, 57, 'dorian', 'drift'), 'cannoncove': ('Cannon Cove', '#e8776b', 112, 50, 'minor', 'drive'),
    'slidestones': ('Slide Stones', '#8fd3f5', 94, 60, 'major', 'drift'), 'turbokick': ('Turbo Kick', '#2f9e55', 134, 52, 'minor', 'drive'),
    'ricochet': ('Ricochet', '#d8a55c', 120, 50, 'minor', 'drive'), 'wobblewrestle': ('Wobble Wrestle', '#7a2a7d', 126, 53, 'major', 'drive'),
    'floppyballers': ('Floppy Ballers', '#37b6f0', 130, 60, 'major', 'drive'), 'hedgehop': ('Hedge Hop', '#8cc255', 104, 62, 'major', 'pulse'),
    'braindrop': ('Brain Drop', '#6a3df0', 112, 53, 'dorian', 'pulse'),
    'ninelives': ('Nine Lives', '#8f6fd6', 92, 57, 'dorian', 'pulse'), 'cuptoss': ('Cup Toss', '#26a878', 116, 60, 'major', 'pulse'), 'tinygp': ('Tiny Grand Prix', '#f0564a', 138, 55, 'major', 'drive'),
    'fineline': ('Fine Line', '#2b1f5c', 92, 57, 'dorian', 'drift'), 'inthatorder': ('In That Order', '#f4c95d', 104, 60, 'major', 'pulse'), 'onemind': ('One Mind', '#1d4a4a', 84, 55, 'dorian', 'drift'),
    'pindrop': ('Pin Drop', '#ff4d8d', 116, 57, 'dorian', 'drive'),
    'zoopile': ('Zoo Pile', '#ff9a4a', 100, 60, 'major', 'pulse')}
# canvas games also get canv.js before their own script; live-action ones get live.js after it. A game without its own .css takes these colours:
PHYS = {'puttparty': ('#ffe08a', '#f2a93b', '#5a3a12', '#7a4a14'), 'longdrive': ('#8fdcff', '#2f86c9', '#12324a', '#0f3b5c'), 'trueaim': ('#6d5fe0', '#2b2170', '#ffffff', '#3b2f8f'),
        'cannoncove': ('#7a3b6d', '#241a4a', '#ffffff', '#4a2a5c'), 'slidestones': ('#2f6da3', '#12304f', '#ffffff', '#1d4a75'), 'turbokick': ('#24406b', '#0d1626', '#ffffff', '#1b2f52'),
        'ricochet': ('#a5552f', '#4a2210', '#ffffff', '#6b3318'), 'wobblewrestle': ('#5a1f86', '#1f0b3d', '#ffffff', '#4a1a75'),
        'floppyballers': ('#3fc0f5', '#1b6fc0', '#ffffff', '#174f8f'), 'hedgehop': ('#bfe58a', '#5b9a45', '#23360f', '#2f6b2a'),
        'ninelives': ('#7a5cc4', '#33245f', '#ffffff', '#4a3585'), 'cuptoss': ('#2b86a8', '#12344f', '#ffffff', '#1a4c6b'), 'tinygp': ('#d94a45', '#5c1626', '#ffffff', '#7a2030'), 'pindrop': ('#4a2280', '#150b2a', '#ffffff', '#2c1650'), 'zoopile': ('#6a2f78', '#2a1240', '#ffffff', '#4a2060')}
WORDS = {'fineline': ['fineline_q.js'], 'inthatorder': ['inthatorder_q.js'], 'onemind': ['onemind_q.js'], 'insync': ['insync_q.js'], 'doodleduo': ['doodle_words.js']}  # long lists, kept apart
FIRST = {'pindrop': 'pindrop_rules.js', 'puttparty': 'puttcourses.js', 'zoopile': 'zoopile_rules.js', 'cannoncove': 'cannoncove_rules.js', 'cuptoss': 'cuptoss_rules.js'}  # goes in before the game itself
THREE = {'pindrop', 'cuptoss', 'braindrop'}  # drawn in 3D
LIVE = {'tinygp', 'turbokick', 'ricochet', 'wobblewrestle', 'floppyballers'}
HEADS = {'floppyballers'}  # these also load the pixel heads (shared/heads.js)


def style(g):
    if g not in PHYS: return rd(H, g + '.css')
    own = rd(H, g + '.css') if os.path.exists(os.path.join(H, g + '.css')) else ''
    a, b, ink, sheet = PHYS[g]; light = ink != '#ffffff'
    return rd(H, 'canv.css') + f":root{{--bg:{a};--bg2:{b};--ink:{ink};--sheet:{'#fffaf0' if light else sheet};--p0:#46a6ff;--p1:#ff5b6e;" + (f"--sub:{ink}cc;--card:rgba(255,255,255,.6);--line:{ink}44;--acc:{sheet};--accInk:#fff" if light else "--acc:#ffd23f;--accInk:#2b1d00") + "}\n" + own


def script(g):
    if g == 'braindrop': return 'const BQ=' + json.dumps(json.load(open(os.path.join(REPO, 'quiz', 'questions.json'), encoding='utf8'))['q'], ensure_ascii=False, separators=(',', ':')) + ';\n' + rd(H, g + '.js')
    if g not in PHYS: return ''.join(rd(H, w) for w in WORDS.get(g, [])) + rd(H, g + '.js') + (rd(H, 'sea_art.js') if g == 'seastrike' else '')
    return rd(H, 'canv.js') + (rd(H, FIRST[g]) if g in FIRST else '') + rd(H, g + '.js') + (rd(H, 'live.js') if g in LIVE else '')
kit0, tail = rd(SRC, '_shared', 'kit.html'), rd(SRC, '_shared', 'tail.html')
for g, (t, col, bpm, root, sc, fl) in GAMES.items():
    kit, n = re.subn(r"<script>RG\.init\(\{game:'bannerwar'[^<]*</script>", f"<script>RG.init({{game:'{g}',accent:'{col}',theme:{{bpm:{bpm},root:{root},scale:'{sc}',prog:[0,4,5,3],flavour:'{fl}'}}}});</script>", kit0)
    assert n == 1
    page = f'''<!doctype html><html lang="en-GB" data-game="{g}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="{col}"><link rel="manifest" href="../manifest.webmanifest"><link rel="icon" type="image/png" sizes="192x192" href="../icons/icon-192.png"><link rel="apple-touch-icon" href="../icons/apple-touch-icon.png"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black"><meta name="apple-mobile-web-app-title" content="EVERYGAME™">
<title>{t}</title><link rel="stylesheet" href="../fonts/fonts.css"><link rel="stylesheet" href="../shared/eg.css"><style>
{rd(H, 'duo.css')}{style(g)}</style></head><body><div id="bgd"></div>
<div id="app"><header><span class="wm" id="wm"></span><span class="grow"></span><span id="snd"></span><button class="hb" id="hintB">Hint</button><button class="hb" id="helpB" aria-label="How to play">?</button><button class="hb" id="menuB">Menu</button></header>
<div class="pls" id="pls"></div><div id="msg" role="status" aria-live="polite"></div><main id="bd"></main></div><div id="ov" hidden></div><div id="toast" role="status"></div>
{kit}{'<script src="../shared/heads.js"></script>' if g in HEADS else ''}{'<script src="../shared/vendor/three.min.js"></script>' if g in THREE else ''}
<script>
{rd(H, 'duo.js')}{script(g)}boot();
</script>
<script src="../shared/eg.js"></script>
{tail}'''
    os.makedirs(os.path.join(REPO, g), exist_ok=True); open(os.path.join(REPO, g, 'index.html'), 'w').write(page)
    for m in re.findall(r'<script>(.*?)</script>', page, re.S):
        f = os.path.join(tempfile.gettempdir(), 'duox.js'); open(f, 'w').write(m); r = subprocess.run(['node', '--check', f], capture_output=True, text=True)
        if r.returncode: print(g, r.stderr[:700]); sys.exit(1)
print('built', len(GAMES), 'games')
