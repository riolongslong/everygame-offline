#!/usr/bin/env python3
"""Before a public release: turns the real team logos off in Crossbar and Three-Peat, and deletes the files."""
import os, re, shutil
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
def edit(p, f):
    p = os.path.join(R, p); s = open(p, encoding='utf-8').read(); open(p, 'w', encoding='utf-8').write(f(s))
edit('shared/logos.js', lambda s: s.replace('EG_REAL_LOGOS=true', 'EG_REAL_LOGOS=false'))
edit('sw.js', lambda s: re.sub(r'"\./(?:crossbar|threepeat)/logos/[^"]*", ?', '', s))
for g in ('crossbar', 'threepeat'):
    shutil.rmtree(os.path.join(R, g, 'logos'), ignore_errors=True)
print('Logos off. Now run: python3 src/release.py --stamp')
