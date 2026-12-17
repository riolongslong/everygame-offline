# Game sources

Sources for the seven built games. See `../CLAUDE.md` for how they are built and the rules. Quick start:

```
python3 src/release.py            # rebuild all and bump the sw.js VERSION
python3 src/release.py gotcha     # rebuild one game
```

Balance and test helpers that were used during development (`sim*.js`, `bsim*.js`, `rsim.js`, `duel.js`) are kept beside the games. They run with Node and are not part of the shipped page.
