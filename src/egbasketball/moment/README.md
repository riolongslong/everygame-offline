# One moment: the new look and movement for EveryGame Basketball (a trial, not in the game yet)

The owner said the game doesn't look like NBA Live Mobile and asked for one moment (dribble, drive, pull-up shot) to judge before anything else changes.

- **Movement** is real recorded basketball from the CMU motion capture database (free to use in research and commercial projects; `READMEFIRST.txt` there). Fetch the clips into `bvh/`:
  `https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/master/data/006/06_13.bvh` and so on (06_13, 06_15, 102_23 to 102_32, 124_03 to 124_06). They are not kept in the repo (19 MB).
- `bvh.py` reads a clip, `rt.py` puts it on our 17 bones (`clip`), joins clips (`best`, `join`), turns them, holds planted feet still (`legs`). `compose.py` is the man with the ball, `all.py` everybody else and the ball; it writes `moment.json`. `paths.py` and `chk.py` print paths and jolts.
- `scene.js` plays it with the game's own bodies and court, `look.js` is the new look (crowd photographed from our own figures, dark hall, loose shorts on two extra bones, edge light, softer reflections), `cams.js` the camera.
- With the repo served on 8790: `python3 all.py`, then `node shoot.js <folder> 1280 720 1 0-300/2` (`RP=1` for the low camera), and `ffmpeg` to join the pictures. `sheet.js` draws clips as a strip.

**In the game since 30 December 2026**: `build_moves.py <egbasketball/moves.js>` packs the library `c3b_moves.js` uses; run it with the clips in `bvh/` beside it (all of 06_02 to 06_15, 102_01 to 102_33, 124_03 to 124_06).
