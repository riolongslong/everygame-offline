# Crossbar's feats (hat-tricks, 20-goal seasons, 100 caps and so on)

`crossbar/data.json` holds the players. `awards` 0-8 are trophies; 9 onwards are the feats, listed in `5_write.py` (`NAMES`, same order as `FE`). `nr` is one bit a player (base64): set when we have no season-by-season record for them, so a wrong-looking feat guess is not held against you.

These scripts are kept to show how the feats were worked out; they were run once in a scratch folder with `raw/` (player_performances, player_profiles and player_national_performances from github.com/salimt/football-datasets) and `wiki/` (list articles, fetched by `0_wikipedia.py`), under the short names a, b, c2, w, h, z and get.

- Seasons and careers: counted from the season records, big five leagues only (Champions League proper for the European one), to October 2025, with the 100-goal lists and season top scorers from Wikipedia on top.
- Hat-tricks and four-goal games: Wikipedia's lists for the five leagues and the Champions League. One counts only if the player's own record shows at least that many goals in that competition that season.
- Name matches must share a club, and a birth year that disagrees throws the match out.
- Goalkeepers' own goals are wrong in the source, so there is no own-goal feat.
