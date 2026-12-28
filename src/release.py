"""Rebuild every game in src/ and stamp a new service-worker VERSION.

Run from anywhere:  python3 src/release.py            (all games)
                    python3 src/release.py gotcha      (one or more games)
                    python3 src/release.py --stamp     (only a new VERSION, for games edited directly)
Each game's build.py writes <game>/index.html at the repo root and checks every
script with `node --check`, so Node must be installed.
"""
import hashlib, os, re, subprocess, sys
SRC = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.dirname(SRC)
games = [] if sys.argv[1:] == ['--stamp'] else sys.argv[1:] or sorted(d for d in os.listdir(SRC) if os.path.isfile(os.path.join(SRC, d, 'build.py')))
for g in games:
    r = subprocess.run([sys.executable, os.path.join(SRC, g, 'build.py')], capture_output=True, text=True)
    print(g, (r.stdout.strip().splitlines() or ['?'])[-1] if r.returncode == 0 else 'FAILED\n' + r.stdout + r.stderr)
    if r.returncode: sys.exit(1)
# which files each game needs offline (shared/files.js)
sys.path.insert(0, os.path.join(SRC, 'app')); import heads, files as offline; heads.build(); offline.build()  # titles and link previews first
# VERSION = hash of every shipped file, so phones refresh their offline copy
exts = ('.html', '.css', '.js', '.json', '.webmanifest', '.webp', '.woff2', '.png', '.svg')
files = []
for root, dirs, names in os.walk(REPO):
    dirs[:] = [d for d in dirs if d not in ('.git', 'src', 'node_modules')]
    files += [os.path.join(root, n) for n in names if n.endswith(exts)]
h = hashlib.sha256()
for f in sorted(files): h.update(open(f, 'rb').read())
v = h.hexdigest()[:10]
sw = os.path.join(REPO, 'sw.js'); s = open(sw).read()
open(sw, 'w').write(re.sub(r"const VERSION='[0-9a-f]*';", "const VERSION='%s';" % v, s))
print('sw.js VERSION', v)
