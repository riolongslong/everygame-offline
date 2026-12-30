# Crossbar's feats (hat-tricks, 20-goal seasons, 100 caps and so on)

`crossbar/data.json` holds the players. `awards` 0-8 are trophies; 9 onwards are the feats, listed in `5_write.py` (`NAMES`, same order as `FE`). `nr` is one bit a player (base64): set when we have no season-by-season record for them, so a wrong-looking feat guess is not held against you.

These scripts are kept to show how the feats were worked out; they were run once in a scratch folder with `raw/` (player_performances, player_profiles and player_national_performances from github.com/salimt/football-datasets) and `wiki/` (list articles, fetched by `0_wikipedia.py`), under the short names a, b, c2, w, h, z and get.

- Seasons and careers: counted from the season records, big five leagues only (Champions League proper for the European one), to October 2025, with the 100-goal lists and season top scorers from Wikipedia on top.
- Hat-tricks and four-goal games: Wikipedia's lists for the five leagues and the Champions League. One counts only if the player's own record shows at least that many goals in that competition that season.
- Name matches must share a club, and a birth year that disagrees throws the match out.
- Goalkeepers' own goals are wrong in the source, so there is no own-goal feat.

## December 2026: brought up to date from Wikipedia

The free Transfermarkt collection stopped in September 2025, so everything since comes from Wikipedia (`update_2026.py`; it only adds). In a scratch folder with `raw/` (player_profiles and player_performances from github.com/salimt/football-datasets, the second through media.githubusercontent.com) and `wiki/`:

1. `fetch_2026.py` fetches the club, season, transfer and award pages, slowly: Wikipedia answers 429 if hurried, and the script waits as long as it is told to.
2. `obs.py` reads today's squads and the transfer lists, `season.py` the clubs' tables of games and goals, `born.py` asks for birth years of anybody who could be mixed up.
3. `update_2026.py` prints every club, trophy and feat it would add; read it, then run it with `write`.

- Players are matched by name and birth year, or by name with the same club or country. `FIX` holds the one that could not be told apart (Rodri).
- A winner is somebody who played in the league that season (five games in England). 5 in `awards` is the Champions League, 6 the World Cup, 8 the Ballon d'Or.
- Newcomers have the `nr` bit set: we have no season records for them, so a feat we can't check never costs a turn.
- Not covered: seasons at clubs whose pages have no table of games, and assists.
- **Next time**: change the seasons and the champions' line in `update_2026.py`, and empty `wiki/`.
