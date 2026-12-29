# Where the players' shape comes from

`make_body.py` turns the MakeHuman base mesh and its shape targets into `prospect/body.js` (about 300 KB). They are CC0 1.0 (public domain):
no credit is owed and any use is allowed. They are not kept in this repo. To get them again:

    pip download --no-deps anny        # its data/mpfb2 folder is the CC0 MakeHuman set (see LICENSE.md in it)
    unzip anny-*.whl -d anny
    pip install numpy pillow fast-simplification
    python3 src/prospect/body/make_body.py anny/anny/data/mpfb2
    python3 src/release.py prospect

Only that folder is used, never the package's own code or its other data. Kit, shoes, hair, skin and colours are ours (`g3b_body.js`).
